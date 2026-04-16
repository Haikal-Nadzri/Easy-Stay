import os
import logging
from django.utils import timezone
from django.db import transaction
from django.conf import settings
from datetime import datetime, timezone as dt_timezone
from firebase_admin import auth as firebase_auth
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from accounts.models import UserProfile
from .permissions import HasRBACPermission, CanViewUsers, CanDeleteOwnAccount
from .models import AuditLog
from .audit import log_admin_action

logger = logging.getLogger(__name__)
  
class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        p = request.user

        return Response({
            "user_id": p.user_id,
            "firebase_uid": p.firebase_uid,
            "email": p.email,
            "full_name": p.full_name,
            "roles": [r.name for r in p.roles.all()],
            'photo_url': p.photo_url,
            "permissions": list(
                p.roles.values_list("permissions__code", flat=True).distinct()
            ),
            "is_suspended": p.is_suspended,
        })

class IntrospectView(APIView):
    authentication_classes = []
    permission_classes = []

    def post(self, request):

        trace_id = getattr(request, "trace_id", None)

        # ---------------------------------------------------
        # Validate internal service token
        # ---------------------------------------------------
        internal_token = request.headers.get("Authorization", "")

        if not internal_token.startswith("Bearer "):
            logger.warning("Missing internal auth header", extra={"trace_id": trace_id})
            return Response({"detail": "Unauthorized"}, status=status.HTTP_401_UNAUTHORIZED)

        token_value = internal_token.split(" ", 1)[1].strip()

        if token_value != settings.INTERNAL_SERVICE_TOKEN:
            logger.warning("Invalid internal token", extra={"trace_id": trace_id})
            return Response({"detail": "Unauthorized"}, status=status.HTTP_401_UNAUTHORIZED)

        # ---------------------------------------------------
        # Extract Firebase token from body
        # ---------------------------------------------------
        firebase_token = request.data.get("token")

        if not firebase_token:
            return Response(
                {"errors": {"token": ["Token is required"]}},
                status=status.HTTP_400_BAD_REQUEST
            )

        # ---------------------------------------------------
        # Verify Firebase token directly
        # ---------------------------------------------------
        try:
            decoded = firebase_auth.verify_id_token(firebase_token, check_revoked=True)
        except Exception:
            logger.info("Invalid Firebase token", extra={"trace_id": trace_id})
            return Response({"active": False}, status=status.HTTP_200_OK)

        uid = decoded.get("uid")
        if not uid:
            return Response({"active": False}, status=status.HTTP_200_OK)

        # ---------------------------------------------------
        # Fetch local profile
        # ---------------------------------------------------
        try:
            user = UserProfile.objects.select_related().prefetch_related("roles__permissions").get(firebase_uid=uid)
        except UserProfile.DoesNotExist:
            return Response({"active": False}, status=status.HTTP_200_OK)

        if user.is_suspended:
            return Response({"active": False}, status=status.HTTP_200_OK)

        # ---------------------------------------------------
        # Aggregate permissions
        # ---------------------------------------------------
        permissions = {
            perm.code
            for role in user.roles.all()
            for perm in role.permissions.all()
        }

        response_data = {
            "active": True,
            "user_id": user.user_id,
            "roles": [r.name for r in user.roles.all()],
            "permissions": list(permissions),
            "user": {
                "user_id": user.user_id,
                "firebase_uid": user.firebase_uid,
                "email": user.email,
                "photo_url": user.photo_url,
                "is_suspended": user.is_suspended,
            }
        }

        logger.info(
            "Token introspection successful",
            extra={"trace_id": trace_id, "user_id": user.user_id}
        )

        return Response(response_data, status=status.HTTP_200_OK)
    
class UpdateProfilePhotoView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Log the request data to see what's coming in
        logger.info(f"Request data: {request.data}")
        logger.info(f"User: {request.user}")
        
        photo_url = request.data.get('photoURL')
        
        if not photo_url:
            return Response(
                {'detail': 'Photo URL is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # Check if user has photo_url field
            user = request.user
            logger.info(f"Current user: {user.user_id}")
            
            # Update the user
            user.photo_url = photo_url
            user.save()
            
            logger.info(f"Photo URL saved for user {user.user_id}: {photo_url}")
            
            return Response({
                'photoURL': photo_url,
                'message': 'Profile photo updated successfully'
            })

        except AttributeError as e:
            logger.error(f"Model missing photo_url field: {str(e)}")
            return Response(
                {'detail': 'User model missing photo_url field'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except Exception as e:
            logger.error(f"Failed to update profile photo: {str(e)}", exc_info=True)
            return Response(
                {'detail': f'Failed to update profile photo: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class UpdateDisplayNameView(APIView):
    """
    Update display name in Django DB
    PATCH /api/v1/auth/profile
    {
        "full_name": "John Doe"
    }
    """
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        full_name = request.data.get('full_name')
        
        if not full_name:
            return Response(
                {'detail': 'Full name is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = request.user
            user.full_name = full_name
            user.save()

            return Response({
                'full_name': user.full_name,
                'message': 'Profile updated successfully'
            })

        except Exception as e:
            logger.error(f"Failed to update profile: {str(e)}")
            return Response(
                {'detail': 'Failed to update profile'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class DeleteOwnAccountView(APIView):
    """
    User can delete ONLY their own account
    DELETE /api/v1/auth/profile/delete
    
    Security features:
    - User must be authenticated
    - User can only delete themselves (CanDeleteOwnAccount)
    - Recent authentication required (< 5 minutes)
    - Atomic transaction ensures data consistency
    - Audit log before deletion
    """
    permission_classes = [IsAuthenticated, CanDeleteOwnAccount]

    def delete(self, request):
        user = request.user

        try:
            # Get the decoded Firebase token from request.auth
            # (assuming your authentication class sets this)
            decoded_token = request.auth
            
            if not decoded_token:
                logger.warning(f"User {user.user_id} - No auth token found")
                return Response(
                    {"detail": "Invalid authentication token"},
                    status=status.HTTP_401_UNAUTHORIZED
                )

            # Get auth_time from token (when user last authenticated with Firebase)
            auth_time = decoded_token.get("auth_time")
            
            if not auth_time:
                logger.warning(f"User {user.user_id} - No auth_time in token")
                return Response(
                    {"detail": "Invalid authentication token"},
                    status=status.HTTP_401_UNAUTHORIZED
                )

            # Convert auth_time (seconds since epoch) to datetime
            auth_datetime = datetime.fromtimestamp(auth_time, dt_timezone.utc)
            now = timezone.now()

            # Check if authentication is within last 5 minutes (300 seconds)
            if (now - auth_datetime).total_seconds() > 300:
                logger.info(f"User {user.user_id} - Recent authentication required (last auth: {auth_datetime})")
                return Response(
                    {"detail": "Recent authentication required. Please sign in again."},
                    status=status.HTTP_401_UNAUTHORIZED
                )

            logger.info(f"User {user.user_id} - Recent auth check passed (within 5 minutes)")

        except Exception as e:
            logger.error(f"User {user.user_id} - Auth check failed: {str(e)}")
            return Response(
                {"detail": "Authentication verification failed"},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            with transaction.atomic():

                log_admin_action(
                    target_user=user,
                    action="ACCOUNT_SELF_DELETED",
                    request=request,
                    metadata={
                        "email": user.email,
                        "user_id": user.user_id,
                        "roles": list(user.roles.values_list("name", flat=True)),
                        "auth_time": auth_datetime.isoformat(),
                        "deletion_time": now.isoformat()
                    }
                )

                logger.info(f"User {user.user_id} - Audit log created, proceeding with Firebase deletion")

                try:
                    firebase_auth.delete_user(user.firebase_uid)
                    logger.info(f"User {user.user_id} - Firebase account deleted")
                except firebase_auth.UserNotFoundError:
                    logger.warning(f"User {user.user_id} - Firebase user not found, continuing with local deletion")
                except Exception as e:
                    logger.error(f"User {user.user_id} - Firebase deletion failed: {str(e)}")
                    raise  

                user.delete()
                logger.info(f"User {user.user_id} - Local database record deleted")

        except Exception as e:
            logger.error(f"User {user.user_id} - Account deletion failed: {str(e)}", exc_info=True)
            return Response(
                {"detail": "Failed to delete account"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response(
            {"detail": "Account deleted successfully"},
            status=status.HTTP_200_OK
        ) 



import csv
import logging
from datetime import timedelta, datetime
from django.http import HttpResponse
from django.utils import timezone
from django.core.cache import cache
from django.utils import timezone
from django.db import transaction, models
from django.db.models import Count
from django.db.models.functions import TruncMonth

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from rest_framework.pagination import PageNumberPagination

from accounts.models import UserProfile, Role, AuditLog
from accounts.permissions import CanViewUsers, CanManageUsers, CanDeleteUsers, CanManageLogs, CanViewLogs
from accounts.audit import log_admin_action

from firebase_admin import auth as firebase_auth

# Configure logger
logger = logging.getLogger(__name__)

# Rate limiting helper
def check_rate_limit(user_id, action_type, limit=20, timeout=3600):
    """
    Check if user has exceeded rate limit for admin actions
    Default: 20 actions per hour
    """
    key = f"rate_limit:admin:{action_type}:{user_id}"
    count = cache.get(key, 0)
    if count >= limit:
        return False
    cache.set(key, count + 1, timeout)
    return True


class AdminUserListView(APIView):
    """
    List all users with pagination for admin management
    """
    permission_classes = [IsAuthenticated, CanViewUsers]

    def get(self, request):
        try:
            # Get query parameters for filtering
            search = request.query_params.get('search', '')
            role_filter = request.query_params.get('role', '')
            suspended_only = request.query_params.get('suspended_only', '').lower() == 'true'
            
            # Base queryset
            users = UserProfile.objects.all().prefetch_related("roles")
            
            # Apply filters
            if search:
                users = users.filter(
                    models.Q(email__icontains=search) | 
                    models.Q(full_name__icontains=search)
                )
            
            if role_filter:
                users = users.filter(roles__name=role_filter)
            
            if suspended_only:
                users = users.filter(is_suspended=True)
            
            # Pagination
            paginator = PageNumberPagination()
            paginator.page_size = request.query_params.get('page_size', 20)
            
            result_page = paginator.paginate_queryset(users, request)
            
            data = []
            for u in result_page:
                data.append({
                    "user_id": u.user_id,
                    "email": u.email,
                    "full_name": u.full_name,
                    "is_suspended": u.is_suspended,
                    "roles": [r.name for r in u.roles.all()],
                    "created_at": u.created_at.isoformat() if u.created_at else None,
                })
            
            # Log the list view for audit (optional - can be noisy)
            log_admin_action(
                target_user=None,
                action="USER_LIST_VIEWED",
                request=request,
                metadata={
                    "filters": {
                        "search": search,
                        "role": role_filter,
                        "suspended_only": suspended_only
                    },
                    "result_count": len(data)
                }
            )
            
            return paginator.get_paginated_response(data)
            
        except Exception as e:
            logger.error(f"Error in AdminUserListView: {str(e)}", exc_info=True)
            return Response(
                {"detail": "Failed to retrieve users"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ToggleSuspendUserView(APIView):
    """
    Toggle user suspension status with Firebase sync
    """
    permission_classes = [IsAuthenticated, CanManageUsers]

    def patch(self, request, user_id):
        # Rate limiting check
        if not check_rate_limit(request.user.user_id, "suspend_user"):
            return Response(
                {"detail": "Rate limit exceeded. Please try again later."},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )
        
        try:
            user = UserProfile.objects.get(user_id=user_id)
        except UserProfile.DoesNotExist:
            logger.warning(f"User not found for suspension: {user_id}")
            return Response(
                {"detail": "User not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )

        # Prevent self-modification
        if user.user_id == request.user.user_id:
            return Response(
                {"detail": "Cannot modify your own account"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        new_status = not user.is_suspended
        action_code = "USER_SUSPENDED" if new_status else "USER_UNSUSPENDED"

        try:
            with transaction.atomic():
                # Update Firebase first (external service)
                try:
                    firebase_auth.update_user(
                        user.firebase_uid,
                        disabled=new_status
                    )
                except firebase_auth.UserNotFoundError:
                    logger.error(f"Firebase user not found: {user.firebase_uid}")
                    return Response(
                        {"detail": "Firebase user not found"},
                        status=status.HTTP_500_INTERNAL_SERVER_ERROR
                    )
                except Exception as e:
                    logger.error(f"Firebase update failed: {str(e)}")
                    raise  # Re-raise to trigger transaction rollback

                # Update local DB
                old_status = user.is_suspended
                user.is_suspended = new_status
                user.save()

                # Log audit with detailed metadata
                log_admin_action(
                    target_user=user,
                    action=action_code,
                    request=request,
                    metadata={
                        "old_status": old_status,
                        "new_status": new_status,
                        "changed_by_email": request.user.email,
                        "timestamp": str(timezone.now())
                    }
                )

                logger.info(f"User {user_id} suspension toggled to {new_status} by {request.user.user_id}")

        except Exception as e:
            logger.error(f"Failed to update suspension for user {user_id}: {str(e)}", exc_info=True)
            return Response(
                {"detail": "Failed to update suspension. Please try again."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response({
            "detail": "User suspension updated successfully",
            "is_suspended": user.is_suspended,
            "user_id": user.user_id,
            "email": user.email
        })


class ToggleAdminRoleView(APIView):
    """
    Toggle admin role for a user with proper validation and audit
    """
    permission_classes = [IsAuthenticated, CanManageUsers]

    def patch(self, request, user_id):
        # Rate limiting check
        if not check_rate_limit(request.user.user_id, "toggle_admin"):
            return Response(
                {"detail": "Rate limit exceeded. Please try again later."},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )
        
        try:
            user = UserProfile.objects.get(user_id=user_id)
        except UserProfile.DoesNotExist:
            logger.warning(f"User not found for role toggle: {user_id}")
            return Response(
                {"detail": "User not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )

        # Prevent self-modification
        if user.user_id == request.user.user_id:
            return Response(
                {"detail": "Cannot modify your own role"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get admin role
        try:
            admin_role = Role.objects.get(name="Admin")
        except Role.DoesNotExist:
            logger.error("Admin role not found in database")
            return Response(
                {"detail": "Admin role not configured"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        # Get customer role (for demotion)
        try:
            customer_role = Role.objects.get(name="Guest")
        except Role.DoesNotExist:
            logger.error("Guest role not found in database")
            return Response(
                {"detail": "Guest role not configured"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        try:
            with transaction.atomic():
                # Check if user is already admin
                is_admin = user.roles.filter(name="Admin").exists()

                if is_admin:
                    # DEMOTION PATH - Remove admin, add customer
                    
                    # Check if this is the last admin
                    admin_users = UserProfile.objects.filter(
                        roles__name="Admin"
                    ).select_for_update()
                    
                    admin_count = admin_users.count()
                    
                    if admin_count <= 1:
                        return Response(
                            {"detail": "Cannot remove the last admin user"},
                            status=status.HTTP_400_BAD_REQUEST
                        )
                    
                    # Remove admin role
                    user.roles.remove(admin_role)
                    
                    # Ensure customer role is added
                    if not user.roles.filter(name="Customer").exists():
                        user.roles.add(customer_role)
                        logger.info(f"Added Customer role to demoted user {user.email}")
                    
                    action = "USER_DEMOTED"
                    detail = "User demoted from admin to customer"
                    
                else:
                    # PROMOTION PATH - Add admin, optionally remove customer
                    
                    # Add admin role
                    user.roles.add(admin_role)
                    
                    # Optional: Decide if admins should also have Customer role
                    # Option A: Keep both roles (admins also have customer permissions)
                    # Do nothing - they keep customer role
                    
                    # Option B: Remove customer role (cleaner separation)
                    # if user.roles.filter(name="Customer").exists():
                    #     user.roles.remove(customer_role)
                    
                    action = "USER_PROMOTED"
                    detail = "User promoted to admin"

                # Log audit with detailed metadata
                log_admin_action(
                    target_user=user,
                    action=action,
                    request=request,
                    metadata={
                        "action": action.lower(),
                        "admin_count_before": admin_count if is_admin else None,
                        "changed_by_email": request.user.email,
                        "timestamp": str(timezone.now()),
                        "final_roles": list(user.roles.values_list("name", flat=True))
                    }
                )

                logger.info(
                    f"User {user_id} {'promoted to' if not is_admin else 'demoted from'} admin "
                    f"by {request.user.user_id}. Final roles: {list(user.roles.values_list('name', flat=True))}"
                )

                return Response({
                    "detail": detail,
                    "user_id": user.user_id,
                    "email": user.email,
                    "is_admin": not is_admin,  # New status
                    "roles": list(user.roles.values_list("name", flat=True))
                })

        except Exception as e:
            logger.error(f"Failed to toggle admin role for user {user_id}: {str(e)}", exc_info=True)
            return Response(
                {"detail": "Failed to update role. Please try again."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class DeleteUserView(APIView):
    """
    Delete a user from both local DB and Firebase with audit trail
    """
    permission_classes = [IsAuthenticated, CanDeleteUsers]

    def delete(self, request, user_id):
        # Rate limiting check - stricter for deletions
        if not check_rate_limit(request.user.user_id, "delete_user", limit=5, timeout=86400):  # 5 per day
            return Response(
                {"detail": "Rate limit exceeded. Maximum 5 deletions per day."},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )
        
        try:
            user = UserProfile.objects.get(user_id=user_id)
        except UserProfile.DoesNotExist:
            logger.warning(f"User not found for deletion: {user_id}")
            return Response(
                {"detail": "User not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )

        # Prevent self-deletion
        if user.user_id == request.user.user_id:
            return Response(
                {"detail": "Cannot delete your own account"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent deleting the last admin
        if user.roles.filter(name="Admin").exists():
            admin_count = UserProfile.objects.filter(roles__name="Admin").count()
            if admin_count <= 1:
                return Response(
                    {"detail": "Cannot delete the last admin user"},
                    status=status.HTTP_400_BAD_REQUEST
                )

        try:
            with transaction.atomic():
                # Capture user data BEFORE deletion for audit
                user_data = {
                    "email": user.email,
                    "firebase_uid": user.firebase_uid,
                    "full_name": user.full_name,
                    "roles": list(user.roles.values_list("name", flat=True)),
                    "is_suspended": user.is_suspended,
                    "created_at": str(user.created_at) if user.created_at else None,
                }

                # Log audit BEFORE deletion
                audit_log = log_admin_action(
                    target_user=user,
                    action="USER_DELETED",
                    request=request,
                    metadata={
                        **user_data,
                        "deleted_by_email": request.user.email,
                        "deletion_time": str(timezone.now()),
                        "reason": request.data.get('reason', 'Not specified')
                    }
                )

                # Delete from Firebase
                try:
                    firebase_auth.delete_user(user.firebase_uid)
                except firebase_auth.UserNotFoundError:
                    logger.warning(f"Firebase user not found during deletion: {user.firebase_uid}")
                    # Continue with local deletion even if Firebase user doesn't exist
                except Exception as e:
                    logger.error(f"Firebase deletion failed: {str(e)}")
                    raise  # Re-raise to trigger transaction rollback

                # Delete local DB record
                user.delete()

                logger.info(
                    f"User {user_id} deleted by {request.user.user_id}. "
                    f"Audit log ID: {audit_log.id if audit_log else 'N/A'}"
                )

        except Exception as e:
            logger.error(f"Failed to delete user {user_id}: {str(e)}", exc_info=True)
            return Response(
                {"detail": "Failed to delete user. Please try again."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response({
            "detail": "User deleted successfully",
            "deleted_user_id": user_id,
            "audit_log_id": audit_log.id if 'audit_log' in locals() else None
        })

class BatchUserActionView(APIView):
    """
    Perform batch operations on multiple users
    """
    permission_classes = [IsAuthenticated, CanManageUsers]

    def post(self, request):
        action = request.data.get('action')
        user_ids = request.data.get('user_ids', [])
        
        if not action or not user_ids:
            return Response(
                {"detail": "Action and user_ids are required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if len(user_ids) > 50:
            return Response(
                {"detail": "Maximum 50 users per batch operation"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        results = {
            "success": [],
            "failed": []
        }
        
        with transaction.atomic():
            for user_id in user_ids:
                try:
                    user = UserProfile.objects.get(user_id=user_id)
                    
                    if action == "suspend":
                        user.is_suspended = True
                    elif action == "unsuspend":
                        user.is_suspended = False
                    else:
                        return Response(
                            {"detail": f"Invalid action: {action}"},
                            status=status.HTTP_400_BAD_REQUEST
                        )
                    
                    user.save()
                    
                    # Log each action
                    log_admin_action(
                        target_user=user,
                        action=f"BATCH_{action.upper()}",
                        request=request,
                        metadata={"batch_operation": True}
                    )
                    
                    results["success"].append(user_id)
                    
                except UserProfile.DoesNotExist:
                    results["failed"].append({
                        "user_id": user_id,
                        "reason": "User not found"
                    })
                except Exception as e:
                    results["failed"].append({
                        "user_id": user_id,
                        "reason": str(e)
                    })
        
        return Response({
            "detail": f"Batch {action} completed",
            "results": results
        })

class AdminAuditLogExportView(APIView):
        """
        Export audit logs as CSV file
        GET /api/v1/auth/admin/audit/export/?days=7&action=USER_SUSPENDED
        """
        permission_classes = [IsAuthenticated, CanManageLogs]  # Or create a specific permission

        def get(self, request):
            try:
                # Get filter parameters
                days = int(request.query_params.get('days', 7))
                action = request.query_params.get('action', '')
                
                # Build queryset
                queryset = AuditLog.objects.select_related(
                    'actor', 'target_user'
                ).order_by('-created_at')
                
                # Apply filters
                if days:
                    cutoff_date = timezone.now() - timedelta(days=days)
                    queryset = queryset.filter(created_at__gte=cutoff_date)
                
                if action:
                    queryset = queryset.filter(action=action)
                
                # Create CSV response
                response = HttpResponse(content_type='text/csv')
                
                # Generate filename with timestamp
                timestamp = timezone.now().strftime('%Y%m%d_%H%M%S')
                filename = f'audit_logs_{timestamp}.csv'
                response['Content-Disposition'] = f'attachment; filename="{filename}"'
                
                writer = csv.writer(response)
                
                # Write header row
                writer.writerow([
                    'ID',
                    'Trace ID',
                    'Action',
                    'Actor Email',
                    'Actor ID',
                    'Target Email',
                    'Target ID',
                    'IP Address',
                    'User Agent',
                    'Created At (UTC)',
                    'Metadata'
                ])
                
                # Write data rows
                for log in queryset:
                    writer.writerow([
                        log.id,
                        log.trace_id,
                        log.action,
                        log.actor.email if log.actor else 'System',
                        log.actor.user_id if log.actor else '',
                        log.target_user.email if log.target_user else '',
                        log.target_user.user_id if log.target_user else '',
                        log.ip_address or '',
                        log.user_agent or '',
                        log.created_at.strftime('%Y-%m-%d %H:%M:%S UTC'),
                        str(log.metadata) if log.metadata else ''
                    ])
                
                # Log the export action
                log_admin_action(
                    target_user=None,
                    action="AUDIT_LOG_EXPORTED",
                    request=request,
                    metadata={
                        "filters": {
                            "days": days,
                            "action": action
                        },
                        "record_count": queryset.count(),
                        "filename": filename
                    }
                )
                
                logger.info(f"Audit logs exported by {request.user.email}: {queryset.count()} records")
                
                return response
                
            except ValueError as e:
                logger.error(f"Invalid export parameter: {str(e)}")
                return Response(
                    {"detail": "Invalid parameter. Days must be a number."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            except Exception as e:
                logger.error(f"Failed to export audit logs: {str(e)}", exc_info=True)
                return Response(
                    {"detail": "Failed to export audit logs"},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
            
class AdminAuditLogStatsView(APIView):
        """
        Get statistics about audit logs
        GET /api/v1/auth/admin/audit/stats/?days=30
        """
        permission_classes = [IsAuthenticated, CanViewLogs]

        def get(self, request):
            try:
                days = int(request.query_params.get('days', 30))
                cutoff_date = timezone.now() - timedelta(days=days)
                
                # Get logs in the period
                logs = AuditLog.objects.filter(created_at__gte=cutoff_date)
                
                # Calculate stats
                total_logs = logs.count()
                
                # Action breakdown
                action_breakdown = list(
                    logs.values('action')
                    .annotate(count=models.Count('action'))
                    .order_by('-count')
                )
                
                # Daily activity for chart
                from django.db.models.functions import TruncDate
                daily_activity = list(
                    logs.annotate(date=TruncDate('created_at'))
                    .values('date')
                    .annotate(count=models.Count('id'))
                    .order_by('date')
                )
                
                # Top actors
                top_actors = list(
                    logs.values('actor__email', 'actor__user_id')
                    .annotate(count=models.Count('id'))
                    .order_by('-count')[:5]
                )
                
                return Response({
                    'period_days': days,
                    'total_logs': total_logs,
                    'action_breakdown': action_breakdown,
                    'daily_activity': daily_activity,
                    'top_actors': top_actors
                })
                
            except Exception as e:
                logger.error(f"Failed to fetch audit stats: {str(e)}", exc_info=True)
                return Response(
                    {"detail": "Failed to fetch statistics"},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
            
class AdminAuditLogView(APIView):
    permission_classes = [IsAuthenticated, CanViewLogs]

    def get(self, request):

        action = request.query_params.get("action")
        actor = request.query_params.get("actor")

        logs = AuditLog.objects.select_related("actor", "target_user")

        if action:
            logs = logs.filter(action=action)

        if actor:
            logs = logs.filter(actor__email__icontains=actor)

        logs = logs[:100]  # limit to prevent heavy query

        data = []
        for log in logs:
            data.append({
                "id": str(log.id),
                "trace_id": str(log.trace_id),
                "actor": log.actor.email if log.actor else None,
                "action": log.action,
                "target": log.target_user.email if log.target_user else None,
                "ip": log.ip_address,
                "created_at": log.created_at,
                "metadata": log.metadata,
            })

        return Response(data)  
    
class UserKPIWithTrendView(APIView):
    permission_classes = [CanViewUsers]

    def get(self, request):
        now = timezone.now()
        year = now.year

        # -----------------------------
        # BASE QUERYSET
        # -----------------------------
        base_qs = UserProfile.objects.filter(
            is_suspended=False
        )

        # -----------------------------
        # TOTAL USERS
        # -----------------------------
        total_users = base_qs.count()

        # -----------------------------
        # LAST 7 DAYS USERS
        # -----------------------------
        seven_days_ago = now - timedelta(days=7)

        new_users_7_days = base_qs.filter(
            created_at__gte=seven_days_ago
        ).count()

        # -----------------------------
        # MONTHLY TREND (USER GROWTH)
        # -----------------------------
        monthly = (
            base_qs
            .filter(created_at__year=year)
            .annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(count=Count("id"))
            .order_by("month")
        )

        month_map = {m["month"].month: m["count"] for m in monthly}

        trend = []

        for m in range(1, 13):
            trend.append({
                "month": datetime(year, m, 1).strftime("%b"),
                "users": month_map.get(m, 0)
            })

        # -----------------------------
        # RESPONSE
        # -----------------------------
        return Response({
            "total_users": total_users,
            "new_users_last_7_days": new_users_7_days,
            "trend": trend
        })
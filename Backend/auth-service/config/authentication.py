import secrets
import uuid
from django.conf import settings
from django.db import transaction
from django.contrib.auth.models import AnonymousUser
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from firebase_admin import auth as fb_auth
from accounts.models import UserProfile, Role   
import logging

logger = logging.getLogger(__name__)


# ---------------------------------------------------
# Utility
# ---------------------------------------------------

def _make_user_id() -> str:
    return "usr_" + secrets.token_hex(8)


def _get_trace_id(request):
    return getattr(request, "trace_id", None)


# ---------------------------------------------------
# Firebase User Authentication
# ---------------------------------------------------

class FirebaseAuthentication(BaseAuthentication):
    """
    Authenticates end users using Firebase ID Token.
    Syncs local UserProfile.
    """

    def authenticate(self, request):

        header = request.headers.get("Authorization")

        if not header:
            raise AuthenticationFailed("Authorization header missing")

        if not header.startswith("Bearer "):
            raise AuthenticationFailed("Invalid authorization header format")

        token = header.split(" ", 1)[1].strip()
        if not token:
            raise AuthenticationFailed("Missing token")

        try:
            decoded = fb_auth.verify_id_token(token, check_revoked=True)
        except Exception:
            logger.warning(
                "Invalid Firebase token",
                extra={"trace_id": _get_trace_id(request)}
            )
            raise AuthenticationFailed("Invalid or expired token")

        provider = decoded.get("firebase", {}).get("sign_in_provider")
        
        if provider == "password":
            if not decoded.get("email_verified", False):
                raise AuthenticationFailed("Email not verified")

        uid = decoded.get("uid")
        email = (decoded.get("email") or "").strip().lower()
        name = decoded.get("name") or ""

        if not uid or not email:
            raise AuthenticationFailed("Invalid token claims")

        # Sync user atomically
        with transaction.atomic():

            profile = UserProfile.objects.filter(firebase_uid=uid).first()

            if not profile:
                profile = UserProfile.objects.filter(email=email).first()

                if profile:
                    profile.firebase_uid = uid
                    profile.save(update_fields=["firebase_uid"])

                    created = False
                else:
                    profile = UserProfile.objects.create(
                        user_id=_make_user_id(),
                        firebase_uid=uid,
                        email=email,
                        full_name=name,
                    )

                    guest_role = Role.objects.get(name="Guest")
                    profile.roles.add(guest_role)

                    created = True

            else:
                created = False

        return (profile, decoded)


# ---------------------------------------------------
# Internal Service Authentication
# ---------------------------------------------------

class ServiceAuthentication(BaseAuthentication):
    """
    Authenticates trusted internal services
    (Booking Service, Payment Service).
    """

    def authenticate(self, request):

        header = request.headers.get("Authorization")

        if not header:
            return None  # allow other auth classes to run

        if not header.startswith("Bearer "):
            return None

        token = header.split(" ", 1)[1].strip()

        if token != settings.INTERNAL_SERVICE_TOKEN:
            raise AuthenticationFailed("Invalid internal service token")

        # Represent internal service as special user
        service_user = AnonymousUser()
        service_user.is_internal_service = True

        return (service_user, None)
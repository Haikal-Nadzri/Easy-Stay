import logging
import firebase_admin
from firebase_admin import credentials, auth
from django.conf import settings
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

logger = logging.getLogger(__name__)

# ---------------------------------------------------
# Safe Firebase Initialization (run once)
# ---------------------------------------------------

if not firebase_admin._apps:
    cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
    firebase_admin.initialize_app(cred)


# ---------------------------------------------------
# Firebase User Object (lightweight)
# ---------------------------------------------------

class FirebaseUser:
    """
    Lightweight user object for Booking/Payment services.
    Does NOT handle RBAC.
    """

    def __init__(self, decoded_token):
        self.uid = decoded_token.get("uid")
        self.email = decoded_token.get("email")
        self.is_active = True

    @property
    def is_authenticated(self):
        return True

    @property
    def is_anonymous(self):
        return False

    @property
    def id(self):
        return self.uid

    @property
    def pk(self):
        return self.uid

    def __str__(self):
        return self.email or self.uid


# ---------------------------------------------------
# Firebase Authentication (User Requests)
# ---------------------------------------------------

class FirebaseAuthentication(BaseAuthentication):
    """
    Verifies Firebase ID token.
    Only validates identity.
    RBAC must be checked via Auth Service introspection.
    """

    def authenticate(self, request):

        header = request.headers.get("Authorization")

        if not header:
            return None

        try:
            scheme, token = header.split()
        except ValueError:
            raise AuthenticationFailed("Invalid Authorization header")

        if scheme.lower() != "bearer":
            raise AuthenticationFailed("Invalid authentication scheme")

        try:
            decoded = auth.verify_id_token(token, check_revoked=True)
        except Exception as e:
            logger.warning(f"Firebase token verification failed: {str(e)}")
            raise AuthenticationFailed("Invalid or expired Firebase token")

        return (FirebaseUser(decoded), token)


# ---------------------------------------------------
# Internal Service Authentication
# ---------------------------------------------------

class ServiceUser:
    """
    Represents trusted internal service.
    """

    @property
    def is_authenticated(self):
        return True

    @property
    def is_anonymous(self):
        return False

    @property
    def is_service(self):
        return True

    def __str__(self):
        return "internal-service"


class ServiceAuthentication(BaseAuthentication):

    def authenticate(self, request):

        header = request.headers.get("Authorization")

        if not header:
            return None

        try:
            scheme, token = header.split()
        except ValueError:
            return None

        if scheme.lower() != "bearer":
            return None

        # Only authenticate if token matches internal token
        if token == settings.INTERNAL_SERVICE_TOKEN:
            return (ServiceUser(), None)

        # Otherwise, let FirebaseAuthentication handle it
        return (None)
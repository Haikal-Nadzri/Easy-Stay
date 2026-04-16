import logging
import requests
from django.conf import settings
from django.core.cache import cache
from rest_framework.permissions import BasePermission
from rest_framework.exceptions import PermissionDenied, APIException
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from requests.exceptions import Timeout, ConnectionError, RequestException

logger = logging.getLogger(__name__)

class ServiceUnavailableException(APIException):
    status_code = 503
    default_detail = "Service temporarily unavailable, please try again later."
    default_code = "service_unavailable"


class IsInternalService(BasePermission):
    """
    Allows access only to trusted internal services.
    """
    
    def has_permission(self, request, view):
        is_service = (
            request.user
            and request.user.is_authenticated
            and getattr(request.user, "is_service", False)
        )
        
        if not is_service:
            logger.warning(f"Non-service attempt to access internal endpoint: {request.path}")
            
        return is_service


class HasRBACPermission(BasePermission):
    """
    Delegates permission check to Auth Service via introspection.
    Includes caching, retry logic, and comprehensive error handling.
    """

    required_permission = None
    cache_timeout = 300  # 5 minutes
    auth_service_timeout = 3
    max_retries = 3

    def get_cache_key(self, user_id):
        return f"rbac:{user_id}:{self.required_permission}"

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10),
        retry=retry_if_exception_type((Timeout, ConnectionError)),
        reraise=True
    )
    def _call_auth_service(self, token, trace_id):
        """
        Call auth service with retry logic for network issues.
        """
        try:
            response = requests.post(
                f"{settings.AUTH_SERVICE_URL}/introspect",
                headers={
                    "Authorization": f"Bearer {settings.INTERNAL_SERVICE_TOKEN}",
                    "X-Trace-ID": trace_id,
                    "X-Service": "payments-service",  # Identify calling service
                },
                json={"token": token},
                timeout=self.auth_service_timeout,
            )
            response.raise_for_status()
            return response
            
        except Timeout as e:
            logger.error(f"Auth service timeout for trace_id {trace_id}")
            raise
            
        except ConnectionError as e:
            logger.error(f"Auth service connection error for trace_id {trace_id}")
            raise
            
        except RequestException as e:
            logger.error(f"Auth service request failed for trace_id {trace_id}: {str(e)}")
            raise

    def has_permission(self, request, view):

        # ---------------------------------------------------
        # Internal service bypass
        # ---------------------------------------------------
        if getattr(request.user, "is_service", False):
            logger.debug(f"Internal service bypass for {request.path}")
            return True

        # ---------------------------------------------------
        # Must be authenticated user
        # ---------------------------------------------------
        if not request.user or not request.user.is_authenticated:
            logger.warning(f"Unauthenticated access attempt to {request.path}")
            return False

        if not self.required_permission:
            logger.error(f"required_permission not set for {self.__class__.__name__}")
            return False

        # ---------------------------------------------------
        # Check cache first
        # ---------------------------------------------------
        cache_key = self.get_cache_key(request.user.id)
        cached_result = cache.get(cache_key)
        
        if cached_result is not None:
            logger.debug(f"Cache hit for {cache_key}: {cached_result}")
            return cached_result

        # ---------------------------------------------------
        # Call Auth Service with retry logic
        # ---------------------------------------------------
        firebase_token = request.auth
        trace_id = getattr(request, "trace_id", "no-trace-id")

        try:
            response = self._call_auth_service(firebase_token, trace_id)
            
        except Timeout:
            raise ServiceUnavailableException("Authorization service timeout")
            
        except ConnectionError:
            raise ServiceUnavailableException("Cannot connect to authorization service")
            
        except RequestException as e:
            logger.error(f"Auth service error after retries for trace_id {trace_id}: {str(e)}")
            raise ServiceUnavailableException("Authorization service unavailable")
            
        except Exception as e:
            logger.exception(f"Unexpected error in RBAC check for trace_id {trace_id}")
            raise ServiceUnavailableException("Authorization check failed")

        # ---------------------------------------------------
        # Process response
        # ---------------------------------------------------
        if response.status_code != 200:
            logger.error(f"Auth service returned {response.status_code} for trace_id {trace_id}")
            raise PermissionDenied("Authorization failed")

        try:
            data = response.json()
        except ValueError:
            logger.error(f"Invalid JSON response from auth service for trace_id {trace_id}")
            raise PermissionDenied("Invalid authorization response")

        if not data.get("active"):
            logger.info(f"Inactive token for user {request.user.id} trace_id {trace_id}")
            return False

        permissions = data.get("permissions", [])
        has_permission = self.required_permission in permissions

        # ---------------------------------------------------
        # Cache the result
        # ---------------------------------------------------
        cache.set(cache_key, has_permission, timeout=self.cache_timeout)
        
        logger.info(
            f"Permission check: user={request.user.id}, "
            f"permission={self.required_permission}, "
            f"result={has_permission}, trace_id={trace_id}"
        )

        return has_permission

class CanManageProperties(HasRBACPermission):
    required_permission = "property.manage"
    cache_timeout = 120

class CanViewProperties(HasRBACPermission):
    required_permission = "property.view"
    cache_timeout = 300

class CanDeleteProperties(HasRBACPermission):
    required_permission = "property.delete"
    cache_timeout = 60

class CanManageBooking(HasRBACPermission):
    required_permission = "booking.manage"
    cache_timeout = 120

class CanViewBooking(HasRBACPermission):
    required_permission = "booking.view"
    cache_timeout = 300

class CanCreateBooking(HasRBACPermission):
    required_permission = "booking.create"
    cache_timeout = 60

class CanCancelBooking(HasRBACPermission):
    required_permission = "booking.cancel"
    cache_timeout = 60
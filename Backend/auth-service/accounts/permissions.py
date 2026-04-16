from rest_framework.permissions import BasePermission


class HasRBACPermission(BasePermission):
    required_permission = None

    def has_permission(self, request, view):
        user = request.user

        # Must be authenticated
        if not user or not getattr(user, "is_authenticated", False):
            return False

        # Must not be suspended
        if getattr(user, "is_suspended", False):
            return False

        # Permission must be defined
        if not self.required_permission:
            return False

        # User must implement has_permission method
        if not hasattr(user, "has_permission"):
            return False

        return user.has_permission(self.required_permission)


class CanViewUsers(HasRBACPermission):
    required_permission = "user.view"

class CanManageUsers(HasRBACPermission):
    required_permission = "user.manage"

class CanDeleteUsers(HasRBACPermission):
    required_permission = "user.delete"

class CanViewLogs(HasRBACPermission):
    required_permission = "log.view"

class CanManageLogs(HasRBACPermission):
    required_permission = "log.manage"

class CanDeleteOwnAccount(BasePermission):
    """
    Allows authenticated user to delete their own account.
    Does NOT require admin permission.
    """

    def has_permission(self, request, view):

        user = request.user

        if not user or not getattr(user, "is_authenticated", False):
            return False

        if getattr(user, "is_suspended", False):
            return False

        return True
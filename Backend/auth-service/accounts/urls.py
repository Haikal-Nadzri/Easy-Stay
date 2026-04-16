from django.urls import path
from .core.health import HealthCheckView
from .views import ( 
    MeView, 
    IntrospectView, 
    UpdateDisplayNameView, 
    UpdateProfilePhotoView,
    DeleteOwnAccountView,
)
from .admin_action.admin_views import (
    AdminUserListView,
    ToggleAdminRoleView,
    ToggleSuspendUserView,
    DeleteUserView,
    AdminAuditLogExportView,
    AdminAuditLogStatsView,
    AdminAuditLogView,
    UserKPIWithTrendView
)

urlpatterns = [
    path("me", MeView.as_view()),
    path("health/", HealthCheckView.as_view(), name="health"),
    path("introspect", IntrospectView.as_view()),
    path("admin/users", AdminUserListView.as_view()),
    path("admin/users/<str:user_id>/toggle-suspend", ToggleSuspendUserView.as_view()),
    path("admin/users/<str:user_id>/toggle-admin", ToggleAdminRoleView.as_view()),
    path("admin/users/<str:user_id>/delete", DeleteUserView.as_view()),
    path("admin/audit", AdminAuditLogView.as_view()),
    path('admin/audit/export', AdminAuditLogExportView.as_view()),
    path('admin/audit/stats', AdminAuditLogStatsView.as_view()),
    path('profile/photo', UpdateProfilePhotoView.as_view()),
    path('profile', UpdateDisplayNameView.as_view()),
    path('profile/delete', DeleteOwnAccountView.as_view()),
    path("admin/kpi/users-with-trend/", UserKPIWithTrendView.as_view()),
]

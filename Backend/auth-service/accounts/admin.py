from django.contrib import admin
from django.utils.html import format_html
from .models import Permission, Role, UserProfile, AuditLog

# Register your models here.

@admin.register(Permission)
class PermissionAdmin(admin.ModelAdmin):
    list_display = ['code', 'description']
    search_fields = ['code', 'description']
    ordering = ['code']
    
    # Optional: Organize fields in edit form
    fieldsets = (
        (None, {
            'fields': ('code', 'description')
        }),
    )

@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ['name', 'permission_count', 'description']
    search_fields = ['name', 'description']
    filter_horizontal = ['permissions']  # Nice horizontal filter widget for ManyToMany
    list_filter = ['permissions']
    
    def permission_count(self, obj):
        return obj.permissions.count()
    permission_count.short_description = 'Number of Permissions'
    
    fieldsets = (
        (None, {
            'fields': ('name', 'description')
        }),
        ('Permissions', {
            'fields': ('permissions',),
            'classes': ('wide',),
        }),
    )


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = [
        'email', 
        'full_name', 
        'firebase_uid_short', 
        'role_count', 
        'is_suspended',
        'created_at'
    ]
    list_filter = ['is_suspended', 'roles', 'created_at']
    search_fields = ['email', 'firebase_uid', 'user_id']
    readonly_fields = ['user_id', 'firebase_uid', 'created_at', 'updated_at','full_name_display']
    filter_horizontal = ['roles']
    list_editable = ['is_suspended']  # Quickly toggle suspension
    
    fieldsets = (
        ('User Information', {
            'fields': (
                'user_id',
                'firebase_uid',
                'email',
                'full_name_display',
                'photo_url'
            )
        }),
        ('Roles & Status', {
            'fields': ('roles', 'is_suspended'),
            'classes': ('wide',),
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),  # Collapsible section
        }),
    )

    def full_name_display(self, obj):
        return obj._full_name or "-"
    full_name_display.short_description = "Full Name (Encrypted)"
    
    def firebase_uid_short(self, obj):
        """Show shortened Firebase UID"""
        if obj.firebase_uid and len(obj.firebase_uid) > 12:
            return f"{obj.firebase_uid[:12]}..."
        return obj.firebase_uid
    firebase_uid_short.short_description = 'Firebase UID'
    
    def role_count(self, obj):
        return obj.roles.count()
    role_count.short_description = 'Roles'
    
    # Add custom actions
    actions = ['suspend_users', 'unsuspend_users']
    
    def suspend_users(self, request, queryset):
        updated = queryset.update(is_suspended=True)
        self.message_user(request, f'{updated} users suspended.')
    suspend_users.short_description = "Suspend selected users"
    
    def unsuspend_users(self, request, queryset):
        updated = queryset.update(is_suspended=False)
        self.message_user(request, f'{updated} users unsuspended.')
    unsuspend_users.short_description = "Unsuspend selected users"


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = [
        'id',
        'trace_id_short',
        'action',
        'actor_email',
        'target_email',
        'created_at'
    ]
    list_filter = ['action', 'created_at']
    search_fields = ['trace_id', 'action', 'actor__email', 'target_user__email']
    readonly_fields = [
        'trace_id',
        'actor',
        'target_user',
        'action',
        'metadata',
        'ip_address',
        'user_agent',
        'created_at'
    ]
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('trace_id', 'action', 'created_at')
        }),
        ('Actors', {
            'fields': ('actor', 'target_user'),
        }),
        ('Metadata', {
            'fields': ('metadata',),
            'classes': ('wide',),
        }),
        ('Request Info', {
            'fields': ('ip_address', 'user_agent'),
            'classes': ('collapse',),
        }),
    )
    
    def trace_id_short(self, obj):
        """Show shortened trace ID"""
        return str(obj.trace_id)[:8] + '...'
    trace_id_short.short_description = 'Trace ID'
    
    def actor_email(self, obj):
        return obj.actor.email if obj.actor else 'System'
    actor_email.short_description = 'Actor'
    
    def target_email(self, obj):
        return obj.target_user.email if obj.target_user else '-'
    target_email.short_description = 'Target User'
    
    # Disable adding/deleting audit logs (they should be read-only)
    def has_add_permission(self, request):
        return False
    
    def has_delete_permission(self, request, obj=None):
        return False  # Prevent deletion of audit logs


# Alternative simpler registration if you don't need customization:
# admin.site.register(Permission)
# admin.site.register(Role)
# admin.site.register(UserProfile)
# admin.site.register(AuditLog)
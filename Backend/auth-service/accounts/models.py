import uuid
from django.db import models


class Permission(models.Model):
    code = models.CharField(max_length=100, unique=True)
    description = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return self.code


class Role(models.Model):
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)

    permissions = models.ManyToManyField(Permission, blank=True)

    def __str__(self):
        return self.name


class UserProfile(models.Model):

    user_id = models.CharField(max_length=32, unique=True, db_index=True)
    firebase_uid = models.CharField(max_length=128, unique=True, db_index=True)

    email = models.EmailField(unique=True)

    _full_name = models.TextField(db_column="full_name", blank=True, default="")

    photo_url = models.URLField(max_length=500, blank=True, null=True)

    roles = models.ManyToManyField(Role, blank=True)
    is_suspended = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # ------------------------------
    # PERMISSION CHECK
    # ------------------------------
    def has_permission(self, permission_code: str) -> bool:
        if self.is_suspended:
            return False

        return self.roles.filter(
            permissions__code=permission_code
        ).exists()

    # ------------------------------
    # ENCRYPTED PROPERTY (SAFE)
    # ------------------------------
    @property
    def full_name(self):
        from accounts.utils.encryption import decrypt_value

        try:
            return decrypt_value(self._full_name)
        except Exception:
            # fallback for old plaintext or invalid data
            return self._full_name

    @full_name.setter
    def full_name(self, value):
        from accounts.utils.encryption import encrypt_value

        if not value:
            self._full_name = ""
            return

        # prevent double encryption
        if isinstance(value, str) and value.startswith("gAAAA"):
            self._full_name = value
        else:
            self._full_name = encrypt_value(value)

    # ------------------------------
    # DJANGO AUTH COMPAT
    # ------------------------------
    @property
    def is_authenticated(self):
        return True

    def __str__(self):
        return self.email


class AuditLog(models.Model):
    id = models.BigAutoField(primary_key=True)

    trace_id = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        db_index=True
    )

    actor = models.ForeignKey(
        UserProfile,
        null=True,
        on_delete=models.SET_NULL,
        related_name="performed_actions"
    )

    target_user = models.ForeignKey(
        UserProfile,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="audit_logs"
    )

    action = models.CharField(max_length=100)

    metadata = models.JSONField(null=True, blank=True)

    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
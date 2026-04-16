import uuid
from datetime import timedelta
from decimal import Decimal
from builtins import property as builtin_property

from django.db import models
from django.db.models import F, Q
from django.db.models.expressions import Func
from django.contrib.postgres.constraints import ExclusionConstraint
from django.contrib.postgres.fields import DateRangeField
from django.utils.text import slugify
from django.utils import timezone


# ==============================
# Category
# ==============================

class Category(models.Model):

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


# ==============================
# Amenity
# ==============================

class Amenity(models.Model):

    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


# ==============================
# Facility
# ==============================

class Facility(models.Model):

    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


# ==============================
# Property
# ==============================

class Property(models.Model):

    name = models.CharField(max_length=255)

    slug = models.SlugField(unique=True)

    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="properties",
    )

    total_units = models.PositiveIntegerField()

    price_per_night = models.DecimalField(max_digits=10, decimal_places=2)

    max_guests = models.PositiveIntegerField()

    bedrooms = models.PositiveIntegerField()

    bathrooms = models.PositiveIntegerField()

    sqft = models.PositiveIntegerField()

    description = models.TextField()

    layout_plan_image = models.ImageField(
        upload_to="property/layouts/",
        null=True,
        blank=True
    )

    amenities = models.ManyToManyField(Amenity, blank=True)

    facilities = models.ManyToManyField(Facility, blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):

        if not self.slug:

            base_slug = slugify(self.name)

            slug = base_slug

            counter = 1

            while Property.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1

            self.slug = slug

        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


# ==============================
# Property Images
# ==============================

class PropertyImage(models.Model):

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="images"
    )

    image = models.ImageField(upload_to="property/gallery/")

    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order"]

    def delete(self, *args, **kwargs):

        storage = self.image.storage
        name = self.image.name

        super().delete(*args, **kwargs)

        if storage.exists(name):
            storage.delete(name)

    def __str__(self):
        return f"{self.property.name} Image"


# ==============================
# Package
# ==============================

class Package(models.Model):

    property_obj = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="packages"
    )

    name = models.CharField(max_length=100)

    duration_days = models.PositiveIntegerField(default=3)

    duration_nights = models.PositiveIntegerField(default=2)

    max_pax = models.PositiveIntegerField()

    extra_fee = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal("500.00")
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("property_obj", "name")
        ordering = ["name"]

    @property
    def calculated_price(self):

        return (
            self.property_obj.price_per_night * self.duration_nights
        ) + self.extra_fee

    def __str__(self):
        return f"{self.property_obj.name} - {self.name}"


# ==============================
# Addon
# ==============================

class Addon(models.Model):

    property_obj = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="addons"
    )

    name = models.CharField(max_length=100)

    description = models.TextField(blank=True)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("property_obj", "name")
        ordering = ["name"]

    def __str__(self):
        return f"{self.property_obj.name} - {self.name}"


# ==============================
# Activity
# ==============================

class Activity(models.Model):

    property_obj = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="activities"
    )

    name = models.CharField(max_length=100)

    description = models.TextField(blank=True)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    duration_minutes = models.PositiveIntegerField(null=True, blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("property_obj", "name")
        ordering = ["name"]

    def __str__(self):
        return f"{self.property_obj.name} - {self.name}"


# ==============================
# Booking
# ==============================

class Booking(models.Model):

    STATUS_PENDING = "PENDING"
    STATUS_CONFIRMED = "CONFIRMED"
    STATUS_COMPLETED = "COMPLETED"
    STATUS_CANCELLED = "CANCELLED"
    STATUS_EXPIRED = "EXPIRED"
    STATUS_PAYMENT_FAILED = "PAYMENT_FAILED"
    STATUS_CANCEL_REQUESTED = "CANCEL_REQUESTED"

    STATUS_CHOICES = [
        (STATUS_PENDING, "Pending"),
        (STATUS_CONFIRMED, "Confirmed"),
        (STATUS_COMPLETED, "Completed"),
        (STATUS_CANCELLED, "Cancelled"),
        (STATUS_EXPIRED, "Expired"),
        (STATUS_PAYMENT_FAILED, "Payment Failed"),
        (STATUS_CANCEL_REQUESTED, "Cancel Requested"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.CharField(max_length=128)
    _user_email = models.TextField(db_column="user_email")
    _full_name = models.TextField(db_column="full_name")
    _phone_number = models.TextField(db_column="phone_number")
    _id_number = models.TextField(db_column="id_number")
    property = models.ForeignKey(Property, on_delete=models.PROTECT)
    unit_number = models.PositiveIntegerField()
    check_in = models.DateField()
    check_out = models.DateField()
    
    number_of_guests = models.PositiveIntegerField(
        help_text="Number of guests staying at the homestay (max depends on property)"
    )
    
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    security_deposit = models.DecimalField(max_digits=10, decimal_places=2)
    amount_due_now = models.DecimalField(max_digits=10, decimal_places=2)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    service_charge = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    package = models.ForeignKey(
        Package,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    addons = models.ManyToManyField(Addon, blank=True)
    addons_total = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    activities = models.ManyToManyField(Activity, blank=True)
    activities_total = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    refund_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:

        indexes = [
            models.Index(fields=["property", "check_in"]),
            models.Index(fields=["property", "check_out"]),
            models.Index(fields=["status"]),
            models.Index(fields=["number_of_guests"]),
        ]

        constraints = [

            models.CheckConstraint(
                condition=Q(check_out__gt=F("check_in")),
                name="booking_valid_date_range",
            ),

            # NEW DATABASE CONSTRAINT: Ensure at least 1 guest
            models.CheckConstraint(
                condition=Q(number_of_guests__gte=1),
                name="booking_at_least_one_guest",
            ),

            ExclusionConstraint(
                name="prevent_overlapping_confirmed_bookings",
                expressions=[
                    (F("property"), "="),
                    (F("unit_number"), "="),
                    (
                        Func(
                            F("check_in"),
                            F("check_out"),
                            function="daterange",
                        ),
                        "&&",
                    ),
                ],
                condition=Q(status__in=["PENDING", "CONFIRMED"]),
            ),
        ]

    def clean(self):
        """Validate booking data"""
        from django.core.exceptions import ValidationError
        
        # Validate number of guests doesn't exceed property max
        if self.number_of_guests and self.property:
            if self.number_of_guests > self.property.max_guests:
                raise ValidationError({
                    'number_of_guests': f'Number of guests ({self.number_of_guests}) cannot exceed property maximum of {self.property.max_guests} guests'
                })
        
        # Validate number of guests is at least 1
        if self.number_of_guests and self.number_of_guests < 1:
            raise ValidationError({
                'number_of_guests': 'Number of guests must be at least 1'
            })

    def save(self, *args, **kwargs):
        self.full_clean()  # This calls clean() and field validations
        super().save(*args, **kwargs)

    def mark_completed(self):
        if self.status != self.STATUS_CONFIRMED:
            raise ValueError("Only confirmed bookings can be completed")

        self.status = self.STATUS_COMPLETED
        self.completed_at = timezone.now()
        self.save(update_fields=["status", "completed_at"])

    def set_expiry(self, minutes=30):
        self.expires_at = timezone.now() + timedelta(minutes=minutes)
        self.save(update_fields=["expires_at"])

    def __str__(self):
        return f"{self.property.name} | Unit {self.unit_number} | {self.check_in} | {self.number_of_guests} guests"
    
    # ------------------------------
    # USER EMAIL (ENCRYPTED)
    # ------------------------------

    @builtin_property
    def user_email(self):
        from bookings.utils.encryption import decrypt_value

        try:
            return decrypt_value(self._user_email)
        except:
            return self._user_email or ""


    @user_email.setter
    def user_email(self, value):
        from bookings.utils.encryption import encrypt_value

        if not value:
            self._user_email = ""
            return

        if isinstance(value, str) and value.startswith("gAAAA"):
            self._user_email = value
        else:
            self._user_email = encrypt_value(value)

    # ------------------------------
    # FULL NAME (ENCRYPTED)
    # ------------------------------

    @builtin_property
    def full_name(self):
        from bookings.utils.encryption import decrypt_value

        try:
            return decrypt_value(self._full_name)
        except:
            return self._full_name or ""


    @full_name.setter
    def full_name(self, value):
        from bookings.utils.encryption import encrypt_value

        if not value:
            self._full_name = ""
            return

        if isinstance(value, str) and value.startswith("gAAAA"):
            self._full_name = value
        else:
            self._full_name = encrypt_value(value)

    # ------------------------------
    # PHONE NUMBER (ENCRYPTED)
    # ------------------------------
    @builtin_property
    def phone_number(self):
        from bookings.utils.encryption import decrypt_value

        try:
            return decrypt_value(self._phone_number)
        except:
            return self._phone_number or ""


    @phone_number.setter
    def phone_number(self, value):
        from bookings.utils.encryption import encrypt_value

        if not value:
            self._phone_number = ""
            return

        if isinstance(value, str) and value.startswith("gAAAA"):
            self._phone_number = value
        else:
            self._phone_number = encrypt_value(value)


    # ------------------------------
    # ID NUMBER (ENCRYPTED)
    # ------------------------------
    @builtin_property
    def id_number(self):
        from bookings.utils.encryption import decrypt_value

        try:
            return decrypt_value(self._id_number)
        except:
            return self._id_number or ""


    @id_number.setter
    def id_number(self, value):
        from bookings.utils.encryption import encrypt_value

        if not value:
            self._id_number = ""
            return

        if isinstance(value, str) and value.startswith("gAAAA"):
            self._id_number = value
        else:
            self._id_number = encrypt_value(value)
    

# ==============================
# Audit Log
# ==============================

class AuditLog(models.Model):

    id = models.BigAutoField(primary_key=True)

    trace_id = models.UUIDField(default=uuid.uuid4, editable=False, db_index=True)

    actor_id = models.CharField(max_length=128, null=True, blank=True)

    action = models.CharField(max_length=100)

    target_booking_id = models.UUIDField(null=True, blank=True, db_index=True)

    metadata = models.JSONField(null=True, blank=True)

    ip_address = models.GenericIPAddressField(null=True, blank=True)

    user_agent = models.TextField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(fields=["trace_id"]),
            models.Index(fields=["action"]),
        ]

    def __str__(self):
        return f"{self.action} - {self.target_booking_id}"
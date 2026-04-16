import uuid
from django.db import models
from django.core.exceptions import ValidationError


class Payment(models.Model):
    STATUS_CREATED = "CREATED"
    STATUS_REQUIRES_PAYMENT = "REQUIRES_PAYMENT"
    STATUS_SUCCEEDED = "SUCCEEDED"
    STATUS_FAILED = "FAILED"
    STATUS_REFUNDED = "REFUNDED"
    STATUS_PARTIALLY_REFUNDED = "PARTIALLY_REFUNDED"

    STATUS_CHOICES = [
        (STATUS_CREATED, "Created"),
        (STATUS_REQUIRES_PAYMENT, "Requires Payment"),
        (STATUS_SUCCEEDED, "Succeeded"),
        (STATUS_FAILED, "Failed"),
        (STATUS_REFUNDED, "Refunded"),
        (STATUS_PARTIALLY_REFUNDED, "Partially Refunded"),
    ]

    booking_id = models.UUIDField(db_index=True)
    user_id = models.CharField(max_length=128)

    stripe_payment_intent_id = models.CharField(max_length=255, unique=True)

    # amount user paid (including fee)
    amount = models.DecimalField(max_digits=10, decimal_places=2)

    # Breakdown fields (VERY IMPORTANT)
    subtotal_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    deposit_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    service_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    # Refund tracking
    refunded_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    # useful for audit
    fee_loss = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    currency = models.CharField(max_length=10, default="myr")

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_CREATED
    )

    stripe_created_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    payment_method = models.CharField(
        max_length=20,
        choices=[
            ("STRIPE", "Stripe"),
            ("CASH", "Cash"),
            ("BANK_TRANSFER", "Bank Transfer"),
            ("MANUAL", "Manual Entry"),
        ],
        default="STRIPE"
    )

    class Meta:
        indexes = [
            models.Index(fields=["booking_id"]),
            models.Index(fields=["stripe_payment_intent_id"]),
            models.Index(fields=["status"]),
        ]

        constraints = [
            models.UniqueConstraint(
                fields=["booking_id"],
                condition=models.Q(
                    status__in=[
                        "CREATED",
                        "REQUIRES_PAYMENT",
                        "SUCCEEDED"
                    ]
                ),
                name="unique_active_payment_per_booking",
            )
        ]

    # 🔥 State transition protection
    ALLOWED_TRANSITIONS = {
        STATUS_CREATED: [STATUS_REQUIRES_PAYMENT],
        STATUS_REQUIRES_PAYMENT: [STATUS_SUCCEEDED, STATUS_FAILED],
        STATUS_SUCCEEDED: [STATUS_REFUNDED, STATUS_PARTIALLY_REFUNDED],
        STATUS_FAILED: [],
        STATUS_REFUNDED: [],
        STATUS_PARTIALLY_REFUNDED: [STATUS_REFUNDED],
    }

    def transition_to(self, new_status):
        if new_status == self.status:
            return

        if new_status not in self.ALLOWED_TRANSITIONS.get(self.status, []):
            raise ValidationError(
                f"Invalid transition from {self.status} to {new_status}"
            )

        self.status = new_status
        self.save(update_fields=["status", "updated_at"])


# ==========================================================
# STRIPE EVENT (IDEMPOTENCY)
# ==========================================================

class StripeEvent(models.Model):
    event_id = models.CharField(max_length=255, unique=True)
    event_type = models.CharField(max_length=255)
    payload = models.JSONField()
    processed = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)


# ==========================================================
# PAYMENT TRANSACTIONS (AUDIT)
# ==========================================================

class PaymentTransaction(models.Model):
    TYPE_PAYMENT = "PAYMENT"
    TYPE_REFUND = "REFUND"

    payment = models.ForeignKey(
        Payment,
        on_delete=models.CASCADE,
        related_name="transactions"
    )

    transaction_type = models.CharField(
        max_length=20,
        choices=[
            (TYPE_PAYMENT, "Payment"),
            (TYPE_REFUND, "Refund")
        ]
    )

    amount = models.DecimalField(max_digits=10, decimal_places=2)

    stripe_reference = models.CharField(max_length=255)

    metadata = models.JSONField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)


# ==========================================================
# ALERT SYSTEM
# ==========================================================

class PaymentAlert(models.Model):
    ALERT_TYPES = [
        ("WEBHOOK_ERROR", "Webhook Error"),
        ("CONFIRMATION_FAILED", "Booking Confirmation Failed"),
        ("REFUND_ISSUE", "Refund Issue"),
        ("RECONCILIATION", "Reconciliation Needed"),
        ("OVER_REFUND", "Over Refund Detected"),
    ]

    alert_type = models.CharField(max_length=50, choices=ALERT_TYPES)
    booking_id = models.UUIDField(null=True, blank=True)
    message = models.TextField()

    resolved = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=["resolved", "created_at"]),
        ]


# ==========================================================
# AUDIT LOG
# ==========================================================

class AuditLog(models.Model):
    id = models.BigAutoField(primary_key=True)

    trace_id = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        db_index=True
    )

    actor_id = models.CharField(max_length=128, null=True, blank=True)

    action = models.CharField(max_length=100)

    target_payment_intent = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        db_index=True
    )

    metadata = models.JSONField(null=True, blank=True)

    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
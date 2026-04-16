import traceback

import stripe
import logging
import json
import requests
from decimal import Decimal
from datetime import datetime

from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
from django.utils.timezone import make_aware
from django.db import transaction

from payments.services.audit import log_system_action
from payments.models import (
    Payment,
    StripeEvent,
    PaymentTransaction,
    PaymentAlert,
)

logger = logging.getLogger(__name__)
stripe.api_key = settings.STRIPE_SECRET_KEY


# ==========================================================
# Alert Helper
# ==========================================================

def create_alert(alert_type, message, booking_id=None):
    PaymentAlert.objects.create(
        alert_type=alert_type,
        booking_id=booking_id,
        message=message,
    )


# ==========================================================
# Webhook Entry
# ==========================================================

@csrf_exempt
def stripe_webhook(request):

    try:
        event = stripe.Webhook.construct_event(
            request.body,
            request.META.get("HTTP_STRIPE_SIGNATURE"),
            settings.STRIPE_WEBHOOK_SECRET,
        )
    except stripe.error.SignatureVerificationError:
        logger.error("Invalid Stripe signature.")
        return HttpResponse(status=400)
    except ValueError:
        logger.error("Invalid Stripe payload.")
        return HttpResponse(status=400)

    event_type = event["type"]
    logger.info(f"Stripe event received: {event_type}")

    HANDLED_EVENTS = {
    "payment_intent.succeeded",
    "payment_intent.payment_failed",
    "charge.refunded",
    }

    if event_type not in HANDLED_EVENTS:
        return HttpResponse(status=200)

    # Idempotency protection
    stripe_event, created = StripeEvent.objects.get_or_create(
        event_id=event["id"],
        defaults={
            "event_type": event_type,
            "payload": json.loads(json.dumps(event, default=str)),
        },
    )

    if not created and stripe_event.processed:
        return HttpResponse(status=200)

    try:
        obj = event["data"]["object"]

        if event_type == "payment_intent.succeeded":
            handle_payment_succeeded(obj)

        elif event_type == "payment_intent.payment_failed":
            handle_payment_failed(obj)

        elif event_type == "charge.refunded":
            handle_charge_refunded(obj)

        stripe_event.processed = True
        stripe_event.processed_at = timezone.now()
        stripe_event.save(update_fields=["processed", "processed_at"])

    except Exception as e:
        logger.exception(f"Webhook error: {str(e)}")
        traceback.print_exc()

        create_alert(
            alert_type="WEBHOOK_ERROR",
            message=f"{event_type} failed: {str(e)}",
        )

        return HttpResponse(status=500)

    return HttpResponse(status=200)


# ==========================================================
# PAYMENT SUCCESS HANDLER
# ==========================================================

@transaction.atomic
def handle_payment_succeeded(intent):

    intent_id = intent["id"]

    try:
        payment = Payment.objects.select_for_update().get(
            stripe_payment_intent_id=intent_id
        )
    except Payment.DoesNotExist:
        create_alert(
            alert_type="PAYMENT_NOT_FOUND",
            message=f"PaymentIntent {intent_id} not found.",
        )
        return

    # Already processed (idempotency guard)
    if payment.status not in [Payment.STATUS_CREATED, Payment.STATUS_REQUIRES_PAYMENT]:
        return  # already processed, exit early

    created_ts = getattr(intent, "created", None)  # intent from webhook is a dict, use .get()
    if created_ts:
        from datetime import datetime, timezone as dt_timezone
        payment.stripe_created_at = datetime.fromtimestamp(created_ts, tz=dt_timezone.utc)
        payment.save(update_fields=["stripe_created_at", "updated_at"])  # ← persist it NOW

    payment.transition_to(Payment.STATUS_SUCCEEDED)  # ← called ONCE

    PaymentTransaction.objects.create(
        payment=payment,
        transaction_type=PaymentTransaction.TYPE_PAYMENT,
        amount=payment.amount,
        stripe_reference=intent_id,
    )

    log_system_action(
        action="PAYMENT_SUCCEEDED",
        payment=payment,
        metadata={
            "amount": str(payment.amount),
            "booking_id": str(payment.booking_id),
        }
    )

    # Confirm booking
    try:
        response = requests.post(
            f"{settings.BOOKING_SERVICE_URL}/internal/bookings/{payment.booking_id}/confirm/",
            json={
                "paid_amount": str(payment.amount),
                "stripe_created_at": payment.stripe_created_at.isoformat() if payment.stripe_created_at else None,
            },
            headers={
                "Authorization": f"Bearer {settings.INTERNAL_SERVICE_TOKEN}"
            },
            timeout=5,
        )

        if response.status_code != 200:
            create_alert(
                alert_type="CONFIRMATION_FAILED",
                message="Booking confirmation failed after payment success.",
                booking_id=payment.booking_id,
            )

            logger.error(
                f"Booking confirmation failed: {response.status_code} {response.text}"
            )

    except Exception as e:
        create_alert(
            alert_type="CONFIRMATION_FAILED",
            message=f"Booking confirmation error: {str(e)}",
            booking_id=payment.booking_id,
        )


# ==========================================================
# PAYMENT FAILED HANDLER
# ==========================================================

@transaction.atomic
def handle_payment_failed(intent):

    intent_id = intent["id"]

    try:
        payment = Payment.objects.select_for_update().get(
            stripe_payment_intent_id=intent_id
        )
    except Payment.DoesNotExist:
        return

    if payment.status == Payment.STATUS_FAILED:
        return

    payment.transition_to(Payment.STATUS_FAILED)

    try:
        requests.post(
            f"{settings.BOOKING_SERVICE_URL}/internal/bookings/{payment.booking_id}/payment-failed/",
            headers={
                "Authorization": f"Bearer {settings.INTERNAL_SERVICE_TOKEN}"
            },
            timeout=5,
        )
    except Exception:
        create_alert(
            alert_type="CONFIRMATION_FAILED",
            message="Failed to notify booking about payment failure",
            booking_id=payment.booking_id
        )


# ==========================================================
# REFUND HANDLER
# ==========================================================

@transaction.atomic
def handle_charge_refunded(charge):

    if isinstance(charge, str):
        charge_dict = json.loads(charge)
    elif isinstance(charge, dict):
        charge_dict = charge
    else:
        charge_dict = charge._to_dict_recursive()

    intent_id = charge_dict.get("payment_intent")
    charge_id = charge_dict.get("id")
    amount_refunded = charge_dict.get("amount_refunded", 0)

    refund_type = None
    booking_id = None

    # Charge object from webhook doesn't include refunds data
    # Must fetch directly from Stripe API to get refund metadata
    if charge_id:
        try:
            stripe_refunds = stripe.Refund.list(charge=charge_id, limit=1)

            if stripe_refunds and stripe_refunds.data:
                latest = stripe_refunds.data[0]

                if not isinstance(latest, dict):
                    latest = json.loads(str(latest))

                refund_metadata = latest.get("metadata", {})
                refund_type = refund_metadata.get("refund_type")
                booking_id = refund_metadata.get("booking_id")

        except Exception as e:
            logger.exception(f"Failed to fetch refunds from Stripe: {str(e)}")

    logger.info(f"handle_charge_refunded: intent_id={intent_id}, refund_type={refund_type}, booking_id={booking_id}")

    if not intent_id:
        logger.error("Refund webhook missing payment_intent")
        return

    try:
        payment = Payment.objects.select_for_update().get(
            stripe_payment_intent_id=intent_id
        )
    except Payment.DoesNotExist:
        create_alert(
            alert_type="PAYMENT_NOT_FOUND",
            message=f"Refund received but payment {intent_id} missing"
        )
        return

    amount_refunded = charge_dict.get("amount_refunded", 0) 

    refunded_amount = Decimal(amount_refunded) / Decimal("100")

    # Idempotency guard (Stripe may retry webhooks)
    existing = PaymentTransaction.objects.filter(
        stripe_reference=charge_id,              # charge_id is already extracted at the top
        transaction_type=PaymentTransaction.TYPE_REFUND
    ).exists()

    if existing:
        return

    max_refundable = payment.subtotal_amount + payment.deposit_amount

    payment.refunded_amount = refunded_amount

    if refunded_amount >= max_refundable:
        payment.status = Payment.STATUS_REFUNDED
    else:
        payment.status = Payment.STATUS_PARTIALLY_REFUNDED

    payment.save(update_fields=["refunded_amount", "status", "updated_at"])

    PaymentTransaction.objects.create(
        payment=payment,
        transaction_type=PaymentTransaction.TYPE_REFUND,
        amount=refunded_amount,
        stripe_reference=charge_id,             
    )

    log_system_action(
        action="PAYMENT_REFUNDED",
        payment=payment,
        metadata={
            "amount": str(refunded_amount),
            "booking_id": str(payment.booking_id),
        }
    )

    # Notify booking service about refund
    try:
        response = requests.post(
            f"{settings.BOOKING_SERVICE_URL}/internal/bookings/{payment.booking_id}/refund-notify/",
            json={
                "amount": str(refunded_amount),
                "refund_type": refund_type,
            },
            headers={
                "Authorization": f"Bearer {settings.INTERNAL_SERVICE_TOKEN}"
            },
            timeout=5,
        )

        if response.status_code != 200:
            create_alert(
                alert_type="BOOKING_NOTIFY_FAILED",
                message=f"refund-notify failed: {response.status_code} {response.text}",
                booking_id=payment.booking_id,
            )

    except requests.RequestException as e:
        create_alert(
            alert_type="BOOKING_NOTIFY_FAILED",
            message=str(e),
            booking_id=payment.booking_id,
        )
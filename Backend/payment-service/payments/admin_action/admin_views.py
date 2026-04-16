# payments/admin_views.py
import logging
from decimal import Decimal
from django.db import transaction
from django.conf import settings
from django.utils import timezone
import requests
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from payments.models import Payment, StripeEvent, PaymentTransaction, PaymentAlert
from payments.permissions import CanManagePayments
from config.stripe_client import get_stripe

logger = logging.getLogger(__name__)
stripe = get_stripe()


class RefundPaymentView(APIView):
    """
    Process refund for a booking.
    Used when guests cancel their reservation.
    """
    permission_classes = [CanManagePayments]

    def post(self, request):
        # Get request data
        booking_id = request.data.get("booking_id")
        amount = request.data.get("amount")
        reason = request.data.get("reason", "Guest cancellation")

        # Validate required fields
        if not booking_id or not amount:
            return Response(
                {"error": "booking_id and amount are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate amount format
        try:
            amount = Decimal(str(amount))
        except:
            return Response(
                {"error": "Invalid amount format"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find the payment
        try:
            with transaction.atomic():
                payment = Payment.objects.select_for_update().get(
                    booking_id=booking_id
                )
        except Payment.DoesNotExist:
            return Response(
                {"error": "Payment not found for this booking"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        if payment.refunded_amount >= payment.deposit_amount:
            return Response(
                {"error": "Deposit already released"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if payment can be refunded
        if payment.status != Payment.STATUS_SUCCEEDED:
            return Response(
                {"error": f"Cannot refund payment with status: {payment.status}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate refund amount
        if amount <= 0:
            return Response(
                {"error": "Refund amount must be positive"},
                status=status.HTTP_400_BAD_REQUEST
            )

        max_refundable = payment.subtotal_amount + payment.deposit_amount
        remaining_amount = max_refundable - payment.refunded_amount
        
        if amount > remaining_amount:
            return Response(
                {"error": f"Refund amount exceeds remaining balance. Max refund: {remaining_amount}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Process refund with Stripe
        try:
            stripe_refund = stripe.Refund.create(
                payment_intent=payment.stripe_payment_intent_id,
                amount=int(amount * 100),  # Convert to cents
                idempotency_key=f"deposit-{booking_id}",
                metadata={
                    "booking_id": str(payment.booking_id),
                    "reason": reason,
                    "refund_type": "CANCELLATION", 
                    "refunded_by": str(request.user.id)
                }
                
            )

            payment.refunded_amount += amount
            payment.save(update_fields=["refunded_amount"])
            
            logger.info(f"Refund initiated: booking={booking_id}, amount={amount}, reason={reason}")
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe refund failed: {str(e)}")
            return Response(
                {"error": f"Stripe error: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            logger.error(f"Unexpected error during refund: {str(e)}")
            return Response(
                {"error": "Refund processing failed"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        # Update payment status
        new_refunded_amount = payment.refunded_amount + amount
        payment.refunded_amount = new_refunded_amount
        
        if new_refunded_amount >= payment.amount:
            payment.transition_to(Payment.STATUS_REFUNDED)
        else:
            # Partial refund - keep as succeeded but track refunded amount
            payment.save(update_fields=["refunded_amount", "updated_at"])

        # Create transaction record
        PaymentTransaction.objects.create(
            payment=payment,
            transaction_type=PaymentTransaction.TYPE_REFUND,
            amount=amount,
            stripe_reference=stripe_refund.id
        )

        return Response({
            "status": "success",
            "message": f"Refund of RM {amount} processed successfully",
            "refund_id": stripe_refund.id,
            "booking_id": booking_id,
            "refunded_amount": str(new_refunded_amount),
            "remaining_balance": str(payment.amount - new_refunded_amount)
        })


class PaymentDetailView(APIView):
    """
    Get detailed information about a specific payment.
    Useful for customer service inquiries.
    """
    permission_classes = [CanManagePayments]

    def get(self, request, booking_id):
        try:
            payment = Payment.objects.get(booking_id=booking_id)
            
            # Get transactions
            transactions = PaymentTransaction.objects.filter(
                payment=payment
            ).order_by('-created_at')
            
            return Response({
                "booking_id": payment.booking_id,
                "user_id": payment.user_id,
                "amount": str(payment.amount),
                "status": payment.status,
                "refunded_amount": str(payment.refunded_amount),
                "net_amount": str(payment.amount - payment.refunded_amount),
                "currency": payment.currency.upper(),
                "stripe_payment_intent": payment.stripe_payment_intent_id,
                "paid_at": payment.stripe_created_at,
                "created_at": payment.created_at,
                "transactions": [
                    {
                        "type": t.transaction_type,
                        "amount": str(t.amount),
                        "reference": t.stripe_reference,
                        "date": t.created_at
                    }
                    for t in transactions
                ]
            })
            
        except Payment.DoesNotExist:
            return Response(
                {"error": "Payment not found"},
                status=status.HTTP_404_NOT_FOUND
            )


class ReplayStripeEventView(APIView):
    """
    Manually reprocess a Stripe webhook event.
    Useful if a webhook failed and needs to be retried.
    """
    permission_classes = [CanManagePayments]

    def post(self, request, event_id):
        try:
            stripe_event = StripeEvent.objects.get(event_id=event_id)
        except StripeEvent.DoesNotExist:
            return Response(
                {"error": "Event not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        if stripe_event.processed:
            return Response({
                "message": "Event already processed",
                "event_id": event_id,
                "processed_at": stripe_event.processed_at
            })

        # Import here to avoid circular imports
        from payments.webhooks.webhooks import process_stripe_event
        
        try:
            process_stripe_event(stripe_event)
            
            stripe_event.processed = True
            stripe_event.processed_at = timezone.now()
            stripe_event.save()
            
            logger.info(f"Webhook event {event_id} replayed successfully")
            
            return Response({
                "status": "success",
                "message": "Event processed successfully",
                "event_id": event_id
            })
            
        except Exception as e:
            logger.error(f"Failed to replay event {event_id}: {str(e)}")
            return Response(
                {"error": f"Processing failed: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )


class PendingAlertsView(APIView):
    """
    View all unresolved alerts that need attention.
    """
    permission_classes = [CanManagePayments]

    def get(self, request):
        alerts = PaymentAlert.objects.filter(
            resolved=False
        ).order_by('-created_at')

        return Response({
            "total_pending": alerts.count(),
            "alerts": [
                {
                    "id": alert.id,
                    "type": alert.alert_type,
                    "booking_id": alert.booking_id,
                    "message": alert.message,
                    "created_at": alert.created_at
                }
                for alert in alerts
            ]
        })

    def post(self, request, alert_id):
        """Mark an alert as resolved"""
        try:
            alert = PaymentAlert.objects.get(id=alert_id, resolved=False)
            alert.resolved = True
            alert.save()
            
            return Response({
                "status": "success",
                "message": "Alert marked as resolved"
            })
            
        except PaymentAlert.DoesNotExist:
            return Response(
                {"error": "Alert not found or already resolved"},
                status=status.HTTP_404_NOT_FOUND
            )


class StripeEventsView(APIView):
    """
    View all Stripe webhook events for debugging.
    """
    permission_classes = [CanManagePayments]

    def get(self, request):
        # Get query params
        limit = int(request.query_params.get('limit', 50))
        processed = request.query_params.get('processed')
        
        # Build query
        events = StripeEvent.objects.all().order_by('-created_at')
        
        if processed is not None:
            events = events.filter(processed=processed.lower() == 'true')
        
        events = events[:limit]
        
        return Response({
            "total": events.count(),
            "events": [
                {
                    "event_id": e.event_id,
                    "type": e.event_type,
                    "processed": e.processed,
                    "created_at": e.created_at,
                    "processed_at": e.processed_at
                }
                for e in events
            ]
        })
    
class ReleaseDepositView(APIView):
    """
    Admin releases (refunds) security deposit after checkout.
    Supports full or partial refund.
    """
    permission_classes = [CanManagePayments]

    def post(self, request):

        booking_id = request.data.get("booking_id")
        amount = request.data.get("amount")

        # -----------------------------
        # VALIDATION
        # -----------------------------
        if not booking_id or amount is None:
            return Response(
                {"error": "booking_id and amount are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            amount = Decimal(str(amount))
        except:
            return Response(
                {"error": "Invalid amount format"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if amount <= 0:
            return Response(
                {"error": "Amount must be greater than 0"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # -----------------------------
        # FETCH PAYMENT
        # -----------------------------
        try:
            with transaction.atomic():
                payment = Payment.objects.select_for_update().get(
                    booking_id=booking_id
                )
        except Payment.DoesNotExist:
            return Response(
                {"error": "Payment not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        # -----------------------------
        # CHECK PAYMENT STATUS
        # -----------------------------

        if payment.status != Payment.STATUS_SUCCEEDED:
            return Response(
                {"error": "Cannot release deposit for unpaid, failed or refunded booking"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # -----------------------------
        # CHECK LIMITS
        # -----------------------------
        
        deposit_amount = payment.deposit_amount or Decimal("0.00")
            
        remaining_deposit = deposit_amount - payment.refunded_amount

        if amount > remaining_deposit:
            return Response(
                {
                    "error": f"Amount exceeds remaining deposit. Max: {remaining_deposit}"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # -----------------------------
        # STRIPE REFUND
        # -----------------------------
        try:
            stripe_refund = stripe.Refund.create(
                payment_intent=payment.stripe_payment_intent_id,
                amount=int(amount * 100),
                metadata={
                    "refund_type": "DEPOSIT_RETURN",
                    "booking_id": str(booking_id)
                }
            )
        except Exception as e:
            return Response(
                {"error": f"Stripe error: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # -----------------------------
        # UPDATE PAYMENT
        # -----------------------------
        payment.refunded_amount += amount

        if payment.refunded_amount >= payment.amount:
            payment.transition_to(Payment.STATUS_REFUNDED)
        else:
            payment.transition_to(Payment.STATUS_PARTIALLY_REFUNDED)

        # -----------------------------
        # AUDIT LOG
        # -----------------------------
        PaymentTransaction.objects.create(
            payment=payment,
            transaction_type=PaymentTransaction.TYPE_REFUND,
            amount=amount,
            stripe_reference=stripe_refund.id,
            metadata={"refund_type": "DEPOSIT_RETURN"}
        )

        return Response({
            "status": "success",
            "message": f"Deposit of RM {amount} released",
            "booking_id": booking_id,
            "remaining_deposit": str(remaining_deposit - amount)
        })

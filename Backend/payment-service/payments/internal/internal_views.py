# payments/views_internal.py

import logging
from decimal import Decimal
import stripe

from django.conf import settings
from django.db import transaction
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from payments.models import Payment, PaymentTransaction
from config.authentication import ServiceAuthentication
from payments.permissions import IsInternalService

stripe.api_key = settings.STRIPE_SECRET_KEY

logger = logging.getLogger(__name__)

class InternalRefundPaymentView(APIView):
    """
    Internal endpoint.
    Called ONLY by Booking Service.
    """

    authentication_classes = [ServiceAuthentication]
    permission_classes = [IsInternalService]

    @transaction.atomic
    def post(self, request, booking_id):

        try:
            payment = Payment.objects.select_for_update().get(
                booking_id=booking_id
            )
        except Payment.DoesNotExist:
            return Response(
                {"error": "Payment not found"},
                status=404
            )
        
        if payment.refunded_amount >= payment.deposit_amount:
            return Response(
                {"error": "Deposit already released"},
                status=400
            )

        if payment.status not in [
            Payment.STATUS_SUCCEEDED,
            Payment.STATUS_PARTIALLY_REFUNDED,
        ]:
            return Response(
                {"error": "Payment not refundable"},
                status=400
            )

        refund_type = request.data.get("refund_type")

        if refund_type not in ["CANCELLATION", "DEPOSIT_RETURN"]:
            return Response(
                {"error": "Invalid refund_type"},
                status=400
            )

        requested_amount = Decimal(request.data.get("amount", "0"))

        # Max refundable = subtotal + deposit (exclude fee)
        if refund_type == "DEPOSIT_RETURN":
            max_refundable = payment.deposit_amount
        else:  # CANCELLATION
            max_refundable = payment.subtotal_amount + payment.deposit_amount

        remaining_refundable = max_refundable - payment.refunded_amount

        if remaining_refundable <= 0:
            return Response({"error": "Nothing left to refund"}, status=400)

        # Prevent over-refund
        refund_amount = min(requested_amount, remaining_refundable)

        if refund_amount <= 0:
            return Response({"error": "Invalid refund amount"}, status=400)

        try:
            stripe.Refund.create(
                payment_intent=payment.stripe_payment_intent_id,
                amount=int(refund_amount * 100),
                idempotency_key=f"deposit-{booking_id}",    
                metadata={
                    "refund_type": refund_type,
                    "booking_id": str(payment.booking_id),
                },
            )

            payment.refunded_amount += refund_amount
            payment.save(update_fields=["refunded_amount"])

        except stripe.error.StripeError as e:
            logger.exception(f"Stripe refund failed: {str(e)}")

            return Response(
                {"error": "Stripe refund failed"},
                status=502
            )

        return Response(
            {"message": "Refund requested"},
            status=200
        )
    
class InternalCreateManualPaymentView(APIView):
    """
    Called by Booking Service only.
    Used for admin manual bookings.
    """

    authentication_classes = [ServiceAuthentication]
    permission_classes = [IsInternalService]

    @transaction.atomic
    def post(self, request):

        booking_id = request.data.get("booking_id")
        user_id = request.data.get("user_id")
        amount = request.data.get("amount")
        payment_method = request.data.get("payment_method")

        if not booking_id or not amount:
            return Response(
                {"error": "booking_id and amount required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            amount = Decimal(amount)
        except Exception:
            return Response(
                {"error": "Invalid amount"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent duplicate manual payment
        existing = Payment.objects.filter(
            booking_id=booking_id
        ).first()

        if existing:
            return Response(
                {"error": "Payment already exists for this booking"},
                status=status.HTTP_400_BAD_REQUEST
            )

        payment = Payment.objects.create(
            booking_id=booking_id,
            user_id=user_id or "ADMIN_MANUAL",
            stripe_payment_intent_id=f"manual_{booking_id}",
            amount=amount,
            status=Payment.STATUS_SUCCEEDED,
            payment_method=payment_method or "MANUAL"
        )

        PaymentTransaction.objects.create(
            payment=payment,
            transaction_type=PaymentTransaction.TYPE_PAYMENT,
            amount=amount,
            stripe_reference="MANUAL_ENTRY"
        )

        return Response(
            {"message": "Manual payment recorded"},
            status=status.HTTP_201_CREATED
        )
    
class InternalReceiptDataView(APIView):
    """
    Internal endpoint.
    Called ONLY by Booking Service to fetch receipt data.
    """

    authentication_classes = [ServiceAuthentication]
    permission_classes = [IsInternalService]

    def get(self, request, booking_id):

        try:
            payment = Payment.objects.get(booking_id=booking_id)
        except Payment.DoesNotExist:
            return Response(
                {"error": "Payment not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            "booking_id": str(payment.booking_id),
            "amount": str(payment.amount),
            "currency": payment.currency,
            "status": payment.status,
            "payment_method": payment.payment_method,
            "paid_at": payment.stripe_created_at,
            "refunded_amount": str(payment.refunded_amount),
        })
import uuid, requests, logging
from datetime import timedelta
from decimal import Decimal
from django.conf import settings
from django.db.models import Sum
from django.utils import timezone
from django.utils.timezone import localtime
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Payment, PaymentTransaction, PaymentAlert
from .permissions import CanCreatePayments, CanManagePayments, CanViewPayments
from config.stripe_client import get_stripe

logger = logging.getLogger(__name__)

stripe = get_stripe()

class CreatePaymentIntentView(APIView):
    permission_classes = [CanCreatePayments]

    def post(self, request):
        booking_id = request.data.get("booking_id")

        if not booking_id:
            return Response({"error": "booking_id required"}, status=400)

        try:
            uuid.UUID(str(booking_id))
        except ValueError:
            return Response({"error": "Invalid booking_id format"}, status=400)

        # 1️⃣ Check existing payment
        existing_payment = Payment.objects.filter(
            booking_id=booking_id,
            status__in=[
                Payment.STATUS_CREATED,
                Payment.STATUS_REQUIRES_PAYMENT,
                Payment.STATUS_SUCCEEDED
            ],
        ).first()

        if existing_payment:
            intent = stripe.PaymentIntent.retrieve(
                existing_payment.stripe_payment_intent_id
            )

            return Response({
                "client_secret": intent.client_secret,
                "payment_intent_id": intent.id,
                "reused": True
            })

        # Validate booking with Booking Service
        response = requests.get(
            f"{settings.BOOKING_SERVICE_URL}/internal/bookings/{booking_id}/validate-for-payment/",
            headers={"Authorization": f"Bearer {settings.INTERNAL_SERVICE_TOKEN}"},
            timeout=5
        )

        if response.status_code != 200:
            return Response({"error": "Invalid booking"}, status=400)

        data = response.json()

        if not data.get("is_valid"):
            return Response({
                "error": "Booking not payable",
                "reason": data.get("reason")
            }, status=400)

        amount_decimal = Decimal(data["amount_due_now"])
        amount = int(amount_decimal * 100)

        # 2️⃣ Create Stripe payment intent
        intent = stripe.PaymentIntent.create(
            amount=amount,
            currency="myr",
            payment_method_types=["card", "fpx"],
            metadata={"booking_id": str(booking_id)},
        )

        # 3️⃣ Save payment record
        payment = Payment.objects.create(
            booking_id=booking_id,
            user_id=data["user_id"],
            stripe_payment_intent_id=intent.id,
            amount=amount_decimal,
            subtotal_amount=Decimal(data.get("subtotal_amount", "0")),
            deposit_amount=Decimal(data.get("deposit_amount", "0")),
            service_charge=Decimal(data.get("service_charge", "0")),
            status=Payment.STATUS_REQUIRES_PAYMENT
        )

        return Response({
            "client_secret": intent.client_secret,
            "payment_intent_id": intent.id
        })

class PaymentStatusView(APIView):
    """Check payment status for a booking"""
    permission_classes = [CanViewPayments]

    def get(self, request, booking_id):
        try:
            payment = Payment.objects.get(booking_id=booking_id)
            return Response({
                "booking_id": payment.booking_id,
                "status": payment.status,
                "amount": str(payment.amount),
                "paid_at": payment.stripe_created_at,
                "refunded_amount": str(payment.refunded_amount)
            })
        except Payment.DoesNotExist:
            return Response({"status": "no_payment"}, status=404)
        
class RefundPaymentView(APIView):

    def post(self, request, booking_id):

        payment = Payment.objects.get(booking_id=booking_id)

        amount = Decimal(request.data.get("amount"))
        refund_type = request.data.get("refund_type")

        stripe.Refund.create(
            payment_intent=payment.stripe_payment_intent_id,
            amount=int(amount * 100),
            metadata={"refund_type": refund_type},
        )

        return Response({"message": "Refund requested"})

# payments/views.py
class PaymentCompleteView(APIView):
    """Handle return from payment redirect"""
    permission_classes = []  # Public endpoint
    
    def get(self, request):
        payment_intent_id = request.query_params.get('payment_intent')
        redirect_status = request.query_params.get('redirect_status')
        
        logger.info(f"Payment return: {payment_intent_id} - {redirect_status}")
        
        return Response({
            "message": "Payment completed",
            "payment_intent": payment_intent_id,
            "status": redirect_status
        })

    def calculate_metrics(queryset):
        revenue_data = queryset.aggregate(
            subtotal=Sum("subtotal_amount")
        )

        subtotal = revenue_data["subtotal"] or Decimal("0.00")

        collected = queryset.aggregate(
            total=Sum("amount")
        )["total"] or Decimal("0.00")

        # refunds from transactions (correct way)
        refunds = PaymentTransaction.objects.filter(
            payment__in=queryset,
            transaction_type=PaymentTransaction.TYPE_REFUND
        ).aggregate(
            total=Sum("amount")
        )["total"] or Decimal("0.00")

        fees = queryset.aggregate(
            total=Sum("service_charge")
        )["total"] or Decimal("0.00")

        net_revenue = subtotal - refunds
        cashflow = collected - refunds
        profit = net_revenue - fees

        count = queryset.count()

        return {
            "net_revenue": str(net_revenue),
            "cashflow": str(cashflow),
            "fees": str(fees),
            "profit": str(profit),
            "total_bookings": count,
            "average_per_booking": str(
                (net_revenue / count).quantize(Decimal("0.01"))
            ) if count else "0.00"
        }
    

    

    

import requests, logging


from rest_framework.views import APIView, settings
from rest_framework.response import Response

from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.timezone import make_aware
from django.db import transaction
from decimal import Decimal, InvalidOperation
from datetime import datetime

from bookings.models import Booking
from bookings.permissions import IsInternalService
from config.authentication import ServiceAuthentication
from bookings.services.audit import log_system_action

logger = logging.getLogger(__name__)


# ==========================================================
# Validate Booking Before Creating Payment
# ==========================================================

class ValidateBookingForPaymentView(APIView):
    authentication_classes = [ServiceAuthentication]
    permission_classes = [IsInternalService]

    def get(self, request, id):
        try:
            booking = Booking.objects.get(id=id)

            # Expired check  
            if booking.expires_at and booking.expires_at < timezone.now():
                booking.status = Booking.STATUS_EXPIRED
                booking.save(update_fields=["status"])

                return Response({
                    "is_valid": False,
                    "reason": "Booking expired",
                    "status": "EXPIRED"
                })


            if booking.status == "EXPIRED":
                return Response({
                    "is_valid": False,
                    "reason": "Booking expired",
                    "status": "EXPIRED"
                })

            if booking.status != "PENDING":
                return Response({
                    "is_valid": False,
                    "reason": f"Booking status is {booking.status}"
                })

            return Response({
                "booking_id": str(booking.id),
                "user_id": booking.user_id,
                "amount_due_now": str(booking.amount_due_now),
                "subtotal_amount": str(booking.total_price),
                "deposit_amount": str(booking.security_deposit),
                "service_charge": str(booking.service_charge),
                "status": booking.status,
                "expires_at": booking.expires_at,
                "is_valid": True
            })

        except Booking.DoesNotExist:
            return Response({"error": "Booking not found"}, status=404)


# ==========================================================
# Confirm Booking After Successful Payment
# ==========================================================

class ConfirmBookingView(APIView):
    authentication_classes = [ServiceAuthentication]
    permission_classes = [IsInternalService]

    @transaction.atomic
    def post(self, request, id):
        try:
            logger.info("="*50)
            logger.info(f"ConfirmBookingView called for booking ID: {id}")
            logger.info(f"Request data: {request.data}")
            logger.info(f"Request headers: {dict(request.headers)}")
            
            from bookings.core.email.service import EmailService

            paid_amount = request.data.get("paid_amount")
            stripe_created_at = request.data.get("stripe_created_at")

            logger.info(f"Paid amount: {paid_amount}")
            logger.info(f"Stripe created at: {stripe_created_at}")

            # --------------------------------------------------
            # Get booking
            # --------------------------------------------------
            try:
                booking = Booking.objects.select_for_update().get(id=id)
                logger.info(f"Booking found: {booking.id}, current status: {booking.status}")
            except Booking.DoesNotExist:
                logger.error(f"Booking not found with id: {id}")
                return Response({"error": "Booking not found"}, status=404)
            except Exception as e:
                logger.error(f"Database error while fetching booking: {str(e)}")
                return Response({"error": "Database error"}, status=500)

            if booking.status == Booking.STATUS_CONFIRMED:
                logger.info(f"Booking {id} already confirmed")
                return Response({"message": "Already confirmed"})

            # --------------------------------------------------
            # Validate paid amount
            # --------------------------------------------------
            if not paid_amount:
                logger.error("Missing paid amount")
                return Response({"error": "Missing paid amount"}, status=400)

            try:
                paid_amount = Decimal(paid_amount)
                logger.info(f"Parsed paid amount: {paid_amount}")
            except Exception as e:
                logger.error(f"Invalid paid amount format: {paid_amount}, error: {str(e)}")
                return Response({"error": "Invalid paid amount"}, status=400)

            # --------------------------------------------------
            # Validate payment timing vs expiry
            # --------------------------------------------------
            if booking.expires_at and stripe_created_at:
                try:
                    logger.info(f"Booking expires at: {booking.expires_at}")
                    logger.info(f"Stripe created at raw: {stripe_created_at}")

                    # Handle different date formats
                    stripe_created_at_clean = stripe_created_at.replace("Z", "+00:00")
                    logger.info(f"Stripe created at cleaned: {stripe_created_at_clean}")
                    
                    stripe_time = datetime.fromisoformat(stripe_created_at_clean)
                    
                    # Make timezone aware if needed
                    if timezone.is_naive(stripe_time):
                        stripe_time = make_aware(stripe_time)
                        logger.info(f"Made stripe_time aware: {stripe_time}")
                    
                    logger.info(f"Final stripe_time: {stripe_time}")
                    logger.info(f"Booking expires_at: {booking.expires_at}")

                    if stripe_time > booking.expires_at:
                        logger.warning(f"Payment received after expiry: {stripe_time} > {booking.expires_at}")
                        return Response(
                            {"error": "Payment received after booking expired"},
                            status=400
                        )
                    
                    logger.info("Payment time validation passed")

                except ValueError as e:
                    logger.error(f"Invalid stripe_created_at format: {stripe_created_at}, error: {str(e)}")
                    return Response(
                        {"error": f"Invalid stripe_created_at format: {str(e)}"},
                        status=400
                    )
                except Exception as e:
                    logger.error(f"Unexpected error parsing date: {str(e)}")
                    return Response(
                        {"error": "Invalid stripe_created_at format"},
                        status=400
                    )

            # --------------------------------------------------
            # Confirm booking
            # --------------------------------------------------
            try:
                booking.status = Booking.STATUS_CONFIRMED
                booking.amount_paid = paid_amount

                booking.save(update_fields=[
                    "status",
                    "amount_paid"
                ])
                
                logger.info(f"Booking {id} confirmed with payment {paid_amount}")
                logger.info(f"New booking status: {booking.status}")
                logger.info(f"Amount paid: {booking.amount_paid}")

            except Exception as e:
                logger.error(f"Error saving booking: {str(e)}")
                return Response({"error": f"Failed to save booking: {str(e)}"}, status=500)

            # Log system action
            try:
                log_system_action(
                    action="BOOKING_CONFIRMED_BY_PAYMENT",
                    booking=booking,
                    metadata={
                        "paid_amount": str(paid_amount),
                    }
                )
                logger.info("System action logged")
            except Exception as e:
                logger.error(f"Failed to log system action: {str(e)}")
                # Don't fail the whole request for logging error

            # --------------------------------------------------
            # Send customer receipt email
            # --------------------------------------------------
            try:
                logger.info(f"Fetching receipt from payment service: {settings.PAYMENT_SERVICE_URL}/internal/payments/{booking.id}/receipt/")
                
                receipt_response = requests.get(
                    f"{settings.PAYMENT_SERVICE_URL}/internal/payments/{booking.id}/receipt/",
                    headers={
                        "Authorization": f"Bearer {settings.INTERNAL_SERVICE_TOKEN}"
                    },
                    timeout=5,
                )

                logger.info(f"Receipt response status: {receipt_response.status_code}")

                receipt_data = {}

                if receipt_response.status_code == 200:
                    try:
                        receipt_data = receipt_response.json()
                        logger.info("Receipt data received")
                    except Exception as e:
                        logger.warning(f"Receipt response not JSON: {str(e)}")

                logger.info(f"Sending confirmation email to: {booking.user_email}")
                
                EmailService().send_booking_confirmation(
                    booking=booking,
                    receipt_data=receipt_data,
                    user_email=booking.user_email,
                )
                
                logger.info("Confirmation email sent")

            except requests.exceptions.ConnectionError as e:
                logger.error(f"Cannot connect to payment service: {str(e)}")
                # Don't fail the whole request for email error
            except Exception as e:
                logger.exception(f"Customer email failed: {str(e)}")

            # --------------------------------------------------
            # Send admin notification
            # --------------------------------------------------
            try:
                EmailService().send_admin_booking_notification(booking)
                logger.info("Admin notification sent")
            except Exception as e:
                logger.exception(f"Admin email failed: {str(e)}")

            logger.info(f"Booking {id} confirmation completed successfully")
            logger.info("="*50)
            
            return Response({"message": "Booking confirmed"})

        except Exception as e:
            logger.exception(f"UNHANDLED EXCEPTION in ConfirmBookingView: {str(e)}")
            logger.info("="*50)
            return Response(
                {"error": f"Internal server error: {str(e)}"}, 
                status=500
            )

# ==========================================================
# Handle Payment Failed
# ==========================================================

class HandlePaymentFailedView(APIView):
    authentication_classes = [ServiceAuthentication]
    permission_classes = [IsInternalService]

    @transaction.atomic
    def post(self, request, id):
        try:
            booking = Booking.objects.select_for_update().get(id=id)
        except Booking.DoesNotExist:
            return Response({"error": "Booking not found"}, status=404)

        if booking.status == Booking.STATUS_PENDING:
            booking.status = Booking.STATUS_PAYMENT_FAILED
            booking.save(update_fields=["status"])
            logger.info(f"Booking {id} marked as payment failed")

        return Response({"status": "updated"})


# ==========================================================
# Booking Summary for Receipts
# ==========================================================

class BookingSummaryView(APIView):
    authentication_classes = [ServiceAuthentication]
    permission_classes = [IsInternalService]

    def get(self, request, id):
        try:
            booking = Booking.objects.select_related("property").get(id=id)
        except Booking.DoesNotExist:
            return Response({"error": "Booking not found"}, status=404)

        return Response({
            "booking_id": str(booking.id),
            "user_id": booking.user_id,
            "check_in": booking.check_in,
            "check_out": booking.check_out,
            "property_name": booking.property.name,
            "total_amount": str(booking.total_price),
            "amount_paid": str(booking.amount_paid),
            "status": booking.status,
            "created_at": booking.created_at
        })
    
class InternalCancelBookingView(APIView):

    authentication_classes = [ServiceAuthentication]
    permission_classes = [IsInternalService]

    def post(self, request, booking_id):

        logger.info(f"Internal cancel request received for booking {booking_id}")

        booking = get_object_or_404(Booking, id=booking_id)

        # Idempotency guard (Stripe/webhook retries)
        if booking.status == Booking.STATUS_CANCELLED:
            logger.info(f"Booking {booking_id} already cancelled")
            return Response({"message": "Booking already cancelled"}, status=200)

        try:
            booking.status = Booking.STATUS_CANCELLED
            booking.cancelled_at = timezone.now()
            booking.save(update_fields=["status", "cancelled_at"])

        except Exception as e:
            logger.exception(f"Internal cancel failed for {booking_id}: {str(e)}")
            return Response({"error": "Booking cancel failed"}, status=500)

        # Send cancellation email
        try:
            from bookings.core.email.service import EmailService

            EmailService().send_booking_cancelled(
                booking=booking,
                user_email=booking.user_email,
            )

        except Exception as e:
            logger.exception(f"Cancellation email failed for {booking_id}: {str(e)}")

        return Response({"message": "Booking cancelled"}, status=200)
    
class InternalRefundNotifyView(APIView):

    authentication_classes = [ServiceAuthentication]
    permission_classes = [IsInternalService]

    def post(self, request, id):

        logger.info(f"Refund notify payload: {request.data}")

        booking = get_object_or_404(Booking, id=id)

        # -----------------------------
        # VALIDATE refund_type
        # -----------------------------
        refund_type = request.data.get("refund_type")

        if not refund_type:
            logger.error("Missing refund_type in refund-notify")
            return Response({"error": "refund_type required"}, status=400)

        # -----------------------------
        # PARSE AMOUNT (once)
        # -----------------------------
        refund_amount_raw = request.data.get("amount")
        refund_amount = None

        if refund_amount_raw:
            try:
                refund_amount = Decimal(str(refund_amount_raw))
            except (InvalidOperation, TypeError):
                logger.error(f"Invalid refund amount received: {refund_amount_raw}")

        # ==============================
        # DEPOSIT RETURN (NO CANCEL)
        # ==============================
        if refund_type == "DEPOSIT_RETURN":
            logger.info(f"Deposit return for booking {id}")

            # Update refund amount on the booking
            try:
                update_fields = []
                if refund_amount is not None:
                    booking.refund_amount = (booking.refund_amount or Decimal("0.00")) + refund_amount
                    update_fields.append("refund_amount")

                if update_fields:
                    booking.save(update_fields=update_fields)

            except Exception as e:
                logger.exception(f"Failed to update refund amount for deposit return {id}: {str(e)}")
                return Response({"error": "Booking update failed"}, status=500)

            try:
                from bookings.core.email.service import EmailService

                email_service = EmailService()

                email_service.send_deposit_released(
                    booking=booking,
                    user_email=booking.user_email,
                    amount=refund_amount,
                    full_name=booking.full_name
                )
            except Exception as e:
                logger.exception(f"Email send failed: {e}")

            return Response({"message": "Deposit returned"}, status=200)

        # ==============================
        # CANCELLATION REFUND
        # ==============================
        if refund_type == "CANCELLATION":

            # Idempotency (webhook retries safe)
            if booking.status == Booking.STATUS_CANCELLED:
                logger.info(f"Booking {id} already cancelled")
                return Response({"message": "Booking already cancelled"}, status=200)

            try:
                booking.status = Booking.STATUS_CANCELLED
                booking.cancelled_at = timezone.now()

                update_fields = ["status", "cancelled_at"]

                if refund_amount is not None:
                    booking.refund_amount = refund_amount
                    update_fields.append("refund_amount")

                booking.save(update_fields=update_fields)

            except Exception as e:
                logger.exception(f"Booking update failed for {id}: {str(e)}")
                return Response({"error": "Booking update failed"}, status=500)

            # -----------------------------
            # SEND EMAILS
            # -----------------------------
            try:
                from bookings.core.email.service import EmailService

                email_service = EmailService()

                # Cancellation email
                email_service.send_booking_cancelled(
                    booking=booking,
                    user_email=booking.user_email
                )

                # Refund email
                email_service.send_refund_notification(
                    booking=booking,
                    user_email=booking.user_email,
                    refund_amount=refund_amount,
                )

            except Exception as e:
                logger.exception(f"Email sending failed for {id}: {str(e)}")

            return Response({"message": "Cancellation processed"}, status=200)

        # ==============================
        # UNKNOWN TYPE (SAFETY)
        # ==============================
        logger.error(f"Unknown refund_type received: {refund_type}")

        return Response(
            {"error": f"Invalid refund_type: {refund_type}"},
            status=400
        )

    

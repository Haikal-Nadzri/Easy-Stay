from django.core.management.base import BaseCommand
from payments.models import Payment
from django.conf import settings
import requests


class Command(BaseCommand):
    help = "Retry booking confirmation for successful payments"

    def handle(self, *args, **kwargs):

        payments = Payment.objects.filter(
            status=Payment.STATUS_SUCCEEDED
        )

        for payment in payments:
            try:
                response = requests.post(
                    f"{settings.BOOKING_SERVICE_URL}/internal/bookings/{payment.booking_id}/confirm/",
                    json={
                        "paid_amount": str(payment.amount),
                        "stripe_created_at": payment.stripe_created_at.isoformat()
                        if payment.stripe_created_at else None,
                    },
                    headers={
                        "Authorization": f"Bearer {settings.INTERNAL_SERVICE_TOKEN}"
                    },
                    timeout=5,
                )

                if response.status_code == 200:
                    self.stdout.write(
                        self.style.SUCCESS(
                            f"Confirmed {payment.booking_id}"
                        )
                    )

            except Exception:
                continue
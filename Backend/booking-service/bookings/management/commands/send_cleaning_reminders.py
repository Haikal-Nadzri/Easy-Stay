from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from bookings.models import Booking
from core.email.service import EmailService


class Command(BaseCommand):

    def handle(self, *args, **kwargs):

        tomorrow = timezone.now().date() + timedelta(days=1)

        bookings = Booking.objects.filter(
            status=Booking.STATUS_CONFIRMED,
            check_in=tomorrow
        )

        for booking in bookings:
            EmailService().send_cleaning_reminder(booking)
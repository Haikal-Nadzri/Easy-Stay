from django.core.management.base import BaseCommand
from django.utils import timezone
from bookings.models import Booking
from datetime import timedelta


class Command(BaseCommand):
    help = "Automatically mark past confirmed bookings as completed"

    def handle(self, *args, **kwargs):

        #today = timezone.now().date()
        today = timezone.now().date() + timedelta(days=3)

        bookings = Booking.objects.filter(
            status=Booking.STATUS_CONFIRMED,
            check_out__lt=today
        )

        count = 0

        for booking in bookings:
            booking.status = Booking.STATUS_COMPLETED
            booking.completed_at = timezone.now()
            booking.save(update_fields=["status", "completed_at"])
            count += 1

        self.stdout.write(
            self.style.SUCCESS(f"{count} bookings marked as completed")
        )
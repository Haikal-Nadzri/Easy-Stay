# bookings/services/expiry_worker.py - CORRECT VERSION
from django.utils import timezone
from bookings.models import Booking
import logging

logger = logging.getLogger(__name__)

def expire_pending_bookings():
    """
    Mark expired pending bookings as EXPIRED
    Runs every few minutes via cron
    """
    now = timezone.now()
    
    # Find all pending bookings that have expired
    expired = Booking.objects.filter(
        status=Booking.STATUS_PENDING,
        expires_at__lt=now
    )
    
    count = expired.count()
    
    if count > 0:
        # Update in bulk
        expired.update(status=Booking.STATUS_EXPIRED)
        logger.info(f"Expired {count} pending bookings")
        
        # Log details for debugging
        for booking in expired[:5]:  # Log first 5 as sample
            logger.debug(f"Expired booking {booking.id} - created at {booking.created_at}")
    
    return count
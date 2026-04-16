from decimal import Decimal
from datetime import timedelta
from django.utils import timezone


from datetime import datetime

def calculate_cancellation_refund(booking, cancellation_time):
    check_in_date = booking.check_in
    booking_time = booking.created_at

    days_before_checkin = (check_in_date - cancellation_time.date()).days
    hours_since_booking = (cancellation_time - booking_time).total_seconds() / 3600

    # 1. Same-day booking → no refund
    if days_before_checkin <= 0:
        return 0.0

    # 2. 24-hour full refund ONLY if far from check-in
    if hours_since_booking <= 24 and days_before_checkin > 14:
        return 1.0

    # 3. ≥14 days → 50% refund
    if days_before_checkin >= 14:
        return 0.5

    # 4. Otherwise → no refund
    return 0.0
from django.conf import settings
from ..pdf.receipt_generator import generate_receipt_pdf
from .provider import MailgunProvider

import bleach


# ------------------------------
# SANITIZER
# ------------------------------
def sanitize_text(value: str) -> str:
    if not value:
        return ""
    return bleach.clean(
        str(value),
        tags=[],          # disallow all HTML
        attributes={},    # no attributes
        strip=True
    )


class EmailService:
    """Centralized email service for booking communications (SANITIZED)"""

    def __init__(self):
        self.provider = MailgunProvider()
        self.base_url = settings.FRONTEND_URL
        self.admin_email = settings.ADMIN_EMAIL

    # ------------------------------
    # BASE STYLES
    # ------------------------------
    def _get_base_styles(self):
        return """
        <style>
        body{
            font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
            line-height:1.5;
            color:#1e293b;
            margin:0;
            padding:20px;
            background:#f8fafc;
        }
        .container{
            max-width:560px;
            margin:0 auto;
            background:#ffffff;
            border-radius:8px;
            overflow:hidden;
        }
        .header{
            color:white;
            padding:24px;
            text-align:center;
        }
        .header h1{
            margin:0;
            font-size:22px;
            font-weight:600;
        }
        .content{
            padding:32px;
        }
        .details{
            background:#f8fafc;
            border-left:3px solid #c09b5a;
            border-radius:6px;
            padding:20px;
            margin:24px 0;
        }
        .row{
            display:flex;
            margin:10px 0;
        }
        .label{
            width:160px;
            min-width:160px;
            color:#64748b;
            font-weight:500;
        }
        .value{
            flex:1;
            word-break:break-word;
        }
        .button{
            background:#c09b5a;
            color:white;
            padding:12px 28px;
            border-radius:6px;
            text-decoration:none;
            display:inline-block;
            margin-top:16px;
        }
        .note{
            background:#fef3c7;
            padding:14px;
            border-radius:6px;
            font-size:14px;
            margin-top:20px;
        }
        .footer{
            text-align:center;
            padding:20px;
            font-size:13px;
            color:#64748b;
            background:#f8fafc;
        }
        </style>
        """

    # ------------------------------
    # BASE TEMPLATE
    # ------------------------------
    def _render_email(self, title, header_color, body_html):
        return f"""
        <!DOCTYPE html>
        <html>
        <head>{self._get_base_styles()}</head>
        <body>
        <div class="container">

            <div class="header" style="background:{header_color};">
                <h1>{sanitize_text(title)}</h1>
            </div>

            <div class="content">
                {body_html}
            </div>

            <div class="footer">
                <p>{sanitize_text(self.admin_email)}</p>
            </div>

        </div>
        </body>
        </html>
        """

    # ------------------------------
    # FORMAT BOOKING DATA (SANITIZED)
    # ------------------------------
    def _format_booking_details(self, booking):
        return {
            "id": str(booking.id)[:8].upper(),
            "property": sanitize_text(booking.property.name),
            "guests": booking.number_of_guests,
            "guest_text": f"{booking.number_of_guests} guest" + ("s" if booking.number_of_guests != 1 else ""),
            "check_in": booking.check_in.strftime("%A, %B %d, %Y"),
            "check_out": booking.check_out.strftime("%A, %B %d, %Y"),
            "nights": (booking.check_out - booking.check_in).days,
            "amount": f"RM {booking.amount_paid}",
            "deposit": f"RM {booking.security_deposit}",
            "name": sanitize_text(booking.full_name),
            "email": sanitize_text(booking.user_email),
            "phone": sanitize_text(booking.phone_number),
        }

    # ------------------------------
    # BOOKING CONFIRMATION
    # ------------------------------
    def send_booking_confirmation(self, booking, receipt_data, user_email, full_name=""):

        d = self._format_booking_details(booking)
        pdf_buffer = generate_receipt_pdf(booking, receipt_data, full_name=full_name)

        safe_name = sanitize_text(full_name or d['name'])

        body = f"""
        <p>Dear <strong>{safe_name}</strong>,</p>
        <p>Your booking at <strong>{d['property']}</strong> has been confirmed.</p>

        <div class="details">
            <div class="row"><span class="label">Booking ID</span><span class="value">{d['id']}</span></div>
            <div class="row"><span class="label">Check-in</span><span class="value">{d['check_in']}</span></div>
            <div class="row"><span class="label">Check-out</span><span class="value">{d['check_out']}</span></div>
            <div class="row"><span class="label">Guests</span><span class="value">{d['guest_text']}</span></div>
            <div class="row"><span class="label">Total</span><span class="value">{d['amount']}</span></div>
        </div>

        <div style="text-align:center;">
            <a href="{self.base_url}/bookings/{booking.id}" class="button">
                View Booking
            </a>
        </div>
        """

        html = self._render_email("Booking Confirmed", "#c09b5a", body)

        return self.provider.send_email(
            to_email=user_email,
            subject=f"Booking Confirmed: {d['property']}",
            html=html,
            attachments=[{
                "filename": f"Receipt_{booking.id}.pdf",
                "file": pdf_buffer
            }]
        )

    # ------------------------------
    # BOOKING CANCELLED
    # ------------------------------
    def send_booking_cancelled(self, booking, user_email, full_name=""):

        d = self._format_booking_details(booking)
        safe_name = sanitize_text(full_name or d['name'])

        body = f"""
        <p>Dear <strong>{safe_name}</strong>,</p>
        <p>Your booking at <strong>{d['property']}</strong> has been cancelled.</p>

        <div class="details">
            <div class="row"><span class="label">Booking ID</span><span class="value">{d['id']}</span></div>
            <div class="row"><span class="label">Check-in</span><span class="value">{d['check_in']}</span></div>
            <div class="row"><span class="label">Check-out</span><span class="value">{d['check_out']}</span></div>
        </div>

        <div class="note">
        💰 Refund will be processed within 5–10 business days.
        </div>
        """

        html = self._render_email("Booking Cancelled", "#dc2626", body)

        return self.provider.send_email(
            to_email=user_email,
            subject=f"Booking Cancelled: {d['property']}",
            html=html
        )

    # ------------------------------
    # REFUND EMAIL
    # ------------------------------
    def send_refund_notification(self, booking, user_email, refund_amount=None, full_name=""):

        d = self._format_booking_details(booking)
        safe_name = sanitize_text(full_name or d['name'])
        amount = sanitize_text(str(refund_amount or booking.refund_amount))

        body = f"""
        <p>Dear <strong>{safe_name}</strong>,</p>
        <p>Your refund has been successfully processed.</p>

        <div class="details">
            <div class="row"><span class="label">Booking</span><span class="value">{d['id']}</span></div>
            <div class="row"><span class="label">Refund Amount</span><span class="value">RM {amount}</span></div>
            <div class="row"><span class="label">Processing Time</span><span class="value">5-10 business days</span></div>
        </div>
        """

        html = self._render_email("Refund Processed", "#2563eb", body)

        return self.provider.send_email(
            to_email=user_email,
            subject=f"Refund Processed: Booking #{d['id']}",
            html=html
        )

    # ------------------------------
    # ADMIN BOOKING ALERT
    # ------------------------------

    def send_admin_booking_notification(self, booking):

        d = self._format_booking_details(booking)

        safe_property = sanitize_text(d['property'])
        safe_name = sanitize_text(d['name'])

        body = f"""
        <p><strong>New booking received</strong></p>

        <div class="details">
            <div class="row"><span class="label">Property</span><span class="value">{safe_property}</span></div>
            <div class="row"><span class="label">Guest</span><span class="value">{safe_name}</span></div>
            <div class="row"><span class="label">Email</span><span class="value">{d['email']}</span></div>
            <div class="row"><span class="label">Phone</span><span class="value">{d['phone']}</span></div>
            <div class="row"><span class="label">Check-in</span><span class="value">{d['check_in']}</span></div>
            <div class="row"><span class="label">Check-out</span><span class="value">{d['check_out']}</span></div>
            <div class="row"><span class="label">Guests</span><span class="value">{d['guests']}</span></div>
            <div class="row"><span class="label">Total</span><span class="value">{d['amount']}</span></div>
        </div>
        """

        html = self._render_email("New Booking", "#c09b5a", body)

        return self.provider.send_email(
            to_email=self.admin_email,
            subject=f"New Booking: {safe_property} - {safe_name}",
            html=html
        )

    # ------------------------------
    # CLEANING REMINDER
    # ------------------------------

    def send_cleaning_reminder(self, booking):

        d = self._format_booking_details(booking)

        safe_property = sanitize_text(d['property'])

        body = f"""
        <p><strong>Cleaning required before check-in tomorrow.</strong></p>

        <div class="details">
            <div class="row"><span class="label">Property</span><span class="value">{safe_property}</span></div>
            <div class="row"><span class="label">Guest</span><span class="value">{d['name']}</span></div>
            <div class="row"><span class="label">Phone</span><span class="value">{d['phone']}</span></div>
            <div class="row"><span class="label">Guests</span><span class="value">{d['guests']}</span></div>
            <div class="row"><span class="label">Check-in</span><span class="value">{d['check_in']}</span></div>
        </div>

        <div class="note">
        ✅ Cleaning checklist: linens, towels, amenities, full unit cleaning.
        </div>
        """

        html = self._render_email("Cleaning Reminder", "#f59e0b", body)

        return self.provider.send_email(
            to_email=self.admin_email,
            subject=f"Cleaning Required: {safe_property}",
            html=html
        )
    
    # ------------------------------
    # DEPOSIT RELEASE EMAIL
    # ------------------------------

    def send_deposit_released(self, booking, user_email, amount, full_name=""):

        d = self._format_booking_details(booking)

        safe_name = sanitize_text(full_name or d['name'])
        safe_amount = sanitize_text(str(amount))

        body = f"""
        <p>Dear <strong>{safe_name}</strong>,</p>

        <p>Your security deposit for your stay at <strong>{d['property']}</strong> has been successfully refunded.</p>

        <div class="details">
            <div class="row"><span class="label">Booking ID</span><span class="value">{d['id']}</span></div>
            <div class="row"><span class="label">Refund Amount</span><span class="value">RM {safe_amount}</span></div>
            <div class="row"><span class="label">Check-out</span><span class="value">{d['check_out']}</span></div>
        </div>

        <div class="note">
        💰 The refunded amount may take 5–10 business days to appear in your account depending on your bank.
        </div>
        """

        html = self._render_email("Deposit Refunded", "#16a34a", body)

        return self.provider.send_email(
            to_email=user_email,
            subject=f"Deposit Refunded: Booking #{d['id']}",
            html=html
        )

    def send_review_request(self, booking, user_email, full_name=""):

        d = self._format_booking_details(booking)

        safe_name = sanitize_text(full_name or d['name'])
        safe_property = sanitize_text(d['property'])

        review_link = "https://www.google.com/maps/place/Ilham+Penarek/@5.5997844,102.8162046,17z/data=!4m23!1m11!3m10!1s0x31b701005b0a7f79:0x7f431a10ff463832!2sIlham+Penarek!5m2!4m1!1i2!8m2!3d5.5997791!4d102.8187795!10e7!16s%2Fg%2F11xdglfz16!3m10!1s0x31b701005b0a7f79:0x7f431a10ff463832!5m2!4m1!1i2!8m2!3d5.5997791!4d102.8187795!9m1!1b1!16s%2Fg%2F11xdglfz16?entry=ttu&g_ep=EgoyMDI2MDQwOC4wIKXMDSoASAFQAw%3D%3D"  # safe static URL

        body = f"""
        <p>Dear <strong>{safe_name}</strong>,</p>

        <p>We hope you had a great stay at <strong>{safe_property}</strong>!</p>

        <div style="text-align:center;">
            <a href="{review_link}" class="button">
                ⭐ Leave a Review on Google
            </a>
        </div>
        """

        html = self._render_email("How was your stay?", "#2563eb", body)

        return self.provider.send_email(
            to_email=user_email,
            subject=f"Leave a Review: {safe_property}",
            html=html
        )
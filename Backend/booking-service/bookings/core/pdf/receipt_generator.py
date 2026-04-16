from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    Image,
    Flowable,
)
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch, mm
from reportlab.lib.pagesizes import A4
from reportlab.lib.enums import TA_CENTER, TA_RIGHT, TA_LEFT
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.platypus import HRFlowable
from reportlab.graphics.shapes import Drawing, Line

from io import BytesIO
from decimal import Decimal
from django.conf import settings
from datetime import datetime
import os
import logging

logger = logging.getLogger(__name__)


class CurvedLine(Flowable):
    """Custom curved line for elegant separation"""
    def __init__(self, width, color=colors.HexColor('#c09b5a')):
        Flowable.__init__(self)
        self.width = width
        self.color = color

    def draw(self):
        self.canv.setStrokeColor(self.color)
        self.canv.setLineWidth(0.5)
        self.canv.line(0, 0, self.width, 0)


def generate_receipt_pdf(booking, receipt_data, full_name=""):
    """
    Generate a PDF receipt for a booking
    Args:
        booking: The booking object
        receipt_data: Dictionary with receipt data from payment service
        full_name: The guest's full name from the booking form
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer, 
        pagesize=A4,
        rightMargin=72,
        leftMargin=72,
        topMargin=72,
        bottomMargin=72,
    )

    elements = []
    styles = getSampleStyleSheet()

    # ---- Register Premium Fonts ----
    try:
        pdfmetrics.registerFont(TTFont('Garamond', 'Garamond.ttf'))
        title_font = 'Garamond'
    except:
        title_font = 'Helvetica-Bold'
    
    try:
        pdfmetrics.registerFont(TTFont('Garamond-Light', 'Garamond-Light.ttf'))
        body_font = 'Garamond-Light'
    except:
        body_font = 'Helvetica'

    # ---- Custom Styles ----
    title_style = ParagraphStyle(
        "TitleStyle",
        parent=styles["Heading1"],
        fontName=title_font,
        fontSize=28,
        leading=32,
        textColor=colors.HexColor('#2c3e50'),
        spaceAfter=10,
        alignment=TA_CENTER,
    )

    subtitle_style = ParagraphStyle(
        "SubtitleStyle",
        fontName=body_font,
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#7f8c8d'),
        spaceAfter=20,
        alignment=TA_CENTER,
    )

    section_title_style = ParagraphStyle(
        "SectionTitleStyle",
        fontName=title_font,
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#2c3e50'),
        spaceAfter=10,
        spaceBefore=20,
        alignment=TA_LEFT,
    )

    normal_style = ParagraphStyle(
        "NormalStyle",
        fontName=body_font,
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#34495e'),
        spaceAfter=4,
    )

    label_style = ParagraphStyle(
        "LabelStyle",
        fontName=body_font,
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#95a5a6'),
        spaceAfter=2,
    )

    value_style = ParagraphStyle(
        "ValueStyle",
        fontName=title_font,
        fontSize=11,
        leading=14,
        textColor=colors.HexColor('#2c3e50'),
        spaceAfter=4,
    )

    right_align_style = ParagraphStyle(
        "RightAlignStyle",
        fontName=body_font,
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#34495e'),
        alignment=TA_RIGHT,
    )

    footer_style = ParagraphStyle(
        "FooterStyle",
        fontName=body_font,
        fontSize=8,
        leading=12,
        textColor=colors.HexColor('#95a5a6'),
        alignment=TA_CENTER,
    )

    # ---- Decorative Header Line ----
    d = Drawing(500, 10)
    d.add(Line(0, 5, 500, 5, strokeColor=colors.HexColor('#c09b5a'), strokeWidth=1))
    elements.append(d)
    elements.append(Spacer(1, 20))

    # ---- Logo and Header ----
    current_dir = os.path.dirname(os.path.abspath(__file__))
    logo_path = os.path.join(current_dir, "assets", "ilham-penarek-logo-dark.png")

    if os.path.exists(logo_path):
        try:
            logo = Image(logo_path)

            # Desired display height
            desired_height = 0.8 * inch

            # Maintain aspect ratio
            aspect = logo.imageWidth / float(logo.imageHeight)

            logo.drawHeight = desired_height
            logo.drawWidth = desired_height * aspect

            logo.hAlign = "CENTER"

            elements.append(logo)
            elements.append(Spacer(1, 15))

            logger.info(f"Logo loaded successfully from: {logo_path}")

        except Exception as e:
            logger.warning(f"Failed to load logo: {str(e)}")
    else:
        logger.warning(f"Logo not found at path: {logo_path}")
    
    elements.append(Paragraph("PAYMENT RECEIPT", title_style))
    elements.append(Paragraph(f"Booking #{str(booking.id)[:8].upper()}", subtitle_style))
    elements.append(Spacer(1, 10))

    # ---- Receipt Date ----
    receipt_date = datetime.now().strftime("%B %d, %Y")
    elements.append(Paragraph(f"<b>Date Issued:</b> {receipt_date}", right_align_style))
    elements.append(Spacer(1, 20))

    # ---- Guest Information Section ----
    elements.append(Paragraph("GUEST INFORMATION", section_title_style))
    
    # Use full_name from parameter if provided, otherwise fallback to email username
    guest_name = full_name if full_name else booking.user_email.split('@')[0]
    
    # Create a two-column layout for guest info
    guest_data = [
        [
            Paragraph(f"<b>Name:</b> {guest_name}", normal_style),
            Paragraph(f"<b>Email:</b> {booking.user_email}", normal_style),
        ],
        [
            Paragraph(f"<b>Phone:</b> {booking.phone_number}", normal_style),
        ],
    ]
    
    guest_table = Table(guest_data, colWidths=[3*inch, 3*inch])
    guest_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
    ]))
    elements.append(guest_table)
    elements.append(Spacer(1, 15))

    # ---- Booking Details Section ----
    elements.append(Paragraph("BOOKING DETAILS", section_title_style))
    
    # Calculate nights
    nights = (booking.check_out - booking.check_in).days
    
    # Determine guest display text based on package or regular booking
    guest_display = f"{booking.number_of_guests} guests"
    if booking.package:
        guest_display = f"{booking.number_of_guests} guests (Package: {booking.package.name})"
    
    booking_details = [
        [Paragraph("<b>Property</b>", label_style), Paragraph(f"{booking.property.name}", value_style)],
        [Paragraph("<b>Number of Guests</b>", label_style), Paragraph(guest_display, value_style)],  # NEW LINE
        [Paragraph("<b>Check-in</b>", label_style), Paragraph(f"{booking.check_in.strftime('%A, %B %d, %Y')}", value_style)],
        [Paragraph("<b>Check-out</b>", label_style), Paragraph(f"{booking.check_out.strftime('%A, %B %d, %Y')}", value_style)],
        [Paragraph("<b>Nights</b>", label_style), Paragraph(f"{nights} nights", value_style)],
    ]
    
    details_table = Table(booking_details, colWidths=[1.5*inch, 4.5*inch])
    details_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(details_table)
    elements.append(Spacer(1, 20))

    # ---- Financial Summary Section ----
    elements.append(Paragraph("PAYMENT SUMMARY", section_title_style))
    elements.append(Spacer(1, 5))

    # Premium table styling
    data = [
        ["Description", "Amount (RM)"],
        ["Accommodation", f"{booking.total_price:.2f}"],
        ["Processing Fee", f"{booking.service_charge:.2f}"],
        ["Security Deposit", f"{booking.security_deposit:.2f}"],
    ]
    
    # Add add-ons if any
    if booking.addons.exists():
        addons_total = booking.addons_total
        data.insert(3, ["Add-ons", f"{addons_total:.2f}"])
    
    # Add activities if any
    if booking.activities.exists():
        activities_total = booking.activities_total
        data.insert(4, ["Activities", f"{activities_total:.2f}"])
    
    # Add total
    data.append(["TOTAL PAID", f"{booking.amount_paid:.2f}"])

    table = Table(data, colWidths=[4 * inch, 2 * inch])
    table.setStyle(
        TableStyle(
            [
                # Header styling
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f8f9fa')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#2c3e50')),
                ('FONTNAME', (0, 0), (-1, 0), title_font),
                ('FONTSIZE', (0, 0), (-1, 0), 11),
                ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('TOPPADDING', (0, 0), (-1, 0), 12),
                
                # Body styling
                ('FONTNAME', (0, 1), (-1, -2), body_font),
                ('FONTSIZE', (0, 1), (-1, -2), 10),
                ('ALIGN', (1, 1), (1, -2), 'RIGHT'),
                ('ALIGN', (0, 1), (0, -2), 'LEFT'),
                
                # Total row styling
                ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#f0f3f5')),
                ('FONTNAME', (0, -1), (-1, -1), title_font),
                ('FONTSIZE', (0, -1), (-1, -1), 12),
                ('TEXTCOLOR', (0, -1), (-1, -1), colors.HexColor('#c09b5a')),
                ('ALIGN', (0, -1), (0, -1), 'LEFT'),
                ('ALIGN', (1, -1), (1, -1), 'RIGHT'),
                
                # Grid
                ('GRID', (0, 0), (-1, -2), 0.5, colors.HexColor('#e9ecef')),
                ('LINEBELOW', (0, -2), (-1, -2), 1, colors.HexColor('#dee2e6')),
                ('LINEABOVE', (0, -1), (-1, -1), 1, colors.HexColor('#ced4da')),
                
                # Padding
                ('TOPPADDING', (0, 1), (-1, -1), 8),
                ('BOTTOMPADDING', (0, 1), (-1, -1), 8),
                ('LEFTPADDING', (0, 0), (-1, -1), 15),
                ('RIGHTPADDING', (0, 0), (-1, -1), 15),
            ]
        )
    )

    elements.append(table)
    elements.append(Spacer(1, 25))

    # ---- Payment Status (Simplified - just success message) ----
    status_color = colors.HexColor('#27ae60')  # Green for success
    
    # Simple payment status without method and transaction ID
    payment_status = [
        [Paragraph("Payment Status:", normal_style),
         Paragraph("✓ PAID SUCCESSFULLY", ParagraphStyle(
             "StatusStyle",
             fontName=title_font,
             fontSize=12,
             textColor=status_color,
         ))],
    ]
    
    status_table = Table(payment_status, colWidths=[1.5*inch, 4.5*inch])
    status_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(status_table)
    elements.append(Spacer(1, 20))

    # ---- Terms and Conditions ----
    terms_text = """
    <para>
        <font size=8>This is an electronically generated receipt. For any inquiries regarding this transaction, 
        please contact our support team at ilhampenarek@gmail.com or call +60 123-456-789.</font>
    </para>
    """
    elements.append(Paragraph(terms_text, footer_style))
    elements.append(Spacer(1, 10))

    # ---- Thank You Note ----
    thanks_style = ParagraphStyle(
        "ThanksStyle",
        fontName=title_font,
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#c09b5a'),
        alignment=TA_CENTER,
    )
    elements.append(Paragraph("Thank you for choosing Ilham Penarek Homestay!", thanks_style))
    elements.append(Paragraph("We look forward to hosting you!", thanks_style))
    elements.append(Spacer(1, 15))

    # ---- Footer Line ----
    d = Drawing(500, 10)
    d.add(Line(0, 5, 500, 5, strokeColor=colors.HexColor('#e9ecef'), strokeWidth=0.5))
    elements.append(d)

    # ---- Build PDF ----
    doc.build(elements)
    buffer.seek(0)

    return buffer
# payments/admin_report_views.py
import csv
from datetime import datetime, timedelta
from calendar import monthrange

from decimal import Decimal
from django.utils.timezone import localtime

from django.utils import timezone
from django.http import HttpResponse
from django.db.models import Sum, Count, Q
from django.db.models.functions import TruncDay, TruncMonth

from rest_framework.views import APIView
from rest_framework.response import Response

from payments.models import Payment, PaymentTransaction, PaymentAlert
from payments.permissions import CanViewPayments, CanManagePayments

VALID_PAYMENT_STATUSES = [
    Payment.STATUS_SUCCEEDED,
    Payment.STATUS_REFUNDED,
    Payment.STATUS_PARTIALLY_REFUNDED,
]

def validate_year_month(year, month):
    """Validate year and month values"""
    current_year = timezone.now().year
    
    if year < 2020 or year > current_year + 1:
        raise ValueError(f"Year must be between 2020 and {current_year + 1}")
    
    if month < 1 or month > 12:
        raise ValueError("Month must be between 1 and 12")

def make_range(year, month):
    start = timezone.make_aware(datetime(year, month, 1))
    last_day = monthrange(year, month)[1]
    end = timezone.make_aware(datetime(year, month, last_day, 23, 59, 59))
    return start, end, last_day

class RevenueKPIWithTrendView(APIView):
    permission_classes = [CanViewPayments]

    def get(self, request):
        now = timezone.now()
        year = now.year

        # -----------------------------
        # BASE PAYMENTS
        # -----------------------------
        payments = Payment.objects.filter(
            status__in=VALID_PAYMENT_STATUSES
        )

        # -----------------------------
        # TOTAL NET REVENUE
        # -----------------------------
        subtotal = payments.aggregate(
            total=Sum("subtotal_amount")
        )["total"] or Decimal("0.00")

        deposit_total = payments.aggregate(
            total=Sum("deposit_amount")
        )["total"] or Decimal("0.00")

        total_refunded = PaymentTransaction.objects.filter(
            payment__in=payments,
            transaction_type=PaymentTransaction.TYPE_REFUND
        ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        deposit_refunded = min(total_refunded, deposit_total)
        stay_refunded = max(total_refunded - deposit_refunded, Decimal("0.00"))

        net_revenue = subtotal - stay_refunded

        # -----------------------------
        # TODAY REVENUE
        # -----------------------------
        today_start = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0)

        today_payments = payments.filter(created_at__gte=today_start)

        today_subtotal = today_payments.aggregate(
            total=Sum("subtotal_amount")
        )["total"] or Decimal("0.00")

        today_deposit_total = today_payments.aggregate(
            total=Sum("deposit_amount")
        )["total"] or Decimal("0.00")

        today_refunded = PaymentTransaction.objects.filter(
            payment__in=today_payments,
            transaction_type=PaymentTransaction.TYPE_REFUND
        ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        today_deposit_refunded = min(today_refunded, today_deposit_total)
        today_stay_refunded = max(today_refunded - today_deposit_refunded, Decimal("0.00"))

        today_net = today_subtotal - today_stay_refunded

        # -----------------------------
        # MONTHLY TREND (FOR GRAPH)
        # -----------------------------
        monthly_data = []

        for m in range(1, 13):
            start = timezone.make_aware(datetime(year, m, 1))
            end = timezone.make_aware(datetime(year, m, monthrange(year, m)[1], 23, 59, 59))

            month_payments = payments.filter(
                created_at__range=(start, end)
            )

            subtotal_m = month_payments.aggregate(
                total=Sum("subtotal_amount")
            )["total"] or Decimal("0.00")

            deposit_m = month_payments.aggregate(
                total=Sum("deposit_amount")
            )["total"] or Decimal("0.00")

            refunded_m = PaymentTransaction.objects.filter(
                payment__in=month_payments,
                transaction_type=PaymentTransaction.TYPE_REFUND
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

            deposit_refunded_m = min(refunded_m, deposit_m)
            stay_refunded_m = max(refunded_m - deposit_refunded_m, Decimal("0.00"))

            net_m = subtotal_m - stay_refunded_m

            monthly_data.append({
                "month": datetime(year, m, 1).strftime("%b"),
                "revenue": float(net_m),
            })

        # -----------------------------
        # RESPONSE
        # -----------------------------
        return Response({
            "total_revenue": f"RM {net_revenue:.2f}",
            "today_revenue": f"RM {today_net:.2f}",
            "trend": monthly_data
        })
    
class FinancialDashboardSummaryView(APIView):
    """
    Financial dashboard summary (correct + production-ready)
    """
    permission_classes = [CanViewPayments]

    def get(self, request):

        now = timezone.now()

        # -----------------------------
        # TIME RANGES
        # -----------------------------
        thirty_days_ago = now - timedelta(days=30)

        local_now = localtime(now)

        today_start_local = local_now.replace(hour=0, minute=0, second=0, microsecond=0)

        today_start = today_start_local.astimezone()

        week_start = today_start - timedelta(days=today_start.weekday())

        # -----------------------------
        # BASE QUERYSET (VALID PAYMENTS)
        # -----------------------------
        base_queryset = Payment.objects.filter(
            status__in=[
                Payment.STATUS_SUCCEEDED,
                Payment.STATUS_REFUNDED,
                Payment.STATUS_PARTIALLY_REFUNDED
            ]
        )

        payments_30_days = base_queryset.filter(
            created_at__gte=thirty_days_ago
        )

        payments_today = base_queryset.filter(
            created_at__gte=today_start
        )

        payments_week = base_queryset.filter(
            created_at__gte=week_start
        )

        # -----------------------------
        # REUSABLE METRIC FUNCTION
        # -----------------------------
        def calculate_metrics(queryset):
            subtotal = queryset.aggregate(
                total=Sum("subtotal_amount")
            )["total"] or Decimal("0.00")

            collected = queryset.aggregate(
                total=Sum("amount")
            )["total"] or Decimal("0.00")

            deposit_total = queryset.aggregate(
                total=Sum("deposit_amount")
            )["total"] or Decimal("0.00")

            fees = queryset.aggregate(
                total=Sum("service_charge")
            )["total"] or Decimal("0.00")

            total_refunded = PaymentTransaction.objects.filter(
                payment__in=queryset,
                transaction_type=PaymentTransaction.TYPE_REFUND
            ).aggregate(
                total=Sum("amount")
            )["total"] or Decimal("0.00")

            deposit_refunded = min(total_refunded, deposit_total)   
            stay_refunded = max(total_refunded - deposit_refunded, Decimal("0.00"))  

            net_revenue = subtotal - stay_refunded

            cashflow = collected - total_refunded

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

        # -----------------------------
        # RECENT TRANSACTIONS (LAST 30 DAYS)
        # -----------------------------
        recent = PaymentTransaction.objects.filter(
            created_at__gte=thirty_days_ago
        ).select_related("payment").order_by("-created_at")[:10]

        # -----------------------------
        # ALERTS
        # -----------------------------
        alerts = PaymentAlert.objects.filter(
            resolved=False,
            created_at__gte=thirty_days_ago
        ).count()

        # -----------------------------
        # RESPONSE
        # -----------------------------
        return Response({
            "today": calculate_metrics(payments_today),
            "this_week": calculate_metrics(payments_week),
            "last_30_days": calculate_metrics(payments_30_days),

            "recent_transactions": [
                {
                    "date": t.created_at,
                    "type": t.transaction_type,
                    "amount": str(t.amount),
                    "booking_id": t.payment.booking_id
                }
                for t in recent
            ],

            "pending_alerts": alerts,
        })

class MonthlyRevenueReportView(APIView):
    permission_classes = [CanViewPayments]

    def get(self, request):
        year = int(request.query_params.get("year", timezone.now().year))
        month = int(request.query_params.get("month", timezone.now().month))

        start_date = timezone.make_aware(datetime(year, month, 1))
        end_date = start_date + timedelta(days=monthrange(year, month)[1])
        days_in_month = monthrange(year, month)[1]

        # -----------------------------
        # TRANSACTIONS
        # -----------------------------
        transactions = PaymentTransaction.objects.filter(
            created_at__gte=start_date,
            created_at__lt=end_date
        )

        payment_txns = transactions.filter(
            transaction_type=PaymentTransaction.TYPE_PAYMENT
        )
        refund_txns = transactions.filter(
            transaction_type=PaymentTransaction.TYPE_REFUND
        )

        collected = payment_txns.aggregate(
            total=Sum("amount")
        )["total"] or Decimal("0.00")

        total_refunded = refund_txns.aggregate(
            total=Sum("amount")
        )["total"] or Decimal("0.00")

        payment_count = payment_txns.count()
        refund_count = refund_txns.count()

        # -----------------------------
        # REVENUE (exclude deposit + fee)
        # -----------------------------
        payments = Payment.objects.filter(
            created_at__gte=start_date,
            created_at__lt=end_date,
            status__in=[
                Payment.STATUS_SUCCEEDED,
                Payment.STATUS_REFUNDED,
                Payment.STATUS_PARTIALLY_REFUNDED,
            ]
        )

        subtotal = payments.aggregate(
            total=Sum("subtotal_amount")
        )["total"] or Decimal("0.00")

        deposit_total = payments.aggregate(
            total=Sum("deposit_amount")
        )["total"] or Decimal("0.00")

        fees_total = payments.aggregate(
            total=Sum("service_charge")
        )["total"] or Decimal("0.00")

        successful_bookings = payments.count()

        # Split refund into deposit vs stay portions
        deposit_refunded = min(total_refunded, deposit_total)
        stay_refunded = max(total_refunded - deposit_refunded, Decimal("0.00"))

        net_revenue = subtotal - stay_refunded
        cashflow = collected - total_refunded

        # -----------------------------
        # AVERAGES
        # -----------------------------
        avg_daily = (net_revenue / days_in_month).quantize(Decimal("0.01"))
        avg_per_booking = (
            (net_revenue / successful_bookings).quantize(Decimal("0.01"))
            if successful_bookings else Decimal("0.00")
        )

        # -----------------------------
        # DAILY BREAKDOWN
        # -----------------------------
        daily_breakdown = []

        for day in range(1, days_in_month + 1):
            day_start = timezone.make_aware(datetime(year, month, day, 0, 0, 0))
            day_end = timezone.make_aware(datetime(year, month, day, 23, 59, 59))

            day_txns = PaymentTransaction.objects.filter(
                created_at__range=(day_start, day_end)
            )

            day_collected = day_txns.filter(
                transaction_type=PaymentTransaction.TYPE_PAYMENT
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

            day_total_refunded = day_txns.filter(
                transaction_type=PaymentTransaction.TYPE_REFUND
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

            day_payments = Payment.objects.filter(
                created_at__range=(day_start, day_end),
                status__in=[
                    Payment.STATUS_SUCCEEDED,
                    Payment.STATUS_REFUNDED,
                    Payment.STATUS_PARTIALLY_REFUNDED,
                ]
            )

            day_subtotal = day_payments.aggregate(
                total=Sum("subtotal_amount")
            )["total"] or Decimal("0.00")

            day_deposit_total = day_payments.aggregate(
                total=Sum("deposit_amount")
            )["total"] or Decimal("0.00")

            day_fees = day_payments.aggregate(
                total=Sum("service_charge")
            )["total"] or Decimal("0.00")

            day_bookings = day_payments.count()

            # Split refunds
            day_deposit_refunded = min(day_total_refunded, day_deposit_total)
            day_stay_refunded = max(
                day_total_refunded - day_deposit_refunded, Decimal("0.00")
            )

            day_net = day_subtotal - day_stay_refunded
            day_cashflow = day_collected - day_total_refunded

            current_date = datetime(year, month, day)

            daily_breakdown.append({
                "day": day,
                "date": current_date.strftime("%Y-%m-%d"),
                "day_name": current_date.strftime("%A"),
                "collected": f"RM {day_collected:.2f}",
                "refunded": f"RM {day_total_refunded:.2f}",
                "gross_revenue": f"RM {day_subtotal:.2f}",
                "net_revenue": f"RM {day_net:.2f}",
                "cashflow": f"RM {day_cashflow:.2f}",
                "fees": f"RM {day_fees:.2f}",
                "bookings": day_bookings,
                "has_data": day_bookings > 0 or day_collected > 0,
            })

        # -----------------------------
        # RESPONSE
        # -----------------------------
        return Response({
            "year": year,
            "month": month,
            "month_name": datetime(year, month, 1).strftime("%B"),
            "summary": {
                "total_collected": f"RM {collected:.2f}",
                "total_refunded": f"RM {total_refunded:.2f}",
                "gross_revenue": f"RM {subtotal:.2f}",
                "net_revenue": f"RM {net_revenue:.2f}",
                "cashflow": f"RM {cashflow:.2f}",
                "fees": f"RM {fees_total:.2f}",
                "payment_transactions": payment_count,
                "refund_transactions": refund_count,
                "successful_bookings": successful_bookings,
            },
            "averages": {
                "avg_daily": f"RM {avg_daily:.2f}",
                "avg_per_booking": f"RM {avg_per_booking:.2f}",
            },
            "daily_breakdown": daily_breakdown,
            "note": "Revenue excludes deposit and processing fees"
        })

class MonthlyRevenueCSVExportView(APIView):
    permission_classes = [CanManagePayments]

    def get(self, request):
        year_param = request.query_params.get("year")
        month_param = request.query_params.get("month")

        if not year_param or not month_param:
            return Response(
                {"error": "year and month are required"},
                status=400
            )

        try:
            year = int(year_param)
            month = int(month_param)
            validate_year_month(year, month)
        except ValueError as e:
            return Response({"error": str(e)}, status=400)

        start_date, end_date, _ = make_range(year, month)

        transactions = (
            PaymentTransaction.objects
            .filter(created_at__gte=start_date, created_at__lt=end_date)
            .select_related("payment")
            .order_by("created_at")
        )

        response = HttpResponse(content_type="text/csv")
        filename = f"homestay_revenue_{year}_{month:02d}.csv"
        response["Content-Disposition"] = f'attachment; filename="{filename}"'

        writer = csv.writer(response)
        writer.writerow([
            "Date", "Time", "Booking ID", "Type",
            "Amount (RM)", "Status", "Stripe Reference"
        ])

        for tx in transactions:
            writer.writerow([
                tx.created_at.strftime("%Y-%m-%d"),
                tx.created_at.strftime("%H:%M"),
                tx.payment.booking_id,
                "Payment" if tx.transaction_type == "PAYMENT" else "Refund",
                f"{tx.amount:.2f}",
                tx.payment.status,
                tx.stripe_reference
            ])

        return response

class YearlyRevenueReportView(APIView):
    permission_classes = [CanViewPayments]

    def get(self, request):
        year_param = request.query_params.get("year")
        now = timezone.now()
        year = int(year_param) if year_param else now.year

        if year < 2020 or year > now.year + 1:
            return Response({"error": "Invalid year"}, status=400)

        start = timezone.make_aware(datetime(year, 1, 1))
        end = timezone.make_aware(datetime(year, 12, 31, 23, 59, 59))

        # -----------------------------
        # YEARLY TOTALS
        # -----------------------------
        all_transactions = PaymentTransaction.objects.filter(
            created_at__range=(start, end)
        )

        collected_year = all_transactions.filter(
            transaction_type=PaymentTransaction.TYPE_PAYMENT
        ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        total_refunded_year = all_transactions.filter(
            transaction_type=PaymentTransaction.TYPE_REFUND
        ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        all_payments = Payment.objects.filter(
            created_at__range=(start, end),
            status__in=[
                Payment.STATUS_SUCCEEDED,
                Payment.STATUS_REFUNDED,
                Payment.STATUS_PARTIALLY_REFUNDED,
            ]
        )

        subtotal_year = all_payments.aggregate(
            total=Sum("subtotal_amount")
        )["total"] or Decimal("0.00")

        deposit_total_year = all_payments.aggregate(
            total=Sum("deposit_amount")
        )["total"] or Decimal("0.00")

        fees_year = all_payments.aggregate(
            total=Sum("service_charge")
        )["total"] or Decimal("0.00")

        total_bookings_year = all_payments.count()

        # Split refunds correctly
        deposit_refunded_year = min(total_refunded_year, deposit_total_year)
        stay_refunded_year = max(
            total_refunded_year - deposit_refunded_year, Decimal("0.00")
        )

        net_revenue_year = subtotal_year - stay_refunded_year
        cashflow_year = collected_year - total_refunded_year

        avg_monthly = (net_revenue_year / 12).quantize(Decimal("0.01"))
        avg_per_booking = (
            (net_revenue_year / total_bookings_year).quantize(Decimal("0.01"))
            if total_bookings_year else Decimal("0.00")
        )

        # -----------------------------
        # MONTHLY BREAKDOWN
        # -----------------------------
        monthly_breakdown = []

        for m in range(1, 13):
            month_start = timezone.make_aware(datetime(year, m, 1))
            last_day = monthrange(year, m)[1]
            month_end = timezone.make_aware(
                datetime(year, m, last_day, 23, 59, 59)
            )

            month_txns = PaymentTransaction.objects.filter(
                created_at__range=(month_start, month_end)
            )

            month_collected = month_txns.filter(
                transaction_type=PaymentTransaction.TYPE_PAYMENT
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

            month_total_refunded = month_txns.filter(
                transaction_type=PaymentTransaction.TYPE_REFUND
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

            month_payments = Payment.objects.filter(
                created_at__range=(month_start, month_end),
                status__in=[
                    Payment.STATUS_SUCCEEDED,
                    Payment.STATUS_REFUNDED,
                    Payment.STATUS_PARTIALLY_REFUNDED,
                ]
            )

            month_subtotal = month_payments.aggregate(
                total=Sum("subtotal_amount")
            )["total"] or Decimal("0.00")

            month_deposit_total = month_payments.aggregate(
                total=Sum("deposit_amount")
            )["total"] or Decimal("0.00")

            month_fees = month_payments.aggregate(
                total=Sum("service_charge")
            )["total"] or Decimal("0.00")

            month_bookings = month_payments.count()

            # Split refunds
            month_deposit_refunded = min(month_total_refunded, month_deposit_total)
            month_stay_refunded = max(
                month_total_refunded - month_deposit_refunded, Decimal("0.00")
            )

            month_net = month_subtotal - month_stay_refunded
            month_cashflow = month_collected - month_total_refunded

            # % of yearly net revenue
            percentage = (
                (month_net / net_revenue_year * 100).quantize(Decimal("0.1"))
                if net_revenue_year > 0 else Decimal("0.0")
            )

            monthly_breakdown.append({
                "month": m,
                "month_name": datetime(year, m, 1).strftime("%B"),
                "collected": f"RM {month_collected:.2f}",
                "refunded": f"RM {month_total_refunded:.2f}",
                "gross_revenue": f"RM {month_subtotal:.2f}",
                "net_revenue": f"RM {month_net:.2f}",
                "cashflow": f"RM {month_cashflow:.2f}",
                "fees": f"RM {month_fees:.2f}",
                "bookings": month_bookings,
                "percentage_of_year": f"{percentage}%",
            })

        return Response({
            "year": year,
            "summary": {
                "total_collected": f"RM {collected_year:.2f}",
                "total_refunded": f"RM {total_refunded_year:.2f}",
                "gross_revenue": f"RM {subtotal_year:.2f}",
                "net_revenue": f"RM {net_revenue_year:.2f}",
                "cashflow": f"RM {cashflow_year:.2f}",
                "fees": f"RM {fees_year:.2f}",
                "total_bookings": total_bookings_year,
                "avg_monthly": f"RM {avg_monthly:.2f}",
                "avg_per_booking": f"RM {avg_per_booking:.2f}",
            },
            "monthly_breakdown": monthly_breakdown,
        })


class YearlyRevenueCSVExportView(APIView):
    permission_classes = [CanManagePayments]

    def get(self, request):
        year_param = request.query_params.get("year")

        if not year_param:
            return Response({"error": "year is required"}, status=400)

        try:
            year = int(year_param)
            now = timezone.now()
            if year < 2020 or year > now.year + 1:
                raise ValueError("Invalid year")
        except ValueError as e:
            return Response({"error": str(e)}, status=400)

        start = timezone.make_aware(datetime(year, 1, 1))
        end = timezone.make_aware(datetime(year, 12, 31, 23, 59, 59))

        transactions = (
            PaymentTransaction.objects
            .filter(created_at__range=(start, end))
            .select_related("payment")
            .order_by("created_at")
        )

        response = HttpResponse(content_type="text/csv")
        filename = f"homestay_revenue_{year}.csv"
        response["Content-Disposition"] = f'attachment; filename="{filename}"'

        writer = csv.writer(response)

        # Header
        writer.writerow([
            "Month", "Date", "Time", "Booking ID",
            "Type", "Amount (RM)", "Status", "Stripe Reference"
        ])

        # Rows
        for tx in transactions:
            writer.writerow([
                tx.created_at.strftime("%B"),
                tx.created_at.strftime("%Y-%m-%d"),
                tx.created_at.strftime("%H:%M"),
                tx.payment.booking_id,
                "Payment" if tx.transaction_type == "PAYMENT" else "Refund",
                f"{tx.amount:.2f}",
                tx.payment.status,
                tx.stripe_reference,
            ])

        # Monthly summary section at the bottom
        writer.writerow([])
        writer.writerow(["--- MONTHLY SUMMARY ---"])
        writer.writerow([
            "Month", "Collected (RM)", "Refunded (RM)",
            "Net Revenue (RM)", "Bookings"
        ])

        for m in range(1, 13):
            month_start = timezone.make_aware(datetime(year, m, 1))
            last_day = monthrange(year, m)[1]
            month_end = timezone.make_aware(
                datetime(year, m, last_day, 23, 59, 59)
            )

            month_txns = PaymentTransaction.objects.filter(
                created_at__range=(month_start, month_end)
            )

            collected = month_txns.filter(
                transaction_type=PaymentTransaction.TYPE_PAYMENT
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

            total_refunded = month_txns.filter(
                transaction_type=PaymentTransaction.TYPE_REFUND
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

            month_payments = Payment.objects.filter(
                created_at__range=(month_start, month_end),
                status__in=[
                    Payment.STATUS_SUCCEEDED,
                    Payment.STATUS_REFUNDED,
                    Payment.STATUS_PARTIALLY_REFUNDED,
                ]
            )

            subtotal = month_payments.aggregate(
                total=Sum("subtotal_amount")
            )["total"] or Decimal("0.00")

            deposit_total = month_payments.aggregate(
                total=Sum("deposit_amount")
            )["total"] or Decimal("0.00")

            bookings = month_payments.count()

            deposit_refunded = min(total_refunded, deposit_total)
            stay_refunded = max(
                total_refunded - deposit_refunded, Decimal("0.00")
            )
            net = subtotal - stay_refunded

            writer.writerow([
                datetime(year, m, 1).strftime("%B"),
                f"{collected:.2f}",
                f"{total_refunded:.2f}",
                f"{net:.2f}",
                bookings,
            ])

        return response

    

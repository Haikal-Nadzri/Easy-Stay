from django.urls import path
from .core.health import HealthCheckView
from .admin_action.admin_views import (
    RefundPaymentView,
    ReleaseDepositView,
    ReplayStripeEventView,
    PendingAlertsView,
    StripeEventsView
)
from .webhooks.webhooks import stripe_webhook
from .internal.internal_views import InternalCreateManualPaymentView, InternalReceiptDataView, InternalRefundPaymentView
from .admin_action.admin_report_views import (
    MonthlyRevenueReportView,
    MonthlyRevenueCSVExportView,
    FinancialDashboardSummaryView,
    RevenueKPIWithTrendView,
    YearlyRevenueReportView,  
    YearlyRevenueCSVExportView
)
from .views import (
    CreatePaymentIntentView,
    PaymentStatusView,

    PaymentCompleteView
)

urlpatterns = [
    path("health/", HealthCheckView.as_view()),
    # Customer endpoints
    path("payments/create/", CreatePaymentIntentView.as_view()),
    path("payments/<uuid:booking_id>/status/", PaymentStatusView.as_view()),
    path("payments/payment-completed/", PaymentCompleteView.as_view()),
    # Admin Payment operations
    path("admin/payments/refund/", RefundPaymentView.as_view()),
    path("admin/payments/release-deposit/", ReleaseDepositView.as_view()),
    path("admin/payments/events/<str:event_id>/replay/",ReplayStripeEventView.as_view()),
    # Alerts
    path("admin/payments/alerts/", PendingAlertsView.as_view()),
    path("admin/payments/alerts/<int:alert_id>/resolve/", PendingAlertsView.as_view()),
    path("admin/payments/stripe-events/", StripeEventsView.as_view()),
    # Reports
    path("payments/reports/financial-summary/", FinancialDashboardSummaryView.as_view()),
    path("payments/reports/monthly/", MonthlyRevenueReportView.as_view()),
    path("payments/reports/monthly/export-csv/", MonthlyRevenueCSVExportView.as_view()),
    path("payments/reports/yearly/", YearlyRevenueReportView.as_view()),
    path("payments/reports/yearly/export-csv/", YearlyRevenueCSVExportView.as_view()),
    # Webhook (public - no auth)
    path("webhooks/stripe/", stripe_webhook),
    # Internal views
    path("internal/payments/<uuid:booking_id>/refund/", InternalRefundPaymentView.as_view()),
    path("internal/payments/manual/", InternalCreateManualPaymentView.as_view()),
    path("internal/payments/<uuid:booking_id>/receipt/", InternalReceiptDataView.as_view()),

    path("admin/kpi/revenue-with-trend/", RevenueKPIWithTrendView.as_view()),
]


from django.contrib import admin
from .models import (
    Payment,
    StripeEvent,
    PaymentTransaction,
    PaymentAlert,
)


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """
    Admin for payments
    """
    list_display = [
        'booking_id',
        'user_id',
        'amount',
        'currency',
        'status',
        'refunded_amount',
        'stripe_created_at',
        'created_at'
    ]
    
    list_filter = [
        'status',
        'currency',
        'created_at',
        'stripe_created_at'
    ]
    
    search_fields = [
        'booking_id',
        'user_id',
        'stripe_payment_intent_id'
    ]
    
    readonly_fields = [
        'created_at',
        'updated_at',
        'stripe_created_at',
        'stripe_payment_intent_id'
    ]
    
    list_per_page = 50
    ordering = ['-created_at']


@admin.register(PaymentTransaction)
class PaymentTransactionAdmin(admin.ModelAdmin):
    """
    Admin for payment transactions
    """
    list_display = [
        'payment',
        'transaction_type',
        'amount',
        'stripe_reference',
        'created_at'
    ]
    
    list_filter = [
        'transaction_type',
        'created_at'
    ]
    
    search_fields = [
        'payment__booking_id',
        'stripe_reference'
    ]
    
    readonly_fields = ['created_at']
    list_per_page = 50
    ordering = ['-created_at']


@admin.register(StripeEvent)
class StripeEventAdmin(admin.ModelAdmin):
    """
    Admin for Stripe webhook events
    """
    list_display = [
        'event_id',
        'event_type',
        'processed',
        'created_at',
        'processed_at'
    ]
    
    list_filter = [
        'event_type',
        'processed',
        'created_at'
    ]
    
    search_fields = [
        'event_id',
        'event_type'
    ]
    
    readonly_fields = [
        'event_id',
        'event_type',
        'payload',
        'created_at',
        'processed_at'
    ]
    
    list_per_page = 50
    ordering = ['-created_at']


@admin.register(PaymentAlert)
class PaymentAlertAdmin(admin.ModelAdmin):
    """
    Admin for payment alerts
    """
    list_display = [
        'alert_type',
        'booking_id',
        'message',
        'resolved',
        'created_at',
        'resolved_at'
    ]
    
    list_filter = [
        'alert_type',
        'resolved',
        'created_at'
    ]
    
    search_fields = [
        'booking_id',
        'message'
    ]
    
    list_per_page = 50
    ordering = ['-created_at']
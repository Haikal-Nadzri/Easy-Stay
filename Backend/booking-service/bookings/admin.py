from django.contrib import admin
from django.utils.html import format_html

from .models import (
    Category,
    Amenity,
    Facility,
    Property,
    PropertyImage,
    Package,
    Addon,
    Activity,
    Booking,
)


# ==============================
# Simple Models
# ==============================

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):

    list_display = ("name", "is_active", "created_at")
    prepopulated_fields = {"slug": ("name",)}
    list_filter = ("is_active",)
    search_fields = ("name",)


@admin.register(Amenity)
class AmenityAdmin(admin.ModelAdmin):

    search_fields = ("name",)


@admin.register(Facility)
class FacilityAdmin(admin.ModelAdmin):

    search_fields = ("name",)


# ==============================
# Property Image Inline
# ==============================

class PropertyImageInline(admin.TabularInline):

    model = PropertyImage
    extra = 1
    fields = ("image", "order")
    ordering = ("order",)


# ==============================
# Property Admin
# ==============================

@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "category",
        "price_per_night",
        "total_units",
        "max_guests",
        "is_active",
        "created_at",
    )

    list_filter = (
        "category",
        "is_active",
    )

    search_fields = (
        "name",
        "slug",
    )

    prepopulated_fields = {"slug": ("name",)}

    filter_horizontal = (
        "amenities",
        "facilities",
    )

    inlines = [PropertyImageInline]


# ==============================
# Package
# ==============================

@admin.register(Package)
class PackageAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "property_obj",
        "duration_days",
        "duration_nights",
        "max_pax",
        "extra_fee",
        "is_active",
    )

    list_filter = (
        "property_obj",
        "is_active",
    )

    search_fields = ("name",)


# ==============================
# Addon
# ==============================

@admin.register(Addon)
class AddonAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "property_obj",
        "price",
        "is_active",
        "created_at",
    )

    list_filter = (
        "property_obj",
        "is_active",
    )

    search_fields = ("name",)


# ==============================
# Activity
# ==============================

@admin.register(Activity)
class ActivityAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "property_obj",
        "price",
        "duration_minutes",
        "is_active",
    )

    list_filter = (
        "property_obj",
        "is_active",
    )

    search_fields = ("name",)


# ==============================
# Booking Admin
# ==============================

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "property",
        "unit_number",
        "user_email",
        "full_name",
        "phone_number",
        "id_number",
        "number_of_guests",
        "colored_status",
        "check_in",
        "check_out",
        "total_price",
        "amount_due_now",
        "amount_paid",
        "security_deposit",
        "refund_amount",
        "expires_at",
        "created_at",
        "cancelled_at",
        "completed_at",
    )

    list_filter = (
        "status",
        "property",
        "check_in",
        "check_out",
        "created_at",
        "expires_at",
        "cancelled_at",
        "completed_at",
    )

    search_fields = (
        "=id",
    )

    readonly_fields = (
        "id",
        "total_price",
        "service_charge",
        "addons_total",
        "activities_total",
        "created_at",
        "completed_at",
        "expires_at",
        "refund_amount",
        "user_email_display",
        "full_name_display",
        "phone_display",
        "id_number_display",
    )

    filter_horizontal = (
        "addons",
        "activities",
    )

    ordering = ("-created_at",)

    fieldsets = (

        ("Guest Information", {
            "fields": (
                "user_id",
                "user_email_display",
                "full_name_display",
                "phone_display",
                "id_number_display",
            )
        }),

        ("Booking Details", {
            "fields": (
                "property",
                "unit_number",
                "package",
                "check_in",
                "check_out",
                "status",
            )
        }),

        ("Financial Information", {
            "fields": (
                "total_price",
                "service_charge",
                "security_deposit",
                "amount_due_now",
                "amount_paid",
                "refund_amount",
            )
        }),

        ("Extras", {
            "fields": (
                "addons",
                "addons_total",
                "activities",
                "activities_total",
            )
        }),

        ("System Fields", {
            "fields": (
                "id",
                "created_at",
                "cancelled_at",
                "completed_at",
                "expires_at",
            )
        }),
    )
    def user_email_display(self, obj):
        return obj._user_email or "-"
    user_email_display.short_description = "User Email (Encrypted)"

    def full_name_display(self, obj):
        return obj._full_name or "-"
    full_name_display.short_description = "Full Name (Encrypted)"

    def phone_display(self, obj):
        return obj._phone_number or "-"
    phone_display.short_description = "Phone Number (Encrypted)"

    def id_number_display(self, obj):
        return obj._id_number or "-"
    id_number_display.short_description = "ID Number (Encrypted)"

    def colored_status(self, obj):
        colors = {
            "PENDING": "orange",
            "CONFIRMED": "green",
            "PAYMENT_FAILED": "red",
            "CANCELLED": "gray",
            "COMPLETED": "blue",
            "EXPIRED": "black",
            "CANCEL_REQUESTED": "purple",
        }
        return format_html(
            '<strong style="color: {};">{}</strong>',
            colors.get(obj.status, "black"),
            obj.status,
        )

    colored_status.short_description = "Status"
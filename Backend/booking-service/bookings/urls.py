from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from bookings.core.health import HealthCheckView
from .internal.internal_views import ( 
    InternalRefundNotifyView,
    ValidateBookingForPaymentView, 
    ConfirmBookingView, 
    HandlePaymentFailedView, 
    BookingSummaryView,
    InternalCancelBookingView, 
)
from .admin_action.admin_views import (
    AdminBookingUpdateView,
    AdminCancelBookingView,
    AdminMarkBookingCompletedView,
    AdminPropertyListView,
    AdminPropertyDetailView,
    AdminPropertyCreateView,
    AdminPropertyUpdateView,
    AdminPropertyImageDeleteView,
    AdminPropertyToggleActiveView,
    AdminPackageListView,
    AdminPackageCreateView,
    AdminPackageUpdateView,
    AdminAddonDeleteView,
    AdminAddonListView,
    AdminAddonCreateView,
    AdminAddonUpdateView,
    AdminPackageDeleteView,
    AdminActivityListView,
    AdminActivityCreateView,
    AdminActivityUpdateView,
    AdminActivityDeleteView,
    AdminBookingListView,
    AdminBookingDetailView,
    BookingKPIWithTrendView,
)
from .views import ( 
    PropertyListView, 
    PropertyDetailView, 
    AvailabilityView,
    BookingCreateView,
    MyBookingListView,
    BookingDetailView,
    CancelBookingView,
    AmenityListView,
    FacilityListView,
    CategoryListView,
    PropertyImagesView,
    PackageBookingCreateView,
    FullyBookedDatesView,
    PropertyUnavailableDatesView
)

urlpatterns = [
    path("health/", HealthCheckView.as_view()),

    path("properties/", PropertyListView.as_view()),
    path("properties/<slug:slug>/", PropertyDetailView.as_view()),
    path('properties/<int:property_id>/images/', PropertyImagesView.as_view()),
    path("availability/", AvailabilityView.as_view()),
    path("availability/fully-booked-dates/", FullyBookedDatesView.as_view()),
    path("availability/properties/<slug:slug>/unavailable-dates/", PropertyUnavailableDatesView.as_view()),

    path("bookings/", MyBookingListView.as_view()),
    path("bookings/create/", BookingCreateView.as_view()),
    path("bookings/packages/create/", PackageBookingCreateView.as_view()),
    path("bookings/<uuid:id>/", BookingDetailView.as_view()),
    path("bookings/<uuid:booking_id>/cancel/", CancelBookingView.as_view()),

    path("admin/properties/", AdminPropertyListView.as_view()),
    path('admin/properties/<int:id>/', AdminPropertyDetailView.as_view()), 
    path("admin/properties/create", AdminPropertyCreateView.as_view()),
    path("admin/properties/<int:id>/update/", AdminPropertyUpdateView.as_view()),
    path("admin/properties/<int:id>/toggle-active/", AdminPropertyToggleActiveView.as_view()),
    path("admin/properties/images/<int:image_id>/delete/", AdminPropertyImageDeleteView.as_view()),

    path("admin/packages/", AdminPackageListView.as_view()),
    path("admin/packages/create/", AdminPackageCreateView.as_view()),
    path("admin/packages/<int:id>/", AdminPackageUpdateView.as_view()),
    path("admin/packages/<int:id>/delete/", AdminPackageDeleteView.as_view()),

    path("admin/addons/", AdminAddonListView.as_view()),
    path("admin/addons/create/", AdminAddonCreateView.as_view()),
    path("admin/addons/<int:id>/", AdminAddonUpdateView.as_view()),
    path("admin/addons/<int:id>/delete/", AdminAddonDeleteView.as_view()),

    path("admin/activities/", AdminActivityListView.as_view()),
    path("admin/activities/create/", AdminActivityCreateView.as_view()),
    path("admin/activities/<int:id>/", AdminActivityUpdateView.as_view()),
    path("admin/activities/<int:id>/delete/", AdminActivityDeleteView.as_view()),
    
    path("admin/bookings/", AdminBookingListView.as_view()),
    path("admin/bookings/<uuid:id>/", AdminBookingDetailView.as_view()),
    path("admin/bookings/<uuid:booking_id>/complete/", AdminMarkBookingCompletedView.as_view()),
    path("admin/bookings/<uuid:booking_id>/update/", AdminBookingUpdateView.as_view()),
    path("admin/bookings/<uuid:booking_id>/cancel/", AdminCancelBookingView.as_view()),

    path("amenities/", AmenityListView.as_view()),
    path("facilities/", FacilityListView.as_view()),
    path("categories/", CategoryListView.as_view()),

    path("internal/bookings/<uuid:id>/validate-for-payment/",ValidateBookingForPaymentView.as_view()),
    path("internal/bookings/<uuid:id>/confirm/",ConfirmBookingView.as_view()),
    path("internal/bookings/<uuid:id>/payment-failed/",HandlePaymentFailedView.as_view()),
    path("internal/bookings/<uuid:id>/booking-summary/",BookingSummaryView.as_view()),
    path("internal/bookings/<uuid:id>/cancel/",InternalCancelBookingView.as_view()),
    path("internal/bookings/<uuid:id>/refund-notify/",InternalRefundNotifyView.as_view()),

    path("admin/kpi/bookings-with-trend/", BookingKPIWithTrendView.as_view()),
]


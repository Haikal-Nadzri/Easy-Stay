from decimal import Decimal

import requests, logging
from django.db import models, transaction
from django.db.models import BooleanField, Case, Count, Q, F, ExpressionWrapper, Prefetch, Value, When
from django.shortcuts import get_object_or_404
from datetime import datetime, timedelta, date
from django.utils import timezone
from calendar import monthrange
from django.conf import settings

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.filters import OrderingFilter
from rest_framework.exceptions import ValidationError, NotFound
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.generics import ListAPIView, RetrieveAPIView, CreateAPIView
from django_filters.rest_framework import DjangoFilterBackend

from .models import Property, Booking, Amenity, Facility, Category, PropertyImage, Package, Addon
from .services.refund import calculate_cancellation_refund
from .paginations import PropertyPagination
from .permissions import CanCreateBooking, CanViewBooking, CanCancelBooking
from .serializers import ( 
    PropertyListSerializer, 
    PropertyDetailSerializer, 
    AvailabilitySerializer, 
    BookingCreateSerializer,
    BookingSerializer,
    CategorySerializer,
    AmenitySerializer,
    FacilitySerializer,
    PropertyImageSerializer,
    PackageBookingCreateSerializer
)

logger = logging.getLogger(__name__)

# Create your views here.
class AmenityListView(ListAPIView):
    queryset = Amenity.objects.all()
    serializer_class = AmenitySerializer
    permission_classes = [AllowAny]


class FacilityListView(ListAPIView):
    queryset = Facility.objects.all()
    serializer_class = FacilitySerializer
    permission_classes = [AllowAny]


class CategoryListView(ListAPIView):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

class PropertyListView(ListAPIView):
    serializer_class = PropertyListSerializer
    permission_classes = [AllowAny]
    pagination_class = PropertyPagination
    filter_backends = [DjangoFilterBackend, OrderingFilter]

    # Whitelisted fields only
    ordering_fields = [
        "price_per_night",
        "created_at",
        "max_guests",
    ]

    ordering = ["-created_at"]  # default ordering

    def get_queryset(self):
        queryset = Property.objects.filter(is_active=True)

        category_slug = self.request.query_params.get("category")
        guests = self.request.query_params.get("guests")
        search = self.request.query_params.get("search")

        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)

        if guests:
            queryset = queryset.filter(max_guests__gte=guests)

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
            )

        return queryset.select_related("category").prefetch_related("images")
    
class PropertyDetailView(RetrieveAPIView):
    serializer_class = PropertyDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        import sys
        for cls in type(self).__mro__:
            if 'filter_backends' in cls.__dict__:
                print(f"filter_backends found in: {cls}", file=sys.stderr)
                print(f"value: {cls.__dict__['filter_backends']}", file=sys.stderr)
        return Property.objects.filter(is_active=True).select_related(
            "category"
        ).prefetch_related(
            "images",
            "amenities",
            "facilities",
            Prefetch("packages", queryset=Package.objects.filter(is_active=True)),
            Prefetch("addons", queryset=Addon.objects.filter(is_active=True)),
        )
    
class PropertyImagesView(ListAPIView):
    serializer_class = PropertyImageSerializer
    permission_classes = [AllowAny]
    
    def get_queryset(self):
        property_id = self.kwargs.get('property_id')
        try:
            property = Property.objects.get(id=property_id)
        except Property.DoesNotExist:
            raise NotFound("Property not found")
        
        return PropertyImage.objects.filter(property=property).order_by('order')
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
    
class AvailabilityView(ListAPIView):
    serializer_class = AvailabilitySerializer
    permission_classes = [AllowAny]
    pagination_class = PropertyPagination
    filter_backends = [OrderingFilter]
    ordering_fields = ["price_per_night", "created_at"]
    ordering = ["price_per_night"]

    def get_queryset(self):
        from datetime import time

        check_in = self.request.query_params.get("check_in")
        check_out = self.request.query_params.get("check_out")
        guests = self.request.query_params.get("guests")
        category_slug = self.request.query_params.get("category")

        if not check_in or not check_out:
            raise ValidationError("check_in and check_out are required.")

        try:
            check_in_date = datetime.strptime(check_in, "%Y-%m-%d").date()
            check_out_date = datetime.strptime(check_out, "%Y-%m-%d").date()
        except ValueError:
            raise ValidationError("Invalid date format. Use YYYY-MM-DD.")
        
        CHECK_IN_TIME = time(15, 0) # 3 PM check-in time
        CUTOFF_HOURS = 2  # 1 PM cutoff
        now = timezone.localtime()
        today = now.date()

        if check_in_date == today:
            check_in_datetime = datetime.combine(today, CHECK_IN_TIME)
            cutoff_datetime = check_in_datetime - timedelta(hours=CUTOFF_HOURS)
            cutoff_datetime = timezone.make_aware(cutoff_datetime)

            if now >= cutoff_datetime:
                raise ValidationError(
                    "Same-day booking is no longer available after 1:00 PM."
                )

        nights = (check_out_date - check_in_date).days

        blocking_status = [
            Booking.STATUS_PENDING,
            Booking.STATUS_CONFIRMED,
            Booking.STATUS_CANCEL_REQUESTED,
        ]

        queryset = Property.objects.filter(is_active=True)

        if guests:
            queryset = queryset.filter(max_guests__gte=guests)

        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)

        queryset = queryset.annotate(
            booked_units=Count(
                "booking",
                filter=Q(
                    booking__check_in__lt=check_out_date,
                    booking__check_out__gt=check_in_date,
                    booking__status__in=blocking_status,
                )
            )
        ).annotate(
            available_units=F("total_units") - F("booked_units")
        ).annotate(
            is_available=Case(
                When(available_units__gt=0, then=Value(True)),
                default=Value(False),
                output_field=BooleanField(),
            )
        )

        # Attach computed price
        queryset = queryset.annotate(
            total_price=ExpressionWrapper(
                F("price_per_night") * nights,
                output_field=models.DecimalField(max_digits=10, decimal_places=2),
            )
        )

        return queryset.select_related("category").prefetch_related("images")

class FullyBookedDatesView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        today = timezone.now().date()
        days_ahead = int(request.query_params.get("days", 30))

        results = []

        # total capacity across ALL properties
        total_units = sum(
            Property.objects.filter(is_active=True).values_list("total_units", flat=True)
        )

        for i in range(days_ahead):
            day = today + timedelta(days=i)

            # count overlapping bookings for that specific day
            booked_units = Booking.objects.filter(
                status=Booking.STATUS_CONFIRMED,
                check_in__lt=day + timedelta(days=1),
                check_out__gt=day,
            ).count()

            if booked_units >= total_units:
                results.append(day.isoformat())

        return Response(results)
    
class PropertyUnavailableDatesView(APIView):
    permission_classes = [AllowAny]
    def get(self, request, slug):
        try:
            property_obj = Property.objects.only("id", "total_units").get(
                slug=slug,
                is_active=True
            )
        except Property.DoesNotExist:
            raise NotFound("Property not found")

        today = timezone.now().date()

        try:
            days_ahead = int(request.query_params.get("days", 30))
        except ValueError:
            days_ahead = 30

        results = []

        for i in range(days_ahead):
            day = today + timedelta(days=i)

            booked_units = Booking.objects.filter(
                property=property_obj,
                status=Booking.STATUS_CONFIRMED,
                check_in__lt=day + timedelta(days=1),
                check_out__gt=day,
            ).count()

            if booked_units >= (property_obj.total_units or 0):
                results.append(day.isoformat())

        return Response(results)
   
class BookingCreateView(CreateAPIView):
    serializer_class = BookingCreateSerializer
    permission_classes = [CanCreateBooking]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = serializer.save()

        response_serializer = BookingSerializer(booking)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)
    
class MyBookingListView(ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [CanViewBooking]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    ordering_fields = ["created_at", "check_in"]
    ordering = ["-created_at"]  # newest first

    def get_queryset(self):
        return Booking.objects.filter(
            user_id=self.request.user.uid
        ).select_related("property")
    
class BookingDetailView(RetrieveAPIView):
    serializer_class = BookingSerializer
    permission_classes = [CanViewBooking]
    lookup_field = "id"

    def get_queryset(self):
        return Booking.objects.select_related("property")

    def get_object(self):
        booking = super().get_object()

        # Ownership check
        if booking.user_id != self.request.user.uid:
            raise NotFound("Booking not found.")

        return booking
    
class CancelBookingView(APIView):

    permission_classes = [CanCancelBooking]

    def post(self, request, booking_id):

        booking = get_object_or_404(Booking, id=booking_id)

        logger.info(
            f"Cancel attempt: booking={booking_id}, status={booking.status}"
        )

        # Idempotency guard
        if booking.status == Booking.STATUS_CANCELLED:
            return Response(
                {"message": "Booking already cancelled"},
                status=200
            )

        if booking.status not in [
            Booking.STATUS_PENDING,
            Booking.STATUS_CONFIRMED
        ]:
            return Response(
                {"error": f"Booking cannot be cancelled (status: {booking.status})"},
                status=400
            )

        # PENDING → immediate cancel (no payment)
        if booking.status == Booking.STATUS_PENDING:

            booking.status = Booking.STATUS_CANCELLED
            booking.cancelled_at = timezone.now()

            booking.save(update_fields=["status", "cancelled_at"])

            return Response({"message": "Booking cancelled successfully"})
        
        cancellation_time = timezone.now()

        # Calculate refund rate
        refund_rate = calculate_cancellation_refund(booking, cancellation_time)

        booking_refund = Decimal(booking.total_price) * Decimal(refund_rate)

        # Security deposit is ALWAYS fully refundable
        deposit_refund = Decimal(booking.security_deposit)

        refund_amount = (booking_refund + deposit_refund).quantize(Decimal("0.01"))
        
        # If only deposit is refunded OR total refund is valid
        if refund_amount > 0:
            pass
        else:
            # fallback safety (should rarely happen now)
            booking.status = Booking.STATUS_CANCELLED
            booking.cancelled_at = cancellation_time
            booking.refund_amount = Decimal("0.00")

            booking.save(update_fields=["status", "cancelled_at", "refund_amount"])

            return Response({
                "message": "Booking cancelled (no refund applicable)"
            })

        # CONFIRMED → request refund
        try:
            response = requests.post(
                f"{settings.PAYMENT_SERVICE_URL}/internal/payments/{booking_id}/refund/",
                json={
                    "refund_type": "CANCELLATION",
                    "amount": str(refund_amount)
                },
                headers={
                    "Authorization": f"Bearer {settings.INTERNAL_SERVICE_TOKEN}"
                },
                timeout=5,
            )

        except requests.RequestException as e:
            logger.exception(f"Refund request failed: {str(e)}")
            return Response(
                {"error": "Refund service unavailable"},
                status=502
            )

        if response.status_code != 200:
            logger.error(
                f"Refund request rejected: status={response.status_code}, body={response.text}"
            )
            return Response({"error": "Refund failed"}, status=400)

        # Mark as cancellation requested
        booking.status = Booking.STATUS_CANCEL_REQUESTED
        booking.refund_amount = refund_amount

        booking.save(update_fields=["status", "refund_amount"])

        return Response({
            "message": "Cancellation requested. Refund processing."
        })
    
class PackageBookingCreateView(CreateAPIView):
    serializer_class = PackageBookingCreateSerializer
    permission_classes = [CanCreateBooking]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = serializer.save()
        return Response(BookingSerializer(booking).data, status=201)
    
    
    

    
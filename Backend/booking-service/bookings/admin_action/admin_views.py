from datetime import datetime
from decimal import Decimal

import logging
from django.conf import settings
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from django.db import transaction
from django.db.models import Count
from django.db.models.functions import TruncMonth
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.exceptions import ValidationError, NotFound, PermissionDenied
from rest_framework.generics import ListAPIView, RetrieveAPIView, CreateAPIView, RetrieveUpdateAPIView, DestroyAPIView
from rest_framework.parsers import MultiPartParser, FormParser

from bookings.models import Property, PropertyImage, Package, Addon, Activity, Booking
from bookings.paginations import PropertyPagination
from bookings.services.audit import log_admin_action
from bookings.permissions import CanManageProperties, CanViewProperties, CanDeleteProperties, CanManageBooking
from .admin_serializers import (
    AdminBookingSerializer, 
    AdminManualBookingSerializer,
    AdminPropertyCreateSerializer,
    AdminPropertyUpdateSerializer, 
    AdminPropertyListSerializer,
    AdminPropertyDetailSerializer,
    AdminPackageSerializer,
    AdminPackageSerializer,
    AdminAddonSerializer,
    AdminActivitySerializer,
    AdminBookingUpdateSerializer
)

logger = logging.getLogger(__name__)

class AdminPropertyDetailView(RetrieveAPIView):
    """
    Retrieve a single property for admin editing
    """
    queryset = Property.objects.all()
    serializer_class = AdminPropertyDetailSerializer
    permission_classes = [CanViewProperties]
    lookup_field = 'id'  # Use ID to look up the property
    lookup_url_kwarg = 'id'
    
class AdminPropertyCreateView(CreateAPIView):
    serializer_class = AdminPropertyCreateSerializer
    permission_classes = [CanManageProperties]
    parser_classes = [MultiPartParser, FormParser]

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        print("=== DEBUGGING PROPERTY CREATION ===")
        print("Request data keys:", list(request.data.keys()))
        print("Request files:", list(request.FILES.keys()))
        
        # Extract images from request.FILES
        images = request.FILES.getlist('images') if 'images' in request.FILES else []
        # Extract image orders if provided
        image_orders = request.data.getlist('image_orders', [])
        
        # Build a clean data dictionary WITHOUT file objects
        data = {}
        
        # Handle regular fields
        text_fields = ['name', 'description', 'price_per_night', 'total_units', 
                      'max_guests', 'bedrooms', 'bathrooms', 'sqft', 'category']
        
        for field in text_fields:
            if field in request.data:
                data[field] = request.data[field]
        
        # Handle amenities (can be multiple)
        if 'amenities' in request.data:
            amenities = request.data.getlist('amenities') if hasattr(request.data, 'getlist') else request.data['amenities']
            if isinstance(amenities, str):
                amenities = [int(x.strip()) for x in amenities.split(',') if x.strip()]
            data['amenities'] = amenities
        
        # Handle facilities (can be multiple)
        if 'facilities' in request.data:
            facilities = request.data.getlist('facilities') if hasattr(request.data, 'getlist') else request.data['facilities']
            if isinstance(facilities, str):
                facilities = [int(x.strip()) for x in facilities.split(',') if x.strip()]
            data['facilities'] = facilities
        
        # Handle boolean fields
        data['is_active'] = request.data.get('is_active', True)
               
        # Validate and create property
        serializer = self.get_serializer(data=data)
        
        if not serializer.is_valid():
            return Response(
                {
                    "error": "Validation failed",
                    "details": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create property
        property = serializer.save()
        
        # Handle images after property is created - WITH ORDER
        for i, image in enumerate(images):
            # Get order from form data, or use index as fallback
            order = int(image_orders[i]) if i < len(image_orders) else i
            
            PropertyImage.objects.create(
                property=property,
                image=image,
                order=order
            )
            print(f"Saved image {i+1} with order {order}: {image.name}")
        
        # Return response with property data
        response_serializer = AdminPropertyListSerializer(property, context={'request': request})
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

class AdminPropertyUpdateView(RetrieveUpdateAPIView):
    queryset = Property.objects.all()
    serializer_class = AdminPropertyUpdateSerializer
    permission_classes = [CanManageProperties]
    parser_classes = [MultiPartParser, FormParser]
    lookup_field = "id"
    
    @transaction.atomic
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        
        print("=== DEBUGGING PROPERTY UPDATE ===")
        print("Request data keys:", list(request.data.keys()))
        print("Request files:", list(request.FILES.keys()))
        
        # Handle existing image orders (sent as JSON strings)
        existing_image_orders = request.data.getlist('existing_image_orders', [])
        print(f"Existing image orders: {existing_image_orders}")
        
        # Handle new images
        new_images = request.FILES.getlist('images') if 'images' in request.FILES else []
        new_image_orders = request.data.getlist('new_image_orders', [])
        print(f"New images: {len(new_images)}, New image orders: {new_image_orders}")
        
        # Update orders for existing images
        for order_data in existing_image_orders:
            try:
                # Parse the JSON string sent from frontend
                import json
                if isinstance(order_data, str):
                    data = json.loads(order_data)
                else:
                    data = order_data
                
                image_id = data.get('id')
                new_order = data.get('order')
                
                if image_id and new_order is not None:
                    PropertyImage.objects.filter(id=image_id).update(order=new_order)
                    print(f"Updated image {image_id} to order {new_order}")
            except Exception as e:
                print(f"Error updating image order: {e}")
        
        # Create mutable copy of data
        mutable_data = request.data.copy()
        
        # Handle amenities and facilities (if sent as multiple entries)
        if 'amenities' in request.data:
            amenities = request.data.getlist('amenities') if hasattr(request.data, 'getlist') else [request.data['amenities']]
            mutable_data.setlist('amenities', [int(a) for a in amenities if a])
        
        if 'facilities' in request.data:
            facilities = request.data.getlist('facilities') if hasattr(request.data, 'getlist') else [request.data['facilities']]
            mutable_data.setlist('facilities', [int(f) for f in facilities if f])
        
        serializer = self.get_serializer(instance, data=mutable_data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        
        # Handle new images after property update - WITH ORDER
        for i, image in enumerate(new_images):
            # Get order from form data, or calculate next available order
            order = int(new_image_orders[i]) if i < len(new_image_orders) else instance.images.count() + i
            
            PropertyImage.objects.create(
                property=instance,
                image=image,
                order=order
            )
            print(f"Added new image with order {order}: {image.name}")
        
        # Fetch updated instance with new images
        updated_instance = self.get_object()
        response_serializer = AdminPropertyListSerializer(updated_instance, context={'request': request})
        return Response(response_serializer.data, status=status.HTTP_200_OK)

class AdminPropertyListView(ListAPIView):
    serializer_class = AdminPropertyListSerializer
    permission_classes = [CanViewProperties]
    filter_backends = [SearchFilter, OrderingFilter]

    search_fields = ["name"]
    ordering_fields = ["created_at", "price_per_night"]
    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = Property.objects.prefetch_related('images').select_related("category")

        category = self.request.query_params.get("category")
        is_active = self.request.query_params.get("is_active")

        if category:
            queryset = queryset.filter(category_id=category)

        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == "true")

        return queryset
    
    def get_serializer_context(self):
        # Pass the request context to the serializer
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
    
class AdminPropertyToggleActiveView(APIView):
    """
    Toggle property active status (activate/deactivate)
    """
    permission_classes = [CanDeleteProperties]

    def patch(self, request, id):
        try:
            property = Property.objects.get(id=id)
        except Property.DoesNotExist:
            raise NotFound("Property not found.")
        
        # Get the new status from request, or toggle if not provided
        if 'is_active' in request.data:
            new_status = request.data.get('is_active')
            if not isinstance(new_status, bool):
                raise ValidationError("is_active must be a boolean")
            property.is_active = new_status
        else:
            # Toggle the current status
            property.is_active = not property.is_active
        
        property.save()
        
        return Response({
            "id": property.id,
            "name": property.name,
            "is_active": property.is_active,
            "message": f"Property {'activated' if property.is_active else 'deactivated'} successfully"
        }, status=status.HTTP_200_OK)

class AdminPropertyImageDeleteView(APIView):
    permission_classes = [CanManageProperties]
    
    def delete(self, request, image_id):
        try:
            image = PropertyImage.objects.get(id=image_id)
        except PropertyImage.DoesNotExist:
            raise NotFound("Image not found")
        
        # Delete the image file and database record
        image.delete()
        
        return Response(status=status.HTTP_204_NO_CONTENT)
    
class AdminPackageListView(ListAPIView):
    serializer_class = AdminPackageSerializer
    permission_classes = [CanViewProperties]

    def get_queryset(self):
        queryset = Package.objects.select_related("property_obj")

        property_id = self.request.query_params.get("property")
        is_active = self.request.query_params.get("is_active")

        if property_id:
            queryset = queryset.filter(property_obj_id=property_id)

        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == "true")

        return queryset.order_by("-created_at")
    
class AdminPackageCreateView(CreateAPIView):
    queryset = Package.objects.all()
    serializer_class = AdminPackageSerializer
    permission_classes = [CanManageProperties]

class AdminPackageUpdateView(RetrieveUpdateAPIView):
    queryset = Package.objects.select_related("property_obj")
    serializer_class = AdminPackageSerializer
    permission_classes = [CanManageProperties]
    lookup_field = "id"

class AdminPackageDeleteView(DestroyAPIView):
    queryset = Package.objects.all()
    serializer_class = AdminPackageSerializer
    permission_classes = [CanDeleteProperties]
    lookup_field = "id"

class AdminAddonListView(ListAPIView):
    serializer_class = AdminAddonSerializer
    permission_classes = [CanViewProperties]

    def get_queryset(self):
        queryset = Addon.objects.select_related("property_obj")

        property_id = self.request.query_params.get("property")
        is_active = self.request.query_params.get("is_active")

        if property_id:
            queryset = queryset.filter(property_obj_id=property_id)

        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == "true")

        return queryset.order_by("-created_at")
    
class AdminAddonCreateView(CreateAPIView):
    queryset = Addon.objects.all()
    serializer_class = AdminAddonSerializer
    permission_classes = [CanManageProperties]

class AdminAddonUpdateView(RetrieveUpdateAPIView):
    queryset = Addon.objects.select_related("property_obj")
    serializer_class = AdminAddonSerializer
    permission_classes = [CanManageProperties]
    lookup_field = "id"

class AdminAddonDeleteView(DestroyAPIView):
    queryset = Addon.objects.all()
    serializer_class = AdminAddonSerializer
    permission_classes = [CanDeleteProperties]
    lookup_field = "id"

class AdminActivityListView(ListAPIView):
    serializer_class = AdminActivitySerializer
    permission_classes = [CanViewProperties]

    def get_queryset(self):
        queryset = Activity.objects.select_related("property_obj")

        property_id = self.request.query_params.get("property")
        is_active = self.request.query_params.get("is_active")

        if property_id:
            queryset = queryset.filter(property_obj_id=property_id)

        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == "true")

        return queryset.order_by("-created_at")
    
class AdminActivityCreateView(CreateAPIView):
    queryset = Activity.objects.all()
    serializer_class = AdminActivitySerializer
    permission_classes = [CanManageProperties]

class AdminActivityUpdateView(RetrieveUpdateAPIView):
    queryset = Activity.objects.select_related("property_obj")
    serializer_class = AdminActivitySerializer
    permission_classes = [CanManageProperties]
    lookup_field = "id"

class AdminActivityDeleteView(DestroyAPIView):
    queryset = Activity.objects.all()
    serializer_class = AdminActivitySerializer
    permission_classes = [CanDeleteProperties]
    lookup_field = "id"

class AdminBookingDetailView(RetrieveAPIView):
    queryset = Booking.objects.select_related("property")
    serializer_class = AdminBookingSerializer
    permission_classes = [CanManageBooking]
    lookup_field = "id"

class AdminBookingListView(ListAPIView):
    pagination_class = PropertyPagination
    queryset = Booking.objects.select_related("property", "package").prefetch_related("addons", "activities")
    serializer_class = AdminBookingSerializer
    permission_classes = [CanManageBooking]

    filter_backends = [DjangoFilterBackend, OrderingFilter, SearchFilter]

    # 🔎 Filters
    filterset_fields = [
        "status",
        "property",
    ]

    # 🔍 Search
    search_fields = [
        "full_name",
        "user_email",
        "id_number",
    ]

    # ↕ Ordering
    ordering_fields = [
        "created_at",
        "check_in",
        "check_out",
        "amount_paid",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = super().get_queryset()

        status = self.request.query_params.get("status")

        if status:
            queryset = queryset.filter(status=status.upper())
            
        # Optional: filter by date range
        check_in_from = self.request.query_params.get("check_in_from")
        check_in_to = self.request.query_params.get("check_in_to")

        if check_in_from:
            queryset = queryset.filter(check_in__gte=check_in_from)

        if check_in_to:
            queryset = queryset.filter(check_in__lte=check_in_to)

        return queryset
            
class AdminMarkBookingCompletedView(APIView):
    permission_classes = [CanManageBooking]

    def post(self, request, booking_id):
        from bookings.core.email.service import EmailService

        email_service = EmailService()

        booking = get_object_or_404(Booking, id=booking_id)

        if booking.status != Booking.STATUS_CONFIRMED:
            return Response(
                {"error": "Only confirmed bookings can be completed"},
                status=400
            )

        booking.status = Booking.STATUS_COMPLETED
        booking.completed_at = timezone.now()
        booking.save(update_fields=["status", "completed_at"])

        try:
            email_service.send_review_request(
                booking=booking,
                user_email=booking.user_email,
                full_name=booking.full_name
            )
        except Exception as e:
            logger.exception(f"Failed to send review email for booking {booking.id}")

        return Response({"message": "Booking marked as completed"})
        
class AdminManualBookingCreateView(APIView):
    permission_classes = [CanManageBooking]

    def post(self, request):

        serializer = AdminManualBookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        booking = serializer.save()

        log_admin_action(
            request=request,
            action="BOOKING_CREATED_MANUAL",
            booking=booking,
            metadata={
                "check_in": str(booking.check_in),
                "check_out": str(booking.check_out),
                "total_price": str(booking.total_price),
            }
        )

        return Response({
            "message": "Manual booking created successfully",
            "booking_id": booking.id,
            "status": booking.status,
            "unit": booking.unit_number
        }, status=201)
    
class AdminBookingUpdateView(APIView):

    permission_classes = [CanManageBooking]

    @transaction.atomic
    def patch(self, request, booking_id):

        try:
            instance = Booking.objects.select_for_update().get(id=booking_id)
        except Booking.DoesNotExist:
            return Response(
                {"error": "Booking not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        # Capture old values for audit
        old_status = instance.status
        old_amount_paid = instance.amount_paid
        old_check_in = instance.check_in
        old_check_out = instance.check_out

        serializer = AdminBookingUpdateSerializer(
            instance,
            data=request.data,
            partial=True
        )

        if not serializer.is_valid():
            return Response(serializer.errors, status=400)

        instance = serializer.save()

        # ---------------------------
        #  AUDIT LOG HERE
        # ---------------------------
        log_admin_action(
            request=request,
            action="BOOKING_UPDATED_BY_ADMIN",
            booking=instance,
            metadata={
                "old_status": old_status,
                "new_status": instance.status,
                "old_amount_paid": str(old_amount_paid),
                "new_amount_paid": str(instance.amount_paid),
                "old_check_in": str(old_check_in),
                "new_check_in": str(instance.check_in),
                "old_check_out": str(old_check_out),
                "new_check_out": str(instance.check_out),
            }
        )

        return Response(serializer.data)
    
class AdminCancelBookingView(APIView):
    permission_classes = [CanManageBooking]

    def post(self, request, booking_id):
        try:
            booking = Booking.objects.get(id=booking_id)
        except Booking.DoesNotExist:
            raise NotFound("Booking not found")

        if booking.status == Booking.STATUS_CANCELLED:
            return Response(
                {"message": "Booking already cancelled"},
                status=200
            )

        if booking.status == Booking.STATUS_COMPLETED:
            raise ValidationError("Completed bookings cannot be cancelled")

        booking.status = Booking.STATUS_CANCELLED
        booking.cancelled_at = timezone.now()
        booking.refund_amount = Decimal("0.00")  # explicit

        booking.save(update_fields=["status", "cancelled_at", "refund_amount"])

        return Response({
            "message": "Booking cancelled by admin",
            "booking_id": str(booking.id),
            "status": booking.status
        }, status=200)

VALID_BOOKING_STATUSES = [
    Booking.STATUS_CONFIRMED,
    Booking.STATUS_COMPLETED,
]

class BookingKPIWithTrendView(APIView):
    permission_classes = [CanManageBooking]

    def get(self, request):
        now = timezone.now()
        year = now.year

        # -----------------------------
        # BASE QUERYSET
        # -----------------------------
        base_qs = Booking.objects.filter(
            status__in=VALID_BOOKING_STATUSES
        )

        # -----------------------------
        # TOTAL BOOKINGS
        # -----------------------------
        total_bookings = base_qs.count()

        # -----------------------------
        # TODAY BOOKINGS (timezone-safe)
        # -----------------------------
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

        today_bookings = base_qs.filter(
            created_at__gte=today_start
        ).count()

        # -----------------------------
        # MONTHLY TREND 
        # -----------------------------
        monthly = (
            base_qs
            .filter(created_at__year=year)
            .annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(count=Count("id"))
            .order_by("month")
        )

        # Format to match frontend
        month_map = {m["month"].month: m["count"] for m in monthly}

        trend = []

        for m in range(1, 13):
            trend.append({
                "month": datetime(year, m, 1).strftime("%b"),
                "bookings": month_map.get(m, 0)
            })

        # -----------------------------
        # RESPONSE
        # -----------------------------
        return Response({
            "total_bookings": total_bookings,
            "today_bookings": today_bookings,
            "trend": trend
        })
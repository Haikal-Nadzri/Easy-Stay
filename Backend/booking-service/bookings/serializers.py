from datetime import timedelta
from decimal import Decimal, ROUND_HALF_UP

from django.db import transaction
from django.db.models import Sum
from django.utils import timezone

from rest_framework import serializers

from .models import (
    Property,
    PropertyImage,
    Category,
    Amenity,
    Facility,
    Booking,
    Package,
    Addon,
    Activity
)


# ---------------------------------------------------
# STRIPE PROCESSING FEE
# ---------------------------------------------------
def calculate_processing_fee(amount: Decimal) -> Decimal:
    percentage_fee = Decimal("0.03")
    fixed_fee = Decimal("1.00")

    fee = (amount * percentage_fee) + fixed_fee

    return fee.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

# ---------------------------------------------------
# BASIC SERIALIZERS
# ---------------------------------------------------
class PackageSerializer(serializers.ModelSerializer):
    calculated_price = serializers.SerializerMethodField()

    class Meta:
        model = Package
        fields = [
            "id",
            "name",
            "duration_days",
            "duration_nights",
            "max_pax",
            "extra_fee",
            "calculated_price",
        ]

    def get_calculated_price(self, obj):
        return obj.calculated_price


class AddonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Addon
        fields = ["id", "name", "description", "price"]


class ActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Activity
        fields = [
            "id",
            "name",
            "description",
            "price",
            "duration_minutes",
        ]


class AmenitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Amenity
        fields = ["id", "name"]


class FacilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Facility
        fields = ["id", "name"]


# ---------------------------------------------------
# PROPERTY IMAGES
# ---------------------------------------------------
class PropertyImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = PropertyImage
        fields = ["id", "image_url", "order"]

    def get_image_url(self, obj):
        request = self.context.get("request")

        if request and obj.image:
            return request.build_absolute_uri(obj.image.url)

        return None


# ---------------------------------------------------
# CATEGORY
# ---------------------------------------------------
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]


# ---------------------------------------------------
# PROPERTY LIST
# ---------------------------------------------------
class PropertyListSerializer(serializers.ModelSerializer):
    category = CategorySerializer()
    images = PropertyImageSerializer(many=True)

    class Meta:
        model = Property
        fields = [
            "id",
            "name",
            "slug",
            "category",
            "price_per_night",
            "max_guests",
            "bedrooms",
            "bathrooms",
            "sqft",
            "images",
        ]


# ---------------------------------------------------
# BOOKING LIST
# ---------------------------------------------------
class BookingSerializer(serializers.ModelSerializer):
    property_name = serializers.CharField(source="property.name", read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "user_id",
            "full_name",
            "user_email",
            "phone_number",
            "number_of_guests",
            "id_number",
            "property",
            "property_name",
            "unit_number",
            "check_in",
            "check_out",
            "total_price",
            "security_deposit",
            "service_charge",
            "amount_due_now",
            "amount_paid",
            "refund_amount",
            "status",
            "created_at",
            "addons",
            "addons_total",
            "activities",
            "activities_total",
            "package",
        ]


# ---------------------------------------------------
# PROPERTY DETAIL
# ---------------------------------------------------
class PropertyDetailSerializer(serializers.ModelSerializer):
    category = serializers.StringRelatedField()
    images = PropertyImageSerializer(many=True)
    amenities = AmenitySerializer(many=True)
    facilities = FacilitySerializer(many=True)
    packages = PackageSerializer(many=True)
    addons = AddonSerializer(many=True)
    activities = ActivitySerializer(many=True)

    class Meta:
        model = Property
        fields = [
            "id",
            "name",
            "slug",
            "category",
            "price_per_night",
            "total_units",
            "max_guests",
            "bedrooms",
            "bathrooms",
            "sqft",
            "description",
            "layout_plan_image",
            "amenities",
            "facilities",
            "images",
            "packages",
            "addons",
            "activities",
        ]


# ---------------------------------------------------
# PROPERTY AVAILABILITY
# ---------------------------------------------------
class AvailabilitySerializer(serializers.ModelSerializer):
    category = CategorySerializer()
    images = PropertyImageSerializer(many=True)

    available_units = serializers.IntegerField()
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2)
    is_available = serializers.BooleanField(read_only=True)

    class Meta:
        model = Property
        fields = [
            "id",
            "name",
            "slug",
            "category",
            "price_per_night",
            "max_guests",
            "bedrooms",
            "bathrooms",
            "sqft",
            "available_units",
            "is_available",
            "total_price",
            "images",
        ]


# ---------------------------------------------------
# BOOKING CREATE
# ---------------------------------------------------
class BookingCreateSerializer(serializers.Serializer):

    property_id = serializers.IntegerField()
    check_in = serializers.DateField()
    check_out = serializers.DateField()
    number_of_guests = serializers.IntegerField(min_value=1)  # NEW FIELD

    full_name = serializers.CharField()
    phone_number = serializers.CharField()
    id_number = serializers.CharField()

    addon_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        default=[]
    )

    activity_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        default=[]
    )

    # -----------------------------
    # VALIDATION
    # -----------------------------
    def validate(self, data):

        check_in = data["check_in"]
        check_out = data["check_out"]
        number_of_guests = data.get("number_of_guests")

        if check_in >= check_out:
            raise serializers.ValidationError("Invalid date range.")

        if check_in < timezone.now().date():
            raise serializers.ValidationError("Check-in cannot be in the past.")
        
        # Validate number of guests against property max
        try:
            property_obj = Property.objects.get(id=data["property_id"])
            if number_of_guests > property_obj.max_guests:
                raise serializers.ValidationError(
                    f"Number of guests ({number_of_guests}) cannot exceed property maximum of {property_obj.max_guests}"
                )
        except Property.DoesNotExist:
            pass  # Will be caught in create method
        
        full_name = data.get("full_name")

        if not full_name or len(full_name.strip()) < 2:
            raise serializers.ValidationError("Full name is required.")

        phone = data.get("phone_number")

        if not phone or len(phone) < 8:
            raise serializers.ValidationError("Invalid phone number.")

        id_number = data.get("id_number")

        if not id_number or len(id_number) < 6:
            raise serializers.ValidationError("Invalid ID/Passport number.")

        # Remove duplicates
        data["addon_ids"] = list(set(data.get("addon_ids", [])))
        data["activity_ids"] = list(set(data.get("activity_ids", [])))

        return data

    # -----------------------------
    # CREATE BOOKING
    # -----------------------------
    def create(self, validated_data):

        request = self.context["request"]
        user = request.user

        try:
            property_obj = Property.objects.get(
                id=validated_data["property_id"],
                is_active=True
            )
        except Property.DoesNotExist:
            raise serializers.ValidationError("Invalid property.")

        check_in = validated_data["check_in"]
        check_out = validated_data["check_out"]
        number_of_guests = validated_data["number_of_guests"]  # NEW FIELD

        nights = (check_out - check_in).days

        base_price = property_obj.price_per_night * nights
        security_deposit = Decimal("100.00")

        addon_ids = validated_data["addon_ids"]
        activity_ids = validated_data["activity_ids"]

        addons = Addon.objects.filter(
            id__in=addon_ids,
            property_obj=property_obj,
            is_active=True
        )

        if addons.count() != len(addon_ids):
            raise serializers.ValidationError("Invalid addon selection.")

        addons_total = addons.aggregate(
            total=Sum("price")
        )["total"] or Decimal("0.00")

        activities = Activity.objects.filter(
            id__in=activity_ids,
            property_obj=property_obj,
            is_active=True
        )

        if activities.count() != len(activity_ids):
            raise serializers.ValidationError("Invalid activity selection.")

        activities_total = activities.aggregate(
            total=Sum("price")
        )["total"] or Decimal("0.00")

        subtotal = base_price + addons_total + activities_total
        security_deposit = Decimal("100.00")

        chargeable_amount = subtotal + security_deposit

        processing_fee = calculate_processing_fee(chargeable_amount)

        amount_due_now = (
            chargeable_amount + processing_fee
        ).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        expiry_time = timezone.now() + timedelta(minutes=30)

        blocking_status = [
            Booking.STATUS_PENDING,
            Booking.STATUS_CONFIRMED,
        ]

        with transaction.atomic():

            for unit in range(1, property_obj.total_units + 1):

                overlapping = Booking.objects.select_for_update().filter(
                    property=property_obj,
                    unit_number=unit,
                    check_in__lt=check_out,
                    check_out__gt=check_in,
                    status__in=blocking_status,
                ).exists()

                if not overlapping:

                    booking = Booking.objects.create(
                        user_id=user.uid,
                        user_email=user.email,
                        full_name=validated_data["full_name"],
                        phone_number=validated_data["phone_number"],
                        id_number=validated_data["id_number"],
                        property=property_obj,
                        unit_number=unit,
                        check_in=check_in,
                        check_out=check_out,
                        number_of_guests=number_of_guests,  # NEW FIELD
                        total_price=subtotal,
                        security_deposit=security_deposit,
                        amount_due_now=amount_due_now,
                        addons_total=addons_total,
                        activities_total=activities_total,
                        service_charge=processing_fee,
                        status=Booking.STATUS_PENDING,
                        expires_at=expiry_time,
                    )

                    booking.addons.set(addons)
                    booking.activities.set(activities)

                    return booking

        raise serializers.ValidationError("No available units.")
    
class PackageBookingCreateSerializer(serializers.Serializer):

    package_id = serializers.IntegerField()
    check_in = serializers.DateField()
    pax = serializers.IntegerField()

    addon_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        default=[]
    )

    activity_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        default=[]
    )

    # -----------------------------
    # VALIDATION
    # -----------------------------
    def validate(self, data):

        check_in = data["check_in"]

        if check_in < timezone.now().date():
            raise serializers.ValidationError("Check-in cannot be in the past.")

        package = Package.objects.select_related("property_obj").filter(
            id=data["package_id"],
            is_active=True
        ).first()

        if not package:
            raise serializers.ValidationError("Invalid package.")

        if data["pax"] <= 0:
            raise serializers.ValidationError("Invalid pax value.")

        if data["pax"] > package.max_pax:
            raise serializers.ValidationError("Exceeded pax limit.")

        data["package"] = package
        data["check_out"] = check_in + timedelta(days=package.duration_days)

        # remove duplicates
        data["addon_ids"] = list(set(data.get("addon_ids", [])))
        data["activity_ids"] = list(set(data.get("activity_ids", [])))

        return data

    # -----------------------------
    # CREATE BOOKING
    # -----------------------------
    def create(self, validated_data):

        request = self.context["request"]
        user = request.user

        package = validated_data["package"]
        property_obj = package.property_obj

        check_in = validated_data["check_in"]
        check_out = validated_data["check_out"]

        base_price = package.calculated_price
        security_deposit = Decimal("100.00")

        addon_ids = validated_data["addon_ids"]
        activity_ids = validated_data["activity_ids"]

        addons = Addon.objects.filter(
            id__in=addon_ids,
            property_obj=property_obj,
            is_active=True
        )

        if addons.count() != len(addon_ids):
            raise serializers.ValidationError("Invalid addon selection.")

        addons_total = addons.aggregate(
            total=Sum("price")
        )["total"] or Decimal("0.00")

        activities = Activity.objects.filter(
            id__in=activity_ids,
            property_obj=property_obj,
            is_active=True
        )

        if activities.count() != len(activity_ids):
            raise serializers.ValidationError("Invalid activity selection.")

        activities_total = activities.aggregate(
            total=Sum("price")
        )["total"] or Decimal("0.00")

        subtotal = base_price + addons_total + activities_total

        processing_fee = calculate_processing_fee(subtotal)

        amount_due_now = (
            subtotal + processing_fee + security_deposit
        ).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        expiry_time = timezone.now() + timedelta(minutes=30)

        blocking_status = [
            Booking.STATUS_PENDING,
            Booking.STATUS_CONFIRMED,
        ]

        with transaction.atomic():

            for unit in range(1, property_obj.total_units + 1):

                overlapping = Booking.objects.select_for_update().filter(
                    property=property_obj,
                    unit_number=unit,
                    check_in__lt=check_out,
                    check_out__gt=check_in,
                    status__in=blocking_status,
                ).exists()

                if not overlapping:

                    booking = Booking.objects.create(
                        user_id=user.uid,
                        user_email=user.email,
                        phone_number=validated_data["phone_number"],
                        id_number=validated_data["id_number"],
                        property=property_obj,
                        package=package,
                        unit_number=unit,
                        check_in=check_in,
                        check_out=check_out,
                        total_price=subtotal,
                        security_deposit=security_deposit,
                        amount_due_now=amount_due_now,
                        addons_total=addons_total,
                        activities_total=activities_total,
                        service_charge=processing_fee,
                        status=Booking.STATUS_PENDING,
                        expires_at=expiry_time,
                    )

                    booking.addons.set(addons)
                    booking.activities.set(activities)

                    return booking

        raise serializers.ValidationError("No available units.")
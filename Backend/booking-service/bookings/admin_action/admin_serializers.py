from django.conf import settings
import requests
from rest_framework import serializers
from decimal import Decimal
from django.db import transaction

from bookings.serializers import (
    PropertyImageSerializer,
    AmenitySerializer,
    FacilitySerializer,
)
from bookings.models import ( 
    Booking,
    Booking,
    Property, 
    PropertyImage,
    Amenity, 
    Facility,
    Package,
    Addon,
    Activity 
)

class AdminPropertyCreateSerializer(serializers.ModelSerializer):
    images = serializers.ListField(
        child=serializers.ImageField(max_length=1000000, allow_empty_file=False),
        write_only=True,
        required=False
    )
    image_orders = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )
    amenities = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Amenity.objects.all(),
        required=False
    )
    facilities = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Facility.objects.all(),
        required=False
    )
    
    class Meta:
        model = Property
        fields = [
            'id',
            'name',
            'slug',
            'category',
            'price_per_night',
            'total_units',
            'max_guests',
            'bedrooms',
            'bathrooms',
            'sqft',
            'description',
            'layout_plan_image',
            'amenities',
            'facilities',
            'is_active',
            'images',
            'image_orders',
        ]
        read_only_fields = ['id', 'slug']
       
    def create(self, validated_data):
        # Extract many-to-many fields
        amenities = validated_data.pop('amenities', [])
        facilities = validated_data.pop('facilities', [])
        
        # Extract image data
        images = validated_data.pop('images', [])
        image_orders = validated_data.pop('image_orders', [])
        
        # Create property without many-to-many fields
        property = Property.objects.create(**validated_data)
        
        # Set many-to-many relationships
        if amenities:
            property.amenities.set(amenities)
        if facilities:
            property.facilities.set(facilities)
        
        # Create images with orders
        for i, image_file in enumerate(images):
            order = image_orders[i] if i < len(image_orders) else i
            PropertyImage.objects.create(
                property=property,
                image=image_file,
                order=order
            )
        
        return property

class AdminPropertyUpdateSerializer(serializers.ModelSerializer):
    amenities = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Amenity.objects.all(),
        required=False
    )
    facilities = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Facility.objects.all(),
        required=False
    )
    
    class Meta:
        model = Property
        fields = [
            'id',
            'name',
            'category',
            'price_per_night',
            'total_units',
            'max_guests',
            'bedrooms',
            'bathrooms',
            'sqft',
            'description',
            'layout_plan_image',
            'amenities',
            'facilities',
            'is_active',
        ]
        read_only_fields = ['id']
    
    def update(self, instance, validated_data):
        # Extract many-to-many fields
        amenities = validated_data.pop('amenities', None)
        facilities = validated_data.pop('facilities', None)
        
        # Update regular fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        # Update many-to-many fields
        if amenities is not None:
            instance.amenities.set(amenities)
        if facilities is not None:
            instance.facilities.set(facilities)
        
        return instance
    
class AdminPropertyListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    images = PropertyImageSerializer(many=True, read_only=True)
    main_image = serializers.SerializerMethodField()
    image_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Property
        fields = [
            'id',
            'name',
            'slug',
            'category',
            'category_name',
            'price_per_night',
            'total_units',
            'max_guests',
            'bedrooms',
            'bathrooms',
            'sqft',
            'description',
            'is_active',
            'created_at',
            'image_count',
            'images',
            'main_image',
        ]
        read_only_fields = ['id', 'slug']
    
    def get_main_image(self, obj):
        first_image = obj.images.order_by('order').first()
        if first_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(first_image.image.url)
            return first_image.image.url
        return None
    
    def get_image_count(self, obj):
        return obj.images.count()
    
class AdminPropertyDetailSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    images = PropertyImageSerializer(many=True, read_only=True)
    amenities = AmenitySerializer(many=True, read_only=True)
    facilities = FacilitySerializer(many=True, read_only=True)
    
    class Meta:
        model = Property
        fields = [
            'id',
            'name',
            'slug',
            'category',
            'category_name',
            'price_per_night',
            'total_units',
            'max_guests',
            'bedrooms',
            'bathrooms',
            'sqft',
            'description',
            'is_active',
            'created_at',
            'images',
            'amenities',
            'facilities',
        ]
        read_only_fields = ['id', 'slug']

class AdminPackageSerializer(serializers.ModelSerializer):
    property_name = serializers.CharField(
        source="property_obj.name",
        read_only=True
    )
    calculated_price = serializers.SerializerMethodField()

    class Meta:
        model = Package
        fields = [
            "id",
            "property_obj",
            "property_name",
            "name",
            "duration_days",
            "duration_nights",
            "max_pax",
            "extra_fee",
            "is_active",
            "calculated_price",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def get_calculated_price(self, obj):
        return obj.calculated_price

class AdminAddonSerializer(serializers.ModelSerializer):
    property_name = serializers.CharField(
        source="property_obj.name",
        read_only=True
    )

    class Meta:
        model = Addon
        fields = [
            "id",
            "property_obj",
            "property_name",
            "name",
            "description",
            "price",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

class AdminActivitySerializer(serializers.ModelSerializer):
    property_name = serializers.CharField(
        source="property_obj.name",
        read_only=True
    )

    class Meta:
        model = Activity
        fields = [
            "id",
            "property_obj",
            "property_name",
            "name",
            "description",
            "price",
            "duration_minutes",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

class AdminBookingSerializer(serializers.ModelSerializer):
    property_name = serializers.CharField(source="property.name", read_only=True)
    package_name = serializers.CharField(source="package.name", read_only=True)

    addons = serializers.StringRelatedField(many=True)
    activities = serializers.StringRelatedField(many=True)

    phone_number = serializers.CharField(read_only=True)
    full_name = serializers.CharField(read_only=True)
    user_email = serializers.CharField(read_only=True)
    id_number = serializers.CharField(read_only=True)

    class Meta:
        model = Booking
        fields = "__all__"
        extra_kwargs = {
            "_phone_number": {"write_only": True},
            "_full_name": {"write_only": True},
            "_user_email": {"write_only": True},
            "_id_number": {"write_only": True},
        }

class AdminManualBookingSerializer(serializers.Serializer):
    property_id = serializers.IntegerField()
    check_in = serializers.DateField()
    check_out = serializers.DateField()
    amount_paid = serializers.DecimalField(max_digits=10, decimal_places=2)
    payment_method = serializers.ChoiceField(
        choices=["CASH", "BANK_TRANSFER", "MANUAL"]
    )

    def validate(self, data):
        if data["check_in"] >= data["check_out"]:
            raise serializers.ValidationError("Invalid date range.")
        return data

    @transaction.atomic
    def create(self, validated_data):

        property_obj = Property.objects.get(
            id=validated_data["property_id"],
            is_active=True
        )

        check_in = validated_data["check_in"]
        check_out = validated_data["check_out"]
        nights = (check_out - check_in).days

        base_price = property_obj.price_per_night * nights
        security_deposit = Decimal("100.00")

        blocking_status = [
            Booking.STATUS_PENDING,
            Booking.STATUS_CONFIRMED,
        ]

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
                    user_id="ADMIN_MANUAL",
                    property=property_obj,
                    unit_number=unit,
                    check_in=check_in,
                    check_out=check_out,
                    total_price=base_price,
                    security_deposit=security_deposit,
                    amount_due_now=base_price + security_deposit,
                    amount_paid=validated_data["amount_paid"],
                    status=Booking.STATUS_CONFIRMED,
                )

                #  Call Payment Service
                response = requests.post(
                    f"{settings.PAYMENT_SERVICE_URL}/internal/payments/manual/",
                    json={
                        "booking_id": str(booking.id),
                        "user_id": "ADMIN_MANUAL",
                        "amount": str(validated_data["amount_paid"]),
                        "payment_method": validated_data["payment_method"]
                    },
                    headers={
                        "Authorization": f"Bearer {settings.INTERNAL_SERVICE_TOKEN}"
                    },
                    timeout=5,
                )

                if response.status_code != 201:
                    raise serializers.ValidationError(
                        "Failed to record payment in Payment Service"
                    )

                return booking

        raise serializers.ValidationError("No available units.")
    
class AdminBookingUpdateSerializer(serializers.ModelSerializer):

    class Meta:
        model = Booking
        fields = [
            "status",
            "check_in",
            "check_out",
            "amount_paid",
            "refund_amount",
            "unit_number",
        ]

    def validate(self, data):
        instance = self.instance

        # Prevent editing after completion
        if instance.status == Booking.STATUS_COMPLETED:
            raise serializers.ValidationError(
                "Completed bookings cannot be edited."
            )

        return data
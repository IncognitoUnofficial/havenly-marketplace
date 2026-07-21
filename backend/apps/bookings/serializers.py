from rest_framework import serializers

from apps.listings.models import Listing
from apps.listings.serializers import ListingSerializer

from .models import Booking


class BookingGuestSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.SerializerMethodField()

    def get_name(self, user):
        return user.first_name or user.email.split("@")[0]


class BookingSerializer(serializers.ModelSerializer):
    listing = ListingSerializer(read_only=True)
    listing_id = serializers.PrimaryKeyRelatedField(
        source="listing", queryset=Listing.objects.all(), write_only=True
    )
    guest = BookingGuestSerializer(read_only=True)
    has_review = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            "id",
            "listing",
            "listing_id",
            "guest",
            "stay_type",
            "start_date",
            "end_date",
            "duration_months",
            "guests_count",
            "status",
            "rate",
            "cleaning_fee",
            "service_fee",
            "total",
            "payment_status",
            "message_to_host",
            "has_review",
            "created_at",
            "responded_at",
            "expires_at",
        ]
        extra_kwargs = {
            "end_date": {"required": False},
            "duration_months": {"required": False},
        }
        read_only_fields = [
            "id",
            "status",
            "rate",
            "cleaning_fee",
            "service_fee",
            "total",
            "payment_status",
            "created_at",
            "responded_at",
            "expires_at",
        ]

    def get_has_review(self, obj):
        from apps.reviews.models import Review

        return Review.objects.filter(booking_id=obj.id).exists()

    def validate(self, attrs):
        stay_type = attrs.get("stay_type")
        if stay_type == Booking.StayType.SHORT and not attrs.get("end_date"):
            raise serializers.ValidationError("end_date is required for a short stay.")
        if stay_type == Booking.StayType.LONG and not attrs.get("duration_months"):
            raise serializers.ValidationError("duration_months is required for a long stay.")
        return attrs


class BookingPaymentSerializer(serializers.Serializer):
    payment_status = serializers.ChoiceField(choices=Booking.PaymentStatus.choices)

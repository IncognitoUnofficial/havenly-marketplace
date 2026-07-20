from rest_framework import serializers

from apps.bookings.models import Booking

from .models import Review


class AuthorSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.SerializerMethodField()

    def get_name(self, user):
        return user.first_name or user.email.split("@")[0]


class ReviewSerializer(serializers.ModelSerializer):
    author = AuthorSerializer(read_only=True)
    booking_id = serializers.PrimaryKeyRelatedField(source="booking", queryset=Booking.objects.all())

    class Meta:
        model = Review
        fields = ["id", "booking_id", "listing", "author", "rating", "text", "created_at"]
        read_only_fields = ["id", "listing", "author", "created_at"]

    def validate_booking_id(self, booking):
        request = self.context["request"]
        if booking.guest_id != request.user.id:
            raise serializers.ValidationError("You can only review your own stays.")
        if booking.status != Booking.Status.COMPLETED:
            raise serializers.ValidationError("You can only review a stay after it's completed.")
        if hasattr(booking, "review"):
            raise serializers.ValidationError("You've already reviewed this stay.")
        return booking

    def create(self, validated_data):
        booking = validated_data.pop("booking")
        return Review.objects.create(
            booking=booking,
            listing=booking.listing,
            author=self.context["request"].user,
            **validated_data,
        )

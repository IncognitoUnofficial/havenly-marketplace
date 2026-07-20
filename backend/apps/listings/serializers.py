from django.db.models import Avg
from rest_framework import serializers

from .models import Amenity, Listing, ListingPhoto


class AmenitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Amenity
        fields = ["id", "name", "icon_key"]


class ListingPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingPhoto
        fields = ["id", "image", "is_cover", "order"]


class ListingHostSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.SerializerMethodField()

    def get_name(self, user):
        return user.first_name or user.email.split("@")[0]


class ListingSerializer(serializers.ModelSerializer):
    host = ListingHostSerializer(read_only=True)
    photos = ListingPhotoSerializer(many=True, read_only=True)
    amenities = AmenitySerializer(many=True, read_only=True)
    amenity_ids = serializers.PrimaryKeyRelatedField(
        source="amenities", queryset=Amenity.objects.all(), many=True, write_only=True, required=False
    )
    rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = [
            "id",
            "host",
            "title",
            "slug",
            "description",
            "property_type",
            "address",
            "city",
            "region",
            "country",
            "guests",
            "bedrooms",
            "bathrooms",
            "supports_short",
            "supports_long",
            "nightly_price",
            "monthly_price",
            "cleaning_fee",
            "monthly_discount_pct",
            "min_nights",
            "min_months",
            "instant_book",
            "status",
            "amenities",
            "amenity_ids",
            "photos",
            "rating",
            "review_count",
            "created_at",
        ]
        read_only_fields = ["id", "slug", "created_at"]

    def get_rating(self, listing):
        avg = listing.reviews.aggregate(avg=Avg("rating"))["avg"]
        return round(avg, 2) if avg is not None else None

    def get_review_count(self, listing):
        return listing.reviews.count()

    def create(self, validated_data):
        validated_data["host"] = self.context["request"].user
        return super().create(validated_data)

from rest_framework import serializers

from apps.listings.models import Listing
from apps.listings.serializers import ListingSerializer

from .models import SavedListing


class SavedListingSerializer(serializers.ModelSerializer):
    listing = ListingSerializer(read_only=True)
    listing_id = serializers.PrimaryKeyRelatedField(
        source="listing", queryset=Listing.objects.all(), write_only=True
    )

    class Meta:
        model = SavedListing
        fields = ["id", "listing", "listing_id", "created_at"]
        read_only_fields = ["id", "created_at"]

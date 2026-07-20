from rest_framework import permissions, response, status, viewsets

from .models import SavedListing
from .serializers import SavedListingSerializer


class SavedListingViewSet(viewsets.ModelViewSet):
    serializer_class = SavedListingSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post", "delete", "head", "options"]

    def get_queryset(self):
        return SavedListing.objects.filter(user=self.request.user).select_related(
            "listing", "listing__host"
        ).prefetch_related("listing__photos", "listing__amenities")

    def create(self, request, *args, **kwargs):
        listing_id = request.data.get("listing_id")
        existing = SavedListing.objects.filter(user=request.user, listing_id=listing_id).first()
        if existing:
            return response.Response(self.get_serializer(existing).data, status=status.HTTP_200_OK)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return response.Response(serializer.data, status=status.HTTP_201_CREATED)

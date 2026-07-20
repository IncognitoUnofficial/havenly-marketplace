from rest_framework import permissions, viewsets

from apps.bookings.services import expire_stale_bookings

from .models import Review
from .serializers import ReviewSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        qs = Review.objects.select_related("author", "listing")
        listing_id = self.request.query_params.get("listing")
        if listing_id:
            qs = qs.filter(listing_id=listing_id)
        return qs

    def create(self, request, *args, **kwargs):
        expire_stale_bookings()
        return super().create(request, *args, **kwargs)

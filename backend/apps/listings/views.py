from django.db.models import Q
from rest_framework import decorators, permissions, response, viewsets
from rest_framework.parsers import FormParser, MultiPartParser

from apps.bookings.models import Booking
from apps.bookings.services import expire_stale_bookings

from .models import Amenity, Listing, ListingPhoto
from .permissions import IsHostOwnerOrReadOnly
from .serializers import AmenitySerializer, ListingPhotoSerializer, ListingSerializer


class AmenityViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Amenity.objects.all()
    serializer_class = AmenitySerializer
    permission_classes = [permissions.AllowAny]


class ListingViewSet(viewsets.ModelViewSet):
    serializer_class = ListingSerializer
    permission_classes = [IsHostOwnerOrReadOnly]

    def get_queryset(self):
        qs = Listing.objects.select_related("host").prefetch_related("photos", "amenities")
        user = self.request.user

        if self.action == "list":
            qs = qs.filter(status=Listing.Status.LIVE)
            params = self.request.query_params

            city = params.get("city")
            if city:
                qs = qs.filter(city__icontains=city)

            stay_type = params.get("stay_type")
            if stay_type == "short":
                qs = qs.filter(supports_short=True)
            elif stay_type == "long":
                qs = qs.filter(supports_long=True)

            guests = params.get("guests")
            if guests:
                qs = qs.filter(guests__gte=guests)

            instant_book = params.get("instant_book")
            if instant_book is not None:
                qs = qs.filter(instant_book=instant_book.lower() in ("1", "true"))

            price_min = params.get("price_min")
            price_max = params.get("price_max")
            price_field = "monthly_price" if stay_type == "long" else "nightly_price"
            if price_min:
                qs = qs.filter(**{f"{price_field}__gte": price_min})
            if price_max:
                qs = qs.filter(**{f"{price_field}__lte": price_max})

            property_type = params.getlist("property_type")
            if property_type:
                qs = qs.filter(property_type__in=property_type)

            amenities = params.getlist("amenities")
            if amenities:
                qs = qs.filter(amenities__id__in=amenities).distinct()

            check_in = params.get("check_in")
            check_out = params.get("check_out")
            if check_in and check_out:
                expire_stale_bookings()
                unavailable = Booking.objects.filter(
                    status__in=Booking.BLOCKING_STATUSES,
                    start_date__lt=check_out,
                    end_date__gt=check_in,
                ).values_list("listing_id", flat=True)
                qs = qs.exclude(id__in=unavailable)
        elif user.is_authenticated:
            # Detail/update/delete: owners can also see their own non-live listings.
            qs = qs.filter(Q(status=Listing.Status.LIVE) | Q(host=user))
        else:
            qs = qs.filter(status=Listing.Status.LIVE)

        return qs

    @decorators.action(detail=True, methods=["get"])
    def availability(self, request, pk=None):
        listing = self.get_object()
        expire_stale_bookings()
        blocking = Booking.objects.filter(
            listing=listing, status__in=Booking.BLOCKING_STATUSES
        ).values("start_date", "end_date")
        return response.Response(list(blocking))

    @decorators.action(
        detail=True,
        methods=["post"],
        parser_classes=[MultiPartParser, FormParser],
        permission_classes=[permissions.IsAuthenticated],
    )
    def photos(self, request, pk=None):
        listing = self.get_object()
        if listing.host_id != request.user.id:
            return response.Response(status=403)
        serializer = ListingPhotoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(listing=listing)
        return response.Response(serializer.data, status=201)


class HostListingViewSet(viewsets.ReadOnlyModelViewSet):
    """A host's own listings, regardless of status — backs the Host Dashboard."""

    serializer_class = ListingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Listing.objects.filter(host=self.request.user)
            .select_related("host")
            .prefetch_related("photos", "amenities")
        )

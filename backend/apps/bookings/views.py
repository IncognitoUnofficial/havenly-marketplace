import calendar

from django.db.models import Avg, Sum
from django.utils import timezone
from rest_framework import decorators, permissions, response, status, views, viewsets
from rest_framework.exceptions import PermissionDenied

from apps.reviews.models import Review

from . import services
from .models import Booking
from .serializers import BookingPaymentSerializer, BookingSerializer


class BookingViewSet(viewsets.ModelViewSet):
    """A guest's own bookings — list/retrieve/create. No update/delete: cancellation
    would be a distinct, more careful flow than plain field edits, and is out of
    scope for now."""

    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        services.expire_stale_bookings()
        return (
            Booking.objects.filter(guest=self.request.user)
            .select_related("listing", "listing__host")
            .prefetch_related("listing__photos", "listing__amenities")
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        listing = data["listing"]

        if data["stay_type"] == Booking.StayType.SHORT:
            booking = services.create_short_stay_booking(
                listing=listing,
                guest=request.user,
                start_date=data["start_date"],
                end_date=data["end_date"],
                guests_count=data.get("guests_count", 1),
                message_to_host=data.get("message_to_host", ""),
            )
        else:
            booking = services.create_long_stay_booking(
                listing=listing,
                guest=request.user,
                start_date=data["start_date"],
                duration_months=data["duration_months"],
                guests_count=data.get("guests_count", 1),
                message_to_host=data.get("message_to_host", ""),
            )

        out = self.get_serializer(booking)
        return response.Response(out.data, status=status.HTTP_201_CREATED)

    @decorators.action(detail=True, methods=["post"])
    def pay(self, request, pk=None):
        booking = self.get_object()
        serializer = BookingPaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking.payment_status = serializer.validated_data["payment_status"]
        booking.save(update_fields=["payment_status"])
        return response.Response(self.get_serializer(booking).data)


class HostBookingViewSet(viewsets.ReadOnlyModelViewSet):
    """Booking requests/stays for listings the current user hosts — backs the
    Host Dashboard's request queue and upcoming-stays list."""

    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        services.expire_stale_bookings()
        return (
            Booking.objects.filter(listing__host=self.request.user)
            .select_related("listing", "guest")
        )

    @decorators.action(detail=True, methods=["post"])
    def accept(self, request, pk=None):
        booking = self.get_object()
        if booking.listing.host_id != request.user.id:
            raise PermissionDenied()
        services.accept_booking(booking)
        return response.Response(self.get_serializer(booking).data)

    @decorators.action(detail=True, methods=["post"])
    def decline(self, request, pk=None):
        booking = self.get_object()
        if booking.listing.host_id != request.user.id:
            raise PermissionDenied()
        services.decline_booking(booking)
        return response.Response(self.get_serializer(booking).data)


class HostStatsView(views.APIView):
    """Aggregate numbers for the Host Dashboard's stat cards."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        services.expire_stale_bookings()
        host_bookings = Booking.objects.filter(listing__host=request.user)
        now = timezone.now()
        today = now.date()

        earned_this_month = host_bookings.filter(
            status__in=[Booking.Status.CONFIRMED, Booking.Status.ACCEPTED, Booking.Status.COMPLETED],
            start_date__year=today.year,
            start_date__month=today.month,
        ).aggregate(total=Sum("total"))["total"] or 0

        upcoming_count = host_bookings.filter(
            status__in=[Booking.Status.CONFIRMED, Booking.Status.ACCEPTED],
            end_date__gte=today,
        ).count()

        rating = Review.objects.filter(listing__host=request.user).aggregate(avg=Avg("rating"))["avg"]

        days_this_month = calendar.monthrange(today.year, today.month)[1]
        listing_count = host_bookings.values("listing_id").distinct().count() or 1
        nights_booked = 0
        for b in host_bookings.filter(
            status__in=[Booking.Status.CONFIRMED, Booking.Status.ACCEPTED, Booking.Status.COMPLETED],
            start_date__lte=today.replace(day=days_this_month),
            end_date__gte=today.replace(day=1),
        ):
            start = max(b.start_date, today.replace(day=1))
            end = min(b.end_date, today.replace(day=days_this_month))
            nights_booked += max(0, (end - start).days)
        occupancy_pct = round(min(100, nights_booked / (listing_count * days_this_month) * 100)) if listing_count else 0

        return response.Response({
            "earned_this_month": earned_this_month,
            "occupancy_pct": occupancy_pct,
            "rating": round(rating, 2) if rating else None,
            "upcoming_count": upcoming_count,
        })

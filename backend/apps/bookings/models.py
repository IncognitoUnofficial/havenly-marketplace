from datetime import timedelta

from django.conf import settings
from django.contrib.postgres.constraints import ExclusionConstraint
from django.contrib.postgres.fields import DateRangeField, RangeOperators
from django.db import models
from django.db.models import Q, Func
from django.utils import timezone

from apps.listings.models import Listing

# Statuses that actually occupy the calendar and must not overlap. Defined at
# module level (not as a Booking class attribute) because Booking.Meta needs
# it and nested classes can't see their enclosing class's namespace.
BOOKING_BLOCKING_STATUSES = ("accepted", "confirmed", "completed")


class DateRange(Func):
    """daterange(start_date, end_date) — used by the overlap exclusion constraint below."""

    function = "daterange"
    output_field = DateRangeField()


class Booking(models.Model):
    class StayType(models.TextChoices):
        SHORT = "short", "Short stay"
        LONG = "long", "Long stay"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ACCEPTED = "accepted", "Accepted"
        DECLINED = "declined", "Declined"
        CONFIRMED = "confirmed", "Confirmed"
        CANCELLED = "cancelled", "Cancelled"
        COMPLETED = "completed", "Completed"
        EXPIRED = "expired", "Expired"

    BLOCKING_STATUSES = BOOKING_BLOCKING_STATUSES

    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="bookings")
    guest = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings"
    )
    stay_type = models.CharField(max_length=8, choices=StayType.choices)
    start_date = models.DateField()
    end_date = models.DateField()
    duration_months = models.PositiveSmallIntegerField(null=True, blank=True)
    guests_count = models.PositiveSmallIntegerField(default=1)

    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDING)

    rate = models.DecimalField(max_digits=9, decimal_places=2)
    cleaning_fee = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    service_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=10, decimal_places=2)

    class PaymentStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        PAID = "paid", "Paid"
        REFUNDED = "refunded", "Refunded"

    payment_status = models.CharField(
        max_length=16, choices=PaymentStatus.choices, default=PaymentStatus.PENDING
    )

    message_to_host = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    responded_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            ExclusionConstraint(
                name="exclude_overlapping_bookings",
                expressions=[
                    ("listing", RangeOperators.EQUAL),
                    (DateRange("start_date", "end_date"), RangeOperators.OVERLAPS),
                ],
                condition=Q(status__in=BOOKING_BLOCKING_STATUSES),
            ),
        ]

    def __str__(self):
        return f"{self.listing.title} · {self.start_date}–{self.end_date} ({self.status})"

    def mark_pending_with_expiry(self):
        self.status = Booking.Status.PENDING
        self.expires_at = timezone.now() + timedelta(hours=24)

    @property
    def is_blocking(self):
        return self.status in Booking.BLOCKING_STATUSES

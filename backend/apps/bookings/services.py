import calendar
from datetime import date, timedelta
from decimal import ROUND_HALF_UP, Decimal

from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework.exceptions import APIException, ValidationError

from .models import Booking

SERVICE_FEE_RATE = Decimal("0.09")


class BookingConflict(APIException):
    status_code = 409
    default_detail = "That date range isn't available."
    default_code = "booking_conflict"


def add_months(start: date, months: int) -> date:
    month_index = start.month - 1 + months
    year = start.year + month_index // 12
    month = month_index % 12 + 1
    day = min(start.day, calendar.monthrange(year, month)[1])
    return date(year, month, day)


def expire_stale_bookings():
    """Auto-decline pending requests the host never responded to within 24h,
    and flip blocking bookings whose stay has ended to completed."""
    now = timezone.now()
    Booking.objects.filter(status=Booking.Status.PENDING, expires_at__lt=now).update(
        status=Booking.Status.EXPIRED
    )
    Booking.objects.filter(
        status__in=[Booking.Status.ACCEPTED, Booking.Status.CONFIRMED],
        end_date__lt=now.date(),
    ).update(status=Booking.Status.COMPLETED)


def price_booking(listing, stay_type, start_date, duration_months=None, end_date=None):
    if stay_type == Booking.StayType.SHORT:
        if end_date is None:
            raise ValidationError("end_date is required for a short stay.")
        nights = (end_date - start_date).days
        if nights < max(listing.min_nights, 1):
            raise ValidationError(f"This listing requires a minimum stay of {listing.min_nights} night(s).")
        if not listing.nightly_price:
            raise ValidationError("This listing doesn't have a nightly price set.")
        base = listing.nightly_price * nights
        cleaning_fee = listing.cleaning_fee
        rate = listing.nightly_price
    else:
        if not duration_months or duration_months < max(listing.min_months, 1):
            raise ValidationError(f"This listing requires a minimum stay of {listing.min_months} month(s).")
        end_date = add_months(start_date, duration_months)
        if not listing.monthly_price:
            raise ValidationError("This listing doesn't have a monthly price set.")
        discount = Decimal(100 - listing.monthly_discount_pct) / Decimal(100)
        rate = (listing.monthly_price * discount).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        base = rate * duration_months
        cleaning_fee = Decimal("0")

    service_fee = (base * SERVICE_FEE_RATE).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    total = base + cleaning_fee + service_fee
    return {
        "end_date": end_date,
        "rate": rate,
        "cleaning_fee": cleaning_fee,
        "service_fee": service_fee,
        "total": total,
    }


def create_short_stay_booking(*, listing, guest, start_date, end_date, guests_count, message_to_host):
    if not listing.supports_short:
        raise ValidationError("This listing doesn't accept short stays.")
    pricing = price_booking(listing, Booking.StayType.SHORT, start_date, end_date=end_date)

    booking = Booking(
        listing=listing,
        guest=guest,
        stay_type=Booking.StayType.SHORT,
        start_date=start_date,
        end_date=end_date,
        guests_count=guests_count,
        rate=pricing["rate"],
        cleaning_fee=pricing["cleaning_fee"],
        service_fee=pricing["service_fee"],
        total=pricing["total"],
        message_to_host=message_to_host,
    )
    if listing.instant_book:
        booking.status = Booking.Status.CONFIRMED
    else:
        booking.mark_pending_with_expiry()

    try:
        with transaction.atomic():
            booking.save()
    except IntegrityError:
        raise BookingConflict()
    return booking


def create_long_stay_booking(*, listing, guest, start_date, duration_months, guests_count, message_to_host):
    if not listing.supports_long:
        raise ValidationError("This listing doesn't accept long stays.")
    pricing = price_booking(listing, Booking.StayType.LONG, start_date, duration_months=duration_months)

    booking = Booking(
        listing=listing,
        guest=guest,
        stay_type=Booking.StayType.LONG,
        start_date=start_date,
        end_date=pricing["end_date"],
        duration_months=duration_months,
        guests_count=guests_count,
        rate=pricing["rate"],
        cleaning_fee=pricing["cleaning_fee"],
        service_fee=pricing["service_fee"],
        total=pricing["total"],
        message_to_host=message_to_host,
    )
    # Long stays always go through host approval, per the confirmed booking rules.
    booking.mark_pending_with_expiry()

    try:
        with transaction.atomic():
            booking.save()
    except IntegrityError:
        raise BookingConflict()
    return booking


def accept_booking(booking):
    booking.status = Booking.Status.ACCEPTED
    booking.responded_at = timezone.now()
    try:
        with transaction.atomic():
            booking.save()
    except IntegrityError:
        raise BookingConflict("Those dates were just taken by another accepted booking.")

    # Any other pending request on this listing that now overlaps the
    # accepted range is no longer possible — decline it automatically.
    overlapping = Booking.objects.filter(
        listing_id=booking.listing_id,
        status=Booking.Status.PENDING,
        start_date__lt=booking.end_date,
        end_date__gt=booking.start_date,
    ).exclude(pk=booking.pk)
    overlapping.update(status=Booking.Status.DECLINED, responded_at=timezone.now())


def decline_booking(booking):
    booking.status = Booking.Status.DECLINED
    booking.responded_at = timezone.now()
    booking.save()

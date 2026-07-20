from datetime import date, timedelta

from django.test import TestCase
from django.utils import timezone

from apps.listings.models import Listing
from apps.users.models import User

from . import services
from .models import Booking


class BookingOverlapTests(TestCase):
    def setUp(self):
        self.host = User.objects.create_user(username="host@test.com", email="host@test.com", password="x")
        self.guest_a = User.objects.create_user(username="a@test.com", email="a@test.com", password="x")
        self.guest_b = User.objects.create_user(username="b@test.com", email="b@test.com", password="x")
        self.listing = Listing.objects.create(
            host=self.host, title="Test place", city="Testville",
            supports_short=True, nightly_price=100, cleaning_fee=20,
            instant_book=True, status=Listing.Status.LIVE,
        )

    def test_instant_book_confirms_and_blocks_dates(self):
        booking = services.create_short_stay_booking(
            listing=self.listing, guest=self.guest_a,
            start_date=date(2027, 1, 10), end_date=date(2027, 1, 15),
            guests_count=1, message_to_host="",
        )
        self.assertEqual(booking.status, Booking.Status.CONFIRMED)

    def test_overlapping_confirmed_booking_raises_conflict(self):
        services.create_short_stay_booking(
            listing=self.listing, guest=self.guest_a,
            start_date=date(2027, 1, 10), end_date=date(2027, 1, 15),
            guests_count=1, message_to_host="",
        )
        with self.assertRaises(services.BookingConflict):
            services.create_short_stay_booking(
                listing=self.listing, guest=self.guest_b,
                start_date=date(2027, 1, 12), end_date=date(2027, 1, 18),
                guests_count=1, message_to_host="",
            )

    def test_non_overlapping_confirmed_bookings_both_succeed(self):
        services.create_short_stay_booking(
            listing=self.listing, guest=self.guest_a,
            start_date=date(2027, 1, 10), end_date=date(2027, 1, 15),
            guests_count=1, message_to_host="",
        )
        second = services.create_short_stay_booking(
            listing=self.listing, guest=self.guest_b,
            start_date=date(2027, 1, 15), end_date=date(2027, 1, 20),
            guests_count=1, message_to_host="",
        )
        self.assertEqual(second.status, Booking.Status.CONFIRMED)

    def test_pending_requests_do_not_block_each_other(self):
        non_instant = Listing.objects.create(
            host=self.host, title="Approval place", city="Testville",
            supports_short=True, nightly_price=100, cleaning_fee=20,
            instant_book=False, status=Listing.Status.LIVE,
        )
        first = services.create_short_stay_booking(
            listing=non_instant, guest=self.guest_a,
            start_date=date(2027, 2, 1), end_date=date(2027, 2, 5),
            guests_count=1, message_to_host="",
        )
        second = services.create_short_stay_booking(
            listing=non_instant, guest=self.guest_b,
            start_date=date(2027, 2, 2), end_date=date(2027, 2, 4),
            guests_count=1, message_to_host="",
        )
        self.assertEqual(first.status, Booking.Status.PENDING)
        self.assertEqual(second.status, Booking.Status.PENDING)

        services.accept_booking(first)
        second.refresh_from_db()
        self.assertEqual(second.status, Booking.Status.DECLINED)


class BookingExpiryTests(TestCase):
    def setUp(self):
        self.host = User.objects.create_user(username="host2@test.com", email="host2@test.com", password="x")
        self.guest = User.objects.create_user(username="g2@test.com", email="g2@test.com", password="x")
        self.listing = Listing.objects.create(
            host=self.host, title="Approval place", city="Testville",
            supports_short=True, nightly_price=100, cleaning_fee=0,
            instant_book=False, status=Listing.Status.LIVE,
        )

    def test_stale_pending_booking_auto_expires(self):
        booking = services.create_short_stay_booking(
            listing=self.listing, guest=self.guest,
            start_date=date(2027, 3, 1), end_date=date(2027, 3, 3),
            guests_count=1, message_to_host="",
        )
        booking.expires_at = timezone.now() - timedelta(hours=1)
        booking.save(update_fields=["expires_at"])

        services.expire_stale_bookings()
        booking.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.EXPIRED)

    def test_fresh_pending_booking_not_expired(self):
        booking = services.create_short_stay_booking(
            listing=self.listing, guest=self.guest,
            start_date=date(2027, 3, 10), end_date=date(2027, 3, 12),
            guests_count=1, message_to_host="",
        )
        services.expire_stale_bookings()
        booking.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.PENDING)

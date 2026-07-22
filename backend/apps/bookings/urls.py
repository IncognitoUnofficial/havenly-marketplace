from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import BookingViewSet, HostBookingViewSet, HostStatsView

router = DefaultRouter()
router.register("bookings", BookingViewSet, basename="booking")
router.register("host/bookings", HostBookingViewSet, basename="host-booking")

urlpatterns = router.urls + [
    path("host/stats/", HostStatsView.as_view(), name="host-stats"),
]

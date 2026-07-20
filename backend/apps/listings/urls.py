from rest_framework.routers import DefaultRouter

from .views import AmenityViewSet, HostListingViewSet, ListingViewSet

router = DefaultRouter()
router.register("listings", ListingViewSet, basename="listing")
router.register("amenities", AmenityViewSet, basename="amenity")
router.register("host/listings", HostListingViewSet, basename="host-listing")

urlpatterns = router.urls

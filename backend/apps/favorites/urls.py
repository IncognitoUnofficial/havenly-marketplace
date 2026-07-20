from rest_framework.routers import DefaultRouter

from .views import SavedListingViewSet

router = DefaultRouter()
router.register("favorites", SavedListingViewSet, basename="favorite")

urlpatterns = router.urls

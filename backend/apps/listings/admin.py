from django.contrib import admin

from .models import Amenity, Listing, ListingPhoto


class ListingPhotoInline(admin.TabularInline):
    model = ListingPhoto
    extra = 0


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = ["title", "host", "city", "status", "instant_book", "created_at"]
    list_filter = ["status", "property_type", "instant_book"]
    search_fields = ["title", "city", "host__email"]
    inlines = [ListingPhotoInline]


@admin.register(Amenity)
class AmenityAdmin(admin.ModelAdmin):
    list_display = ["name", "icon_key"]

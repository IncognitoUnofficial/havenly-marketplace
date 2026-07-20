from django.contrib import admin

from .models import SavedListing


@admin.register(SavedListing)
class SavedListingAdmin(admin.ModelAdmin):
    list_display = ["user", "listing", "created_at"]

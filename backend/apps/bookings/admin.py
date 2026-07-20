from django.contrib import admin

from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ["listing", "guest", "stay_type", "start_date", "end_date", "status", "payment_status"]
    list_filter = ["status", "stay_type", "payment_status"]
    search_fields = ["listing__title", "guest__email"]

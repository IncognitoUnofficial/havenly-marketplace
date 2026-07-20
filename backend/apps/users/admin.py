from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from django.utils import timezone

from .models import HostApplication, User, UserPreference


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    ordering = ["email"]
    list_display = ["email", "username", "is_host_verified", "is_staff"]
    fieldsets = DjangoUserAdmin.fieldsets + (
        ("Havenly", {"fields": ("phone", "is_host_verified")}),
    )


@admin.register(HostApplication)
class HostApplicationAdmin(admin.ModelAdmin):
    list_display = ["user", "status", "created_at", "reviewed_at"]
    list_filter = ["status"]
    actions = ["approve_applications", "reject_applications"]

    @admin.action(description="Approve selected host applications")
    def approve_applications(self, request, queryset):
        for application in queryset:
            application.status = HostApplication.Status.APPROVED
            application.reviewed_at = timezone.now()
            application.save()
            application.user.is_host_verified = True
            application.user.save(update_fields=["is_host_verified"])

    @admin.action(description="Reject selected host applications")
    def reject_applications(self, request, queryset):
        queryset.update(status=HostApplication.Status.REJECTED, reviewed_at=timezone.now())


@admin.register(UserPreference)
class UserPreferenceAdmin(admin.ModelAdmin):
    list_display = ["user", "currency", "language"]

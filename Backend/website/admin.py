from django.contrib import admin

from .models import ContactMessage, HealthPackage, PackageBooking

admin.site.register(HealthPackage)


@admin.register(PackageBooking)
class PackageBookingAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "package", "preferred_date", "status")
    list_editable = ("status",)


@admin.register(ContactMessage)
class ContactAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "phone", "created_at", "is_handled")
    list_editable = ("is_handled",)

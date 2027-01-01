from django.contrib import admin

from .models import Bill, Payment


@admin.register(Bill)
class BillAdmin(admin.ModelAdmin):
    list_display = ("number", "patient_name", "phone", "amount", "is_paid")
    search_fields = ("number", "patient_name", "phone")
    raw_id_fields = ("patient",)


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("payer_name", "purpose", "amount", "status", "esewa_ref", "created_at")
    list_filter = ("status", "purpose")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

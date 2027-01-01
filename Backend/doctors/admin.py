from django.contrib import admin, messages
from django.core.exceptions import PermissionDenied
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from django.urls import path, reverse
from django.utils.html import format_html, format_html_join

from .forms import USER_FIELDS, DoctorAdminForm
from .models import (
    DOCUMENT_FIELDS, Appointment, DoctorNotice, DoctorProfile, DoctorSchedule, Specialization,
)
from .services import create_doctor, send_credentials

admin.site.register(Specialization)


class ScheduleInline(admin.TabularInline):
    model = DoctorSchedule
    extra = 1


@admin.register(DoctorNotice)
class DoctorNoticeAdmin(admin.ModelAdmin):
    list_display = ("title", "doctor", "kind", "due_date", "completed_at")
    list_filter = ("kind",)


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ("patient_name", "patient_phone", "doctor", "scheduled_at", "status")
    list_filter = ("status", "doctor__specialization")


@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    inlines = (ScheduleInline,)
    form = DoctorAdminForm
    list_display = ("__str__", "user", "license_number")
    list_filter = ("specialization",)
    search_fields = ("user__email", "user__first_name", "license_number")
    readonly_fields = ("documents",)
    actions = ("resend_credentials",)

    def get_fields(self, request, obj=None):
        fields = [*USER_FIELDS, "age", "specialization", "license_number",
                  "qualification", "experience_years", "address", "title", "languages",
                  "consultation_fee", *DOCUMENT_FIELDS]
        return fields + ["documents"] if obj else fields

    def save_model(self, request, obj, form, change):
        data = {name: form.cleaned_data[name] for name in USER_FIELDS}
        if change:
            for name, value in data.items():
                setattr(obj.user, name, value)
            obj.user.save()
            obj.save()
            return
        profile = {f: form.cleaned_data[f] for f in form.Meta.model.__dict__
                   if f in form.cleaned_data}
        created = create_doctor(**data, **profile)
        obj.pk, obj.user = created.pk, created.user
        obj._state.adding = False
        self._notify(request, created.user)

    def _notify(self, request, user):
        if send_credentials(user):
            self.message_user(request, f"Login details emailed to {user.email}.")
        else:
            self.message_user(
                request, f"Email to {user.email} failed. Use the resend action.",
                messages.ERROR,
            )

    @admin.action(description="Send a new temporary password", permissions=["change"])
    def resend_credentials(self, request, queryset):
        for doctor in queryset.select_related("user"):
            self._notify(request, doctor.user)

    @admin.display(description="Uploaded documents")
    def documents(self, obj):
        return format_html_join(
            " | ", '<a href="{}">{}</a>',
            ((reverse("admin:doctor_document", args=[obj.pk, f]), f.replace("_", " "))
             for f in DOCUMENT_FIELDS if getattr(obj, f)),
        )

    def get_urls(self):
        return [
            path("<int:pk>/document/<str:field>/",
                 self.admin_site.admin_view(self.download), name="doctor_document"),
        ] + super().get_urls()

    def download(self, request, pk, field):
        if not self.has_view_permission(request):
            raise PermissionDenied
        file = getattr(get_object_or_404(DoctorProfile, pk=pk), field) if field in DOCUMENT_FIELDS else None
        if not file:
            raise Http404
        return FileResponse(file.open("rb"), as_attachment=True)

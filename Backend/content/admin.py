from django.contrib import admin
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from django.urls import path, reverse
from django.utils.html import format_html

from .models import JobApplication, JobOpening, Post, Service, ServiceRequest, Testimonial

for model in (Post, Service, JobOpening):
    admin.site.register(model)


@admin.register(ServiceRequest)
class ServiceRequestAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "service", "created_at", "is_handled")
    list_editable = ("is_handled",)


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ("name", "rating", "message", "is_approved")
    list_editable = ("is_approved",)


@admin.register(JobApplication)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ("name", "job", "phone", "cv")
    exclude = ("resume",)

    @admin.display(description="Resume")
    def cv(self, obj):
        return format_html('<a href="{}">Download</a>', reverse("admin:resume", args=[obj.pk]))

    def get_urls(self):
        view = self.admin_site.admin_view(self.download)
        return [path("<int:pk>/resume/", view, name="resume")] + super().get_urls()

    def download(self, request, pk):
        if not self.has_view_permission(request):
            from django.core.exceptions import PermissionDenied

            raise PermissionDenied
        return FileResponse(get_object_or_404(JobApplication, pk=pk).resume.open("rb"), as_attachment=True)

    def has_add_permission(self, request):
        return False

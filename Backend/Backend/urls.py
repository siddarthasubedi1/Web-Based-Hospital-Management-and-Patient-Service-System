from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    path("accounts/", include("accounts.urls")),
    path("doctors/", include("doctors.urls")),
    path("records/", include("records.urls")),
    path("website/", include("website.urls")),
    path("billing/", include("billing.urls")),
    path("notifications/", include("notifications.urls")),
    path("staff/", include("staff.urls")),
    path("content/", include("content.urls")),
]

if settings.DEBUG:  # profile pictures during development
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

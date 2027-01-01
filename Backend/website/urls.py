from django.urls import path

from . import views

urlpatterns = [
    path("packages/", views.Packages.as_view(), name="packages"),
    path("package-bookings/", views.BookPackage.as_view(), name="book-package"),
    path("contact/", views.Contact.as_view(), name="contact"),
    path("admin/stats/", views.AdminStats.as_view(), name="admin-stats"),
]

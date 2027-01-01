from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
for prefix, viewset in (
    ("users", views.UserViewSet), ("doctors", views.DoctorViewSet),
    ("schedules", views.ScheduleViewSet), ("notices", views.NoticeViewSet), ("appointments", views.AppointmentViewSet),
    ("packages", views.PackageViewSet), ("package-bookings", views.BookingViewSet),
    ("messages", views.MessageViewSet), ("bills", views.BillViewSet),
    ("payments", views.PaymentViewSet),
):
    router.register(prefix, viewset, basename=f"staff-{prefix}")

urlpatterns = router.urls

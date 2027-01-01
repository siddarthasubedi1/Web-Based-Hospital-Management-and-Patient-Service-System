from django.urls import path

from . import views

urlpatterns = [
    path("", views.NotificationList.as_view(), name="notifications"),
    path("read-all/", views.MarkRead.as_view(), name="notifications-read-all"),
    path("<int:pk>/read/", views.MarkRead.as_view(), name="notification-read"),
]

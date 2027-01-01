from django.urls import path

from . import views

urlpatterns = [
    path("mine/", views.MyRecords.as_view(), name="my-records"),
    path("doctor/appointments/<int:pk>/", views.DoctorRecord.as_view(), name="doctor-record"),
]

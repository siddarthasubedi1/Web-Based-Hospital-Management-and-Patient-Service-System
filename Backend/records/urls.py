from django.urls import path

from . import views

urlpatterns = [
    path("lab-reports/", views.LabReportList.as_view(), name="lab-reports"),
    path("lab-reports/<int:pk>/download/", views.LabReportDownload.as_view(), name="lab-report-download"),
    path("mine/", views.MyRecords.as_view(), name="my-records"),
    path("doctor/appointments/<int:pk>/", views.DoctorRecord.as_view(), name="doctor-record"),
]

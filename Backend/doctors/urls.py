from django.urls import path

from . import views

urlpatterns = [
    path("specializations/", views.SpecializationList.as_view(), name="specializations"),
    path("doctors/", views.PublicDoctorList.as_view(), name="doctors"),
    path("doctors/<int:pk>/slots/", views.DoctorSlots.as_view(), name="doctor-slots"),
    path("admin/doctors/", views.AdminDoctorList.as_view(), name="admin-doctors"),
    path("doctor/dashboard/", views.DoctorDashboard.as_view(), name="doctor-dashboard"),
    path("doctor/appointments/", views.DoctorAppointmentList.as_view(), name="doctor-appointments"),
    path("doctor/appointments/<int:pk>/", views.DoctorAppointmentDetail.as_view(), name="doctor-appointment"),
    path("doctor/profile/", views.DoctorProfileSelf.as_view(), name="doctor-profile"),
    path("doctor/notices/", views.DoctorNoticeList.as_view(), name="doctor-notices"),
    path("doctor/notices/<int:pk>/done/", views.DoctorTaskDone.as_view(), name="doctor-task-done"),
    path("appointments/", views.PatientAppointmentList.as_view(), name="appointments"),
    path("appointments/<int:pk>/reschedule/", views.PatientAppointmentReschedule.as_view(), name="reschedule-appointment"),
    path("appointments/<int:pk>/cancel/", views.PatientAppointmentCancel.as_view(), name="cancel-appointment"),
]

from datetime import date, timedelta

from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework import generics, serializers
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsDoctor, IsHospitalAdmin, IsPatient, PasswordChanged, get_role

from .models import Appointment, DoctorProfile, Specialization
from .serializers import (
    DoctorAppointmentSerializer,
    DoctorSelfSerializer,
    DoctorSerializer,
    NoticeSerializer,
    PatientAppointmentSerializer,
    PublicDoctorSerializer,
    SpecializationSerializer,
)
from .notifications import notify_appointment
from .services import send_credentials
from .slots import free_slots, is_available

DOCTOR_ONLY = [IsAuthenticated, IsDoctor, PasswordChanged]


class SpecializationList(generics.ListCreateAPIView):
    queryset = Specialization.objects.all()
    serializer_class = SpecializationSerializer

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [IsAuthenticated(), IsHospitalAdmin()]


class PublicDoctorList(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicDoctorSerializer

    def get_queryset(self):
        doctors = DoctorProfile.objects.filter(user__is_active=True).select_related(
            "user", "specialization"
        ).prefetch_related("schedules").order_by("id")
        wanted = self.request.query_params.get("specialization")
        return doctors.filter(specialization__name__iexact=wanted) if wanted else doctors


class AdminDoctorList(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated, IsHospitalAdmin]
    serializer_class = DoctorSerializer
    queryset = DoctorProfile.objects.select_related("user").order_by("id")

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        doctor = serializer.save()
        sent = send_credentials(doctor.user)
        return Response({**self.get_serializer(doctor).data, "credentials_emailed": sent}, status=201)


def own_profile(user):
    return generics.get_object_or_404(
        DoctorProfile.objects.select_related("user", "specialization"), user=user
    )


class DoctorDashboard(APIView):
    permission_classes = DOCTOR_ONLY

    def get(self, request):
        doctor = own_profile(request.user)
        mine = doctor.appointments.all()
        active = mine.filter(status__in=["pending", "confirmed"])
        today = active.filter(scheduled_at__date=timezone.localdate())
        upcoming = active.filter(scheduled_at__gte=timezone.now())
        start = timezone.localdate()
        days = [start + timedelta(days=n) for n in range(7)]
        booked = list(mine.exclude(status="cancelled").filter(
            scheduled_at__date__range=(days[0], days[-1])
        ).select_related("patient"))
        hours = list(doctor.schedules.all())
        week = [{
            "date": day,
            "hours": [{"start": h.start_time, "end": h.end_time}
                      for h in hours if h.weekday == day.weekday()],
            "appointments": DoctorAppointmentSerializer(
                [a for a in booked if timezone.localtime(a.scheduled_at).date() == day], many=True
            ).data,
        } for day in days]
        return Response({
            "week": week,
            "profile": DoctorSerializer(doctor).data,
            "specialization": doctor.specialization.name,
            "counts": {
                "today": today.count(),
                "upcoming": upcoming.count(),
                "completed": mine.filter(status="completed").count(),
            },
            "today": DoctorAppointmentSerializer(today, many=True).data,
            "next_appointments": DoctorAppointmentSerializer(upcoming[:5], many=True).data,
        })


class PatientAppointmentReschedule(APIView):
    permission_classes = [IsAuthenticated, IsPatient]
    throttle_scope = "booking"

    def post(self, request, pk):
        appointment = generics.get_object_or_404(request.user.appointments, pk=pk)
        if appointment.status not in ("pending", "confirmed"):
            raise ValidationError({"detail": "This appointment cannot be rescheduled."})
        field = serializers.DateTimeField()
        try:
            when = field.run_validation(request.data.get("scheduled_at"))
        except ValidationError as error:
            raise ValidationError({"scheduled_at": error.detail})
        if when <= timezone.now() or not is_available(appointment.doctor, when):
            raise ValidationError({"scheduled_at": "This slot is not available."})
        appointment.scheduled_at = when
        appointment.status = Appointment.Status.PENDING  # the hospital confirms the new time
        try:
            with transaction.atomic():
                appointment.save(update_fields=["scheduled_at", "status"])
        except IntegrityError:
            raise ValidationError({"scheduled_at": "This slot is already booked."})
        notify_appointment(appointment)
        return Response({"message": "Appointment rescheduled."})


class DoctorAppointmentList(generics.ListAPIView):
    search_fields = ("patient_name", "patient_phone")
    filter_fields = ("status",)
    permission_classes = DOCTOR_ONLY
    serializer_class = DoctorAppointmentSerializer

    def get_queryset(self):
        return Appointment.objects.filter(doctor__user=self.request.user).select_related("patient")


class DoctorAppointmentDetail(generics.RetrieveUpdateAPIView):
    permission_classes = DOCTOR_ONLY
    serializer_class = DoctorAppointmentSerializer
    get_queryset = DoctorAppointmentList.get_queryset

    def perform_update(self, serializer):
        before = serializer.instance.status
        appointment = serializer.save()
        if appointment.status != before:
            notify_appointment(appointment)


class DoctorProfileSelf(generics.RetrieveUpdateAPIView):
    permission_classes = DOCTOR_ONLY
    serializer_class = DoctorSelfSerializer
    http_method_names = ["get", "patch", "head", "options"]

    def get_object(self):
        return own_profile(self.request.user)


class DoctorNoticeList(generics.ListAPIView):
    permission_classes = DOCTOR_ONLY
    serializer_class = NoticeSerializer

    def get_queryset(self):
        return own_profile(self.request.user).notices.all()


class DoctorTaskDone(APIView):
    permission_classes = DOCTOR_ONLY

    def post(self, request, pk):
        task = generics.get_object_or_404(
            own_profile(request.user).notices, pk=pk, kind="task"
        )
        if not task.completed_at:
            task.completed_at = timezone.now()
            task.save(update_fields=["completed_at"])
        return Response(NoticeSerializer(task).data)


class IsGuestOrPatient(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return not user.is_authenticated or get_role(user) == "patient"


class DoctorSlots(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        doctor = generics.get_object_or_404(DoctorProfile, pk=pk, user__is_active=True)
        try:
            day = date.fromisoformat(request.query_params.get("date", ""))
        except ValueError:
            raise ValidationError({"date": "Use YYYY-MM-DD."})
        return Response({"date": day, "slots": free_slots(doctor, day)})


class PatientAppointmentList(generics.ListCreateAPIView):
    search_fields = ("doctor__user__first_name", "doctor__user__last_name", "reason")
    filter_fields = ("status",)
    serializer_class = PatientAppointmentSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsGuestOrPatient()]
        return [IsAuthenticated(), IsPatient()]

    def get_throttles(self):
        self.throttle_scope = "booking" if self.request.method == "POST" else None
        return super().get_throttles()

    def get_queryset(self):
        return self.request.user.appointments.select_related(
            "doctor__user", "doctor__specialization"
        ).order_by("-scheduled_at")

    def perform_create(self, serializer):
        try:
            with transaction.atomic():
                user = self.request.user
                appointment = serializer.save(patient=user if user.is_authenticated else None)
        except IntegrityError:
            raise ValidationError({"scheduled_at": "This slot is already booked."})
        notify_appointment(appointment)


class PatientAppointmentCancel(APIView):
    permission_classes = [IsAuthenticated, IsPatient]

    def post(self, request, pk):
        appointment = generics.get_object_or_404(request.user.appointments, pk=pk)
        if appointment.status not in ("pending", "confirmed"):
            raise ValidationError({"detail": "This appointment cannot be cancelled."})
        appointment.status = Appointment.Status.CANCELLED
        appointment.save(update_fields=["status"])
        notify_appointment(appointment)
        return Response({"message": "Appointment cancelled."})

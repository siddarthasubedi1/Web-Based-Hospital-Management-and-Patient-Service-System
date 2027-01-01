from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsDoctor, IsHospitalAdmin, IsPatient, PasswordChanged

from .models import Appointment, DoctorProfile, Specialization
from .serializers import (
    DoctorAppointmentSerializer,
    DoctorSerializer,
    PatientAppointmentSerializer,
    PublicDoctorSerializer,
    SpecializationSerializer,
)
from .services import send_credentials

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
        ).order_by("id")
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
        return Response({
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


class DoctorAppointmentList(generics.ListAPIView):
    permission_classes = DOCTOR_ONLY
    serializer_class = DoctorAppointmentSerializer

    def get_queryset(self):
        return Appointment.objects.filter(doctor__user=self.request.user).select_related("patient")


class DoctorAppointmentDetail(generics.RetrieveUpdateAPIView):
    permission_classes = DOCTOR_ONLY
    serializer_class = DoctorAppointmentSerializer
    get_queryset = DoctorAppointmentList.get_queryset


class PatientAppointmentList(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated, IsPatient]
    serializer_class = PatientAppointmentSerializer

    def get_queryset(self):
        return self.request.user.appointments.select_related(
            "doctor__user", "doctor__specialization"
        )

    def perform_create(self, serializer):
        try:
            with transaction.atomic():
                serializer.save(patient=self.request.user)
        except IntegrityError:
            raise ValidationError({"scheduled_at": "This slot is already booked."})


class PatientAppointmentCancel(APIView):
    permission_classes = [IsAuthenticated, IsPatient]

    def post(self, request, pk):
        appointment = generics.get_object_or_404(request.user.appointments, pk=pk)
        if appointment.status not in ("pending", "confirmed"):
            raise ValidationError({"detail": "This appointment cannot be cancelled."})
        appointment.status = Appointment.Status.CANCELLED
        appointment.save(update_fields=["status"])
        return Response({"message": "Appointment cancelled."})

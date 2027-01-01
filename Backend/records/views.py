from django.http import FileResponse
from rest_framework import generics, serializers
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import (
    IsDoctor,
    IsHospitalAdmin,
    IsPatient,
    PasswordChanged,
    get_role,
)
from doctors.models import Appointment

from .models import LabReport, MedicalRecord


class RecordSerializer(serializers.ModelSerializer):
    doctor = serializers.CharField(source="appointment.doctor.__str__", read_only=True)
    visit = serializers.DateTimeField(source="appointment.scheduled_at", read_only=True)

    class Meta:
        model = MedicalRecord
        fields = ("id", "appointment", "doctor", "visit", "diagnosis",
                  "prescription", "advice", "follow_up_date")
        read_only_fields = ("appointment",)


class DoctorRecord(APIView):
    """A doctor reads or writes the record of one of their own appointments."""

    permission_classes = [IsAuthenticated, IsDoctor, PasswordChanged]

    def appointment(self, request, pk):
        return generics.get_object_or_404(Appointment, pk=pk, doctor__user=request.user)

    def get(self, request, pk):
        appointment = self.appointment(request, pk)
        record = generics.get_object_or_404(MedicalRecord, appointment=appointment)
        return Response(RecordSerializer(record).data)

    def put(self, request, pk):
        appointment = self.appointment(request, pk)
        if appointment.status not in ("confirmed", "completed"):
            raise ValidationError({"detail": "Confirm the appointment first."})
        record = MedicalRecord.objects.filter(appointment=appointment).first()
        serializer = RecordSerializer(record, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(appointment=appointment)
        return Response(serializer.data)


class MyRecords(generics.ListAPIView):
    search_fields = ("diagnosis", "prescription")
    permission_classes = [IsAuthenticated, IsPatient]
    serializer_class = RecordSerializer

    def get_queryset(self):
        return MedicalRecord.objects.filter(appointment__patient=self.request.user)


class LabReportSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source="patient.get_full_name", read_only=True)

    class Meta:
        model = LabReport
        fields = ("id", "patient", "patient_name", "title", "file", "created_at")
        extra_kwargs = {"file": {"write_only": True}}


def visible_reports(user):
    """Patients see their own, doctors see their patients', admins see all."""
    role = get_role(user)
    if role == "admin":
        return LabReport.objects.all()
    if role == "patient":
        return LabReport.objects.filter(patient=user)
    if user.must_change_password:
        return LabReport.objects.none()
    mine = Appointment.objects.filter(
        doctor__user=user, status__in=["confirmed", "completed"]
    ).values("patient_id")
    return LabReport.objects.filter(patient_id__in=mine)


class LabReportList(generics.ListCreateAPIView):
    search_fields = ("title", "patient__first_name", "patient__last_name")
    serializer_class = LabReportSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsHospitalAdmin()]
        return [IsAuthenticated()]

    def get_queryset(self):
        return visible_reports(self.request.user)


class LabReportDownload(APIView):
    def get(self, request, pk):
        report = generics.get_object_or_404(visible_reports(request.user), pk=pk)
        return FileResponse(report.file.open("rb"), as_attachment=True)

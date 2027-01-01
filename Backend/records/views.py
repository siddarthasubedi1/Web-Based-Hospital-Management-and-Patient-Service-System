from rest_framework import generics, serializers
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsDoctor, IsPatient, PasswordChanged
from doctors.models import Appointment

from .models import MedicalRecord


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
    permission_classes = [IsAuthenticated, IsPatient]
    serializer_class = RecordSerializer

    def get_queryset(self):
        return MedicalRecord.objects.filter(appointment__patient=self.request.user)

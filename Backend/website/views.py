from django.db.models import Sum
from django.utils import timezone
from rest_framework import generics, serializers
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.permissions import IsHospitalAdmin
from billing.models import Payment
from doctors.models import Appointment, DoctorProfile

from .models import ContactMessage, HealthPackage, PackageBooking


class PackageSerializer(serializers.ModelSerializer):
    tests = serializers.SerializerMethodField()

    class Meta:
        model = HealthPackage
        fields = ("id", "name", "price", "description", "tests")

    def get_tests(self, obj):
        return [t.strip() for t in obj.tests.splitlines() if t.strip()]


class BookingSerializer(serializers.ModelSerializer):
    package = serializers.PrimaryKeyRelatedField(
        queryset=HealthPackage.objects.filter(is_active=True)
    )

    class Meta:
        model = PackageBooking
        fields = ("id", "package", "name", "phone", "email", "preferred_date", "status")
        read_only_fields = ("status",)

    def validate_preferred_date(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError("Choose today or a later date.")
        return value


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ("id", "name", "email", "phone", "message")


class Packages(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PackageSerializer
    queryset = HealthPackage.objects.filter(is_active=True).order_by("id")


class BookPackage(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = BookingSerializer
    throttle_scope = "enquiry"

    def perform_create(self, serializer):
        user = self.request.user
        serializer.save(patient=user if user.is_authenticated else None)


class Contact(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = ContactSerializer
    throttle_scope = "enquiry"


class AdminStats(APIView):
    permission_classes = [IsAuthenticated, IsHospitalAdmin]

    def get(self, request):
        paid = Payment.objects.filter(status="complete").aggregate(total=Sum("amount"))
        return Response({
            "doctors": DoctorProfile.objects.filter(user__is_active=True).count(),
            "patients": User.objects.filter(role="patient", is_superuser=False).count(),
            "appointments_today": Appointment.objects.filter(
                scheduled_at__date=timezone.localdate()).exclude(status="cancelled").count(),
            "pending_appointments": Appointment.objects.filter(status="pending").count(),
            "unread_messages": ContactMessage.objects.filter(is_handled=False).count(),
            "revenue": paid["total"] or 0,
        })

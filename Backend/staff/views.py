"""Admin-only API for a React admin dashboard. Django admin keeps working too."""

from rest_framework import mixins, serializers, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated

from accounts.models import User
from accounts.permissions import IsHospitalAdmin
from accounts.sessions import end_all_sessions
from billing.models import Bill, Payment
from doctors.models import Appointment, DoctorNotice, DoctorProfile, DoctorSchedule
from doctors.notifications import notify_appointment
from doctors.serializers import NoticeSerializer
from website.models import ContactMessage, HealthPackage, PackageBooking


class AdminViewSet(viewsets.GenericViewSet, mixins.ListModelMixin, mixins.RetrieveModelMixin):
    permission_classes = [IsAuthenticated, IsHospitalAdmin]


class Editable(mixins.UpdateModelMixin, AdminViewSet):
    http_method_names = ["get", "patch", "head", "options"]


class Manageable(mixins.CreateModelMixin, mixins.UpdateModelMixin,
                 mixins.DestroyModelMixin, AdminViewSet):
    pass


def model_serializer(model_class, names, read_only=()):
    meta = type("Meta", (), {"model": model_class, "fields": names, "read_only_fields": read_only})
    return type(f"{model_class.__name__}AdminSerializer", (serializers.ModelSerializer,), {"Meta": meta})


class UserViewSet(Editable):
    """Suspend or reactivate patients and doctors."""

    queryset = User.objects.order_by("id")
    serializer_class = model_serializer(
        User,
        ("id", "email", "first_name", "last_name", "phone", "role", "status", "status_reason"),
        ("email", "first_name", "last_name", "phone", "role"),
    )

    def perform_update(self, serializer):
        target = serializer.instance
        if target.is_superuser or target.role == "admin":
            raise ValidationError({"detail": "Admin accounts are managed in Django admin."})
        status = serializer.validated_data.get("status", target.status)
        user = serializer.save(is_active=status == User.Status.ACTIVE)
        if not user.is_active:
            end_all_sessions(user)


class DoctorViewSet(Editable):
    queryset = DoctorProfile.objects.order_by("id")
    serializer_class = model_serializer(
        DoctorProfile,
        ("id", "user", "specialization", "age", "license_number", "qualification",
         "experience_years", "address", "title", "languages", "consultation_fee"),
        ("user",),
    )


ScheduleBase = model_serializer(
    DoctorSchedule, ("id", "doctor", "weekday", "start_time", "end_time", "slot_minutes")
)


class ScheduleSerializer(ScheduleBase):
    def validate(self, attrs):
        start = attrs.get("start_time", getattr(self.instance, "start_time", None))
        end = attrs.get("end_time", getattr(self.instance, "end_time", None))
        if start >= end:
            raise serializers.ValidationError({"end_time": "Must be after the start time."})
        return attrs


class ScheduleViewSet(Manageable):
    queryset = DoctorSchedule.objects.order_by("doctor", "weekday", "start_time")
    serializer_class = ScheduleSerializer


class NoticeViewSet(mixins.CreateModelMixin, mixins.DestroyModelMixin, AdminViewSet):
    """Send a notice or task to one doctor, or withdraw it."""

    queryset = DoctorNotice.objects.select_related("doctor__user", "doctor__specialization")
    serializer_class = NoticeSerializer


class AppointmentViewSet(Editable):
    queryset = Appointment.objects.all()
    serializer_class = model_serializer(
        Appointment,
        ("id", "patient_name", "patient_phone", "patient_email", "doctor",
         "appointment_type", "scheduled_at", "reason", "status"),
        ("patient_name", "patient_phone", "patient_email", "doctor",
         "appointment_type", "scheduled_at", "reason"),
    )

    def perform_update(self, serializer):
        before = serializer.instance.status
        after = serializer.validated_data.get("status", before)
        if before in ("cancelled", "completed") and after != before:
            raise ValidationError({"status": "A closed appointment cannot be reopened."})
        appointment = serializer.save()
        if after != before:
            notify_appointment(appointment)


class PackageViewSet(Manageable):
    queryset = HealthPackage.objects.order_by("id")
    serializer_class = model_serializer(
        HealthPackage, ("id", "name", "price", "description", "tests", "is_active")
    )

    def perform_destroy(self, instance):
        instance.is_active = False  # keep old bookings intact
        instance.save(update_fields=["is_active"])


class BookingViewSet(Editable):
    queryset = PackageBooking.objects.order_by("-created_at")
    fields = ("id", "package", "name", "phone", "email", "preferred_date", "status")
    serializer_class = model_serializer(PackageBooking, fields, fields[:-1])


class MessageViewSet(Editable):
    queryset = ContactMessage.objects.all()
    fields = ("id", "name", "email", "phone", "message", "created_at", "is_handled")
    serializer_class = model_serializer(ContactMessage, fields, fields[:-1])


class BillViewSet(mixins.CreateModelMixin, AdminViewSet):
    queryset = Bill.objects.all()
    serializer_class = model_serializer(
        Bill,
        ("id", "number", "patient", "patient_name", "phone", "description", "amount", "is_paid"),
        ("number", "is_paid"),
    )


class PaymentViewSet(AdminViewSet):
    queryset = Payment.objects.order_by("-created_at")
    serializer_class = model_serializer(
        Payment,
        ("id", "payer_name", "purpose", "amount", "status", "esewa_ref", "bill", "created_at"),
    )

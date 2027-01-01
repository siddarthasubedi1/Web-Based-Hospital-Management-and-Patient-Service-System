"""Admin-only API for a React admin dashboard. Django admin keeps working too."""

from django.db.models import ProtectedError
from django.http import FileResponse
from rest_framework import mixins, serializers, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated

from accounts.models import User
from accounts.permissions import IsHospitalAdmin
from accounts.sessions import end_all_sessions
from billing.models import Bill, Payment
from content.models import JobApplication, JobOpening, Post, ServiceRequest
from doctors.models import (
    Appointment, DoctorNotice, DoctorProfile, DoctorSchedule, Specialization,
)
from doctors.notifications import notify_appointment
from doctors.serializers import NoticeSerializer
from records.models import LabReport
from website.models import ContactMessage, HealthPackage, PackageBooking


class AdminViewSet(viewsets.GenericViewSet, mixins.ListModelMixin, mixins.RetrieveModelMixin):
    permission_classes = [IsAuthenticated, IsHospitalAdmin]


class Editable(mixins.UpdateModelMixin, AdminViewSet):
    http_method_names = ["get", "patch", "head", "options"]


class Deletable(mixins.DestroyModelMixin):
    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError:
            raise ValidationError({"detail": "Other records still use this, so it cannot be deleted."})


class Manageable(mixins.CreateModelMixin, mixins.UpdateModelMixin, Deletable, AdminViewSet):
    pass


def model_serializer(model_class, names, read_only=()):
    meta = type("Meta", (), {"model": model_class, "fields": names, "read_only_fields": read_only})
    return type(f"{model_class.__name__}AdminSerializer", (serializers.ModelSerializer,), {"Meta": meta})


class UserViewSet(Editable):
    """Suspend or reactivate patients and doctors."""

    search_fields = ("first_name", "last_name", "email", "phone")
    filter_fields = ("role", "status")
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
    doctor_name = serializers.CharField(source="doctor.__str__", read_only=True)
    day = serializers.CharField(source="get_weekday_display", read_only=True)

    class Meta(ScheduleBase.Meta):
        fields = (*ScheduleBase.Meta.fields, "doctor_name", "day")

    def validate(self, attrs):
        start = attrs.get("start_time", getattr(self.instance, "start_time", None))
        end = attrs.get("end_time", getattr(self.instance, "end_time", None))
        if start >= end:
            raise serializers.ValidationError({"end_time": "Must be after the start time."})
        return attrs


class ScheduleViewSet(Manageable):
    search_fields = ("doctor__user__first_name", "doctor__user__last_name")
    filter_fields = ("doctor", "weekday")
    queryset = DoctorSchedule.objects.order_by("doctor", "weekday", "start_time")
    serializer_class = ScheduleSerializer


class NoticeViewSet(mixins.CreateModelMixin, mixins.DestroyModelMixin, AdminViewSet):
    """Send a notice or task to one doctor, or withdraw it."""

    search_fields = ("title", "doctor__user__first_name", "doctor__user__last_name")
    filter_fields = ("kind",)
    queryset = DoctorNotice.objects.select_related("doctor__user", "doctor__specialization")
    serializer_class = NoticeSerializer


class AppointmentViewSet(Editable):
    search_fields = ("patient_name", "patient_phone", "patient_email")
    filter_fields = ("status", "doctor")
    queryset = Appointment.objects.order_by("-scheduled_at")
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
    search_fields = ("name",)
    filter_fields = ("is_active",)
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
    search_fields = ("name", "phone", "email", "message")
    filter_fields = ("is_handled",)
    queryset = ContactMessage.objects.all()
    fields = ("id", "name", "email", "phone", "message", "created_at", "is_handled")
    serializer_class = model_serializer(ContactMessage, fields, fields[:-1])


BillBase = model_serializer(
    Bill,
    ("id", "number", "patient", "patient_name", "phone", "description", "amount", "is_paid"),
    ("number",),
)


class BillSerializer(BillBase):
    patient = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role=User.Role.PATIENT), required=False, allow_null=True
    )


class BillViewSet(Manageable):
    search_fields = ("number", "patient_name", "phone")
    filter_fields = ("is_paid",)
    queryset = Bill.objects.all()
    serializer_class = BillSerializer


class PaymentViewSet(AdminViewSet):
    queryset = Payment.objects.order_by("-created_at")
    serializer_class = model_serializer(
        Payment,
        ("id", "payer_name", "purpose", "amount", "status", "esewa_ref", "bill", "created_at"),
    )


class DepartmentViewSet(Manageable):
    search_fields = ("name",)
    queryset = Specialization.objects.all()
    serializer_class = model_serializer(Specialization, ("id", "name", "description"))


class PostViewSet(Manageable):
    search_fields = ("title", "summary")
    filter_fields = ("kind", "is_published")
    queryset = Post.objects.all()
    serializer_class = model_serializer(
        Post, ("id", "kind", "title", "summary", "body", "is_published", "published_at")
    )


class JobViewSet(Manageable):
    search_fields = ("title", "department")
    filter_fields = ("is_open",)
    queryset = JobOpening.objects.order_by("-deadline", "-id")
    serializer_class = model_serializer(
        JobOpening, ("id", "title", "department", "description", "deadline", "is_open")
    )


class ApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source="job.title", read_only=True)

    class Meta:
        model = JobApplication  # the resume is only available through the download action
        fields = ("id", "job", "job_title", "name", "email", "phone", "created_at")


class ApplicationViewSet(Deletable, AdminViewSet):
    search_fields = ("name", "email", "phone", "job__title")
    filter_fields = ("job",)
    queryset = JobApplication.objects.select_related("job").order_by("-created_at")
    serializer_class = ApplicationSerializer

    def perform_destroy(self, instance):
        instance.resume.delete(save=False)
        instance.delete()

    @action(detail=True)
    def resume(self, request, pk=None):
        return FileResponse(self.get_object().resume.open("rb"), as_attachment=True)


class ServiceRequestSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source="service.name", read_only=True)

    class Meta:
        model = ServiceRequest
        fields = ("id", "service_name", "name", "phone", "email", "country", "message",
                  "is_handled", "created_at")
        read_only_fields = ("name", "phone", "email", "country", "message")


class ServiceRequestViewSet(Editable):
    search_fields = ("name", "phone", "email", "service__name")
    filter_fields = ("is_handled",)
    queryset = ServiceRequest.objects.select_related("service").order_by("-created_at")
    serializer_class = ServiceRequestSerializer


class LabReportViewSet(Deletable, AdminViewSet):
    """Uploading uses records/lab-reports/; this lists and removes."""

    search_fields = ("title", "patient__first_name", "patient__last_name", "patient__email")
    queryset = LabReport.objects.select_related("patient")
    serializer_class = type("StaffLabReportSerializer", (serializers.ModelSerializer,), {
        "patient_name": serializers.CharField(source="patient.get_full_name", read_only=True),
        "Meta": type("Meta", (), {"model": LabReport,
                                  "fields": ("id", "patient", "patient_name", "title", "created_at")}),
    })

    def perform_destroy(self, instance):
        instance.file.delete(save=False)
        instance.delete()

from django.utils import timezone
from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from accounts.models import User
from accounts.serializers import clean_phone
from accounts.validators import phone_validator

from .models import Appointment, DoctorNotice, DoctorProfile, Specialization
from .services import create_doctor
from .slots import is_available


class SpecializationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Specialization
        fields = ("id", "name", "description")


class PublicDoctorSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    specialization = serializers.CharField(source="specialization.name")

    class Meta:
        model = DoctorProfile
        fields = ("id", "name", "specialization", "title", "qualification",
                  "experience_years", "languages", "consultation_fee", "schedules")

    schedules = serializers.SerializerMethodField()

    def get_schedules(self, obj):
        return [
            {"day": s.get_weekday_display(), "start": s.start_time, "end": s.end_time}
            for s in obj.schedules.all()
        ]

    def get_name(self, obj):
        return f"Dr. {obj.user.first_name} {obj.user.last_name}"


class DoctorSerializer(serializers.ModelSerializer):
    """Admin creates a doctor; also used to show a doctor their own profile."""

    first_name = serializers.CharField(source="user.first_name", max_length=30)
    last_name = serializers.CharField(source="user.last_name", max_length=30)
    email = serializers.EmailField(source="user.email")
    phone = serializers.CharField(
        source="user.phone",
        validators=[phone_validator, UniqueValidator(User.objects.all())],
    )
    gender = serializers.ChoiceField(source="user.gender", choices=User.Gender.choices)

    class Meta:
        model = DoctorProfile
        fields = (
            "id", "first_name", "last_name", "email", "phone", "gender", "age",
            "specialization", "license_number", "qualification", "experience_years",
            "address", "title", "languages", "consultation_fee", "license_certificate", "degree_certificate", "id_document",
        )
        extra_kwargs = {
            name: {"write_only": True}
            for name in ("license_certificate", "degree_certificate", "id_document")
        }

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("This email is already registered.")
        return value

    def create(self, validated_data):
        return create_doctor(**validated_data.pop("user"), **validated_data)


class PatientAppointmentSerializer(serializers.ModelSerializer):
    """Booking by a logged-in patient or a guest."""

    doctor_name = serializers.CharField(source="doctor.__str__", read_only=True)
    doctor = serializers.PrimaryKeyRelatedField(
        queryset=DoctorProfile.objects.filter(user__is_active=True), required=False
    )
    department = serializers.PrimaryKeyRelatedField(
        queryset=Specialization.objects.all(), required=False, write_only=True
    )

    class Meta:
        model = Appointment
        fields = (
            "id", "doctor", "doctor_name", "department", "patient_name", "patient_phone",
            "patient_email", "appointment_type", "scheduled_at", "reason", "status",
        )
        read_only_fields = ("status",)
        extra_kwargs = {
            f: {"required": False} for f in ("patient_name", "patient_phone", "patient_email")
        }
        validators = []

    def validate_scheduled_at(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError("Choose a future date and time.")
        return value

    def validate(self, attrs):
        user = self.context["request"].user
        if user.is_authenticated:
            attrs.setdefault("patient_name", f"{user.first_name} {user.last_name}")
            attrs.setdefault("patient_phone", user.phone or "")
            attrs.setdefault("patient_email", user.email)
        missing = {
            f: "This field is required."
            for f in ("patient_name", "patient_phone", "patient_email")
            if not attrs.get(f)
        }
        if missing:
            raise serializers.ValidationError(missing)

        when = attrs["scheduled_at"]
        department = attrs.pop("department", None)
        doctor = attrs.get("doctor")
        if doctor:
            if department and doctor.specialization != department:
                raise serializers.ValidationError({"doctor": "Not in this department."})
            if not is_available(doctor, when):
                raise serializers.ValidationError({"scheduled_at": "This slot is not available."})
        else:  # "First available"
            doctors = DoctorProfile.objects.filter(user__is_active=True).order_by("id")
            if department:
                doctors = doctors.filter(specialization=department)
            attrs["doctor"] = next((d for d in doctors if is_available(d, when)), None)
            if not attrs["doctor"]:
                raise serializers.ValidationError({"scheduled_at": "No doctor is free then."})
        return attrs


class DoctorAppointmentSerializer(serializers.ModelSerializer):
    patient = serializers.SerializerMethodField()

    class Meta:
        model = Appointment
        fields = ("id", "patient", "appointment_type", "scheduled_at", "reason", "status", "doctor_notes")
        read_only_fields = ("scheduled_at", "reason", "appointment_type")

    def get_patient(self, obj):
        return {
            "name": obj.patient_name,
            "phone": obj.patient_phone,
            "email": obj.patient_email,
            "gender": obj.patient.gender if obj.patient else None,
        }

    def validate_status(self, value):
        allowed = {
            "pending": {"confirmed", "cancelled"},
            "confirmed": {"completed", "cancelled"},
        }
        current = self.instance.status
        if value != current and value not in allowed.get(current, set()):
            raise serializers.ValidationError(f"Cannot change {current} to {value}.")
        return value


class DoctorSelfSerializer(serializers.ModelSerializer):
    """A doctor's own profile. Only phone, address and photo can be changed."""

    EDITABLE = {"phone", "address", "profile_image"}

    first_name = serializers.CharField(source="user.first_name", read_only=True)
    last_name = serializers.CharField(source="user.last_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    phone = serializers.CharField(source="user.phone")
    profile_image = serializers.ImageField(source="user.profile_image", required=False)
    department = serializers.CharField(source="specialization.name", read_only=True)
    working_hours = serializers.SerializerMethodField()

    class Meta:
        model = DoctorProfile
        fields = ("first_name", "last_name", "email", "phone", "address", "profile_image",
                  "department", "license_number", "qualification", "consultation_fee",
                  "working_hours")
        read_only_fields = ("license_number", "qualification", "consultation_fee")

    def get_working_hours(self, obj):
        return [
            {"day": s.get_weekday_display(), "start": s.start_time, "end": s.end_time}
            for s in obj.schedules.all()
        ]

    def validate(self, attrs):
        locked = sorted(set(self.initial_data) - self.EDITABLE)
        if locked:
            raise serializers.ValidationError(
                {name: "Only the admin can change this." for name in locked}
            )
        return attrs

    def validate_phone(self, value):
        return clean_phone(value, self.instance.user)

    def validate_profile_image(self, value):
        if value.size > 2 * 1024 * 1024:
            raise serializers.ValidationError("Image must be 2 MB or smaller.")
        return value

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        for name, value in user_data.items():
            setattr(instance.user, name, value)
        if user_data:
            instance.user.save(update_fields=[*user_data, "updated_at"])
        return super().update(instance, validated_data)


class NoticeSerializer(serializers.ModelSerializer):
    doctor = serializers.PrimaryKeyRelatedField(
        queryset=DoctorProfile.objects.filter(user__is_active=True)
    )
    doctor_name = serializers.CharField(source="doctor.__str__", read_only=True)

    class Meta:
        model = DoctorNotice
        fields = ("id", "doctor", "doctor_name", "kind", "title", "message",
                  "due_date", "completed_at", "created_at")
        read_only_fields = ("completed_at",)

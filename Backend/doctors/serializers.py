from django.utils import timezone
from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from accounts.models import User
from accounts.validators import phone_validator

from .models import Appointment, DoctorProfile, Specialization
from .services import create_doctor


class SpecializationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Specialization
        fields = ("id", "name", "description")


class PublicDoctorSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    specialization = serializers.CharField(source="specialization.name")

    class Meta:
        model = DoctorProfile
        fields = ("id", "name", "specialization", "qualification", "experience_years")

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
            "address", "license_certificate", "degree_certificate", "id_document",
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
    doctor_name = serializers.CharField(source="doctor.__str__", read_only=True)
    doctor = serializers.PrimaryKeyRelatedField(
        queryset=DoctorProfile.objects.filter(user__is_active=True)
    )

    class Meta:
        model = Appointment
        fields = ("id", "doctor", "doctor_name", "scheduled_at", "reason", "status")
        read_only_fields = ("status",)
        validators = []

    def validate_scheduled_at(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError("Choose a future date and time.")
        return value

    def validate(self, attrs):
        taken = Appointment.objects.filter(
            doctor=attrs["doctor"], scheduled_at=attrs["scheduled_at"]
        ).exclude(status=Appointment.Status.CANCELLED)
        if taken.exists():
            raise serializers.ValidationError({"scheduled_at": "This slot is already booked."})
        return attrs


class DoctorAppointmentSerializer(serializers.ModelSerializer):
    patient = serializers.SerializerMethodField()

    class Meta:
        model = Appointment
        fields = ("id", "patient", "scheduled_at", "reason", "status", "doctor_notes")
        read_only_fields = ("scheduled_at", "reason")

    def get_patient(self, obj):
        p = obj.patient
        return {"name": f"{p.first_name} {p.last_name}", "phone": p.phone, "gender": p.gender}

    def validate_status(self, value):
        allowed = {
            "pending": {"confirmed", "cancelled"},
            "confirmed": {"completed", "cancelled"},
        }
        current = self.instance.status
        if value != current and value not in allowed.get(current, set()):
            raise serializers.ValidationError(f"Cannot change {current} to {value}.")
        return value

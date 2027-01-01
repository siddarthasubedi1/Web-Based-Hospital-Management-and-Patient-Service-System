from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.core.validators import FileExtensionValidator, MaxValueValidator, MinValueValidator
from django.db import models
from django.core.exceptions import ValidationError


def private_storage():
    return FileSystemStorage(location=settings.PRIVATE_MEDIA_ROOT)


def max_5mb(file):
    if file.size > 5 * 1024 * 1024:
        raise ValidationError("File must be 5 MB or smaller.")


DOCUMENT_VALIDATORS = [FileExtensionValidator(["pdf", "jpg", "jpeg", "png"]), max_5mb]
DOCUMENT_FIELDS = ("license_certificate", "degree_certificate", "id_document")


def document_field(**kwargs):
    return models.FileField(
        upload_to="doctor_documents/", storage=private_storage,
        validators=DOCUMENT_VALIDATORS, **kwargs
    )


class Specialization(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ("name",)

    def __str__(self):
        return self.name


class DoctorProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="doctor_profile"
    )
    specialization = models.ForeignKey(
        Specialization, on_delete=models.PROTECT, related_name="doctors"
    )
    age = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(21), MaxValueValidator(80)]
    )
    license_number = models.CharField("NMC license number", max_length=50, unique=True)
    qualification = models.CharField(max_length=200)
    experience_years = models.PositiveSmallIntegerField(default=0)
    address = models.CharField(max_length=255, blank=True)
    license_certificate = document_field()
    degree_certificate = document_field()
    id_document = document_field(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Dr. {self.user.first_name} {self.user.last_name} ({self.specialization})"


class Appointment(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        CONFIRMED = "confirmed", "Confirmed"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="appointments"
    )
    doctor = models.ForeignKey(
        DoctorProfile, on_delete=models.PROTECT, related_name="appointments"
    )
    scheduled_at = models.DateTimeField()
    reason = models.CharField(max_length=500)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    doctor_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("scheduled_at",)
        constraints = [
            models.UniqueConstraint(
                fields=["doctor", "scheduled_at"],
                condition=~models.Q(status="cancelled"),
                name="unique_active_slot",
            )
        ]

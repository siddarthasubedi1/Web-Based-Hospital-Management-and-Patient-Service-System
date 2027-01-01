from django.conf import settings
from django.db import models

from doctors.models import DOCUMENT_VALIDATORS, private_storage


class MedicalRecord(models.Model):
    appointment = models.OneToOneField(
        "doctors.Appointment", on_delete=models.PROTECT, related_name="record"
    )
    diagnosis = models.TextField()
    prescription = models.TextField(blank=True)
    advice = models.TextField(blank=True)
    follow_up_date = models.DateField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-appointment__scheduled_at",)


class LabReport(models.Model):
    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="lab_reports",
        limit_choices_to={"role": "patient"},
    )
    title = models.CharField(max_length=150)
    file = models.FileField(
        upload_to="lab_reports/", storage=private_storage, validators=DOCUMENT_VALIDATORS
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)

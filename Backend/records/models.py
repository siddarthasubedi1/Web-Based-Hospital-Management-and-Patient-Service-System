from django.db import models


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

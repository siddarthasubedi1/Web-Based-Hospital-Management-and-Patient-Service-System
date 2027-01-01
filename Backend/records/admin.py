from django import forms
from django.contrib import admin

from .models import LabReport

# Diagnoses stay private to the patient and doctor, so MedicalRecord is not listed.


@admin.register(LabReport)
class LabReportAdmin(admin.ModelAdmin):
    list_display = ("title", "patient", "created_at")
    raw_id_fields = ("patient",)

    def formfield_for_dbfield(self, db_field, request, **kwargs):
        if db_field.name == "file":
            kwargs["widget"] = forms.FileInput  # the file has no public URL
        return super().formfield_for_dbfield(db_field, request, **kwargs)

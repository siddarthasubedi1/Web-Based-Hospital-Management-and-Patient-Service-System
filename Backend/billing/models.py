import secrets
import uuid

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models


def bill_number():
    return f"P{secrets.randbelow(10**8):08d}"


class Bill(models.Model):
    number = models.CharField(max_length=20, unique=True, default=bill_number)
    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="bills",
    )
    patient_name = models.CharField(max_length=100)
    phone = models.CharField(max_length=20)
    description = models.CharField(max_length=255)
    amount = models.DecimalField(
        max_digits=10, decimal_places=2, validators=[MinValueValidator(1)]
    )
    is_paid = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return self.number


class Payment(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        COMPLETE = "complete", "Complete"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"

    class Purpose(models.TextChoices):
        CONSULTATION = "consultation", "OPD / Consultation"
        LABORATORY = "laboratory", "Laboratory"
        PACKAGE = "package", "Health Package"
        DEPOSIT = "deposit", "Admission Deposit"
        OTHER = "other", "Other"

    transaction_uuid = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    bill = models.ForeignKey(
        Bill, on_delete=models.PROTECT, null=True, blank=True, related_name="payments"
    )
    payer_name = models.CharField(max_length=100)
    contact = models.CharField(max_length=255)
    purpose = models.CharField(max_length=15, choices=Purpose.choices)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    esewa_ref = models.CharField(max_length=50, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

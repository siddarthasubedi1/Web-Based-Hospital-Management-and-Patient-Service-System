from django.db.models.signals import post_save
from django.dispatch import receiver

from billing.models import Bill
from records.models import LabReport

from .models import Notification


@receiver(post_save, sender=Bill)
def new_bill(sender, instance, created, **kwargs):
    if created and instance.patient_id:
        Notification.objects.create(
            user_id=instance.patient_id, title="New bill",
            message=f"Bill {instance.number}: NPR {instance.amount}",
        )


@receiver(post_save, sender=LabReport)
def new_report(sender, instance, created, **kwargs):
    if created:
        Notification.objects.create(
            user_id=instance.patient_id, title="Lab report ready", message=instance.title
        )

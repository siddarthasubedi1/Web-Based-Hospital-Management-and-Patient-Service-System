import logging

from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone

from notifications.models import Notification

logger = logging.getLogger(__name__)


def notify_appointment(a):
    when = timezone.localtime(a.scheduled_at).strftime("%d %b %Y, %I:%M %p")
    status = a.get_status_display()
    for user_id in (a.patient_id, a.doctor.user_id):
        if user_id:
            Notification.objects.create(
                user_id=user_id, title=f"Appointment {status.lower()}",
                message=f"{a.patient_name} with {a.doctor}, {when}",
            )
    try:
        send_mail(
            f"Appointment {a.get_status_display().lower()}",
            f"Hello {a.patient_name},\n\nYour appointment with {a.doctor} on {when} "
            f"is now: {a.get_status_display()}.",
            settings.DEFAULT_FROM_EMAIL,
            [a.patient_email],
        )
    except Exception:
        logger.exception("Appointment email failed for %s", a.pk)

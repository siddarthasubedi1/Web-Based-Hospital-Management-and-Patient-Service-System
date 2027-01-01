from datetime import timedelta

from django.conf import settings
from django.core.mail import send_mail
from django.core.management.base import BaseCommand
from django.utils import timezone

from doctors.models import Appointment


class Command(BaseCommand):
    help = "Email reminders for tomorrow's confirmed appointments. Run once a day."

    def handle(self, *args, **options):
        tomorrow = timezone.localdate() + timedelta(days=1)
        due = Appointment.objects.filter(status="confirmed", scheduled_at__date=tomorrow)
        for a in due:
            when = timezone.localtime(a.scheduled_at).strftime("%d %b, %I:%M %p")
            send_mail(
                "Appointment reminder",
                f"Hello {a.patient_name}, you see {a.doctor} on {when}.",
                settings.DEFAULT_FROM_EMAIL,
                [a.patient_email],
            )
        self.stdout.write(f"Sent {len(due)} reminder(s).")

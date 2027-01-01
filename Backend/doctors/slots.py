from datetime import datetime, timedelta

from django.utils import timezone

from .models import Appointment


def scheduled_slots(doctor, day):
    """All slot start times the doctor's weekly schedule gives for a date."""
    slots = []
    for s in doctor.schedules.filter(weekday=day.weekday()):
        current = timezone.make_aware(datetime.combine(day, s.start_time))
        end = timezone.make_aware(datetime.combine(day, s.end_time))
        step = timedelta(minutes=s.slot_minutes)
        while current + step <= end:
            slots.append(current)
            current += step
    return sorted(set(slots))


def booked(doctor):
    return Appointment.objects.filter(doctor=doctor).exclude(status=Appointment.Status.CANCELLED)


def free_slots(doctor, day):
    taken = set(booked(doctor).values_list("scheduled_at", flat=True))
    return [t for t in scheduled_slots(doctor, day) if t > timezone.now() and t not in taken]


def is_available(doctor, when):
    if booked(doctor).filter(scheduled_at=when).exists():
        return False
    if not doctor.schedules.exists():
        return True  # no hours entered yet: the hospital confirms by phone
    return when in scheduled_slots(doctor, timezone.localtime(when).date())

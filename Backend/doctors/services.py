import logging
import secrets

from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction

from accounts.models import User

from .models import DoctorProfile

logger = logging.getLogger(__name__)


def send_credentials(user):
    """Set a new temporary password and email it. Returns False if sending fails."""
    password = secrets.token_urlsafe(9)
    user.set_password(password)
    user.must_change_password = True
    user.save(update_fields=["password", "must_change_password", "updated_at"])
    try:
        send_mail(
            "Your Hospital doctor account",
            f"Hello Dr. {user.first_name} {user.last_name},\n\n"
            f"Your account has been created.\nEmail: {user.email}\n"
            f"Temporary password: {password}\n\n"
            f"Log in at {settings.FRONTEND_BASE_URL}/login and change your password.",
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
        )
    except Exception:
        logger.exception("Could not email credentials to user %s", user.pk)
        return False
    return True


@transaction.atomic
def create_doctor(*, email, first_name, last_name, phone, gender, **profile):
    user = User.objects.create_user(
        email=email, first_name=first_name, last_name=last_name, phone=phone,
        gender=gender, role=User.Role.DOCTOR,
        password=secrets.token_urlsafe(16),  # replaced by send_credentials
    )
    return DoctorProfile.objects.create(user=user, **profile)

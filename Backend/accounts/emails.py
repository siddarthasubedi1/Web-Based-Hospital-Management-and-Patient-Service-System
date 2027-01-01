import logging

from django.conf import settings
from django.core import signing
from django.core.mail import send_mail

logger = logging.getLogger("audit")
VERIFY_SALT = "accounts.verify-email"


def send_verification(user):
    token = signing.dumps({"user": user.pk, "email": user.email}, salt=VERIFY_SALT)
    link = f"{settings.FRONTEND_BASE_URL}/verify-email?token={token}"
    try:
        send_mail(
            "Confirm your email",
            f"Hello {user.first_name},\n\nConfirm your email (valid 24 hours):\n{link}",
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
        )
    except Exception:
        logger.exception("verification_email_failed user=%s", user.pk)

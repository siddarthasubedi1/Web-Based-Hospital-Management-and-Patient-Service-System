from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(
        self,
        email,
        first_name,
        last_name,
        phone="",
        password=None,
        gender="O",
        terms_and_conditions=False,
        role="patient",
    ):

        if not email:
            raise ValueError("An email address is required.")

        if not password:
            raise ValueError("Password is required.")

        email = self.normalize_email(email).lower()

        user = self.model(
            email=email,
            first_name=first_name,
            last_name=last_name,
            phone=phone or None,
            gender=gender,
            terms_and_conditions=terms_and_conditions,
            role=role,
        )
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, first_name, last_name, password=None, **extra):
        return self._create_user(
            email=email, first_name=first_name, last_name=last_name,
            password=password, **extra
        )

    def create_superuser(
        self, email, first_name, last_name, phone="", password=None, gender="O"
    ):
        user = self._create_user(
            email=email,
            first_name=first_name,
            last_name=last_name,
            phone=phone or None,
            password=password,
            gender=gender,
            role="admin",
        )

        user.is_staff = True
        user.is_superuser = True
        user.is_active = True
        user.save(using=self._db)
        return user


class User(AbstractUser):
    class Role(models.TextChoices):
        PATIENT = "patient", "Patient"
        DOCTOR = "doctor", "Doctor"
        ADMIN = "admin", "Admin"

    class Gender(models.TextChoices):
        MALE = "M", "Male"
        FEMALE = "F", "Female"
        OTHER = "O", "Other"
        NOT_SPECIFIED = "N", "Prefer not to say"

    username = None
    role = models.CharField(max_length=10, choices=Role.choices, default=Role.PATIENT)
    must_change_password = models.BooleanField(default=False)
    email_verified = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)
    email = models.EmailField(unique=True, max_length=255)
    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30)
    gender = models.CharField(
        max_length=1, choices=Gender.choices, default=Gender.NOT_SPECIFIED
    )
    phone = models.CharField(max_length=20, unique=True, null=True, blank=True)
    terms_and_conditions = models.BooleanField(default=False)

    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        SUSPENDED = "SUSPENDED", "Suspended"
        DEACTIVATED = "DEACTIVATED", "Deactivated"

    status = models.CharField(
        max_length=15, choices=Status.choices, default=Status.ACTIVE
    )
    status_reason = models.CharField(max_length=255, null=True, default="", blank=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    profile_image = models.ImageField(upload_to="profiles/", null=True, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = [
        "first_name",
        "last_name",
    ]

    objects = UserManager()

    def save(self, *args, **kwargs):
        if self.status == self.Status.ACTIVE and not self.is_active:
            self.status = self.Status.DEACTIVATED
        elif self.status != self.Status.ACTIVE:
            self.is_active = False
        update_fields = kwargs.get("update_fields")
        if update_fields is not None:
            kwargs["update_fields"] = set(update_fields) | {"status", "is_active"}
        super().save(*args, **kwargs)

    def __str__(self):
        return self.email


class PasswordResetToken(models.Model):
    """Single-use, expiring password reset token. Only a SHA-256 hash is stored."""

    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="password_reset_tokens"
    )
    token_hash = models.CharField(max_length=64, unique=True)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)

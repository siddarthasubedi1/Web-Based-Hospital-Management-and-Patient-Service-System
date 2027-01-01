from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone

from doctors.models import DOCUMENT_VALIDATORS, private_storage


class Post(models.Model):
    class Kind(models.TextChoices):
        NEWS = "news", "News"
        NOTICE = "notice", "Notice"
        OFFER = "offer", "Offer"
        HEALTH = "health", "Health tip"

    kind = models.CharField(max_length=10, choices=Kind.choices, default=Kind.NEWS)
    title = models.CharField(max_length=160)
    summary = models.CharField(max_length=300)
    body = models.TextField()
    published_at = models.DateTimeField(default=timezone.now)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ("-published_at",)

    def __str__(self):
        return self.title


class Service(models.Model):
    name = models.CharField(max_length=100, unique=True)
    summary = models.CharField(max_length=300)
    order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("order", "name")

    def __str__(self):
        return self.name


class ServiceRequest(models.Model):
    """Ambulance, air evacuation, international patient and similar enquiries."""

    service = models.ForeignKey(Service, on_delete=models.PROTECT)
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    country = models.CharField(max_length=60, blank=True)
    message = models.TextField(max_length=2000, blank=True)
    is_handled = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class JobOpening(models.Model):
    title = models.CharField(max_length=120)
    department = models.CharField(max_length=80)
    description = models.TextField()
    deadline = models.DateField()
    is_open = models.BooleanField(default=True)

    def __str__(self):
        return self.title


class JobApplication(models.Model):
    job = models.ForeignKey(JobOpening, on_delete=models.PROTECT)
    name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    resume = models.FileField(
        upload_to="resumes/", storage=private_storage, validators=DOCUMENT_VALIDATORS
    )
    created_at = models.DateTimeField(auto_now_add=True)


class Testimonial(models.Model):
    name = models.CharField(max_length=100)
    message = models.TextField(max_length=600)
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    is_approved = models.BooleanField(default=False)  # shown only after review
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)

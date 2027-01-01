import re
import tempfile

from django.core import mail
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from rest_framework.test import APITestCase

from doctors.models import Appointment, DoctorProfile, Specialization

from .models import User

PASSWORD = "A-Strong-Test-Password-2026!"


@override_settings(PRIVATE_MEDIA_ROOT=tempfile.mkdtemp())
class SecurityTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.admin = User.objects.create_superuser("admin@x.com", "Ad", "Min", password=PASSWORD)

    def register(self, email="p@x.com"):
        return self.client.post(reverse("register"), {
            "email": email, "first_name": "Pa", "last_name": "T", "password": PASSWORD,
            "password2": PASSWORD, "terms_and_conditions": True,
        })

    def login(self, password=PASSWORD):
        return self.client.post(reverse("login"), {"email": "p@x.com", "password": password})

    def test_verification_links_guest_booking(self):
        user = User.objects.create_user(
            "d@x.com", "Do", "C", password=PASSWORD, role="doctor")
        doctor = DoctorProfile.objects.create(
            user=user, specialization=Specialization.objects.create(name="C"),
            age=40, license_number="1", qualification="MD")
        guest = Appointment.objects.create(
            doctor=doctor, patient_email="p@x.com", patient_name="P", patient_phone="1",
            scheduled_at="2030-01-01T10:00:00+05:45", reason="r")
        self.assertEqual(self.register().status_code, 201)
        guest.refresh_from_db()
        self.assertIsNone(guest.patient)
        token = re.search(r"token=(\S+)", mail.outbox[0].body).group(1)
        self.assertEqual(self.client.post(reverse("verify-email"), {"token": token}).status_code, 200)
        guest.refresh_from_db()
        self.assertEqual(guest.patient.email, "p@x.com")

    def test_lockout_and_logout_all(self):
        refresh = self.register().data["tokens"]["refresh"]
        access = self.login().data["tokens"]["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        self.assertEqual(self.client.post(reverse("logout-all")).status_code, 200)
        self.client.credentials()
        r = self.client.post(reverse("token-refresh"), {"refresh": refresh})
        self.assertEqual(r.status_code, 401)
        for _ in range(5):
            self.login("wrong")
        self.assertEqual(self.login().status_code, 400)

    def test_suspend_reports_and_notifications(self):
        self.register()
        patient = User.objects.get(email="p@x.com")
        self.client.force_authenticate(self.admin)
        r = self.client.post(reverse("lab-reports"), {
            "patient": patient.pk, "title": "Blood test",
            "file": SimpleUploadedFile("r.pdf", b"%PDF-1.4")}, format="multipart")
        self.assertEqual(r.status_code, 201, r.data)
        report = r.data["id"]
        self.client.force_authenticate(patient)
        self.assertEqual(len(self.client.get(reverse("notifications")).data), 1)
        url = reverse("lab-report-download", args=[report])
        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(self.client.get(reverse("staff-users-list")).status_code, 403)
        other = User.objects.create_user("o@x.com", "O", "T", password=PASSWORD)
        self.client.force_authenticate(other)
        self.assertEqual(self.client.get(url).status_code, 404)
        self.client.force_authenticate(self.admin)
        detail = reverse("staff-users-detail", args=[patient.pk])
        self.assertEqual(self.client.patch(detail, {"status": "SUSPENDED"}).status_code, 200)
        self.client.force_authenticate(None)
        self.assertEqual(self.login().status_code, 400)

import re
import tempfile
from datetime import timedelta

from django.core import mail
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from doctors.models import DoctorProfile, Specialization

from .models import User

PASSWORD = "A-Strong-Test-Password-2026!"


@override_settings(PRIVATE_MEDIA_ROOT=tempfile.mkdtemp())
class HospitalFlowTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.admin = User.objects.create_superuser("admin@x.com", "Ad", "Min", password=PASSWORD)
        self.cardio = Specialization.objects.create(name="Cardiology")

    def login(self, email, password):
        self.client.credentials()
        r = self.client.post(reverse("login"), {"email": email, "password": password})
        self.assertEqual(r.status_code, 200, r.data)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['tokens']['access']}")
        return r.data

    def doctor_data(self, n):
        pdf = lambda: SimpleUploadedFile("a.pdf", b"%PDF-1.4 test")
        return dict(
            first_name="Sita", last_name="Rai", email=f"doc{n}@x.com", phone=f"980000000{n}",
            gender="F", age=35, specialization=self.cardio.pk, license_number=f"NMC-{n}",
            qualification="MD", experience_years=5,
            license_certificate=pdf(), degree_certificate=pdf(),
        )

    def test_doctor_flow_and_isolation(self):
        self.login("admin@x.com", PASSWORD)
        for n in (1, 2):
            r = self.client.post(reverse("admin-doctors"), self.doctor_data(n), format="multipart")
            self.assertEqual(r.status_code, 201, r.data)
        temp = re.search(r"Temporary password: (\S+)", mail.outbox[0].body).group(1)

        data = self.login("doc1@x.com", temp)
        self.assertTrue(data["user"]["must_change_password"])
        self.assertEqual(self.client.get(reverse("doctor-dashboard")).status_code, 403)
        self.assertEqual(self.client.get(reverse("admin-doctors")).status_code, 403)
        r = self.client.post(reverse("change-password"),
                             {"old_password": temp, "password": PASSWORD, "password2": PASSWORD})
        self.assertEqual(r.status_code, 200, r.data)

        self.client.credentials()
        r = self.client.post(reverse("register"), {
            "email": "p@x.com", "first_name": "Pa", "last_name": "Tient",
            "password": PASSWORD, "password2": PASSWORD, "terms_and_conditions": True,
        })
        self.assertEqual(r.status_code, 201, r.data)
        self.login("p@x.com", PASSWORD)
        booking = {"doctor": DoctorProfile.objects.get(user__email="doc2@x.com").pk,
                   "scheduled_at": (timezone.now() + timedelta(days=1)).isoformat(),
                   "reason": "Chest pain", "patient_phone": "9800000009"}
        r = self.client.post(reverse("appointments"), booking)
        self.assertEqual(r.status_code, 201, r.data)
        other_id = r.data["id"]
        self.assertEqual(self.client.post(reverse("appointments"), booking).status_code, 400)
        self.assertEqual(self.client.get(reverse("doctor-dashboard")).status_code, 403)

        self.login("doc1@x.com", PASSWORD)
        r = self.client.get(reverse("doctor-dashboard"))
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["counts"]["upcoming"], 0)
        self.assertEqual(self.client.get(reverse("doctor-appointment", args=[other_id])).status_code, 404)

    def test_django_admin_form_creates_doctor(self):
        self.client.force_login(self.admin)
        data = {**self.doctor_data(3), "consultation_fee": 500,
                "schedules-TOTAL_FORMS": 0, "schedules-INITIAL_FORMS": 0}
        r = self.client.post(reverse("admin:doctors_doctorprofile_add"), data)
        self.assertEqual(r.status_code, 302, r.content[-2000:])
        doctor = DoctorProfile.objects.get(user__email="doc3@x.com")
        self.assertEqual(doctor.user.role, "doctor")
        self.assertEqual(len(mail.outbox), 1)
        url = reverse("admin:doctor_document", args=[doctor.pk, "license_certificate"])
        self.assertEqual(self.client.get(url).status_code, 200)
        change = reverse("admin:doctors_doctorprofile_change", args=[doctor.pk])
        self.assertEqual(self.client.get(change).status_code, 200)

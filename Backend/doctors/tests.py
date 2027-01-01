import tempfile
from datetime import time, timedelta

from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import User
from records.models import LabReport

from .models import Appointment, DoctorNotice, DoctorProfile, DoctorSchedule, Specialization

PASSWORD = "A-Strong-Test-Password-2026!"


@override_settings(PRIVATE_MEDIA_ROOT=tempfile.mkdtemp(), MEDIA_ROOT=tempfile.mkdtemp())
class DoctorAccessTests(APITestCase):
    """These log in for real: force_authenticate would skip the doctor check."""

    def setUp(self):
        cache.clear()
        self.admin = User.objects.create_superuser("admin@x.com", "Ad", "Min", password=PASSWORD)
        self.department = Specialization.objects.create(name="Cardiology")
        self.doctor = self.make_doctor(1)
        self.other = self.make_doctor(2)
        self.patient = User.objects.create_user("p@x.com", "Pa", "Tient", password=PASSWORD)

    def make_doctor(self, n):
        user = User.objects.create_user(
            f"doc{n}@x.com", "Sita", "Rai", password=PASSWORD,
            phone=f"980000000{n}", role="doctor")
        return DoctorProfile.objects.create(
            user=user, specialization=self.department, age=40,
            license_number=f"NMC-{n}", qualification="MD")

    def login(self, email):
        self.client.credentials()
        cache.clear()
        r = self.client.post(reverse("login"), {"email": email, "password": PASSWORD})
        self.assertEqual(r.status_code, 200, r.data)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['tokens']['access']}")

    def book(self, doctor, patient=None, status="confirmed", days=1):
        return Appointment.objects.create(
            doctor=doctor, patient=patient, patient_name="P", patient_phone="1",
            patient_email="p@x.com", reason="r", status=status,
            scheduled_at=timezone.now() + timedelta(days=days))

    def test_public_patient_and_admin_apis_are_closed(self):
        self.login("doc1@x.com")
        urls = ["/doctors/doctors/", "/doctors/specializations/", "/doctors/appointments/",
                "/doctors/admin/doctors/", "/records/mine/", "/website/packages/",
                "/billing/bills/", "/notifications/", "/staff/users/", "/staff/notices/"]
        for url in urls:
            self.assertEqual(self.client.get(url).status_code, 403, url)
        posts = ["/doctors/appointments/", "/website/package-bookings/", "/website/contact/",
                 "/billing/payments/initiate/", "/records/lab-reports/"]
        for url in posts:
            self.assertEqual(self.client.post(url, {}).status_code, 403, url)

    def test_temporary_password_blocks_the_dashboard(self):
        User.objects.filter(pk=self.doctor.user_id).update(must_change_password=True)
        self.login("doc1@x.com")
        for name in ("doctor-dashboard", "doctor-appointments", "doctor-profile",
                     "doctor-notices", "lab-reports"):
            self.assertEqual(self.client.get(reverse(name)).status_code, 403, name)
        self.assertEqual(self.client.get(reverse("profile")).status_code, 200)
        r = self.client.post(reverse("change-password"), {
            "old_password": PASSWORD, "password": PASSWORD + "x", "password2": PASSWORD + "x"})
        self.assertEqual(r.status_code, 200, r.data)

    def test_profile_edits_are_limited(self):
        self.login("doc1@x.com")
        url = reverse("doctor-profile")
        r = self.client.patch(url, {"phone": "9811111111", "address": "Pokhara"})
        self.assertEqual(r.status_code, 200, r.data)
        for field, value in {"first_name": "X", "email": "n@x.com", "license_number": "9",
                             "qualification": "PhD", "consultation_fee": "1",
                             "specialization": self.department.pk,
                             "working_hours": "[]"}.items():
            self.assertEqual(self.client.patch(url, {field: value}).status_code, 400, field)
        self.assertEqual(self.client.patch(reverse("profile"), {"first_name": "X"}).status_code, 403)
        schedules = reverse("staff-schedules-list")
        self.assertEqual(self.client.post(schedules, {}).status_code, 403)
        self.doctor.refresh_from_db()
        self.doctor.user.refresh_from_db()
        self.assertEqual(self.doctor.address, "Pokhara")
        self.assertEqual(self.doctor.user.phone, "9811111111")
        self.assertEqual(self.doctor.user.first_name, "Sita")
        self.assertEqual(self.doctor.consultation_fee, 0)

    def test_photo_upload(self):
        gif = (b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff"
               b"!\xf9\x04\x00\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;")
        self.login("doc1@x.com")
        r = self.client.patch(reverse("doctor-profile"), {
            "profile_image": SimpleUploadedFile("me.gif", gif)}, format="multipart")
        self.assertEqual(r.status_code, 200, r.data)
        self.assertTrue(r.data["profile_image"])

    def test_only_own_patients_and_appointments(self):
        mine = self.book(self.doctor, self.patient)
        stranger = User.objects.create_user("s@x.com", "S", "T", password=PASSWORD)
        theirs = self.book(self.other, stranger, days=2)
        reports = [LabReport.objects.create(
            patient=who, title="Blood", file=SimpleUploadedFile("r.pdf", b"%PDF-1.4"))
            for who in (self.patient, stranger)]
        self.login("doc1@x.com")
        r = self.client.get(reverse("doctor-appointments"))
        self.assertEqual([a["id"] for a in r.data], [mine.pk])
        for name in ("doctor-appointment", "doctor-record"):
            self.assertEqual(self.client.get(reverse(name, args=[theirs.pk])).status_code, 404)
        r = self.client.put(reverse("doctor-record", args=[mine.pk]), {"diagnosis": "Flu"})
        self.assertEqual(r.status_code, 200, r.data)
        r = self.client.get(reverse("lab-reports"))
        self.assertEqual([x["id"] for x in r.data], [reports[0].pk])
        url = reverse("lab-report-download", args=[reports[1].pk])
        self.assertEqual(self.client.get(url).status_code, 404)

    def test_week_schedule(self):
        today = timezone.localdate()
        DoctorSchedule.objects.create(doctor=self.doctor, weekday=today.weekday(),
                                      start_time=time(9), end_time=time(12))
        soon = self.book(self.doctor)
        self.book(self.doctor, status="cancelled", days=2)
        self.book(self.doctor, days=10)
        self.book(self.other, days=3)
        self.login("doc1@x.com")
        week = self.client.get(reverse("doctor-dashboard")).data["week"]
        self.assertEqual(len(week), 7)
        self.assertEqual(len(week[0]["hours"]), 1)
        self.assertEqual([a["id"] for d in week for a in d["appointments"]], [soon.pk])

    def test_notices_reach_only_the_chosen_doctor(self):
        self.login("admin@x.com")
        r = self.client.post(reverse("staff-notices-list"), {
            "doctor": self.doctor.pk, "kind": "task", "title": "Rounds", "message": "Ward 3"})
        self.assertEqual(r.status_code, 201, r.data)
        pk = r.data["id"]
        self.login("p@x.com")
        self.assertEqual(self.client.get(reverse("staff-notices-list")).status_code, 403)
        self.assertEqual(self.client.get(reverse("doctor-notices")).status_code, 403)
        self.login("doc2@x.com")
        self.assertEqual(self.client.get(reverse("doctor-notices")).data, [])
        self.assertEqual(self.client.post(reverse("doctor-task-done", args=[pk])).status_code, 404)
        self.login("doc1@x.com")
        self.assertEqual(len(self.client.get(reverse("doctor-notices")).data), 1)
        self.assertEqual(self.client.post(reverse("doctor-task-done", args=[pk])).status_code, 200)
        self.assertIsNotNone(DoctorNotice.objects.get(pk=pk).completed_at)

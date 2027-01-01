import base64
import json
from datetime import time, timedelta
from unittest.mock import patch

from django.core.cache import cache
from django.core.management import call_command
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import User
from doctors.models import DoctorProfile, DoctorSchedule, Specialization
from website.models import HealthPackage

from . import esewa
from .models import Bill


class NewFeatureTests(APITestCase):
    def setUp(self):
        cache.clear()
        call_command("seed_data", verbosity=0)
        self.dept = Specialization.objects.get(name="Cardiology")
        user = User.objects.create_user(
            "d@x.com", "Sita", "Rai", password="x-Strong-pass-1", role="doctor", phone="9800000001")
        self.doctor = DoctorProfile.objects.create(
            user=user, specialization=self.dept, age=40, license_number="1", qualification="MD")
        self.day = timezone.localdate() + timedelta(days=2)
        DoctorSchedule.objects.create(
            doctor=self.doctor, weekday=self.day.weekday(), start_time=time(9), end_time=time(10))

    def test_guest_booking_uses_free_slot(self):
        url = reverse("doctor-slots", args=[self.doctor.pk])
        slots = self.client.get(url, {"date": self.day}).data["slots"]
        self.assertEqual(len(slots), 2)
        data = {"department": self.dept.pk, "scheduled_at": slots[0].isoformat(), "reason": "Pain",
                "patient_name": "Guest", "patient_phone": "9800000009", "patient_email": "g@x.com"}
        r = self.client.post(reverse("appointments"), data)
        self.assertEqual(r.status_code, 201, r.data)
        self.assertEqual(r.data["doctor"], self.doctor.pk)
        self.assertEqual(self.client.post(reverse("appointments"), data).status_code, 400)
        self.assertEqual(len(self.client.get(url, {"date": self.day}).data["slots"]), 1)
        self.assertEqual(self.client.get(reverse("appointments")).status_code, 401)

    def test_phone_login_and_public_forms(self):
        r = self.client.post(reverse("login"), {"email": "9800000001", "password": "x-Strong-pass-1"})
        self.assertEqual(r.status_code, 200, r.data)
        self.assertEqual(len(self.client.get(reverse("packages")).data), 3)
        who = {"name": "A", "email": "a@x.com", "phone": "9800000009"}
        r = self.client.post(reverse("contact"), {**who, "message": "Hi"})
        self.assertEqual(r.status_code, 201, r.data)
        r = self.client.post(reverse("book-package"), {
            **who, "package": HealthPackage.objects.first().pk, "preferred_date": self.day})
        self.assertEqual(r.status_code, 201, r.data)

    def test_payment_amount_and_verification(self):
        bill = Bill.objects.create(patient_name="A", phone="9800000009", description="Lab", amount=500)
        r = self.client.post(reverse("payment-initiate"), {
            "payer_name": "A", "contact": "9800000009", "purpose": "laboratory",
            "bill_number": bill.number, "amount": 1})
        self.assertEqual(r.status_code, 201, r.data)
        fields = r.data["fields"]
        self.assertEqual(fields["total_amount"], "500.00")

        reply = {"status": "COMPLETE", "transaction_uuid": fields["transaction_uuid"],
                 "signed_field_names": "status,transaction_uuid"}
        forged = base64.b64encode(json.dumps({**reply, "signature": "bad"}).encode()).decode()
        self.assertEqual(self.client.post(reverse("payment-verify"), {"data": forged}).status_code, 400)
        reply["signature"] = esewa.sign(reply, reply["signed_field_names"])
        good = base64.b64encode(json.dumps(reply).encode()).decode()
        for result, paid in (("PENDING", False), ("COMPLETE", True)):
            with patch("billing.esewa.check_status", return_value={"status": result}):
                r = self.client.post(reverse("payment-verify"), {"data": good})
            self.assertEqual(r.status_code, 200, r.data)
            bill.refresh_from_db()
            self.assertEqual(bill.is_paid, paid)

    def test_doctor_record_is_private(self):
        patient = User.objects.create_user("p@x.com", "Pa", "T", password="x-Strong-pass-1")
        appointment = self.doctor.appointments.create(
            patient=patient, patient_name="Pa", patient_phone="1", patient_email="p@x.com",
            scheduled_at=timezone.now(), reason="r", status="confirmed")
        url = reverse("doctor-record", args=[appointment.pk])
        self.client.force_authenticate(patient)
        self.assertEqual(self.client.put(url, {"diagnosis": "d"}).status_code, 403)
        self.client.force_authenticate(self.doctor.user)
        self.assertEqual(self.client.put(url, {"diagnosis": "d"}).status_code, 200)
        self.client.force_authenticate(patient)
        self.assertEqual(len(self.client.get(reverse("my-records")).data), 1)

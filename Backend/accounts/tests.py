from django.urls import reverse
from rest_framework.test import APITestCase
from .models import User


class AuthenticationTests(APITestCase):
    def test_registration_creates_patient(self):
        response = self.client.post(reverse("register"), {
            "email": "patient@example.com", "first_name": "Test", "last_name": "Patient",
            "password": "A-Strong-Test-Password-2026!", "password_confirm": "A-Strong-Test-Password-2026!"
        }, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(User.objects.get(email="patient@example.com").role, User.Role.PATIENT)

    def test_login_and_me(self):
        User.objects.create_user(email="patient@example.com", password="A-Strong-Test-Password-2026!")
        response = self.client.post(reverse("login"), {
            "email": "patient@example.com", "password": "A-Strong-Test-Password-2026!"
        }, format="json")
        self.assertEqual(response.status_code, 200)
        me = self.client.get(reverse("me"))
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["email"], "patient@example.com")

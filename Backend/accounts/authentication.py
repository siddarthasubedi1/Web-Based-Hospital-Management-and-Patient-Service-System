# import re

# from rest_framework.exceptions import PermissionDenied
# from rest_framework_simplejwt.authentication import JWTAuthentication

# from .permissions import get_role

# # Doctors are denied every API except the ones listed here, so a new
# # endpoint stays closed to them until someone adds it on purpose.
# # (method, path, allowed while the password is still temporary)
# DOCTOR_ALLOWED = [
#     ("GET", r"/accounts/profile/", True),
#     ("POST", r"/accounts/(change-password|logout|logout-all)/", True),
#     ("GET", r"/doctors/doctor/(dashboard|appointments|profile|notices)/", False),
#     ("PATCH", r"/doctors/doctor/profile/", False),
#     ("GET|PUT|PATCH", r"/doctors/doctor/appointments/\d+/", False),
#     ("POST", r"/doctors/doctor/notices/\d+/done/", False),
#     ("GET|PUT", r"/records/doctor/appointments/\d+/", False),
#     ("GET", r"/records/lab-reports/(\d+/download/)?", False),
# ]


# class RoleAwareJWTAuthentication(JWTAuthentication):
#     def authenticate(self, request):
#         result = super().authenticate(request)
#         if result and get_role(result[0]) == "doctor":
#             self.check_doctor(request, result[0])
#         return result

#     def check_doctor(self, request, user):
#         method = "GET" if request.method in ("HEAD", "OPTIONS") else request.method
#         for methods, path, while_temporary in DOCTOR_ALLOWED:
#             if method in methods.split("|") and re.fullmatch(path, request.path_info):
#                 if user.must_change_password and not while_temporary:
#                     raise PermissionDenied(
#                         "Change your temporary password before using the dashboard.",
#                         "password_change_required",
#                     )
#                 return
#         raise PermissionDenied("Doctor accounts cannot use this feature.", "doctor_restricted")


import re

from rest_framework.exceptions import PermissionDenied
from rest_framework_simplejwt.authentication import JWTAuthentication

from .permissions import get_role

# Doctor accounts are restricted to explicitly approved API endpoints.
#
# Keep new endpoints closed to doctors by default. Add an endpoint here
# only after confirming that doctors should be allowed to access it.
#
# Format:
# (HTTP methods, URL regex, allowed while temporary password is active)

DOCTOR_ALLOWED = [
    # Account information and authentication
    ("GET", r"/accounts/profile/", True),
    ("POST", r"/accounts/(change-password|logout|logout-all)/", True),
    # Doctor dashboard
    (
        "GET",
        r"/doctors/doctor/(dashboard|appointments|profile|notices)/",
        False,
    ),
    # Doctor profile update
    ("PATCH", r"/doctors/doctor/profile/", False),
    # Individual doctor appointment
    (
        "GET|PUT|PATCH",
        r"/doctors/doctor/appointments/\d+/",
        False,
    ),
    # Doctor notice completion
    (
        "POST",
        r"/doctors/doctor/notices/\d+/done/",
        False,
    ),
    # Medical records belonging to the doctor's appointments
    (
        "GET|PUT",
        r"/records/doctor/appointments/\d+/",
        False,
    ),
    # Lab report access
    (
        "GET",
        r"/records/lab-reports/(\d+/download/)?",
        False,
    ),
]


class RoleAwareJWTAuthentication(JWTAuthentication):
    """
    JWT authentication with additional restrictions for doctor accounts.

    Patients and administrators continue through normal JWT authentication.
    Doctors can access only endpoints explicitly listed in DOCTOR_ALLOWED.
    """

    def authenticate(self, request):
        result = super().authenticate(request)

        if result is None:
            return None

        user, token = result

        if get_role(user) == "doctor":
            self.check_doctor(request, user)

        return user, token

    def check_doctor(self, request, user):
        method = request.method.upper()

        # Browsers and clients may use HEAD or OPTIONS for GET endpoints.
        if method in ("HEAD", "OPTIONS"):
            method = "GET"

        request_path = request.path_info

        for allowed_methods, path_pattern, temporary_allowed in DOCTOR_ALLOWED:
            methods = allowed_methods.split("|")

            if method not in methods:
                continue

            if not re.fullmatch(path_pattern, request_path):
                continue

            if user.must_change_password and not temporary_allowed:
                raise PermissionDenied(
                    "Change your temporary password before using the dashboard.",
                    code="password_change_required",
                )

            return

        raise PermissionDenied(
            "Doctor accounts cannot access this feature.",
            code="doctor_restricted",
        )

import re

from rest_framework.exceptions import PermissionDenied
from rest_framework_simplejwt.authentication import JWTAuthentication

from .permissions import get_role

# Doctors are denied every API except the ones listed here, so a new
# endpoint stays closed to them until someone adds it on purpose.
# (method, path, allowed while the password is still temporary)
DOCTOR_ALLOWED = [
    ("GET", r"/accounts/profile/", True),
    ("POST", r"/accounts/(change-password|logout|logout-all)/", True),
    ("GET", r"/doctors/doctor/(dashboard|appointments|profile|notices)/", False),
    ("PATCH", r"/doctors/doctor/profile/", False),
    ("GET|PUT|PATCH", r"/doctors/doctor/appointments/\d+/", False),
    ("POST", r"/doctors/doctor/notices/\d+/done/", False),
    ("GET|PUT", r"/records/doctor/appointments/\d+/", False),
    ("GET", r"/records/lab-reports/(\d+/download/)?", False),
]


class RoleAwareJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        result = super().authenticate(request)
        if result and get_role(result[0]) == "doctor":
            self.check_doctor(request, result[0])
        return result

    def check_doctor(self, request, user):
        method = "GET" if request.method in ("HEAD", "OPTIONS") else request.method
        for methods, path, while_temporary in DOCTOR_ALLOWED:
            if method in methods.split("|") and re.fullmatch(path, request.path_info):
                if user.must_change_password and not while_temporary:
                    raise PermissionDenied(
                        "Change your temporary password before using the dashboard.",
                        "password_change_required",
                    )
                return
        raise PermissionDenied("Doctor accounts cannot use this feature.", "doctor_restricted")

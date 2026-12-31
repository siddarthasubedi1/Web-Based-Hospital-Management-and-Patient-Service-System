from rest_framework.permissions import BasePermission


class IsRole(BasePermission):
    allowed_roles = ()

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated
                    and request.user.role in self.allowed_roles)


class IsDoctor(IsRole):
    allowed_roles = ("doctor",)


class IsHospitalAdmin(IsRole):
    allowed_roles = ("admin",)


class IsDoctorOrAdmin(IsRole):
    allowed_roles = ("doctor", "admin")

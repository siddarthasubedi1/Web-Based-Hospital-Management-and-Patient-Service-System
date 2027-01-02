# from rest_framework.permissions import BasePermission


# def get_role(user):
#     return "admin" if user.is_superuser else user.role


# class IsRole(BasePermission):
#     allowed_roles = ()

#     def has_permission(self, request, view):
#         return bool(request.user and request.user.is_authenticated
#                     and get_role(request.user) in self.allowed_roles)


# class IsDoctor(IsRole):
#     allowed_roles = ("doctor",)


# class IsPatient(IsRole):
#     allowed_roles = ("patient",)


# class PasswordChanged(BasePermission):
#     message = "Change your temporary password before using the dashboard."
#     code = "password_change_required"

#     def has_permission(self, request, view):
#         return not request.user.must_change_password


# class IsHospitalAdmin(IsRole):
#     allowed_roles = ("admin",)


# class IsDoctorOrAdmin(IsRole):
#     allowed_roles = ("doctor", "admin")

from rest_framework.permissions import BasePermission


def get_role(user):
    """
    Return the effective role for an authenticated user.

    Django superusers are always treated as hospital administrators,
    even if their database role field contains another value.
    """
    if not user or not user.is_authenticated:
        return None

    if user.is_superuser:
        return "admin"

    return user.role


class IsRole(BasePermission):
    allowed_roles = ()

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.status == "ACTIVE"
            and get_role(user) in self.allowed_roles
        )


class IsHospitalAdmin(IsRole):
    allowed_roles = ("admin",)


class IsDoctor(IsRole):
    allowed_roles = ("doctor",)


class IsPatient(IsRole):
    allowed_roles = ("patient",)


class IsDoctorOrAdmin(IsRole):
    allowed_roles = ("doctor", "admin")


class PasswordChanged(BasePermission):
    message = "Change your temporary password before using the dashboard."
    code = "password_change_required"

    def has_permission(self, request, view):
        user = request.user

        return bool(user and user.is_authenticated and not user.must_change_password)

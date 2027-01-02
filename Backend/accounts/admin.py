# from django.contrib import admin
# from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
# from .models import User


# @admin.register(User)
# class UserAdmin(DjangoUserAdmin):
#     ordering = ("email",)
#     list_display = ("email", "first_name", "last_name", "role", "is_active", "is_staff")
#     list_filter = ("role", "is_active", "is_staff")
#     search_fields = ("email", "first_name", "last_name", "phone")
#     fieldsets = (
#         (None, {"fields": ("email", "password")}),
#         ("Personal information", {"fields": ("first_name", "last_name", "phone", "gender", "profile_image")}),
#         ("Hospital role", {"fields": ("role", "status", "status_reason", "must_change_password", "email_verified")}),
#         ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
#         ("Important dates", {"fields": ("last_login", "date_joined")}),
#     )
#     readonly_fields = ("last_login", "date_joined")
#     add_fieldsets = (
#         (None, {"classes": ("wide",), "fields": ("email", "first_name", "last_name",
#                                                   "role", "password1", "password2", "is_staff", "is_superuser")}),
#     )
#     filter_horizontal = ("groups", "user_permissions")


from django import forms
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from django.contrib.auth.forms import UserChangeForm, UserCreationForm

from .models import PasswordResetToken, User


class HospitalUserCreationForm(UserCreationForm):
    """
    User creation form for the custom email-based User model.
    """

    class Meta:
        model = User
        fields = (
            "email",
            "first_name",
            "last_name",
            "role",
            "phone",
            "gender",
        )

    def clean_email(self):
        email = self.cleaned_data["email"].strip().lower()

        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError(
                "A user with this email address already exists."
            )

        return email


class HospitalUserChangeForm(UserChangeForm):
    """
    User editing form for the custom User model.
    """

    class Meta:
        model = User
        fields = "__all__"


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    add_form = HospitalUserCreationForm
    form = HospitalUserChangeForm
    model = User

    ordering = ("email",)

    list_display = (
        "email",
        "first_name",
        "last_name",
        "role",
        "status",
        "is_active",
        "is_staff",
        "must_change_password",
    )

    list_filter = (
        "role",
        "status",
        "is_active",
        "is_staff",
        "email_verified",
    )

    search_fields = (
        "email",
        "first_name",
        "last_name",
        "phone",
    )

    list_per_page = 25

    fieldsets = (
        (
            "Login information",
            {
                "fields": (
                    "email",
                    "password",
                )
            },
        ),
        (
            "Personal information",
            {
                "fields": (
                    "first_name",
                    "last_name",
                    "phone",
                    "gender",
                    "profile_image",
                )
            },
        ),
        (
            "Hospital account",
            {
                "fields": (
                    "role",
                    "status",
                    "status_reason",
                    "must_change_password",
                    "email_verified",
                )
            },
        ),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        (
            "Important dates",
            {
                "fields": (
                    "last_login",
                    "date_joined",
                    "updated_at",
                )
            },
        ),
    )

    readonly_fields = (
        "last_login",
        "date_joined",
        "updated_at",
    )

    add_fieldsets = (
        (
            "Create hospital account",
            {
                "classes": ("wide",),
                "fields": (
                    "email",
                    "first_name",
                    "last_name",
                    "phone",
                    "gender",
                    "role",
                    "password1",
                    "password2",
                ),
            },
        ),
    )

    filter_horizontal = (
        "groups",
        "user_permissions",
    )


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "created_at",
        "expires_at",
        "used_at",
    )

    search_fields = (
        "user__email",
        "user__first_name",
        "user__last_name",
    )

    list_filter = (
        "created_at",
        "expires_at",
        "used_at",
    )

    readonly_fields = (
        "user",
        "token_hash",
        "created_at",
        "expires_at",
        "used_at",
    )

    ordering = ("-created_at",)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

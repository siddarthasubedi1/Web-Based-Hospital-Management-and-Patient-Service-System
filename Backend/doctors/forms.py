from django import forms

from accounts.models import User
from accounts.validators import phone_validator

from .models import DoctorProfile

USER_FIELDS = ("first_name", "last_name", "email", "phone", "gender")


class DoctorAdminForm(forms.ModelForm):
    first_name = forms.CharField(max_length=30)
    last_name = forms.CharField(max_length=30)
    email = forms.EmailField()
    phone = forms.CharField(max_length=10, validators=[phone_validator])
    gender = forms.ChoiceField(choices=User.Gender.choices)

    class Meta:
        model = DoctorProfile
        exclude = ("user",)
        widgets = {
            name: forms.FileInput
            for name in ("license_certificate", "degree_certificate", "id_document")
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance.pk:
            for name in USER_FIELDS:
                self.initial[name] = getattr(self.instance.user, name)

    def _others(self):
        pk = self.instance.user_id if self.instance.pk else None
        return User.objects.exclude(pk=pk)

    def clean_email(self):
        email = self.cleaned_data["email"].strip().lower()
        if self._others().filter(email__iexact=email).exists():
            raise forms.ValidationError("This email is already registered.")
        return email

    def clean_phone(self):
        phone = self.cleaned_data["phone"]
        if self._others().filter(phone=phone).exists():
            raise forms.ValidationError("This phone number is already registered.")
        return phone

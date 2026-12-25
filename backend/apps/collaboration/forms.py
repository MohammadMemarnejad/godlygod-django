"""Public collaboration request form (strictly excludes internal fields)."""

from django import forms
from django.utils.translation import gettext_lazy as _

from apps.collaboration.models import CollaborationRequest


class CollaborationRequestForm(forms.ModelForm):
    """Public-facing submission form; never exposes status or admin_notes."""

    class Meta:
        model = CollaborationRequest
        fields = (
            "first_name",
            "last_name",
            "country",
            "city",
            "phone_number",
            "email",
            "message",
        )
        widgets = {
            "message": forms.Textarea(attrs={"rows": 5}),
            "phone_number": forms.TextInput(attrs={"dir": "ltr", "placeholder": "+989121234567"}),
            "email": forms.EmailInput(attrs={"dir": "ltr", "autocomplete": "email"}),
        }
        labels = {
            "first_name": _("First name"),
            "last_name": _("Last name"),
            "country": _("Country"),
            "city": _("City"),
            "phone_number": _("Phone number"),
            "email": _("Email address"),
            "message": _("Message"),
        }

    def clean_email(self) -> str:
        return self.cleaned_data["email"].strip().lower()

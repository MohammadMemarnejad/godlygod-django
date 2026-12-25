"""Collaboration request model for public partnership/inquiry submissions."""

from django.core.validators import RegexValidator
from django.db import models
from django.utils.translation import gettext_lazy as _

from apps.core.models import TimeStampedModel, UUIDModel

international_phone_validator = RegexValidator(
    regex=r"^\+?[0-9][0-9\s\-()]{6,22}$",
    message=_(
        "Enter a valid phone number (optional '+' prefix followed by digits, spaces, or hyphens)."
    ),
)


class CollaborationRequest(UUIDModel, TimeStampedModel):
    """Public collaboration inquiry with internal Admin status tracking."""

    class Status(models.TextChoices):
        NEW = "NEW", _("New")
        REVIEWED = "REVIEWED", _("Reviewed")
        CONTACTED = "CONTACTED", _("Contacted")
        ARCHIVED = "ARCHIVED", _("Archived")

    first_name = models.CharField(_("first name"), max_length=100)
    last_name = models.CharField(_("last name"), max_length=100)
    country = models.CharField(_("country"), max_length=100)
    city = models.CharField(_("city"), max_length=100)
    phone_number = models.CharField(
        _("phone number"),
        max_length=30,
        validators=[international_phone_validator],
    )
    email = models.EmailField(_("email address"), db_index=True)
    message = models.TextField(_("message"))

    status = models.CharField(
        _("status"),
        max_length=20,
        choices=Status.choices,
        default=Status.NEW,
        db_index=True,
    )
    admin_notes = models.TextField(
        _("admin notes"),
        blank=True,
        default="",
        help_text=_("Internal notes only; never exposed to the submitter."),
    )

    class Meta:
        verbose_name = _("collaboration request")
        verbose_name_plural = _("collaboration requests")
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.first_name} {self.last_name} ({self.status})"

"""Shared abstract base models for all godlygod apps."""

import uuid

from django.db import models
from django.utils.translation import gettext_lazy as _


class UUIDModel(models.Model):
    """Abstract base model providing an unguessable UUIDv4 primary key."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    class Meta:
        abstract = True


class TimeStampedModel(models.Model):
    """Abstract base model tracking creation and modification timestamps."""

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class DailyPageView(UUIDModel, TimeStampedModel):
    """Privacy-safe daily aggregate page-view counter (no PII, IPs, or cookies)."""

    date = models.DateField(_("date"), db_index=True)
    path = models.CharField(_("path"), max_length=255, db_index=True)
    language = models.CharField(_("language"), max_length=10, default="fa", db_index=True)
    views_count = models.PositiveIntegerField(_("views count"), default=0)

    class Meta:
        verbose_name = _("daily page view")
        verbose_name_plural = _("daily page views")
        ordering = ["-date", "-views_count", "path"]
        constraints = [
            models.UniqueConstraint(
                fields=["date", "path", "language"],
                name="core_daily_pageview_unique",
            )
        ]

    def __str__(self) -> str:
        return f"{self.date} [{self.language}] {self.path}: {self.views_count}"

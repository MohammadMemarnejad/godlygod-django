"""Django Admin registrations for apps.core."""

from django.contrib import admin
from django.http import HttpRequest

from apps.core.models import DailyPageView


@admin.register(DailyPageView)
class DailyPageViewAdmin(admin.ModelAdmin):
    """Read-only admin view for privacy-safe daily page-view aggregates."""

    list_display = ("date", "path", "language", "views_count")
    list_filter = ("language", "date")
    search_fields = ("path",)
    date_hierarchy = "date"
    ordering = ("-date", "-views_count", "path")
    readonly_fields = (
        "id",
        "date",
        "path",
        "language",
        "views_count",
        "created_at",
        "updated_at",
    )

    def has_add_permission(self, request: HttpRequest) -> bool:
        return False

    def has_change_permission(self, request: HttpRequest, obj=None) -> bool:
        return False

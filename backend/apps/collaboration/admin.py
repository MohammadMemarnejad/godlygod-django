"""Django Admin interface for managing collaboration requests internally."""

from django.contrib import admin

from apps.collaboration.models import CollaborationRequest


@admin.register(CollaborationRequest)
class CollaborationRequestAdmin(admin.ModelAdmin):
    list_display = ("first_name", "last_name", "email", "country", "status", "created_at")
    list_filter = ("status", "country")
    search_fields = ("first_name", "last_name", "email", "country", "city")
    ordering = ("-created_at",)
    readonly_fields = ("id", "created_at", "updated_at")

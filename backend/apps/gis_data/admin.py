"""Django Admin registration for spatial models (zero external map CDNs)."""

from django.contrib import admin
from modeltranslation.admin import TranslationAdmin

from apps.gis_data.models import SpatialFeature, SpatialLayer


@admin.register(SpatialLayer)
class SpatialLayerAdmin(TranslationAdmin):
    list_display = ("name", "layer_type", "is_public", "created_by", "created_at")
    list_filter = ("layer_type", "is_public")
    search_fields = ("name", "description")
    ordering = ("-created_at",)
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(SpatialFeature)
class SpatialFeatureAdmin(TranslationAdmin):
    list_display = ("name", "layer", "created_at")
    list_filter = ("layer",)
    search_fields = ("name",)
    ordering = ("-created_at",)
    readonly_fields = ("id", "created_at", "updated_at")

"""Modeltranslation registration for bilingual spatial metadata (_fa / _en)."""

from modeltranslation.translator import TranslationOptions, register

from apps.gis_data.models import SpatialFeature, SpatialLayer


@register(SpatialLayer)
class SpatialLayerTranslationOptions(TranslationOptions):
    fields = ("name", "description")


@register(SpatialFeature)
class SpatialFeatureTranslationOptions(TranslationOptions):
    fields = ("name",)

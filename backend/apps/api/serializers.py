"""DRF serializers for Phase 1 versioned API endpoints."""

from rest_framework import serializers

from apps.pages.models import LandingStorySection


class HealthCheckSerializer(serializers.Serializer):
    """Schema for GET /api/v1/health/ responses."""

    status = serializers.ChoiceField(choices=["healthy", "unhealthy"])
    database = serializers.ChoiceField(choices=["ok", "error"])
    postgis = serializers.CharField(allow_null=True)


class LandingStorySectionSerializer(serializers.ModelSerializer):
    """Read-only serializer for published bilingual landing story sections."""

    class Meta:
        model = LandingStorySection
        fields = (
            "id",
            "order",
            "section_key",
            "title",
            "subtitle",
            "body",
            "media_tier3_asset",
            "media_tier3_config",
            "media_tier2_video",
            "media_tier1_image",
        )
        read_only_fields = fields

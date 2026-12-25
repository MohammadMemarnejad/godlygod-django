"""Versioned /api/v1/ URL routing (no Phase 2 /gis/ endpoints yet)."""

from django.urls import path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

from apps.api.permissions import IsDebugOrStaff
from apps.api.views import LandingStorySectionListView, health_check

app_name = "api"

urlpatterns = [
    path("health/", health_check, name="health"),
    path("landing/sections/", LandingStorySectionListView.as_view(), name="landing-sections"),
    path(
        "schema/",
        SpectacularAPIView.as_view(permission_classes=[IsDebugOrStaff]),
        name="schema",
    ),
    path(
        "docs/",
        SpectacularSwaggerView.as_view(url_name="api:schema", permission_classes=[IsDebugOrStaff]),
        name="docs",
    ),
]

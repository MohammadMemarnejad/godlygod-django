"""Core versioned API views (Phase 1: health check and read-only landing sections)."""

import logging

from django.db import DatabaseError, connection
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response

from apps.api.serializers import HealthCheckSerializer, LandingStorySectionSerializer
from apps.pages.models import LandingStorySection

logger = logging.getLogger("apps.api")


@extend_schema(
    summary="Health check",
    description="Verify Django runtime, PostgreSQL connectivity, and PostGIS version.",
    responses={200: HealthCheckSerializer, 503: HealthCheckSerializer},
)
@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request: Request) -> Response:
    """Verify Django runtime, PostgreSQL connectivity, and PostGIS extension."""
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.execute("SELECT PostGIS_Version()")
            row = cursor.fetchone()
        postgis_version = row[0] if row else None
    except DatabaseError:
        logger.warning(
            "health_check_database_unavailable",
            extra={"extra_data": {"path": request.path}},
        )
        return Response(
            {
                "status": "unhealthy",
                "database": "error",
                "postgis": None,
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    return Response(
        {
            "status": "healthy",
            "database": "ok",
            "postgis": postgis_version,
        },
        status=status.HTTP_200_OK,
    )


class LandingStorySectionListView(generics.ListAPIView):
    """Read-only paginated list of published landing story sections."""

    serializer_class = LandingStorySectionSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return LandingStorySection.objects.filter(is_published=True).order_by("order", "created_at")

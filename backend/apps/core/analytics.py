"""Dashboard analytics aggregation helpers with decoupled cross-app imports."""

import logging
from datetime import timedelta
from typing import Any

from django.db import DatabaseError
from django.db.models import Sum
from django.utils import timezone

logger = logging.getLogger(__name__)


def _safe_count(callable_fn) -> int:
    """Execute a count/aggregate query safely, returning 0 if table is unavailable."""
    try:
        value = callable_fn()
        return int(value or 0)
    except (DatabaseError, ImportError):
        logger.warning("Analytics query skipped due to unavailable table/app", exc_info=True)
        return 0


def get_admin_dashboard_stats() -> dict[str, Any]:
    """Return privacy-safe traffic and platform summary stats for the admin dashboard."""
    today = timezone.localdate()
    start_7d = today - timedelta(days=6)
    start_14d = today - timedelta(days=13)
    start_30d = today - timedelta(days=29)

    visits_total = 0
    visits_today = 0
    visits_7d = 0
    visits_30d = 0
    top_pages: list[dict[str, Any]] = []
    daily_totals: dict = {}

    try:
        from apps.core.models import DailyPageView

        qs = DailyPageView.objects.all()
        visits_total = int(qs.aggregate(total=Sum("views_count"))["total"] or 0)
        visits_today = int(
            qs.filter(date=today).aggregate(total=Sum("views_count"))["total"] or 0
        )
        visits_7d = int(
            qs.filter(date__gte=start_7d, date__lte=today).aggregate(total=Sum("views_count"))[
                "total"
            ]
            or 0
        )
        visits_30d = int(
            qs.filter(date__gte=start_30d, date__lte=today).aggregate(total=Sum("views_count"))[
                "total"
            ]
            or 0
        )
        top_pages = [
            {"path": row["path"], "views": int(row["views"] or 0)}
            for row in qs.values("path")
            .annotate(views=Sum("views_count"))
            .order_by("-views", "path")[:8]
        ]
        daily_totals = {
            row["date"]: int(row["views"] or 0)
            for row in qs.filter(date__gte=start_14d, date__lte=today)
            .values("date")
            .annotate(views=Sum("views_count"))
        }
    except DatabaseError:
        logger.warning("DailyPageView table unavailable during stats query", exc_info=True)

    series_days = [start_14d + timedelta(days=offset) for offset in range(14)]
    max_views = max((daily_totals.get(day, 0) for day in series_days), default=0)
    daily_series = [
        {
            "date": day.isoformat(),
            "label": day.strftime("%m/%d"),
            "views": daily_totals.get(day, 0),
            "pct": int(round((daily_totals.get(day, 0) / max_views) * 100)) if max_views else 0,
        }
        for day in series_days
    ]

    def _count_users() -> int:
        from django.contrib.auth import get_user_model

        return get_user_model().objects.count()

    def _count_published_sections() -> int:
        from apps.pages.models import LandingStorySection

        return LandingStorySection.objects.filter(is_published=True).count()

    def _count_published_pages() -> int:
        from apps.pages.models import DynamicPage

        return DynamicPage.objects.filter(is_published=True).count()

    def _count_collab_total() -> int:
        from apps.collaboration.models import CollaborationRequest

        return CollaborationRequest.objects.count()

    def _count_collab_new() -> int:
        from apps.collaboration.models import CollaborationRequest

        return CollaborationRequest.objects.filter(
            status=CollaborationRequest.Status.NEW
        ).count()

    def _count_spatial_layers() -> int:
        from apps.gis_data.models import SpatialLayer

        return SpatialLayer.objects.count()

    def _count_spatial_features() -> int:
        from apps.gis_data.models import SpatialFeature

        return SpatialFeature.objects.count()

    return {
        "visits_total": visits_total,
        "visits_today": visits_today,
        "visits_7d": visits_7d,
        "visits_30d": visits_30d,
        "top_pages": top_pages,
        "daily_series": daily_series,
        "total_users": _safe_count(_count_users),
        "published_sections": _safe_count(_count_published_sections),
        "published_pages": _safe_count(_count_published_pages),
        "collab_total": _safe_count(_count_collab_total),
        "collab_new": _safe_count(_count_collab_new),
        "spatial_layers": _safe_count(_count_spatial_layers),
        "spatial_features": _safe_count(_count_spatial_features),
    }

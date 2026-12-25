"""Privacy-safe page-view tracking middleware (no PII, no IPs, no cookies)."""

import logging
from collections.abc import Callable

from django.db import DatabaseError, IntegrityError
from django.db.models import F
from django.http import HttpRequest, HttpResponse
from django.utils import timezone, translation

from apps.core.models import DailyPageView

logger = logging.getLogger(__name__)

SKIP_PATH_PREFIXES = (
    "/admin/",
    "/fa/admin/",
    "/en/admin/",
    "/api/",
    "/static/",
    "/media/",
    "/i18n/",
    "/favicon.ico",
)

BOT_USER_AGENT_TOKENS = (
    "bot",
    "crawler",
    "spider",
    "slurp",
    "headlesschrome",
)


def _should_track(request: HttpRequest, response: HttpResponse) -> bool:
    """Return True only for trackable GET 200 HTML human page requests."""
    if request.method != "GET":
        return False
    if response.status_code != 200:
        return False

    content_type = response.get("Content-Type", "").lower()
    if not content_type.startswith("text/html"):
        return False

    path = request.path or "/"
    if path.startswith(SKIP_PATH_PREFIXES):
        return False

    user_agent = request.META.get("HTTP_USER_AGENT", "").lower()
    if any(token in user_agent for token in BOT_USER_AGENT_TOKENS):
        return False

    return True


def _record_page_view(path: str, language: str) -> None:
    """Atomically increment the daily counter for (date, path, language)."""
    today = timezone.localdate()
    safe_path = path[:255]
    safe_language = (language or "fa").lower()[:10]

    try:
        updated = DailyPageView.objects.filter(
            date=today,
            path=safe_path,
            language=safe_language,
        ).update(views_count=F("views_count") + 1)
        if updated:
            return

        try:
            obj, created = DailyPageView.objects.get_or_create(
                date=today,
                path=safe_path,
                language=safe_language,
                defaults={"views_count": 1},
            )
            if not created:
                DailyPageView.objects.filter(pk=obj.pk).update(
                    views_count=F("views_count") + 1
                )
        except IntegrityError:
            DailyPageView.objects.filter(
                date=today,
                path=safe_path,
                language=safe_language,
            ).update(views_count=F("views_count") + 1)
    except DatabaseError:
        logger.warning(
            "Failed to record page view analytics",
            extra={"path": safe_path, "language": safe_language},
            exc_info=True,
        )


class PageViewMiddleware:
    """Count aggregate daily HTML page views without storing user-identifiable data."""

    def __init__(self, get_response: Callable[[HttpRequest], HttpResponse]) -> None:
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        response = self.get_response(request)

        if _should_track(request, response):
            language = (
                getattr(request, "LANGUAGE_CODE", None)
                or translation.get_language()
                or "fa"
            )
            _record_page_view(request.path or "/", language)

        return response

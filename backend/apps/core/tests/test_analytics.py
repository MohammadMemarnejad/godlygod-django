"""Tests for privacy-safe page-view analytics, middleware, stats, template tag, and admin."""

from datetime import timedelta
from unittest.mock import patch

import pytest
from django.contrib.admin.sites import AdminSite
from django.contrib.auth import get_user_model
from django.db import DatabaseError, IntegrityError
from django.http import HttpResponse
from django.template import Context, Template
from django.test import RequestFactory
from django.utils import timezone

from apps.collaboration.models import CollaborationRequest
from apps.core.admin import DailyPageViewAdmin
from apps.core.analytics import get_admin_dashboard_stats
from apps.core.middleware import PageViewMiddleware, _record_page_view
from apps.core.models import DailyPageView
from apps.gis_data.models import SpatialFeature, SpatialLayer
from apps.pages.models import DynamicPage, LandingStorySection

pytestmark = pytest.mark.django_db


def _make_response(content_type: str = "text/html; charset=utf-8", status: int = 200):
    def get_response(_request):
        return HttpResponse("ok", content_type=content_type, status=status)

    return get_response


def test_middleware_tracks_get_200_html_and_increments() -> None:
    rf = RequestFactory()
    middleware = PageViewMiddleware(_make_response())

    req1 = rf.get("/fa/about/", HTTP_USER_AGENT="Mozilla/5.0")
    req1.LANGUAGE_CODE = "fa"
    resp1 = middleware(req1)
    assert resp1.status_code == 200

    req2 = rf.get("/fa/about/", HTTP_USER_AGENT="Mozilla/5.0")
    req2.LANGUAGE_CODE = "fa"
    resp2 = middleware(req2)
    assert resp2.status_code == 200

    row = DailyPageView.objects.get(
        date=timezone.localdate(), path="/fa/about/", language="fa"
    )
    assert row.views_count == 2


def test_middleware_separates_languages_and_paths() -> None:
    rf = RequestFactory()
    middleware = PageViewMiddleware(_make_response())

    for path, lang in [("/fa/", "fa"), ("/en/", "en"), ("/fa/about/", "fa")]:
        req = rf.get(path, HTTP_USER_AGENT="Mozilla/5.0")
        req.LANGUAGE_CODE = lang
        middleware(req)

    assert DailyPageView.objects.count() == 3


@pytest.mark.parametrize(
    "path",
    [
        "/admin/",
        "/admin/login/",
        "/fa/admin/",
        "/en/admin/pages/",
        "/api/v1/health/",
        "/static/app.js",
        "/media/img.webp",
        "/i18n/setlang/",
        "/favicon.ico",
    ],
)
def test_middleware_skips_excluded_paths(path: str) -> None:
    rf = RequestFactory()
    middleware = PageViewMiddleware(_make_response())

    req = rf.get(path, HTTP_USER_AGENT="Mozilla/5.0")
    req.LANGUAGE_CODE = "fa"
    middleware(req)

    assert DailyPageView.objects.count() == 0


def test_middleware_skips_post_404_and_non_html() -> None:
    rf = RequestFactory()

    post_req = rf.post("/fa/collaborate/", HTTP_USER_AGENT="Mozilla/5.0")
    post_req.LANGUAGE_CODE = "fa"
    PageViewMiddleware(_make_response())(post_req)

    not_found_req = rf.get("/fa/missing/", HTTP_USER_AGENT="Mozilla/5.0")
    not_found_req.LANGUAGE_CODE = "fa"
    PageViewMiddleware(_make_response(status=404))(not_found_req)

    json_req = rf.get("/fa/data/", HTTP_USER_AGENT="Mozilla/5.0")
    json_req.LANGUAGE_CODE = "fa"
    PageViewMiddleware(_make_response(content_type="application/json"))(json_req)

    assert DailyPageView.objects.count() == 0


@pytest.mark.parametrize(
    "user_agent",
    [
        "Googlebot/2.1 (+http://www.google.com/bot.html)",
        "ExampleCrawler/1.0",
        "SomeSpider/3.0",
        "Yahoo! Slurp",
        "Mozilla/5.0 HeadlessChrome/120.0",
    ],
)
def test_middleware_skips_bots(user_agent: str) -> None:
    rf = RequestFactory()
    middleware = PageViewMiddleware(_make_response())

    req = rf.get("/fa/", HTTP_USER_AGENT=user_agent)
    req.LANGUAGE_CODE = "fa"
    middleware(req)

    assert DailyPageView.objects.count() == 0


def test_middleware_swallows_db_error_and_returns_response() -> None:
    rf = RequestFactory()
    middleware = PageViewMiddleware(_make_response())
    req = rf.get("/fa/", HTTP_USER_AGENT="Mozilla/5.0")
    req.LANGUAGE_CODE = "fa"

    with (
        patch(
            "apps.core.middleware.DailyPageView.objects.filter",
            side_effect=DatabaseError("db"),
        ),
        patch("apps.core.middleware.logger.warning") as mock_warning,
    ):
        resp = middleware(req)

    assert resp.status_code == 200
    mock_warning.assert_called_once()
    assert "Failed to record page view analytics" in mock_warning.call_args.args[0]


def test_record_page_view_handles_integrity_error_race() -> None:
    today = timezone.localdate()
    DailyPageView.objects.create(date=today, path="/fa/race/", language="fa", views_count=1)

    with (
        patch.object(DailyPageView.objects, "get_or_create", side_effect=IntegrityError("dup")),
        patch("apps.core.middleware.DailyPageView.objects.filter") as mock_filter,
    ):
        mock_filter.return_value.update.side_effect = [0, 1]
        _record_page_view("/fa/race/", "fa")

    assert mock_filter.return_value.update.call_count == 2


def test_get_admin_dashboard_stats_returns_expected_values() -> None:
    today = timezone.localdate()
    DailyPageView.objects.create(date=today, path="/fa/", language="fa", views_count=10)
    DailyPageView.objects.create(
        date=today - timedelta(days=3), path="/en/", language="en", views_count=5
    )
    DailyPageView.objects.create(
        date=today - timedelta(days=20), path="/fa/old/", language="fa", views_count=7
    )
    DailyPageView.objects.create(
        date=today - timedelta(days=45), path="/fa/ancient/", language="fa", views_count=100
    )
    for i in range(10):
        DailyPageView.objects.create(
            date=today, path=f"/fa/p{i}/", language="fa", views_count=i + 1
        )

    User = get_user_model()
    user = User.objects.create_user(email="viewer@example.com", password="safe-password-123")
    LandingStorySection.objects.create(order=1, section_key="hero", title="Hero", is_published=True)
    LandingStorySection.objects.create(
        order=2, section_key="draft-sec", title="Draft", is_published=False
    )
    DynamicPage.objects.create(slug="about-test", title="About", is_published=True)
    DynamicPage.objects.create(slug="draft-page", title="Draft", is_published=False)
    CollaborationRequest.objects.create(
        first_name="A",
        last_name="B",
        country="IR",
        city="Tehran",
        phone_number="+989121234567",
        email="a@example.com",
        message="Hi",
        status=CollaborationRequest.Status.NEW,
    )
    CollaborationRequest.objects.create(
        first_name="C",
        last_name="D",
        country="IR",
        city="Shiraz",
        phone_number="+989121234568",
        email="c@example.com",
        message="Hello",
        status=CollaborationRequest.Status.REVIEWED,
    )
    layer = SpatialLayer.objects.create(name="Test Layer", created_by=user)
    SpatialFeature.objects.create(
        layer=layer,
        name="Point 1",
        geom="SRID=4326;POINT(51.389 35.689)",
    )

    stats = get_admin_dashboard_stats()

    assert stats["visits_total"] == 10 + 5 + 7 + 100 + sum(range(1, 11))
    assert stats["visits_today"] == 10 + sum(range(1, 11))
    assert stats["visits_7d"] == 10 + 5 + sum(range(1, 11))
    assert stats["visits_30d"] == 10 + 5 + 7 + sum(range(1, 11))
    assert len(stats["top_pages"]) == 8
    assert stats["top_pages"][0]["path"] == "/fa/ancient/"
    assert stats["top_pages"][0]["views"] == 100

    assert len(stats["daily_series"]) == 14
    assert stats["daily_series"][-1]["date"] == today.isoformat()
    assert stats["daily_series"][-1]["pct"] == 100
    assert all(0 <= point["pct"] <= 100 for point in stats["daily_series"])
    assert stats["daily_series"][-4]["views"] == 5

    assert stats["total_users"] == 1
    assert stats["published_sections"] == 1
    assert stats["published_pages"] == 1
    assert stats["collab_total"] == 2
    assert stats["collab_new"] == 1
    assert stats["spatial_layers"] == 1
    assert stats["spatial_features"] == 1


def test_template_tag_returns_stats_only_for_staff() -> None:
    User = get_user_model()
    staff = User.objects.create_user(
        email="staff@example.com", password="safe-password-123", is_staff=True
    )
    regular = User.objects.create_user(
        email="user@example.com", password="safe-password-123", is_staff=False
    )
    DailyPageView.objects.create(
        date=timezone.localdate(),
        path="/fa/",
        language="fa",
        views_count=4,
    )

    rf = RequestFactory()
    tpl = Template(
        "{% load core_admin_stats %}"
        "{% get_dashboard_stats as stats %}"
        "{{ stats.visits_total|default:'EMPTY' }}"
    )

    staff_req = rf.get("/fa/admin/")
    staff_req.user = staff
    assert tpl.render(Context({"request": staff_req})).strip() == "4"

    user_req = rf.get("/fa/admin/")
    user_req.user = regular
    assert tpl.render(Context({"request": user_req})).strip() == "EMPTY"

    anon_req = rf.get("/fa/admin/")
    assert tpl.render(Context({"request": anon_req})).strip() == "EMPTY"


def test_daily_pageview_admin_is_read_only() -> None:
    site = AdminSite()
    model_admin = DailyPageViewAdmin(DailyPageView, site)
    rf = RequestFactory()
    req = rf.get("/fa/admin/core/dailypageview/")

    assert model_admin.has_add_permission(req) is False
    assert model_admin.has_change_permission(req) is False
    assert model_admin.list_display == ("date", "path", "language", "views_count")
    assert model_admin.list_filter == ("language", "date")
    assert model_admin.search_fields == ("path",)
    assert model_admin.date_hierarchy == "date"

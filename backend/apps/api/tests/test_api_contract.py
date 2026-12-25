"""Tests for /api/v1/landing/sections/, uniform error envelope, and OpenAPI schema."""

import pytest
from django.test import Client, override_settings

from apps.pages.models import LandingStorySection


@pytest.mark.django_db
def test_landing_sections_api_paginated_published_and_localized(client: Client):
    LandingStorySection.objects.create(
        order=1,
        section_key="hero",
        title_fa="تیتر فارسی",
        title_en="English Title",
        is_published=True,
    )
    LandingStorySection.objects.create(
        order=2,
        section_key="draft",
        title_fa="مخفی",
        title_en="Hidden Draft",
        is_published=False,
    )

    en_resp = client.get("/api/v1/landing/sections/", HTTP_ACCEPT_LANGUAGE="en")
    assert en_resp.status_code == 200
    data_en = en_resp.json()
    assert data_en["count"] == 1
    assert data_en["results"][0]["section_key"] == "hero"
    assert data_en["results"][0]["title"] == "English Title"

    fa_resp = client.get("/api/v1/landing/sections/", HTTP_ACCEPT_LANGUAGE="fa")
    assert fa_resp.status_code == 200
    assert fa_resp.json()["results"][0]["title"] == "تیتر فارسی"


def test_method_not_allowed_uses_uniform_error_envelope(client: Client):
    resp = client.post("/api/v1/health/")
    assert resp.status_code == 405
    body = resp.json()
    assert body["code"] == "method_not_allowed"
    assert "message" in body
    assert "details" in body


@override_settings(DEBUG=True)
def test_schema_accessible_in_debug_and_valid(client: Client):
    resp = client.get("/api/v1/schema/")
    assert resp.status_code == 200
    text = resp.content.decode()
    assert "/api/v1/health/" in text
    assert "/api/v1/landing/sections/" in text


@pytest.mark.django_db
@override_settings(DEBUG=False)
def test_schema_restricted_to_staff_in_production(client: Client):
    resp = client.get("/api/v1/schema/")
    assert resp.status_code == 403
    assert resp.data["code"] == "permission_denied"

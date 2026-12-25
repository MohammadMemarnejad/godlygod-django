"""Tests for collaboration PRG view, CSRF, rate limiting, and URL precedence."""

import pytest
from django.core.cache import cache
from django.test import Client
from django.urls import reverse

from apps.collaboration.models import CollaborationRequest


@pytest.fixture(autouse=True)
def clear_cache():
    cache.clear()
    yield
    cache.clear()


@pytest.mark.django_db
def test_collaborate_renders_both_locales_before_catch_all(client: Client):
    fa_resp = client.get("/fa/collaborate/")
    assert fa_resp.status_code == 200
    assert b'dir="rtl"' in fa_resp.content
    assert b"csrfmiddlewaretoken" in fa_resp.content

    en_resp = client.get("/en/collaborate/")
    assert en_resp.status_code == 200
    assert b'dir="ltr"' in en_resp.content


@pytest.mark.django_db
def test_collaborate_post_saves_and_redirects_prg(client: Client):
    response = client.post(
        "/fa/collaborate/",
        data={
            "first_name": "Mina",
            "last_name": "Karimi",
            "country": "Iran",
            "city": "Isfahan",
            "phone_number": "+989131112233",
            "email": "MINA@Example.com",
            "message": "We would like to partner with godlygod.",
            # Attempted privilege/field injection must be ignored
            "status": "ARCHIVED",
            "admin_notes": "injected",
        },
    )
    assert response.status_code == 302
    assert response["Location"] == reverse("collaboration:form")

    saved = CollaborationRequest.objects.get(email="mina@example.com")
    assert saved.status == CollaborationRequest.Status.NEW
    assert saved.admin_notes == ""


@pytest.mark.django_db
def test_collaborate_csrf_enforced():
    csrf_client = Client(enforce_csrf_checks=True)
    response = csrf_client.post(
        "/en/collaborate/",
        data={"first_name": "Test"},
    )
    assert response.status_code == 403


@pytest.mark.django_db
def test_collaborate_rate_limit_returns_429(client: Client):
    for _ in range(5):
        resp = client.post("/en/collaborate/", data={"first_name": "OnlyOne"})
        assert resp.status_code == 200

    limited = client.post("/en/collaborate/", data={"first_name": "OnlyOne"})
    assert limited.status_code == 429

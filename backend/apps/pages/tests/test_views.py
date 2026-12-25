"""Tests for CMS SSR views, bilingual rendering, cache hits, and signal invalidation."""

import pytest
from django.core.cache import cache
from django.test import Client

from apps.pages.models import DynamicPage, LandingStorySection
from apps.pages.signals import (
    dynamic_page_cache_key,
    landing_sections_cache_key,
    nav_pages_cache_key,
)


@pytest.fixture(autouse=True)
def clear_cache():
    cache.clear()
    yield
    cache.clear()


@pytest.mark.django_db
def test_landing_renders_bilingual_and_respects_rtl_ltr(client: Client):
    LandingStorySection.objects.create(
        order=1,
        section_key="intro",
        title_fa="معرفی فارسی",
        title_en="English Intro",
        is_published=True,
    )
    LandingStorySection.objects.create(
        order=2,
        section_key="draft-sec",
        title_fa="پیش‌نویس",
        title_en="Hidden Draft",
        is_published=False,
    )

    fa_resp = client.get("/fa/")
    assert fa_resp.status_code == 200
    assert b'dir="rtl"' in fa_resp.content
    assert "معرفی فارسی".encode() in fa_resp.content
    assert "پیش‌نویس".encode() not in fa_resp.content

    en_resp = client.get("/en/")
    assert en_resp.status_code == 200
    assert b'dir="ltr"' in en_resp.content
    assert b"English Intro" in en_resp.content
    assert b"Hidden Draft" not in en_resp.content


@pytest.mark.django_db
def test_about_and_dynamic_page_and_url_precedence(client: Client):
    DynamicPage.objects.create(
        slug="privacy",
        title_fa="حریم خصوصی",
        title_en="Privacy Policy",
        content_fa="متن",
        content_en="Policy text",
        show_in_nav=True,
        is_published=True,
    )
    DynamicPage.objects.create(
        slug="secret-draft",
        title_fa="مخفی",
        title_en="Secret",
        is_published=False,
    )

    assert client.get("/fa/about/").status_code == 200
    assert client.get("/en/about/").status_code == 200
    assert client.get("/en/privacy/").status_code == 200
    assert b"Privacy Policy" in client.get("/en/privacy/").content
    assert client.get("/en/secret-draft/").status_code == 404
    assert client.get("/en/does-not-exist/").status_code == 404

    # Reserved route `accounts/` must resolve before `<slug>/`
    assert client.get("/en/accounts/login/").status_code == 200


@pytest.mark.django_db
def test_cache_invalidated_on_save_and_delete(client: Client):
    section = LandingStorySection.objects.create(
        order=1,
        section_key="hero",
        title_fa="اول",
        title_en="First",
        is_published=True,
    )
    client.get("/en/")
    assert cache.get(landing_sections_cache_key("en")) is not None

    section.title_en = "Updated"
    section.save()
    assert cache.get(landing_sections_cache_key("en")) is None

    page = DynamicPage.objects.create(
        slug="terms",
        title_fa="شرایط",
        title_en="Terms",
        show_in_nav=True,
        is_published=True,
    )
    client.get("/en/terms/")
    assert cache.get(dynamic_page_cache_key("en", "terms")) is not None
    assert cache.get(nav_pages_cache_key("en")) is not None

    page.delete()
    assert cache.get(dynamic_page_cache_key("en", "terms")) is None
    assert cache.get(nav_pages_cache_key("en")) is None

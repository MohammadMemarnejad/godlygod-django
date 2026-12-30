"""Tests for SiteConfig, NavigationLink, LandingStoryItem, and full-parity seed."""

import pytest
from django.core.cache import cache
from django.core.management import call_command
from django.test import Client

from apps.pages.models import LandingStoryItem, LandingStorySection, NavigationLink, SiteConfig
from apps.pages.signals import site_chrome_cache_key


@pytest.fixture(autouse=True)
def clear_cache():
    cache.clear()
    yield
    cache.clear()


@pytest.mark.django_db
def test_seed_landing_content_is_idempotent_and_renders_full_parity(client: Client):
    call_command("seed_landing_content")
    call_command("seed_landing_content")

    assert SiteConfig.objects.count() == 1
    assert NavigationLink.objects.count() == 17
    assert LandingStorySection.objects.count() == 7
    # 3 actions + 4 stats + 7 pins + 4 cards + 3 cosmic + 5 milestones
    # + 5 layers + 7 categories + 6 quotes + 4 experiences + 3 pillars = 51
    assert LandingStoryItem.objects.count() == 51

    fa_resp = client.get("/fa/")
    assert fa_resp.status_code == 200
    assert b'dir="rtl"' in fa_resp.content
    assert "خدایی که خدایی میکند".encode() in fa_resp.content
    assert b'id="globe-pins-data"' in fa_resp.content
    assert b'id="hero-story-stage"' in fa_resp.content
    assert b'id="road-3d-canvas"' not in fa_resp.content
    assert b'id="road-journey"' not in fa_resp.content

    en_resp = client.get("/en/")
    assert en_resp.status_code == 200
    assert b'dir="ltr"' in en_resp.content
    assert b"Project MADAR" in en_resp.content
    assert b"Wisdom Engine" in en_resp.content


@pytest.mark.django_db
def test_landing_renders_3d_containers_when_enabled(client: Client, settings):
    settings.ENABLE_3D = True
    call_command("seed_landing_content")
    fa_resp = client.get("/fa/")
    assert fa_resp.status_code == 200
    assert b'id="globe-pins-data"' in fa_resp.content
    assert b'id="hero-story-stage"' in fa_resp.content
    assert b'id="road-journey"' in fa_resp.content
    assert b'id="road-3d-canvas"' in fa_resp.content
    assert "آرامگاه کوروش بزرگ".encode() in fa_resp.content

    en_resp = client.get("/en/")
    assert en_resp.status_code == 200
    assert b"Tomb of Cyrus the Great" in en_resp.content


@pytest.mark.django_db
def test_site_config_cache_invalidated_on_save(client: Client):
    call_command("seed_landing_content")
    client.get("/en/")
    assert cache.get(site_chrome_cache_key("en")) is not None

    cfg = SiteConfig.objects.get(key="default")
    cfg.brand_name_en = "MADAR Edited"
    cfg.save()
    assert cache.get(site_chrome_cache_key("en")) is None

    updated = client.get("/en/")
    assert b"MADAR Edited" in updated.content


@pytest.mark.django_db
def test_custom_404_template_rendered(client: Client):
    resp = client.get("/en/missing-page-xyz/")
    assert resp.status_code == 404
    assert b"404" in resp.content
    assert b"Page not found" in resp.content

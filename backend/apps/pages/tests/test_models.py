"""Tests for CMS models, reserved slugs, media upload budgets, and translations."""

import uuid

import pytest
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile

from apps.pages.models import DynamicPage, LandingStorySection
from apps.pages.validators import (
    MAX_TIER1_IMAGE_BYTES,
    MAX_TIER2_VIDEO_BYTES,
    MAX_TIER3_ASSET_BYTES,
    RESERVED_SLUGS,
    validate_tier1_image,
    validate_tier2_video,
    validate_tier3_asset,
)


@pytest.mark.django_db
def test_landing_section_uuid_and_translations():
    section = LandingStorySection.objects.create(
        order=1,
        section_key="hero",
        title_fa="سلام دنیا",
        title_en="Hello World",
        subtitle_fa="زیرعنوان",
        subtitle_en="Subtitle",
        body_fa="متن فارسی",
        body_en="English body",
    )
    assert isinstance(section.pk, uuid.UUID)
    assert section.title_fa == "سلام دنیا"
    assert section.title_en == "Hello World"
    assert str(section) == "1 — hero"


@pytest.mark.django_db
@pytest.mark.parametrize("slug", sorted(RESERVED_SLUGS))
def test_dynamic_page_rejects_reserved_slugs(slug: str):
    page = DynamicPage(slug=slug, title_fa="تست", title_en="Test")
    with pytest.raises(ValidationError) as exc_info:
        page.full_clean()
    assert "slug" in exc_info.value.message_dict


@pytest.mark.django_db
def test_dynamic_page_accepts_valid_slug():
    page = DynamicPage(slug="faq", title_fa="سوالات", title_en="FAQ", is_published=True)
    page.full_clean()
    page.save()
    assert isinstance(page.pk, uuid.UUID)
    assert str(page) == "faq"


def test_media_validators_accept_valid_and_reject_invalid_formats():
    validate_tier3_asset(SimpleUploadedFile("scene.glb", b"x" * 100))
    validate_tier2_video(SimpleUploadedFile("clip.webm", b"x" * 100))
    validate_tier1_image(SimpleUploadedFile("poster.webp", b"x" * 100))

    with pytest.raises(ValidationError):
        validate_tier3_asset(SimpleUploadedFile("bad.obj", b"x" * 10))
    with pytest.raises(ValidationError):
        validate_tier2_video(SimpleUploadedFile("bad.avi", b"x" * 10))
    with pytest.raises(ValidationError):
        validate_tier1_image(SimpleUploadedFile("bad.bmp", b"x" * 10))


def test_media_validators_enforce_size_budgets():
    with pytest.raises(ValidationError):
        validate_tier3_asset(SimpleUploadedFile("big.glb", b"x" * (MAX_TIER3_ASSET_BYTES + 1)))
    with pytest.raises(ValidationError):
        validate_tier2_video(SimpleUploadedFile("big.mp4", b"x" * (MAX_TIER2_VIDEO_BYTES + 1)))
    with pytest.raises(ValidationError):
        validate_tier1_image(SimpleUploadedFile("big.avif", b"x" * (MAX_TIER1_IMAGE_BYTES + 1)))

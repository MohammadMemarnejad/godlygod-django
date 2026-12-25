"""Validation helpers for reserved CMS slugs and adaptive media upload budgets."""

from pathlib import Path

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import UploadedFile
from django.utils.translation import gettext_lazy as _

RESERVED_SLUGS = frozenset(
    {
        "admin",
        "api",
        "accounts",
        "about",
        "collaborate",
        "fa",
        "en",
        "static",
        "media",
        "i18n",
    }
)

MAX_TIER3_ASSET_BYTES = 2 * 1024 * 1024  # 2 MB
MAX_TIER2_VIDEO_BYTES = 4 * 1024 * 1024  # 4 MB
MAX_TIER1_IMAGE_BYTES = 150 * 1024  # 150 KB

ALLOWED_TIER3_EXTENSIONS = frozenset({".glb", ".gltf"})
ALLOWED_TIER2_EXTENSIONS = frozenset({".webm", ".mp4"})
ALLOWED_TIER1_EXTENSIONS = frozenset({".webp", ".avif"})


def validate_dynamic_page_slug(value: str) -> None:
    """Reject route names reserved by core URL routing."""
    if value.strip().lower() in RESERVED_SLUGS:
        raise ValidationError(
            _("The slug '%(slug)s' is reserved and cannot be used."),
            params={"slug": value},
        )


def _validate_upload(
    file_obj: UploadedFile,
    allowed_extensions: frozenset[str],
    max_bytes: int,
    label: str,
) -> None:
    ext = Path(file_obj.name or "").suffix.lower()
    if ext not in allowed_extensions:
        allowed_str = ", ".join(sorted(allowed_extensions))
        raise ValidationError(
            _("%(label)s must use one of the following formats: %(formats)s."),
            params={"label": label, "formats": allowed_str},
        )
    if file_obj.size is not None and file_obj.size > max_bytes:
        raise ValidationError(
            _("%(label)s exceeds the maximum allowed size of %(max_kb)s KB."),
            params={"label": label, "max_kb": max_bytes // 1024},
        )


def validate_tier3_asset(file_obj: UploadedFile) -> None:
    _validate_upload(file_obj, ALLOWED_TIER3_EXTENSIONS, MAX_TIER3_ASSET_BYTES, "3D asset")


def validate_tier2_video(file_obj: UploadedFile) -> None:
    _validate_upload(file_obj, ALLOWED_TIER2_EXTENSIONS, MAX_TIER2_VIDEO_BYTES, "Video asset")


def validate_tier1_image(file_obj: UploadedFile) -> None:
    _validate_upload(file_obj, ALLOWED_TIER1_EXTENSIONS, MAX_TIER1_IMAGE_BYTES, "Poster image")

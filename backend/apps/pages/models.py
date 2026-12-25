"""Bilingual CMS models for site chrome, landing story sections, and dynamic pages."""

from django.db import models
from django.utils.translation import gettext_lazy as _

from apps.core.models import TimeStampedModel, UUIDModel
from apps.pages.validators import (
    validate_dynamic_page_slug,
    validate_tier1_image,
    validate_tier2_video,
    validate_tier3_asset,
)


class SiteConfig(UUIDModel, TimeStampedModel):
    """Singleton-style site-wide editable branding, header, and footer copy."""

    key = models.SlugField(_("key"), max_length=50, unique=True, default="default")
    brand_name = models.CharField(_("brand name"), max_length=120, default="godlygod")
    brand_subtitle = models.CharField(_("brand subtitle"), max_length=200, blank=True, default="")
    header_cta_label = models.CharField(
        _("header CTA label"), max_length=100, blank=True, default=""
    )
    header_cta_url = models.CharField(
        _("header CTA URL"), max_length=200, blank=True, default="/collaborate/"
    )
    footer_description = models.TextField(_("footer description"), blank=True, default="")
    footer_copyright = models.CharField(
        _("footer copyright"), max_length=300, blank=True, default=""
    )
    footer_mission = models.CharField(_("footer mission"), max_length=300, blank=True, default="")
    footer_col_explore_title = models.CharField(
        _("footer explore column title"), max_length=120, blank=True, default=""
    )
    footer_col_experiences_title = models.CharField(
        _("footer experiences column title"), max_length=120, blank=True, default=""
    )

    class Meta:
        verbose_name = _("site configuration")
        verbose_name_plural = _("site configurations")

    def __str__(self) -> str:
        return self.brand_name or self.key


class NavigationLink(UUIDModel, TimeStampedModel):
    """Editable bilingual navigation link for header or footer columns."""

    class Location(models.TextChoices):
        HEADER = "HEADER", _("Header")
        FOOTER_EXPLORE = "FOOTER_EXPLORE", _("Footer — Explore")
        FOOTER_EXPERIENCES = "FOOTER_EXPERIENCES", _("Footer — Experiences")

    location = models.CharField(
        _("location"),
        max_length=30,
        choices=Location.choices,
        default=Location.HEADER,
        db_index=True,
    )
    order = models.PositiveIntegerField(_("order"), default=0, db_index=True)
    label = models.CharField(_("label"), max_length=120)
    href = models.CharField(_("href"), max_length=255)
    is_published = models.BooleanField(_("published"), default=True, db_index=True)

    class Meta:
        verbose_name = _("navigation link")
        verbose_name_plural = _("navigation links")
        ordering = ["location", "order", "created_at"]

    def __str__(self) -> str:
        return f"{self.location}: {self.label}"


class LandingStorySection(UUIDModel, TimeStampedModel):
    """Adaptive landing page story section supporting 3-Tier progressive media."""

    order = models.PositiveIntegerField(_("order"), default=0, db_index=True)
    section_key = models.SlugField(_("section key"), max_length=100, unique=True)
    badge = models.CharField(_("badge"), max_length=160, blank=True, default="")
    title = models.CharField(_("title"), max_length=200)
    subtitle = models.CharField(_("subtitle"), max_length=300, blank=True, default="")
    body = models.TextField(_("body"), blank=True, default="")

    media_tier3_asset = models.FileField(
        _("Tier 3 3D asset (.glb/.gltf)"),
        upload_to="pages/tier3/",
        blank=True,
        null=True,
        validators=[validate_tier3_asset],
        help_text=_("Draco-compressed .glb or .gltf model (max 2 MB)."),
    )
    media_tier3_config = models.JSONField(
        _("Tier 3 scene config"),
        default=dict,
        blank=True,
        help_text=_("Optional camera, lighting, and scroll configuration JSON."),
    )
    media_tier2_video = models.FileField(
        _("Tier 2 video (.webm/.mp4)"),
        upload_to="pages/tier2/",
        blank=True,
        null=True,
        validators=[validate_tier2_video],
        help_text=_("Compressed WebM or MP4 loop (max 4 MB)."),
    )
    media_tier1_image = models.ImageField(
        _("Tier 1 poster image (.webp/.avif)"),
        upload_to="pages/tier1/",
        blank=True,
        null=True,
        validators=[validate_tier1_image],
        help_text=_("Optimized WebP or AVIF poster image (max 150 KB)."),
    )
    is_published = models.BooleanField(_("published"), default=True, db_index=True)

    class Meta:
        verbose_name = _("landing story section")
        verbose_name_plural = _("landing story sections")
        ordering = ["order", "created_at"]

    def __str__(self) -> str:
        return f"{self.order} — {self.section_key}"


class LandingStoryItem(UUIDModel, TimeStampedModel):
    """Structured editable card, stat, pillar, or CTA inside a landing section."""

    class ItemType(models.TextChoices):
        STAT = "STAT", _("Stat")
        CARD = "CARD", _("Card")
        PILLAR = "PILLAR", _("Pillar")
        ACTION = "ACTION", _("Action button")
        COSMIC = "COSMIC", _("Cosmic chapter")
        MILESTONE = "MILESTONE", _("Monument milestone")
        LAYER = "LAYER", _("Spatial layer")
        CATEGORY = "CATEGORY", _("Wisdom category")
        QUOTE = "QUOTE", _("Wisdom quote")
        EXPERIENCE = "EXPERIENCE", _("User experience")
        PIN = "PIN", _("Globe pin")

    section = models.ForeignKey(
        LandingStorySection,
        on_delete=models.CASCADE,
        related_name="items",
        verbose_name=_("section"),
    )
    order = models.PositiveIntegerField(_("order"), default=0, db_index=True)
    item_type = models.CharField(
        _("item type"),
        max_length=20,
        choices=ItemType.choices,
        default=ItemType.CARD,
        db_index=True,
    )
    metric_value = models.CharField(_("metric value"), max_length=60, blank=True, default="")
    tag = models.CharField(_("tag"), max_length=80, blank=True, default="")
    title = models.CharField(_("title"), max_length=200, blank=True, default="")
    description = models.TextField(_("description"), blank=True, default="")
    cta_label = models.CharField(_("CTA label"), max_length=120, blank=True, default="")
    cta_href = models.CharField(_("CTA href"), max_length=255, blank=True, default="")
    extra_data = models.JSONField(
        _("extra metadata"),
        default=dict,
        blank=True,
        help_text=_("Optional structured metadata (code, scale, coords, color, stats, etc.)."),
    )
    is_published = models.BooleanField(_("published"), default=True, db_index=True)

    class Meta:
        verbose_name = _("landing story item")
        verbose_name_plural = _("landing story items")
        ordering = ["section", "item_type", "order", "created_at"]

    def __str__(self) -> str:
        return f"{self.section.section_key} [{self.item_type}]: {self.title or self.cta_label}"


class DynamicPage(UUIDModel, TimeStampedModel):
    """CMS-managed bilingual page served at /<lang>/<slug>/."""

    slug = models.SlugField(
        _("slug"),
        max_length=120,
        unique=True,
        db_index=True,
        validators=[validate_dynamic_page_slug],
    )
    title = models.CharField(_("title"), max_length=200)
    content = models.TextField(_("content"), blank=True, default="")
    meta_description = models.CharField(
        _("meta description"),
        max_length=160,
        blank=True,
        default="",
    )
    show_in_nav = models.BooleanField(_("show in navigation"), default=False)
    nav_order = models.PositiveIntegerField(_("navigation order"), default=0)
    is_published = models.BooleanField(_("published"), default=False, db_index=True)

    class Meta:
        verbose_name = _("dynamic page")
        verbose_name_plural = _("dynamic pages")
        ordering = ["nav_order", "slug"]

    def __str__(self) -> str:
        return self.slug

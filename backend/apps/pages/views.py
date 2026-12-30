"""Cached SSR views for landing story sections, about page, and dynamic CMS pages."""

from django.conf import settings
from django.core.cache import cache
from django.http import Http404, HttpRequest, HttpResponse
from django.shortcuts import render
from django.utils.translation import get_language
from django.views.decorators.http import require_GET

from apps.pages.models import DynamicPage, LandingStoryItem, LandingStorySection
from apps.pages.signals import (
    CACHE_TTL_SECONDS,
    dynamic_page_cache_key,
    landing_sections_cache_key,
    nav_pages_cache_key,
)

# Temporarily hide Big Bang splash & RoadJourney 3D scene while keeping the Hero interactive globe.
ENABLE_GLOBE = True
ENABLE_3D = False


def _get_nav_pages(lang: str) -> list[DynamicPage]:
    key = nav_pages_cache_key(lang)
    pages = cache.get(key)
    if pages is None:
        pages = list(
            DynamicPage.objects.filter(is_published=True, show_in_nav=True).order_by(
                "nav_order", "slug"
            )
        )
        cache.set(key, pages, CACHE_TTL_SECONDS)
    return pages


def _build_globe_pins(sections: list[LandingStorySection]) -> list[dict]:
    pins: list[dict] = []
    for sec in sections:
        if sec.section_key != "hero":
            continue
        for item in sec.items.all():
            if not item.is_published or item.item_type != LandingStoryItem.ItemType.PIN:
                continue
            extra = item.extra_data or {}
            lat = extra.get("lat")
            lon = extra.get("lon")
            if lat is None or lon is None:
                continue
            pins.append(
                {
                    "id": extra.get("pin_id", str(item.pk)),
                    "name": item.title,
                    "theme": item.tag,
                    "quote": item.description,
                    "lat": float(lat),
                    "lon": float(lon),
                    "color": extra.get("color", "#38bdf8"),
                }
            )
    return pins


@require_GET
def landing_view(request: HttpRequest) -> HttpResponse:
    """Render published landing story sections and items (zero spatial/GeoJSON queries)."""
    lang = get_language() or "fa"
    key = landing_sections_cache_key(lang)
    sections = cache.get(key)
    if sections is None:
        sections = list(
            LandingStorySection.objects.filter(is_published=True)
            .prefetch_related("items")
            .order_by("order", "created_at")
        )
        cache.set(key, sections, CACHE_TTL_SECONDS)

    sections_by_key = {sec.section_key: sec for sec in sections}
    enable_3d = bool(getattr(settings, "ENABLE_3D", ENABLE_3D))
    enable_globe = bool(getattr(settings, "ENABLE_GLOBE", ENABLE_GLOBE or enable_3d))
    return render(
        request,
        "pages/landing.html",
        {
            "sections": sections,
            "sections_by_key": sections_by_key,
            "enable_globe": enable_globe,
            "enable_3d": enable_3d,
            "globe_pins": _build_globe_pins(sections) if enable_globe else [],
            "nav_pages": _get_nav_pages(lang),
        },
    )


@require_GET
def about_view(request: HttpRequest) -> HttpResponse:
    """Render the dedicated bilingual About page."""
    lang = get_language() or "fa"
    return render(
        request,
        "pages/about.html",
        {
            "nav_pages": _get_nav_pages(lang),
        },
    )


@require_GET
def dynamic_page_view(request: HttpRequest, slug: str) -> HttpResponse:
    """Render a published CMS DynamicPage by slug, cached per language."""
    lang = get_language() or "fa"
    key = dynamic_page_cache_key(lang, slug)
    page = cache.get(key)
    if page is None:
        page = DynamicPage.objects.filter(slug=slug, is_published=True).first()
        if page is None:
            raise Http404("Dynamic page not found.")
        cache.set(key, page, CACHE_TTL_SECONDS)

    return render(
        request,
        "pages/dynamic_page.html",
        {
            "page": page,
            "nav_pages": _get_nav_pages(lang),
        },
    )

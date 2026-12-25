"""Cache keys and signal handlers to invalidate CMS caches on content changes."""

from django.conf import settings
from django.core.cache import cache
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from apps.pages.models import (
    DynamicPage,
    LandingStoryItem,
    LandingStorySection,
    NavigationLink,
    SiteConfig,
)

CACHE_TTL_SECONDS = 300


def site_chrome_cache_key(lang: str) -> str:
    return f"cms:site_chrome:{lang}"


def landing_sections_cache_key(lang: str) -> str:
    return f"cms:landing_sections:{lang}"


def nav_pages_cache_key(lang: str) -> str:
    return f"cms:nav_pages:{lang}"


def dynamic_page_cache_key(lang: str, slug: str) -> str:
    return f"cms:dynamic_page:{lang}:{slug}"


def _languages() -> list[str]:
    return [code for code, _name in getattr(settings, "LANGUAGES", [("fa", "Persian")])]


def invalidate_site_chrome_cache() -> None:
    for lang in _languages():
        cache.delete(site_chrome_cache_key(lang))


def invalidate_landing_cache() -> None:
    for lang in _languages():
        cache.delete(landing_sections_cache_key(lang))


def invalidate_page_cache(slug: str | None = None) -> None:
    for lang in _languages():
        cache.delete(nav_pages_cache_key(lang))
        if slug:
            cache.delete(dynamic_page_cache_key(lang, slug))


@receiver([post_save, post_delete], sender=SiteConfig)
@receiver([post_save, post_delete], sender=NavigationLink)
def on_site_chrome_changed(sender, instance, **kwargs) -> None:
    invalidate_site_chrome_cache()


@receiver([post_save, post_delete], sender=LandingStorySection)
@receiver([post_save, post_delete], sender=LandingStoryItem)
def on_landing_section_changed(sender, instance, **kwargs) -> None:
    invalidate_landing_cache()


@receiver([post_save, post_delete], sender=DynamicPage)
def on_dynamic_page_changed(sender, instance: DynamicPage, **kwargs) -> None:
    invalidate_page_cache(instance.slug)

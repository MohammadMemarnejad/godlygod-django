"""Template context processor providing cached bilingual site chrome."""

from django.core.cache import cache
from django.http import HttpRequest
from django.utils.translation import get_language

from apps.pages.models import DynamicPage, NavigationLink, SiteConfig
from apps.pages.signals import CACHE_TTL_SECONDS, site_chrome_cache_key


def site_chrome(request: HttpRequest) -> dict:
    """Expose editable SiteConfig, header/footer links, and nav DynamicPages."""
    lang = get_language() or "fa"
    key = site_chrome_cache_key(lang)
    data = cache.get(key)
    if data is None:
        config = SiteConfig.objects.filter(key="default").first()
        links = list(NavigationLink.objects.filter(is_published=True).order_by("order"))
        nav_pages = list(
            DynamicPage.objects.filter(is_published=True, show_in_nav=True).order_by(
                "nav_order", "slug"
            )
        )
        data = {
            "site_config": config,
            "header_links": [
                lnk for lnk in links if lnk.location == NavigationLink.Location.HEADER
            ],
            "footer_explore_links": [
                lnk for lnk in links if lnk.location == NavigationLink.Location.FOOTER_EXPLORE
            ],
            "footer_experience_links": [
                lnk for lnk in links if lnk.location == NavigationLink.Location.FOOTER_EXPERIENCES
            ],
            "cms_nav_pages": nav_pages,
        }
        cache.set(key, data, CACHE_TTL_SECONDS)
    return data

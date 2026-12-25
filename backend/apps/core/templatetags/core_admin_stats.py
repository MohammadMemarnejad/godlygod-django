"""Template tags exposing privacy-safe dashboard analytics to Django Admin."""

from typing import Any

from django import template

from apps.core.analytics import get_admin_dashboard_stats

register = template.Library()


@register.simple_tag(takes_context=True)
def get_dashboard_stats(context: dict[str, Any]) -> dict[str, Any]:
    """Return dashboard analytics stats for staff users, otherwise an empty dict."""
    request = context.get("request")
    user = getattr(request, "user", None)
    if user is None or not getattr(user, "is_authenticated", False):
        return {}
    if not getattr(user, "is_staff", False):
        return {}
    return get_admin_dashboard_stats()

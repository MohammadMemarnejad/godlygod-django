"""Django Admin registration with django-modeltranslation support and inlines."""

from django.contrib import admin
from modeltranslation.admin import TranslationAdmin, TranslationStackedInline

from apps.pages.models import (
    DynamicPage,
    LandingStoryItem,
    LandingStorySection,
    NavigationLink,
    SiteConfig,
)


@admin.register(SiteConfig)
class SiteConfigAdmin(TranslationAdmin):
    list_display = ("key", "brand_name", "brand_subtitle", "updated_at")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(NavigationLink)
class NavigationLinkAdmin(TranslationAdmin):
    list_display = ("location", "order", "label", "href", "is_published", "updated_at")
    list_filter = ("location", "is_published")
    search_fields = ("label", "href")
    ordering = ("location", "order")
    readonly_fields = ("id", "created_at", "updated_at")


class LandingStoryItemInline(TranslationStackedInline):
    model = LandingStoryItem
    extra = 0
    fields = (
        "order",
        "item_type",
        "is_published",
        "metric_value",
        "tag",
        "title",
        "description",
        "cta_label",
        "cta_href",
        "extra_data",
    )


@admin.register(LandingStorySection)
class LandingStorySectionAdmin(TranslationAdmin):
    list_display = ("order", "section_key", "badge", "title", "is_published", "updated_at")
    list_filter = ("is_published",)
    search_fields = ("section_key", "badge", "title", "subtitle")
    ordering = ("order", "created_at")
    readonly_fields = ("id", "created_at", "updated_at")
    inlines = [LandingStoryItemInline]


@admin.register(DynamicPage)
class DynamicPageAdmin(TranslationAdmin):
    list_display = ("slug", "title", "show_in_nav", "nav_order", "is_published", "updated_at")
    list_filter = ("is_published", "show_in_nav")
    search_fields = ("slug", "title")
    ordering = ("nav_order", "slug")
    readonly_fields = ("id", "created_at", "updated_at")

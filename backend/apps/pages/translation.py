"""Modeltranslation registration for bilingual CMS fields (_fa / _en)."""

from modeltranslation.translator import TranslationOptions, register

from apps.pages.models import (
    DynamicPage,
    LandingStoryItem,
    LandingStorySection,
    NavigationLink,
    SiteConfig,
)


@register(SiteConfig)
class SiteConfigTranslationOptions(TranslationOptions):
    fields = (
        "brand_name",
        "brand_subtitle",
        "header_cta_label",
        "footer_description",
        "footer_copyright",
        "footer_mission",
        "footer_col_explore_title",
        "footer_col_experiences_title",
    )


@register(NavigationLink)
class NavigationLinkTranslationOptions(TranslationOptions):
    fields = ("label",)


@register(LandingStorySection)
class LandingStorySectionTranslationOptions(TranslationOptions):
    fields = ("badge", "title", "subtitle", "body")


@register(LandingStoryItem)
class LandingStoryItemTranslationOptions(TranslationOptions):
    fields = ("metric_value", "tag", "title", "description", "cta_label")


@register(DynamicPage)
class DynamicPageTranslationOptions(TranslationOptions):
    fields = ("title", "content", "meta_description")

"""URL routes for bilingual CMS pages.

IMPORTANT: `pages.urls` MUST be included LAST inside `i18n_patterns`
so `<slug:slug>/` never shadows `admin/`, `accounts/`, or `collaborate/`.
"""

from django.urls import path

from apps.pages import views

app_name = "pages"

urlpatterns = [
    path("", views.landing_view, name="landing"),
    path("about/", views.about_view, name="about"),
    path("<slug:slug>/", views.dynamic_page_view, name="dynamic_page"),
]

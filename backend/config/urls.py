"""Root URL configuration.

Public routes use explicit language prefixes (/fa/, /en/) via i18n_patterns.
The dynamic CMS catch-all route (<slug>/) MUST be registered LAST (in ROADMAP ID 004).
"""

from django.conf import settings
from django.conf.urls.i18n import i18n_patterns
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("i18n/", include("django.conf.urls.i18n")),
    path("api/v1/", include("apps.api.urls")),
]

urlpatterns += i18n_patterns(
    path("admin/", admin.site.urls),
    path("accounts/", include("apps.users.urls")),
    path("collaborate/", include("apps.collaboration.urls")),
    # Dynamic CMS catch-all (<slug>/) MUST remain LAST:
    path("", include("apps.pages.urls")),
    prefix_default_language=True,
)

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

handler404 = "apps.core.views.error_404"
handler500 = "apps.core.views.error_500"

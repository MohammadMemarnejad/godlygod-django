"""Production Django settings (finalized for PaaS deployment in ROADMAP ID 010)."""

from django.core.exceptions import ImproperlyConfigured

from .base import *  # noqa: F403
from .base import DJANGO_VITE, SECRET_KEY

DEBUG = False

if not SECRET_KEY:
    raise ImproperlyConfigured("DJANGO_SECRET_KEY must be set in production.")

# Shared across Gunicorn workers for rate limiting and CMS cache (Redis upgrade in Phase 2)
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.db.DatabaseCache",
        "LOCATION": "django_cache_table",
    }
}

# Static files served via WhiteNoise with long-lived cache headers (S3 media wired in step 010)
STORAGES = {
    "default": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
    },
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}

DJANGO_VITE["default"]["dev_mode"] = False

SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_SSL_REDIRECT = True
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_CONTENT_TYPE_NOSNIFF = True

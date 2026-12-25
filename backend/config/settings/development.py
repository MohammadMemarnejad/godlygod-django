"""Local development Django settings."""

import os

from .base import *  # noqa: F403
from .base import DJANGO_VITE, _env_bool

DEBUG = _env_bool("DJANGO_DEBUG", True)
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "unsafe-local-dev-secret-key-change-me")
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "0.0.0.0"]

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "godlygod-local-cache",
    }
}

DJANGO_VITE["default"]["dev_mode"] = _env_bool("VITE_DEV_MODE", True)

# Local HTTP development does not enforce HTTPS-only cookies
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False

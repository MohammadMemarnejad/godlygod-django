"""API permission classes for Phase 1 endpoints."""

from django.conf import settings
from rest_framework.permissions import BasePermission
from rest_framework.request import Request
from rest_framework.views import APIView


class IsDebugOrStaff(BasePermission):
    """Allow OpenAPI schema/docs in local DEBUG mode or for staff users in production."""

    def has_permission(self, request: Request, view: APIView) -> bool:
        if settings.DEBUG:
            return True
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff)

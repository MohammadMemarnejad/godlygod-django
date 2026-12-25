"""Uniform localized DRF exception handler: {code, message, details}."""

import logging
from typing import Any

from django.utils.translation import gettext as _
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger("apps.api")

_STATUS_CODES: dict[int, tuple[str, str]] = {
    status.HTTP_400_BAD_REQUEST: ("validation_error", "Invalid request data."),
    status.HTTP_401_UNAUTHORIZED: ("authentication_required", "Authentication required."),
    status.HTTP_403_FORBIDDEN: ("permission_denied", "You do not have permission."),
    status.HTTP_404_NOT_FOUND: ("not_found", "The requested resource was not found."),
    status.HTTP_405_METHOD_NOT_ALLOWED: ("method_not_allowed", "HTTP method is not allowed."),
    status.HTTP_429_TOO_MANY_REQUESTS: ("rate_limited", "Too many requests."),
}


def uniform_exception_handler(exc: Exception, context: dict[str, Any]) -> Response:
    """Wrap DRF exceptions in a consistent localized JSON envelope."""
    response = exception_handler(exc, context)
    if response is None:
        logger.error("api_unhandled_exception", exc_info=exc)
        return Response(
            {
                "code": "internal_error",
                "message": _("An unexpected server error occurred."),
                "details": {},
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    code, default_message = _STATUS_CODES.get(
        response.status_code,
        ("api_error", "Request failed."),
    )
    raw_data = response.data
    if isinstance(raw_data, dict) and "detail" in raw_data and len(raw_data) == 1:
        message = str(raw_data["detail"])
        details: Any = {}
    else:
        message = _(default_message)
        details = raw_data if isinstance(raw_data, dict | list) else {"detail": str(raw_data)}

    if response.status_code == status.HTTP_429_TOO_MANY_REQUESTS:
        logger.warning("api_rate_limited")

    response.data = {
        "code": code,
        "message": message,
        "details": details,
    }
    return response

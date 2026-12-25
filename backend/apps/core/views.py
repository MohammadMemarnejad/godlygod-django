"""Shared bilingual HTTP error handler views rendering custom templates."""

from django.http import HttpRequest, HttpResponse, JsonResponse
from django.shortcuts import render
from django.utils.translation import gettext as _


def _is_api_request(request: HttpRequest) -> bool:
    return request.path.startswith("/api/")


def error_404(request: HttpRequest, exception: Exception | None = None) -> HttpResponse:
    message = _("The requested page was not found.")
    if _is_api_request(request):
        return JsonResponse(
            {"code": "not_found", "message": message, "details": {}},
            status=404,
        )
    return render(request, "404.html", {"message": message}, status=404)


def error_429(request: HttpRequest, exception: Exception | None = None) -> HttpResponse:
    message = _("Too many requests. Please try again later.")
    if _is_api_request(request):
        return JsonResponse(
            {"code": "rate_limited", "message": message, "details": {}},
            status=429,
        )
    return render(request, "429.html", {"message": message}, status=429)


def error_500(request: HttpRequest) -> HttpResponse:
    message = _("An unexpected server error occurred.")
    if _is_api_request(request):
        return JsonResponse(
            {"code": "internal_error", "message": message, "details": {}},
            status=500,
        )
    return render(request, "500.html", {"message": message}, status=500)

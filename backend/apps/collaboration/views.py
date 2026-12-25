"""PRG view for public collaboration submissions with IP rate limiting."""

import logging

from django.contrib import messages
from django.http import HttpRequest, HttpResponse
from django.shortcuts import redirect, render
from django.utils.translation import gettext as _
from django.views.decorators.http import require_http_methods
from django_ratelimit.decorators import ratelimit

from apps.collaboration.forms import CollaborationRequestForm
from apps.core.views import error_429

logger = logging.getLogger("apps.collaboration")


@require_http_methods(["GET", "POST"])
@ratelimit(key="ip", rate="5/m", method="POST", block=False)
def collaborate_view(request: HttpRequest) -> HttpResponse:
    """Render and handle the public collaboration request form via PRG."""
    if request.method == "POST":
        if getattr(request, "limited", False):
            logger.warning(
                "collaboration_rate_limited",
                extra={"extra_data": {"path": request.path}},
            )
            return error_429(request)

        form = CollaborationRequestForm(request.POST)
        if form.is_valid():
            submission = form.save()
            logger.info(
                "collaboration_request_submitted",
                extra={"extra_data": {"request_id": str(submission.pk)}},
            )
            messages.success(
                request,
                _("Thank you. Your collaboration request has been received."),
            )
            return redirect("collaboration:form")

        logger.warning(
            "collaboration_validation_failed",
            extra={"extra_data": {"path": request.path}},
        )
    else:
        form = CollaborationRequestForm()

    return render(request, "collaboration/form.html", {"form": form})

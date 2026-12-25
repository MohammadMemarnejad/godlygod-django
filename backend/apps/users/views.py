"""Local session-based authentication views with PRG and IP rate limiting."""

import logging

from django.contrib import messages
from django.contrib.auth import login, logout
from django.contrib.auth.decorators import login_required
from django.http import HttpRequest, HttpResponse
from django.shortcuts import redirect, render
from django.urls import reverse
from django.utils.http import url_has_allowed_host_and_scheme
from django.utils.translation import gettext as _
from django.views.decorators.http import require_http_methods, require_POST
from django_ratelimit.decorators import ratelimit

from apps.core.views import error_429
from apps.users.forms import LoginForm, RegisterForm

logger = logging.getLogger("apps.users")


def _safe_next_url(request: HttpRequest, fallback_url_name: str) -> str:
    next_url = request.POST.get("next") or request.GET.get("next")
    if next_url and url_has_allowed_host_and_scheme(
        url=next_url,
        allowed_hosts={request.get_host()},
        require_https=request.is_secure(),
    ):
        return next_url
    return reverse(fallback_url_name)


@require_http_methods(["GET", "POST"])
@ratelimit(key="ip", rate="10/m", method="POST", block=False)
def login_view(request: HttpRequest) -> HttpResponse:
    """Handle local email/password login with SessionAuthentication and PRG."""
    if request.user.is_authenticated:
        return redirect("users:account")

    if request.method == "POST":
        if getattr(request, "limited", False):
            logger.warning(
                "user_login_rate_limited",
                extra={"extra_data": {"path": request.path}},
            )
            return error_429(request)

        form = LoginForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            logger.info(
                "user_logged_in",
                extra={"extra_data": {"user_id": str(user.pk)}},
            )
            messages.success(request, _("Welcome back."))
            return redirect(_safe_next_url(request, "users:account"))

        logger.warning(
            "user_login_failed",
            extra={"extra_data": {"path": request.path}},
        )
    else:
        form = LoginForm(request)

    return render(
        request,
        "users/login.html",
        {
            "form": form,
            "next": request.GET.get("next", ""),
        },
    )


@require_http_methods(["GET", "POST"])
@ratelimit(key="ip", rate="5/m", method="POST", block=False)
def register_view(request: HttpRequest) -> HttpResponse:
    """Handle local account registration with PRG and IP rate limiting."""
    if request.user.is_authenticated:
        return redirect("users:account")

    if request.method == "POST":
        if getattr(request, "limited", False):
            logger.warning(
                "user_register_rate_limited",
                extra={"extra_data": {"path": request.path}},
            )
            return error_429(request)

        form = RegisterForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            logger.info(
                "user_registered",
                extra={"extra_data": {"user_id": str(user.pk)}},
            )
            messages.success(request, _("Your account has been created."))
            return redirect("users:account")

        logger.warning(
            "user_register_validation_failed",
            extra={"extra_data": {"path": request.path}},
        )
    else:
        form = RegisterForm()

    return render(request, "users/register.html", {"form": form})


@require_POST
def logout_view(request: HttpRequest) -> HttpResponse:
    """Log out the current session via CSRF-protected POST and redirect (PRG)."""
    if request.user.is_authenticated:
        user_id = str(request.user.pk)
        logout(request)
        logger.info(
            "user_logged_out",
            extra={"extra_data": {"user_id": user_id}},
        )
        messages.info(request, _("You have been signed out."))
    return redirect("users:login")


@login_required
def account_view(request: HttpRequest) -> HttpResponse:
    """Minimal authenticated account page stub (styled in ROADMAP ID 008)."""
    return render(request, "users/account.html")

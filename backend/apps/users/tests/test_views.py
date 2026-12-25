"""Tests for local session-based auth views, CSRF, PRG, and rate limiting."""

import pytest
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import Client
from django.urls import reverse

User = get_user_model()


@pytest.fixture(autouse=True)
def clear_cache():
    cache.clear()
    yield
    cache.clear()


@pytest.mark.django_db
def test_login_and_register_pages_render_both_locales(client: Client):
    for prefix in ("/fa", "/en"):
        assert client.get(f"{prefix}/accounts/login/").status_code == 200
        assert client.get(f"{prefix}/accounts/register/").status_code == 200

    fa_response = client.get("/fa/accounts/login/")
    assert b'dir="rtl"' in fa_response.content
    assert b"csrfmiddlewaretoken" in fa_response.content

    en_response = client.get("/en/accounts/login/")
    assert b'dir="ltr"' in en_response.content


@pytest.mark.django_db
def test_register_creates_user_logs_in_and_redirects_prg(client: Client):
    response = client.post(
        "/fa/accounts/register/",
        data={
            "email": "NewUser@Example.com",
            "full_name": "New User",
            "password1": "StrongPassword!123",
            "password2": "StrongPassword!123",
        },
    )
    assert response.status_code == 302
    assert response["Location"] == reverse("users:account")
    user = User.objects.get(email="newuser@example.com")
    assert user.full_name == "New User"
    assert user.password.startswith("argon2$")

    account = client.get(response["Location"])
    assert account.status_code == 200
    assert b"newuser@example.com" in account.content


@pytest.mark.django_db
def test_login_success_and_logout_post_only(client: Client):
    User.objects.create_user(email="member@example.com", password="StrongPassword!123")

    response = client.post(
        "/en/accounts/login/",
        data={"username": "MEMBER@example.com", "password": "StrongPassword!123"},
    )
    assert response.status_code == 302
    assert response["Location"] == reverse("users:account")

    # GET logout must be rejected (405)
    assert client.get("/en/accounts/logout/").status_code == 405

    # POST logout succeeds and redirects (PRG)
    logout_response = client.post("/en/accounts/logout/")
    assert logout_response.status_code == 302
    assert logout_response["Location"] == reverse("users:login")

    # Protected account route redirects anonymous users
    assert client.get("/en/accounts/").status_code == 302


@pytest.mark.django_db
def test_login_invalid_credentials_does_not_authenticate(client: Client):
    User.objects.create_user(email="member@example.com", password="StrongPassword!123")
    response = client.post(
        "/en/accounts/login/",
        data={"username": "member@example.com", "password": "WrongPassword!"},
    )
    assert response.status_code == 200
    assert "_auth_user_id" not in client.session


@pytest.mark.django_db
def test_login_ignores_unsafe_next_redirect(client: Client):
    User.objects.create_user(email="safe@example.com", password="StrongPassword!123")
    response = client.post(
        "/en/accounts/login/",
        data={
            "username": "safe@example.com",
            "password": "StrongPassword!123",
            "next": "https://evil.example/phish",
        },
    )
    assert response.status_code == 302
    assert response["Location"] == reverse("users:account")


@pytest.mark.django_db
def test_login_rate_limit_returns_429(client: Client):
    User.objects.create_user(email="rl@example.com", password="StrongPassword!123")
    for _ in range(10):
        resp = client.post(
            "/en/accounts/login/",
            data={"username": "rl@example.com", "password": "WrongPassword!"},
        )
        assert resp.status_code == 200

    limited = client.post(
        "/en/accounts/login/",
        data={"username": "rl@example.com", "password": "WrongPassword!"},
    )
    assert limited.status_code == 429


@pytest.mark.django_db
def test_register_rate_limit_returns_429(client: Client):
    for _ in range(5):
        resp = client.post(
            "/en/accounts/register/",
            data={"email": "bad-email", "password1": "x", "password2": "y"},
        )
        assert resp.status_code == 200

    limited = client.post(
        "/en/accounts/register/",
        data={"email": "bad-email", "password1": "x", "password2": "y"},
    )
    assert limited.status_code == 429


@pytest.mark.django_db
def test_csrf_enforced_on_login_post():
    csrf_client = Client(enforce_csrf_checks=True)
    response = csrf_client.post(
        "/en/accounts/login/",
        data={"username": "x@example.com", "password": "StrongPassword!123"},
    )
    assert response.status_code == 403

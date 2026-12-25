"""Tests for CustomUser model and CustomUserManager."""

import uuid

import pytest
from django.contrib.auth import get_user_model
from django.db import IntegrityError

User = get_user_model()


@pytest.mark.django_db
def test_create_user_normalizes_email_and_uses_uuid_pk():
    user = User.objects.create_user(email="  Alice@EXAMPLE.com ", password="StrongPassword!123")
    assert isinstance(user.pk, uuid.UUID)
    assert user.email == "alice@example.com"
    assert user.check_password("StrongPassword!123")
    assert user.has_usable_password()
    assert not user.is_staff
    assert not user.is_superuser
    assert user.is_active
    assert str(user) == "alice@example.com"


@pytest.mark.django_db
def test_create_user_without_password_sets_unusable_password():
    user = User.objects.create_user(email="oauth@example.com", password=None)
    assert not user.has_usable_password()
    assert user.email == "oauth@example.com"


@pytest.mark.django_db
def test_create_user_requires_email():
    with pytest.raises(ValueError):
        User.objects.create_user(email="   ", password="StrongPassword!123")


@pytest.mark.django_db
def test_create_user_duplicate_email_fails():
    User.objects.create_user(email="dup@example.com", password="StrongPassword!123")
    with pytest.raises(IntegrityError):
        User.objects.create_user(email="DUP@example.com", password="StrongPassword!123")


@pytest.mark.django_db
def test_create_superuser_sets_flags():
    admin = User.objects.create_superuser(email="admin@example.com", password="StrongPassword!123")
    assert admin.is_staff is True
    assert admin.is_superuser is True
    assert admin.is_active is True
    assert admin.check_password("StrongPassword!123")


@pytest.mark.django_db
def test_create_superuser_requires_password():
    with pytest.raises(ValueError):
        User.objects.create_superuser(email="admin2@example.com", password=None)


@pytest.mark.django_db
def test_create_superuser_rejects_non_staff():
    with pytest.raises(ValueError):
        User.objects.create_superuser(
            email="admin3@example.com",
            password="StrongPassword!123",
            is_staff=False,
        )

"""Tests for CollaborationRequest model and validation rules."""

import uuid

import pytest
from django.core.exceptions import ValidationError

from apps.collaboration.forms import CollaborationRequestForm
from apps.collaboration.models import CollaborationRequest


@pytest.mark.django_db
def test_collaboration_request_defaults_and_uuid():
    req = CollaborationRequest(
        first_name="Sara",
        last_name="Ahmadi",
        country="Iran",
        city="Tehran",
        phone_number="+98 912 123 4567",
        email="sara@example.com",
        message="Interested in collaborating.",
    )
    req.full_clean()
    req.save()

    assert isinstance(req.pk, uuid.UUID)
    assert req.status == CollaborationRequest.Status.NEW
    assert req.admin_notes == ""
    assert str(req) == "Sara Ahmadi (NEW)"


@pytest.mark.django_db
@pytest.mark.parametrize("bad_phone", ["abc", "123", "++9812345678", "not-a-phone"])
def test_invalid_phone_numbers_rejected(bad_phone: str):
    req = CollaborationRequest(
        first_name="Ali",
        last_name="Rezaei",
        country="Iran",
        city="Shiraz",
        phone_number=bad_phone,
        email="ali@example.com",
        message="Hello",
    )
    with pytest.raises(ValidationError) as exc_info:
        req.full_clean()
    assert "phone_number" in exc_info.value.message_dict


def test_public_form_excludes_internal_fields():
    form = CollaborationRequestForm()
    assert "status" not in form.fields
    assert "admin_notes" not in form.fields
    assert set(form.fields.keys()) == {
        "first_name",
        "last_name",
        "country",
        "city",
        "phone_number",
        "email",
        "message",
    }

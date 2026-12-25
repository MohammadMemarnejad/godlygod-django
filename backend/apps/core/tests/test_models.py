"""Tests for apps.core abstract base models."""

import uuid

from django.db import models

from apps.core.models import TimeStampedModel, UUIDModel


def test_uuid_model_is_abstract_with_uuid4_pk() -> None:
    assert UUIDModel._meta.abstract is True
    pk_field = UUIDModel._meta.get_field("id")
    assert isinstance(pk_field, models.UUIDField)
    assert pk_field.primary_key is True
    assert pk_field.editable is False
    assert pk_field.default is uuid.uuid4


def test_timestamped_model_is_abstract_with_indexed_created_at() -> None:
    assert TimeStampedModel._meta.abstract is True
    created_at = TimeStampedModel._meta.get_field("created_at")
    updated_at = TimeStampedModel._meta.get_field("updated_at")
    assert isinstance(created_at, models.DateTimeField)
    assert created_at.auto_now_add is True
    assert created_at.db_index is True
    assert isinstance(updated_at, models.DateTimeField)
    assert updated_at.auto_now is True

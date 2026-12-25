"""Tests for GET /api/v1/health/ endpoint."""

from unittest.mock import MagicMock, patch

from django.db import DatabaseError
from django.test import Client


def test_health_check_returns_200_when_postgis_available() -> None:
    mock_cursor = MagicMock()
    mock_cursor.fetchone.return_value = ("3.4 USE_GEOS=1 USE_PROJ=1",)
    mock_cm = MagicMock()
    mock_cm.__enter__.return_value = mock_cursor

    with patch("apps.api.views.connection.cursor", return_value=mock_cm):
        response = Client().get("/api/v1/health/")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "database": "ok",
        "postgis": "3.4 USE_GEOS=1 USE_PROJ=1",
    }


def test_health_check_returns_503_on_database_error() -> None:
    with patch("apps.api.views.connection.cursor", side_effect=DatabaseError("down")):
        response = Client().get("/api/v1/health/")

    assert response.status_code == 503
    assert response.json() == {
        "status": "unhealthy",
        "database": "error",
        "postgis": None,
    }


def test_health_check_rejects_post() -> None:
    response = Client().post("/api/v1/health/")
    assert response.status_code == 405

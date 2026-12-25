"""Tests for structured JSON log formatter and secret redaction."""

import json
import logging

from apps.core.logging import JsonLogFormatter


def test_json_log_formatter_emits_valid_json_and_redacts_secrets() -> None:
    formatter = JsonLogFormatter()
    record = logging.LogRecord(
        name="apps.core",
        level=logging.INFO,
        pathname=__file__,
        lineno=12,
        msg="user_login_attempt",
        args=(),
        exc_info=None,
    )
    record.extra_data = {
        "email": "user@example.com",
        "password": "super-secret-password",
        "nested": {"s3_secret_key": "abc", "token": "xyz", "ok": True},
    }

    parsed = json.loads(formatter.format(record))

    assert parsed["level"] == "INFO"
    assert parsed["logger"] == "apps.core"
    assert parsed["message"] == "user_login_attempt"
    assert parsed["data"]["email"] == "user@example.com"
    assert parsed["data"]["password"] == "[REDACTED]"
    assert parsed["data"]["nested"]["s3_secret_key"] == "[REDACTED]"
    assert parsed["data"]["nested"]["token"] == "[REDACTED]"
    assert parsed["data"]["nested"]["ok"] is True

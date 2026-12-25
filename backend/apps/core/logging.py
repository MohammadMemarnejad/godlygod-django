"""Structured JSON logging formatter with secret redaction."""

import json
import logging
from datetime import UTC, datetime
from typing import Any

REDACTED_KEYS = frozenset(
    {
        "password",
        "passwd",
        "secret",
        "secret_key",
        "token",
        "csrf",
        "csrftoken",
        "sessionid",
        "authorization",
        "aws_secret_access_key",
        "s3_secret_key",
    }
)


def _redact(value: Any) -> Any:
    """Recursively mask sensitive dictionary keys before emitting logs."""
    if isinstance(value, dict):
        return {
            key: ("[REDACTED]" if str(key).lower() in REDACTED_KEYS else _redact(val))
            for key, val in value.items()
        }
    if isinstance(value, list):
        return [_redact(item) for item in value]
    return value


class JsonLogFormatter(logging.Formatter):
    """Format log records as single-line JSON for stdout/stderr collection."""

    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "timestamp": datetime.fromtimestamp(record.created, tz=UTC).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }

        extra = getattr(record, "extra_data", None)
        if isinstance(extra, dict):
            payload["data"] = _redact(extra)

        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)

        return json.dumps(payload, ensure_ascii=False, default=str)

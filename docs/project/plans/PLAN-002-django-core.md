# PLAN-002: Django Core, Split Settings, i18n, JSON Logging & Health Endpoint
- Status: DONE
- Progress: 100%
- Roadmap ID: 002
- Created: 2026-12-23
- Updated: 2026-12-25

## Goal & Scope
Build the minimal runnable **Django 5.x + GeoDjango** core so the backend can boot locally (and connect to PostGIS when `db` is running):
- Split settings: `backend/config/settings/{base,development,production}.py` + `urls.py` + `wsgi.py` (12-Factor env vars, `django-vite`, `i18n` `/fa/` & `/en/`, `django-modeltranslation` registration order, DRF + `drf-spectacular`, `DatabaseCache` in prod / `LocMemCache` in dev, structured JSON logging to `stdout`/`stderr`).
- `apps.core`: `apps.py`, abstract `UUIDModel` and `TimeStampedModel`, custom JSON log formatter (scrubbing/never logging secrets), and bilingual HTTP error handler stubs (`404`, `429`, `500`).
- Minimal `apps.api` wiring for `GET /api/v1/health/` checking Django + PostgreSQL connectivity + `SELECT PostGIS_Version()` (returns `200 OK` when healthy, `503 Service Unavailable` otherwise, target <100 ms).
- Unit tests in `backend/apps/core/tests/` and `backend/apps/api/tests/` covering base models, JSON formatter, and health endpoint (healthy + DB error paths).

Out of scope:
- `CustomUser` and auth views (`003`). Note: `AUTH_USER_MODEL` will be wired cleanly in `003` (do not run initial migrations that bind default `auth.User` to FK tables before `003`).
- CMS models/templates (`004`, `008`), collaboration form (`005`), `gis_data` models (`006`), and full OpenAPI TS generation (`007`).
- Production PaaS deployment, S3-Compatible media storage, and final `Dockerfile` (`010`).

## References
- `docs/project/rules/architecture.md`
- `docs/project/rules/postgis-and-data.md`
- `docs/project/rules/security-and-ops.md`
- `docs/project/rules/definition-of-done.md`
- `docs/project/rules/forgotten-checklist.md`
- Existing scaffold: `backend/pyproject.toml`, `backend/manage.py`, `backend/config/`, `backend/apps/core/`, `backend/apps/api/`, `docker-compose.yml`, `.env.example`

## Steps
- [x] 1. Implement split settings (`base.py`, `development.py`, `production.py`), `urls.py` (with `i18n_patterns` & `/api/v1/`), and `wsgi.py` (weight: 30%)
- [x] 2. Implement `apps.core` (`apps.py`, `UUIDModel`, `TimeStampedModel`, JSON log formatter, error handler views) (weight: 25%)
- [x] 3. Wire minimal `apps.api` (`GET /api/v1/health/` checking PostgreSQL + `PostGIS_Version()`, returning `200`/`503`) (weight: 25%)
- [x] 4. Add tests (`test_models.py`, `test_logging.py`, `test_health.py`), run available checks, update `PLAN-002` & `ROADMAP.md` (weight: 20%)

## Verification Plan
- `python3 -m py_compile` on all new Python files.
- `ruff check backend` (if installed in env; otherwise report `N/A` with reason).
- `pytest backend` (requires Django + PostGIS / installed venv; report explicitly if mocked or unavailable on host).
- Local smoke test: `GET http://localhost:8000/api/v1/health/` returns `200` with PostGIS version when Docker Compose `db` + `backend` are up, and `503` when DB connection fails.
- Boundary check: zero imports from `apps.gis_data` in `apps.core`/`apps.pages`/`apps.collaboration`; no secrets hardcoded in settings.

## Risks / Open Questions
- **Host environment**: `docker`, `ruff`, and Django dependencies are not installed on the current host (Python 3.11.15 only; target is Python 3.12 + PostGIS in Docker). Runtime tests (`pytest`, live `/api/v1/health/`) must be executed once Docker Compose or a Python 3.12 virtualenv with GDAL/GEOS/PROJ is available.
- **No early `auth.User` lock-in**: kept `002` free of migrations referencing `AUTH_USER_MODEL` so `003` can introduce `apps.users.models.CustomUser` cleanly before the first migration run.
- Note: `django.core.cache.backends.db.DatabaseCache` is configured in `production.py` (requires `python manage.py createcachetable` during PaaS deploy in step `010`).

## Closing Report
- Lint (`ruff check .`): PASS (`All checks passed!` inside `backend` container after fixing `E501` in `backend/apps/api/views.py:22`)
- Backend tests (`pytest`): PASS (`6 passed, 3 warnings in 0.33s` inside `backend` container; warnings are missing `/app/backend/staticfiles/` until static build)
- Typecheck (`tsc --noEmit`): N/A (no frontend files changed)
- Build & bundle check (`npm run build`): N/A (no frontend files changed)
- Smoke test (local): PASS (`GET http://localhost:8000/api/v1/health/` → `HTTP 200` in `~50ms`: `{"status": "healthy", "database": "ok", "postgis": "3.4 USE_GEOS=1 USE_PROJ=1 USE_STATS=1"}`)
- New-change tests: PASS (`test_models.py`, `test_logging.py`, `test_health.py` executed via `pytest` in Docker)
- E2E / RTL-LTR check: N/A (no HTML templates added in this plan; error views return plain text/JSON until `008`)
- Boundary & Logical CSS check: PASS (`grep -rn "gis_data" backend/apps/core backend/apps/pages backend/apps/collaboration` returned no matches)
- Additional checks run: `python manage.py check` (0 errors, 1 expected warning `staticfiles.W004` for missing `backend/static_built` until `008`).
- Environment limitations: none for backend checks (Docker Engine `29.10.2` + Compose `v5.8.1` with `postgis/postgis:16-3.4` and Python 3.12 container running locally).
- Cleanup status: `db` and `backend` containers left running for local dev (`http://localhost:8000`).
- Deviations / decisions: deferred `AUTH_USER_MODEL` activation to `PLAN-003` to avoid binding migrations to default `auth.User`.
- New work added to ROADMAP: none (next `TODO` is `003`).

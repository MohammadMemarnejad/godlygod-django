# Security, Local Dev & Operations Rules

> Paths are relative to repo root. **Local-first workflow**: develop and verify locally via Docker Compose first; PaaS deployment is finalized in **`ROADMAP` ID `010`**.

## Zero External Runtime Dependencies
- **NO** external CDNs, Google Fonts, remote scripts, analytics trackers, or remote icon packs at runtime.
- Serve all static assets and Vite bundles from the app's own origin (`WhiteNoise` in prod; Vite HMR in local dev).
- Serve uploaded media from local `media/` in development and internal S3-Compatible storage (`django-storages`) in production (Step `010`).

## Security Controls
- **CSRF**: mandatory on every web form (`{% csrf_token %}`) and mutating API call (`X-CSRFToken`).
- **XSS**: rely on Django template auto-escaping; inject JS config solely via `json_script`.
- **Rate Limiting**: public forms (`collaborate`, `accounts/login`, `accounts/register`) MUST use `django-ratelimit` keyed by IP and return **HTTP 429** with a localized error page/message.
- **PRG (Post/Redirect/Get)**: every public form POST redirects after success and displays feedback via Django `Messages` (prevents duplicate submits on refresh).
- **Session cookies**: `HttpOnly=True`, `SameSite="Lax"`, `Secure=True` on HTTPS (enabled in `production.py`).
- **Secrets**: inject `SECRET_KEY`, `DATABASE_URL`, S3 keys, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS` strictly via environment variables (12-Factor). **NEVER commit `.env` with real secrets.**

## Caching Strategy
- **Local dev (`development.py`)**: `LocMemCache` (or `DatabaseCache` when testing rate limiting across workers).
- **Phase 1 Production (`production.py`, Step `010`)**: `DatabaseCache` (no Redis required in Phase 1; shares `django-ratelimit` counters across Gunicorn workers).
- **Phase 2 upgrade**: switch `CACHES` setting to Redis without changing view logic.
- Invalidate CMS page/section caches on `post_save` / `post_delete` signals.

## Logging & Health Check
- **Structured JSON logging** to `stdout`/`stderr` (INFO for lifecycle/requests, WARNING for 429/validation failures, ERROR for unhandled exceptions).
- **NEVER log** passwords, session tokens, CSRF tokens, S3 keys, or secrets.
- **`GET /api/v1/health/`**: checks Django + PostgreSQL connectivity + `SELECT PostGIS_Version()`. Returns `200 OK` when healthy and `503 Service Unavailable` otherwise (target <100 ms).
- Custom bilingual error pages for HTTP `404`, `429`, and `500`.

## Environment Topology

### Local Development (Steps `001`–`009`)
`docker-compose.yml` runs three isolated services so native `GDAL`/`GEOS`/`PROJ` and `Vite HMR` behave consistently:
- `db`: `postgis/postgis:16-3.4` (internal `5432`, persistent volume)
- `backend`: `python:3.12-slim` + `libgdal-dev`, `libgeos-dev`, `libproj-dev`, `gdal-bin` (`localhost:8000`, `DJANGO_VITE["default"]["dev_mode"] = True`, bind mount)
- `vite`: `node:20-alpine` (`localhost:5173`, HMR dev server)

### Production / PaaS Deployment (FINAL Step `010`)
- Multi-stage `Dockerfile`:
  - Stage 1 (`frontend-builder`, `node:20-alpine`): `npm ci && npm run build` → outputs bundles + `manifest.json`.
  - Stage 2 (`runtime`, `python:3.12-slim` + GDAL/GEOS/PROJ): install Python deps, copy Vite output, run `collectstatic`, serve via `Gunicorn` (WSGI) + `WhiteNoise`. **No Node.js in final image.**
- Run `python manage.py migrate --noinput` before switching traffic and verify `GET /api/v1/health/`.
- Enable daily PostGIS backups (`pg_dump` / PaaS backup) and S3 bucket versioning before real launch.
- Maintain Vendor Lock-in Independence: same Docker image must run on PaaS or any VPS + Nginx without code changes.

## CI Pipeline (`.github/workflows/ci.yml`)
Runs on every push/PR to `dev` and `main`:
1. `ruff check .`
2. `pytest` (with PostGIS)
3. `tsc --noEmit`
4. `npm run build` (valid `manifest.json` + zero `three` leak in `main.ts` bundle)

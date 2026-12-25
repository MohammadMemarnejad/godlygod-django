# Architecture Rules — Modular Monolith & Islands

> Paths are relative to repo root. General discipline: `base-rules.md`. Decisions: `docs/project/DECISIONS.md`.

## Architectural Style
- **Modular Monolith** (single Django deployable) + **Lightweight Islands** (Vite 5 + Vanilla TS injected only where needed via `django-vite`).
- Server-First Rendering (SSR) via Django templates for SEO, FCP, and reliability. No SPA frameworks in Phase 1.
- No Node.js runtime in production (Vite compiles assets ahead of time in `Dockerfile`).

## Strict Module Dependency Boundaries (Non-Negotiable)
1. `apps.pages` and `apps.collaboration` MUST **NEVER** import from `apps.gis_data`.
2. All apps may depend on `apps.core` (`UUIDModel`, `TimeStampedModel`) and `AUTH_USER_MODEL` (`apps.users.models.CustomUser`).
3. `apps.api` exposes versioned endpoints under `/api/v1/` (DRF, `drf-gis`, `drf-spectacular`). It is the sole channel for Phase 2 spatial data.
4. Django templates render SSR shell + bilingual CMS content + lightweight config via `json_script` ONLY. **NEVER** execute heavy spatial queries or inject GeoJSON into template context.

## URL Routing Order & Reserved Slugs
- Wrap public routes in `i18n_patterns` (`/fa/`, `/en/`).
- Register the dynamic page catch-all route (`/<slug>/`) **LAST** in `urls.py`, strictly after:
  - `admin/`
  - `api/`
  - `accounts/`
  - `about/`
  - `collaborate/`
- Validate `DynamicPage.slug` in model/form validation to reject reserved route names (`admin`, `api`, `accounts`, `about`, `collaborate`, `fa`, `en`, `static`, `media`, `i18n`).

## Authentication & Authorization
- Primary user model: `apps.users.models.CustomUser` (UUID PK, `email` as `USERNAME_FIELD`, supports `set_unusable_password()` for future Google OAuth via `django-allauth`).
- Phase 1 web authentication uses Django native **`SessionAuthentication`** (`HttpOnly`, `Secure` on HTTPS, `SameSite=Lax`) — **do NOT add JWT** for the web client.
- Passwords hashed with Argon2 / PBKDF2.
- Phase 1 RBAC: Guest (read-only public pages), authenticated user (basic account routes), staff/superuser (`is_staff`/`is_superuser`) for Django Admin CMS. Object-level DRF permissions for `Viewer`/`Editor`/`Business`/`Admin` belong to Phase 2.

## API Contract Standards
- Prefix all API routes with `/api/v1/`.
- Mutating requests use `X-CSRFToken` (same-origin, no CORS needed).
- Standard pagination for list endpoints.
- Uniform localized error JSON: `{code, message, details}` respecting `Accept-Language`.
- Endpoints by phase:
  - `GET /api/v1/health/` — Active in Phase 1 (checks Django + PostgreSQL + PostGIS version; returns 200 or 503).
  - `GET /api/v1/schema/` & `/api/v1/docs/` — Dev/Admin only in Phase 1 (`drf-spectacular`).
  - `GET /api/v1/landing/sections/` — Optional/ready in Phase 1.
  - `/api/v1/gis/layers/` & `/api/v1/gis/features/?in_bbox=...` — **Phase 2+ only**.

## Coding Discipline
- Follow PEP 8 checked by `ruff check .`.
- Keep views thin; put validation in forms/serializers/models.
- Avoid over-engineering: no unnecessary service/repository wrappers, no Event Sourcing, no microservices, no Message Bus.
- Use `django-modeltranslation` for editable CMS DB fields and Django `i18n` (`{% trans %}` / `gettext_lazy`) for static UI labels.

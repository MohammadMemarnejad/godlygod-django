# PLAN-005: Collaboration Requests (Model, PRG Form, RateLimit & Admin)
- Status: DONE
- Progress: 100%
- Roadmap ID: 005
- Created: 2026-12-25
- Updated: 2026-12-25

## Goal & Scope
Implement the public collaboration request flow in `apps.collaboration`:
- **`CollaborationRequest` model** (`UUIDModel`, `TimeStampedModel`):
  - `first_name`, `last_name`: `CharField(max_length=100)` (required).
  - `country`, `city`: `CharField(max_length=100)` (required).
  - `phone_number`: `CharField(max_length=30)` with international prefix validation (`RegexValidator`: optional leading `+`, digits/spaces/hyphens, 7–15 digits).
  - `email`: `EmailField(db_index=True)` (required).
  - `message`: `TextField()`.
  - `status`: `CharField` choices (`NEW`, `REVIEWED`, `CONTACTED`, `ARCHIVED`), default `NEW`, `db_index=True`.
  - `admin_notes`: `TextField(blank=True, default="")` — internal only, never exposed on the public form.
- **Django Admin (`admin.py`)**: manage status transitions and internal `admin_notes`, filter by `status`/`country`, search by `email`/`first_name`/`last_name`, `id`/`created_at`/`updated_at` read-only.
- **Public Form (`forms.py`)**: `ModelForm` exposing strictly the 7 public fields (`first_name`, `last_name`, `country`, `city`, `phone_number`, `email`, `message`) — **never** `status` or `admin_notes` — with bilingual labels and validation errors.
- **PRG View & URL (`views.py`, `urls.py`)**:
  - Mounted at `/<lang>/collaborate/` in `config/urls.py` **strictly BEFORE** `path("", include("apps.pages.urls"))` so `<slug>/` never shadows it.
  - `@ratelimit(key="ip", rate="5/m", method="POST", block=False)` returning **HTTP 429** (`apps.core.views.error_429`) + `WARNING` structured JSON log on abuse.
  - Valid `POST` saves the request, adds a localized Django `messages.success`, logs an `INFO` event (with UUID only, **no PII/message content** in logs), and redirects back to `collaboration:form` (**PRG**).
  - Minimal SSR template stub in `backend/templates/collaboration/form.html` with `{% csrf_token %}`, `dir="rtl"/"ltr"`, and `messages` block (final Tailwind UI lands in `008`).
- **Tests** in `backend/apps/collaboration/tests/`: model & phone validation, public form excludes `status`/`admin_notes`, PRG redirect + DB persistence, CSRF `403`, rate limit `429`, bilingual RTL/LTR rendering, and URL precedence before `pages:dynamic_page`.

Out of scope:
- Email/SMS notifications on submission (Phase 2).
- Final Tailwind Logical Properties UI & `base.html` integration (`008`).
- Any import from `apps.gis_data` (strictly forbidden).

## References
- `docs/project/rules/postgis-and-data.md` (`CollaborationRequest` schema)
- `docs/project/rules/architecture.md` (module boundaries, URL order)
- `docs/project/rules/security-and-ops.md` (CSRF, PRG, `django-ratelimit` 429, no PII/secrets in logs)
- `docs/project/rules/forgotten-checklist.md` (UUID/TimeStamped, zero `gis_data` imports)
- Inspected repo files:
  - `backend/apps/collaboration/apps.py` (skeleton only)
  - `backend/templates/collaboration/` (empty `.gitkeep`)
  - `backend/config/urls.py` (`collaborate/` placeholder positioned strictly before `pages.urls`)

## Steps
- [x] 1. Implement `CollaborationRequest` model + international phone validator (`models.py`) and register `CollaborationRequestAdmin` (`admin.py`) (weight: 25%)
- [x] 2. Generate and apply `collaboration/migrations/0001_initial.py` on PostGIS (weight: 15%)
- [x] 3. Implement `CollaborationRequestForm` (`forms.py`), PRG + `django-ratelimit` (HTTP 429) view (`views.py`), `urls.py`, wire `collaborate/` **before** `pages.urls` in `config/urls.py`, and add `backend/templates/collaboration/form.html` (weight: 30%)
- [x] 4. Write tests (`test_models.py`, `test_views.py`), run `ruff check .`, `pytest`, `makemigrations --check --dry-run`, `manage.py check`, smoke checks, boundary check, and update `PLAN-005` & `ROADMAP.md` (weight: 30%)

## Verification Plan
- `docker compose exec -T backend ruff check .`
- `docker compose exec -T backend pytest` (including new `apps/collaboration/tests/`)
- `docker compose exec -T backend python manage.py makemigrations --check --dry-run`
- `docker compose exec -T backend python manage.py check`
- Smoke check: `GET /fa/collaborate/` and `GET /en/collaborate/` return `200` (not captured by `pages:dynamic_page`); `POST` redirects `302`; rate limit returns `429`.
- Boundary check: zero `gis_data` imports in `backend/apps/collaboration/`.

## Risks / Open Questions
- **Phone validation**: keep the regex flexible enough for international numbers (e.g. `+989121234567`, `+44 20 7946 0958`, `+1-555-123-4567`) while rejecting non-phone garbage text.
- **No PII in structured logs**: log only the new request's UUID (`request_id`) and path, never email, phone number, or message body.

## Closing Report
- Lint (`ruff check .`): PASS (`All checks passed!` inside `backend` container)
- Backend tests (`pytest`): PASS (`48 passed, 18 warnings in 7.43s` inside `backend` container; warnings are missing `/app/backend/staticfiles/` until `008`)
- Typecheck (`tsc --noEmit`): N/A (no frontend files changed)
- Build & bundle check (`npm run build`): N/A (no frontend files changed)
- Smoke test (local): PASS (`fa-collab:200`, `en-collab:200`)
- New-change tests: PASS (`apps/collaboration/tests/test_models.py` + `apps/collaboration/tests/test_views.py` — UUID PK, default `NEW` status, international phone regex, internal fields excluded/ignored on POST, PRG redirect, CSRF 403, IP rate-limit 429, RTL/LTR rendering, URL precedence before `pages:dynamic_page`)
- E2E / RTL-LTR check: Partial PASS (template emits `dir="rtl"` for `/fa/` and `dir="ltr"` for `/en/`; final Tailwind Logical Properties UI lands in `008`)
- Boundary & Logical CSS check: PASS (`grep -rn "gis_data" backend/apps/collaboration/` returned zero matches)
- Additional checks run: `makemigrations collaboration` (`0001_initial.py`), `migrate` (`collaboration.0001_initial` OK on PostGIS), `makemigrations --check --dry-run` (`No changes detected`), `python manage.py check` (0 errors, 1 expected `staticfiles.W004` warning).
- Environment limitations: none for backend checks.
- Cleanup status: `db` and `backend` containers running for local dev.
- Deviations / decisions: none.
- New work added to ROADMAP: none (next independent `TODO` tasks: `006` Spatial Data Foundation, `008` Frontend Scaffold).

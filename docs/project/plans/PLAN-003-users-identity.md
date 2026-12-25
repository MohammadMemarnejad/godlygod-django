# PLAN-003: Users & Identity (CustomUser, Local Auth, Session, CSRF & RateLimit)
- Status: DONE
- Progress: 100%
- Roadmap ID: 003
- Created: 2026-12-25
- Updated: 2026-12-25

## Goal & Scope
Implement the Phase 1 identity foundation in `apps.users` and activate `AUTH_USER_MODEL` before any database migrations are created:
- **`CustomUser` model** inheriting `UUIDModel`, `TimeStampedModel` (`apps.core.models`), `AbstractBaseUser`, and `PermissionsMixin`:
  - `id`: UUIDv4 primary key (`UUIDModel`).
  - `email`: unique, lowercased/normalized `EmailField` used as `USERNAME_FIELD`.
  - `full_name` (optional), `is_active`, `is_staff`, `is_superuser` (via `PermissionsMixin`).
  - Compatible with `set_unusable_password()` for future Google OAuth (`django-allauth` in Phase 2).
  - Custom `CustomUserManager` (`create_user`, `create_superuser`) enforcing normalized email and password validation.
- **Activate `AUTH_USER_MODEL = "users.CustomUser"`** in `backend/config/settings/base.py` and generate/apply initial migrations on PostGIS (clean first migration run so no tables bind to default `auth.User`).
- **Password hashing fix (pre-existing gap found during inspection)**: add `argon2-cffi` to `backend/pyproject.toml` so `Argon2PasswordHasher` (already first in `PASSWORD_HASHERS`) works without `ModuleNotFoundError` (requires rebuilding the `backend` image).
- **Django Admin registration** (`CustomUserAdmin`) for staff management of users with UUID/email fields.
- **Local web auth views & forms** under `/<lang>/accounts/` (`apps.users.urls` wired into `i18n_patterns` before the future dynamic catch-all):
  - `login/` — email + password login using native Django **`SessionAuthentication`** (`HttpOnly`, `SameSite=Lax`, `Secure` in prod).
  - `register/` — local signup with password validators, PRG redirect + Django `Messages`.
  - `logout/` — `POST`-only logout (CSRF-protected) with PRG redirect.
  - All public auth forms wrapped with `django-ratelimit` keyed by IP, returning **HTTP 429** using `apps.core.views.error_429` (localized message + WARNING structured JSON log; never log passwords/tokens).
  - Minimal SSR templates in `backend/templates/users/` (functional HTML stubs; final RTL/LTR Tailwind + `base.html` styling lands in `ROADMAP` ID `008`).
- **Tests** in `backend/apps/users/tests/`: model & manager (`UUID`, email normalization, `set_unusable_password()`), auth views (`login`, `register`, `logout` POST-only, PRG, invalid creds), CSRF protection, and `django-ratelimit` `429` behavior.

Out of scope:
- Google OAuth / `django-allauth` (Phase 2).
- JWT tokens (forbidden for Phase 1 web client per `architecture.md`).
- Public user profiles, messaging, or object-level DRF permissions for `Viewer`/`Editor`/`Business`/`Admin` (Phase 2).
- Final Tailwind RTL/LTR UI & `base.html` integration (`ROADMAP` ID `008`).
- Production HTTPS cookie flags & `DatabaseCache` table creation (`ROADMAP` ID `010`).

## References
- `docs/project/rules/architecture.md` (Auth, Session, URL order, RBAC)
- `docs/project/rules/security-and-ops.md` (CSRF, RateLimit `429`, PRG, cookies, JSON logging)
- `docs/project/rules/forgotten-checklist.md` (UUID/TimeStamped inheritance, no JWT, ratelimit, no secret logs)
- Inspected repo files:
  - `backend/config/settings/base.py` (`AUTH_USER_MODEL` commented out; `Argon2PasswordHasher` enabled)
  - `backend/config/urls.py` (`accounts/` placeholder in `i18n_patterns`)
  - `backend/apps/core/models.py` (`UUIDModel`, `TimeStampedModel`)
  - `backend/apps/core/views.py` (`error_429`)
  - `backend/apps/users/apps.py` (skeleton only; no models/views/urls/migrations yet)
  - `backend/pyproject.toml` (missing `argon2-cffi`)

## Steps
- [x] 1. Add `argon2-cffi` to `backend/pyproject.toml` and rebuild `backend` container; define `CustomUser` + `CustomUserManager` in `backend/apps/users/models.py` and register `CustomUserAdmin` in `backend/apps/users/admin.py` (weight: 25%)
- [x] 2. Enable `AUTH_USER_MODEL = "users.CustomUser"` in `backend/config/settings/base.py`, generate `users/migrations/0001_initial.py`, and run `migrate` on local PostGIS (verify clean initial schema) (weight: 20%)
- [x] 3. Implement bilingual forms (`LoginForm`, `RegisterForm`), PRG + `django-ratelimit` (HTTP 429) views, `apps/users/urls.py`, wire `accounts/` into `config/urls.py`, and add minimal templates in `backend/templates/users/` (weight: 30%)
- [x] 4. Write unit & integration tests (`test_models.py`, `test_views.py`), run `ruff check .`, `pytest`, and `python manage.py check` in Docker, then update `PLAN-003` & `ROADMAP.md` (weight: 25%)

## Verification Plan
- `docker compose exec -T backend ruff check .`
- `docker compose exec -T backend pytest` (including new `apps/users/tests/` covering `CustomUser`, login/register/logout, PRG, CSRF, and `429` rate limit)
- `docker compose exec -T backend python manage.py makemigrations --check --dry-run`
- `docker compose exec -T backend python manage.py check`
- Smoke check: `GET /fa/accounts/login/`, `GET /en/accounts/login/`, `GET /fa/accounts/register/` return `200`; `POST` logout works only via POST; exceeding rate limit returns `429`.
- Security & boundary checks: zero JWT imports, zero `gis_data` imports in `apps.users`, zero passwords/tokens in JSON logs.

## Risks / Open Questions
- **Missing `argon2-cffi` (confirmed blocker)**: `backend/config/settings/base.py` puts `Argon2PasswordHasher` first, but `argon2` is NOT installed in the `backend` image (`ModuleNotFoundError: No module named 'argon2'`). Must add `argon2-cffi` to `pyproject.toml` and rebuild `backend` (or switch to `PBKDF2PasswordHasher` if user prefers — **recommended: add `argon2-cffi`** per `architecture.md`).
- **Rate limit backend in dev**: `LocMemCache` works for single-process dev server tests; cross-worker rate limiting is verified with `DatabaseCache` in `010`.
- **Redirect destinations**: `LOGIN_REDIRECT_URL` / `LOGOUT_REDIRECT_URL` can temporarily point to a safe route until landing page `pages:landing` is implemented in `004`/`008` (use a configurable/safe fallback to avoid `NoReverseMatch`).
- **Migration order**: verify `showmigrations` before running `migrate` for the first time so `admin`/`auth`/`sessions` bind cleanly to `users.CustomUser`.

## Closing Report
- Lint (`ruff check .`): PASS (`All checks passed!` inside `backend` container)
- Backend tests (`pytest`): PASS (`21 passed, 11 warnings in 6.27s` inside `backend` container; warnings are missing `/app/backend/staticfiles/` until `008`)
- Typecheck (`tsc --noEmit`): N/A (no frontend files changed)
- Build & bundle check (`npm run build`): N/A (no frontend files changed)
- Smoke test (local): PASS (`fa-login:200`, `en-login:200`, `fa-register:200`, `health:200`)
- New-change tests: PASS (`apps/users/tests/test_models.py` + `apps/users/tests/test_views.py` — UUID PK, email normalization, unusable password, Argon2 hash prefix, PRG redirects, POST-only logout, unsafe `next` rejection, CSRF 403, and IP rate-limit 429)
- E2E / RTL-LTR check: Partial PASS (templates emit `dir="rtl"` for `/fa/` and `dir="ltr"` for `/en/`; full Tailwind Logical Properties UI lands in `008`)
- Boundary & Logical CSS check: PASS (zero `gis_data`, `jwt`, `simplejwt`, or `allauth` references in `backend/apps/users/`)
- Additional checks run: `makemigrations users` (`0001_initial.py`), `migrate` (all initial migrations OK on PostGIS), `makemigrations --check --dry-run` (`No changes detected`), `python manage.py check` (0 errors, 1 expected `staticfiles.W004` warning).
- Environment limitations: none for backend checks.
- Cleanup status: `db` and `backend` containers running for local dev.
- Deviations / decisions: added `argon2-cffi>=23.1,<26.0` to `backend/pyproject.toml` so `Argon2PasswordHasher` in `base.py` works; added minimal `@login_required` account view (`users:account`) for Phase 1 authenticated redirect target.
- New work added to ROADMAP: none (next independent `TODO` tasks: `004` CMS, `005` Collaboration, `006` Spatial Data).

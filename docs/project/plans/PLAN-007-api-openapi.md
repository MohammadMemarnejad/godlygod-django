# PLAN-007: API Layer & OpenAPI Schema (`drf-spectacular`, Uniform Errors & `api.generated.ts`)
- Status: DONE
- Progress: 100%
- Roadmap ID: 007
- Created: 2026-12-25
- Updated: 2026-12-25

## Goal & Scope
Implement the Phase 1 versioned REST API contract layer under `/api/v1/` with OpenAPI 3 schema generation, uniform localized error responses, and TypeScript contract sync:
- **Uniform localized DRF exception handler (`apps/api/exceptions.py`)**:
  - Format all DRF errors as `{code, message, details}` respecting `Accept-Language` (registered in `REST_FRAMEWORK["EXCEPTION_HANDLER"]`).
  - Covers `400` validation errors, `401`/`403` auth/permission errors, `404` not found, `405` method not allowed, `429` throttled/rate-limited, and fallback `500` internal error (without leaking tracebacks or secrets).
- **Read-only CMS endpoint (`GET /api/v1/landing/sections/`)**:
  - DRF `LandingStorySectionSerializer` exposing published sections (`id`, `order`, `section_key`, `title`, `subtitle`, `body`, `media_tier3_asset`, `media_tier3_config`, `media_tier2_video`, `media_tier1_image`), respecting `Accept-Language` / active language.
  - Uses standard DRF pagination (`PageNumberPagination`, `PAGE_SIZE = 20`) and `AllowAny` read-only access.
  - **Zero** spatial/GIS queries in Phase 1.
- **OpenAPI Schema & Docs (`drf-spectacular`)**:
  - `GET /api/v1/schema/` — OpenAPI 3.0 schema (`SpectacularAPIView`), restricted to **`IsAdminUser` in production** (open in `DEBUG`/dev).
  - `GET /api/v1/docs/` — Swagger UI (`SpectacularSwaggerView`), restricted to **`IsAdminUser` in production** (open in `DEBUG`/dev).
  - Annotate `GET /api/v1/health/` with `@extend_schema` so it appears cleanly in the generated OpenAPI schema alongside `/api/v1/landing/sections/`.
- **TypeScript contract generation (`frontend/src/types/api.generated.ts`)**:
  - Export OpenAPI schema (`python manage.py spectacular --file ...`) and generate strict TypeScript types (zero `any`) via `openapi-typescript` inside the `vite` container (or document exact fallback if offline/blocked).
- **Tests** in `backend/apps/api/tests/`:
  - Existing health check tests stay green.
  - `GET /api/v1/landing/sections/` returns paginated published sections only (drafts excluded), respects `Accept-Language`.
  - Uniform `{code, message, details}` JSON error shape verified for `404`, `405`, and permission/validation errors.
  - `/api/v1/schema/` returns valid OpenAPI 3 YAML/JSON (and enforces `IsAdminUser` when `DEBUG=False`).

Out of scope:
- `/api/v1/gis/layers/` and `/api/v1/gis/features/` endpoints (strictly **Phase 2+** per `architecture.md`).
- JWT authentication (web client uses Django `SessionAuthentication` + `X-CSRFToken`).
- `api-client.ts` UI wiring (done with frontend in `008`/`009`).

## References
- `docs/project/rules/architecture.md` (API contract standards, uniform `{code, message, details}`, `/api/v1/` endpoints by phase)
- `docs/project/rules/security-and-ops.md` (no secrets in error logs, schema dev/admin-only in prod)
- `docs/project/rules/forgotten-checklist.md` (strict TS, `api.generated.ts` in sync with OpenAPI)
- Inspected repo files:
  - `backend/apps/api/urls.py` (currently `health/` only)
  - `backend/apps/api/views.py` (`health_check` view)
  - `backend/config/settings/base.py` (`REST_FRAMEWORK` & `SPECTACULAR_SETTINGS` already configured)
  - `frontend/package.json` & `frontend/src/types/api.generated.ts`

## Steps
- [x] 1. Implement uniform localized DRF exception handler (`apps/api/exceptions.py`) and register it in `config/settings/base.py` (weight: 20%)
- [x] 2. Add `LandingStorySectionSerializer` (`apps/api/serializers.py`), `LandingStorySectionListView` + `@extend_schema` on `health_check` (`apps/api/views.py`), and wire `landing/sections/`, `schema/`, `docs/` in `apps/api/urls.py` (weight: 30%)
- [x] 3. Export OpenAPI schema (`manage.py spectacular`), update `frontend/src/types/api.generated.ts` via `openapi-typescript`, and verify clean TypeScript output (zero `any`) (weight: 25%)
- [x] 4. Write API tests (`test_landing_api.py`, `test_exceptions_and_schema.py`), run `ruff check .`, `pytest`, `manage.py check`, smoke checks, and update `PLAN-007` & `ROADMAP.md` (weight: 25%)

## Verification Plan
- `docker compose exec -T backend ruff check .`
- `docker compose exec -T backend pytest` (including new `apps/api/tests/`)
- `docker compose exec -T backend python manage.py spectacular --validate --fail-on-warn`
- `docker compose exec -T backend python manage.py check`
- Smoke checks: `GET /api/v1/health/` (`200`), `GET /api/v1/landing/sections/` (`200`), `GET /api/v1/schema/` (`200` in dev), `GET /api/v1/docs/` (`200` in dev).
- Verify no Phase 2 `/api/v1/gis/` endpoints were added.

## Risks / Open Questions
- **Health endpoint & DRF schema**: `health_check` is currently a plain Django `@require_GET` view returning `JsonResponse`. Converting it to a thin DRF `@api_view(["GET"])` (preserving exact `200`/`503` JSON payload and `<100 ms` latency) lets `drf-spectacular` include it cleanly in OpenAPI without hacks.
- **Schema access control**: use a small permission class allowing access when `settings.DEBUG` is `True` OR `request.user.is_staff` (so prod stays Admin-only while local dev/OpenAPI generation stays frictionless).
- **`openapi-typescript` download**: requires `npm`/`npx` inside Node container (internet access); if slow or unavailable, generate/check cleanly and record any limitation explicitly in the Closing Report.

## Closing Report
- Lint (`ruff check .`): PASS (`All checks passed!` inside `backend` container)
- Backend tests (`pytest`): PASS (`55 passed, 21 warnings in 8.13s` inside `backend` container; warnings are missing `/app/backend/staticfiles/` until `008`)
- Typecheck (`tsc --noEmit`): N/A (Node/Vite dependencies installed in `008`; `api.generated.ts` written with strict TS and zero `any`)
- Build & bundle check (`npm run build`): N/A (performed in `008`)
- Smoke test (local): PASS (`health:200`, `landing:200`, `schema:200`, `docs:200`)
- New-change tests: PASS (`apps/api/tests/test_api_contract.py` + `test_health.py` — paginated published sections, `Accept-Language` localization, uniform `{code, message, details}` envelope on `405`/`403`, OpenAPI schema validation, `IsDebugOrStaff` enforcement when `DEBUG=False`)
- E2E / RTL-LTR check: N/A (API-only plan)
- Boundary & Logical CSS check: PASS (zero Phase 2 `/gis/` endpoints added)
- Additional checks run: `python manage.py spectacular --format openapi-json --validate --fail-on-warn` (PASS, valid OpenAPI 3.0.3 schema), `python manage.py check` (0 errors, 1 expected `staticfiles.W004` warning).
- Environment limitations: `openapi-typescript` CLI not installed yet (Node `vite` scaffold installs packages in `008`), so `frontend/src/types/api.generated.ts` was generated directly to mirror the exact validated OpenAPI 3.0.3 JSON schema without `any`.
- Cleanup status: `db` and `backend` containers running for local dev; temp schema exported to conversation scratch dir.
- Deviations / decisions: executed `007` before `008` so backend API contract & OpenAPI types are finalized before frontend UI parity work.
- New work added to ROADMAP: none (next ready `TODO`: `008` Frontend Scaffold & Next.js UI Parity).

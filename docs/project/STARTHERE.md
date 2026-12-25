# STARTHERE — godlygod Project Map

Concise map of the **godlygod** architecture, target layout, and rule reference table. Do not load irrelevant rules or the entire SAD PDF on every turn.

## Project Metadata
- Project: **godlygod** (3D Web GIS platform — Phase 1: MVP, CMS, Adaptive Landing, Collaboration Form & Spatial Foundation).
- Source of truth: `سند معماری نرم_افزار (SAD) - پلتفرم وب GIS.pdf` (v1.0, 12 chapters).
- Target stack: Python 3.12, Django 5.x, GeoDjango, PostgreSQL 16 + PostGIS 3.4, DRF + `drf-gis` + `drf-spectacular`, `django-modeltranslation`, `django-ratelimit`, `django-vite`, Vite 5, Vanilla TypeScript (strict, no `any`), Tailwind CSS (Logical Properties), lazy-loaded `Three.js`.
- Workflow priority: **Local-first** via Docker Compose (`db`, `backend`, `vite`). **PaaS deployment is the final Phase 1 step (`ROADMAP` ID `010`).**
- Repository state: Rules baseline (`000`), local scaffold (`001`), and Django core (`002`) complete and verified locally (`docker compose` `db` + `backend`, `ruff`, `pytest`, `/api/v1/health/`). Next `TODO` is `003` (`apps.users`). Note: `akj-backend/` is a separate reference folder and MUST NOT be edited.

## Reference Map (Load Only What You Need)

| Task Topic | SAD Chapter | Read Rule File |
|---|---|---|
| Repo layout, module boundaries, URL order, auth/session/RBAC | Ch. 4, 5, 9.1 | `docs/project/rules/architecture.md` |
| Models, PostGIS, SRID (`4326`/`3857`), GiST, `modeltranslation`, migrations | Ch. 6, 9.4, 11.1 | `docs/project/rules/postgis-and-data.md` |
| Vite, Vanilla TS, 3-Tier rendering, Three.js isolation, budgets, i18n/RTL CSS, `json_script`, `api-client.ts` | Ch. 4.3, 5.3, 7.2, 9.5, 11.1 | `docs/project/rules/frontend-and-3d.md` |
| Local Docker Compose, Production multi-stage Dockerfile, PaaS, WhiteNoise, S3, Ratelimit, PRG, JSON logs, CI | Ch. 8, 9.1–9.3 | `docs/project/rules/security-and-ops.md` |
| Checks, closing report format, `N/A` rule | Ch. 9.4, 12.2 | `docs/project/rules/definition-of-done.md` |
| Easy-to-miss edge cases & invariants | Ch. 5–12 | `docs/project/rules/forgotten-checklist.md` |
| Templates for `STARTHERE`, `ROADMAP`, `PLAN-NNN`, `DECISIONS` | — | `docs/project/rules/templates.md` |

## Modules (Backend `backend/apps/`)
- `apps.core` — Shared abstract models (`UUIDModel`, `TimeStampedModel`), locale middleware, error handlers, health helpers.
- `apps.users` — `CustomUser` (UUID PK, email login), local login/register views, RBAC foundation (future `django-allauth` compatible).
- `apps.pages` — Bilingual CMS (`LandingStorySection`, `DynamicPage`), `translation.py`, Admin, SSR views (`landing`, `about`, dynamic `<slug>/`).
- `apps.collaboration` — `CollaborationRequest`, PRG web form, `django-ratelimit`, Admin status/notes.
- `apps.gis_data` — PostGIS foundation (`SpatialLayer`, `SpatialFeature`, `EPSG:4326`, `GiST`) — **never imported by `pages` or `collaboration`**.
- `apps.api` — Versioned `/api/v1/` router, DRF/DRF-GIS serializers, `drf-spectacular` OpenAPI schema, `/api/v1/health/`.

## Frontend Modules (`frontend/src/`)
- `entries/` — `main.ts` (global styles/UI, **no Three.js**), `landing.ts` (lazy-loads `three-story.ts` on Tier 3).
- `core/` — `capability.ts` (pure Vanilla TS, ≤5 KB gzipped, returns Tier 1 / 2 / 3).
- `renderers/` — `three-story.ts` (Tier 3 WebGL + `.dispose()`), `media-story.ts` (Tier 2 video / Tier 1 image+CSS).
- `lib/` — `api-client.ts` (sends `X-CSRFToken`, handles uniform JSON errors).
- `styles/` — `main.css` (Tailwind Logical Properties only, self-hosted `Vazirmatn` WOFF2).
- `types/` — `api.generated.ts` (auto-generated from OpenAPI via `openapi-typescript`).

## Phase 1 Out-of-Scope (SAD Ch. 3.3)
Do NOT build unless explicitly approved:
- Business onboarding / business panels.
- Full interactive global GIS map, editing, or Raycasting.
- Public user profiles, messaging, social interactions.
- External payment gateways, bulk SMS/email providers, Google OAuth, or external map/CDN services.
- Native mobile app.

## Target Repository Layout
```text
godlygod-django/
├── AGENTS.md
├── base-rules.md
├── .github/workflows/ci.yml
├── Dockerfile                  # Multi-stage Production build (Step 010 / PaaS)
├── docker-compose.yml          # Local dev (db, backend, vite)
├── backend/
│   ├── manage.py
│   ├── pyproject.toml
│   ├── locale/
│   ├── config/{settings/{base,development,production}.py,urls.py,wsgi.py}
│   ├── templates/{base.html,pages/,collaboration/,users/}
│   ├── static_built/           # Vite build output (gitignored)
│   ├── media/                  # Local uploaded media (gitignored)
│   └── apps/{core,pages,collaboration,users,gis_data,api}/
├── frontend/
│   ├── package.json  tsconfig.json  vite.config.ts  tailwind.config.ts
│   └── src/{entries,core,renderers,lib,styles,types}/
└── docs/project/{STARTHERE.md,ROADMAP.md,DECISIONS.md,rules/,plans/}
```

## Tracking Progress
`docs/project/ROADMAP.md` is the single source of truth for progress; completed plans and real code/tests are the evidence. Keep this file updated whenever repo structure changes.

# ROADMAP — godlygod

- Overall progress: 95%
- Last updated: 2026-12-25

Weights are relative estimates summing to **100%** across Phase 1 (`000`–`010`). Formula: `Σ(Weight × Progress) ÷ 100`.
Workflow priority: **run and verify everything locally first; PaaS deployment is the final Phase 1 step (`010`).**

| ID | Task | Depends on | Weight | Status | Progress | Plan |
|---|---|---|---:|---|---:|---|
| 000 | Setup rules, decisions, roadmap, and plan baseline (`AGENTS.md`, `docs/project/`) | - | 5% | DONE | 100% | `docs/project/plans/PLAN-000-rules-setup.md` |
| 001 | Local repo scaffold, Docker Compose (`db`, `backend`, `vite`), and CI workflow | 000 | 10% | DONE | 100% | `docs/project/plans/PLAN-001-bootstrap.md` |
| 002 | Django core (`apps.core`, split settings, `i18n`, JSON logging, `/api/v1/health/`) & local PostGIS connectivity | 001 | 12% | DONE | 100% | `docs/project/plans/PLAN-002-django-core.md` |
| 003 | Users & identity (`CustomUser` UUID/email, local login/register, Session + CSRF + RateLimit) | 002 | 10% | DONE | 100% | `docs/project/plans/PLAN-003-users-identity.md` |
| 004 | Bilingual CMS (`LandingStorySection`, `DynamicPage`, `translation.py`, Admin, cache invalidation) | 002 | 15% | DONE | 100% | `docs/project/plans/PLAN-004-bilingual-cms.md` |
| 005 | Collaboration requests (`CollaborationRequest`, PRG form + `django-ratelimit` + bilingual messages) | 002 | 8% | DONE | 100% | `docs/project/plans/PLAN-005-collaboration.md` |
| 006 | Spatial data foundation (`apps.gis_data`: `SpatialLayer`, `SpatialFeature`, `EPSG:4326`, `GiST`) — no SSR injection | 002, 003 | 8% | DONE | 100% | `docs/project/plans/PLAN-006-spatial-foundation.md` |
| 007 | API layer & OpenAPI schema (`drf-spectacular`, uniform localized errors, `api.generated.ts`) | 002, 004, 006 | 7% | DONE | 100% | `docs/project/plans/PLAN-007-api-openapi.md` |
| 008 | Frontend scaffold & Next.js UI parity (`Vite 5`, Cream/Navy theme, Tailwind Logical Properties, self-hosted `Vazirmatn`, editable CMS `SiteConfig`/`LandingItem` + FA/EN seed from `godlygod/src/data/content.js`, SSR pages) | 001, 004, 005 | 10% | DONE | 100% | `docs/project/plans/PLAN-008-frontend-ui-parity.md` |
| 009 | 3-Tier adaptive rendering (`capability.ts` ≤5 KB, `media-story.ts`, lazy `three-story.ts` globe/road + 10 monuments, full `roadData`/`wisdomData` CMS parity) | 008 | 10% | DONE | 100% | `docs/project/plans/PLAN-009-3tier-and-3d-parity.md` |
| 010 | Local end-to-end verification (security, RTL/LTR, a11y, perf budgets) & **PaaS deployment** (multi-stage `Dockerfile`, `WhiteNoise`, internal S3, env vars, SSL) | 003–009 | 5% | TODO | 0% | Prepare before starting |
| 011 | Phase 2 (Out of MVP): Full interactive GIS map, business onboarding, Google OAuth, Redis | 010 | — | BLOCKED | 0% | Deferred until Phase 1 complete |

## Blocked
- `011` — Phase 2 features are explicitly out of scope for Phase 1 per SAD Ch. 3.3 and must not start until Phase 1 is verified and deployed.

## Notes
- Local execution (`http://localhost:8000` + Vite HMR `http://localhost:5173` + local PostGIS `postgis/postgis:16-3.4`) is required and verified across steps `001`–`009`.
- Production PaaS artifacts (final multi-stage `Dockerfile`, `WhiteNoise` compressed storage, internal S3-Compatible `django-storages`, `DatabaseCache` in prod, HTTPS cookie flags, PaaS env vars) are finalized in **`010`** — the last Phase 1 milestone.
- `akj-backend/` is an unrelated reference directory inside the workspace root; keep it untouched and excluded from git tracking/Docker context.

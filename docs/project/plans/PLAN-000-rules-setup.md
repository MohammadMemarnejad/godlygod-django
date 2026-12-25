# PLAN-000: Setup Project Rules, Decisions, Roadmap & Plan Baseline
- Status: DONE
- Progress: 100%
- Roadmap ID: 000
- Created: 2026-12-23
- Updated: 2026-12-23

## Goal & Scope
Establish the complete agent rules and planning structure for **godlygod** modeled after `akj-backend`'s layout (`AGENTS.md`, `base-rules.md`, `docs/project/{STARTHERE,ROADMAP,DECISIONS}.md`, `rules/`, `plans/`), written in **English**, grounded in SAD v1.0, and prioritizing **local execution first with PaaS deployment as the final Phase 1 step (`010`)**.

Out of scope: writing application code (`backend/`, `frontend/`), modifying `Dockerfile`/`docker-compose.yml`, running git commits, or touching `akj-backend/`.

## References
- `سند معماری نرم_افزار (SAD) - پلتفرم وب GIS.pdf` (v1.0, 12 chapters)
- `akj-backend/AGENTS.md`, `akj-backend/base-rules.md`, `akj-backend/docs/migration/` (style & workflow template only)

## Steps
- [x] 1. Replace root `AGENTS.md` and create `base-rules.md` aligned with Modular Monolith & English docs (weight: 20%)
- [x] 2. Create `docs/project/STARTHERE.md`, `ROADMAP.md` (weights summing to 100%, PaaS last), and `DECISIONS.md` (`D-001`–`D-008`) (weight: 25%)
- [x] 3. Create 7 modular rule files in `docs/project/rules/` (weight: 40%)
- [x] 4. Create `PLAN-000-rules-setup.md` and `PLAN-001-bootstrap.md` (weight: 15%)

## Verification Plan
- Verify all files exist in the expected tree.
- Verify `ROADMAP.md` weights sum to 100% and overall progress equals `5%` (`000` is `5% × 100%`).
- No application code changed, so runtime/build tests are `N/A`.

## Risks / Open Questions
- `akj-backend/` currently resides inside the workspace root; it must remain untouched and excluded in `.gitignore` and `.dockerignore` during `PLAN-001`.

## Closing Report
- Lint (`ruff check .`): N/A (documentation-only plan; no Python code exists yet)
- Backend tests (`pytest`): N/A (documentation-only plan; no backend code exists yet)
- Typecheck (`tsc --noEmit`): N/A (documentation-only plan; no TypeScript code exists yet)
- Build & bundle check (`npm run build`): N/A (documentation-only plan; no frontend code exists yet)
- Smoke test (local): N/A (no server or app code created in this plan)
- New-change tests: N/A (docs-only baseline)
- E2E / RTL-LTR check: N/A (no UI created in this plan)
- Boundary & Logical CSS check: PASS (rules verified against SAD v1.0; `akj-backend/` untouched)
- Additional checks run: directory tree inspection and `ROADMAP.md` weight sum check (5+10+12+10+15+8+8+7+10+10+5 = 100%)
- Environment limitations: none
- Cleanup status: no background processes spawned; no temp files created
- Deviations / decisions: recorded `D-008` in `docs/project/DECISIONS.md` (local-first execution, PaaS deployment last, English rule docs)
- New work added to ROADMAP: none (`001`–`011` defined)

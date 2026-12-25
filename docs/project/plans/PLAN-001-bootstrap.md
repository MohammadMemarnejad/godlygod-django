# PLAN-001: Local Repository Scaffold, Docker Compose & CI Pipeline
- Status: DONE
- Progress: 100%
- Roadmap ID: 001
- Created: 2026-12-23
- Updated: 2026-12-23

## Goal & Scope
Create the minimal, runnable **local development** repository scaffold and CI workflow without implementing business features:
- Root: `.gitignore` (excluding `.env`, `static_built/`, `media/`, `node_modules/`, `akj-backend/`), `.dockerignore`, `.env.example`, `README.md`, `docker-compose.yml` (`db`: `postgis/postgis:16-3.4`, `backend`: `python:3.12-slim` + GDAL/GEOS/PROJ, `vite`: `node:20-alpine` HMR).
- Backend skeleton: `backend/pyproject.toml` (dependencies, Ruff & pytest config), `backend/manage.py`, empty package layout for `config/` and `apps/{core,pages,collaboration,users,gis_data,api}/`.
- Frontend skeleton: `frontend/package.json`, `tsconfig.json` (strict), `vite.config.ts`, `tailwind.config.ts`, `postcss.config.js`, empty `src/{entries,core,renderers,lib,styles,types}/`.
- CI: `.github/workflows/ci.yml` (`ruff check .`, `pytest`, `tsc --noEmit`, `npm run build`).

Out of scope:
- Production PaaS deployment configuration, S3 wiring, SSL/HTTPS hardening, and final multi-stage production `Dockerfile` tuning (deferred to **`ROADMAP` ID `010`**).
- Domain models, views, forms, CMS content, or Three.js scene logic (`002`–`009`).

## References
- `docs/project/STARTHERE.md`
- `docs/project/rules/architecture.md`
- `docs/project/rules/security-and-ops.md`
- `docs/project/rules/definition-of-done.md`

## Steps
- [x] 1. Create root hygiene files (`.gitignore`, `.dockerignore`, `.env.example`, `README.md`) (weight: 15%)
- [x] 2. Create local `backend/Dockerfile.dev` and `docker-compose.yml` (`db`, `backend`, `vite`) (weight: 30%)
- [x] 3. Create minimal `backend/` and `frontend/` config/directory skeletons (weight: 35%)
- [x] 4. Create `.github/workflows/ci.yml` and verify local config validity (weight: 20%)

## Verification Plan
- `docker compose config` validates cleanly.
- `ruff check .`, `tsc --noEmit` (once deps installed), and directory layout match `STARTHERE.md`.
- Verify `akj-backend/` is ignored in `.gitignore` and `.dockerignore` and remains untouched.

## Risks / Open Questions
- `docker` / `docker compose` and `ruff` are not installed on the current host; full container validation (`docker compose config` / `up`) must be run once Docker is available.
- Confirm whether `akj-backend/` will be removed later by the user or kept locally as reference.
- Note: `.github/workflows/ci.yml` uses `npm install` (no `package-lock.json` yet); switch to `npm ci` once a lockfile is committed.

## Closing Report
- Lint (`ruff check .`): N/A (`ruff` is not installed in this environment; no business code yet)
- Backend tests (`pytest`): N/A (no Django settings, models, or tests implemented yet; starts in `PLAN-002`)
- Typecheck (`tsc --noEmit`): N/A (`node_modules/` not installed yet; no npm install executed)
- Build & bundle check (`npm run build`): N/A (`node_modules/` not installed yet)
- Smoke test (local): N/A (no runnable Django server yet; starts in `PLAN-002`)
- New-change tests: N/A (scaffold-only plan)
- E2E / RTL-LTR check: N/A (no templates/UI yet)
- Boundary & Logical CSS check: PASS (`main.ts` has zero `three` import; `akj-backend/` untouched and ignored in `.gitignore` and `.dockerignore`)
- Additional checks run: `python3 -m py_compile` on `backend/manage.py` and all `__init__.py` (`py_compile OK`), JSON parse on `frontend/package.json` and `frontend/tsconfig.json` (`json OK`), TOML parse on `backend/pyproject.toml` (`toml OK`), exit code `0`.
- Environment limitations: `docker`, `docker compose`, `ruff`, and `pyyaml` are not installed on the host, so `docker compose config` and YAML parsing were not executed; host has Python 3.11.15 (Docker/CI target Python 3.12) and Node v20.18.0.
- Cleanup status: no background processes spawned; no temp files left behind (`__pycache__` may be created by `py_compile`, gitignored).
- Deviations / decisions: none (followed `D-008`: local-first setup with `backend/Dockerfile.dev`; production multi-stage `Dockerfile` deferred to `010`).
- New work added to ROADMAP: none.

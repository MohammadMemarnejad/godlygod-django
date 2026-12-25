# godlygod

3D Web GIS platform built as a **Modular Monolith** with **Progressive Enhancement (Lightweight Islands)**.

- **Backend**: Python 3.12, Django 5.x, GeoDjango, PostgreSQL 16 + PostGIS 3.4, DRF, `drf-gis`, `drf-spectacular`, `django-modeltranslation`, `django-ratelimit`, `django-vite`.
- **Frontend**: Vite 5, Vanilla TypeScript (strict, no `any`), Tailwind CSS (Logical Properties only), lazy-loaded `Three.js`.
- **Workflow**: Local development first via Docker Compose (`db`, `backend`, `vite`). PaaS deployment is the final Phase 1 milestone (`docs/project/ROADMAP.md` ID `010`).

## Local Quick Start (Docker Compose)

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Start local services:
   ```bash
   docker compose up --build
   ```
3. Endpoints (once `ROADMAP` ID `002`+ are implemented):
   - Django backend: `http://localhost:8000`
   - Vite HMR dev server: `http://localhost:5173`
   - Health check: `http://localhost:8000/api/v1/health/`

## Documentation & Rules
- Start here: [AGENTS.md](AGENTS.md) and [docs/project/STARTHERE.md](docs/project/STARTHERE.md)
- Roadmap: [docs/project/ROADMAP.md](docs/project/ROADMAP.md)
- Decisions: [docs/project/DECISIONS.md](docs/project/DECISIONS.md)
- Rules: `docs/project/rules/`
- Plans: `docs/project/plans/`

## Pre-Commit Checks
```bash
ruff check backend
pytest backend
cd frontend && npx tsc --noEmit && npm run build
```

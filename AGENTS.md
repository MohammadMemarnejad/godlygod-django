# AGENTS.md — godlygod Project Instructions

These instructions govern the **godlygod** workspace (greenfield Modular Monolith per SAD v1.0). Before starting work, read `base-rules.md` for general engineering discipline.

## Starting Any Task
1. Read `docs/project/STARTHERE.md` and `docs/project/ROADMAP.md`.
2. Pick the first `TODO` item whose dependencies are `DONE`, or continue an `IN_PROGRESS` plan.
3. Before modifying application code, create or update a plan in `docs/project/plans/` using the template in `docs/project/rules/templates.md`.
4. Inspect the actual target code and configuration in the repository. Docs are guides and do not replace reading the code.

If required code, config, or a local service is missing, do not guess behavior or fabricate results. Record the blocker in the plan and ask the user.

## Context & Token Management
- Do NOT load the entire SAD PDF (`سند معماری نرم_افزار (SAD) - پلتفرم وب GIS.pdf`) on every turn. Use the reference map in `docs/project/STARTHERE.md` to open only the relevant rule file.
- Load only the rule files under `docs/project/rules/` relevant to the current task.
- At the end of each plan, run only applicable checks from `docs/project/rules/definition-of-done.md` and relevant items from `docs/project/rules/forgotten-checklist.md`. For documentation-only or bootstrap plans that do not change application code, mark Build/runtime tests as `N/A` with reason—never report them as `PASS`.

## Source of Truth Hierarchy
1. Latest explicit user instruction.
2. User-approved decisions in `docs/project/DECISIONS.md` (not superseded).
3. Rules in `docs/project/rules/`.
4. Project SAD v1.0 (`سند معماری نرم_افزار (SAD) - پلتفرم وب GIS.pdf`).
5. Existing code, tests, and config in this repository (as evidence of implemented behavior).

If two sources conflict, do not silently choose one. Report the conflict, explain its impact, ask the user for a decision, and record approved deviations in `docs/project/DECISIONS.md`.

## Target Baseline
- Architecture: **Modular Monolith + Progressive Enhancement (Lightweight Islands)** — Python 3.12, Django 5.x, GeoDjango, PostgreSQL 16 + PostGIS 3.4, DRF + `drf-gis` + `drf-spectacular`, Vite 5, Vanilla TypeScript (strict, no `any`), Tailwind CSS (Logical Properties only), `django-vite`, lazy-loaded `Three.js`.
- Workflow priority: **Local development first** via Docker Compose (`db`, `backend`, `vite`). **PaaS deployment is the final Phase 1 milestone** (`ROADMAP` ID `010`).
- Do NOT touch or modify `akj-backend/` (separate reference directory).

## Finishing Any Task
After each completed step, update the plan checkboxes and `Progress`. Before closing an implementation plan, execute relevant checks in `docs/project/rules/definition-of-done.md`, record the closing report inside the plan, and update `docs/project/ROADMAP.md` (and `STARTHERE.md` if structure changed). Stay inside the plan scope; log newly discovered work in `ROADMAP.md`.

# Definition of Done (DoD)

> Paths are relative to repo root. General discipline: `base-rules.md`.
> Every applicable check must pass and be recorded in the plan's `## Closing Report`.

> **Docs-only / Bootstrap exception**: if no application code changed, record Build/runtime tests as **`N/A`** with a one-sentence reason—never report unexecuted checks as `PASS`.

## Mandatory Checks (in order)
1. **Backend lint**: `ruff check .` passes with zero errors.
2. **Backend tests**: `pytest` passes (models, `django-modeltranslation` `_fa`/`_en`, views, PRG, CSRF, 429 rate limiting, reserved slugs, PostGIS/GiST checks where applicable).
3. **Frontend typecheck**: `tsc --noEmit` passes with strict mode and zero `any`.
4. **Frontend build & isolation**: `npm run build` produces a valid `manifest.json`, respects bundle budgets (`capability.ts` ≤5 KB gz; base `main.ts` + CSS ≤50 KB gz), and contains **zero `three` leak** in `main.ts`.
5. **Local Smoke Test**: local app runs (`http://localhost:8000`), `GET /api/v1/health/` returns `200`, and routes added by this plan respond properly.
6. **New-change tests**: happy path, error path, denied access, invalid input, empty state, and boundary cases for code written in this plan.
7. **E2E / Browser check** (for UI/form plans): verify user flow in **both `/fa/` (RTL) and `/en/` (LTR)** across desktop and mobile viewports.
8. **Boundary check**: verify `apps.pages` and `apps.collaboration` do not import `apps.gis_data`, and no physical Tailwind classes (`ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`, `text-right`) were introduced.
9. **Docs sync**: plan updated (`Progress: 100%`, `Status: DONE`, closing report filled), `docs/project/ROADMAP.md` updated, and `STARTHERE.md` updated if layout changed.

## Additional Checks (apply when relevant)
- Security: CSRF, XSS (`json_script`), Rate Limit (`429`), upload format/size limits, no secrets in logs.
- Migrations: Expand-and-Contract, applies cleanly on empty PostGIS DB.
- OpenAPI sync: `api.generated.ts` regenerated when DRF serializers change.
- Accessibility: `prefers-reduced-motion` forces Tier 1, keyboard navigation, semantic HTML5.
- Performance: verify FCP/LCP/asset budgets (`frontend-and-3d.md`).
- Cleanup: stop background processes started by the agent and remove temp files.

## Closing Report Template (inside each `PLAN-NNN-*.md`)
```markdown
## Closing Report
- Lint (`ruff check .`): PASS | FAIL | N/A (reason)
- Backend tests (`pytest`): PASS (count) | FAIL | N/A (reason)
- Typecheck (`tsc --noEmit`): PASS | FAIL | N/A (reason)
- Build & bundle check (`npm run build`): PASS | FAIL | N/A (reason)
- Smoke test (local): PASS | FAIL | N/A (reason)
- New-change tests: PASS (count) | FAIL | N/A (reason)
- E2E / RTL-LTR check: PASS | FAIL | N/A (reason)
- Boundary & Logical CSS check: PASS | FAIL | N/A (reason)
- Additional checks run: ...
- Environment limitations: ...
- Cleanup status: ...
- Deviations / decisions: (link to DECISIONS.md or "None")
- New work added to ROADMAP: (list or "None")
```

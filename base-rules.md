# base-rules.md — General Engineering Rules

Reusable engineering discipline adapted for the **godlygod** workspace (backend + frontend). Project-specific architecture and stack rules live in `docs/project/rules/`.

## 1. Before Starting
1. Translate the request into expected outcome, allowed scope, and acceptance criteria. Separate behavior, consumers, and explicit constraints.
2. Read `AGENTS.md` and local rules relevant to the target files. Inspect repo structure, dependencies, execution path, and existing tests—do not rely on open tabs or folder names alone.
3. Load only docs and rules relevant to the request. Do not turn questions, planning, or reviews into code edits without explicit approval.
4. Resolve ambiguities that affect behavior, access, data, contracts, or safety using repo evidence; if unresolved, ask the user before editing. Do not guess contracts.
5. Follow this workflow order for any source change:
   `requirements & acceptance criteria → repo analysis → plan file → implementation → automated tests → live smoke/E2E → review & human sign-off`.
   Do not skip or reorder steps; report any step that cannot run with its reason.
6. Reply in the language the user writes in. Keep rule/plan files in English.
7. Be direct, precise, and technically critical. Skip fluff, praise, and unnecessary agreement.
8. Clearly distinguish facts, assumptions, proposals, and trade-offs. Do not hide risks, limits, or uncertainty.
9. Prefer concrete technical reasoning over generic advice. Keep responses concise.

## 2. Evidence & Conflicts
- Requirements state desired behavior; accepted decisions state approved design; code, tests, and config show implemented behavior. None replaces the others.
- Verify behavior from the real execution path and tests—not filenames or old notes alone.
- When requirements, decisions, code, tests, or docs conflict, report the conflicting sources, impact, and required decision. Never silently override one with another.
- If solving a problem requires an unusual approach or a heavy, token-expensive operation, explain why and ask the user first.
- Keep edits consistent with existing repository conventions unless they contradict approved architecture.

## 3. Architecture & Boundaries
1. Trace behavior end-to-end (input → processing → data → response) and identify affected consumers.
2. Assign clear ownership per module, data model, and contract. Follow **Modular Monolith** boundaries in `docs/project/rules/architecture.md` (do not force Clean Architecture layers, Event Sourcing, microservices, or extra abstractions unless approved).
3. Only edit the side (backend/frontend) authorized by the task scope. When changing a shared contract, keep backend and frontend aligned via Schema-First OpenAPI generation.
4. For UI changes, consider SEO, performance budgets, responsive desktop/mobile (Android & iOS) layout, and RTL/LTR mirroring. Report noticeable UI/performance impact before big changes.
5. Prefer standard, maintainable, scalable solutions that stay within the project's Modular Monolith and Phase 1 scope.

## 4. API & Data Contracts
Before modifying any API or data contract, compare current vs. proposed behavior across:
- HTTP method, route, inputs, validation;
- authentication, authorization, and resource ownership;
- response shape, status codes, and localized error format (`{code, message, details}`);
- absent vs. `null` vs. empty string/collection vs. default values;
- IDs, enums, dates/timezones, SRIDs (`EPSG:4326` / `EPSG:3857`), ordering, filtering, pagination;
- consumer compatibility.

Explain breaking changes (impact, consumers, migration/rollback plan) and obtain explicit approval before implementing.

## 5. Implementation Quality
- Read existing code and patterns before editing; make the smallest complete change that satisfies acceptance criteria. Avoid over-engineering.
- Touch only required files and behavior. No unrequested broad refactors or cleanup.
- Preserve existing contracts, access rules, strict typing, and conventions.
- Validate inputs at boundaries, return clear expected errors, and log unexpected errors. Never use empty `except`/`catch`, fake success fallbacks, or disable tests/linters to make checks pass.
- Reuse existing dependencies and tooling. Do not add new packages without clear need and approval.
- Never hardcode, log, or leak secrets, tokens, passwords, or S3 keys. Keep configuration in approved env vars/settings files.
- Comment only non-obvious logic, not restatements of code.

## 6. Data & Mutating Operations
1. Before changing schema, trace impact across models, `translation.py`, serializers, admin, API, and frontend types.
2. Only generate migrations when explicitly in task scope. Running destructive migrations, altering shared data, or irreversible operations requires explicit approval plus backup/rollback plan.
3. Do not perform slow external I/O inside database transactions.
4. Run live tests only against approved local/test environments and data. Never test against production.
5. Distinguish settings edits (`settings/*.py`, `.env.example`, PaaS env vars) clearly before modifying configuration.

## 7. Testing & Verification
- Map each acceptance criterion to at least one test verifying observable behavior through public interfaces (API output, rendered HTML/DOM, DB state).
- Cover relevant scenarios: happy path, error, denied access, invalid input, boundaries, empty state, duplicate submit (PRG), rate limit (429), concurrency. Mark irrelevant scenarios `N/A` with a one-sentence reason.
- Run commands from real repo config (`pyproject.toml`, `package.json`, CI, `AGENTS.md`); do not guess. Note explicitly when mocks/fakes replace real PostGIS/S3.
- After automated tests pass:
  - For API changes: run a live local smoke test against the running server.
  - For user-facing changes: run an E2E check in a real browser/client (both `/fa/` RTL and `/en/` LTR when relevant).
- Track PIDs for any background server started during verification; stop only those processes and clean up temp files afterward.
- Report four sections separately: executed commands & exit codes, tests not run, environment limitations, and cleanup status. Never claim unexecuted tests passed.

## 8. Review, Approval & Delivery
- Review final changes against acceptance criteria and contracts. Report exact file/line, trigger condition, impact, and evidence for any finding.
- Do not commit, push, merge, or deploy unless the user explicitly requests it.
- End with a concise summary: changed files/behavior, executed checks & results, cleanup, limitations, and open decisions. Wait for human approval.

## Completion Checklist
- [ ] Scope and acceptance criteria are clear and satisfied.
- [ ] Local rules and actual execution paths were checked.
- [ ] Facts, decisions, proposals, and docs are clearly separated.
- [ ] Backend, frontend, and contract impact were assessed.
- [ ] No existing contract was broken without approval.
- [ ] Changes stayed minimal; no secrets leaked or errors swallowed.
- [ ] Applicable tests ran (or skipped ones explicitly reported with reason).
- [ ] Spawned processes were stopped and temp files cleaned up.
- [ ] Final report makes no claim beyond evidence and performs no unapproved git/deploy action.

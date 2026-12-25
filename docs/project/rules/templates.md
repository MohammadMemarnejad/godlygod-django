# Templates — STARTHERE, ROADMAP, PLAN & DECISIONS

> Paths are relative to repo root. Keep status tokens uppercase and fixed for machine readability:
> `TODO` · `IN_PROGRESS` · `DONE` · `BLOCKED`

---

## 1) `docs/project/STARTHERE.md`
Keep short (~1–2 pages): project metadata, SAD-to-rule reference map, module summaries, out-of-scope list, target layout tree, and progress pointer. Update whenever structure changes.

---

## 2) `docs/project/ROADMAP.md`
```markdown
# ROADMAP — <project>
- Overall progress: 0%   (weighted average)
- Last updated: <YYYY-MM-DD>

| ID | Task | Depends on | Weight | Status | Progress | Plan |
|---|---|---|---:|---|---:|---|
| 000 | <task> | - | 5% | TODO | 0% | `docs/project/plans/PLAN-000-<name>.md` |

## Blocked
- <ID + reason>

## Notes
- <new findings requiring future work>
```
Rules: each task should be small and deliverable. Weights must sum to **100%**. Overall progress = `Σ(Weight × Progress) ÷ 100`. Copy each row's `Progress` from its plan file.

---

## 3) `docs/project/plans/PLAN-NNN-<name>.md`
```markdown
# PLAN-NNN: <Title>
- Status: IN_PROGRESS
- Progress: 0%
- Roadmap ID: <NNN>
- Created: <YYYY-MM-DD>

## Goal & Scope
<What is in scope / What is explicitly out of scope>

## References
- `docs/project/rules/<relevant-rule>.md`
- <actual repo files inspected>

## Steps
- [ ] 1. <Step> (weight: 25%)
- [ ] 2. <Step> (weight: 25%)
- [ ] 3. <Step> (weight: 25%)
- [ ] 4. <Step> (weight: 25%)

## Verification Plan
<Applicable checks from `docs/project/rules/definition-of-done.md` + task-specific tests>

## Risks / Open Questions
- <item>

## Closing Report
<Template from `docs/project/rules/definition-of-done.md`>
```
Progress rule: tick checkboxes and update `Progress` immediately after each step finishes (sum of checked weights). Closing a plan means `Progress: 100%`, `Status: DONE`, Closing Report completed, and `ROADMAP.md` updated.

---

## 4) `docs/project/DECISIONS.md`
```markdown
## D-NNN: <Title>
- Date: <YYYY-MM-DD>
- Context: <Problem or ambiguity>
- Standard approach: <Default alternative and why it was insufficient>
- Decision: <Approved choice>
- Alternatives: <Rejected options and trade-offs>
- Approved by user: yes
- Related plan: PLAN-NNN / SAD ADR-NNN
```

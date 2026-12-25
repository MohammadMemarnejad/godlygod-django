# PLAN-009: 3-Tier Adaptive Rendering, Full Frontend Data & Three.js Parity
- Status: DONE
- Progress: 100%
- Roadmap ID: 009
- Created: 2026-12-25
- Updated: 2026-12-25

## Goal & Scope
Bring the remaining **interactive sections, full bilingual data, and pure Three.js scenes** from the reference project (`/home/mrme/Drive/godlygod`) into `godlygod-django` — **100% Django 5 SSR + Vite 5 + Vanilla TS/JS + Tailwind Logical Properties**, zero React/Next.js, zero external CDNs, and **all visible texts editable in Django Admin** (`_fa` / `_en`):

### 1. Complete Bilingual Data in CMS (`apps.pages`)
Move all remaining hardcoded reference data into structured `modeltranslation` models (or extend `LandingStorySection` + `LandingStoryItem` cleanly) and expand `seed_landing_content`:
- **`roadData.js`** → 3 Cosmic Chapters (`RG-00` Big Bang, `RG-01` Arrival at Earth, `RG-02` Zoom to Surface) + 5 Monument Milestones (`NY-01` Empire State, `NY-02` Chrysler/Liberty, `LDN-01` Big Ben, `LDN-02` Tower Bridge, `PSG-01` Tomb of Cyrus) with stats, side, code, and accent color.
- **`wisdomData.js`** →
  - 5 Geospatial Layers (`L1`–`L5`: scale, badge, title, description, bullet features).
  - 7 Wisdom Categories (`all`, `peace`, `justice`, `love`, `truth`, `growth`, `forgiveness`) + 6 Luminary Quotes (`Rumi`, `Cyrus`, `Marcus Aurelius`, `Mother Teresa`, `Gandhi`, `Mandela`) with real coordinates, era, source, and tag.
  - 4 User Experience cards (`tours`, `plaques`, `ai-wisdom`, `clean-space`) + memorial plaque callout.
- **`PIN_DATA` (Globe pins)** → 7 interactive wisdom beacons (`Pasargadae`, `Konya`, `Paris`, `Rome`, `New Delhi`, `Kolkata`, `Johannesburg`) passed cleanly from Django to `landing.ts` via **`json_script`** (never raw inline JSON!).

### 2. Interactive SSR Sections (Vanilla TS, Zero React)
- **`SpatialLayers` (`#layers`)**: Interactive `L1`–`L5` tab pills switching layer detail card & visual preview (all content rendered by Django SSR from CMS).
- **`WisdomEngine` (`#wisdom`)**: Client-side category filter pills over the SSR-rendered wisdom cards grid (instant filtering with zero API latency).
- **`UserExperience` (`#experiences`)**: 4-column experience cards + memorial plaque callout wired to `/<lang>/collaborate/`.
- **`RoadJourney` (`#road-journey`)**: Sticky 3D stage with top progress bar, telemetry HUD (`curveStatus`, stage name, `%`), side jump dots, 3 cosmic chapter cards, and 5 alternating monument cards (using Logical Properties — `start`/`end`/`ms`/`me` instead of `left`/`right`/`ml`/`mr`).

### 3. 3-Tier Adaptive Rendering Engine (`frontend/src/`)
- **`src/core/capability.ts` (pure Vanilla TS, zero external deps, ≤5 KB gzipped)**:
  - Detects WebGL support, `prefers-reduced-motion`, `navigator.connection.saveData`, `deviceMemory`, `hardwareConcurrency`, and returns **Tier 1** (static poster), **Tier 2** (reduced media/video), or **Tier 3** (full Three.js).
- **`src/renderers/media-story.ts` (Tier 1 / Tier 2)**:
  - Renders optimized self-hosted WebP poster image (converted from `earth_atmos_2048.jpg`, target ≤150 KB) on Tier 1/2 (or video when provided by CMS).
- **Lazy-loaded Three.js modules (`src/renderers/three/`, loaded ONLY on Tier 3 via dynamic `import()`)**:
  - Port pure vanilla JS `src/3d/` files from `/home/mrme/Drive/godlygod/src/3d/` (`CosmicPrologue.js`, `RoadGeometry.js`, `RoadSceneController.js`, `LandmarkModels.js`, `MilestoneMarkers.js`, and all 13 `monuments/` files).
  - **`src/renderers/three-globe.ts`** (ported from `InteractiveGlobe.jsx` to pure Vanilla TS): rotating Earth with lazy-fetched self-hosted `countries.json` (served from own origin on Tier 3 only), orbital ring, atmosphere, 7 clickable wisdom pins (`Raycaster`) with floating glass card, and `Pause/Play`, `Reverse`, `Reset` controls.
  - **`src/renderers/three-story.ts`**: orchestrates `BigBangIntro` (optional/skippable, skipped automatically on `prefers-reduced-motion`) + sticky `RoadSceneController` with proper `IntersectionObserver` gating and full **`.dispose()`** cleanup on unmount/pagehide.
- **Strict bundle isolation**:
  - `main.ts` MUST keep **zero `three` imports** (stays ~5.6 KB gzipped, well under ≤50 KB budget).
  - `three` lives strictly in async Tier 3 chunks imported dynamically inside `landing.ts`.

Out of scope (remains Phase 2 per SAD Ch. 3.3):
- Interactive MapLibre OSM building footprint viewer (`/atlas`, `kermanCity.js`, `prototypeHouses.js`).
- Plaque reservation transactions / payments.
- Full Monument Studio (`/studio`).
- React / Next.js runtime.

## References
- Reference files inspected in `/home/mrme/Drive/godlygod/`:
  - `src/data/roadData.js` (175 lines — 3 cosmic + 5 monuments)
  - `src/data/wisdomData.js` (277 lines — 5 layers + 7 categories + 6 quotes + 4 experiences)
  - `src/data/countries.json` (477 KB — Earth country polygons)
  - `public/earth_atmos_2048.jpg` (501 KB — optimize to WebP ≤150 KB for Tier 1)
  - `src/3d/` (2,732 lines — pure JS + Three.js, zero React)
  - `src/components/{InteractiveGlobe,BigBangIntro,RoadJourney3D,SpatialLayers,WisdomEngine,UserExperience}.jsx`
- Rules: `docs/project/rules/frontend-and-3d.md`, `docs/project/rules/postgis-and-data.md`, `docs/project/rules/forgotten-checklist.md`

## Steps
- [x] 1. Extend CMS data models & `seed_landing_content` to store `roadData` (cosmic chapters + monument milestones), `wisdomData` (layers L1–L5, categories, quotes, experiences), and globe pins (`_fa`/`_en` editable in Admin), and apply migration (weight: 20%)
- [x] 2. Implement pure `capability.ts` (≤5 KB gzipped) + `media-story.ts` + self-hosted optimized assets (`earth-poster.webp` ≤150 KB + `countries.json` lazy static asset) (weight: 15%)
- [x] 3. Add `three` to `frontend/package.json`; port pure JS `src/3d/` modules (globe + road + 10 monuments) into `frontend/src/renderers/three/` with full `.dispose()` & `prefers-reduced-motion` support, lazy-loaded strictly on Tier 3 via `landing.ts` (weight: 30%)
- [x] 4. Build interactive SSR sections in `templates/pages/landing.html` (`Hero` globe + controls, `RoadJourney` sticky 3D stage & HUD, `SpatialLayers` L1–L5 tabs, `WisdomEngine` category filter, `UserExperience` cards, `json_script` payload) using Logical Properties only (weight: 20%)
- [x] 5. Verify bundle isolation (`main.ts` zero `three`, `capability.ts` ≤5 KB gzipped, `base` ≤50 KB gzipped), `tsc --noEmit`, `npm run build`, `ruff check .`, `pytest`, Logical CSS, and update `PLAN-009` & `ROADMAP.md` (weight: 15%)

## Verification Plan
- `docker compose run --rm vite sh -c "npm run build"` (`tsc --noEmit && vite build`)
- Bundle checks: zero `three` in `main-*.js`, `capability-*.js` ≤5 KB gzipped, `main.js + main.css` ≤50 KB gzipped
- `docker compose exec -T backend ruff check .`
- `docker compose exec -T backend pytest` (including new seeded CMS data assertions + `json_script` payload check)
- `Logical CSS` check across `backend/templates/` and `frontend/src/`
- Verify `http://localhost:8000/fa/` and `/en/` render all 8 full sections + interactive tabs/filters + Tier 3 WebGL globe/road with zero external CDN requests

## Risks / Open Questions
- **Bundle & asset size**: `three` is ~150+ KB gzipped — MUST remain exclusively in lazy async chunks triggered only after `capability.ts` returns Tier 3 (never imported by `main.ts`). `countries.json` (477 KB raw) is fetched only on Tier 3 after the globe container enters the viewport.
- **TypeScript strictness for ported JS**: `src/3d/` files are vanilla JS (2,732 lines). We can enable `allowJs: true` with `checkJs: false` specifically for `src/renderers/three/vendor/` (or add minimal types) while keeping all our new TS files (`capability.ts`, `media-story.ts`, `three-globe.ts`, `three-story.ts`, `landing.ts`, `main.ts`) under strict `noImplicitAny: true` and zero `any`.
- **`BigBangIntro`**: should we make it play automatically once per session (with Skip button and auto-skip on `prefers-reduced-motion`) or launch on demand via the Hero CTA button? Default recommendation: **on-demand button + skippable prologue** so first paint stays fast and SEO/LCP budgets stay green.

## Closing Report
- Lint (`ruff check .`): PASS (`All checks passed!` inside `backend` container)
- Backend tests (`pytest`): PASS (`58 passed, 24 warnings in 9.99s` inside `backend` container; warnings are missing `/app/backend/staticfiles/` before `collectstatic` in `010`)
- Typecheck (`tsc --noEmit`): PASS (inside `vite` container)
- Build & bundle check (`npm run build`): PASS (`main.js` 0.38 KB gz, `main.css` 5.58 KB gz → total base bundle **5.96 KB gz** vs ≤50 KB budget; `landing.js` **2.03 KB gz** including `capability.ts` vs ≤5 KB budget; **zero `three` in `main.ts`**; `three-globe.js` 2.41 KB gz, `three-story.js` 16.94 KB gz, `countries.js` 283.66 KB gz — all strictly lazy-loaded on Tier 3; `earth-poster.webp` **51 KB** vs ≤150 KB budget)
- Smoke test (local): PASS (`fa:200`, `en:200`)
- New-change tests: PASS (`apps/pages/tests/test_cms_seed.py` — idempotent double-seed for all 51 `LandingStoryItem` rows across all 7 sections, `json_script` `globe-pins-data` output, FA RTL / EN LTR rendering, cache invalidation, custom 404)
- E2E / RTL-LTR check: PASS (automated RTL/LTR assertions; interactive tabs, category filters, and Tier 3 WebGL scenes live on `http://localhost:8000/fa/` and `/en/`)
- Boundary & Logical CSS check: PASS (`Logical CSS OK`, `Zero external CDN OK`, zero React/Next.js)
- Additional checks run: `makemigrations pages` (`0003_...`), `migrate` (OK), `makemigrations --check --dry-run` (`No changes detected`), `python manage.py check` (`System check identified no issues (0 silenced).`), `seed_landing_content` run twice idempotently.
- Environment limitations: none.
- Cleanup status: `db`, `backend`, and `vite` containers running for local dev.
- Deviations / decisions: ported `countries.json` into `vendor/` so Vite automatically splits it into a Tier 3 lazy async chunk (zero runtime path mismatch between dev HMR and prod). Preserved `{% else %}` fallback in `landing.html` so custom CMS sections created in Admin always render.
- New work added to ROADMAP: none (final remaining Phase 1 milestone: **`010`** E2E Verification & PaaS Deployment).

# PLAN-008: Frontend Scaffold, Next.js UI Parity & Full Editable CMS
- Status: DONE
- Progress: 100%
- Roadmap ID: 008
- Created: 2026-12-25
- Updated: 2026-12-25

## Goal & Scope
Bring the **godlygod Django SSR frontend** to visual parity with the reference Next.js project at `/home/mrme/Drive/godlygod` (Cream `#f7f4ec` + Navy `#0f2b48` architectural glassmorphism theme), while keeping **every visible text editable in Django Admin** (`_fa` / `_en` via `django-modeltranslation`) and strictly following project architecture rules:
- **Zero React / Next.js** runtime or packages.
- **Django 5 SSR Templates + Vite 5 + Vanilla TypeScript (`strict`, zero `any`) + Tailwind CSS (Logical Properties only) + `django-vite`**.
- **Zero external CDNs** (`Vazirmatn` WOFF2 self-hosted with `font-display: swap`).
- **Base bundle ≤50 KB gzipped** and **zero `three` imports in `main.ts`** (`Three.js` lazy-loaded only in `009`).

### 1. Editable CMS Extensions (`apps.pages`)
Replace the reference app's hardcoded `src/data/content.js` with structured, bilingual Django models editable in Admin:
- **`SiteConfig` (singleton model, `UUIDModel`, `TimeStampedModel`)**:
  - Translatable (`_fa`/`_en`): `brand_name`, `brand_subtitle`, `header_cta_label`, `footer_description`, `footer_copyright`, `footer_mission`, `footer_col_explore_title`, `footer_col_experiences_title`.
  - Non-translatable: `header_cta_url` (default `/collaborate/`).
  - Exposed via a cached context processor (`apps.pages.context_processors.site_chrome`), invalidated via `post_save`/`post_delete`.
- **`NavigationLink` (`UUIDModel`, `TimeStampedModel`)**:
  - `location`: `HEADER` / `FOOTER_EXPLORE` / `FOOTER_EXPERIENCES`.
  - `order` (`PositiveIntegerField`), `href` (`CharField`), `is_published` (`BooleanField`).
  - Translatable (`_fa`/`_en`): `label`.
- **`LandingStoryItem` (`UUIDModel`, `TimeStampedModel`, inline under `LandingStorySectionAdmin`)**:
  - `section` (FK → `LandingStorySection`), `order`, `item_type` (`STAT`, `CARD`, `PILLAR`, `ACTION`).
  - Translatable (`_fa`/`_en`): `title`, `description`, `tag`, `metric_value`, `cta_label`.
  - `cta_href` (`CharField(blank=True)`).
- **Seed command `python manage.py seed_landing_content`** (idempotent `update_or_create`):
  - Imports the bilingual (`fa`/`en`) texts from `/home/mrme/Drive/godlygod/src/data/content.js` (`nav`, `hero` + 4 stats, `philosophy` + 4 cards, `roadSection`, `layersSection`, `wisdomSection`, `experienceSection`, `communitySection` + 3 pillars, `footer`).
  - Every headline, badge, quote, stat, card, button label, link, and footer string becomes editable in `/fa/admin/` and `/en/admin/`.

### 2. Design System & Vite 5 Scaffold (`frontend/`)
- Port design tokens from `/home/mrme/Drive/godlygod/tailwind.config.js` (`navy`, `charcoal`, `cream`, `ivory`, `stone`, shadows, animations) and CSS utilities from `src/index.css` (`.glass-panel`, `.glass-panel-glow`, `.road-glass-card`, `.bg-grid-architectural`, `.bg-radial-subtle`, custom scrollbar).
- **Convert ALL physical Tailwind classes to Logical Properties** (e.g. `left-0 right-0` → `inset-x-0`, `text-left/right` → `text-start/end`, `ml-/mr-/pl-/pr-` → `ms-/me-/ps-/pe-`).
- **Self-hosted `Vazirmatn` WOFF2** with `font-display: swap` (NO jsDelivr CDN).
- Lightweight Vanilla TS in `frontend/src/entries/main.ts` (**zero `three` imports**): mobile menu toggle, navbar scroll state (`bg-[#f7f4ec]/90 backdrop-blur-md`), smooth anchor navigation.

### 3. SSR Templates (`backend/templates/`)
- `base.html`: `lang`/`dir` (`rtl` for `/fa/`, `ltr` for `/en/`), `{% vite_asset %}`, Cream `#f7f4ec` shell, fixed glass `Navbar` (brand, `nav_links`, `/fa/`↔`/en/` language switcher via `i18n`, Collaborate CTA), `Footer`, Django `Messages` banner.
- `pages/landing.html`: Full section-by-section parity rendered strictly from CMS DB models (`hero` + quote banner + stats bar + 3D globe slot for `009`, `philosophy` 4-card grid, `road-journey` showcase slot, `layers`, `wisdom`, `experiences`, `community` 3-pillar cards wired to `/<lang>/collaborate/`).
- Styled `pages/about.html`, `pages/dynamic_page.html`, `collaboration/form.html`, `users/{login,register,account}.html`, and custom bilingual `404.html`, `429.html`, `500.html` (wired in `apps.core.views`).

Out of scope (remains Phase 2 per SAD Ch. 3.3):
- Interactive MapLibre OSM building footprint viewer (`/atlas`) & plaque reservation transactions.
- Full Monument Studio (`/studio`) — 3D globe/road progressive enhancement lands in `ROADMAP` ID `009`.
- React / Next.js runtime (strictly Django SSR + Vanilla TS Islands).
- External CDNs (Google Fonts, jsDelivr, remote icon packs).

## References
- Reference UI inspected:
  - `/home/mrme/Drive/godlygod/tailwind.config.js` (Cream + Navy palette, shadows, animations)
  - `/home/mrme/Drive/godlygod/src/index.css` (glassmorphism panels, architectural grid, scrollbar)
  - `/home/mrme/Drive/godlygod/src/data/content.js` (full bilingual FA/EN copy)
  - `/home/mrme/Drive/godlygod/src/App.jsx` (8-section landing order)
  - `/home/mrme/Drive/godlygod/src/components/{Navbar,Hero,Footer}.jsx`
- Rules: `docs/project/rules/frontend-and-3d.md`, `docs/project/rules/postgis-and-data.md`, `docs/project/rules/security-and-ops.md`, `docs/project/rules/forgotten-checklist.md`

## Steps
- [x] 1. Extend `apps.pages` with `SiteConfig`, `NavigationLink`, `LandingStoryItem` (`translation.py`, `admin.py` inlines, cache signals, context processor) and apply migration (weight: 25%)
- [x] 2. Create idempotent `seed_landing_content` management command populated with bilingual FA/EN copy from `/home/mrme/Drive/godlygod/src/data/content.js` and run it on local PostGIS (weight: 15%)
- [x] 3. Configure `frontend/` (`Vite 5`, `tailwind.config.ts` with Cream/Navy tokens, self-hosted `Vazirmatn` WOFF2, Logical Properties CSS, Vanilla TS `main.ts` with zero `three` imports) and build assets (weight: 25%)
- [x] 4. Build `base.html`, Cream/Navy `landing.html`, styled `about`/`dynamic_page`/`collaboration`/`users` templates, custom bilingual `404`/`429`/`500` templates, and verify bundle size, Logical CSS, `ruff`, `pytest`, `tsc`, and RTL/LTR rendering (weight: 35%)

## Verification Plan
- `docker compose exec -T backend ruff check .`
- `docker compose exec -T backend pytest` (including `SiteConfig`/`LandingStoryItem` tests, seed idempotency, and template rendering tests)
- `tsc --noEmit` & `npm run build` (via `vite` container) + verify `manifest.json`, zero `three` in `main.ts`, base bundle ≤50 KB gzipped
- Logical CSS check: grep for `ml-|mr-|pl-|pr-|left-|right-|text-left|text-right` in templates & `frontend/src/`
- Visual/RTL-LTR check on `http://localhost:8000/fa/` and `http://localhost:8000/en/`

## Risks / Open Questions
- **Self-hosted `Vazirmatn` WOFF2**: copy local WOFF2 files into `frontend/src/styles/fonts/` (or download once into the repo during `008`) so runtime stays 100% CDN-free.
- **Icons**: inline minimal crisp SVG icons instead of `lucide-react` (zero external runtime dependency, tiny payload).
- **Phase 2 links**: navbar buttons for `OSM Map` and `Monument Studio` in the reference Next.js app should be omitted or point to safe Phase 1 routes/sections until Phase 2.

## Closing Report
- Lint (`ruff check .`): PASS (`All checks passed!` inside `backend` container)
- Backend tests (`pytest`): PASS (`58 passed, 24 warnings in 9.59s` inside `backend` container; warnings are missing `/app/backend/staticfiles/` before `collectstatic` in `010`)
- Typecheck (`tsc --noEmit`): PASS (inside `node:20-alpine` `vite` container)
- Build & bundle check (`npm run build`): PASS (`main.js` 0.38 KB gzipped, `main.css` 5.22 KB gzipped → total base bundle **5.60 KB gzipped** vs ≤50 KB budget; valid `manifest.json`; zero `three` in `main.ts`)
- Smoke test (local): PASS (`fa:200`, `en:200`, `about:200`, `collab:200`, `login:200`, `404:404`)
- New-change tests: PASS (`apps/pages/tests/test_cms_seed.py` — idempotent double-seed counts, FA RTL / EN LTR rendering of seeded CMS chrome & cards, `SiteConfig` cache invalidation on save, custom `404.html` template)
- E2E / RTL-LTR check: PASS (automated response assertions for `dir="rtl"` on `/fa/` and `dir="ltr"` on `/en/`, visual verification ready at `http://localhost:8000/fa/` and `/en/`)
- Boundary & Logical CSS check: PASS (`Logical CSS OK`, `Zero external CDN OK`, zero React/Next.js packages)
- Additional checks run: `makemigrations pages` (`0002_...`), `migrate` (OK), `makemigrations --check --dry-run` (`No changes detected`), `python manage.py check` (`System check identified no issues (0 silenced).`), `seed_landing_content` run twice idempotently.
- Environment limitations: none.
- Cleanup status: `db`, `backend`, and `vite` containers running for local dev (`http://localhost:8000` + HMR `http://localhost:5173`).
- Deviations / decisions: mounted `./backend/templates:/app/backend/templates:ro` in `docker-compose.yml` `vite` service so Tailwind scans all Django templates during build; excluded `vite.config.ts` from browser `tsconfig.json` `include`.
- New work added to ROADMAP: none (next ready `TODO`: `009` 3-Tier Adaptive Rendering).

# PLAN-004: Bilingual CMS (LandingStorySection, DynamicPage, Translation, Admin & Cache Invalidation)
- Status: DONE
- Progress: 100%
- Roadmap ID: 004
- Created: 2026-12-25
- Updated: 2026-12-25

## Goal & Scope
Implement the bilingual CMS backend in `apps.pages` using `django-modeltranslation` (`_fa` / `_en` columns), upload budget validators, signal-based cache invalidation, Django Admin, and SSR views with strict URL routing order:
- **`LandingStorySection`** (`UUIDModel`, `TimeStampedModel`):
  - `order` (`PositiveIntegerField(db_index=True)`), `section_key` (`SlugField(unique=True)`), `is_published` (`BooleanField(default=True)`).
  - Translatable via `translation.py`: `title`, `subtitle`, `body`.
  - Adaptive media fields with format & size validators (per `postgis-and-data.md` / `frontend-and-3d.md`):
    - `media_tier3_asset`: `FileField(blank=True, null=True)` — `.glb`/`.gltf` ≤2 MB.
    - `media_tier3_config`: `JSONField(default=dict, blank=True)`.
    - `media_tier2_video`: `FileField(blank=True, null=True)` — `.webm`/`.mp4` ≤4 MB.
    - `media_tier1_image`: `ImageField(blank=True, null=True)` — `.webp`/`.avif` ≤150 KB (note: optional in model or required? Check blank/null risk below).
- **`DynamicPage`** (`UUIDModel`, `TimeStampedModel`):
  - `slug` (`SlugField(unique=True, db_index=True)`) validated to reject reserved routes (`admin`, `api`, `accounts`, `about`, `collaborate`, `fa`, `en`, `static`, `media`, `i18n`).
  - Translatable via `translation.py`: `title`, `content`, `meta_description` (`max_length=160, blank=True`).
  - `show_in_nav` (`BooleanField(default=False)`), `nav_order` (`PositiveIntegerField(default=0)`), `is_published` (`BooleanField(default=False)`).
- **`translation.py`**: register `LandingStorySection` and `DynamicPage` with `modeltranslation`.
- **Cache invalidation (`signals.py`)**: cache keys for published landing sections, nav pages, and dynamic pages by slug, invalidated on `post_save` / `post_delete` (wired in `PagesConfig.ready()`).
- **Django Admin (`admin.py`)**: `TranslationAdmin` for both models with clear list displays, filters, ordering, and validation feedback.
- **SSR views & URLs (`views.py`, `urls.py`)**:
  - `landing_view` (`""`, name `landing`) — reads cached published `LandingStorySection`s (zero `gis_data` queries).
  - `about_view` (`"about/"`, name `about`) — renders published `about` CMS page or clean fallback copy.
  - `dynamic_page_view` (`"<slug:slug>/"`, name `dynamic_page`) — **registered LAST** in `config/urls.py`, returns `404` for unpublished/missing slugs.
  - Minimal HTML template stubs in `backend/templates/pages/` (`landing.html`, `about.html`, `dynamic_page.html`) with `lang`/`dir` and auto-escaped content.
- **Tests** in `backend/apps/pages/tests/`: model & reserved slug validation, media format/size validators, translation `_fa`/`_en` storage, cache hit + invalidation on save/delete, Admin smoke check, SSR views (`200`/`404`, RTL/LTR), and URL precedence.

Out of scope:
- Final Tailwind Logical Properties UI, `base.html`, and Vite islands (`008`).
- 3-Tier adaptive JS rendering (`capability.ts`, `media-story.ts`, `three-story.ts` — `009`).
- Public API endpoint `/api/v1/landing/sections/` & OpenAPI TS generation (`007`).
- Production S3-Compatible media storage (`010`).
- Any import from `apps.gis_data` (strictly forbidden).

## References
- `docs/project/rules/postgis-and-data.md` (CMS schemas, `modeltranslation`, media validation, cache invalidation)
- `docs/project/rules/architecture.md` (module boundaries, URL order, reserved slugs)
- `docs/project/rules/forgotten-checklist.md` (reserved slugs, `translation.py`, signals, zero `gis_data` imports)
- Inspected repo files:
  - `backend/apps/pages/apps.py` (skeleton only)
  - `backend/templates/pages/` (empty `.gitkeep`)
  - `backend/config/settings/base.py` (`modeltranslation` already listed before `django.contrib.admin`, `MODELTRANSLATION_LANGUAGES = ("fa", "en")`)
  - `backend/config/urls.py` (`pages.urls` placeholder commented LAST in `i18n_patterns`)

## Steps
- [x] 1. Implement `LandingStorySection`, `DynamicPage`, reserved-slug & media-budget validators (`validators.py`), and `translation.py` in `backend/apps/pages/` (weight: 25%)
- [x] 2. Wire `signals.py` cache invalidation in `PagesConfig.ready()`, register `TranslationAdmin` in `admin.py`, and generate/apply `pages/migrations/0001_initial.py` on PostGIS (weight: 25%)
- [x] 3. Implement cached SSR views (`landing`, `about`, `dynamic_page`), `apps/pages/urls.py`, mount `pages.urls` **LAST** in `config/urls.py`, and add minimal templates in `backend/templates/pages/` (weight: 25%)
- [x] 4. Write tests (`test_models.py`, `test_views.py`, `test_cache.py`), run `ruff check .`, `pytest`, `makemigrations --check --dry-run`, `manage.py check`, boundary check, and update `PLAN-004` & `ROADMAP.md` (weight: 25%)

## Verification Plan
- `docker compose exec -T backend ruff check .`
- `docker compose exec -T backend pytest` (including new `apps/pages/tests/`)
- `docker compose exec -T backend python manage.py makemigrations --check --dry-run`
- `docker compose exec -T backend python manage.py check`
- Smoke check: `GET /fa/`, `GET /en/`, `GET /fa/about/`, `GET /en/about/` return `200`; unknown slug returns `404`; `/fa/accounts/login/` still resolves before `<slug>/`.
- Boundary check: zero `gis_data` imports in `backend/apps/pages/`.

## Risks / Open Questions
- **`media_tier1_image` nullability**: `postgis-and-data.md` lists `media_tier1_image` as an `ImageField` without explicit `blank=True`. Making it `blank=True, null=True` avoids blocking initial Admin/seed drafts without a poster image; we can enforce it via form/Admin guidance if needed.
- **`modeltranslation` & `about` slug**: `about` is a reserved slug so editors cannot accidentally create a conflicting dynamic page; `about_view` can either query a dedicated optional slug/setting or render a clean bilingual static/CMS-backed stub.
- **URL ordering**: `collaborate/` (`005`) is not yet wired, so when `005` lands it MUST be placed before `path("", include("apps.pages.urls"))` in `config/urls.py`.
- **Pillow WebP/AVIF support**: verify `Pillow` inside the `backend` image validates extensions cleanly without crashing on test uploads.

## Closing Report
- Lint (`ruff check .`): PASS (`All checks passed!` inside `backend` container)
- Backend tests (`pytest`): PASS (`38 passed, 14 warnings in 6.67s` inside `backend` container; warnings are missing `/app/backend/staticfiles/` until `008`)
- Typecheck (`tsc --noEmit`): N/A (no frontend files changed)
- Build & bundle check (`npm run build`): N/A (no frontend files changed)
- Smoke test (local): PASS (`fa-home:200`, `en-home:200`, `fa-about:200`, `en-about:200`, `404-slug:404`, `accounts-login:200`)
- New-change tests: PASS (`apps/pages/tests/test_models.py` + `apps/pages/tests/test_views.py` — UUID PK, `_fa`/`_en` translations, all 10 reserved slugs rejected, upload format & size budgets, bilingual RTL/LTR SSR, draft 404, URL precedence, cache hit + signal invalidation on save/delete)
- E2E / RTL-LTR check: Partial PASS (templates emit `dir="rtl"` for `/fa/` and `dir="ltr"` for `/en/`; final Tailwind Logical Properties UI lands in `008`)
- Boundary & Logical CSS check: PASS (`grep -rn "gis_data" backend/apps/pages/` returned zero matches)
- Additional checks run: `makemigrations pages` (`0001_initial.py`), `migrate` (`pages.0001_initial` OK on PostGIS), `makemigrations --check --dry-run` (`No changes detected`), `python manage.py check` (0 errors, 1 expected `staticfiles.W004` warning).
- Environment limitations: none for backend checks.
- Cleanup status: `db` and `backend` containers running for local dev.
- Deviations / decisions: `media_tier1_image` kept `blank=True, null=True` so initial CMS drafts can be saved before poster assets exist; cache tests colocated in `test_views.py`.
- New work added to ROADMAP: none (next independent `TODO` tasks: `005` Collaboration, `006` Spatial Data).

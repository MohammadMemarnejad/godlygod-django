# Forgotten Checklist — Easy-to-Miss Items

> Review relevant items before closing each plan and note any issues in the plan.

## Module & Architecture Boundaries
- [ ] `apps.pages` and `apps.collaboration` have zero imports from `apps.gis_data`.
- [ ] Dynamic catch-all route (`/<slug>/`) is registered **LAST** in `urls.py`.
- [ ] `DynamicPage.slug` rejects reserved routes (`admin`, `api`, `accounts`, `about`, `collaborate`, `fa`, `en`, `static`, `media`, `i18n`).
- [ ] No heavy spatial queries or GeoJSON injected into Django template context.
- [ ] No Phase 2 / out-of-scope features slipped in (OAuth, payments, SMS, full map, business onboarding, JWT).

## PostGIS, Models & i18n
- [ ] Models inherit `UUIDModel` and `TimeStampedModel` from `apps.core`.
- [ ] Geometries stored in `EPSG:4326`; metric calculations use `ST_Transform(..., 3857)` or `Geography`.
- [ ] `SpatialFeature` has explicit `GiST` (`gist_geometry_ops_2d`) on `geom` and B-tree `(layer, created_at)`.
- [ ] All editable CMS text fields registered in `translation.py` (`_fa` / `_en` columns).
- [ ] Static UI strings, buttons, and form errors wrapped in `{% trans %}` / `gettext_lazy` and compiled in `locale/`.
- [ ] CMS cache invalidation wired on `post_save` / `post_delete`.
- [ ] Migrations are Expand-and-Contract and tested on an empty PostGIS DB.

## Frontend, 3D & Accessibility
- [ ] Zero `three` import in `frontend/src/entries/main.ts` (verified in build output).
- [ ] `capability.ts` has zero external deps and is ≤5 KB gzipped.
- [ ] Base bundle (`main.ts` + CSS) is ≤50 KB gzipped.
- [ ] `three-story.ts` calls `.dispose()` on all `Geometry`, `Material`, and `Texture` on unmount/scene change.
- [ ] `prefers-reduced-motion` and `saveData` fall back to Tier 1.
- [ ] Zero physical Tailwind classes (`ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`, `text-right`).
- [ ] `base.html` sets `lang` and `dir` (`rtl`/`ltr`) correctly for `/fa/` and `/en/`.
- [ ] Zero external CDNs, Google Fonts, or remote scripts/icons; `Vazirmatn` WOFF2 uses `font-display: swap`.
- [ ] JS config passed via `json_script` only (no raw inline JSON).
- [ ] Zero `any` in TypeScript; `api.generated.ts` in sync with OpenAPI schema.
- [ ] Asset budgets respected: `.glb` ≤2 MB, video ≤4 MB, image ≤150 KB.

## Security, Forms & Ops
- [ ] `{% csrf_token %}` on every web form; `X-CSRFToken` on every mutating API request.
- [ ] Public forms (`collaborate`, `accounts`) use `django-ratelimit` (returning HTTP 429) and PRG.
- [ ] Upload format/size validated in Admin (`glb`, `WebM`/`MP4`, `WebP`/`AVIF`).
- [ ] Structured JSON logging emits no passwords, tokens, S3 keys, or secrets.
- [ ] `/api/v1/health/` verifies both PostgreSQL and `PostGIS_Version()`.
- [ ] Custom bilingual `404`, `429`, and `500` templates exist.
- [ ] No real `.env` secrets committed; `akj-backend/` remains untouched and excluded.
- [ ] Before PaaS deploy (Step `010`): `migrate --noinput`, `collectstatic`, `WhiteNoise`, internal S3 versioning, daily `pg_dump`/backup, HTTPS cookie flags.

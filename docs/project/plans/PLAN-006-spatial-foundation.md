# PLAN-006: Spatial Data Foundation (`apps.gis_data` — PostGIS `EPSG:4326` & `GiST`)
- Status: DONE
- Progress: 100%
- Roadmap ID: 006
- Created: 2026-12-25
- Updated: 2026-12-25

## Goal & Scope
Build the Phase 1 PostGIS spatial data foundation inside `apps.gis_data` with **no SSR template injection** and **no public GIS map endpoints** (those belong to Phase 2):
- **`SpatialLayer` model** (`UUIDModel`, `TimeStampedModel`):
  - Translatable via `translation.py`: `name` (`CharField(max_length=150)`), `description` (`TextField(blank=True, default="")`).
  - `layer_type`: `CharField` choices (`POINT`, `LINESTRING`, `POLYGON`, `MULTIPOLYGON`).
  - `is_public`: `BooleanField(default=False, db_index=True)`.
  - `created_by`: `ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="spatial_layers")`.
- **`SpatialFeature` model** (`UUIDModel`, `TimeStampedModel`):
  - `layer`: `ForeignKey(SpatialLayer, on_delete=models.CASCADE, related_name="features")`.
  - Translatable via `translation.py`: `name` (`CharField(max_length=200, blank=True, default="")`).
  - `properties`: `JSONField(default=dict, blank=True)`.
  - `geom`: `GeometryField(srid=4326, spatial_index=False)` — stored in WGS 84 (`EPSG:4326`).
  - Explicit indexes in `Meta.indexes`:
    - `GistIndex(fields=["geom"], name="spatial_feat_geom_gist", opclasses=["gist_geometry_ops_2d"])` (note: explicit GiST index; verify compatibility with PostGIS 3.4 during migration).
    - Composite B-tree `models.Index(fields=["layer", "created_at"], name="spatial_feat_layer_created_idx")`.
- **`translation.py`**: register `SpatialLayer` (`name`, `description`) and `SpatialFeature` (`name`) with `django-modeltranslation`.
- **Django Admin (`admin.py`)**: register `SpatialLayer` (`TranslationAdmin`) and `SpatialFeature` (`TranslationAdmin` + GeoDjango admin widget) for internal staff inspection/management without external map CDNs.
- **Migration**: generate and apply `apps/gis_data/migrations/0001_initial.py` on local PostGIS 3.4 and verify `pg_indexes` contains both `GiST` and composite B-tree indexes.
- **Tests** in `backend/apps/gis_data/tests/test_models.py`:
  - UUID PKs, `_fa`/`_en` translations, FK relationship (`created_by` → `CustomUser`, `layer` → `SpatialLayer`).
  - Geometry stored in `EPSG:4326` and metric calculation via `ST_Transform(..., 3857)` / PostGIS.
  - Real `pg_indexes` check verifying `spatial_feat_geom_gist` (`USING gist`) and `spatial_feat_layer_created_idx` (`USING btree`).
  - Boundary check confirming zero imports from `apps.gis_data` in `apps.pages` or `apps.collaboration`.

Out of scope:
- Public `/api/v1/gis/layers/` or `/api/v1/gis/features/` endpoints (Phase 2).
- Interactive GIS map, editing UI, or Raycasting (Phase 2).
- Any import from `apps.gis_data` in `apps.pages` or `apps.collaboration` (strictly forbidden).
- External map tile/CDN dependencies in Django Admin.

## References
- `docs/project/rules/postgis-and-data.md` (`SpatialLayer`, `SpatialFeature`, `EPSG:4326`, `ST_Transform(..., 3857)`, `GiST` + B-tree indexes)
- `docs/project/rules/architecture.md` (strict module boundaries, no SSR spatial injection)
- `docs/project/rules/forgotten-checklist.md` (UUID/TimeStamped, `EPSG:4326`, `gist_geometry_ops_2d`, `(layer, created_at)`)
- Inspected repo files:
  - `backend/apps/gis_data/apps.py` (skeleton only)
  - `backend/apps/core/models.py` (`UUIDModel`, `TimeStampedModel`)
  - `backend/config/settings/base.py` (`django.contrib.gis` and `postgis` engine already configured)

## Steps
- [x] 1. Implement `SpatialLayer`, `SpatialFeature` (`EPSG:4326`, explicit `GiST` + composite B-tree indexes) in `models.py`, `translation.py`, and `admin.py` (weight: 30%)
- [x] 2. Generate and apply `gis_data/migrations/0001_initial.py` on PostGIS (verify clean schema & index creation) (weight: 25%)
- [x] 3. Write `backend/apps/gis_data/tests/test_models.py` (UUID, translations, `EPSG:4326`, `ST_Transform(..., 3857)`, `pg_indexes` GiST/B-tree verification) (weight: 25%)
- [x] 4. Run `ruff check .`, `pytest`, `makemigrations --check --dry-run`, `manage.py check`, boundary check, and update `PLAN-006` & `ROADMAP.md` (weight: 20%)

## Verification Plan
- `docker compose exec -T backend ruff check .`
- `docker compose exec -T backend pytest` (including `apps/gis_data/tests/`)
- `docker compose exec -T backend python manage.py makemigrations --check --dry-run`
- `docker compose exec -T backend python manage.py check`
- PostgreSQL `pg_indexes` check verifying `spatial_feat_geom_gist` uses `gist` (`gist_geometry_ops_2d`) and `spatial_feat_layer_created_idx` uses `btree`.
- Boundary check: zero `gis_data` imports in `apps.pages`, `apps.collaboration`, `apps.users`, or `apps.core`.

## Risks / Open Questions
- **`GistIndex` with `opclasses`**: `django.contrib.postgres.indexes.GistIndex(fields=["geom"], opclasses=["gist_geometry_ops_2d"])` creates the exact required PostGIS 2D GiST operator class. Setting `spatial_index=False` on `GeometryField` prevents Django from emitting a duplicate default GiST index.
- **No external map tiles in Admin**: use plain `TranslationAdmin` (with raw/WKT geometry editing) or ensure no external CDN tile URLs are loaded in Phase 1.

## Closing Report
- Lint (`ruff check .`): PASS (`All checks passed!` inside `backend` container)
- Backend tests (`pytest`): PASS (`51 passed, 18 warnings in 7.34s` inside `backend` container; warnings are missing `/app/backend/staticfiles/` until `008`)
- Typecheck (`tsc --noEmit`): N/A (no frontend files changed)
- Build & bundle check (`npm run build`): N/A (no frontend files changed)
- Smoke test (local): N/A (foundation models only; no public GIS endpoints in Phase 1)
- New-change tests: PASS (`apps/gis_data/tests/test_models.py` — UUID PKs, `_fa`/`_en` translations, `EPSG:4326` SRID persistence, `Area(Transform("geom", 3857))` metric calculation, and PostgreSQL `pg_opclass` catalog verification for `spatial_feat_geom_gist` = `("gist", "gist_geometry_ops_2d")` + `spatial_feat_layer_created_idx` = `btree`)
- E2E / RTL-LTR check: N/A (no HTML templates added in this plan)
- Boundary & Logical CSS check: PASS (`grep -rn "gis_data" backend/apps/pages/ backend/apps/collaboration/ backend/apps/users/ backend/apps/core/` returned zero matches)
- Additional checks run: `makemigrations gis_data` (`0001_initial.py`), `migrate` (`gis_data.0001_initial` OK on PostGIS), `makemigrations --check --dry-run` (`No changes detected`), `python manage.py check` (0 errors, 1 expected `staticfiles.W004` warning).
- Environment limitations: none for backend checks.
- Cleanup status: `db` and `backend` containers running for local dev.
- Deviations / decisions: queried `pg_class`/`pg_index`/`pg_am`/`pg_opclass` instead of `pg_indexes.indexdef` because PostgreSQL omits the default `gist_geometry_ops_2d` operator class name from formatted `indexdef` strings.
- New work added to ROADMAP: none (next ready `TODO` tasks: `007` API/OpenAPI, `008` Frontend Scaffold).

# PostGIS & Data Architecture Rules

> Paths are relative to repo root. Applies to `backend/apps/*/models.py`, `translation.py`, `admin.py`, and migrations.

## Base Models (`apps.core`)
- All domain models inherit from `UUIDModel` (`id = UUIDField(primary_key=True, default=uuid4, editable=False)`) and `TimeStampedModel` (`created_at`, `updated_at`).

## SRID & Spatial Indexing Strategy
- **Storage**: ALWAYS store geometries in **`EPSG:4326`** (WGS 84) for RFC 7946 GeoJSON and GPS compatibility.
- **Metric calculations**: ALWAYS run distance, area, and buffer queries in **`EPSG:3857`** via `ST_Transform(geom, 3857)` (or PostGIS `Geography`), returning results in `EPSG:4326`.
- **Client rendering (Phase 2+)**: Convert coordinates to a **Local Scene Origin** in `Three.js` via `GeoProjection` to eliminate Float32 vertex jittering.
- **Indexes on `SpatialFeature`**:
  - Explicit **`GiST`** index (`gist_geometry_ops_2d`) on `geom`.
  - Composite B-tree index on `(layer, created_at)`.
- **Performance (Phase 2+)**: Use `InBBoxFilter` + `ST_SimplifyPreserveTopology` dynamically by zoom level. Target <300 ms for BBox queries.

## Core Models (SAD Ch. 6.2)

### `apps.users.models.CustomUser`
- `id`: `UUIDField` (PK, `uuid4`)
- `email`: `EmailField(unique=True, db_index=True)` — `USERNAME_FIELD`
- `password`: hashed (supports `set_unusable_password()`)
- `first_name`, `last_name`: `CharField(max_length=150, blank=True)`
- `is_active`, `is_staff`, `date_joined`, `updated_at`

### `apps.pages.models.LandingStorySection`
- `id` (UUID), `order` (`PositiveIntegerField(db_index=True)`), `section_key` (`SlugField(unique=True)`)
- Translatable (`_fa`/`_en` via `translation.py`): `title`, `subtitle`, `body`
- Adaptive media:
  - `media_tier3_asset`: `FileField(blank=True, null=True)` — Draco `.glb`/`.gltf` ≤2 MB
  - `media_tier3_config`: `JSONField(default=dict, blank=True)` — scene/camera/lighting/scroll config
  - `media_tier2_video`: `FileField(blank=True, null=True)` — compressed `WebM`/`MP4` ≤4 MB
  - `media_tier1_image`: `ImageField` — optimized `WebP`/`AVIF` ≤150 KB (also preview poster)
- `is_published`: `BooleanField(default=True)`

### `apps.pages.models.DynamicPage`
- `id` (UUID), `slug` (`SlugField(unique=True, db_index=True)`) — reject reserved routes
- Translatable (`_fa`/`_en` via `translation.py`): `title`, `content`, `meta_description` (`max_length=160, blank=True`)
- `show_in_nav` (`BooleanField`), `nav_order` (`PositiveIntegerField`), `is_published` (`BooleanField(default=False)`)

### `apps.collaboration.models.CollaborationRequest`
- `id` (UUID)
- `first_name`, `last_name`: `CharField(max_length=100)` (required)
- `country`, `city`: `CharField(max_length=100)` (required)
- `phone_number`: `CharField(max_length=30)` (international prefix validation)
- `email`: `EmailField(db_index=True)` (required)
- `message`: `TextField`
- `status`: `CharField` choices: `NEW`, `REVIEWED`, `CONTACTED`, `ARCHIVED` (default `NEW`)
- `admin_notes`: `TextField(blank=True)` (internal only; never expose to submitter)
- `created_at`: `DateTimeField(auto_now_add=True, db_index=True)`

### `apps.gis_data.models` (Foundation Only in Phase 1)
- `SpatialLayer`: `id` (UUID), translatable `name`/`description` (`_fa`/`_en`), `layer_type` (`POINT`, `LINESTRING`, `POLYGON`, `MULTIPOLYGON`), `is_public`, `created_by` (FK → `CustomUser`).
- `SpatialFeature`: `id` (UUID), `layer` (FK → `SpatialLayer`), translatable `name` (`_fa`/`_en`), `properties` (`JSONField`), `geom = GeometryField(srid=4326)`.

## Bilingual Data Policy (`django-modeltranslation`)
- Register ALL editable CMS text fields in each app's `translation.py` so `_fa` and `_en` columns are generated and editable directly in Django Admin.
- Invalidate CMS cache on `post_save` / `post_delete` signals for `LandingStorySection` and `DynamicPage`.

## Migrations & Media Validation
- Follow **Expand-and-Contract** for schema changes; no destructive single-release column drops/renames.
- Always test migrations against a fresh empty PostGIS database (`postgis/postgis:16-3.4`).
- Validate uploaded admin file formats and sizes (`.glb`, `WebM`/`MP4`, `WebP`/`AVIF`) against performance budgets in `frontend-and-3d.md`.

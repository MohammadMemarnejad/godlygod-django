# Frontend, 3-Tier Adaptive Rendering & i18n Rules

> Paths are relative to repo root. Applies to `frontend/` and `backend/templates/`.

## Tech Stack & Entrypoints
- `Vite 5` + `Vanilla TypeScript` (`strict: true`, **no `any`**) + `Tailwind CSS` (optional `Alpine.js`) + `django-vite`.
- Connect assets to Django templates using `{% vite_asset %}` (never hardcode `/static_built/` hashed filenames).
- Entrypoints under `frontend/src/entries/`:
  - `main.ts`: global styles & lightweight UI interactions. **MUST NEVER import `three`.**
  - `landing.ts`: runs `capability.ts` and dynamically imports `three-story.ts` ONLY for Tier 3.
  - (`map.ts`: deferred to Phase 2.)

## 3-Tier Adaptive Rendering (Non-Negotiable)
- `frontend/src/core/capability.ts`: pure Vanilla TS, **zero external dependencies**, **≤5 KB gzipped**.
  - Evaluates WebGL support, `navigator.hardwareConcurrency`, `navigator.connection?.saveData`, and `prefers-reduced-motion`.
  - Returns Tier `1`, `2`, or `3`.
- **Tier 3 (High)**: dynamic `import()` of `src/renderers/three-story.ts` (`Three.js` + Draco `.glb` + `media_tier3_config` scroll sync). Target ~60 FPS.
- **Tier 2 (Medium)**: `src/renderers/media-story.ts` plays compressed `WebM`/`MP4` (`loading="lazy"`). **Zero `Three.js` download.**
- **Tier 1 (Base)**: static optimized `WebP`/`AVIF` + lightweight CSS animation. 100% content accessible.
- **GPU cleanup**: ALWAYS call `.dispose()` on every `Geometry`, `Material`, and `Texture` on unmount or scene change.
- Phase 2+: use `InstancedMesh` for layers with >10,000 points.

## Performance Budgets (SAD Ch. 11.1 — Red Lines)
| Metric / Asset | Max Budget |
|---|---|
| `capability.ts` | ≤5 KB gzipped |
| Base bundle (`main.ts` + CSS) | ≤50 KB gzipped |
| FCP / LCP | <1.5 s / <2.5 s |
| Tier 3 `.glb` / `.gltf` per section | ≤2 MB (Draco + KTX2/WebP) |
| Tier 2 video (`WebM`/`MP4`) | ≤4 MB |
| Tier 1 image (`WebP`/`AVIF`) | ≤150 KB |
| Cached CMS SSR / `/api/v1/health/` | <200 ms / <100 ms |

## Schema-First TypeScript & API Client
- Order for API features: Django Model & Migration → DRF Serializer & `drf-spectacular` OpenAPI schema → `openapi-typescript` → `frontend/src/types/api.generated.ts` → `frontend/src/lib/api-client.ts`.
- **NO `any` anywhere in TypeScript.** Define explicit interfaces for GeoJSON, `media_tier3_config`, and API error `{code, message, details}`.
- `api-client.ts` must attach `X-CSRFToken` on all mutating calls.
- Pass initial lightweight SSR config from Django templates exclusively via `json_script` (never inline raw JSON inside `<script>` tags).

## i18n, RTL/LTR & Logical CSS Properties
- `base.html` sets `lang="fa" dir="rtl"` or `lang="en" dir="ltr"` dynamically from the active URL prefix (`/fa/`, `/en/`).
- Wrap every static UI string, button label, and form error in `{% trans %}` / `{% blocktrans %}` / `gettext_lazy` (`backend/locale/`).
- **Tailwind Logical Properties are mandatory.** Physical directional classes are **FORBIDDEN**:
  - Forbidden: `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`, `text-right`
  - Required: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`
- Self-host fonts (`Vazirmatn` in `WOFF2` with `font-display: swap`). **NO Google Fonts, external CDNs, or remote icon packs.**
- Accessibility: semantic HTML5, keyboard-navigable forms, sufficient contrast, strict respect for `prefers-reduced-motion` (forces Tier 1).
- Responsive: verify desktop and mobile viewports (Android & iOS) in both `/fa/` (RTL) and `/en/` (LTR).

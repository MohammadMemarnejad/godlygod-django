# DECISIONS — godlygod Architecture Decisions

Record only approved decisions (SAD Ch. 10 ADRs plus subsequent user-approved decisions). Never treat unapproved assumptions as requirements.

## Template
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

## D-001: Modular Monolith (`Django Templates + django-vite + Vanilla TS`)
- Date: 2026-12-03 (SAD v1.0)
- Context: Need SSR/SEO speed for CMS pages plus client-side WebGL/Three.js storytelling without running two production servers (Node.js + Django), Hydration issues, or CORS complexity.
- Standard approach: Separate Next.js frontend + Django API.
- Decision: Use a Modular Monolith with Django templates for SSR shell, `django-vite` + Vite 5 for lazy-loaded Vanilla TS islands (React/R3F possible later in Phase 2), and DRF `/api/v1/` preserved for spatial data.
- Alternatives: Separate Next.js SPA (rejected for Phase 1 operational complexity and solo-developer overhead).
- Approved by user: yes
- Related plan: `ADR-001` (Phase 1 & future)

## D-002: `Three.js` for Interactive Visual Storytelling
- Date: 2026-12-03 (SAD v1.0)
- Context: Landing page must communicate product identity and story interactively while aligning with Phase 2 3D GIS rendering.
- Standard approach: Static brochure landing page.
- Decision: Use `Three.js` (WebGL) loaded lazily via `dynamic import()` with Draco-compressed `.glb` assets and CMS `media_tier3_config` parameters.
- Alternatives: Pure CSS/video-only storytelling (kept as Tier 1/2 fallbacks in `D-003`).
- Approved by user: yes
- Related plan: `ADR-002` (Phase 1 & future)

## D-003: 3-Tier Adaptive Rendering Strategy
- Date: 2026-12-03 (SAD v1.0)
- Context: Must run smoothly across low-end phones, slow connections, `saveData`, and `prefers-reduced-motion`.
- Standard approach: Force WebGL/Three.js on all devices.
- Decision: Lightweight `capability.ts` (≤5 KB gzipped, zero deps) selects Tier 3 (`Three.js` lazy-loaded), Tier 2 (`WebM`/`MP4`, no Three.js download), or Tier 1 (`WebP`/`AVIF` + lightweight CSS animation, 100% content accessible).
- Alternatives: Single heavy 3D bundle (rejected due to risk of freezing/high bounce rate on weak devices).
- Approved by user: yes
- Related plan: `ADR-003` (Phase 1)

## D-004: `SessionAuthentication` + CSRF Instead of JWT for Web Client
- Date: 2026-12-03 (SAD v1.0)
- Context: Same-origin Django web client does not need JWT expiry/rotation/blacklist complexity or browser token storage risks.
- Standard approach: JWT access/refresh tokens.
- Decision: Use Django native `SessionAuthentication` (`HttpOnly`, `Secure` on HTTPS, `SameSite=Lax`) and mandatory CSRF (`{% csrf_token %}` / `X-CSRFToken`). JWT can be added in Phase 2+ only if a native mobile app is built.
- Alternatives: JWT for web (rejected as unnecessary complexity and attack surface).
- Approved by user: yes
- Related plan: `ADR-004` (Phase 1 & 2)

## D-005: Bilingual CMS with `django-modeltranslation` & URL Prefixes
- Date: 2026-12-03 (SAD v1.0)
- Context: Platform requires Persian (RTL) and English (LTR) with exact manual editorial control over domain terminology and clean bilingual SEO URLs.
- Standard approach: Machine translation or separate join-heavy translation tables.
- Decision: Use `django-modeltranslation` (`_fa` / `_en` columns) for DB content, Django `.po`/`.mo` in `locale/` for static UI strings, and explicit `/fa/` and `/en/` prefixes via `i18n_patterns`.
- Alternatives: Generic translation tables with extra JOINs (rejected for performance and admin UX).
- Approved by user: yes
- Related plan: `ADR-005` (Phase 1 & future)

## D-006: Containerized Deployment with `WhiteNoise`, Internal S3 & `DatabaseCache`
- Date: 2026-12-03 (SAD v1.0)
- Context: High likelihood of domestic hosting/PaaS with limited ops overhead, GDAL/PostGIS native dependencies, and zero external CDN reliance.
- Standard approach: Separate Nginx + Redis + external CDN/S3 from day one.
- Decision: Package in a multi-stage `Dockerfile` (no Node.js at runtime); serve static/Vite assets via `WhiteNoise`, store media in internal S3-Compatible storage (`django-storages`), and use `DatabaseCache` in Phase 1 (swappable to Redis via `CACHES` in Phase 2).
- Alternatives: Early Redis + CDN + manual VPS ops (deferred until scale requires it).
- Approved by user: yes
- Related plan: `ADR-006` (Phase 1; finalized in `ROADMAP` ID `010`)

## D-007: Local Scene Origin in `Three.js` for Float32 Precision
- Date: 2026-12-03 (SAD v1.0)
- Context: `EPSG:3857` world coordinates have million-meter magnitudes that cause severe Float32 vertex jittering in WebGL/Three.js.
- Standard approach: Pass raw `EPSG:3857` coordinates directly into `BufferGeometry`.
- Decision: Store geometries in `EPSG:4326` in PostGIS; in Phase 2 map client, convert coordinates to local Cartesian coordinates around a dynamic Local Scene Origin via `GeoProjection` before building `BufferGeometry`.
- Alternatives: Raw Web Mercator in shaders/CPU (rejected due to visual jitter on zoom).
- Approved by user: yes
- Related plan: `ADR-007` (Phase 2+)

## D-008: Local-First Execution; PaaS Deployment Last; English Rule Docs
- Date: 2026-12-23
- Context: Developer wants to build and verify the entire Phase 1 application locally before deploying to PaaS, and wants rule/plan docs in English to reduce context token usage.
- Standard approach: Mixing PaaS production setup into bootstrap and writing rule docs in Persian.
- Decision: Run and verify everything locally first via Docker Compose (`db`, `backend`, `vite`, local `media/` and `LocMemCache`/`DatabaseCache`). Defer final PaaS deployment & production hardening to the last Phase 1 milestone (`ROADMAP` ID `010`). Write all `AGENTS.md`, `base-rules.md`, `docs/project/` rules, and plans in English.
- Alternatives: Early PaaS setup (deferred); Persian rules (higher token cost).
- Approved by user: yes
- Related plan: `PLAN-000-rules-setup.md`, `ROADMAP` ID `010`

/**
 * Auto-generated API contract types synced from OpenAPI 3.0.3 (`/api/v1/schema/`).
 * Do NOT edit manually — regenerate when backend DRF serializers/endpoints change.
 */

export type HealthStatus = "healthy" | "unhealthy";
export type DatabaseStatus = "ok" | "error";

export interface HealthCheck {
  status: HealthStatus;
  database: DatabaseStatus;
  postgis: string | null;
}

export interface LandingStorySection {
  readonly id: string;
  readonly order: number;
  readonly section_key: string;
  readonly title: string;
  readonly subtitle: string;
  readonly body: string;
  readonly media_tier3_asset: string | null;
  readonly media_tier3_config: Record<string, unknown>;
  readonly media_tier2_video: string | null;
  readonly media_tier1_image: string | null;
}

export interface PaginatedLandingStorySectionList {
  count: number;
  next?: string | null;
  previous?: string | null;
  results: LandingStorySection[];
}

export interface ApiErrorEnvelope {
  code: string;
  message: string;
  details: Record<string, unknown> | unknown[];
}

export interface paths {
  "/api/v1/health/": {
    get: {
      responses: {
        200: { content: { "application/json": HealthCheck } };
        503: { content: { "application/json": HealthCheck } };
      };
    };
  };
  "/api/v1/landing/sections/": {
    get: {
      parameters: {
        query?: {
          page?: number;
        };
      };
      responses: {
        200: { content: { "application/json": PaginatedLandingStorySectionList } };
      };
    };
  };
}

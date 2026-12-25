/**
 * Pure Vanilla TS device capability detector (zero external dependencies, <= 5 KB gzipped).
 * Returns Tier 1 (static poster), Tier 2 (reduced motion / video), or Tier 3 (full WebGL/Three.js).
 */

export type RenderTier = 1 | 2 | 3;

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function detectRenderTier(): RenderTier {
  const nav = navigator as NavigatorWithHints;

  // Respect user accessibility & data-saving preferences first.
  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = Boolean(nav.connection?.saveData);
  const slowNetwork =
    nav.connection?.effectiveType === "slow-2g" ||
    nav.connection?.effectiveType === "2g";

  if (prefersReducedMotion || saveData || slowNetwork) {
    return 1;
  }

  if (!hasWebGL()) {
    return 1;
  }

  const memory = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;

  if (memory >= 4 && cores >= 4) {
    return 3;
  }

  return 2;
}

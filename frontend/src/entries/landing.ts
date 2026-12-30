/**
 * Landing page progressive-enhancement island entry point.
 * - Wires instant Vanilla TS interactions (SpatialLayers L1–L5 tabs, WisdomEngine filter).
 * - Uses `capability.ts` (<=5 KB, zero deps) to select Tier 1 / 2 / 3.
 * - Dynamically imports `three-globe.ts` and `three-story.ts` ONLY on Tier 3.
 */

import { detectRenderTier } from "../core/capability";
import { renderMediaFallback } from "../renderers/media-story";
import type { GlobePinData } from "../renderers/three-globe";

function readJsonScript<T>(id: string, fallback: T): T {
  const el = document.getElementById(id);
  if (!el?.textContent) return fallback;
  try {
    return JSON.parse(el.textContent) as T;
  } catch {
    return fallback;
  }
}

function initLayerTabs(): void {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-layer-tab]"));
  const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-layer-panel]"));
  if (!buttons.length || !panels.length) return;

  const select = (targetId: string): void => {
    buttons.forEach((btn) => {
      const active = btn.dataset.layerTab === targetId;
      btn.setAttribute("aria-selected", String(active));
      btn.classList.toggle("bg-navy", active);
      btn.classList.toggle("text-white", active);
      btn.classList.toggle("shadow-md", active);
      btn.classList.toggle("bg-white/80", !active);
      btn.classList.toggle("text-charcoal-800", !active);
    });
    panels.forEach((panel) => {
      panel.classList.toggle("hidden", panel.dataset.layerPanel !== targetId);
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.layerTab) select(btn.dataset.layerTab);
    });
  });
}

function initWisdomFilter(): void {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-wisdom-filter]"));
  const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-wisdom-category]"));
  if (!buttons.length || !cards.length) return;

  const apply = (category: string): void => {
    buttons.forEach((btn) => {
      const active = btn.dataset.wisdomFilter === category;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("bg-navy", active);
      btn.classList.toggle("text-white", active);
      btn.classList.toggle("shadow-md", active);
      btn.classList.toggle("bg-white/80", !active);
      btn.classList.toggle("text-charcoal-800", !active);
    });
    cards.forEach((card) => {
      const show = category === "all" || card.dataset.wisdomCategory === category;
      card.classList.toggle("hidden", !show);
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      apply(btn.dataset.wisdomFilter || "all");
    });
  });
}

function readSessionFlag(key: string): boolean {
  try {
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeSessionFlag(key: string): void {
  try {
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Ignore storage quota or strict privacy mode failures.
  }
}

let disposeAdaptiveMedia: (() => void) | null = null;

function initAdaptiveMedia(): void {
  disposeAdaptiveMedia?.();

  const heroStage = document.getElementById("hero-story-stage");
  const layerL1GlobeStage = document.getElementById("layer-l1-globe-stage");
  const roadTrack = document.getElementById("road-scroll-track");
  const roadCanvas = document.getElementById("road-3d-canvas");

  if (!heroStage && !layerL1GlobeStage && !(roadTrack && roadCanvas)) {
    disposeAdaptiveMedia = null;
    return;
  }

  const tier = detectRenderTier();
  document.documentElement.dataset.renderTier = String(tier);

  if (tier < 3) {
    if (heroStage) renderMediaFallback(heroStage, tier);
    disposeAdaptiveMedia = null;
    return;
  }

  let disposed = false;
  const cleanups: Array<() => void> = [];
  let roadObserver: IntersectionObserver | null = null;
  let layerGlobeObserver: IntersectionObserver | null = null;

  const registerCleanup = (fn: () => void): void => {
    if (disposed) {
      fn();
      return;
    }
    cleanups.push(fn);
  };

  disposeAdaptiveMedia = () => {
    if (disposed) return;
    disposed = true;
    roadObserver?.disconnect();
    roadObserver = null;
    layerGlobeObserver?.disconnect();
    layerGlobeObserver = null;
    while (cleanups.length > 0) {
      const fn = cleanups.pop();
      fn?.();
    }
  };

  // Tier 3: Big Bang splash screen once per session (only when enabled)
  const splashSeenKey = "godlygod_bigbang_seen";
  if (heroStage?.dataset.bigbang === "1" && !readSessionFlag(splashSeenKey)) {
    void import("../renderers/three-bigbang")
      .then(({ mountBigBangSplash }) => {
        if (disposed) return;
        const cleanup = mountBigBangSplash(document.documentElement.lang || "fa");
        writeSessionFlag(splashSeenKey);
        registerCleanup(cleanup);
      })
      .catch((err: unknown) => {
        console.error("[godlygod] Failed to load BigBang splash:", err);
      });
  }

  // Tier 3: lazy-load Three.js globe only when needed
  if (heroStage) {
    const pins = readJsonScript<GlobePinData[]>("globe-pins-data", []);
    void import("../renderers/three-globe")
      .then(({ mountInteractiveGlobe }) => {
        if (disposed) return;
        const cleanup = mountInteractiveGlobe(heroStage, pins, {
          playBtn: document.getElementById("globe-play-btn") as HTMLButtonElement | null,
          reverseBtn: document.getElementById("globe-reverse-btn") as HTMLButtonElement | null,
          resetBtn: document.getElementById("globe-reset-btn") as HTMLButtonElement | null,
          cardEl: document.getElementById("globe-pin-card"),
          cardTitleEl: document.getElementById("globe-pin-title"),
          cardThemeEl: document.getElementById("globe-pin-theme"),
          cardQuoteEl: document.getElementById("globe-pin-quote"),
          cardCloseBtn: document.getElementById("globe-pin-close") as HTMLButtonElement | null,
        });
        registerCleanup(cleanup);
      })
      .catch((err: unknown) => {
        console.error("[godlygod] Failed to load InteractiveGlobe:", err);
        if (!disposed) renderMediaFallback(heroStage, 1);
      });
  }

  // Tier 3: lazy-load the same interactive Three.js globe in Layers L1 when near viewport
  if (layerL1GlobeStage) {
    const pins = readJsonScript<GlobePinData[]>("globe-pins-data", []);
    let booted = false;
    layerGlobeObserver = new IntersectionObserver(
      (entries) => {
        if (disposed || booted || !entries.some((e) => e.isIntersecting)) return;
        booted = true;
        layerGlobeObserver?.disconnect();
        layerGlobeObserver = null;
        void import("../renderers/three-globe")
          .then(({ mountInteractiveGlobe }) => {
            if (disposed) return;
            const cleanup = mountInteractiveGlobe(layerL1GlobeStage, pins);
            registerCleanup(cleanup);
          })
          .catch((err: unknown) => {
            booted = false;
            console.error("[godlygod] Failed to load L1 InteractiveGlobe:", err);
          });
      },
      { rootMargin: "300px 0px" },
    );
    layerGlobeObserver.observe(layerL1GlobeStage);
  }

  // Tier 3: lazy-load RoadJourney 3D scene when scrolled near viewport
  if (roadTrack && roadCanvas) {
    let booted = false;
    roadObserver = new IntersectionObserver(
      (entries) => {
        if (disposed || booted || !entries.some((e) => e.isIntersecting)) return;
        booted = true;
        roadObserver?.disconnect();
        roadObserver = null;
        void import("../renderers/three-story")
          .then(({ mountRoadJourney }) => {
            if (disposed) return;
            const cleanup = mountRoadJourney(roadTrack, roadCanvas, {
              progressBar: document.getElementById("road-progress-bar"),
              progressText: document.getElementById("road-progress-text"),
              vectorText: document.getElementById("road-vector-text"),
            });
            registerCleanup(cleanup);
          })
          .catch((err: unknown) => {
            booted = false;
            console.error("[godlygod] Failed to load RoadJourney 3D:", err);
          });
      },
      { rootMargin: "420px 0px" },
    );
    roadObserver.observe(roadTrack);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initLayerTabs();
  initWisdomFilter();
  initAdaptiveMedia();
});

window.addEventListener("pagehide", () => {
  disposeAdaptiveMedia?.();
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    initAdaptiveMedia();
  }
});

/**
 * Lazy-loaded Three.js Road Journey controller (Tier 3 only).
 * Wraps the ported pure-JS `RoadSceneController.js` (Big Bang -> Earth -> 10 Monuments).
 */

import { RoadSceneController } from "./three/vendor/RoadSceneController.js";

interface RoadControllerInstance {
  setScrollProgress: (progress: number) => void;
  update: () => void;
  dispose: () => void;
}

export function mountRoadJourney(
  scrollTrack: HTMLElement,
  canvasContainer: HTMLElement,
  hud?: {
    progressBar?: HTMLElement | null;
    progressText?: HTMLElement | null;
    vectorText?: HTMLElement | null;
  },
): () => void {
  const controller = new (RoadSceneController as unknown as new (
    el: HTMLElement,
  ) => RoadControllerInstance)(canvasContainer);

  let rafId = 0;
  let lastPct = -1;
  let onScreen = true;

  const visibility = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
    },
    { rootMargin: "200px 0px" },
  );
  visibility.observe(scrollTrack);

  const computeProgress = (): number => {
    const rect = scrollTrack.getBoundingClientRect();
    const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
    const passed = Math.min(scrollable, Math.max(0, -rect.top));
    return passed / scrollable;
  };

  const tick = (): void => {
    rafId = requestAnimationFrame(tick);
    if (!onScreen || document.hidden) return;

    const t = computeProgress();
    controller.setScrollProgress(t);
    controller.update();

    const pct = Math.round(t * 100);
    if (pct !== lastPct) {
      lastPct = pct;
      if (hud?.progressBar) {
        hud.progressBar.style.width = `${pct}%`;
      }
      if (hud?.progressText) {
        hud.progressText.textContent = `${pct}%`;
      }
      if (hud?.vectorText) {
        if (t < 0.14) hud.vectorText.textContent = hud.vectorText.dataset.phaseBang || "BIG BANG";
        else if (t < 0.28)
          hud.vectorText.textContent = hud.vectorText.dataset.phaseWorld || "EARTH";
        else if (t < 0.39)
          hud.vectorText.textContent = hud.vectorText.dataset.phaseZoom || "ZOOM";
        else if (t > 0.94)
          hud.vectorText.textContent = hud.vectorText.dataset.phaseTerminus || "PASARGADAE";
        else hud.vectorText.textContent = hud.vectorText.dataset.phaseStraight || "ROAD";
      }
    }
  };
  tick();

  return () => {
    cancelAnimationFrame(rafId);
    visibility.disconnect();
    controller.dispose();
  };
}

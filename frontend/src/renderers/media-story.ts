/**
 * Tier 1 / Tier 2 progressive fallback renderer.
 * Displays an optimized self-hosted WebP poster image (or CMS video on Tier 2).
 */

import type { RenderTier } from "../core/capability";

export function renderMediaFallback(stageEl: HTMLElement, tier: RenderTier): void {
  const posterUrl = stageEl.dataset.posterUrl || "/static/media/earth-poster.webp";
  const videoUrl = stageEl.dataset.videoUrl || "";

  if (tier === 2 && videoUrl) {
    const video = document.createElement("video");
    video.src = videoUrl;
    video.poster = posterUrl;
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.className = "w-full h-full object-cover";
    stageEl.replaceChildren(video);
    return;
  }

  if (stageEl.querySelector("img")) {
    return;
  }

  const img = document.createElement("img");
  img.src = posterUrl;
  img.alt = stageEl.dataset.alt || "Earth";
  img.loading = "eager";
  img.className = "w-full h-full object-cover opacity-90";
  stageEl.replaceChildren(img);
}

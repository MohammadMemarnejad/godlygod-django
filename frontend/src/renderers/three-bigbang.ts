/**
 * Pure Vanilla TS Big Bang splash screen (ported from reference BigBangIntro.jsx).
 * Lazy-loaded strictly on Tier 3; skips automatically on `prefers-reduced-motion`.
 * Includes full .dispose() cleanup and smooth circular handoff to `#hero-story-stage`.
 */

import * as THREE from "three";

const PLAY_SECONDS = 6.8;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function easeOut(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return 1 - (1 - u) * (1 - u) * (1 - u);
}

function fibonacci(i: number, n: number): THREE.Vector3 {
  const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2;
  const radius = Math.sqrt(Math.max(0, 1 - y * y));
  const phi = i * Math.PI * (3 - Math.sqrt(5));
  return new THREE.Vector3(Math.cos(phi) * radius, y, Math.sin(phi) * radius);
}

function makeHatchTexture(gap: number, alpha: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    ctx.strokeStyle = `rgba(255, 246, 232, ${alpha})`;
    ctx.lineWidth = 1.25;
    for (let i = -512; i < 1024; i += gap) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 512, 512);
      ctx.stroke();
    }
    ctx.strokeStyle = `rgba(255, 214, 170, ${alpha * 0.55})`;
    ctx.lineWidth = 1;
    for (let i = -512; i < 1024; i += gap * 1.7) {
      ctx.beginPath();
      ctx.moveTo(i, 512);
      ctx.lineTo(i + 512, 0);
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.NoColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function mountBigBangSplash(lang: string, onDone?: () => void): () => void {
  const isFa = lang.startsWith("fa");
  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reduced ? 1.4 : PLAY_SECONDS;

  const captionFor = (seconds: number): string => {
    if (isFa) {
      if (seconds < 1.15) return "یک نقطه";
      if (seconds < 4.5) return "بیگ‌بنگ";
      return "رسیدن به زمین";
    }
    if (seconds < 1.15) return "A single point";
    if (seconds < 4.5) return "The Big Bang";
    return "Arrival at Earth";
  };

  const overlay = document.createElement("div");
  overlay.id = "bigbang-splash";
  overlay.className = "fixed inset-0 z-[80] bg-[#07080c]";

  const stage = document.createElement("div");
  stage.style.position = "absolute";
  stage.style.inset = "0";
  stage.style.overflow = "hidden";
  stage.style.background = "#07080c";

  const mount = document.createElement("div");
  mount.className = "w-full h-full";
  stage.appendChild(mount);
  overlay.appendChild(stage);

  const grad = document.createElement("div");
  grad.className =
    "absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#07080c] via-[#07080c]/80 to-transparent pointer-events-none";
  overlay.appendChild(grad);

  const captionWrap = document.createElement("div");
  captionWrap.className =
    "absolute inset-x-0 bottom-10 flex flex-col items-center gap-3 pointer-events-none z-10";
  const captionEl = document.createElement("p");
  captionEl.className = "text-sm sm:text-base tracking-[0.22em] text-[#f7f4ec]/90 font-medium";
  captionEl.textContent = isFa ? "یک نقطه" : "A single point";
  const line = document.createElement("div");
  line.className = "h-px w-24 bg-[#f7f4ec]/30";
  captionWrap.appendChild(captionEl);
  captionWrap.appendChild(line);
  overlay.appendChild(captionWrap);

  const skipBtn = document.createElement("button");
  skipBtn.id = "bigbang-skip";
  skipBtn.type = "button";
  skipBtn.className =
    "absolute top-5 end-5 z-10 px-3.5 py-1.5 rounded-full text-xs text-[#f7f4ec]/85 border border-[#f7f4ec]/25 hover:bg-white/10 cursor-pointer";
  skipBtn.textContent = isFa ? "رد کردن" : "Skip";
  overlay.appendChild(skipBtn);

  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  document.body.appendChild(overlay);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setClearColor(0x07080c, 1);
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    34,
    (mount.clientWidth || window.innerWidth) / (mount.clientHeight || window.innerHeight),
    0.1,
    80,
  );
  camera.position.set(0.35, 0.42, 8.4);

  scene.add(new THREE.AmbientLight(0x101820, 0.08));
  const key = new THREE.DirectionalLight(0xfff4e4, 3.4);
  key.position.set(3.2, 4.4, 5.2);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x8ea6c8, 0.28);
  fill.position.set(-5, -1.4, -2);
  scene.add(fill);
  const coreLight = new THREE.PointLight(0xffc98a, 6, 18, 1.6);
  scene.add(coreLight);

  const fineHatch = makeHatchTexture(18, 0.9);
  fineHatch.repeat.set(7, 7);
  const wideHatch = makeHatchTexture(22, 0.75);
  wideHatch.repeat.set(8, 2);

  const rig = new THREE.Group();
  scene.add(rig);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 48, 32),
    new THREE.MeshStandardMaterial({
      color: 0xfff8f1,
      emissive: 0xffe3b8,
      emissiveIntensity: 1.35,
      roughness: 0.38,
      metalness: 0.06,
    }),
  );
  rig.add(core);

  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 256;
  glowCanvas.height = 256;
  const glowCtx = glowCanvas.getContext("2d");
  if (glowCtx) {
    const g = glowCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,250,242,0.95)");
    g.addColorStop(0.22, "rgba(255,214,160,0.45)");
    g.addColorStop(1, "rgba(255,170,90,0)");
    glowCtx.fillStyle = g;
    glowCtx.fillRect(0, 0, 256, 256);
  }
  const glowMap = new THREE.CanvasTexture(glowCanvas);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowMap,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.set(1.8, 1.8, 1);
  rig.add(glow);

  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 40, 28),
    new THREE.MeshStandardMaterial({
      color: 0xffd7a4,
      emissive: 0xffb15a,
      emissiveIntensity: 0.55,
      roughness: 0.72,
      metalness: 0,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  rig.add(corona);

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(1, 40, 28),
    new THREE.MeshStandardMaterial({
      color: 0xffe7c8,
      emissive: 0xffb56a,
      emissiveIntensity: 0.12,
      roughness: 0.92,
      metalness: 0,
      transparent: true,
      opacity: 0,
      alphaMap: fineHatch,
      alphaTest: 0.45,
      side: THREE.FrontSide,
      depthWrite: false,
    }),
  );
  rig.add(shell);

  const rings = [0, 1, 2].map((i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.018, 8, 72),
      new THREE.MeshStandardMaterial({
        color: i === 0 ? 0xfff3e2 : 0xf0c08a,
        emissive: 0xffb15a,
        emissiveIntensity: 0.18,
        roughness: 0.55,
        metalness: 0.12,
        map: wideHatch,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      }),
    );
    ring.rotation.x = i === 0 ? Math.PI / 2 : 0.55 + i * 0.45;
    ring.rotation.z = i * 0.7;
    rig.add(ring);
    return ring;
  });

  const starCount = 420;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const dir = fibonacci(i, starCount);
    const radius = 16 + (i % 7) * 1.4;
    starPositions[i * 3] = dir.x * radius;
    starPositions[i * 3 + 1] = dir.y * radius;
    starPositions[i * 3 + 2] = dir.z * radius;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      color: 0xf7f4ec,
      size: 1.35,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  scene.add(stars);

  let stopped = false;
  let cleaned = false;
  let rafId = 0;
  let finishTimer: number | null = null;
  const start = performance.now();

  const cleanup = (): void => {
    if (cleaned) return;
    cleaned = true;
    stopped = true;
    cancelAnimationFrame(rafId);
    if (finishTimer !== null) {
      window.clearTimeout(finishTimer);
      finishTimer = null;
    }
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
    skipBtn.removeEventListener("click", finish);
    document.body.style.overflow = prevOverflow;
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose());
      } else if (obj instanceof THREE.Sprite) {
        obj.material.dispose();
      }
    });
    fineHatch.dispose();
    wideHatch.dispose();
    glowMap.dispose();
    renderer.dispose();
    overlay.remove();
  };

  const finish = (): void => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    document.body.style.overflow = prevOverflow;
    grad.style.display = "none";
    captionWrap.style.display = "none";
    skipBtn.style.display = "none";
    overlay.style.pointerEvents = "none";
    overlay.style.background = "transparent";

    const globe = document.getElementById("hero-story-stage");
    const rect = globe?.getBoundingClientRect();
    if (rect && rect.width >= 48) {
      stage.style.transition =
        "inset 0.9s cubic-bezier(0.77, 0, 0.18, 1), border-radius 0.9s ease, opacity 0.8s ease 0.15s";
      stage.style.borderRadius = "9999px";
      stage.style.inset = `${rect.top}px ${window.innerWidth - rect.right}px ${window.innerHeight - rect.bottom}px ${rect.left}px`;
      stage.style.opacity = "0";
    } else {
      stage.style.transition = "opacity 0.65s ease";
      stage.style.opacity = "0";
    }

    finishTimer = window.setTimeout(() => {
      finishTimer = null;
      cleanup();
      onDone?.();
    }, 950);
  };

  const onResize = (): void => {
    const w = mount.clientWidth || window.innerWidth;
    const h = mount.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  const onKey = (e: KeyboardEvent): void => {
    if (e.key === "Escape" || e.key === "Enter") finish();
  };

  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", onKey);
  skipBtn.addEventListener("click", finish);

  const frame = (now: number): void => {
    if (stopped) return;
    const seconds = Math.min(duration, (now - start) / 1000);
    const burst = easeOut(smoothstep(0.65, 4.4, seconds));
    const fade = 1 - smoothstep(5.3, 6.6, seconds);
    const born = smoothstep(0.2, 1.35, seconds);

    renderer.toneMappingExposure =
      0.9 + smoothstep(0.82, 1.05, seconds) * 0.7 * (1 - smoothstep(1.15, 1.7, seconds));
    coreLight.intensity = 2 + born * 10 * fade;
    key.intensity = 1.1 + born * 1.8 * Math.max(fade, 0.35);

    const coreScale = 0.18 + born * 0.55 + Math.sin(seconds * 2.4) * 0.03 * (1 - burst);
    core.scale.setScalar(coreScale);
    core.material.emissiveIntensity = 0.7 + born * 1.4 * Math.max(fade, 0.25);
    corona.scale.setScalar(coreScale * 1.35);
    corona.material.opacity = born * 0.38 * Math.max(fade, 0.2);
    glow.scale.set(0.75 + born * 0.7, 0.75 + born * 0.7, 1);
    glow.material.opacity = 0.22 + born * 0.28 * Math.max(fade, 0.35);

    shell.scale.setScalar(0.48 + burst * 1.65);
    shell.material.opacity = burst * 0.9 * Math.max(fade, 0.25);
    shell.rotation.y = seconds * 0.18;
    shell.rotation.z = seconds * 0.07;
    fineHatch.offset.y = seconds * 0.03;

    rings.forEach((ring, i) => {
      const local = easeOut(smoothstep(1.25 + i * 0.22, 4.8 + i * 0.1, seconds));
      ring.scale.setScalar(0.35 + local * (1.15 + i * 0.42));
      ring.material.opacity = local * (0.85 - i * 0.16) * fade;
      ring.rotation.y += 0.002 + i * 0.0006;
    });

    (stars.material as THREE.PointsMaterial).opacity = smoothstep(1.8, 4.2, seconds) * 0.7;
    rig.rotation.y = seconds * 0.05;
    const orbit = seconds * 0.16;
    camera.position.set(
      Math.sin(orbit) * 2.4,
      0.72 + Math.sin(seconds * 0.35) * 0.1,
      Math.cos(orbit) * 8.1,
    );
    camera.lookAt(0, 0, 0);

    captionEl.textContent = captionFor(seconds);
    renderer.render(scene, camera);

    if (seconds >= duration) finish();
    else rafId = requestAnimationFrame(frame);
  };
  rafId = requestAnimationFrame(frame);

  return cleanup;
}

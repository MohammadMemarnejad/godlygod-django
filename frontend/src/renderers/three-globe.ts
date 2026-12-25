/**
 * Pure Vanilla TS Interactive 3D Globe (ported from reference InteractiveGlobe.jsx).
 * Lazy-loaded strictly on Tier 3 devices; calls full .dispose() on cleanup.
 */

import * as THREE from "three";
import geojsonData from "./three/vendor/countries.json";

export interface GlobePinData {
  id: string;
  name: string;
  theme: string;
  quote: string;
  lat: number;
  lon: number;
  color: string;
}

interface GeoJsonGeometry {
  type: string;
  coordinates: unknown[];
}

interface GeoJsonFeature {
  geometry?: GeoJsonGeometry | null;
}

interface GeoJsonCollection {
  features?: GeoJsonFeature[];
}

function latLongToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

function coordToCanvas(lon: number, lat: number, width: number, height: number): [number, number] {
  return [((lon + 180) / 360) * width, ((90 - lat) / 180) * height];
}

export function mountInteractiveGlobe(
  stageEl: HTMLElement,
  pins: GlobePinData[],
  controls?: {
    playBtn?: HTMLButtonElement | null;
    reverseBtn?: HTMLButtonElement | null;
    resetBtn?: HTMLButtonElement | null;
    cardEl?: HTMLElement | null;
    cardTitleEl?: HTMLElement | null;
    cardThemeEl?: HTMLElement | null;
    cardQuoteEl?: HTMLElement | null;
    cardCloseBtn?: HTMLButtonElement | null;
  },
): () => void {
  const width = stageEl.clientWidth || 360;
  const height = stageEl.clientHeight || 360;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.z = 2.95;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  stageEl.replaceChildren(renderer.domElement);

  const globeGroup = new THREE.Group();
  globeGroup.rotation.x = 0.28;
  globeGroup.rotation.y = 2.15;
  scene.add(globeGroup);

  const globeRadius = 1;

  // Canvas Earth texture with country polygons
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0a1d37";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.lineWidth = 1;
    for (let lon = -180; lon <= 180; lon += 30) {
      const [x] = coordToCanvas(lon, 0, canvas.width, canvas.height);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let lat = -90; lat <= 90; lat += 30) {
      const [, y] = coordToCanvas(0, lat, canvas.width, canvas.height);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    const [, eqY] = coordToCanvas(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(247, 244, 236, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, eqY);
    ctx.lineTo(canvas.width, eqY);
    ctx.stroke();

    const drawRing = (ring: [number, number][]): void => {
      ctx.beginPath();
      ring.forEach(([lon, lat], idx) => {
        const [px, py] = coordToCanvas(lon, lat, canvas.width, canvas.height);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    const collection = geojsonData as GeoJsonCollection;
    ctx.fillStyle = "rgba(247, 244, 236, 0.18)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1.2;
    (collection.features ?? []).forEach((feature) => {
      const geom = feature.geometry;
      if (!geom) return;
      if (geom.type === "Polygon") {
        (geom.coordinates as [number, number][][]).forEach((ring) => drawRing(ring));
      } else if (geom.type === "MultiPolygon") {
        (geom.coordinates as [number, number][][][]).forEach((poly) =>
          poly.forEach((ring) => drawRing(ring)),
        );
      }
    });
  }

  const globeTexture = new THREE.CanvasTexture(canvas);
  globeTexture.anisotropy = 4;

  const globeGeometry = new THREE.SphereGeometry(globeRadius, 40, 32);
  const globeMaterial = new THREE.MeshPhongMaterial({
    map: globeTexture,
    specular: new THREE.Color("#1e3a8a"),
    shininess: 25,
    transparent: true,
    opacity: 0.98,
  });
  globeGroup.add(new THREE.Mesh(globeGeometry, globeMaterial));

  // Atmosphere rim
  const atmosGeometry = new THREE.SphereGeometry(globeRadius * 1.045, 48, 48);
  const atmosMaterial = new THREE.MeshBasicMaterial({
    color: 0x0f2b48,
    transparent: true,
    opacity: 0.22,
    side: THREE.BackSide,
  });
  globeGroup.add(new THREE.Mesh(atmosGeometry, atmosMaterial));

  // Orbital ring
  const ringGeometry = new THREE.RingGeometry(globeRadius * 1.24, globeRadius * 1.25, 64);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x0f2b48,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.25,
  });
  const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
  ringMesh.rotation.x = Math.PI / 2.3;
  globeGroup.add(ringMesh);

  // Wisdom pins
  const pinGroup = new THREE.Group();
  globeGroup.add(pinGroup);
  const hitMeshes: THREE.Mesh[] = [];
  const beacons: THREE.Mesh[] = [];

  pins.forEach((pin) => {
    const pos = latLongToVector3(pin.lat, pin.lon, globeRadius * 1.015);
    const beaconGeo = new THREE.RingGeometry(0.018, 0.032, 32);
    const beaconMat = new THREE.MeshBasicMaterial({
      color: pin.color || "#38bdf8",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
    beaconMesh.position.copy(pos);
    beaconMesh.lookAt(pos.clone().multiplyScalar(2));
    pinGroup.add(beaconMesh);
    beacons.push(beaconMesh);

    const dotGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const dotMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.08,
    });
    const dotMesh = new THREE.Mesh(dotGeo, dotMat);
    dotMesh.position.copy(pos);
    dotMesh.userData = pin;
    pinGroup.add(dotMesh);
    hitMeshes.push(dotMesh);
  });

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.95));
  const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
  dirLight.position.set(5, 3, 5);
  scene.add(dirLight);
  const backLight = new THREE.DirectionalLight(0x8b5cf6, 1.2);
  backLight.position.set(-5, -2, -5);
  scene.add(backLight);

  // Interaction state
  let isPlaying = true;
  let direction = 1;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let onScreen = true;

  const showPin = (pin: GlobePinData | null): void => {
    if (!controls?.cardEl) return;
    if (!pin) {
      controls.cardEl.classList.add("hidden");
      return;
    }
    if (controls.cardTitleEl) controls.cardTitleEl.textContent = pin.name;
    if (controls.cardThemeEl) controls.cardThemeEl.textContent = pin.theme;
    if (controls.cardQuoteEl) controls.cardQuoteEl.textContent = pin.quote;
    controls.cardEl.classList.remove("hidden");
  };

  const onPointerDown = (e: PointerEvent): void => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onPointerMove = (e: PointerEvent): void => {
    if (!isDragging) return;
    globeGroup.rotation.y += (e.clientX - prevX) * 0.005;
    globeGroup.rotation.x = Math.max(
      -0.9,
      Math.min(0.9, globeGroup.rotation.x + (e.clientY - prevY) * 0.005),
    );
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onPointerUp = (): void => {
    isDragging = false;
  };

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const onClick = (e: MouseEvent): void => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitMeshes);
    if (hits.length > 0) {
      showPin(hits[0].object.userData as GlobePinData);
    }
  };

  const domEl = renderer.domElement;
  domEl.style.cursor = "grab";
  domEl.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  domEl.addEventListener("click", onClick);

  const onPlayClick = (): void => {
    isPlaying = !isPlaying;
    if (controls?.playBtn) {
      controls.playBtn.dataset.playing = String(isPlaying);
      const label = controls.playBtn.querySelector("[data-label]");
      if (label) {
        label.textContent = isPlaying
          ? controls.playBtn.dataset.pauseLabel || "Pause"
          : controls.playBtn.dataset.playLabel || "Play";
      }
    }
  };
  const onReverseClick = (): void => {
    direction = direction === 1 ? -1 : 1;
  };
  const onResetClick = (): void => {
    globeGroup.rotation.x = 0.28;
    globeGroup.rotation.y = 2.15;
    showPin(null);
  };
  const onCloseCard = (): void => showPin(null);

  controls?.playBtn?.addEventListener("click", onPlayClick);
  controls?.reverseBtn?.addEventListener("click", onReverseClick);
  controls?.resetBtn?.addEventListener("click", onResetClick);
  controls?.cardCloseBtn?.addEventListener("click", onCloseCard);

  const visibility = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
    },
    { rootMargin: "120px" },
  );
  visibility.observe(stageEl);

  const onResize = (): void => {
    const w = stageEl.clientWidth || 320;
    const h = stageEl.clientHeight || 320;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", onResize);

  const clock = new THREE.Clock();
  let rafId = 0;
  const animate = (): void => {
    rafId = requestAnimationFrame(animate);
    if (!onScreen || document.hidden) return;
    const t = clock.getElapsedTime();
    if (!isDragging && isPlaying) {
      globeGroup.rotation.y += 0.00065 * direction;
    }
    beacons.forEach((b, idx) => {
      const s = 1 + 0.35 * Math.sin(t * 3.5 + idx);
      b.scale.set(s, s, s);
    });
    ringMesh.rotation.z += 0.0008;
    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(rafId);
    visibility.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    domEl.removeEventListener("pointerdown", onPointerDown);
    domEl.removeEventListener("click", onClick);
    controls?.playBtn?.removeEventListener("click", onPlayClick);
    controls?.reverseBtn?.removeEventListener("click", onReverseClick);
    controls?.resetBtn?.removeEventListener("click", onResetClick);
    controls?.cardCloseBtn?.removeEventListener("click", onCloseCard);

    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose());
      }
    });
    globeTexture.dispose();
    renderer.dispose();
    if (stageEl.contains(domEl)) {
      stageEl.removeChild(domEl);
    }
  };
}

import * as THREE from 'three';

/**
 * Procedural architectural illustration textures:
 * fine hatching, cross-hatching, stone grain, and soft tonal gradients.
 * Palette stays within grayscale / warm cream / off-white / soft black.
 */

function makeCanvas(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx, size };
}

function toTexture(canvas, { repeatX = 2, repeatY = 2, anisotropy = 4 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/** Soft warm-cream base with fine parallel hatching for stone planes. */
export function createHatchTexture({
  base = '#ebe6dc',
  line = 'rgba(40,38,34,0.18)',
  spacing = 6,
  angle = -28,
  size = 256
} = {}) {
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.translate(-size, -size);
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  for (let y = -size; y < size * 2; y += spacing) {
    ctx.beginPath();
    ctx.moveTo(-size, y);
    ctx.lineTo(size * 2, y);
    ctx.stroke();
  }
  ctx.restore();

  // Soft vignette / tonal variation
  const grad = ctx.createRadialGradient(size * 0.35, size * 0.3, 10, size * 0.5, size * 0.55, size * 0.85);
  grad.addColorStop(0, 'rgba(255,252,245,0.12)');
  grad.addColorStop(1, 'rgba(30,28,24,0.08)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return toTexture(canvas, { repeatX: 3, repeatY: 3 });
}

/** Cross-hatching for recessed planes and deeper masonry. */
export function createCrossHatchTexture({
  base = '#d8d2c6',
  lineA = 'rgba(35,33,30,0.22)',
  lineB = 'rgba(35,33,30,0.14)',
  spacing = 7,
  size = 256
} = {}) {
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  const drawHatch = (angle, color, step) => {
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.translate(-size, -size);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    for (let y = -size; y < size * 2; y += step) {
      ctx.beginPath();
      ctx.moveTo(-size, y);
      ctx.lineTo(size * 2, y);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawHatch(-32, lineA, spacing);
  drawHatch(38, lineB, spacing + 1);

  return toTexture(canvas, { repeatX: 2.5, repeatY: 2.5 });
}

/** Subtle irregular stone / limestone grain. */
export function createStoneGrainTexture({
  base = '#e4dfd4',
  speck = 'rgba(55,52,46,0.12)',
  size = 256
} = {}) {
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = Math.random() * 1.6 + 0.3;
    ctx.fillStyle = speck;
    ctx.globalAlpha = 0.35 + Math.random() * 0.45;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Soft mortar-like horizontal joints
  ctx.strokeStyle = 'rgba(60,56,50,0.08)';
  ctx.lineWidth = 1;
  for (let y = 12; y < size; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y + (Math.random() - 0.5) * 2);
    ctx.lineTo(size, y + (Math.random() - 0.5) * 2);
    ctx.stroke();
  }

  return toTexture(canvas, { repeatX: 4, repeatY: 4 });
}

/** Vertical mullion / facade rhythm for towers. */
export function createFacadeRhythmTexture({
  base = '#cfc9bd',
  line = 'rgba(28,26,23,0.28)',
  spacing = 10,
  size = 256
} = {}) {
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = line;
  ctx.lineWidth = 1.25;
  for (let x = 0; x < size; x += spacing) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }

  // Light floor bands
  ctx.strokeStyle = 'rgba(40,38,34,0.1)';
  ctx.lineWidth = 1;
  for (let y = 0; y < size; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  return toTexture(canvas, { repeatX: 2, repeatY: 6 });
}

/** Soft elliptical contact shadow (grounded monument). */
export function createContactShadowTexture() {
  const { canvas, ctx, size } = makeCanvas(128);
  ctx.clearRect(0, 0, size, size);
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(20,18,16,0.38)');
  g.addColorStop(0.45, 'rgba(20,18,16,0.16)');
  g.addColorStop(1, 'rgba(20,18,16,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Shared texture cache so materials stay consistent across monuments. */
let _cache = null;

export function getArchitecturalTextures() {
  if (_cache) return _cache;

  _cache = {
    hatchCream: createHatchTexture({ base: '#efeae0', line: 'rgba(45,42,38,0.16)', spacing: 6 }),
    hatchStone: createHatchTexture({ base: '#d5cfc3', line: 'rgba(40,38,34,0.2)', spacing: 5, angle: -35 }),
    crossHatch: createCrossHatchTexture(),
    stoneGrain: createStoneGrainTexture(),
    facadeRhythm: createFacadeRhythmTexture(),
    darkHatch: createCrossHatchTexture({
      base: '#6e6a62',
      lineA: 'rgba(18,16,14,0.35)',
      lineB: 'rgba(18,16,14,0.22)',
      spacing: 6
    }),
    metalHatch: createHatchTexture({
      base: '#9a968c',
      line: 'rgba(25,23,20,0.22)',
      spacing: 4,
      angle: 12
    }),
    contactShadow: createContactShadowTexture()
  };

  return _cache;
}

export function disposeArchitecturalTextures() {
  if (!_cache) return;
  Object.values(_cache).forEach((tex) => {
    if (tex && typeof tex.dispose === 'function') tex.dispose();
  });
  _cache = null;
}

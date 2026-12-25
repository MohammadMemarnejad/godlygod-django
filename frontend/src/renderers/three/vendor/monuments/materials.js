import * as THREE from 'three';
import { getArchitecturalTextures } from './textures.js';

/**
 * Shared Architectural Materials for 3D Monuments
 * Visual language: minimalist architectural illustration —
 * warm cream, off-white, restrained grayscale, soft black.
 * Surfaces use procedural hatching / stone grain (not glossy plastic).
 */
export function createMonumentMaterials() {
  const tex = getArchitecturalTextures();

  const mat = (opts) =>
    new THREE.MeshStandardMaterial({
      roughness: 0.92,
      metalness: 0.02,
      flatShading: false,
      ...opts
    });

  return {
    // ── New York masonry & steel ──────────────────────────────
    nyConcrete: mat({
      color: 0xd8d2c6,
      map: tex.facadeRhythm,
      bumpMap: tex.hatchStone,
      bumpScale: 0.045,
      roughness: 0.9
    }),

    nyGranite: mat({
      color: 0xb8b2a6,
      map: tex.stoneGrain,
      bumpMap: tex.crossHatch,
      bumpScale: 0.06,
      roughness: 0.88
    }),

    nySteel: mat({
      color: 0x8a8680,
      map: tex.metalHatch,
      bumpMap: tex.hatchStone,
      bumpScale: 0.03,
      roughness: 0.55,
      metalness: 0.28
    }),

    nyGlow: new THREE.MeshStandardMaterial({
      color: 0xf4f0e6,
      emissive: 0xe8e2d4,
      emissiveIntensity: 0.35,
      roughness: 0.7,
      metalness: 0.05
    }),

    nyBronze: mat({
      color: 0x6a665c,
      map: tex.darkHatch,
      bumpMap: tex.stoneGrain,
      bumpScale: 0.05,
      roughness: 0.78,
      metalness: 0.18
    }),

    // ── London Gothic masonry ─────────────────────────────────
    londonStone: mat({
      color: 0xded8cc,
      map: tex.stoneGrain,
      bumpMap: tex.hatchCream,
      bumpScale: 0.05,
      roughness: 0.9
    }),

    londonStoneLight: mat({
      color: 0xece6da,
      map: tex.hatchCream,
      bumpMap: tex.hatchStone,
      bumpScale: 0.04,
      roughness: 0.88
    }),

    londonRoof: mat({
      color: 0x4a4742,
      map: tex.darkHatch,
      bumpMap: tex.crossHatch,
      bumpScale: 0.04,
      roughness: 0.82,
      metalness: 0.08
    }),

    londonClockFace: mat({
      color: 0xf7f3ea,
      emissive: 0xf0ebe0,
      emissiveIntensity: 0.18,
      roughness: 0.55,
      metalness: 0.02
    }),

    londonClockTrim: mat({
      color: 0x2c2a26,
      map: tex.darkHatch,
      roughness: 0.7,
      metalness: 0.15
    }),

    // ── Pasargadae limestone / basalt ─────────────────────────
    cyrusLimestone: mat({
      color: 0xe4dfd4,
      map: tex.stoneGrain,
      bumpMap: tex.hatchCream,
      bumpScale: 0.055,
      roughness: 0.93
    }),

    cyrusStoneHighlight: mat({
      color: 0xcfc9bd,
      map: tex.hatchStone,
      bumpMap: tex.crossHatch,
      bumpScale: 0.05,
      roughness: 0.9
    }),

    persianGold: mat({
      color: 0x8f8a7e,
      map: tex.metalHatch,
      bumpMap: tex.hatchStone,
      bumpScale: 0.035,
      roughness: 0.62,
      metalness: 0.22
    }),

    // ── Vitruvian Doric marble ────────────────────────────────
    vitruvianMarble: mat({
      color: 0xe7e1d4,
      map: tex.stoneGrain,
      bumpMap: tex.hatchCream,
      bumpScale: 0.05,
      roughness: 0.91
    }),

    vitruvianStone: mat({
      color: 0xc9c3b6,
      map: tex.hatchStone,
      bumpMap: tex.crossHatch,
      bumpScale: 0.045,
      roughness: 0.88
    }),

    // ── Shared illustration accents ───────────────────────────
    recessShade: mat({
      color: 0x3a3834,
      map: tex.darkHatch,
      roughness: 0.95
    }),

    creamAccent: mat({
      color: 0xf3eee4,
      map: tex.hatchCream,
      roughness: 0.85
    }),

    // Soft ground contact shadow (shared texture)
    _contactShadowTex: tex.contactShadow
  };
}

/**
 * Soft elliptical contact shadow under a monument (does not affect layout).
 */
export function addContactShadow(group, materials, { width = 12, depth = 10, y = 0.02 } = {}) {
  const geo = new THREE.PlaneGeometry(width, depth);
  const mat = new THREE.MeshBasicMaterial({
    map: materials._contactShadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.9
  });
  const shadow = new THREE.Mesh(geo, mat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = y;
  shadow.name = 'ContactShadow';
  group.add(shadow);
  return shadow;
}

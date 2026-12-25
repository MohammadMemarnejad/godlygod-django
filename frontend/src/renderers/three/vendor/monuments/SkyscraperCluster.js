import * as THREE from 'three';
import { addContactShadow } from './materials.js';

/**
 * Midtown skyscraper cluster — varied Art Deco / modern shafts with
 * setbacks, vertical ribs, and restrained mechanical crowns.
 */
export function createSkyscraperCluster(materials) {
  const group = new THREE.Group();
  group.name = 'SkyscraperCluster';

  const towers = [
    { h: 30, w: 5.5, d: 5.0, setbacks: true },
    { h: 38, w: 6.2, d: 5.5, setbacks: true },
    { h: 24, w: 4.8, d: 4.6, setbacks: false },
    { h: 44, w: 7.0, d: 6.0, setbacks: true },
    { h: 33, w: 5.6, d: 5.2, setbacks: false },
    { h: 27, w: 6.0, d: 5.4, setbacks: true },
    { h: 36, w: 5.0, d: 4.8, setbacks: false }
  ];

  towers.forEach((t, i) => {
    const angle = (i / towers.length) * Math.PI * 2;
    const dist = 13 + (i % 3) * 5.5;
    const cx = Math.cos(angle) * dist;
    const cz = Math.sin(angle) * dist;
    const mat = i % 2 === 0 ? materials.nyGranite : materials.nyConcrete;

    if (t.setbacks) {
      const tiers = [
        { w: t.w, d: t.d, h: t.h * 0.45 },
        { w: t.w * 0.78, d: t.d * 0.78, h: t.h * 0.35 },
        { w: t.w * 0.55, d: t.d * 0.55, h: t.h * 0.2 }
      ];
      let y = 0;
      tiers.forEach((tier, ti) => {
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(tier.w, tier.h, tier.d),
          ti === 2 ? materials.nySteel : mat
        );
        mesh.position.set(cx, y + tier.h / 2, cz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        y += tier.h;
      });

      // Vertical ribs on main shaft
      for (let r = -1; r <= 1; r++) {
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, tiers[0].h * 0.9, 0.15),
          materials.nySteel
        );
        rib.position.set(cx + r * t.w * 0.28, tiers[0].h * 0.5, cz + t.d / 2 + 0.05);
        group.add(rib);
      }
    } else {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), mat);
      mesh.position.set(cx, t.h / 2, cz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);

      // Flat mechanical penthouse
      const pent = new THREE.Mesh(
        new THREE.BoxGeometry(t.w * 0.55, 2.2, t.d * 0.55),
        materials.nySteel
      );
      pent.position.set(cx, t.h + 1.1, cz);
      pent.castShadow = true;
      group.add(pent);
    }

    // Occasional angled crown
    if (i % 3 === 0) {
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(t.w * 0.38, 4.2, 4),
        materials.nySteel
      );
      roof.position.set(cx, t.h + 2.1, cz);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      group.add(roof);
    }
  });

  addContactShadow(group, materials, { width: 42, depth: 42 });

  return group;
}

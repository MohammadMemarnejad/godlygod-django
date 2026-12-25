import * as THREE from 'three';
import { addContactShadow } from './materials.js';

/**
 * Chrysler Building — Art Deco shaft with signature terraced sunburst
 * crown (triangular windows) and stainless needle spire.
 */
export function createChryslerBuilding(materials) {
  const group = new THREE.Group();
  group.name = 'ChryslerBuilding';

  const addBox = (w, h, d, y, mat) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.y = y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Street podium
  addBox(8.8, 8, 8.8, 4, materials.nyGranite);
  addBox(9.1, 0.35, 9.1, 8.15, materials.nySteel);

  // Main shaft
  addBox(5.8, 26, 5.8, 21.3, materials.nyConcrete);

  // Vertical mullion ribs
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 25, 0.2), materials.nySteel);
    rib.position.set(i * 1.05, 21.3, 2.95);
    rib.castShadow = true;
    group.add(rib);
    const ribB = rib.clone();
    ribB.position.z = -2.95;
    group.add(ribB);
  }

  // Eagle-ledge setback (61st-floor motif suggested as corner braces)
  addBox(4.6, 4.5, 4.6, 36.55, materials.nyConcrete);
  [[-2.1, 2.1], [2.1, 2.1], [-2.1, -2.1], [2.1, -2.1]].forEach(([x, z]) => {
    const eagle = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 1.4, 3),
      materials.nySteel
    );
    eagle.position.set(x, 39.2, z);
    eagle.rotation.z = x > 0 ? 0.55 : -0.55;
    eagle.rotation.x = z > 0 ? -0.35 : 0.35;
    eagle.castShadow = true;
    group.add(eagle);
  });

  // Upper square drum before crown
  addBox(3.6, 3.2, 3.6, 40.4, materials.nyGranite);

  // Terraced sunburst crown — concentric arches with triangular window wedges
  const crownTiers = [
    { r: 2.55, h: 2.4, y: 43.2, wedges: 8 },
    { r: 2.05, h: 2.2, y: 45.5, wedges: 8 },
    { r: 1.55, h: 2.0, y: 47.6, wedges: 8 },
    { r: 1.05, h: 1.8, y: 49.5, wedges: 6 },
    { r: 0.65, h: 1.5, y: 51.15, wedges: 6 }
  ];

  crownTiers.forEach((tier) => {
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(tier.r * 0.92, tier.r, tier.h, 24),
      materials.nySteel
    );
    drum.position.y = tier.y;
    drum.castShadow = true;
    group.add(drum);

    // Triangular sunburst window wedges (Chrysler signature)
    for (let i = 0; i < tier.wedges; i++) {
      const ang = (i / tier.wedges) * Math.PI * 2;
      const wedge = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, tier.h * 0.85, 3),
        materials.creamAccent
      );
      wedge.position.set(
        Math.cos(ang) * tier.r * 0.88,
        tier.y,
        Math.sin(ang) * tier.r * 0.88
      );
      wedge.lookAt(0, tier.y, 0);
      wedge.rotateX(Math.PI / 2);
      group.add(wedge);
    }
  });

  // Needle spire
  const needle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.55, 9.5, 12),
    materials.nySteel
  );
  needle.position.y = 56.4;
  needle.castShadow = true;
  group.add(needle);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), materials.nyGlow);
  tip.position.y = 61.3;
  group.add(tip);

  addContactShadow(group, materials, { width: 14, depth: 14 });

  return group;
}

import * as THREE from 'three';
import { addContactShadow } from './materials.js';

/**
 * Tomb of Cyrus the Great at Pasargadae —
 * six stepped limestone plinths, rectangular chamber, low portal,
 * and a simple gabled stone roof. Archaeological proportions preserved.
 */
export function createTombOfCyrus(materials) {
  const group = new THREE.Group();
  group.name = 'TombOfCyrus';

  // Real structure: lower steps are taller; plan is slightly rectangular.
  // Six plinth tiers rising to the chamber podium.
  const tiers = [
    { w: 15.5, d: 13.8, h: 1.65 },
    { w: 13.8, d: 12.2, h: 1.25 },
    { w: 12.1, d: 10.7, h: 1.2 },
    { w: 10.5, d: 9.3, h: 1.05 },
    { w: 9.0, d: 8.0, h: 1.0 },
    { w: 7.6, d: 6.8, h: 0.95 }
  ];

  let currentY = 0;
  tiers.forEach((t, i) => {
    const geo = new THREE.BoxGeometry(t.w, t.h, t.d);
    const mat = i % 2 === 0 ? materials.cyrusLimestone : materials.cyrusStoneHighlight;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = currentY + t.h / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    // Subtle edge bevel course (plane separation)
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(t.w + 0.08, 0.08, t.d + 0.08),
      materials.recessShade
    );
    edge.position.y = currentY + t.h - 0.02;
    group.add(edge);

    currentY += t.h;
  });

  // Chamber
  const chamberW = 6.2;
  const chamberH = 4.0;
  const chamberD = 5.5;

  const chamber = new THREE.Mesh(
    new THREE.BoxGeometry(chamberW, chamberH, chamberD),
    materials.cyrusStoneHighlight
  );
  chamber.position.y = currentY + chamberH / 2;
  chamber.castShadow = true;
  chamber.receiveShadow = true;
  group.add(chamber);

  // Masonry course lines on chamber
  for (let i = 1; i <= 3; i++) {
    const course = new THREE.Mesh(
      new THREE.BoxGeometry(chamberW + 0.02, 0.06, chamberD + 0.02),
      materials.cyrusLimestone
    );
    course.position.y = currentY + (chamberH * i) / 4;
    group.add(course);
  }

  // Narrow low portal (historically very small entrance)
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 2.5, 0.25),
    materials.persianGold
  );
  frame.position.set(0, currentY + 1.25, chamberD / 2 + 0.05);
  group.add(frame);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 2.05, 0.2),
    materials.recessShade
  );
  door.position.set(0, currentY + 1.05, chamberD / 2 + 0.18);
  group.add(door);

  // Lintel
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.3, 0.35),
    materials.cyrusLimestone
  );
  lintel.position.set(0, currentY + 2.45, chamberD / 2 + 0.12);
  group.add(lintel);

  currentY += chamberH;

  // Gabled stone roof with triangular pediment
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-chamberW / 2 - 0.25, 0);
  roofShape.lineTo(0, 2.05);
  roofShape.lineTo(chamberW / 2 + 0.25, 0);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    steps: 1,
    depth: chamberD + 0.55,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 2
  });
  roofGeo.center();
  const roof = new THREE.Mesh(roofGeo, materials.cyrusLimestone);
  roof.position.set(0, currentY + 1.0, 0);
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Ridge beam suggestion
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.15, chamberD + 0.7),
    materials.persianGold
  );
  ridge.position.set(0, currentY + 2.0, 0);
  group.add(ridge);

  addContactShadow(group, materials, { width: 20, depth: 18 });

  return group;
}

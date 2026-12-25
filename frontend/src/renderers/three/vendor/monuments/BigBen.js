import * as THREE from 'three';
import { addContactShadow } from './materials.js';

/**
 * Big Ben (Elizabeth Tower) — neo-Gothic clock tower with corner turrets,
 * four luminous dials with hands, belfry lantern, and pyramidal spire.
 */
export function createBigBen(materials) {
  const group = new THREE.Group();
  group.name = 'BigBen';

  // Plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.2, 7.6), materials.londonStone);
  plinth.position.y = 1.6;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Base stage with belt course
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.0, 8, 7.0), materials.londonStone);
  base.position.y = 7.2;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.4, 7.3), materials.londonStoneLight);
  belt.position.y = 11.3;
  group.add(belt);

  // Main shaft
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(6.0, 28, 6.0), materials.londonStoneLight);
  shaft.position.y = 25.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  // Vertical Gothic tracery recesses on each face
  const faces = [
    { pos: [0, 25.5, 3.05], rot: 0, w: 4.2, d: 0.1 },
    { pos: [0, 25.5, -3.05], rot: 0, w: 4.2, d: 0.1 },
    { pos: [3.05, 25.5, 0], rot: Math.PI / 2, w: 4.2, d: 0.1 },
    { pos: [-3.05, 25.5, 0], rot: Math.PI / 2, w: 4.2, d: 0.1 }
  ];
  faces.forEach((f) => {
    const recess = new THREE.Mesh(
      new THREE.BoxGeometry(f.w, 24, f.d),
      materials.recessShade
    );
    recess.position.set(...f.pos);
    group.add(recess);

    // Lancet window suggestions
    for (let yi = 0; yi < 5; yi++) {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 2.4, 0.12),
        materials.recessShade
      );
      const y = 16 + yi * 4.2;
      if (f.pos[2] !== 0) {
        win.position.set(0, y, f.pos[2] > 0 ? 3.12 : -3.12);
      } else {
        win.position.set(f.pos[0] > 0 ? 3.12 : -3.12, y, 0);
        win.rotation.y = Math.PI / 2;
      }
      group.add(win);
    }
  });

  // Corner buttress turrets rising the full shaft
  const corners = [
    [-3.15, -3.15],
    [3.15, -3.15],
    [-3.15, 3.15],
    [3.15, 3.15]
  ];
  corners.forEach(([cx, cz]) => {
    const turret = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 30, 0.85),
      materials.londonStone
    );
    turret.position.set(cx, 26.5, cz);
    turret.castShadow = true;
    group.add(turret);

    const pin = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 2.8, 4),
      materials.londonRoof
    );
    pin.position.set(cx, 43.2, cz);
    pin.rotation.y = Math.PI / 4;
    pin.castShadow = true;
    group.add(pin);
  });

  // Clock stage (slightly overhanging)
  const clockStage = new THREE.Mesh(
    new THREE.BoxGeometry(7.4, 8.2, 7.4),
    materials.londonStone
  );
  clockStage.position.y = 45.6;
  clockStage.castShadow = true;
  group.add(clockStage);

  // Four clock dials with hands
  const dialY = 45.6;
  const dialZ = 3.75;
  const clockFaces = [
    { pos: [0, dialY, dialZ], rotY: 0 },
    { pos: [0, dialY, -dialZ], rotY: Math.PI },
    { pos: [-dialZ, dialY, 0], rotY: -Math.PI / 2 },
    { pos: [dialZ, dialY, 0], rotY: Math.PI / 2 }
  ];

  clockFaces.forEach(({ pos, rotY }) => {
    const face = new THREE.Mesh(
      new THREE.CircleGeometry(2.15, 32),
      materials.londonClockFace
    );
    face.position.set(...pos);
    face.rotation.y = rotY;
    group.add(face);

    const trim = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.4, 32),
      materials.londonClockTrim
    );
    trim.position.set(...pos);
    trim.rotation.y = rotY;
    // Nudge slightly outward
    const n = new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY));
    trim.position.addScaledVector(n, 0.02);
    group.add(trim);

    // Hour & minute hands (illustration-style)
    const hour = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.0, 0.06),
      materials.londonClockTrim
    );
    hour.position.set(...pos);
    hour.rotation.y = rotY;
    hour.position.addScaledVector(n, 0.04);
    hour.position.y += 0.35;
    group.add(hour);

    const minute = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.55, 0.05),
      materials.londonClockTrim
    );
    minute.position.set(...pos);
    minute.rotation.y = rotY;
    minute.rotation.z = Math.PI / 3;
    minute.position.addScaledVector(n, 0.05);
    group.add(minute);

    // Center boss
    const boss = new THREE.Mesh(
      new THREE.CircleGeometry(0.18, 12),
      materials.londonClockTrim
    );
    boss.position.set(...pos);
    boss.rotation.y = rotY;
    boss.position.addScaledVector(n, 0.06);
    group.add(boss);
  });

  // Belfry / lantern with open arches suggested as recesses
  const lantern = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 5.5, 5.6),
    materials.londonRoof
  );
  lantern.position.y = 52.45;
  lantern.castShadow = true;
  group.add(lantern);

  [[0, 2.85], [0, -2.85], [2.85, 0], [-2.85, 0]].forEach(([x, z], i) => {
    const arch = new THREE.Mesh(
      new THREE.BoxGeometry(i < 2 ? 2.2 : 0.15, 3.2, i < 2 ? 0.15 : 2.2),
      materials.creamAccent
    );
    arch.position.set(x, 52.2, z);
    group.add(arch);
  });

  // Pyramidal Gothic spire (aligned to square plan)
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(3.5, 13, 4),
    materials.londonRoof
  );
  spire.position.y = 61.7;
  spire.rotation.y = Math.PI / 4;
  spire.castShadow = true;
  group.add(spire);

  // Intermediate spire collar
  const collar = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.5, 2.4),
    materials.londonStoneLight
  );
  collar.position.y = 56.5;
  group.add(collar);

  // Apex finial + Ayrton light suggestion
  const finial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.28, 2.8, 8),
    materials.londonClockTrim
  );
  finial.position.y = 69.5;
  group.add(finial);

  const light = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), materials.nyGlow);
  light.position.y = 71.1;
  group.add(light);

  addContactShadow(group, materials, { width: 12, depth: 12 });

  return group;
}

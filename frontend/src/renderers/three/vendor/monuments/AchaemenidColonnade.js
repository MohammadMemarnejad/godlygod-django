import * as THREE from 'three';
import { addContactShadow } from './materials.js';

/**
 * Classical Achaemenid fluted column — stepped plinth, bell / lotus base,
 * fluted shaft, and twin-bull (double-protome) capital.
 */
export function createAchaemenidColumn(materials) {
  const group = new THREE.Group();
  group.name = 'AchaemenidColumn';

  // Two-step square plinth
  const plinth1 = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.35, 2.5),
    materials.cyrusLimestone
  );
  plinth1.position.y = 0.175;
  plinth1.castShadow = true;
  plinth1.receiveShadow = true;
  group.add(plinth1);

  const plinth2 = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.35, 2.1),
    materials.cyrusStoneHighlight
  );
  plinth2.position.y = 0.525;
  plinth2.castShadow = true;
  plinth2.receiveShadow = true;
  group.add(plinth2);

  // Bell-shaped lotus base (inverted flare)
  const torus = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.25, 0.55, 20),
    materials.cyrusStoneHighlight
  );
  torus.position.y = 0.95;
  torus.castShadow = true;
  group.add(torus);

  const bell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 1.05, 1.0, 20),
    materials.cyrusLimestone
  );
  bell.position.y = 1.7;
  bell.castShadow = true;
  bell.receiveShadow = true;
  group.add(bell);

  // Lotus petal ridges around base
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.85, 0.08),
      materials.persianGold
    );
    petal.position.set(Math.cos(ang) * 0.95, 1.65, Math.sin(ang) * 0.95);
    petal.lookAt(0, 1.65, 0);
    group.add(petal);
  }

  // Fluted shaft — core + vertical flute ribs
  const shaftH = 13.2;
  const shaftY = 2.35 + shaftH / 2;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.72, shaftH, 24),
    materials.cyrusLimestone
  );
  shaft.position.y = shaftY;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const flute = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, shaftH * 0.98, 0.09),
      materials.recessShade
    );
    flute.position.set(
      Math.cos(ang) * 0.64,
      shaftY,
      Math.sin(ang) * 0.64
    );
    flute.lookAt(0, shaftY, 0);
    group.add(flute);
  }

  // Necking ring beneath capital
  const neck = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.1, 8, 24),
    materials.persianGold
  );
  neck.rotation.x = Math.PI / 2;
  neck.position.y = 2.35 + shaftH + 0.15;
  group.add(neck);

  // Abacus / capital block
  const abacusY = 2.35 + shaftH + 0.7;
  const abacus = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.7, 1.5),
    materials.cyrusStoneHighlight
  );
  abacus.position.y = abacusY;
  abacus.castShadow = true;
  group.add(abacus);

  // Twin-bull protomes (simplified heads facing opposite directions)
  [-1, 1].forEach((side) => {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.7, 0.85),
      materials.persianGold
    );
    body.position.set(side * 1.15, abacusY + 0.55, 0);
    body.castShadow = true;
    group.add(body);

    // Head / muzzle
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.45, 0.55),
      materials.persianGold
    );
    head.position.set(side * 1.75, abacusY + 0.55, 0);
    head.castShadow = true;
    group.add(head);

    // Horns
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.1, 0.7, 5),
      materials.creamAccent
    );
    horn.position.set(side * 1.55, abacusY + 1.05, 0.2);
    horn.rotation.z = side * -0.5;
    group.add(horn);

    const horn2 = horn.clone();
    horn2.position.z = -0.2;
    group.add(horn2);
  });

  // Beam seat across bulls
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.35, 0.7),
    materials.cyrusLimestone
  );
  beam.position.y = abacusY + 1.05;
  beam.castShadow = true;
  group.add(beam);

  return group;
}

/**
 * Ceremonial Achaemenid colonnade avenue with stone terrace.
 */
export function createPasargadaeColonnade(materials) {
  const group = new THREE.Group();
  group.name = 'PasargadaeColonnade';

  const colCount = 6;
  const spacing = 7.5;

  for (let i = 0; i < colCount; i++) {
    const colL = createAchaemenidColumn(materials);
    colL.position.set(-14, 0, (i - colCount / 2) * spacing);
    group.add(colL);

    const colR = createAchaemenidColumn(materials);
    colR.position.set(14, 0, (i - colCount / 2) * spacing);
    group.add(colR);
  }

  // Ceremonial terrace with subtle hatch plane
  const terrace = new THREE.Mesh(
    new THREE.BoxGeometry(40, 0.45, colCount * spacing + 10),
    materials.cyrusLimestone
  );
  terrace.position.set(0, 0.22, 0);
  terrace.receiveShadow = true;
  group.add(terrace);

  // Terrace edge course
  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(40.3, 0.2, colCount * spacing + 10.3),
    materials.cyrusStoneHighlight
  );
  edge.position.set(0, 0.5, 0);
  edge.receiveShadow = true;
  group.add(edge);

  addContactShadow(group, materials, { width: 48, depth: colCount * spacing + 14 });

  return group;
}

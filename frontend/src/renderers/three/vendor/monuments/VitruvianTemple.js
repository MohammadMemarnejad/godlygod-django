import * as THREE from 'three';
import { addContactShadow } from './materials.js';

/**
 * Prostylos hexastyle Doric temple after Vitruvius, De Architectura III–IV.
 * Module = lower radius. Column with capital = 14 modules (7 diameters).
 * Eustyle clear spacing = 2.25 diameters. Crepidoma has three steps.
 * Tympanum rise = 1/9 of the cornice span.
 */
function createDoricColumn(materials, mod) {
  const group = new THREE.Group();
  group.name = 'VitruvianDoricColumn';

  const capitalH = mod;
  const shaftH = 13 * mod;
  const bottomR = mod;
  const topR = mod * 0.84;

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(topR, bottomR, shaftH, 20),
    materials.vitruvianMarble
  );
  shaft.position.y = shaftH / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  const fluteCount = 20;
  for (let i = 0; i < fluteCount; i++) {
    const ang = (i / fluteCount) * Math.PI * 2;
    const flute = new THREE.Mesh(
      new THREE.BoxGeometry(mod * 0.09, shaftH * 0.97, mod * 0.11),
      materials.recessShade
    );
    const radius = ((bottomR + topR) / 2) * 0.94;
    flute.position.set(Math.cos(ang) * radius, shaftH / 2, Math.sin(ang) * radius);
    flute.lookAt(0, shaftH / 2, 0);
    group.add(flute);
  }

  const echinus = new THREE.Mesh(
    new THREE.CylinderGeometry(bottomR * 1.08, topR * 0.98, capitalH * 0.62, 20),
    materials.vitruvianStone
  );
  echinus.position.y = shaftH + capitalH * 0.31;
  echinus.castShadow = true;
  group.add(echinus);

  const abacusW = 2.25 * mod;
  const abacus = new THREE.Mesh(
    new THREE.BoxGeometry(abacusW, capitalH * 0.38, abacusW),
    materials.vitruvianStone
  );
  abacus.position.y = shaftH + capitalH * 0.81;
  abacus.castShadow = true;
  group.add(abacus);

  return group;
}

function createPediment(span, rise, depth, material) {
  const shape = new THREE.Shape();
  shape.moveTo(-span / 2, 0);
  shape.lineTo(span / 2, 0);
  shape.lineTo(0, rise);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createVitruvianTemple(materials) {
  const group = new THREE.Group();
  group.name = 'VitruvianDoricTemple';

  const mod = 0.46;
  const colH = 14 * mod;
  const ctc = 6.5 * mod;
  const columnCount = 6;
  const span = (columnCount - 1) * ctc;
  const cellaDepth = 16 * mod;
  const pronaos = ctc * 1.35;
  const bodyDepth = cellaDepth + pronaos;
  const bodyWidth = span + 2.6 * mod;

  const rise = 0.32;
  const tread = 0.72;
  const steps = 3;
  for (let s = 0; s < steps; s++) {
    const inset = (steps - 1 - s) * tread;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(bodyWidth + 2.4 + inset * 2, rise, bodyDepth + 3.4 + inset * 2),
      s % 2 === 0 ? materials.vitruvianMarble : materials.vitruvianStone
    );
    step.position.y = rise * (s + 0.5);
    step.position.z = -bodyDepth / 2 + 0.6;
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }
  const podiumY = rise * steps;
  const frontZ = 0.35;

  for (let i = 0; i < columnCount; i++) {
    const column = createDoricColumn(materials, mod);
    column.position.set(-span / 2 + i * ctc, podiumY, frontZ);
    group.add(column);
  }

  const entW = span + 2.8 * mod;
  const archH = mod;
  const friezeH = 1.5 * mod;
  const corniceH = 0.55 * mod;
  const entD = 1.4 * mod;
  const entY = podiumY + colH;

  const architrave = new THREE.Mesh(
    new THREE.BoxGeometry(entW, archH, entD),
    materials.vitruvianMarble
  );
  architrave.position.set(0, entY + archH / 2, frontZ);
  architrave.castShadow = true;
  group.add(architrave);

  const trigW = mod;
  const trigH = friezeH * 0.92;
  const trigY = entY + archH + friezeH / 2;
  const trigXs = [];
  for (let i = 0; i < columnCount; i++) trigXs.push(-span / 2 + i * ctc);
  for (let i = 0; i < columnCount - 1; i++) trigXs.push(-span / 2 + (i + 0.5) * ctc);
  trigXs.push(-span / 2 - ctc * 0.38, span / 2 + ctc * 0.38);

  trigXs.forEach((x) => {
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(trigW, trigH, entD + 0.08),
      materials.vitruvianStone
    );
    block.position.set(x, trigY, frontZ);
    block.castShadow = true;
    group.add(block);

    for (let glyph = -1; glyph <= 1; glyph++) {
      const groove = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, trigH * 0.84, 0.05),
        materials.recessShade
      );
      groove.position.set(x + glyph * trigW * 0.28, trigY, frontZ + entD / 2 + 0.02);
      group.add(groove);
    }
  });

  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(entW + 0.7, corniceH, entD + 0.5),
    materials.vitruvianMarble
  );
  const corniceY = entY + archH + friezeH + corniceH / 2;
  cornice.position.set(0, corniceY, frontZ);
  cornice.castShadow = true;
  group.add(cornice);

  const pedSpan = entW + 0.35;
  const pediment = createPediment(pedSpan, pedSpan / 9, entD * 0.9, materials.vitruvianStone);
  pediment.position.set(0, corniceY + corniceH / 2, frontZ);
  group.add(pediment);

  const cellaW = span - ctc * 0.2;
  const cellaH = colH * 0.92;
  const cellaZ = frontZ - pronaos - cellaDepth / 2;
  const cella = new THREE.Mesh(
    new THREE.BoxGeometry(cellaW, cellaH, cellaDepth),
    materials.vitruvianMarble
  );
  cella.position.set(0, podiumY + cellaH / 2, cellaZ);
  cella.castShadow = true;
  cella.receiveShadow = true;
  group.add(cella);

  const doorH = colH * 0.62;
  const doorW = doorH / 2.15;
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(doorW + 0.36, doorH + 0.28, 0.2),
    materials.vitruvianStone
  );
  frame.position.set(0, podiumY + (doorH + 0.28) / 2, cellaZ + cellaDepth / 2 + 0.04);
  group.add(frame);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, doorH, 0.14),
    materials.recessShade
  );
  door.position.set(0, podiumY + doorH / 2, cellaZ + cellaDepth / 2 + 0.1);
  group.add(door);

  const antaW = 0.9 * mod;
  [-1, 1].forEach((side) => {
    const anta = new THREE.Mesh(
      new THREE.BoxGeometry(antaW, cellaH, pronaos * 0.95),
      materials.vitruvianStone
    );
    anta.position.set(
      side * (cellaW / 2 - antaW / 2),
      podiumY + cellaH / 2,
      frontZ - (pronaos * 0.95) / 2 - 0.2
    );
    anta.castShadow = true;
    group.add(anta);
  });

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(cellaW + 0.45, 0.28, cellaDepth + pronaos * 0.35),
    materials.vitruvianStone
  );
  roof.position.set(0, podiumY + cellaH + 0.16, cellaZ + pronaos * 0.08);
  roof.castShadow = true;
  group.add(roof);

  addContactShadow(group, materials, {
    width: bodyWidth + 10,
    depth: bodyDepth + 8,
    y: 0.02
  });

  return group;
}

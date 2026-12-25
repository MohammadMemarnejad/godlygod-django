import * as THREE from 'three';
import { addContactShadow } from './materials.js';

/**
 * Tower Bridge — twin Victorian Gothic towers, high-level walkways,
 * suspension chains, and central bascule roadway.
 */
export function createTowerBridge(materials) {
  const group = new THREE.Group();
  group.name = 'TowerBridge';

  const towerSpan = 18;

  const buildTower = (tx) => {
    // River pier
    const pier = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.2, 8.5), materials.londonStone);
    pier.position.set(tx, 2.1, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);

    // Pier waterline course
    const course = new THREE.Mesh(
      new THREE.BoxGeometry(7.1, 0.35, 8.8),
      materials.londonStoneLight
    );
    course.position.set(tx, 4.3, 0);
    group.add(course);

    // Main Gothic tower body
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 20, 6.2),
      materials.londonStoneLight
    );
    tower.position.set(tx, 14.5, 0);
    tower.castShadow = true;
    tower.receiveShadow = true;
    group.add(tower);

    // Vertical recesses (window stacks)
    [-1.2, 1.2].forEach((oz) => {
      const recess = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 14, 0.15),
        materials.recessShade
      );
      recess.position.set(tx, 13, oz > 0 ? 3.15 : -3.15);
      group.add(recess);
    });

    // Upper gallery band
    const gallery = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 2.2, 6.8),
      materials.londonStone
    );
    gallery.position.set(tx, 25.2, 0);
    gallery.castShadow = true;
    group.add(gallery);

    // Corner turrets with conical roofs
    [[-2.5, -3.15], [2.5, -3.15], [-2.5, 3.15], [2.5, 3.15]].forEach(([cx, cz]) => {
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.45, 22, 8),
        materials.londonStone
      );
      shaft.position.set(tx + cx, 15.5, cz);
      shaft.castShadow = true;
      group.add(shaft);

      const tur = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, 3.2, 4),
        materials.londonRoof
      );
      tur.position.set(tx + cx, 28.2, cz);
      tur.rotation.y = Math.PI / 4;
      tur.castShadow = true;
      group.add(tur);
    });

    // Main tower roof pavilion
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(3.0, 5.5, 4),
      materials.londonRoof
    );
    roof.position.set(tx, 29.5, 0);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    group.add(roof);

    // Finial
    const fin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.2, 1.8, 6),
      materials.londonClockTrim
    );
    fin.position.set(tx, 32.8, 0);
    group.add(fin);
  };

  buildTower(-towerSpan / 2);
  buildTower(towerSpan / 2);

  // Twin high-level walkways with lattice suggestion
  [-1.55, 1.55].forEach((z) => {
    const walk = new THREE.Mesh(
      new THREE.BoxGeometry(towerSpan, 1.0, 1.8),
      materials.londonRoof
    );
    walk.position.set(0, 24.2, z);
    walk.castShadow = true;
    group.add(walk);

    // Lattice X braces (minimal)
    for (let i = -3; i <= 3; i++) {
      const brace = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 2.4, 0.1),
        materials.londonClockTrim
      );
      brace.position.set(i * 2.2, 23.4, z);
      brace.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.55;
      group.add(brace);
    }
  });

  // Upper walkway roof
  const walkRoof = new THREE.Mesh(
    new THREE.BoxGeometry(towerSpan + 0.5, 0.35, 4.2),
    materials.londonRoof
  );
  walkRoof.position.set(0, 25.0, 0);
  group.add(walkRoof);

  // Suspension chain arcs (simplified catenary as segmented boxes)
  const addChain = (zSide) => {
    const segs = 10;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = -towerSpan / 2 + t * towerSpan;
      // Parabolic dip between towers
      const y = 22 - 6 * Math.sin(t * Math.PI);
      const link = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.18, 0.18),
        materials.londonClockTrim
      );
      link.position.set(x, y, zSide);
      // Tilt along chain
      const nextT = Math.min(1, t + 0.05);
      const nextY = 22 - 6 * Math.sin(nextT * Math.PI);
      link.rotation.z = Math.atan2(nextY - y, 0.9);
      group.add(link);
    }
  };
  addChain(2.6);
  addChain(-2.6);

  // Side approach spans
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(towerSpan * 2.3, 0.7, 5.2),
    materials.londonStone
  );
  deck.position.set(0, 4.6, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Central bascule leaves (slightly separated)
  [-3.2, 3.2].forEach((x) => {
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 0.45, 4.6),
      materials.nySteel
    );
    leaf.position.set(x, 5.05, 0);
    leaf.castShadow = true;
    group.add(leaf);
  });

  // Side suspension towers / abutments hint
  [-towerSpan * 1.05, towerSpan * 1.05].forEach((x) => {
    const abut = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 5, 5.5),
      materials.londonStone
    );
    abut.position.set(x, 2.5, 0);
    abut.castShadow = true;
    abut.receiveShadow = true;
    group.add(abut);
  });

  addContactShadow(group, materials, { width: 48, depth: 16 });

  return group;
}

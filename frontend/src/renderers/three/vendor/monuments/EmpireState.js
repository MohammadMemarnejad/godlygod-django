import * as THREE from 'three';
import { addContactShadow } from './materials.js';

/**
 * Empire State Building — Art Deco stepped setbacks, vertical mullions,
 * and multi-stage mooring mast. Minimalist architectural illustration form.
 * Proportions follow the real tower's cascading setback silhouette.
 */
export function createEmpireStateBuilding(materials) {
  const group = new THREE.Group();
  group.name = 'EmpireStateBuilding';

  const addBox = (w, h, d, y, mat, { cast = true, receive = true } = {}) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.y = y;
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    group.add(mesh);
    return mesh;
  };

  // Tier 1: 5th Avenue base podium (wider street frontage)
  addBox(11.2, 6.5, 9.4, 3.25, materials.nyGranite);

  // Base cornice / belt course
  addBox(11.5, 0.45, 9.7, 6.7, materials.nySteel);

  // Tier 2: Lower shaft (broad)
  addBox(8.6, 14, 7.2, 13.9, materials.nyConcrete);

  // Tier 3: Mid shaft setback
  addBox(7.0, 16, 5.8, 28.9, materials.nyConcrete);

  // Tier 4: Upper shaft
  addBox(5.4, 12, 4.5, 42.9, materials.nyConcrete);

  // Tier 5: Observation setback
  addBox(4.0, 6.5, 3.4, 52.15, materials.nyGranite);

  // Tier 6: Mast pedestal
  addBox(2.8, 3.2, 2.4, 57.0, materials.nySteel);

  // Mooring mast stages (cylindrical Art Deco antenna)
  const mastStages = [
    { rTop: 1.05, rBot: 1.25, h: 3.2, y: 60.2 },
    { rTop: 0.7, rBot: 1.0, h: 3.6, y: 63.6 },
    { rTop: 0.35, rBot: 0.65, h: 4.2, y: 67.5 },
    { rTop: 0.08, rBot: 0.32, h: 5.5, y: 72.35 }
  ];
  mastStages.forEach((s) => {
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(s.rTop, s.rBot, s.h, 16),
      materials.nySteel
    );
    mast.position.y = s.y;
    mast.castShadow = true;
    group.add(mast);
  });

  // Beacon tip
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), materials.nyGlow);
  tip.position.y = 75.3;
  group.add(tip);

  // Vertical facade mullions (front / back on mid + upper shafts)
  const addMullions = (z, y, h, count, spacing, mat) => {
    for (let i = 0; i < count; i++) {
      const x = -((count - 1) * spacing) / 2 + i * spacing;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, h, 0.22), mat);
      rib.position.set(x, y, z);
      rib.castShadow = true;
      group.add(rib);
    }
  };

  addMullions(3.7, 28.9, 15.5, 5, 1.15, materials.nySteel);
  addMullions(-3.7, 28.9, 15.5, 5, 1.15, materials.nySteel);
  addMullions(2.95, 42.9, 11.5, 4, 1.05, materials.nySteel);
  addMullions(-2.95, 42.9, 11.5, 4, 1.05, materials.nySteel);

  // Soft side-plane hatching strips (depth without extra bulk)
  [-4.35, 4.35].forEach((x) => {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 13.5, 6.8),
      materials.nyGranite
    );
    panel.position.set(x, 13.9, 0);
    panel.castShadow = true;
    group.add(panel);
  });

  addContactShadow(group, materials, { width: 16, depth: 14 });

  return group;
}

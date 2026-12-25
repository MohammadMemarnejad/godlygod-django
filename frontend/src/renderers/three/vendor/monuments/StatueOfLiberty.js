import * as THREE from 'three';
import { addContactShadow } from './materials.js';

/**
 * Statue of Liberty — star-fortress plinth, classical pedestal with cornices,
 * draped neoclassical figure, 7-ray crown, tablet, and raised torch.
 */
export function createStatueOfLiberty(materials) {
  const group = new THREE.Group();
  group.name = 'StatueOfLiberty';

  // Star fort (Fort Wood) — irregular star silhouette via extruded points
  const starShape = new THREE.Shape();
  const points = 8;
  const outerR = 6.2;
  const innerR = 4.4;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const fortGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 2.8,
    bevelEnabled: false
  });
  fortGeo.rotateX(-Math.PI / 2);
  fortGeo.translate(0, 0, 0);
  const fort = new THREE.Mesh(fortGeo, materials.nyGranite);
  fort.position.y = 0;
  fort.castShadow = true;
  fort.receiveShadow = true;
  group.add(fort);

  // Pedestal base plinth
  const pedBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.2, 5.2), materials.nyConcrete);
  pedBase.position.y = 3.4;
  pedBase.castShadow = true;
  pedBase.receiveShadow = true;
  group.add(pedBase);

  // Main pedestal shaft with recessed panels
  const pedShaft = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.5, 4.4), materials.nyConcrete);
  pedShaft.position.y = 6.75;
  pedShaft.castShadow = true;
  pedShaft.receiveShadow = true;
  group.add(pedShaft);

  // Recessed face panels (hatching depth)
  [[0, 2.22], [0, -2.22], [2.22, 0], [-2.22, 0]].forEach(([x, z], i) => {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(i < 2 ? 3.2 : 0.12, 4.2, i < 2 ? 0.12 : 3.2),
      materials.recessShade
    );
    panel.position.set(x, 6.75, z);
    group.add(panel);
  });

  // Classical cornice
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.7, 5.0), materials.nyGranite);
  cornice.position.y = 9.85;
  cornice.castShadow = true;
  group.add(cornice);

  // Upper pedestal terrace
  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 3.6), materials.nyConcrete);
  pedTop.position.y = 11.6;
  pedTop.castShadow = true;
  pedTop.receiveShadow = true;
  group.add(pedTop);

  // Figure — draped body (narrower shoulders, wider base of robe)
  const robe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 1.55, 8.2, 16),
    materials.nyBronze
  );
  robe.position.y = 17.1;
  robe.castShadow = true;
  group.add(robe);

  // Soft robe fold ridges
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const fold = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 6.5, 0.35),
      materials.recessShade
    );
    fold.position.set(Math.cos(ang) * 1.15, 16.8, Math.sin(ang) * 1.15);
    fold.lookAt(0, 16.8, 0);
    group.add(fold);
  }

  // Shoulders / upper torso
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.85, 2.2, 12),
    materials.nyBronze
  );
  torso.position.y = 21.8;
  torso.castShadow = true;
  group.add(torso);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 12), materials.nyBronze);
  head.position.y = 23.5;
  head.scale.set(1, 1.15, 1.05);
  head.castShadow = true;
  group.add(head);

  // 7-ray radiant crown
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2 - Math.PI / 2;
    const ray = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 1.35, 4),
      materials.nyBronze
    );
    ray.position.set(
      Math.cos(ang) * 0.55,
      24.35,
      Math.sin(ang) * 0.55
    );
    ray.rotation.z = Math.cos(ang) * 0.55;
    ray.rotation.x = -Math.sin(ang) * 0.55;
    ray.castShadow = true;
    group.add(ray);
  }

  // Tablet (left arm / hip)
  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.8, 1.15), materials.creamAccent);
  tablet.position.set(-1.15, 19.2, 0.35);
  tablet.rotation.z = 0.15;
  tablet.castShadow = true;
  group.add(tablet);

  // Raised torch arm
  const upperArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.26, 3.6, 8),
    materials.nyBronze
  );
  upperArm.position.set(1.05, 23.2, 0.25);
  upperArm.rotation.z = -0.55;
  upperArm.castShadow = true;
  group.add(upperArm);

  const forearm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.2, 2.4, 8),
    materials.nyBronze
  );
  forearm.position.set(2.15, 25.1, 0.25);
  forearm.rotation.z = -0.35;
  forearm.castShadow = true;
  group.add(forearm);

  // Torch cup + flame
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.22, 0.55, 10),
    materials.nyBronze
  );
  cup.position.set(2.55, 26.35, 0.25);
  group.add(cup);

  const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), materials.nyGlow);
  flame.position.set(2.55, 27.05, 0.25);
  flame.scale.set(1, 1.4, 1);
  group.add(flame);

  addContactShadow(group, materials, { width: 14, depth: 14 });

  return group;
}

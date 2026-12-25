import * as THREE from 'three';
import { addContactShadow } from './materials.js';

/**
 * Palace of Westminster wing — neo-Gothic buttresses, recessed window bays,
 * pinnacles, and a mansard slate roofline.
 */
export function createWestminsterWing(materials) {
  const group = new THREE.Group();
  group.name = 'WestminsterPalace';

  // Main palace volume
  const wing = new THREE.Mesh(new THREE.BoxGeometry(36, 11, 9.5), materials.londonStone);
  wing.position.y = 5.5;
  wing.castShadow = true;
  wing.receiveShadow = true;
  group.add(wing);

  // Base water-table / plinth course
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(36.4, 1.2, 10), materials.londonStoneLight);
  plinth.position.y = 0.6;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Repeating Gothic bays
  for (let x = -15; x <= 15; x += 3.75) {
    // Flying / pier buttress
    const buttress = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 13.5, 10.4),
      materials.londonStoneLight
    );
    buttress.position.set(x, 6.75, 0);
    buttress.castShadow = true;
    buttress.receiveShadow = true;
    group.add(buttress);

    // Recessed window bay between buttresses (front)
    if (x < 15) {
      const bayX = x + 1.875;
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 6.5, 0.2),
        materials.recessShade
      );
      win.position.set(bayX, 6.2, 4.85);
      group.add(win);

      // Lancet tip suggestion
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(1.1, 1.6, 3),
        materials.recessShade
      );
      tip.position.set(bayX, 10.2, 4.85);
      tip.rotation.z = Math.PI;
      group.add(tip);

      // Rear bay
      const winB = win.clone();
      winB.position.z = -4.85;
      group.add(winB);
    }

    // Stone pinnacle
    const pinShaft = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 1.6, 0.45),
      materials.londonStone
    );
    pinShaft.position.set(x, 14.3, 0);
    pinShaft.castShadow = true;
    group.add(pinShaft);

    const pin = new THREE.Mesh(
      new THREE.ConeGeometry(0.4, 2.2, 4),
      materials.londonRoof
    );
    pin.position.set(x, 16.2, 0);
    pin.rotation.y = Math.PI / 4;
    pin.castShadow = true;
    group.add(pin);
  }

  // Mansard / pavilion roof volumes
  const roof = new THREE.Mesh(new THREE.BoxGeometry(35.2, 2.8, 7.6), materials.londonRoof);
  roof.position.y = 12.6;
  roof.castShadow = true;
  group.add(roof);

  // Ridge crest
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(34.5, 0.35, 0.45), materials.londonClockTrim);
  ridge.position.y = 14.15;
  group.add(ridge);

  // End pavilion towers (slight emphasis)
  [-17.2, 17.2].forEach((x) => {
    const pav = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 15, 10.2),
      materials.londonStone
    );
    pav.position.set(x, 7.5, 0);
    pav.castShadow = true;
    pav.receiveShadow = true;
    group.add(pav);

    const pavRoof = new THREE.Mesh(
      new THREE.ConeGeometry(2.4, 4.5, 4),
      materials.londonRoof
    );
    pavRoof.position.set(x, 17.2, 0);
    pavRoof.rotation.y = Math.PI / 4;
    pavRoof.castShadow = true;
    group.add(pavRoof);
  });

  addContactShadow(group, materials, { width: 42, depth: 16 });

  return group;
}

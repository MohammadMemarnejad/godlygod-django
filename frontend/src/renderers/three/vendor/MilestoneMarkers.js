import * as THREE from 'three';

/**
 * Creates minimalist architectural waypoint beacons placed on the road,
 * using warm ivory, platinum, and charcoal stone geometry.
 */
export class MilestoneMarkers {
  constructor(roadGeometry) {
    this.roadGeometry = roadGeometry;
    this.markersGroup = new THREE.Group();
    this.markers = [];

    this.createMarkers();
  }

  createMarkers() {
    const ringGeo = new THREE.RingGeometry(0.85, 1.15, 32);
    ringGeo.rotateX(-Math.PI / 2);

    const beamGeo = new THREE.CylinderGeometry(0.035, 0.035, 4.0, 16);
    beamGeo.translate(0, 2.0, 0);

    const diamondGeo = new THREE.OctahedronGeometry(0.5, 0);

    this.roadGeometry.milestoneData.forEach((milestone) => {
      const colorHex = parseInt(milestone.accentColor.replace('#', '0x'), 16);
      const point = this.roadGeometry.getPointAt(milestone.t);
      const tangent = this.roadGeometry.getTangentAt(milestone.t).normalize();
      const normal = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();

      const lateralShift = milestone.side === 'right' ? 2.8 : (milestone.side === 'left' ? -2.8 : 0);
      const markerPos = new THREE.Vector3().copy(point).addScaledVector(normal, lateralShift);
      markerPos.y += 0.08;

      const markerNode = new THREE.Group();
      markerNode.position.copy(markerPos);

      // Inner Architectural Ring
      const ringMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      markerNode.add(ringMesh);

      // Outer Pulse Ring
      const outerRingGeo = new THREE.RingGeometry(1.4, 1.48, 32);
      outerRingGeo.rotateX(-Math.PI / 2);
      const outerRingMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide
      });
      const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);
      markerNode.add(outerRingMesh);

      // Vertical Minimal Light Beam
      const beamMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.55
      });
      const beamMesh = new THREE.Mesh(beamGeo, beamMat);
      markerNode.add(beamMesh);

      // Floating Faceted Stone Diamond
      const diamondMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.6
      });
      const diamondMesh = new THREE.Mesh(diamondGeo, diamondMat);
      diamondMesh.position.y = 3.8;
      markerNode.add(diamondMesh);

      this.markersGroup.add(markerNode);

      this.markers.push({
        id: milestone.id,
        t: milestone.t,
        side: milestone.side,
        colorHex: colorHex,
        colorCss: milestone.accentColor,
        node: markerNode,
        diamond: diamondMesh,
        ring: ringMesh,
        outerRing: outerRingMesh,
        worldPosition: markerPos,
        anchorPosition: new THREE.Vector3(markerPos.x, markerPos.y + 3.2, markerPos.z)
      });
    });
  }

  update(time) {
    this.markers.forEach((m, i) => {
      if (m.diamond) {
        m.diamond.rotation.y = time * 1.2 + i;
        m.diamond.rotation.x = Math.sin(time * 1.5 + i) * 0.15;
        m.diamond.position.y = 3.7 + Math.sin(time * 2.5 + i) * 0.2;
      }
      if (m.outerRing) {
        const pulse = 1.0 + Math.sin(time * 2.2 + i) * 0.12;
        m.outerRing.scale.set(pulse, pulse, pulse);
      }
    });
  }

  dispose() {
    this.markersGroup.traverse((child) => {
      if (child.isMesh) {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
          else child.material.dispose();
        }
      }
    });
  }
}

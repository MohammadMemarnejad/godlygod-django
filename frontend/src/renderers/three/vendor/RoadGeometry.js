import * as THREE from 'three';
import { roadMilestones } from './roadData.js';

/**
 * Creates the continuous S-curved spline road with dark mineral architectural asphalt,
 * warm ivory lane borders, dashed center markings, and stone curbs.
 */
export class RoadGeometry {
  constructor() {
    this.curve = null;
    this.roadMesh = null;
    this.curbLeftMesh = null;
    this.curbRightMesh = null;
    this.roadGroup = new THREE.Group();
    this.milestoneData = roadMilestones;

    this.initCurve();
    this.createRoadGeometry();
    this.createRoadsidePosts();
  }

  initCurve() {
    const points = [
      new THREE.Vector3(0, 3, 50),       // 0: Approach
      new THREE.Vector3(0, 0, 0),        // 1: Hero start
      new THREE.Vector3(-14, -2, -45),   // 2: Turn into Left curve
      new THREE.Vector3(-28, -5, -95),   // 3: Crest of Curve 1 (LEFT) -> Content on RIGHT (New York - Empire State)
      new THREE.Vector3(-12, -7, -150),  // 4: S-bend transition
      new THREE.Vector3(12, -9, -195),   // 5: Turn into Right curve
      new THREE.Vector3(30, -11, -250),  // 6: Crest of Curve 2 (RIGHT) -> Content on LEFT (New York - Liberty)
      new THREE.Vector3(10, -13, -305),  // 7: S-bend transition to London
      new THREE.Vector3(-15, -15, -355), // 8: Turn into Left curve
      new THREE.Vector3(-32, -17, -415), // 9: Crest of Curve 3 (LEFT) -> Content on RIGHT (London - Big Ben)
      new THREE.Vector3(-12, -19, -475), // 10: S-bend transition
      new THREE.Vector3(14, -20, -530),  // 11: Turn into Right curve
      new THREE.Vector3(30, -21, -590),  // 12: Crest of Curve 4 (RIGHT) -> Content on LEFT (London - Tower Bridge)
      new THREE.Vector3(12, -22, -645),  // 13: S-bend transition to Pasargadae
      new THREE.Vector3(0, -23, -700),   // 14: Final stretch (CENTER) -> Pasargadae & Cyrus Tomb
      new THREE.Vector3(0, -23, -780)    // 15: Horizon lead-out
    ];

    this.curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
  }

  createRoadGeometry() {
    const segments = 750;
    const roadWidth = 9.4;
    const curbWidth = 0.65;
    const curbHeight = 0.35;

    const vertices = [];
    const uvs = [];
    const indices = [];

    const curbLeftVertices = [];
    const curbLeftIndices = [];
    const curbRightVertices = [];
    const curbRightIndices = [];

    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const point = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t).normalize();
      const normal = new THREE.Vector3().crossVectors(tangent, up).normalize();

      const pLeft = new THREE.Vector3().copy(point).addScaledVector(normal, -roadWidth / 2);
      const pRight = new THREE.Vector3().copy(point).addScaledVector(normal, roadWidth / 2);

      vertices.push(pLeft.x, pLeft.y, pLeft.z);
      vertices.push(pRight.x, pRight.y, pRight.z);

      const v = t * (segments / 7.5);
      uvs.push(0.0, v);
      uvs.push(1.0, v);

      if (i < segments) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2);
        indices.push(base + 1, base + 3, base + 2);
      }

      // 3D physical curbs along the road
      const curbOuterLeft = new THREE.Vector3().copy(pLeft).addScaledVector(normal, -curbWidth);
      const curbDropLeft = new THREE.Vector3().copy(curbOuterLeft).add(new THREE.Vector3(0, -curbHeight, 0));
      const curbOuterRight = new THREE.Vector3().copy(pRight).addScaledVector(normal, curbWidth);
      const curbDropRight = new THREE.Vector3().copy(curbOuterRight).add(new THREE.Vector3(0, -curbHeight, 0));

      curbLeftVertices.push(
        pLeft.x, pLeft.y, pLeft.z,
        curbOuterLeft.x, curbOuterLeft.y + 0.05, curbOuterLeft.z,
        curbDropLeft.x, curbDropLeft.y, curbDropLeft.z
      );

      curbRightVertices.push(
        pRight.x, pRight.y, pRight.z,
        curbOuterRight.x, curbOuterRight.y + 0.05, curbOuterRight.z,
        curbDropRight.x, curbDropRight.y, curbDropRight.z
      );

      if (i < segments) {
        const cBase = i * 3;
        curbLeftIndices.push(cBase, cBase + 1, cBase + 3);
        curbLeftIndices.push(cBase + 1, cBase + 4, cBase + 3);
        curbLeftIndices.push(cBase + 1, cBase + 2, cBase + 4);
        curbLeftIndices.push(cBase + 2, cBase + 5, cBase + 4);

        curbRightIndices.push(cBase, cBase + 3, cBase + 1);
        curbRightIndices.push(cBase + 1, cBase + 3, cBase + 4);
        curbRightIndices.push(cBase + 1, cBase + 4, cBase + 2);
        curbRightIndices.push(cBase + 2, cBase + 4, cBase + 5);
      }
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    roadGeo.setIndex(indices);
    roadGeo.computeVertexNormals();

    // Architectural Dark Mineral Asphalt Shader
    const roadMat = new THREE.ShaderMaterial({
      uniforms: {
        uColorAsphalt: { value: new THREE.Color(0x111114) }, // Deep architectural charcoal
        uColorBorder: { value: new THREE.Color(0xf4f1ea) },  // Warm ivory solid border
        uColorCenter: { value: new THREE.Color(0xd4d4d8) }   // Crisp light gray center dashes
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColorAsphalt;
        uniform vec3 uColorBorder;
        uniform vec3 uColorCenter;
        varying vec2 vUv;
        varying vec3 vWorldPos;

        void main() {
          float u = vUv.x;
          float v = vUv.y;

          // Base mineral aggregate texture
          vec3 col = uColorAsphalt;
          float grain = fract(sin(dot(vWorldPos.xz, vec2(12.9898, 78.233))) * 43758.5453);
          col += (grain - 0.5) * 0.035;

          // Solid Ivory Outer Borders
          float borderLeft = smoothstep(0.04, 0.05, u) - smoothstep(0.065, 0.075, u);
          float borderRight = smoothstep(0.925, 0.935, u) - smoothstep(0.95, 0.96, u);
          float borders = borderLeft + borderRight;
          col = mix(col, uColorBorder, borders * 0.92);

          // Dashed Center Lane Marking
          float centerLineU = smoothstep(0.488, 0.495, u) - smoothstep(0.505, 0.512, u);
          float dashPattern = step(0.45, fract(v * 0.4));
          float centerLine = centerLineU * dashPattern;
          col = mix(col, uColorCenter, centerLine * 0.95);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.DoubleSide
    });

    this.roadMesh = new THREE.Mesh(roadGeo, roadMat);
    this.roadMesh.receiveShadow = true;
    this.roadGroup.add(this.roadMesh);

    // Stone Curbs in dark charcoal architectural stone
    const curbMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.75,
      metalness: 0.15
    });

    const curbLeftGeo = new THREE.BufferGeometry();
    curbLeftGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbLeftVertices, 3));
    curbLeftGeo.setIndex(curbLeftIndices);
    curbLeftGeo.computeVertexNormals();
    this.curbLeftMesh = new THREE.Mesh(curbLeftGeo, curbMat);
    this.roadGroup.add(this.curbLeftMesh);

    const curbRightGeo = new THREE.BufferGeometry();
    curbRightGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbRightVertices, 3));
    curbRightGeo.setIndex(curbRightIndices);
    curbRightGeo.computeVertexNormals();
    this.curbRightMesh = new THREE.Mesh(curbRightGeo, curbMat);
    this.roadGroup.add(this.curbRightMesh);
  }

  createRoadsidePosts() {
    const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.2, 12);
    const postMat = new THREE.MeshStandardMaterial({
      color: 0x3f3f46,
      roughness: 0.4,
      metalness: 0.7
    });
    const reflectorMat = new THREE.MeshBasicMaterial({ color: 0xf4f1ea });
    const refGeo = new THREE.SphereGeometry(0.1, 12, 12);

    const postCount = 65;
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < postCount; i++) {
      const t = 0.04 + (i / postCount) * 0.90;
      const point = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t).normalize();
      const normal = new THREE.Vector3().crossVectors(tangent, up).normalize();

      [-5.6, 5.6].forEach((offset) => {
        const postPos = new THREE.Vector3().copy(point).addScaledVector(normal, offset);
        postPos.y += 0.6;

        const postMesh = new THREE.Mesh(postGeo, postMat);
        postMesh.position.copy(postPos);
        this.roadGroup.add(postMesh);

        const refMesh = new THREE.Mesh(refGeo, reflectorMat);
        refMesh.position.set(postPos.x, postPos.y + 0.5, postPos.z);
        this.roadGroup.add(refMesh);
      });
    }
  }

  getPointAt(t) {
    return this.curve.getPointAt(t);
  }

  getTangentAt(t) {
    return this.curve.getTangentAt(t);
  }

  dispose() {
    this.roadGroup.traverse((child) => {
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

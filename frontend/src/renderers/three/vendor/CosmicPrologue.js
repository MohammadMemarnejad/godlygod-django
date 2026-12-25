import * as THREE from 'three';
import geojsonData from './countries.json';

/**
 * Scroll-driven prologue: a seed of light, the Big Bang, the arrival of Earth,
 * then a zoom toward the Iranian plateau before the monument road begins.
 * The whole rig sits far in front of the road so the two scenes never share a frame.
 */
export class CosmicPrologue {
  constructor() {
    this.group = new THREE.Group();
    this.group.position.set(0, 48, 520);

    this._camPos = new THREE.Vector3();
    this._lookAt = new THREE.Vector3();
    this._bangCam = new THREE.Vector3();
    this._globeCam = new THREE.Vector3();
    this._zoomCam = new THREE.Vector3();
    this._bg = new THREE.Color(0x070910);
    this._space = new THREE.Color(0x070910);
    this._navy = new THREE.Color(0x0c1c33);
    this._sky = new THREE.Color(0x8eafc9);

    this.earthRadius = 7;
    this._buildStars();
    this._buildBang();
    this._buildEarth();
  }

  _buildStars() {
    const count = 1400;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 30 + Math.random() * 90;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xf7f4ec,
      size: 1.6,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      sizeAttenuation: false
    });
    mat.toneMapped = false;
    this.stars = new THREE.Points(geo, mat);
    this.group.add(this.stars);
  }

  _buildBang() {
    this.bang = new THREE.Group();

    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xfffaf2,
      transparent: true,
      depthWrite: false
    });
    coreMat.toneMapped = false;
    this.core = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), coreMat);
    this.bang.add(this.core);

    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xffb15a,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    glowMat.toneMapped = false;
    this.glow = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), glowMat);
    this.bang.add(this.glow);

    this.rings = [0, 1, 2].map((i) => {
      const mat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xfff6e8 : 0xffc48a,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      mat.toneMapped = false;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 96), mat);
      ring.rotation.x = i * 0.6;
      ring.rotation.y = i * 0.9;
      this.bang.add(ring);
      return ring;
    });

    const count = 1800;
    this._bangCount = count;
    this._bangDirs = new Float32Array(count * 3);
    this._bangSpeeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const dirX = Math.sin(phi) * Math.cos(theta);
      const dirY = Math.sin(phi) * Math.sin(theta);
      const dirZ = Math.cos(phi);
      this._bangDirs[i * 3] = dirX;
      this._bangDirs[i * 3 + 1] = dirY;
      this._bangDirs[i * 3 + 2] = dirZ;
      this._bangSpeeds[i] = 0.35 + Math.random() * 0.65;
      const warm = Math.random();
      colors[i * 3] = 1;
      colors[i * 3 + 1] = 0.72 + warm * 0.28;
      colors[i * 3 + 2] = 0.55 + warm * 0.35;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this._bangDirs, 3));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(this._bangSpeeds, 1));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uExpand: { value: 1 }, uOpacity: { value: 0.95 } },
      vertexShader: `
        attribute float aSpeed;
        attribute vec3 color;
        uniform float uExpand;
        varying vec3 vColor;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position * uExpand * aSpeed, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = 2.2;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec3 vColor;
        void main() {
          gl_FragColor = vec4(vColor, uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    mat.toneMapped = false;
    this.bangPoints = new THREE.Points(geo, mat);
    this.bang.add(this.bangPoints);

    this.bangLight = new THREE.PointLight(0xffe2b0, 0, 80, 2);
    this.bang.add(this.bangLight);

    this.group.add(this.bang);
  }

  _buildEarth() {
    this.earthRig = new THREE.Group();
    this.earthSpin = new THREE.Group();
    this.earthRig.add(this.earthSpin);

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    this._paintEarth(canvas);
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 4;
    texture.colorSpace = THREE.SRGBColorSpace;

    const earthMat = new THREE.MeshPhongMaterial({
      map: texture,
      specular: new THREE.Color('#1e3a8a'),
      shininess: 18
    });
    this.earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(this.earthRadius, 64, 48),
      earthMat
    );
    this.earthSpin.add(this.earthMesh);

    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x9ec3de,
      transparent: true,
      opacity: 0.28,
      side: THREE.BackSide,
      depthWrite: false
    });
    this.atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(this.earthRadius * 1.06, 48, 32),
      atmosMat
    );
    this.earthSpin.add(this.atmosphere);

    const focus = this._latLonToLocal(32, 53, 1);
    this.earthRig.quaternion.setFromUnitVectors(focus, new THREE.Vector3(0, 0, 1));

    this.earthLight = new THREE.DirectionalLight(0xfff6ea, 0);
    this.earthLight.position.set(-18, 10, 24);
    this.group.add(this.earthLight);
    this.group.add(this.earthLight.target);

    this.earthRig.scale.setScalar(0.001);
    this.earthRig.visible = false;
    this.group.add(this.earthRig);
  }

  _paintEarth(canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#0a2744';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(247, 244, 236, 0.08)';
    ctx.lineWidth = 1;
    for (let lon = -180; lon <= 180; lon += 30) {
      const x = ((lon + 180) / 360) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let lat = -90; lat <= 90; lat += 30) {
      const y = ((90 - lat) / 180) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const features = geojsonData?.features || [];
    ctx.fillStyle = 'rgba(247, 244, 236, 0.92)';
    ctx.strokeStyle = 'rgba(15, 43, 72, 0.45)';
    ctx.lineWidth = 0.6;

    const drawRing = (ring) => {
      ctx.beginPath();
      for (let i = 0; i < ring.length; i++) {
        const lon = ring[i][0];
        const lat = ring[i][1];
        const x = ((lon + 180) / 360) * w;
        const y = ((90 - lat) / 180) * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    for (let f = 0; f < features.length; f++) {
      const geom = features[f].geometry;
      if (!geom) continue;
      if (geom.type === 'Polygon') {
        geom.coordinates.forEach(drawRing);
      } else if (geom.type === 'MultiPolygon') {
        geom.coordinates.forEach((poly) => poly.forEach(drawRing));
      }
    }
  }

  _latLonToLocal(lat, lon, radius) {
    const theta = ((90 - lat) * Math.PI) / 180;
    const phi = ((lon + 180) / 360) * Math.PI * 2;
    const ring = radius * Math.sin(theta);
    return new THREE.Vector3(
      -ring * Math.cos(phi),
      radius * Math.cos(theta),
      ring * Math.sin(phi)
    ).normalize();
  }

  /**
   * @param {number} t cosmic timeline 0..1 (bang → earth → zoom)
   * @param {number} time seconds
   * @returns {{ camPos: THREE.Vector3, lookAt: THREE.Vector3, bg: THREE.Color, light: number, veilLead: number }}
   */
  update(t, time) {
    const clamped = Math.max(0, Math.min(1, t));
    const bangU = Math.min(1, clamped / 0.48);
    const bangFade = 1 - smoothstep(0.32, 0.50, clamped);
    const earthIn = smoothstep(0.40, 0.62, clamped);
    const toGlobe = smoothstep(0.40, 0.64, clamped);
    const toZoom = smoothstep(0.60, 0.96, clamped);

    const expand = 18 + Math.pow(bangU, 0.82) * 40;
    this.bangPoints.material.uniforms.uExpand.value = expand;

    const coreScale = 2.6 + bangU * 1.8;
    this.core.scale.setScalar(coreScale);
    this.core.material.opacity = 0.35 + bangFade * 0.65;
    this.glow.scale.setScalar(coreScale * 1.45);
    this.glow.material.opacity = bangFade * 0.16;
    this.bangPoints.material.uniforms.uOpacity.value = bangFade * 0.95;
    this.bang.visible = bangFade > 0.02;
    this.bangLight.intensity = bangFade * (8 + (1 - bangU) * 10);

    this.rings.forEach((ring, i) => {
      const s = 0.6 + bangU * (7 + i * 5.5);
      ring.scale.setScalar(s);
      ring.material.opacity = bangFade * (0.55 - bangU * 0.4) * (1 - i * 0.12);
      ring.rotation.z = time * (0.15 + i * 0.05);
    });

    this.stars.material.opacity = 0.25 + (1 - bangU) * 0.15 + earthIn * 0.45;

    const earthScale = Math.max(0.001, earthIn);
    this.earthRig.scale.setScalar(earthScale);
    this.earthRig.visible = earthIn > 0.02;
    this.earthSpin.rotation.y = Math.sin(time * 0.18) * 0.35 * (1 - toZoom);
    this.earthLight.intensity = earthIn * 2.4;

    const origin = this.group.position;
    const pullback = 15 + bangU * 20;
    this._bangCam.set(origin.x + 2.2, origin.y + 1.4, origin.z + pullback);
    this._globeCam.set(origin.x, origin.y + 3.2, origin.z + 23);
    const zoomDist = THREE.MathUtils.lerp(23, this.earthRadius + 1.35, toZoom);
    const zoomLift = THREE.MathUtils.lerp(3.2, 0.45, toZoom);
    this._zoomCam.set(origin.x, origin.y + zoomLift, origin.z + zoomDist);

    this._camPos.copy(this._bangCam).lerp(this._globeCam, toGlobe).lerp(this._zoomCam, toZoom);
    this._lookAt.copy(origin);

    this._bg.copy(this._space).lerp(this._navy, earthIn).lerp(this._sky, Math.pow(toZoom, 3) * 0.12);

    return {
      camPos: this._camPos,
      lookAt: this._lookAt,
      bg: this._bg,
      ambient: THREE.MathUtils.lerp(0.25, 0.55, earthIn),
      sun: 0
    };
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
  }
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

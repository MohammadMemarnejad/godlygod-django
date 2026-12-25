import * as THREE from 'three';
import { RoadGeometry } from './RoadGeometry.js';
import { MilestoneMarkers } from './MilestoneMarkers.js';
import { LandmarkModels } from './LandmarkModels.js';
import { CosmicPrologue } from './CosmicPrologue.js';
import { JOURNEY_SCROLL } from './roadData.js';
import { disposeArchitecturalTextures } from './monuments/textures.js';

/**
 * Orchestrates the 3D road scene, procedural architectural landmarks
 * (New York, London, Pasargadae), atmospheric transitions, and camera kinematics.
 */
export class RoadSceneController {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.targetProgress = 0;
    this.currentProgress = 0;
    this.clock = new THREE.Clock();
    this.isDisposed = false;

    this.landmarkModels = new LandmarkModels();

    this.initScene();
    this.initCamera();
    this.initLights();
    this.initCosmos();
    this.initRoad();
    this.initLandmarks();
    this.initHolographicMap();
    this.initAtmosphere();
    this.initRenderer();

    this._lookAt = this.cosmos.group.position.clone();
    this._wasOnRoad = false;
    this.camera.lookAt(this._lookAt);

    this.onResize = this.onResize.bind(this);
    window.addEventListener('resize', this.onResize);
  }

  initScene() {
    this.scene = new THREE.Scene();
    // Warm architectural cream atmospheric base
    this.bgColorNewYork = new THREE.Color(0xf5f1e8);
    this.bgColorLondon = new THREE.Color(0xeee7db);
    this.bgColorPasargadae = new THREE.Color(0xf7f2e6);

    this.scene.background = new THREE.Color(0x070910);
    this.scene.fog = new THREE.FogExp2(0x070910, 0.00055);
  }

  initCamera() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const aspect = width / height;
    const fov = width < 768 ? 64 : 50;
    this.camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 1200);
    this.camera.position.set(0, 50, 540);

    const veilMat = new THREE.MeshBasicMaterial({
      color: 0xf7f4ec,
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false
    });
    veilMat.toneMapped = false;
    this.veil = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 16), veilMat);
    this.veil.renderOrder = 999;
    this.veil.frustumCulled = false;
    this.veil.visible = false;
    this.camera.add(this.veil);
    this.scene.add(this.camera);
  }

  initCosmos() {
    this.cosmos = new CosmicPrologue();
    this.scene.add(this.cosmos.group);
  }

  initLights() {
    // Soft warm ambient fill
    this.ambientLight = new THREE.AmbientLight(0xfdfbf7, 2.2);
    this.scene.add(this.ambientLight);

    // Directional Sunlight (creates crisp shadows on dark monuments)
    this.dirLight = new THREE.DirectionalLight(0xfffdfa, 2.6);
    this.dirLight.position.set(40, 90, 35);
    this.scene.add(this.dirLight);
    this._sunScratch = new THREE.Color();
    this._bgScratch = new THREE.Color();

    // Subtle warm architectural rim light
    this.rimLight = new THREE.DirectionalLight(0xdcd5c5, 1.2);
    this.rimLight.position.set(-45, 35, -60);
    this.scene.add(this.rimLight);

    // Floating map guide navy spotlight
    this.mapLight = new THREE.PointLight(0x0f2b48, 4.0, 35, 1.2);
    this.scene.add(this.mapLight);
  }

  initRoad() {
    this.roadGeometry = new RoadGeometry();
    this.scene.add(this.roadGeometry.roadGroup);

    this.milestoneMarkers = new MilestoneMarkers(this.roadGeometry);
    this.scene.add(this.milestoneMarkers.markersGroup);
  }

  /**
   * Initializes 3D architectural landmarks along the 3 stages:
   * 1. New York (t: 0.05 to 0.38)
   * 2. London (t: 0.38 to 0.70)
   * 3. Pasargadae (t: 0.70 to 1.0)
   */
  initLandmarks() {
    this.landmarksGroup = new THREE.Group();
    this.landmarksNY = new THREE.Group();
    this.landmarksLondon = new THREE.Group();
    this.landmarksPasargadae = new THREE.Group();

    const up = new THREE.Vector3(0, 1, 0);

    // Helper to position objects relative to the road spline
    const placeAtSpline = (t, lateralOffset, yOffset = 0) => {
      const point = this.roadGeometry.getPointAt(t);
      const tangent = this.roadGeometry.getTangentAt(t).normalize();
      const normal = new THREE.Vector3().crossVectors(tangent, up).normalize();
      const pos = new THREE.Vector3().copy(point).addScaledVector(normal, lateralOffset);
      pos.y += yOffset;
      return { pos, tangent, normal };
    };

    // -------------------------------------------------------------------------
    // 1. NEW YORK LANDMARKS (t = 0.05 - 0.36)
    // -------------------------------------------------------------------------

    // A. Empire State Building (Right curve crest, placed on outer left side)
    const esb = this.landmarkModels.createEmpireStateBuilding();
    const esbPlacement = placeAtSpline(0.165, 26, 0);
    esb.position.copy(esbPlacement.pos);
    esb.scale.set(1.15, 1.15, 1.15);
    this.landmarksNY.add(esb);

    // B. Chrysler Building (Near transition, placed on opposite side)
    const chry = this.landmarkModels.createChryslerBuilding();
    const chryPlacement = placeAtSpline(0.24, -28, 0);
    chry.position.copy(chryPlacement.pos);
    chry.scale.set(1.1, 1.1, 1.1);
    this.landmarksNY.add(chry);

    // C. Statue of Liberty (Curve 2 crest, placed on right harbor plinth)
    const liberty = this.landmarkModels.createStatueOfLiberty();
    const libPlacement = placeAtSpline(0.34, 24, 0);
    liberty.position.copy(libPlacement.pos);
    liberty.scale.set(1.2, 1.2, 1.2);
    liberty.lookAt(libPlacement.pos.clone().add(libPlacement.normal));
    this.landmarksNY.add(liberty);

    // D. Midtown Skyscraper Clusters (Background skyline)
    const skyline1 = this.landmarkModels.createSkyscraperCluster();
    const sky1Placement = placeAtSpline(0.12, -35, 0);
    skyline1.position.copy(sky1Placement.pos);
    this.landmarksNY.add(skyline1);

    const skyline2 = this.landmarkModels.createSkyscraperCluster();
    const sky2Placement = placeAtSpline(0.28, 42, 0);
    skyline2.position.copy(sky2Placement.pos);
    this.landmarksNY.add(skyline2);

    this.landmarksGroup.add(this.landmarksNY);

    // -------------------------------------------------------------------------
    // 2. LONDON LANDMARKS (t = 0.40 - 0.78)
    // -------------------------------------------------------------------------

    // A. Big Ben (Elizabeth Tower) - Focal monument near Curve 3
    const bigBen = this.landmarkModels.createBigBen();
    const bbPlacement = placeAtSpline(0.56, 22, 0);
    bigBen.position.copy(bbPlacement.pos);
    bigBen.scale.set(1.2, 1.2, 1.2);
    this.landmarksLondon.add(bigBen);

    // B. Houses of Parliament (Westminster Wing)
    const parliament = this.landmarkModels.createWestminsterWing();
    const parlPlacement = placeAtSpline(0.58, 38, 0);
    parliament.position.copy(parlPlacement.pos);
    parliament.lookAt(parlPlacement.pos.clone().add(parlPlacement.tangent));
    this.landmarksLondon.add(parliament);

    // C. Tower Bridge (Near S-bend transition 4)
    const towerBridge = this.landmarkModels.createTowerBridge();
    const tbPlacement = placeAtSpline(0.745, -26, 0);
    towerBridge.position.copy(tbPlacement.pos);
    towerBridge.scale.set(1.1, 1.1, 1.1);
    this.landmarksLondon.add(towerBridge);

    this.landmarksGroup.add(this.landmarksLondon);

    // -------------------------------------------------------------------------
    // 3. PASARGADAE LANDMARKS (t = 0.76 - 1.0)
    // -------------------------------------------------------------------------

    // A. Colonnade Avenue of Achaemenid Columns leading toward tomb
    const colonnade = this.landmarkModels.createPasargadaeColonnade();
    const colPlacement = placeAtSpline(0.865, 0, -0.5);
    colonnade.position.copy(colPlacement.pos);
    colonnade.lookAt(colPlacement.pos.clone().add(colPlacement.tangent));
    this.landmarksPasargadae.add(colonnade);

    // B. The Monumental Tomb of Cyrus the Great (Centrally positioned at final destination)
    const cyrusTomb = this.landmarkModels.createTombOfCyrus();
    const tombPlacement = placeAtSpline(0.935, 0, 0);
    cyrusTomb.position.copy(tombPlacement.pos);
    cyrusTomb.scale.set(1.25, 1.25, 1.25);
    // Face the oncoming road approach
    cyrusTomb.lookAt(tombPlacement.pos.clone().add(tombPlacement.tangent));
    this.landmarksPasargadae.add(cyrusTomb);

    // Flanking ceremonial Achaemenid Columns around tomb
    [-22, 22].forEach((offset) => {
      const col = this.landmarkModels.createAchaemenidColumn();
      const p = placeAtSpline(0.935, offset, 0);
      col.position.copy(p.pos);
      this.landmarksPasargadae.add(col);
    });

    this.landmarksGroup.add(this.landmarksPasargadae);

    this.scene.add(this.landmarksGroup);
  }

  /**
   * 3D Folded Architectural Navigation Map Guide.
   */
  initHolographicMap() {
    this.mapGroup = new THREE.Group();

    const panelW = 1.1;
    const panelH = 2.4;

    const mapMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      emissive: 0xf4f1ea,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.5,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    });

    const frameMat = new THREE.MeshBasicMaterial({
      color: 0xf4f1ea,
      wireframe: true
    });

    // Left Panel
    const pLeftGeo = new THREE.PlaneGeometry(panelW, panelH, 6, 12);
    const pLeft = new THREE.Mesh(pLeftGeo, mapMat);
    pLeft.rotation.x = -Math.PI / 2;
    pLeft.rotation.y = 0.22;
    pLeft.position.set(-panelW * 0.95, 0.12, 0);
    this.mapGroup.add(pLeft);

    const wireLeft = new THREE.Mesh(pLeftGeo, frameMat);
    wireLeft.rotation.copy(pLeft.rotation);
    wireLeft.position.copy(pLeft.position);
    this.mapGroup.add(wireLeft);

    // Center Panel
    const pCenterGeo = new THREE.PlaneGeometry(panelW * 1.1, panelH, 6, 12);
    const pCenter = new THREE.Mesh(pCenterGeo, mapMat);
    pCenter.rotation.x = -Math.PI / 2;
    pCenter.position.set(0, 0, 0);
    this.mapGroup.add(pCenter);

    const wireCenter = new THREE.Mesh(pCenterGeo, frameMat);
    wireCenter.rotation.copy(pCenter.rotation);
    wireCenter.position.copy(pCenter.position);
    this.mapGroup.add(wireCenter);

    // Right Panel
    const pRightGeo = new THREE.PlaneGeometry(panelW, panelH, 6, 12);
    const pRight = new THREE.Mesh(pRightGeo, mapMat);
    pRight.rotation.x = -Math.PI / 2;
    pRight.rotation.y = -0.22;
    pRight.position.set(panelW * 0.95, 0.12, 0);
    this.mapGroup.add(pRight);

    const wireRight = new THREE.Mesh(pRightGeo, frameMat);
    wireRight.rotation.copy(pRight.rotation);
    wireRight.position.copy(pRight.position);
    this.mapGroup.add(wireRight);

    // Architectural Beacon Pin
    const pinGroup = new THREE.Group();
    const pinHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0xf4f1ea,
        emissive: 0xf4f1ea,
        emissiveIntensity: 0.6,
        roughness: 0.1,
        metalness: 0.8
      })
    );
    pinHead.position.y = 1.35;
    pinGroup.add(pinHead);

    const pinCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.35, 0.8, 16),
      new THREE.MeshStandardMaterial({
        color: 0x71717a,
        roughness: 0.2,
        metalness: 0.8
      })
    );
    pinCone.rotation.x = Math.PI;
    pinCone.position.y = 0.8;
    pinGroup.add(pinCone);

    this.mapGroup.add(pinGroup);

    // Ground Radar Rings in warm ivory
    const radarGeo = new THREE.RingGeometry(1.6, 1.75, 32);
    radarGeo.rotateX(-Math.PI / 2);
    const radarMat = new THREE.MeshBasicMaterial({
      color: 0xf4f1ea,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    });
    this.mapRadar = new THREE.Mesh(radarGeo, radarMat);
    this.mapRadar.position.y = -0.55;
    this.mapGroup.add(this.mapRadar);

    this.scene.add(this.mapGroup);
  }

  initAtmosphere() {
    const particleCount = 400;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = [];

    for (let i = 0; i < particleCount; i++) {
      particlePos.push(
        (Math.random() - 0.5) * 220,
        (Math.random() - 0.2) * 60 - 5,
        -Math.random() * 820
      );
    }

    particleGeo.setAttribute('position', new THREE.Float32BufferAttribute(particlePos, 3));

    // Subtle ivory/stone stardust
    const particleMat = new THREE.PointsMaterial({
      color: 0xf4f1ea,
      size: 0.65,
      transparent: true,
      opacity: 0.45,
      blending: THREE.NormalBlending
    });

    this.particles = new THREE.Points(particleGeo, particleMat);
    this.scene.add(this.particles);
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false
    });

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.container.appendChild(this.renderer.domElement);
  }

  setScrollProgress(progress) {
    this.targetProgress = Math.max(0, Math.min(1, progress));
  }

  /**
   * Smoothly updates atmospheric color & lighting transitions across the 3 stages:
   * Stage 1: New York (Cool architectural charcoal/steel)
   * Stage 2: London (Misty stone/Portland gray)
   * Stage 3: Pasargadae (Serene warm ivory/limestone sunlight)
   */
  updateAtmosphericTransitions(t) {
    const sunColor = this._sunScratch;
    let targetBg = this.bgColorNewYork;
    let sunIntensity = 2.6;

    if (t < 0.38) {
      targetBg = this.bgColorNewYork;
      sunColor.setHex(0xfffdfa);
      sunIntensity = 2.6;
    } else if (t < 0.70) {
      const factor = (t - 0.38) / (0.70 - 0.38);
      targetBg = this._bgScratch.copy(this.bgColorNewYork).lerp(this.bgColorLondon, factor);
      sunColor.setHex(0xf5eee2);
      sunIntensity = 2.3;
    } else {
      const factor = Math.min(1, (t - 0.70) / (0.95 - 0.70));
      targetBg = this._bgScratch.copy(this.bgColorLondon).lerp(this.bgColorPasargadae, factor);
      sunColor.setHex(0xfdf8ee);
      sunIntensity = 2.8;
    }

    this.scene.background.lerp(targetBg, 0.08);
    this.scene.fog.color.lerp(targetBg, 0.08);
    this.dirLight.color.lerp(sunColor, 0.08);
    this.dirLight.intensity = THREE.MathUtils.lerp(this.dirLight.intensity, sunIntensity, 0.08);

    // Smooth landmark visibility/LOD transitions
    // 1. New York landmarks fade out as London approaches (t: 0.38 - 0.46)
    if (this.landmarksNY) {
      const nyAlpha = t < 0.38 ? 1 : Math.max(0, 1 - (t - 0.38) / 0.08);
      this.landmarksNY.visible = nyAlpha > 0.02;
    }

    // 2. London landmarks appear between 0.36 and 0.84 (focal peak around 0.56 - 0.76)
    if (this.landmarksLondon) {
      const ldnIn = Math.min(1, Math.max(0, (t - 0.36) / 0.08));
      const ldnOut = t > 0.77 ? Math.max(0, 1 - (t - 0.77) / 0.08) : 1;
      const ldnAlpha = ldnIn * ldnOut;
      this.landmarksLondon.visible = ldnAlpha > 0.02;
    }

    // 3. Pasargadae landmarks appear after 0.76 and stay through finale
    if (this.landmarksPasargadae) {
      const psgAlpha = Math.min(1, Math.max(0, (t - 0.76) / 0.08));
      this.landmarksPasargadae.visible = psgAlpha > 0.02;
    }
  }

  /**
   * Harmonious non-linear spline t mapper based on milestone waypoint keyframes.
   * Ensures that when scroll reaches milestone i in the DOM, camera is centered on landmark i.
   */
  getSplineTForProgress(p) {
    // p is road-local progress (0 at the monument approach, 1 at Cyrus).
    const keyframes = [
      { p: 0.00, t: 0.020 },
      { p: 0.10, t: 0.165 }, // NY: Empire State Building
      { p: 0.30, t: 0.340 }, // NY: Statue of Liberty
      { p: 0.50, t: 0.560 }, // LDN: Big Ben & Westminster
      { p: 0.70, t: 0.745 }, // LDN: Tower Bridge
      { p: 0.90, t: 0.935 }, // PSG: Cyrus Tomb
      { p: 1.00, t: 0.960 }
    ];

    if (p <= 0) return keyframes[0].t;
    if (p >= 1) return keyframes[keyframes.length - 1].t;

    for (let i = 0; i < keyframes.length - 1; i++) {
      const k1 = keyframes[i];
      const k2 = keyframes[i + 1];
      if (p >= k1.p && p <= k2.p) {
        const alpha = (p - k1.p) / (k2.p - k1.p);
        // Smoothstep interpolation for natural road cruising momentum
        const smoothAlpha = alpha * alpha * (3 - 2 * alpha);
        return k1.t + (k2.t - k1.t) * smoothAlpha;
      }
    }
    return 0.020;
  }

  updateCosmic(time) {
    const cosmicT = Math.max(0, Math.min(1, this.currentProgress / JOURNEY_SCROLL.zoomEnd));
    const pose = this.cosmos.update(cosmicT, time);

    this.cosmos.group.visible = true;
    if (this._snapCamera) {
      this.camera.position.copy(pose.camPos);
      this._lookAt.copy(pose.lookAt);
    } else {
      this.camera.position.lerp(pose.camPos, 0.12);
      this._lookAt.lerp(pose.lookAt, 0.12);
    }
    this.camera.lookAt(this._lookAt);

    if (this._snapCamera) {
      this.scene.background.copy(pose.bg);
      this.scene.fog.color.copy(pose.bg);
      this.scene.fog.density = 0.00055;
    } else {
      this.scene.background.lerp(pose.bg, 0.08);
      this.scene.fog.color.lerp(pose.bg, 0.08);
      this.scene.fog.density = THREE.MathUtils.lerp(this.scene.fog.density, 0.00055, 0.08);
    }
    this.ambientLight.intensity = THREE.MathUtils.lerp(this.ambientLight.intensity, pose.ambient, 0.08);
    this.dirLight.intensity = THREE.MathUtils.lerp(this.dirLight.intensity, 0.15, 0.08);

    if (this.landmarksGroup) this.landmarksGroup.visible = false;
    if (this.roadGeometry) this.roadGeometry.roadGroup.visible = false;
    if (this.mapGroup) this.mapGroup.visible = false;
    if (this.particles) this.particles.visible = false;
    if (this.milestoneMarkers) this.milestoneMarkers.markersGroup.visible = false;
  }

  veilAmount(p) {
    const { veilStart, veilEnd } = JOURNEY_SCROLL;
    if (p <= veilStart || p >= veilEnd) return 0;
    const u = (p - veilStart) / (veilEnd - veilStart);
    return Math.sin(u * Math.PI);
  }

  update() {
    if (this.isDisposed) return;

    const time = this.clock.getElapsedTime();

    // Damped camera lerp (0.18 damping for responsive yet smooth scrubbing)
    this.currentProgress += (this.targetProgress - this.currentProgress) * 0.18;

    const onRoad = this.currentProgress >= JOURNEY_SCROLL.roadCut;
    this._snapCamera = onRoad !== this._wasOnRoad;
    this._wasOnRoad = onRoad;

    const veil = this.veilAmount(this.currentProgress);
    if (this.veil) {
      this.veil.visible = veil > 0.01;
      this.veil.material.opacity = veil;
    }

    if (!onRoad) {
      this.updateCosmic(time);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.cosmos) {
      this.cosmos.group.visible = veil > 0.05;
      this.cosmos.earthLight.intensity = 0;
      this.cosmos.bangLight.intensity = 0;
    }
    if (this.landmarksGroup) this.landmarksGroup.visible = true;
    if (this.roadGeometry) this.roadGeometry.roadGroup.visible = true;
    if (this.mapGroup) this.mapGroup.visible = true;
    if (this.particles) this.particles.visible = true;
    if (this.milestoneMarkers) this.milestoneMarkers.markersGroup.visible = true;

    if (this._snapCamera) {
      this.scene.background.copy(this.bgColorNewYork);
      this.scene.fog.color.copy(this.bgColorNewYork);
      this.scene.fog.density = 0.0028;
      this.ambientLight.intensity = 2.2;
      this.dirLight.intensity = 2.6;
    }

    const roadSpan = 1 - JOURNEY_SCROLL.zoomEnd;
    const roadP = Math.max(0, Math.min(1, (this.currentProgress - JOURNEY_SCROLL.zoomEnd) / roadSpan));

    // Progress along the curve mapped accurately to waypoint keyframes
    const t = this.getSplineTForProgress(roadP);
    const clampedT = Math.max(0.005, Math.min(0.992, t));

    // Update environmental transitions
    this.updateAtmosphericTransitions(clampedT);

    const roadPt = this.roadGeometry.getPointAt(clampedT);
    const roadTangent = this.roadGeometry.getTangentAt(clampedT).normalize();
    const upVector = new THREE.Vector3(0, 1, 0);
    const normal = new THREE.Vector3().crossVectors(roadTangent, upVector).normalize();

    const curvature = roadTangent.x;
    const bankAngle = curvature * 0.35;

    // Camera following smoothly behind
    const lookAheadT = Math.min(0.998, clampedT + 0.045);
    const lookAheadPt = this.roadGeometry.getPointAt(lookAheadT);

    const camFollowDist = 14.5;
    const camHeight = 5.2;

    const targetCamPos = new THREE.Vector3()
      .copy(roadPt)
      .addScaledVector(roadTangent, -camFollowDist)
      .add(new THREE.Vector3(0, camHeight, 0))
      .addScaledVector(normal, curvature * 2.8);

    if (this._snapCamera) this.camera.position.copy(targetCamPos);
    else this.camera.position.lerp(targetCamPos, 0.1);

    const targetLookAt = new THREE.Vector3()
      .copy(lookAheadPt)
      .add(new THREE.Vector3(0, 1.8, 0));

    this.camera.lookAt(targetLookAt);
    this.camera.rotation.z += bankAngle * 0.45;

    // Update map guide along the road
    if (this.mapGroup) {
      const guideT = Math.min(0.985, clampedT + 0.015);
      const guidePt = this.roadGeometry.getPointAt(guideT);
      const guideTangent = this.roadGeometry.getTangentAt(guideT).normalize();

      const floatY = Math.sin(time * 3.0) * 0.15 + 1.6;
      this.mapGroup.position.set(guidePt.x, guidePt.y + floatY, guidePt.z);

      const lookTarget = new THREE.Vector3().copy(guidePt).add(guideTangent);
      this.mapGroup.lookAt(lookTarget);

      if (this.mapRadar) {
        const radarScale = 1.0 + Math.sin(time * 4.0) * 0.16;
        this.mapRadar.scale.set(radarScale, radarScale, radarScale);
      }
      if (this.mapLight) {
        this.mapLight.position.set(guidePt.x, guidePt.y + 3.0, guidePt.z);
      }
    }

    // Update milestone beacons
    this.milestoneMarkers.update(time);

    // Render 3D scene
    this.renderer.render(this.scene, this.camera);
  }

  projectPoint(worldVector) {
    const v = worldVector.clone();
    v.project(this.camera);

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    const x = (v.x * 0.5 + 0.5) * width;
    const y = (-(v.y * 0.5) + 0.5) * height;
    const visible = v.z < 1.0;

    return { x, y, visible };
  }

  onResize() {
    if (!this.container || this.isDisposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.fov = width < 768 ? 64 : 50;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  dispose() {
    this.isDisposed = true;
    window.removeEventListener('resize', this.onResize);

    const disposeObjectTree = (root) => {
      if (!root) return;
      const geometries = new Set();
      const materials = new Set();
      root.traverse((obj) => {
        if (obj.geometry) geometries.add(obj.geometry);
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => materials.add(m));
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    };

    if (this.roadGeometry) this.roadGeometry.dispose();
    if (this.milestoneMarkers) this.milestoneMarkers.dispose();
    if (this.cosmos) this.cosmos.dispose();

    disposeObjectTree(this.landmarksGroup);
    disposeObjectTree(this.mapGroup);
    disposeObjectTree(this.particles);
    disposeObjectTree(this.veil);
    disposeArchitecturalTextures();

    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement && this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
    }
  }
}

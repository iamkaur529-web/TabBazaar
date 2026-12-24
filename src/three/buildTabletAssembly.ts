import * as THREE from 'three';
import {
  createBrushedMetalRoughness,
  createContactShadowTexture,
  createPcbTexture,
  createScreenTexture,
} from './proceduralTextures';

export interface ChassisFinish {
  id: string;
  label: string;
  color: string;
  trimColor: string;
  stylusColor: string;
  metalness: number;
  roughness: number;
}

export const CHASSIS_FINISHES: ChassisFinish[] = [
  {
    id: 'graphite',
    label: 'Graphite Slate',
    color: '#363b45',
    trimColor: '#1f232a',
    stylusColor: '#2c313a',
    metalness: 0.88,
    roughness: 0.28,
  },
  {
    id: 'silver',
    label: 'Silver Mist',
    color: '#c9d1dc',
    trimColor: '#9aa4b2',
    stylusColor: '#e2e8f0',
    metalness: 0.92,
    roughness: 0.22,
  },
  {
    id: 'sage',
    label: 'Sage Green',
    color: '#4e6359',
    trimColor: '#36463e',
    stylusColor: '#d9e2dd',
    metalness: 0.82,
    roughness: 0.3,
  },
  {
    id: 'cobalt',
    label: 'Cobalt Blue',
    color: '#254a8a',
    trimColor: '#1a3566',
    stylusColor: '#1e3a6e',
    metalness: 0.86,
    roughness: 0.26,
  },
  {
    id: 'copper',
    label: 'Warm Copper',
    color: '#a35d3b',
    trimColor: '#7a4227',
    stylusColor: '#b56c47',
    metalness: 0.9,
    roughness: 0.24,
  },
];

export interface TabletAssemblyHandle {
  root: THREE.Group;
  screenMaterial: THREE.MeshPhysicalMaterial;
  chassisMaterial: THREE.MeshPhysicalMaterial;
  trimMaterial: THREE.MeshStandardMaterial;
  stylusBodyMaterial: THREE.MeshPhysicalMaterial;
  backLayer: THREE.Group;
  internalLayer: THREE.Group;
  displayLayer: THREE.Group;
  glassLayer: THREE.Mesh;
  stylusGroup: THREE.Group;
  setFinish: (finish: ChassisFinish) => void;
  setScreenSpec: (opts: {
    brand: string;
    model: string;
    accentHex: string;
    priceText: string;
    storageText: string;
    displayText: string;
  }) => void;
  setExplode: (amount: number) => void;
  dispose: () => void;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export function buildTabletAssembly(maxAnisotropy: number, initialFinish: ChassisFinish): TabletAssemblyHandle {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // Tablet dimensions (world units: ~11-inch ratio)
  const W = 2.65;
  const H = 1.82;
  const R = 0.14;
  const D = 0.088;

  // Shared procedural textures
  const brushedRoughness = track(createBrushedMetalRoughness(maxAnisotropy));
  const pcbTex = track(createPcbTexture(maxAnisotropy));
  const contactShadowTex = track(createContactShadowTexture());

  let activeScreenTex = createScreenTexture({
    brand: 'Samsung',
    model: 'Galaxy Tab S9 FE',
    accentHex: '#1d4ed8',
    priceText: '₹34,999',
    storageText: '128 GB',
    displayText: '10.9" 90Hz',
    maxAnisotropy,
  });

  // Materials with deliberate roughness/metalness contrast across adjacent parts
  const chassisMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.color),
      metalness: initialFinish.metalness,
      roughness: initialFinish.roughness,
      roughnessMap: brushedRoughness,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
    })
  );

  const trimMaterial = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialFinish.trimColor),
      metalness: 0.78,
      roughness: 0.42,
    })
  );

  const bezelMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b0f17,
      metalness: 0.1,
      roughness: 0.62,
    })
  );

  const screenMaterial = track(
    new THREE.MeshPhysicalMaterial({
      map: activeScreenTex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: activeScreenTex,
      emissiveIntensity: 0.42,
      roughness: 0.08,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    })
  );

  const glassCoverMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.08,
      roughness: 0.04,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      depthWrite: false,
    })
  );

  const cameraGlassMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x09111f,
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    })
  );

  const lensRingMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.95,
      roughness: 0.18,
    })
  );

  const batteryMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.45,
      roughness: 0.68,
    })
  );

  const copperMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0xb87333,
      metalness: 0.88,
      roughness: 0.28,
    })
  );

  const pcbMaterial = track(
    new THREE.MeshStandardMaterial({
      map: pcbTex,
      metalness: 0.2,
      roughness: 0.58,
    })
  );

  const stylusBodyMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.stylusColor),
      metalness: 0.3,
      roughness: 0.48,
      clearcoat: 0.4,
      clearcoatRoughness: 0.22,
    })
  );

  // Subtle tiltable hero pivot centered cleanly above pedestal
  const tiltGroup = new THREE.Group();
  tiltGroup.position.set(0, 1.16, 0);
  tiltGroup.rotation.x = -0.14;
  root.add(tiltGroup);

  // ── 1. Back Aluminum Chassis Layer ──
  const backLayer = new THREE.Group();
  tiltGroup.add(backLayer);

  const shellShape = createRoundedRectShape(W, H, R);
  const shellGeo = track(
    new THREE.ExtrudeGeometry(shellShape, {
      depth: D,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 5,
      curveSegments: 20,
    })
  );
  shellGeo.center();
  const shellMesh = new THREE.Mesh(shellGeo, chassisMaterial);
  shellMesh.castShadow = true;
  shellMesh.receiveShadow = true;
  backLayer.add(shellMesh);

  // Rear antenna band (accent line)
  const antennaGeo = track(new THREE.BoxGeometry(W - 0.14, 0.014, 0.008));
  const antennaTop = new THREE.Mesh(antennaGeo, trimMaterial);
  antennaTop.position.set(0, H / 2 - 0.14, -D / 2 - 0.017);
  backLayer.add(antennaTop);

  // Rear camera island (beveled housing + dual lenses + flash)
  const camShape = createRoundedRectShape(0.38, 0.38, 0.07);
  const camBumpGeo = track(
    new THREE.ExtrudeGeometry(camShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 12,
    })
  );
  camBumpGeo.center();
  const camBump = new THREE.Mesh(camBumpGeo, trimMaterial);
  camBump.position.set(W / 2 - 0.34, H / 2 - 0.34, -D / 2 - 0.028);
  camBump.castShadow = true;
  backLayer.add(camBump);

  const lensRingGeo = track(new THREE.CylinderGeometry(0.072, 0.076, 0.018, 28));
  lensRingGeo.rotateX(Math.PI / 2);
  const lensGlassGeo = track(new THREE.CylinderGeometry(0.056, 0.056, 0.022, 28));
  lensGlassGeo.rotateX(Math.PI / 2);

  const lensPositions: [number, number][] = [
    [W / 2 - 0.42, H / 2 - 0.27],
    [W / 2 - 0.42, H / 2 - 0.42],
  ];
  lensPositions.forEach(([lx, ly]) => {
    const ring = new THREE.Mesh(lensRingGeo, lensRingMaterial);
    ring.position.set(lx, ly, -D / 2 - 0.044);
    backLayer.add(ring);
    const glass = new THREE.Mesh(lensGlassGeo, cameraGlassMaterial);
    glass.position.set(lx, ly, -D / 2 - 0.046);
    backLayer.add(glass);
  });

  // LED Flash ring
  const flashGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.016, 18));
  flashGeo.rotateX(Math.PI / 2);
  const flashMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff3d6,
      emissive: 0xffe09c,
      emissiveIntensity: 0.25,
      roughness: 0.3,
    })
  );
  const flashMesh = new THREE.Mesh(flashGeo, flashMat);
  flashMesh.position.set(W / 2 - 0.26, H / 2 - 0.34, -D / 2 - 0.042);
  backLayer.add(flashMesh);

  // Subtle magnetic stylus strip on rear
  const magStripGeo = track(new THREE.BoxGeometry(0.86, 0.06, 0.008));
  const magStrip = new THREE.Mesh(magStripGeo, trimMaterial);
  magStrip.position.set(-0.2, H / 2 - 0.22, -D / 2 - 0.016);
  backLayer.add(magStrip);

  // Side volume rocker & power button
  const volBtnGeo = track(new THREE.BoxGeometry(0.28, 0.022, 0.036));
  const volBtn = new THREE.Mesh(volBtnGeo, lensRingMaterial);
  volBtn.position.set(W / 2 - 0.65, H / 2 + 0.02, 0);
  backLayer.add(volBtn);

  const pwrBtnGeo = track(new THREE.BoxGeometry(0.14, 0.022, 0.036));
  const pwrBtn = new THREE.Mesh(pwrBtnGeo, lensRingMaterial);
  pwrBtn.position.set(W / 2 - 0.34, H / 2 + 0.02, 0);
  backLayer.add(pwrBtn);

  // USB-C port & quad speaker slots on side edges
  const usbGeo = track(new THREE.BoxGeometry(0.016, 0.14, 0.04));
  const usbPort = new THREE.Mesh(usbGeo, bezelMaterial);
  usbPort.position.set(W / 2 + 0.014, 0, 0);
  backLayer.add(usbPort);

  const grilleSlotGeo = track(new THREE.BoxGeometry(0.014, 0.045, 0.02));
  [-0.58, -0.5, -0.42, 0.42, 0.5, 0.58].forEach((sy) => {
    const slotR = new THREE.Mesh(grilleSlotGeo, bezelMaterial);
    slotR.position.set(W / 2 + 0.014, sy, 0);
    backLayer.add(slotR);

    const slotL = new THREE.Mesh(grilleSlotGeo, bezelMaterial);
    slotL.position.set(-W / 2 - 0.014, sy, 0);
    backLayer.add(slotL);
  });

  // ── 2. Internal Hardware Layer (revealed in Exploded View) ──
  const internalLayer = new THREE.Group();
  tiltGroup.add(internalLayer);

  // Dual Li-Po battery pack
  const batGeo = track(new THREE.BoxGeometry(1.12, 0.62, 0.032));
  const batTop = new THREE.Mesh(batGeo, batteryMaterial);
  batTop.position.set(-0.46, 0.36, 0.0);
  internalLayer.add(batTop);

  const batBot = new THREE.Mesh(batGeo, batteryMaterial);
  batBot.position.set(-0.46, -0.36, 0.0);
  internalLayer.add(batBot);

  // Logic PCB board
  const pcbGeo = track(new THREE.BoxGeometry(0.84, 1.38, 0.028));
  const pcbMesh = new THREE.Mesh(pcbGeo, pcbMaterial);
  pcbMesh.position.set(0.64, 0, 0);
  internalLayer.add(pcbMesh);

  // Copper heat spreader
  const copperGeo = track(new THREE.BoxGeometry(0.32, 0.92, 0.012));
  const copperStrip = new THREE.Mesh(copperGeo, copperMaterial);
  copperStrip.position.set(0.18, 0, 0.016);
  internalLayer.add(copperStrip);

  // Quad acoustic speaker housings
  const spkGeo = track(new THREE.BoxGeometry(0.22, 0.16, 0.036));
  const spkCoords: [number, number][] = [
    [-W / 2 + 0.24, H / 2 - 0.26],
    [-W / 2 + 0.24, -H / 2 + 0.26],
    [W / 2 - 0.24, H / 2 - 0.26],
    [W / 2 - 0.24, -H / 2 + 0.26],
  ];
  spkCoords.forEach(([sx, sy]) => {
    const spk = new THREE.Mesh(spkGeo, trimMaterial);
    spk.position.set(sx, sy, 0);
    internalLayer.add(spk);
  });

  // ── 3. Display & Bezel Layer ──
  const displayLayer = new THREE.Group();
  tiltGroup.add(displayLayer);

  const bezelShape = createRoundedRectShape(W - 0.03, H - 0.03, R - 0.012);
  const bezelGeo = track(
    new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.016,
      bevelEnabled: false,
      curveSegments: 20,
    })
  );
  bezelGeo.center();
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMaterial);
  bezelMesh.position.set(0, 0, D / 2 + 0.01);
  displayLayer.add(bezelMesh);

  const screenGeo = track(new THREE.PlaneGeometry(W - 0.22, H - 0.22));
  const screenMesh = new THREE.Mesh(screenGeo, screenMaterial);
  screenMesh.position.set(0, 0, D / 2 + 0.02);
  displayLayer.add(screenMesh);

  // Front landscape webcam dot
  const fCamGeo = track(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 16));
  fCamGeo.rotateX(Math.PI / 2);
  const fCam = new THREE.Mesh(fCamGeo, cameraGlassMaterial);
  fCam.position.set(0, H / 2 - 0.068, D / 2 + 0.021);
  displayLayer.add(fCam);

  // ── 4. Optical Protective Glass Layer ──
  const glassGeo = track(new THREE.PlaneGeometry(W - 0.06, H - 0.06));
  const glassLayer = new THREE.Mesh(glassGeo, glassCoverMaterial);
  glassLayer.position.set(0, 0, D / 2 + 0.028);
  glassLayer.renderOrder = 3;
  tiltGroup.add(glassLayer);

  // ── 5. Sculpted Multi-Part Digital Stylus ──
  const stylusGroup = new THREE.Group();
  stylusGroup.position.set(1.58, 0.05, 0.05);
  stylusGroup.rotation.z = 0.06;

  const stylusBarrelGeo = track(new THREE.CylinderGeometry(0.042, 0.042, 1.48, 20));
  const stylusBarrel = new THREE.Mesh(stylusBarrelGeo, stylusBodyMaterial);
  stylusBarrel.castShadow = true;
  stylusGroup.add(stylusBarrel);

  const stylusTipGeo = track(new THREE.ConeGeometry(0.042, 0.17, 20));
  stylusTipGeo.rotateX(Math.PI);
  const stylusTip = new THREE.Mesh(stylusTipGeo, trimMaterial);
  stylusTip.position.set(0, -0.825, 0);
  stylusGroup.add(stylusTip);

  const stylusNibGeo = track(new THREE.ConeGeometry(0.014, 0.045, 16));
  stylusNibGeo.rotateX(Math.PI);
  const stylusNib = new THREE.Mesh(stylusNibGeo, bezelMaterial);
  stylusNib.position.set(0, -0.92, 0);
  stylusGroup.add(stylusNib);

  const stylusCapGeo = track(new THREE.CylinderGeometry(0.043, 0.043, 0.09, 20));
  const stylusCap = new THREE.Mesh(stylusCapGeo, lensRingMaterial);
  stylusCap.position.set(0, 0.78, 0);
  stylusGroup.add(stylusCap);

  const stylusAccentRingGeo = track(new THREE.TorusGeometry(0.043, 0.006, 12, 24));
  stylusAccentRingGeo.rotateX(Math.PI / 2);
  const stylusRing = new THREE.Mesh(stylusAccentRingGeo, lensRingMaterial);
  stylusRing.position.set(0, 0.71, 0);
  stylusGroup.add(stylusRing);

  tiltGroup.add(stylusGroup);

  // ── 6. Subtle Grounded Studio Pedestal & Radial Contact Shadow ──
  const plinthGeo = track(new THREE.CylinderGeometry(2.65, 2.85, 0.12, 64));
  const plinthMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.06,
      roughness: 0.84,
    })
  );
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.set(0, -0.06, 0);
  plinth.receiveShadow = true;
  root.add(plinth);

  const shadowPlaneGeo = track(new THREE.PlaneGeometry(4.2, 2.4));
  shadowPlaneGeo.rotateX(-Math.PI / 2);
  const shadowPlaneMat = track(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.position.set(0.1, 0.006, 0.05);
  root.add(shadowPlane);

  const setExplode = (amount: number) => {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    backLayer.position.z = -t * 0.62;
    internalLayer.position.z = 0;
    internalLayer.visible = t > 0.015;
    displayLayer.position.z = t * 0.56;
    glassLayer.position.z = D / 2 + 0.028 + t * 0.92;
    stylusGroup.position.x = 1.58 + t * 0.55;
    stylusGroup.position.z = 0.05 + t * 0.25;
  };
  setExplode(0);

  return {
    root,
    screenMaterial,
    chassisMaterial,
    trimMaterial,
    stylusBodyMaterial,
    backLayer,
    internalLayer,
    displayLayer,
    glassLayer,
    stylusGroup,
    setFinish: (finish: ChassisFinish) => {
      chassisMaterial.color.set(finish.color);
      chassisMaterial.metalness = finish.metalness;
      chassisMaterial.roughness = finish.roughness;
      trimMaterial.color.set(finish.trimColor);
      stylusBodyMaterial.color.set(finish.stylusColor);
    },
    setScreenSpec: (opts) => {
      const nextTex = createScreenTexture({ ...opts, maxAnisotropy });
      screenMaterial.map = nextTex;
      screenMaterial.emissiveMap = nextTex;
      screenMaterial.needsUpdate = true;
      activeScreenTex.dispose();
      activeScreenTex = nextTex;
    },
    setExplode,
    dispose: () => {
      activeScreenTex.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}

import * as THREE from 'three';
import { HARDWARE_MODULES, MaterialOption } from '../../data/vortexConfig';

export interface VortexSceneRig {
  root: THREE.Group;
  assemblyGroups: Record<string, THREE.Group>;
  explodeOffsets: Record<string, THREE.Vector3>;
  shellMaterials: THREE.MeshStandardMaterial[];
  shellAccentMaterials: THREE.MeshStandardMaterial[];
  nonShellMaterials: THREE.Material[];
  wireframeEdges: THREE.LineSegments[];
  guideLines: THREE.LineSegments;
  guideMaterial: THREE.LineBasicMaterial;
  floorGroup: THREE.Group;
  sensorMaterial: THREE.MeshStandardMaterial;
  tallyMaterial: THREE.MeshStandardMaterial;
  updateMaterialPreset: (mat: MaterialOption) => void;
  setWireframeXray: (enabled: boolean) => void;
  setExplodeFactor: (t: number) => void;
  dispose: () => void;
}

function createBrushedMetalTexture(isRoughness: boolean): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = isRoughness ? '#5c5c5c' : '#808080';
  ctx.fillRect(0, 0, size, size);

  let seed = isRoughness ? 42 : 17;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 900; i++) {
    const y = Math.floor(rand() * size);
    const len = 40 + rand() * 190;
    const x = rand() * size;
    const alpha = 0.04 + rand() * 0.14;
    const shade = rand() > 0.5 ? 255 : 0;
    ctx.strokeStyle = `rgba(${shade},${shade},${shade},${alpha})`;
    ctx.lineWidth = rand() > 0.85 ? 1.5 : 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
    if (x + len > size) {
      ctx.beginPath();
      ctx.moveTo(x - size, y);
      ctx.lineTo(x + len - size, y);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

function createCarbonWeaveTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#181C20';
  ctx.fillRect(0, 0, size, size);

  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const diag = ((x + y) / cell) % 2 === 0;
      ctx.fillStyle = diag ? '#2B3138' : '#1E2329';
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      ctx.fillStyle = diag ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + 1, y + 1, cell - 2, (cell - 2) * 0.45);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createOledDisplayTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#07090B';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#1F2933';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 236);

  // Top status row
  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.arc(38, 44, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F2F4F7';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('STBY · M-04', 58, 52);

  ctx.fillStyle = '#95A1AE';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('24.1V · 38°C', 478, 52);

  // Divider
  ctx.strokeStyle = '#202830';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, 76);
  ctx.lineTo(484, 76);
  ctx.stroke();

  // Main metrics
  ctx.textAlign = 'left';
  ctx.fillStyle = '#95A1AE';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('FORMAT', 32, 114);
  ctx.fillText('FPS', 235, 114);
  ctx.fillText('ISO', 368, 114);

  ctx.fillStyle = '#F2F4F7';
  ctx.font = '600 34px "JetBrains Mono", monospace';
  ctx.fillText('8K OG', 32, 158);
  ctx.fillText('60.0', 235, 158);
  ctx.fillStyle = '#10B981';
  ctx.fillText('800', 368, 158);

  // Bottom bar
  ctx.fillStyle = '#10B981';
  ctx.fillRect(32, 198, 286, 8);
  ctx.fillStyle = '#232B34';
  ctx.fillRect(318, 198, 162, 8);

  ctx.fillStyle = '#95A1AE';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('RAW 16-BIT · 5600K · 180°', 32, 232);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createLensScaleTexture(marks: string[]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#14171B';
  ctx.fillRect(0, 0, 1024, 128);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(1024, 10);
  ctx.moveTo(0, 118);
  ctx.lineTo(1024, 118);
  ctx.stroke();

  const step = 1024 / marks.length;
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  marks.forEach((mark, i) => {
    const x = step * i + step * 0.5;
    ctx.fillStyle = i === 0 ? '#10B981' : '#E5E9EE';
    ctx.fillText(mark, x, 64);
    ctx.fillStyle = i === 0 ? '#10B981' : '#95A1AE';
    ctx.fillRect(x - 2, 78, 4, 24);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createIoLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#14171B';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#2A323B';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 476);

  ctx.fillStyle = '#10B981';
  ctx.fillRect(42, 42, 52, 8);
  ctx.fillStyle = '#E5E9EE';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText('VORTEX M-04', 108, 56);
  ctx.fillStyle = '#95A1AE';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('I/O MODULE · 24V DC', 42, 92);

  const labels = [
    ['SDI-1', 150],
    ['SDI-2', 230],
    ['TC/GL', 310],
    ['HDMI 2.1', 385],
    ['USB-C 20G', 450],
  ] as const;

  ctx.font = '500 20px "JetBrains Mono", monospace';
  labels.forEach(([text, y]) => {
    ctx.fillStyle = '#B8C2CC';
    ctx.fillText(text, 44, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createFloorCalibrationTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 40, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#14181D');
  grad.addColorStop(0.52, '#0F1216');
  grad.addColorStop(1, '#0C0E10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  [140, 240, 340, 440].forEach((r, idx) => {
    ctx.strokeStyle = idx === 2 ? 'rgba(16, 185, 129, 0.22)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = idx === 2 ? 2 : 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Cardinal axis crosshairs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 460, cy);
  ctx.lineTo(cx + 460, cy);
  ctx.moveTo(cx, cy - 460);
  ctx.lineTo(cx, cy + 460);
  ctx.stroke();

  // Radial degree ticks
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = major ? 324 : 332;
    const r1 = 340;
    ctx.strokeStyle = major ? 'rgba(16, 185, 129, 0.35)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = major ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#0E1115');

  const panelGeo = new THREE.PlaneGeometry(1, 1);
  const panels: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: [number, number, number]; color: string; intensity: number }> = [
    // Overhead diffused strip softbox
    { pos: [0, 8, 1], rot: [Math.PI / 2, 0, 0], scale: [10, 3.5, 1], color: '#FFFFFF', intensity: 2.6 },
    // Front-right key softbox
    { pos: [7, 3.5, 6], rot: [0, -Math.PI * 0.72, 0], scale: [5.5, 4.5, 1], color: '#F3F6FA', intensity: 2.4 },
    // Left cool fill vertical card
    { pos: [-8, 2.5, 2], rot: [0, Math.PI * 0.45, 0], scale: [4.5, 5, 1], color: '#9DB8D6', intensity: 1.5 },
    // Rear rim strip for machined edge sheen
    { pos: [-3, 4.2, -7.5], rot: [0.35, 0.28, 0], scale: [9, 1.8, 1], color: '#D6F5EA', intensity: 2.7 },
    // Warm subtle lower bounce
    { pos: [4, -4, -3], rot: [-Math.PI / 2, 0, 0], scale: [10, 10, 1], color: '#242A32', intensity: 0.7 },
  ];

  const envMats: THREE.Material[] = [];
  panels.forEach((p) => {
    const col = new THREE.Color(p.color).multiplyScalar(p.intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    envMats.push(mat);
    const m = new THREE.Mesh(panelGeo, mat);
    m.position.set(...p.pos);
    m.rotation.set(...p.rot);
    m.scale.set(...p.scale);
    envScene.add(m);
  });

  const target = pmrem.fromScene(envScene, 0.035);
  panelGeo.dispose();
  envMats.forEach((m) => m.dispose());
  pmrem.dispose();
  return target.texture;
}

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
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

export function buildVortexModel(initialMaterial: MaterialOption): VortexSceneRig {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const brushedBump = track(createBrushedMetalTexture(false));
  const brushedRough = track(createBrushedMetalTexture(true));
  const carbonTex = track(createCarbonWeaveTexture());
  const oledTex = track(createOledDisplayTexture());
  const focusScaleTex = track(createLensScaleTexture(['0.4', '0.6', '0.9', '1.2', '1.8', '3', '5', '∞']));
  const irisScaleTex = track(createLensScaleTexture(['T1.5', '2', '2.8', '4', '5.6', '8', '11', '16']));
  const ioLabelTex = track(createIoLabelTexture());
  const floorTex = track(createFloorCalibrationTexture());

  const shellMaterials: THREE.MeshStandardMaterial[] = [];
  const shellAccentMaterials: THREE.MeshStandardMaterial[] = [];
  const nonShellMaterials: THREE.Material[] = [];
  const wireframeEdges: THREE.LineSegments[] = [];

  const wireLineMat = track(
    new THREE.LineBasicMaterial({
      color: '#10B981',
      transparent: true,
      opacity: 0.82,
    })
  );

  const registerEdges = (mesh: THREE.Mesh, threshold = 20) => {
    const edgeGeo = track(new THREE.EdgesGeometry(mesh.geometry, threshold));
    const lines = new THREE.LineSegments(edgeGeo, wireLineMat);
    lines.visible = false;
    lines.renderOrder = 2;
    mesh.add(lines);
    wireframeEdges.push(lines);
  };

  // Shared materials
  const primaryShellMat = track(
    new THREE.MeshStandardMaterial({
      color: initialMaterial.color,
      metalness: initialMaterial.metalness,
      roughness: initialMaterial.roughness,
      bumpMap: brushedBump,
      bumpScale: 0.012,
      roughnessMap: brushedRough,
    })
  );
  shellMaterials.push(primaryShellMat);

  const secondaryShellMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialMaterial.color).multiplyScalar(0.84),
      metalness: Math.min(1, initialMaterial.metalness * 0.96),
      roughness: Math.min(1, initialMaterial.roughness + 0.06),
      bumpMap: brushedBump,
      bumpScale: 0.008,
    })
  );
  shellAccentMaterials.push(secondaryShellMat);

  const matteBlackMat = track(
    new THREE.MeshStandardMaterial({
      color: '#15181C',
      metalness: 0.35,
      roughness: 0.62,
    })
  );
  const darkAnodizedMat = track(
    new THREE.MeshStandardMaterial({
      color: '#1C2127',
      metalness: 0.72,
      roughness: 0.36,
    })
  );
  const steelMat = track(
    new THREE.MeshStandardMaterial({
      color: '#C3CBD4',
      metalness: 0.94,
      roughness: 0.22,
    })
  );
  const titaniumMat = track(
    new THREE.MeshStandardMaterial({
      color: '#9AA3AE',
      metalness: 0.92,
      roughness: 0.28,
      bumpMap: brushedBump,
      bumpScale: 0.009,
    })
  );
  const copperMat = track(
    new THREE.MeshStandardMaterial({
      color: '#BC7B4F',
      metalness: 0.92,
      roughness: 0.26,
      bumpMap: brushedBump,
      bumpScale: 0.01,
    })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: '#C6A358',
      metalness: 0.9,
      roughness: 0.3,
    })
  );
  const tallyMaterial = track(
    new THREE.MeshStandardMaterial({
      color: '#10B981',
      emissive: '#10B981',
      emissiveIntensity: 1.5,
      roughness: 0.25,
      metalness: 0.1,
    })
  );
  const sensorMaterial = track(
    new THREE.MeshStandardMaterial({
      color: '#0D2F2A',
      emissive: '#074C3A',
      emissiveIntensity: 0.55,
      metalness: 0.95,
      roughness: 0.12,
    })
  );
  // Subtle optical front-glass reflection accent
  const lensGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#0B241E',
      metalness: 0.25,
      roughness: 0.05,
      reflectivity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      emissive: '#06261E',
      emissiveIntensity: 0.45,
      envMapIntensity: 2.6,
    })
  );
  const focusScaleMat = track(
    new THREE.MeshStandardMaterial({
      map: focusScaleTex,
      roughness: 0.42,
      metalness: 0.3,
    })
  );
  const irisScaleMat = track(
    new THREE.MeshStandardMaterial({
      map: irisScaleTex,
      roughness: 0.42,
      metalness: 0.3,
    })
  );
  const oledMat = track(
    new THREE.MeshStandardMaterial({
      map: oledTex,
      emissiveMap: oledTex,
      emissive: '#FFFFFF',
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.15,
    })
  );
  const ioPanelMat = track(
    new THREE.MeshStandardMaterial({
      map: ioLabelTex,
      roughness: 0.48,
      metalness: 0.35,
    })
  );

  nonShellMaterials.push(
    matteBlackMat,
    darkAnodizedMat,
    steelMat,
    titaniumMat,
    copperMat,
    brassMat,
    tallyMaterial,
    sensorMaterial,
    lensGlassMat,
    focusScaleMat,
    irisScaleMat,
    oledMat,
    ioPanelMat
  );

  // Module containers
  const assemblyGroups: Record<string, THREE.Group> = {};
  const explodeOffsets: Record<string, THREE.Vector3> = {};
  for (const mod of HARDWARE_MODULES) {
    const g = new THREE.Group();
    g.name = mod.id;
    root.add(g);
    assemblyGroups[mod.id] = g;
    explodeOffsets[mod.id] = new THREE.Vector3(...mod.explodeOffset);
  }

  // Helper for adding bolts around a ring
  const boltGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 6));
  const addRingBolts = (parent: THREE.Object3D, count: number, radius: number, z: number, mat: THREE.Material) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.PI / count;
      const b = new THREE.Mesh(boltGeo, mat);
      b.rotation.x = Math.PI / 2;
      b.position.set(Math.cos(a) * radius, 0.08 + Math.sin(a) * radius, z);
      parent.add(b);
    }
  };

  // ==========================================================
  // MOD-01: LENS ASSEMBLY (Prime 50mm T1.5 Cinema Lens)
  // ==========================================================
  const lensGroup = assemblyGroups.lens;
  const lensBaseZ = 1.48;

  // Main cylindrical housing
  const barrelMainGeo = track(new THREE.CylinderGeometry(0.62, 0.56, 1.15, 48));
  const barrelMain = new THREE.Mesh(barrelMainGeo, darkAnodizedMat);
  barrelMain.rotation.x = Math.PI / 2;
  barrelMain.position.set(0, 0.08, lensBaseZ + 0.1);
  barrelMain.castShadow = true;
  barrelMain.receiveShadow = true;
  registerEdges(barrelMain, 24);
  lensGroup.add(barrelMain);

  // Front cinema hood (flared matte ring)
  const hoodShape = roundedRectShape(1.48, 1.38, 0.16);
  const hoodHole = new THREE.Path();
  hoodHole.absellipse(0, 0, 0.59, 0.59, 0, Math.PI * 2, true, 0);
  hoodShape.holes.push(hoodHole);
  const hoodGeo = track(
    new THREE.ExtrudeGeometry(hoodShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    })
  );
  hoodGeo.center();
  const hood = new THREE.Mesh(hoodGeo, matteBlackMat);
  hood.position.set(0, 0.08, lensBaseZ + 0.85);
  hood.castShadow = true;
  hood.receiveShadow = true;
  registerEdges(hood, 18);
  lensGroup.add(hood);

  // Front machined emerald trim ring
  const trimRingGeo = track(new THREE.TorusGeometry(0.61, 0.016, 12, 64));
  const trimRing = new THREE.Mesh(trimRingGeo, tallyMaterial);
  trimRing.position.set(0, 0.08, lensBaseZ + 0.69);
  lensGroup.add(trimRing);

  // Recessed interior cavity + iris blades
  const cavityGeo = track(new THREE.CylinderGeometry(0.56, 0.44, 0.28, 36, 1, true));
  const cavity = new THREE.Mesh(cavityGeo, matteBlackMat);
  cavity.rotation.x = Math.PI / 2;
  cavity.position.set(0, 0.08, lensBaseZ + 0.6);
  lensGroup.add(cavity);

  const bladeGeo = track(new THREE.BoxGeometry(0.28, 0.11, 0.015));
  const irisGroup = new THREE.Group();
  irisGroup.position.set(0, 0.08, lensBaseZ + 0.56);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.z = a;
    const blade = new THREE.Mesh(bladeGeo, darkAnodizedMat);
    blade.position.set(0.26, 0.07, 0);
    blade.rotation.z = 0.46;
    pivot.add(blade);
    irisGroup.add(pivot);
  }
  lensGroup.add(irisGroup);

  // Curved front optical glass element
  const frontGlassGeo = track(new THREE.SphereGeometry(0.66, 48, 24, 0, Math.PI * 2, 0, 0.86));
  const frontGlass = new THREE.Mesh(frontGlassGeo, lensGlassMat);
  frontGlass.rotation.x = Math.PI / 2;
  frontGlass.position.set(0, 0.08, lensBaseZ + 0.16);
  frontGlass.scale.set(1, 0.82, 1);
  lensGroup.add(frontGlass);

  // Focus scale engraved ring
  const scaleGeo = track(new THREE.CylinderGeometry(0.635, 0.635, 0.2, 48, 1, true));
  const focusScale = new THREE.Mesh(scaleGeo, focusScaleMat);
  focusScale.rotation.x = Math.PI / 2;
  focusScale.rotation.y = Math.PI * 0.4;
  focusScale.position.set(0, 0.08, lensBaseZ + 0.36);
  lensGroup.add(focusScale);

  const irisScaleGeo = track(new THREE.CylinderGeometry(0.585, 0.585, 0.14, 48, 1, true));
  const irisScale = new THREE.Mesh(irisScaleGeo, irisScaleMat);
  irisScale.rotation.x = Math.PI / 2;
  irisScale.rotation.y = -Math.PI * 0.25;
  irisScale.position.set(0, 0.08, lensBaseZ - 0.18);
  lensGroup.add(irisScale);

  // Cinema 0.8 MOD follow-focus knurled gear rings (InstancedMesh = 2 draw calls instead of 84)
  const gearToothGeo = track(new THREE.BoxGeometry(0.036, 0.035, 0.13));
  const addGearRing = (radius: number, z: number, teeth: number, depth: number) => {
    const inst = new THREE.InstancedMesh(gearToothGeo, primaryShellMat, teeth);
    const toothScaleZ = depth / 0.13;
    const d = new THREE.Object3D();
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      d.position.set(Math.cos(a) * radius, 0.08 + Math.sin(a) * radius, z);
      d.rotation.set(0, 0, a + Math.PI / 2);
      d.scale.set(1, 1, toothScaleZ);
      d.updateMatrix();
      inst.setMatrixAt(i, d.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    lensGroup.add(inst);
  };
  addGearRing(0.648, lensBaseZ + 0.12, 44, 0.18);
  addGearRing(0.592, lensBaseZ - 0.34, 40, 0.11);

  // Rear optical flange collar
  const lensRearGeo = track(new THREE.CylinderGeometry(0.54, 0.5, 0.22, 40));
  const lensRear = new THREE.Mesh(lensRearGeo, steelMat);
  lensRear.rotation.x = Math.PI / 2;
  lensRear.position.set(0, 0.08, lensBaseZ - 0.48);
  registerEdges(lensRear, 25);
  lensGroup.add(lensRear);

  // ==========================================================
  // MOD-02: TITANIUM PL/RF LOCKING MOUNT
  // ==========================================================
  const mountGroup = assemblyGroups.mount;
  const mountZ = 0.88;

  const flangeProfile = [
    new THREE.Vector2(0.46, -0.09),
    new THREE.Vector2(0.76, -0.09),
    new THREE.Vector2(0.76, 0.02),
    new THREE.Vector2(0.67, 0.06),
    new THREE.Vector2(0.67, 0.14),
    new THREE.Vector2(0.55, 0.14),
    new THREE.Vector2(0.55, 0.02),
    new THREE.Vector2(0.46, 0.02),
  ];
  const flangeGeo = track(new THREE.LatheGeometry(flangeProfile, 48));
  const flange = new THREE.Mesh(flangeGeo, titaniumMat);
  flange.rotation.x = Math.PI / 2;
  flange.position.set(0, 0.08, mountZ);
  flange.castShadow = true;
  flange.receiveShadow = true;
  registerEdges(flange, 22);
  mountGroup.add(flange);

  // Bayonet tabs
  const tabGeo = track(new THREE.BoxGeometry(0.24, 0.075, 0.06));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tab = new THREE.Mesh(tabGeo, steelMat);
    tab.position.set(Math.cos(a) * 0.61, 0.08 + Math.sin(a) * 0.61, mountZ + 0.14);
    tab.rotation.z = a + Math.PI / 2;
    mountGroup.add(tab);
  }

  // Locking collar ears
  const earGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.24, 16));
  const ear = new THREE.Mesh(earGeo, steelMat);
  ear.position.set(0.74, 0.28, mountZ + 0.09);
  ear.rotation.z = -0.35;
  mountGroup.add(ear);
  const earKnobGeo = track(new THREE.CylinderGeometry(0.056, 0.056, 0.09, 20));
  const earKnob = new THREE.Mesh(earKnobGeo, darkAnodizedMat);
  earKnob.position.set(0.78, 0.39, mountZ + 0.09);
  earKnob.rotation.z = -0.35;
  mountGroup.add(earKnob);

  // 8 precision mounting bolts
  addRingBolts(mountGroup, 8, 0.69, mountZ + 0.05, steelMat);

  // Flange accent witness mark
  const indexMarkGeo = track(new THREE.BoxGeometry(0.04, 0.08, 0.025));
  const indexMark = new THREE.Mesh(indexMarkGeo, tallyMaterial);
  indexMark.position.set(0, 0.81, mountZ + 0.04);
  mountGroup.add(indexMark);

  // ==========================================================
  // MOD-03: CNC UNIBODY CHASSIS & 65mm FULL-FRAME SENSOR
  // ==========================================================
  const chassisGroup = assemblyGroups.chassis;

  const bodyShape = roundedRectShape(1.94, 1.66, 0.14);
  const bodyGeo = track(
    new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.32,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3,
    })
  );
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, primaryShellMat);
  bodyMesh.position.set(0, 0.08, 0.02);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  registerEdges(bodyMesh, 18);
  chassisGroup.add(bodyMesh);

  // Front recessed chassis face frame (hole exposes recessed 65mm sensor)
  const faceFrameShape = roundedRectShape(1.78, 1.5, 0.1);
  const faceHole = new THREE.Path();
  faceHole.absellipse(0, 0, 0.56, 0.56, 0, Math.PI * 2, true, 0);
  faceFrameShape.holes.push(faceHole);
  const faceFrameGeo = track(
    new THREE.ExtrudeGeometry(faceFrameShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    })
  );
  faceFrameGeo.center();
  const faceFrame = new THREE.Mesh(faceFrameGeo, secondaryShellMat);
  faceFrame.position.set(0, 0.08, 0.79);
  faceFrame.receiveShadow = true;
  registerEdges(faceFrame, 20);
  chassisGroup.add(faceFrame);

  // Full-Frame 65mm CMOS Sensor recessed inside front cavity
  const sensorBackGeo = track(new THREE.BoxGeometry(1.06, 0.96, 0.03));
  const sensorBack = new THREE.Mesh(sensorBackGeo, matteBlackMat);
  sensorBack.position.set(0, 0.08, 0.745);
  chassisGroup.add(sensorBack);

  const waferBorderGeo = track(new THREE.BoxGeometry(0.72, 0.46, 0.025));
  const waferBorder = new THREE.Mesh(waferBorderGeo, brassMat);
  waferBorder.position.set(0, 0.08, 0.768);
  chassisGroup.add(waferBorder);

  const waferGeo = track(new THREE.BoxGeometry(0.64, 0.38, 0.03));
  const wafer = new THREE.Mesh(waferGeo, sensorMaterial);
  wafer.position.set(0, 0.08, 0.778);
  chassisGroup.add(wafer);

  // Front corner structural bolts
  const cornerCoords: Array<[number, number]> = [
    [-0.78, 0.68],
    [0.78, 0.68],
    [-0.78, -0.52],
    [0.78, -0.52],
  ];
  cornerCoords.forEach(([x, y]) => {
    const b = new THREE.Mesh(boltGeo, steelMat);
    b.rotation.x = Math.PI / 2;
    b.position.set(x, y, 0.87);
    chassisGroup.add(b);
  });

  // Top NATO cheese plate + ergonomic CNC handle
  const topPlateGeo = track(new THREE.BoxGeometry(1.42, 0.11, 1.18));
  const topPlate = new THREE.Mesh(topPlateGeo, darkAnodizedMat);
  topPlate.position.set(0, 0.99, 0.04);
  topPlate.castShadow = true;
  registerEdges(topPlate, 22);
  chassisGroup.add(topPlate);

  const riserGeo = track(new THREE.BoxGeometry(0.24, 0.36, 0.24));
  const frontRiser = new THREE.Mesh(riserGeo, secondaryShellMat);
  frontRiser.position.set(0, 1.2, 0.38);
  frontRiser.castShadow = true;
  registerEdges(frontRiser, 22);
  chassisGroup.add(frontRiser);

  const rearRiser = new THREE.Mesh(riserGeo, secondaryShellMat);
  rearRiser.position.set(0, 1.2, -0.34);
  rearRiser.castShadow = true;
  registerEdges(rearRiser, 22);
  chassisGroup.add(rearRiser);

  const handleGripGeo = track(new THREE.BoxGeometry(0.32, 0.16, 1.48));
  const handleGrip = new THREE.Mesh(handleGripGeo, matteBlackMat);
  handleGrip.position.set(0, 1.42, -0.02);
  handleGrip.castShadow = true;
  registerEdges(handleGrip, 22);
  chassisGroup.add(handleGrip);

  const handleAccentGeo = track(new THREE.BoxGeometry(0.33, 0.025, 0.92));
  const handleAccent = new THREE.Mesh(handleAccentGeo, tallyMaterial);
  handleAccent.position.set(0, 1.46, -0.02);
  chassisGroup.add(handleAccent);

  // Right side OLED telemetry screen & rotary dial
  const oledBezelGeo = track(new THREE.BoxGeometry(0.06, 0.56, 0.92));
  const oledBezel = new THREE.Mesh(oledBezelGeo, matteBlackMat);
  oledBezel.position.set(1.03, 0.24, 0.04);
  chassisGroup.add(oledBezel);

  const oledScreenGeo = track(new THREE.PlaneGeometry(0.84, 0.44));
  const oledScreen = new THREE.Mesh(oledScreenGeo, oledMat);
  oledScreen.rotation.y = Math.PI / 2;
  oledScreen.position.set(1.064, 0.24, 0.04);
  chassisGroup.add(oledScreen);

  const sideBtnGeo = track(new THREE.BoxGeometry(0.045, 0.09, 0.12));
  for (let i = 0; i < 4; i++) {
    const btn = new THREE.Mesh(sideBtnGeo, darkAnodizedMat);
    btn.position.set(1.03, -0.22, -0.26 + i * 0.2);
    chassisGroup.add(btn);
  }
  const dialGeo = track(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 24));
  const dial = new THREE.Mesh(dialGeo, titaniumMat);
  dial.rotation.z = Math.PI / 2;
  dial.position.set(1.05, -0.24, 0.48);
  chassisGroup.add(dial);

  // Left side CNC louver vents + vertical tally strip
  const ventBarGeo = track(new THREE.BoxGeometry(0.06, 0.045, 0.98));
  for (let i = 0; i < 8; i++) {
    const vent = new THREE.Mesh(ventBarGeo, matteBlackMat);
    vent.position.set(-1.02, -0.34 + i * 0.115, 0.02);
    chassisGroup.add(vent);
  }
  const tallyStripGeo = track(new THREE.BoxGeometry(0.045, 0.62, 0.045));
  const tallyStrip = new THREE.Mesh(tallyStripGeo, tallyMaterial);
  tallyStrip.position.set(-1.03, 0.12, 0.62);
  chassisGroup.add(tallyStrip);

  // Bottom quick-release dovetail tripod plate
  const tripodPlateGeo = track(new THREE.BoxGeometry(1.52, 0.12, 1.32));
  const tripodPlate = new THREE.Mesh(tripodPlateGeo, darkAnodizedMat);
  tripodPlate.position.set(0, -0.84, 0.04);
  tripodPlate.castShadow = true;
  registerEdges(tripodPlate, 22);
  chassisGroup.add(tripodPlate);

  const threadGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 20));
  const thread1 = new THREE.Mesh(threadGeo, brassMat);
  thread1.position.set(0, -0.9, 0.25);
  chassisGroup.add(thread1);
  const thread2 = new THREE.Mesh(threadGeo, brassMat);
  thread2.position.set(0, -0.9, -0.22);
  chassisGroup.add(thread2);

  // ==========================================================
  // MOD-04: COPPER VAPOR-CHAMBER HEATSINK
  // ==========================================================
  const heatsinkGroup = assemblyGroups.heatsink;
  const hsZ = -0.96;

  const hsFrameGeo = track(new THREE.BoxGeometry(1.78, 1.5, 0.14));
  const hsFrame = new THREE.Mesh(hsFrameGeo, darkAnodizedMat);
  hsFrame.position.set(0, 0.08, hsZ + 0.08);
  hsFrame.castShadow = true;
  registerEdges(hsFrame, 22);
  heatsinkGroup.add(hsFrame);

  const hsCoreGeo = track(new THREE.BoxGeometry(1.56, 1.28, 0.1));
  const hsCore = new THREE.Mesh(hsCoreGeo, copperMat);
  hsCore.position.set(0, 0.08, hsZ - 0.02);
  hsCore.castShadow = true;
  registerEdges(hsCore, 22);
  heatsinkGroup.add(hsCore);

  // 14 CNC vertical copper cooling fins (single instanced draw call)
  const finGeo = track(new THREE.BoxGeometry(0.042, 1.22, 0.22));
  const finInstanced = new THREE.InstancedMesh(finGeo, copperMat, 14);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 14; i++) {
    const x = -0.68 + (i / 13) * 1.36;
    dummy.position.set(x, 0.08, hsZ - 0.17);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    finInstanced.setMatrixAt(i, dummy.matrix);
  }
  finInstanced.instanceMatrix.needsUpdate = true;
  heatsinkGroup.add(finInstanced);

  // Dual curved copper heatpipes
  const makePipe = (yOffset: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.72, yOffset, hsZ + 0.04),
      new THREE.Vector3(-0.56, yOffset, hsZ - 0.29),
      new THREE.Vector3(0.56, yOffset, hsZ - 0.29),
      new THREE.Vector3(0.72, yOffset, hsZ + 0.04),
    ]);
    const pipeGeo = track(new THREE.TubeGeometry(curve, 24, 0.036, 12, false));
    const pipe = new THREE.Mesh(pipeGeo, copperMat);
    pipe.castShadow = true;
    heatsinkGroup.add(pipe);
  };
  makePipe(0.46);
  makePipe(-0.28);

  // ==========================================================
  // MOD-05: MODULAR V-MOUNT BATTERY & REAR I/O PANEL
  // ==========================================================
  const batteryGroup = assemblyGroups.battery;
  const batZ = -1.68;

  // Rear I/O wing housing
  const ioHousingGeo = track(new THREE.BoxGeometry(1.86, 1.56, 0.42));
  const ioHousing = new THREE.Mesh(ioHousingGeo, primaryShellMat);
  ioHousing.position.set(0, 0.08, batZ + 0.14);
  ioHousing.castShadow = true;
  ioHousing.receiveShadow = true;
  registerEdges(ioHousing, 18);
  batteryGroup.add(ioHousing);

  // Engraved rear I/O face plate (left-side panel face)
  const ioLabelPlaneGeo = track(new THREE.PlaneGeometry(0.92, 0.92));
  const ioLabelPlane = new THREE.Mesh(ioLabelPlaneGeo, ioPanelMat);
  ioLabelPlane.rotation.y = Math.PI;
  ioLabelPlane.position.set(-0.42, 0.08, batZ - 0.075);
  batteryGroup.add(ioLabelPlane);

  // Also adjust rear I/O BNC placement slightly to avoid label overlap
  // Physical BNC 12G-SDI & Timecode ports
  const bncOuterGeo = track(new THREE.CylinderGeometry(0.068, 0.068, 0.14, 18));
  const bncInnerGeo = track(new THREE.CylinderGeometry(0.025, 0.025, 0.15, 12));
  [0.34, 0.12, -0.1].forEach((yPos) => {
    const bnc = new THREE.Mesh(bncOuterGeo, steelMat);
    bnc.rotation.x = Math.PI / 2;
    bnc.position.set(-0.14, yPos + 0.02, batZ - 0.14);
    batteryGroup.add(bnc);
    const pin = new THREE.Mesh(bncInnerGeo, brassMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(-0.14, yPos + 0.02, batZ - 0.145);
    batteryGroup.add(pin);
  });

  // HDMI 2.1 & USB-C recessed ports
  const hdmiGeo = track(new THREE.BoxGeometry(0.18, 0.07, 0.08));
  const hdmi = new THREE.Mesh(hdmiGeo, steelMat);
  hdmi.position.set(-0.18, -0.26, batZ - 0.09);
  batteryGroup.add(hdmi);

  const usbcGeo = track(new THREE.BoxGeometry(0.12, 0.048, 0.08));
  const usbc = new THREE.Mesh(usbcGeo, steelMat);
  usbc.position.set(-0.18, -0.42, batZ - 0.09);
  batteryGroup.add(usbc);

  // DC 24V Lemo 2-pin socket on side edge
  const lemoGeo = track(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 18));
  const lemo = new THREE.Mesh(lemoGeo, steelMat);
  lemo.rotation.z = Math.PI / 2;
  lemo.position.set(-0.96, -0.34, batZ + 0.14);
  batteryGroup.add(lemo);

  // Detachable V-Mount Battery Pack (right rear)
  const batShape = roundedRectShape(0.84, 1.24, 0.08);
  const batGeo = track(
    new THREE.ExtrudeGeometry(batShape, {
      depth: 0.48,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    })
  );
  batGeo.center();
  const batPack = new THREE.Mesh(batGeo, darkAnodizedMat);
  batPack.position.set(0.42, 0.08, batZ - 0.34);
  batPack.castShadow = true;
  batPack.receiveShadow = true;
  registerEdges(batPack, 20);
  batteryGroup.add(batPack);

  // V-Mount steel release latch on top edge
  const latchGeo = track(new THREE.BoxGeometry(0.24, 0.08, 0.16));
  const latch = new THREE.Mesh(latchGeo, steelMat);
  latch.position.set(0.42, 0.74, batZ - 0.24);
  batteryGroup.add(latch);

  // 4-segment battery charge bar (semantic emerald)
  const ledGeo = track(new THREE.BoxGeometry(0.11, 0.032, 0.025));
  for (let i = 0; i < 4; i++) {
    const led = new THREE.Mesh(ledGeo, i < 3 ? tallyMaterial : matteBlackMat);
    led.position.set(0.22 + i * 0.135, 0.44, batZ - 0.61);
    batteryGroup.add(led);
  }

  // Side recessed grip ribs on battery
  const gripRibGeo = track(new THREE.BoxGeometry(0.028, 0.92, 0.045));
  for (let i = 0; i < 5; i++) {
    const rib = new THREE.Mesh(gripRibGeo, matteBlackMat);
    rib.position.set(0.86, 0.08, batZ - 0.52 + i * 0.085);
    batteryGroup.add(rib);
  }

  // ==========================================================
  // EXPLODED VIEW PRECISION GUIDE AXES
  // ==========================================================
  const guidePositions = new Float32Array([
    // Central optical axis
    0, 0.08, -3.9, 0, 0.08, 4.3,
    // Four chassis corner datum rails
    -0.78, 0.68, -2.9, -0.78, 0.68, 2.2,
    0.78, 0.68, -2.9, 0.78, 0.68, 2.2,
    -0.78, -0.52, -2.9, -0.78, -0.52, 2.2,
    0.78, -0.52, -2.9, 0.78, -0.52, 2.2,
  ]);
  const guideGeo = track(new THREE.BufferGeometry());
  guideGeo.setAttribute('position', new THREE.BufferAttribute(guidePositions, 3));
  const guideMaterial = track(
    new THREE.LineBasicMaterial({
      color: '#10B981',
      transparent: true,
      opacity: 0,
    })
  );
  const guideLines = new THREE.LineSegments(guideGeo, guideMaterial);
  guideLines.visible = false;
  root.add(guideLines);

  // ==========================================================
  // STUDIO CALIBRATED FLOOR PLINTH
  // ==========================================================
  const floorGroup = new THREE.Group();
  const floorDiscGeo = track(new THREE.CylinderGeometry(6.2, 6.3, 0.08, 64));
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.94,
      metalness: 0.04,
    })
  );
  const floorDisc = new THREE.Mesh(floorDiscGeo, floorMat);
  floorDisc.position.set(0, -1.04, 0);
  floorDisc.receiveShadow = true;
  floorGroup.add(floorDisc);
  root.add(floorGroup);

  const updateMaterialPreset = (mat: MaterialOption) => {
    const isCarbon = mat.id === 'carbon';
    primaryShellMat.color.set(isCarbon ? '#FFFFFF' : mat.color);
    primaryShellMat.metalness = mat.metalness;
    primaryShellMat.roughness = mat.roughness;
    primaryShellMat.map = isCarbon ? carbonTex : null;
    primaryShellMat.bumpMap = isCarbon ? carbonTex : brushedBump;
    primaryShellMat.bumpScale = isCarbon ? 0.022 : 0.012;
    primaryShellMat.roughnessMap = isCarbon ? null : brushedRough;
    primaryShellMat.needsUpdate = true;

    secondaryShellMat.color.set(isCarbon ? '#D6DCE3' : mat.color).multiplyScalar(isCarbon ? 1 : 0.84);
    secondaryShellMat.metalness = Math.min(1, mat.metalness * 0.96);
    secondaryShellMat.roughness = Math.min(1, mat.roughness + 0.06);
    secondaryShellMat.map = isCarbon ? carbonTex : null;
    secondaryShellMat.needsUpdate = true;
  };

  let xrayActive = false;
  const setWireframeXray = (enabled: boolean) => {
    xrayActive = enabled;
    shellMaterials.forEach((m) => {
      m.transparent = enabled;
      m.opacity = enabled ? 0.24 : 1;
      m.depthWrite = !enabled;
      m.needsUpdate = true;
    });
    shellAccentMaterials.forEach((m) => {
      m.transparent = enabled;
      m.opacity = enabled ? 0.28 : 1;
      m.depthWrite = !enabled;
      m.needsUpdate = true;
    });
    wireframeEdges.forEach((edge) => {
      edge.visible = enabled;
    });
    sensorMaterial.emissiveIntensity = enabled ? 1.5 : 0.55;
    tallyMaterial.emissiveIntensity = enabled ? 2.1 : 1.5;
  };

  const setExplodeFactor = (t: number) => {
    const clamped = Math.max(0, Math.min(1, t));
    // Smoothstep feel on axial spread
    const eased = clamped;
    for (const id of Object.keys(assemblyGroups)) {
      const offset = explodeOffsets[id];
      assemblyGroups[id].position.set(offset.x * eased, offset.y * eased, offset.z * eased);
    }
    const showGuide = clamped > 0.025 || xrayActive;
    guideLines.visible = showGuide;
    guideMaterial.opacity = Math.min(0.45, clamped * 0.55 + (xrayActive ? 0.14 : 0));
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    floorMat.dispose();
  };

  updateMaterialPreset(initialMaterial);
  return {
    root,
    assemblyGroups,
    explodeOffsets,
    shellMaterials,
    shellAccentMaterials,
    nonShellMaterials,
    wireframeEdges,
    guideLines,
    guideMaterial,
    floorGroup,
    sensorMaterial,
    tallyMaterial,
    updateMaterialPreset,
    setWireframeXray,
    setExplodeFactor,
    dispose,
  };
}

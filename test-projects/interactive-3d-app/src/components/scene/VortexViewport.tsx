import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  CameraPreset,
  LightingOption,
  MaterialOption,
} from '../../data/vortexConfig';
import {
  buildVortexModel,
  createStudioEnvironment,
  VortexSceneRig,
} from './buildVortexModel';

export interface TelemetryReading {
  azimuthDeg: number;
  elevationDeg: number;
  distanceM: number;
  fps: number;
}

export interface VortexViewportProps {
  material: MaterialOption;
  lighting: LightingOption;
  explodePct: number;
  wireframe: boolean;
  autoRotate: boolean;
  reducedMotion: boolean;
  preset: CameraPreset;
  presetSignal: number;
  onWebglUnavailable: (reason: string) => void;
  onTelemetry: (data: TelemetryReading) => void;
  onReady: () => void;
}

export function VortexViewport({
  material,
  lighting,
  explodePct,
  wireframe,
  autoRotate,
  reducedMotion,
  preset,
  presetSignal,
  onWebglUnavailable,
  onTelemetry,
  onReady,
}: VortexViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const rigRef = useRef<VortexSceneRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const lightsRef = useRef<{
    key: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
    rim: THREE.DirectionalLight;
    hemi: THREE.HemisphereLight;
  } | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const targetExplodeRef = useRef(explodePct / 100);
  const currentExplodeRef = useRef(explodePct / 100);
  const autoRotateRef = useRef(autoRotate && !reducedMotion);
  const reducedMotionRef = useRef(reducedMotion);
  const tiltTargetRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const camGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
    speed: number;
  }>({
    pos: new THREE.Vector3(...preset.position),
    target: new THREE.Vector3(...preset.target),
    active: false,
    speed: 6.5,
  });

  const invalidateRef = useRef<() => void>(() => {});
  const onTelemetryRef = useRef(onTelemetry);
  onTelemetryRef.current = onTelemetry;
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const onUnavailableRef = useRef(onWebglUnavailable);
  onUnavailableRef.current = onWebglUnavailable;
  const presetRef = useRef(preset);
  presetRef.current = preset;

  // Main WebGL initialization & rAF lifecycle
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' }) ||
        testCanvas.getContext('webgl', { antialias: true });
      if (!gl) {
        onUnavailableRef.current('Trình duyệt không hỗ trợ WebGL.');
        return;
      }
      renderer = new THREE.WebGLRenderer({
        canvas: testCanvas,
        context: gl,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      onUnavailableRef.current('Không khởi tạo được ngữ cảnh đồ họa WebGL.');
      return;
    }

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = lighting.exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Mô hình 3D tương tác camera VORTEX M-04');
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(lighting.bgHex);
    scene.fog = new THREE.Fog(lighting.bgHex, 14, 28);
    sceneRef.current = scene;

    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 70);
    // #46 Damped Camera Dolly-In Arrival (instant rest if prefers-reduced-motion)
    const restPos = new THREE.Vector3(...preset.position);
    const restTarget = new THREE.Vector3(...preset.target);
    if (!reducedMotionRef.current) {
      camera.position.copy(restPos).multiplyScalar(1.36).add(new THREE.Vector3(0, 0.72, 0));
      camGoalRef.current = { pos: restPos.clone(), target: restTarget.clone(), active: true, speed: 4.4 };
    } else {
      camera.position.copy(restPos);
      camGoalRef.current = { pos: restPos.clone(), target: restTarget.clone(), active: false, speed: 6.5 };
    }
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 16;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(...preset.target);
    controls.autoRotateSpeed = 0.85;
    controls.update();
    controlsRef.current = controls;

    // 3-point calibrated studio lighting
    const hemi = new THREE.HemisphereLight(lighting.hemiSky, lighting.hemiGround, lighting.hemiIntensity);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(lighting.keyColor, lighting.keyIntensity);
    key.position.set(5.5, 6.2, 5.4);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 22;
    const d = 6.4;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const fill = new THREE.DirectionalLight(lighting.fillColor, lighting.fillIntensity);
    fill.position.set(-5.8, 2.8, 3.2);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(lighting.rimColor, lighting.rimIntensity);
    rim.position.set(-2.5, 4.4, -6.5);
    scene.add(rim);

    lightsRef.current = { key, fill, rim, hemi };

    const rig = buildVortexModel(material);
    rig.setExplodeFactor(currentExplodeRef.current);
    rig.setWireframeXray(wireframe);
    scene.add(rig.root);
    rigRef.current = rig;

    // Render loop with visibility pause & demand-driven sleeping when settled
    let rafId: number | null = null;
    let disposed = false;
    let lastTime = performance.now();
    let fpsAccum = 0;
    let fpsFrames = 0;
    let currentFps = 60;
    let lastTelemetryTime = 0;
    let activeFramesLeft = 8;

    const pushTelemetry = (now: number, force = false) => {
      if (!force && now - lastTelemetryTime < 140) return;
      lastTelemetryTime = now;
      const offset = camera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      const az = ((THREE.MathUtils.radToDeg(spherical.theta) % 360) + 360) % 360;
      const el = 90 - THREE.MathUtils.radToDeg(spherical.phi);
      onTelemetryRef.current({
        azimuthDeg: Math.round(az),
        elevationDeg: Math.round(el),
        distanceM: Number((spherical.radius * 0.42).toFixed(2)),
        fps: currentFps,
      });
    };

    const renderOnce = (now: number) => {
      const rawMs = now - lastTime;
      const dt = Math.min(rawMs / 1000, 0.05);
      lastTime = now;

      // Ignore long shader-compile / idle-wake gaps when computing live FPS readout
      if (rawMs > 0 && rawMs < 250) {
        fpsAccum += rawMs;
        fpsFrames += 1;
        if (fpsAccum >= 400) {
          currentFps = Math.min(120, Math.round((fpsFrames * 1000) / fpsAccum));
          fpsAccum = 0;
          fpsFrames = 0;
        }
      }

      let needsMore = false;

      // Exploded view interpolation
      const explodeDiff = targetExplodeRef.current - currentExplodeRef.current;
      if (Math.abs(explodeDiff) > 0.001) {
        const lerpSpeed = reducedMotionRef.current ? 1 : Math.min(1, dt * 11);
        currentExplodeRef.current += explodeDiff * lerpSpeed;
        rig.setExplodeFactor(currentExplodeRef.current);
        needsMore = true;
      } else if (Math.abs(explodeDiff) > 0) {
        currentExplodeRef.current = targetExplodeRef.current;
        rig.setExplodeFactor(currentExplodeRef.current);
      }

      // Camera preset / #46 dolly-in interpolation
      if (camGoalRef.current.active) {
        const alpha = reducedMotionRef.current ? 1 : Math.min(1, dt * camGoalRef.current.speed);
        camera.position.lerp(camGoalRef.current.pos, alpha);
        controls.target.lerp(camGoalRef.current.target, alpha);
        if (
          camera.position.distanceTo(camGoalRef.current.pos) < 0.015 &&
          controls.target.distanceTo(camGoalRef.current.target) < 0.015
        ) {
          camera.position.copy(camGoalRef.current.pos);
          controls.target.copy(camGoalRef.current.target);
          camGoalRef.current.active = false;
        } else {
          needsMore = true;
        }
      }

      // #43 Cursor-Tilt Bounded Parallax Wake-Up (±0.08 rad yaw, ±0.04 rad pitch, stops at rest)
      const tiltGoalX = reducedMotionRef.current || isDraggingRef.current ? 0 : tiltTargetRef.current.x;
      const tiltGoalY = reducedMotionRef.current || isDraggingRef.current ? 0 : tiltTargetRef.current.y;
      rig.root.rotation.x = THREE.MathUtils.damp(rig.root.rotation.x, tiltGoalX, 4.5, dt);
      rig.root.rotation.y = THREE.MathUtils.damp(rig.root.rotation.y, tiltGoalY, 4.5, dt);
      if (
        Math.abs(rig.root.rotation.x - tiltGoalX) > 0.0005 ||
        Math.abs(rig.root.rotation.y - tiltGoalY) > 0.0005
      ) {
        needsMore = true;
      } else {
        rig.root.rotation.x = tiltGoalX;
        rig.root.rotation.y = tiltGoalY;
      }

      controls.autoRotate = autoRotateRef.current && !camGoalRef.current.active;
      const prevCamX = camera.position.x;
      const prevCamY = camera.position.y;
      const prevCamZ = camera.position.z;
      controls.update();

      const camDelta =
        Math.abs(camera.position.x - prevCamX) +
        Math.abs(camera.position.y - prevCamY) +
        Math.abs(camera.position.z - prevCamZ);

      if (camDelta > 0.0004 || controls.autoRotate) {
        needsMore = true;
      }

      renderer.render(scene, camera);
      pushTelemetry(now, false);

      if (needsMore || activeFramesLeft > 0) {
        activeFramesLeft = Math.max(0, activeFramesLeft - 1);
        if (!disposed && !document.hidden) {
          rafId = requestAnimationFrame(renderOnce);
        } else {
          rafId = null;
        }
      } else {
        rafId = null;
      }
    };

    const scheduleRender = (burst = 10) => {
      if (disposed || document.hidden) return;
      activeFramesLeft = Math.max(activeFramesLeft, burst);
      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderOnce);
      }
    };
    invalidateRef.current = () => scheduleRender(16);

    const onControlStart = () => {
      isDraggingRef.current = true;
      camGoalRef.current.active = false;
      tiltTargetRef.current = { x: 0, y: 0 };
      scheduleRender(20);
    };
    const onControlEnd = () => {
      isDraggingRef.current = false;
      scheduleRender(12);
    };
    const onControlChange = () => {
      scheduleRender(18);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || isDraggingRef.current || reducedMotionRef.current) return;
      const r = renderer.domElement.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      tiltTargetRef.current = {
        x: THREE.MathUtils.clamp(ny * 0.04, -0.04, 0.04),
        y: THREE.MathUtils.clamp(nx * 0.08, -0.08, 0.08),
      };
      scheduleRender(14);
    };
    const onPointerLeave = () => {
      tiltTargetRef.current = { x: 0, y: 0 };
      scheduleRender(14);
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);
    controls.addEventListener('change', onControlChange);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const handleVisibility = () => {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden) {
        scheduleRender(8);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      onUnavailableRef.current('Mất kết nối ngữ cảnh đồ họa WebGL.');
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // On mobile portrait screens (< 0.75 aspect), widen FOV so lens-to-battery stays comfortably framed
    const fitCameraFov = (w: number, h: number) => {
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = aspect < 0.75 ? 58 : aspect < 1.0 ? 42 : 32;
      camera.updateProjectionMatrix();
    };
    fitCameraFov(width, height);

    const ro = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      fitCameraFov(w, h);
      renderer.setSize(w, h);
      scheduleRender(8);
    });
    ro.observe(container);

    // Initial render & ready notification
    renderer.render(scene, camera);
    pushTelemetry(performance.now(), true);
    onReadyRef.current();
    scheduleRender(6);

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      controls.dispose();
      rig.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rigRef.current = null;
      rendererRef.current = null;
      sceneRef.current = null;
      lightsRef.current = null;
      controlsRef.current = null;
      cameraRef.current = null;
    };
    // Mount once; incremental updates run via dedicated effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    rigRef.current?.updateMaterialPreset(material);
    invalidateRef.current();
  }, [material]);

  useEffect(() => {
    const lights = lightsRef.current;
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    if (!lights || !scene || !renderer) return;
    scene.background = new THREE.Color(lighting.bgHex);
    scene.fog = new THREE.Fog(lighting.bgHex, 14, 28);
    renderer.toneMappingExposure = lighting.exposure;
    lights.key.color.set(lighting.keyColor);
    lights.key.intensity = lighting.keyIntensity;
    lights.fill.color.set(lighting.fillColor);
    lights.fill.intensity = lighting.fillIntensity;
    lights.rim.color.set(lighting.rimColor);
    lights.rim.intensity = lighting.rimIntensity;
    lights.hemi.color.set(lighting.hemiSky);
    lights.hemi.groundColor.set(lighting.hemiGround);
    lights.hemi.intensity = lighting.hemiIntensity;
    invalidateRef.current();
  }, [lighting]);

  useEffect(() => {
    targetExplodeRef.current = explodePct / 100;
    const activePreset = presetRef.current;
    // Gently pull back overview camera when exploding widely so all 5 modules stay framed
    if (activePreset.id === 'overview' && cameraRef.current && controlsRef.current) {
      const scale = 1 + (explodePct / 100) * 0.44;
      const basePos = new THREE.Vector3(...activePreset.position);
      camGoalRef.current = {
        pos: basePos.multiplyScalar(scale),
        target: new THREE.Vector3(0, 0.1, -0.08),
        active: true,
        speed: 6.5,
      };
    }
    invalidateRef.current();
  }, [explodePct]);

  useEffect(() => {
    rigRef.current?.setWireframeXray(wireframe);
    rigRef.current?.setExplodeFactor(currentExplodeRef.current);
    invalidateRef.current();
  }, [wireframe]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    autoRotateRef.current = autoRotate && !reducedMotion;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotateRef.current;
    }
    invalidateRef.current();
  }, [autoRotate, reducedMotion]);

  useEffect(() => {
    if (presetSignal === 0) return;
    camGoalRef.current = {
      pos: new THREE.Vector3(...preset.position),
      target: new THREE.Vector3(...preset.target),
      active: true,
      speed: 6.5,
    };
    invalidateRef.current();
  }, [preset, presetSignal]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
    />
  );
}

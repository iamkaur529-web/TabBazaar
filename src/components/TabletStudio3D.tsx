import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, RotateCw, Box } from 'lucide-react';
import {
  buildTabletAssembly,
  CHASSIS_FINISHES,
  ChassisFinish,
  TabletAssemblyHandle,
} from '../three/buildTabletAssembly';
import { TabletProduct } from '../types/marketplace';
import { formatINR } from '../utils/format';

type CameraPresetId = 'hero' | 'front' | 'back' | 'side' | 'top';
type LightingPresetId = 'studio' | 'warm' | 'slate';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { label: '3/4', pos: [3.1, 2.05, 4.15], target: [0.1, 1.08, 0] },
  front: { label: 'Front', pos: [0, 1.35, 4.4], target: [0.05, 1.12, 0] },
  back: { label: 'Back', pos: [-0.9, 1.45, -4.3], target: [0.05, 1.12, 0] },
  side: { label: 'Side', pos: [4.6, 1.25, 0.35], target: [0, 1.12, 0] },
  top: { label: 'Top', pos: [0.05, 4.8, 1.75], target: [0, 1.05, 0] },
};

const LIGHTING_PRESETS: Record<
  LightingPresetId,
  {
    label: string;
    bg: string;
    fog: string;
    keyColor: string;
    keyIntensity: number;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    rimColor: string;
    rimIntensity: number;
  }
> = {
  studio: {
    label: 'Studio',
    bg: '#eef2f7',
    fog: '#eef2f7',
    keyColor: '#fff8ec',
    keyIntensity: 2.35,
    hemiSky: '#dceafe',
    hemiGround: '#cbd5e1',
    hemiIntensity: 1.05,
    rimColor: '#93c5fd',
    rimIntensity: 0.9,
  },
  warm: {
    label: 'Warm',
    bg: '#f4efe9',
    fog: '#f4efe9',
    keyColor: '#ffdfb0',
    keyIntensity: 2.6,
    hemiSky: '#fff7ed',
    hemiGround: '#d6d3d1',
    hemiIntensity: 0.9,
    rimColor: '#fed7aa',
    rimIntensity: 1.05,
  },
  slate: {
    label: 'Dark',
    bg: '#131a26',
    fog: '#131a26',
    keyColor: '#f8fafc',
    keyIntensity: 2.4,
    hemiSky: '#60a5fa',
    hemiGround: '#1e293b',
    hemiIntensity: 0.72,
    rimColor: '#fb923c',
    rimIntensity: 1.35,
  },
};

// Pre-allocated math helpers (zero GC in render loop)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface TabletStudio3DProps {
  product: TabletProduct;
  heightClass?: string;
  defaultCollapsed?: boolean;
}

export function TabletStudio3D({
  product,
  heightClass = 'h-[560px]',
  defaultCollapsed = false,
}: TabletStudio3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [dockOpen, setDockOpen] = useState(!defaultCollapsed);
  const [finishId, setFinishId] = useState<string>(CHASSIS_FINISHES[0].id);
  const [lightingId, setLightingId] = useState<LightingPresetId>('studio');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [explode, setExplode] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);

  // Mutable refs accessed inside Three.js lifecycle without re-mounting canvas
  const sceneRefs = useRef<{
    requestRender: () => void;
    assembly: TabletAssemblyHandle | null;
    controls: OrbitControls | null;
    camera: THREE.PerspectiveCamera | null;
    scene: THREE.Scene | null;
    keyLight: THREE.DirectionalLight | null;
    hemiLight: THREE.HemisphereLight | null;
    rimLight: THREE.DirectionalLight | null;
    isSoftwareGl: boolean;
    explodeTarget: number;
    explodeCurrent: number;
    camTransitionActive: boolean;
  }>({
    requestRender: () => {},
    assembly: null,
    controls: null,
    camera: null,
    scene: null,
    keyLight: null,
    hemiLight: null,
    rimLight: null,
    isSoftwareGl: false,
    explodeTarget: 0,
    explodeCurrent: 0,
    camTransitionActive: false,
  });

  // Keyboard shortcut H to toggle Cinema / Zen mode dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    sceneRefs.current.isSoftwareGl = isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 480);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(LIGHTING_PRESETS.studio.bg);
    scene.fog = new THREE.Fog(LIGHTING_PRESETS.studio.fog, 9, 22);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 45);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 9.0;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minPolarAngle = 0.14;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.4;
    controls.update();

    // 3-point warm/cool studio lighting rig
    const keyLight = new THREE.DirectionalLight(
      LIGHTING_PRESETS.studio.keyColor,
      LIGHTING_PRESETS.studio.keyIntensity
    );
    keyLight.position.set(4.8, 6.2, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(
      LIGHTING_PRESETS.studio.hemiSky,
      LIGHTING_PRESETS.studio.hemiGround,
      LIGHTING_PRESETS.studio.hemiIntensity
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(
      LIGHTING_PRESETS.studio.rimColor,
      LIGHTING_PRESETS.studio.rimIntensity
    );
    rimLight.position.set(-4.5, 3.8, -4.5);
    scene.add(rimLight);

    // Optional studio softbox panels (skipped on software WebGL for performance)
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softLeft = new THREE.RectAreaLight(0xffffff, 2.2, 3.5, 2.5);
      softLeft.position.set(-3.8, 2.8, 2.2);
      softLeft.lookAt(0, 1.1, 0);
      scene.add(softLeft);

      const softRight = new THREE.RectAreaLight(0xe0f2fe, 1.8, 3.0, 2.2);
      softRight.position.set(3.8, 3.0, -1.8);
      softRight.lookAt(0, 1.1, 0);
      scene.add(softRight);
    }

    // Build procedural composite tablet assembly
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const assembly = buildTabletAssembly(maxAnisotropy, CHASSIS_FINISHES[0]);
    assembly.setScreenSpec({
      brand: product.brand,
      model: product.model,
      accentHex: product.accentColor || '#1d4ed8',
      priceText: formatINR(product.priceINR),
      storageText: product.specs.storage,
      displayText: product.specs.display,
    });
    scene.add(assembly.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // On-demand coalesced rendering loop with software-WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        renderDirty = false;

        let needsMore = false;

        // Smooth exploded-view transition
        const ref = sceneRefs.current;
        if (Math.abs(ref.explodeTarget - ref.explodeCurrent) > 0.002) {
          ref.explodeCurrent = isSoftwareGl
            ? ref.explodeTarget
            : THREE.MathUtils.damp(ref.explodeCurrent, ref.explodeTarget, 7, dt);
          assembly.setExplode(ref.explodeCurrent);
          needsMore = true;
        } else if (ref.explodeCurrent !== ref.explodeTarget) {
          ref.explodeCurrent = ref.explodeTarget;
          assembly.setExplode(ref.explodeCurrent);
        }

        // Smooth camera preset transition
        if (ref.camTransitionActive) {
          if (isSoftwareGl) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            ref.camTransitionActive = false;
          } else {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 6, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 6, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 6, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 6, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 6, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 6, dt);
            if (
              camera.position.distanceTo(_camGoalPos) < 0.015 &&
              controls.target.distanceTo(_camGoalTarget) < 0.01
            ) {
              camera.position.copy(_camGoalPos);
              controls.target.copy(_camGoalTarget);
              ref.camTransitionActive = false;
            } else {
              needsMore = true;
            }
          }
        }

        controls.update();
        if (controls.autoRotate && !isSoftwareGl) {
          needsMore = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMore)) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const onControlStart = () => {
      sceneRefs.current.camTransitionActive = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    sceneRefs.current.requestRender = requestRender;
    sceneRefs.current.assembly = assembly;
    sceneRefs.current.controls = controls;
    sceneRefs.current.camera = camera;
    sceneRefs.current.scene = scene;
    sceneRefs.current.keyLight = keyLight;
    sceneRefs.current.hemiLight = hemiLight;
    sceneRefs.current.rimLight = rimLight;

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      assembly.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
    // Mount once per viewer instance; product changes update texture in place below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update procedural screen texture when selected tablet changes
  useEffect(() => {
    const ref = sceneRefs.current;
    if (!ref.assembly) return;
    ref.assembly.setScreenSpec({
      brand: product.brand,
      model: product.model,
      accentHex: product.accentColor || '#1d4ed8',
      priceText: formatINR(product.priceINR),
      storageText: product.specs.storage,
      displayText: product.specs.display,
    });
    ref.requestRender();
  }, [product]);

  // Update chassis finish
  useEffect(() => {
    const finish: ChassisFinish =
      CHASSIS_FINISHES.find((f) => f.id === finishId) || CHASSIS_FINISHES[0];
    sceneRefs.current.assembly?.setFinish(finish);
    sceneRefs.current.requestRender();
  }, [finishId]);

  // Update lighting preset
  useEffect(() => {
    const ref = sceneRefs.current;
    const p = LIGHTING_PRESETS[lightingId];
    if (!ref.scene || !ref.keyLight || !ref.hemiLight || !ref.rimLight) return;
    ref.scene.background = new THREE.Color(p.bg);
    if (ref.scene.fog instanceof THREE.Fog) {
      ref.scene.fog.color.set(p.fog);
    }
    ref.keyLight.color.set(p.keyColor);
    ref.keyLight.intensity = p.keyIntensity;
    ref.hemiLight.color.set(p.hemiSky);
    ref.hemiLight.groundColor.set(p.hemiGround);
    ref.hemiLight.intensity = p.hemiIntensity;
    ref.rimLight.color.set(p.rimColor);
    ref.rimLight.intensity = p.rimIntensity;
    ref.requestRender();
  }, [lightingId]);

  // Update exploded target
  useEffect(() => {
    sceneRefs.current.explodeTarget = explode;
    sceneRefs.current.requestRender();
  }, [explode]);

  // Update turntable rotation (disabled on software WebGL per spec)
  useEffect(() => {
    const ref = sceneRefs.current;
    if (!ref.controls) return;
    ref.controls.autoRotate = ref.isSoftwareGl ? false : autoRotate;
    if (autoRotate && !ref.isSoftwareGl) {
      ref.requestRender();
    }
  }, [autoRotate]);

  const applyCameraPreset = (presetId: CameraPresetId) => {
    setCameraPreset(presetId);
    const p = CAMERA_PRESETS[presetId];
    _camGoalPos.set(...p.pos);
    _camGoalTarget.set(...p.target);
    sceneRefs.current.camTransitionActive = true;
    sceneRefs.current.requestRender();
  };

  const isDarkTheme = lightingId === 'slate';

  if (webglError) {
    return (
      <div
        className={`flex ${heightClass} w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-8 text-center`}
      >
        <Box className="h-10 w-10 text-blue-700" aria-hidden="true" />
        <p className="mt-3 text-base font-semibold text-slate-900">
          3D WebGL preview is unavailable on this browser
        </p>
        <p className="mt-1 max-w-md text-sm text-slate-600">
          {product.title} — {formatINR(product.priceINR)}. Switch back to Photo View to inspect the
          studio photograph.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 ${heightClass}`}
      style={{ backgroundColor: LIGHTING_PRESETS[lightingId].bg }}
    >
      {/* Dedicated isolated WebGL canvas mount */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Minimal Top-Left Semantic Spec Header (Zero center obstruction) */}
      <div
        className={`pointer-events-none absolute left-4 top-4 z-10 rounded-lg border px-3.5 py-2 ${
          isDarkTheme
            ? 'border-white/15 bg-slate-900/85 text-white'
            : 'border-slate-200 bg-white/90 text-slate-900'
        }`}
      >
        <p
          className={`text-[11px] font-medium ${
            isDarkTheme ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          {product.brand} · 3D PBR Model · DEMO
        </p>
        <p className="text-sm font-bold leading-snug">{product.model}</p>
        <p className="text-xs font-semibold text-orange-600 tabular-nums">
          {formatINR(product.priceINR)}
        </p>
      </div>

      {/* Collapsible Unified Bottom Control Dock (Zero Viewport Occlusion, no backdrop-filter) */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex w-[min(900px,calc(100%-2rem))] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 px-3 py-1 text-[11px] font-semibold transition-colors ${
            dockOpen ? '' : 'rounded-b-lg border-b'
          } ${
            isDarkTheme
              ? 'border-white/15 bg-slate-900/90 text-slate-200 hover:bg-slate-800'
              : 'border-slate-200 bg-white/95 text-slate-700 hover:bg-slate-50'
          }`}
          aria-expanded={dockOpen}
        >
          {dockOpen ? (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              Hide Controls
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              Show Controls
            </>
          )}
        </button>

        {dockOpen && (
          <div
            className={`pointer-events-auto flex w-full flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-xl border px-4 py-3 shadow-lg ${
              isDarkTheme
                ? 'border-white/15 bg-slate-900/92 text-slate-100'
                : 'border-slate-200 bg-white/95 text-slate-800'
            }`}
          >
            {/* Chassis Finish Swatches */}
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-semibold ${
                  isDarkTheme ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                Finish
              </span>
              <div className="flex items-center gap-1.5">
                {CHASSIS_FINISHES.map((finish) => {
                  const active = finishId === finish.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      title={finish.label}
                      aria-label={`Finish ${finish.label}`}
                      aria-pressed={active}
                      onClick={() => setFinishId(finish.id)}
                      className={`h-5 w-5 rounded-full border-2 transition-transform ${
                        active
                          ? 'scale-110 border-blue-600'
                          : isDarkTheme
                            ? 'border-white/30 hover:scale-105'
                            : 'border-slate-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: finish.color }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Exploded View Slider */}
            <label className="flex items-center gap-2 text-[11px] font-semibold">
              <span className={isDarkTheme ? 'text-slate-300' : 'text-slate-500'}>Explode</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="w-20 sm:w-24 accent-orange-600"
              />
              <span className="w-8 font-mono tabular-nums text-[11px]">
                {Math.round(explode * 100)}%
              </span>
            </label>

            {/* Camera View Presets */}
            <div className="flex items-center gap-1">
              {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => applyCameraPreset(id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    cameraPreset === id
                      ? 'bg-blue-700 text-white'
                      : isDarkTheme
                        ? 'text-slate-300 hover:bg-white/10'
                        : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {CAMERA_PRESETS[id].label}
                </button>
              ))}
            </div>

            {/* Lighting Presets */}
            <div className="flex items-center gap-1">
              {(Object.keys(LIGHTING_PRESETS) as LightingPresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLightingId(id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    lightingId === id
                      ? 'bg-orange-600 text-white'
                      : isDarkTheme
                        ? 'text-slate-300 hover:bg-white/10'
                        : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {LIGHTING_PRESETS[id].label}
                </button>
              ))}
            </div>

            {/* Auto-Rotate Toggle */}
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              aria-pressed={autoRotate}
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                autoRotate
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : isDarkTheme
                    ? 'border-white/20 text-slate-200 hover:bg-white/10'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <RotateCw className="h-3 w-3" aria-hidden="true" />
              Orbit
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface SlabDefinition {
  title: string;
  tag: string;
  price: string;
  bg: string;
  accent: string;
  text: string;
  muted: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  phase: number;
}

const SLABS: SlabDefinition[] = [
  {
    title: 'Ember & Oak',
    tag: 'Restaurant Concept',
    price: 'Tables & Menus',
    bg: '#14110F',
    accent: '#D4A373',
    text: '#F5EFE7',
    muted: '#B6ACA0',
    position: [-1.45, 0.55, 0.15],
    rotation: [0.06, 0.34, -0.04],
    scale: 1.0,
    phase: 0,
  },
  {
    title: 'The Daily Grind',
    tag: 'Speciality Café',
    price: 'Menu & BrewCRM',
    bg: '#11251D',
    accent: '#E2D4B7',
    text: '#F4EFE4',
    muted: '#A8B8AF',
    position: [1.32, 0.38, -0.35],
    rotation: [-0.04, -0.32, 0.03],
    scale: 0.92,
    phase: 1.6,
  },
  {
    title: 'Iron District',
    tag: 'Gym Concept',
    price: 'Plans & Trials',
    bg: '#111216',
    accent: '#C9CDD6',
    text: '#F2F4F7',
    muted: '#9CA3B2',
    position: [-0.55, -0.92, 0.72],
    rotation: [-0.14, 0.18, 0.02],
    scale: 0.88,
    phase: 3.1,
  },
  {
    title: 'Maison Luxe',
    tag: 'Salon Concept',
    price: 'Service & Booking',
    bg: '#EDE6DA',
    accent: '#181512',
    text: '#161412',
    muted: '#61584D',
    position: [0.95, -0.78, 0.45],
    rotation: [-0.09, -0.24, -0.03],
    scale: 0.9,
    phase: 4.5,
  },
];

function createPreviewTexture(def: SlabDefinition, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Background
    ctx.fillStyle = def.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle diagonal tonal plane
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, def.accent + '22');
    grad.addColorStop(0.55, 'transparent');
    grad.addColorStop(1, def.accent + '14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top browser bar hairline
    ctx.strokeStyle = def.text + '22';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(32, 54);
    ctx.lineTo(canvas.width - 32, 54);
    ctx.stroke();

    // Small minimal window dots (neutral geometric UI inside preview)
    ctx.fillStyle = def.text + '44';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(44 + i * 16, 32, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Domain tag
    ctx.fillStyle = def.muted;
    ctx.font = '500 18px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(def.tag, canvas.width - 36, 38);

    // Main title
    ctx.textAlign = 'left';
    ctx.fillStyle = def.text;
    ctx.font = '700 48px sans-serif';
    ctx.fillText(def.title, 36, 134);

    // Subtitle rule
    ctx.fillStyle = def.accent;
    ctx.fillRect(36, 156, 68, 3);

    // Mock content wireframe blocks (architectural layout bars)
    ctx.fillStyle = def.text + '18';
    ctx.fillRect(36, 188, 250, 14);
    ctx.fillRect(36, 212, 195, 14);

    // Feature panel right
    ctx.fillStyle = def.text + '0C';
    ctx.fillRect(340, 178, 264, 150);
    ctx.strokeStyle = def.text + '22';
    ctx.strokeRect(340, 178, 264, 150);

    // Accent geometric bars inside right preview card
    ctx.fillStyle = def.accent + '66';
    ctx.fillRect(366, 206, 120, 10);
    ctx.fillStyle = def.text + '28';
    ctx.fillRect(366, 232, 208, 8);
    ctx.fillRect(366, 252, 184, 8);
    ctx.fillRect(366, 272, 156, 8);

    // CTA bar bottom left
    ctx.fillStyle = def.accent;
    ctx.fillRect(36, 276, 170, 42);
    ctx.fillStyle = def.bg === '#EDE6DA' ? '#F4EFE6' : '#0B0B0D';
    ctx.font = '600 17px sans-serif';
    ctx.fillText(def.price, 56, 303);

    // Footer bar inside card
    ctx.strokeStyle = def.text + '18';
    ctx.beginPath();
    ctx.moveTo(36, 364);
    ctx.lineTo(canvas.width - 36, 364);
    ctx.stroke();

    ctx.fillStyle = def.muted;
    ctx.font = '500 15px monospace';
    ctx.fillText('RAYZR CONCEPT PREVIEW', 36, 392);
    ctx.textAlign = 'right';
    ctx.fillText('RESPONSIVE', canvas.width - 36, 392);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function buildWebsiteSlabGroup(
  def: SlabDefinition,
  maxAnisotropy: number,
  sharedFrameMat: THREE.MeshPhysicalMaterial,
  sharedEdgeMat: THREE.MeshStandardMaterial,
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[]; textures: THREE.Texture[] }
): THREE.Group {
  const group = new THREE.Group();

  // Primary silhouette: brushed obsidian/silver architectural chassis
  const bodyGeo = new THREE.BoxGeometry(2.35, 1.56, 0.085);
  disposables.geometries.push(bodyGeo);
  const body = new THREE.Mesh(bodyGeo, sharedFrameMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Secondary read: chamfered rear backing plate
  const backGeo = new THREE.BoxGeometry(2.22, 1.44, 0.03);
  disposables.geometries.push(backGeo);
  const back = new THREE.Mesh(backGeo, sharedEdgeMat);
  back.position.z = -0.052;
  group.add(back);

  // Accent trim rail at top edge (electric violet / silver hairline)
  const trimGeo = new THREE.BoxGeometry(1.1, 0.018, 0.018);
  disposables.geometries.push(trimGeo);
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(def.accent),
    metalness: 0.8,
    roughness: 0.25,
  });
  disposables.materials.push(trimMat);
  const trim = new THREE.Mesh(trimGeo, trimMat);
  trim.position.set(0, 0.785, 0.035);
  group.add(trim);

  // Screen surface with procedural CanvasTexture
  const screenTex = createPreviewTexture(def, maxAnisotropy);
  disposables.textures.push(screenTex);
  const screenGeo = new THREE.PlaneGeometry(2.22, 1.44);
  disposables.geometries.push(screenGeo);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    roughness: 0.28,
    metalness: 0.08,
  });
  disposables.materials.push(screenMat);
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.z = 0.044;
  group.add(screen);

  // Thin reflective protective glazing border strip
  const glassGeo = new THREE.PlaneGeometry(2.25, 1.47);
  disposables.geometries.push(glassGeo);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.08,
    roughness: 0.06,
    metalness: 0.1,
    clearcoat: 1.0,
    depthWrite: false,
  });
  disposables.materials.push(glassMat);
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.position.z = 0.048;
  glass.renderOrder = 2;
  group.add(glass);

  group.position.set(...def.position);
  group.rotation.set(...def.rotation);
  group.scale.setScalar(def.scale);
  return group;
}

export function HeroScene3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let glProbe: WebGL2RenderingContext | null = null;
    try {
      glProbe = document.createElement('canvas').getContext('webgl2');
    } catch {
      glProbe = null;
    }

    if (!glProbe) {
      setFallback(true);
      return;
    }

    const ext = glProbe.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : glProbe.RENDERER;
    const gpuStr = String(glProbe.getParameter(param) || '');
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuStr);
    glProbe.getExtension('WEBGL_lose_context')?.loseContext();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x08080a, 0.065);

    // Procedural studio environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0.08, 6.2);

    // Balanced warm/cool studio lighting rig
    const hemi = new THREE.HemisphereLight(0xc9ceff, 0x16141a, 1.0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.3);
    keyLight.position.set(4, 5, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7c5cff, 1.9);
    rimLight.position.set(-4.5, 2.2, -3.5);
    scene.add(rimLight);

    const disposables = {
      geometries: [] as THREE.BufferGeometry[],
      materials: [] as THREE.Material[],
      textures: [] as THREE.Texture[],
    };

    const sharedFrameMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c1d24,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
    });
    const sharedEdgeMat = new THREE.MeshStandardMaterial({
      color: 0x8f95a3,
      metalness: 0.92,
      roughness: 0.28,
    });
    disposables.materials.push(sharedFrameMat, sharedEdgeMat);

    const rig = new THREE.Group();
    scene.add(rig);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const slabGroups = SLABS.map((def) => {
      const grp = buildWebsiteSlabGroup(def, maxAnisotropy, sharedFrameMat, sharedEdgeMat, disposables);
      rig.add(grp);
      return { grp, def };
    });

    // Subtle machined metallic orbital ring behind composition
    const ringGeo = new THREE.TorusGeometry(2.48, 0.012, 16, 120);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x7c5cff,
      metalness: 0.9,
      roughness: 0.22,
      transparent: true,
      opacity: 0.42,
    });
    disposables.geometries.push(ringGeo);
    disposables.materials.push(ringMat);
    const orbitalRing = new THREE.Mesh(ringGeo, ringMat);
    orbitalRing.position.z = -1.05;
    orbitalRing.rotation.x = 0.28;
    orbitalRing.rotation.y = -0.22;
    rig.add(orbitalRing);

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync?.(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync?.(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const renderFrame = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 4.5, delta);
        pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 4.5, delta);

        rig.rotation.y = pointerCurrent.x * 0.22 + Math.sin(elapsed * 0.24) * 0.05;
        rig.rotation.x = pointerCurrent.y * 0.14 + Math.cos(elapsed * 0.2) * 0.03;

        for (let i = 0; i < slabGroups.length; i++) {
          const { grp, def } = slabGroups[i];
          grp.position.y = def.position[1] + Math.sin(elapsed * 0.65 + def.phase) * 0.075;
          grp.rotation.z = def.rotation[2] + Math.cos(elapsed * 0.48 + def.phase) * 0.015;
        }
        orbitalRing.rotation.z = elapsed * 0.05;
      }

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);

      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className="grid h-full w-full grid-cols-2 gap-4 p-4 sm:p-6">
        {SLABS.map((slab) => (
          <div
            key={slab.title}
            className="flex flex-col justify-between rounded-xl border border-white/10 p-5"
            style={{ backgroundColor: slab.bg, color: slab.text }}
          >
            <div className="text-xs opacity-70">{slab.tag}</div>
            <div className="mt-8">
              <div className="font-display text-lg font-semibold">{slab.title}</div>
              <div className="mt-1 text-xs opacity-75">{slab.price}</div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D composition of Rayzr Digital concept website previews"
      className="h-full w-full min-h-[340px] sm:min-h-[420px] lg:min-h-[540px]"
    />
  );
}

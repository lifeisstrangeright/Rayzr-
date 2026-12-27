import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function createLatteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#6A4028';
    ctx.fillRect(0, 0, 256, 256);

    const radial = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    radial.addColorStop(0, '#8C5837');
    radial.addColorStop(0.7, '#643B23');
    radial.addColorStop(1, '#462817');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle rosette microfoam motif
    ctx.fillStyle = '#EFE5D4';
    for (let i = 0; i < 5; i++) {
      const y = 78 + i * 24;
      const w = 52 - Math.abs(2 - i) * 10;
      ctx.beginPath();
      ctx.ellipse(128, y, w, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(128, 66, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function CoffeeScene3D() {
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
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      String(glProbe.getParameter(param) || '')
    );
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
    renderer.setClearColor(0x000000, 0);

    const w = container.clientWidth || 420;
    const h = container.clientHeight || 360;
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 30);
    camera.position.set(0, 2.15, 4.9);
    camera.lookAt(0, 0.35, 0);

    scene.add(new THREE.HemisphereLight(0xf6f0e4, 0x10241c, 1.15));
    const key = new THREE.DirectionalLight(0xfff0d8, 2.2);
    key.position.set(3.5, 5, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x88b39a, 1.1);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const texs: THREE.Texture[] = [];

    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4ede0,
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.22,
    });
    const forestRimMat = new THREE.MeshStandardMaterial({
      color: 0x163327,
      roughness: 0.45,
      metalness: 0.1,
    });
    const beanMat = new THREE.MeshStandardMaterial({
      color: 0x3b2316,
      roughness: 0.62,
      metalness: 0.05,
    });
    mats.push(ceramicMat, forestRimMat, beanMat);

    const rig = new THREE.Group();
    scene.add(rig);

    // Saucer via LatheGeometry
    const saucerPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.75, 0.01),
      new THREE.Vector2(1.22, 0.12),
      new THREE.Vector2(1.28, 0.17),
      new THREE.Vector2(1.24, 0.19),
      new THREE.Vector2(0.65, 0.06),
      new THREE.Vector2(0, 0.05),
    ];
    const saucerGeo = new THREE.LatheGeometry(saucerPts, 48);
    geos.push(saucerGeo);
    const saucer = new THREE.Mesh(saucerGeo, forestRimMat);
    rig.add(saucer);

    // Cup body via LatheGeometry
    const cupPts = [
      new THREE.Vector2(0.01, 0.07),
      new THREE.Vector2(0.46, 0.07),
      new THREE.Vector2(0.68, 0.36),
      new THREE.Vector2(0.84, 0.92),
      new THREE.Vector2(0.85, 1.0),
      new THREE.Vector2(0.78, 1.0),
      new THREE.Vector2(0.76, 0.88),
      new THREE.Vector2(0.56, 0.34),
      new THREE.Vector2(0.01, 0.2),
    ];
    const cupGeo = new THREE.LatheGeometry(cupPts, 48);
    geos.push(cupGeo);
    const cup = new THREE.Mesh(cupGeo, ceramicMat);
    rig.add(cup);

    // Handle via TubeGeometry
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.78, 0.82, 0),
      new THREE.Vector3(1.18, 0.78, 0),
      new THREE.Vector3(1.14, 0.42, 0),
      new THREE.Vector3(0.66, 0.32, 0),
    ]);
    const handleGeo = new THREE.TubeGeometry(handleCurve, 24, 0.075, 12, false);
    geos.push(handleGeo);
    const handle = new THREE.Mesh(handleGeo, ceramicMat);
    rig.add(handle);

    // Espresso / latte surface
    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const latteTex = createLatteTexture(maxAniso);
    texs.push(latteTex);
    const coffeeGeo = new THREE.CircleGeometry(0.76, 40);
    const coffeeMat = new THREE.MeshStandardMaterial({
      map: latteTex,
      roughness: 0.22,
      metalness: 0.06,
    });
    geos.push(coffeeGeo);
    mats.push(coffeeMat);
    const coffee = new THREE.Mesh(coffeeGeo, coffeeMat);
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.89;
    rig.add(coffee);

    // Orbiting roasted coffee beans
    const beanGeo = new THREE.SphereGeometry(0.11, 16, 12);
    beanGeo.scale(1.3, 0.72, 0.92);
    geos.push(beanGeo);
    const beans: { mesh: THREE.Mesh; angle: number; radius: number; y: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(beanGeo, beanMat);
      const angle = (i / 6) * Math.PI * 2;
      const radius = 1.65 + (i % 2) * 0.28;
      const y = 0.35 + (i % 3) * 0.32;
      m.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      m.rotation.set(i * 0.5, i * 0.9, 0.3);
      rig.add(m);
      beans.push({ mesh: m, angle, radius, y });
    }

    // Gentle rising steam rings
    const steamGeo = new THREE.TorusGeometry(0.28, 0.025, 10, 32);
    geos.push(steamGeo);
    const steamMeshes = [0, 1, 2].map((idx) => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf6f0e4,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      });
      mats.push(mat);
      const mesh = new THREE.Mesh(steamGeo, mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.y = 1.15 + idx * 0.35;
      rig.add(mesh);
      return { mesh, mat, offset: idx * 0.33 };
    });

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      target.x = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      target.y = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      const nw = container.clientWidth || 420;
      const nh = container.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) renderer.compile(scene, camera);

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
        const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 6);
        else {
          if (sync) gl.deleteSync?.(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        current.x = THREE.MathUtils.damp(current.x, target.x, 4, dt);
        current.y = THREE.MathUtils.damp(current.y, target.y, 4, dt);
        rig.rotation.y = t * 0.25 + current.x * 0.4;
        rig.rotation.x = current.y * 0.14;
        beans.forEach((b, idx) => {
          b.mesh.position.y = b.y + Math.sin(t * 0.9 + idx) * 0.08;
          b.mesh.rotation.x += dt * 0.35;
        });
        steamMeshes.forEach((s) => {
          const cycle = (t * 0.28 + s.offset) % 1;
          s.mesh.position.y = 1.05 + cycle * 1.15;
          const sc = 0.65 + cycle * 0.85;
          s.mesh.scale.set(sc, sc, 1);
          s.mat.opacity = Math.sin(cycle * Math.PI) * 0.22;
        });
      }
      renderer.render(scene, camera);
      if (prefersReducedMotion) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((tx) => tx.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  if (fallback) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#19352A] p-8 text-center text-[#F6F0E4]">
        <img src="/art/daily_grind_cafe.webp" className="h-full w-full object-cover" alt="The Daily Grind café counter" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D ceramic latte cup and roasted coffee beans"
      className="h-full w-full min-h-[300px]"
    />
  );
}

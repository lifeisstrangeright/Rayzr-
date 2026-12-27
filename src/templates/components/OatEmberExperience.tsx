import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import './oatEmber.css';

/* ── Exact brief asset URLs ── */
const FILM_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_061652_a83848ad-f985-4d9f-a404-dc7ef760ee03.mp4';
const START_STILL_RAW =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_061538_39776c38-ded0-41e8-b47f-e588d8ae75c7.png';
const POUR_STILL_RAW =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261218_120031_f4dd9b2e-b4fd-4cba-a27c-e4a0f8d06a8d.png';
const BAG_GLB_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261218_120239_17ad1acc-d78b-4287-98fd-188bfa9ebae9.glb';
const CUP_GLB_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261218_120230_977684e2-676f-4546-83a1-e86991b59fcf.glb';

const higgsWrap = (url: string, w: number) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(url)}&w=${w}&q=85`;

const START_STILL_URL = higgsWrap(START_STILL_RAW, 1920);
const POUR_SPLASH_URL = higgsWrap(POUR_STILL_RAW, 1280);
const POUR_BEANS_URL = higgsWrap(POUR_STILL_RAW, 2688);

/* ── Helpers ── */
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const smooth = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};
const eout = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const eio = (x: number) => {
  const c = clamp(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function sampleKnots(t: number, knots: [number, number][]): number {
  if (t <= knots[0][0]) return knots[0][1];
  for (let i = 1; i < knots.length; i++) {
    if (t <= knots[i][0]) {
      const [t0, v0] = knots[i - 1];
      const [t1, v1] = knots[i];
      return lerp(v0, v1, (t - t0) / (t1 - t0));
    }
  }
  return knots[knots.length - 1][1];
}

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    const gl =
      (c.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (c.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
})();

/* ── Brief Products (index 2 active at start) ── */
interface CoffeeProduct {
  name: string;
  notes: string;
  bag: string;
  label: string;
  ink: string;
  labelInk: string;
}

const PRODUCTS: CoffeeProduct[] = [
  { name: 'Cerrado', notes: 'Cerrado · Cocoa / Hazelnut', bag: '#4A3427', label: '#C9A27E', ink: '#F2E6D6', labelInk: '#2F2219' },
  { name: 'Sidamo', notes: 'Sidamo · Peach / Jasmine', bag: '#6B4A35', label: '#A8613A', ink: '#F2E4D2', labelInk: '#F6EADB' },
  { name: 'Antioquia', notes: 'Antioquia · Toffee', bag: '#EDE3D3', label: '#5C5B42', ink: '#2F2219', labelInk: '#EFE7DA' },
  { name: 'Huila', notes: 'Huila · Caramel', bag: '#D9C6B2', label: '#9A5A35', ink: '#2F2219', labelInk: '#F3E6D6' },
  { name: 'Tarrazú', notes: 'Tarrazú · Honey / Citrus', bag: '#B9946F', label: '#4F3424', ink: '#2F2219', labelInk: '#F2E4D2' },
  { name: 'Yirgacheffe', notes: 'Yirgacheffe · Bergamot', bag: '#E3D3BF', label: '#7A4B30', ink: '#2F2219', labelInk: '#F3E6D6' },
];

const RING_KNOTS: [number, number][] = [
  [1.16, 0.157],
  [1.24, 0.383],
  [1.32, 0.436],
  [1.4, 0.523],
  [1.48, 0.575],
  [1.56, 0.784],
  [1.64, 0.871],
  [1.8, 1.08],
  [2.05, 1.4],
];

const FILM_KNOTS: [number, number][] = [
  [3.94, 0.84],
  [4.5, 1.1],
  [5.3, 2.1],
  [5.6, 2.55],
  [5.8, 2.95],
  [6.05, 3.25],
  [6.94, 5.16],
];

const CIRCLE_KNOTS: [number, number][] = [
  [8.3, 0],
  [8.38, 0.09],
  [8.5, 0.12],
  [8.62, 0.2],
  [8.74, 0.32],
  [8.86, 0.45],
];

const RIB_BARS = [
  { text: 'TIGER-STRIPE CREMA', a: 17.7, rf: 113, rn: 226, dn: -400, w: 42 },
  { text: 'SINGLE ORIGIN', a: 4.0, rf: 239, rn: 370, dn: -350, w: 36 },
  { text: 'NATURAL PROCESS', a: -170.4, rf: 198, rn: 351, dn: -380, w: 40 },
  { text: 'FRESH 48H', a: -27.0, rf: 171, rn: 346, dn: -360, w: 40 },
  { text: '', a: 154, rf: 199, rn: 370, dn: -250, w: 9 },
  { text: '', a: -10, rf: 60, rn: 120, dn: -250, w: 8 },
  { text: '', a: 75, rf: 70, rn: 150, dn: -250, w: 7 },
];

/* ── Pre-allocated vectors for GC-free animation loops ── */
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vD = new THREE.Vector3();
const _vN = new THREE.Vector3();
const _vW = new THREE.Vector3();
const _vP1 = new THREE.Vector3();
const _vP2 = new THREE.Vector3();
const _vP3 = new THREE.Vector3();
const _vP4 = new THREE.Vector3();
const _vBag = new THREE.Vector3();
const _colorTmp = new THREE.Color();

function createLabelCanvas(prod: CoffeeProduct): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 600;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 600);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = prod.ink;
  ctx.font = '800 94px "Fraunces", Georgia, serif';
  ctx.fillText('SILKSONG', 256, 152);
  ctx.font = '800 98px "Fraunces", Georgia, serif';
  ctx.fillText('CAFE', 256, 258);

  // Rounded label box
  const x = 60;
  const y = 372;
  const w = 392;
  const h = 158;
  const r = 10;
  ctx.fillStyle = prod.label;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();

  const parts = prod.notes.split(' · ');
  const line1 = parts[0] || prod.name;
  const line2 = parts[1] || 'Single Origin';
  ctx.textAlign = 'left';
  ctx.fillStyle = prod.labelInk;
  ctx.font = '600 34px "Manrope", Arial, sans-serif';
  ctx.fillText(line1, x + 26, y + 64);
  ctx.fillText(line2, x + 26, y + 110);

  // Spiral emblem on right
  ctx.strokeStyle = prod.labelInk;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + w - 58, y + h / 2, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w - 58, y + h / 2, 15, 0.4, 1.7 * Math.PI);
  ctx.stroke();

  return c;
}

function createProceduralBag(prod: CoffeeProduct, labelTex: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const bagColor = new THREE.Color(prod.bag).multiplyScalar(1.12);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bagColor,
    roughness: 0.78,
    metalness: 0.04,
    transparent: true,
    opacity: 1,
  });
  const seamMat = new THREE.MeshStandardMaterial({
    color: bagColor.clone().multiplyScalar(0.84),
    roughness: 0.88,
    metalness: 0.05,
    transparent: true,
    opacity: 1,
  });

  // Main gusseted pouch body (tapered box with rounded feel)
  const bodyGeo = new THREE.BoxGeometry(246, 392, 128, 12, 16, 8);
  const pos = bodyGeo.attributes.position;
  for (let idx = 0; idx < pos.count; idx++) {
    const px = pos.getX(idx);
    const py = pos.getY(idx);
    const pz = pos.getZ(idx);
    const ny = (py + 196) / 392; // 0 bottom -> 1 top
    const taper = lerp(1.0, 0.78, Math.pow(ny, 1.7));
    const puff = 1 + 0.16 * Math.sin(ny * Math.PI) * (1 - Math.abs(px / 135) * 0.65);
    const pinchTop = ny > 0.88 ? lerp(1, 0.22, (ny - 0.88) / 0.12) : 1;
    pos.setX(idx, px * taper * (ny < 0.06 ? 0.96 : 1));
    pos.setZ(idx, pz * puff * pinchTop);
  }
  bodyGeo.computeVertexNormals();
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 196;
  g.add(body);

  // Folded top crimp flap
  const topFlap = new THREE.Mesh(new THREE.BoxGeometry(196, 62, 22), seamMat);
  topFlap.position.set(0, 420, -4);
  g.add(topFlap);

  // Top copper seal strip
  const sealMat = new THREE.MeshStandardMaterial({
    color: '#2F2219',
    roughness: 0.42,
    metalness: 0.35,
    transparent: true,
    opacity: 1,
  });
  const seal = new THREE.Mesh(new THREE.BoxGeometry(198, 14, 26), sealMat);
  seal.position.set(0, 444, -4);
  g.add(seal);

  // Side gusset shadows
  for (const s of [-1, 1]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(12, 340, 26), seamMat);
    rib.position.set(s * 112, 180, 0);
    g.add(rib);
  }

  // Degassing valve dot
  const valve = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11, 8, 20),
    sealMat
  );
  valve.rotation.x = Math.PI / 2;
  valve.position.set(0, 345, 76);
  g.add(valve);

  // Front printed label plate
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    transparent: true,
    opacity: 1,
    roughness: 0.82,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -4,
  });
  const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(194, 228), labelMat);
  labelPlane.position.set(0, 178, 76.5);
  g.add(labelPlane);

  return g;
}

function createProceduralCup(): THREE.Group {
  const g = new THREE.Group();
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(34, 0),
    new THREE.Vector2(44, 18),
    new THREE.Vector2(50, 108),
    new THREE.Vector2(52, 114),
    new THREE.Vector2(46, 116),
    new THREE.Vector2(43, 104),
    new THREE.Vector2(36, 14),
    new THREE.Vector2(0, 12),
  ];
  const cupGeo = new THREE.LatheGeometry(profile, 36);
  const cupMat = new THREE.MeshStandardMaterial({
    color: '#F3ECE2',
    roughness: 0.34,
    metalness: 0.04,
    transparent: true,
    opacity: 1,
  });
  const cup = new THREE.Mesh(cupGeo, cupMat);
  g.add(cup);

  // Espresso crema disc inside
  const cremaMat = new THREE.MeshStandardMaterial({
    color: '#8B5228',
    roughness: 0.25,
    metalness: 0.08,
    transparent: true,
    opacity: 1,
  });
  const crema = new THREE.Mesh(new THREE.CircleGeometry(43, 32), cremaMat);
  crema.rotation.x = -Math.PI / 2;
  crema.position.y = 94;
  g.add(crema);

  // Handle torus
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(20, 5.5, 12, 24, Math.PI * 1.1),
    cupMat
  );
  handle.position.set(46, 66, 0);
  handle.rotation.z = -Math.PI / 2;
  g.add(handle);

  return g;
}

function createOrbitLineMaterial(colorHex: string, baseOp: number, sharedUniforms: {
  lo: { value: number };
  hi: { value: number };
  time: { value: number };
  warm: { value: number };
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOp: { value: baseOp },
      lo: sharedUniforms.lo,
      hi: sharedUniforms.hi,
      time: sharedUniforms.time,
      warm: sharedUniforms.warm,
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOp;
      uniform float lo;
      uniform float hi;
      uniform float time;
      uniform float warm;
      varying vec2 vUv;
      void main() {
        float u = vUv.x;
        float vis = smoothstep(lo, lo + 0.02, u) * (1.0 - smoothstep(hi - 0.004, hi, u));
        float ends = smoothstep(0.0, 0.07, u) * (1.0 - smoothstep(0.9, 1.0, u));
        float wave = 0.5 + 0.5 * sin((3.0 * u - 0.32 * time) * 6.2831853);
        float flow = 0.62 + 0.38 * pow(wave, 5.0);
        float head = exp(-pow((hi - u) * 70.0, 2.0)) * step(0.01, hi) * step(hi, 0.995);
        vec3 col = uColor + vec3(0.4 * head);
        float opScale = mix(0.7, 1.0, warm);
        float alpha = uOp * opScale * (vis * ends * flow + 1.6 * head);
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
      }
    `,
  });
}

function buildOrbitCurve(): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [
    new THREE.Vector3(-1000, 72, -600),
    new THREE.Vector3(-720, 64, -320),
    new THREE.Vector3(-440, 42, -100),
    new THREE.Vector3(-235, 56, 10),
  ];

  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(-30, -112, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0.98, 0, -0.2)),
    new THREE.Vector3(1, 1, 1)
  );
  for (let a = -0.62 * Math.PI; a >= -2.56 * Math.PI; a -= 0.1) {
    const p = new THREE.Vector3(Math.cos(a) * 285, 0, Math.sin(a) * 200).applyMatrix4(m);
    pts.push(p);
  }

  pts.push(
    new THREE.Vector3(250, 34, -30),
    new THREE.Vector3(430, -22, -130),
    new THREE.Vector3(660, -120, -390),
    new THREE.Vector3(960, -200, -640)
  );

  return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
}

function createRibTexture(text: string, w: number, len: number): THREE.CanvasTexture {
  const W = 2048;
  const H = Math.max(24, Math.round((W * w) / len));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, 'rgba(62,43,31,0)');
  grad.addColorStop(0.03, 'rgba(62,43,31,0.96)');
  grad.addColorStop(0.97, 'rgba(58,40,29,0.96)');
  grad.addColorStop(1, 'rgba(58,40,29,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(255,240,220,0.10)';
  ctx.fillRect(0, 0, W, Math.max(2, H * 0.04));

  if (text) {
    const fontSize = Math.round(H * 0.72);
    ctx.font = `400 ${fontSize}px "Anton", Impact, sans-serif`;
    ctx.fillStyle = '#EEDFCB';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const spaced = text.split('').join(' ');
    const measured = ctx.measureText(spaced).width;
    const scaleX = measured > W * 0.9 ? (W * 0.9) / measured : 1;
    ctx.save();
    ctx.translate(W / 2, H * 0.54);
    ctx.scale(scaleX, 1);
    ctx.fillText(spaced, 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

interface OatEmberExperienceProps {
  onOpenQr: () => void;
}

export function OatEmberExperience({ onOpenQr }: OatEmberExperienceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const splashRef = useRef<HTMLCanvasElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const streamRef = useRef<HTMLCanvasElement>(null);
  const filmSectionRef = useRef<HTMLElement>(null);
  const filmCanvasRef = useRef<HTMLCanvasElement>(null);
  const filmFallbackRef = useRef<HTMLDivElement>(null);
  const ribCanvasRef = useRef<HTMLCanvasElement>(null);
  const cremaRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const ringWrapRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLElement>(null);
  const ringCanvasRef = useRef<HTMLCanvasElement>(null);
  const pagerRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const beansRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const ringHintRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(2);
  const [labelOpacity, setLabelOpacity] = useState(0);
  const [isSmall, setIsSmall] = useState(false);
  const [frameVars, setFrameVars] = useState({ r: 1, ox: 0, oy: 0 });
  const [showSplash, setShowSplash] = useState(true);

  const switchFnRef = useRef<(targetIdx: number) => void>(() => {});
  const stepFnRef = useRef<(delta: number) => void>(() => {});

  useEffect(() => {
    const root = rootRef.current;
    const header = headerRef.current;
    const streamCanvas = streamRef.current;
    const filmSection = filmSectionRef.current;
    const filmCanvas = filmCanvasRef.current;
    const ribCanvas = ribCanvasRef.current;
    const ring = ringRef.current;
    const ringCanvas = ringCanvasRef.current;
    const splashCanvas = splashRef.current;
    if (!root || !header || !streamCanvas || !filmSection || !filmCanvas || !ribCanvas || !ring || !ringCanvas) {
      return;
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let mainRaf = 0;
    let splashRaf = 0;
    let introRaf = 0;

    // ── Seeded splash (2.05s) ──
    const skipSplash = reduce || window.scrollY > 20 || !splashCanvas;
    let entranceStarted = false;
    let introStartMs = 0;
    let introCurrentFt = reduce ? 0.84 : 0;
    let introRunning = false;
    let requestMainRender = () => {};

    const triggerEntrance = () => {
      if (entranceStarted || disposed) return;
      entranceStarted = true;
      if (!reduce) {
        const navChildren = header.querySelectorAll('.oe-nav-child');
        navChildren.forEach((el, idx) => {
          (el as HTMLElement).animate(
            [
              { opacity: 0, transform: 'translateY(-10px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            {
              duration: 1000,
              delay: idx * 80,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'backwards',
            }
          );
        });
        const headItems = headlineRef.current?.querySelectorAll('span, .oe-spec');
        headItems?.forEach((el, idx) => {
          (el as HTMLElement).animate(
            [
              { opacity: 0, transform: 'translateY(18px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            {
              duration: 1000,
              delay: 220 + idx * 120,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'backwards',
            }
          );
        });
        introRunning = true;
        introStartMs = 0;
        requestMainRender();
      }
    };

    const prevHtmlOverflow = document.documentElement.style.overflow;
    if (!skipSplash && splashCanvas) {
      document.documentElement.style.overflow = 'hidden';
      const pourImg = new Image();
      pourImg.crossOrigin = 'anonymous';
      pourImg.src = POUR_SPLASH_URL;

      const sctx = splashCanvas.getContext('2d')!;
      const bgCanvas = document.createElement('canvas');
      const bgCtx = bgCanvas.getContext('2d')!;

      const makeRnd = () => {
        let seed = 7;
        return () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
      };
      const rnd = makeRnd();
      const tailDrops = Array.from({ length: 12 }, () => ({
        u: rnd() * 1.4,
        v: 0.3 + rnd() * 0.7,
        s: 0.05 + rnd() * 0.08,
        j: rnd() - 0.5,
      }));
      const ringDrops = Array.from({ length: 34 }, () => ({
        a: rnd() * Math.PI * 2,
        v: 0.25 + rnd() * 0.6,
        s: 0.06 + rnd() * 0.12,
        d: rnd() * 0.25,
      }));

      const drawBlob = (cx: number, cy: number, s: number, angle: number) => {
        sctx.save();
        sctx.translate(cx, cy);
        sctx.rotate(angle);
        sctx.fillStyle = '#C98340';
        sctx.beginPath();
        sctx.ellipse(0, 0, s * 1.35, s, 0, 0, Math.PI * 2);
        sctx.fill();
        sctx.fillStyle = 'rgba(255,236,206,0.85)';
        sctx.beginPath();
        sctx.arc(-s * 0.3, -s * 0.32, s * 0.28, 0, Math.PI * 2);
        sctx.fill();
        sctx.restore();
      };

      const drawGlossBand = (
        pts: { x: number; y: number; nx: number; ny: number; w: number }[],
        closed: boolean
      ) => {
        if (pts.length < 3) return;
        const maxW = pts.reduce((m, p) => Math.max(m, p.w), 1);
        const layers: [number, number, string, boolean][] = [
          [1, 0, '#8A4F22', true],
          [0.86, -0.03, '#C98340', false],
          [0.5, -0.1, '#E3A764', false],
          [0.14, -0.24, 'rgba(255,236,206,0.92)', false],
        ];
        for (const [scale, shift, fill, shadow] of layers) {
          sctx.save();
          if (shadow) {
            sctx.shadowBlur = maxW * 0.35;
            sctx.shadowColor = 'rgba(0,0,0,0.35)';
          }
          sctx.fillStyle = fill;
          sctx.beginPath();
          for (let k = 0; k < pts.length; k++) {
            const p = pts[k];
            const off = p.w * (scale * 0.5 + shift);
            const x = p.x + p.nx * off;
            const y = p.y + p.ny * off;
            if (k === 0) sctx.moveTo(x, y);
            else sctx.lineTo(x, y);
          }
          if (closed) sctx.closePath();
          for (let k = pts.length - 1; k >= 0; k--) {
            const p = pts[k];
            const off = p.w * (-scale * 0.5 + shift);
            const x = p.x + p.nx * off;
            const y = p.y + p.ny * off;
            if (closed && k === pts.length - 1) sctx.moveTo(x, y);
            else sctx.lineTo(x, y);
          }
          sctx.closePath();
          sctx.fill(closed ? 'evenodd' : 'nonzero');
          sctx.restore();
        }
      };

      let t0 = 0;
      const tickSplash = (now: number) => {
        if (disposed) return;
        if (!t0) {
          t0 = now;
          splashCanvas.style.background = 'transparent';
        }
        const t = (now - t0) / 1000;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const W = window.innerWidth;
        const H = window.innerHeight;
        if (splashCanvas.width !== Math.round(W * dpr) || splashCanvas.height !== Math.round(H * dpr)) {
          splashCanvas.width = Math.round(W * dpr);
          splashCanvas.height = Math.round(H * dpr);
          bgCanvas.width = W;
          bgCanvas.height = H;
        }
        sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sctx.clearRect(0, 0, W, H);

        const cx = W / 2;
        const cy = H / 2;
        const diag = Math.hypot(W, H) / 2;
        const Rd = Math.min(Math.max(W * 0.06, Math.min(W, H) * 0.09), Math.min(W, H) * 0.11);
        const R = t < 1.16 ? 1.5 * Rd : Math.max(1.5 * Rd, sampleKnots(t, RING_KNOTS) * diag);
        const ringW =
          t < 1.16 ? 0 : lerp(0.5 * Rd, diag * lerp(0.12, 0.19, seg(t, 1.24, 1.9)), seg(t, 1.16, 1.24));
        const S = R / (1.5 * Rd);

        // Dark backdrop with circular cutout
        const bgA = 1 - smooth(seg(t, 1.22, 1.55));
        if (bgA > 0.002) {
          bgCtx.clearRect(0, 0, W, H);
          bgCtx.globalCompositeOperation = 'source-over';
          bgCtx.fillStyle = '#1C130E';
          bgCtx.fillRect(0, 0, W, H);
          const vig = bgCtx.createRadialGradient(cx, cy, diag * 0.3, cx, cy, diag);
          vig.addColorStop(0, 'rgba(0,0,0,0)');
          vig.addColorStop(1, 'rgba(0,0,0,0.35)');
          bgCtx.fillStyle = vig;
          bgCtx.fillRect(0, 0, W, H);
          if (t >= 1.16) {
            const cutR = Math.max(0, R - ringW * 0.3);
            bgCtx.globalCompositeOperation = 'destination-out';
            bgCtx.fillStyle = '#000';
            bgCtx.beginPath();
            bgCtx.arc(cx, cy, cutR, 0, Math.PI * 2);
            bgCtx.fill();
          }
          bgCtx.globalCompositeOperation = 'destination-out';
          bgCtx.fillStyle = `rgba(0,0,0,${1 - bgA})`;
          bgCtx.fillRect(0, 0, W, H);
          bgCtx.globalCompositeOperation = 'source-over';
          sctx.drawImage(bgCanvas, 0, 0, W, H);
        }

        // Centre amber drop
        const dropA = smooth(seg(t, 0, 0.25)) * (1 - smooth(seg(t, 1.16, 1.26)));
        if (dropA > 0.004) {
          sctx.save();
          sctx.globalAlpha = dropA;
          if (t < 0.25) sctx.filter = `blur(${(1 - t / 0.25) * 10}px)`;
          sctx.beginPath();
          sctx.arc(cx, cy, Rd, 0, Math.PI * 2);
          sctx.clip();
          sctx.fillStyle = '#D98A3E';
          sctx.fillRect(cx - Rd, cy - Rd, Rd * 2, Rd * 2);
          if (pourImg.complete && pourImg.naturalWidth > 0) {
            const dh = 2.5 * Rd;
            const dw = (pourImg.naturalWidth / pourImg.naturalHeight) * dh;
            sctx.globalAlpha = dropA * 0.7;
            sctx.drawImage(pourImg, cx - 0.25 * dw, cy - 0.5 * dh, dw, dh);
            sctx.globalAlpha = dropA;
          }
          const sh = sctx.createRadialGradient(
            cx - 0.3 * Rd,
            cy - 0.35 * Rd,
            0.1 * Rd,
            cx,
            cy,
            Rd
          );
          sh.addColorStop(0, 'rgba(255,205,140,0.25)');
          sh.addColorStop(0.75, 'rgba(214,138,62,0.35)');
          sh.addColorStop(1, 'rgba(150,80,30,0.75)');
          sctx.fillStyle = sh;
          sctx.fillRect(cx - Rd, cy - Rd, Rd * 2, Rd * 2);
          sctx.filter = 'none';
          sctx.restore();

          sctx.save();
          sctx.globalAlpha = dropA * 0.8;
          sctx.strokeStyle = 'rgba(255,226,180,0.7)';
          sctx.lineWidth = Math.max(1, 0.04 * Rd);
          sctx.beginPath();
          sctx.arc(cx, cy, Rd * 0.94, 0.95 * Math.PI, 1.6 * Math.PI);
          sctx.stroke();
          sctx.restore();
        }

        // Spiral stream
        const PHI0 = -Math.PI / 2 - 0.7;
        const U0 = -1.2;
        const UEND = 3.05 * Math.PI + 0.4;
        const spR = (u: number) => Rd * (1.45 + 3.4 * Math.exp(-u / 1.5)) * S;
        const thick = 1 + 0.55 * seg(t, 1.0, 1.2);
        const spW = (u: number) =>
          Rd * (0.16 + 0.4 * smooth((u - 0.8 * Math.PI - 0.4) / (1.6 * Math.PI))) * thick * Math.pow(S, 0.55);

        const head =
          t < 0.42
            ? U0
            : t < 0.52
              ? lerp(U0, 0, seg(t, 0.42, 0.52))
              : UEND * Math.pow(seg(t, 0.52, 1.18), 1.1);
        const tailU = lerp(U0, 1.1 * Math.PI + 0.4, smooth(seg(t, 0.95, 1.35)));
        const streamA = 1 - smooth(seg(t, 1.24, 1.5));

        if (streamA > 0.004 && head > tailU + 0.05) {
          const steps = Math.max(10, Math.ceil((head - tailU) / 0.03));
          const pts: { x: number; y: number; nx: number; ny: number; w: number }[] = [];
          for (let k = 0; k <= steps; k++) {
            const u = lerp(tailU, head, k / steps);
            const phi = PHI0 - u;
            const r = spR(u);
            const tailTaper = tailU > U0 + 0.01 ? smooth((u - tailU) / 0.5) : 1;
            const headTaper = 0.75 + 0.25 * smooth((head - u) / 0.25);
            pts.push({
              x: cx + Math.cos(phi) * r,
              y: cy + Math.sin(phi) * r,
              nx: 0,
              ny: 0,
              w: spW(u) * Math.max(0.35, Math.min(tailTaper, headTaper)),
            });
          }
          for (let k = 0; k < pts.length; k++) {
            const p0 = pts[Math.max(0, k - 1)];
            const p1 = pts[Math.min(pts.length - 1, k + 1)];
            const dx = p1.x - p0.x;
            const dy = p1.y - p0.y;
            const d = Math.hypot(dx, dy) || 1;
            pts[k].nx = -dy / d;
            pts[k].ny = dx / d;
          }
          sctx.save();
          sctx.globalAlpha = streamA;
          drawGlossBand(pts, false);
          const cap = pts[pts.length - 1];
          drawBlob(cap.x, cap.y, cap.w * 0.55, PHI0 - head - Math.PI / 2);
          sctx.restore();
        }

        // Tail drops
        const tk = seg(t, 0.95, 1.5);
        if (tk > 0 && tk < 1) {
          for (const d of tailDrops) {
            const phi = PHI0 - d.u + 0.3 * d.j;
            const r = spR(d.u) + Rd * d.v * 2.5 * tk;
            drawBlob(
              cx + Math.cos(phi) * r,
              cy + Math.sin(phi) * r + 1.6 * Rd * tk * tk,
              Rd * d.s * (1 - 0.6 * tk),
              phi
            );
          }
        }

        // Bursting ring
        const ringA = t < 1.12 ? 0 : seg(t, 1.12, 1.16);
        if (ringA > 0.004) {
          const N = 140;
          const pts: { x: number; y: number; nx: number; ny: number; w: number }[] = [];
          for (let k = 0; k < N; k++) {
            const phi = (k / N) * Math.PI * 2;
            const rr = R * (1 + 0.05 * Math.sin(3 * phi + 5 * t) + 0.025 * Math.sin(5 * phi - 3.2 * t));
            const ww = Math.max(0.5 * Rd, ringW) * (1 + 0.22 * Math.sin(2 * phi + 1.3 + 2 * t));
            pts.push({
              x: cx + Math.cos(phi) * rr,
              y: cy + Math.sin(phi) * rr,
              nx: Math.cos(phi),
              ny: Math.sin(phi),
              w: ww,
            });
          }
          sctx.save();
          sctx.globalAlpha = ringA;
          drawGlossBand(pts, true);
          sctx.restore();
        }

        // Ring drops
        if (t > 1.2) {
          for (const d of ringDrops) {
            const dk = clamp((t - 1.2 - 0.5 * d.d) / 0.7);
            if (dk <= 0 || dk >= 1) continue;
            const r = R + ringW * 0.5 + diag * d.v * dk * 0.6;
            drawBlob(
              cx + Math.cos(d.a) * r,
              cy + Math.sin(d.a) * r,
              Rd * d.s * (1 - 0.5 * dk) * Math.pow(S, 0.3),
              d.a
            );
          }
        }

        if (t > 1.16) triggerEntrance();
        if (t < 2.05) {
          splashRaf = requestAnimationFrame(tickSplash);
        } else {
          document.documentElement.style.overflow = prevHtmlOverflow;
          setShowSplash(false);
        }
      };
      splashRaf = requestAnimationFrame(tickSplash);
    } else {
      setShowSplash(false);
      triggerEntrance();
    }

    // ── Section 1: WebGL Chroma-keyed Film + 2D Fallback + Frame Cache ──
    const filmFallbackEl = filmFallbackRef.current;
    const fgl = filmCanvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      antialias: false,
    });
    const streamCtx = streamCanvas.getContext('2d');

    let filmTex: WebGLTexture | null = null;
    let filmProg: WebGLProgram | null = null;
    let uTexLoc: WebGLUniformLocation | null = null;
    let uUvScaleLoc: WebGLUniformLocation | null = null;
    let uUvOffsetLoc: WebGLUniformLocation | null = null;
    let useWebglFilm = false;
    let hasDrawnFilmFrame = false;

    // 2D chroma-key fallback buffers (only allocated if WebGL fails/is lost)
    let fallback2dCtx: CanvasRenderingContext2D | null = null;
    let keyCanvas: HTMLCanvasElement | null = null;
    let keyCtx: CanvasRenderingContext2D | null = null;

    if (fgl) {
      const vsSrc = `
        attribute vec2 p;
        varying vec2 v;
        void main() {
          v = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
          gl_Position = vec4(p, 0.0, 1.0);
        }
      `;
      const fsSrc = `
        precision mediump float;
        uniform sampler2D tex;
        uniform vec2 uvScale;
        uniform vec2 uvOffset;
        varying vec2 v;
        void main() {
          vec2 uv = v * uvScale + uvOffset;
          vec3 c = texture2D(tex, uv).rgb;
          float m = max(c.r, c.b);
          float a = 1.0 - smoothstep(0.06, 0.32, c.g - m);
          c.g = min(c.g, min(m * 0.96, (c.r + c.b) * 0.5 + 0.05));
          gl_FragColor = vec4(c * a, a);
        }
      `;
      const compile = (type: number, src: string) => {
        const s = fgl.createShader(type);
        if (!s) return null;
        fgl.shaderSource(s, src);
        fgl.compileShader(s);
        if (!fgl.getShaderParameter(s, fgl.COMPILE_STATUS)) {
          fgl.deleteShader(s);
          return null;
        }
        return s;
      };
      const vs = compile(fgl.VERTEX_SHADER, vsSrc);
      const fs = compile(fgl.FRAGMENT_SHADER, fsSrc);
      const prog = fgl.createProgram();
      if (vs && fs && prog) {
        fgl.attachShader(prog, vs);
        fgl.attachShader(prog, fs);
        fgl.linkProgram(prog);
        if (fgl.getProgramParameter(prog, fgl.LINK_STATUS)) {
          filmProg = prog;
          fgl.useProgram(filmProg);
          uTexLoc = fgl.getUniformLocation(filmProg, 'tex');
          uUvScaleLoc = fgl.getUniformLocation(filmProg, 'uvScale');
          uUvOffsetLoc = fgl.getUniformLocation(filmProg, 'uvOffset');

          const buf = fgl.createBuffer();
          fgl.bindBuffer(fgl.ARRAY_BUFFER, buf);
          fgl.bufferData(fgl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), fgl.STATIC_DRAW);
          const locP = fgl.getAttribLocation(filmProg, 'p');
          fgl.enableVertexAttribArray(locP);
          fgl.vertexAttribPointer(locP, 2, fgl.FLOAT, false, 0, 0);

          filmTex = fgl.createTexture();
          fgl.activeTexture(fgl.TEXTURE0);
          fgl.bindTexture(fgl.TEXTURE_2D, filmTex);
          fgl.texParameteri(fgl.TEXTURE_2D, fgl.TEXTURE_MIN_FILTER, fgl.LINEAR);
          fgl.texParameteri(fgl.TEXTURE_2D, fgl.TEXTURE_MAG_FILTER, fgl.LINEAR);
          fgl.texParameteri(fgl.TEXTURE_2D, fgl.TEXTURE_WRAP_S, fgl.CLAMP_TO_EDGE);
          fgl.texParameteri(fgl.TEXTURE_2D, fgl.TEXTURE_WRAP_T, fgl.CLAMP_TO_EDGE);
          if (uTexLoc) fgl.uniform1i(uTexLoc, 0);
          fgl.pixelStorei(fgl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          fgl.enable(fgl.BLEND);
          fgl.blendFunc(fgl.ONE, fgl.ONE_MINUS_SRC_ALPHA);
          useWebglFilm = true;
        }
      }
    }

    const onFilmContextLost = (e: Event) => {
      e.preventDefault();
      useWebglFilm = false;
      requestMainRender();
    };
    filmCanvas.addEventListener('webglcontextlost', onFilmContextLost);

    const startStill = new Image();
    startStill.crossOrigin = 'anonymous';
    let triedRawStill = false;
    startStill.src = START_STILL_URL;

    const frameBlobs = new Map<number, Blob>();
    const bitmapLru = new Map<number, ImageBitmap>();
    const MAX_LRU = 14;
    let hiddenVideo: HTMLVideoElement | null = null;
    let currentFt = 0;
    let currentQ = 0;
    let vortexShift = 0;
    let drawnSource: TexImageSource | null = null;

    const grabVideoFrames = () => {
      if (reduce) return;
      const vid = document.createElement('video');
      vid.crossOrigin = 'anonymous';
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = 'auto';
      vid.src = FILM_URL;
      vid.style.cssText = 'position:fixed;left:-9999px;width:2px;height:2px;opacity:0;pointer-events:none';
      document.body.appendChild(vid);
      hiddenVideo = vid;

      const capCanvas = document.createElement('canvas');
      const capCtx = capCanvas.getContext('2d');

      const captureFrame = (idx: number) => {
        if (!capCtx || disposed || frameBlobs.has(idx) || vid.videoWidth === 0) return;
        const scale = Math.min(1, 1600 / vid.videoWidth);
        const tw = Math.round(vid.videoWidth * scale);
        const th = Math.round(vid.videoHeight * scale);
        if (capCanvas.width !== tw || capCanvas.height !== th) {
          capCanvas.width = tw;
          capCanvas.height = th;
        }
        try {
          capCtx.drawImage(vid, 0, 0, tw, th);
        } catch {
          return;
        }
        capCanvas.toBlob(
          (blob) => {
            if (blob && !disposed) {
              frameBlobs.set(idx, blob);
              if (idx <= 25) requestMainRender();
            }
          },
          'image/jpeg',
          0.9
        );
      };

      const onFrame = (_now: number, meta: { mediaTime: number }) => {
        if (disposed) return;
        const idx = Math.floor(meta.mediaTime * 25);
        captureFrame(idx);
        if ('requestVideoFrameCallback' in vid && !vid.ended) {
          (vid as HTMLVideoElement & { requestVideoFrameCallback: (cb: typeof onFrame) => number }).requestVideoFrameCallback(onFrame);
        }
      };

      if ('requestVideoFrameCallback' in vid) {
        (vid as HTMLVideoElement & { requestVideoFrameCallback: (cb: typeof onFrame) => number }).requestVideoFrameCallback(onFrame);
      } else {
        const vidFallback: HTMLVideoElement = vid;
        vidFallback.addEventListener('timeupdate', () => {
          captureFrame(Math.floor(vidFallback.currentTime * 25));
        });
      }
      vid.addEventListener('loadeddata', () => {
        captureFrame(Math.floor(vid.currentTime * 25));
        requestMainRender();
      });
      vid.play().catch(() => {});
    };

    startStill.onload = () => {
      if (!disposed) {
        drawnSource = startStill;
        requestMainRender();
      }
    };
    startStill.onerror = () => {
      if (disposed) return;
      if (!triedRawStill) {
        triedRawStill = true;
        startStill.src = START_STILL_RAW;
      }
    };
    grabVideoFrames();

    const isValidBitmap = (bm: ImageBitmap | undefined): bm is ImageBitmap =>
      !!bm && bm.width > 0 && bm.height > 0;

    const lookupBitmap = (ft: number): TexImageSource | null => {
      const want = Math.max(0, Math.min(129, Math.round(ft * 25)));
      // Keep the crisp hero cup still at rest until user scrolls or intro advances
      if (want <= 1 && startStill.complete && startStill.naturalWidth > 0) {
        return startStill;
      }
      const existing = bitmapLru.get(want);
      if (isValidBitmap(existing)) {
        bitmapLru.delete(want);
        bitmapLru.set(want, existing);
        return existing;
      }
      if (frameBlobs.has(want)) {
        const blob = frameBlobs.get(want)!;
        createImageBitmap(blob)
          .then((bm) => {
            if (disposed) {
              bm.close();
              return;
            }
            if (bitmapLru.size >= MAX_LRU) {
              const firstKey = bitmapLru.keys().next().value;
              if (firstKey !== undefined) {
                bitmapLru.get(firstKey)?.close();
                bitmapLru.delete(firstKey);
              }
            }
            bitmapLru.set(want, bm);
            requestMainRender();
          })
          .catch(() => {});
      }
      // Nearest cached bitmap fallback
      let bestKey = -1;
      let bestDist = Infinity;
      bitmapLru.forEach((bm, k) => {
        if (!isValidBitmap(bm)) return;
        const d = Math.abs(k - want);
        if (d < bestDist) {
          bestDist = d;
          bestKey = k;
        }
      });
      if (bestKey >= 0) return bitmapLru.get(bestKey)!;
      if (startStill.complete && startStill.naturalWidth > 0) return startStill;
      if (hiddenVideo && hiddenVideo.readyState >= 2 && hiddenVideo.videoWidth > 0) return hiddenVideo;
      return drawnSource;
    };

    const revealFilmLayer = () => {
      if (hasDrawnFilmFrame) return;
      hasDrawnFilmFrame = true;
      filmCanvas.style.opacity = '1';
      if (filmFallbackEl) filmFallbackEl.style.opacity = '0';
    };

    const drawFilmFallback2D = (src: TexImageSource, sw: number, sh: number, uvScaleX: number, uvScaleY: number, uvOffX: number, uvOffY: number) => {
      if (!fallback2dCtx) fallback2dCtx = filmCanvas.getContext('2d');
      if (!fallback2dCtx || filmCanvas.width === 0 || filmCanvas.height === 0) return;

      const kw = Math.min(640, sw);
      const kh = Math.max(1, Math.round((sh / sw) * kw));
      if (!keyCanvas) {
        keyCanvas = document.createElement('canvas');
        keyCtx = keyCanvas.getContext('2d', { willReadFrequently: true });
      }
      if (!keyCtx || !keyCanvas) return;
      if (keyCanvas.width !== kw || keyCanvas.height !== kh) {
        keyCanvas.width = kw;
        keyCanvas.height = kh;
      }
      if (typeof ImageData !== 'undefined' && src instanceof ImageData) return;
      try {
        keyCtx.drawImage(src as CanvasImageSource, 0, 0, kw, kh);
        const imgData = keyCtx.getImageData(0, 0, kw, kh);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i] / 255;
          const g = d[i + 1] / 255;
          const b = d[i + 2] / 255;
          const m = Math.max(r, b);
          const a = 1 - smooth((g - m - 0.06) / 0.26);
          const cg = Math.min(g, Math.min(m * 0.96, (r + b) * 0.5 + 0.05));
          d[i + 1] = Math.round(cg * 255);
          d[i + 3] = Math.round(a * 255);
        }
        keyCtx.putImageData(imgData, 0, 0);
      } catch {
        return;
      }

      fallback2dCtx.fillStyle = '#F2ECE4';
      fallback2dCtx.fillRect(0, 0, filmCanvas.width, filmCanvas.height);
      fallback2dCtx.drawImage(
        keyCanvas,
        uvOffX * kw,
        uvOffY * kh,
        uvScaleX * kw,
        uvScaleY * kh,
        0,
        0,
        filmCanvas.width,
        filmCanvas.height
      );
      revealFilmLayer();
    };

    const drawFilmFrame = (ft: number, q: number) => {
      const src = reduce ? startStill : lookupBitmap(ft);
      if (!src) return;
      const sw =
        src instanceof HTMLImageElement
          ? src.naturalWidth
          : src instanceof ImageBitmap
            ? src.width
            : src instanceof HTMLVideoElement
              ? src.videoWidth
              : 1920;
      const sh =
        src instanceof HTMLImageElement
          ? src.naturalHeight
          : src instanceof ImageBitmap
            ? src.height
            : src instanceof HTMLVideoElement
              ? src.videoHeight
              : 1080;
      if (!sw || !sh || filmCanvas.width === 0 || filmCanvas.height === 0) return;

      const W = filmCanvas.clientWidth || window.innerWidth;
      const H = filmCanvas.clientHeight || window.innerHeight;
      const srcAspect = sw / sh;
      const dstAspect = W / H;

      let uvScaleX = 1;
      let uvScaleY = 1;
      let uvOffX = 0;
      let uvOffY = 0;
      const portrait = W < H * 0.9;
      if (dstAspect < srcAspect) {
        uvScaleX = dstAspect / srcAspect;
        const focusX = portrait ? lerp(0.345, 0.5, smooth(seg(ft, 1.1, 2.1))) : 0.5;
        uvOffX = clamp(focusX - uvScaleX / 2, 0, 1 - uvScaleX);
        vortexShift = (0.5 - (uvOffX + uvScaleX / 2)) / uvScaleX;
      } else {
        uvScaleY = srcAspect / dstAspect;
        const focusY = portrait ? 0.62 : 0.56;
        uvOffY = clamp(focusY - uvScaleY / 2, 0, 1 - uvScaleY);
        vortexShift = 0;
      }

      if (!useWebglFilm || !fgl || !filmProg || !filmTex || fgl.isContextLost()) {
        drawFilmFallback2D(src, sw, sh, uvScaleX, uvScaleY, uvOffX, uvOffY);
        return;
      }

      fgl.viewport(0, 0, filmCanvas.width, filmCanvas.height);
      fgl.useProgram(filmProg);
      fgl.activeTexture(fgl.TEXTURE0);
      fgl.bindTexture(fgl.TEXTURE_2D, filmTex);
      if (uTexLoc) fgl.uniform1i(uTexLoc, 0);
      if (uUvScaleLoc) fgl.uniform2f(uUvScaleLoc, uvScaleX, uvScaleY);
      if (uUvOffsetLoc) fgl.uniform2f(uUvOffsetLoc, uvOffX, uvOffY);
      try {
        fgl.texImage2D(fgl.TEXTURE_2D, 0, fgl.RGBA, fgl.RGBA, fgl.UNSIGNED_BYTE, src);
      } catch {
        return;
      }

      // Pass 1: transparent clear → copy top band to #streamCanvas above nav
      fgl.clearColor(0, 0, 0, 0);
      fgl.clear(fgl.COLOR_BUFFER_BIT);
      fgl.drawArrays(fgl.TRIANGLE_STRIP, 0, 4);

      if (streamCtx && streamCanvas.height > 0) {
        const streamA = reduce || q > 0 ? 0 : 1 - smooth(seg(ft, 1.6, 1.85));
        streamCtx.clearRect(0, 0, streamCanvas.width, streamCanvas.height);
        if (streamA > 0.01) {
          streamCtx.save();
          streamCtx.globalAlpha = streamA;
          streamCtx.drawImage(
            filmCanvas,
            0,
            0,
            filmCanvas.width,
            Math.min(filmCanvas.height, streamCanvas.height),
            0,
            0,
            streamCanvas.width,
            Math.min(filmCanvas.height, streamCanvas.height)
          );
          streamCtx.restore();
        }
      }

      // Pass 2: linen clear
      fgl.clearColor(0.949, 0.925, 0.894, 1);
      fgl.clear(fgl.COLOR_BUFFER_BIT);
      fgl.drawArrays(fgl.TRIANGLE_STRIP, 0, 4);
      revealFilmLayer();
    };

    // ── Section 1: 3D Spoke Tags (#ribCanvas) ──
    const ribRenderer = new THREE.WebGLRenderer({
      canvas: ribCanvas,
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    ribRenderer.outputColorSpace = THREE.SRGBColorSpace;
    ribRenderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    const ribScene = new THREE.Scene();
    const ribCam = new THREE.PerspectiveCamera(34, 1, 1, 20000);
    const ribMeshes: {
      cfg: (typeof RIB_BARS)[number];
      mesh: THREE.Mesh;
      geo: THREE.BufferGeometry;
      mat: THREE.MeshBasicMaterial;
      tex: THREE.CanvasTexture;
    }[] = [];

    const buildRibMeshes = () => {
      if (disposed || ribMeshes.length > 0) return;
      for (const cfg of RIB_BARS) {
        const len = Math.hypot(cfg.rn - cfg.rf, cfg.dn);
        const tex = createRibTexture(cfg.text, cfg.w, len);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 1, 1, 0]), 2));
        geo.setIndex([0, 1, 2, 1, 3, 2]);
        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
          toneMapped: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.frustumCulled = false;
        ribScene.add(mesh);
        ribMeshes.push({ cfg, mesh, geo, mat, tex });
      }
      requestMainRender();
    };
    if (document.fonts?.load) {
      document.fonts.load('400 40px Anton').then(buildRibMeshes).catch(buildRibMeshes);
    } else {
      buildRibMeshes();
    }

    const updateRibs = (t: number) => {
      const vis = !reduce && t > 6.3 && t < 7.3;
      const op = vis ? smooth(seg(t, 6.3, 6.42)) * (1 - smooth(seg(t, 6.94, 7.25))) : 0;
      ribCanvas.style.opacity = String(op);
      if (op <= 0.004 || ribMeshes.length === 0) return;

      const W = ribCanvas.clientWidth || window.innerWidth;
      const H = ribCanvas.clientHeight || window.innerHeight;
      const portrait = W < H * 0.9;
      ribCam.fov = portrait ? 50 : 34;
      ribCam.aspect = W / H;
      ribCam.setViewOffset(W, H, -vortexShift * W, 0, W, H);
      ribCam.updateProjectionMatrix();
      const sq = portrait ? 0.62 : 1;

      const Z =
        t <= 6.62
          ? lerp(2600, 1150, eout(seg(t, 6.32, 6.62)))
          : t <= 6.94
            ? lerp(1150, 700, seg(t, 6.62, 6.94))
            : lerp(700, 380, seg(t, 6.94, 7.3));
      const spin = (t - 6.6) * 0.35;

      for (const r of ribMeshes) {
        const a = (r.cfg.a * Math.PI) / 180 + spin;
        _vA.set(Math.cos(a) * sq * r.cfg.rf, Math.sin(a) * r.cfg.rf, -Z);
        _vB.set(Math.cos(a) * sq * r.cfg.rn, Math.sin(a) * r.cfg.rn, -(Z + r.cfg.dn));
        _vD.copy(_vB).sub(_vA).normalize();
        _vN.copy(_vA).add(_vB).multiplyScalar(-0.5).normalize();
        _vW.copy(_vD).cross(_vN).normalize().multiplyScalar(r.cfg.w * 0.5);

        _vP1.copy(_vA).add(_vW);
        _vP2.copy(_vA).sub(_vW);
        _vP3.copy(_vB).add(_vW);
        _vP4.copy(_vB).sub(_vW);

        const attr = r.geo.attributes.position as THREE.BufferAttribute;
        attr.setXYZ(0, _vP1.x, _vP1.y, _vP1.z);
        attr.setXYZ(1, _vP2.x, _vP2.y, _vP2.z);
        attr.setXYZ(2, _vP3.x, _vP3.y, _vP3.z);
        attr.setXYZ(3, _vP4.x, _vP4.y, _vP4.z);
        attr.needsUpdate = true;

        // Reading direction checks (always left-to-right and upright)
        const sA = _vA.clone().project(ribCam);
        const sB = _vB.clone().project(ribCam);
        const sTop = _vP1.clone().project(ribCam);
        const sBot = _vP2.clone().project(ribCam);
        const flipU = sB.x < sA.x;
        const flipV = sTop.y < sBot.y;
        r.tex.repeat.set(flipU ? -1 : 1, flipV ? -1 : 1);
        r.tex.offset.set(flipU ? 1 : 0, flipV ? 1 : 0);
      }

      ribRenderer.render(ribScene, ribCam);
    };

    // ── Section 2: Three.js 3D Ring Carousel ──
    const ringRenderer = new THREE.WebGLRenderer({
      canvas: ringCanvas,
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    ringRenderer.outputColorSpace = THREE.SRGBColorSpace;
    ringRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    ringRenderer.toneMappingExposure = reduce ? 1 : 0.62;
    ringRenderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const ringScene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(ringRenderer);
    ringScene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    ringScene.environmentIntensity = 0.9;
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight('#fff3e4', 1.6);
    keyLight.position.set(-300, 600, 700);
    ringScene.add(keyLight);

    const ringCam = new THREE.PerspectiveCamera(24, 1, 10, 12000);
    const carouselGroup = new THREE.Group();
    ringScene.add(carouselGroup);

    // Glowing 3-layer orbit line
    const orbitUniforms = {
      lo: { value: 0 },
      hi: { value: reduce ? 1 : 0 },
      time: { value: 0 },
      warm: { value: reduce ? 1 : 0 },
    };
    const orbitCurve = buildOrbitCurve();
    const orbitConfigs: [number, string, number][] = [
      [2.4, '#FFF7EC', 1],
      [6, '#F4BE86', 0.45],
      [13, '#E9A867', 0.16],
    ];
    const orbitGeos: THREE.BufferGeometry[] = [];
    const orbitMats: THREE.ShaderMaterial[] = [];
    for (const [rad, hex, op] of orbitConfigs) {
      const geo = new THREE.TubeGeometry(orbitCurve, isSoftwareGl ? 360 : 900, rad, 10, false);
      const mat = createOrbitLineMaterial(hex, op, orbitUniforms);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 3;
      carouselGroup.add(mesh);
      orbitGeos.push(geo);
      orbitMats.push(mat);
    }

    // Build 6 ring slots immediately with procedural PBR bags + cups
    interface RingSlot {
      root: THREE.Group;
      bagHolder: THREE.Group;
      cupPair: THREE.Group;
      cupSingle: THREE.Group;
      labelTex: THREE.CanvasTexture;
      bagMats: THREE.Material[];
      cupMats: THREE.Material[];
    }

    const collectMats = (obj: THREE.Object3D): THREE.Material[] => {
      const mats: THREE.Material[] = [];
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = (child as THREE.Mesh).material;
          if (Array.isArray(m)) mats.push(...m);
          else if (m) mats.push(m);
        }
      });
      return mats;
    };

    const slots: RingSlot[] = PRODUCTS.map((prod) => {
      const slotRoot = new THREE.Group();
      const bagHolder = new THREE.Group();
      const labelCanvas = createLabelCanvas(prod);
      const labelTex = new THREE.CanvasTexture(labelCanvas);
      labelTex.colorSpace = THREE.SRGBColorSpace;
      labelTex.anisotropy = ringRenderer.capabilities.getMaxAnisotropy();

      const procBag = createProceduralBag(prod, labelTex);
      bagHolder.add(procBag);
      slotRoot.add(bagHolder);

      const cupPair = new THREE.Group();
      const c1 = createProceduralCup();
      c1.position.set(60, 0, 330);
      c1.scale.setScalar(1.0);
      c1.rotation.y = 0.3;
      const c2 = createProceduralCup();
      c2.position.set(225, 0, 270);
      c2.scale.setScalar(1.04);
      c2.rotation.y = -0.15;
      cupPair.add(c1, c2);
      slotRoot.add(cupPair);

      const cupSingle = new THREE.Group();
      const c3 = createProceduralCup();
      c3.position.set(30, 0, 250);
      c3.scale.setScalar(1.06);
      c3.rotation.y = -0.5;
      cupSingle.add(c3);
      slotRoot.add(cupSingle);

      carouselGroup.add(slotRoot);
      return {
        root: slotRoot,
        bagHolder,
        cupPair,
        cupSingle,
        labelTex,
        bagMats: collectMats(bagHolder),
        cupMats: [...collectMats(cupPair), ...collectMats(cupSingle)],
      };
    });

    // Asynchronously upgrade procedural bags & cups to the exact CloudFront GLBs
    if (!isSoftwareGl) {
      const gltfLoader = new GLTFLoader();
      gltfLoader.setCrossOrigin('anonymous');

      gltfLoader.load(
        BAG_GLB_URL,
        (gltf) => {
          if (disposed) return;
          const template = gltf.scene;
          const box = new THREE.Box3().setFromObject(template);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const scale = 470 / (size.y || 1);

          slots.forEach((slot, idx) => {
            const prod = PRODUCTS[idx];
            const clone = template.clone(true);
            clone.scale.setScalar(scale);
            clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
            clone.updateMatrixWorld(true);

            let mainMesh: THREE.Mesh | null = null;
            const cTint = new THREE.Color(prod.bag).multiplyScalar(1.12);
            clone.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                const m = child as THREE.Mesh;
                if (!mainMesh) mainMesh = m;
                const oldMat = m.material as THREE.MeshStandardMaterial;
                const nextMat = oldMat.clone();
                nextMat.color.copy(cTint);
                nextMat.roughness = 0.78;
                nextMat.transparent = true;
                nextMat.opacity = 1;
                m.material = nextMat;
              }
            });

            const wrapper = new THREE.Group();
            wrapper.add(clone);
            if (mainMesh) {
              const targetBox = new THREE.Box3().setFromObject(clone);
              const ts = new THREE.Vector3();
              targetBox.getSize(ts);
              const decalPos = new THREE.Vector3(0, ts.y * 0.345, targetBox.max.z);
              const decalMat = new THREE.MeshStandardMaterial({
                map: slot.labelTex,
                transparent: true,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -4,
                roughness: 0.82,
              });
              try {
                const dGeo = new DecalGeometry(
                  mainMesh,
                  decalPos,
                  new THREE.Euler(0, 0, 0),
                  new THREE.Vector3(ts.x * 0.78, ts.y * 0.52, ts.z * 1.4)
                );
                wrapper.add(new THREE.Mesh(dGeo, decalMat));
              } catch {
                // Keep plain GLB if decal projection throws
              }
            }

            slot.bagHolder.clear();
            slot.bagHolder.add(wrapper);
            slot.bagMats = collectMats(slot.bagHolder);
            requestMainRender();
          });
        },
        undefined,
        () => {}
      );

      gltfLoader.load(
        CUP_GLB_URL,
        (gltf) => {
          if (disposed) return;
          const template = gltf.scene;
          const box = new THREE.Box3().setFromObject(template);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const scale = 118 / (size.y || 1);

          const makeCupClone = () => {
            const c = template.clone(true);
            c.scale.setScalar(scale);
            c.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
            c.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                const m = child as THREE.Mesh;
                const oldMat = m.material as THREE.MeshStandardMaterial;
                const nextMat = oldMat.clone();
                nextMat.transparent = true;
                nextMat.opacity = 1;
                m.material = nextMat;
              }
            });
            const grp = new THREE.Group();
            grp.add(c);
            return grp;
          };

          slots.forEach((slot) => {
            slot.cupPair.clear();
            const p1 = makeCupClone();
            p1.position.set(60, 0, 330);
            p1.scale.setScalar(1.0);
            p1.rotation.y = 0.3;
            const p2 = makeCupClone();
            p2.position.set(225, 0, 270);
            p2.scale.setScalar(1.04);
            p2.rotation.y = -0.15;
            slot.cupPair.add(p1, p2);

            slot.cupSingle.clear();
            const s1 = makeCupClone();
            s1.position.set(30, 0, 250);
            s1.scale.setScalar(1.06);
            s1.rotation.y = -0.5;
            slot.cupSingle.add(s1);

            slot.cupMats = [...collectMats(slot.cupPair), ...collectMats(slot.cupSingle)];
            requestMainRender();
          });
        },
        undefined,
        () => {}
      );
    }

    // ── State for ring carousel, landing, and switching ──
    let activeIndex = 2; // Antioquia active at start
    let ringOffset = 0; // in radians (offset added to k*60deg)
    let landingL = reduce ? 1.53 : 0;
    let landingDir = 0;
    let lastTime = performance.now();
    let ringTime = 0;
    let curRU = 1;
    let curOX = 0;
    let curOY = 0;
    let curSmall = false;

    const STEP = Math.PI / 3;
    const baseRingOffset = (idx: number) => -idx * STEP;
    ringOffset = baseRingOffset(activeIndex);

    let switching = false;
    let switchStart = 0;
    let switchDur = 600;
    let switchFromOffset = ringOffset;
    let switchToOffset = ringOffset;
    let switchTargetIdx = activeIndex;
    let switchSwapped = false;
    let queuedIdx: number | null = null;

    const startSwitch = (targetIdx: number) => {
      const normalized = ((targetIdx % PRODUCTS.length) + PRODUCTS.length) % PRODUCTS.length;
      if (normalized === activeIndex && !switching) return;
      if (switching) {
        queuedIdx = normalized;
        return;
      }
      if (reduce) {
        activeIndex = normalized;
        ringOffset = baseRingOffset(normalized);
        orbitUniforms.lo.value = 0;
        orbitUniforms.hi.value = 1;
        setActiveIdx(normalized);
        requestMainRender();
        return;
      }
      let deltaSteps = normalized - activeIndex;
      if (deltaSteps > 3) deltaSteps -= 6;
      if (deltaSteps < -3) deltaSteps += 6;
      if (deltaSteps === 0) return;

      switching = true;
      switchStart = performance.now();
      switchDur = 600 * Math.sqrt(Math.abs(deltaSteps));
      switchFromOffset = ringOffset;
      switchToOffset = ringOffset - deltaSteps * STEP;
      switchTargetIdx = normalized;
      switchSwapped = false;
      requestMainRender();
    };

    switchFnRef.current = startSwitch;
    stepFnRef.current = (delta: number) => startSwitch(activeIndex + delta);

    const resizeAll = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      curSmall = W <= 819 || (W <= 1024 && H > W);
      setIsSmall(curSmall);
      const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, curSmall ? 1.5 : 2);

      // Film & stream canvases
      filmCanvas.width = Math.round(W * dpr);
      filmCanvas.height = Math.round(H * dpr);
      if (fgl) fgl.viewport(0, 0, filmCanvas.width, filmCanvas.height);

      const navH = header.offsetHeight || 100;
      streamCanvas.style.height = `${navH + 6}px`;
      streamCanvas.width = Math.round(W * dpr);
      streamCanvas.height = Math.round((navH + 6) * dpr);

      // Ribs canvas
      ribRenderer.setPixelRatio(dpr);
      ribRenderer.setSize(W, H, false);

      // Ring canvas & camera framing
      if (curSmall) {
        curRU = Math.min(W / 620, H / 960);
        curOX = (W - 620 * curRU) / 2;
        const navBottom = Math.min(130, header.offsetHeight || 110);
        curOY = Math.max(H / 2 - 440 * curRU, navBottom + 14 - 52 * curRU);
      } else {
        curRU = Math.min(W / 1440, H / 728);
        curOX = (W - 1440 * curRU) / 2;
        curOY = (H - 728 * curRU) / 2;
      }
      root.style.setProperty('--r', `${curRU}px`);
      root.style.setProperty('--ox', `${curOX}px`);
      root.style.setProperty('--oy', `${curOY}px`);
      setFrameVars({ r: curRU, ox: curOX, oy: curOY });

      ringRenderer.setPixelRatio(dpr);
      ringRenderer.setSize(W, H, false);
      ringCam.aspect = W / H;
      const d = H / curRU / 2 / Math.tan(THREE.MathUtils.degToRad(12));
      const fcx = curSmall ? 0 : (W / 2 - curOX) / curRU - 720;
      const fcy = curSmall ? 364 - (H / 2 - curOY) / curRU : 364 - (H / 2 - curOY) / curRU;
      ringCam.position.set(fcx, fcy + 40, d);
      ringCam.lookAt(fcx, fcy, 0);
      ringCam.updateProjectionMatrix();

      requestMainRender();
    };

    let renderQueued = false;
    requestMainRender = () => {
      if (renderQueued || disposed) return;
      renderQueued = true;
      mainRaf = requestAnimationFrame(renderTick);
    };

    const renderTick = (now: number) => {
      renderQueued = false;
      if (disposed) return;

      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      // Update real-time intro stream playback (0 → 0.84s)
      if (introRunning && !reduce) {
        if (!introStartMs) introStartMs = now;
        introCurrentFt = Math.min(0.84, (now - introStartMs) / 1000);
        if (introCurrentFt >= 0.84) {
          introRunning = false;
        }
      }

      const W = window.innerWidth;
      const H = window.innerHeight;
      const sc = -filmSection.getBoundingClientRect().top;
      const p = clamp(sc / (3 * H));
      const reelT = 3.94 + 3.0 * p;
      const q = clamp((sc - 3 * H) / H);
      const tr = q < 0.3 ? 6.94 + (1.36 * q) / 0.3 : 8.3 + (0.7 * (q - 0.3)) / 0.7;

      const mappedFt = p <= 0.001 && !reduce ? introCurrentFt : sampleKnots(reelT, FILM_KNOTS);
      currentFt = mappedFt;
      currentQ = q;

      // Scroll-scrubbed film + dive CSS filter
      drawFilmFrame(currentFt, currentQ);
      const dv = tr > 6.94 ? smooth(seg(tr, 6.94, 8.3)) : 0;
      filmCanvas.style.transform = `scale(${1 + 0.22 * dv})`;
      filmCanvas.style.filter = `brightness(${1 - 0.38 * dv}) saturate(${1 + 0.25 * dv})`;
      if (filmFallbackEl && !hasDrawnFilmFrame) {
        filmFallbackEl.style.transform = curSmall
          ? `scale(${1 + 0.12 * dv})`
          : `translateY(-48%) scale(${1 + 0.12 * dv})`;
      }

      // Headline & CREMA outline
      if (headlineRef.current) {
        headlineRef.current.style.opacity = String(1 - smooth(seg(reelT, 4.55, 4.9)));
      }
      if (cremaRef.current) {
        const cOp = smooth(seg(reelT, 4.57, 4.9)) * (1 - smooth(seg(reelT, 5.8, 6.0)));
        cremaRef.current.style.opacity = String(cOp);
        cremaRef.current.style.transform = `scale(${1 + 0.07 * seg(reelT, 4.57, 5.38)})`;
      }
      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = String(1 - smooth(seg(reelT, 4.05, 4.4)));
      }

      // 3D spoke tags
      updateRibs(q > 0 ? tr : reelT);

      // Landing sequence & rewind
      if (reduce) {
        landingL = q >= 0.5 ? 1.53 : 0;
      } else {
        landingDir = q >= 0.995 ? 1 : -4.12;
        if (landingDir > 0 && landingL < 1.53) {
          landingL = Math.min(1.53, landingL + dt);
        } else if (landingDir < 0 && landingL > 0) {
          landingL = Math.max(0, landingL + dt * landingDir);
        }
      }

      const spin = eio(seg(landingL, 0, 0.6));
      const labelsL = smooth(seg(landingL, 0.4, 0.7));
      const navL = smooth(seg(landingL, 0.6, 0.8));
      const ctaLine = smooth(seg(landingL, 0.7, 0.83));
      const warm = eio(seg(landingL, 1.17, 1.53));

      // Header visibility
      const navOp = q >= 0.15 ? navL : 1 - smooth(seg(reelT, 5.85, 6.15));
      header.style.opacity = String(navOp);
      header.style.pointerEvents = navOp > 0.5 ? 'auto' : 'none';

      // Circle reveal clip-path on .ring
      if (reduce) {
        ring.style.clipPath = q >= 0.5 ? 'none' : 'circle(0px at 50% 50%)';
      } else if (q >= 0.995) {
        ring.style.clipPath = 'none';
      } else {
        const fullR = Math.hypot(W, H) / 2 + 40;
        const share = tr < 8.3 ? 0 : tr >= 9.0 ? 1 : sampleKnots(tr, CIRCLE_KNOTS);
        const rad = tr >= 9.0 ? fullR : Math.max(0, share * W);
        _vBag.set(0, -266 + 235, 0).project(ringCam);
        const cx = (_vBag.x * 0.5 + 0.5) * W;
        const cy = (-_vBag.y * 0.5 + 0.5) * H;
        ring.style.clipPath = `circle(${rad}px at ${cx}px ${cy}px)`;
      }

      // Stage warm-up
      _colorTmp.set('#D9CEC1').lerp(new THREE.Color('#F2ECE4'), warm);
      ring.style.background = `#${_colorTmp.getHexString()}`;
      ringRenderer.toneMappingExposure = lerp(0.62, 1.0, warm);
      orbitUniforms.warm.value = warm;

      if (beansRef.current) {
        beansRef.current.style.opacity = String(lerp(0.55, 1, warm));
      }
      if (ctaRef.current) {
        ctaRef.current.style.opacity = String(ctaLine);
        ctaRef.current.style.setProperty('--fill', String(warm));
        ctaRef.current.style.pointerEvents = ctaLine > 0.4 ? 'auto' : 'none';
      }
      if (pagerRef.current) {
        pagerRef.current.style.opacity = String(labelsL);
      }
      if (ringHintRef.current) {
        ringHintRef.current.style.opacity = String(labelsL);
      }

      // Orbit draw-on + switching animation
      let switchLabelMod = 1;
      let activeYawExtra = 0;
      if (switching) {
        const k = clamp((now - switchStart) / switchDur);
        const easeK = eio(k);
        ringOffset = lerp(switchFromOffset, switchToOffset, easeK);
        activeYawExtra = Math.sin(Math.PI * easeK) * Math.PI * 0.5;
        if (k >= 0.45 && !switchSwapped) {
          switchSwapped = true;
          activeIndex = switchTargetIdx;
          setActiveIdx(switchTargetIdx);
        }
        if (k < 0.45) {
          orbitUniforms.lo.value = eio(k / 0.45);
          orbitUniforms.hi.value = 1;
        } else {
          orbitUniforms.lo.value = 0;
          orbitUniforms.hi.value = eio((k - 0.45) / 0.55);
        }
        switchLabelMod = k < 0.3 ? 1 - k / 0.3 : k > 0.55 ? smooth((k - 0.55) / 0.3) : 0;
        if (k >= 1) {
          switching = false;
          ringOffset = switchToOffset;
          orbitUniforms.lo.value = 0;
          orbitUniforms.hi.value = 1;
          if (queuedIdx !== null) {
            const qNext = queuedIdx;
            queuedIdx = null;
            startSwitch(qNext);
          }
        }
      } else {
        const landingHi =
          q < 0.995
            ? 0.3 * smooth(seg(tr, 8.7, 9.0))
            : lerp(0.3, 1, eio(seg(landingL, 0, 0.55)));
        orbitUniforms.lo.value = 0;
        orbitUniforms.hi.value = reduce ? 1 : landingHi;
      }

      setLabelOpacity(labelsL * switchLabelMod);

      // Update carousel ring item transforms & opacities
      const rx = curSmall ? 520 : 720;
      const rz = 1190;
      const baseY = -266;
      carouselGroup.position.y = -560 * (1 - eout(seg(tr, 8.3, 8.66)));
      const landingOffset = -STEP * (1 - spin);

      slots.forEach((slot, k) => {
        let theta = k * STEP + ringOffset + landingOffset;
        while (theta > Math.PI) theta -= Math.PI * 2;
        while (theta < -Math.PI) theta += Math.PI * 2;

        slot.root.position.set(rx * Math.sin(theta), baseY, rz * (Math.cos(theta) - 1));
        const nearCentre = 1 - smooth((Math.abs(theta) - 0.35) / 0.5);
        const side = 1 - nearCentre;
        const landingYaw = Math.sin(Math.PI * spin) * Math.PI * 0.5 * (theta < 0 ? -1 : 1) * (nearCentre > 0.15 ? 1 : 0);
        slot.bagHolder.rotation.y = -theta * 0.22 + (nearCentre > 0.25 ? activeYawExtra : 0) + landingYaw;

        const visOp = smooth((Math.cos(theta) + 0.35) / 0.55);
        slot.root.visible = visOp > 0.01;
        for (const m of slot.bagMats) {
          (m as THREE.Material & { opacity: number }).opacity = visOp;
        }

        const showLeft = theta < -0.15;
        const showRight = theta > 0.15;
        slot.cupPair.visible = showLeft && visOp * side > 0.01;
        slot.cupSingle.visible = showRight && visOp * side > 0.01;
        for (const m of slot.cupMats) {
          (m as THREE.Material & { opacity: number }).opacity = visOp * side;
        }
      });

      const section2Visible = q > 0.01 && ring.getBoundingClientRect().bottom > 0;
      if (section2Visible) {
        ringTime += dt;
        orbitUniforms.time.value = ringTime;
        ringRenderer.render(ringScene, ringCam);
      }

      const needsMore =
        introRunning ||
        switching ||
        (landingDir > 0 && landingL < 1.53) ||
        (landingDir < 0 && landingL > 0) ||
        (section2Visible && !reduce && !isSoftwareGl);
      if (needsMore) {
        requestMainRender();
      }
    };

    // Drag / click interactions on ring canvas
    let dragStartX = 0;
    let dragging = false;
    const onPointerDown = (e: PointerEvent) => {
      dragStartX = e.clientX;
      dragging = true;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 60) {
        stepFnRef.current(dx < 0 ? 1 : -1);
      } else {
        const rect = ringCanvas.getBoundingClientRect();
        const rel = (e.clientX - rect.left) / rect.width;
        if (rel < 0.34) stepFnRef.current(-1);
        else if (rel > 0.66) stepFnRef.current(1);
      }
    };
    ringCanvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const onKeyDown = (e: KeyboardEvent) => {
      const sc = -filmSection.getBoundingClientRect().top;
      const q = clamp((sc - 3 * window.innerHeight) / window.innerHeight);
      if (q < 0.995) return;
      if (e.key === 'ArrowLeft') stepFnRef.current(-1);
      if (e.key === 'ArrowRight') stepFnRef.current(1);
    };
    window.addEventListener('keydown', onKeyDown);

    const onScroll = () => requestMainRender();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resizeAll);

    resizeAll();

    return () => {
      disposed = true;
      cancelAnimationFrame(mainRaf);
      cancelAnimationFrame(splashRaf);
      cancelAnimationFrame(introRaf);
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resizeAll);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerup', onPointerUp);
      ringCanvas.removeEventListener('pointerdown', onPointerDown);
      filmCanvas.removeEventListener('webglcontextlost', onFilmContextLost);
      if (hiddenVideo) {
        hiddenVideo.pause();
        hiddenVideo.remove();
      }
      bitmapLru.forEach((bm) => bm.close());
      bitmapLru.clear();
      frameBlobs.clear();
      ribMeshes.forEach((r) => {
        r.geo.dispose();
        r.mat.dispose();
        r.tex.dispose();
      });
      ribRenderer.dispose();
      orbitGeos.forEach((g) => g.dispose());
      orbitMats.forEach((m) => m.dispose());
      slots.forEach((s) => s.labelTex.dispose());
      ringRenderer.dispose();
    };
  }, []);

  const prevProd = PRODUCTS[(activeIdx + 5) % 6];
  const nextProd = PRODUCTS[(activeIdx + 1) % 6];

  const splitNotes = (notes: string) => {
    const parts = notes.split(' / ');
    return [parts[0], parts[1] || ''];
  };
  const [prevL1, prevL2] = splitNotes(prevProd.notes);
  const [nextL1, nextL2] = splitNotes(nextProd.notes);

  const scalePt = (x: number, y: number) =>
    `${(x * frameVars.r + frameVars.ox).toFixed(1)},${(y * frameVars.r + frameVars.oy).toFixed(1)}`;
  const leftPath = isSmall
    ? `M${scalePt(440, 150)} Q${scalePt(530, 92)} ${scalePt(700, 84)}`
    : `M${scalePt(394, 352)} Q${scalePt(484, 288)} ${scalePt(612, 278)}`;
  const rightPath = isSmall
    ? `M${scalePt(745, 84)} Q${scalePt(905, 92)} ${scalePt(1010, 150)}`
    : `M${scalePt(892, 306)} Q${scalePt(1012, 310)} ${scalePt(1106, 398)}`;
  const labelFontSize = isSmall ? Math.max(11, 25 * frameVars.r) : Math.max(12, 23 * frameVars.r);

  // Bean crop helper from 2688×1520 pour still
  const beanStyle = (x: number, y: number, wPx: number, cx: number, cy: number, cw: number, ch: number) => {
    const width = wPx * frameVars.r;
    const height = (width * ch) / cw;
    const bgW = (2688 / cw) * width;
    const bgH = (1520 / ch) * height;
    return {
      left: `${x * frameVars.r + frameVars.ox}px`,
      top: `${y * frameVars.r + frameVars.oy}px`,
      width: `${width}px`,
      height: `${height}px`,
      backgroundImage: `url(${POUR_BEANS_URL})`,
      backgroundSize: `${bgW}px ${bgH}px`,
      backgroundPosition: `${-(cx / cw) * width}px ${-(cy / ch) * height}px`,
    };
  };

  return (
    <div ref={rootRef} className="oe-root" id="oe-top">
      {showSplash && <canvas ref={splashRef} className="oe-splash" aria-hidden="true" />}

      {/* Fixed Silksong Cafe Nav */}
      <header ref={headerRef} className="oe-nav" aria-label="Silksong Cafe navigation">
        <a href="#oe-top" className="oe-logo oe-nav-child">
          SILKSONG
          <br />
          CAFE
        </a>
        <nav className="oe-links oe-nav-child">
          <a href="#oe-top" className="oe-active">
            Home
          </a>
          <a href="#dg-story">Process</a>
          <a href="#oe-products">Products</a>
          <a href="#dg-menu">Roastery</a>
          <a href="#dg-visit">About</a>
        </nav>
        <div className="oe-tools oe-nav-child">
          <button
            type="button"
            className="oe-icon-btn"
            aria-label="Seasonal alerts"
            onClick={() => document.getElementById('dg-events')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10Z" />
              <path d="M10 19.5a2.2 2.2 0 0 0 4 0" />
            </svg>
          </button>
          <button
            type="button"
            className="oe-icon-btn"
            aria-label="Search café menu"
            onClick={() => document.getElementById('dg-menu')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m15.5 15.5 5 5" />
            </svg>
          </button>
          <button type="button" className="oe-signin" onClick={onOpenQr}>
            QR Menu
          </button>
        </div>
      </header>

      {/* Falling stream layer above the navbar */}
      <canvas ref={streamRef} className="oe-stream-canvas" aria-hidden="true" />

      {/* Section 1: Scroll-scrubbed Film */}
      <section ref={filmSectionRef} className="oe-film" aria-label="Pour in Spirals coffee film">
        <div className="oe-film-stage">
          <div ref={filmFallbackRef} className="oe-film-fallback" aria-hidden="true">
            <img src="/art/daily_grind_pourover.webp" alt="" />
          </div>
          <canvas ref={filmCanvasRef} className="oe-film-canvas" />
          <div ref={cremaRef} className="oe-crema" aria-hidden="true">
            CREMA
          </div>
          <div ref={headlineRef} className="oe-headline">
            <h1>
              <span>POUR IN</span>
              <span>SPIRALS.</span>
            </h1>
            <div className="oe-spec">93°C · 9 BAR · 28 SEC</div>
          </div>
          <canvas ref={ribCanvasRef} className="oe-rib-canvas" aria-hidden="true" />
          <div ref={scrollCueRef} className="oe-scroll-cue">
            Scroll to pour ↓
          </div>
        </div>
      </section>

      {/* Section 2: Dive & Circle Reveal + 3D Ring Carousel */}
      <div ref={ringWrapRef} className="oe-ringwrap" id="oe-products">
        <section
          ref={ringRef}
          className="oe-ring"
          aria-label="Single-origin coffee bag carousel"
          aria-roledescription="carousel"
        >
          <div ref={beansRef} className="oe-beans" aria-hidden="true">
            <div className="oe-bean" style={beanStyle(310, 122, 76, 71, 120, 186, 168)} />
            <div className="oe-bean" style={beanStyle(962, 170, 64, 2333, 898, 246, 184)} />
            <div
              className="oe-bean oe-bean-b3"
              style={{
                ...beanStyle(900, 612, 138, 71, 120, 186, 168),
                filter: `blur(${5 * frameVars.r}px)`,
              }}
            />
          </div>

          <canvas ref={ringCanvasRef} className="oe-ring-canvas" />

          {/* Curved SVG labels */}
          <svg
            className="oe-curved-svg"
            style={{ opacity: labelOpacity }}
            aria-hidden="true"
          >
            <defs>
              <path id="oe-arc-left" d={leftPath} fill="none" />
              <path id="oe-arc-right" d={rightPath} fill="none" />
            </defs>
            <text className="oe-curved-text" fontSize={labelFontSize}>
              <textPath href="#oe-arc-left" startOffset="8%">
                <tspan dy="-12">{prevL1}</tspan>
                {prevL2 && (
                  <tspan x={46 * frameVars.r} dy="18">
                    {prevL2}
                  </tspan>
                )}
              </textPath>
            </text>
            <text className="oe-curved-text" fontSize={labelFontSize}>
              <textPath href="#oe-arc-right" startOffset="4%">
                <tspan dy="-10">{nextL1}</tspan>
                {nextL2 && (
                  <tspan x={40 * frameVars.r} dy="18">
                    {nextL2}
                  </tspan>
                )}
              </textPath>
            </text>
          </svg>

          {/* 6-dot pager */}
          <div ref={pagerRef} className="oe-pager" role="tablist" aria-label="Choose origin">
            {PRODUCTS.map((prod, idx) => (
              <button
                key={prod.name}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                aria-current={activeIdx === idx ? 'true' : undefined}
                aria-label={`${prod.name} — ${prod.notes}`}
                onClick={() => switchFnRef.current(idx)}
              >
                <span className="oe-dot" />
              </button>
            ))}
          </div>

          {/* Warm-up CTA */}
          <a ref={ctaRef} href="#dg-menu" className="oe-cta">
            Taste the Spiral
          </a>

          <div ref={ringHintRef} className="oe-ring-hint">
            Drag or click sides to rotate · {PRODUCTS[activeIdx].name}
          </div>
        </section>
      </div>
    </div>
  );
}

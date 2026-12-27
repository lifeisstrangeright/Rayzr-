import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ironDistrictConfig } from '../configs/ironDistrictConfig';
import './ironDistrictMotion.css';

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

interface TrainingProgram {
  name: string;
  weightLabel: string;
  notes: string;
  plate: string;
  band: string;
  ink: string;
}

const PROGRAMS: TrainingProgram[] = [
  { name: 'Open Floor', weightLabel: '20 KG', notes: 'Open Floor · Racks / Turf', plate: '#1F242D', band: '#9AA2B2', ink: '#F3F5F8' },
  { name: 'Strength', weightLabel: '25 KG', notes: 'Strength · Barbell / Power', plate: '#2B1F20', band: '#E15A4F', ink: '#F8FAFC' },
  { name: 'All-Access', weightLabel: '45 LB', notes: 'All-Access · Classes / Coaching', plate: '#181C22', band: '#C6FF3D', ink: '#C6FF3D' },
  { name: 'Conditioning', weightLabel: '15 KG', notes: 'Conditioning · Sled / Engine', plate: '#1B252E', band: '#4FB0E8', ink: '#F3F5F8' },
  { name: 'Kettlebell', weightLabel: '16 KG', notes: 'Kettlebell · Flow / Stamina', plate: '#26231C', band: '#E7B44A', ink: '#F8FAFC' },
  { name: 'Mobility', weightLabel: '10 KG', notes: 'Mobility · Recovery / Posture', plate: '#1D2923', band: '#53C68C', ink: '#F3F5F8' },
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

const CIRCLE_KNOTS: [number, number][] = [
  [8.3, 0],
  [8.38, 0.09],
  [8.5, 0.12],
  [8.62, 0.2],
  [8.74, 0.32],
  [8.86, 0.45],
];

const RIB_BARS = [
  { text: 'CALIBRATED RACKS', a: 17.7, rf: 113, rn: 226, dn: -400, w: 42 },
  { text: 'SLED TURF LANE', a: 4.0, rf: 239, rn: 370, dn: -350, w: 36 },
  { text: 'COACH GUIDED', a: -170.4, rf: 198, rn: 351, dn: -380, w: 40 },
  { text: 'OPEN 5:30 AM', a: -27.0, rf: 171, rn: 346, dn: -360, w: 40 },
  { text: '', a: 154, rf: 199, rn: 370, dn: -250, w: 9 },
  { text: '', a: -10, rf: 60, rn: 120, dn: -250, w: 8 },
  { text: '', a: 75, rf: 70, rn: 150, dn: -250, w: 7 },
];

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vD = new THREE.Vector3();
const _vN = new THREE.Vector3();
const _vW = new THREE.Vector3();
const _vP1 = new THREE.Vector3();
const _vP2 = new THREE.Vector3();
const _vP3 = new THREE.Vector3();
const _vP4 = new THREE.Vector3();
const _vItem = new THREE.Vector3();
const _colorTmp = new THREE.Color();

function createPlateFaceTexture(prog: TrainingProgram, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  const cx = 512;
  const cy = 512;

  // Base dark matte rubber gradient
  const rg = ctx.createRadialGradient(cx, cy, 90, cx, cy, 512);
  rg.addColorStop(0, '#0D0F12');
  rg.addColorStop(0.28, prog.plate);
  rg.addColorStop(0.84, prog.plate);
  rg.addColorStop(1, '#0B0C0F');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Outer calibrated accent ring
  ctx.strokeStyle = prog.band;
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.arc(cx, cy, 456, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle recessed inner ring
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 384, 0, Math.PI * 2);
  ctx.stroke();

  // Inner machined steel lip
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 152, 0, Math.PI * 2);
  ctx.stroke();

  // Tick marks
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 396 : 408;
    const r1 = 426;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }

  // Brand top text
  ctx.fillStyle = 'rgba(243,245,248,0.88)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 54px "Barlow Condensed", "Anton", sans-serif';
  ctx.fillText('IRON DISTRICT', cx, 232);

  // Program name + weight bottom
  ctx.fillStyle = prog.ink;
  ctx.font = '700 84px "Barlow Condensed", "Anton", sans-serif';
  ctx.fillText(prog.weightLabel, cx, 738);

  ctx.fillStyle = 'rgba(243,245,248,0.82)';
  ctx.font = '700 36px "Manrope", sans-serif';
  ctx.fillText(prog.name.toUpperCase(), cx, 816);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  return tex;
}

function createProceduralPlate(prog: TrainingProgram, maxAniso: number): THREE.Group {
  const g = new THREE.Group();
  const faceTex = createPlateFaceTexture(prog, maxAniso);

  const rubberMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(prog.plate),
    roughness: 0.72,
    metalness: 0.14,
    transparent: true,
    opacity: 1,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(prog.band),
    roughness: 0.36,
    metalness: 0.62,
    transparent: true,
    opacity: 1,
  });

  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.62,
    metalness: 0.22,
    transparent: true,
    opacity: 1,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xbec6d2,
    roughness: 0.24,
    metalness: 0.92,
    transparent: true,
    opacity: 1,
  });

  // Main bumper plate disc (rotated to face camera on Z)
  const plateGeo = new THREE.CylinderGeometry(205, 205, 58, 64);
  const plateMesh = new THREE.Mesh(plateGeo, [rubberMat, faceMat, faceMat]);
  plateMesh.rotation.x = Math.PI / 2;
  plateMesh.position.y = 205;
  g.add(plateMesh);

  // Machined outer bumper lip
  const outerRingGeo = new THREE.TorusGeometry(205, 11, 18, 64);
  const outerRing = new THREE.Mesh(outerRingGeo, rimMat);
  outerRing.position.set(0, 205, 0);
  g.add(outerRing);

  // Brushed steel Olympic sleeve hub
  const hubGeo = new THREE.CylinderGeometry(58, 58, 66, 40);
  const hub = new THREE.Mesh(hubGeo, steelMat);
  hub.rotation.x = Math.PI / 2;
  hub.position.y = 205;
  g.add(hub);

  // Dark inner bore
  const boreGeo = new THREE.CylinderGeometry(32, 32, 69, 32);
  const boreMat = new THREE.MeshStandardMaterial({
    color: 0x050608,
    roughness: 0.9,
    metalness: 0.1,
    transparent: true,
    opacity: 1,
  });
  const bore = new THREE.Mesh(boreGeo, boreMat);
  bore.rotation.x = Math.PI / 2;
  bore.position.y = 205;
  g.add(bore);

  // Second angled companion plate slightly behind for depth
  const backPlateGeo = new THREE.CylinderGeometry(180, 180, 42, 48);
  const backPlate = new THREE.Mesh(backPlateGeo, rubberMat);
  backPlate.rotation.x = Math.PI / 2;
  backPlate.position.set(42, 188, -68);
  g.add(backPlate);

  // Shadow plinth grounding
  const plinthGeo = new THREE.CylinderGeometry(190, 210, 12, 40);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x050608,
    roughness: 0.95,
    metalness: 0.05,
    transparent: true,
    opacity: 0.48,
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -4;
  g.add(plinth);

  return g;
}

function createProceduralKettlebell(accentHex: string): THREE.Group {
  const g = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    roughness: 0.56,
    metalness: 0.52,
    transparent: true,
    opacity: 1,
  });
  const bandMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    roughness: 0.35,
    metalness: 0.55,
    transparent: true,
    opacity: 1,
  });

  // Sphere body with flat base
  const body = new THREE.Mesh(new THREE.SphereGeometry(48, 32, 24), ironMat);
  body.position.y = 44;
  body.scale.set(1, 0.92, 1);
  g.add(body);

  // Accent collar ring
  const collar = new THREE.Mesh(new THREE.TorusGeometry(28, 4.5, 12, 28), bandMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 78;
  g.add(collar);

  // Handle arc
  const handle = new THREE.Mesh(new THREE.TorusGeometry(30, 8.5, 14, 28, Math.PI * 1.15), ironMat);
  handle.position.set(0, 86, 0);
  handle.rotation.z = -Math.PI * 0.075;
  g.add(handle);

  return g;
}

function createRibTexture(text: string, w: number, len: number, maxAniso: number): THREE.CanvasTexture {
  const W = 2048;
  const H = Math.max(24, Math.round((W * w) / len));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, 'rgba(18, 22, 28, 0)');
  grad.addColorStop(0.03, 'rgba(18, 22, 28, 0.96)');
  grad.addColorStop(0.97, 'rgba(12, 15, 20, 0.96)');
  grad.addColorStop(1, 'rgba(12, 15, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Electric lime top sheen edge
  ctx.fillStyle = 'rgba(198, 255, 61, 0.65)';
  ctx.fillRect(0, 0, W, Math.max(2, Math.round(0.06 * H)));

  if (text) {
    const px = Math.round(0.72 * H);
    ctx.font = `400 ${px}px "Anton", "Barlow Condensed", sans-serif`;
    ctx.fillStyle = '#ECFCCB';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const measured = ctx.measureText(text).width;
    const maxW = W * 0.88;
    ctx.save();
    ctx.translate(W / 2, H * 0.56);
    if (measured > maxW) {
      ctx.scale(maxW / measured, 1);
    }
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  return tex;
}

function setGroupOpacity(obj: THREE.Object3D, alpha: number) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mat = (child as THREE.Mesh).material;
      const list = Array.isArray(mat) ? mat : [mat];
      for (const m of list) {
        if ('opacity' in m) {
          const base = m.userData.baseOpacity ?? 1;
          m.opacity = base * alpha;
        }
      }
    }
  });
}

function recordBaseOpacity(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mat = (child as THREE.Mesh).material;
      const list = Array.isArray(mat) ? mat : [mat];
      for (const m of list) {
        if ('opacity' in m && m.userData.baseOpacity === undefined) {
          m.userData.baseOpacity = m.opacity;
        }
      }
    }
  });
}

function splitNotes(notes: string): [string, string] {
  const idx = notes.indexOf(' / ');
  if (idx === -1) return [notes, ''];
  return [notes.slice(0, idx + 3).trim(), notes.slice(idx + 3).trim()];
}

export function IronDistrictExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const splashRef = useRef<HTMLCanvasElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const filmSectionRef = useRef<HTMLElement>(null);
  const filmMediaRef = useRef<HTMLDivElement>(null);
  const imgGymRef = useRef<HTMLImageElement>(null);
  const imgWeightsRef = useRef<HTMLImageElement>(null);
  const vortexRingRef = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const ribCanvasRef = useRef<HTMLCanvasElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const ringWrapRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLElement>(null);
  const ringCanvasRef = useRef<HTMLCanvasElement>(null);
  const pagerRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const ringHintRef = useRef<HTMLDivElement>(null);

  const [showSplash, setShowSplash] = useState(true);
  const [activeIdx, setActiveIdx] = useState(2); // All-Access default
  const [labelOpacity, setLabelOpacity] = useState(0);
  const [frameVars, setFrameVars] = useState({ r: 1, ox: 0, oy: 0, small: false });

  const switchFnRef = useRef<(target: number) => void>(() => {});

  useEffect(() => {
    const root = rootRef.current;
    const header = headerRef.current;
    const filmSection = filmSectionRef.current;
    const filmMedia = filmMediaRef.current;
    const ribCanvas = ribCanvasRef.current;
    const ringWrap = ringWrapRef.current;
    const ring = ringRef.current;
    const ringCanvas = ringCanvasRef.current;
    if (!root || !header || !filmSection || !filmMedia || !ribCanvas || !ringWrap || !ring || !ringCanvas) {
      return;
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const splashCanvas = splashRef.current;
    const skipSplash = reduce || window.scrollY > 20 || !splashCanvas;

    let disposed = false;
    let entered = false;
    let splashRaf = 0;
    let mainRaf = 0;
    let prevHtmlOverflow = '';

    const triggerEntrance = () => {
      if (entered || disposed) return;
      entered = true;
      if (!reduce) {
        const navChildren = header.querySelectorAll('.id-oe-nav-child');
        navChildren.forEach((el, idx) => {
          el.animate(
            [
              { opacity: 0, transform: 'translateY(-10px)' },
              { opacity: 1, transform: 'translateY(0px)' },
            ],
            {
              duration: 1000,
              delay: idx * 80,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'backwards',
            }
          );
        });
        const hSpans = headlineRef.current?.querySelectorAll('h1 span, .id-oe-spec');
        hSpans?.forEach((el, idx) => {
          el.animate(
            [
              { opacity: 0, transform: 'translateY(18px)' },
              { opacity: 1, transform: 'translateY(0px)' },
            ],
            {
              duration: 1000,
              delay: 220 + idx * 120,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'backwards',
            }
          );
        });
      }
      requestMainRender();
    };

    // ── Splash (2.05s seeded spiral burst in electric lime / dark steel) ──
    if (!skipSplash && splashCanvas) {
      prevHtmlOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';

      const sctx = splashCanvas.getContext('2d')!;
      const bgImg = new Image();
      bgImg.src = ironDistrictConfig.images.weights;

      let seed = 7;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };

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

      const t0 = performance.now();
      let clearedCssBg = false;

      const tickSplash = (now: number) => {
        if (disposed) return;
        const t = (now - t0) / 1000;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const W = window.innerWidth;
        const H = window.innerHeight;
        if (splashCanvas.width !== Math.round(W * dpr) || splashCanvas.height !== Math.round(H * dpr)) {
          splashCanvas.width = Math.round(W * dpr);
          splashCanvas.height = Math.round(H * dpr);
        }
        sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sctx.clearRect(0, 0, W, H);

        if (!clearedCssBg) {
          clearedCssBg = true;
          splashCanvas.style.background = 'transparent';
        }

        const cx = W / 2;
        const cy = H / 2;
        const diag = Math.hypot(W, H) / 2;
        const Rd = Math.min(Math.max(W * 0.06, Math.min(W, H) * 0.09), Math.min(W, H) * 0.11);

        const R = t < 1.16 ? 1.5 * Rd : Math.max(1.5 * Rd, sampleKnots(t, RING_KNOTS) * diag);
        const ringW =
          t < 1.16
            ? 0
            : lerp(0.5 * Rd, diag * lerp(0.12, 0.19, seg(t, 1.24, 1.9)), seg(t, 1.16, 1.24));
        const S = R / (1.5 * Rd);

        // Dark backdrop with radial cutout reveal
        const bgA = 1 - smooth(seg(t, 1.22, 1.55));
        if (bgA > 0.002) {
          const off = document.createElement('canvas');
          off.width = Math.round(W * dpr);
          off.height = Math.round(H * dpr);
          const octx = off.getContext('2d')!;
          octx.setTransform(dpr, 0, 0, dpr, 0, 0);
          octx.fillStyle = '#0A0B0D';
          octx.fillRect(0, 0, W, H);

          const vg = octx.createRadialGradient(cx, cy, 0.3 * diag, cx, cy, diag);
          vg.addColorStop(0, 'rgba(198,255,61,0.06)');
          vg.addColorStop(1, 'rgba(0,0,0,0.45)');
          octx.fillStyle = vg;
          octx.fillRect(0, 0, W, H);

          if (t >= 1.16) {
            octx.globalCompositeOperation = 'destination-out';
            octx.fillStyle = '#000';
            octx.beginPath();
            octx.arc(cx, cy, Math.max(0, R - ringW * 0.3), 0, Math.PI * 2);
            octx.fill();
          }
          octx.globalCompositeOperation = 'destination-out';
          octx.fillStyle = `rgba(0,0,0,${1 - bgA})`;
          octx.fillRect(0, 0, W, H);
          sctx.drawImage(off, 0, 0, W, H);
        }

        // Centre core plate / lens emblem
        const dropA = smooth(seg(t, 0, 0.25)) * (1 - smooth(seg(t, 1.16, 1.26)));
        if (dropA > 0.002) {
          sctx.save();
          sctx.globalAlpha = dropA;
          if (t < 0.25) sctx.filter = `blur(${(1 - t / 0.25) * 10}px)`;
          sctx.beginPath();
          sctx.arc(cx, cy, Rd, 0, Math.PI * 2);
          sctx.clip();
          sctx.fillStyle = '#181D14';
          sctx.fillRect(cx - Rd, cy - Rd, Rd * 2, Rd * 2);
          if (bgImg.complete && bgImg.naturalWidth > 0) {
            const ih = 2.5 * Rd;
            const iw = (bgImg.naturalWidth / bgImg.naturalHeight) * ih;
            sctx.globalAlpha = dropA * 0.72;
            sctx.drawImage(bgImg, cx - 0.5 * iw, cy - 0.5 * ih, iw, ih);
            sctx.globalAlpha = dropA;
          }
          const dg = sctx.createRadialGradient(
            cx - 0.3 * Rd,
            cy - 0.35 * Rd,
            0.1 * Rd,
            cx,
            cy,
            Rd
          );
          dg.addColorStop(0, 'rgba(217,255,112,0.28)');
          dg.addColorStop(0.75, 'rgba(132,204,22,0.34)');
          dg.addColorStop(1, 'rgba(20,30,10,0.82)');
          sctx.fillStyle = dg;
          sctx.fillRect(cx - Rd, cy - Rd, Rd * 2, Rd * 2);
          sctx.restore();

          sctx.save();
          sctx.globalAlpha = dropA * 0.85;
          sctx.strokeStyle = 'rgba(236,252,203,0.78)';
          sctx.lineWidth = Math.max(1.5, 0.045 * Rd);
          sctx.beginPath();
          sctx.arc(cx, cy, Rd, 0.95 * Math.PI, 1.6 * Math.PI);
          sctx.stroke();
          sctx.restore();
        }

        const drawGlossBand = (
          pts: { x: number; y: number; nx: number; ny: number; w: number }[],
          closed: boolean
        ) => {
          if (pts.length < 2) return;
          const maxW = Math.max(...pts.map((p) => p.w));
          const layers = [
            { scale: 1, shift: 0, color: '#3F6212', blur: 0.35 * maxW },
            { scale: 0.86, shift: -0.03, color: '#84CC16', blur: 0 },
            { scale: 0.5, shift: -0.1, color: '#C6FF3D', blur: 0 },
            { scale: 0.14, shift: -0.24, color: 'rgba(247,254,231,0.95)', blur: 0 },
          ];
          for (const L of layers) {
            sctx.save();
            if (L.blur > 0) {
              sctx.shadowColor = 'rgba(198,255,61,0.38)';
              sctx.shadowBlur = L.blur;
            }
            sctx.fillStyle = L.color;
            sctx.beginPath();
            for (let i = 0; i < pts.length; i++) {
              const p = pts[i];
              const off = p.w * (L.shift + 0.5 * L.scale);
              const px = p.x + p.nx * off;
              const py = p.y + p.ny * off;
              if (i === 0) sctx.moveTo(px, py);
              else sctx.lineTo(px, py);
            }
            if (closed) sctx.closePath();
            for (let i = pts.length - 1; i >= 0; i--) {
              const p = pts[i];
              const off = p.w * (L.shift - 0.5 * L.scale);
              const px = p.x + p.nx * off;
              const py = p.y + p.ny * off;
              if (closed && i === pts.length - 1) sctx.moveTo(px, py);
              else sctx.lineTo(px, py);
            }
            sctx.closePath();
            sctx.fill(closed ? 'evenodd' : 'nonzero');
            sctx.restore();
          }
        };

        const drawBlob = (x: number, y: number, s: number, angle: number) => {
          if (s <= 0.4) return;
          sctx.save();
          sctx.translate(x, y);
          sctx.rotate(angle);
          sctx.fillStyle = '#C6FF3D';
          sctx.beginPath();
          sctx.ellipse(0, 0, 1.35 * s, s, 0, 0, Math.PI * 2);
          sctx.fill();
          sctx.fillStyle = 'rgba(247,254,231,0.9)';
          sctx.beginPath();
          sctx.arc(-0.3 * s, -0.32 * s, 0.28 * s, 0, Math.PI * 2);
          sctx.fill();
          sctx.restore();
        };

        // Spiral stream
        const PHI0 = -Math.PI / 2 - 0.7;
        const UEND = 3.05 * Math.PI + 0.4;
        const U0 = -1.2;
        const spR = (u: number) => Rd * (1.45 + 3.4 * Math.exp(-u / 1.5)) * S;
        const spW = (u: number) => {
          const thick = 1 + 0.55 * seg(t, 1.0, 1.2);
          return Rd * (0.16 + 0.4 * smooth((u - 0.8 * Math.PI - 0.4) / (1.6 * Math.PI))) * thick * Math.pow(S, 0.55);
        };
        const head =
          t < 0.42
            ? U0
            : t < 0.52
              ? lerp(U0, 0, seg(t, 0.42, 0.52))
              : UEND * Math.pow(seg(t, 0.52, 1.18), 1.1);
        const tailU = lerp(U0, 1.1 * Math.PI + 0.4, smooth(seg(t, 0.95, 1.35)));
        const streamA = 1 - smooth(seg(t, 1.24, 1.5));

        if (streamA > 0.002 && head > tailU + 0.05) {
          const count = Math.max(10, Math.ceil((head - tailU) / 0.03));
          const raw: { x: number; y: number; w: number }[] = [];
          for (let i = 0; i <= count; i++) {
            const u = lerp(tailU, head, i / count);
            const phi = PHI0 - u;
            const r = spR(u);
            const tailTap = t > 0.95 ? smooth((u - tailU) / 0.5) : 1;
            const headTap = 0.75 + 0.25 * smooth((head - u) / 0.25);
            const tap = Math.max(0.35, tailTap * headTap);
            raw.push({
              x: cx + Math.cos(phi) * r,
              y: cy + Math.sin(phi) * r,
              w: spW(u) * tap,
            });
          }
          const pts = raw.map((p, i) => {
            const a = raw[Math.max(0, i - 1)];
            const b = raw[Math.min(raw.length - 1, i + 1)];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const l = Math.hypot(dx, dy) || 1;
            return { x: p.x, y: p.y, nx: -dy / l, ny: dx / l, w: p.w };
          });
          sctx.save();
          sctx.globalAlpha = streamA;
          drawGlossBand(pts, false);
          const hp = raw[raw.length - 1];
          drawBlob(hp.x, hp.y, hp.w * 0.55, PHI0 - head);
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

        // Closed expanding ring
        const ringA = smooth(seg(t, 1.12, 1.16));
        if (ringA > 0.002) {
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

    // ── Three.js 3D Spoke Tags (#ribCanvas) ──
    const ribRenderer = new THREE.WebGLRenderer({
      canvas: ribCanvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    ribRenderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    ribRenderer.outputColorSpace = THREE.SRGBColorSpace;
    const ribScene = new THREE.Scene();
    const ribCam = new THREE.PerspectiveCamera(34, 1, 1, 20000);
    const maxAniso = ribRenderer.capabilities.getMaxAnisotropy();

    const ribMeshes: {
      cfg: (typeof RIB_BARS)[number];
      mesh: THREE.Mesh;
      geo: THREE.BufferGeometry;
      tex: THREE.CanvasTexture;
    }[] = [];

    const buildRibs = () => {
      if (disposed || ribMeshes.length > 0) return;
      for (const cfg of RIB_BARS) {
        const len = Math.hypot(cfg.rn - cfg.rf, cfg.dn);
        const tex = createRibTexture(cfg.text, cfg.w, len, maxAniso);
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
        ribMeshes.push({ cfg, mesh, geo, tex });
      }
      requestMainRender();
    };

    if (document.fonts && document.fonts.load) {
      document.fonts
        .load('400 40px Anton')
        .then(buildRibs)
        .catch(buildRibs);
    } else {
      buildRibs();
    }

    const updateRibs = (t: number) => {
      if (ribMeshes.length === 0 || reduce) {
        ribCanvas.style.opacity = '0';
        return;
      }
      const vis = t > 6.3 && t < 7.3;
      const op = vis ? smooth(seg(t, 6.3, 6.42)) * (1 - smooth(seg(t, 6.94, 7.25))) : 0;
      ribCanvas.style.opacity = String(op);
      if (op <= 0.002) return;

      const W = ribCanvas.clientWidth || window.innerWidth;
      const H = ribCanvas.clientHeight || window.innerHeight;
      const portrait = W < H * 0.9;
      ribCam.fov = portrait ? 50 : 34;
      ribCam.aspect = W / H;
      ribCam.setViewOffset(W, H, 0, 0, W, H);
      ribCam.updateProjectionMatrix();

      const RIB_SQ = portrait ? 0.62 : 1;
      const Z =
        t < 6.62
          ? lerp(2600, 1150, eout(seg(t, 6.32, 6.62)))
          : t < 6.94
            ? lerp(1150, 700, seg(t, 6.62, 6.94))
            : lerp(700, 380, seg(t, 6.94, 7.3));
      const spin = (t - 6.6) * 0.35;

      for (const item of ribMeshes) {
        const { cfg, geo, tex } = item;
        const alpha = (cfg.a * Math.PI) / 180 + spin;
        _vA.set(Math.cos(alpha) * RIB_SQ * cfg.rf, Math.sin(alpha) * cfg.rf, -Z);
        _vB.set(Math.cos(alpha) * RIB_SQ * cfg.rn, Math.sin(alpha) * cfg.rn, -(Z + cfg.dn));
        _vD.subVectors(_vB, _vA).normalize();
        _vN.addVectors(_vA, _vB).multiplyScalar(-0.5).normalize();
        _vW.crossVectors(_vD, _vN).normalize().multiplyScalar(cfg.w / 2);

        _vP1.addVectors(_vA, _vW);
        _vP2.subVectors(_vA, _vW);
        _vP3.addVectors(_vB, _vW);
        _vP4.subVectors(_vB, _vW);

        const pos = geo.attributes.position as THREE.BufferAttribute;
        pos.setXYZ(0, _vP1.x, _vP1.y, _vP1.z);
        pos.setXYZ(1, _vP2.x, _vP2.y, _vP2.z);
        pos.setXYZ(2, _vP3.x, _vP3.y, _vP3.z);
        pos.setXYZ(3, _vP4.x, _vP4.y, _vP4.z);
        pos.needsUpdate = true;

        // Reading direction flip so text stays left-to-right and upright
        const sA = _vA.clone().project(ribCam);
        const sB = _vB.clone().project(ribCam);
        const sTop = _vP1.clone().project(ribCam);
        const sBot = _vP2.clone().project(ribCam);
        const flipU = sB.x < sA.x;
        const flipV = sTop.y < sBot.y;
        tex.repeat.set(flipU ? -1 : 1, flipV ? -1 : 1);
        tex.offset.set(flipU ? 1 : 0, flipV ? 1 : 0);
      }

      ribRenderer.render(ribScene, ribCam);
    };

    // ── Section 2: Three.js 6-Plate Ring Carousel ──
    const ringRenderer = new THREE.WebGLRenderer({
      canvas: ringCanvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    ringRenderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    ringRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    ringRenderer.toneMappingExposure = 0.72;
    ringRenderer.outputColorSpace = THREE.SRGBColorSpace;

    const ringScene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(ringRenderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    ringScene.environment = envTarget.texture;
    ringScene.environmentIntensity = 0.9;
    roomEnv.dispose();
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(0xf3f8e8, 1.8);
    keyLight.position.set(-300, 600, 700);
    ringScene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc6ff3d, 0.85);
    rimLight.position.set(420, 260, -280);
    ringScene.add(rimLight);

    const ringCam = new THREE.PerspectiveCamera(24, 1, 10, 12000);
    const carouselGroup = new THREE.Group();
    ringScene.add(carouselGroup);

    const ringAniso = ringRenderer.capabilities.getMaxAnisotropy();

    // 6 program stations (plate + side kettlebells)
    interface Station {
      group: THREE.Group;
      plateGroup: THREE.Group;
      leftKb: THREE.Group;
      rightKb: THREE.Group;
    }

    const stations: Station[] = PROGRAMS.map((prog) => {
      const group = new THREE.Group();
      const plateGroup = createProceduralPlate(prog, ringAniso);
      recordBaseOpacity(plateGroup);
      group.add(plateGroup);

      const leftKb = createProceduralKettlebell(prog.band);
      leftKb.position.set(-225, 0, 165);
      leftKb.scale.setScalar(1.02);
      leftKb.rotation.y = 0.35;
      recordBaseOpacity(leftKb);
      group.add(leftKb);

      const rightKb = createProceduralKettlebell(prog.band);
      rightKb.position.set(220, 0, 145);
      rightKb.scale.setScalar(0.92);
      rightKb.rotation.y = -0.4;
      recordBaseOpacity(rightKb);
      group.add(rightKb);

      carouselGroup.add(group);
      return { group, plateGroup, leftKb, rightKb };
    });

    // Glowing electric-lime orbit ribbon wrapping centre plate
    const orbitPts: THREE.Vector3[] = [
      new THREE.Vector3(-1000, 72, -600),
      new THREE.Vector3(-720, 64, -320),
      new THREE.Vector3(-440, 42, -100),
      new THREE.Vector3(-235, 56, 10),
    ];
    const loopEuler = new THREE.Euler(0.98, 0, -0.2);
    const loopPos = new THREE.Vector3(-24, -108, 0);
    for (let a = -0.62 * Math.PI; a >= -2.56 * Math.PI; a -= 0.1) {
      const p = new THREE.Vector3(285 * Math.cos(a), 0, 200 * Math.sin(a));
      p.applyEuler(loopEuler).add(loopPos);
      orbitPts.push(p);
    }
    orbitPts.push(
      new THREE.Vector3(250, 34, -30),
      new THREE.Vector3(430, -22, -130),
      new THREE.Vector3(660, -120, -390),
      new THREE.Vector3(960, -200, -640)
    );

    const orbitCurve = new THREE.CatmullRomCurve3(orbitPts, false, 'centripetal');
    const orbitUniforms = {
      lo: { value: 0 },
      hi: { value: 0 },
      time: { value: 0 },
      warm: { value: 0 },
    };

    const orbitConfigs = [
      { r: 2.6, color: 0xf7fee7, op: 1.0 },
      { r: 6.5, color: 0xc6ff3d, op: 0.48 },
      { r: 14.0, color: 0x65a30d, op: 0.18 },
    ];

    const orbitMeshes = orbitConfigs.map((cfg) => {
      const geo = new THREE.TubeGeometry(orbitCurve, 640, cfg.r, 10, false);
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          ...orbitUniforms,
          baseColor: { value: new THREE.Color(cfg.color) },
          baseOp: { value: cfg.op },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float lo;
          uniform float hi;
          uniform float time;
          uniform float warm;
          uniform vec3 baseColor;
          uniform float baseOp;
          varying vec2 vUv;
          void main() {
            float u = vUv.x;
            float vis = smoothstep(lo, lo + 0.02, u) * (1.0 - smoothstep(hi - 0.004, hi, u));
            float ends = smoothstep(0.0, 0.07, u) * (1.0 - smoothstep(0.9, 1.0, u));
            float pulse = 0.62 + 0.38 * pow(0.5 + 0.5 * sin((3.0 * u - 0.32 * time) * 6.2831853), 5.0);
            float head = exp(-pow((hi - u) * 70.0, 2.0));
            vec3 col = baseColor + vec3(0.4 * head);
            float a = baseOp * mix(0.7, 1.0, warm) * (vis * ends * pulse + 1.6 * head);
            if (a < 0.002) discard;
            gl_FragColor = vec4(col, a);
          }
        `,
        transparent: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 3;
      ringScene.add(mesh);
      return mesh;
    });

    // ── State & Layout ──
    let currentQ = 0;
    let landingL = 0;
    let landingDir = -4.12;
    let pulseTime = 0;
    let lastNow = performance.now();

    let activeIndex = 2;
    let ringOffset = -2 * (Math.PI / 3);
    let switching = false;
    let switchStart = 0;
    let switchDur = 600;
    let switchFromOffset = ringOffset;
    let switchToOffset = ringOffset;
    let switchTargetIdx = 2;
    let switchSwapped = false;
    let queuedStep: number | null = null;

    let ru = 1;
    let isSmall = false;
    let ringRx = 720;
    let ringRz = 1190;
    const BASE_Y = -236;

    const resizeAll = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      isSmall = window.matchMedia('(max-width: 819px), (orientation: portrait) and (max-width: 1024px)').matches;
      const dpr = Math.min(isSmall ? 1.5 : 2, window.devicePixelRatio || 1);

      ribRenderer.setPixelRatio(dpr);
      ribRenderer.setSize(W, H, false);

      ringRenderer.setPixelRatio(dpr);
      ringRenderer.setSize(W, H, false);
      let ox = 0;
      let oy = 0;
      if (!isSmall) {
        ru = Math.min(W / 1440, H / 728);
        ox = (W - 1440 * ru) / 2;
        oy = (H - 728 * ru) / 2;
      } else {
        ru = Math.min(W / 620, H / 960);
        const navLinks = header.querySelector('.id-oe-links') as HTMLElement | null;
        const navBottom = navLinks ? navLinks.getBoundingClientRect().bottom : 110;
        oy = Math.max(H / 2 - 440 * ru, navBottom + 14 - 52 * ru);
        ox = (W - 1440 * ru) / 2;
      }

      root.style.setProperty('--r', `${ru}px`);
      root.style.setProperty('--ox', `${ox}px`);
      root.style.setProperty('--oy', `${oy}px`);
      setFrameVars({ r: ru, ox, oy, small: isSmall });

      ringRx = isSmall ? 520 : 720;
      ringRz = 1190;

      const d = (H / ru / 2) / Math.tan((12 * Math.PI) / 180);
      const fcx = (W / 2 - ox) / ru - 720;
      const fcy = 364 - (H / 2 - oy) / ru;
      ringCam.fov = 24;
      ringCam.aspect = W / H;
      ringCam.position.set(fcx, fcy + 40, d);
      ringCam.lookAt(fcx, fcy, 0);
      ringCam.updateProjectionMatrix();

      requestMainRender();
    };

    const startSwitchBySteps = (deltaSteps: number) => {
      if (deltaSteps === 0) return;
      const target = (activeIndex + deltaSteps + PROGRAMS.length * 10) % PROGRAMS.length;
      if (switching) {
        queuedStep = deltaSteps;
        return;
      }
      if (reduce) {
        activeIndex = target;
        ringOffset -= deltaSteps * (Math.PI / 3);
        setActiveIdx(target);
        requestMainRender();
        return;
      }
      switching = true;
      switchStart = performance.now();
      switchDur = 600 * Math.sqrt(Math.abs(deltaSteps));
      switchFromOffset = ringOffset;
      switchToOffset = ringOffset - deltaSteps * (Math.PI / 3);
      switchTargetIdx = target;
      switchSwapped = false;
      requestMainRender();
    };

    switchFnRef.current = (target: number) => {
      if (target === activeIndex && !switching) return;
      let delta = target - activeIndex;
      if (delta > 3) delta -= 6;
      if (delta < -3) delta += 6;
      startSwitchBySteps(delta);
    };

    const renderFrame = (now: number) => {
      mainRaf = 0;
      if (disposed) return;

      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const vh = window.innerHeight || 900;
      const W = window.innerWidth;
      const H = vh;
      const sc = -filmSection.getBoundingClientRect().top;
      const p = clamp(sc / (3 * vh));
      const reelT = 3.94 + 3.0 * p;
      const q = clamp((sc - 3 * vh) / vh);
      currentQ = q;
      const tr = q < 0.3 ? 6.94 + (1.36 * q) / 0.3 : 8.3 + (0.7 * (q - 0.3)) / 0.7;

      // Crossfade + zoom gym floor photography across scroll beats
      const cross = smooth(seg(reelT, 4.75, 5.65));
      if (imgGymRef.current) {
        imgGymRef.current.style.opacity = String(1 - cross * 0.85);
        imgGymRef.current.style.transform = `scale(${1 + p * 0.14})`;
      }
      if (imgWeightsRef.current) {
        imgWeightsRef.current.style.opacity = String(cross);
        imgWeightsRef.current.style.transform = `scale(${1.12 - cross * 0.06 + p * 0.08})`;
      }

      // Dive effect
      const dv = q > 0 ? smooth(seg(tr, 6.94, 8.3)) : 0;
      filmMedia.style.transform = dv > 0 ? `scale(${1 + 0.22 * dv})` : 'none';
      filmMedia.style.filter =
        dv > 0 ? `brightness(${1 - 0.38 * dv}) saturate(${1 + 0.25 * dv})` : 'none';

      // Vortex pulse ring behind spoke tags
      if (vortexRingRef.current) {
        const vrOp = smooth(seg(reelT, 5.6, 6.15)) * (1 - smooth(seg(tr, 7.6, 8.3)));
        vortexRingRef.current.style.opacity = String(vrOp);
        vortexRingRef.current.style.transform = `translate(-50%, -50%) scale(${lerp(0.76, 1.32, seg(reelT, 5.6, 6.94))}) rotate(${(reelT - 5.6) * 18}deg)`;
      }

      // Headline & outline word
      if (headlineRef.current) {
        headlineRef.current.style.opacity = String(1 - smooth(seg(reelT, 4.55, 4.9)));
      }
      if (outlineRef.current) {
        const owOp = smooth(seg(reelT, 4.57, 4.9)) * (1 - smooth(seg(reelT, 5.8, 6.0)));
        outlineRef.current.style.opacity = String(owOp);
        outlineRef.current.style.transform = `scale(${1 + 0.07 * seg(reelT, 4.57, 5.38)})`;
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
        _vItem.set(0, BASE_Y + 205, 0).project(ringCam);
        const cx = (_vItem.x * 0.5 + 0.5) * W;
        const cy = (-_vItem.y * 0.5 + 0.5) * H;
        ring.style.clipPath = `circle(${rad}px at ${cx}px ${cy}px)`;
      }

      // Stage warm-up (#14171D → #0A0B0D)
      _colorTmp.set('#14171D').lerp(new THREE.Color('#0A0B0D'), warm);
      ring.style.background = `#${_colorTmp.getHexString()}`;
      ringRenderer.toneMappingExposure = lerp(0.66, 1.05, warm);
      orbitUniforms.warm.value = warm;

      if (ctaRef.current) {
        ctaRef.current.style.opacity = String(ctaLine);
        ctaRef.current.style.setProperty('--fill', String(warm));
        ctaRef.current.style.pointerEvents = ctaLine > 0.4 ? 'auto' : 'none';
      }
      if (pagerRef.current) pagerRef.current.style.opacity = String(labelsL);
      if (ringHintRef.current) ringHintRef.current.style.opacity = String(labelsL);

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
          setActiveIdx(activeIndex);
        }
        if (k < 0.45) {
          orbitUniforms.lo.value = eio(k / 0.45);
          orbitUniforms.hi.value = 1;
        } else {
          orbitUniforms.lo.value = 0;
          orbitUniforms.hi.value = eio((k - 0.45) / 0.55);
        }
        if (k < 0.3) switchLabelMod = 1 - k / 0.3;
        else if (k < 0.55) switchLabelMod = 0;
        else if (k < 0.85) switchLabelMod = (k - 0.55) / 0.3;
        else switchLabelMod = 1;

        if (k >= 1) {
          switching = false;
          ringOffset = switchToOffset;
          orbitUniforms.lo.value = 0;
          orbitUniforms.hi.value = 1;
          if (queuedStep !== null) {
            const nextStep = queuedStep;
            queuedStep = null;
            startSwitchBySteps(nextStep);
          }
        }
      } else {
        orbitUniforms.lo.value = 0;
        if (reduce) {
          orbitUniforms.hi.value = 1;
        } else if (q < 0.995) {
          orbitUniforms.hi.value = 0.3 * smooth(seg(tr, 8.7, 9.0));
        } else {
          orbitUniforms.hi.value = lerp(0.3, 1, eio(seg(landingL, 0, 0.55)));
        }
      }

      setLabelOpacity(labelsL * switchLabelMod);

      // Carousel rise & station placement
      const riseY = reduce ? 0 : -540 * (1 - eout(seg(tr, 8.3, 8.66)));
      carouselGroup.position.y = riseY;
      const landingOffsetExtra = reduce ? 0 : -((Math.PI / 3) * (1 - spin));
      const landingYawExtra = reduce ? 0 : Math.sin(Math.PI * spin) * (Math.PI / 2);

      stations.forEach((st, idx) => {
        const theta = idx * (Math.PI / 3) + ringOffset + landingOffsetExtra;
        const wrapped = Math.atan2(Math.sin(theta), Math.cos(theta));
        st.group.position.set(
          ringRx * Math.sin(theta),
          BASE_Y,
          ringRz * (Math.cos(theta) - 1)
        );
        const vis = smooth((Math.cos(theta) + 0.35) / 0.55);
        const nearCentre = 1 - smooth((Math.abs(wrapped) - 0.35) / 0.5);
        const sideFactor = 1 - nearCentre;
        const yawExtra = nearCentre * (landingYawExtra + activeYawExtra);

        st.plateGroup.rotation.y = -wrapped * 0.22 + yawExtra;
        setGroupOpacity(st.plateGroup, vis);

        st.leftKb.visible = sideFactor > 0.01 && wrapped < 0;
        st.rightKb.visible = sideFactor > 0.01 && wrapped > 0;
        setGroupOpacity(st.leftKb, vis * sideFactor);
        setGroupOpacity(st.rightKb, vis * sideFactor);
      });

      const ringVisible = q > 0.05 && ringWrap.getBoundingClientRect().bottom > 0;
      if (ringVisible) {
        if (!reduce) pulseTime += dt;
        orbitUniforms.time.value = pulseTime;
        ringRenderer.render(ringScene, ringCam);
      }

      // Keep running loop while animating or section 2 pulse visible
      const needsMore =
        switching ||
        (q >= 0.995 && landingL < 1.53) ||
        (q < 0.995 && landingL > 0) ||
        (ringVisible && !reduce);
      if (needsMore) {
        mainRaf = requestAnimationFrame(renderFrame);
      }
    };

    const requestMainRender = () => {
      if (!disposed && mainRaf === 0) {
        lastNow = performance.now();
        mainRaf = requestAnimationFrame(renderFrame);
      }
    };

    // Interactions on ring canvas
    let dragStartX: number | null = null;
    let dragged = false;
    const onPointerDown = (e: PointerEvent) => {
      dragStartX = e.clientX;
      dragged = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (dragStartX === null) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 60) {
        dragged = true;
        startSwitchBySteps(dx < 0 ? 1 : -1);
        dragStartX = null;
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (dragStartX !== null && !dragged) {
        const rect = ringCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        if (x < rect.width / 3) startSwitchBySteps(-1);
        else if (x > (rect.width * 2) / 3) startSwitchBySteps(1);
      }
      dragStartX = null;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (currentQ < 0.995) return;
      if (e.key === 'ArrowLeft') startSwitchBySteps(-1);
      else if (e.key === 'ArrowRight') startSwitchBySteps(1);
    };

    ringCanvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', requestMainRender, { passive: true });
    window.addEventListener('resize', resizeAll);

    resizeAll();
    requestMainRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(splashRaf);
      cancelAnimationFrame(mainRaf);
      document.documentElement.style.overflow = prevHtmlOverflow;
      ringCanvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', requestMainRender);
      window.removeEventListener('resize', resizeAll);

      for (const r of ribMeshes) {
        r.geo.dispose();
        r.tex.dispose();
        (r.mesh.material as THREE.Material).dispose();
      }
      ribRenderer.dispose();

      for (const om of orbitMeshes) {
        om.geometry.dispose();
        (om.material as THREE.Material).dispose();
      }
      envTarget.dispose();
      ringScene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => {
            if ('map' in mat && mat.map) (mat.map as THREE.Texture).dispose();
            mat.dispose();
          });
        }
      });
      ringRenderer.dispose();
    };
  }, []);

  const prevProg = PROGRAMS[(activeIdx + PROGRAMS.length - 1) % PROGRAMS.length];
  const nextProg = PROGRAMS[(activeIdx + 1) % PROGRAMS.length];
  const [prevL1, prevL2] = splitNotes(prevProg.notes);
  const [nextL1, nextL2] = splitNotes(nextProg.notes);
  const labelFontSize = frameVars.small
    ? Math.max(12, 23 * frameVars.r)
    : Math.max(12, 22 * frameVars.r);

  const pt = (x: number, y: number) =>
    `${x * frameVars.r + frameVars.ox},${y * frameVars.r + frameVars.oy}`;
  const leftPath = frameVars.small
    ? `M${pt(440, 150)} Q${pt(530, 92)} ${pt(700, 84)}`
    : `M${pt(394, 352)} Q${pt(484, 288)} ${pt(612, 278)}`;
  const rightPath = frameVars.small
    ? `M${pt(745, 84)} Q${pt(905, 92)} ${pt(1010, 150)}`
    : `M${pt(892, 306)} Q${pt(1012, 310)} ${pt(1106, 398)}`;

  return (
    <div ref={rootRef} className="id-oe-root" id="id-top">
      {showSplash && <canvas ref={splashRef} className="id-oe-splash" aria-hidden="true" />}

      {/* Fixed Iron District Nav */}
      <header ref={headerRef} className="id-oe-nav" aria-label="Iron District navigation">
        <a href="#id-top" className="id-oe-logo id-oe-nav-child">
          IRON
          <br />
          <span>DISTRICT</span>
        </a>
        <nav className="id-oe-links id-oe-nav-child">
          <a href="#id-top" className="id-oe-active">
            Home
          </a>
          <a href="#id-facilities">Zones</a>
          <a href="#id-programs">Programs</a>
          <a href="#id-memberships">Plans</a>
          <a href="#id-schedule">Schedule</a>
        </nav>
        <div className="id-oe-tools id-oe-nav-child">
          <button
            type="button"
            className="id-oe-icon-btn"
            aria-label="Class schedule"
            onClick={() => document.getElementById('id-schedule')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </button>
          <a href="#id-join" className="id-oe-signin">
            Free Trial
          </a>
        </div>
      </header>

      {/* Section 1: Scroll-scrubbed Gym Stage */}
      <section ref={filmSectionRef} className="id-oe-film" aria-label="Iron District strength experience">
        <div className="id-oe-film-stage">
          <div ref={filmMediaRef} className="id-oe-film-media">
            <img
              ref={imgGymRef}
              src={ironDistrictConfig.images.hero}
              alt={ironDistrictConfig.gallery[0].alt}
              className="id-oe-film-img"
            />
            <img
              ref={imgWeightsRef}
              src={ironDistrictConfig.images.weights}
              alt={ironDistrictConfig.gallery[1].alt}
              className="id-oe-film-img"
              style={{ opacity: 0 }}
            />
            <div className="id-oe-film-scrim" aria-hidden="true" />
          </div>

          <div ref={vortexRingRef} className="id-oe-vortex-ring" aria-hidden="true" />
          <div ref={outlineRef} className="id-oe-outline" aria-hidden="true">
            IRON
          </div>

          <div ref={headlineRef} className="id-oe-headline">
            <h1>
              <span>BUILT IN</span>
              <span className="id-oe-accent">CYCLES.</span>
            </h1>
            <div className="id-oe-spec">4 ZONES · 6 DAYS · ZERO CLUTTER</div>
          </div>

          <canvas ref={ribCanvasRef} className="id-oe-rib-canvas" aria-hidden="true" />
          <div ref={scrollCueRef} className="id-oe-scroll-cue">
            Scroll to train ↓
          </div>
        </div>
      </section>

      {/* Section 2: Dive & Circle Reveal + 3D Plate Ring Carousel */}
      <div ref={ringWrapRef} className="id-oe-ringwrap" id="id-programs">
        <section
          ref={ringRef}
          className="id-oe-ring"
          aria-label="Training program carousel"
          aria-roledescription="carousel"
        >
          <div className="id-oe-ring-backdrop" aria-hidden="true" />
          <canvas ref={ringCanvasRef} className="id-oe-ring-canvas" />

          {/* Curved SVG labels */}
          <svg
            className="id-oe-curved-svg"
            style={{ opacity: labelOpacity }}
            aria-hidden="true"
          >
            <defs>
              <path id="id-oe-arc-left" d={leftPath} fill="none" />
              <path id="id-oe-arc-right" d={rightPath} fill="none" />
            </defs>
            <text className="id-oe-curved-text" fontSize={labelFontSize}>
              <textPath href="#id-oe-arc-left" startOffset="6%">
                <tspan dy="-12">{prevL1}</tspan>
                {prevL2 && (
                  <tspan x={44 * frameVars.r} dy="18">
                    {prevL2}
                  </tspan>
                )}
              </textPath>
            </text>
            <text className="id-oe-curved-text" fontSize={labelFontSize}>
              <textPath href="#id-oe-arc-right" startOffset="4%">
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
          <div ref={pagerRef} className="id-oe-pager" role="tablist" aria-label="Choose training program">
            {PROGRAMS.map((prog, idx) => (
              <button
                key={prog.name}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                aria-current={activeIdx === idx ? 'true' : undefined}
                aria-label={`${prog.name} — ${prog.notes}`}
                onClick={() => switchFnRef.current(idx)}
              >
                <span className="id-oe-dot" />
              </button>
            ))}
          </div>

          {/* Warm-up CTA */}
          <a ref={ctaRef} href="#id-join" className="id-oe-cta">
            Request Free Trial
          </a>

          <div ref={ringHintRef} className="id-oe-ring-hint">
            Drag or click sides to rotate · {PROGRAMS[activeIdx].name}
          </div>
        </section>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import './spiralShowcase.css';

export type ShowcaseModelKind = 'bottle' | 'plate' | 'tablet';

export interface ShowcaseItem {
  name: string;
  badge: string;
  notes: string;
  subline: string;
  primary: string;
  accent: string;
  ink: string;
}

export interface ShowcaseNavLink {
  label: string;
  href: string;
}

export interface SpiralShowcaseConfig {
  id: string;
  modelKind: ShowcaseModelKind;
  brandTop: string;
  brandBottom: string;
  brandAriaLabel: string;
  navLinks: ShowcaseNavLink[];
  navCtaLabel: string;
  navCtaHref: string;
  displayFont: string;
  logoFont: string;
  palette: {
    bg: string;
    bgDim: string;
    ink: string;
    head: string;
    muted: string;
    accent: string;
    accentText: string;
    outlineStroke: string;
    splashBg: string;
    splashVignette: string;
    splashDropTint: string;
    splashDropRim: string;
    splashBands: [string, string, string, string];
    splashDropBlob: string;
    orbitCore: number;
    orbitMid: number;
    orbitOuter: number;
    ribBg: string;
    ribText: string;
    ribSheen: string;
    scrimCss: string;
    keyLightHex: number;
    rimLightHex: number;
    exposureFrom: number;
    exposureTo: number;
  };
  images: {
    primary: string;
    primaryAlt: string;
    secondary: string;
    secondaryAlt: string;
  };
  headlineLine1: string;
  headlineLine2: string;
  specLine: string;
  outlineWord: string;
  scrollCue: string;
  stageCtaLabel: string;
  stageCtaHref: string;
  ribTags: [string, string, string, string];
  items: ShowcaseItem[];
  defaultIndex?: number;
}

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

const RIB_SPEC = [
  { a: 17.7, rf: 113, rn: 226, dn: -400, w: 42 },
  { a: 4.0, rf: 239, rn: 370, dn: -350, w: 36 },
  { a: -170.4, rf: 198, rn: 351, dn: -380, w: 40 },
  { a: -27.0, rf: 171, rn: 346, dn: -360, w: 40 },
  { a: 154, rf: 199, rn: 370, dn: -250, w: 9 },
  { a: -10, rf: 60, rn: 120, dn: -250, w: 8 },
  { a: 75, rf: 70, rn: 150, dn: -250, w: 7 },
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

function splitNotes(notes: string): [string, string] {
  const idx = notes.indexOf(' / ');
  if (idx === -1) return [notes, ''];
  return [notes.slice(0, idx + 3).trim(), notes.slice(idx + 3).trim()];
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

/* ── 3D Model Builders ── */
function createBottleStation(item: ShowcaseItem, brandTop: string, maxAniso: number): { main: THREE.Group; companion: THREE.Group } {
  const main = new THREE.Group();

  // Glass bottle silhouette via LatheGeometry
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(86, 0),
    new THREE.Vector2(92, 12),
    new THREE.Vector2(92, 232),
    new THREE.Vector2(84, 266),
    new THREE.Vector2(42, 304),
    new THREE.Vector2(34, 336),
    new THREE.Vector2(38, 344),
    new THREE.Vector2(34, 354),
    new THREE.Vector2(0, 354),
  ];
  const bodyGeo = new THREE.LatheGeometry(profile, 48);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(item.primary),
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    transparent: true,
    opacity: 0.96,
  });
  main.add(new THREE.Mesh(bodyGeo, bodyMat));

  // Brushed brass shoulder collar & cap
  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(item.accent),
    roughness: 0.28,
    metalness: 0.88,
    transparent: true,
    opacity: 1,
  });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(40, 42, 24, 36), brassMat);
  collar.position.y = 338;
  main.add(collar);

  const capMat = new THREE.MeshStandardMaterial({
    color: 0x191715,
    roughness: 0.42,
    metalness: 0.25,
    transparent: true,
    opacity: 1,
  });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(31, 31, 78, 32), capMat);
  cap.position.y = 384;
  main.add(cap);

  // Curved front label band
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#FAF6F0';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = item.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 472, 344);
  ctx.fillStyle = '#191715';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 32px "Manrope", sans-serif';
  ctx.fillText(brandTop.toUpperCase(), 256, 86);
  ctx.font = '600 58px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(item.name, 256, 178);
  ctx.fillStyle = '#61584E';
  ctx.font = '600 22px "Manrope", sans-serif';
  ctx.fillText(item.subline, 256, 254);
  ctx.fillStyle = item.accent;
  ctx.font = '700 24px "Manrope", sans-serif';
  ctx.fillText(item.badge, 256, 308);
  const labelTex = new THREE.CanvasTexture(c);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  labelTex.anisotropy = Math.min(8, maxAniso);

  const labelGeo = new THREE.CylinderGeometry(94.2, 94.2, 168, 40, 1, true, -Math.PI * 0.42, Math.PI * 0.84);
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.72,
    metalness: 0.04,
    transparent: true,
    opacity: 1,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 136;
  main.add(labelMesh);

  // Soft pedestal shadow disc
  const shadow = new THREE.Mesh(
    new THREE.CylinderGeometry(102, 110, 6, 36),
    new THREE.MeshStandardMaterial({ color: 0x191715, roughness: 0.95, transparent: true, opacity: 0.12 })
  );
  shadow.position.y = -3;
  main.add(shadow);

  // Companion ceramic jar
  const companion = new THREE.Group();
  const jar = new THREE.Mesh(
    new THREE.CylinderGeometry(52, 48, 86, 32),
    new THREE.MeshStandardMaterial({ color: 0xf1eae0, roughness: 0.65, metalness: 0.02, transparent: true, opacity: 1 })
  );
  jar.position.y = 43;
  companion.add(jar);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(54, 54, 18, 32), brassMat);
  lid.position.y = 92;
  companion.add(lid);

  return { main, companion };
}

function createPlateStation(item: ShowcaseItem, brandTop: string, maxAniso: number): { main: THREE.Group; companion: THREE.Group } {
  const main = new THREE.Group();

  // Canvas face texture for gourmet stoneware dish
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  const cx = 512;
  const cy = 512;
  const rg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
  rg.addColorStop(0, item.primary);
  rg.addColorStop(0.68, '#1B1613');
  rg.addColorStop(0.88, '#110E0C');
  rg.addColorStop(1, '#0B0908');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Hand-brushed copper rim ring
  ctx.strokeStyle = item.accent;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, 448, 0, Math.PI * 2);
  ctx.stroke();

  // Inner plating well ring
  ctx.strokeStyle = 'rgba(245,239,230,0.16)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 312, 0, Math.PI * 2);
  ctx.stroke();

  // Warm ember glow swatch
  const eg = ctx.createRadialGradient(cx, cy - 10, 10, cx, cy, 220);
  eg.addColorStop(0, item.accent);
  eg.addColorStop(0.35, 'rgba(200,125,85,0.28)');
  eg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.arc(cx, cy, 220, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(245,239,230,0.72)';
  ctx.font = '600 34px "Manrope", sans-serif';
  ctx.fillText(brandTop.toUpperCase(), cx, 290);

  ctx.fillStyle = '#F5EFE6';
  ctx.font = '600 84px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(item.name, cx, 504);

  ctx.fillStyle = item.accent;
  ctx.font = '600 38px "Manrope", sans-serif';
  ctx.fillText(item.badge, cx, 594);

  ctx.fillStyle = 'rgba(245,239,230,0.72)';
  ctx.font = '500 28px "Manrope", sans-serif';
  ctx.fillText(item.subline, cx, 660);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x161210,
    roughness: 0.72,
    metalness: 0.12,
    transparent: true,
    opacity: 1,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.42,
    metalness: 0.24,
    transparent: true,
    opacity: 1,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(item.accent),
    roughness: 0.26,
    metalness: 0.9,
    transparent: true,
    opacity: 1,
  });

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(208, 178, 34, 64), [stoneMat, faceMat, faceMat]);
  plate.rotation.x = Math.PI / 2;
  plate.position.y = 212;
  main.add(plate);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(208, 9, 18, 64), copperMat);
  rim.position.set(0, 212, 10);
  main.add(rim);

  const backCloche = new THREE.Mesh(new THREE.CylinderGeometry(168, 174, 24, 48), stoneMat);
  backCloche.rotation.x = Math.PI / 2;
  backCloche.position.set(36, 198, -44);
  main.add(backCloche);

  // Companion copper goblet
  const companion = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(28, 32, 8, 28), copperMat);
  base.position.y = 4;
  companion.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 58, 16), copperMat);
  stem.position.y = 35;
  companion.add(stem);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(36, 12, 62, 28), copperMat);
  bowl.position.y = 92;
  companion.add(bowl);

  return { main, companion };
}

function createTabletStation(item: ShowcaseItem, brandTop: string, maxAniso: number): { main: THREE.Group; companion: THREE.Group } {
  const main = new THREE.Group();

  // Dashboard screen canvas
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#120F0D';
  ctx.fillRect(0, 0, 768, 512);

  // Top bar
  ctx.fillStyle = '#1E1814';
  ctx.fillRect(0, 0, 768, 64);
  ctx.fillStyle = item.accent;
  ctx.beginPath();
  ctx.arc(38, 32, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F4EDE3';
  ctx.font = '700 24px "Manrope", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(brandTop, 62, 33);
  ctx.fillStyle = '#B8A99A';
  ctx.textAlign = 'right';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(item.badge, 734, 33);

  // Hero module card
  ctx.fillStyle = '#1A1512';
  ctx.beginPath();
  ctx.roundRect(32, 92, 704, 162, 18);
  ctx.fill();
  ctx.strokeStyle = item.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = item.accent;
  ctx.font = '700 18px "Manrope", sans-serif';
  ctx.fillText('ACTIVE MODULE', 60, 134);
  ctx.fillStyle = '#F4EDE3';
  ctx.font = '700 54px "Bricolage Grotesque", "Manrope", sans-serif';
  ctx.fillText(item.name, 60, 192);
  ctx.fillStyle = '#C8B8A9';
  ctx.font = '500 22px "Manrope", sans-serif';
  ctx.fillText(item.subline, 60, 232);

  // 3 live stat tiles
  const cols = [
    { k: 'SYNC', v: 'REAL-TIME' },
    { k: 'QUEUE', v: '04 ACTIVE' },
    { k: 'STATUS', v: 'ONLINE' },
  ];
  cols.forEach((col, i) => {
    const x = 32 + i * 242;
    ctx.fillStyle = '#1F1915';
    ctx.beginPath();
    ctx.roundRect(x, 278, 220, 102, 14);
    ctx.fill();
    ctx.fillStyle = '#9C8D7E';
    ctx.font = '600 15px "Manrope", sans-serif';
    ctx.fillText(col.k, x + 22, 314);
    ctx.fillStyle = i === 0 ? item.accent : '#F4EDE3';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText(col.v, x + 22, 352);
  });

  // Mini sparkline bars
  ctx.fillStyle = item.accent;
  for (let i = 0; i < 16; i++) {
    const h = 22 + ((i * 19 + 13) % 58);
    ctx.globalAlpha = 0.35 + (i / 16) * 0.65;
    ctx.fillRect(42 + i * 43, 476 - h, 26, h);
  }
  ctx.globalAlpha = 1;

  const screenTex = new THREE.CanvasTexture(c);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = Math.min(8, maxAniso);

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x26201c,
    roughness: 0.32,
    metalness: 0.84,
    transparent: true,
    opacity: 1,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(item.accent),
    roughness: 0.3,
    metalness: 0.72,
    transparent: true,
    opacity: 1,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    roughness: 0.18,
    metalness: 0.08,
    emissive: new THREE.Color(item.primary),
    emissiveMap: screenTex,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 1,
  });

  // Beveled tablet chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(364, 248, 20), frameMat);
  chassis.position.y = 224;
  main.add(chassis);

  // Subtle brass rim strip
  const rim = new THREE.Mesh(new THREE.BoxGeometry(370, 254, 10), accentMat);
  rim.position.set(0, 224, -4);
  main.add(rim);

  // Front screen plane
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(336, 224), screenMat);
  screen.position.set(0, 224, 11);
  main.add(screen);

  // Back side screen cover
  const backLogo = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 4, 32), accentMat);
  backLogo.rotation.x = Math.PI / 2;
  backLogo.position.set(0, 224, -12);
  main.add(backLogo);

  // Stand arm & base
  const arm = new THREE.Mesh(new THREE.BoxGeometry(58, 96, 18), frameMat);
  arm.position.set(0, 62, -26);
  arm.rotation.x = 0.24;
  main.add(arm);

  const standBase = new THREE.Mesh(new THREE.BoxGeometry(190, 12, 112), frameMat);
  standBase.position.set(0, 6, -12);
  main.add(standBase);

  // Companion NFC card tap puck
  const companion = new THREE.Group();
  const puck = new THREE.Mesh(new THREE.CylinderGeometry(42, 46, 22, 32), frameMat);
  puck.position.y = 11;
  companion.add(puck);
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(30, 3.5, 10, 32), accentMat);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 22;
  companion.add(ringTop);

  return { main, companion };
}

function createRibTexture(
  text: string,
  w: number,
  len: number,
  bg: string,
  fg: string,
  sheen: string,
  maxAniso: number
): THREE.CanvasTexture {
  const W = 2048;
  const H = Math.max(24, Math.round((W * w) / len));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.03, bg);
  grad.addColorStop(0.97, bg);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, Math.max(2, Math.round(0.05 * H)));

  if (text) {
    const px = Math.round(0.72 * H);
    ctx.font = `400 ${px}px "Anton", sans-serif`;
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const measured = ctx.measureText(text).width;
    const maxW = W * 0.88;
    ctx.save();
    ctx.translate(W / 2, H * 0.56);
    if (measured > maxW) ctx.scale(maxW / measured, 1);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  return tex;
}

export function SpiralShowcaseExperience({ config }: { config: SpiralShowcaseConfig }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const splashRef = useRef<HTMLCanvasElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const filmSectionRef = useRef<HTMLElement>(null);
  const filmMediaRef = useRef<HTMLDivElement>(null);
  const imgPrimaryRef = useRef<HTMLImageElement>(null);
  const imgSecondaryRef = useRef<HTMLImageElement>(null);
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

  const initialIdx = config.defaultIndex ?? 2;
  const [showSplash, setShowSplash] = useState(true);
  const [activeIdx, setActiveIdx] = useState(initialIdx);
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
        header.querySelectorAll('.sp-nav-child').forEach((el, idx) => {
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
        headlineRef.current?.querySelectorAll('h1 span, .sp-spec').forEach((el, idx) => {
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

    // ── Splash (2.05s seeded spiral burst) ──
    if (!skipSplash && splashCanvas) {
      prevHtmlOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';

      const sctx = splashCanvas.getContext('2d')!;
      const bgImg = new Image();
      bgImg.src = config.images.secondary;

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

        const bgA = 1 - smooth(seg(t, 1.22, 1.55));
        if (bgA > 0.002) {
          const off = document.createElement('canvas');
          off.width = Math.round(W * dpr);
          off.height = Math.round(H * dpr);
          const octx = off.getContext('2d')!;
          octx.setTransform(dpr, 0, 0, dpr, 0, 0);
          octx.fillStyle = config.palette.splashBg;
          octx.fillRect(0, 0, W, H);

          const vg = octx.createRadialGradient(cx, cy, 0.3 * diag, cx, cy, diag);
          vg.addColorStop(0, 'rgba(0,0,0,0)');
          vg.addColorStop(1, config.palette.splashVignette);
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

        const dropA = smooth(seg(t, 0, 0.25)) * (1 - smooth(seg(t, 1.16, 1.26)));
        if (dropA > 0.002) {
          sctx.save();
          sctx.globalAlpha = dropA;
          if (t < 0.25) sctx.filter = `blur(${(1 - t / 0.25) * 10}px)`;
          sctx.beginPath();
          sctx.arc(cx, cy, Rd, 0, Math.PI * 2);
          sctx.clip();
          sctx.fillStyle = config.palette.splashDropTint;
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
          dg.addColorStop(0, 'rgba(255,245,230,0.28)');
          dg.addColorStop(0.75, 'rgba(0,0,0,0.12)');
          dg.addColorStop(1, 'rgba(0,0,0,0.62)');
          sctx.fillStyle = dg;
          sctx.fillRect(cx - Rd, cy - Rd, Rd * 2, Rd * 2);
          sctx.restore();

          sctx.save();
          sctx.globalAlpha = dropA * 0.82;
          sctx.strokeStyle = config.palette.splashDropRim;
          sctx.lineWidth = Math.max(1.2, 0.042 * Rd);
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
          const [b0, b1, b2, b3] = config.palette.splashBands;
          const layers = [
            { scale: 1, shift: 0, color: b0, blur: 0.35 * maxW },
            { scale: 0.86, shift: -0.03, color: b1, blur: 0 },
            { scale: 0.5, shift: -0.1, color: b2, blur: 0 },
            { scale: 0.14, shift: -0.24, color: b3, blur: 0 },
          ];
          for (const L of layers) {
            sctx.save();
            if (L.blur > 0) {
              sctx.shadowColor = 'rgba(0,0,0,0.35)';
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
          sctx.fillStyle = config.palette.splashDropBlob;
          sctx.beginPath();
          sctx.ellipse(0, 0, 1.35 * s, s, 0, 0, Math.PI * 2);
          sctx.fill();
          sctx.fillStyle = 'rgba(255,248,236,0.88)';
          sctx.beginPath();
          sctx.arc(-0.3 * s, -0.32 * s, 0.28 * s, 0, Math.PI * 2);
          sctx.fill();
          sctx.restore();
        };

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

    const ribBars = RIB_SPEC.map((spec, idx) => ({
      ...spec,
      text: idx < 4 ? config.ribTags[idx] : '',
    }));

    const ribMeshes: {
      cfg: (typeof ribBars)[number];
      mesh: THREE.Mesh;
      geo: THREE.BufferGeometry;
      tex: THREE.CanvasTexture;
    }[] = [];

    const buildRibs = () => {
      if (disposed || ribMeshes.length > 0) return;
      for (const cfg of ribBars) {
        const len = Math.hypot(cfg.rn - cfg.rf, cfg.dn);
        const tex = createRibTexture(
          cfg.text,
          cfg.w,
          len,
          config.palette.ribBg,
          config.palette.ribText,
          config.palette.ribSheen,
          maxAniso
        );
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
      document.fonts.load('400 40px Anton').then(buildRibs).catch(buildRibs);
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

    // ── Section 2: Three.js 6-Item Ring Carousel ──
    const ringRenderer = new THREE.WebGLRenderer({
      canvas: ringCanvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    ringRenderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    ringRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    ringRenderer.toneMappingExposure = config.palette.exposureFrom;
    ringRenderer.outputColorSpace = THREE.SRGBColorSpace;

    const ringScene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(ringRenderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    ringScene.environment = envTarget.texture;
    ringScene.environmentIntensity = 0.92;
    roomEnv.dispose();
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(config.palette.keyLightHex, 1.75);
    keyLight.position.set(-300, 600, 700);
    ringScene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(config.palette.rimLightHex, 0.85);
    rimLight.position.set(420, 260, -280);
    ringScene.add(rimLight);

    const ringCam = new THREE.PerspectiveCamera(24, 1, 10, 12000);
    const carouselGroup = new THREE.Group();
    ringScene.add(carouselGroup);
    const ringAniso = ringRenderer.capabilities.getMaxAnisotropy();

    const stations = config.items.map((item) => {
      const group = new THREE.Group();
      const built =
        config.modelKind === 'bottle'
          ? createBottleStation(item, `${config.brandTop} ${config.brandBottom}`, ringAniso)
          : config.modelKind === 'plate'
            ? createPlateStation(item, `${config.brandTop} ${config.brandBottom}`, ringAniso)
            : createTabletStation(item, `${config.brandTop}${config.brandBottom}`, ringAniso);

      recordBaseOpacity(built.main);
      group.add(built.main);

      const leftComp = built.companion.clone(true);
      leftComp.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.material = Array.isArray(m.material)
            ? m.material.map((mt) => mt.clone())
            : m.material.clone();
        }
      });
      leftComp.position.set(-225, 0, 165);
      leftComp.rotation.y = 0.35;
      recordBaseOpacity(leftComp);
      group.add(leftComp);

      const rightComp = built.companion;
      rightComp.position.set(220, 0, 145);
      rightComp.scale.setScalar(0.92);
      rightComp.rotation.y = -0.35;
      recordBaseOpacity(rightComp);
      group.add(rightComp);

      carouselGroup.add(group);
      return { group, mainGroup: built.main, leftComp, rightComp };
    });

    // Glowing orbit ribbon wrapping centre object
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

    const orbitMeshes = [
      { r: 2.6, color: config.palette.orbitCore, op: 1.0 },
      { r: 6.5, color: config.palette.orbitMid, op: 0.46 },
      { r: 14.0, color: config.palette.orbitOuter, op: 0.17 },
    ].map((cfg) => {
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

    let activeIndex = initialIdx;
    let ringOffset = -initialIdx * (Math.PI / 3);
    let switching = false;
    let switchStart = 0;
    let switchDur = 600;
    let switchFromOffset = ringOffset;
    let switchToOffset = ringOffset;
    let switchTargetIdx = initialIdx;
    let switchSwapped = false;
    let queuedStep: number | null = null;

    let ru = 1;
    let isSmall = false;
    let ringRx = 720;
    const ringRz = 1190;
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
        const navLinks = header.querySelector('.sp-links') as HTMLElement | null;
        const navBottom = navLinks ? navLinks.getBoundingClientRect().bottom : 110;
        oy = Math.max(H / 2 - 440 * ru, navBottom + 14 - 52 * ru);
        ox = (W - 1440 * ru) / 2;
      }

      root.style.setProperty('--sp-r', `${ru}px`);
      root.style.setProperty('--sp-ox', `${ox}px`);
      root.style.setProperty('--sp-oy', `${oy}px`);
      setFrameVars({ r: ru, ox, oy, small: isSmall });

      ringRx = isSmall ? 520 : 720;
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
      const len = config.items.length;
      const target = (activeIndex + deltaSteps + len * 10) % len;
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

    const bgDimCol = new THREE.Color(config.palette.bgDim);
    const bgCol = new THREE.Color(config.palette.bg);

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

      const cross = smooth(seg(reelT, 4.75, 5.65));
      if (imgPrimaryRef.current) {
        imgPrimaryRef.current.style.opacity = String(1 - cross * 0.85);
        imgPrimaryRef.current.style.transform = `scale(${1 + p * 0.14})`;
      }
      if (imgSecondaryRef.current) {
        imgSecondaryRef.current.style.opacity = String(cross);
        imgSecondaryRef.current.style.transform = `scale(${1.12 - cross * 0.06 + p * 0.08})`;
      }

      const dv = q > 0 ? smooth(seg(tr, 6.94, 8.3)) : 0;
      filmMedia.style.transform = dv > 0 ? `scale(${1 + 0.22 * dv})` : 'none';
      filmMedia.style.filter =
        dv > 0 ? `brightness(${1 - 0.32 * dv}) saturate(${1 + 0.2 * dv})` : 'none';

      if (vortexRingRef.current) {
        const vrOp = smooth(seg(reelT, 5.6, 6.15)) * (1 - smooth(seg(tr, 7.6, 8.3)));
        vortexRingRef.current.style.opacity = String(vrOp);
        vortexRingRef.current.style.transform = `translate(-50%, -50%) scale(${lerp(0.76, 1.32, seg(reelT, 5.6, 6.94))}) rotate(${(reelT - 5.6) * 18}deg)`;
      }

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

      updateRibs(q > 0 ? tr : reelT);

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

      const navOp = q >= 0.15 ? navL : 1 - smooth(seg(reelT, 5.85, 6.15));
      header.style.opacity = String(navOp);
      header.style.pointerEvents = navOp > 0.5 ? 'auto' : 'none';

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

      _colorTmp.copy(bgDimCol).lerp(bgCol, warm);
      ring.style.background = `#${_colorTmp.getHexString()}`;
      ringRenderer.toneMappingExposure = lerp(
        config.palette.exposureFrom,
        config.palette.exposureTo,
        warm
      );
      orbitUniforms.warm.value = warm;

      if (ctaRef.current) {
        ctaRef.current.style.opacity = String(ctaLine);
        ctaRef.current.style.setProperty('--fill', String(warm));
        ctaRef.current.style.pointerEvents = ctaLine > 0.4 ? 'auto' : 'none';
      }
      if (pagerRef.current) pagerRef.current.style.opacity = String(labelsL);
      if (ringHintRef.current) ringHintRef.current.style.opacity = String(labelsL);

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

        st.mainGroup.rotation.y = -wrapped * 0.22 + yawExtra;
        setGroupOpacity(st.mainGroup, vis);

        st.leftComp.visible = sideFactor > 0.01 && wrapped < 0;
        st.rightComp.visible = sideFactor > 0.01 && wrapped > 0;
        setGroupOpacity(st.leftComp, vis * sideFactor);
        setGroupOpacity(st.rightComp, vis * sideFactor);
      });

      const ringVisible = q > 0.05 && ringWrap.getBoundingClientRect().bottom > 0;
      if (ringVisible) {
        if (!reduce) pulseTime += dt;
        orbitUniforms.time.value = pulseTime;
        ringRenderer.render(ringScene, ringCam);
      }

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
  }, [config]);

  const len = config.items.length;
  const prevItem = config.items[(activeIdx + len - 1) % len];
  const nextItem = config.items[(activeIdx + 1) % len];
  const [prevL1, prevL2] = splitNotes(prevItem.notes);
  const [nextL1, nextL2] = splitNotes(nextItem.notes);
  const labelFontSize = frameVars.small
    ? Math.max(12, 23 * frameVars.r)
    : Math.max(12, 22 * frameVars.r);

  const pt = (x: number, y: number) =>
    `${x * frameVars.r + frameVars.ox},${y * frameVars.r + frameVars.oy}`;
  const leftArcId = `${config.id}-arc-left`;
  const rightArcId = `${config.id}-arc-right`;
  const leftPath = frameVars.small
    ? `M${pt(440, 150)} Q${pt(530, 92)} ${pt(700, 84)}`
    : `M${pt(394, 352)} Q${pt(484, 288)} ${pt(612, 278)}`;
  const rightPath = frameVars.small
    ? `M${pt(745, 84)} Q${pt(905, 92)} ${pt(1010, 150)}`
    : `M${pt(892, 306)} Q${pt(1012, 310)} ${pt(1106, 398)}`;

  const rootStyle = {
    '--sp-bg': config.palette.bg,
    '--sp-bg-dim': config.palette.bgDim,
    '--sp-ink': config.palette.ink,
    '--sp-head': config.palette.head,
    '--sp-muted': config.palette.muted,
    '--sp-accent': config.palette.accent,
    '--sp-accent-text': config.palette.accentText,
    '--sp-outline': config.palette.outlineStroke,
    '--sp-display': config.displayFont,
    '--sp-logo': config.logoFont,
  } as React.CSSProperties;

  return (
    <div ref={rootRef} className="sp-root" id={`${config.id}-top`} style={rootStyle}>
      {showSplash && <canvas ref={splashRef} className="sp-splash" aria-hidden="true" />}

      {/* Fixed Navigation */}
      <header ref={headerRef} className="sp-nav" aria-label={config.brandAriaLabel}>
        <a href={`#${config.id}-top`} className="sp-logo sp-nav-child">
          {config.brandTop}
          <br />
          <span>{config.brandBottom}</span>
        </a>
        <nav className="sp-links sp-nav-child">
          {config.navLinks.map((link, i) => (
            <a key={link.href} href={link.href} className={i === 0 ? 'sp-active' : undefined}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="sp-tools sp-nav-child">
          <a href={config.navCtaHref} className="sp-cta-pill">
            {config.navCtaLabel}
          </a>
        </div>
      </header>

      {/* Section 1: Scroll-scrubbed Stage */}
      <section ref={filmSectionRef} className="sp-film" aria-label={`${config.brandTop} ${config.brandBottom} showcase`}>
        <div className="sp-film-stage">
          <div ref={filmMediaRef} className="sp-film-media">
            <img
              ref={imgPrimaryRef}
              src={config.images.primary}
              alt={config.images.primaryAlt}
              className="sp-film-img"
            />
            <img
              ref={imgSecondaryRef}
              src={config.images.secondary}
              alt={config.images.secondaryAlt}
              className="sp-film-img"
              style={{ opacity: 0 }}
            />
            <div
              className="sp-film-scrim"
              aria-hidden="true"
              style={{ background: config.palette.scrimCss }}
            />
          </div>

          <div ref={vortexRingRef} className="sp-vortex-ring" aria-hidden="true" />
          <div ref={outlineRef} className="sp-outline" aria-hidden="true">
            {config.outlineWord}
          </div>

          <div ref={headlineRef} className="sp-headline">
            <h1>
              <span>{config.headlineLine1}</span>
              <span className="sp-accent-line">{config.headlineLine2}</span>
            </h1>
            <div className="sp-spec">{config.specLine}</div>
          </div>

          <canvas ref={ribCanvasRef} className="sp-rib-canvas" aria-hidden="true" />
          <div ref={scrollCueRef} className="sp-scroll-cue">
            {config.scrollCue}
          </div>
        </div>
      </section>

      {/* Section 2: Dive & Circle Reveal + 3D Ring Carousel */}
      <div ref={ringWrapRef} className="sp-ringwrap" id={`${config.id}-showcase`}>
        <section
          ref={ringRef}
          className="sp-ring"
          aria-label={`${config.brandTop} ${config.brandBottom} carousel`}
          aria-roledescription="carousel"
        >
          <div className="sp-ring-backdrop" aria-hidden="true" />
          <canvas ref={ringCanvasRef} className="sp-ring-canvas" />

          <svg
            className="sp-curved-svg"
            style={{ opacity: labelOpacity }}
            aria-hidden="true"
          >
            <defs>
              <path id={leftArcId} d={leftPath} fill="none" />
              <path id={rightArcId} d={rightPath} fill="none" />
            </defs>
            <text className="sp-curved-text" fontSize={labelFontSize}>
              <textPath href={`#${leftArcId}`} startOffset="6%">
                <tspan dy="-12">{prevL1}</tspan>
                {prevL2 && (
                  <tspan x={44 * frameVars.r} dy="18">
                    {prevL2}
                  </tspan>
                )}
              </textPath>
            </text>
            <text className="sp-curved-text" fontSize={labelFontSize}>
              <textPath href={`#${rightArcId}`} startOffset="4%">
                <tspan dy="-10">{nextL1}</tspan>
                {nextL2 && (
                  <tspan x={40 * frameVars.r} dy="18">
                    {nextL2}
                  </tspan>
                )}
              </textPath>
            </text>
          </svg>

          <div ref={pagerRef} className="sp-pager" role="tablist" aria-label="Choose featured item">
            {config.items.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                aria-current={activeIdx === idx ? 'true' : undefined}
                aria-label={`${item.name} — ${item.notes}`}
                onClick={() => switchFnRef.current(idx)}
              >
                <span className="sp-dot" />
              </button>
            ))}
          </div>

          <a ref={ctaRef} href={config.stageCtaHref} className="sp-cta">
            {config.stageCtaLabel}
          </a>

          <div ref={ringHintRef} className="sp-ring-hint">
            Drag or click sides to rotate · {config.items[activeIdx].name}
          </div>
        </section>
      </div>
    </div>
  );
}

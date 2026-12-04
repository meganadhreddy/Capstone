import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';

export type HeroPillar = 'honey' | 'nutella' | 'chocolate';

const JAR_LOCAL = '/src/assets/images/hero_honey_jar_cutout.png';
const HAND_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061028_dd300bd1-4172-4809-abac-c1b9e7660381.png&w=1024&q=85';
const HERO_PLATE =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_060932_bb1e06e4-8bd5-45a0-b4a4-24854cffb528.png&w=2048&q=85';
const HERO_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261123_070127_46bf2fe6-4037-462d-aa6a-55d52b357a2d.mp4';
const SCENE_PLATE =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_060933_bddedf90-ba56-477b-9c32-901bc025bdb0.png&w=2048&q=85';

const NUTELLA_IMG = '/src/assets/images/product_hazelnut_spread_1796375800573.jpg';
const CHOCO_IMG = '/src/assets/images/product_dark_chocolate_1796375801944.jpg';
const HONEY_ALMOND_IMG = '/src/assets/images/product_honey_almond_choco_1796375802528.jpg';

const JAR_R = 680 / 592;
const HAND_R = 262 / 858;

function bez(a: number, b: number, c: number, d: number) {
  const cx = 3 * a,
    bx = 3 * (c - a) - cx,
    ax = 1 - cx - bx;
  const cy = 3 * b,
    by = 3 * (d - b) - cy,
    ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t;
  const Y = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0,
      hi = 1,
      t = x;
    for (let i = 0; i < 24; i++) {
      t = (lo + hi) / 2;
      if (X(t) < x) lo = t;
      else hi = t;
    }
    return Y(t);
  };
}

const EJ = bez(0.3, 0, 0.05, 1);
const EP = bez(0.3, 0, 0.15, 1);
const EF = bez(0.25, 0.1, 0.25, 1);
const EY = bez(0.5, 0, 0.1, 1);
const EI = bez(0.5, 0, 0, 1);

class Tween {
  v: number;
  a: { from: number; to: number; t0: number; d: number; dl: number; e: (x: number) => number } | null = null;
  constructor(v: number) {
    this.v = v;
  }
  get(now: number, rm: boolean) {
    const a = this.a;
    if (!a || rm) return this.v;
    const p = (now - a.t0 - a.dl) / a.d;
    if (p <= 0) return (this.v = a.from);
    if (p >= 1) {
      this.v = a.to;
      this.a = null;
      return this.v;
    }
    return (this.v = a.from + (a.to - a.from) * a.e(p));
  }
  set(to: number, d: number, rm: boolean, e = EP, dl = 0) {
    const now = performance.now();
    const from = this.get(now, rm);
    if (!d || rm) {
      this.v = to;
      this.a = null;
      return;
    }
    this.a = { from, to, t0: now, d, dl, e };
  }
}

async function cleanCutout(url: string, [cx, cy, cw, ch]: [number, number, number, number]): Promise<string> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    await img.decode();
    const cv = document.createElement('canvas');
    cv.width = cw;
    cv.height = ch;
    const g = cv.getContext('2d')!;
    g.drawImage(img, cx, cy, cw, ch, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch);
    const n = cw * ch;
    let a = new Uint8ClampedArray(n);
    for (let i = 0; i < n; i++) a[i] = d.data[i * 4 + 3];
    const nb = (arr: Uint8ClampedArray, i: number, x: number, y: number, fn: (v: number) => void) => {
      if (x > 0) fn(arr[i - 1]);
      if (x < cw - 1) fn(arr[i + 1]);
      if (y > 0) fn(arr[i - cw]);
      if (y < ch - 1) fn(arr[i + cw]);
    };
    for (let p = 0; p < 2; p++) {
      const o = a.slice();
      for (let y = 0, i = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++, i++) {
          let m = a[i];
          nb(a, i, x, y, (v) => {
            if (v < m) m = v;
          });
          o[i] = m;
        }
      }
      a = o;
    }
    const o = a.slice();
    for (let y = 0, i = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++, i++) {
        let sum = 4 * a[i],
          cnt = 4;
        nb(a, i, x, y, (v) => {
          sum += v;
          cnt++;
        });
        o[i] = sum / cnt;
      }
    }
    for (let i = 0; i < n; i++) d.data[i * 4 + 3] = o[i];
    g.putImageData(d, 0, 0);
    const blob = await new Promise<Blob | null>((r) => cv.toBlob(r, 'image/webp', 0.92));
    return blob ? URL.createObjectURL(blob) : url;
  } catch {
    return url;
  }
}

const PILLAR_CONTENT: Record<
  HeroPillar,
  {
    label: string;
    subtitle: string;
    ctaHeadline: [string, string];
    ctaLink: string;
    ctaText: string;
    chips: { cls: string; img?: string; title: string; sub: string }[];
    rows: { cls: string; img?: string; title: string; desc: string }[];
  }
> = {
  honey: {
    label: 'Raw Honey',
    subtitle: 'Wild Acacia & Forest Nectar',
    ctaHeadline: ['FROM THE HIVE,', 'STRAIGHT TO YOU.'],
    ctaLink: '/shop?category=pure-honey',
    ctaText: 'Shop Raw Honey',
    chips: [
      { cls: 'hiven-s1 hiven-tl', title: 'Wild Acacia', sub: 'Floral & light' },
      { cls: 'hiven-s1 hiven-tr', title: 'Lavender', sub: 'Calms and soothes' },
      { cls: 'hiven-s1 hiven-bl', title: 'Honeycomb', sub: 'Seals in the flavor' },
      { cls: 'hiven-s1 hiven-br', title: 'Bee Pollen', sub: 'Protein & Zinc' },
      { cls: 'hiven-s2 hiven-tl', title: 'Bee Resin', sub: 'Supports your defences' },
    ],
    rows: [
      {
        cls: 'hiven-s2 hiven-tr',
        title: 'Clean Energy',
        desc: 'Natural sugars give steady energy that lasts all through the day.',
      },
      {
        cls: 'hiven-s2 hiven-bl',
        title: 'Soothes Throat',
        desc: 'One warm spoonful coats and calms a dry, tired throat.',
      },
      {
        cls: 'hiven-s2 hiven-br',
        title: 'Raw & Unfiltered',
        desc: 'Never heated or filtered, so each enzyme and pollen grain is kept.',
      },
    ],
  },
  nutella: {
    label: 'Nutella & Spreads',
    subtitle: 'Roasted Hazelnut & Cocoa',
    ctaHeadline: ['ROASTED HAZELNUT,', 'SILKY CACAO.'],
    ctaLink: '/shop?category=nutella-chocolate-spreads',
    ctaText: 'Shop Spreads',
    chips: [
      { cls: '', img: NUTELLA_IMG, title: 'Whole Hazelnuts', sub: 'Slow-roasted crunch' },
      { cls: '', img: CHOCO_IMG, title: 'Fine Cacao', sub: 'Deep velvety cocoa' },
      { cls: 'hiven-s1 hiven-tl', title: 'Acacia Honey', sub: 'Natural nectar kiss' },
      { cls: 'hiven-s1 hiven-bl', title: 'Cocoa Butter', sub: 'Silky stone-ground melt' },
      { cls: '', img: HONEY_ALMOND_IMG, title: 'Madagascar Bean', sub: 'Warm vanilla aroma' },
    ],
    rows: [
      {
        cls: '',
        img: NUTELLA_IMG,
        title: 'Stone-Ground Velvet',
        desc: 'Slow-milled roasted hazelnuts & rich cocoa whipped into effortless spreadability.',
      },
      {
        cls: 'hiven-s2 hiven-tr',
        title: 'Curated & Artisanal',
        desc: 'Choose iconic Ferrero Nutella jars alongside our zero-palm-oil hazelnut reserve.',
      },
      {
        cls: 'hiven-s2 hiven-br',
        title: 'Zero Artificial Glaze',
        desc: 'Balanced with pure honey notes and real roasted nut butter.',
      },
    ],
  },
  chocolate: {
    label: 'Chocolates',
    subtitle: '70% Dark & Honey Almonds',
    ctaHeadline: ['SINGLE-ORIGIN CACAO,', 'GOLDEN HONEY.'],
    ctaLink: '/shop?category=dark-chocolates',
    ctaText: 'Shop Chocolates',
    chips: [
      { cls: '', img: CHOCO_IMG, title: '70% Grand Cru', sub: 'Single-origin Madagascar' },
      { cls: '', img: HONEY_ALMOND_IMG, title: 'Honey Almonds', sub: 'Caramelized roast' },
      { cls: 'hiven-s1 hiven-bl', title: 'Honeycomb Snap', sub: 'Crisp amber crunch' },
      { cls: '', img: NUTELLA_IMG, title: 'Gianduja Core', sub: 'Hazelnut praline silk' },
      { cls: 'hiven-s2 hiven-tl', title: 'Cacao Nibs', sub: 'Aromatic roasted finish' },
    ],
    rows: [
      {
        cls: '',
        img: CHOCO_IMG,
        title: '48-Hour Conched',
        desc: 'Refined in small granite batches for an unmistakable satin snap.',
      },
      {
        cls: '',
        img: HONEY_ALMOND_IMG,
        title: 'Honey-Glazed Nuts',
        desc: 'Kashmiri almonds & Goan cashews bathed in raw amber honey before enrobing.',
      },
      {
        cls: 'hiven-s2 hiven-br',
        title: 'Zero Refined Syrups',
        desc: 'Pure cocoa butter, whole roasted nuts, and delicate sea-salt contrast.',
      },
    ],
  },
};

export const HivenHeroStage: React.FC<{ onExploreClick: () => void }> = ({ onExploreClick }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const hframeRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLHeadingElement>(null);
  const ingrRef = useRef<HTMLElement>(null);
  const beneRef = useRef<HTMLElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const jarRef = useRef<HTMLImageElement>(null);
  const handRef = useRef<HTMLImageElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const leftCardRef = useRef<HTMLButtonElement>(null);
  const rightCardRef = useRef<HTMLButtonElement>(null);
  const altCenterRef = useRef<HTMLDivElement>(null);
  const vidARef = useRef<HTMLVideoElement>(null);
  const vidBRef = useRef<HTMLVideoElement>(null);
  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeStage, setActiveStage] = useState(0);
  const [pillar, setPillar] = useState<HeroPillar>('honey');
  const [handSrc, setHandSrc] = useState(HAND_URL);

  const pillarRef = useRef<HeroPillar>('honey');
  const goFnRef = useRef<(n: number, inst?: boolean) => void>(() => {});
  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0, px: 50, py: 45, active: false });

  useEffect(() => {
    pillarRef.current = pillar;
  }, [pillar]);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;

    const jx = new Tween(0),
      jy = new Tween(0),
      jw = new Tween(1);
    const heroC = new Tween(1),
      beneC = new Tween(0),
      handOut = new Tween(0),
      rowsC = new Tween(0),
      sceneC = new Tween(0),
      intro = new Tween(0);

    let st = 0;
    let vh = stageEl.clientHeight || window.innerHeight;
    let K: { x: number; y: number; w: number }[] = [];
    let W = 1;
    let hx0 = 0;
    let hw = 1;
    let handTop = 0;
    let timers: number[] = [];
    let rafId = 0;
    let disposed = false;

    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

    function layout() {
      if (!stageEl || !markRef.current || !rowsRef.current || !ctaRef.current || !jarRef.current || !handRef.current) return;
      const vw = stageEl.clientWidth || window.innerWidth;
      vh = stageEl.clientHeight || window.innerHeight;
      const port = vw / vh < 0.9;
      const s = Math.max(vw / 1440, vh / 900);
      const c = Math.min(vw / 1440, vh / 900);
      const fl = (vw - 1440 * s) / 2;
      const ft = (vh - 900 * s) / 2;
      const ul = (vw - 1440 * c) / 2;
      const ut = (vh - 900 * c) / 2;

      const F = (x: number, y: number, w: number) => ({ x: fl + x * s, y: ft + y * s, w: w * s });
      const U = (x: number, y: number, w: number) => ({ x: ul + x * c, y: ut + y * c, w: w * c });
      const setVar = (k: string, v: string) => root.style.setProperty(k, v);

      setVar('--s', `${s}px`);
      setVar('--c', `${c}px`);
      setVar('--fl', `${fl}px`);
      setVar('--ft', `${ft}px`);

      const nb = 24;
      const K0 = F(720, 490, 290);
      if (port) K0.w = Math.min(K0.w, 0.48 * vw);
      const K4 = F(720, 697, 183);

      let K1, K2, chip: number, cn: number, cs: number, pos: number[][];
      if (!port) {
        chip = Math.max(44, 116 * c);
        cn = Math.max(12, 21 * c);
        cs = Math.max(11, 17.5 * c);
        const kx = Math.max(c, (0.96 * vw) / 1440);
        const dy = Math.max(0, nb + 6 - (ut + 196 * c - chip / 2));
        const raw = [
          [230, 421],
          [454, 268],
          [720, 196],
          [988, 278],
          [1212, 439],
        ];
        pos = raw.map(([x, y]) => [vw / 2 + (x - 720) * kx, ut + y * c + dy]);
        K1 = U(720, 1012, 466);
        K1.y += dy;
        const w = 300 * c;
        hw = w * 3.05;
        hx0 = ul + 465 * c - 0.56 * hw;
        K2 = { x: hx0 + 0.63 * hw, y: ut + 640 * c, w };
        setVar('--rt', `${Math.max(48, 96 * c)}px`);
        setVar('--rh', `${Math.max(14, 25 * c)}px`);
        setVar('--rp', `${Math.max(11, 16.5 * c)}px`);
        setVar('--rg', `${Math.max(14, 40 * c)}px`);
        setVar('--rw', `${Math.max(200, 330 * c)}px`);
        Object.assign(rowsRef.current.style, {
          left: `${ul + 915 * c}px`,
          right: 'auto',
          top: '50%',
          transform: 'translateY(-44%)',
        });
        setVar('--th', `${Math.max(17, 34 * c)}px`);
        setVar('--tf', `${Math.max(12, 16 * c)}px`);
        setVar('--tb', `${Math.max(16, 30 * c)}px`);
        ctaRef.current.style.top = `${ut + 140 * c}px`;
      } else {
        chip = clamp(0.17 * vw, 58, 96);
        cn = clamp(0.034 * vw, 12, 17);
        cs = clamp(0.029 * vw, 11, 15);
        const top = Math.max(40, 0.05 * vh) + chip / 2 + 8;
        const row2 = top + chip + Math.max(84, 0.1 * vh);
        const o = 0.55 * chip;
        pos = [
          [0.25 * vw, row2 + o],
          [0.2 * vw, top + 0.35 * chip + o],
          [0.5 * vw, top + o],
          [0.8 * vw, top + 0.35 * chip + o],
          [0.75 * vw, row2 + o],
        ];
        const bottom = row2 + o + chip / 2 + 0.2 * chip + cn * 1.2 + cs * 2.6;
        const w1 = Math.min(0.72 * vw, 0.42 * vh);
        K1 = { x: vw / 2, y: Math.max(vh + 0.16 * w1 * JAR_R, bottom + 10 + w1 * JAR_R), w: w1 };
        const w = Math.min(0.4 * vw, 0.22 * vh);
        hw = 3.2 * w;
        hx0 = vw / 2 - 0.63 * hw;
        K2 = { x: vw / 2, y: 0.8 * vh, w };
        setVar('--rt', `${clamp(0.13 * vw, 48, 76)}px`);
        setVar('--rh', `${clamp(0.042 * vw, 15, 22)}px`);
        setVar('--rp', `${clamp(0.033 * vw, 12, 16)}px`);
        setVar('--rg', `${clamp(0.022 * vh, 12, 26)}px`);
        setVar('--rw', 'none');
        const side = `${Math.max(18, 0.06 * vw)}px`;
        Object.assign(rowsRef.current.style, {
          left: side,
          right: side,
          top: `${Math.max(44, 0.06 * vh) + 10}px`,
          transform: 'none',
        });
        setVar('--th', `${clamp(0.052 * vw, 16, 34)}px`);
        setVar('--tf', '14px');
        setVar('--tb', '20px');
        ctaRef.current.style.top = `${Math.max(64, 0.12 * vh)}px`;
      }

      setVar('--chip', `${chip}px`);
      setVar('--cn', `${cn}px`);
      setVar('--cs', `${cs}px`);
      chipRefs.current.forEach((el, i) => {
        if (el && pos[i]) {
          el.style.left = `${pos[i][0]}px`;
          el.style.top = `${pos[i][1]}px`;
        }
      });

      handTop = K2.y + 0.13 * (K2.w * JAR_R) - 0.3 * (hw * HAND_R);
      handRef.current.style.width = `${hw}px`;
      K = [K0, K1, K2, K4];
      W = Math.max(...K.map((k) => k.w));
      jarRef.current.style.width = `${W}px`;

      const target = port ? 0.9 * vw : Math.min(960 * s, 0.9 * vw);
      markRef.current.style.fontSize = '100px';
      const range = document.createRange();
      range.selectNodeContents(markRef.current);
      const w100 = range.getBoundingClientRect().width || 1;
      const fs = (100 * target) / w100;
      markRef.current.style.fontSize = `${fs}px`;
      const jarH = K0.w * JAR_R;
      const jarTop = K0.y - jarH;
      const capC = jarTop + 0.25 * jarH;
      let topPos = capC - 0.554 * fs;
      if (topPos + 0.2 * fs < nb + 12) topPos = nb + 12 - 0.2 * fs;
      markRef.current.style.top = `${topPos}px`;
    }

    let curVid = vidARef.current;
    let othVid = vidBRef.current;
    let fading = false;

    function loopVideos(h: number) {
      if (RM || !curVid || !othVid || pillarRef.current !== 'honey') return;
      const hidden = st !== 0 && h < 0.01;
      if (hidden) {
        curVid.pause();
        othVid.pause();
        return;
      }
      if (curVid.paused && !fading && curVid.style.opacity === '1') {
        curVid.play().catch(() => {});
      }
      if (!fading && curVid.duration && curVid.duration - curVid.currentTime < 0.6) {
        fading = true;
        othVid.currentTime = 0;
        othVid.style.zIndex = '2';
        curVid.style.zIndex = '1';
        othVid.play().then(() => { othVid!.style.opacity = '1'; }).catch(() => {});
        window.setTimeout(() => {
          if (!curVid || !othVid) return;
          curVid.pause();
          curVid.style.opacity = '0';
          curVid.style.zIndex = '1';
          const tmp = curVid;
          curVid = othVid;
          othVid = tmp;
          fading = false;
        }, 600);
      }
    }

    function render(now: number) {
      if (disposed) return;

      // Smoothly damp cursor coordinates in [-1, 1]
      const ptr = pointerRef.current;
      const dampFactor = RM ? 1 : 0.09;
      ptr.cx += (ptr.tx - ptr.cx) * dampFactor;
      ptr.cy += (ptr.ty - ptr.cy) * dampFactor;
      const cx = RM ? 0 : ptr.cx;
      const cy = RM ? 0 : ptr.cy;

      const off = intro.get(now, RM);
      const x = jx.get(now, RM);
      const y = jy.get(now, RM);
      const w = jw.get(now, RM);

      const h = heroC.get(now, RM);
      const b = beneC.get(now, RM);
      const ho = handOut.get(now, RM);
      const rw = rowsC.get(now, RM);
      const sc = sceneC.get(now, RM);

      if (jarRef.current) {
        const px = cx * (st === 0 ? 15 : 9);
        const py = cy * (st === 0 ? 11 : 7);
        const rotY = cx * 7.5;
        const rotX = -cy * 5;
        jarRef.current.style.transform = `perspective(1200px) translate3d(${x - W / 2 + px}px,${y - W * JAR_R + off + py}px,0) scale(${w / W}) rotateY(${rotY}deg) rotateX(${rotX}deg)`;
      }

      if (altCenterRef.current) {
        const rotY = cx * 8;
        const rotX = -cy * 6;
        altCenterRef.current.style.transform = `perspective(1200px) translate3d(${cx * 14}px,${cy * 10}px,0) rotateY(${rotY}deg) rotateX(${rotX}deg)`;
      }

      if (markRef.current) {
        markRef.current.style.transform = `translate3d(${-cx * 18}px,${-cy * 9}px,0)`;
      }

      if (heroRef.current && hframeRef.current) {
        heroRef.current.style.opacity = String(h);
        hframeRef.current.style.transform = `translate3d(${-cx * 10}px,${off - cy * 6}px,0) scale(${1 + (1 - h) * 0.06})`;
        heroRef.current.style.visibility = h < 0.005 ? 'hidden' : 'visible';
      }

      if (spotlightRef.current) {
        spotlightRef.current.style.background = `radial-gradient(520px circle at ${ptr.px}% ${ptr.py}%, rgba(199, 154, 103, ${ptr.active ? 0.24 : 0.1}), transparent 68%)`;
      }

      if (leftCardRef.current) {
        leftCardRef.current.style.transform = `perspective(900px) translate3d(${-cx * 12}px,${-cy * 8}px,0) rotateY(${cx * 6 + 4}deg) rotateX(${-cy * 5}deg)`;
      }
      if (rightCardRef.current) {
        rightCardRef.current.style.transform = `perspective(900px) translate3d(${-cx * 12}px,${-cy * 8}px,0) rotateY(${cx * 6 - 4}deg) rotateX(${-cy * 5}deg)`;
      }

      chipRefs.current.forEach((el, idx) => {
        if (!el) return;
        const depth = ((idx % 3) + 1) * 5;
        el.style.marginLeft = `${cx * depth}px`;
        el.style.marginTop = `${cy * depth * 0.7}px`;
      });

      if (beneRef.current) beneRef.current.style.transform = `translateY(${(1 - b) * 100}%)`;
      if (handRef.current) {
        handRef.current.style.transform = `translate3d(${hx0 - ho * (hx0 + 1.05 * hw) + cx * 8}px,${handTop + (1 - b) * vh + cy * 5}px,0)`;
      }
      if (rowsRef.current) rowsRef.current.style.opacity = String(rw);
      if (sceneRef.current) sceneRef.current.style.transform = `translateY(${(1 - sc) * 100}%)`;

      loopVideos(h);
      rafId = requestAnimationFrame(render);
    }

    function go(n: number, inst = false) {
      n = clamp(n, 0, 3);
      const f = st;
      st = n;
      setActiveStage(n);
      timers.forEach(clearTimeout);
      timers = [];
      const D = (d: number) => (inst ? 0 : d);
      const k = K[n];
      if (!k) return;

      if (n === 3 && f === 2) {
        jx.set(k.x, D(700), RM, EJ);
        jy.set(k.y, D(1600), RM, EY);
        jw.set(k.w, D(1600), RM, EJ);
      } else {
        jx.set(k.x, D(1150), RM, EJ);
        jy.set(k.y, D(1150), RM, EJ);
        jw.set(k.w, D(1150), RM, EJ);
      }

      heroC.set(n ? 0 : 1, D(700), RM, EP);
      beneC.set(n >= 2 ? 1 : 0, D(650), RM, EP);
      handOut.set(n === 3 ? 1 : 0, D(n === 3 ? 600 : 650), RM, EP, D(n === 2 && f === 3 ? 150 : 0));
      rowsC.set(n === 2 ? 1 : 0, D(n === 2 ? 500 : n === 3 ? 400 : 300), RM, EF, D(n === 2 && f === 3 ? 300 : 0));
      sceneC.set(n === 3 ? 1 : 0, D(650), RM, EP, D(n === 3 ? 350 : 0));

      const fwd = n > f;
      const cls: [HTMLElement | null, number, number][] = [
        [ingrRef.current, 1, fwd ? 900 : 500],
        [beneRef.current, 2, fwd ? 500 : 300],
        [sceneRef.current, 3, 1200],
      ];
      cls.forEach(([el, id, delay]) => {
        if (!el) return;
        if (n !== id) el.classList.remove('on');
        else if (inst || RM || el.classList.contains('on')) el.classList.add('on');
        else timers.push(window.setTimeout(() => el.classList.add('on'), delay));
      });
    }

    goFnRef.current = go;

    const onResize = () => {
      layout();
      const k = K[st];
      if (!k) return;
      jx.set(k.x, 0, true);
      jy.set(k.y, 0, true);
      jw.set(k.w, 0, true);
      heroC.set(st ? 0 : 1, 0, true);
      beneC.set(st >= 2 ? 1 : 0, 0, true);
      handOut.set(st === 3 ? 1 : 0, 0, true);
      rowsC.set(st === 2 ? 1 : 0, 0, true);
      sceneC.set(st === 3 ? 1 : 0, 0, true);
    };

    window.addEventListener('resize', onResize);

    layout();
    go(0, true);
    if (!RM) {
      intro.v = 0.22 * vh;
      intro.set(0, 1400, false, EI);
    }
    rafId = requestAnimationFrame(render);

    if (!RM && vidARef.current) {
      vidARef.current.play().then(() => {
        if (vidARef.current) vidARef.current.style.opacity = '1';
      }).catch(() => {});
    }

    cleanCutout(HAND_URL, [0, 240, 858, 262]).then((hu) => {
      if (!disposed) setHandSrc(hu);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      timers.forEach(clearTimeout);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    pointerRef.current.tx = Math.max(-1, Math.min(1, (rx - 0.5) * 2));
    pointerRef.current.ty = Math.max(-1, Math.min(1, (ry - 0.5) * 2));
    pointerRef.current.px = rx * 100;
    pointerRef.current.py = ry * 100;
    pointerRef.current.active = true;
  };

  const handleStagePointerLeave = () => {
    pointerRef.current.tx = 0;
    pointerRef.current.ty = 0;
    pointerRef.current.active = false;
  };

  const activeData = PILLAR_CONTENT[pillar];
  const stageLabels =
    pillar === 'honey'
      ? ['Essence', 'Botanicals', 'Benefits', 'Craft']
      : ['Essence', 'Notes', 'Craft', 'Reserve'];

  return (
    <section
      ref={stageRef}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={handleStagePointerLeave}
      className="hiven-stage"
      aria-label="HIVEN Cinematic Showcase"
    >
      {/* Layer 1: Hero */}
      <section className="hiven-layer hiven-hero" ref={heroRef}>
        <div className="hiven-frame" ref={hframeRef}>
          {pillar === 'honey' ? (
            <>
              <img className="hiven-plate hiven-himg" alt="" draggable={false} src={HERO_PLATE} />
              <video className="hiven-himg hiven-hvid" ref={vidARef} muted playsInline preload="auto" src={HERO_VIDEO} />
              <video className="hiven-himg hiven-hvid" ref={vidBRef} muted playsInline preload="auto" src={HERO_VIDEO} />
            </>
          ) : (
            <div
              className="w-full h-full"
              style={{
                background:
                  pillar === 'nutella'
                    ? 'radial-gradient(circle at 50% 42%, #FBF4E9 0%, #EEDEC8 58%, #DFC5A5 100%)'
                    : 'radial-gradient(circle at 50% 42%, #F9F0E3 0%, #EAD6BC 58%, #D6B892 100%)',
              }}
            />
          )}
        </div>

        <h1 className="hiven-mark" ref={markRef}>
          HIVEN
        </h1>

        {/* Cursor-reactive golden ambient spotlight */}
        <div ref={spotlightRef} className="pointer-events-none absolute inset-0 z-[2] transition-opacity duration-300" />

        {/* Nutella & Chocolate Floating Companion Visuals around the Hero Honey Jar */}
        {activeStage === 0 && (
          <>
            <button
              ref={leftCardRef}
              type="button"
              onClick={() => setPillar(pillar === 'nutella' ? 'honey' : 'nutella')}
              data-cursor="tilt"
              className="hidden lg:flex flex-col items-start gap-2.5 absolute left-8 xl:left-14 bottom-24 z-[8] w-56 p-3 rounded-2xl bg-[#FAF4EC]/92 border border-[#2A2118]/15 shadow-xl text-left hover:border-[#C79A67] transition-colors cursor-pointer"
            >
              <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#F2E6D3]">
                <img
                  src={pillar === 'nutella' ? '/src/assets/images/hero_honey_jar_studio.jpg' : NUTELLA_IMG}
                  alt={pillar === 'nutella' ? 'HIVEN Hero Honey Jar' : 'Hazelnut & Cocoa Nutella Spread'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-full flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A5F33] font-medium">
                    {pillar === 'nutella' ? 'Return to Jar' : 'Pantry Icon'}
                  </p>
                  <p className="font-serif-display text-sm font-medium text-[#2A2118]">
                    {pillar === 'nutella' ? 'HIVEN Raw Honey' : 'Nutella & Spreads'}
                  </p>
                </div>
                <span className="text-xs text-[#8A5F33]">→</span>
              </div>
            </button>

            <button
              ref={rightCardRef}
              type="button"
              onClick={() => setPillar(pillar === 'chocolate' ? 'honey' : 'chocolate')}
              data-cursor="tilt"
              className="hidden lg:flex flex-col items-start gap-2.5 absolute right-8 xl:right-14 bottom-24 z-[8] w-56 p-3 rounded-2xl bg-[#FAF4EC]/92 border border-[#2A2118]/15 shadow-xl text-left hover:border-[#C79A67] transition-colors cursor-pointer"
            >
              <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#F2E6D3]">
                <img
                  src={pillar === 'chocolate' ? '/src/assets/images/hero_honey_jar_studio.jpg' : CHOCO_IMG}
                  alt={pillar === 'chocolate' ? 'HIVEN Hero Honey Jar' : '70% Artisan Dark Chocolate'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-full flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A5F33] font-medium">
                    {pillar === 'chocolate' ? 'Return to Jar' : 'Chocolaterie'}
                  </p>
                  <p className="font-serif-display text-sm font-medium text-[#2A2118]">
                    {pillar === 'chocolate' ? 'HIVEN Raw Honey' : '70% Cacao & Nuts'}
                  </p>
                </div>
                <span className="text-xs text-[#8A5F33]">→</span>
              </div>
            </button>
          </>
        )}

        {/* Centerpiece visual when viewing Nutella or Chocolate hero mode */}
        {pillar !== 'honey' && (
          <div className="absolute inset-0 z-[5] pointer-events-none flex items-center justify-center px-4">
            <div
              ref={altCenterRef}
              className="relative mt-10 w-[280px] sm:w-[360px] md:w-[400px] aspect-[4/3] rounded-3xl overflow-hidden border-2 border-[#C79A67]/50 shadow-[0_28px_60px_rgba(42,33,24,0.28)] bg-[#2B1F14]"
            >
              <img
                src={pillar === 'nutella' ? NUTELLA_IMG : CHOCO_IMG}
                alt={activeData.label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#2B1F14]/90 via-[#2B1F14]/45 to-transparent text-[#FAF4EC]">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#C79A67]">HIVEN Reserve</p>
                <p className="font-serif-display text-lg sm:text-xl">{activeData.subtitle}</p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Layer 2: Ingredients / Notes */}
      <section className="hiven-layer hiven-ingr" ref={ingrRef}>
        {activeData.chips.map((chip, idx) => (
          <div
            key={`${pillar}-${chip.title}`}
            className="hiven-chip"
            ref={(el) => {
              chipRefs.current[idx] = el;
            }}
          >
            <div className="w">
              <div className="hiven-ring overflow-hidden">
                {chip.img ? (
                  <img src={chip.img} alt={chip.title} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <i className={chip.cls} />
                )}
              </div>
              <b>{chip.title}</b>
              <span>{chip.sub}</span>
            </div>
          </div>
        ))}
      </section>

      {/* Layer 3: Benefits / Craft */}
      <section className="hiven-layer hiven-bene" ref={beneRef}>
        <div className="hiven-rows" ref={rowsRef}>
          {activeData.rows.map((row) => (
            <div key={`${pillar}-${row.title}`} className="hiven-row">
              <div className="hiven-th overflow-hidden">
                {row.img ? (
                  <img src={row.img} alt={row.title} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <i className={row.cls} />
                )}
              </div>
              <div>
                <h3>{row.title}</h3>
                <p>{row.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Layer 4: Dark Scene */}
      <section className="hiven-layer hiven-scene" ref={sceneRef}>
        <div className="hiven-frame">
          <img className="hiven-simg" alt="" draggable={false} src={SCENE_PLATE} />
        </div>
        <div className="hiven-cta" ref={ctaRef}>
          <h2>
            {activeData.ctaHeadline[0]}
            <br />
            {activeData.ctaHeadline[1]}
          </h2>
          <div className="hiven-cta-actions">
            <Link
              to={activeData.ctaLink}
              className="border border-[#F6EEE2]/70 rounded-full px-7 py-2.5 text-sm tracking-wider text-[#F6EEE2] hover:bg-[#F6EEE2] hover:text-[#2B1F14] transition-colors"
            >
              {activeData.ctaText}
            </Link>
          </div>
        </div>
      </section>

      {/* Original Hero Honey Jar + Hand (shown in Honey mode) */}
      <img
        ref={jarRef}
        src={JAR_LOCAL}
        className={`hiven-jar transition-opacity duration-500 ${pillar === 'honey' ? 'opacity-100' : 'opacity-0'}`}
        alt="HIVEN Raw Honey jar"
        draggable={false}
      />
      <img
        ref={handRef}
        src={handSrc}
        className={`hiven-hand transition-opacity duration-500 ${pillar === 'honey' ? 'opacity-100' : 'opacity-0'}`}
        alt=""
        draggable={false}
      />

      {/* Interactive Signature Pillar + Chapter Stepper Dock */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 max-w-[96vw] flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 rounded-full bg-[#FAF4EC]/95 border border-[#2A2118]/15 shadow-lg">
        {/* Pillar switcher: Honey | Nutella | Chocolate */}
        <div className="flex items-center gap-0.5 p-0.5 rounded-full bg-[#F2E6D3] border border-[#2A2118]/10">
          {(
            [
              { id: 'honey', label: 'Honey' },
              { id: 'nutella', label: 'Nutella' },
              { id: 'chocolate', label: 'Chocolate' },
            ] as { id: HeroPillar; label: string }[]
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPillar(p.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                pillar === p.id ? 'bg-[#C79A67] text-[#2A2118] font-semibold' : 'text-[#5E4E3E] hover:text-[#2A2118]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <span className="hidden sm:inline-block h-4 w-[1px] bg-[#2A2118]/15" />

        <button
          type="button"
          onClick={() => goFnRef.current(Math.max(0, activeStage - 1))}
          disabled={activeStage === 0}
          className="p-1.5 rounded-full text-[#2A2118] hover:bg-[#F2E6D3] disabled:opacity-30 cursor-pointer"
          aria-label="Previous chapter"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1">
          {stageLabels.map((lbl, idx) => (
            <button
              key={lbl}
              type="button"
              onClick={() => goFnRef.current(idx)}
              className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeStage === idx ? 'bg-[#2B1F14] text-[#FAF4EC]' : 'text-[#2A2118] hover:bg-[#F2E6D3]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => goFnRef.current(Math.min(3, activeStage + 1))}
          disabled={activeStage === 3}
          className="p-1.5 rounded-full text-[#2A2118] hover:bg-[#F2E6D3] disabled:opacity-30 cursor-pointer"
          aria-label="Next chapter"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <span className="hidden sm:inline-block h-4 w-[1px] bg-[#2A2118]/15" />

        <button
          type="button"
          onClick={onExploreClick}
          className="px-3.5 py-1 rounded-full bg-[#2B1F14] text-[#FAF4EC] text-xs font-medium hover:bg-[#3d2d1d] transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
        >
          <span>Shop 3D</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};

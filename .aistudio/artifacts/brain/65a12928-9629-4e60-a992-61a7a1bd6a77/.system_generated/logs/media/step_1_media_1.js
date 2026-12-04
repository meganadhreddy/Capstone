(() => {
'use strict';
const $ = id => document.getElementById(id);
const stage = $('stage'), nav = $('nav'), hero = $('hero'), hframe = $('hframe'), mark = $('mark'),
  ingrEl = $('ingr'), beneEl = $('bene'), rowsEl = $('rows'), sceneEl = $('scene'), cta = $('cta'),
  jarEl = $('jar'), handEl = $('hand'), vidA = $('vidA'), vidB = $('vidB');
const root = document.documentElement;
const chips = [...document.querySelectorAll('.chip')];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const JAR_URL = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061027_50e61758-34cf-4e20-b115-380d40ae9a87.png&w=1024&q=85';
const HAND_URL = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061028_dd300bd1-4172-4809-abac-c1b9e7660381.png&w=1024&q=85';
const JAR_R = 680 / 592, HAND_R = 262 / 858;

/* ---------- easing + tweens ---------- */
function bez(a, b, c, d) {
  const cx = 3 * a, bx = 3 * (c - a) - cx, ax = 1 - cx - bx;
  const cy = 3 * b, by = 3 * (d - b) - cy, ay = 1 - cy - by;
  const X = t => ((ax * t + bx) * t + cx) * t, Y = t => ((ay * t + by) * t + cy) * t;
  return x => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; X(t) < x ? lo = t : hi = t; }
    return Y(t);
  };
}
const EJ = bez(.3, 0, .05, 1), EP = bez(.3, 0, .15, 1), EF = bez(.25, .1, .25, 1),
  EY = bez(.5, 0, .1, 1), EI = bez(.5, 0, 0, 1);

class T {
  constructor(v) { this.v = v; this.a = null; }
  get(now) {
    const a = this.a; if (!a) return this.v;
    const p = (now - a.t0 - a.dl) / a.d;
    if (p <= 0) return (this.v = a.from);
    if (p >= 1) { this.v = a.to; this.a = null; return this.v; }
    return (this.v = a.from + (a.to - a.from) * a.e(p));
  }
  set(to, d, e = EP, dl = 0) {
    const now = performance.now(), from = this.get(now);
    if (!d || RM) { this.v = to; this.a = null; return; }
    this.a = { from, to, t0: now, d, dl, e };
  }
}
const jx = new T(0), jy = new T(0), jw = new T(1);
const heroC = new T(1), beneC = new T(0), handOut = new T(0), rowsC = new T(0), sceneC = new T(0), intro = new T(0);

/* ---------- state / layout ---------- */
let st = 0, vw, vh, s, c, fl, ft, ul, ut, port, K, W = 1, hx0 = 0, hw = 1, handTop = 0, timers = [];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function layout() {
  vw = innerWidth; vh = stage.clientHeight; port = vw / vh < .9;
  s = Math.max(vw / 1440, vh / 900); c = Math.min(vw / 1440, vh / 900);
  fl = (vw - 1440 * s) / 2; ft = (vh - 900 * s) / 2; ul = (vw - 1440 * c) / 2; ut = (vh - 900 * c) / 2;
  const F = (x, y, w) => ({ x: fl + x * s, y: ft + y * s, w: w * s });
  const U = (x, y, w) => ({ x: ul + x * c, y: ut + y * c, w: w * c });
  const set = (k, v) => root.style.setProperty(k, v);
  set('--s', s + 'px'); set('--c', c + 'px'); set('--fl', fl + 'px'); set('--ft', ft + 'px');
  const nb = nav.getBoundingClientRect().bottom;

  const K0 = F(720, 490, 290); if (port) K0.w = Math.min(K0.w, .48 * vw);
  const K4 = F(720, 697, 183);
  let K1, K2, chip, cn, cs, pos;

  if (!port) {
    chip = Math.max(44, 116 * c); cn = Math.max(12, 21 * c); cs = Math.max(11, 17.5 * c);
    const kx = Math.max(c, .96 * vw / 1440);
    const dy = Math.max(0, nb + 6 - (ut + 196 * c - chip / 2));
    const raw = [[230, 421], [454, 268], [720, 196], [988, 278], [1212, 439]];
    pos = raw.map(([x, y]) => [vw / 2 + (x - 720) * kx, ut + y * c + dy]);
    K1 = U(720, 1012, 466); K1.y += dy;
    const w = 300 * c; hw = w * 3.05; hx0 = ul + 465 * c - .56 * hw;
    K2 = { x: hx0 + .63 * hw, y: ut + 640 * c, w };
    set('--rt', Math.max(48, 96 * c) + 'px'); set('--rh', Math.max(14, 25 * c) + 'px');
    set('--rp', Math.max(11, 16.5 * c) + 'px'); set('--rg', Math.max(14, 40 * c) + 'px');
    set('--rw', Math.max(200, 330 * c) + 'px');
    Object.assign(rowsEl.style, { left: ul + 915 * c + 'px', right: 'auto', top: '50%', transform: 'translateY(-44%)' });
    set('--th', Math.max(17, 34 * c) + 'px'); set('--tf', Math.max(12, 16 * c) + 'px'); set('--tb', Math.max(16, 30 * c) + 'px');
    cta.style.top = ut + 150 * c + 'px';
  } else {
    chip = clamp(.17 * vw, 58, 96); cn = clamp(.034 * vw, 12, 17); cs = clamp(.029 * vw, 11, 15);
    const top = Math.max(64, .06 * vh) + chip / 2 + 8, row2 = top + chip + Math.max(84, .10 * vh), o = .55 * chip;
    pos = [[.25 * vw, row2 + o], [.20 * vw, top + .35 * chip + o], [.5 * vw, top + o], [.8 * vw, top + .35 * chip + o], [.75 * vw, row2 + o]];
    const bottom = row2 + o + chip / 2 + .2 * chip + cn * 1.2 + cs * 2.6;
    const w1 = Math.min(.72 * vw, .42 * vh);
    K1 = { x: vw / 2, y: Math.max(vh + .16 * w1 * JAR_R, bottom + 10 + w1 * JAR_R), w: w1 };
    const w = Math.min(.40 * vw, .22 * vh); hw = 3.2 * w; hx0 = vw / 2 - .63 * hw;
    K2 = { x: vw / 2, y: .8 * vh, w };
    set('--rt', clamp(.13 * vw, 48, 76) + 'px'); set('--rh', clamp(.042 * vw, 15, 22) + 'px');
    set('--rp', clamp(.033 * vw, 12, 16) + 'px'); set('--rg', clamp(.022 * vh, 12, 26) + 'px'); set('--rw', 'none');
    const side = Math.max(18, .06 * vw) + 'px';
    Object.assign(rowsEl.style, { left: side, right: side, top: Math.max(64, .07 * vh) + 10 + 'px', transform: 'none' });
    set('--th', clamp(.052 * vw, 16, 34) + 'px'); set('--tf', '14px'); set('--tb', '20px');
    cta.style.top = Math.max(84, .13 * vh) + 'px';
  }
  set('--chip', chip + 'px'); set('--cn', cn + 'px'); set('--cs', cs + 'px');
  chips.forEach((el, i) => { el.style.left = pos[i][0] + 'px'; el.style.top = pos[i][1] + 'px'; });

  handTop = K2.y + .13 * (K2.w * JAR_R) - .30 * (hw * HAND_R);
  handEl.style.width = hw + 'px';
  K = [K0, K1, K2, K4];
  W = Math.max(...K.map(k => k.w)); jarEl.style.width = W + 'px';

  /* wordmark */
  const target = port ? .9 * vw : Math.min(960 * s, .9 * vw);
  mark.style.fontSize = '100px';
  const r = document.createRange(); r.selectNodeContents(mark);
  const w100 = r.getBoundingClientRect().width || 1;
  const fs = 100 * target / w100; mark.style.fontSize = fs + 'px';
  const jarH = K0.w * JAR_R, jarTop = K0.y - jarH;
  const capC = jarTop + .25 * jarH;
  let top = capC - .554 * fs;
  if (top + .2 * fs < nb + 12) top = nb + 12 - .2 * fs;
  mark.style.top = top + 'px';
}

/* ---------- render ---------- */
function render(now) {
  const off = intro.get(now), x = jx.get(now), y = jy.get(now), w = jw.get(now);
  jarEl.style.transform = `translate3d(${x - W / 2}px,${y - W * JAR_R + off}px,0) scale(${w / W})`;
  const h = heroC.get(now), b = beneC.get(now), ho = handOut.get(now), rw = rowsC.get(now), sc = sceneC.get(now);
  hero.style.opacity = h;
  hframe.style.transform = `translateY(${off}px) scale(${1 + (1 - h) * .06})`;
  hero.style.visibility = h < .005 ? 'hidden' : 'visible';
  beneEl.style.transform = `translateY(${(1 - b) * 100}%)`;
  handEl.style.transform = `translate3d(${hx0 - ho * (hx0 + 1.05 * hw)}px,${handTop + (1 - b) * vh}px,0)`;
  rowsEl.style.opacity = rw;
  sceneEl.style.transform = `translateY(${(1 - sc) * 100}%)`;
  nav.classList.toggle('light', sc > .96);
  loopVideos(h);
  requestAnimationFrame(render);
}

/* ---------- state machine ---------- */
function go(n, inst) {
  n = clamp(n, 0, 3); const f = st; st = n;
  timers.forEach(clearTimeout); timers = [];
  const D = d => inst ? 0 : d, k = K[n];
  if (n === 3 && f === 2) {
    jx.set(k.x, D(700), EJ); jy.set(k.y, D(1600), EY); jw.set(k.w, D(1600), EJ);
  } else { jx.set(k.x, D(1150), EJ); jy.set(k.y, D(1150), EJ); jw.set(k.w, D(1150), EJ); }
  heroC.set(n ? 0 : 1, D(700), EP);
  beneC.set(n >= 2 ? 1 : 0, D(650), EP);
  handOut.set(n === 3 ? 1 : 0, D(n === 3 ? 600 : 650), EP, D(n === 2 && f === 3 ? 150 : 0));
  rowsC.set(n === 2 ? 1 : 0, D(n === 2 ? 500 : n === 3 ? 400 : 300), EF, D(n === 2 && f === 3 ? 300 : 0));
  sceneC.set(n === 3 ? 1 : 0, D(650), EP, D(n === 3 ? 350 : 0));
  const fwd = n > f;
  const cls = [[ingrEl, 1, fwd ? 1000 : 600], [beneEl, 2, fwd ? 550 : 350], [sceneEl, 3, 1350]];
  cls.forEach(([el, id, delay]) => {
    if (n !== id) el.classList.remove('on');
    else if (inst || RM || el.classList.contains('on')) el.classList.add('on');
    else timers.push(setTimeout(() => el.classList.add('on'), delay));
  });
}

/* ---------- input ---------- */
let locked = false, lastW = 0, lastD = 0, acc = 0;
function step(dir) {
  if (locked) return; const n = clamp(st + dir, 0, 3); if (n === st) return;
  locked = true; setTimeout(() => locked = false, 1000); go(n);
}
addEventListener('wheel', e => {
  e.preventDefault(); const now = performance.now(), d = e.deltaY;
  if (now - lastW > 160 || Math.abs(d) > Math.abs(lastD) * 1.6 + 4) acc = 0;
  lastW = now; lastD = d;
  if (locked) return;
  acc += d;
  if (Math.abs(acc) > 24) { step(Math.sign(acc)); acc = 0; }
}, { passive: false });
let ty = null;
addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchmove', e => {
  e.preventDefault(); if (ty === null) return;
  const d = ty - e.touches[0].clientY;
  if (Math.abs(d) > 40) { ty = null; step(Math.sign(d)); }
}, { passive: false });
addEventListener('keydown', e => {
  const k = e.key;
  if (k === 'ArrowDown' || k === 'PageDown' || k === ' ') { e.preventDefault(); step(1); }
  else if (k === 'ArrowUp' || k === 'PageUp') { e.preventDefault(); step(-1); }
  else if (k === 'Home') { e.preventDefault(); go(0); }
  else if (k === 'End') { e.preventDefault(); go(3); }
});
document.querySelectorAll('[data-go]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); locked = true; setTimeout(() => locked = false, 1000); go(+a.dataset.go);
}));
addEventListener('resize', () => {
  layout(); const k = K[st];
  [jx, jy, jw].forEach((t, i) => t.set([k.x, k.y, k.w][i], 0));
  heroC.set(st ? 0 : 1, 0); beneC.set(st >= 2 ? 1 : 0, 0); handOut.set(st === 3 ? 1 : 0, 0);
  rowsC.set(st === 2 ? 1 : 0, 0); sceneC.set(st === 3 ? 1 : 0, 0);
});

/* ---------- hero water loop ---------- */
let cur = vidA, oth = vidB, fading = false;
function startVid() {
  if (RM) return;
  vidA.play().then(() => { vidA.style.opacity = 1; }).catch(() => {});
}
function loopVideos(h) {
  if (RM) return;
  const hidden = st !== 0 && h < .01;
  if (hidden) { vidA.pause(); vidB.pause(); return; }
  if (cur.paused && !fading && cur.style.opacity === '1') cur.play().catch(() => {});
  if (!fading && cur.duration && cur.duration - cur.currentTime < .6) {
    fading = true;
    oth.currentTime = 0; oth.style.zIndex = 2; cur.style.zIndex = 1;
    oth.play().then(() => { oth.style.opacity = 1; }).catch(() => {});
    setTimeout(() => {
      cur.pause(); cur.style.opacity = 0; cur.style.zIndex = 1;
      [cur, oth] = [oth, cur]; fading = false;
    }, 600);
  }
}

/* ---------- cutout clean-up ---------- */
async function clean(url, [cx, cy, cw, ch]) {
  try {
    const img = new Image(); img.crossOrigin = 'anonymous'; img.src = url; await img.decode();
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d'); g.drawImage(img, cx, cy, cw, ch, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch), n = cw * ch; let a = new Uint8ClampedArray(n);
    for (let i = 0; i < n; i++) a[i] = d.data[i * 4 + 3];
    const nb = (arr, i, x, y, fn) => {
      if (x > 0) fn(arr[i - 1]); if (x < cw - 1) fn(arr[i + 1]);
      if (y > 0) fn(arr[i - cw]); if (y < ch - 1) fn(arr[i + cw]);
    };
    for (let p = 0; p < 2; p++) {
      const o = a.slice();
      for (let y = 0, i = 0; y < ch; y++) for (let x = 0; x < cw; x++, i++) {
        let m = a[i]; nb(a, i, x, y, v => { if (v < m) m = v; }); o[i] = m;
      }
      a = o;
    }
    const o = a.slice();
    for (let y = 0, i = 0; y < ch; y++) for (let x = 0; x < cw; x++, i++) {
      let sum = 4 * a[i], cnt = 4; nb(a, i, x, y, v => { sum += v; cnt++; }); o[i] = sum / cnt;
    }
    for (let i = 0; i < n; i++) d.data[i * 4 + 3] = o[i];
    g.putImageData(d, 0, 0);
    const blob = await new Promise(r => cv.toBlob(r, 'image/webp', .92));
    return blob ? URL.createObjectURL(blob) : url;
  } catch (e) { return url; }
}
const loaded = el => new Promise(r => { el.onload = el.onerror = r; if (el.complete && el.naturalWidth) r(); });

/* ---------- boot ---------- */
window.hiven = { go, get state() { return st; } };
(async () => {
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    layout(); go(0, true);
    root.classList.remove('intro');
    if (!RM) { intro.v = .276 * vh; intro.set(0, 1600, EI); }
    startVid();
  };
  const fail = setTimeout(finish, 3500);
  layout(); go(0, true); requestAnimationFrame(render);
  const [ju, hu] = await Promise.all([
    clean(JAR_URL, [214, 158, 592, 680]), clean(HAND_URL, [0, 240, 858, 262]),
    document.fonts ? document.fonts.ready : 0
  ]);
  jarEl.src = ju; handEl.src = hu;
  await Promise.all([loaded(jarEl), loaded(handEl)]);
  clearTimeout(fail); finish();
})();
})();

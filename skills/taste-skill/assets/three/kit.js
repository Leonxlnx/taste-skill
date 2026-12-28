/*
  kit.js - the taste-skill Three.js runtime. One ES module; Three.js itself loads only when a piece comes near
  the screen.

  Markup (one 3D piece per page at most):
    <link rel="stylesheet" href="assets/three/kit.css">
    <div class="three" data-three="product-turn" data-three-opts='{"shape":"bottle"}'
         data-three-poster="assets/three/product-turn/poster.webp">
      ...HTML labels or text that sit over the picture...
    </div>
    <script type="module">import { mountAll } from './assets/three/kit.js'; mountAll();</script>

  Three.js: the vendored r170 build in vendor/three.module.min.js (MIT, one file, about 170 KB gzipped), loaded
  with a dynamic import relative to this file, so a page needs no import map and no network. A page that wants
  another copy sets window.TASTE_THREE = { url: '...' } before mountAll.

  What every piece gets for free:
    - a lazy start: nothing loads until the host is within 300px of the screen;
    - a pause when the host leaves the screen or the tab is hidden (no frames drawn);
    - the device pixel ratio capped at 1.5 (config.maxDpr);
    - a still poster (data-three-poster, an image) under the canvas before the first frame and when WebGL fails;
      without a poster the host shows its CSS ground (kit.css) in the page's colours;
    - prefers-reduced-motion: the poster and nothing else; with no poster, one still frame and no loop;
    - the page palette: --three-bg, --three-surface, --three-ink, --three-muted, --three-accent, --three-accent-ink
      win over --bg (or --ground), --surface, --ink, --muted, --accent, --accent-ink;
    - scroll progress: ctx.p, 0..1 over the nearest [data-three-track] ancestor (a tall section with a sticky
      stage: 0 when its top meets the top of the screen, 1 when its bottom meets the bottom), or else over the
      host's own pass through the screen (a hero starts at 0); eased, so a jump of the scroll glides;
    - the same eased progress for the page: the CSS variable --three-p (0..1) on the track (or on the host when
      there is no track), written each frame it changes, and a callback: mount(el, piece, { onProgress(p, raw) })
      or stage(track, { onProgress }). HTML over the model reads the number the model reads, so words and
      picture move in step. stage(el) works without a piece too (an HTML stage in a [data-three-track]).

  A piece is <id>/piece.js:
    export default {
      id, params: { name: { default, min?, max?, options? } },
      posterAt: 0.35,                         // the progress its still shows
      async mount(ctx) { ...build the scene...; return { frame(t, dt), resize?(w, h), destroy?() } }
    }
  ctx: { THREE, el, renderer, canvas, scene, camera (the piece makes its own and sets ctx.camera), opts, palette,
         p (eased progress), raw (the progress without easing), t, seed, rand(), kit helpers below }

  Test and tool hooks: window.__threeKit lists every host with { id, state, frames }. ?three=fallback (or
  window.TASTE_THREE = { fallback: true }) forces the poster path; ?three=still renders one frame at posterAt.
  host.__three.snapshot(type, quality) renders the still and returns a data URL (scripts/three-poster.mjs).
*/

export const config = {
  maxDpr: 1.5,
  margin: '300px 0px',   // how near the screen a host starts loading
  url: null,             // Three.js module URL; default vendor/three.module.min.js next to this file
  fallback: false,       // true: every host keeps its poster (testing)
  still: false,          // true: one frame at posterAt, no loop (posters)
  opts: null,            // options laid over every host's data-three-opts (a still in another framing: three-poster --opts)
};

const HAS_DOM = typeof window !== 'undefined' && typeof document !== 'undefined';
const registry = [];
if (HAS_DOM) {
  window.__threeKit = registry;
  const q = new URLSearchParams(location.search).get('three');
  if (q === 'fallback') config.fallback = true;
  if (q === 'still') config.still = true;
  Object.assign(config, window.TASTE_THREE || {});
}

let threePromise = null;
export function loadThree() {
  if (!threePromise) {
    const url = config.url || new URL('./vendor/three.module.min.js', import.meta.url).href;
    threePromise = import(url);
  }
  return threePromise;
}

/* ------------------------------------------------------------------ small helpers */

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
};

// Views held at keys of the progress: keyed([{ at: 0, yaw: -30, zoom: 1 }, { at: 0.2, yaw: 40, zoom: 2 }], p) gives
// every number of the two keys round p, mixed. Each view rests `rest` of the progress either side of its key (a held
// view is what a caption is read against) and moves cubic in-out between. A number missing from a key keeps the
// previous key's value.
export function keyed(keys, p, rest = 0.03) {
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1].at) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const from = a.at + rest, to = b.at - rest;
  const t = to > from ? ease.inOut(clamp((p - from) / (to - from))) : (p >= b.at ? 1 : 0);
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (k === 'at') continue;
    const x = a[k] ?? b[k], y = b[k] ?? a[k];
    out[k] = typeof x === 'number' && typeof y === 'number' ? lerp(x, y, t) : (t < 0.5 ? x : y);
  }
  return out;
}

// seeded random, mulberry32
export function rng(seed) {
  let a = (typeof seed === 'number' ? seed : hash(String(seed))) >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// 2D gradient noise (about -1..1) with a seeded permutation, and fbm / ridged sums of it
export function noise2(seed = 1) {
  const r = rng(seed), p = new Uint8Array(512), g = [];
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  for (let i = 0; i < 256; i++) { const a = r() * Math.PI * 2; g.push([Math.cos(a), Math.sin(a)]); }
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const n = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const X = xi & 255, Y = yi & 255;
    const d = (ix, iy, dx, dy) => { const q = g[p[p[X + ix] + Y + iy]]; return q[0] * dx + q[1] * dy; };
    const u = f(xf), v = f(yf);
    const a = d(0, 0, xf, yf), b = d(1, 0, xf - 1, yf), c = d(0, 1, xf, yf - 1), e = d(1, 1, xf - 1, yf - 1);
    return 1.41 * (a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v);
  };
  n.fbm = (x, y, oct = 5, lac = 2, gain = 0.5) => { let s = 0, amp = 1, fr = 1, norm = 0; for (let i = 0; i < oct; i++) { s += amp * n(x * fr, y * fr); norm += amp; amp *= gain; fr *= lac; } return s / norm; };
  n.ridged = (x, y, oct = 5) => { let s = 0, amp = 0.5, fr = 1, w = 1; for (let i = 0; i < oct; i++) { let v = 1 - Math.abs(n(x * fr, y * fr)); v *= v * w; w = clamp(v * 1.6); s += v * amp; amp *= 0.5; fr *= 2.03; } return s; };
  return n;
}

/* ------------------------------------------------------------------ palette */

let probe = null;
// any CSS colour (hex, rgb, hsl, oklch, a name) -> '#rrggbb', through one canvas pixel
export function cssToHex(c, fallback = '#808080') {
  if (!c) return fallback;
  c = String(c).trim();
  if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase();
  try {
    if (!probe) { const cv = document.createElement('canvas'); cv.width = cv.height = 1; probe = cv.getContext('2d', { willReadFrequently: true }); }
    probe.clearRect(0, 0, 1, 1); probe.fillStyle = '#000'; probe.fillStyle = c; probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    if (d[3] === 0) return fallback;
    return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
  } catch { return fallback; }
}
function groundOf(el) {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const b = getComputedStyle(n).backgroundColor;
    if (b && b !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(b)) return b;
  }
  return '#f4f3ef';
}
export function readPalette(el) {
  const cs = getComputedStyle(el);
  const v = (...names) => { for (const n of names) { const x = cs.getPropertyValue(n).trim(); if (x) return x; } return ''; };
  const bg = cssToHex(v('--three-bg', '--bg', '--ground', '--paper') || groundOf(el));
  const ink = cssToHex(v('--three-ink', '--ink', '--text', '--fg') || cs.color);
  return {
    bg,
    surface: cssToHex(v('--three-surface', '--surface', '--card'), mixHex(bg, ink, 0.06)),
    ink,
    muted: cssToHex(v('--three-muted', '--muted'), mixHex(bg, ink, 0.55)),
    accent: cssToHex(v('--three-accent', '--accent'), ink),
    accentInk: cssToHex(v('--three-accent-ink', '--accent-ink'), bg),
  };
}
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const rgbHex = (c) => '#' + c.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('');
export function mixHex(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A.map((v, i) => v + (B[i] - v) * t)); }
export const luminance = (h) => { const [r, g, b] = hexRgb(h).map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const isDark = (h) => luminance(h) < 0.18;

/* ------------------------------------------------------------------ shared scene parts */

// A studio made of soft boxes, turned into a prefiltered environment map: reflections with real shape (a big key
// box over the left shoulder, a strip on the right for the rim, a low bounce card) instead of a flat ambient light.
// warmth -1..1 tints the key; ground is the page colour that the room's walls take, so reflections belong to the page.
//
// preset 'metal': a room of its own for steel, aluminium, chrome. Metal has no colour of its own to show: it is a
// picture of the room, so a room in the page's colour gives black metal on a dark page and flat grey on a light one.
// This room never takes the page ground: neutral walls (dim on a dark page, mid grey with two black flags on a light
// one, so the silhouette keeps a dark edge against a light ground), softboxes that fall off towards their edges
// (a reflection with a bright middle and a soft end reads as a lamp; an even rectangle reads as CG), a tall cool
// strip for the rim, a broad top light for lids and shoulders, a low front fill, a kicker, and a dark warm floor,
// so the underside of the object goes dark towards its foot. Use it with brushed() and lathe()/sweep() below.
// The default preset follows the piece's material option: metal, steel, aluminium or chrome take the metal room.
const METALS = ['metal', 'steel', 'aluminium', 'aluminum', 'chrome', 'brushed'];
export function studioEnv(ctx, { preset = METALS.includes(String((ctx.opts && ctx.opts.material) || '').toLowerCase()) ? 'metal' : 'page', ground = ctx.palette.bg, warmth = 0.15, key = 1, contrast = 1 } = {}) {
  const { THREE, renderer } = ctx;
  if (preset === 'metal') return metalStudio(ctx, { dark: isDark(ground), warmth, key, contrast });
  if (preset === 'ceramic') return metalStudio(ctx, { dark: isDark(ground), warmth, key, contrast, ground });
  const room = new THREE.Scene();
  const wall = new THREE.Color(ground).multiplyScalar(isDark(ground) ? 0.9 : 0.42);
  const box = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: wall, side: THREE.BackSide }));
  room.add(box);
  const warm = new THREE.Color().setRGB(1, 1 - 0.08 * warmth, 1 - 0.2 * warmth);
  const panel = (w, h, intensity, pos, look, tint = warm) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: tint.clone().multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(...look); room.add(m);
  };
  panel(7, 5, 9 * key * contrast, [-6, 5, 3], [0, 0, 0]);                       // key, upper left front
  panel(1.4, 9, 5 * contrast, [8.5, 1.5, -2], [0, 0, 0], new THREE.Color(1, 1, 1)); // rim strip, right back
  panel(9, 2, 2.2, [0, 6, -7], [0, 0, 0], new THREE.Color(1, 1, 1));            // top back
  panel(12, 3, 0.7, [0, -5.5, 2], [0, 0, 0], new THREE.Color(ground));          // bounce from the floor
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(room, 0.035).texture;
  pm.dispose();
  room.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return tex;
}

// preset 'ceramic' (kit-38): the same softboxes with falloff (a glaze is a mirror under a coat: an even rectangle in
// it reads as CG), but walls and floor of the page's ground at studio level, so a white glaze stays white and a dark
// one shows the room's colour at its edges; one black flag on the right for a dark edge on a pale glaze.
function metalStudio(ctx, { dark, warmth, key, contrast, ground = null }) {
  const { THREE, renderer } = ctx;
  const room = new THREE.Scene();
  const made = [];
  // a softbox face: bright in the middle, falling to about a third at the edge; strip: the falloff runs along its length only
  const face = (strip) => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const grd = strip ? g.createLinearGradient(0, 0, 0, 64) : g.createRadialGradient(32, 32, 2, 32, 32, 46);
    if (strip) { grd.addColorStop(0, '#3c3c3c'); grd.addColorStop(0.3, '#ffffff'); grd.addColorStop(0.7, '#ffffff'); grd.addColorStop(1, '#3c3c3c'); }
    else { grd.addColorStop(0, '#ffffff'); grd.addColorStop(0.55, '#d8d8d8'); grd.addColorStop(1, '#4a4a4a'); }
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; made.push(t); return t;
  };
  const soft = face(false), strip = face(true);
  const mk = (w, h, rgb, pos, map = null) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb), map, side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0.6, 0); room.add(m);
  };
  const gc = ground ? new THREE.Color(mixHex(ground, '#9a958d', 0.5)) : null;
  const wall = gc ? [gc.r * 0.55, gc.g * 0.55, gc.b * 0.55] : dark ? [0.035, 0.034, 0.032] : [0.3, 0.3, 0.31];
  room.add(new THREE.Mesh(new THREE.BoxGeometry(24, 14, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(...wall), side: THREE.BackSide })));
  const k = 5.4 * key * contrast, w = warmth;
  mk(8, 7, [k, k * (1 - 0.1 * w), k * (1 - 0.26 * w)], [-7.5, 4.5, 5], soft);      // key box, upper left front, warm
  mk(11, 9, [1.3, 1.3, 1.36], [0.5, 6.8, 0.5], soft);                              // top, for lids and shoulders
  mk(12, 5, dark ? [0.5, 0.5, 0.52] : [0.95, 0.95, 0.97], [2, 1.2, 11], soft);     // low front fill
  mk(1.5, 10, [6.4 * contrast, 6.6 * contrast, 7 * contrast], [9.5, 2, -3.5], strip); // rim strip, right back, cool
  mk(3, 8, [1.5, 1.5, 1.6], [-9, 1, -6], strip);                                   // kicker, back left
  // the floor: dark and warm for metal; for a glaze the page's own ground, lit (a bowl's flaring outside mirrors the table)
  mk(18, 18, gc ? (dark ? [gc.r * 0.3, gc.g * 0.27, gc.b * 0.24] : [gc.r * 1.1, gc.g * 1.06, gc.b * 1.0]) : dark ? [0.1, 0.075, 0.055] : [0.13, 0.11, 0.095], [0, -6.5, 0]);
  // a glossy pot in a studio picture carries a tall streak of the strip light down its body: two strips either side of
  // the camera (the left one the brighter), and the flag pushed behind the right one
  if (gc) { mk(2.2, 8, [4.6, 4.4 * (1 - 0.05 * w), 4.1 * (1 - 0.15 * w)], [-6.2, 1.8, 8.5], strip); mk(1.6, 7, [1.9, 1.9, 2], [6.8, 1.5, 8], strip); mk(3, 10, [0.015, 0.015, 0.015], [9, 1.5, 3]); mk(13, 5, [1.7, 1.66, 1.6], [0, 7, -8.5], soft); }   // and a wide box high behind, for the face of a plate
  else if (!dark) { mk(2.4, 10, [0.012, 0.012, 0.012], [-4.2, 1, 9.5]); mk(2.4, 10, [0.012, 0.012, 0.012], [6.5, 1, 7.5]); }   // black flags
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(room, 0.02).texture;
  pm.dispose();
  room.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  made.forEach((t) => t.dispose());
  return tex;
}

// The stage (v2.5.5). A 3D object on unbroken white reads as a demo. On a pale page ground (white, cream, light grey)
// the canvas draws its own stage behind the object: a ground tone of the palette (the page ground with a little of
// the accent and a step toward the ink), a soft pool of light behind the object, and a floor that deepens toward the
// foot of the frame; the contact shadow sits on it. On a dark or coloured ground the page's own ground is the stage
// and the canvas stays clear. The host's data-three-stage="on" or "off" decides it; --three-stage-tone sets the
// ground tone, --three-stage-light the pool's centre ("50% 40%" of the host). Glass reads the stage through
// transmission, so it is the scene's background (a screen-space texture, not tone mapped: the colours stay exact).
export function stageColours(palette, tone) {
  const dark = isDark(palette.bg);
  const ground = tone || mixHex(mixHex(palette.bg, palette.accent, 0.12), palette.ink, dark ? 0.05 : 0.11);
  return { ground, lit: mixHex(ground, dark ? palette.ink : '#ffffff', dark ? 0.08 : 0.42), floor: mixHex(ground, '#000000', dark ? 0.3 : 0.15) };
}
export function stageTexture(ctx, { light = [0.5, 0.4], tone } = {}) {
  const { THREE } = ctx;
  const { ground, lit, floor } = stageColours(ctx.palette, tone);
  const w = Math.max(1, ctx.el.clientWidth || ctx.w || 1), h = Math.max(1, ctx.el.clientHeight || ctx.h || 1);
  const W = 1024, H = Math.round(clamp(1024 * h / w, 256, 2048));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = ground; g.fillRect(0, 0, W, H);
  // the pool: wide and soft, the lit tone in the middle falling off to the ground over most of the frame
  g.save(); g.translate(light[0] * W, light[1] * H); g.scale(1, 0.82);
  const R = Math.max(W, H) * 0.62, pool = g.createRadialGradient(0, 0, 0, 0, 0, R);
  pool.addColorStop(0, lit); pool.addColorStop(0.45, mixHex(lit, ground, 0.55)); pool.addColorStop(1, ground);
  g.fillStyle = pool; g.fillRect(-W * 2, -H * 2, W * 4, H * 4); g.restore();
  // the floor: from about 62% of the height the ground deepens toward the bottom edge
  const fl = g.createLinearGradient(0, H * 0.62, 0, H);
  const [r, gg, b] = hexRgb(floor).map((v) => Math.round(v * 255));
  fl.addColorStop(0, `rgba(${r},${gg},${b},0)`); fl.addColorStop(1, `rgba(${r},${gg},${b},0.9)`);
  g.fillStyle = fl; g.fillRect(0, H * 0.62, W, H * 0.38);
  // a little grain so the falloff never bands on an 8-bit screen
  const img = g.getImageData(0, 0, W, H), d = img.data, rnd = rng(11);
  for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * 3; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function stageWanted(el, palette) {
  const a = (el.getAttribute('data-three-stage') || '').trim();
  if (a === 'on') return true;
  if (a === 'off' || a === 'none') return false;
  return luminance(palette.bg) > 0.5;
}

// Brushed metal (steel, aluminium): a MeshPhysicalMaterial whose roughness changes along and across the brushing.
// One canvas of long fine streaks (each its own grey, each fading along its length, a few slow bands under them)
// is the roughness map and a shallow bump: the highlight breaks into fine lines and is wider in one place than
// another, as on a real sheet; an even roughness gives the plastic sheen. Anisotropy 0.7, turned 90 degrees: the
// streaks run along u (round a lathe() body, round a sweep() tube), the highlight stretches across them.
// The geometry needs a tangent attribute (lathe() and sweep() write one); without it the highlight breaks at the
// uv seam. repeat: [round, along] tiles of the streak texture; grain 0..1 how strong the streaks are.
export function brushed(ctx, { color = '#c9ccd0', roughness = 0.36, grain = 0.6, repeat = [2, 2], anisotropy = 0.7, envMapIntensity = 1.15, seed = 11 } = {}) {
  const { THREE } = ctx;
  const W = 1024, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#9c9c9c'; g.fillRect(0, 0, W, H);
  // slow bands along the brushing: where the belt pressed harder
  for (let i = 0; i < 26; i++) {
    const y = r() * H, h = 20 + r() * 120, x = r() * W, len = W * (0.5 + r() * 0.9), v = r() < 0.5 ? 70 : 215;
    const grd = g.createLinearGradient(x, 0, x + len, 0);
    grd.addColorStop(0, `rgba(${v},${v},${v},0)`); grd.addColorStop(0.5, `rgba(${v},${v},${v},${0.1 + r() * 0.12})`); grd.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = grd;
    for (const dx of [0, -W]) g.fillRect(x + dx, y, len, h);
  }
  // the streaks: each one pixel or two high, long, fading in and out along its length; drawn twice so the tile wraps
  for (let i = 0; i < 5200; i++) {
    const y = Math.floor(r() * H), x = r() * W, len = W * (0.08 + r() * r() * 0.9), v = Math.round(40 + r() * 215), a = (0.1 + r() * 0.4) * grain * 1.4;
    const grd = g.createLinearGradient(x, 0, x + len, 0);
    grd.addColorStop(0, `rgba(${v},${v},${v},0)`); grd.addColorStop(0.2 + r() * 0.3, `rgba(${v},${v},${v},${a})`); grd.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = grd;
    const h = r() < 0.82 ? 1 : 2;
    for (const dx of [0, -W]) g.fillRect(x + dx, y, len, h);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(repeat[0], repeat[1]); map.anisotropy = 8;
  // the map's mid grey (0.61) times this gives the asked roughness on average; streaks swing it about 0.6x to 1.5x
  const m = new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: Math.min(1, roughness / 0.61), roughnessMap: map, bumpMap: map, bumpScale: 0.25 * grain,
    anisotropy, anisotropyRotation: Math.PI / 2, envMapIntensity });
  m.userData.dispose = () => map.dispose();
  return m;
}

// Faint ambient occlusion towards the foot: the material goes darker over the lowest `height` world units above
// floorY (an object standing on a ground takes less light there). With contactShadow() under it, the object sits.
export function footOcclusion(material, { floorY = 0, height = 0.3, strength = 0.35 } = {}) {
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (sh, renderer) => {
    prev?.(sh, renderer);
    sh.uniforms.uFoot = { value: [floorY, Math.max(1e-4, height), strength] };
    sh.vertexShader = 'varying float vFootY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vFootY = (modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = 'varying float vFootY;\nuniform vec3 uFoot;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
      '{ float k = clamp((vFootY - uFoot.x) / uFoot.y, 0.0, 1.0); outgoingLight *= mix(1.0 - uFoot.z, 1.0, k * k * (3.0 - 2.0 * k)); }\n  #include <opaque_fragment>');
  };
  const key = material.customProgramCacheKey?.() || '';
  material.customProgramCacheKey = () => key + 'foot';
  return material;
}

// A profile turned round the y axis, with tangents. points: Vector2 (radius, height) running from the foot up
// (then the faces look outwards). Normals are the lathe's own (smooth across the seam); the tangent runs round the
// axis at every vertex, the same on both sides of the uv seam, so an anisotropic highlight has no vertical edge.
export function lathe(ctx, points, segments = 96) {
  const { THREE } = ctx;
  const g = new THREE.LatheGeometry(points, segments);
  const P = g.attributes.position, tan = new Float32Array(P.count * 4), per = points.length;
  for (let i = 0; i < P.count; i++) {
    // on the axis (radius 0) the direction comes from the column's angle
    const a = (Math.floor(i / per) / segments) * Math.PI * 2;
    tan[i * 4] = Math.cos(a); tan[i * 4 + 1] = 0; tan[i * 4 + 2] = -Math.sin(a); tan[i * 4 + 3] = 1;
  }
  g.setAttribute('tangent', new THREE.BufferAttribute(tan, 4));
  return g;
}

// A tube along any curve (a spout, a handle, a strap, a cable, a stand): position, normal, uv (u round, v along),
// tangent (round the tube) and an index wound so every face looks outwards (a hand-rolled tube is easy to wind
// inside out: then the far wall shows and nearer parts draw through it).
// radius: a number, (t) => number, or (t) => [across, along] for a flat section (a strap: [0.02, 0.2]); the first
// is along the frame's normal, the second along its binormal. t runs 0..1 along the curve. caps: flat ends.
// Frames are parallel transported (curve.computeFrenetFrames), so the section does not twist on a bend.
export function sweep(ctx, curve, { radius = 0.05, steps = 64, sides = 20, caps = true } = {}) {
  const { THREE } = ctx;
  const fr = curve.computeFrenetFrames(steps, false);
  const rad = (t) => { const v = typeof radius === 'function' ? radius(t) : radius; return Array.isArray(v) ? v : [v, v]; };
  const pos = [], nor = [], uv = [], tan = [], idx = [];
  const P = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, N = fr.normals[i], B = fr.binormals[i];
    const [a, b] = rad(t).map((v) => Math.max(v, 1e-5));
    curve.getPointAt(t, P);
    for (let j = 0; j <= sides; j++) {
      const ang = (j / sides) * Math.PI * 2, c = Math.cos(ang), s = Math.sin(ang);
      pos.push(P.x + N.x * a * c + B.x * b * s, P.y + N.y * a * c + B.y * b * s, P.z + N.z * a * c + B.z * b * s);
      // the normal of an ellipse: the gradient, not the radius
      let nx = N.x * c / a + B.x * s / b, ny = N.y * c / a + B.y * s / b, nz = N.z * c / a + B.z * s / b, l = Math.hypot(nx, ny, nz) || 1;
      nor.push(nx / l, ny / l, nz / l);
      nx = -N.x * a * s + B.x * b * c; ny = -N.y * a * s + B.y * b * c; nz = -N.z * a * s + B.z * b * c; l = Math.hypot(nx, ny, nz) || 1;
      tan.push(nx / l, ny / l, nz / l, 1);
      uv.push(j / sides, t);
    }
  }
  const row = sides + 1;
  for (let i = 0; i < steps; i++) for (let j = 0; j < sides; j++) { const a = i * row + j, b = a + row; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  if (caps) for (const end of [0, 1]) {
    const i = end * steps, T = fr.tangents[i], sgn = end ? 1 : -1, N = fr.normals[i], base = pos.length / 3;
    curve.getPointAt(end, P);
    pos.push(P.x, P.y, P.z); nor.push(T.x * sgn, T.y * sgn, T.z * sgn); tan.push(N.x, N.y, N.z, 1); uv.push(0.5, end);
    for (let j = 0; j <= sides; j++) { const k = (i * row + j) * 3; pos.push(pos[k], pos[k + 1], pos[k + 2]); nor.push(T.x * sgn, T.y * sgn, T.z * sgn); tan.push(N.x, N.y, N.z, 1); uv.push(j / sides, end); }
    for (let j = 0; j < sides; j++) end ? idx.push(base, base + 1 + j, base + 2 + j) : idx.push(base, base + 2 + j, base + 1 + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('tangent', new THREE.Float32BufferAttribute(tan, 4));
  g.setIndex(idx);
  return g;
}

// A contact shadow: a soft radial falloff on a plane under the object, drawn once on a 2D canvas. On a transparent
// canvas it darkens the page's own ground. size in world units, squash < 1 for a long object lying down. core: the
// share of the size the object's foot covers (a round base 7 cm across on a 21 cm shadow: 0.33): the shadow stays
// dark right to the foot's edge and then falls off fast, so the object sits on the ground instead of floating.
export function contactShadow(ctx, { size = 2, opacity = 0.42, squash = 1, color, core = 0 } = {}) {
  const { THREE } = ctx;
  const R = core ? 512 : 256, c = document.createElement('canvas'); c.width = c.height = R;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(R / 2, R / 2, 0, R / 2, R / 2, R / 2);
  // a tight dark core where the object touches, then a long soft tail
  const stops = core
    ? [[0, 1], [core * 0.94, 1], [core, 0.86], [core + (1 - core) * 0.05, 0.5], [core + (1 - core) * 0.14, 0.24], [core + (1 - core) * 0.38, 0.08], [core + (1 - core) * 0.7, 0.02], [1, 0]]
    : [[0, 1], [0.18, 0.78], [0.42, 0.3], [0.7, 0.08], [1, 0]];
  for (const [at, a] of stops) grd.addColorStop(at, `rgba(0,0,0,${a})`);
  g.fillStyle = grd; g.fillRect(0, 0, R, R);
  const tex = new THREE.CanvasTexture(c);
  const tint = new THREE.Color(color || mixHex(ctx.palette.bg, '#000000', isDark(ctx.palette.bg) ? 0.8 : 0.72));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * squash), new THREE.MeshBasicMaterial({ map: tex, color: tint, transparent: true, opacity, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = -1;
  return m;
}

// text on a canvas, for a label printed on an object (a can's band, a jar's lid); returns a CanvasTexture
export function labelTexture(ctx, { w = 1024, h = 512, ground, ink, lines = [], font, align = 'center', draw } = {}) {
  const { THREE } = ctx;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = ground; g.fillRect(0, 0, w, h);
  g.fillStyle = ink; g.textAlign = align; g.textBaseline = 'middle';
  for (const l of lines) { g.font = l.font || font; g.globalAlpha = l.alpha ?? 1; g.fillText(l.text, l.x ?? w / 2, l.y ?? h / 2); }
  g.globalAlpha = 1;
  if (draw) draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// the page's display font, for type drawn on a canvas
export function pageFont(el, weight) {
  const cs = getComputedStyle(el);
  const fam = cs.getPropertyValue('--font-display').trim() || cs.getPropertyValue('--display').trim() || cs.fontFamily;
  const w = weight || cs.getPropertyValue('--display-weight').trim() || '600';
  return { family: fam, weight: w };
}

// place HTML elements over 3D points: items [{ el, pos: Vector3 (world), show: 0..1 }]
export function placeLabels(ctx, items) {
  const { camera, el } = ctx;
  const w = el.clientWidth, h = el.clientHeight;
  const v = new ctx.THREE.Vector3();
  for (const it of items) {
    if (!it.el) continue;
    v.copy(it.pos).project(camera);
    const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
    const on = v.z < 1 && x > -40 && x < w + 40 && y > -40 && y < h + 40;
    it.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    it.el.style.opacity = on ? String(clamp(it.show ?? 1)) : '0';
  }
}

/* ------------------------------------------------------------------ thrown vessels (kit-38) */

// Profiles in cm, measured the way a potter would. body runs from the axis under the foot, round the foot ring and
// up the outside to the outer edge of the rim; inner runs from the rim's inner edge down the inside to the axis. The
// rim between them is rounded (a half circle as wide as the wall). dip: the height (cm) the glaze stops above the
// foot (wax resist: raw clay below). Centripetal Catmull-Rom through the points, so straight walls stay straight.
export const VESSEL_SHAPES = {
  // a 16 cm bowl, 7.2 tall, open and a little flared, on a 6.8 cm foot ring
  bowl: { dip: 2.1,
    body: [[0, 0.55], [1.5, 0.58], [2.6, 0.52], [2.72, 0.22], [2.86, 0.03], [3.2, 0], [3.36, 0.1], [3.42, 0.45], [3.6, 0.7], [4.3, 1.05], [5.3, 1.75], [6.25, 2.85], [7.05, 4.25], [7.65, 5.75], [8.05, 7.0]],
    inner: [[7.62, 7.0], [7.22, 5.75], [6.58, 4.3], [5.75, 2.95], [4.8, 1.95], [3.6, 1.38], [1.8, 1.2], [0, 1.17]] },
  // a 26 cm plate, 2.7 tall, a wide flat well, the rim lifting at about 40 degrees
  plate: { dip: 0.9,
    body: [[0, 0.5], [4, 0.52], [7.0, 0.48], [7.15, 0.2], [7.3, 0.02], [7.7, 0], [7.85, 0.1], [7.9, 0.42], [8.2, 0.62], [10, 0.95], [11.6, 1.5], [12.6, 2.1], [12.95, 2.45]],
    inner: [[12.65, 2.75], [12.2, 2.35], [11.3, 1.75], [9.8, 1.25], [8, 1.08], [4, 1.05], [0, 1.05]] },
  // a 9.6 cm tea cup, 6.6 tall, conical, the lip pinched in a little below the rim (as on a tenmoku cup)
  cup: { dip: 1.2,
    body: [[0, 0.45], [1.2, 0.46], [1.55, 0.4], [1.65, 0.12], [1.75, 0.01], [1.95, 0], [2.05, 0.1], [2.08, 0.45], [2.3, 0.66], [3.1, 1.3], [3.9, 2.5], [4.5, 4.0], [4.74, 5.4], [4.72, 6.0], [4.78, 6.6]],
    inner: [[4.46, 6.6], [4.42, 6.0], [4.44, 5.4], [4.18, 4.0], [3.58, 2.6], [2.7, 1.55], [1.5, 1.08], [0, 1.0]] },
  // a 24 cm vase: belly 13 across, neck 4.8, a flared lip
  vase: { dip: 2.6,
    body: [[0, 0.5], [2.4, 0.5], [2.7, 0.4], [2.8, 0.1], [2.95, 0], [3.35, 0], [3.5, 0.15], [3.6, 0.6], [4.6, 2.2], [5.9, 5], [6.5, 8.5], [6.3, 12], [5.2, 15.5], [3.5, 18.4], [2.5, 20.2], [2.4, 21.6], [2.7, 23.2], [3.0, 24]],
    inner: [[2.58, 24], [2.3, 23.1], [2.0, 21.6], [2.08, 20.1], [3.05, 18.2], [4.75, 15.4], [5.85, 12], [6.05, 8.5], [5.45, 5.2], [4.1, 2.4], [2.4, 1.3], [0, 1.15]] },
};
VESSEL_SHAPES.tall = VESSEL_SHAPES.vase;

// points through a centripetal Catmull-Rom spline, resampled to n points evenly spaced along its length
function splineEven(ctrl, n) {
  const P = [[2 * ctrl[0][0] - ctrl[1][0], 2 * ctrl[0][1] - ctrl[1][1]], ...ctrl, [2 * ctrl.at(-1)[0] - ctrl.at(-2)[0], 2 * ctrl.at(-1)[1] - ctrl.at(-2)[1]]];
  const dense = [];
  const span = (p0, p1, p2, p3, t) => {
    const d = (a, b) => Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1e-4;
    const t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), u = t1 + (t2 - t1) * t;
    const L = (a, b, ta, tb) => [((tb - u) * a[0] + (u - ta) * b[0]) / (tb - ta), ((tb - u) * a[1] + (u - ta) * b[1]) / (tb - ta)];
    const A1 = L(p0, p1, 0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
    return L(L(A1, A2, 0, t2), L(A2, A3, t1, t3), t1, t2);
  };
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 24; k++) dense.push(span(P[i - 1], P[i], P[i + 1], P[i + 2], k / 24));
  dense.push(ctrl.at(-1));
  const cum = [0];
  for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const out = [], total = cum.at(-1);
  for (let k = 0, j = 0; k < n; k++) {
    const s = (k / (n - 1)) * total;
    while (j < dense.length - 2 && cum[j + 1] < s) j++;
    const f = clamp((s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]));
    out.push([lerp(dense[j][0], dense[j + 1][0], f), lerp(dense[j][1], dense[j + 1][1], f)]);
  }
  return out;
}
const VN = { body: 150, rim: 13, inner: 120 };   // points per part: every key of the throw has the same structure
// body + rounded rim + inner as one profile; side 0 outside, 1 inside (the rim runs 0..1); s the distance (cm) from
// the rim's crest along the profile
function assemble(body, inner) {
  const b = splineEven(body, VN.body), q = splineEven(inner, VN.inner);
  const o = b.at(-1), i0 = q[0], d = [i0[0] - o[0], i0[1] - o[1]], R = Math.hypot(...d) / 2;
  const n = [d[1] / (2 * R), -d[0] / (2 * R)], mid = [(o[0] + i0[0]) / 2, (o[1] + i0[1]) / 2];
  const rim = [];
  for (let k = 1; k <= VN.rim; k++) {
    const a = (k / (VN.rim + 1)) * Math.PI;
    rim.push([mid[0] - (d[0] / 2) * Math.cos(a) + n[0] * R * Math.sin(a), mid[1] - (d[1] / 2) * Math.cos(a) + n[1] * R * Math.sin(a)]);
  }
  const pts = [...b, ...rim, ...q];
  const side = pts.map((_, k) => (k < VN.body ? 0 : k < VN.body + VN.rim ? (k - VN.body + 1) / (VN.rim + 1) : 1));
  return { pts, side };
}
// the volume (cm3) a closed profile turns (Pappus), the axis closing it
function profileVolume(pts) {
  let v = 0;
  for (let k = 0; k < pts.length; k++) { const [r0, y0] = pts[k], [r1, y1] = pts[(k + 1) % pts.length]; v += (r0 + r1) * (r0 * y1 - r1 * y0); }
  return Math.abs((Math.PI / 3) * v);
}

// The profile of a vessel (cm) at a moment of its throwing. th 0: a centred lump of the same clay (the same volume,
// a low dome with a dimple); 0.15..0.45 it opens (a thick low ring with a floor); 0.45..1 the walls are pulled up into
// the final form, throwing lines rising with them. Every key has the same points, so the morph is a plain mix.
export function throwLines(y, top, floor, trim = 0) {
  const fade = smooth(floor * 0.9 + 0.3, floor + 1.4, y) * smooth(0, 0.9, top - y) * lerp(1, smooth(top * 0.42, top * 0.62, y), trim);
  return fade * (0.6 + 0.4 * Math.sin(y * 0.37 + 1.3)) * Math.sin((y / 1.18) * Math.PI * 2 + 0.9 * Math.sin(y * 0.53));
}
export function vesselProfile(shape = 'bowl', th = 1, { points, trim = 1 } = {}) {
  const S = points && points.body && points.inner ? points : VESSEL_SHAPES[shape] || VESSEL_SHAPES.bowl;
  const fin = assemble(S.body, S.inner);
  const V = profileVolume(fin.pts);
  const H = Math.max(...fin.pts.map((p) => p[1])), floor = S.inner.at(-1)[1];
  // the centred lump: a low beehive cone that flares into the wheel head through a collar of slurry (no step), a
  // shallow thumb dimple on top
  const Rl = Math.cbrt(V / ((2 / 3) * Math.PI * 0.7)), Hl = Rl * 0.8;
  const dome = [0.2, 0.45, 0.63, 0.76, 0.86].map((f) => [Rl * 0.95 * Math.pow(1 - Math.pow(f, 1.4), 0.75), Hl * f]);
  const lump = assemble([[0, 0], [Rl * 0.5, 0], [Rl * 1.06, 0], [Rl * 1.0, Hl * 0.03], [Rl * 0.95, Hl * 0.09], ...dome, [Rl * 0.2, Hl * 0.975]], [[Rl * 0.17, Hl * 0.975], [Rl * 0.08, Hl * 0.968], [0, Hl * 0.965]]);
  const Ro = Rl * 0.86, Ho = Math.min(Hl * 1.15, Math.max(H * 0.5, Hl * 0.6)), w = Ro * 0.3, f = floor + 0.35, ri = Ro * 0.93 - w;
  const opened = assemble([[0, 0], [Ro * 0.5, 0], [Ro * 0.97, 0], [Ro, Ho * 0.15], [Ro * 0.99, Ho * 0.5], [Ro * 0.95, Ho * 0.85], [Ro * 0.93, Ho]],
    [[ri, Ho], [ri * 1.01, Ho * 0.6], [ri * 0.95, f + Ho * 0.22], [ri * 0.6, f + 0.04], [0, f]]);
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
  const a = sm(0.15, 0.45, th), b = sm(0.45, 1, th);
  const pts = fin.pts.map((p, k) => {
    const l = lump.pts[k], o = opened.pts[k];
    const x = lerp(lerp(l[0], o[0], a), p[0], b), y = lerp(lerp(l[1], o[1], a), p[1], b);
    return [x, y];
  });
  // throwing lines: the fingers' rings on the walls, a fraction of a millimetre, uneven in depth and spacing, deeper
  // inside, faint near the rim and the foot; trim (0..1) turns the lower half of the outside smooth, as trimming does
  // fresh from the wheel (trim 0) the rings stand proud; fired and trimmed they are faint
  const ring = 0.0075 * sm(0.3, 0.8, th) * (1 + 1.2 * (1 - b)) * (1 + 1.6 * (1 - trim));
  const top = Math.max(...pts.map((p) => p[1]));
  for (let k = 0; k < pts.length; k++) {
    const sd = fin.side[k], y = pts[k][1];
    if (sd > 0 && sd < 1) continue;
    pts[k][0] += (sd ? 1.7 : 1) * ring * throwLines(y, top, floor, sd ? 0 : trim * b);
    // the centred lump and the opened ring carry the hands' rings, wider apart, gone once the walls are pulled
    if (!sd) pts[k][0] += 0.03 * (1 - b) * (1 - 0.85 * a) * smooth(0.25, 1.2, y) * smooth(0, 0.6, top - y) * Math.sin((y / 0.85) * Math.PI * 2 + 1.1 * Math.sin(y * 0.8));
  }
  const cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const crest = cum[VN.body + (VN.rim >> 1)];
  return { pts, side: fin.side, s: cum.map((c) => Math.abs(c - crest)), height: H, top, floor, dip: S.dip ?? H * 0.2, volume: V, pull: b };
}

// A wheel-thrown vessel: vessel(ctx, { shape, points, throw, scale, segments, seed }) -> { group, mesh, geometry,
// material, height, radius, foot, rimY, set(state), dispose() }. A lathe body (kit.lathe, tangents round the axis)
// with a wall: the outside, a rounded rim, the inside down to the well, and a foot ring under it. shape: bowl, plate,
// cup, vase (tall), or points: { body, inner } in cm as in VESSEL_SHAPES. scale: world units per cm (0.1: 1 = 10 cm).
// set({ throw }) morphs the form from a lump of clay (0) to the final profile (1), for a stage's eased progress.
// The surface is a little out of round and the rim a little out of level (a few tenths of a millimetre to half a
// millimetre), as on a pot made by hand; the throwing lines are in the profile, so the light finds them.
export function vessel(ctx, opts = {}) {
  const { THREE } = ctx;
  const shape = opts.shape || 'bowl', scale = opts.scale ?? 0.1, segments = opts.segments ?? 128;
  const r = rng(opts.seed ?? 7);
  const wob = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28];
  let prof = vesselProfile(shape, 1, opts);
  const n = prof.pts.length;
  const geometry = lathe(ctx, prof.pts.map(([x, y]) => new THREE.Vector2(x * scale, y * scale)), segments);
  const P = geometry.attributes.position, N = geometry.attributes.normal;
  const vp = new Float32Array(P.count * 3);
  geometry.setAttribute('vprof', new THREE.BufferAttribute(vp, 3));
  const nrm = new Float32Array(n * 2);
  const ring = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    ring.push([Math.sin(a), Math.cos(a), 0.0045 * Math.sin(2 * a + wob[0]) + 0.003 * Math.sin(3 * a + wob[1]), Math.sin(2 * a + wob[2]) * 0.6 + Math.sin(5 * a + wob[3]) * 0.4]);
  }
  const state = { throw: 1, trim: 1 };
  function fill(th, trim = state.trim) {
    prof = vesselProfile(shape, th, { ...opts, trim });
    state.trim = trim;
    const pts = prof.pts, top = prof.top;
    for (let j = 0; j < n; j++) {
      // the lathe's normal: the profile's own, averaged over the two segments at each point
      const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)];
      let nx = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nx, ny) || 1;
      nrm[j * 2] = nx / l; nrm[j * 2 + 1] = ny / l;
    }
    for (let i = 0; i <= segments; i++) {
      const [sn, cs, w, h] = ring[i];
      for (let j = 0; j < n; j++) {
        const [x, y] = pts[j], up = clamp(y / Math.max(1e-3, top));
        const rr = x * (1 + w * up * up), yy = y + h * 0.05 * smooth(0.82, 1, up) * smooth(0.5, 1, th);   // out of round toward the rim, rim out of level
        const k = i * n + j, lean = 0.14 * (1 - prof.pull) * up * up;   // the lump a little off true until the walls are pulled
        P.setXYZ(k, (rr * sn + lean * 0.8) * scale, yy * scale, (rr * cs + lean * 0.6) * scale);
        N.setXYZ(k, nrm[j * 2] * sn, nrm[j * 2 + 1], nrm[j * 2] * cs);
        vp[k * 3] = prof.side[j]; vp[k * 3 + 1] = prof.s[j]; vp[k * 3 + 2] = y;
      }
    }
    P.needsUpdate = N.needsUpdate = true; geometry.attributes.vprof.needsUpdate = true;
    geometry.computeBoundingSphere(); geometry.computeBoundingBox();
    state.throw = th;
  }
  fill(clamp(opts.throw ?? 1), 1 - clamp(opts.wet ?? 0));
  const fin = vesselProfile(shape, 1, opts);
  const S = opts.points && opts.points.body ? opts.points : VESSEL_SHAPES[shape] || VESSEL_SHAPES.bowl;
  const dims = { scale, rim: fin.height, floor: fin.floor, rimR: S.inner[0][0], dip: opts.dipAt ?? fin.dip };
  const glazed = vesselMaterial(ctx, { ...opts, dims });
  const material = opts.material || glazed.material;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.onBeforeRender = () => glazed.update(mesh);
  const group = new THREE.Group();
  group.add(mesh);
  const api = {
    group, mesh, geometry, material, scale, shape, uniforms: glazed.uniforms,
    height: fin.height * scale, radius: Math.max(...fin.pts.map((p) => p[0])) * scale,
    foot: Math.max(...fin.pts.filter((p) => p[1] < 0.15).map((p) => p[0]), 0) * scale, rimY: fin.height * scale, floorY: fin.floor * scale, dipY: dims.dip * scale,
    profile: () => prof,
    // state: throw 0..1 (the form), dip 0..1 (the glaze rises from the wax line to the rim, then floods the inside),
    // glaze (a preset name, a colour, or { color, pool, break, ... }), next and mix 0..1 (a second glaze rising over
    // the first, the same way: a change of glaze between beats), wet 0..1 (wet clay on the wheel), sun (world
    // direction to the key light, for the shadow the rim casts inside)
    set(s = {}) {
      const trim = s.wet != null ? 1 - clamp(s.wet) : state.trim;
      if ((s.throw != null && Math.abs(s.throw - state.throw) > 1e-4) || Math.abs(trim - state.trim) > 0.02) fill(clamp(s.throw ?? state.throw), trim);
      glazed.set(s);
      return api;
    },
    dispose() { geometry.dispose(); material.dispose?.(); },
  };
  api.set({ dip: opts.dip ?? 1, glaze: opts.glaze || 'white', wet: opts.wet ?? 0 });
  return api;
}

// Glazes, as sRGB colours: color (an even coat), pool (where it lies thick: the well, the foot of a run, the edge of
// the dip), break (where it thins: the rim, the ridges of the throwing lines), rough (the glass's own roughness under
// the coat), coat (clearcoat amount: 1 gloss, 0.4 satin), coatR (its roughness), speck (how much of the clay's iron
// speckle shows through, 0..1).
export const GLAZES = {
  white: { color: '#ece7dc', pool: '#e2ddd3', break: '#c9a888', rough: 0.34, coat: 1, coatR: 0.07, speck: 0.95 },
  celadon: { color: '#a2b8a1', pool: '#6a907e', break: '#d3d8c4', rough: 0.2, coat: 1, coatR: 0.035, speck: 0.45, crackle: 0.5 },
  amber: { color: '#92541b', pool: '#4a2209', break: '#c99a52', rough: 0.2, coat: 1, coatR: 0.04, speck: 0.3 },
  tenmoku: { color: '#2a1810', pool: '#0f0805', break: '#7c4524', rough: 0.17, coat: 1, coatR: 0.03, speck: 0.1 },
  black: { color: '#1f1e1c', pool: '#0e0e0d', break: '#4f453b', rough: 0.45, coat: 0.45, coatR: 0.22, speck: 0.2 },
};
GLAZES.blue = { color: '#2e4c80', pool: '#15233f', break: '#93a8c6', rough: 0.2, coat: 1, coatR: 0.035, speck: 0.35 };   // a cobalt gloss
GLAZES.rust = { color: '#8a3a1b', pool: '#47190a', break: '#c47c48', rough: 0.22, coat: 1, coatR: 0.04, speck: 0.2 };    // an iron red gloss
GLAZES.green = GLAZES.celadon; GLAZES.tenmoku_amber = GLAZES.amber;
export const CLAYS = {
  buff: { color: '#c6b49d', speck: '#3e291b', toast: '#b07f58', wet: '#5e5349' },
  white: { color: '#ddd4c6', speck: '#5a4636', toast: '#c49270', wet: '#8f8578' },
  red: { color: '#9c5c3e', speck: '#2e1a12', toast: '#7e3f22', wet: '#5e3a2a' },
};
// a glaze from a preset name, a palette token (accent, ink, bg), any CSS colour, an object laid over a preset
// ({ base: 'celadon', color: ... }), or a plan entry { name, hex } (plan.json big.glazes): a name that is a preset
// (white, celadon, green, blue, amber, tenmoku, rust, black) keeps that glaze's character (pooling, break, gloss,
// speckle) tinted to the hex; another name takes the character of the preset nearest the hex
const hexDist = (a, b) => { const A = hexRgb(a), B = hexRgb(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
function tinted(z, hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '') || hexDist(z.color, hex) < 0.06) return z;
  // carry the preset's own steps (colour to pool, colour to break) over to the new colour
  const step = (from, to) => { const A = hexRgb(from), B = hexRgb(to), H = hexRgb(hex); return rgbHex(H.map((v, i) => v * (A[i] > 0.02 ? B[i] / A[i] : 1))); };
  return { ...z, color: hex.toLowerCase(), pool: mixHex(step(z.color, z.pool), z.pool, 0.25), break: mixHex(step(z.color, z.break), z.break, 0.45) };
}
export function glazeOf(g, palette = {}) {
  if (g && typeof g === 'object') {
    if (g.color || g.base) return { ...GLAZES.white, ...(g.base ? GLAZES[g.base] : null), ...g };
    const name = String(g.name || '').trim().toLowerCase(), hex = String(g.hex || '').trim().toLowerCase();
    let z = GLAZES[name];
    if (!z && /^#[0-9a-f]{6}$/i.test(hex)) z = ['white', 'celadon', 'blue', 'amber', 'tenmoku', 'rust', 'black'].map((k) => GLAZES[k]).sort((x, y) => hexDist(x.color, hex) - hexDist(y.color, hex))[0];
    return tinted(z || GLAZES.white, hex);
  }
  const k = String(g || 'white').trim().toLowerCase();
  if (GLAZES[k]) return GLAZES[k];
  const hex = palette[k] || (typeof document !== 'undefined' ? cssToHex(g, '') : /^#[0-9a-f]{6}$/i.test(k) ? k : '');
  if (!hex) return GLAZES.white;
  const light = luminance(hex) > 0.3;
  return { color: hex, pool: mixHex(hex, '#000000', light ? 0.3 : 0.5), break: light ? mixHex(hex, '#b98a5e', 0.5) : mixHex(hex, '#ffffff', 0.3), rough: 0.24, coat: 1, coatR: 0.05, speck: light ? 0.8 : 0.3 };
}

// The vessel's surface, all procedural (no image files): MeshPhysicalMaterial with its colour, roughness, clearcoat
// and a small bump written per pixel. Raw stoneware: matte, warm, iron speckle, toasted where the glaze stops. Glaze:
// thickness from the form (pools in the well and at the dip edge, runs thicker down the wall, breaks thin on the
// rim and the throwing lines), the colour moving between break, color and pool with it, speckle showing through,
// gloss over it (clearcoat) with a faint orange peel. The well is darker the deeper it is (ambient occlusion from
// the opening's size) and the rim shadows the inside from the key light (sun), worked out from the form, so no
// shadow maps are needed.
function vesselMaterial(ctx, { dims, clay = 'buff', seed = 7 }) {
  const { THREE } = ctx;
  const C = (h) => new THREE.Color(h);
  const cl = CLAYS[clay] || CLAYS.buff;
  const u = {
    uInv: { value: 1 / dims.scale }, uRim: { value: dims.rim }, uFloor: { value: dims.floor }, uRimR: { value: dims.rimR }, uDipY: { value: dims.dip },
    uOut: { value: 99 }, uIn: { value: 99 }, uOutB: { value: -9 }, uInB: { value: -9 }, uWet: { value: 0 }, uSeed: { value: (seed % 97) * 1.37 },
    uSun: { value: new THREE.Vector3(-0.5, 0.75, 0.45).normalize() }, uSunObj: { value: new THREE.Vector3(0, 1, 0) },
    uClay: { value: C(cl.color) }, uClaySpeck: { value: C(cl.speck) }, uToast: { value: C(cl.toast) }, uWetClay: { value: C(cl.wet) },
  };
  for (const s of ['A', 'B']) {
    u['uC' + s] = { value: C('#ffffff') }; u['uP' + s] = { value: C('#ffffff') }; u['uK' + s] = { value: C('#ffffff') };
    u['uG' + s] = { value: new THREE.Vector4(0.3, 1, 0.05, 1) };   // rough, coat, coatR, speck
    u['uX' + s] = { value: 0 };                                      // crackle
  }
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1, specularIntensity: 1, ior: 1.5 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec3 vprof;\nvarying vec3 vProf;\nvarying vec3 vObj;\nuniform float uInv;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vProf = vprof; vObj = position * uInv;');
    const U = Object.keys(u).map((k) => `uniform ${u[k].value.isColor ? 'vec3' : u[k].value.isVector3 ? 'vec3' : u[k].value.isVector4 ? 'vec4' : 'float'} ${k};`).join('\n');
    sh.fragmentShader = `varying vec3 vProf;\nvarying vec3 vObj;\n${U}
float vh13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 vh33(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float vn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(vh13(i), vh13(i + vec3(1,0,0)), f.x), mix(vh13(i + vec3(0,1,0)), vh13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(vh13(i + vec3(0,0,1)), vh13(i + vec3(1,0,1)), f.x), mix(vh13(i + vec3(0,1,1)), vh13(i + vec3(1,1,1)), f.x), f.y), f.z); }
float vfbm(vec3 p) { return 0.5 * vn3(p) + 0.3 * vn3(p * 2.03 + 7.1) + 0.2 * vn3(p * 4.1 + 3.3); }
// iron speckle: one jittered spot per cell, some cells empty; x the spot, y its halo in a glaze
vec2 vspeck(vec3 p, float dens, float size) {
  vec3 c = floor(p), h = vh33(c + uSeed);
  if (vh13(c + 17.0 + uSeed) > dens) return vec2(0.0);
  float d = length(fract(p) - (0.3 + 0.4 * h)), r = size * (0.35 + 0.65 * h.z * h.z);
  return vec2(1.0 - smoothstep(r * 0.55, r, d), 1.0 - smoothstep(r, r * 2.6, d));
}
// crazing: the edges of an uneven cell pattern on the surface (around and up the wall), fine dark lines in the glaze
float vcrack(vec2 p) {
  vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)); vec2 h = vh33(vec3(i + o, 3.0 + uSeed)).xy;
    float d = length(o + h - f); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  return 1.0 - smoothstep(0.0, 0.045, d2 - d1);
}
vec3 vPerturb(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection) {
  vec3 vSigmaX = normalize(dFdx(surf_pos.xyz)); vec3 vSigmaY = normalize(dFdy(surf_pos.xyz)); vec3 vN = surf_norm;
  vec3 R1 = cross(vSigmaY, vN); vec3 R2 = cross(vN, vSigmaX); float fDet = dot(vSigmaX, R1) * faceDirection;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2); return normalize(abs(fDet) * surf_norm - vGrad);
}
` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
  float side = vProf.x, sRim = vProf.y, yP = vProf.z;
  bool inner = side > 0.5;
  float ang = atan(vObj.x, vObj.z);
  // the wax line, a little uneven, and drips of glaze hanging below it
  float line = uDipY + 0.22 * (vn3(vec3(ang * 1.6, 0.0, uSeed)) - 0.5) + 0.07 * (vn3(vec3(ang * 7.0, 2.0, uSeed)) - 0.5);
  float drip = 0.0;
  for (int i = 0; i < 6; i++) { float fi = float(i) + uSeed; float a = vh13(vec3(fi, 3.1, 7.7)) * 6.2832 - 3.1416;
    float dd = atan(sin(ang - a), cos(ang - a)); float w = 0.05 + 0.06 * vh13(vec3(fi, 9.0, 1.0));
    float x = clamp(abs(dd) / w, 0.0, 1.0);
    drip = max(drip, (0.18 + 0.4 * vh13(vec3(fi, 5.0, 2.0))) * sqrt(1.0 - x * x) * (1.0 - 0.35 * x)); }
  float edgeNoise = 0.07 * (vn3(vec3(ang * 9.0, yP * 0.3, 2.0)) - 0.5);
  // coverage by the first glaze (A) and the next (B): outside between the wax line and the rising level, inside up
  // from the floor of the well once the level has gone over the rim
  float lowA = line - drip * step(uRim + 1.0, uOut);
  float covA = inner ? 1.0 - smoothstep(uIn - 0.04, uIn + 0.04, yP + edgeNoise)
                     : smoothstep(lowA - 0.05, lowA + 0.05, yP) * (1.0 - smoothstep(uOut - 0.04, uOut + 0.04, yP + edgeNoise));
  float covB = inner ? 1.0 - smoothstep(uInB - 0.04, uInB + 0.04, yP + edgeNoise) : 1.0 - smoothstep(uOutB - 0.04, uOutB + 0.04, yP + edgeNoise);
  covB *= covA;
  // thickness: 1 an even coat; pools in the well and at the lower edge, runs thicker down the wall, thin on the rim
  // crest and on the ridges of the throwing lines
  float ridgeFade = smoothstep(uFloor * 0.9 + 0.3, uFloor + 1.4, yP) * smoothstep(0.0, 0.9, uRim - yP) * (inner ? 1.0 : mix(1.0, smoothstep(uRim * 0.42, uRim * 0.62, yP), 1.0 - uWet));
  float ridge = (0.6 + 0.4 * sin(yP * 0.37 + 1.3)) * sin((yP / 1.18) * 6.2832 + 0.9 * sin(yP * 0.53)) * (inner ? -1.0 : 1.0);
  // runs: the glaze moved down the wall in the fire, so its unevenness is long and upright
  float runs = vfbm(vec3(vObj.x * 2.4, vObj.y * 0.35, vObj.z * 2.4) + uSeed);
  // and fine upright streaks where it ran thin over the upper wall (on a dark glaze: the rust hare's fur)
  float streak = smoothstep(0.45, 0.85, vn3(vec3(ang * 46.0, yP * 0.5, uSeed)) * 0.65 + vn3(vec3(ang * 13.0, yP * 0.9, 4.0)) * 0.35);
  float t = 1.0 + 0.16 * (vfbm(vObj * 0.9 + uSeed) - 0.5) + (inner ? 0.12 : 0.3) * (runs - 0.5)
    - 0.42 * streak * smoothstep(uRim * 0.35, uRim * 0.9, yP) * (inner ? 0.5 : 1.0);
  float well = 1.0 - smoothstep(uFloor - 0.1, uFloor + 0.62 * (uRim - uFloor), yP);
  t += inner ? 0.85 * well * well : 0.0;
  t += inner ? 0.0 : 0.75 * exp(-max(0.0, yP - lowA) / 0.22) + 0.28 * (1.0 - clamp((yP - uDipY) / max(0.5, uRim - uDipY), 0.0, 1.0));
  t -= 0.16 * ridge * ridgeFade;
  t *= mix(0.32, 1.0, smoothstep(0.0, 0.22 + 0.4 * vn3(vec3(ang * 5.0, 1.0, 3.0)), sRim));
  // the glaze colour of each layer
  vec3 gA = mix(uKA, uCA, smoothstep(0.18, 0.85, t)); gA = mix(gA, uPA, smoothstep(1.0, 1.9, t));
  vec3 gB = mix(uKB, uCB, smoothstep(0.18, 0.85, t)); gB = mix(gB, uPB, smoothstep(1.0, 1.9, t));
  vec3 glz = mix(gA, gB, covB);
  vec4 gp = mix(uGA, uGB, covB);
  // the clay: warm, a little uneven, the iron speckle, toasted near the glaze edge and on the foot (flashing)
  vec3 q = vObj;
  vec2 sp1 = vspeck(q * 5.2, 0.55, 0.2), sp2 = vspeck(q.zxy * 1.9 + 11.0, 0.3, 0.2), sp3 = vspeck(q.yzx * 11.0 + 4.0, 0.35, 0.22);
  float spk = max(max(sp1.x, sp2.x), sp3.x * 0.7), halo = max(sp1.y, sp2.y);
  vec3 clay = uClay * (0.93 + 0.14 * vfbm(q * 2.3 + 5.0));
  float toast = inner ? 0.0 : (exp(-max(0.0, lowA - yP) / 0.5) * 0.55 + (1.0 - smoothstep(0.0, 0.9, yP)) * 0.35) * step(yP, lowA + 0.05);
  clay = mix(clay, uToast, toast * (0.6 + 0.4 * vfbm(q * 1.7)));
  clay = mix(clay, uClaySpeck, spk * 0.85);
  // wet clay: dark and mostly matte; a thin water film only in broken streaks along the rings; a paler, creamier slurry
  // collar where the clay meets the wheel
  float sheen = smoothstep(0.6, 0.76, vfbm(q * vec3(1.4, 6.5, 1.4) + 9.0)) * (0.6 + 0.4 * vn3(q * 7.0));
  float slurry = inner ? 0.0 : (1.0 - smoothstep(0.05, 0.75, yP));
  vec3 wetC = uWetClay * (0.9 + 0.18 * vfbm(q * vec3(0.9, 4.0, 0.9) + 3.0));
  wetC = mix(wetC, mix(uWetClay, uClay, 0.45) * (0.95 + 0.1 * vn3(q * 5.0)), slurry * 0.85);
  clay = mix(clay, wetC, uWet);
  // speckle through the glaze: the spot, and a soft halo where the iron bled into it; less where the glaze is thick
  float sv = gp.w * (1.0 - 0.6 * smoothstep(1.0, 1.7, t)) * (1.0 - uWet);
  glz = mix(glz, glz * mix(vec3(1.0), uToast / max(uClay, vec3(0.01)), 0.55), halo * sv * 0.35);
  glz = mix(glz, mix(uClaySpeck, uToast, 0.25), spk * sv * 0.9);
  float crk = mix(uXA, uXB, covB);
  if (crk > 0.0) { vec3 wN = inverseTransformDirection(normalize(vNormal), viewMatrix);
    vec2 cp = (abs(wN.y) > 0.75 ? vObj.xz : vec2(ang * length(vObj.xz), yP)) * 1.3; float c1 = vcrack(cp + vn3(vec3(cp * 0.8, 1.0)) * 0.6), c2 = vcrack(cp * 2.3 + 5.0);
    glz *= 1.0 - crk * 0.28 * max(c1, c2 * 0.6) * smoothstep(0.4, 0.9, t); }
  float cov = covA * (1.0 - uWet);
  diffuseColor.rgb = mix(clay, glz, cov);
  float gRough = mix(mix(0.86 + 0.08 * vfbm(q * 4.0), mix(0.66 + 0.12 * vn3(q * 3.0), 0.3, sheen * (1.0 - slurry)) + 0.15 * slurry, uWet), gp.x, cov);
  float gCoat = max(gp.y * cov, 0.32 * sheen * (1.0 - slurry) * uWet);
  float gCoatR = mix(mix(0.3, 0.1 + 0.1 * vfbm(q * vec3(2.0, 9.0, 2.0)), uWet), gp.z * (0.85 + 0.4 * vfbm(q * 3.0 + 2.0)), cov);
  // bump: the clay's grit, the glaze's faint orange peel, the speckle sitting a hair proud of the raw clay
  float gH = mix(mix(0.0022 * vn3(q * 26.0) + 0.0012 * vn3(q * 60.0) + 0.0015 * spk, 0.0012 * vn3(q * 3.5 + 1.0), cov),
    0.0016 * vn3(q * vec3(2.0, 34.0, 2.0)) + 0.0012 * vn3(q * 9.0 + 4.0), uWet);
  // light: the opening's size against the depth below the rim darkens the well; the foot and the underside see the floor
  float depth = max(0.0, uRim - yP);
  float gAO = inner ? mix(0.42, 1.0, uRimR * uRimR / (uRimR * uRimR + 1.4 * depth * depth)) : mix(0.55, 1.0, smoothstep(0.0, 1.6, yP));
  float gSun = 1.0;
  if (inner) { float tt = depth / max(uSunObj.y, 0.02); vec2 qq = vObj.xz + uSunObj.xz * tt; gSun = (1.0 - smoothstep(uRimR * 0.95, uRimR * 1.02, length(qq))) * step(0.0, uSunObj.y); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = vPerturb(-vViewPosition, normal, vec2(dFdx(gH), dFdy(gH)) * 60.0, faceDirection);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n  material.clearcoat = gCoat; material.clearcoatRoughness = clamp(gCoatR, 0.0525, 1.0);')
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= gSun;'))
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n  reflectedLight.indirectDiffuse *= gAO; reflectedLight.indirectSpecular *= mix(1.0, gAO, 0.75); clearcoatSpecularIndirect *= mix(1.0, gAO, 0.75);');
  };
  m.customProgramCacheKey = () => 'vessel-38';
  const setGlaze = (s, g) => {
    const z = glazeOf(g, ctx.palette);
    u['uC' + s].value.set(z.color); u['uP' + s].value.set(z.pool); u['uK' + s].value.set(z.break);
    u['uG' + s].value.set(z.rough, z.coat, z.coatR, z.speck); u['uX' + s].value = z.crackle || 0;
  };
  const lv = { dip: 1, mix: 0 };
  // a level 0..1 runs up the outside from the wax line to over the rim, then floods the inside from its floor
  const level = (v) => {
    const a = dims.rim - dims.dip + 0.4, b = dims.rim - dims.floor + 0.4, L = clamp(v) * (a + b);
    return v >= 1 ? [99, 99] : [dims.dip + Math.min(L, a), dims.floor + Math.max(0, L - a) - 0.05];
  };
  const w = new THREE.Vector3(), mi = new THREE.Matrix4();
  return {
    material: m, uniforms: u,
    set(s) {
      if (s.glaze != null) setGlaze('A', s.glaze);
      if (s.next != null) setGlaze('B', s.next);
      else if (s.glaze != null && lv.mix === 0) setGlaze('B', s.glaze);
      if (s.dip != null) { lv.dip = s.dip; const [o, i] = level(s.dip); u.uOut.value = o; u.uIn.value = i; }
      if (s.mix != null) { lv.mix = s.mix; const [o, i] = s.mix <= 0 ? [-9, -9] : level(s.mix); u.uOutB.value = o; u.uInB.value = i; }
      if (s.wet != null) u.uWet.value = clamp(s.wet);
      if (s.sun) u.uSun.value.copy(s.sun).normalize();
    },
    // the key light's direction in the vessel's own space, each frame (the vessel turns under the light)
    update(mesh) { mi.copy(mesh.matrixWorld).invert(); w.copy(u.uSun.value).transformDirection(mi); u.uSunObj.value.copy(w); },
  };
}

/* ------------------------------------------------------------------ mounting */

function readOpts(el, params) {
  let o = {};
  try { o = JSON.parse(el.getAttribute('data-three-opts') || '{}'); } catch { console.warn('three: data-three-opts is not JSON', el); }
  if (config.opts) o = { ...o, ...config.opts };
  const out = {};
  for (const [k, spec] of Object.entries(params || {})) {
    let v = o[k];
    if (v === undefined) {
      const attr = el.getAttribute('data-three-' + k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()));
      if (attr != null) v = typeof spec.default === 'number' ? parseFloat(attr) : typeof spec.default === 'boolean' ? attr !== 'false' : attr;
    }
    if (v === undefined) v = spec.default;
    if (typeof v === 'number' && spec.min != null) v = clamp(v, spec.min, spec.max);
    if (spec.options && !spec.options.includes(v)) v = spec.default;
    out[k] = v;
  }
  for (const k of Object.keys(o)) if (!(k in out)) out[k] = o[k];
  return out;
}

function progressOf(el) {
  const track = el.closest('[data-three-track]');
  const vh = window.innerHeight || 1;
  if (track) {
    const r = track.getBoundingClientRect();
    const run = Math.max(1, r.height - vh);
    return clamp(-r.top / run);
  }
  // the host's own pass: 0 when its top comes in at the bottom of the screen (or at scroll 0 for a host already in
  // the first screen, a hero), 1 when its bottom leaves at the top
  const r = el.getBoundingClientRect(), y = window.scrollY || 0, top = r.top + y;
  const from = Math.max(0, top - vh), to = top + r.height;
  return clamp((y - from) / Math.max(1, to - from));
}

/* ------------------------------------------------------------------ the stage: one eased progress per track */

// stage(el): the progress of a [data-three-track] (or of a host with no track), eased once and shared by the model
// and the HTML over it. It writes --three-p on el and calls every onProgress(p, raw) listener when the value moves.
// A piece mounted inside reads this value, so a caption and the model never drift apart. With no piece (an HTML
// stage: a pinned screen, a drawing) call it yourself: import { stage } from kit.js; stage(track, { onProgress }).
// Three.js is not loaded by this. Returns { el, p, raw, on(fn), tick(now), hold(p), destroy() }.
const stages = HAS_DOM ? new WeakMap() : null;
export function stage(el, options = {}) {
  let st = stages.get(el);
  if (st) { if (options.onProgress) st.on(options.onProgress); return st; }
  const listeners = [];
  let last = 0, lastNow = -1, raf = 0, visible = false, written = '', held = false;
  st = {
    el, p: 0, raw: 0, isTrack: el.hasAttribute('data-three-track'),
    on(fn) { listeners.push(fn); fn(st.p, st.raw); return st; },
    // one step of the easing; safe to call from several loops in one frame (the same timestamp steps once)
    tick(now = performance.now()) {
      if (held || now === lastNow) return st.p;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = lastNow = now;
      st.raw = progressOf(el);
      st.p += (st.raw - st.p) * (1 - Math.exp(-dt * 7));
      if (Math.abs(st.raw - st.p) < 1e-4) st.p = st.raw;
      apply();
      return st.p;
    },
    // a fixed progress (a still, a poster): the scroll no longer moves it
    hold(p) { held = true; st.raw = st.p = p; apply(); },
    destroy() { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('scroll', kick); stages.delete(el); },
  };
  function apply() {
    const v = st.p.toFixed(4);
    if (v === written) return;
    written = v;
    el.style.setProperty('--three-p', v);
    scrub();
    for (const fn of listeners) fn(st.p, st.raw);
  }
  // captions: <div data-three-caption="0.2 0.38" data-three-side="right">...</div> anywhere inside the track is
  // shown while the progress is inside its window: in over 0.05 of the progress from 48px below, out over 0.04 to
  // 24px above (data-three-in / data-three-out change the two spans; --three-caption-travel the distance). A window
  // that starts at 0 is there from the first frame; one that ends at 1 stays. The runtime writes --cap (0..1) and
  // --cap-y (1 below .. 0 in place .. -0.5 above) and sets data-three-on while it shows; kit.css turns them into
  // opacity and travel, only while the track is pinned. The side is the page's choice per caption: put it where
  // the picture is calm (left, right, bottom), never over the object.
  const caps = [...el.querySelectorAll('[data-three-caption]')].map((c) => {
    const [from, to] = (c.getAttribute('data-three-caption') || '').trim().split(/[\s,]+/).map(Number);
    const num = (a, d) => { const v = parseFloat(c.getAttribute(a)); return v > 0 ? v : d; };
    return { c, from: from || 0, to: to > 0 ? to : 1, tin: num('data-three-in', 0.05), tout: num('data-three-out', 0.04), key: '' };
  });
  st.captions = caps.length;
  // The pin. kit.css pins .three-stage (sticky, the track tall) only under .three-pin, and only this sets it: on a
  // track, with a fine pointer (touch: add data-three-touch="pin" to pin there too), at least data-three-min px
  // wide (default 700), without prefers-reduced-motion, and, when the track holds a 3D piece, with WebGL. Everything
  // else (no script, touch, reduced motion, a narrow window, WebGL lost) is the stack: the track at its natural
  // height, each caption a block in the flow with its still (img.three-still) and the canvas host hidden.
  const pinListeners = [];
  st.pinned = false;
  st.onPin = (fn) => { pinListeners.push(fn); return st; };
  st.failed = false;   // set by a piece whose WebGL failed: back to the stack
  st.repin = () => {
    if (!st.isTrack) return;
    const min = parseFloat(el.getAttribute('data-three-min')) || 700;
    const has3d = !!el.querySelector('[data-three]');
    const touch = matchMedia('(hover: none) and (pointer: coarse)').matches && el.getAttribute('data-three-touch') !== 'pin';
    const on = config.still || (!reducedMotion() && !touch && window.innerWidth >= min && !st.failed
      && !(has3d && (config.fallback || !('WebGLRenderingContext' in window))));
    if (on === st.pinned) return;
    st.pinned = on;
    el.classList.toggle('three-pin', on);
    for (const fn of pinListeners) fn(on);
  };
  st.repin();
  if (st.isTrack) {
    window.addEventListener('resize', st.repin, { passive: true });
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', st.repin);
  }
  function scrub() {
    for (const k of caps) {
      const a = k.from <= 0 ? 1 : ease.out(clamp((st.p - k.from) / k.tin)), b = k.to >= 1 ? 1 : ease.out(clamp((k.to - st.p) / k.tout));
      const show = Math.min(a, b), y = a < 1 ? 1 - a : -(1 - b) * 0.5;
      const key = show.toFixed(3) + y.toFixed(3);
      if (key === k.key) continue;
      k.key = key;
      k.c.style.setProperty('--cap', show.toFixed(3));
      k.c.style.setProperty('--cap-y', y.toFixed(3));
      k.c.toggleAttribute('data-three-on', show > 0.01);
    }
  }
  // its own loop runs only while the value is still moving and the element is on screen
  function loop(now) { raf = 0; st.tick(now); if (visible && !held && st.p !== st.raw) raf = requestAnimationFrame(loop); }
  function kick() { if (!raf && visible && !held) { last = 0; raf = requestAnimationFrame(loop); } }
  const io = new IntersectionObserver((ents) => { for (const e of ents) visible = e.isIntersecting; kick(); });
  stages.set(el, st);
  st.raw = st.p = config.still ? 0 : progressOf(el);
  if (config.still) held = true;
  apply();
  if (options.onProgress) st.on(options.onProgress);
  if (!config.still) { io.observe(el); window.addEventListener('scroll', kick, { passive: true }); window.addEventListener('resize', kick, { passive: true }); }
  return st;
}

function reducedMotion() { return HAS_DOM && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }

function setupPoster(el) {
  el.classList.add('three');
  const src = el.getAttribute('data-three-poster');
  let img = el.querySelector(':scope > img.three-poster');
  if (src && !img) {
    let poster;
    try { poster = new URL(src, document.baseURI); } catch { return null; }
    const localFile = location.protocol === 'file:' && poster.protocol === 'file:' && !poster.host;
    const sameOrigin = poster.protocol === 'http:' && poster.origin === location.origin;
    if (poster.username || poster.password || !(localFile || sameOrigin || poster.protocol === 'https:')) return null;
    img = document.createElement('img');
    img.className = 'three-poster'; img.alt = ''; img.setAttribute('aria-hidden', 'true');
    img.decoding = 'async'; img.src = poster.href;
    el.prepend(img);
  }
  return img;
}

export function mount(el, piece, options = {}) {
  const rec = { el, id: piece.id, state: 'poster', frames: 0, error: null, info: null };
  registry.push(rec);
  const poster = setupPoster(el);
  el.dataset.threeState = 'poster';
  const set = (s) => { rec.state = s; el.dataset.threeState = s; };
  const reduced = reducedMotion();
  const hasPoster = !!poster?.getAttribute('src');
  // the eased progress lives on the track (or on the host): the page's HTML reads the same number
  const st = stage(el.closest('[data-three-track]') || el, { onProgress: options.onProgress });
  rec.stage = st;
  if (config.fallback || !('WebGLRenderingContext' in window)) { set('fallback'); return rec; }
  if (reduced && hasPoster && !config.still) { set('still'); return rec; }
  // WebGL failed after the pin was set: the track goes back to the stack of stills
  let begun = false;
  const fail = () => { set('fallback'); if (st.isTrack) { st.failed = true; st.repin(); } };
  // inside a track that is not pinned (touch, a narrow window): the still; it starts when the track pins
  if (st.isTrack && !st.pinned) {
    set('still');
    st.onPin((on) => { if (on && rec.state === 'still' && !begun) begin(); });
    return rec;
  }
  begin();
  return rec;

  function begin() {
  begun = true;

  let started = false, visible = false, running = false, raf = 0, api = null, ctx = null, last = 0, t0 = 0;
  const stillOnly = config.still || reduced;

  const io = new IntersectionObserver((ents) => {
    for (const e of ents) {
      visible = e.isIntersecting;
      if (visible && !started) start();
      else if (api) visible ? resume() : pause();
    }
  }, { rootMargin: config.margin });
  // a second observer with no margin decides drawing: frames only while some of the host is on screen
  const io2 = new IntersectionObserver((ents) => { for (const e of ents) { onScreen = e.isIntersecting; onScreen ? resume() : pause(); } });
  let onScreen = false;
  io.observe(el);

  async function start() {
    started = true; set('loading');
    try {
      const THREE = await loadThree();
      const canvas = document.createElement('canvas');
      canvas.className = 'three-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, config.maxDpr));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.setClearColor(0x000000, 0);
      el.insertBefore(canvas, el.querySelector(':scope > img.three-poster')?.nextSibling || el.firstChild);
      const seedAttr = el.getAttribute('data-three-seed');
      const seed = seedAttr != null ? parseInt(seedAttr, 10) || 1 : 7;
      ctx = {
        THREE, el, canvas, renderer, scene: new THREE.Scene(), camera: null,
        opts: readOpts(el, piece.params), palette: readPalette(el), seed, rand: rng(seed),
        p: 0, raw: 0, t: 0, still: stillOnly, w: 1, h: 1,
        kit: { keyed, studioEnv, stageTexture, stageColours, brushed, footOcclusion, lathe, sweep, vessel, vesselProfile, glazeOf, GLAZES, contactShadow, labelTexture, placeLabels, pageFont, noise2, rng, mixHex, isDark, clamp, lerp, smooth, ease },
      };
      if (stillOnly) st.hold(piece.posterAt ?? 0.35); else st.tick();
      ctx.raw = st.raw; ctx.p = st.p;
      api = await piece.mount(ctx);
      if (!ctx.camera) throw new Error('piece made no camera');
      // the stage on a pale ground (stageTexture): replaces no background but a flat colour (glass sets the page's)
      if (stageWanted(el, ctx.palette) && (!ctx.scene.background || ctx.scene.background.isColor)) {
        const cs = getComputedStyle(el), at = (cs.getPropertyValue('--three-stage-light').trim().match(/-?[\d.]+/g) || []).map(Number);
        const v0 = Array.isArray(ctx.opts.views) && ctx.opts.views[0], shift = Number(v0 && v0.shift != null ? v0.shift : ctx.opts.shift) || 0;   // the pool behind where the object first stands
        ctx.stage = stageTexture(ctx, { tone: cssToHex(cs.getPropertyValue('--three-stage-tone').trim(), '') || undefined, light: at.length === 2 ? [at[0] / 100, at[1] / 100] : [clamp(0.5 + shift, 0.15, 0.85), 0.4] });
        ctx.scene.background = ctx.stage;
      }
      const ro = new ResizeObserver(() => resize());
      ro.observe(el);
      rec.ro = ro;
      resize();
      el.__three = {
        pause, resume, ctx, rec,
        snapshot(type = 'image/png', quality = 0.9, at) {
          const p = at ?? (piece.posterAt ?? 0.35);
          st.hold(p); ctx.raw = ctx.p = p; ctx.t = piece.posterTime ?? 0;
          // a JPEG has no alpha: paint the page's ground behind a transparent piece
          const opaque = type === 'image/jpeg' && !ctx.scene.background;
          if (opaque) renderer.setClearColor(ctx.palette.bg, 1);
          api.frame(ctx.t, 0, true); renderer.render(ctx.scene, ctx.camera);
          const url = canvas.toDataURL(type, quality);
          if (opaque) renderer.setClearColor(0x000000, 0);
          return url;
        },
        destroy() { pause(); io.disconnect(); io2.disconnect(); ro.disconnect(); api.destroy?.(); ctx.stage?.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); set('poster'); },
      };
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); pause(); fail(); });
      t0 = performance.now();
      draw(t0);       // first frame now, so the canvas replaces the poster without a blank beat
      el.classList.add('three-live');
      if (stillOnly) { set('still'); return; }
      set('live');
      io2.observe(el);
      document.addEventListener('visibilitychange', () => (document.hidden ? pause() : onScreen && resume()));
    } catch (err) {
      rec.error = String(err && err.message || err);
      console.warn('three: ' + piece.id + ' fell back to its poster: ' + rec.error);
      fail();
      el.classList.remove('three-live');
      el.querySelector(':scope > canvas.three-canvas')?.remove();
    }
  }

  function resize() {
    if (!ctx) return;
    const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight);
    if (w === ctx.w && h === ctx.h) return;
    ctx.w = w; ctx.h = h;
    ctx.renderer.setSize(w, h, false);
    ctx.camera.aspect = w / h; ctx.camera.updateProjectionMatrix();
    api.resize?.(w, h);
    if (!running) draw(performance.now());
  }
  function draw(now) {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    if (!stillOnly) {
      st.tick(now);
      ctx.raw = st.raw; ctx.p = st.p;
      ctx.t = (now - t0) / 1000;
    }
    api.frame(ctx.t, dt, stillOnly);
    ctx.renderer.render(ctx.scene, ctx.camera);
    rec.frames++;
    rec.info = { calls: ctx.renderer.info.render.calls, triangles: ctx.renderer.info.render.triangles, textures: ctx.renderer.info.memory.textures, geometries: ctx.renderer.info.memory.geometries };
  }
  // the frame-time governor (fix-39 item 7, r19 Halde: the thrown piece on a CPU renderer held the main thread until
  // the gate's checker timed out). Over the last 6 frames, a median frame time over 40 ms lowers the pixel ratio
  // (x0.7, down to 0.5), then draws every other frame, then every third; one frame over 250 ms or a draw over 120 ms
  // goes to the floor and every other frame at once; after a draw the next one waits at least as long as that draw
  // took, so the page's own work (and a checker's) always gets half the main thread. rec.governor = { dpr, every, median } for tests and tools.
  const gov = { dpr: Math.min(window.devicePixelRatio || 1, config.maxDpr), every: 1, n: 0, times: [], prev: 0, wait: 0, waited: 0 };
  rec.governor = { dpr: gov.dpr, every: 1, median: 0 };
  function govern(now, cost) {
    // (the time a frame takes: the gap since the last draw less the governor's own wait, per frame drawn or skipped)
    const gap = gov.prev ? Math.max(0, now - gov.prev - gov.waited) / gov.every : 0;
    if (gov.prev) gov.times.push(gap);
    gov.prev = now; gov.waited = 0;
    const floor = 0.5;
    // (one frame over 250 ms, or a draw over 120 ms: a CPU renderer; the floor and every other frame at once)
    let worse = cost > 120 || gap > 250 ? 2 : 0;
    if (!worse && gov.times.length >= 6) {
      const m = gov.times.slice(-6).sort((a, b) => a - b)[3];
      rec.governor.median = Math.round(m);
      if (m > 40) worse = 1;
    }
    if (worse) {
      gov.times = [];
      if (gov.dpr > floor + 0.01) gov.dpr = worse === 2 ? floor : Math.max(floor, Math.round(gov.dpr * 0.7 * 100) / 100);
      else gov.every = Math.min(3, gov.every + 1);
      if (worse === 2) gov.every = Math.max(gov.every, 2);
      ctx.renderer.setPixelRatio(gov.dpr); ctx.renderer.setSize(ctx.w, ctx.h, false);
      rec.governor.dpr = gov.dpr; rec.governor.every = gov.every;
    }
    gov.wait = cost > 16 ? cost : 0;
  }
  function loop(now) {
    if (!running) return;
    if (++gov.n % gov.every === 0) { const t = performance.now(); draw(now); govern(now, performance.now() - t); }
    if (gov.wait) { const w = gov.wait; gov.wait = 0; gov.waited = w; raf = 0; timer = setTimeout(() => { timer = 0; if (running) raf = requestAnimationFrame(loop); }, w); }
    else raf = requestAnimationFrame(loop);
  }
  let timer = 0;
  function resume() { if (running || !api || stillOnly || !onScreen || document.hidden) return; running = true; last = 0; gov.prev = 0; gov.waited = 0; gov.times = []; set('live'); raf = requestAnimationFrame(loop); }
  function pause() { if (!running) { if (api && !stillOnly && rec.state === 'live') set('paused'); return; } running = false; cancelAnimationFrame(raf); clearTimeout(timer); timer = 0; set('paused'); }
  }
}

// mount every [data-three] host under root. A host names its piece by id; the piece module is loaded from
// <id>/piece.js next to this file (or options.pieces[id], a module already imported).
export async function mountAll(root = document, options = {}) {
  const hosts = [...root.querySelectorAll('[data-three]')].filter((el) => !el.__threeMounted);
  if (hosts.length > 1) console.warn('three: ' + hosts.length + ' 3D pieces on one page; the kit is made for one');
  const out = [];
  for (const el of hosts) {
    el.__threeMounted = true;
    const id = el.getAttribute('data-three');
    try {
      const mod = options.pieces?.[id] || (await import(new URL(`./${id}/piece.js`, import.meta.url).href)).default;
      out.push(mount(el, mod, options));
    } catch (err) {
      console.warn('three: no piece ' + id + ': ' + (err && err.message));
      el.classList.add('three'); el.dataset.threeState = 'fallback';
      registry.push({ el, id, state: 'fallback', frames: 0, error: String(err) });
    }
  }
  return out;
}

export default { mount, mountAll, stage, config, loadThree, readPalette };

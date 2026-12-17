/* Aster - own motion. The kit carries the 3D runtime (../../three/kit.js: lazy start, pause, poster, DPR cap) and
   the smooth wheel (../../architecture/architecture.js). This file: the spine's mode switch and scrubbed captions,
   line reveals, and three scroll-linked moves (depth, a mask that opens, a line that drifts). Transforms, opacity
   and custom properties only. */
import { mount } from '../../three/kit.js';
import piece from './kettle/piece.js';

const d = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mqSpine = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
const mqReduced = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------------- the spine ---------------- */
const host = document.querySelector('[data-three]');
const stage = document.querySelector('.spine__stage');
const orderHost = document.querySelector('.order__canvas');
const caps = [...document.querySelectorAll('.cap')];
// when each caption is in: [in from, in to, out from, out to] of the track's progress (the piece's keys are at
// 0, .20, .38, .55 and .70; the water runs .685 to .80; the next scene slides over from .80)
const WIN = [[-1, -1, 0.04, 0.085], [0.12, 0.17, 0.235, 0.275], [0.30, 0.35, 0.415, 0.455], [0.475, 0.52, 0.585, 0.62], [0.69, 0.76, 2, 3]];
let failed = false, mounted = false;
const hasGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();

function onP(p) {
  for (let i = 0; i < caps.length; i++) {
    const w = WIN[i], a = i === 0 ? 1 : smooth(w[0], w[1], p), z = smooth(w[2], w[3], p), o = a * (1 - z);
    const c = caps[i];
    c.style.opacity = o.toFixed(3);
    c.style.transform = `translate3d(0, ${((1 - a) * 48 - z * 48).toFixed(1)}px, 0)`;
    c.classList.toggle('is-on', o > 0.5);
  }
  stage.style.setProperty('--pour', smooth(0.6, 0.74, p).toFixed(3));
}
function mode() {
  const on = mqSpine.matches && hasGL && !failed;
  d.classList.toggle('spine-on', on);
  if (on && !mounted) {
    mounted = true;
    host.__onP = onP;
    mount(host, piece);
    mount(orderHost, piece);   // the order's kettle: the same piece, held at its first view, turning a little as it passes
    // no WebGL after all (context lost, a blocked GPU): back to the stack of stills
    new MutationObserver(() => { if (host.dataset.threeState === 'fallback') { failed = true; mode(); } }).observe(host, { attributes: true, attributeFilter: ['data-three-state'] });
  }
  if (!on) for (const c of caps) { c.style.opacity = ''; c.style.transform = ''; c.classList.remove('is-on'); }
  measure();
}
mqSpine.addEventListener('change', mode);

/* ---------------- reveals: small, once ---------------- */
const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.rv, .rv-f').forEach((el) => { if (el.closest('.cap--hero')) requestAnimationFrame(() => el.classList.add('in')); else io.observe(el); });

/* ---------------- scroll-linked: depth, open, drift ---------------- */
const depth = [...document.querySelectorAll('[data-depth]')].map((el) => ({ el, box: el.closest('section'), k: 1 - parseFloat(el.dataset.depth) }));
const opens = [];
const drifts = [...document.querySelectorAll('[data-drift]')].map((el) => ({ el, box: el.closest('section'), k: parseFloat(el.dataset.drift) }));
let vh = innerHeight, queued = false;
function measure() {
  vh = innerHeight;
  const y = scrollY;
  for (const it of [...depth, ...drifts]) { const r = it.box.getBoundingClientRect(); it.top = r.top + y; it.h = r.height; }
  for (const it of opens) { const r = it.el.getBoundingClientRect(); it.top = r.top + y; it.h = r.height; }
  frame();
}
function frame() {
  queued = false;
  if (mqReduced.matches) return;
  const y = scrollY;
  for (const it of depth) {
    const mid = it.top + it.h / 2 - (y + vh / 2);            // the section's centre against the screen's
    if (Math.abs(mid) > vh + it.h) continue;
    it.el.style.transform = `translate3d(0, ${(-mid * it.k).toFixed(1)}px, 0)`;
  }
  for (const it of opens) {
    const p = smooth(0, 1, clamp((y + vh - it.top) / (vh * 0.85)));   // 0 as its top enters, 1 when it has risen 85% of a screen
    it.el.style.setProperty('--open-x', ((1 - p) * 16).toFixed(2) + '%');
    it.el.style.setProperty('--open-y', ((1 - p) * 9).toFixed(2) + '%');
  }
  for (const it of drifts) {
    const p = clamp((y + vh - it.top) / (vh + it.h));          // 0 entering, 1 leaving
    it.el.style.transform = `translate3d(${((p - 0.5) * it.k * innerWidth).toFixed(1)}px, 0, 0)`;
  }
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(frame); } }, { passive: true });
addEventListener('resize', measure);
addEventListener('load', measure);
document.fonts?.ready.then(measure);

/* ---------------- the order: the finish changes the picture ---------------- */
const pics = [...document.querySelectorAll('.order__pic img')];
document.querySelectorAll('.finish input').forEach((r) => r.addEventListener('change', () => { for (const im of pics) im.classList.toggle('is-on', im.dataset.finish === r.value); orderHost.dataset.finish = r.value; orderHost.__setFinish?.(r.value); }));
document.querySelector('.order__form')?.addEventListener('submit', (e) => e.preventDefault());

mode();

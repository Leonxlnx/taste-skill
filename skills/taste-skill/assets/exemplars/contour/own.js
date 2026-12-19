/* Contour - own motion. The kit carries the smooth wheel (../../architecture/architecture.js). This file: the
   pinned screen whose states are scrubbed by the scroll, line reveals, depth on the photographs, and the route that
   draws again in the close. Transforms, opacity, custom properties and SVG attributes of the one live board only. */
const d = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mqSpine = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
const mqReduced = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s) => document.querySelector(s);

/* ---------------- the screen ---------------- */
const track = $('.spine'), win = $('.win'), caps = [...document.querySelectorAll('.cap')];
const u = { cam: $('#u-cam'), route: $('#u-route'), way: $('#u-way'), stats: $('#u-stats'), profile: $('#u-profile'), wind: $('#u-wind'), arrows: $('#u-arrows'), tail: $('#u-tail'), device: $('#u-device'), top: $('#u-top'), marker: $('#u-marker'), rect: $('#pf-rect'), cursor: $('#pf-cursor') };
const routeEl = $('#b-route'), tKm = $('#t-km'), tTime = $('#t-time'), tDir = $('#t-dir'), tKmh = $('#t-kmh');
const KM = parseFloat(tKm.textContent), LEN = routeEl.getTotalLength();
// the track's progress: hero 0-.08, draw .09-.24, climbs .27-.42, wind .45-.60, send .63-.78; the next scene slides over from .81
const WIN = [[-1, -1, 0.02, 0.07], [0.08, 0.12, 0.235, 0.265], [0.265, 0.30, 0.415, 0.445], [0.445, 0.48, 0.60, 0.63], [0.63, 0.67, 2, 3]];
const DIRS = ['NW', 'NW', 'NNW', 'NNW', 'N'];
const CAM = [[0, 930, 500, 1.3], [0.09, 800, 500, 1], [0.24, 800, 500, 1], [0.31, 900, 520, 1.3], [0.42, 900, 520, 1.3], [0.49, 820, 500, 1.06], [0.6, 820, 500, 1.06], [0.69, 960, 500, 1.22], [1, 960, 500, 1.22]];
let p = 0, raw = 0, running = false, last = 0, on = false, lastTxt = '';

function apply() {
  const dock = smooth(0.0, 0.09, p);
  win.style.transform = `translate3d(0, ${((1 - dock) * 31).toFixed(2)}svh, 0)`;
  for (let i = 0; i < caps.length; i++) {
    const w = WIN[i], a = i === 0 ? 1 : smooth(w[0], w[1], p), z = smooth(w[2], w[3], p), o = a * (1 - z), c = caps[i];
    c.style.opacity = o.toFixed(3);
    c.style.transform = `translate3d(0, ${((1 - a) * 40 - z * 40).toFixed(1)}px, 0)`;
    c.classList.toggle('is-on', o > 0.5);
  }
  // the camera: close on the climb in the hero, whole for the drawing, in on the climb for the profile, wide for the
  // wind, then over to the side the bike computer comes in from. Only the map moves; the panels are the app's chrome.
  let k = 0; while (k < CAM.length - 2 && p > CAM[k + 1][0]) k++;
  const A = CAM[k], B = CAM[k + 1], ct = smooth(A[0] + 0.02, B[0], p);
  const cx = lerp(A[1], B[1], ct), cy = lerp(A[2], B[2], ct), cz = lerp(A[3], B[3], ct);
  u.cam.setAttribute('transform', `translate(800 500) scale(${cz.toFixed(4)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`);
  // 1 draw: the taps appear in turn and the line runs between them; the distance counts with it
  // in the hero the finished route is on the map; as the screen docks it runs back to the start, then is drawn tap by tap
  const draw = p < 0.09 ? 1 - smooth(0.012, 0.082, p) : clamp((p - 0.09) / 0.15);
  u.route.style.strokeDasharray = '1 1.2';
  u.route.style.strokeDashoffset = (1 - draw).toFixed(4);
  u.route.style.opacity = draw > 0.002 ? 1 : 0;
  u.way.style.setProperty('--tap', (draw * 8.6).toFixed(2));
  u.stats.style.opacity = '1';
  const km = (draw * KM).toFixed(1);
  if (tKm.textContent !== km) tKm.textContent = km;
  // 2 climbs: the profile rises, is revealed left to right, and a marker rides the route with its cursor
  const up = smooth(0.26, 0.3, p), ride = clamp((p - 0.295) / 0.125);
  u.profile.style.transform = `translateY(${((1 - up) * 250).toFixed(1)}px)`;
  u.profile.style.opacity = up.toFixed(3);
  u.rect.setAttribute('width', (34 + ride * 1194).toFixed(1));
  const showM = smooth(0.29, 0.3, p) * (1 - smooth(0.425, 0.44, p));
  u.marker.style.opacity = showM.toFixed(3); u.cursor.style.opacity = showM.toFixed(3);
  if (showM > 0) { const pt = routeEl.getPointAtLength(ride * LEN); u.marker.setAttribute('cx', pt.x.toFixed(1)); u.marker.setAttribute('cy', pt.y.toFixed(1)); u.cursor.setAttribute('transform', `translate(${(34 + ride * 1160).toFixed(1)} 0)`); }
  // 3 wind: the panel, the arrows and the tailwind stretches; the hour moves from 07:00 to 11:00 and the wind turns
  const wIn = smooth(0.445, 0.48, p), wOut = smooth(0.605, 0.635, p), wind = wIn * (1 - wOut), hour = clamp((p - 0.48) / 0.115);
  u.wind.style.opacity = wind.toFixed(3); u.wind.style.transform = `translateX(${((1 - wIn) * 60 + wOut * 60).toFixed(1)}px)`;
  u.arrows.style.opacity = (wind * 0.9).toFixed(3); u.tail.style.opacity = wind.toFixed(3);
  const wd = lerp(42, 86, hour);
  u.arrows.style.setProperty('--wd', wd.toFixed(1) + 'deg'); u.wind.style.setProperty('--wd', wd.toFixed(1) + 'deg'); u.wind.style.setProperty('--wt', hour.toFixed(3));
  const half = Math.round(hour * 8), txt = String(7 + Math.floor(half / 2)).padStart(2, '0') + ':' + (half % 2 ? '30' : '00');
  if (txt !== lastTxt) { lastTxt = txt; tTime.textContent = txt; tDir.textContent = DIRS[Math.min(4, Math.floor(hour * 5))]; tKmh.textContent = String(Math.round(lerp(9, 21, hour))); }
  // 4 send: the bike computer comes in and the button says so
  const dev = smooth(0.635, 0.68, p);
  u.device.style.opacity = dev.toFixed(3); u.device.style.transform = `translateX(${((1 - dev) * 120).toFixed(1)}px)`;
  u.top.style.setProperty('--sent', smooth(0.7, 0.73, p).toFixed(3));
}
function readRaw() { const r = track.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); }
function loop(now) {
  if (!running) return;
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
  raw = readRaw();
  p += (raw - p) * (1 - Math.exp(-dt * 8));
  if (Math.abs(raw - p) < 1e-4) p = raw;
  apply();
  const r = track.getBoundingClientRect();
  if (p === raw && (r.bottom < 0 || r.top > innerHeight)) { running = false; return; }
  requestAnimationFrame(loop);
}
const kick = () => { if (on && !running) { running = true; last = 0; requestAnimationFrame(loop); } };
function mode() {
  on = mqSpine.matches;
  d.classList.toggle('spine-on', on);
  if (on) { p = raw = readRaw(); apply(); kick(); }
  else {
    for (const c of caps) { c.style.opacity = ''; c.style.transform = ''; c.classList.remove('is-on'); }
    tKm.textContent = KM.toFixed(1); tTime.textContent = '09:00'; tDir.textContent = 'NW'; tKmh.textContent = '14';
  }
  measure();
}
mqSpine.addEventListener('change', mode);

/* ---------------- reveals ---------------- */
const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.rv, .rv-f').forEach((el) => { if (el.closest('.cap--hero')) requestAnimationFrame(() => el.classList.add('in')); else io.observe(el); });

/* ---------------- depth, and the route in the close ---------------- */
const depth = [...document.querySelectorAll('[data-depth]')].map((el) => ({ el, box: el.closest('section, figure'), k: 1 - parseFloat(el.dataset.depth) }));
const draws = [...document.querySelectorAll('[data-draw]')].map((el) => ({ el, box: el.closest('footer, section') }));
let vh = innerHeight, queued = false;
function measure() {
  vh = innerHeight; const y = scrollY;
  for (const it of [...depth, ...draws]) { const r = it.box.getBoundingClientRect(); it.top = r.top + y; it.h = r.height; }
  frame();
}
function frame() {
  queued = false;
  if (mqReduced.matches) return;
  const y = scrollY;
  for (const it of depth) { const mid = it.top + it.h / 2 - (y + vh / 2); if (Math.abs(mid) > vh + it.h) continue; it.el.style.transform = `translate3d(0, ${(-mid * it.k).toFixed(1)}px, 0)`; }
  for (const it of draws) { const k = clamp((y + vh * 0.9 - it.top) / Math.max(1, it.h * 0.9)); it.el.style.strokeDasharray = '1 1.2'; it.el.style.strokeDashoffset = (1 - k).toFixed(4); it.el.style.opacity = k > 0.002 ? 1 : 0; }
}
addEventListener('scroll', () => { kick(); if (!queued) { queued = true; requestAnimationFrame(frame); } }, { passive: true });
addEventListener('resize', () => { measure(); kick(); });
addEventListener('load', measure);
document.fonts?.ready.then(measure);
mode();

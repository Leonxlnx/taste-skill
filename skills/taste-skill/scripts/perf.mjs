#!/usr/bin/env node
/*
  taste-skill perf.mjs - a performance check for a built page. Node 22 or later, no packages.

    node <skill>/scripts/perf.mjs <page.html | folder | http(s) url> [--profile <own chrome dir>] [--json <file to write>] [--w 1440 --w 390] [--runs 3] [--port 5740] [--root <dir>]

  A file or folder is served by a small local http server (ports 5740-5749, or the --port named and the 9 after it, text gzipped like a static host),
  because module scripts do not load from file://. --root serves from that folder instead (a built site whose links start at its root, /style.css). Then ONE headless Chrome on the CPU (--headless=new
  --disable-gpu --use-angle=swiftshader --enable-unsafe-swiftshader) loads the page at 1440x900 and at 390x844 over the
  Chrome DevTools Protocol, waits until the effects near the viewport are mounted, scrolls to the bottom one screen at a
  time, and measures. Chrome is closed by its own PID. At 1440 one steady scroll counts long frames; no soak.

  Timing (long tasks, blocking time, FCP, LCP, layout shift) is the MEDIAN of --runs loads (default 3), with the spread
  printed, because one CPU sample is noise. Host CPU load is sampled before and after; a busy host (over 50%) is reported
  and caps the timing verdicts at WARN. --json writes the result to the file named and nothing else. A local page with
  a .taste-skill folder beside it (or one or two folders up) also gets .taste-skill/perf.json: the finish gate reads it,
  and each FAIL there is a FAIL of the gate while the page and the files it loads are unchanged since the run.

  Reports PASS / WARN / FAIL per check against the budget in references/perf.md:
    bytes by type + total, requests, fonts (families, files), JS parsed (a dealt 3D big piece that loads three.js lazily
    counts three.js, kit.js and its piece on its own line, lib/perf-big.mjs), images (size attrs, lazy below the fold,
    oversized or upscaled; <img>, CSS background and SVG <image>), WebGL contexts at load / after the scroll / peak,
    long tasks, FCP, LCP, layout shift, effect / object / component modules loaded but never mounted, broken requests;
    at 1440 the scroll smoothness (the whole page scrolled at a steady 1500 px/s: FAIL when over 5% of the frames take
    over 50 ms or one takes over 200 ms, WARN over 2% or 100 ms, the worst section named) and a WebGL library (three.js,
    ogl, pixi, regl, babylon) on a page whose plan.json deals no 3D piece (FAIL).
  FCP and LCP are CPU-rendered: compare pages with each other, never with field data. With WebGL on, SwiftShader runs
  the shaders on the CPU: the timing verdicts come from loads where every WebGL piece shows its still fallback, which
  is a proxy (it does not measure shader compile or link on a real GPU).
  --profile: the Chrome profile, a folder of its own in the OS temp folder or the project's .taste-skill folder, never
  outside the project; a relative one that leads out of the current folder (../prof) is replaced, with a warning, by
  .taste-skill/chrome-perf.
  Exit code 1 when any check FAILs, 2 when the run timed out (partial results are printed).
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { startChrome, CPU_GL } from './lib/browser.mjs';
import { serveFolder } from './lib/serve.mjs';
import { writeFile } from './lib/files.mjs';
import { BIG3_KB, bigPieceJs, planBigThree } from './lib/perf-big.mjs';

const args = process.argv.slice(2);
const pos = [], widths = [];
let profileArg = null, jsonOut = null, rootArg = null, RUNS = 3, PORT0 = 5740;
const die = m => { console.error('perf: ' + m); process.exit(1); };
const val = i => { const v = args[i + 1]; if (v == null || v.startsWith('--')) die(args[i] + ' needs a value'); return v; };
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--profile') profileArg = val(i++);
  else if (args[i] === '--json') jsonOut = val(i++);
  else if (args[i] === '--root') rootArg = path.resolve(val(i++));
  else if (args[i] === '--w') { const w = +val(i++); if (!(w >= 200 && w <= 4000)) die('--w needs a width in px'); widths.push(w); }
  else if (args[i] === '--port') { PORT0 = parseInt(val(i++), 10); if (!(PORT0 >= 1024 && PORT0 <= 65500)) die('--port needs a port from 1024 to 65500'); }
  else if (args[i] === '--runs') RUNS = Math.max(1, Math.min(9, parseInt(val(i++), 10) || 3));
  else if (args[i].startsWith('--')) die('unknown option ' + args[i]);
  else pos.push(args[i]);
}
if (!pos.length) die('usage: perf.mjs <page.html | folder | url> [--profile <dir in the OS temp folder or .taste-skill>] [--json file] [--w 1440 --w 390] [--runs 3] [--port 5740] [--root <dir>]');
if (!widths.length) widths.push(1440, 390);
const target = pos[0];
const STARTED = Date.now();   // perf.json's time: a file changed after the run began makes the run stale
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------------------------------------------------------------- budget */
// [warn above, fail above]; lower is better. Sizes are KiB (1024 bytes).
const B = {
  totalKB: [1500, 3000], imagesKB: [1200, 2400], oneImageKB: [350, 700], jsKB: [450, 900], cssKB: [120, 250],
  fontKB: [160, 320], fontFamilies: [2, 3], fontFiles: [4, 6], requests: [60, 110],
  glPeak: [4, 4], glCreated: [12, 24], blockingMs: [1500, 4000], longTasks: [8, 20],
  fcp: [2500, 4500], lcp: [4500, 8000], cls: [0.1, 0.25], unmounted: [0, 2],
  // scroll smoothness at 1440 (clean-1 item 5): the share of frames over 50 ms in percent, and the slowest frame in ms
  longFramePct: [2, 5], worstFrameMs: [100, 200],
};
const rate = (v, [w, f]) => (v > f ? 'FAIL' : v > w ? 'WARN' : 'PASS');
const count = n => (n === 0 ? 'PASS' : n > 3 ? 'FAIL' : 'WARN');   // 1 to 3 WARN, 4 or more FAIL
const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
const spread = (a, f = Math.round) => (a.length > 1 ? `${f(Math.min(...a))}..${f(Math.max(...a))}` : '');

/* ---------------------------------------------------------------- host load */
const cpuSnap = () => os.cpus().reduce((a, c) => { const t = c.times; a.idle += t.idle; a.all += t.user + t.nice + t.sys + t.idle + t.irq; return a; }, { idle: 0, all: 0 });
async function hostLoad(ms = 1200) {
  const a = cpuSnap(); await sleep(ms); const b = cpuSnap();
  const all = b.all - a.all; return all > 0 ? Math.round((1 - (b.idle - a.idle) / all) * 100) : 0;
}

/* ---------------------------------------------------------------- chrome + server */
// lib/serve.mjs: 127.0.0.1 only, GET and HEAD, nothing outside the served folder (links and junctions followed first);
// text files gzipped for a client that asks, as a real server sends them (the transfer sizes measured here)
async function serve(root, page) {
  const s = await serveFolder(root, { from: PORT0, to: PORT0 + 9, gzip: true, page });
  return { srv: s.server, port: s.port };
}

/* ---------------------------------------------------------------- in-page probes (run before any page script) */
const PROBE = `(() => {
  const P = window.__perf = { lcp: 0, fcp: 0, cls: 0, tasks: [], gl: [], glPeak: 0, glCreated: 0, ever: [], canvases: 0 };
  new MutationObserver(l => l.forEach(r => { const t = r.target; if (!P.ever.includes(t)) P.ever.push(t); }))
    .observe(document, { attributes: true, subtree: true, attributeFilter: ['data-fx-mounted', 'data-fx-fallback'] });
  const obs = (type, fn) => { try { new PerformanceObserver(l => l.getEntries().forEach(fn)).observe({ type, buffered: true }); } catch (e) {} };
  obs('paint', e => { if (e.name === 'first-contentful-paint') P.fcp = e.startTime; });
  obs('largest-contentful-paint', e => { P.lcp = e.startTime; P.lcpEl = e.element ? (e.element.tagName.toLowerCase() + (typeof e.element.className === 'string' && e.element.className ? '.' + e.element.className.split(' ')[0] : '')) : ''; });
  obs('layout-shift', e => { if (!e.hadRecentInput) P.cls += e.value; });
  obs('longtask', e => P.tasks.push([Math.round(e.startTime), Math.round(e.duration)]));
  const live = () => P.gl.filter(g => { try { return g.c.isConnected && !g.x.isContextLost(); } catch (e) { return false; } }).length;
  P.live = live;
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    if (type !== 'webgl' && type !== 'webgl2' && type !== 'experimental-webgl') { P.canvases++; return orig.call(this, type, ...rest); }
    if (window.__NOGL) return null;
    const x = orig.call(this, type, ...rest);
    if (x && !P.gl.some(g => g.x === x)) { P.gl.push({ c: this, x }); P.glCreated++; P.glPeak = Math.max(P.glPeak, live()); setTimeout(() => { P.glPeak = Math.max(P.glPeak, live()); }, 0); }
    return x;
  };
  setInterval(() => { P.glPeak = Math.max(P.glPeak, live()); }, 200);
})();`;

const SNAP = `(() => {
  const P = window.__perf; P.glPeak = Math.max(P.glPeak, P.live());
  return { fcp: P.fcp, lcp: P.lcp, lcpEl: P.lcpEl || '', cls: P.cls, tasks: P.tasks.slice(), glLive: P.live(), glPeak: P.glPeak, glCreated: P.glCreated };
})()`;

// resolves when no visible [data-fx] near the viewport is still waiting to mount (or on the timeout); returns how many are still waiting
const SETTLE = (min, max) => `new Promise(r => { const t0 = performance.now(); (function w() {
  const vh = innerHeight, el = performance.now() - t0;
  const pend = [...document.querySelectorAll('[data-fx]:not([data-glow])')].filter(e => { const b = e.getBoundingClientRect();
    return b.width >= 2 && b.height >= 2 && b.top < vh * 1.5 && b.bottom > -vh * 0.5 && !e.hasAttribute('data-fx-mounted') && !e.hasAttribute('data-fx-fallback') && !e.querySelector('canvas,[data-fx-mounted]'); });
  if (el > ${max} || (el > ${min} && (!pend.length || document.documentElement.dataset.ready))) r(pend.length); else setTimeout(w, 80); })(); })`;

// scroll smoothness (clean-1 item 5, the owner on round 20: "websites fast and smooth, never laggy"): from the top, the
// whole page is scrolled at a steady 1500 px a second (scrollTo once a frame, the step from the time since the last
// frame), every requestAnimationFrame interval recorded with the section at the middle of the screen. Runs on the load
// with WebGL as the page asks for it, at 1440, after the first walk has loaded every picture
const SMOOTH = `(async () => {
  const H = innerHeight, max = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - H;
  const name = (el) => el.id ? '#' + el.id : el.dataset.pattern ? el.localName + '[data-pattern=' + el.dataset.pattern + ']' : el.localName + (el.classList[0] ? '.' + el.classList[0] : '');
  const parts = [...document.querySelectorAll('header, main > *, body > footer, main ~ footer')].filter((e) => !/^(script|style|template|link)$/i.test(e.localName));
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  scrollTo(0, 0); await frame(); await frame();
  const spans = parts.map((e) => { const r = e.getBoundingClientRect(); return { n: name(e), a: r.top + scrollY, b: r.bottom + scrollY }; }).filter((x) => x.b > x.a);
  const at = (y) => { const mid = y + H / 2; const hit = spans.find((x) => mid >= x.a && mid < x.b); return hit ? hit.n : '(between)'; };
  const SPEED = 1.5, out = [];
  let last = await frame(), y = 0;
  const t0 = last;
  while (y < max && out.length < 2400 && last - t0 < 30000) {
    const now = await frame(), dt = now - last;
    out.push([Math.round(dt * 10) / 10, at(y)]);
    last = now; y = Math.min(max, y + SPEED * dt); scrollTo(0, y);
  }
  scrollTo(0, 0);
  const long = out.filter((f) => f[0] > 50), by = {};
  long.forEach((f) => { by[f[1]] = (by[f[1]] || 0) + 1; });
  const worst = out.reduce((w, f) => (f[0] > w[0] ? f : w), [0, '']);
  const slowest = Object.entries(by).sort((a, b) => b[1] - a[1])[0] || null;
  return { frames: out.length, long: long.length, worstMs: worst[0], worstAt: worst[1], most: slowest, px: Math.round(max), ms: Math.round(last - t0) };
})()`;

const AUDIT = `(async () => {
  const sy = scrollY, out = { imgs: [], fonts: [], mountedFx: [], declaredFx: [], dom: document.getElementsByTagName('*').length };
  const size = u => new Promise(res => { const i = new Image(); const t = setTimeout(() => res(null), 4000); i.onload = () => { clearTimeout(t); res([i.naturalWidth, i.naturalHeight]); }; i.onerror = () => { clearTimeout(t); res(null); }; i.src = u; });
  // loading=lazy as the page's source wrote it: the skill's system.js switches every lazy image to eager once the page has loaded
  // (so no frame shows empty), and the check reads the page after that: the attribute it finds is then eager. An image the source
  // marks lazy counts as lazy, however it reads now
  const liveImgs = [...document.querySelectorAll('img')], srcLazy = new Map();
  try {
    const html = await (await fetch(location.href)).text();
    const srcImgs = [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('img')];
    const same = srcImgs.length === liveImgs.length && srcImgs.every((x, i) => x.getAttribute('src') === liveImgs[i].getAttribute('src'));
    if (same) srcImgs.forEach((x, i) => srcLazy.set(liveImgs[i], x.getAttribute('loading') === 'lazy'));
    else liveImgs.forEach(im => { const k = im.getAttribute('src'); if (k != null && srcImgs.some(x => x.getAttribute('src') === k && x.getAttribute('loading') === 'lazy')) srcLazy.set(im, true); });
  } catch (e) { /* no source to read: the live attribute counts */ }
  // the slot the page's own sizes declares (the width the browser picked the file for), read where the picture is
  // grown by a stage the scroll drives (a held scene, the big piece, a signature, an architecture's track, a sticky
  // stage): there the still shot shows it small and it fills the screen later, so the declared slot is its width
  // (r16 Halde: a correct sizes="100vw" on a tile that grows to the full screen counted as oversized)
  const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;visibility:hidden;height:0;left:0;top:0'; document.body.appendChild(probe);
  const slotOf = im => {
    const s = im.getAttribute('sizes'); if (!s || !im.getAttribute('srcset')) return 0;
    for (const part of s.split(',')) {
      const t = part.trim(), c = t.endsWith(')') ? t.lastIndexOf('calc(') : -1, k = c >= 0 ? c : t.lastIndexOf(' ') + 1;
      const media = t.slice(0, k).trim(), len = t.slice(k).trim();
      if (media && !matchMedia(media).matches) continue;
      probe.style.width = len; const w = probe.getBoundingClientRect().width; probe.style.width = '';
      return Math.min(w, innerWidth);
    }
    return 0;
  };
  const grown = im => !!im.closest('[data-scroll], [data-big], [data-scene]:not([data-scene="practical"]), [data-signature], [data-ar-track], [data-moment], [data-scroll-moment]') || (() => { for (let e = im.parentElement; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'sticky') return true; return false; })();
  liveImgs.forEach(im => {
    const r = im.getBoundingClientRect();
    out.imgs.push({ kind: 'img', src: (im.currentSrc || im.src || '').slice(-80), top: Math.round(r.top + sy), w: Math.round(r.width), h: Math.round(r.height), nw: im.naturalWidth, nh: im.naturalHeight,
      hasWH: im.hasAttribute('width') && im.hasAttribute('height'), lazy: im.loading === 'lazy' || srcLazy.get(im) === true, lazySwapped: im.loading !== 'lazy' && srcLazy.get(im) === true, visible: r.width > 0 && r.height > 0,
      sized: getComputedStyle(im).aspectRatio !== 'auto', scene: !!im.closest('[data-big-scene]'), cover: getComputedStyle(im).objectFit === 'cover', slot: grown(im) ? Math.round(slotOf(im)) : 0 });
  });
  probe.remove();
  // CSS background photos and SVG <image>: counted in the bytes already, checked here for slot size and place on the page
  const extra = [];
  document.querySelectorAll('*').forEach(el => {
    const r = el.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return;
    if (el instanceof SVGImageElement) { const u = el.href && el.href.baseVal; if (u && !/^data:/.test(u)) extra.push({ kind: 'svg', u: new URL(u, location.href).href, el, r, cover: /slice/.test(el.getAttribute('preserveAspectRatio') || '') }); return; }
    const bg = getComputedStyle(el).backgroundImage; if (!bg || bg === 'none') return;
    const cover = /cover/.test(getComputedStyle(el).backgroundSize);
    for (const m of bg.matchAll(/url\\(["']?([^"')]+)["']?\\)/g)) if (!/^data:/.test(m[1])) extra.push({ kind: 'bg', u: new URL(m[1], location.href).href, el, r, cover });
  });
  for (const x of extra.slice(0, 40)) {
    const nat = await size(x.u);
    out.imgs.push({ kind: x.kind, src: x.u.slice(-80), top: Math.round(x.r.top + sy), w: Math.round(x.r.width), h: Math.round(x.r.height), nw: nat ? nat[0] : 0, nh: nat ? nat[1] : 0,
      hasWH: true, lazy: false, visible: true, sized: true, cover: x.cover });
  }
  document.fonts.forEach(f => { if (f.status === 'loaded') out.fonts.push(f.family.replace(/["']/g, '') + '|' + f.weight + '|' + f.style); });
  const P = window.__perf, ever = P.ever;
  ever.forEach(e => out.mountedFx.push(e.getAttribute('data-fx-mounted') || e.getAttribute('data-fx') || e.getAttribute('data-glow')));
  // a glow (data-glow) mounts on hover by design; a hidden host (closed tab) is not expected to mount
  document.querySelectorAll('[data-fx]:not([data-glow])').forEach(e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; out.declaredFx.push([e.getAttribute('data-fx'),
    ever.includes(e) || e.hasAttribute('data-fx-mounted') || !!e.querySelector('canvas,[data-fx-mounted]') || e.hasAttribute('data-fx-fallback')]); });
  out.tokens = [...new Set([...document.querySelectorAll('*')].flatMap(e => [...e.classList, ...[...e.attributes].filter(a => /^data-/.test(a.name) && a.value.length < 40).map(a => a.value)]))];
  // hosts that an object or component drew into: a canvas, a fallback host, a WebGL context made
  out.hosts = document.querySelectorAll('canvas').length + document.querySelectorAll('[data-fx-fallback]').length;
  out.glMade = P.glCreated; out.canvasesMade = P.canvases;
  out.docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
  out.overflowX = document.documentElement.scrollWidth > innerWidth + 1;
  return out;
})()`;

/* ---------------------------------------------------------------- one measurement */
async function measure(chrome, url, W, H, nogl = false, smooth = false) {
  const { send, S, ev, on } = chrome;
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
  const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  const Sx = (m, p) => S(sessionId, m, p), E = x => ev(sessionId, x);
  const reqs = new Map(), errors = [];
  const off = on(m => {
    if (m.sessionId !== sessionId) return;
    const p = m.params;
    if (m.method === 'Network.requestWillBeSent') reqs.set(p.requestId, { url: p.request.url, type: p.type || 'Other', status: 0, bytes: 0, decoded: 0 });
    else if (m.method === 'Network.responseReceived' && reqs.has(p.requestId)) { const r = reqs.get(p.requestId); r.status = p.response.status; r.type = p.type || r.type; r.mime = p.response.mimeType; }
    else if (m.method === 'Network.loadingFinished' && reqs.has(p.requestId)) reqs.get(p.requestId).bytes = p.encodedDataLength;
    else if (m.method === 'Network.dataReceived' && reqs.has(p.requestId)) reqs.get(p.requestId).decoded += p.dataLength;
    else if (m.method === 'Network.loadingFailed' && reqs.has(p.requestId)) { const r = reqs.get(p.requestId); r.failed = true; }
    else if (m.method === 'Runtime.exceptionThrown') errors.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0]);
  });
  await Sx('Page.enable'); await Sx('Runtime.enable'); await Sx('Network.enable');
  await Sx('Network.setCacheDisabled', { cacheDisabled: true });
  await Sx('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
  await Sx('Page.addScriptToEvaluateOnNewDocument', { source: (nogl ? 'window.__NOGL = 1;' : '') + PROBE });
  const loaded = new Promise(r => { const o = on(m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { o(); r(); } }); });
  await Sx('Page.navigate', { url });
  await Promise.race([loaded, sleep(25000)]);
  // ready: the page's own data-ready flag, or every visible effect near the viewport mounted (or showing its fallback), at most 10 s
  const waiting0 = await E(SETTLE(300, 10000));
  await E('document.fonts ? Promise.race([document.fonts.ready.then(() => 1), new Promise((r) => setTimeout(r, 5000, 0))]) : 1');
  await sleep(400);
  const atLoad = await E(SNAP);
  const loadReqs = reqs.size;
  // scroll to the bottom one screen at a time; each stop waits for the effects now in view to mount
  const total = await E('Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)');
  for (let y = 0, n = 0; y < total && n < 60; y += Math.round(H * 0.85), n++) { await E(`window.scrollTo(0, ${y})`); await E(SETTLE(200, 2500)); }
  await E('window.scrollTo(0, document.documentElement.scrollHeight)');
  const stuck = await E(SETTLE(600, 4000));
  await sleep(400);
  const atEnd = await E(SNAP);
  const audit = await E(AUDIT);
  const scroll = smooth ? await E(SMOOTH).catch(() => null) : null;
  off();
  await send('Target.closeTarget', { targetId }).catch(() => {});
  return { reqs: [...reqs.values()], atLoad, atEnd, audit, loadReqs, errors, docH: audit.docH, stuck, waiting0, scroll };
}

/* ---------------------------------------------------------------- analysis */
const kb = n => Math.round(n / 102.4) / 10;
// timing rows from several runs: the median per run-set, the spread printed, verdict capped at WARN on a busy host
function timing(add, runs, label, busy) {
  const cap = v => (busy && v === 'FAIL' ? 'WARN' : v);
  const bt = a => a.reduce((s, t) => s + Math.max(0, t[1] - 50), 0);
  const tasks = runs.map(m => m.atEnd.tasks), nT = tasks.map(t => t.length), blk = tasks.map(bt), blkL = runs.map(m => bt(m.atLoad.tasks));
  const maxT = Math.max(0, ...tasks.map(t => t.reduce((a, x) => Math.max(a, x[1]), 0)));
  const note = (a, f) => `runs ${a.length}, ${spread(a, f)}` + (busy ? ', busy host' : '');
  add('long tasks' + label, median(nT), cap(rate(median(nT), B.longTasks)), `${note(nT)}, max ${maxT}ms`);
  add('blocking time' + label, median(blk) + ' ms', cap(rate(median(blk), B.blockingMs)), `${note(blk)} ms; at load ${median(blkL)}ms`);
  const fcp = runs.map(m => m.atLoad.fcp), lcp = runs.map(m => m.atLoad.lcp), cls = runs.map(m => m.atEnd.cls);
  add('FCP (CPU, relative)', Math.round(median(fcp)) + ' ms', cap(rate(median(fcp), B.fcp)), runs.length > 1 ? note(fcp) : '');
  add('LCP (CPU, relative)', Math.round(median(lcp)) + ' ms', cap(rate(median(lcp), B.lcp)), (runs.length > 1 ? note(lcp) + ', ' : '') + runs[0].atLoad.lcpEl);
  add('layout shift', median(cls).toFixed(3), rate(median(cls), B.cls), (runs.length > 1 ? `runs ${runs.length}, ${spread(cls, x => x.toFixed(3))}; ` : '') + `at load ${median(runs.map(m => m.atLoad.cls)).toFixed(3)}`);
}

function analyse(m, W, timed, glRun, load) {
  const rows = [], add = (name, value, verdict, note = '') => rows.push({ name, value, verdict, note });
  const busy = load > 50;
  add('host CPU load (before/after)', load + ' %', busy ? 'WARN' : 'PASS', busy ? 'busy host: timing verdicts capped at WARN, rerun when idle' : '');
  const own = m.reqs.filter(r => !/^(data|chrome|blob):/.test(r.url) && !/\/favicon\.ico$/.test(r.url));
  const by = {};
  own.forEach(r => {
    const t = { Script: 'js', Stylesheet: 'css', Image: 'img', Font: 'font', Document: 'html', Media: 'media' }[r.type] || 'other';
    (by[t] ||= { n: 0, bytes: 0 }); by[t].n++; by[t].bytes += r.bytes || r.decoded;
  });
  const g = t => (by[t]?.bytes || 0);
  const total = own.reduce((a, r) => a + (r.bytes || r.decoded), 0);
  const types = ['html', 'css', 'js', 'font', 'img', 'media', 'other'].filter(t => by[t]).map(t => `${t} ${kb(g(t))}K`).join('  ');
  add('total transfer', kb(total) + ' KiB', rate(kb(total), B.totalKB), types);
  add('requests', own.length, rate(own.length, B.requests), `${m.loadReqs} by load`);
  add('images bytes', kb(g('img')) + ' KiB', rate(kb(g('img')), B.imagesKB), `${by.img?.n || 0} files`);
  const big = own.filter(r => r.type === 'Image').sort((a, b) => b.bytes - a.bytes)[0];
  if (big) add('largest image', kb(big.bytes) + ' KiB', rate(kb(big.bytes), B.oneImageKB), big.url.split('/').slice(-2).join('/'));
  const js = own.filter(r => r.type === 'Script'), jsParsed = js.reduce((a, r) => a + (r.decoded || r.bytes), 0);
  // a dealt 3D big piece that loads three.js lazily, only where it runs: three.js, kit.js and its piece in the piece's
  // own budget, the rest of the page on the JS line (lib/perf-big.mjs; fix-39 item 3c)
  const bp = BIG3 ? bigPieceJs(js.map(r => ({ url: r.url, bytes: r.decoded || r.bytes })), BIG3) : null;
  if (bp && bp.files.length && bp.lazy) {
    const rest = jsParsed - bp.bytes;
    add('JS parsed', kb(rest) + ' KiB', rate(kb(rest), B.jsKB), `${js.length - bp.files.length} files besides the 3D big piece, ${kb(jsParsed)} KiB with it`);
    add(`JS 3D big piece (${bp.bigId})`, kb(bp.bytes) + ' KiB', rate(kb(bp.bytes), BIG3_KB), `three.js, kit.js and the piece, loaded lazily where it runs: ${bp.files.map(f => f.url.split('/').slice(-2).join('/')).join(', ')}`);
  } else add('JS parsed', kb(jsParsed) + ' KiB', rate(kb(jsParsed), B.jsKB), `${js.length} files, ${kb(js.reduce((a, r) => a + r.bytes, 0))}K gz` + (bp && bp.files.length && !bp.lazy ? '; three.js loads eagerly (a script tag, a modulepreload or a static import): import kit.js and let it load three.js when the piece mounts' : ''));
  add('CSS', kb(g('css')) + ' KiB', rate(kb(g('css')), B.cssKB), `${by.css?.n || 0} files`);
  const fontFiles = own.filter(r => r.type === 'Font');
  const fams = [...new Set(m.audit.fonts.map(f => f.split('|')[0]))];
  add('font families', fams.length, rate(fams.length, B.fontFamilies), fams.join(', '));
  add('font files', fontFiles.length, rate(fontFiles.length, B.fontFiles), `${kb(g('font'))}K`);
  if (g('font') > 0) add('font bytes', kb(g('font')) + ' KiB', rate(kb(g('font')), B.fontKB));
  // images: <img> plus CSS background photos and SVG <image> (named by kind in the notes)
  const imgs = m.audit.imgs.filter(i => i.visible || i.nw);
  const reqBytes = u => (own.find(r => r.url.endsWith(u.slice(-60))) || {}).bytes || 0;
  const nm = list => list.slice(0, 3).map(i => (i.kind === 'img' ? '' : i.kind + ' ') + i.src.split('/').pop()).join(', ');
  const tags = imgs.filter(i => i.kind === 'img');
  const noWH = tags.filter(i => !i.hasWH && !i.sized);
  add('images without width+height', noWH.length, count(noWH.length), nm(noWH));
  // one rule with references/photos.md: every picture below the fold is lazy, but a kit scene's own stage pictures (its
  // script cuts, grows or samples them: assets/scenes, "never lazy-loaded") and a copy of a file another picture on the
  // page already loads (a scene's cells cloned from its poster: one request) are no fault (r13 Halde: twelve clones of
  // one lazy poster FAILed)
  const lazySrc = new Set(tags.filter(i => i.lazy).map(i => i.src)), counted = new Set();
  const notLazy = tags.filter(i => {
    if (!(i.top > m.vh * 1.1) || i.lazy || i.scene || lazySrc.has(i.src)) return false;
    if (counted.has(i.src)) return false;
    counted.add(i.src); return true;
  });
  const swapped = tags.filter(i => i.lazySwapped);
  add('below-fold images not lazy', notLazy.length, count(notLazy.length), nm(notLazy) || (swapped.length ? `${swapped.length} marked lazy in the page source, set eager by system.js once the page has loaded` : ''));
  const heroLazy = tags.filter(i => i.top < m.vh * 0.8 && i.lazy && i.w > 200);
  if (heroLazy.length) add('above-fold image set lazy', heroLazy.length, 'WARN', nm(heroLazy));
  const bgFar = imgs.filter(i => i.kind !== 'img' && i.top > m.vh * 1.1 && reqBytes(i.src) > 40 * 1024);
  if (bgFar.length) add('below-fold photos as CSS/SVG background', bgFar.length, count(bgFar.length), 'cannot be lazy: use <img loading="lazy">; ' + nm(bgFar));
  // (a picture inside a held scene is grown by the scene, up to the full screen: its file is sized for that, never counted)
  // a cover-cropped picture (object-fit: cover, background-size: cover, an SVG image that slices) is drawn wider than its
  // box when the box is taller than the file's shape: the file needs pixels for the axis it fills, the width it is drawn
  // at, and the oversized and upscaled counts read that width, as consistency.mjs's photo-upscale does (r14 Halde,
  // Osteria Lume: a file sized for a tall cover box passed photo-upscale and failed this count; fix-31)
  const drawn = i => Math.max(i.slot || 0, i.cover && i.nw && i.nh && i.h ? Math.max(i.w, Math.round(i.nw * i.h / i.nh)) : i.w);
  const shown = i => drawn(i) > i.w ? `${i.w} (${i.slot && i.slot >= drawn(i) ? `grown by its stage to the ${i.slot}px its sizes declares` : `cover-cropped, drawn ${drawn(i)} wide`})` : `${i.w}`;
  const over = imgs.filter(i => i.w > 40 && !i.scene && i.nw > Math.max(300, drawn(i) * 2.2));
  add('oversized images (natural > 2.2x shown)', over.length, count(over.length), over.slice(0, 3).map(i => `${nm([i])} ${i.nw}px for ${shown(i)}`).join('; '));
  const soft = imgs.filter(i => i.w > 120 && i.nw && i.nw < drawn(i) * 0.75);
  if (soft.length) add('upscaled images (natural < 0.75x shown)', soft.length, 'WARN', soft.slice(0, 3).map(i => `${nm([i])} ${i.nw}px for ${shown(i)}`).join('; '));
  // WebGL (counted on the load that had WebGL on)
  add('WebGL live at load', glRun.atLoad.glLive, rate(glRun.atLoad.glLive, B.glPeak));
  add('WebGL live at bottom', glRun.atEnd.glLive, rate(glRun.atEnd.glLive, B.glPeak));
  add('WebGL peak live', glRun.atEnd.glPeak, rate(glRun.atEnd.glPeak, B.glPeak), `${glRun.atEnd.glCreated} contexts made in all`);
  if (glRun.atEnd.glCreated > B.glCreated[0]) add('WebGL contexts made', glRun.atEnd.glCreated, rate(glRun.atEnd.glCreated, B.glCreated), 'mount and release churn');
  // a WebGL library (three.js or another) on a page whose plan deals no 3D piece (clean-1 item 5): a still picture or
  // the page's own type does the job at a fraction of the frames
  const glLib = own.filter(r => r.type === 'Script' && /(^|\/)(three(\.module|\.core)?(\.min)?\.js|ogl(\.module)?(\.min)?\.js|pixi(\.min)?\.m?js|regl(\.min)?\.js|babylon(\.max)?\.js)([?#]|$)/i.test(r.url));
  if (PLAN && !PLAN.three && glLib.length) add('WebGL library without a dealt 3D piece', glLib.length, 'FAIL', glLib.map(r => r.url.split('/').slice(-2).join('/')).join(', ') + ': the plan deals no 3D piece; use a photograph or the page\'s own type');
  // scroll smoothness, on the load with WebGL as the page asks for it (SwiftShader draws WebGL on the CPU, so a WebGL
  // piece costs more frames here than on a laptop's GPU: a FAIL on a WebGL page names it, read the worst section)
  const sc = glRun.scroll;
  if (sc && sc.frames >= 10) {
    const pct = Math.round(sc.long / sc.frames * 1000) / 10;
    const v = [rate(pct, B.longFramePct), rate(sc.worstMs, B.worstFrameMs)].includes('FAIL') ? 'FAIL' : [rate(pct, B.longFramePct), rate(sc.worstMs, B.worstFrameMs)].includes('WARN') ? 'WARN' : 'PASS';
    add('scroll: frames over 50 ms', `${pct} %`, v, `${sc.long} of ${sc.frames} frames scrolling ${sc.px}px at 1500 px/s; slowest ${sc.worstMs} ms at ${sc.worstAt}` + (sc.most ? `; most long frames at ${sc.most[0]} (${sc.most[1]})` : '') + (glRun.atEnd.glCreated ? '; WebGL drawn on the CPU' : ''));
  }
  // timing: median of the repeated loads
  if (glRun.atEnd.glCreated > 0) {
    timing(add, timed, ' (WebGL off)', busy);
    const t = glRun.atEnd.tasks, bt = t.reduce((s, x) => s + Math.max(0, x[1] - 50), 0);
    add('  info: one load with WebGL on the CPU', bt + ' ms', 'INFO', `${t.length} long tasks; SwiftShader runs shaders on the CPU, not a verdict, and shader compile on a real GPU is not measured`);
  } else timing(add, timed, '', busy);
  // modules loaded but never mounted: entry files only (effect.js, object.js, component.js, a ui fragment.js); helpers such as photo-kit never count
  const toks = m.audit.tokens || [], tok = new Set(toks), mod = new Set();
  own.filter(r => r.type === 'Script').forEach(r => {
    const x = r.url.match(/\/(effects|objects|components|ui)\/([^/]+)\/(effect|object|component|fragment)\.m?js(\?|$)/);
    if (x && !x[2].startsWith('_')) mod.add(x[1] + '/' + x[2]);
  });
  const mounted = new Set(m.audit.mountedFx);
  const hosts = Math.max(m.audit.hosts, m.audit.canvasesMade + m.audit.glMade, glRun.atEnd.glCreated);
  const objs = [...mod].filter(k => k.startsWith('objects/'));
  const dead = [...mod].filter(k => {
    const [kind, id] = k.split('/');
    if (kind === 'effects') return !mounted.has(id) && !tok.has(id);   // tok holds every data-fx / data-glow value on the page
    if (kind === 'objects') return false;                              // judged by count below: an object draws into a host the page names itself
    const s = id.replace(/^fx-/, '');   // a component fx-band marks its host with cx-band, cx-band__title ...
    return !(tok.has(id) || tok.has(s) || tok.has('cx-' + s) || toks.some(t => t.startsWith(s + '__') || t.startsWith('cx-' + s + '__') || t.startsWith(id + '__') || t.startsWith(id + '-')));
  });
  // more object modules loaded than canvases or fallback hosts drawn: the extra ones were imported and never mounted
  const objDead = Math.max(0, objs.length - hosts);
  const names = dead.slice(0, 4).join(', ') + (objDead ? (dead.length ? ', ' : '') + `${objDead} of ${objs.length} objects (${objs.map(o => o.slice(8)).join(' ')}) vs ${hosts} hosts` : '');
  const nDead = dead.length + objDead;
  add('modules loaded, never mounted', nDead, nDead > B.unmounted[1] ? 'FAIL' : nDead > B.unmounted[0] ? 'WARN' : 'PASS', names);
  const undrawn = m.audit.declaredFx.filter(d => !d[1]);
  if (undrawn.length) add('effects declared, not drawn by the bottom', undrawn.length, 'WARN', [...new Set(undrawn.map(d => d[0]))].slice(0, 4).join(', ') + (m.stuck ? `, ${m.stuck} still waiting` : ''));
  const bad = own.filter(r => r.status >= 400 || r.failed);
  add('broken requests', bad.length, bad.length ? 'FAIL' : 'PASS', bad.slice(0, 3).map(r => r.url.split('/').slice(-2).join('/')).join(', '));
  if (m.errors.length) add('script errors', m.errors.length, 'WARN', m.errors[0].slice(0, 90));
  if (m.audit.overflowX) add('horizontal overflow', 'yes', 'FAIL', `scrollWidth > ${W}`);
  add('page height', Math.round(m.docH / m.vh * 10) / 10 + ' screens', 'PASS', `DOM ${m.audit.dom} nodes`);
  return rows;
}

/* ---------------------------------------------------------------- report */
const results = [];
const label = target.replace(/\\/g, '/').split('/').slice(-3).join('/');
function report(partial) {
  let fails = 0, warns = 0;
  for (const r of results) {
    console.log(`\nperf ${label} @ ${r.w}px`);
    for (const x of r.rows) {
      if (x.verdict === 'FAIL') fails++;
      if (x.verdict === 'WARN') warns++;
      console.log(`  ${x.verdict.padEnd(4)}  ${x.name.padEnd(42)} ${String(x.value).padEnd(14)} ${x.note}`);
    }
  }
  console.log(`\nSUMMARY ${label}: ${fails} FAIL, ${warns} WARN` + (partial ? '  (PARTIAL: timed out)' : '') + (fails ? '  -> FAIL' : warns ? '  -> WARN' : '  -> PASS'));
  if (jsonOut) { try { writeFile(jsonOut, JSON.stringify({ page: target, partial: !!partial, results }, null, 1)); } catch (e) { console.error('perf: could not write ' + jsonOut + ': ' + e.message); } }
  remember(partial);
  return fails;
}
// the last run for the finish gate: .taste-skill/perf.json beside a local page (2.5.3: a layout shift of 0.569 FAILed
// here, and the gate, which never read perf, said PASS)
function remember(partial) {
  if (/^https?:/.test(target) || !results.length) return;
  try {
    let page = path.resolve(target); if (fs.statSync(page).isDirectory()) page = path.join(page, 'index.html');
    let d = path.dirname(page), dot = null;
    for (let i = 0; i < 3 && !dot; i++) { const t = path.join(d, '.taste-skill'); if (fs.existsSync(t) && fs.statSync(t).isDirectory()) dot = t; const up = path.dirname(d); if (up === d) break; d = up; }
    if (!dot) return;
    const fails = results.flatMap(r => r.rows.filter(x => x.verdict === 'FAIL').map(x => ({ w: r.w, name: x.name, value: String(x.value), note: x.note || '' })));
    const warns = results.reduce((a, r) => a + r.rows.filter(x => x.verdict === 'WARN').length, 0);
    writeFile(path.join(dot, 'perf.json'), JSON.stringify({ page, at: STARTED, widths: results.map(r => r.w), partial: !!partial, fails, warns }, null, 1), { roots: [path.dirname(dot)] });
  } catch (e) { console.error('perf: could not write .taste-skill/perf.json: ' + e.message); }
}

/* ---------------------------------------------------------------- run */
let url = target, srvObj = null, BIG3 = null, PLAN = null;
if (!/^https?:/.test(target)) {
  const abs = path.resolve(target);
  if (!fs.existsSync(abs)) die('not found: ' + abs);
  const isDir = fs.statSync(abs).isDirectory(), dir = rootArg || (isDir ? abs : path.dirname(abs)), rel = path.relative(dir, abs);
  if (rel.split(path.sep)[0] === '..' || path.isAbsolute(rel)) { console.error(`perf: the page is not inside --root ${dir}: ${abs}`); process.exit(2); }
  srvObj = await serve(dir, abs);
  // the dealt 3D big piece (plan.json big.id one of the kit's three pieces) and the page's own source
  const pageFile = isDir ? path.join(abs, 'index.html') : abs, bigId = planBigThree(pageFile);
  // the plan beside the page, when there is one: does it deal a 3D piece (a three kit as the big piece)?
  if (fs.existsSync(path.join(path.dirname(pageFile), '.taste-skill', 'plan.json'))) PLAN = { three: !!bigId };
  if (bigId) { let html = ''; try { html = fs.readFileSync(pageFile, 'utf8'); } catch { /* none */ } BIG3 = { bigId, html }; }
  url = `http://127.0.0.1:${srvObj.port}/` + rel.split(path.sep).map(encodeURIComponent).join('/') + (isDir && rel ? '/' : '');
}
// a profile stays in the OS temp folder or the project: a relative --profile that leads out of this folder (or the folder
// itself) goes to .taste-skill/chrome-<name>
const inProject = (p, name) => {
  const abs = path.resolve(p), rel = path.relative(process.cwd(), abs);
  const out = !path.isAbsolute(p) && (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel));
  if (rel !== '' && !out) return abs;
  const to = path.join(process.cwd(), '.taste-skill', 'chrome-' + name);
  console.error(`${name}: --profile ${p} ${out ? 'leads outside the project folder' : 'is the project folder itself'}; using ${to} (a profile goes in the OS temp folder or the project's .taste-skill folder)`);
  return to;
};
// a fresh profile folder per run (a reused one can still be locked by the Chrome just closed); removed once Chrome has exited
// default profile folder: --profile, else $TASTE_SKILL_TMP/chrome/perf, else a folder under the system temp dir
const exactProfile = process.env.TASTE_SKILL_CHROME_PROFILE;
const profileBase = path.resolve(exactProfile || (profileArg ? inProject(profileArg, 'perf') : (process.env.TASTE_SKILL_TMP ? path.join(process.env.TASTE_SKILL_TMP, 'chrome', 'perf') : path.join(os.tmpdir(), 'taste-skill-perf'))));
// sweep only folders whose run has exited: run-<pid> of a live run is still that run's Chrome profile.
// run-<own pid> is always stale (left by an earlier run whose PID was reused), so it is swept too.
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
for (const d of exactProfile || !fs.existsSync(profileBase) ? [] : fs.readdirSync(profileBase)) { const m = /^run-(\d+)$/.exec(d); if (m && (Number(m[1]) === process.pid || !alive(Number(m[1])))) { try { fs.rmSync(path.join(profileBase, d), { recursive: true, force: true }); } catch { /* locked */ } } }
// lib/browser.mjs makes run-<pid> fresh (an earlier run's files under a reused PID are removed first) and removes it
// when Chrome has exited; Chrome talks over a pipe to this process only (--remote-debugging-pipe): no debugging port
const loadBefore = await hostLoad();
let browser;
try { browser = startChrome({ base: profileBase, runName: exactProfile ? undefined : 'run-' + process.pid, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] }); }
catch (e) { if (srvObj) srvObj.srv.close(); die(e.message); }
const kill = () => browser.kill();
// the guard scales with the work; on a timeout the results so far are printed, not lost
const guard = setTimeout(() => { console.error('perf: timed out'); kill(); const f = report(true); process.exit(f ? 1 : 2); }, 150000 * widths.length * (RUNS + 1));
let loadAfter = loadBefore;
try {
  await browser.ready;
  const subs = new Set();
  browser.on(m => subs.forEach(f => f(m)));
  const send = browser.send;
  const S = async (sid, m, p) => { const r = await send(m, p, sid); if (r.error) throw new Error(`${m}: ${r.error.message}`); return r.result; };
  const ev = async (sid, x) => (await S(sid, 'Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result.value;
  const on = f => { subs.add(f); return () => subs.delete(f); };
  const chrome = { send, S, ev, on };
  const loads = [];
  for (const W of widths) {
    const H = W < 600 ? 844 : 900;
    // load 1: WebGL as the page asks for it (counts, bytes, audit). If it made WebGL contexts, the timing comes from RUNS loads with WebGL off;
    // otherwise load 1 is the first timing run and RUNS-1 more follow.
    const first = await measure(chrome, url, W, H, false, W >= 1024); first.vh = H;
    const usesGl = first.atEnd.glCreated > 0;
    const timed = usesGl ? [] : [first];
    while (timed.length < RUNS) timed.push(await measure(chrome, url, W, H, usesGl));
    const m = usesGl ? timed[0] : first; m.vh = H;
    loads.push({ W, first, timed, m, usesGl });
    results.push({ w: W, rows: analyse({ ...m, vh: H, audit: first.audit, reqs: first.reqs, loadReqs: first.loadReqs, errors: first.errors, docH: first.docH, stuck: first.stuck }, W, timed, first, loadBefore) });
  }
  try { await Promise.race([send('Browser.close'), sleep(3000)]); } catch { /* closing */ }
} finally {
  clearTimeout(guard); await browser.close(); if (srvObj) srvObj.srv.close();
}
loadAfter = await hostLoad(800);
const load = Math.max(loadBefore, loadAfter);
for (const r of results) {
  const h = r.rows[0]; h.value = `${loadBefore}/${loadAfter} %`;
  if (load > 50) { h.verdict = 'WARN'; h.note = 'busy host: timing verdicts capped at WARN, rerun when idle'; r.rows.forEach(x => { if (x.verdict === 'FAIL' && /^(long tasks|blocking time|FCP|LCP|scroll:)/.test(x.name)) x.verdict = 'WARN'; }); }
}
process.exit(report(false) ? 1 : 0);

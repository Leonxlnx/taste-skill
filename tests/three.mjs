#!/usr/bin/env node
// The Three.js kit (assets/three): every piece in index.json has a piece.js, a demo.html and a poster; each demo
// loads in headless Chrome on the CPU (SwiftShader) with no console error and draws frames; with ?three=fallback the
// poster stays and no canvas is made; scrolled far off screen a piece stops drawing; under prefers-reduced-motion
// Three.js is never loaded. One headless Chrome, about 30 s.
//   node tests/three.mjs        (TASTE_SKILL_TMP sets the temp folder for the Chrome profile)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const KIT = path.join(SKILL, 'assets', 'three');
const index = JSON.parse(fs.readFileSync(path.join(KIT, 'index.json'), 'utf8'));
const ids = index.pieces.map((p) => p.id);
assert(ids.length >= 3, 'index.json lists fewer than three pieces');

// files and headers, without a browser
for (const id of ids) {
  for (const f of ['piece.js', 'demo.html', 'poster.webp']) assert(fs.existsSync(path.join(KIT, id, f)), `${id}: ${f} is missing`);
  const src = fs.readFileSync(path.join(KIT, id, 'piece.js'), 'utf8');
  assert(/frame budget/i.test(src) && /calls/.test(src) && /triangles/.test(src), `${id}: the header gives no frame budget (draw calls, triangles)`);
  assert(!/https?:\/\//.test(src), `${id}: piece.js names a URL`);
  const demo = fs.readFileSync(path.join(KIT, id, 'demo.html'), 'utf8');
  assert(demo.includes(`data-three="${id}"`) && demo.includes('data-three-poster='), `${id}: demo.html has no host with a poster`);
}
const kit = fs.readFileSync(path.join(KIT, 'kit.js'), 'utf8');
assert(/maxDpr: 1\.5/.test(kit), 'kit.js: the pixel ratio cap is not 1.5');
assert(/prefers-reduced-motion/.test(kit) && /IntersectionObserver/.test(kit), 'kit.js: reduced motion or the lazy start is missing');
console.log(`ok - ${ids.length} pieces with piece.js, demo.html, poster.webp and a frame budget`);

// the stage's CSS: pinned only under the class the runtime sets; the slide-over cover is never fully opaque
const css = fs.readFileSync(path.join(KIT, 'kit.css'), 'utf8');
assert(/\.three-pin > \.three-stage \{[^}]*position: sticky/.test(css), 'kit.css: the stage does not pin under .three-pin');
assert(!/\[data-three-track\] > \.three-stage \{[^}]*sticky/.test(css), 'kit.css: the stage pins without .three-pin');
assert(/\[data-three-cover\] \{[^}]*opacity: \.999/.test(css), 'kit.css: the slide-over cover is fully opaque (software GL blanks the canvas under it)');
assert(/--three-p/.test(kit) && /onProgress/.test(kit) && /data-three-caption/.test(kit), 'kit.js: progress for the page or the captions are missing');

// geometry helpers, in node: faces wound outwards, normals outwards, a tangent at right angles to the normal and
// the same on both sides of the uv seam; keyed() rests at its keys
{
  const u = (f) => 'file:///' + path.join(KIT, f).replace(/\\/g, '/');
  const THREE = await import(u('vendor/three.module.min.js'));
  const K = await import(u('kit.js'));
  const ctx = { THREE };
  const check = (g, name, axisOf) => {
    const P = g.attributes.position, N = g.attributes.normal, T = g.attributes.tangent, I = g.index;
    assert(T && T.itemSize === 4, `${name}: no tangent attribute`);
    const v = (A, i) => new THREE.Vector3().fromBufferAttribute(A, i);
    let tris = 0;
    for (let i = 0; i < I.count; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => I.getX(i + k));
      const f = v(P, b).sub(v(P, a)).cross(v(P, c).sub(v(P, a)));
      if (f.length() < 1e-12) continue;
      tris++;
      const n = v(N, a).add(v(N, b)).add(v(N, c));
      assert(f.dot(n) > 0, `${name}: a face is wound against its normals (triangle ${i / 3})`);
      const cen = v(P, a).add(v(P, b)).add(v(P, c)).divideScalar(3), out = cen.clone().sub(axisOf(cen));
      if (out.length() > 1e-6) assert(n.dot(out) > -1e-6, `${name}: a normal points inwards (triangle ${i / 3})`);
    }
    for (let i = 0; i < P.count; i++) assert(Math.abs(v(N, i).dot(new THREE.Vector3(T.getX(i), T.getY(i), T.getZ(i)))) < 0.02, `${name}: tangent not at right angles to the normal (vertex ${i})`);
    return tris;
  };
  const prof = [[0, 0], [3, 0], [3.5, 0.5], [3.5, 8], [2, 10], [0, 10]].map(([x, y]) => new THREE.Vector2(x, y));
  const lg = K.lathe(ctx, prof, 48);
  check(lg, 'lathe', (c) => new THREE.Vector3(0, c.y, 0));
  const T = lg.attributes.tangent, last = 48 * prof.length;
  for (let j = 0; j < prof.length; j++) for (const k of ['getX', 'getY', 'getZ']) assert(Math.abs(T[k](j) - T[k](last + j)) < 1e-6, 'lathe: the tangent differs across the uv seam');
  const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [1, 2, 0], [3, 2.5, 1], [4, 1, 2]].map((q) => new THREE.Vector3(...q)));
  const near = (c) => { let best = null, bd = 1e9; for (let i = 0; i <= 300; i++) { const q = curve.getPointAt(i / 300), d = q.distanceTo(c); if (d < bd) { bd = d; best = q; } } return best; };
  check(K.sweep(ctx, curve, { radius: (t) => 0.2 - 0.1 * t, caps: false }), 'sweep', near);
  check(K.sweep(ctx, curve, { radius: () => [0.05, 0.3] }), 'sweep (strap, caps)', (c) => c);
  // the stage (kit-37): on a white page a ground tone that is not white, a lit pool lighter than it, a floor darker;
  // the metal room is the default for a metal material
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).reduce((a, v) => a + v, 0) / 3;
  const sc = K.stageColours({ bg: '#ffffff', ink: '#141414', accent: '#6f7a1f' });
  assert(lum(sc.ground) < 235 && lum(sc.lit) > lum(sc.ground) && lum(sc.floor) < lum(sc.ground), 'stageColours: ' + JSON.stringify(sc));
  assert(/METALS\.includes/.test(kit) && /stageWanted\(el, ctx\.palette\)/.test(kit), 'kit.js: the metal default or the stage is not wired');
  const keys = [{ at: 0, yaw: 0, zoom: 1 }, { at: 0.5, yaw: 90, zoom: 2 }, { at: 1, yaw: 180 }];
  assert(K.keyed(keys, 0.52).yaw === 90 && K.keyed(keys, 0.48).yaw === 90 && Math.abs(K.keyed(keys, 0.25).yaw - 45) < 1e-6 && K.keyed(keys, 1).zoom === 2, 'keyed: a view does not rest at its key');
  console.log('ok - lathe and sweep: faces and normals outwards, tangents at right angles and whole across the seam; keyed rests at its keys');
}

const tmpBase = process.env.TASTE_SKILL_TMP || undefined;
const server = createStaticServer(SKILL, { page: path.join(KIT, ids[0], 'demo.html') });
const port = await listenLocal(server, 5770, 5779);
const chrome = startChrome({ base: tmpBase ? path.join(tmpBase, 'three-test-chrome') : undefined, args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1280,800'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = false;
try {
  await chrome.ready;
  const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => chrome.call(m, p, sessionId, 90000);
  const ev = async (x) => (await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result.value;
  let errors = [], requests = [];
  chrome.on((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
    if (m.method === 'Network.requestWillBeSent') requests.push(m.params.request.url);
  });
  await S('Page.enable'); await S('Runtime.enable'); await S('Network.enable');
  await S('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  const open = async (id, q = '', reduced = false) => {
    errors = []; requests = [];
    await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/assets/three/${id}/demo.html${q}` });
    await sleep(400);
    return ev(`new Promise((r) => { const t = performance.now(); (function w() { const k = window.__threeKit || []; const h = k[0];
      if (h && (['fallback', 'still'].includes(h.state) || (['live', 'paused'].includes(h.state) && h.frames > 3)) || performance.now() - t > 60000) r(h ? { state: h.state, frames: h.frames, error: h.error } : null); else setTimeout(w, 100); })(); })`);
  };
  for (const id of ids) {
    // live
    const live = await open(id);
    assert(live && live.state === 'live' && live.frames > 3, `${id}: did not run live (${JSON.stringify(live)})`);
    assert(!errors.length, `${id}: console errors or warnings: ${errors.join(' | ')}`);
    // the stage: drawn on a pale ground, never on a dark one (the page's ground is the stage there)
    const stg = await ev(`(() => { const c = window.__threeKit[0].el.__three.ctx, h = c.palette.bg, v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return { stage: !!c.stage, pale: .2126 * v[0] + .7152 * v[1] + .0722 * v[2] > .5, attr: c.el.getAttribute('data-three-stage') }; })()`);
    if (!stg.attr) assert.equal(stg.stage, stg.pale, `${id}: the stage ${JSON.stringify(stg)}`);
    if (id === 'product-turn') assert(stg.stage, 'product-turn on its pale demo ground has no stage');
    assert(requests.every((u) => u.startsWith(`http://127.0.0.1:${port}/`) || u.startsWith('data:') || u.startsWith('blob:')), `${id}: a request left the page's own server`);
    // off screen: scroll far past the host, frames stop
    await ev(`window.scrollTo(0, document.documentElement.scrollHeight); 1`);
    await sleep(600);
    // a full-screen piece on the CPU draws a few frames a second: give the observer up to 5 s to report
    for (let i = 0; i < 22 && (await ev(`window.__threeKit[0].state`)) === 'live'; i++) await sleep(200);
    const f1 = await ev(`window.__threeKit[0].frames`);
    await sleep(800);
    const off = await ev(`({ frames: window.__threeKit[0].frames, state: window.__threeKit[0].state, inView: (() => { const r = window.__threeKit[0].el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })() })`);
    if (!off.inView) assert(off.frames === f1 && off.state === 'paused', `${id}: still drawing off screen (${f1} -> ${off.frames}, ${off.state})`);
    // WebGL off: the poster stays, no canvas
    const fb = await open(id, '?three=fallback');
    const fbDom = await ev(`(() => { const h = document.querySelector('[data-three]'); const img = h.querySelector('img.three-poster'); return { canvas: !!h.querySelector('canvas'), img: !!img, ok: !!img && img.complete && img.naturalWidth > 0, opacity: img ? getComputedStyle(img).opacity : null }; })()`);
    assert(fb.state === 'fallback' && !fbDom.canvas && fbDom.ok && fbDom.opacity === '1', `${id}: the fallback does not show the poster (${JSON.stringify(fbDom)})`);
    // reduced motion: the poster, and Three.js never loads
    const rm = await open(id, '', true);
    assert(rm.state === 'still' && !requests.some((u) => u.includes('three.module')), `${id}: reduced motion loaded Three.js or did not keep the still (${rm.state})`);
    console.log(`ok - ${id}: live with no console error, paused off screen, poster on fallback and reduced motion`);
  }
  // the pinned turn: progress for the page, captions in step, and the stack where it must not pin
  {
    const state = () => ev(`(() => { const t = document.querySelector('[data-three-track]'), caps = [...t.querySelectorAll('[data-three-caption]')], h = t.querySelector('[data-three]'), st = t.querySelector('.three-stage');
      return { pin: t.classList.contains('three-pin'), p: parseFloat(t.style.getPropertyValue('--three-p')), on: caps.map((c) => c.hasAttribute('data-three-on')), sticky: getComputedStyle(st).position,
        host: getComputedStyle(h).display, kitP: window.__threeKit[0].stage.p, trackH: t.offsetHeight / innerHeight,
        stills: [...t.querySelectorAll('img.three-still')].filter((i) => i.offsetWidth > 0).length, capPos: getComputedStyle(caps[0]).position }; })()`);
    const live = await open('product-turn');
    assert(live.state === 'live', 'product-turn: not live for the pin test');
    let s0 = await state();
    assert(s0.pin && s0.sticky === 'sticky' && s0.trackH > 3, `pin: a desktop page is not pinned (${JSON.stringify(s0)})`);
    assert(s0.on[0] && !s0.on[1] && s0.p === 0, `captions: the first is not on at progress 0 (${JSON.stringify(s0)})`);
    await ev(`(() => { const t = document.querySelector('[data-three-track]'); window.scrollTo(0, (t.offsetHeight - innerHeight) * 0.3); })()`);
    for (let i = 0; i < 60 && Math.abs((s0 = await state()).p - 0.3) > 0.005; i++) await sleep(300);   // the easing takes its time on the CPU
    assert(Math.abs(s0.p - 0.3) < 0.02 && Math.abs(s0.p - s0.kitP) < 1e-3, `progress: --three-p is not the model's progress (${JSON.stringify(s0)})`);
    assert(!s0.on[0] && s0.on[1] && !s0.on[2], `captions: the second is not the one on at 0.3 (${JSON.stringify(s0)})`);
    // a narrow window: the stack of stills, no Three.js
    await S('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    const nar = await open('product-turn');
    await sleep(300);
    s0 = await state();
    assert(!s0.pin && s0.sticky !== 'sticky' && s0.host === 'none' && s0.stills >= 4 && s0.capPos === 'static', `stack: a phone is pinned or shows no stills (${JSON.stringify(s0)})`);
    assert(nar.state === 'still' && !requests.some((u) => u.includes('three.module')), 'stack: Three.js loaded on a phone');
    await S('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    // reduced motion: the stack too
    await open('product-turn', '', true);
    s0 = await state();
    assert(!s0.pin && s0.host === 'none' && s0.stills >= 4, `stack: reduced motion is pinned (${JSON.stringify(s0)})`);
    console.log('ok - product-turn: pinned on a desktop with --three-p and captions in step; a stack of stills on a phone and under reduced motion');
  }
} catch (e) { failed = true; console.error('not ok - ' + e.message); }
finally { await chrome.close(); server.close(); }
process.exit(failed ? 1 : 0);

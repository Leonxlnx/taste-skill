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
    assert(requests.every((u) => u.startsWith(`http://127.0.0.1:${port}/`) || u.startsWith('data:') || u.startsWith('blob:')), `${id}: a request left the page's own server`);
    // off screen: scroll far past the host, frames stop
    await ev(`window.scrollTo(0, document.documentElement.scrollHeight); 1`);
    await sleep(600);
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
} catch (e) { failed = true; console.error('not ok - ' + e.message); }
finally { await chrome.close(); server.close(); }
process.exit(failed ? 1 : 0);

#!/usr/bin/env node
// The thrown piece (assets/three/thrown-piece, kit.vessel): the API exists and makes sound geometry in node (every
// shape, every moment of the throw: no NaN, faces wound with their normals, the same points from lump to form, the
// lump holding the form's clay); in headless Chrome the demo mounts live with no console error or warning, stills
// render at four beats and are not blank, the piece fetches no image file (only the poster and stills the page names
// itself), and a phone gets the stack of stills without Three.js. One headless Chrome, about a minute on the CPU.
//   node tests/thrown-piece.mjs [--port 5780]     (TASTE_SKILL_TMP sets the temp folder for the Chrome profile)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const DIR = path.join(SKILL, 'assets', 'three', 'thrown-piece');
const pi = process.argv.indexOf('--port'), PORT = pi > 0 ? Number(process.argv[pi + 1]) : 5780;

// files
for (const f of ['piece.js', 'demo.html', 'poster.webp']) assert(fs.existsSync(path.join(DIR, f)), `thrown-piece: ${f} is missing`);
const piece = fs.readFileSync(path.join(DIR, 'piece.js'), 'utf8');
assert(!/https?:\/\//.test(piece) && !/\.(png|jpe?g|webp|hdr|exr|ktx2)['"]/.test(piece), 'piece.js names a URL or an image file');
const index = JSON.parse(fs.readFileSync(path.join(SKILL, 'assets', 'three', 'index.json'), 'utf8'));
assert(index.pieces.some((p) => p.id === 'thrown-piece'), 'index.json does not list thrown-piece');
const kitSrc = fs.readFileSync(path.join(SKILL, 'assets', 'three', 'kit.js'), 'utf8');
assert(/export function vessel\(ctx, opts/.test(kitSrc), 'kit.js has no vessel(ctx, opts)');

// the API, in node
{
  const u = (f) => 'file:///' + path.join(SKILL, 'assets', 'three', f).replace(/\\/g, '/');
  const THREE = await import(u('vendor/three.module.min.js'));
  const K = await import(u('kit.js'));
  for (const k of ['vessel', 'vesselProfile', 'glazeOf', 'GLAZES', 'VESSEL_SHAPES']) assert(K[k], `kit.js does not export ${k}`);
  for (const g of ['white', 'celadon', 'amber', 'tenmoku', 'black']) assert(K.GLAZES[g] && K.GLAZES[g].pool && K.GLAZES[g].break, `glaze preset ${g}`);
  assert(K.glazeOf('#3d5a80').color === '#3d5a80' && K.glazeOf('#3d5a80').pool !== '#3d5a80', 'glazeOf: a colour gives no glaze of its own');
  // the plan's entries (plan.json big.glazes): { name, hex } keeps the preset's character in the plan's colour
  const pg = K.glazeOf({ name: 'green', hex: '#5f7f52' }), pr = K.glazeOf({ name: 'rust', hex: '#9a4020' }), pa = K.glazeOf({ name: 'ash', hex: '#c9c4b5' });
  assert(pg.color === '#5f7f52' && pg.crackle > 0 && pg.coat === 1 && K.luminance(pg.pool) < K.luminance(pg.color) && K.luminance(pg.break) > K.luminance(pg.color), 'glazeOf({ name: green, hex }): ' + JSON.stringify(pg));
  assert(pr.color === '#9a4020' && pr.coat === 1 && pa.color === '#c9c4b5', 'glazeOf: rust or an unknown name lost its hex');
  const ctx = { THREE, palette: { bg: '#eeeae3', ink: '#221d18', accent: '#5e7c68' } };
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Vector3();
  for (const shape of ['bowl', 'plate', 'cup', 'vase']) {
    const lump = K.vesselProfile(shape, 0), form = K.vesselProfile(shape, 1);
    assert.equal(lump.pts.length, form.pts.length, `${shape}: the lump and the form have different points`);
    for (const th of [0, 0.3, 0.6, 1]) {
      const v = K.vessel(ctx, { shape, throw: th });
      const P = v.geometry.attributes.position, N = v.geometry.attributes.normal, I = v.geometry.index;
      for (let i = 0; i < P.array.length; i++) assert(Number.isFinite(P.array[i]) && Number.isFinite(N.array[i]), `${shape} at ${th}: NaN in the geometry`);
      let bad = 0, tris = 0;
      for (let i = 0; i < I.count; i += 3) {
        const [ia, ib, ic] = [0, 1, 2].map((k) => I.getX(i + k));
        a.fromBufferAttribute(P, ia); b.fromBufferAttribute(P, ib); c.fromBufferAttribute(P, ic);
        const f = b.clone().sub(a).cross(c.clone().sub(a));
        if (f.length() < 1e-12) continue;
        tris++;
        n.fromBufferAttribute(N, ia).add(m.fromBufferAttribute(N, ib)).add(m.fromBufferAttribute(N, ic));
        if (f.dot(n) <= 0) bad++;
      }
      // the lump's dimple meets the axis in a few slivers; anything more is a profile turned inside out
      assert(bad < tris * 0.002, `${shape} at ${th}: ${bad} of ${tris} faces wound against their normals`);
      assert(v.height > 0 && v.radius > 0 && v.foot > 0 && v.foot < v.radius, `${shape}: sizes ${JSON.stringify({ h: v.height, r: v.radius, f: v.foot })}`);
      v.set({ dip: 0.5, glaze: 'celadon', next: 'tenmoku', mix: 0.3, wet: 0 });
      v.dispose();
    }
  }
  console.log('ok - vessel(): four shapes from lump to form, no NaN, faces wound with their normals; glaze presets and colours');
}

// the section, in headless Chrome
const tmpBase = process.env.TASTE_SKILL_TMP || undefined;
const server = createStaticServer(SKILL, { page: path.join(DIR, 'demo.html') });
const port = await listenLocal(server, PORT, PORT + 9);
const chrome = startChrome({ base: tmpBase ? path.join(tmpBase, 'thrown-piece-chrome') : undefined, args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = false;
try {
  await chrome.ready;
  const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (meth, p) => chrome.call(meth, p, sessionId, 120000);
  const ev = async (x) => (await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result.value;
  let errors = [], requests = [];
  chrome.on((msg) => {
    if (msg.sessionId !== sessionId) return;
    if (msg.method === 'Runtime.exceptionThrown') errors.push((msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text).split('\n')[0]);
    if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) errors.push(msg.params.args.map((x) => x.value ?? x.description).join(' '));
    if (msg.method === 'Network.requestWillBeSent') requests.push(msg.params.request.url);
  });
  await S('Page.enable'); await S('Runtime.enable'); await S('Network.enable');
  const open = async (q = '', w = 1440, h = 900) => {
    errors = []; requests = [];
    await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/assets/three/thrown-piece/demo.html${q}` });
    await sleep(400);
    return ev(`new Promise((r) => { const t = performance.now(); (function w() { const h = (window.__threeKit || [])[0];
      if (h && (['fallback', 'still'].includes(h.state) || (['live', 'paused'].includes(h.state) && h.frames > 3)) || performance.now() - t > 90000) r(h ? { state: h.state, frames: h.frames, error: h.error, info: h.info } : null); else setTimeout(w, 100); })(); })`);
  };
  const named = fs.readFileSync(path.join(DIR, 'demo.html'), 'utf8').match(/[\w./-]+\.webp/g).map((f) => path.posix.normalize('/assets/three/thrown-piece/' + f));
  const images = () => requests.filter((x) => /\.(png|jpe?g|webp|gif|avif|hdr|exr|ktx2|basis)(\?|$)/i.test(x)).map((x) => new URL(x).pathname);

  // live on a desktop
  const live = await open();
  assert(live && live.state === 'live' && live.frames > 3, `did not run live (${JSON.stringify(live)})`);
  assert(!errors.length, `console errors or warnings: ${errors.join(' | ')}`);
  assert(requests.every((x) => x.startsWith(`http://127.0.0.1:${port}/`) || x.startsWith('data:') || x.startsWith('blob:')), 'a request left the page\'s own server');
  const stray = images().filter((x) => !named.includes(x));
  assert(!stray.length, `the piece fetched image files: ${stray.join(', ')}`);
  console.log(`ok - live with no console error; frame: ${live.info.calls} draw calls, ${Math.round(live.info.triangles / 1000)}k triangles, ${live.info.textures} textures; no image file fetched by the piece`);

  // stills at four beats: the lump, the raw bowl, the first glaze, the last
  const st = await open('?three=still');
  assert(st && st.state === 'still', `?three=still did not hold a still (${JSON.stringify(st)})`);
  const shots = await ev(`(async () => { const h = document.querySelector('[data-three]'), out = [];
    for (const at of [0, 0.3, 0.44, 0.72]) {
      const url = h.__three.snapshot('image/jpeg', 0.8, at), img = new Image(); img.src = url; await img.decode();
      const c = document.createElement('canvas'); c.width = 160; c.height = 100; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 160, 100);
      const d = g.getImageData(40, 15, 100, 75).data; let s = 0, s2 = 0, k = 0;
      for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += l; s2 += l * l; k++; }
      out.push({ at, bytes: url.length, sd: Math.sqrt(Math.max(0, s2 / k - (s / k) ** 2)) });
    } return out; })()`);
  for (const s of shots) assert(s.bytes > 20000 && s.sd > 6, `the still at ${s.at} is blank or flat (${JSON.stringify(s)})`);
  assert(!errors.length, `console errors while rendering stills: ${errors.join(' | ')}`);
  console.log('ok - stills at 0, 0.3, 0.44, 0.72: ' + shots.map((s) => `${s.at} sd ${s.sd.toFixed(0)}`).join(', '));

  // a plan's glaze entry pasted as it is: { name: 'green', hex } on the hero (progress 0, the first glaze)
  const inj = (await S('Page.addScriptToEvaluateOnNewDocument', { source: `window.TASTE_THREE = { opts: { glazes: [{ name: 'green', hex: '#5f7f52' }, { name: 'white', hex: '#ece7dc' }] } };` })).identifier;
  const gs = await open('?three=still');
  await S('Page.removeScriptToEvaluateOnNewDocument', { identifier: inj });
  assert(gs && gs.state === 'still', `plan glazes: no still (${JSON.stringify(gs)})`);
  const tint = await ev(`(async () => { const h = document.querySelector('[data-three]'), url = h.__three.snapshot('image/jpeg', 0.85, 0), img = new Image(); img.src = url; await img.decode();
    const c = document.createElement('canvas'); c.width = 160; c.height = 100; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 160, 100);
    let r = 0, gg = 0, b = 0, k = 0; const d = g.getImageData(0, 0, 160, 100).data, bg = [d[0], d[1], d[2]];
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 60) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; k++; }
    return { r: r / k, g: gg / k, b: b / k, k }; })()`);
  assert(tint.k > 200 && tint.g > tint.r + 6 && tint.g > tint.b + 6, `plan glazes: the green glaze is not green on the hero (${JSON.stringify(tint)})`);
  assert(!errors.length, `console errors with plan glazes: ${errors.join(' | ')}`);
  console.log(`ok - a plan entry { name: 'green', hex } pasted into the options: a green piece on the hero (rgb ${[tint.r, tint.g, tint.b].map(Math.round).join(', ')})`);

  // a phone: the stack of stills, no Three.js
  const ph = await open('', 390, 844);
  await sleep(300);
  const stack = await ev(`(() => { const t = document.querySelector('[data-three-track]'); return { pin: t.classList.contains('three-pin'), stills: [...t.querySelectorAll('img.three-still')].filter((i) => i.offsetWidth > 0).length }; })()`);
  assert(!stack.pin && stack.stills >= 6 && ph.state === 'still' && !requests.some((x) => x.includes('three.module')), `phone: ${JSON.stringify({ stack, state: ph.state })}`);
  console.log('ok - a phone gets the six stills in order and never loads Three.js');
} catch (e) { failed = true; console.error('not ok - ' + e.message); }
finally { await chrome.close(); server.close(); }
process.exit(failed ? 1 : 0);

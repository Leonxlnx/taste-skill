#!/usr/bin/env node
// polish-1 checks. Part 1: the Three.js pieces hold their pose over time while the scroll rests (a page clock is
// moved on to 10, 20, 40, 60 and 600 s; every top-level object's turn stays within 14 degrees of its pose at 0 and
// the camera within 3% of its distance, so the bottle's label never turns away and nothing drifts); a drag turns the
// bottle and on release it eases back toward the front.
//   node tests/polish-1.mjs              (TASTE_SKILL_TMP sets the temp folder for the Chrome profile)
//   POLISH_SHOTS=<dir> node tests/polish-1.mjs   also writes a JPEG of each piece at each time
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const KIT = path.join(SKILL, 'assets', 'three');
const ids = JSON.parse(fs.readFileSync(path.join(KIT, 'index.json'), 'utf8')).pieces.map((p) => p.id);
const shots = process.env.POLISH_SHOTS ? path.resolve(process.env.POLISH_SHOTS) : null;
if (shots) fs.mkdirSync(shots, { recursive: true });

// static: the bottle's idle is a bounded rock, not a running turn
const pt = fs.readFileSync(path.join(KIT, 'product-turn', 'piece.js'), 'utf8');
assert(/Math\.sin\(\(t \* speed\) \/ amp\)/.test(pt), 'product-turn: the idle motion is not a bounded rock');
console.log('ok - product-turn idle is a bounded sine rock');

// a page clock that can be moved on: performance.now and the frame time both read it
const CLOCK = `(() => { const real = performance.now.bind(performance); let off = 0;
  performance.now = () => real() + off; window.__advance = (s) => { off += s * 1000; return off; };
  const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (cb) => raf((ts) => cb(ts + off)); })();`;
const POSE = `(() => { const c = document.querySelector('[data-three]').__three.ctx; const s = c.scene;
  return { t: c.t, objs: s.children.map((o) => [o.rotation.x, o.rotation.y, o.rotation.z, o.position.x, o.position.y, o.position.z]),
    cam: [c.camera.position.x, c.camera.position.y, c.camera.position.z], rotY: s.children.find((o) => o.isGroup)?.rotation.y ?? 0 }; })()`;

const tmpBase = process.env.TASTE_SKILL_TMP || undefined;
const server = createStaticServer(SKILL, { page: path.join(KIT, ids[0], 'demo.html') });
const port = await listenLocal(server, 5790, 5799);
const chrome = startChrome({ base: tmpBase ? path.join(tmpBase, 'polish-1-chrome') : undefined, args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = false;
try {
  await chrome.ready;
  const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => chrome.call(m, p, sessionId, 90000);
  const ev = async (x) => (await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result.value;
  let errors = [];
  chrome.on((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
  });
  await S('Page.enable'); await S('Runtime.enable');
  await S('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const frames = async (n) => { const f0 = await ev(`window.__threeKit[0].frames`); const t = Date.now(); while ((await ev(`window.__threeKit[0].frames`)) < f0 + n && Date.now() - t < 20000) await sleep(60); };
  const shoot = async (id, label) => {
    if (!shots) return;
    const r = await ev(`(() => { const b = document.querySelector('[data-three]').getBoundingClientRect(); return { x: b.left, y: Math.max(0, b.top), width: b.width, height: Math.min(b.height, innerHeight) }; })()`);
    const { data } = await S('Page.captureScreenshot', { format: 'jpeg', quality: 70, clip: { ...r, scale: 0.5 } });
    fs.writeFileSync(path.join(shots, `${id}-${label}.jpg`), Buffer.from(data, 'base64'));
  };
  for (const id of ids) {
    errors = [];
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/assets/three/${id}/demo.html` });
    await sleep(400);
    await ev(`new Promise((r) => { const t0 = Date.now(); (function w() { const h = (window.__threeKit || [])[0]; if ((h && h.state === 'live' && h.frames > 3) || Date.now() - t0 > 60000) r(1); else setTimeout(w, 100); })(); })`);
    const p0 = await ev(POSE);
    await shoot(id, 't0');
    const dist = Math.hypot(...p0.cam);
    const report = [];
    for (const at of [10, 20, 40, 60, 600]) {
      const now = await ev(`document.querySelector('[data-three]').__three.ctx.t`);
      await ev(`window.__advance(${at - now})`);
      await frames(2);
      const p = await ev(POSE);
      await shoot(id, `t${at}`);
      let worst = 0;
      p.objs.forEach((o, i) => { for (let k = 0; k < 3; k++) worst = Math.max(worst, Math.abs(o[k] - p0.objs[i][k])); });
      const posMove = Math.max(...p.objs.map((o, i) => Math.hypot(o[3] - p0.objs[i][3], o[4] - p0.objs[i][4], o[5] - p0.objs[i][5])));
      const camMove = Math.hypot(p.cam[0] - p0.cam[0], p.cam[1] - p0.cam[1], p.cam[2] - p0.cam[2]);
      report.push(`${Math.round(p.t)}s ${(worst * 180 / Math.PI).toFixed(1)}deg`);
      assert(worst <= (14 * Math.PI) / 180, `${id}: at ${p.t.toFixed(1)} s an object has turned ${(worst * 180 / Math.PI).toFixed(1)} degrees from its pose at 0`);
      assert(posMove <= dist * 0.03 && camMove <= dist * 0.03, `${id}: at ${p.t.toFixed(1)} s the camera or an object has moved (${camMove.toFixed(3)}, ${posMove.toFixed(3)} of ${dist.toFixed(2)})`);
    }
    if (id === 'product-turn') {
      // drag 40% of the width: the bottle turns with the hand; let go and it eases back toward the front. The demo is a
      // pinned turn of four beats with drag off (three kit 7), so the drag is switched on through the kit's own
      // override (window.TASTE_THREE.opts, laid over every host's options) and pressed where the host itself is hit,
      // not a caption over it
      const { identifier } = await S('Page.addScriptToEvaluateOnNewDocument', { source: 'window.TASTE_THREE = { opts: { drag: true } };' });
      await S('Page.navigate', { url: `http://127.0.0.1:${port}/assets/three/${id}/demo.html` });
      await sleep(400);
      await ev(`new Promise((r) => { const t0 = Date.now(); (function w() { const h = (window.__threeKit || [])[0]; if ((h && h.state === 'live' && h.frames > 3) || Date.now() - t0 > 60000) r(1); else setTimeout(w, 100); })(); })`);
      await S('Page.removeScriptToEvaluateOnNewDocument', { identifier });
      const r = await ev(`(() => { const host = document.querySelector('[data-three]'), b = host.getBoundingClientRect(), y = b.top + b.height * 0.5;
        let x = b.left + b.width * 0.3;
        for (let f = 0.3; f <= 0.6; f += 0.02) { const at = document.elementFromPoint(b.left + b.width * f, y); if (at && host.contains(at)) { x = b.left + b.width * f; break; } }
        return { x, y, w: b.width }; })()`);
      const before = (await ev(POSE)).rotY;
      await S('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', clickCount: 1 });
      for (let k = 1; k <= 8; k++) { await S('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x + (r.w * 0.4 * k) / 8, y: r.y, button: 'left', buttons: 1 }); await sleep(30); }
      await frames(2);
      const held = (await ev(POSE)).rotY - before;
      await S('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x + r.w * 0.4, y: r.y, button: 'left', clickCount: 1 });
      await sleep(1500); await frames(2);
      const after = (await ev(POSE)).rotY - before;
      assert(held > (90 * Math.PI) / 180, `product-turn: a drag of 40% of the width turned it only ${(held * 180 / Math.PI).toFixed(0)} degrees`);
      assert(Math.abs(after) < Math.abs(held) * 0.8, `product-turn: after the drag it did not ease back (${(held * 180 / Math.PI).toFixed(0)} -> ${(after * 180 / Math.PI).toFixed(0)} degrees)`);
      report.push(`drag ${(held * 180 / Math.PI).toFixed(0)}deg, 1.5 s after release ${(after * 180 / Math.PI).toFixed(0)}deg`);
    }
    assert(!errors.length, `${id}: console errors or warnings: ${errors.join(' | ')}`);
    console.log(`ok - ${id}: pose held while resting (${report.join(', ')})`);
  }
} catch (e) { failed = true; console.error('not ok - ' + e.message); }
finally { await chrome.close(); server.close(); }
process.exit(failed ? 1 : 0);

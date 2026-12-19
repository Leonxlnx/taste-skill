#!/usr/bin/env node
// three-governor (fix-39 gate item 7): the kit's frame-time governor (assets/three/kit.js). r19 Halde's thrown piece on
// the checker's CPU renderer (SwiftShader) held the main thread until the gate timed out. Under the gate's own Chrome
// flags (CPU_GL) every kit piece's demo is opened at 1440 x 900 at device pixel ratio 2; after 3 s live, a probe on the
// main thread (a 50 ms timer) must never wait more than 1 s over 8 s, the piece keeps drawing, and where frames ran slow
// (a median over 40 ms) the governor has lowered the pixel ratio or drawn every other frame (window.__threeKit).
//   TASTE_SKILL_TMP=<dir> node tests/three-governor.mjs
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
const tmpBase = process.env.TASTE_SKILL_TMP || undefined;
const server = createStaticServer(SKILL, { page: path.join(KIT, ids[0], 'demo.html') });
const port = await listenLocal(server, 5531, 5532);
const chrome = startChrome({ base: tmpBase ? path.join(tmpBase, 'three-governor-chrome') : undefined, args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = null;
try {
  await chrome.ready;
  const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => chrome.call(m, p, sessionId, 90000);
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await S('Page.enable'); await S('Runtime.enable');
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  for (const id of ids) {
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/assets/three/${id}/demo.html` });
    await sleep(300);
    // the piece live, then 8 s of a 50 ms timer on the main thread, recording its worst wait
    const r = await ev(`new Promise((res) => { const t0 = performance.now(); (function wait() { const h = (window.__threeKit || [])[0];
      if (!(h && h.state === 'live' && h.frames > 1) && performance.now() - t0 < 60000) return setTimeout(wait, 100);
      // (3 s for the governor to settle, then the probe: the steady state is what a checker meets)
      if (!wait.settled) { wait.settled = true; return setTimeout(wait, 3000); }
      const f0 = h ? h.frames : 0; let last = performance.now(), worst = 0; const end = last + 8000;
      (function probe() { const now = performance.now(); worst = Math.max(worst, now - last - 50); last = now;
        if (now < end) return setTimeout(probe, 50);
        res({ state: h && h.state, frames: h ? h.frames - f0 : 0, gov: h && h.governor, worst: Math.round(worst) }); })(); })(); })`);
    assert(r.state === 'live' && r.frames >= 2, `${id}: the piece did not keep drawing ${JSON.stringify(r)}`);
    assert(r.gov && typeof r.gov.dpr === 'number', `${id}: no governor record ${JSON.stringify(r)}`);
    assert(r.worst < 1000, `${id}: the main thread was held ${r.worst} ms past a 50 ms timer ${JSON.stringify(r)}`);
    if (r.gov.median > 40) assert(r.gov.dpr < 1.5 || r.gov.every > 1, `${id}: slow frames and the governor did nothing ${JSON.stringify(r)}`);
    console.log(`ok - ${id}: ${r.frames} frames in 8 s, worst timer wait ${r.worst} ms, governor dpr ${r.gov.dpr}, every ${r.gov.every} frame${r.gov.every > 1 ? 's' : ''}, median ${r.gov.median} ms`);
  }
} catch (e) { failed = e; }
finally { try { await chrome.close(); } catch {} server.close(); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('three-governor: all passed');

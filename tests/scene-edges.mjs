#!/usr/bin/env node
// node tests/scene-edges.mjs [--scene <id>] [--all] (Node 22, headless Chrome): the scenes' pin edges, sampled the way
// motion-audit-2 did. Each scene demo is opened at 1440 x 900 with motion on, its held stage found
// (lib/motion-stage.mjs), and both ends of the hold walked from -80 to +80px in 20px steps, the scrub given 650ms
// to catch up at each (what a reader sees who stops the wheel there).
//   match: the frames 40px before and 40px after that end show the same picture (a hand-off still holds the last
//          frame while the next section rises): at most 48 of 160 cells change.
//   hold:  the stage is held for that many screens at most (a quarter screen of slack for the walk's step).
//   idle:  five screens past the scene, at rest, the page runs 10 animation frames a second at most (ScrollTrigger's
//          own loop is parked away from the scenes, classic/stage.js; a scene's ticker work stops once it settles).
//   still: nothing pops there (references/scenes.md, the pin edges): no element on screen changes its opacity by .5
//          or more, or moves or resizes by more than three steps (60px), inside one 20px step.
// --all walks every live scene's demo (the scene gallery check; about a minute and a half a scene).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/taste-skill');
const lib = f => import(pathToFileURL(path.join(SKILL, 'scripts/lib', f)).href);
const { startChrome, CPU_GL } = await lib('browser.mjs');
const { serveFolder } = await lib('serve.mjs');
const { stageLib, decodePng, changedCells } = await lib('motion-stage.mjs');
const opt = k => { const i = process.argv.indexOf('--' + k); return i < 0 ? undefined : process.argv[i + 1]; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const W = 1440, H = 900, STEP = 20, WAIT = 650;

// scene id -> what each end of its hold must hold
const SCENES = {
  // motion-fix item 7: the still after the section takes the poster's rules and values (it was a small picture in the
  // top-left corner on no ground the moment the stage released)
  'scatter-and-lock': { end: 'match', idle: true },
  // motion-fix item 8: the field's words fade in over 0.06 of the hold, not 0.03; the dial's name, picture and scale
  // grow over 0.15 from 0.03 on, its lit scale turns by 0.95
  'closing-line-in-a-field-of-words': { start: 'still', end: 'still' },
  'instrument-dial-stage': { start: 'still', end: 'still', idle: true },
  // motion-fix item 9: the dot falls a sixth of the screen at most over 0.11 of the hold from 0.03 (it fell from above
  // the stage in 0.05: 146px in one 20px step), each word rises over 0.07, the line under it is in by 0.97
  'dot-becomes-the-full-stop': { start: 'still', end: 'still' },
  // motion-fix item 10: the one scene holds three screens at most (lens 4.95 and depth-card 3.25 before); a route or a
  // walk through rooms takes what its stops need
  'lens-over-thumbnail-stream': { hold: 3 },
  'depth-card-flythrough': { hold: 3 },
};
const WALKS = ['route-journey', 'room-walk-track'];
if (process.argv.includes('--all')) {
  const idx = JSON.parse(fs.readFileSync(path.join(SKILL, 'assets/scenes/index.json'), 'utf8'));
  for (const s of idx.scenes || idx) if (s && s.id && !s.retired && (s.weight ?? 1) > 0 && !SCENES[s.id]) SCENES[s.id] = { start: 'still', end: 'still', ...(WALKS.includes(s.id) ? {} : { hold: 3 }) };
}

// every element of the scene and the section after it: its tag, top, height and cumulative opacity (0 when hidden)
function sample() {
  const roots = [...document.querySelectorAll('[data-big-scene]')];
  const els = [], seen = new Set();
  for (const r of [...roots, ...roots.map(x => x.nextElementSibling).filter(Boolean)]) for (const e of [r, ...r.querySelectorAll('*')]) if (!seen.has(e) && els.length < 900) { seen.add(e); els.push(e); }
  const op = e => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none') return 0; o *= +cs.opacity; } return +o.toFixed(2); };
  return { y: scrollY, els: els.map(e => { const b = e.getBoundingClientRect(); return [e.localName + (e.classList[0] ? '.' + e.classList[0] : ''), Math.round(b.top), Math.round(b.height), op(e)]; }) };
}
const b = startChrome({ base: process.env.TASTE_SKILL_CHROME_PROFILE || undefined, args: [...CPU_GL, `--window-size=${W},${H}`, '--hide-scrollbars'] });
const ver = await b.ready;
const ua = String(ver.userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
const srv = await serveFolder(SKILL, { from: 4710, to: 4790 });
const faults = [];
try {
  for (const [id, rule] of Object.entries(SCENES)) {
    if (opt('scene') && opt('scene') !== id) continue;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const send = (m, p = {}, ms = 60000) => b.call(m, p, sessionId, ms);
    const ev = async (expr, ms = 60000) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, ms); if (r.exceptionDetails) throw new Error(id + ': ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    await send('Emulation.setUserAgentOverride', { userAgent: ua });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: '(() => { const raf = window.requestAnimationFrame.bind(window); window.__rafN = 0; window.requestAnimationFrame = function (cb) { return raf((t) => { window.__rafN++; cb(t); }); }; })();' });
    const loaded = new Promise(res => { const off = b.on(m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { off(); res(); } }); setTimeout(() => { off(); res(); }, 20000); });
    await send('Page.navigate', { url: srv.url(path.join(SKILL, 'assets/scenes', id, 'demo.html')) });
    await loaded; await sleep(1500);
    await ev('(' + stageLib.toString() + ')()');
    const found = await ev('window.__stage.find(110)', 300000);
    const st = found.stages[0];
    assert.ok(st, id + ': no held stage found');
    if (rule.hold && st.screens > rule.hold + 0.25) faults.push(`${id}: held for ${st.screens} screens (${rule.hold} at most)`);
    if (rule.hold) console.log(`${id}: held for ${st.screens} screens`);
    for (const [name, y] of [['start', st.y0], ['end', st.y1]]) {
      if (!rule[name]) continue;
      const shots = [], samples = [];
      for (let d = -80; d <= 80; d += STEP) {
        if (rule[name] === 'match' && Math.abs(d) !== 40) continue;
        const at = await ev(`window.__stage.jump(${y + d}, ${WAIT})`);
        if (Math.abs(d) === 40) { const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: at, width: W, height: H, scale: 0.125 } }); shots.push(decodePng(Buffer.from(r.data, 'base64'))); }
        if (rule[name] === 'still') samples.push(await ev(`(${sample.toString()})()`));
      }
      const cells = changedCells(shots[0], shots[1]).size;
      if (rule[name] === 'match' && cells > 48) faults.push(`${id}: ${cells} of 160 cells change between 40px before and 40px after the hold's ${name} (a hand-off must hold the frame)`);
      const pops = [];
      for (let k = 1; k < samples.length; k++) {
        const A = samples[k - 1], B = samples[k], dy = B.y - A.y;
        for (let j = 0; j < Math.min(A.els.length, B.els.length); j++) {
          const [pn, pt, ph, po] = A.els[j], [qn, qt, qh, qo] = B.els[j];
          if (pn !== qn || (ph < 4 && qh < 4) || Math.max(po, qo) <= 0.05 || qt > H || qt + qh < 0) continue;
          const move = Math.min(Math.abs(qt - pt), Math.abs(qt - pt + dy));
          // (a part far taller than the screen, a clipped circle of a dial, shows only a sliver: its box's height says
          // nothing about what moves on screen, its top does)
          const resized = Math.max(ph, qh) < 1.5 * H && Math.abs(qh - ph) > 3 * STEP;
          if (Math.abs(qo - po) >= 0.5 || move > 3 * STEP || resized) pops.push(`${qn} at ${name} ${(k - 1) * STEP - 80}->${k * STEP - 80}px (opacity ${po} -> ${qo}, moved ${move}px, height ${ph} -> ${qh})`);
        }
      }
      if (pops.length) faults.push(`${id}: ${pops.length} pops at the hold's ${name}: ${pops.slice(0, 3).join('; ')}`);
      console.log(`${id} ${name} (${st.screens} screens): ${cells} of 160 cells change across 80px` + (rule[name] === 'still' ? `, ${pops.length} pops` : ''));
    }
    if (rule.idle) {
      await ev('(() => { const d = document.createElement("div"); d.style.height = "500vh"; document.body.appendChild(d); if (window.ScrollTrigger) ScrollTrigger.refresh(); })()');
      await ev(`window.__stage.jump(document.documentElement.scrollHeight, 2500)`);
      const n = await ev('(() => { window.__rafN = 0; return new Promise(r => setTimeout(() => r(window.__rafN), 2000)); })()');
      if (n / 2 > 10) faults.push(`${id}: ${n / 2} animation frames a second at rest, five screens past the scene (10 at most)`);
      console.log(`${id}: ${n / 2} animation frames a second at rest away from the scene`);
    }
    await b.call('Target.closeTarget', { targetId }).catch(() => {});
  }
} finally { await srv.close(); await b.close(); }
assert.deepEqual(faults, []);
console.log('ok - the scenes hold their pin edges');

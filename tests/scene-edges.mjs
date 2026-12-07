#!/usr/bin/env node
// node tests/scene-edges.mjs [--scene <id>] (Node 22, headless Chrome): the scenes' pin edges, sampled the way
// motion-audit-2 did. Each scene demo is opened at 1440 x 900 with motion on, its held stage found
// (lib/motion-stage.mjs), and both ends of the hold walked from -80 to +80px in 20px steps.
//   match: the frames 40px before and 40px after that end show the same picture (a hand-off still holds the last
//          frame while the next section rises): at most 48 of 160 cells change.
import assert from 'node:assert/strict';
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
  'scatter-and-lock': { end: 'match' },
};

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
    const loaded = new Promise(res => { const off = b.on(m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { off(); res(); } }); setTimeout(() => { off(); res(); }, 20000); });
    await send('Page.navigate', { url: srv.url(path.join(SKILL, 'assets/scenes', id, 'demo.html')) });
    await loaded; await sleep(1500);
    await ev('(' + stageLib.toString() + ')()');
    const found = await ev('window.__stage.find(110)', 300000);
    const st = found.stages[0];
    assert.ok(st, id + ': no held stage found');
    for (const [name, y] of [['start', st.y0], ['end', st.y1]]) {
      if (!rule[name]) continue;
      const shots = [];
      for (const d of [-40, 40]) {
        const at = await ev(`window.__stage.jump(${y + d}, ${WAIT})`);
        const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: at, width: W, height: H, scale: 0.125 } });
        shots.push(decodePng(Buffer.from(r.data, 'base64')));
      }
      const cells = changedCells(shots[0], shots[1]).size;
      if (rule[name] === 'match' && cells > 48) faults.push(`${id}: ${cells} of 160 cells change between 40px before and 40px after the hold's ${name} (a hand-off must hold the frame)`);
      console.log(`${id} ${name} (${st.screens} screens): ${cells} of 160 cells change across 80px`);
    }
    await b.call('Target.closeTarget', { targetId }).catch(() => {});
  }
} finally { await srv.close(); await b.close(); }
assert.deepEqual(faults, []);
console.log('ok - the scenes hold their pin edges');

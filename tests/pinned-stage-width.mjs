#!/usr/bin/env node
// A pinned stage gives its view the whole width (gate-41 item 5, assets/architecture/architecture.css; r20 Tracewell:
// the pinned trace view rendered 0px wide until the builder set the track to display: block).
// The cause: the track was also a screen scene (scene.css: a grid with justify-items: center), so the held stage, at
// width: auto, shrank to its content; the view inside had size containment (container-type: size) and absolute
// children, so its content had no width: 0px. One headless Chrome at 1440x900, architecture.js pinning:
//   - the pinned-chapter track that is also data-scene="screen": the stage and the view are the page's width, and the
//     stage holds (its top stays at 0 while the track scrolls);
//   - the same track made a centring flex column by the page's own CSS: the stage still takes the whole width;
//   - the day journey's and the zoom's held stages in a centring grid: the whole width too.
//   node tests/pinned-stage-width.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser; serves on
//   127.0.0.1:5531-5532)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { serveFolder } from '../skills/taste-skill/scripts/lib/serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(root, 'skills', 'taste-skill', 'assets');
const ok = (m) => console.log('ok - ' + m);
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'pinned-width-'));
fs.symlinkSync(ASSETS, path.join(TMP, 'assets'), 'junction');

// a built view: size containment and only absolutely placed parts (as Tracewell's trace view)
const view = (id) => `<div class="view" id="${id}" data-ui role="img" aria-label="A trace on one clock"><i style="left:4cqw;top:10cqh;width:60cqw"></i><i style="left:30cqw;top:30cqh;width:40cqw"></i></div>`;
const steps = `<div class="ar-pinned__steps"><article class="ar-step" data-ar-step="0"><div class="ar-step__card"><h2>The turn</h2><p>One sentence.</p></div></article><article class="ar-step" data-ar-step="1"><div class="ar-step__card"><h3>What changes</h3><p>One sentence.</p></div></article></div>`;
fs.writeFileSync(path.join(TMP, 'a.html'), `<!doctype html><html lang="en" data-type="software" data-architecture="pinned-chapter"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>pinned width</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/architecture/architecture.css"><link rel="stylesheet" href="assets/scene/scene.css">
<style>body{margin:0} .filler{min-height:100vh} .view{position:relative;width:100%;height:80%;container-type:size;background:#1a1d24} .view i{position:absolute;height:4cqh;background:#c6fa94}
#flex{display:flex;flex-direction:column;align-items:center} .centring{display:grid;justify-items:center} #day{min-height:300vh}</style></head><body><main>
<section class="filler"><h1>Before</h1></section>
<section class="ar-pinned" id="trace" data-scene="screen" data-ground="--p-bg" data-ar-track data-ar-steps><div class="ar-stage" id="stage">${view('view')}</div>${steps}</section>
<section class="filler"></section>
<section class="ar-pinned" id="flex" data-ar-track data-ar-steps><div class="ar-stage" id="stage2">${view('view2')}</div>${steps}</section>
<section class="filler"></section>
<section class="ar-day centring" id="day" data-ar-track data-ar-steps><div class="ar-stage" id="stage3">${view('view3')}</div></section>
<section class="filler"></section>
<section class="ar-zoom centring" id="zoom" data-ar-track><div class="ar-zoom__pin" id="stage4">${view('view4')}</div></section>
<section class="filler"></section>
</main><script src="assets/scene/scene.js"></script><script defer src="assets/architecture/architecture.js"></script></body></html>`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = startChrome({ base: path.join(TMP, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
const srv = await serveFolder(TMP, { from: 5531, to: 5532 });
let failed = null;
try {
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await S('Page.navigate', { url: srv.url(path.join(TMP, 'a.html')) });
  for (let i = 0; i < 60; i++) { await sleep(100); if (await ev('document.readyState === "complete" && document.documentElement.classList.contains("ar-on")').catch(() => false)) break; }
  await sleep(300);
  const W = await ev('document.documentElement.clientWidth');
  const measure = async (track, stage, v) => {
    const y = await ev(`document.getElementById('${track}').getBoundingClientRect().top + scrollY + innerHeight * .4`);
    await ev(`scrollTo(0, ${y})`); await sleep(200);
    return ev(`(() => { const s = document.getElementById('${stage}').getBoundingClientRect(), v = document.getElementById('${v}').getBoundingClientRect(); return { stage: Math.round(s.width), stageTop: Math.round(s.top), view: Math.round(v.width) }; })()`);
  };
  const cases = [['trace', 'stage', 'view', 'pinned chapter that is also a screen scene (a centring grid)'], ['flex', 'stage2', 'view2', 'pinned chapter as a centring flex column'], ['day', 'stage3', 'view3', 'day journey in a centring grid'], ['zoom', 'stage4', 'view4', 'zoom pin in a centring grid']];
  for (const [track, stage, v, label] of cases) {
    const m = await measure(track, stage, v);
    assert.ok(m.stage >= W - 1 && m.view >= W - 1, `${label}: the stage is ${m.stage}px and its view ${m.view}px wide on a ${W}px page`);
    assert.ok(Math.abs(m.stageTop) <= 1, `${label}: the stage is not held (top ${m.stageTop})`);
    ok(`${label}: stage ${m.stage}px, view ${m.view}px of ${W}px, held at top ${m.stageTop}`);
  }
} catch (e) { failed = e; }
finally { try { await b.close(); } catch {} try { await srv.close(); } catch {} }
try { fs.unlinkSync(path.join(TMP, 'assets')); } catch {}
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('pinned-stage-width: all passed');

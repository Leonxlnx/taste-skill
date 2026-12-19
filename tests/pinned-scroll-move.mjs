#!/usr/bin/env node
// A scroll move inside a pinned stage moves while the stage is held (gate-41 item 4, assets/motion/motion.js; r20
// Saal 4: a dealt media-scale move on the pinned chapter's stage could not use its data-scroll attribute, because the
// runtime read the element's own pass through the screen, which stands still while it is pinned; the builder wrote
// its own code).
// One headless Chrome at 1440x900 with motion live, on the pinned-chapter skeleton's markup (architecture.css and
// architecture.js): a three-step .ar-pinned track whose stage holds a picture with data-scroll="open" (range enter) and
// one with data-scroll="grow", the stage itself with data-scroll="parallax" (marked data-move: a picture travels only as
// the dealt move since clean-1 item 1), and a plain grow outside any track.
//   - while the stage is held (the track's top from 0 to past one screen up) the open's --m-p rises from about .5 to 1
//     and the grow's (cover) rises the whole hold; the stage is really held (its top stays at 0);
//   - the parts inside the track carry m-pin-p; the plain grow outside does not and still runs on its own pass;
//   - on a 390px phone (no pin: the architecture's stack) the same parts read their own pass;
//   - the held stage is checked twice: with the browser's view timelines (Chrome's runs on through a sticky stage) and
//     with none (CSS.supports says no: the rAF loop alone, as in a browser without them, where it stood still).
//   node tests/pinned-scroll-move.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser; serves on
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
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'pinned-move-'));
fs.symlinkSync(ASSETS, path.join(TMP, 'assets'), 'junction');

const plate = (i, extra = '') => `<figure class="ar-plate" data-ar-state="${i}"${extra} style="background:hsl(${i * 90} 30% 40%)"><div style="width:100%;height:100%"></div></figure>`;
const pageHtml = (noTimeline) => `<!doctype html><html lang="en" data-type="software" data-architecture="pinned-chapter" data-motion="live"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>pinned move</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/layout/layout.css"><link rel="stylesheet" href="assets/architecture/architecture.css"><link rel="stylesheet" href="assets/motion/motion.css">
<style>body{margin:0} .filler{min-height:120vh;padding:80px} #outside{height:60vh;margin:40px}</style></head><body><main>
<section class="filler"><h1>Before</h1><div id="outside" data-scroll="grow" style="background:#456"></div></section>
<section class="ar-pinned" id="turn" data-ar-track data-ar-steps>
  <div class="ar-stage" id="stage" data-scroll="parallax" data-move="stage-depth">${plate(0, ' id="open" data-scroll="open"')}${plate(1, ' id="grow" data-scroll="grow"')}${plate(2)}</div>
  <div class="ar-pinned__steps">
    <article class="ar-step" data-ar-step="0"><div class="ar-step__card"><h2>The turn</h2><p>One sentence.</p></div></article>
    <article class="ar-step" data-ar-step="1"><div class="ar-step__card"><h3>What changes</h3><p>One sentence.</p></div></article>
    <article class="ar-step" data-ar-step="2"><div class="ar-step__card"><h3>What it is now</h3><p>One sentence.</p></div></article>
  </div>
</section>
<section class="filler"><h2>After</h2></section>
</main>
${noTimeline ? '<script>CSS.supports = ((f) => (q, ...r) => /animation-timeline/.test(String(q)) ? false : f.call(CSS, q, ...r))(CSS.supports);</script>' : ''}
<script type="module" src="assets/motion/motion.js"></script>
<script defer src="assets/architecture/architecture.js"></script>
</body></html>`;
fs.writeFileSync(path.join(TMP, 'a.html'), pageHtml(false));
fs.writeFileSync(path.join(TMP, 'b.html'), pageHtml(true));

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
  const open = async (w, file = 'a.html') => {
    await S('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 640 });
    await S('Page.navigate', { url: srv.url(path.join(TMP, file)) });
    for (let i = 0; i < 60; i++) { await sleep(100); if (await ev('document.readyState === "complete" && document.documentElement.classList.contains("m-live")').catch(() => false)) break; }
    await sleep(400);
  };
  const read = `(() => { const p = (id) => parseFloat(getComputedStyle(document.getElementById(id)).getPropertyValue('--m-p')); const t = document.getElementById('turn').getBoundingClientRect();
    return { top: Math.round(t.top), stageTop: Math.round(document.getElementById('stage').getBoundingClientRect().top), open: p('open'), grow: p('grow'), stage: p('stage'), outside: p('outside'),
      pinned: ['open', 'grow', 'stage', 'outside'].filter((id) => document.getElementById(id).classList.contains('m-pin-p')), arOn: document.documentElement.classList.contains('ar-on') }; })()`;
  const at = async (trackTop) => {
    const y = await ev(`document.getElementById('turn').getBoundingClientRect().top + scrollY - (${trackTop})`);
    await ev(`scrollTo(0, ${y})`); await sleep(250);
    return ev(read);
  };

  const vh = 900;
  for (const [file, label] of [['b.html', 'no view timelines (the rAF loop alone)'], ['a.html', 'the browser view timelines']]) {
  await open(1440, file);
  const hold = [0, -0.5 * vh, -1 * vh, -1.8 * vh];
  const m = []; for (const t of hold) m.push(await at(t));
  assert.ok(m[0].arOn, 'architecture.js did not pin (no html.ar-on)');
  assert.ok(m.every((x) => Math.abs(x.stageTop) <= 1), 'the stage is not held: ' + JSON.stringify(m.map((x) => x.stageTop)));
  assert.ok(Math.abs(m[0].open - 0.5) < 0.05 && Math.abs(m[1].open - 0.75) < 0.05 && m[2].open > 0.95, 'the open move does not run through the hold: ' + m.map((x) => x.open).join(', '));
  for (const k of ['grow', 'stage']) for (let i = 1; i < m.length; i++) assert.ok(m[i][k] > m[i - 1][k] + 0.05, `${k} does not rise while the stage is held: ${m.map((x) => x[k]).join(', ')}`);
  assert.deepEqual(m[0].pinned.sort(), ['grow', 'open', 'stage'], 'm-pin-p on ' + m[0].pinned.join(', '));
  ok(`${label}: held stage (top ${m.map((x) => x.stageTop).join(', ')}): open --m-p ${m.map((x) => x.open.toFixed(2)).join(' > ')}, grow ${m.map((x) => x.grow.toFixed(2)).join(' > ')}, parallax ${m.map((x) => x.stage.toFixed(2)).join(' > ')}`);
  }
  // the plain grow outside any track runs on its own pass (view timeline or the loop)
  await ev(`scrollTo(0, 0)`); await sleep(250);
  const o1 = await ev(read);
  await ev(`scrollTo(0, document.getElementById('outside').getBoundingClientRect().top + scrollY + 250)`); await sleep(250);
  const o2 = await ev(read);
  assert.ok(o2.outside > o1.outside + 0.1, 'the grow outside the track does not run: ' + o1.outside + ' then ' + o2.outside);
  ok(`a grow outside any track reads its own pass (${o1.outside.toFixed(2)} then ${o2.outside.toFixed(2)}), no m-pin-p`);

  // a phone: the stack, nothing held; the parts read their own pass
  await open(390);
  const p1 = await at(300), p2 = await at(-300);
  assert.ok(!p1.arOn, 'the phone pinned');
  assert.ok(p2.open > p1.open, 'on the phone the open move does not follow its own pass: ' + p1.open + ' then ' + p2.open);
  ok(`phone (no pin): the open move follows its own pass (${p1.open.toFixed(2)} then ${p2.open.toFixed(2)})`);
} catch (e) { failed = e; }
finally { try { await b.close(); } catch {} try { await srv.close(); } catch {} }
try { fs.unlinkSync(path.join(TMP, 'assets')); } catch {}
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('pinned-scroll-move: all passed');

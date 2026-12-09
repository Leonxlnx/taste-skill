#!/usr/bin/env node
// screen-header: the grounds kit's product screen (data-ground="screen") places the app below the page's nav and the
// copy. An app that carries its own <header> bar must sit where the same app with a <div> bar sits: the kit reads only
// a nav or header outside .gr-screen (r19 Tracewell: the app's header pushed the hero's screen out of its box).
//   TASTE_SKILL_TMP=<dir> node tests/screen-header.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
const dir = fs.mkdtempSync(path.join(tmpBase, 'screen-header-'));
for (const f of ['grounds.css', 'grounds.js']) fs.copyFileSync(path.join(SKILL, 'assets', 'grounds', f), path.join(dir, f));
const ok = (m) => console.log('ok - ' + m);

const app = (bar) => `<div class="app" inert aria-hidden="true" style="width:1500px;background:#15171b;color:#e8e8ea;font:14px/1.4 system-ui;padding:24px">
  <${bar} class="bar" style="display:flex;gap:24px;padding:0 0 16px"><span>Traces / POST /checkout</span><span>1,284 traces</span></${bar}>
  <div data-screen-focus>${['orders.reserve', 'auth.verify_session', 'pricing.total', 'SELECT carts'].map((r, i) => `<div style="display:grid;grid-template-columns:260px 1fr;gap:16px;padding:8px 0"><b>${r}</b><span style="display:block;height:12px;margin-left:${i * 90}px;width:${420 - i * 30}px;background:#c2185b"></span></div>`).join('')}</div>
  ${Array.from({ length: 14 }, (_, i) => `<div style="padding:8px 0">span ${i + 5}: worker.process ${(i + 3) * 17} ms</div>`).join('')}
</div>`;
const page = (bar) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Screen header</title><link rel="stylesheet" href="grounds.css"><style>
  body{margin:0;font:18px/1.5 system-ui;color:#e8e8ea;background:#0f1013} h1{font-size:64px;line-height:1.05;margin:0 0 24px} p{margin:0 0 24px}
  .hero{min-height:100vh;box-sizing:border-box;position:relative} .copy{position:relative;z-index:1;padding:120px 80px 0}
</style></head><body><main>
<section class="ground hero" data-ground="screen" data-big="screen" data-quiet="top"><div class="copy"><h1>Find the one slow span</h1><p>Every request as one line of spans on one clock.</p></div>
<div class="gr-screen" role="img" aria-label="A trace of one checkout request">${app(bar)}</div></section>
<section style="height:900px"></section></main><script src="grounds.js"></script></body></html>`;
fs.writeFileSync(path.join(dir, 'div.html'), page('div'));
fs.writeFileSync(path.join(dir, 'header.html'), page('header'));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = startChrome({ base: path.join(dir, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', '--allow-file-access-from-files', ...CPU_GL, '--window-size=1440,900'] });
let failed = null;
try {
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const where = async (file, w) => {
    await S('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
    await S('Page.navigate', { url: pathToFileURL(path.join(dir, file)).href });
    for (let i = 0; i < 100; i++) { await sleep(100); if (await ev(`location.href.endsWith('/${file}') && document.documentElement.dataset.grounds === 'ready'`).catch(() => false)) break; }
    await sleep(400);
    return ev(`(() => { const box = document.querySelector('.hero').getBoundingClientRect(), f = document.querySelector('.gr-screen [data-screen-focus]').getBoundingClientRect();
      return { top: Math.round(f.top - box.top), left: Math.round(f.left - box.left), boxH: Math.round(box.height) }; })()`);
  };
  for (const w of [1440, 1024]) {
    const d = await where('div.html', w), h = await where('header.html', w);
    assert.ok(d.top > 0 && d.top < d.boxH - 120, `the div-bar app's focus sits inside the box at ${w}: ${JSON.stringify(d)}`);
    assert.ok(Math.abs(h.top - d.top) <= 4 && Math.abs(h.left - d.left) <= 4, `an app with its own <header> sits where the div-bar app sits at ${w}: header ${JSON.stringify(h)}, div ${JSON.stringify(d)}`);
  }
  ok('an app with its own <header> bar is placed like the same app with a <div> bar (focus inside the box), at 1440 and 1024');
} catch (e) { failed = e; } finally { b.close(); }
if (failed) { console.log('not ok - ' + (failed.stack || failed)); process.exitCode = 1; } else console.log('screen-header: all passed');

#!/usr/bin/env node
// caption-box (fix-39 gate item 4): captions in a filled panel over the photographs of composed scenes WARN once they
// sit on two pictures or more (r19 Chasa's hours, Osteria's hero title); type-only captions over a scrim, a panel on one
// picture only, and a filled box over a picture outside any composed scene do not. study-checks.mjs runs here with a
// small stand-in for consistency.mjs's tab context in one headless Chrome (server on 5531-5532).
//   TASTE_SKILL_TMP=<dir> node tests/caption-box.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const { studyMod } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'study-checks.mjs')).href);
const ok = (m) => console.log('ok - ' + m);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmpBase, 'caption-box-'));
const pic = (fill) => `<img alt="" width="1440" height="900" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1440' height='900'%3E%3Crect width='100%25' height='100%25' fill='%23${fill}'/%3E%3C/svg%3E">`;
const css = `body{margin:0;font:18px/1.5 system-ui;color:#222;background:#f4f1ec} section{position:relative;min-height:100vh;box-sizing:border-box} section>img{display:block;width:100%;height:100vh;object-fit:cover}
  h1{font-size:64px;margin:0} h2{font-size:44px;margin:0 0 12px} .cap{position:absolute;left:80px;bottom:96px;max-width:26em}
  .panel{background:#e9dcc8;color:#2b2016;padding:28px;border-radius:16px} .type{color:#fff} .scrim::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgb(0 0 0/.7),rgb(0 0 0/0) 60%)} .type{z-index:1}
  .plain{padding:120px 80px}`;
const page = (cls, scene = 'data-scene="bleed"', n = 3) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Chasa</title><style>${css}</style></head><body><main>
  <section class="plain hero"><h1>The pass shuts in winter</h1></section>
  ${Array.from({ length: n }, (_, i) => `<section id="s${i}" class="${cls === 'type' ? 'scrim' : ''}" ${scene}>${pic(['506070', '6a5040', '30404a'][i % 3])}<div class="cap ${cls}"><h2>16:00 The sauna</h2><p>The stove is lit at four and the windows look up the valley to the pass.</p></div></section>`).join('')}
  <section class="plain"><h2>Book a room</h2></section></main></body></html>`;
fs.writeFileSync(path.join(dir, 'panel.html'), page('panel'));
fs.writeFileSync(path.join(dir, 'type.html'), page('type'));
fs.writeFileSync(path.join(dir, 'one.html'), page('panel', 'data-scene="bleed"', 1));
fs.writeFileSync(path.join(dir, 'plain.html'), page('panel', ''));
// one panel on the first screen's photograph (r19 Osteria's white title box on the pasta): told by itself
fs.writeFileSync(path.join(dir, 'hero.html'), page('panel', 'data-scene="bleed"', 1).replace('<section class="plain hero"><h1>The pass shuts in winter</h1></section>', ''));
const server = createStaticServer(dir, { page: path.join(dir, 'panel.html') });
const port = await listenLocal(server, 5531, 5532);
const chrome = startChrome({ base: path.join(dir, 'chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
let failed = null;
try {
  await chrome.ready;
  const openTab = async ({ width = 1440, height = 900, mobile = false } = {}) => {
    const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p, t = 90000) => chrome.call(m, p, sessionId, t);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    return {
      async goto(url) { await S('Page.navigate', { url }); for (let i = 0; i < 100; i++) { const r = await S('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }); if (r.result.value === 'complete') break; await new Promise((x) => setTimeout(x, 100)); } },
      async eval(expression, t = 90000) { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, t); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
      async close() { await chrome.call('Target.closeTarget', { targetId }); },
    };
  };
  const errors = [];
  const run = async (file) => (await studyMod.run({ url: `http://127.0.0.1:${port}/${file}`, pageFile: path.join(dir, file), type: 'place', first: true, openTab, waitReady: async () => {}, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } })).filter((f) => f.check === 'caption-box');
  const P = await run('panel.html');
  assert.deepEqual(errors, [], 'the study block ran: ' + errors.join(' | '));
  assert(P.length === 1 && P[0].sev === 'WARN' && /over 3 photographs/.test(P[0].msg) && /div\.cap\.panel/.test(P[0].sel), 'filled caption panels over three bleed photographs WARN: ' + JSON.stringify(P));
  assert.deepEqual(await run('type.html'), [], 'type-only captions over a scrim pass');
  assert.deepEqual(await run('one.html'), [], 'a panel on one picture only passes');
  const H = await run('hero.html');
  assert(H.length === 1 && /first screen/.test(H[0].msg), 'a panel on the photograph of the first screen is told by itself: ' + JSON.stringify(H));
  assert.deepEqual(await run('plain.html'), [], 'a box over a picture outside composed scenes is not this check\'s');
  ok('caption-box: panels over three bleed photographs WARN (' + P[0].msg.slice(0, 120) + '), one on the photograph of the first screen too; type over a scrim, one picture further down, uncomposed sections pass');
} catch (e) { failed = e; }
finally { try { await chrome.close(); } catch {} server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('caption-box: all passed');

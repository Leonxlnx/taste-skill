#!/usr/bin/env node
// picture-bleed (clean-1 item 3, scripts/study-checks.mjs): pictures at a sensible size. The gate WARNs when more than
// two sections after the hero show a picture edge to edge (its visible box, clipped by its frame, over 90% of the
// screen's width and 70% of its height at some scroll position), and only then.
//   many:  a full-bleed hero, then four sections each with a full-screen photograph (one marked data-bleed), and one
//          photograph in the grid at 3:2: WARN, naming the four
//   calm:  the hero and one data-bleed section edge to edge; a parallax-sized photograph in a 1240px frame at 16:9, a
//          4:5 pair and a 3:2 picture in the grid: nothing told
//   TASTE_SKILL_TMP=<dir> node tests/picture-bleed.mjs     (serves on 127.0.0.1:5551-5552)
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
const dir = fs.mkdtempSync(path.join(tmpBase, 'picture-bleed-'));
const svg = (c) => `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1440' height='900'%3E%3Crect width='100%25' height='100%25' fill='%23${c}'/%3E%3C/svg%3E`;
const full = (c) => `<img alt="A room" width="1440" height="900" style="display:block;width:100%;height:100vh;object-fit:cover" src="${svg(c)}">`;
const framed = (ratio, c, w = '100%') => `<figure style="margin:0;width:${w};aspect-ratio:${ratio};overflow:hidden"><img alt="A table" width="1440" height="900" style="display:block;width:100%;height:100%;object-fit:cover" src="${svg(c)}"></figure>`;
const css = `body{margin:0;font:18px/1.5 system-ui;color:#222;background:#f4f1ec} section{position:relative;box-sizing:border-box} .wrap{width:min(100% - 160px, 1240px);margin:0 auto;padding:144px 0} .pair{display:grid;grid-template-columns:1fr 1fr;gap:24px} h2{font-size:56px;margin:0 0 20px}`;
const page = (many) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Lume</title><style>${css}</style></head><body><main>
  <section class="hero" data-bleed>${full('506070')}<h1 style="position:absolute;left:80px;bottom:80px;margin:0;color:#fff;font-size:84px">Lume</h1></section>
  <section id="room" data-bleed>${full('605040')}</section>
  ${many ? `<section id="table">${full('405060')}</section><section id="wine">${full('504060')}</section><section id="night"><div style="height:110vh;overflow:hidden">${full('302020')}</div></section>`
    : `<section id="table"><div class="wrap"><h2>Lunch</h2>${framed('16 / 9', '405060')}</div></section><section id="wine"><div class="wrap pair">${framed('4 / 5', '504060')}${framed('4 / 5', '604050')}</div></section>`}
  <section id="menu"><div class="wrap"><h2>Menu</h2>${framed('3 / 2', '706050', '60%')}</div></section>
</main></body></html>`;
fs.writeFileSync(path.join(dir, 'many.html'), page(true));
fs.writeFileSync(path.join(dir, 'calm.html'), page(false));
const server = createStaticServer(dir, { page: path.join(dir, 'many.html') });
const port = await listenLocal(server, 5551, 5552);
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
  const run = async (file) => (await studyMod.run({ url: `http://127.0.0.1:${port}/${file}`, pageFile: path.join(dir, file), type: 'place', first: true, openTab, waitReady: async () => {}, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } })).filter((f) => f.check === 'picture-bleed');
  const M = await run('many.html');
  assert.deepEqual(errors, [], 'the study block ran: ' + errors.join(' | '));
  assert.equal(M.length, 1, 'four sections with a picture edge to edge WARN once: ' + JSON.stringify(M));
  assert.equal(M[0].sev, 'WARN');
  assert.match(M[0].msg, /^4 of the 5 sections after the hero/, 'the message counts the four: ' + M[0].msg);
  assert.match(M[0].msg, /#room [\d.]+ x [\d.]+, data-bleed/, 'the data-bleed section is named as marked: ' + M[0].msg);
  assert.doesNotMatch(M[0].msg, /#menu/, 'the 3:2 picture in the grid does not count: ' + M[0].msg);
  ok('many: ' + M[0].msg);
  const C = await run('calm.html');
  assert.deepEqual(errors, [], 'the study block ran: ' + errors.join(' | '));
  assert.deepEqual(C, [], 'the hero and one data-bleed section edge to edge, the rest framed in the grid: nothing told: ' + JSON.stringify(C));
  ok('calm: the hero and one data-bleed section edge to edge, 16:9, 4:5 and 3:2 frames in the grid: nothing told');
} catch (e) { failed = e; }
finally { try { await chrome.close(); } catch {} server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('picture-bleed: all passed');

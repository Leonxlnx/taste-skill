#!/usr/bin/env node
// forty-pass (fix-40 gate items 8 to 10): study-checks.mjs's walk at 1440, with a stand-in for consistency.mjs's tab
// context in one headless Chrome (server on 5531-5532).
//   bad:  giant type scene after scene: a 9vw heading on the bleed, a 16vw word on the display scene (type-scale WARN,
//         clean-1 item 4: the giant-type demand is gone, giant words everywhere WARN); a held stage
//         whose heading sits half under the fixed nav (stage-cut FAIL) and whose window clips "1.62 s" at its left at every
//         beat (stage-cut FAIL, clean-4 item 3: r22 Tracewell's slow bar); a tall section with one small line (void-screen
//         WARN); a booking form right after the hero and another at the end (forms-twice WARN twice).
//   good: an 84px headline (5.8vw), statements at 4.5vw, the stage's heading below the nav, its window's line whole (a
//         row the visitor scrolls sideways may cut its words), one form late: none of them;
//         a shop's order pad right after the hero (piece, glaze, how many, add: choice controls only, fix-42 item 6)
//         is no form scene: no forms-twice. The same pad with an email field is one again.
//   flat: nothing reaches 3.5vw (a 40px headline): type-scale WARNs that no headline leads.
//   TASTE_SKILL_TMP=<dir> node tests/forty-pass.mjs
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
const dir = fs.mkdtempSync(path.join(tmpBase, 'forty-pass-'));
const pic = `<img alt="" width="1440" height="900" style="display:block;width:100%;height:100vh;object-fit:cover" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1440' height='900'%3E%3Crect width='100%25' height='100%25' fill='%23506070'/%3E%3C/svg%3E">`;
const css = `body{margin:0;font:18px/1.5 system-ui;color:#222;background:#f4f1ec} header{position:fixed;top:0;left:0;right:0;height:72px;background:#f4f1ec;z-index:9;display:flex;align-items:center;padding:0 64px}
  section{position:relative;min-height:100vh;box-sizing:border-box} .pad{padding:140px 80px} h1{margin:0} h2{margin:0 0 16px} .cap{position:absolute;left:80px;bottom:80px;color:#fff;z-index:1}
  .track{height:300vh;position:relative} .stage{position:sticky;top:0;height:100vh;overflow:hidden;background:#222;color:#fff} .stage h2{position:absolute;left:80px}
  .win{position:absolute;left:640px;top:240px;width:600px;height:400px;overflow:hidden;background:#111} .win p{position:absolute;top:120px;margin:0;white-space:nowrap;font-size:40px}
  .win .row{position:absolute;left:0;right:0;top:300px;overflow-x:auto;white-space:nowrap;font-size:24px}
  form{display:flex;gap:12px;padding:24px 0} input,button{font:inherit;padding:10px}`;
const form = (id) => `<form id="${id}" action="#"><label>Date <input name="d"></label><button>Book a table</button></form>`;
const pad = (email) => `<form id="pad" action="#"><fieldset><legend>Glaze</legend><label><input type="radio" name="g" checked> White</label><label><input type="radio" name="g"> Celadon</label></fieldset><label>Piece <select name="p"><option>Plate</option><option>Bowl</option></select></label><label>How many <input type="number" name="n" value="1" min="1"></label><label>Cups <input type="text" inputmode="numeric" name="c" value="0"></label>${email ? '<label>Email <input type="email" name="e"></label>' : ''}<button type="submit">Add to order</button></form>`;
const page = (good) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Lume</title><style>${css}</style></head><body><header><a href="#">Lume</a></header><main>
  <section class="hero pad"><h1 style="font-size:${good === 'flat' ? 40 : good ? 84 : 64}px">Pasta made this afternoon</h1><p>Wine bar and pasta kitchen, Tuesday to Saturday from 18:00.</p></section>
  ${good ? `<section class="pad" id="shop"><p style="font-size:${good === 'flat' ? '40px' : '5vw'};margin:0;line-height:1">Plate 38 €</p>${pad(good === 'email')}</section>` : `<section class="pad" data-scene="practical" id="book1"><h2 style="font-size:40px">Book a table</h2>${form('f1')}</section>`}
  <section data-scene="bleed" id="pasta">${pic}<div class="cap"><h2 style="font-size:${good === 'flat' ? '40px' : good ? '4.5vw' : '9vw'}">Rolled at four</h2></div></section>
  <section data-scene="display" id="word" class="pad"><p style="font-size:${good === 'flat' ? '40px' : good ? '5vw' : '16vw'};margin:0;line-height:1">${good ? '18:00' : 'From six'}</p></section>
  <div class="track" data-ar-track id="room"><div class="stage"><h2 style="top:${good ? 120 : 40}px;font-size:${good === 'flat' ? '40px' : good ? '4.5vw' : '48px'}">The room at night</h2>
    <div class="win"><p id="slow" style="left:${good ? 24 : -60}px">1.62 s SELECT * FROM stock</p>${good ? '<div class="row"><span style="display:inline-block;width:420px">Monday at six</span><span style="display:inline-block;width:420px">Tuesday at seven</span></div>' : ''}</div></div></div>
  <section data-scene="quiet" id="quiet" style="min-height:${good ? 100 : 220}vh" class="pad"><p style="margin-top:${good ? 0 : 60}vh">${good ? `<span style="font-size:${good === 'flat' ? '40px' : '4.6vw'};display:block;line-height:1">Fourteen seats</span>` : ''}A small line.</p>${good ? pic : ''}</section>
  <section class="pad" data-scene="practical" id="book"><h2>Book</h2>${form('f2')}</section>
</main></body></html>`;
fs.writeFileSync(path.join(dir, 'bad.html'), page(false));
fs.writeFileSync(path.join(dir, 'good.html'), page(true));
fs.writeFileSync(path.join(dir, 'email.html'), page('email'));
fs.writeFileSync(path.join(dir, 'flat.html'), page('flat'));
const server = createStaticServer(dir, { page: path.join(dir, 'bad.html') });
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
  const FORTY = ['type-scale', 'type-event', 'stage-cut', 'void-screen', 'forms-twice'];
  const run = async (file) => (await studyMod.run({ url: `http://127.0.0.1:${port}/${file}`, pageFile: path.join(dir, file), type: 'place', first: true, openTab, waitReady: async () => {}, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } })).filter((f) => FORTY.includes(f.check));
  const B = await run('bad.html');
  assert.deepEqual(errors, [], 'the study block ran: ' + errors.join(' | '));
  const has = (c, sev, re) => B.some((f) => f.check === c && f.sev === sev && (!re || re.test(f.msg)));
  assert(!B.some((f) => f.check === 'type-event' || f.sev === 'FAIL' && f.check === 'type-scale'), 'no giant-type FAIL any more (clean-1 item 4): ' + JSON.stringify(B));
  assert(has('type-scale', 'WARN', /2 composed scenes.*over 7vw/), 'giant type in two scenes WARNs type-scale: ' + JSON.stringify(B));
  assert(has('stage-cut', 'FAIL', /The room at night.*under the nav/), 'the held stage heading under the nav FAILs: ' + JSON.stringify(B));
  assert(has('stage-cut', 'FAIL', /1\.62 s SELECT.*cut 60px at its left by #room \.win|1\.62 s SELECT.*cut 60px at its left by div\.win/), 'the line of the window cut at its left at every beat FAILs: ' + JSON.stringify(B));
  assert(has('void-screen', 'WARN'), 'the tall section with one small line WARNs void-screen: ' + JSON.stringify(B));
  assert(has('forms-twice', 'WARN', /2 forms/) && has('forms-twice', 'WARN', /practical scene starts/), 'two forms, one right after the hero, WARN twice: ' + JSON.stringify(B));
  ok('bad: ' + B.map((f) => `${f.sev} ${f.check}`).join(', '));
  const G = await run('good.html');
  assert.deepEqual(G.map((f) => `${f.sev} ${f.check}: ${f.msg}`), [], 'the good page passes the walk');
  ok('good: an 84px headline, statements at 4.5 to 5vw, the stage heading below the nav, one form late, an order pad early: nothing told');
  const E = (await run('email.html')).filter((f) => f.check === 'forms-twice');
  assert(E.some((f) => /2 forms/.test(f.msg) && /#pad/.test(f.msg)) && E.some((f) => /practical scene starts/.test(f.msg)), 'the pad with an email field is a form scene again: ' + JSON.stringify(E));
  ok('the order pad with an email field counts as a form: ' + E.map((f) => f.msg.slice(0, 80)).join(' | '));
  const L = await run('flat.html');
  assert(L.some((f) => f.check === 'type-scale' && f.sev === 'WARN' && /reaches 3\.5vw/.test(f.msg)), 'a page with no line at 3.5vw WARNs type-scale: ' + JSON.stringify(L));
  ok('flat: no line reaches 3.5vw: WARN type-scale');
} catch (e) { failed = e; }
finally { try { await chrome.close(); } catch {} server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('forty-pass: all passed');

#!/usr/bin/env node
// The close's form submit counts as the last section's button (gate-41 item 3, scripts/consistency.mjs backdrop(); r20
// Saal 4: round 1 FAILed cta "the last section before the footer ends with no button" while its last section held the
// ticket form with a light primary submit, until the builder added a link in the section before).
// The cause: the gate reads the page's actions once, at the top of the page. The close is a practical scene with
// .ground-inverse on the scene layer's live ground, so it paints html's --ground, which at the top is the page's first
// (white) ground; backdrop() took that white for the ground under the light submit, and buttonLook() dropped a fill
// the colour of its ground as no button. A scene on the live ground now stands on its settled ground (--sc-g).
//   1. backdrop(), lifted from consistency.mjs, at the top of the page: the submit stands on the close's dark ground;
//   2. consistency.mjs on the page at 1440: no cta FAIL for the last section; the same page without the submit FAILs.
//   node tests/cta-form-close.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser; serves on
//   127.0.0.1:5531-5532)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { serveFolder } from '../skills/taste-skill/scripts/lib/serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(root, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'cta-form-close-'));
fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), 'junction');

const TOKENS = '--p-bg:#fdfdfd;--p-surface:#e3e3e3;--p-ink:#1e2621;--p-muted:#454545;--p-accent:#d3bf08;--p-accent-ink:#000000;--p-action:#1e2621;--p-action-ink:#ffffff;--p-inv-bg:#1e2621;--p-inv-surface:#2b332e;--p-inv-ink:#fdfdfd;--p-inv-muted:#c8c8c8;--p-inv-accent:#d3bf08;--p-inv-accent-ink:#000000;--p-inv-action:#fdfdfd;--p-inv-action-ink:#111111;';
const page = (submit) => `<!doctype html><html lang="en" data-type="place" data-action="ink" data-buttons="solid"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Saal 4: a concert hall in Basel</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/scene/scene.css">
<style>:root{${TOKENS}} .hero{min-height:90vh;padding:160px 0 80px} #programme{padding:160px 0} #tickets{padding:152px 0 120px}
#tickets .form{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:48px} #tickets .foot{grid-column:1/-1}</style></head>
<body><main>
<section class="hero" id="top" data-scene="quiet" data-ground="--p-bg"><div class="wrap"><h1>Take your seat in the old tram depot</h1><p class="hero__lead">Jazz and chamber music in a 300-seat hall in Basel, five nights a week.</p><div class="btn-row"><a class="btn btn--primary" href="#tickets">Buy tickets</a></div></div></section>
<section id="programme" data-scene="quiet" data-ground="--p-bg"><div class="wrap"><h2>December in the hall</h2><p>Twenty nights of jazz, new music and chamber music, from the Lea Brun Trio to a Schubert quintet on the last Sunday.</p></div></section>
<section class="tickets ground-inverse" id="tickets" data-scene="practical" data-ground="--p-inv-bg"><div class="wrap"><h2>One of the 300 seats is yours</h2><p>Pick the night and how many seats.</p>
<form class="form" id="ticket-form" action="#tickets" method="get"><div class="field"><label for="f-name">Name</label><input id="f-name" name="name" type="text" autocomplete="name"></div>
<div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email"></div>
<div class="foot">${submit ? '<button class="btn btn--primary" type="submit">Buy tickets by email</button>' : '<p>Write to us at the box office.</p>'}</div></form></div></section>
</main><footer class="ground-inverse" data-ground="--p-inv-bg"><div class="wrap"><p>Saal 4, Basel</p></div></footer>
<script src="assets/scene/scene.js"></script></body></html>`;
fs.writeFileSync(path.join(TMP, 'with.html'), page(true));
fs.writeFileSync(path.join(TMP, 'without.html'), page(false));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = null;
// 1. backdrop() at the top of the page
{
  const b = startChrome({ base: path.join(TMP, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  const srv = await serveFolder(TMP, { from: 5531, to: 5532 });
  try {
    await b.ready;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p = {}) => b.call(m, p, sessionId);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await S('Page.navigate', { url: srv.url(path.join(TMP, 'with.html')) });
    for (let i = 0; i < 50; i++) { await sleep(100); if (await ev('document.readyState === "complete" && !!window.tasteScene').catch(() => false)) break; }
    await sleep(300);
    const cc = fs.readFileSync(path.join(SKILL, 'scripts', 'consistency.mjs'), 'utf8').replace(/\r\n/g, '\n');
    const a = cc.indexOf('  const liveGround = '), z = cc.indexOf('\n  }\n', cc.indexOf('  function backdrop(el) {', a));
    assert.ok(a > 0 && z > a, 'consistency.mjs has no liveGround/backdrop');
    const m = await ev(`(() => { const CS = (e) => getComputedStyle(e); const rgba = (s) => { const m = String(s).match(/^rgba?\\(\\s*([\\d.]+)[,\\s]+([\\d.]+)[,\\s]+([\\d.]+)(?:\\s*[,/]\\s*([\\d.]+))?\\s*\\)$/); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : { r: 0, g: 0, b: 0, a: 0 }; };
      ${cc.slice(a, z + 4)}
      scrollTo(0, 0);
      const btn = document.querySelector('#tickets button'); const bd = backdrop(btn);
      return { bd: [bd.r, bd.g, bd.b], painted: getComputedStyle(document.getElementById('tickets')).backgroundColor, fill: getComputedStyle(btn).backgroundColor }; })()`);
    assert.deepEqual(m.bd, [30, 38, 33], 'backdrop() of the close\'s submit at the top of the page: ' + JSON.stringify(m));
    ok(`backdrop(): the submit (${m.fill}) stands on the close's ground rgb(30 38 33) while the section paints ${m.painted} at the top`);
  } catch (e) { failed = e; }
  finally { try { await b.close(); } catch {} try { await srv.close(); } catch {} }
}
// 2. the gate's own run
if (!failed) {
  try {
    const run = (file) => {
      const r = spawnSync(process.execPath, [path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(TMP, file), '--widths', '1440', '--profile', path.join(TMP, 'prof-' + file), '--port', '5531', '--quick', '--no-sweep', '--no-slow', '--no-reduced', '--no-hidden', '--no-gl-fallback', '--no-rhythm', '--no-address', '--no-visuals', '--no-motion-hooks', '--json'],
        { encoding: 'utf8', timeout: 280000, env: { ...process.env, TASTE_SKILL_TMP: TMP } });
      let j; try { j = JSON.parse(r.stdout); } catch { throw new Error(`consistency.mjs ${file}: no JSON (exit ${r.status}) ${String(r.stderr).slice(-600)}`); }
      return (j.widths || []).flatMap((w) => w.findings || []).filter((f) => f.check === 'cta');
    };
    const withSubmit = run('with.html');
    assert.ok(!withSubmit.some((f) => /last section before the footer ends with no button/.test(f.msg)), 'cta FAILs the close with its submit: ' + JSON.stringify(withSubmit));
    const without = run('without.html');
    assert.ok(without.some((f) => f.sev === 'FAIL' && /last section before the footer ends with no button/.test(f.msg)), 'cta does not FAIL a close with no button: ' + JSON.stringify(without));
    ok(`consistency.mjs: the close's form submit counts as its button (cta: ${withSubmit.length ? withSubmit.map((f) => f.msg).join('; ') : 'none'}); without it the close FAILs`);
  } catch (e) { failed = e; }
}
try { fs.unlinkSync(path.join(TMP, 'assets')); } catch {}
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('cta-form-close: all passed');

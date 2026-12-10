#!/usr/bin/env node
// clean6-b (clean-6 Part B, from round 23): the held stage and the screens between sections. One headless Chrome at
// 1440 x 900 with motion on (the user agent says Chrome, as the gate's live tab does), the kit's own system.css,
// architecture.css and architecture.js copied beside the fixtures (served on 127.0.0.1:5571-5580).
//   item 1  stage-beats: a sticky spine whose waiting steps a page raised to .5 (r23 Nordlicht .62, Feld .78) shows two
//           beats at one resting step: FAIL; the kit as it ships (the waiting steps at 0, one beat at a time): no FAIL;
//           a sideways row: the panel at the middle carries the words, the one peeking in shows its picture only.
//   item 2  the beat's line: a step whose only words are a 16px caption WARNs stage-beats; the kit's h3 (--ar-beat,
//           about 32px at 1440) does not.
//   TASTE_SKILL_TMP=<dir> node tests/clean6-b.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const { stageBeatsWalk, stageBeatFindings } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'study-checks.mjs')).href);
const ok = (m) => console.log('ok - ' + m);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmpBase, 'clean6-b-'));
for (const f of ['system.css', 'architecture/architecture.css', 'architecture/architecture.js']) fs.copyFileSync(path.join(SKILL, 'assets', f), path.join(dir, path.basename(f)));

// a photograph as a file: a flat svg in one tone (a picture the page loads, never a drawing of its own)
const photo = (tone, w = 1200, h = 900) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${tone}"/><circle cx="${w / 2}" cy="${h / 2}" r="${h / 4}" fill="#fff" opacity=".35"/></svg>`)}`;
const head = (css = '') => `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><title>Lume: a pasta bar in Leipzig</title>
<link rel="stylesheet" href="system.css"><link rel="stylesheet" href="architecture.css"><style>body{margin:0} .nav{position:fixed;top:0;left:0;right:0;height:72px;background:var(--bg);z-index:9}${css}</style></head>
<body><header class="nav"><a href="#">Lume</a></header><main>
<section class="hero" style="height:100vh;padding-top:120px"><div class="wrap"><h1>Pasta made this afternoon</h1></div></section>`;
const tail = `<section class="section" id="after" style="min-height:100vh"><div class="wrap"><h2>Book a table</h2><p>Tuesday to Saturday from 18:00.</p></div></section>
</main><script defer src="architecture.js"></script></body></html>`;
const step = (n, line, body, tag = 'h3') => `<article class="ar-step" data-ar-step="${n}"><${tag}>${line}</${tag}><p>${body}</p></article>`;
const spine = (css = '', steps = null) => head(css) + `
<section class="ar-spine" id="story" data-ar-track data-ar-steps aria-labelledby="story-h"><div class="wrap">
  <div class="ar-stage"><div class="ar-stage__frame">
    <figure class="ar-plate" data-ar-state="0"><img alt="Flour on the board" src="${photo('#b08a5a')}"></figure>
    <figure class="ar-plate" data-ar-state="1"><img alt="The sheet rolled thin" src="${photo('#a07a4a')}"></figure>
    <figure class="ar-plate" data-ar-state="2"><img alt="Ravioli cut and floured" src="${photo('#906a3a')}"></figure>
  </div></div>
  <div class="ar-spine__steps">${steps || [step(0, 'Flour and eggs at two', 'The dough rests for an hour.', 'h2 id="story-h"'), step(1, 'Rolled thin by four', 'One sheet a table, by hand.'), step(2, 'Cut before six', 'Ravioli, floured and set aside.')].join('')}</div>
</div></section>` + tail;
const sideways = head() + `
<section class="ar-sideways" id="work" data-ar-track="sideways" aria-labelledby="work-h"><div class="ar-sideways__pin">
  <div class="wrap ar-sideways__head"><h2 id="work-h">The afternoon, by the hour</h2></div>
  <div class="ar-sideways__row" role="group" aria-labelledby="work-h" tabindex="0">
    ${['Two o\'clock', 'Four o\'clock', 'Before six', 'From six'].map((t, i) => `<article class="ar-panel"><figure class="ar-plate"><img alt="" src="${photo(['#b08a5a', '#8a6a4a', '#6a5a4a', '#4a3a2a'][i])}"></figure><div class="ar-panel__text"><h3>${t}</h3><p>One line of what happens then.</p></div></article>`).join('')}
  </div></div></section>` + tail;
fs.writeFileSync(path.join(dir, 'beats-raised.html'), spine('.ar-on .ar-spine .ar-step:not(.is-on){opacity:.5}'));
fs.writeFileSync(path.join(dir, 'beats-kit.html'), spine());
fs.writeFileSync(path.join(dir, 'sideways-kit.html'), sideways);
fs.writeFileSync(path.join(dir, 'beats-small.html'), spine('.ar-on .ar-spine .ar-step p.cap{font-size:16px;margin:0}', [0, 1, 2].map((n) => `<article class="ar-step" data-ar-step="${n}"><p class="cap">${['Flour and eggs at two', 'Rolled thin by four', 'Cut before six'][n]}</p></article>`).join('')));

const server = createStaticServer(dir, { page: path.join(dir, 'beats-kit.html') });
const port = await listenLocal(server, 5571, 5580);
const chrome = startChrome({ base: path.join(dir, 'chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
let failed = null;
try {
  await chrome.ready;
  const ua = String((await chrome.call('Browser.getVersion', {})).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
  const open = async (file) => {
    const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p, t = 120000) => chrome.call(m, p, sessionId, t);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await S('Emulation.setUserAgentOverride', { userAgent: ua });
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/${file}` });
    const ev = async (expression, t = 120000) => { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, t); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; i < 100 && (await ev('document.readyState')) !== 'complete'; i++) await new Promise((x) => setTimeout(x, 100));
    await ev('new Promise((r) => setTimeout(r, 400))');
    return { ev, close: () => chrome.call('Target.closeTarget', { targetId }) };
  };
  const beats = async (file) => { const t = await open(file); try { const X = await t.ev('(' + stageBeatsWalk.toString() + ')()', 180000); return { X, F: stageBeatFindings(X) }; } finally { await t.close(); } };
  const say = (F) => F.map((f) => `${f.sev} ${f.check}: ${f.msg}`).join(' | ');

  // item 1: one beat at a time
  {
    const { X, F } = await beats('beats-raised.html');
    assert.equal(X.tracks.length, 1, 'the spine is read as one held stage: ' + JSON.stringify(X));
    const two = F.filter((f) => f.check === 'stage-beats' && f.sev === 'FAIL' && /two beats' words on the screen at once/.test(f.msg));
    assert.equal(two.length, 1, 'the waiting steps raised to .5 show two beats at once: FAIL: ' + say(F));
    assert(/opacity 0\.5/.test(two[0].msg), 'the message names the waiting beat\'s opacity: ' + two[0].msg);
    ok('two beats at once (the waiting step at .5): ' + two[0].msg.slice(0, 150));
    const K = await beats('beats-kit.html');
    assert.equal(K.X.tracks[0].two.length, 0, 'the kit shows one beat at each resting step: ' + JSON.stringify(K.X.tracks[0].two));
    assert(!K.F.some((f) => f.sev === 'FAIL'), 'the kit as it ships passes stage-beats: ' + say(K.F));
    ok(`the kit's spine: one beat at each of ${K.X.tracks[0].steps} resting steps`);
    const W = await beats('sideways-kit.html');
    assert(W.X.tracks.length === 1 && W.X.tracks[0].beats === 4 && W.X.tracks[0].two.length === 0, 'the sideways row shows the words of the panel at the middle only: ' + JSON.stringify(W.X.tracks));
    ok(`the kit's sideways row: its 4 panels read, one panel's words at each of ${W.X.tracks[0].steps} resting steps`);
  }
  // item 2: a beat's line at a size that reads
  {
    const { X, F } = await beats('beats-small.html');
    const w = F.filter((f) => f.check === 'stage-beats' && f.sev === 'WARN' && /under 22px/.test(f.msg));
    assert(w.length === 1 && /3 of its 3 beats/.test(w[0].msg) && /"Flour and eggs at two" 16px/.test(w[0].msg), 'a 16px caption alone WARNs: ' + say(F) + JSON.stringify(X.tracks.map((t) => t.sizes)));
    ok('a 16px caption alone: ' + w[0].msg.slice(0, 120));
    const K = await beats('beats-kit.html');
    const px = K.X.tracks[0].sizes.map((s) => s.px);
    assert(!K.F.some((f) => /under 22px/.test(f.msg)) && px.slice(1).every((p) => p >= 30 && p <= 34), 'the kit\'s step h3 stands at the beat size, about 32px at 1440: ' + JSON.stringify(px));
    ok(`the kit's beat lines: ${px.join(', ')}px`);
  }
} catch (e) { failed = e; }
finally { try { await chrome.close(); } catch {} server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean6-b: all passed');

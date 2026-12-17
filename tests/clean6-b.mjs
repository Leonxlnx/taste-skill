#!/usr/bin/env node
// clean6-b (clean-6 Part B, from round 23): the held stage and the screens between sections. One headless Chrome at
// 1440 x 900 with motion on (the user agent says Chrome, as the gate's live tab does), the kit's own system.css,
// architecture.css and architecture.js copied beside the fixtures (served on 127.0.0.1:5571-5580).
//   item 1  stage-beats: a sticky spine whose waiting steps a page raised to .5 (r23 Nordlicht .62, Feld .78) shows two
//           beats at one resting step: FAIL; the kit as it ships (the waiting steps at 0, one beat at a time): no FAIL;
//           a sideways row: the panel at the middle carries the words, the one peeking in shows its picture only.
//   item 2  the beat's line: a step whose only words are a 16px caption WARNs stage-beats; the kit's h3 (--ar-beat,
//           about 32px at 1440) does not.
//   item 3  the stage holds still: a window whose box jumps from inset to wide between beats FAILs stage-beats; a camera
//           that scales the held picture 1.0 to 1.08 passes; the kit's camera on a photograph stops at 1.08.
//   item 4  inspect.mjs --strip (and --round) writes strip-1440.jpg: the page scrolled by the wheel, a numbered frame
//           every half screen (inspect.json strip: 1, 2, 3 ... at 0, 0.5, 1 ... screens, 30 at most), named in inspect.md.
//   item 5  picture-overlap: a photograph pulled over the one of the section before FAILs, two photographs of two
//           sections touching with no air (r23 Osteria f8, the wine over the room) FAIL, a collage's own overlap and the
//           same two photographs with the sections' air between them pass; a strip of the hero fixed to the screen after
//           the hero has left FAILs, the same strip scrolling away with the hero passes.
//   item 6  the gate's contradictions: motion-missing counts a held stage on a page over eight screens (rule-checks.mjs
//           on a ten-screen page whose one moment is the kit's spine); motion-big passes the kit's held column as
//           delivered (its demo, 39.6% of the screen) and bigVerdict judges a dealt track's stage by its own area;
//           script-twice reads a comment as text (lib/script-tags.mjs); a render is no photograph (photo-set in
//           consistency.mjs, subject-repeat in layout-check.js) and a dealt display hero that is the name keeps
//           copy-headline quiet (lib/display-name.mjs), their twins as photographs and a large hero still told; the dealt
//           opening is built (lib/opening-drift.mjs); the held stage's row takes no data-bleed (scene-deal.mjs).
//   item 7  an opening move (motion-1's demos) is left alone by stage-beats and picture-overlap: its pictures cross by
//           design and rest stacked once it is done, the hero's [data-opening] and its [data-op-next] alike.
//   TASTE_SKILL_TMP=<dir> node tests/clean6-b.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const { stageBeatsWalk, stageBeatFindings, pictureOverlapWalk, pictureOverlapFindings } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'study-checks.mjs')).href);
const ok = (m) => console.log('ok - ' + m);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmpBase, 'clean6-b-'));
for (const f of ['system.css', 'architecture/architecture.css', 'architecture/architecture.js']) fs.copyFileSync(path.join(SKILL, 'assets', f), path.join(dir, path.basename(f)));

// a photograph as a file: a flat svg in one tone (a picture the page loads, never a drawing of its own)
const photo = (tone, w = 1200, h = 900) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${tone}"/><circle cx="${w / 2}" cy="${h / 2}" r="${h / 4}" fill="#fff" opacity=".35"/></svg>`)}`;
// a raster photograph (picture-overlap reads photographs and films, never an svg): a PNG in two tones, made here
const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const raster = ([r, g, b], w = 160, h = 90) => { const row = Buffer.alloc(1 + w * 3); for (let x = 0; x < w; x++) row.set(x < w / 2 ? [r, g, b] : [r * 0.7, g * 0.7, b * 0.7].map(Math.round), 1 + x * 3); const raw = Buffer.concat(Array.from({ length: h }, () => row)); const ih = Buffer.alloc(13); ih.writeUInt32BE(w); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2; return 'data:image/png;base64,' + Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]).toString('base64'); };
const head = (css = '') => `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><title>Lume: a pasta bar in Leipzig</title>
<link rel="stylesheet" href="system.css"><link rel="stylesheet" href="architecture.css"><style>body{margin:0} .nav{position:fixed;top:0;left:0;right:0;height:72px;background:var(--bg);z-index:9}${css}</style></head>
<body><header class="nav"><a href="#">Lume</a></header><main>
<section class="hero" style="height:100vh;padding-top:120px"><div class="wrap"><h1>Pasta made this afternoon</h1></div></section>`;
const tail = `<section class="section" id="after" style="min-height:100vh"><div class="wrap"><h2>Book a table</h2><p>Tuesday to Saturday from 18:00.</p></div></section>
</main><script defer src="architecture.js"></script></body></html>`;
const step = (n, line, body, tag = 'h3') => `<article class="ar-step" data-ar-step="${n}"><${tag}>${line}</${tag}><p>${body}</p></article>`;
const spine = (css = '', steps = null) => head(css) + `
<section class="ar-spine" id="story" data-own="sticky-spine" data-ar-track data-ar-steps aria-labelledby="story-h"><div class="wrap">
  <div class="ar-stage"><div class="ar-stage__frame">
    <figure class="ar-plate" data-ar-state="0"><img alt="Flour on the board" src="${photo('#b08a5a')}"></figure>
    <figure class="ar-plate" data-ar-state="1"><img alt="The sheet rolled thin" src="${photo('#a07a4a')}"></figure>
    <figure class="ar-plate" data-ar-state="2"><img alt="Ravioli cut and floured" src="${photo('#906a3a')}"></figure>
  </div></div>
  <div class="ar-spine__steps">${steps || [step(0, 'Flour and eggs at two', 'The dough rests for an hour.', 'h2 id="story-h"'), step(1, 'Rolled thin by four', 'One sheet a table, by hand.'), step(2, 'Cut before six', 'Ravioli, floured and set aside.')].join('')}</div>
</div></section>` + tail;
const sideways = head() + `
<section class="ar-sideways" id="work" data-own="sideways-chapter" data-ar-track="sideways" aria-labelledby="work-h"><div class="ar-sideways__pin">
  <div class="wrap ar-sideways__head"><h2 id="work-h">The afternoon, by the hour</h2></div>
  <div class="ar-sideways__row" role="group" aria-labelledby="work-h" tabindex="0">
    ${['Two o\'clock', 'Four o\'clock', 'Before six', 'From six'].map((t, i) => `<article class="ar-panel"><figure class="ar-plate"><img alt="" src="${photo(['#b08a5a', '#8a6a4a', '#6a5a4a', '#4a3a2a'][i])}"></figure><div class="ar-panel__text"><h3>${t}</h3><p>One line of what happens then.</p></div></article>`).join('')}
  </div></div></section>` + tail;
fs.writeFileSync(path.join(dir, 'beats-raised.html'), spine('.ar-on .ar-spine .ar-step:not(.is-on){opacity:.5}'));
fs.writeFileSync(path.join(dir, 'beats-kit.html'), spine());
fs.writeFileSync(path.join(dir, 'sideways-kit.html'), sideways);
fs.writeFileSync(path.join(dir, 'box-jump.html'), spine('.ar-on .ar-spine .ar-stage__frame > [data-ar-state="1"], .ar-on .ar-spine .ar-stage__frame > [data-ar-state="2"] { inset: 0 -60% 0 -30% }'));
fs.writeFileSync(path.join(dir, 'camera-kit.html'), spine('', [0, 1, 2].map((n) => step(n, ['Flour and eggs at two', 'Rolled thin by four', 'Cut before six'][n], 'One line.').replace('data-ar-step="' + n + '"', 'data-ar-step="' + n + '" data-ar-view="50 50 ' + (n + 1) + '"')).join('')).replace('<figure class="ar-plate" data-ar-state="0">', '<div class="ar-cam ar-plate"><img alt="" width="2400" height="1800" src="' + photo('#706050', 2400, 1800) + '"></div><figure class="ar-plate" data-ar-state="0">'));
fs.writeFileSync(path.join(dir, 'box-camera.html'), spine('.ar-on .ar-spine .ar-stage__frame > [data-ar-state="1"] { scale: 1.04 } .ar-on .ar-spine .ar-stage__frame > [data-ar-state="2"] { scale: 1.08 }'));
// item 5: two sections with a photograph each; the second pulled up over the first, or the two flush with no air
const two = (css, extra = '') => head(`.sec{position:relative;padding:96px 0} .sec .wrap{display:block} .pic{margin:0;width:100%;height:520px;overflow:hidden} .pic img{width:100%;height:100%;object-fit:cover;display:block}${css}`) + `
<section class="sec" id="wine"><div class="wrap"><h2>Wine from 6 euros a glass</h2><figure class="pic"><img alt="Glasses on a laid table" src="${raster([90, 74, 58])}"></figure></div></section>
<section class="sec" id="room"><div class="wrap"><figure class="pic"><img alt="The dining room" src="${raster([58, 42, 26])}"></figure><h2>Forty of you fit in here</h2></div></section>${extra}` + tail;
fs.writeFileSync(path.join(dir, 'pics-overlap.html'), two('#room{margin-top:-420px} #room .pic{position:relative;z-index:1}'));
fs.writeFileSync(path.join(dir, 'pics-touch.html'), two('#wine{padding-bottom:0} #room{padding-top:0}'));
fs.writeFileSync(path.join(dir, 'pics-air.html'), two(''));
fs.writeFileSync(path.join(dir, 'pics-collage.html'), two('.ly-collage{position:relative;height:600px} .ly-collage .ly-piece{position:absolute;margin:0;overflow:hidden} .ly-piece img{width:100%;height:100%;object-fit:cover;display:block}', `<section class="sec" id="work"><div class="wrap"><div class="ly-collage"><figure class="ly-piece" style="left:0;top:0;width:60%;height:420px"><img alt="" src="${raster([106, 90, 74])}"></figure><figure class="ly-piece" style="left:45%;top:180px;width:50%;height:400px"><img alt="" src="${raster([74, 58, 42])}"></figure></div></div></section>`));
const strip = (fixed) => head(`.hero{position:relative} .picks{${fixed ? 'position:fixed;left:80px;bottom:24px' : 'position:absolute;left:80px;bottom:24px'};display:flex;gap:16px;z-index:5} .picks img{width:72px;height:72px;object-fit:cover}`).replace('<div class="wrap"><h1>Pasta made this afternoon</h1></div></section>', `<div class="wrap"><h1>Pasta made this afternoon</h1></div><div class="picks"><button type="button"><img alt="" src="${photo('#b08a5a')}">Tagliatelle</button><button type="button"><img alt="" src="${photo('#a07a4a')}">Pappardelle</button></div></section>`) + `<section class="section" id="next" style="min-height:120vh"><div class="wrap"><h2>Rolled before six</h2></div></section>` + tail;
fs.writeFileSync(path.join(dir, 'strip-fixed.html'), strip(true));
fs.writeFileSync(path.join(dir, 'strip-flow.html'), strip(false));
// item 6: a page of ten screens whose one scroll moment is the kit's spine; renders and a display name; their twins
fs.writeFileSync(path.join(dir, 'long-spine.html'), spine('', null).replace('<section class="section" id="after"', '<section class="section" id="filler" style="min-height:700vh"><div class="wrap"><h2>The menu, the wine and the room</h2><p>A long plain part.</p></div></section><section class="section" id="after"'));
const renders = (made, scale) => `<!doctype html><html lang="en" data-type="product"><head><meta charset="utf-8"><title>Nordlicht: a reading lamp from Hamburg</title><style>body{margin:0;font:18px/1.5 system-ui;background:#f2efe9;color:#222} header{height:72px;display:flex;align-items:center;padding:0 80px} section{padding:96px 80px;min-height:80vh;box-sizing:border-box} h1{font-size:120px;margin:0;line-height:1} figure{margin:24px 0 0;width:520px;height:390px} figure img{width:100%;height:100%;object-fit:cover;display:block} .row{display:flex;gap:40px}</style></head>
<body><header><a class="nav__logo" href="#top" aria-label="Nordlicht, to the top">Nordlicht</a></header><main>
<section class="hero" id="top" data-hero-scale="${scale}"><h1>Nordlicht</h1><p>An aluminium reading lamp, machined in Hamburg, 290 euros.</p><figure><img alt="The lamp, raw finish" data-source="${made ? 'render' : 'library-101'}" data-subject="reading lamp, raw finish" src="${raster([232, 228, 220], 320, 240)}"></figure></section>
<section id="light"><h2>Turn it down as the evening goes</h2><div class="row"><figure><img alt="The lamp at full light" data-source="${made ? 'render' : 'library-102'}" data-subject="reading lamp, raw finish" src="${raster([40, 34, 30], 320, 240)}"></figure><figure><img alt="The lamp turned low" data-source="${made ? 'render' : 'library-103'}" data-subject="reading lamp, raw finish" src="${raster([120, 70, 30], 320, 240)}"></figure></div></section>
<section id="order"><h2>Order the lamp</h2><p>290 euros, sent from Hamburg in two days.</p></section></main></body></html>`;
fs.writeFileSync(path.join(dir, 'renders-made.html'), renders(true, 'display'));
fs.writeFileSync(path.join(dir, 'renders-photo.html'), renders(false, 'large'));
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
  // item 3: the held picture keeps one size and place
  {
    const { X, F } = await beats('box-jump.html');
    const j = F.filter((f) => f.check === 'stage-beats' && f.sev === 'FAIL' && /held picture's box changes/.test(f.msg));
    assert.equal(j.length, 1, 'a window that jumps from inset to wide between beats FAILs: ' + say(F) + ' ' + JSON.stringify(X.tracks[0].boxes.map((b) => b.w)));
    ok('the jumping window: ' + j[0].msg.slice(0, 150));
    const C = await beats('box-camera.html');
    const w = [...new Set(C.X.tracks[0].boxes.map((b) => b.w))];
    assert(!C.F.some((f) => /box changes/.test(f.msg)) && w.length >= 2 && Math.max(...w) / Math.min(...w) > 1.05, 'a camera of 1.0 to 1.08 passes (its widths ' + w.join(', ') + '): ' + say(C.F));
    ok(`a camera inside 1.08: the held picture ${w.join(', ')}px wide, no FAIL`);
    // the kit's camera on a photograph stops at 1.08, a drawing goes as close as its step asks
    const t = await open('camera-kit.html');
    try {
      const z = await t.ev(`(async () => { const tr = document.querySelector('#story'), out = []; for (const k of [0, 1, 2]) { const s = tr.querySelector('[data-ar-step="' + k + '"]').getBoundingClientRect(); scrollTo(0, s.top + scrollY + s.height / 2 - innerHeight / 2); await new Promise((r) => setTimeout(r, 500)); out.push(+getComputedStyle(tr).getPropertyValue('--ar-cz')); } return out; })()`);
      assert(z.length === 3 && z[0] === 1 && z[2] > 1 && z[2] <= 1.08, 'the camera on a photograph stops at 1.08 (the steps ask 1, 2 and 3): ' + JSON.stringify(z));
      ok(`the kit's camera on a 2400px photograph, steps asking 1, 2 and 3: --ar-cz ${z.join(', ')}`);
    } finally { await t.close(); }
  }
  // item 5: picture-overlap
  {
    const laps = async (file) => { const t = await open(file); try { const X = await t.ev('(' + pictureOverlapWalk.toString() + ')()', 180000); return { X, F: pictureOverlapFindings(X) }; } finally { await t.close(); } };
    const O = await laps('pics-overlap.html');
    assert(O.F.some((f) => f.check === 'picture-overlap' && f.sev === 'FAIL' && /overlap \d+ x \d+px/.test(f.msg) && /#wine/.test(f.msg) && /#room/.test(f.msg)), 'a photograph pulled over the one before FAILs: ' + say(O.F));
    ok('two photographs overlapping: ' + O.F[0].msg.slice(0, 110));
    const T = await laps('pics-touch.html');
    assert(T.F.some((f) => f.check === 'picture-overlap' && /touch with no air/.test(f.msg)), 'two photographs of two sections flush FAIL (r23 Osteria f8): ' + say(T.F));
    ok('two photographs touching across sections: ' + T.F[0].msg.slice(0, 110));
    const A = await laps('pics-air.html');
    assert.deepEqual(A.F, [], 'the same photographs with the sections\' air between them pass: ' + say(A.F));
    const C = await laps('pics-collage.html');
    assert(!C.F.some((f) => /#work/.test(f.msg)), 'a collage\'s own overlap passes: ' + say(C.F));
    ok(`the sections' air and a collage's overlap: nothing told`);
    const S = await laps('strip-fixed.html');
    assert(S.F.some((f) => f.check === 'picture-overlap' && /a fixed or sticky part of the hero/.test(f.msg) && /picks/.test(f.msg)), 'a strip of the hero fixed to the screen after the hero has left FAILs: ' + say(S.F));
    ok('the hero strip left on the screen: ' + S.F.find((f) => /part of the hero/.test(f.msg)).msg.slice(0, 120));
    const L = await laps('strip-flow.html');
    assert(!L.F.some((f) => /part of the hero/.test(f.msg)), 'the strip that scrolls away with the hero passes: ' + say(L.F));
    ok('the strip that leaves with the hero: nothing told');
  }
  // item 6: the gate's contradictions the r23 builders hit
  {
    const lib = (f) => import(pathToFileURL(path.join(SKILL, 'scripts', f)).href);
    const { motionRuleMod } = await lib('rule-checks.mjs');
    const { bigVerdict, bigEnough } = await lib('lib/motion-stage.mjs');
    const { scriptTags } = await lib('lib/script-tags.mjs');
    const { openingDrift } = await lib('lib/opening-drift.mjs');
    const { displayName } = await lib('lib/display-name.mjs');
    const { dealScenes } = await lib('scene-deal.mjs');
    // the motion block of rule-checks.mjs in a stand-in for consistency.mjs's module context, at 1440
    const motion = async (url) => {
      const errors = [];
      const openTab = async ({ width = 1440, height = 900, mobile = false } = {}) => {
        const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
        const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
        const S = (m, p, t = 300000) => chrome.call(m, p, sessionId, t);
        await S('Page.enable'); await S('Runtime.enable');
        await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
        const ev = async (expression, t = 300000) => { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, t); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
        return { send: (m, p, t) => S(m, p, t), eval: ev, async goto(u) { await S('Page.navigate', { url: u }); for (let i = 0; i < 150 && (await ev('document.readyState')) !== 'complete'; i++) await new Promise((x) => setTimeout(x, 100)); }, close: () => chrome.call('Target.closeTarget', { targetId }) };
      };
      const F = await motionRuleMod.run({ cdp: { send: (m, p) => chrome.call(m, p) }, url, width: 1440, first: true, openTab, waitReady: async (t) => { await t.eval('new Promise((r) => setTimeout(r, 1200))'); }, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } });
      assert.deepEqual(errors, [], 'the motion block ran: ' + errors.join(' | '));
      return F;
    };
    const M = await motion(`http://127.0.0.1:${port}/long-spine.html`);
    assert(!M.some((f) => f.check === 'motion-missing' && /scroll moments/.test(f.sel)), 'a page of ten screens whose one moment is a held stage counts it: ' + say(M));
    ok('motion-missing on a ten-screen page: the held spine counts as its scroll moment');
    const kit = createStaticServer(path.join(SKILL, 'assets'), { page: path.join(SKILL, 'assets', 'architecture', 'demo', 'held-column.html') });
    const kport = await listenLocal(kit, 5582, 5590);
    try {
      const D = await motion(`http://127.0.0.1:${kport}/architecture/demo/held-column.html`);
      assert(!D.some((f) => f.check === 'motion-big'), 'the kit\'s held column passes motion-big as delivered: ' + say(D));
      ok('motion-big: the kit\'s held-column demo passes as delivered');
    } finally { kit.close(); }
    const st = (share, area, track) => ({ share, area, track, sel: 'x', screens: 2 });
    assert(bigEnough(st(0.39, 0.396, true)) && !bigEnough(st(0.39, 0.396, false)) && !bigEnough(st(0.2, 0.396, true)) && !bigEnough(st(0.25, 0.26, true)) && bigEnough(st(0.45, 0.5, false)), 'bigEnough: a dealt track\'s stage by its own area, else 40% of the screen');
    assert(bigVerdict([st(0.3, 0.6, false), st(0.38, 0.4, true)]).pass && !bigVerdict([st(0.3, 0.6, false)]).pass, 'bigVerdict passes the page on one stage');
    ok('bigEnough and bigVerdict: 39% of a 39.6% track passes, the same off a track or 20% of it does not');
    // script-twice reads comments as text
    const page = '<!-- PLAN ... starter: <script type="module" src="assets/layout/heroes-a.js"></script> --><body><script type="module" src="assets/layout/heroes-a.js"></script><script src="assets/architecture/architecture.js" defer></script></body>';
    const tags = scriptTags(page), key = (k) => tags.filter((t) => t.key === k).length;
    assert(key('assets/layout/heroes-a.js') === 1 && key('assets/architecture/architecture.js') === 1, 'a <script> line in a comment is no second load: ' + JSON.stringify(tags));
    assert.equal(scriptTags(page.replace('<!--', '').replace('-->', '')).filter((t) => t.key === 'assets/layout/heroes-a.js').length, 2, 'two real loads are two');
    ok('script-twice: the plan\'s <script> line in a comment is text; two real loads are still two');
    // the dealt opening
    const plan = { opening: { id: 'sheet-rises', row: '#pasta' } };
    assert(/no element with data-opening="sheet-rises"/.test((openingDrift('<section class="hero"></section>', plan)[0] || {}).msg || ''), 'a dealt opening missing FAILs deal-drift');
    assert(/loads no openings\.js/.test((openingDrift('<section class="hero" data-opening="sheet-rises"></section>', plan)[0] || {}).msg || ''), 'an opening without its runtime FAILs');
    assert.deepEqual(openingDrift('<section class="hero" data-opening="sheet-rises"></section><script defer src="assets/openings/openings.js"></script>', plan), [], 'the opening laid and its runtime loaded passes');
    assert.deepEqual(openingDrift('<section class="hero"></section>', { opening: null }), [], 'a plan without an opening asks for none');
    ok('deal-drift: the dealt opening missing, or without openings.js, FAILs; built, it passes');
    // the held stage's row takes no data-bleed
    const rows = ['#top', '#install', '#trace', '#span', '#pricing', '#close'].map((id) => ({ id }));
    // (the big piece's own row takes the bleed first: here a photo-bleed big piece set on the held stage's row)
    const big = { id: 'photo-bleed', row: '#trace', role: 'bleed' };
    let bled = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const was = dealScenes(rows, big, { page: 'software', picture: { family: 'screen' }, seed }).find((x) => x.id === '#trace');
      if (was.bleed) bled++;
      const t = dealScenes(rows, big, { page: 'software', picture: { family: 'screen' }, seed, heldRow: '#trace' }).find((x) => x.id === '#trace');
      assert(!t.bleed && t.role !== 'bleed', 'the held stage\'s row takes no bleed (seed ' + seed + '): ' + JSON.stringify(t));
    }
    assert.equal(bled, 60, 'without the held row the deal bleeds #trace, the big piece\'s row');
    ok(`scene-deal: the held stage's row takes no data-bleed on 60 seeds (without heldRow ${bled} of them bled it)`);
    // a render is no photograph, and a dealt display hero that is the name
    assert(displayName({ h1: { text: 'Nordlicht' }, heroScale: 'display', title: 'Nordlicht: a reading lamp from Hamburg', brand: '' }) && !displayName({ h1: { text: 'Nordlicht' }, heroScale: 'large', title: 'Nordlicht: a lamp' }) && !displayName({ h1: { text: 'Lamp' }, heroScale: 'display', title: 'Nordlicht: a lamp', brand: 'Nordlicht, to the top' }), 'displayName: the dealt display hero that is the name');
    const cons = async (name) => {
      const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, name + '.html'), '--quick', '--type', 'product', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(dir, 'cprofile'), '--out', path.join(dir, 'c-' + name), '--no-address', '--no-motion-hooks', '--no-story', '--no-choices', '--no-rules', '--no-study', '--no-phone2', '--port', '5591'], dir, 480000);
      if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr).toString().slice(0, 600));
      return JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))).widths.flatMap((w) => w.findings);
    };
    const lay = async (name) => {
      const r = await runCheck([path.join(SKILL, 'assets', 'layout', 'check.mjs'), '--url', path.join(dir, name + '.html'), '--profile', path.join(dir, 'lprofile'), '--sizes', '1440x900', '--json', '--no-stress'], dir, 300000);
      if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ' (layout): ' + (r.error || r.stderr).toString().slice(0, 600));
      return r.stdout;
    };
    const made = await cons('renders-made'), photo = await cons('renders-photo');
    const oneWord = (F) => F.some((f) => f.check === 'copy-headline' && /the h1 has 1 word/.test(f.msg));
    assert(!made.some((f) => f.check === 'photo-set') && !oneWord(made), 'renders are no photographs and the display name keeps copy-headline quiet: ' + JSON.stringify(made.filter((f) => ['photo-set', 'copy-headline'].includes(f.check))));
    assert(photo.some((f) => f.check === 'photo-set') && oneWord(photo), 'the same pictures as photographs are graded, and a one-word h1 at the large scale WARNs: ' + JSON.stringify(photo.filter((f) => ['photo-set', 'copy-headline'].includes(f.check))));
    ok('photo-set and copy-headline: renders and the dealt display name told nothing; as photographs at the large scale, both told');
    const lm = await lay('renders-made'), lp = await lay('renders-photo');
    assert(!/subject-repeat/.test(lm) && /subject-repeat/.test(lp), 'subject-repeat leaves renders out and still reads photographs: ' + lm.slice(0, 300) + ' | ' + lp.slice(0, 300));
    ok('subject-repeat: three renders of one lamp told nothing, the same as photographs told');
  }
  // item 7: the opening moves' demos, played and done, tell neither walk anything
  {
    const kit = createStaticServer(path.join(SKILL, 'assets'), { page: path.join(SKILL, 'assets', 'openings', 'demo', 'shrink-into-intro.html') });
    const kport = await listenLocal(kit, 5592, 5599);
    try {
      for (const id of ['shrink-into-intro', 'camera-push', 'object-assembles']) {
        const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
        const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
        const S = (m, p, t = 180000) => chrome.call(m, p, sessionId, t);
        try {
          await S('Page.enable'); await S('Runtime.enable');
          await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
          await S('Emulation.setUserAgentOverride', { userAgent: ua });
          await S('Page.navigate', { url: `http://127.0.0.1:${kport}/openings/demo/${id}.html` });
          const ev = async (expression) => { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
          for (let i = 0; i < 100 && (await ev('document.readyState')) !== 'complete'; i++) await new Promise((x) => setTimeout(x, 100));
          await ev('new Promise((r) => setTimeout(r, 600))');
          const O = pictureOverlapFindings(await ev('(' + pictureOverlapWalk.toString() + ')()'));
          const B = stageBeatFindings(await ev('(' + stageBeatsWalk.toString() + ')()'));
          assert.deepEqual([...O, ...B].map((f) => f.msg), [], `the ${id} demo: its opening's pictures and words are left alone`);
        } finally { await chrome.call('Target.closeTarget', { targetId }); }
      }
      ok('the opening demos (shrink-into-intro, camera-push, object-assembles): picture-overlap and stage-beats tell nothing');
    } finally { kit.close(); }
  }
  // item 4: the strip of the whole page, by the wheel (inspect.mjs runs its own Chrome)
  {
    const site = path.join(dir, 'strip-site'); fs.mkdirSync(site, { recursive: true });
    fs.writeFileSync(path.join(site, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Lume: a pasta bar in Leipzig</title><style>body{margin:0;font:18px/1.5 system-ui} section{min-height:100vh;padding:120px 80px;box-sizing:border-box} section:nth-child(even){background:#e9e2d6}</style></head><body><main>${[1, 2, 3, 4].map((n) => `<section id="s${n}"><h2>Section ${n}</h2><p>One line of what happens there.</p></section>`).join('')}</main></body></html>`);
    const out = path.join(dir, 'strip-out');
    const r = await runCheck([path.join(SKILL, 'scripts', 'inspect.mjs'), path.join(site, 'index.html'), '--strip', '--out', out, '--profile', path.join(dir, 'inspect-profile'), '--port', '5581'], site, 420000);
    assert.equal(r.status, 0, 'inspect.mjs --strip ran: ' + (r.error || '') + r.stderr.slice(-600) + r.stdout.slice(-400));
    assert(fs.existsSync(path.join(out, 'strip-1440.jpg')) && fs.statSync(path.join(out, 'strip-1440.jpg')).size > 5000, 'strip-1440.jpg is written');
    const J = JSON.parse(fs.readFileSync(path.join(out, 'inspect.json'), 'utf8'));
    const S = J.strip || [];
    assert(S.length >= 6 && S.length <= 30 && S.every((f, i) => f.n === i + 1) && S[0].screens === 0 && S.every((f, i) => !i || (f.screens - S[i - 1].screens > 0.3 && f.screens - S[i - 1].screens <= 0.62)), 'a numbered frame every half screen: ' + JSON.stringify(S));
    const md = fs.readFileSync(path.join(out, 'inspect.md'), 'utf8');
    assert(/## The strip at 1440/.test(md) && /two beats at once/.test(md) && /frame number/.test(md), 'inspect.md names the strip and what to fix in it');
    ok(`inspect.mjs --strip: strip-1440.jpg, ${S.length} frames numbered 1 to ${S.length} at ${S.map((f) => f.screens).join(', ')} screens`);
  }
} catch (e) { failed = e; }
finally { try { await chrome.close(); } catch {} server.close(); if (!process.env.CLEAN6B_KEEP) fs.rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean6-b: all passed');

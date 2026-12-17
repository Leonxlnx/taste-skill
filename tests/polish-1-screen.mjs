#!/usr/bin/env node
// polish-1, part 2: the grounds kit's `screen` ground (the product's own screen at full bleed). Builds a software hero
// with a product screen like round 14's interview-notes app (sessions, a transcript with a tagged moment, the study's
// tags), serves it with the kit's grounds and motion files, and checks at 1440x900 and 390x844: the screen is placed
// (gr-live, a scale between 0.42 and 1.25), its focus region is on screen below the text at a readable size, the box
// crops the screen at its right or bottom edge, nothing of it rises over the text, no console error; no word of the
// app on screen is under 12 px at 1440, 768 and 390 (on narrow screens the ground crops to the in-focus row); with motion live
// the push grows the scale by a few percent as the hero leaves, and under reduced motion it stays still.
//   node tests/polish-1-screen.mjs            (TASTE_SKILL_TMP sets the temp folder)
//   POLISH_SHOTS=<dir> node tests/polish-1-screen.mjs   also writes the hero at both sizes as JPEG
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const A = path.join(SKILL, 'assets');
const shots = process.env.POLISH_SHOTS ? path.resolve(process.env.POLISH_SHOTS) : null;
const temp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'polish-1-screen-'));
const dir = path.join(temp, 'page');
fs.mkdirSync(dir, { recursive: true });
for (const f of ['grounds/grounds.css', 'grounds/grounds.js', 'motion/motion.css', 'motion/motion.js']) fs.copyFileSync(path.join(A, f), path.join(dir, path.basename(f)));

// the index entry
const index = JSON.parse(fs.readFileSync(path.join(A, 'grounds', 'index.json'), 'utf8'));
const g = index.grounds.find((x) => x.id === 'screen');
assert(g && g.role === 'picture' && !g.webgl, 'grounds index: no screen ground of role picture');
for (const k of ['software', 'devtool', 'app']) assert(g.kinds.includes(k), `screen: kinds do not name ${k}`);
assert(index.compositions.some((c) => c.id === 'screen-bleed'), 'grounds index: no screen-bleed composition');
console.log('ok - grounds index: screen (picture, software, devtool, app) with the screen-bleed composition');

const ic = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
const lines = [
  ['14:08', 'You', 'What happened on the plans page?', '', 1],
  ['14:19', 'P7', 'I couldn’t tell which plan I was on.', 'Pricing confusion', 0, 1],
  ['14:41', 'P7', 'So I opened an old invoice to check.', 'Workaround'],
  ['15:02', 'You', 'Who set up the account?', '', 1],
  ['15:10', 'P7', 'A colleague. We share one login.', 'Shared login'],
  ['15:37', 'You', 'Would you change plans yourself?', '', 1],
  ['15:52', 'P7', 'Only if I knew what the other one costs.', ''],
];
const tags = [['Pricing confusion', 9, 1], ['Workaround', 6], ['Shared login', 5], ['Slow export', 4], ['Onboarding', 3], ['Missing invoice', 3]];
const wave = Array.from({ length: 84 }, (_, i) => Math.round(16 + 70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.31))));
const page = `<!doctype html>
<html lang="en" data-motion="${process.env.POLISH_STILL ? '' : 'live'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fieldnote: interview notes that show what repeats</title>
<link rel="stylesheet" href="motion.css">
<link rel="stylesheet" href="grounds.css">
<style>
  :root { --bg: #ffffff; --surface: #f2f2f0; --ink: #0b0b0b; --muted: #4a4a4a; --accent: #d10a6d; --accent-ink: #fff;
    --line: rgb(0 0 0 / .08); --faint: #8a8a8a; --font: "Onest", "Segoe UI", system-ui, sans-serif; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: var(--bg); color: var(--ink); font: 400 17px/1.5 var(--font); }
  .hero { min-height: 100svh; }
  .bar { display: flex; align-items: center; gap: 32px; height: 72px; padding: 0 clamp(20px, 4.5vw, 64px); font-size: 15px; }
  .bar b { font-size: 22px; font-weight: 500; letter-spacing: -0.02em; margin-right: auto; }
  .bar a { color: var(--ink); text-decoration: none; }
  .bar .btn { padding: 9px 16px; border-radius: 8px; background: var(--accent); color: var(--accent-ink); font-weight: 500; }
  .copy { padding: clamp(28px, 6vh, 72px) clamp(20px, 4.5vw, 64px) 0; max-width: 980px; }
  h1 { margin: 0 0 18px; font-size: clamp(40px, 5.6vw, 84px); line-height: 1.02; letter-spacing: -0.03em; font-weight: 500; }
  .copy p { margin: 0 0 26px; max-width: 34em; color: var(--muted); font-size: clamp(17px, 1.3vw, 19px); }
  .copy .btn { display: inline-block; padding: 12px 20px; border-radius: 9px; background: var(--ink); color: var(--bg); text-decoration: none; font-weight: 500; }
  .after { padding: 120px clamp(20px, 4.5vw, 64px); background: var(--surface); }
  .after h2 { margin: 0; font-size: 44px; font-weight: 500; letter-spacing: -0.02em; max-width: 14em; }
  /* the product screen: built by the page at its own width (a picture of the app, so it does not reflow) */
  .app { width: 1360px; border-radius: 14px; background: var(--bg); box-shadow: 0 0 0 1px var(--line); overflow: clip; font: 400 14px/1.4 var(--font); color: var(--ink);
    display: grid; grid-template-columns: 220px minmax(0, 1fr) 320px; grid-template-rows: 52px 760px; }
  .app svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
  .a-bar { grid-column: 1 / -1; display: flex; align-items: center; gap: 14px; padding: 0 18px; box-shadow: inset 0 -1px 0 var(--line); color: var(--muted); }
  .a-bar b { color: var(--ink); font-weight: 500; }
  .a-bar .sp { flex: 1; }
  .a-bar .add { height: 32px; padding: 0 14px; border-radius: 8px; display: inline-flex; align-items: center; background: var(--ink); color: var(--bg); font-weight: 500; }
  .a-side { background: var(--surface); padding: 14px 10px; display: grid; align-content: start; gap: 2px; }
  .a-side span { display: flex; align-items: center; gap: 10px; height: 34px; padding: 0 10px; border-radius: 8px; color: var(--muted); }
  .a-side span em { margin-left: auto; font-style: normal; font-size: 13px; color: var(--faint); }
  .a-side span[data-on] { background: var(--bg); color: var(--ink); font-weight: 500; }
  .a-main { position: relative; padding: 26px 28px; min-width: 0; }
  .a-main header { display: flex; align-items: baseline; gap: 14px; padding: 0 12px 14px; }
  .a-main header b { font-size: 24px; font-weight: 500; letter-spacing: -0.015em; }
  .a-main header span { color: var(--muted); }
  .a-lines { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .a-lines li { display: grid; grid-template-columns: 48px 34px minmax(0, 1fr) auto; column-gap: 14px; align-items: center; min-height: 54px; padding: 8px 12px; border-radius: 9px; }
  .a-lines time, .a-lines b { color: var(--faint); font-size: 13px; font-weight: 500; }
  .a-lines p { margin: 0; font-size: 16px; }
  .a-lines li[data-you] p { color: var(--muted); }
  .a-lines li[data-hot] { background: color-mix(in oklab, var(--accent) 7%, var(--bg)); box-shadow: inset 3px 0 0 var(--accent); }
  .a-lines li[data-hot] p { font-weight: 500; }
  .tag { font-size: 13px; padding: 3px 9px; border-radius: 6px; color: var(--muted); box-shadow: inset 0 0 0 1px var(--line); white-space: nowrap; }
  li[data-hot] .tag { background: var(--accent); color: var(--accent-ink); box-shadow: none; }
  .a-wave { position: absolute; left: 40px; right: 28px; bottom: 26px; display: flex; align-items: center; gap: 3px; height: 40px; }
  .a-wave i { flex: 1; height: calc(var(--h) * 1%); border-radius: 1px; background: color-mix(in oklab, var(--ink) 16%, var(--bg)); }
  .a-wave i[data-hot] { background: var(--accent); height: 100%; }
  .a-tags { padding: 20px 16px; display: grid; align-content: start; gap: 4px; box-shadow: inset 1px 0 0 var(--line); }
  .a-tags h4 { margin: 0 10px 10px; display: flex; justify-content: space-between; font-size: 13px; font-weight: 500; color: var(--faint); }
  .a-trow { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; padding: 11px 10px 12px; border-radius: 9px; color: var(--muted); }
  .a-trow b { font-weight: 400; color: var(--ink); }
  .a-trow em { font-style: normal; }
  .a-trow i { grid-column: 1 / -1; height: 4px; border-radius: 2px; background: linear-gradient(90deg, var(--faint) calc(var(--v) * 1%), var(--line) 0); }
  .a-trow[data-on] { background: color-mix(in oklab, var(--accent) 7%, var(--bg)); }
  .a-trow[data-on] i { background: linear-gradient(90deg, var(--accent) calc(var(--v) * 1%), color-mix(in oklab, var(--accent) 18%, transparent) 0); }
</style>
</head>
<body>
<section class="ground hero" data-ground="screen" data-quiet="top" data-scroll="scrub" data-range="exit" data-push="in">
  <header class="bar"><b>Fieldnote</b><a href="#rec">Recording</a><a href="#tag">Tagging</a><a href="#price">Prices</a><a class="btn" href="#get">Download</a></header>
  <div class="copy">
    <h1>Interview notes that show what repeats</h1>
    <p>Tag the moments in each interview. Fieldnote counts every tag across all your sessions.</p>
    <a class="btn" href="#get">Download the app</a>
  </div>
  <div class="gr-screen" role="img" aria-label="Fieldnote, session 7 of a checkout study: the transcript with a tagged moment, and the study's tags with the sessions each appears in">
    <div class="app" inert aria-hidden="true">
      <div class="a-bar">${ic('M3 4h10M3 8h10M3 12h10')}<span>Checkout study</span>${ic('m6 3.5 4.5 4.5L6 12.5')}<b>Session 7</b><span class="sp"></span>${ic('M5 3.5v9l7-4.5z')}<span>14:19 of 48:12</span><span class="add">Add tag</span></div>
      <div class="a-side">
        <span data-on>${ic('M8 2.5a2 2 0 0 1 2 2v3a2 2 0 0 1-4 0v-3a2 2 0 0 1 2-2zM4 7.5a4 4 0 0 0 8 0M8 11.5v2')}Sessions<em>12</em></span>
        <span>${ic('M2.5 8.2V3a.5.5 0 0 1 .5-.5h5.2l5.3 5.3-5.7 5.7z')}Tags<em>7</em></span>
        <span>${ic('M2.5 2.5h3v3h-3zM2.5 10.5h3v3h-3zM10.5 2.5h3v3h-3zM10.5 10.5h3v3h-3z')}Pattern view</span>
        <span>${ic('M3 4h10M3 8h10M3 12h6')}Moments<em>32</em></span>
        <span>${ic('M8 3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 13.5a5 5 0 0 1 10 0')}Participants<em>12</em></span>
      </div>
      <div class="a-main" data-screen-focus>
        <header><b>Session 7</b><span>P7, 48 min, 3 tags</span></header>
        <ol class="a-lines">${lines.map(([t, who, p, tag, you, hot]) => `<li${you ? ' data-you' : ''}${hot ? ' data-hot data-screen-focus-narrow' : ''}><time>${t}</time><b>${who}</b><p>${p}</p>${tag ? `<span class="tag">${tag}</span>` : '<span></span>'}</li>`).join('')}</ol>
        <div class="a-wave">${wave.map((h, i) => `<i${i === 30 ? ' data-hot' : ''} style="--h:${h}"></i>`).join('')}</div>
      </div>
      <div class="a-tags"><h4><span>Tags</span><span>Sessions</span></h4>${tags.map(([n, c, on]) => `<div class="a-trow"${on ? ' data-on' : ''} style="--v:${(c / 12) * 100}"><b>${n}</b><em>${c}</em><i></i></div>`).join('')}</div>
    </div>
  </div>
</section>
<section class="after" id="rec"><h2>Record a session or upload the file</h2></section>
<section class="after" style="background:var(--bg)"><h2>Tag the moment a participant says it</h2></section>
<script src="grounds.js" defer></script>
<script type="module" src="motion.js"></script>
</body>
</html>`;
fs.writeFileSync(path.join(dir, 'index.html'), page);

const server = createStaticServer(dir, { page: path.join(dir, 'index.html') });
const port = await listenLocal(server, 5800, 5809);
const chrome = startChrome({ base: path.join(temp, 'chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = false;
try {
  await chrome.ready;
  const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => chrome.call(m, p, sessionId, 90000);
  const ev = async (x) => (await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result.value;
  let errors = [];
  chrome.on((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
  });
  await S('Page.enable'); await S('Runtime.enable');
  const GEOM = `(() => { const sec = document.querySelector('[data-ground="screen"]'), sc = sec.querySelector('.gr-screen'), f = sc.querySelector(sec.dataset.screenFocus === 'narrow' ? '[data-screen-focus-narrow]' : '[data-screen-focus]');
    const k = parseFloat(getComputedStyle(sc).scale) || 1, sb = sec.getBoundingClientRect(); let small = Infinity, smallText = '';
    // the visible top: the screen's top edge, or lower where the ground cuts it (cropped to the in-focus row)
    const vt = sc.getBoundingClientRect().top + (parseFloat(sc.style.getPropertyValue('--gr-ty1')) || 0) * k;
    const w = document.createTreeWalker(sc, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(n);
      const on = [...r.getClientRects()].some((b) => b.width > 2 && b.right > Math.max(0, sb.left) && b.left < Math.min(innerWidth, sb.right) && b.bottom > Math.max(0, sb.top, vt) && b.top < Math.min(innerHeight, sb.bottom));
      if (!on) continue; const px = parseFloat(getComputedStyle(n.parentElement).fontSize) * k; if (px < small) { small = px; smallText = n.textContent.trim().slice(0, 30); } }
    const R = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
    let tb = 0; for (const e of sec.querySelectorAll('.copy h1, .copy p, .copy .btn')) tb = Math.max(tb, e.getBoundingClientRect().bottom);
    return { vt, small, smallText, used: sec.dataset.screenFocus, live: sec.classList.contains('gr-live'), scale: +sec.dataset.screenScale, sec: R(sec), sc: R(sc), f: R(f), tb, vw: innerWidth, vh: innerHeight, cssScale: getComputedStyle(sc).scale, mlive: document.documentElement.classList.contains('m-live') }; })()`;
  for (const [w, h, name] of [[1440, 900, 'laptop'], [768, 1024, 'tablet'], [390, 844, 'phone']]) {
    errors = [];
    await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    await ev(`new Promise((r) => { const t0 = Date.now(); (function w() { if (document.documentElement.dataset.grounds === 'ready' || Date.now() - t0 > 20000) r(1); else setTimeout(w, 80); })(); })`);
    await sleep(500);
    const G = await ev(GEOM);
    if (shots) {
      fs.mkdirSync(shots, { recursive: true });
      const { data } = await S('Page.captureScreenshot', { format: 'jpeg', quality: 72, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
      fs.writeFileSync(path.join(shots, `item2-screen-${w}.jpg`), Buffer.from(data, 'base64'));
    }
    assert(G.live, `${name}: the screen was not placed`);
    assert(G.scale >= 0.5 && G.scale <= 1.25, `${name}: scale ${G.scale}`);
    assert(G.small >= 11.9, `${name}: the smallest app text on screen is ${G.small.toFixed(1)} px ("${G.smallText}"), under 12 px`);
    assert(G.vt >= G.tb + 8, `${name}: the screen rises over the text (visible top ${G.vt.toFixed(0)}, text bottom ${G.tb.toFixed(0)})`);
    assert(G.sc.r > G.sec.r + 1 || G.sc.b > G.sec.b + 1, `${name}: the box does not crop the screen (it sits inside like a card)`);
    assert(G.f.l >= -1 && G.f.t < G.vh - 120, `${name}: the focus region is off screen (${JSON.stringify(G.f)})`);
    const fVisible = (Math.min(G.f.r, G.vw) - Math.max(G.f.l, 0)) / G.f.w;
    // the in-focus row may run past the right edge on a phone (cut there), but it starts on screen and fills the width
    const seen = Math.min(G.f.r, G.vw) - Math.max(G.f.l, 0);
    if (G.used === 'narrow') assert(G.f.l >= 0 && seen >= Math.min(G.f.w, G.vw - 32) * 0.9, `${name}: the in-focus row is not on screen (${JSON.stringify(G.f)})`);
    else assert(fVisible >= 0.85, `${name}: only ${(fVisible * 100).toFixed(0)}% of the focus region's width is on screen`);
    assert(G.f.w >= Math.min(560, G.vw * 0.8), `${name}: the focus region is small (${G.f.w.toFixed(0)} px wide)`);
    if (w < 900) assert(G.used === 'narrow', `${name}: the focus did not give way to the in-focus row`);
    // the push: scrolled 40% of the hero, the scale grows by a few percent (motion live), never more than 5%
    let push = '';
    if (G.mlive) {
      await ev(`window.scrollTo(0, innerHeight * 0.4); 1`); await sleep(500);
      const P = await ev(GEOM);
      const s0 = parseFloat(G.cssScale), s1 = parseFloat(P.cssScale);
      assert(s1 > s0 * 1.004 && s1 <= s0 * 1.05, `${name}: the push is not within a few percent (${s0} -> ${s1})`);
      push = `, push ${(((s1 / s0) - 1) * 100).toFixed(1)}% at 40% scroll`;
      await ev(`window.scrollTo(0, 0); 1`);
    }
    assert(!errors.length, `${name}: console errors or warnings: ${errors.join(' | ')}`);
    console.log(`ok - ${name} ${w}x${h}: screen at ${G.scale}x, smallest app text ${G.small.toFixed(1)} px, ${G.used} ${G.f.w.toFixed(0)} px wide at y ${G.f.t.toFixed(0)}, cropped at ${G.sc.r > G.sec.r + 1 ? 'right' : ''}${G.sc.b > G.sec.b + 1 ? ' bottom' : ''}${push}`);
  }
  // reduced motion: placed, no push
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await S('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
  await sleep(1200);
  const R0 = await ev(GEOM);
  await ev(`window.scrollTo(0, innerHeight * 0.4); 1`); await sleep(400);
  const R1 = await ev(GEOM);
  assert(R0.live && !R0.mlive && R0.cssScale === R1.cssScale, `reduced motion: the screen moved (${R0.cssScale} -> ${R1.cssScale})`);
  console.log('ok - reduced motion: placed and still');
} catch (e) { failed = true; console.error('not ok - ' + e.message); }
finally { await chrome.close(); server.close(); fs.rmSync(temp, { recursive: true, force: true }); }
process.exit(failed ? 1 : 0);

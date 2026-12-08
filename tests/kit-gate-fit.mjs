#!/usr/bin/env node
// kit-gate-fit: the gate reads the new kits as they ship (round 15, fix-32b item 3), through consistency.mjs --quick at
// 1440 on two pages, and grounds.js in one headless Chrome.
//   - an h1 that is the type kit's drawn wordmark (svg with an accessible name) counts the name's words, is no flat
//     drawing, no thumbnail in an empty frame and no visual a caption sits under; a plain drawing still is one
//   - the plan's one scale change (the type kit's statement-text, .tt-statement) is never ranked by heading-scale; a
//     plain h2 the same size is
//   - the grounds kit's shader canvas (.ground > .gr-canvas, z-index -2 under its isolated section) is a valid layer and
//     no second big scene
//   - data-ground on <html> (system.css's page tone) is never painted by grounds.js; a section's ground is
//   TASTE_SKILL_TMP=<dir> node tests/kit-gate-fit.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
const dir = fs.mkdtempSync(path.join(tmpBase, 'kit-gate-fit-'));
for (const f of ['grounds.css', 'grounds.js']) fs.copyFileSync(path.join(SKILL, 'assets', 'grounds', f), path.join(dir, f));
fs.copyFileSync(path.join(SKILL, 'assets', 'type', 'type.css'), path.join(dir, 'type.css'));
fs.copyFileSync(path.join(SKILL, 'assets', 'system.css'), path.join(dir, 'system.css'));
const ok = (m) => console.log('ok - ' + m);

// item 5: the email-draft line, one rule in the checker's fix and the forms rules: the button names the email, no line under it
{
  const { remedy } = await import(new URL('../skills/taste-skill/scripts/ask-outcome.mjs', import.meta.url).href);
  const send = remedy('send'), gateMd = fs.readFileSync(path.join(SKILL, 'references', 'gate.md'), 'utf8'), copyMd = fs.readFileSync(path.join(SKILL, 'references', 'copy.md'), 'utf8');
  assert(/no line under it/.test(send) && !/under the submit button/.test(send), 'ask-outcome\'s fix for a send: the button says the email opens, no line under it: ' + send);
  assert(!/handoff sentence below it/.test(gateMd) && /no line under it/.test(gateMd), 'gate.md says the same');
  assert(/No line under it\./.test(copyMd), 'copy.md keeps its rule');
  ok('the email-draft line: one rule in ask-outcome\'s fix, gate.md and copy.md');
}

// a wordmark drawn as outlines: three blocky letters per word, two words, in one path (as type.mjs wordmark prints)
const letters = (x0) => [0, 1, 2].map((i) => { const x = x0 + i * 130; return `M${x} 10h100v20h-80v30h70v20h-70v30h80v20h-100z`; }).join('');
const wordmark = `<h1 class="tt-wordmark" id="hero-h" aria-label="Osteria Lume"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 140" width="100%" role="img" aria-label="Osteria Lume" class="tt-wordmark-svg"><path fill="currentColor" d="${letters(0)}${letters(520)}"/></svg></h1>`;
// a flat two-colour illustration (the control: a drawing that is one)
const drawing = `<svg width="520" height="360" viewBox="0 0 520 360" aria-hidden="true"><rect x="40" y="40" width="440" height="280" fill="#c9b79c"/><circle cx="260" cy="180" r="90" fill="#6b4f3a"/></svg>`;
const page = (body, htmlAttrs = '') => `<!doctype html><html lang="en"${htmlAttrs}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="page-type" content="place"><title>Osteria Lume: fresh pasta restaurant in Leipzig</title><link rel="stylesheet" href="grounds.css"><link rel="stylesheet" href="type.css"><style>
  :root{--bg:#f3f1ec;--surface:#e9e5dc;--ink:#1d1b18;--muted:#5d5850;--accent:#2f5d50}
  body{margin:0;font:18px/1.5 system-ui;color:var(--ink);background:var(--bg)} .wrap{max-width:1280px;margin:0 auto;padding:0 80px;position:relative;z-index:1}
  main>section{padding:128px 0} h2{font-size:44px;line-height:1.1;margin:0 0 24px} p{max-width:60ch;margin:0 0 24px}
  .hero{min-height:100vh;box-sizing:border-box;display:flex;align-items:center} .lead{font-size:20px;color:var(--muted);margin-top:32px}
  .tt-statement{font-size:88px;line-height:1.05;max-width:16ch} .big{font-size:88px;line-height:1.05}
  footer{padding:48px 0}
</style></head><body><header class="nav"><div class="wrap"><a href="#">Osteria Lume</a></div></header><main>${body}</main>
<footer><div class="wrap"><p>Osteria Lume, Karl-Heine-Strasse 12, Leipzig</p></div></footer><script src="grounds.js"></script></body></html>`;
const fit = page(`<section class="hero ground" data-ground="flow" id="hero"><div class="wrap">${wordmark}<p class="lead">Fresh pasta in Plagwitz, made the afternoon you eat it.</p><p><a href="#visit">Book a table</a></p></div></section>
<section id="pasta"><div class="wrap"><h2>Rolled after lunch</h2><p>Flour and eggs at two, on the plate by seven. Six shapes a week, two sauces each.</p></div></section>
<section id="say"><div class="wrap"><h2 class="tt-statement">Pasta is best the day it is made.</h2></div></section>
<section id="room"><div class="wrap"><h2>A room of forty seats</h2><p>Long tables by the window, two small ones by the kitchen door.</p>${drawing}</div></section>
<section id="visit"><div class="wrap"><h2>Book a table</h2><p>Tuesday to Saturday from six. Call or write and we keep the table for twenty minutes.</p><p><a href="#visit">Book a table</a></p></div></section>`, ' data-ground="sky"');
// the control: the same large line as a plain h2 (no statement-text): heading-scale ranks it
const plain = fit.replace('<h2 class="tt-statement">', '<h2 class="big">');
// the hero window that breaks between 1024 and 1279 (round 15 Tracewell, T): the list column falls to 0px and its rows run
// under the detail pane; fine at 1440 and on a phone. The sweep's first screen at 1280..768 tells it
const rowsOf = (n) => Array.from({ length: n }, (_, i) => `<li>POST /checkout span ${i + 1} orders.reserve ${120 + i * 37} ms</li>`).join('');
const win = page(`<section class="hero" id="hero"><div class="wrap" style="display:grid;grid-template-columns:5fr 7fr;gap:48px;align-items:center"><div><h1 style="font-size:56px;line-height:1.05;margin:0 0 24px">Find the one slow span</h1><p>Every request as one line of spans on one clock.</p><p><a href="#visit">Install the agent</a></p></div>
<div class="tw" data-ui style="display:grid;grid-template-columns:260px 1fr;background:#15171b;color:#e8e8ea;font:14px/1.6 system-ui;border-radius:10px;overflow:hidden;min-height:420px"><ul class="tw-list" style="margin:0;padding:16px;list-style:none;white-space:nowrap">${rowsOf(8)}</ul><div class="tw-detail" style="position:relative;background:#1f232a;padding:16px"><b>orders.reserve</b><p style="color:#c8cad0">Queue wait 1,410 ms before the worker picked it up.</p></div></div></div></section>
<style>@media (max-width:1279px) and (min-width:700px){ .tw{grid-template-columns:0 1fr !important} }</style>
<section id="visit"><div class="wrap"><h2>Install the agent</h2><p>One line on your server and the first trace shows in a minute.</p></div></section>`).replace('content="place"', 'content="software"').replace('Osteria Lume: fresh pasta restaurant in Leipzig', 'Tracewell: traces for one slow request');
fs.writeFileSync(path.join(dir, 'win.html'), win);
// item 4: kit parts as they ship, on a dark page with pill buttons (system.css): the copyright on the footer's right line,
// fee rows inset on their own fill, a price list's dotted leaders, the booking band under the hero (.book-after), two
// plan prices over the h1, a pill secondary button on the dark ground. The control: a paragraph 37px off the line
const parts = `<!doctype html><html lang="en" data-buttons="pill"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="page-type" content="service"><title>Atelier Ronne: architects for farmhouses in Friesland</title><link rel="stylesheet" href="system.css"><style>
  :root{--bg:#14161b;--surface:#1d2027;--ink:#eceae4;--muted:#a9a69e;--accent:#c9a86a;--line-strong:#4a4d55}
  body{background:var(--bg);color:var(--ink)} h1{font-size:64px} .price b{font-size:92px;line-height:.8;font-weight:800}
  .fees details{background:var(--surface);padding:20px 32px;margin-bottom:8px} .fees summary{list-style:none;display:flex;justify-content:space-between}
  .menu .cols{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:48px 24px} .menu .col:nth-child(1){grid-column:1 / span 5} .menu .col:nth-child(2){grid-column:7 / -1} .menu ul{list-style:none;padding:0;margin:0;display:grid;gap:20px} .menu li{display:grid;grid-template-columns:auto minmax(24px,1fr) auto;align-items:baseline;gap:2px 12px} .menu li i{height:0;border-bottom:2px dotted color-mix(in oklab, var(--ink) 35%, transparent);align-self:end;margin-bottom:.35em}
  .book-after{padding-block:64px;background:var(--surface)} .ed{background:var(--surface);padding:32px} .pair{display:grid;grid-template-columns:1fr 1fr;gap:24px}
  footer .wrap{display:flex;justify-content:space-between;align-items:baseline;padding-block:48px} .odd{padding-left:37px}
</style></head><body><header class="nav"><div class="wrap"><a href="#">Atelier Ronne</a></div></header><main>
<section class="section hero" id="hero"><div class="wrap"><h1>Farmhouses rebuilt to live in</h1><p>Architects in Leeuwarden for old Frisian farms.</p><p><a class="btn btn--primary" href="#book">Book a first visit</a> <a class="btn btn--secondary" href="#fees">See the fees</a></p></div></section>
<section class="section book-after" id="book"><div class="wrap"><h2>Book a first visit</h2><form class="hero-book"><label>Day <input name="day" type="date"></label> <button class="btn btn--primary" type="submit">Book the visit</button></form></div></section>
<section class="section fees" id="fees"><div class="wrap"><h2>What the work costs</h2><div class="rows">${['Sketch', 'Drawings', 'Building', 'Keys'].map((n, i) => `<details><summary><span class="nm">${n}</span><span>${[4, 12, 8, 2][i]}% of the build</span></summary><p>What this phase holds.</p></details>`).join('')}</div></div></section>
<section class="section menu" id="menu"><div class="wrap"><h2>Single services</h2><div class="cols">${[['Survey', 'Moisture check', 'Roof plan', 'Permit drawings'], ['Site visit', 'Window plan', 'Stair plan', 'Hand-over']].map((g, k) => `<div class="col"><ul>${g.map((n, i) => `<li><span>${n}</span><i></i><span>€ ${200 + (k * 4 + i) * 50}</span></li>`).join('')}</ul></div>`).join('')}</div></div></section>
<section class="section" id="plans"><div class="wrap"><h2>Two ways to start</h2><div class="pair"><div class="ed"><h3>Sketch</h3><p class="price"><b>€12</b> a m²</p></div><div class="ed"><h3>Full</h3><p class="price"><b>€10</b> a m²</p></div></div></div></section>
<section class="section" id="note"><div class="wrap"><h2>One farm a year</h2><p class="odd">We take on one farmhouse a year, from the first sketch to the keys.</p></div></section>
</main><footer><div class="wrap"><nav aria-label="Footer"><a href="#fees">Fees</a> <a href="#book">Visit</a></nav><p>© 2026 Atelier Ronne</p></div></footer></body></html>`;
fs.writeFileSync(path.join(dir, 'parts.html'), parts);
fs.writeFileSync(path.join(dir, 'fit.html'), fit);
fs.writeFileSync(path.join(dir, 'plain.html'), plain);

const OTHERS = ['--no-address', '--no-motion-hooks', '--no-area', '--no-story', '--no-choices', '--no-study', '--no-pictures2', '--no-phone2'];
const findings = async (name) => {
  const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, name + '.html'), '--quick', '--type', 'place', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(dir, 'profile'), '--out', path.join(dir, name), ...OTHERS], dir, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + String(r.error || r.stderr).slice(0, 600));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  return rep.widths.flatMap((w) => w.findings);
};
const show = (F, ids) => JSON.stringify(F.filter((f) => ids.includes(f.check)).map((f) => `${f.sev} ${f.check} ${f.sel} "${f.text}" ${String(f.msg).slice(0, 100)}`), null, 1);
try {
  const F = await findings('fit');
  const onH1 = (f) => /h1|tt-wordmark/.test(`${f.sel}`);
  assert(!F.some((f) => f.check === 'copy-headline' && /0 words?/.test(f.msg)), 'the wordmark h1 counts its name\'s words: ' + show(F, ['copy-headline']));
  assert(!F.some((f) => ['flat-drawing', 'small-in-frame', 'no-shadow'].includes(f.check) && onH1(f)), 'the wordmark is lettering, no drawing: ' + show(F, ['flat-drawing', 'small-in-frame', 'no-shadow']));
  assert(!F.some((f) => f.check === 'visual-caption' && /lead|Fresh pasta/.test(`${f.sel} ${f.text}`)), 'the lead under the wordmark is no caption: ' + show(F, ['visual-caption']));
  assert(F.some((f) => f.check === 'flat-drawing' && !onH1(f)), 'the flat illustration is still a flat drawing (the craft checks ran): ' + show(F, ['flat-drawing']));
  ok('a drawn wordmark h1: its name\'s words count, no flat-drawing, small-in-frame or caption on it; a plain flat drawing still WARNs');
  assert(!F.some((f) => f.check === 'heading-scale' && /tt-statement|Pasta is best/.test(`${f.sel} ${f.text} ${f.msg}`)), 'the statement-text line is the dealt scale change, never ranked: ' + show(F, ['heading-scale']));
  assert(!F.some((f) => f.check === 'heading-scale' && f.sev === 'FAIL' && /as large as the h1/.test(f.msg)), 'the h2s are ranked against the wordmark\'s drawn height, not the h1\'s font size: ' + show(F, ['heading-scale']));
  assert(!F.some((f) => f.check === 'container-edges' && /gr-canvas/.test(f.sel)), 'the grounds kit\'s shader canvas is a valid layer: ' + show(F, ['container-edges']));
  assert(!F.some((f) => f.check === 'effect-kind' && /big scenes/.test(f.msg)), 'the shader ground is no big scene: ' + show(F, ['effect-kind']));
  ok('statement-text is not ranked by heading-scale; the shader ground canvas is a valid layer and no big scene');
  const P = await findings('plain');
  assert(P.some((f) => f.check === 'heading-scale' && /Pasta is best/.test(`${f.text} ${f.msg}`)), 'the same line as a plain h2 is ranked: ' + show(P, ['heading-scale']));
  ok('the same large line as a plain h2: heading-scale tells it');

  // T: the hero window at 1024 (the sweep's first screen), told; at 1440 the window is whole
  {
    const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, 'win.html'), '--quick', '--type', 'software', '--widths', '1440', '--json', '--no-narrow', '--profile', path.join(dir, 'profile'), '--out', path.join(dir, 'win'), ...OTHERS], dir, 480000);
    if (r.timedOut || ![0, 1].includes(r.status)) throw new Error('win: ' + String(r.error || r.stderr).slice(0, 600));
    const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
    const main = rep.widths.flatMap((w) => w.findings), sweep = (rep.sweep && rep.sweep.findings) || [];
    const inWin = (f) => /tw|orders|POST/.test(`${f.sel} ${f.text} ${f.msg}`);
    assert(!main.some((f) => ['overlap-text', 'cut-text'].includes(f.check) && inWin(f)), 'at 1440 the window is whole: ' + show(main, ['overlap-text', 'cut-text']));
    const got = sweep.filter((f) => ['overlap-text', 'cut-text', 'spill'].includes(f.check) && inWin(f));
    assert(got.some((f) => f.width >= 1024 && f.width < 1280 || /1024/.test(f.msg)), 'the sweep tells the broken window between 1024 and 1279: ' + show(sweep, ['overlap-text', 'cut-text', 'spill']));
    ok('the hero window broken between 1024 and 1279: the sweep tells it (' + [...new Set(got.map((f) => f.check + ' at ' + f.width))].join(', ') + ')');
  }

  // item 4: the kit parts as they ship
  {
    const K = await findings('parts');
    const on = (re) => (f) => re.test(`${f.sel} "${f.text}" ${f.msg}`);
    assert(!K.some((f) => f.check === 'container-edges' && on(/©|\.nm|Sketch|Drawings/)(f)), 'the copyright on the footer\'s right line and the fee rows on their own fill stand on lines: ' + show(K, ['container-edges']));
    assert(K.some((f) => f.check === 'container-edges' && on(/odd|One farmhouse a year|We take on/)(f)), 'a paragraph 37px off the line is still told: ' + show(K, ['container-edges']));
    assert(!K.some((f) => f.check === 'hairline-heavy'), 'dotted leaders are no hairlines: ' + show(K, ['hairline-heavy']));
    assert(!K.some((f) => f.check === 'cramped' && on(/book/)(f) && /padded/.test(f.msg)), 'the booking band is a strip: ' + show(K, ['cramped']));
    assert(!K.some((f) => f.check === 'heading-scale' && f.sev === 'FAIL' && on(/€/)(f)), 'two plan prices of one section over the h1 are its display figure: ' + show(K, ['heading-scale']));
    assert(!K.some((f) => f.check === 'button-contrast' && on(/See the fees|secondary/)(f)), 'the pill secondary button stands off the dark ground: ' + show(K, ['button-contrast']));
    ok('kit parts: footer copyright, fee rows, dotted leaders, booking band, plan prices, pill secondary on dark pass; a stray left edge is still told');
  }

  // grounds.js: the page tone on <html> is never painted, the section's ground is
  const server = createStaticServer(dir, { page: path.join(dir, 'fit.html') });
  const port = await listenLocal(server, 5801, 5809);
  const chrome = startChrome({ base: path.join(tmpBase, 'kit-gate-fit-chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
  try {
    await chrome.ready;
    const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
    await chrome.call('Page.enable', {}, sessionId);
    await chrome.call('Page.navigate', { url: `http://127.0.0.1:${port}/fit.html` }, sessionId);
    // (a context the navigation replaces mid-call: asked again)
    const ev = async (expression) => { for (let i = 0; ; i++) { try { return (await chrome.call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId, 60000)).result.value; } catch (e) { if (i >= 5 || !/context|navigat/i.test(e.message)) throw e; await new Promise((r) => setTimeout(r, 500)); } } };
    await ev(`new Promise((r) => { const t = performance.now(); (function w() { if (location.href.endsWith('fit.html') && document.readyState === 'complete' || performance.now() - t > 15000) r(1); else setTimeout(w, 100); })(); })`);
    const got = await ev(`new Promise((r) => { const t = performance.now(); (function w() { const g = window.tasteGrounds; if ((g && document.documentElement.dataset.grounds === 'ready') || performance.now() - t > 15000) r({ root: document.documentElement.style.backgroundImage || '', painted: document.documentElement.hasAttribute('data-painted'), hero: !!(document.querySelector('#hero').dataset.painted || document.querySelector('#hero > .gr-canvas')) }); else setTimeout(w, 100); })(); })`);
    assert(got && !got.root && !got.painted, 'grounds.js leaves <html data-ground> alone: ' + JSON.stringify(got));
    assert(got.hero, 'and paints the section\'s ground: ' + JSON.stringify(got));
    ok('grounds.js: <html data-ground="sky"> (the page tone) is not painted; the hero\'s ground is');
  } finally { await chrome.close(); server.close(); }
  console.log('kit-gate-fit: all checks passed');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

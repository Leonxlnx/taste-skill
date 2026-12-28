#!/usr/bin/env node
// clean9-c (clean-9 Part C, 10 Dec, from round 25): the finish. Each item's fault on a fixture (and on the r25 page, read
// from E:\tasteskill-test-255 when it is there) FAILs or WARNs, the fixed case passes.
//   item 1  a form never stands on a coloured slab: form-slab FAILs a booking form on the brand colour, block-empty a
//           coloured block whose content's box fills under 43% of it, field-contrast a field whose edge reads under 2:1 off
//           the page ground (r25 Osteria f12-13: the olive slab, its fields at 1.7:1, 60% dead field); the same form on
//           the page ground and a coloured block filled by a picture beside the words pass, as does the kit's field
//           (--field-line) on a dark panel; the deal puts a calm page's one block on a scene its content fills (a split
//           or an object, never a practical, quiet or display scene) and a loud page's pair never on a practical scene
//   item 2  on a dark page the held stage's ground holds: the kit's day-journey on a dark stage (r25 Tracewell's
//           near-black request clock) and on a page that is no place keeps its first ground through the hold
//           (data-ar-hold), a light place page's evening still runs its warm path; ground-grey FAILs the dark stage
//           that drifts (the r25 path: near-black to an olive-brown) and the r25 Tracewell page itself
//   item 3  no hand-over of fragments: fragment-screen (walked a quarter screen a step) FAILs a step that shows only cut
//           pieces of two sections with no heading or picture whole (a section whose picture comes before its words), the
//           same page with the words first passes, as does the kit's place page (its brew counter's words now come in with
//           its picture); toggle-pair FAILs January and May side by side (r25 Kalkhof's season pair) and passes them
//           crossing one at a time; the r25 Kalkhof (f8), Tracewell (f5) and Nordlicht (f10) pages FAIL fragment-screen,
//           Kalkhof toggle-pair
//   item 4  every photograph on the page graded or FAILing: r25 Kalkhof's farmhouse was fetched and graded (b* -1.4 to
//           5.1, inside the warm window) and passed photo-band, its blue sky hidden by the mean; lightOf reads the cold
//           share (b* under -12), coldOdd names a warm set's odd one out (a set of skies, a blue cloth at 12% and a
//           neutral page pass), photos.mjs grade says it is outside, and photo-band FAILs it on the r25 page
//   item 5  one action once a screen: the kit's header button steps aside (data-twin-on, hidden and inert) while the
//           hero's same action is on the screen and comes back once it has gone; twin-action WARNs the same page whose
//           header keeps its button (r25 Nordlicht f2) and passes the kit's; the r25 Nordlicht page WARNs
//   item 6  the stray white circle: nav-blank FAILs nav-action-stays' menu button filled with the page's light surface
//           under a header on a dark section (r25 Tracewell f2-5) and the r25 page; the part as it ships (a tint of its own
//           ink) passes, and so does the old fill now that system.js gives the header a surface of its own ground
//   item 7  the parts named within reach: label-reach FAILs a column of part names beside a lamp's picture, 159px and more
//           from the lamp read from the picture's pixels (r25 Nordlicht f8, and the r25 page), passes the same labels on
//           their parts and the far ones with a leader drawn to them; the mostly empty f10 is fragment-screen's (item 3)
//   item 8  Feld: a headline is a message: nameList names an h1 of door links or of capitalised names alone (r25 "Waldviertel
//           Graz Linz", r24 "Library Kindergarten Music school") and passes a claim, the client's name and the kit's doors
//           hero (its h1 now a claim, the doors under it); consistency.mjs's copy-headline FAILs the r25 Feld page whose
//           lead named the client; the thumbnail scene keeps its statement in one place (heading-slide passes the kit's
//           demo, WARNs the r25 page); the tick-row enquiry section shows no "Ticked" count
//   TASTE_SKILL_TMP=<dir> node tests/clean9-c.mjs [--only 1,2,...]
import { textOnly } from '../skills/taste-skill/scripts/lib/source-markup.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const assets = path.join(skill, 'assets');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean9c-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const R25 = process.env.R25_PAGES || 'E:/tasteskill-test-255';
const r25 = (name) => { const d = path.join(R25, name); return fs.existsSync(path.join(d, 'index.html')) ? d : null; };
const sc = await import(pathToFileURL(path.join(skill, 'scripts', 'screen-checks.mjs')).href);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// one Chrome told it is Chrome (the kit's motion runs, as in the gate's live tab); a site folder whose assets are the
// skill's own (a junction), and the r25 pages served read-only from their own folders
let chrome = null;
const servers = [];
const serve = async (dir) => { const s = createStaticServer(dir, { page: path.join(dir, 'index.html') }); const port = await listenLocal(s, 5660 + servers.length * 3, 5662 + servers.length * 3); servers.push(s); return port; };
const browser = async () => {
  if (chrome) return chrome;
  const site = path.join(work, 'site');
  fs.mkdirSync(site, { recursive: true });
  fs.symlinkSync(assets, path.join(site, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
  const port = await serve(site);
  const b = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  await b.ready;
  const ua = String((await b.call('Browser.getVersion', {})).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
  const tab = async (url, o = {}) => {
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p = {}) => b.call(m, p, sessionId, 600000);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setUserAgentOverride', { userAgent: ua });
    await S('Emulation.setDeviceMetricsOverride', { width: o.w || 1440, height: o.h || 900, deviceScaleFactor: 1, mobile: (o.w || 1440) < 700 });
    if (o.reduced) await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await S('Page.navigate', { url });
    const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; i < 150; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await ev('(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch {} document.documentElement.style.scrollBehavior = "auto"; await new Promise((r) => setTimeout(r, 1200)); return 1; })()');
    return { ev, send: S, close: () => b.call('Target.closeTarget', { targetId }) };
  };
  const open = (file, html, o) => { if (html) fs.writeFileSync(path.join(site, file), html); return tab('http://127.0.0.1:' + port + '/' + file, o); };
  const page = async (dir, o) => tab('http://127.0.0.1:' + (await serve(dir)) + '/index.html', o);
  chrome = { b, open, page, site };
  return chrome;
};
// a probe of screen-checks.mjs run in a page, and its findings
const probe = async (t, name, arg = '') => t.ev('(' + sc[name].toString() + ')(' + arg + ')');
const N = JSON.stringify(sc.SCREENS);
const checks = (F) => F.map((f) => f.check);

// a kit page: the palette of r25 Osteria (cream, olive brand colour), system.css, the sections given
const kitPage = (body, o = {}) => `<!doctype html><html lang="en" data-type="${o.type || 'place'}"${o.attrs || ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>fixture</title>
<style>:root {
  --p-bg: #f7f5ef; --p-surface: #e3e1db; --p-ink: #3d4038; --p-muted: #424242;
  --p-accent: #3e5004; --p-accent-ink: #ffffff; --p-action: #3e5004; --p-action-ink: #ffffff;
  --p-inv-bg: #3d4038; --p-inv-surface: #4f524a; --p-inv-ink: #f7f5ef; --p-inv-muted: #f5f5f5;
  --p-inv-accent: #f7f5ef; --p-inv-accent-ink: #111111; --p-inv-action: #f7f5ef; --p-inv-action-ink: #111111;
  --font-display: system-ui, sans-serif; --font-text: system-ui, sans-serif; } ${o.css || ''}</style>
<link rel="stylesheet" href="assets/system.css">${o.head || ''}</head><body>
<header class="nav"><div class="wrap nav__inner" style="display:flex;justify-content:space-between;align-items:center;height:72px"><a class="nav__logo" href="#top">Osteria Lume</a><nav class="nav__links" style="display:flex;gap:24px"><a href="#room">The room</a><a href="#menu">Menu</a></nav><a class="btn btn--primary" href="#book">${o.navAction || 'Book a table'}</a></div></header>
<main id="top">${body}</main><footer class="footer"><div class="wrap"><p>Leipzig-Plagwitz</p></div></footer>${o.tail || ''}</body></html>`;
const hero = `<section class="hero" id="hero" style="min-height:100vh;display:grid;align-content:center"><div class="wrap"><h1>Come hungry at six</h1><p>Fresh pasta every afternoon, wine from small growers.</p></div></section>`;
const fill = (id, h = 900) => `<section class="section" id="${id}" style="min-height:${h}px"><div class="wrap"><h2>The room seats forty</h2><p>Long tables, low light, one cook at the pass and the pasta made by hand each afternoon.</p></div></section>`;
const bookForm = `<form class="form" action="mailto:book@osteria.example" method="post">
  <div class="field"><label for="f-date">Evening</label><input id="f-date" name="date" type="date"></div>
  <div class="field"><label for="f-time">Time</label><select id="f-time" name="time"><option>18:00</option><option>19:00</option></select></div>
  <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" type="text" autocomplete="name"></div>
  <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email"></div>
  <div class="btn-row"><button class="btn btn--primary" type="submit">Book a table by email</button></div></form>`;
// r25 Osteria's close: the booking form on the brand colour, the section padded far past its form
const slabClose = `<section class="section closing ground-brand" id="book" style="padding-block:170px 190px"><div class="wrap"><div style="max-width:820px;margin-inline:auto"><h2 style="text-align:center">Six o'clock, Tuesday to Saturday</h2><p style="text-align:center">Pick an evening and a time.</p>${bookForm}</div></div></section>`;
const pageClose = `<section class="section closing" id="book"><div class="wrap"><h2>Six o'clock, Tuesday to Saturday</h2><p>Pick an evening and a time.</p>${bookForm}</div></section>`;
const photo = (w, h) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#7a6a58"/><circle cx="${w / 2}" cy="${h / 2}" r="${h / 3}" fill="#b89a74"/></svg>`)}`;
// a coloured block its content fills: a picture beside the words in the grid
const splitBlock = `<section class="section ground-brand" id="wine" style="padding-block:96px"><div class="wrap" style="display:grid;grid-template-columns:repeat(12,1fr);gap:24px;align-items:center"><div style="grid-column:1/span 5"><h2>120 natural wines, give or take</h2><p>From growers we visit, poured by the glass.</p></div><img src="${photo(1400, 1000)}" alt="Glasses of wine in low light" style="grid-column:6/-1;width:100%;aspect-ratio:7/5;object-fit:cover" width="1400" height="1000"></div></section>`;

let failed = null;
try {
  // ---------------------------------------------------------------- item 1: a form never stands on a coloured slab
  if (want(1)) {
    const { open, page } = await browser();
    const run = async (file, html) => { const t = await open(file, html); try { const X = await probe(t, 'formGroundProbe', N); return { X, F: sc.formGroundFindings(X) }; } finally { await t.close(); } };
    const bad = await run('i1-slab.html', kitPage(hero + fill('room') + fill('menu') + slabClose));
    assert.deepEqual([...new Set(checks(bad.F))].sort(), ['block-empty', 'form-slab'], 'the booking form on the olive slab: ' + bad.F.map((f) => f.check + ': ' + f.msg).join(' | '));
    const blk = bad.X.blocks.find((b) => b.sel === '#book');
    assert.ok(blk && blk.fill < 0.6, '#book fills ' + (blk && blk.fill));
    // (the kit's own field on the slab holds its edge: --field-line; a field drawn in the old hairline does not)
    assert.ok(!bad.F.some((f) => f.check === 'field-contrast'), 'the kit\'s field on the slab holds 2:1: ' + bad.F.filter((f) => f.check === 'field-contrast').map((f) => f.msg).join(' | '));
    const dim = await run('i1-dim.html', kitPage(hero + fill('room') + slabClose, { css: '.field :is(input, select) { border-color: color-mix(in oklab, var(--ink) 20%, transparent) !important; }' }));
    assert.ok(dim.F.some((f) => f.check === 'field-contrast' && /1\.\d\d:1/.test(f.msg)), 'a field in the old 20% hairline on the slab: ' + dim.F.map((f) => f.msg).join(' | '));
    const good = await run('i1-good.html', kitPage(hero + fill('room') + splitBlock + fill('menu') + pageClose));
    assert.deepEqual(good.F.map((f) => f.check + ': ' + f.msg), [], 'the form on the page ground and a filled block');
    assert.ok(good.X.blocks.some((b) => b.sel === '#wine' && b.fill >= 0.6), 'the split block fills 60% or more: ' + JSON.stringify(good.X.blocks.find((b) => b.sel === '#wine')));
    // the kit's field on a dark panel (a ground other than the page's) holds 2:1 and 4.5:1
    const panel = await run('i1-panel.html', kitPage(hero + fill('room') + `<section class="section" id="book"><div class="wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:24px"><div class="ground-inverse" style="padding:48px"><h2>Write to us</h2>${bookForm}</div><img src="${photo(1200, 900)}" alt="The room" style="width:100%" width="1200" height="900"></div></section>`));
    assert.deepEqual(panel.F.filter((f) => f.check === 'field-contrast').map((f) => f.msg), [], 'the kit\'s field on the dark panel');
    ok('item 1: form-slab and block-empty FAIL the booking form on the olive slab (' + Math.round((1 - blk.fill) * 100) + '% dead field), field-contrast a field in the old hairline there; the kit\'s field holds 2:1 on the slab and a dark panel; the form on the page ground and a block filled by a picture beside the words pass');
    const dir = r25('r25-fable-osteria-lume');
    if (dir) {
      const t = await page(dir);
      try {
        const X = await probe(t, 'formGroundProbe', N), F = sc.formGroundFindings(X);
        for (const c of ['form-slab', 'block-empty', 'field-contrast']) assert.ok(F.some((f) => f.check === c && /#book|close__form/.test(f.sel)), 'r25 Osteria: ' + c + ' on #book: ' + F.map((f) => f.check + ' ' + f.sel).join(', '));
        ok('item 1: the r25 Osteria page: ' + F.map((f) => f.check).filter((c, i, a) => a.indexOf(c) === i).join(', ') + ' on #book');
      } finally { await t.close(); }
    } else console.log('skip - item 1: the r25 Osteria page is not on this machine');

    // the deal: a calm page's one block on a scene its content fills; a loud page's pair off the practical scenes
    const sd = await import(pathToFileURL(path.join(skill, 'scripts', 'scene-deal.mjs')).href);
    const S = (roles) => roles.map((role, i) => ({ id: '#s' + i, role }));
    assert.equal(sd.calmBlockAt(S(['bleed', 'split', 'quiet', 'split', 'bleed', 'practical'])), -1, "Osteria's shape: never the form close, and no block between two of the page ground: no colour blocks");
    assert.equal(sd.calmBlockAt(S(['bleed', 'quiet', 'display', 'split', 'quiet'])), -1, 'a quiet close, a lone line: no colour blocks');
    assert.equal(sd.calmBlockAt(S(['bleed', 'split', 'quiet', 'object'])), 3, 'an object scene at the end takes it');
    assert.equal(sd.calmBlockAt(S(['bleed', 'split', 'quiet', 'split'])), 3, 'a split at the end takes it');
    assert.equal(sd.calmBlockAt(S(['bleed', 'split', 'quiet', 'split', 'object']), { held: '#s4' }), -1, 'never the held stage');
    assert.equal(sd.calmBlockAt(S(['bleed', 'split', 'quiet', 'practical']), { closeBrand: true }), 3, 'a close part made for the brand ground is the block');
    const FAM = ['feature', 'pricing', 'photo-gallery', 'editorial-statement', 'split', 'faq', 'testimonial', 'steps', 'story'];
    let calmN = 0, loudN = 0;
    for (let n = 5; n <= 9; n++) for (let s = 0; s < 8; s++) {
      const rows = Array.from({ length: n }, (_, i) => ({ id: '#r' + i, family: i === 0 ? 'hero' : i === n - 1 ? 'closing-action' : FAM[(i * 5 + s * 3 + n) % FAM.length], shows: 'the subject', form: i === n - 1 }));
      const picture = { id: 'photo', family: 'photo' }, page2 = 'place';
      const big = sd.dealBig({ page: page2, picture, photoPage: true, heroRow: '#r0', afterHero: '#r1' });
      const scenes = sd.dealScenes(rows, big, { page: page2, picture, seed: 'c9' + n + s });
      for (const calm of [true, false]) {
        const g = sd.sceneGrounds(scenes, big, { idea: 'colour-blocks', dark: false, calm });
        scenes.forEach((x, i) => { if (g[i] === '--p-accent') assert.notEqual(x.role, 'practical', (calm ? 'calm' : 'loud') + ': the brand colour under the practical ' + x.id + ': ' + scenes.map((y, j) => y.role + ' ' + g[j]).join(' · ')); });
        if (calm) { const at = g.indexOf('--p-accent'); if (at > 0) { assert.ok(sd.BLOCK_FILLS.has(scenes[at].role) && at === scenes.length - 1, 'calm: the block on a ' + scenes[at].role + ' at ' + at); calmN++; } }
        else if (g.includes('--p-accent')) loudN++;
      }
    }
    assert.ok(loudN > 0, 'blocks dealt: calm ' + calmN + ', loud ' + loudN);
    ok('item 1: the deal: a calm page’s block only on a split or an object scene at its end (' + calmN + ' of 40 form-closed row sets: none), never a form, prices or a lone line; a loud page’s pair never on a practical scene (' + loudN + ')');
  }
  // ---------------------------------------------------------------- item 2: on a dark page the held stage's ground holds
  if (want(2)) {
    const { open, page } = await browser();
    const study = await import(pathToFileURL(path.join(skill, 'scripts', 'study-checks.mjs')).href);
    // r25 Tracewell's palette: a light page whose request clock stands on the near-black opposite ground
    const pal = '--p-bg:#fcfcfc;--p-surface:#f0f0f0;--p-ink:#26251e;--p-muted:#555;--p-accent:#0a42d1;--p-accent-ink:#fff;--p-action:#0a42d1;--p-action-ink:#fff;--p-inv-bg:#26251e;--p-inv-surface:#3a382e;--p-inv-ink:#fcfcfc;--p-inv-muted:#c8c8c8;--p-inv-action:#fcfcfc;--p-inv-action-ink:#26251e';
    const beats = [['0 s', 'One checkout, nine spans'], ['1.42 s', '1.42 seconds in the queue'], ['2.31 s', 'The wait goes to the top']];
    const stage = (type, own, attrs = '') => `<!doctype html><html lang="en" data-type="${type}" data-architecture="day-journey"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tracewell: a request</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/layout/layout.css"><link rel="stylesheet" href="assets/architecture/architecture.css"><style>:root{${pal};--font-display:system-ui;--font-text:system-ui} ${own}</style></head><body>
<header class="nav"><div class="wrap nav__bar"><a class="nav__logo" href="#top">Tracewell</a></div></header><main id="top"><section class="hero ground-inverse" style="min-height:100vh;padding:160px 64px"><h1>Find the span that made it slow</h1></section>
<div class="ar-day ground-inverse" id="day" data-ar-track data-ar-steps data-ar-from="0" data-ar-to="2.31" data-ground="--p-inv-bg"${attrs}><div class="ar-stage ar-day__stage">${beats.map((b, i) => `<figure class="ar-plate" data-ar-state="${i}" style="background:var(--p-inv-surface)"><p style="padding:40px">${b[0]}</p></figure>`).join('')}<div class="ar-day__bar" aria-hidden="true"><div>${beats.map(([h]) => `<span>${h}</span>`).join('')}<span class="ar-day__hand" data-ar-clock></span></div></div></div>${beats.map(([h, w], i) => `<section class="ar-hour ar-step" id="b${i}" data-ar-step="${i}"><div class="ar-hour__text"><h2>${w}</h2><p>One or two sentences with a fact.</p></div></section>`).join('')}</div>
<section style="min-height:100vh;padding:120px 64px"><h2>Free to self-host</h2></section></main><script type="module" src="assets/system.js"></script><script defer src="assets/architecture/architecture.js"></script></body></html>`;
    const walk = async (file, html) => { const w = await open(file, html); try { const hold = await w.ev('document.querySelector("#day").hasAttribute("data-ar-hold")'); const X = await w.ev('(' + study.stageBeatsWalk.toString() + ')()'); return { hold, X, F: study.stageBeatFindings(X) }; } finally { await w.close(); } };
    // the builder's r25 path: the stage's grounds set from the near-black to a lighter, warmer tone of it
    const r25path = '.ar-day{--ar-day-a:var(--p-inv-bg);--ar-day-b:color-mix(in oklab, var(--p-inv-bg) 72%, var(--p-inv-surface));--ar-day-c:var(--p-inv-surface)}';
    const kit = await walk('i2-kit.html', stage('software', r25path));
    assert.ok(kit.hold, 'the kit holds a dark stage: data-ar-hold');
    assert.deepEqual(kit.F.filter((f) => f.check === 'ground-grey').map((f) => f.msg), [], 'the held dark stage keeps its ground');
    const g = kit.X.tracks[0].grounds.map((x) => x.rgb.join(','));
    assert.equal(new Set(g).size, 1, 'one ground at every resting step: ' + g.join(' '));
    const drift = await walk('i2-drift.html', stage('software', r25path, ' data-ar-path="on"'));
    assert.ok(!drift.hold && drift.F.some((f) => f.check === 'ground-grey' && f.sev === 'FAIL' && /starts on a dark ground/.test(f.msg)), 'the r25 path on a dark stage FAILs ground-grey: ' + drift.F.map((f) => f.check + ': ' + f.msg).join(' | '));
    // a light place page's evening keeps its path; a light software page holds
    const light = '.ar-day{--ar-day-a:var(--p-bg);--ar-day-b:var(--p-surface);--ar-day-c:color-mix(in oklab, var(--p-bg) 60%, var(--p-inv-bg))}';
    const lightStage = (type) => stage(type, light).replace(/ class="ar-day ground-inverse"/, ' class="ar-day"').replace(' data-ground="--p-inv-bg"', '');
    const place = await walk('i2-place.html', lightStage('place'));
    assert.ok(!place.hold, 'a light place page runs its dusk path');
    assert.ok(new Set(place.X.tracks[0].grounds.map((x) => x.rgb.join(','))).size > 1 && !place.F.some((f) => f.check === 'ground-grey'), 'the light place path moves and passes: ' + place.F.map((f) => f.msg).join(' | '));
    const soft = await walk('i2-soft.html', lightStage('software'));
    assert.ok(soft.hold, 'a page that is no place holds its ground');
    ok('item 2: the kit holds a dark stage\'s ground (' + g[0] + ' at ' + g.length + ' resting steps) and a software page\'s; a light place page keeps its dusk path; ground-grey FAILs the r25 near-black to olive-brown path (' + drift.F.find((f) => f.check === 'ground-grey').msg.slice(0, 120) + ')');
    const dir = r25('r25-opus-tracewell');
    if (dir) {
      const t = await page(dir);
      try {
        const X = await t.ev('(' + study.stageBeatsWalk.toString() + ')()'), F = study.stageBeatFindings(X).filter((f) => f.check === 'ground-grey');
        assert.ok(F.some((f) => f.sev === 'FAIL' && /#day/.test(f.sel)), 'r25 Tracewell: ground-grey on #day: ' + study.stageBeatFindings(X).map((f) => f.check + ' ' + f.msg).join(' | '));
        ok('item 2: the r25 Tracewell page: ' + F[0].msg.slice(0, 150));
      } finally { await t.close(); }
    } else console.log('skip - item 2: the r25 Tracewell page is not on this machine');
  }
  // ---------------------------------------------------------------- item 3: no hand-over of fragments
  if (want(3)) {
    const { open, page } = await browser();
    const walk = async (t) => sc.fragmentFindings(await probe(t, 'fragmentWalk', String(sc.SCREENS.step)));
    // a tall photograph after its heading, then a section whose picture stands above its words
    const tall = `<section class="section" id="cups" style="padding-block:96px"><div class="wrap"><h2>Three cups a morning</h2><img src="${photo(1240, 1100)}" alt="Cups on a table" style="width:100%;height:1100px;object-fit:cover" width="1240" height="1100"></div></section>`;
    const late = (first) => `<section class="section" id="pour" style="padding-block:120px"><div class="wrap" style="display:grid;gap:32px">${first ? '<h2>The morning pour</h2><p>The first filter batch at eight.</p>' : ''}<img src="${photo(1240, 900)}" alt="A pour-over" style="width:100%;height:900px;object-fit:cover" width="1240" height="900">${first ? '' : '<h2>The morning pour</h2><p>The first filter batch at eight.</p>'}</div></section>`;
    const t1 = await open('i3-late.html', kitPage(hero + tall + late(false) + fill('menu')));
    let bad; try { bad = await walk(t1); } finally { await t1.close(); }
    assert.ok(bad.some((f) => f.check === 'fragment-screen' && /#cups/.test(f.msg) && /#pour/.test(f.msg)), 'the picture before its words: ' + bad.map((f) => f.msg).join(' | '));
    const t2 = await open('i3-first.html', kitPage(hero + tall + late(true) + fill('menu')));
    let good; try { good = await walk(t2); } finally { await t2.close(); }
    assert.deepEqual(good.map((f) => f.msg), [], 'the words first');
    ok('item 3: fragment-screen FAILs ' + bad[0].msg.slice(0, 110) + '; the same page with the words first passes');
    // r25 Kalkhof's season pair: two photographs side by side over the screen, the one picked at seven tenths
    const pair = (cross) => `<section class="year" id="year" style="position:relative;height:100vh;overflow:hidden"><figure style="position:absolute;inset:0;margin:0;display:flex">
      <img class="season--jan" src="assets/photos/img/m61755721-1200.webp" alt="Snow on the Jura in January" width="1280" height="960" style="height:100%;min-width:0;object-fit:cover;${cross ? 'position:absolute;inset:0;width:100%;transition:opacity 400ms;opacity:var(--jan,1)' : 'flex:calc(.3 + .4 * var(--p, 1)) 1 0%'}">
      <img class="season--may" src="assets/photos/img/m61732695-1200.webp" alt="Rapeseed in May" width="1280" height="956" style="height:100%;min-width:0;object-fit:cover;${cross ? 'position:absolute;inset:0;width:100%;transition:opacity 400ms;opacity:calc(1 - var(--jan,1))' : 'flex:calc(.3 + .4 * (1 - var(--p, 1))) 1 0%'}"></figure>
      <div class="wrap" style="position:relative;padding-top:200px;color:#fff"><h2>We don't close for winter</h2><div role="group" aria-label="Show the land in"><button type="button" aria-pressed="true" data-v="1">January</button> <button type="button" aria-pressed="false" data-v="0">May</button></div></div></section>`;
    const js = (v) => `<script>for (const b of document.querySelectorAll('[data-v]')) b.addEventListener('click', () => { for (const o of document.querySelectorAll('[data-v]')) o.setAttribute('aria-pressed', String(o === b)); document.querySelector('#year').style.setProperty('${v}', b.dataset.v); });</script>`;
    const t3 = await open('i3-pair.html', kitPage(hero + pair(false) + fill('visit'), { tail: js('--p') }));
    let P; try { P = sc.togglePairFindings(await probe(t3, 'togglePairProbe')); } finally { await t3.close(); }
    assert.ok(P.some((f) => f.check === 'toggle-pair' && /2 of its photographs at once/.test(f.msg)), 'the season pair side by side: ' + P.map((f) => f.msg).join(' | '));
    const t4 = await open('i3-cross.html', kitPage(hero + pair(true) + fill('visit'), { tail: js('--jan') }));
    let Q; try { Q = sc.togglePairFindings(await probe(t4, 'togglePairProbe')); } finally { await t4.close(); }
    assert.deepEqual(Q.map((f) => f.msg), [], 'one season at a time');
    ok('item 3: toggle-pair FAILs January and May side by side (' + P[0].msg.slice(0, 90) + '), passes them crossing one at a time');
    // the kit's place page: its brew counter's words come in with its picture
    const tk = await open('assets/pages/place.html');
    let K; try { K = await walk(tk); } finally { await tk.close(); }
    assert.deepEqual(K.map((f) => f.msg), [], 'the kit\'s place page');
    ok('item 3: the kit\'s place page passes fragment-screen');
    for (const [name, want3] of [['r25-opus-kalkhof', ['fragment-screen', 'toggle-pair']], ['r25-opus-tracewell', ['fragment-screen']], ['r25-fable-nordlicht', ['fragment-screen']]]) {
      const dir = r25(name);
      if (!dir) { console.log('skip - item 3: ' + name + ' is not on this machine'); continue; }
      const t = await page(dir);
      try {
        const F = [...await walk(t), ...sc.togglePairFindings(await probe(t, 'togglePairProbe'))];
        for (const c of want3) assert.ok(F.some((f) => f.check === c), name + ': ' + c + ': ' + F.map((f) => f.check + ' ' + f.msg).join(' | '));
        ok('item 3: ' + name + ': ' + F.map((f) => f.check + ' at ' + ((/at ([\d.]+) screens/.exec(f.msg) || [])[1] || f.sel)).join(', '));
      } finally { await t.close(); }
    }
  }
  // ---------------------------------------------------------------- item 4: every photograph graded or FAILing
  if (want(4)) {
    const band = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'photo-band.mjs')).href);
    const study = await import(pathToFileURL(path.join(skill, 'scripts', 'study-checks.mjs')).href);
    // a warm frame with a quarter of blue sky: lightOf reads its cold share; its mean stays warm
    const px = new Uint8Array(48 * 48 * 3);
    for (let i = 0; i < 48 * 48; i++) { const sky = i < 48 * 12; px.set(sky ? [70, 130, 210] : [200, 160, 120], i * 3); }
    const m = band.lightOf(px, 3, 48);
    assert.ok(m.cold >= 0.24 && m.cold <= 0.26, 'a quarter of sky: cold ' + m.cold);
    const warm = { light: 'day', temp: 'warm' }, L = (cold) => ({ lstar: 55, bstar: 8, white: 0, dark: 0, edge: 0, clear: 0, cold });
    assert.deepEqual(band.coldOdd([L(0), L(0), L(0.21), L(0.04), L(0)], warm).map((x) => x.i), [2], 'r25 Kalkhof\'s set: the farmhouse is the odd one out');
    assert.deepEqual(band.coldOdd([L(0), L(0.12), L(0), L(0)], warm), [], 'a blue cloth at 12% (r25 Osteria\'s tagliatelle) stays in');
    assert.deepEqual(band.coldOdd([L(0.47), L(0.53), L(0.27), L(0.18)], warm), [], 'a set of mountain skies (r20 Chasa) stays in');
    assert.deepEqual(band.coldOdd([L(0), L(0.38), L(0)], { light: 'day', temp: 'neutral' }), [], 'a neutral page takes a sky');
    const F = study.bandFindings({ photos: [{ src: 'photo-f90295801-960.webp', sel: 'figure.book__photo', light: L(0.21) }, { src: 'a.webp', light: L(0) }, { src: 'b.webp', light: L(0) }] }, warm);
    assert.ok(F.length === 1 && F[0].check === 'photo-band' && /cold part, 21%/.test(F[0].msg), 'photo-band on the cold one: ' + F.map((f) => f.msg).join(' | '));
    ok('item 4: lightOf reads the cold share (' + m.cold + ' for a quarter of sky), coldOdd and photo-band name a warm set\'s odd one out (' + F[0].msg.slice(0, 120) + '); a blue cloth at 12%, a set of skies and a neutral page pass');
    const dir = r25('r25-opus-kalkhof');
    if (dir) {
      // the grade: r25 Kalkhof's originals graded again as one warm daylight set; the farmhouse is said to be outside
      const { spawnSync } = await import('node:child_process');
      if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0) {
        const site = path.join(work, 'kalkhof-grade'), img = path.join(site, 'assets', 'img');
        fs.mkdirSync(path.join(site, '.taste-skill'), { recursive: true }); fs.mkdirSync(img, { recursive: true });
        fs.writeFileSync(path.join(site, '.taste-skill', 'plan.json'), JSON.stringify({ grade: { id: 'warm', temp: 6, sat: 1, light: 'day' } }));
        const src = path.join(dir, 'assets', 'img'), orig = path.join(src, 'original');
        const cred = JSON.parse(fs.readFileSync(path.join(src, 'credits.json'), 'utf8'));
        const used = new Set(fs.readdirSync(src).filter((n) => /^photo-.*\.webp$/.test(n)));
        for (const n of used) fs.copyFileSync(fs.existsSync(path.join(orig, n)) ? path.join(orig, n) : path.join(src, n), path.join(img, n));
        fs.writeFileSync(path.join(img, 'credits.json'), JSON.stringify({ ...cred, photos: cred.photos.filter((c) => used.has(c.file)) }));
        const r = spawnSync(process.execPath, [path.join(skill, 'scripts', 'photos.mjs'), 'grade', '--out', site], { encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
        // (grade ends 1 while a photograph stays outside: the gate FAILs it)
        assert.ok(r.status === 1 && /still outside the page's one light: f90295801/.test(r.stdout), 'grade ends naming the farmhouse: ' + r.status + ' ' + r.stdout + r.stderr);
        const row = r.stdout.split('\n').find((l) => /f90295801/.test(l)) || '';
        assert.match(row, /OUTSIDE: .*cold part/, 'grade says the farmhouse is outside: ' + r.stdout);
        ok('item 4: photos.mjs grade on r25 Kalkhof\'s originals: ' + row.trim().slice(0, 160));
      } else console.log('skip - item 4: ffmpeg is not on the path');
      const { page } = await browser();
      const t = await page(dir);
      try {
        await t.ev('(' + study.studyLib.toString() + ')([], false)');
        const PG = await t.ev('window.__st.grades()');
        const G = study.bandFindings(PG, study.planBand(path.join(dir, 'index.html')));
        assert.ok(G.some((f) => f.check === 'photo-band' && /f90295801/.test(f.msg)), 'r25 Kalkhof: photo-band on the farmhouse: ' + G.map((f) => f.msg).join(' | '));
        ok('item 4: the r25 Kalkhof page: ' + G[0].msg.slice(0, 200));
      } finally { await t.close(); }
    } else console.log('skip - item 4: the r25 Kalkhof page is not on this machine');
  }
  // ---------------------------------------------------------------- item 5: one action once a screen
  if (want(5)) {
    const { open, page } = await browser();
    const lamp = (extra = '') => kitPage(`<section class="hero" id="hero" style="min-height:100vh;display:grid;align-content:end;padding-bottom:64px"><div class="wrap"><h1>Nordlicht</h1><p>A reading lamp machined from one block of aluminium, in Hamburg.</p><div class="btn-row"><a class="btn btn--primary" href="#order">Order the lamp</a></div></div></section>` + fill('light') + fill('hours') + `<section class="section" id="order"><div class="wrap"><h2>The whole block for 290 euros</h2><p>Raw, black or brass.</p></div></section>`, { type: 'product', navAction: 'Order the lamp', css: extra, tail: '<script type="module" src="assets/system.js"></script>' }).replace('href="#book">Order the lamp', 'href="#order">Order the lamp');
    const t = await open('i5-kit.html', lamp());
    let top, later, W;
    try {
      const st = () => t.ev(`(() => { const b = document.querySelector('header .btn'); const c = getComputedStyle(b); return { twin: b.hasAttribute('data-twin-on'), inert: b.inert, vis: c.visibility, op: +c.opacity }; })()`);
      await sleep(600); top = await st();
      await t.ev('scrollTo(0, innerHeight * 1.6)'); await sleep(900); later = await st();
      await t.ev('scrollTo(0, 0)'); await sleep(600);
      W = sc.twinFindings(await probe(t, 'twinWalk'));
    } finally { await t.close(); }
    assert.ok(top.twin && top.inert && top.vis === 'hidden', 'the header\'s button steps aside over the hero\'s: ' + JSON.stringify(top));
    assert.ok(!later.twin && !later.inert && later.vis === 'visible' && later.op > 0.9, 'and comes back once it has gone: ' + JSON.stringify(later));
    assert.deepEqual(W.map((f) => f.msg), [], 'the kit\'s header and hero');
    const t2 = await open('i5-keep.html', lamp(':is(header, .nav) [data-twin-on] { opacity: 1 !important; visibility: visible !important; }'));
    let W2; try { await t2.ev('document.querySelectorAll("header .btn").forEach((b) => { b.inert = false; })'); W2 = sc.twinFindings(await probe(t2, 'twinWalk')); } finally { await t2.close(); }
    assert.ok(W2.some((f) => f.check === 'twin-action' && /Order the lamp/.test(f.msg) && /the header/.test(f.msg)), 'a header that keeps its button: ' + W2.map((f) => f.msg).join(' | '));
    ok('item 5: the kit\'s header button steps aside over the hero\'s "Order the lamp" and comes back past it; twin-action passes it and WARNs a header that keeps its button (' + W2[0].msg.slice(0, 90) + ')');
    const dir = r25('r25-fable-nordlicht');
    if (dir) {
      const t3 = await page(dir);
      try { const F = sc.twinFindings(await probe(t3, 'twinWalk')); assert.ok(F.some((f) => /Order the lamp/.test(f.msg)), 'r25 Nordlicht: ' + F.map((f) => f.msg).join(' | ')); ok('item 5: the r25 Nordlicht page: ' + F[0].msg.slice(0, 120)); } finally { await t3.close(); }
    } else console.log('skip - item 5: the r25 Nordlicht page is not on this machine');
  }
  // ---------------------------------------------------------------- item 6: the stray white circle
  if (want(6)) {
    const { open, page } = await browser();
    const part = fs.readFileSync(path.join(assets, 'parts', 'nav-action-stays.html'), 'utf8');
    const style = (part.match(/<style data-part>[\s\S]*?<\/style>/) || [''])[0], header = (part.match(/<header class="nav" data-part="nav-action-stays"[\s\S]*?<\/header>/) || [''])[0];
    assert.ok(style && header, 'the part\'s style and header');
    // a light page whose first sections stand on the dark opposite ground (r25 Tracewell), the part's header over them
    const dark = (id) => `<section class="section" id="${id}" style="min-height:900px;background:#26251e;color:#fcfcfc"><div class="wrap"><h2>One command, then it listens</h2><p>Run it on the server that will keep your traces.</p><a class="btn btn--primary" href="#close">Install Tracewell</a></div></section>`;
    const pg = (css = '', sys = true) => kitPage(dark('hero') + dark('install') + dark('network') + fill('pricing'), { type: 'software', head: style + (css ? '<style>' + css + '</style>' : ''), tail: '<script src="assets/parts/nav.js"></script>' + (sys ? '<script type="module" src="assets/system.js"></script>' : '') })
      .replace(/<header class="nav">[\s\S]*?<\/header>/, header.replace(/href="#[^"]*"/g, 'href="#close"'));
    const run = async (file, html) => { const t = await open(file, html); try { return sc.navBlankFindings(await probe(t, 'navBlankWalk')); } finally { await t.close(); } };
    const oldFill = '[data-part="nav-action-stays"] .menu-btn { background: var(--surface) !important; }';
    // (the header as r25's headerGround left it over a dark section: its ground and ink taken, the page's light --surface kept)
    const r25bar = 'header.nav[data-part] { --bg: #26251e; --ink: #fcfcfc; color: #fcfcfc; }';
    const bad = await run('i6-old.html', pg(oldFill + r25bar, false));
    assert.ok(bad.some((f) => f.check === 'nav-blank' && /menu-btn/.test(f.msg)), 'the old fill under a header on a dark section: ' + bad.map((f) => f.msg).join(' | '));
    const kit = await run('i6-kit.html', pg(r25bar, false));
    assert.deepEqual(kit.map((f) => f.msg), [], 'the part as it ships');
    const kit2 = await run('i6-old-sys.html', pg(oldFill, true));
    assert.deepEqual(kit2.map((f) => f.msg), [], 'the old fill with system.js giving the header its own surface');
    ok('item 6: nav-blank FAILs the menu button filled with the page\'s light surface (' + bad[0].msg.slice(0, 110) + '); the part as it ships and the old fill under system.js pass');
    const dir = r25('r25-opus-tracewell');
    if (dir) {
      const t = await page(dir);
      try { const F = sc.navBlankFindings(await probe(t, 'navBlankWalk')); assert.ok(F.some((f) => /menu-btn/.test(f.msg)), 'r25 Tracewell: ' + F.map((f) => f.msg).join(' | ')); ok('item 6: the r25 Tracewell page: ' + F[0].msg.slice(0, 130)); } finally { await t.close(); }
    } else console.log('skip - item 6: the r25 Tracewell page is not on this machine');
  }
  // ---------------------------------------------------------------- item 7: the parts named within reach
  if (want(7)) {
    const { open, page } = await browser();
    // a lamp drawn on a soft grey sweep, 1200 x 800: its shade, stem and foot between x 520 and 700
    const lampSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><defs><radialGradient id="g" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="#eeedea"/><stop offset="1" stop-color="#cfcdc8"/></radialGradient></defs><rect width="1200" height="800" fill="url(#g)"/><path d="M520 150h180l40 90H480z" fill="#8a8c90"/><rect x="600" y="240" width="20" height="420" fill="#9a9ca0"/><ellipse cx="610" cy="680" rx="110" ry="24" fill="#7d7f84"/></svg>`;
    const src = 'data:image/svg+xml,' + encodeURIComponent(lampSvg);
    const view = (labels, css = '') => kitPage(hero + `<section class="section" id="block"><div class="wrap" style="display:grid;grid-template-columns:repeat(12,1fr);gap:24px"><h2 style="grid-column:1/-1">One piece of aluminium carries it all</h2><figure style="grid-column:1/10;margin:0;position:relative"><img src="${src}" alt="The lamp from the side" width="1200" height="800" style="width:100%;height:auto;display:block">${labels.inFigure || ''}</figure>${labels.beside || ''}</div></section>` + fill('order'), { type: 'product', css });
    const names = [['Shade', 22], ['Warm LED, 50,000 hours', 31], ['Stem', 56], ['Foot, with the dimmer', 86]];
    const column = { beside: `<ul class="notes" style="grid-column:10/-1;position:relative;list-style:none;margin:0;padding:0">${names.map(([n, y]) => `<li style="--y:${y}%;position:absolute;left:0;top:var(--y);translate:0 -50%">${n}</li>`).join('')}</ul>` };
    const onParts = { inFigure: `<ul class="notes" style="position:absolute;inset:0;list-style:none;margin:0;padding:0">${names.map(([n, y], i) => `<li style="--x:${[63, 53, 53, 63][i]}%;--y:${y}%;position:absolute;left:var(--x);top:var(--y);translate:0 -50%">${n}</li>`).join('')}</ul>` };
    const lead = '.notes li::before { content: ""; position: absolute; right: calc(100% + 8px); top: 50%; width: 240px; height: 1px; background: currentColor; }';
    const run = async (file, html) => { const t = await open(file, html); try { const X = await probe(t, 'labelReachProbe', String(sc.SCREENS.reach)); return { X, F: sc.labelReachFindings(X) }; } finally { await t.close(); } };
    const bad = await run('i7-column.html', view(column));
    assert.ok(bad.F.some((f) => f.check === 'label-reach') && bad.X.views[0].object.read, 'the column of names beside the lamp: ' + JSON.stringify(bad.X.views[0] || null));
    const o = bad.X.views[0].object;
    assert.ok(o.right - o.left < 400, 'the lamp is read from its contours, not the sweep: ' + JSON.stringify(o));
    const good = await run('i7-on.html', view(onParts));
    assert.deepEqual(good.F.map((f) => f.msg), [], 'the labels on their parts');
    const led = await run('i7-lead.html', view(column, lead));
    assert.deepEqual(led.F.map((f) => f.msg), [], 'the far labels with a leader');
    ok('item 7: label-reach FAILs the column beside the lamp (' + bad.F[0].msg.slice(0, 120) + '); the labels on their parts and the far ones with leaders pass');
    const dir = r25('r25-fable-nordlicht');
    if (dir) {
      const t = await page(dir);
      try { const F = sc.labelReachFindings(await probe(t, 'labelReachProbe', String(sc.SCREENS.reach))); assert.ok(F.some((f) => f.check === 'label-reach' && /nl-plate__notes/.test(f.sel)), 'r25 Nordlicht: ' + F.map((f) => f.msg).join(' | ')); ok('item 7: the r25 Nordlicht page: ' + F[0].msg.slice(0, 140)); } finally { await t.close(); }
    } else console.log('skip - item 7: the r25 Nordlicht page is not on this machine');
  }
  // ---------------------------------------------------------------- item 8: Feld, a headline is a message, one heading, no debug text
  if (want(8)) {
    const { open, page } = await browser();
    const { nameList } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'headline-list.mjs')).href);
    const L = (text, links = 0) => nameList({ text, links }, ['Atelier Feld', 'Osteria Lume']);
    assert.match(L('Waldviertel Graz Linz', 3), /3 links/, 'r25 Feld\'s doors as the h1');
    assert.match(L('Library Kindergarten Music school', 3), /3 links/, 'r24 Feld\'s doors as the h1');
    assert.match(L('Waldviertel Graz Linz'), /capitalised/, 'the same names as plain words');
    for (const t of ['Come hungry at six', 'Stuttgart is behind you', 'Find the span that made it slow', 'Bread from the oven', 'Osteria Lume', 'Nordlicht', 'Timber cut to the old walls']) assert.equal(L(t), '', t);
    // the kit's doors hero: its h1 a claim, the doors under it
    const doors = fs.readFileSync(path.join(assets, 'layout', 'hero-bleed-doors.html'), 'utf8');
    const h1 = (doors.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '';
    assert.ok(h1 && !/<a\b/.test(h1) && nameList({ text: textOnly(h1).trim(), links: 0 }, ['Ofenhaus']) === '', 'the doors hero\'s h1 is a claim: ' + h1);
    assert.match(doors, /<p class="hero__doors">(?:<a [^>]+>[^<]+<\/a>\s*){2,4}<\/p>/, 'the doors stand under the h1 as links');
    ok('item 8: nameList names an h1 of door links or capitalised names alone and passes a claim and the client\'s name; the kit\'s doors hero sets a claim as its h1, the doors under it');
    // the tick-row enquiry section: no count of the ticked rows
    const tick = fs.readFileSync(path.join(assets, 'sections', 'sec-booking-room-rows-tick-and-ask.html'), 'utf8');
    assert.ok(!/ticked:\s*</i.test(tick) && !/counter\(rooms\)/.test(tick) && !/class="chosen"/.test(tick), 'the tick-row section shows no Ticked count');
    const t0 = await open('assets/sections/sec-booking-room-rows-tick-and-ask.html');
    let words; try { words = await t0.ev('document.body.innerText'); } finally { await t0.close(); }
    assert.ok(!/ticked\s*:?\s*\d/i.test(words), 'no "ticked: n" on the section\'s page: ' + (words.match(/.{0,20}ticked.{0,10}/i) || [''])[0]);
    ok('item 8: the tick-row enquiry section shows no "Ticked" count');
    // the thumbnail scene: its statement in one place
    const tk = await open('assets/scenes/thumbnail-becomes-the-stage/demo.html');
    let K; try { K = sc.headingSlideFindings(await probe(tk, 'headingSlideWalk')); } finally { await tk.close(); }
    assert.deepEqual(K.map((f) => f.msg), [], 'the kit\'s thumbnail scene keeps its statement in one place');
    ok('item 8: the thumbnail scene\'s statement stays in one place (heading-slide passes its demo)');
    const dir = r25('r25-opus-feld');
    if (dir) {
      const t = await page(dir);
      try { const F = sc.headingSlideFindings(await probe(t, 'headingSlideWalk')); assert.ok(F.some((f) => /For readers and children/.test(f.msg)), 'r25 Feld: ' + F.map((f) => f.msg).join(' | ')); ok('item 8: the r25 Feld page: ' + F[0].msg.slice(0, 120)); } finally { await t.close(); }
      // copy-headline on the r25 page: the three place names FAIL though the lead names the client
      const { spawnSync } = await import('node:child_process');
      const out = path.join(work, 'feld-check');
      const r = spawnSync(process.execPath, [path.join(skill, 'scripts', 'consistency.mjs'), path.join(dir, 'index.html'), '--quick', '--widths', '1440', '--json', '--no-screens', '--no-study', '--no-finish', '--no-narrow', '--out', out, '--profile', path.join(work, 'chrome-cc')], { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 900000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
      let rep = null; try { rep = JSON.parse(r.stdout); } catch { /* not json */ }
      const all = rep ? (rep.widths || []).flatMap((w) => w.findings || []) : [];
      const ch = all.filter((f) => f.check === 'copy-headline' && f.sev === 'FAIL');
      assert.ok(ch.some((f) => /list of names|row of names/.test(f.msg)), 'r25 Feld copy-headline: ' + (rep ? ch.map((f) => f.msg).join(' | ') || all.map((f) => f.check).join(',') : (r.stdout + r.stderr).slice(-1500)));
      ok('item 8: consistency.mjs on the r25 Feld page: ' + ch.find((f) => /names/.test(f.msg)).msg.slice(0, 140));
    } else console.log('skip - item 8: the r25 Feld page is not on this machine');
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  for (const s of servers) { try { s.close(); } catch {} }
}
if (failed) { console.error(failed); process.exitCode = 1; }
else console.log('clean9-c: all passed');

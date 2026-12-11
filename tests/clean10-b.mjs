#!/usr/bin/env node
// clean10-b (clean-10 Part B, 10 Dec, from round 26): the finish that slipped. Each item's fault on a fixture (and on the
// r26 page, read from E:\tasteskill-test-255 when it is there) FAILs, the fixed case passes.
//   item 1  a soft photograph is never wide: photo-soft FAILs the library's soft long table (m61911937) shown across the
//           full width (r26 Osteria f10-11, #private) and passes it at half the width and a sharp frame at full width;
//           photos.mjs fetch refuses the soft frame with --big or --hero and prints SOFT and data-soft without them
//   item 2  a window's words read: ui-text FAILs a window's rows dimmed to 2.2:1 while they wait for their beat (r26
//           Tracewell's trail, #4e4e4c on #141414), an axis label at 11px and a window shown at 0.8 whose 13px text is
//           drawn at 10.4px, and the r26 Tracewell page; the same window with its waiting rows in a grey that reads
//           (bars dimmed, words at 4.5:1) passes, and so does the kit's fragment gallery (its quiet tier --u-soft now the
//           muted ink, the diff's changed figures in the ink, its gutter at 12px)
//   item 3  panels never collide: picture-overlap FAILs two sections' windows 12px apart, one above the other (r26
//           Tracewell f8: the trail's last window over the span window of a padless bleed section), a window over another
//           in one section and a window over a photograph, and the r26 Tracewell page; the same windows with the section's
//           padding between them, two windows in a collage, and a popover laid on its window in one holder pass; the
//           kit's held stage fades a window state out before the next comes in (architecture.css: 240ms, then 240ms)
//   item 4  the name under the object: hero-letter FAILs (no longer WARNs) a letter that loses more than a third of its
//           ink, read on the glyph's own inked points (the face's width and the word's scale kept: r26 Nordlicht's Archivo at
//           125%) against what is drawn (a live 3D piece drawn again and read at once): the r26 Nordlicht page FAILs at 390,
//           its post over the N; the same page with the kit's heroes-b.js keeps every letter under a quarter at 1440 and 390
//           (the post moved to the gap after the N), and the kit's giant-word-behind demo passes at both widths
//   item 5  a headline over a busy picture: hero-busy FAILs a hero headline over stripes of light and dark (100 L*) and a
//           72px statement over them further down, and the r25 Feld page (its hero over the facade, its statement over
//           the blue van); the same headline over a calm picture, over the stripes under a scrim that calms them, and a
//           32px heading over them (not a headline) pass, and so does the r26 Osteria hero (its headline on the dark ceiling)
//   item 6  every named project gets its picture: namedItems reads r26 Feld's three buildings from its brief (and a
//           list of rooms, never a menu or a concert programme); named-pictures FAILs one picture for three named
//           buildings, a stamp beside a large one, and the r26 Feld (two never pictured) and r25 Feld (a stamp beside a
//           bleed) pages, and passes three pictures of one size; photos.mjs search reads a project whole ("music school
//           building") and leaves out a file whose title names only a material ("Brick wall - Arlington, MA - 01")
//   item 7  this suite, with clean9-c, clean8-b, clean6-b, clean6-c item 2, photos-pick, photos-search, photo-grade,
//           hero-match, forty-pass, study-gate, finish-rules and architecture; the kit's 28 pages with windows, its 49
//           photo heroes and its 49 scene demos walked clean by the slips probes (through-the-openings' veil added)
//   TASTE_SKILL_TMP=<dir> node tests/clean10-b.mjs [--only 1,2,...]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import http from 'node:http';
import { createStaticServer, staticHandler, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const assets = path.join(skill, 'assets');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean10b-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const R26 = process.env.R26_PAGES || 'E:/tasteskill-test-255';
const r26 = (name) => { const d = path.join(R26, name); return fs.existsSync(path.join(d, 'index.html')) ? d : null; };
const sl = await import(pathToFileURL(path.join(skill, 'scripts', 'slip-checks.mjs')).href);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// one Chrome told it is Chrome (the kit's motion runs, as in the gate's live tab); a site folder whose assets are the
// skill's own (a junction), and the r26 pages served read-only from their own folders
let chrome = null;
const servers = [];
const serve = async (dir) => { const s = createStaticServer(dir, { page: path.join(dir, 'index.html') }); const port = await listenLocal(s, 5740 + servers.length * 5, 5744 + servers.length * 5); servers.push(s); return port; };
const browser = async () => {
  if (chrome) return chrome;
  const site = path.join(work, 'site');
  fs.mkdirSync(path.join(site, 'img'), { recursive: true });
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
    await S('Page.navigate', { url });
    const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; i < 150; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await ev('(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch {} document.documentElement.style.scrollBehavior = "auto"; await new Promise((r) => setTimeout(r, 1500)); return 1; })()');
    return { ev, send: S, close: () => b.call('Target.closeTarget', { targetId }) };
  };
  const open = (file, html, o) => { if (html) fs.writeFileSync(path.join(site, file), html); return tab('http://127.0.0.1:' + port + '/' + file, o); };
  const page = async (dir, o) => tab('http://127.0.0.1:' + (await serve(dir)) + '/index.html', o);
  chrome = { b, open, page, site };
  return chrome;
};
// the slip walk in a page, and its findings
const ARG = JSON.stringify({ ...sl.SLIPS, window: sl.WINDOW });
const walk = async (t) => t.ev('(' + sl.slipWalk.toString() + ')(' + ARG + ')');
const slips = (X) => [...sl.photoSoftFindings(X), ...(sl.uiTextFindings ? sl.uiTextFindings(X) : []), ...(sl.windowOverlapFindings ? sl.windowOverlapFindings(X) : [])];
const checks = (F) => F.map((f) => f.check);

// a kit page: the palette of r26 Osteria (cream, moss green), system.css, the sections given
const kitPage = (body, o = {}) => `<!doctype html><html lang="en" data-type="${o.type || 'place'}"${o.attrs || ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>fixture</title>
<style>:root {
  --p-bg: #f5f2ee; --p-surface: #e1deda; --p-ink: #2a2a26; --p-muted: #454545;
  --p-accent: #4f6238; --p-accent-ink: #ffffff; --p-action: #4f6238; --p-action-ink: #ffffff;
  --p-inv-bg: #2a2a26; --p-inv-surface: #3d3d39; --p-inv-ink: #f5f2ee; --p-inv-muted: #d4d4d4;
  --p-inv-accent: #f5f2ee; --p-inv-accent-ink: #111111; --p-inv-action: #f5f2ee; --p-inv-action-ink: #111111;
  --font-display: system-ui, sans-serif; --font-text: system-ui, sans-serif; } ${o.css || ''}</style>
<link rel="stylesheet" href="assets/system.css">${o.head || ''}</head><body>
<header class="nav"><div class="wrap nav__inner" style="display:flex;justify-content:space-between;align-items:center;height:72px"><a class="nav__logo" href="#top">${o.name || 'Osteria Lume'}</a><a class="btn btn--primary" href="#book">${o.navAction || 'Book a table'}</a></div></header>
<main id="top">${body}</main><footer class="footer"><div class="wrap"><p>Leipzig-Plagwitz</p></div></footer>${o.tail || ''}</body></html>`;
const fill = (id, h = 900, words = 'The room seats forty') => `<section class="section" id="${id}" style="min-height:${h}px"><div class="wrap"><h2>${words}</h2><p>Long tables, low light, one cook at the pass and the pasta made by hand each afternoon.</p></div></section>`;
// a library frame copied into the fixture as photos.mjs fetch names it
const libPhoto = (id, w = 1200) => { const to = path.join(work, 'site', 'img', `photo-${id}-${w}.webp`); if (!fs.existsSync(to)) fs.copyFileSync(path.join(assets, 'photos', 'img', `${id}-${w}.webp`), to); return `img/photo-${id}-${w}.webp`; };

let failed = null;
try {
  // ---------------------------------------------------------------- item 1: a soft photograph is never wide
  if (want(1)) {
    const { open, page } = await browser();
    assert.equal(sl.photoId('assets/img/photo-m61911937-1200.webp'), 'm61911937');
    assert.equal(sl.photoId('photo-f62287473-960.webp?x'), 'f62287473');
    assert.equal(sl.photoId('photo-m61755721-780x975.webp'), 'm61755721');
    assert.equal(sl.photoId('photo-d183.webp'), 'd183');
    assert.equal(sl.photoId('hero.webp'), '');
    assert.ok(sl.softLibrary().has('m61911937'), 'the library marks the long table soft');
    const soft = libPhoto('m61911937'), sharp = libPhoto('m61755721');
    const band = (src, width) => `<section class="section" id="private" data-bleed><figure style="margin:0 auto;width:${width}"><img src="${src}" alt="A long dinner table set with rows of glasses and candles" width="1200" height="800" style="display:block;width:100%;height:auto"></figure><div class="wrap"><h2>Bring thirteen friends</h2></div></section>`;
    const run = async (file, html) => { const t = await open(file, html); try { const X = await walk(t); return { X, F: slips(X).filter((f) => f.check === 'photo-soft') }; } finally { await t.close(); } };
    const bad = await run('i1-wide.html', kitPage(fill('room') + band(soft, '100%') + fill('book')));
    assert.deepEqual(checks(bad.F), ['photo-soft'], 'the soft table across the full width: ' + JSON.stringify(bad.X.wide));
    assert.match(bad.F[0].msg, /m61911937.*100%/);
    const half = await run('i1-half.html', kitPage(fill('room') + band(soft, '50%') + fill('book')));
    assert.deepEqual(half.F.map((f) => f.msg), [], 'the soft table at half the width');
    const crisp = await run('i1-sharp.html', kitPage(fill('room') + band(sharp, '100%') + fill('book')));
    assert.deepEqual(crisp.F.map((f) => f.msg), [], 'a sharp frame at full width');
    ok('item 1: photo-soft FAILs the soft long table at 100% of the width, passes it at half the width and a sharp frame at full width');
    const dir = r26('r26-fable-osteria-lume');
    if (dir) {
      const t = await page(dir);
      try { const F = slips(await walk(t)).filter((f) => f.check === 'photo-soft'); assert.ok(F.some((f) => /m61911937/.test(f.msg) && /#private/.test(f.sel)), 'r26 Osteria: ' + F.map((f) => f.msg).join(' | ')); ok('item 1: the r26 Osteria page: ' + F[0].msg.slice(0, 110)); }
      finally { await t.close(); }
    } else console.log('skip - item 1: the r26 Osteria page is not on this machine');
    // the picker: fetch refuses the soft frame for a wide place and marks it otherwise
    const out = path.join(work, 'fetch-out');
    const fetch = (...a) => spawnSync(process.execPath, [path.join(skill, 'scripts', 'photos.mjs'), 'fetch', 'm61911937', '--out', out, ...a], { encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    const big = fetch('--big', 'm61911937');
    assert.equal(big.status, 1, big.stdout + big.stderr);
    assert.match(big.stdout, /m61911937: refused, marked soft.*--big/);
    const hero = fetch('--hero', 'm61911937');
    assert.match(hero.stdout, /m61911937: refused, marked soft.*--hero/);
    const row = fetch();
    assert.equal(row.status, 0, row.stdout + row.stderr);
    assert.match(row.stdout, /SOFT: out of focus at full size/);
    assert.match(row.stdout, /data-source="library-057" data-subject="room" data-soft/);
    const list = spawnSync(process.execPath, [path.join(skill, 'scripts', 'photos.mjs'), 'list', '--trade', 'bar'], { encoding: 'utf8' });
    assert.match(list.stdout, /m61911937.*soft: never dealt, under 60% of the width at most/);
    ok('item 1: photos.mjs fetch refuses the soft frame with --big and --hero, saves it for a row with SOFT and data-soft; list marks it');
  }
  // ---------------------------------------------------------------- item 2: a window's words read
  if (want(2)) {
    const { open, page } = await browser();
    // r26 Tracewell's held window: a trace with its waiting rows dimmed, an axis under it
    const rows = [['gateway', '12 ms'], ['checkout', '42 ms'], ['orders', '1.42 s'], ['postgres', '410 ms']];
    const win = (o = {}) => `<div class="tw" data-ui aria-hidden="true" style="background:#141414;color:#ededea;border-radius:12px;padding:24px;width:640px;font:13px/1.4 system-ui;${o.scale ? 'transform:scale(' + o.scale + ');transform-origin:0 0' : ''}">
      <p style="margin:0 0 12px;font-weight:600">POST /checkout <span style="color:#9a9a95">2.01 s</span></p>
      ${rows.map(([n, t], i) => `<div style="display:grid;grid-template-columns:140px 1fr 80px;gap:12px;padding:8px 0;${i >= 2 ? 'color:' + (o.dim || '#ededea') : ''}"><b style="font-weight:500">${n}</b><i style="display:block;height:10px;border-radius:2px;background:${i >= 2 && o.barDim ? '#2a2a28' : '#c9d4b8'}"></i><span>${t}</span></div>`).join('')}
      <div style="display:flex;justify-content:space-between;color:#9a9a95;font-size:${o.axis || 12}px"><span>0</span><span>1.0 s</span><span>2.0 s</span></div></div>`;
    const sec = (inner) => `<section class="section" id="trail" style="background:#1c1c1c;min-height:900px"><div class="wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center"><div><h2 style="color:#f2f2ef">Follow one slow request</h2><p style="color:#c5c5c5">Gateway, checkout, inventory and payments: 180 ms between them.</p></div>${inner}</div></section>`;
    const run = async (file, inner) => { const t = await open(file, kitPage(fill('top') + sec(inner) + fill('pricing'), { type: 'software', name: 'Tracewell', navAction: 'Install' })); try { const X = await walk(t); return { X, F: slips(X).filter((f) => f.check === 'ui-text') }; } finally { await t.close(); } };
    const dim = await run('i2-dim.html', win({ dim: '#4e4e4c' }));
    assert.equal(dim.F.length, 1, dim.F.map((f) => f.msg).join(' | '));
    assert.match(dim.F[0].msg, /under 4\.5:1.*"orders" #4e4e4c on #141414 2\.2\d:1/);
    const axis = await run('i2-axis.html', win({ axis: 11 }));
    assert.match(axis.F.map((f) => f.msg).join(' | '), /3 lines of text in the window .* drawn under 12px at 1440 \(11px: "0", "1\.0 s", "2\.0 s"\)/);
    const small = await run('i2-scaled.html', win({ scale: 0.8 }));
    assert.match(small.F.map((f) => f.msg).join(' | '), /drawn under 12px at 1440 \(9\.6px, 10\.4px/);
    const good = await run('i2-good.html', win({ dim: '#9a9a95', barDim: true }));
    assert.deepEqual(good.F.map((f) => f.msg), [], 'the waiting rows in a grey that reads, their bars dimmed');
    ok('item 2: ui-text FAILs the waiting rows at 2.2:1, an 11px axis and a window shown at 0.8 (13px drawn at 10.4px); the rows in a grey that reads (6.5:1) with their bars dimmed pass');
    const gallery = await open('assets/ui/index.html');
    try { const F = slips(await walk(gallery)).filter((f) => f.check === 'ui-text'); assert.deepEqual(F.map((f) => f.msg), [], 'the kit\'s fragment gallery'); }
    finally { await gallery.close(); }
    ok('item 2: the kit\'s fragment gallery (assets/ui/index.html, 20 windows) passes ui-text');
    const dir = r26('r26-opus-tracewell');
    if (dir) {
      const t = await page(dir);
      try { const F = slips(await walk(t)).filter((f) => f.check === 'ui-text'); assert.ok(F.some((f) => /#trail/.test(f.sel) && /2\.2\d:1/.test(f.msg)), 'r26 Tracewell: ' + F.map((f) => f.msg).join(' | ')); ok('item 2: the r26 Tracewell page: ' + F[0].msg.slice(0, 150)); }
      finally { await t.close(); }
    } else console.log('skip - item 2: the r26 Tracewell page is not on this machine');
  }
  // ---------------------------------------------------------------- item 3: panels never collide
  if (want(3)) {
    const { open, page } = await browser();
    const W = (label, css = '') => `<div class="tw" data-ui aria-hidden="true" style="background:#141414;color:#ededea;border-radius:12px;padding:24px;height:360px;font:14px/1.5 system-ui;${css}"><p style="margin:0">${label}</p><p style="margin:8px 0 0;color:#b9b9b5">orders · queue wait 1.42 s</p></div>`;
    const sec = (id, inner, pad) => `<section class="section" id="${id}" style="padding-block:${pad}"><div class="wrap">${inner}</div></section>`;
    const run = async (file, body) => { const t = await open(file, kitPage(fill('top') + body + fill('pricing'), { type: 'software', name: 'Tracewell', navAction: 'Install' })); try { const X = await walk(t); return { X, F: slips(X).filter((f) => f.check === 'picture-overlap') }; } finally { await t.close(); } };
    // r26 Tracewell f8: the held stage's last window ends at its section's foot, the span window starts at the next one's top
    const near = await run('i3-near.html', sec('trail', W('The time went to the queue'), '96px 0') + sec('span', W('orders · queue wait'), '12px 96px'));
    assert.equal(near.F.length, 1, near.F.map((f) => f.msg).join(' | '));
    assert.match(near.F[0].msg, /#trail div\.tw and the window #span div\.tw 12px apart, one above the other/);
    const air = await run('i3-air.html', sec('trail', W('The time went to the queue'), '96px') + sec('span', W('orders · queue wait'), '96px'));
    assert.deepEqual(air.F.map((f) => f.msg), [], 'the section\'s padding between the two windows');
    const over = await run('i3-over.html', sec('trail', W('POST /checkout') + W('orders', 'margin:-200px 0 0 240px;position:relative'), '96px'));
    assert.match(over.F.map((f) => f.msg).join(' | '), /#trail div\.tw and the window #trail div\.tw over each other/);
    const lap = await run('i3-collage.html', sec('trail', `<div class="ly-collage">${W('POST /checkout')}${W('orders', 'margin:-200px 0 0 240px;position:relative')}</div>`, '96px'));
    assert.deepEqual(lap.F.map((f) => f.msg), [], 'two windows in a collage');
    const pic = libPhoto('m61755721');
    const onPhoto = await run('i3-photo.html', sec('trail', `<img src="${pic}" alt="A long table" width="1200" height="800" style="display:block;width:100%;height:auto">` + W('orders', 'margin:-300px 120px 0;position:relative'), '96px'));
    assert.match(onPhoto.F.map((f) => f.msg).join(' | '), /#trail div\.tw and the photograph #trail img over each other/);
    const pop = await run('i3-popover.html', sec('trail', `<div style="position:relative;width:640px">${W('POST /checkout')}<div class="ui-menu" data-ui style="position:absolute;left:300px;top:200px;width:300px;height:180px;background:#232323;color:#ededea;border-radius:10px;padding:12px;font:14px system-ui">Open the queue span</div></div>`, '96px'));
    assert.deepEqual(pop.F.map((f) => f.msg), [], 'a popover laid on its window in one holder');
    ok('item 3: picture-overlap FAILs two sections\' windows 12px apart, a window over a window and a window over a photograph; the section\'s padding between them, a collage and a popover on its window pass');
    // the kit's held stage: a window state fades out before the next comes in
    const stage = await open('i3-stage.html', `<!doctype html><html lang="en" data-type="software" data-architecture="sticky-spine"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>stage</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/architecture/architecture.css"></head><body><main id="top">${fill('top')}
<section class="ar-spine" id="trail" data-ar-track data-ar-steps><div class="wrap"><div class="ar-stage"><div class="ar-stage__frame"><div class="ar-cam ar-plate">${W('The waterfall')}</div><figure class="ar-plate" data-ar-state="1">${W('The queue')}</figure><figure class="ar-plate" data-ar-state="2"><img src="${pic}" alt="A long table" width="1200" height="800"></figure></div></div>
<div class="ar-spine__steps"><article class="ar-step" data-ar-step="0"><h2>Follow one slow request</h2><p>Gateway and checkout.</p></article><article class="ar-step" data-ar-step="1"><h3>The queue: 1.42 s</h3><p>It waited.</p></article><article class="ar-step" data-ar-step="2"><h3>The room</h3><p>A photograph.</p></article></div></div></section>${fill('pricing')}</main><script defer src="assets/architecture/architecture.js"></script></body></html>`);
    try {
      const T = await stage.ev(`(() => { const st = (el) => { const c = getComputedStyle(el); return c.transitionDuration + ' ' + c.transitionDelay; }; const win = document.querySelector('[data-ar-state="1"]'), photo = document.querySelector('[data-ar-state="2"]'); const off = st(win); win.classList.add('is-on'); const on = st(win); photo.classList.add('is-on'); return { ar: document.documentElement.classList.contains('ar-on'), off, on, photo: st(photo) }; })()`);
      assert.ok(T.ar, 'the stage is held (ar-on)');
      assert.match(T.off, /^0\.24s 0s$/, 'a window state leaves at once in 240ms: ' + T.off);
      assert.match(T.on, /^0\.24s 0\.24s$/, 'the next window state comes in after it: ' + T.on);
      assert.match(T.photo, /^0\.4s 0s$/, 'a photograph state still crosses over in 400ms: ' + T.photo);
    } finally { await stage.close(); }
    ok('item 3: the kit\'s held stage fades a window state out in 240ms before the next one comes in 240ms later; a photograph state still crosses over');
    const dir = r26('r26-opus-tracewell');
    if (dir) {
      const t = await page(dir);
      try { const F = slips(await walk(t)).filter((f) => f.check === 'picture-overlap'); assert.ok(F.some((f) => /#trail/.test(f.msg) && /#span/.test(f.msg) && /12px apart/.test(f.msg)), 'r26 Tracewell: ' + F.map((f) => f.msg).join(' | ')); ok('item 3: the r26 Tracewell page: ' + F[0].msg.slice(0, 140)); }
      finally { await t.close(); }
    } else console.log('skip - item 3: the r26 Tracewell page is not on this machine');
  }
  // ---------------------------------------------------------------- item 4: the name under the object
  if (want(4)) {
    const { b } = await browser();
    const src = fs.readFileSync(path.join(assets, 'layout', 'layout-check.js'), 'utf8');
    // the r26 page as built, and as the kit's heroes-b.js places its lamp now (the page served with that one file the kit's)
    const servePage = async (dir, over = {}) => {
      // (a file the kit has changed since the page was built is laid over a copy of the page, so the test serves it
      // through scripts/lib/serve.mjs like every other local server: security-static)
      let root = dir;
      if (Object.keys(over).length) {
        root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'c10b-page-'));
        fs.cpSync(dir, root, { recursive: true, filter: (f) => !/[\/]\.taste-skill([\/]|$)/.test(f) });
        for (const [url, file] of Object.entries(over)) { const to = path.join(root, ...url.split('/').filter(Boolean)); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(file, to); }
      }
      const s = createStaticServer(root, { page: path.join(root, 'index.html') });
      const port = await listenLocal(s, 5740 + servers.length * 5, 5744 + servers.length * 5); servers.push(s); return port;
    };
    const ua = String((await b.call('Browser.getVersion', {})).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
    const look = async (url, w, h) => {
      const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
      const S = (m, p = {}) => b.call(m, p, sessionId, 600000);
      try {
        await S('Page.enable'); await S('Runtime.enable'); await S('Emulation.setUserAgentOverride', { userAgent: ua });
        await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
        await S('Page.navigate', { url });
        const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
        for (let i = 0; i < 150; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
        await ev('(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch {} await new Promise((r) => setTimeout(r, 3500)); return 1; })()');
        return await ev(src + `;(() => { const hero = document.querySelector('main .hero'), o = document.querySelector('.hb-giant__obj'); const L = window.lyRules.heroLetters(hero); const F = window.lyCheck().findings.filter((f) => f.rule === 'hero-letter'); return { place: o && o.dataset.hbPlace, dx: o && o.style.getPropertyValue('--hb-obj-dx'), letter: L, F: F.map((f) => ({ sev: f.sev || 'FAIL', detail: f.detail })) }; })()`);
      } finally { await b.call('Target.closeTarget', { targetId }); }
    };
    const dir = r26('r26-fable-nordlicht');
    if (dir) {
      const asBuilt = await servePage(dir), placed = await servePage(dir, { '/assets/layout/heroes-b.js': path.join(assets, 'layout', 'heroes-b.js') });
      const phone = await look(`http://127.0.0.1:${asBuilt}/index.html`, 390, 844);
      assert.equal(phone.F.length, 1, JSON.stringify(phone));
      assert.equal(phone.F[0].sev, 'FAIL', 'hero-letter FAILs now');
      assert.match(phone.F[0].detail, /covers (3[4-9]|[4-9]\d)% of the "N" in "Nordlicht" at 390px/);
      const desk = await look(`http://127.0.0.1:${asBuilt}/index.html`, 1440, 900);
      ok(`item 4: the r26 Nordlicht page: hero-letter FAILs at 390 (${phone.F[0].detail.slice(0, 70)}...); at 1440 its post hides ${desk.letter ? Math.round(desk.letter.share * 100) + '% of the "' + desk.letter.ch + '"' : 'no letter'}`);
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const r = await look(`http://127.0.0.1:${placed}/index.html`, w, h);
        assert.deepEqual(r.F, [], `the kit's heroes-b.js at ${w}: ` + JSON.stringify(r));
        assert.ok(!r.letter || r.letter.share <= 0.26, `every letter keeps three quarters at ${w}: ` + JSON.stringify(r));
        ok(`item 4: the same page with the kit's heroes-b.js at ${w}: ${r.place} by ${r.dx}, the most hidden letter ${r.letter ? Math.round(r.letter.share * 100) + '% (' + r.letter.ch + ')' : 'none'}`);
      }
    } else console.log('skip - item 4: the r26 Nordlicht page is not on this machine');
    const kitPort = await serve(assets);
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const r = await look(`http://127.0.0.1:${kitPort}/layout/hero-giant-word-behind.html`, w, h);
      assert.deepEqual(r.F, [], `the kit's giant-word-behind demo at ${w}: ` + JSON.stringify(r));
    }
    ok('item 4: the kit\'s giant-word-behind demo passes hero-letter at 1440 and 390');
  }
  // ---------------------------------------------------------------- item 5: a headline over a busy picture
  if (want(5)) {
    const { open, page } = await browser();
    const busyRows = async (t) => {
      const out = [];
      for (let k = 0, y = 0; k < 40; k++) {
        const A = await t.ev('(' + sl.headlinesAt.toString() + ')(' + y + ')');
        if (A.heads.length) { const { data } = await t.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 }); out.push(...await t.ev('(' + sl.groundUnder.toString() + ')(' + JSON.stringify(data) + ', ' + JSON.stringify(A.heads) + ')')); }
        if (A.y >= A.max) break;
        y = Math.round((k + 1) * 900 * 0.5);
      }
      return out;
    };
    const svg = (body) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900">${body}</svg>`);
    const stripes = svg('<rect width="1440" height="900" fill="#f4f1ea"/>' + Array.from({ length: 120 }, (_, i) => `<rect x="${i * 12}" width="6" height="900" fill="#151515"/>`).join(''));
    const calm = svg('<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23201c"/><stop offset="1" stop-color="#3a342c"/></linearGradient></defs><rect width="1440" height="900" fill="url(#g)"/>');
    const heroOn = (pic, scrim = '') => `<section class="hero" id="hero" style="position:relative;min-height:100vh;display:grid;place-items:center;overflow:hidden"><img src="${pic}" alt="The room" width="1440" height="900" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">${scrim}<div class="wrap" style="position:relative;text-align:center"><h1 style="color:#fff;font-size:72px;margin:0">Come hungry at six</h1></div></section>`;
    const statement = (pic, px) => `<section class="section" id="room" style="position:relative;min-height:100vh;display:grid;place-items:center;overflow:hidden"><img src="${pic}" alt="The long table" width="1440" height="900" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><div class="wrap" style="position:relative"><h2 style="color:#fff;font-size:${px}px;margin:0">Forty of you fit in here</h2></div></section>`;
    const run = async (file, body) => { const t = await open(file, kitPage(body + fill('book'))); try { const rows = await busyRows(t); return { rows, F: sl.heroBusyFindings(rows) }; } finally { await t.close(); } };
    const bad = await run('i5-busy.html', heroOn(stripes) + fill('menu') + statement(stripes, 72));
    assert.deepEqual(bad.F.map((f) => f.sel).sort(), ['#hero h1', '#room h2'], JSON.stringify(bad.rows));
    assert.match(bad.F.find((f) => /hero/.test(f.sel)).msg, /spans ([89]\d|100) L\*/);
    const good = await run('i5-calm.html', heroOn(calm) + fill('menu') + statement(stripes, 32));
    assert.deepEqual(good.F.map((f) => f.msg), [], 'a calm hero, and a 32px heading is no headline');
    const scr = await run('i5-scrim.html', heroOn(stripes, '<div style="position:absolute;inset:0;background:rgba(20,18,16,.93)"></div>'));
    assert.deepEqual(scr.F.map((f) => f.msg), [], 'a scrim that calms the stripes: ' + JSON.stringify(scr.rows));
    assert.ok(scr.rows.some((r) => r.scrim), 'the scrim is seen');
    ok(`item 5: hero-busy FAILs a hero headline and a 72px statement over stripes (${bad.rows[0].spread} L*, ${bad.rows[0].detail}), passes them on a calm picture, under a scrim that calms the stripes (${scr.rows[0].spread} L*) and a 32px heading`);
    for (const [name, want2, label] of [['r25-opus-feld', /#hero|#buildings/, 'FAIL'], ['r26-fable-osteria-lume', null, 'pass']]) {
      const dir = r26(name);
      if (!dir) { console.log('skip - item 5: ' + name + ' is not on this machine'); continue; }
      const t = await page(dir);
      try {
        const rows = await busyRows(t), F = sl.heroBusyFindings(rows);
        if (want2) { assert.ok(F.some((f) => /#hero/.test(f.sel)) && F.some((f) => /#buildings/.test(f.sel)), name + ': ' + JSON.stringify(rows)); ok('item 5: ' + name + ' FAILs: ' + F.map((f) => f.msg.slice(0, 90)).join(' | ')); }
        else { assert.deepEqual(F.map((f) => f.msg), [], name); ok(`item 5: ${name} passes: its hero headline stands on ${rows[0] ? rows[0].spread + ' L*, ' + rows[0].detail : 'no picture'}`); }
      } finally { await t.close(); }
    }
  }
  // ---------------------------------------------------------------- item 6: every named project gets its picture
  if (want(6)) {
    const { open, page } = await browser();
    const { namedItems } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'named-items.mjs')).href);
    const brief = 'Website for Atelier Feld, a four-person architecture studio in Vienna. We design and convert small public buildings in timber and reused brick: a village library in the Waldviertel, a timber kindergarten in Graz, a former brewery turned music school in Linz. Eleven competition wins since 2011.';
    const items = namedItems(brief);
    assert.deepEqual(items.map((it) => it.keys), [['library', 'waldviertel'], ['kindergarten', 'graz'], ['brewery', 'music school', 'school', 'linz']]);
    assert.deepEqual(namedItems('Eight rooms: the Barn Room, the Hay Loft and the Old Stable.').map((it) => it.keys), [['barn room'], ['hay loft', 'loft'], ['stable']]);
    assert.deepEqual(namedItems('A short menu (this week: tagliatelle with ragu 16 euros, ravioli 15, tiramisu 8).'), []);
    assert.deepEqual(namedItems('Our programme: the Lea Brun Trio, a night of Steve Reich, a Schubert quintet.'), []);
    ok('item 6: namedItems reads the three buildings of r26 Feld\'s brief and a list of rooms, never a menu or a programme');
    const pic = libPhoto('m61755721');
    const card = (name, place, w) => `<figure style="margin:0;width:${w}"><img src="${pic}" alt="The ${name} from the street" width="1200" height="800" style="display:block;width:100%;height:auto"><figcaption>${name}, ${place}</figcaption></figure>`;
    const row = (cards) => `<section class="section" id="work"><div class="wrap"><h2>Open to readers, children and musicians</h2><div style="display:flex;gap:24px;align-items:flex-start">${cards}</div></div></section>`;
    const index = `<section class="section" id="index"><div class="wrap"><ul><li>Village library, Waldviertel</li><li>Kindergarten in timber, Graz</li><li>Music school in a former brewery, Linz</li></ul></div></section>`;
    const run = async (file, body) => { const t = await open(file, kitPage(fill('top') + body + fill('contact'), { type: 'service', name: 'Atelier Feld' })); try { const X = await t.ev('(' + sl.namedPicturesProbe.toString() + ')(' + JSON.stringify(items) + ', ' + JSON.stringify(sl.WINDOW) + ')'); return { X, F: sl.namedPictureFindings(X, items) }; } finally { await t.close(); } };
    const one = await run('i6-one.html', index + row(card('Music school in a former brewery', 'Linz', '40%')));
    assert.equal(one.F.length, 1, JSON.stringify(one));
    assert.match(one.F[0].msg, /2 never get a picture of their own: "village library in the Waldviertel", "timber kindergarten in Graz"/);
    const jump = await run('i6-jump.html', index + row(card('Village library', 'Waldviertel', '12%') + card('Kindergarten in timber', 'Graz', '60%') + card('Music school in a former brewery', 'Linz', '25%')));
    assert.match(jump.F.map((f) => f.msg).join(' | '), /not one size: "timber kindergarten in Graz" at \d+ x \d+px beside "village library in the Waldviertel"/);
    const even = await run('i6-even.html', index + row(card('Village library', 'Waldviertel', '32%') + card('Kindergarten in timber', 'Graz', '32%') + card('Music school in a former brewery', 'Linz', '32%')));
    assert.deepEqual(even.F.map((f) => f.msg), [], 'three pictures of one size');
    ok('item 6: named-pictures FAILs one picture for three named buildings and a stamp beside a large one, passes three of one size');
    for (const [name, re] of [['r26-opus-feld', /2 never get a picture/], ['r25-opus-feld', /not one size/]]) {
      const dir = r26(name);
      if (!dir) { console.log('skip - item 6: ' + name + ' is not on this machine'); continue; }
      const t = await page(dir);
      try { const X = await t.ev('(' + sl.namedPicturesProbe.toString() + ')(' + JSON.stringify(items) + ', ' + JSON.stringify(sl.WINDOW) + ')'), F = sl.namedPictureFindings(X, items); assert.ok(F.some((f) => re.test(f.msg)), name + ': ' + JSON.stringify(X)); ok('item 6: ' + name + ': ' + F.map((f) => f.msg.slice(0, 120)).join(' | ')); }
      finally { await t.close(); }
    }
    // the search: a project whole, never a material standing in for it (no network: the helpers search uses)
    const ph = await import(pathToFileURL(path.join(skill, 'scripts', 'photos.mjs')).href);
    assert.equal(ph.wholeQuery('music school'), 'music school building');
    assert.equal(ph.wholeQuery('library interior'), 'library interior');
    assert.ok(ph.partOnly('Brick wall - Arlington, MA - 01'), 'a brick wall is a material');
    assert.ok(!ph.partOnly('Old brewery building in Linz') && !ph.partOnly('Kindergarten Graz') && !ph.partOnly('Timber facade of a school'), 'a building is whole');
    ok('item 6: photos.mjs search reads "music school" as "music school building" and leaves out "Brick wall - Arlington, MA - 01"');
  }
} catch (e) {
  failed = e;
} finally {
  if (chrome) await chrome.b.close().catch(() => {});
  for (const s of servers) s.close();
  try { fs.rmSync(work, { recursive: true, force: true }); } catch { /* left for the OS */ }
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean10-b: all ok');

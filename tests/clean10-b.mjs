#!/usr/bin/env node
// clean10-b (clean-10 Part B, 10 Dec, from round 26): the finish that slipped. Each item's fault on a fixture (and on the
// r26 page, read from E:\tasteskill-test-255 when it is there) FAILs, the fixed case passes.
//   item 1  a soft photograph is never wide: photo-soft FAILs the library's soft long table (m61911937) shown across the
//           full width (r26 Osteria f10-11, #private) and passes it at half the width and a sharp frame at full width;
//           photos.mjs fetch refuses the soft frame with --big or --hero and prints SOFT and data-soft without them
//   TASTE_SKILL_TMP=<dir> node tests/clean10-b.mjs [--only 1,2,...]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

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
} catch (e) {
  failed = e;
} finally {
  if (chrome) await chrome.b.close().catch(() => {});
  for (const s of servers) s.close();
  try { fs.rmSync(work, { recursive: true, force: true }); } catch { /* left for the OS */ }
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean10-b: all ok');

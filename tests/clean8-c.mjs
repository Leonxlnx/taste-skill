#!/usr/bin/env node
// clean8-c (clean-8 Part C, 10 Dec): the kit and deal contradictions of round 24.
//   item 1  openings with the photographs the skill prints: photos.mjs fetch prints the hero as <picture class="hero__bg">
//           (r24 Kalkhof needed data-op-picture on its img, Osteria dropped the <picture> for a bare img). The shrink moves
//           a <picture> hero (as fetch prints it, or with data-op-picture on its img) exactly as an img.hero__bg, also in
//           the place hero's bleed form (its picture under the bar); the camera push reads its marks from the <picture>;
//           at 390 the picture's img fills the hero; fetch prints class="hero__bg" and the opening's marks where the plan
//           beside --out deals them, and nothing of an opening without one
//   TASTE_SKILL_TMP=<dir> node tests/clean8-c.mjs [--only 1,2,3,4]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const assets = path.join(skill, 'assets');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean8c-'));
const ok = (m) => console.log('ok - ' + m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

let chrome = null, server = null, failed = null;
const browser = async () => {
  if (chrome) return chrome;
  const site = path.join(work, 'site');
  fs.mkdirSync(site, { recursive: true });
  fs.symlinkSync(assets, path.join(site, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
  server = createStaticServer(site, { page: path.join(site, 'index.html') });
  const port = await listenLocal(server, 5621, 5629);
  const b = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  await b.ready;
  const ua = (await b.call('Browser.getVersion')).userAgent;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId, 60000);
  await S('Page.enable'); await S('Runtime.enable');
  // a visitor's browser: the openings stand still in HeadlessChrome (a still)
  await S('Emulation.setUserAgentOverride', { userAgent: ua.replace('HeadlessChrome', 'Chrome') });
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const size = (w, h) => S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
  const open = async (file, html) => {
    fs.writeFileSync(path.join(site, file), html);
    await S('Page.navigate', { url: 'http://127.0.0.1:' + port + '/' + file });
    for (let i = 0; i < 100; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await ev('document.fonts ? document.fonts.ready.then(() => 1) : 1');
    await sleep(500);
  };
  const to = (screens) => ev(`(async () => { const y = Math.round(${screens} * innerHeight), from = scrollY; for (let i = 1; i <= 8; i++) { scrollTo(0, from + (y - from) * i / 8); await new Promise(r => requestAnimationFrame(() => r())); } await new Promise(r => setTimeout(r, 400)); })()`);
  chrome = { b, S, ev, size, open, to, site, port };
  return chrome;
};

try {
  // ---------------------------------------------------------------- item 1: openings with the photographs the skill prints
  if (want(1)) {
    const demo = path.join(assets, 'openings', 'demo');
    // a demo with its paths from the site's root (assets/ is the kit), its hero picture in the form asked
    const page = (id, form, edit = (s) => s) => {
      let s = read(path.join(demo, id + '.html')).replace(/\.\.\/\.\.\//g, 'assets/').replace(/\.\.\/(?!\.)/g, 'assets/openings/').replace(/href="demo\.css"/, 'href="assets/openings/demo/demo.css"');
      const crop = '<source media="(max-width: 639px)" srcset="assets/photos/img/m62126290-1200.webp 780w" sizes="100vw">';
      if (form === 'fetch') s = s.replace(/<img class="hero__bg"([^>]*)>/, (m, a) => `<picture class="hero__bg" data-op-picture data-phone-fill>${crop}<img${a}></picture>`);
      if (form === 'kalkhof') s = s.replace(/<img class="hero__bg"([^>]*)>/, (m, a) => `<picture class="hero__bg" data-phone-fill>${crop}<img data-op-picture${a}></picture>`);
      // the push's marks on the <picture>, as fetch prints data-op-focus there
      if (form === 'marks') s = s.replace(/<img class="hero__bg"((?: data-op-[a-z]+="[^"]*")+)([^>]*)>/, (m, marks, a) => `<picture class="hero__bg"${marks} data-phone-fill>${crop}<img${a}></picture>`);
      return edit(s);
    };
    const STATE = `(() => { const h = document.querySelector('main > [data-opening]'), img = h.querySelector(':scope > img.hero__bg, :scope > picture.hero__bg > img');
      const r = (e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map(Math.round); };
      const cs = getComputedStyle(img), land = document.querySelector('[data-op-land]');
      return { on: document.documentElement.classList.contains('op-on'), tr: cs.transform, clip: cs.clipPath, img: r(img), box: r(img.parentElement.tagName === 'PICTURE' ? img.parentElement : h), land: land ? r(land) : null,
        leaves: [...h.querySelectorAll('.op-leaves')].map((e) => e.tagName) }; })()`;
    const scale = (tr) => { const m = /^matrix\(([-\d.e]+)/.exec(tr || ''); return m ? +m[1] : 1; };
    const near = (a, b, d = 2) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= d);
    const { size, open, to, ev } = await browser();
    await size(1440, 900);
    const run = async (file, html) => { await open(file, html); const out = []; for (const s of [0.6, 1.4]) { await to(s); out.push(await ev(STATE)); } await to(0); return out; };
    // the shrink: img, as fetch prints it, and with data-op-picture on the img
    const base = await run('shrink-img.html', page('shrink-into-intro', 'img'));
    assert.ok(base[0].on && scale(base[0].tr) < 0.95 && /^inset\(/.test(base[0].clip), 'the img hero does not shrink: ' + JSON.stringify(base[0]));
    for (const form of ['fetch', 'kalkhof']) {
      const got = await run('shrink-' + form + '.html', page('shrink-into-intro', form));
      for (const i of [0, 1]) {
        assert.equal(got[i].tr, base[i].tr, form + ': the <picture> hero does not move as the img does at ' + [0.6, 1.4][i] + ' screen: ' + got[i].tr + ' against ' + base[i].tr);
        assert.equal(got[i].clip, base[i].clip, form + ': the clip differs: ' + got[i].clip);
      }
      assert.ok(!got[0].leaves.includes('IMG') && !got[0].leaves.includes('PICTURE') && !got[0].leaves.includes('SOURCE'), form + ': the moving picture is marked as leaving: ' + got[0].leaves);
    }
    // the place hero's bleed form (r24 Osteria): its picture stands under the bar; the img lands on the intro's picture
    const place = (form) => page('shrink-into-intro', form, (s) => s.replace('class="hero hero--bleed-foot-left"', 'class="hero hero--place" data-form="bleed"').replace('<link rel="stylesheet" href="assets/layout/heroes-a.css">', ''));
    const pi = await run('shrink-place-img.html', place('img'));
    const pp = await run('shrink-place-fetch.html', place('fetch'));
    const shown = (s) => { const m = /^inset\(([-\d.]+)px ([-\d.]+)px ([-\d.]+)px ([-\d.]+)px\)/.exec(s.clip) || /^inset\(([-\d.]+)px ([-\d.]+)px\)/.exec(s.clip); return m; };
    assert.ok(pp[1].on && scale(pp[1].tr) < 0.9 && shown(pp[1]), 'the place hero\'s <picture> does not shrink: ' + JSON.stringify(pp[1]));
    // where it lands: the img's clipped box on the screen against the intro's picture (the same for both forms)
    const landed = async (file, html) => { await open(file, html); await to(1.4); const v = await ev(`(() => { const img = document.querySelector('main > [data-opening]').querySelector(':scope > img.hero__bg, :scope > picture.hero__bg > img'); const q = img.getBoundingClientRect(), l = document.querySelector('[data-op-land]').getBoundingClientRect();
      const m = getComputedStyle(img).clipPath.match(/[-\\d.]+(?=px)/g).map(Number), [t, r, b, lf] = m.length === 4 ? m : [m[0], m[1], m[0], m[1]], k = q.width / img.offsetWidth;
      return { shown: [q.left + lf * k, q.top + t * k, q.width - (lf + r) * k, q.height - (t + b) * k].map(Math.round), land: [l.left, l.top, l.width, l.height].map(Math.round) }; })()`); await to(0); return v; };
    for (const [file, html] of [['land-place-img.html', place('img')], ['land-place-fetch.html', place('fetch')], ['land-fetch.html', page('shrink-into-intro', 'fetch')]]) {
      const v = await landed(file, html);
      assert.ok(near(v.shown, v.land, 3), file + ': the picture does not land on the intro\'s picture: ' + JSON.stringify(v));
    }
    assert.ok(pi[1].on, 'the place hero\'s img form is not on');
    // the push: data-op-focus, -zoom and -window read from the <picture>
    const pushImg = await run('push-img.html', page('camera-push', 'img'));
    const pushPic = await run('push-marks.html', page('camera-push', 'marks'));
    assert.ok(scale(pushImg[1].tr) > 1.5, 'the img push does not go in: ' + pushImg[1].tr);
    assert.ok(Math.abs(scale(pushPic[1].tr) - scale(pushImg[1].tr)) < 0.01, 'the push does not read its marks from the <picture>: ' + pushPic[1].tr + ' against ' + pushImg[1].tr);
    // a phone: the plain stack, the picture's img fills the bleed hero (it drew at its own size before)
    await size(390, 844);
    for (const id of ['shrink-into-intro', 'sheet-rises']) {
      await open('phone-' + id + '.html', page(id, 'fetch'));
      const s = await ev(STATE);
      assert.ok(!s.on && s.tr === 'none' && near(s.img, s.box, 1), id + ': at 390 the <picture>\'s img does not fill the hero\'s picture: ' + JSON.stringify(s));
    }
    await size(1440, 900);
    await open('sheet-fetch.html', page('sheet-rises', 'fetch'));
    const sh = await ev(STATE);
    assert.ok(near(sh.img, sh.box, 1) && sh.img[3] >= 899, 'sheet-rises: the <picture>\'s img does not cover the hero at 1440: ' + JSON.stringify(sh));
    // fetch prints the marks the plan deals (a library frame with a focus: copied, no network)
    const lib = JSON.parse(fs.readFileSync(path.join(assets, 'photos', 'photos.json'), 'utf8')).photos.find((p) => p.focus && p.files && !p.weak);
    const fetchHero = (plan) => {
      const dir = path.join(work, 'fetch-' + Math.random().toString(36).slice(2, 8));
      fs.mkdirSync(path.join(dir, '.taste-skill'), { recursive: true });
      if (plan) fs.writeFileSync(path.join(dir, '.taste-skill', 'plan.json'), JSON.stringify(plan));
      const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'photos.mjs'), 'fetch', lib.id, '--hero', lib.id, '--out', dir, '--no-recent'], { encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' }, timeout: 120000 });
      return out.split(/\r?\n/).find((l) => /^<(picture|img)\b/.test(l)) || '';
    };
    const opened = (line) => /^<picture/.test(line) ? /^<picture([^>]*)>/.exec(line)[1] : /^<img([^>]*)>/.exec(line)[1];
    const shrink = opened(fetchHero({ hero: 'bleed-centre', opening: { id: 'shrink-into-intro', row: '#rooms' } }));
    assert.ok(/class="hero__bg"/.test(shrink) && /data-op-picture/.test(shrink), 'fetch: a shrink on a bleed hero does not print class="hero__bg" and data-op-picture: ' + shrink);
    const push = opened(fetchHero({ hero: 'centred', opening: { id: 'camera-push', row: '#app' } }));
    const f = lib.focus.split(/\s+/).map(parseFloat).join(' ');
    assert.ok(!/class="hero__bg"/.test(push) && /data-op-picture/.test(push) && push.includes(`data-op-focus="${f}"`), 'fetch: a push does not print its marks: ' + push);
    const none = fetchHero(null), bleed = opened(fetchHero({ hero: 'place', heroForm: 'bleed', opening: null }));
    assert.ok(!/data-op-/.test(none) && !/data-op-/.test(bleed) && /class="hero__bg"/.test(bleed), 'fetch: an opening\'s marks without one dealt, or no class on a bleed place hero: ' + bleed);
    ok('item 1: a <picture> hero (as fetch prints it, or its img marked) shrinks exactly as an img.hero__bg, lands on the intro\'s picture also in the place hero\'s bleed form, the push reads its marks from the <picture>, the img fills the hero at 390 and 1440; fetch prints class="hero__bg" and the dealt opening\'s marks');
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
  try { fs.rmSync(work, { recursive: true, force: true }); } catch {}
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean8-c: all passed');

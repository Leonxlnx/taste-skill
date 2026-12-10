#!/usr/bin/env node
// clean8-c (clean-8 Part C, 10 Dec): the kit and deal contradictions of round 24.
//   item 1  openings with the photographs the skill prints: photos.mjs fetch prints the hero as <picture class="hero__bg">
//           (r24 Kalkhof needed data-op-picture on its img, Osteria dropped the <picture> for a bare img). The shrink moves
//           a <picture> hero (as fetch prints it, or with data-op-picture on its img) exactly as an img.hero__bg, also in
//           the place hero's bleed form (its picture under the bar); the camera push reads its marks from the <picture>;
//           at 390 the picture's img fills the hero; fetch prints class="hero__bg" and the opening's marks where the plan
//           beside --out deals them, and nothing of an opening without one
//   item 2  the opening and the held stage never share a row: 30 plans (r24 Feld and Osteria with their builders' Turn
//           lines on the row after the hero, which put both on one section, and the r20 place briefs, six seeds each):
//           no opening on the held stage's row; where the turn is the opening's row the stage stands on a later row
//           that is not practical or the close, and the architecture line names it; a kept plan prints the same and its
//           stage follows a Turn line moved since, never onto the opening's row; with no row free, no opening (the line
//           says why); the gate's deal-drift FAILs a held stage on, in or round the section the opening lands on
//   TASTE_SKILL_TMP=<dir> node tests/clean8-c.mjs [--only 1,2,3,4]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';
import { R20 } from './r20-briefs.mjs';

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

  // ---------------------------------------------------------------- item 2: the opening and the held stage on two rows
  if (want(2)) {
    const R24 = {
      feld: { args: ['--page', 'service', '--trade', 'architecture', '--has', 'photo,pictures:6', '--carry', 'words,list,photos', '--action', 'contact', '--last-section', 'form'],
        brief: 'Website for Atelier Feld, a four-person architecture studio in Vienna. We design and convert small public buildings in timber and reused brick: a village library in the Waldviertel, a timber kindergarten in Graz, a former brewery turned music school in Linz. Eleven competition wins since 2011. Councils and foundations should see the built work, understand how we work with the people who will use a building from the first sketch, and get in touch about a new project.',
        rows: ['#top | beat range | what is this studio and what has it built | headline, lead naming four architects in Vienna and the three kinds of building, one fact: eleven competition wins since 2011 | thread: the three buildings named | ground page | family hero | width bleed | shows a small public building in timber | stand-in',
          '#linz | beat example | what does a conversion by this studio look like | the former brewery in Linz opened out of the three buildings: brick halls kept, timber rooms inside, the music school open | thread: the third building opened | ground page | family case-studies | width wide | shows the brewery\'s brick hall converted into a music school | stand-in',
          '#work | beat remainder | what else have they built | the village library in the Waldviertel and the timber kindergarten in Graz, one fact line each | thread: the other two buildings | ground page | family photo-gallery | width content | shows the timber library and the timber kindergarten | stand-in',
          '#first-sketch | beat buying | how do they work with the people who will use the building | who sat at the first sketch of each of the three buildings: readers and librarian, teachers and children, music teachers and pupils | thread: all three buildings again, with their users | ground alt | family team | width content | shows the first sketch on the table with its users | brief',
          '#studio | beat buying | are four people enough for a public building | four architects in one Vienna studio, eleven competition wins since 2011, small buildings only | thread: none | ground page | family about | width reading | shows the studio\'s drawing table | stand-in',
          '#contact | beat close | how does a project start | the enquiry form: who you are, the building, the town, who will use it | thread: the visitor\'s own first sketch | ground page | family closing-action | width content | shows the enquiry form | brief'],
        story: 'Turn: #linz | range | the brewery in Linz opened out of the three: brick halls kept, timber rooms inside, a music school' },
      osteria: { args: ['--page', 'place', '--trade', 'restaurant', '--has', 'photo,pictures:8,names:4,form', '--carry', 'words,list,photos', '--action', 'booking', '--booking', 'table', '--last-section', 'form'],
        brief: R20.osteria.brief,
        rows: ['#top | beat arrival | what is this and when can I come | the name, pasta kitchen and wine bar, Leipzig-Plagwitz, Tuesday to Saturday from 18:00, Book a table | thread: the hour, six | ground page | family hero | width wide | shows a plate of fresh pasta on a wooden table | stand-in photograph',
          '#afternoon | beat stage | why is the pasta worth coming for | made every afternoon: the ravioli filled, then cut and floured, then the laid table at 18:00 | thread: the afternoon turning into 18:00 | ground page | family steps | width wide | shows ravioli being filled, cut ravioli, the laid table in the evening | stand-in photographs',
          '#menu | beat practical | what can I eat this week and what does it cost | this week\'s four lines with prices: tagliatelle with ragù 16, ravioli with ricotta and lemon 15, pappardelle with mushrooms 17, tiramisu 8 | thread: this week | ground page | family menu | width content | shows the menu as a board in type beside a plate of pasta with ragù | client brief',
          '#wine | beat stage | what is there to drink | about 120 natural wines, by the glass from 6 euros, bottles from 32 | thread: the glass poured after the plate is ordered | ground page | family split | width content | shows wine glasses on a table in evening light | stand-in photograph',
          '#room | beat stage | what does the room look like | one room with 40 seats in Leipzig-Plagwitz, See the area | thread: the room at 18:00 | ground page | family photo-gallery | width wide | shows a restaurant room with laid tables in the evening | stand-in photographs',
          '#private | beat stage | can we come as a group | the private room for up to 14, an enquiry form: evening, guests, email, occasion | thread: one evening for fourteen | ground page | family split | width content | shows a long table laid with glasses and candles | stand-in photograph',
          '#book | beat close | how do I get a table | Tuesday to Saturday from 18:00, closed Sunday and Monday, the booking form: day, time, guests, name, email | thread: six, the hour again | ground page | family closing-action | width reading | shows a laid table waiting in the evening | stand-in photograph'],
        story: 'Turn: #afternoon | journey | the afternoon turning into 18:00' },
    };
    const cases = { ...R24, chasa: R20.chasa, saal: R20.saal, osteria20: R20.osteria };
    const rowId = (x) => String(x || '').trim().split(/\s/)[0];
    const beatOf = (c, id) => (/\|\s*beat\s+([\w-]+)/.exec(c.rows.find((r) => rowId(r) === id) || '') || [])[1] || '';
    const plan = (c, dir, seed, extra = [], verbose = false) => {
      const dot = path.join(dir, '.taste-skill'); fs.mkdirSync(dot, { recursive: true });
      fs.writeFileSync(path.join(dot, 'sections.txt'), c.rows.join('\n') + '\n');
      if (c.story && !fs.existsSync(path.join(dot, 'copy.md'))) fs.writeFileSync(path.join(dot, 'copy.md'), '# Copy notes\n\n## Story\n' + c.story + '\n');
      const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', '--brief', c.brief, ...c.args, '--section-plan', '.taste-skill/sections.txt', '--seed', seed, '--no-record', '--no-recent', ...extra], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off', TASTE_SKILL_PLAN: verbose ? 'verbose' : '' } }).replace(/\r\n/g, '\n');
      return { out, p: JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')) };
    };
    let n = 0, dealt = 0, moved = 0, sample = null;
    for (const [name, c] of Object.entries(cases)) for (let i = 0; i < 6; i++) {
      const dir = path.join(work, 'rows', name + '-' + i), { p } = plan(c, dir, name + '-s' + i);
      n++;
      if (!p.opening) continue;
      dealt++;
      const land = rowId(p.opening.row), held = rowId(p.moment?.row);
      assert.notEqual(held, land, `${name} s${i}: the opening ${p.opening.id} and the held stage ${p.moment?.kind} ${p.moment?.id || ''} both on ${land}`);
      if (c.story && rowId(p.turn?.row) === land) {
        moved++;
        const rows = c.rows.map(rowId);
        assert.ok(rows.indexOf(held) > rows.indexOf(land) && held !== rows.at(-1) && !['practical', 'close'].includes(beatOf(c, held)), `${name} s${i}: the stage moved to ${held}, not a later row that tells the story`);
        sample ||= { c, dir, seed: name + '-s' + i, land, held };
      }
    }
    assert.equal(n, 30);
    assert.ok(moved >= 3, 'the r24 Turn lines put the stage on the opening\'s row in only ' + moved + ' plans');
    // the kept plan prints the same; the architecture line names the stage's row; a Turn line moved since takes the stage
    // with it, never onto the opening's row
    {
      const { c, dir, seed, land, held } = sample;
      const again = plan(c, dir, seed, [], true);
      assert.equal(rowId(again.p.moment.row), held, 'the kept plan moves its stage');
      assert.ok(again.out.includes('Built as dealt: its data-ar-track on ' + held) || again.p.moment.kind !== 'architecture', 'the architecture line does not name the stage\'s row ' + held);
      assert.match(again.out, new RegExp('^  opening +' + again.p.opening.id + ':', 'm'));
      const later = c.rows.map(rowId).find((r, i, all) => i > all.indexOf(held) && r !== all.at(-1) && r !== held);
      const copy = path.join(dir, '.taste-skill', 'copy.md');
      fs.writeFileSync(copy, read(copy).replace(/^Turn: #[\w-]+/m, 'Turn: ' + later));
      assert.equal(rowId(plan(c, dir, seed).p.moment.row), later, 'a kept plan\'s stage does not follow the Turn line to ' + later);
      fs.writeFileSync(copy, read(copy).replace(/^Turn: #[\w-]+/m, 'Turn: ' + land));
      assert.notEqual(rowId(plan(c, dir, seed).p.moment.row), land, 'a kept plan\'s stage follows the Turn line onto the opening\'s row');
    }
    // no row free (a four-row page: the intro is the turn, the row after it practical): no opening, and the line says why
    {
      const c = { ...R24.feld, rows: [R24.feld.rows[0], R24.feld.rows[1], '#fees | beat practical | what does a project cost | fees as a share of the build, the first meeting free | thread: none | ground page | family pricing | width content | shows the fee table | brief', R24.feld.rows.at(-1)] };
      const { out, p } = plan(c, path.join(work, 'rows', 'no-row'), 'no-row', ['--sections', '4', '--architecture', 'chapter-half', '--opening', 'shrink-into-intro'], true);
      assert.ok(!p.opening && rowId(p.moment?.row) === '#linz', 'a page with no free row keeps an opening beside its stage: ' + JSON.stringify([p.opening, p.moment]));
      assert.match(out, /^ {2}opening +none: the held stage stands on #linz, the row an opening lands on, and no other row is free for it/m);
    }
    // the gate: deal-drift FAILs a held stage on, in or round the section the opening lands on
    const { openingDrift } = await import('../skills/taste-skill/scripts/lib/opening-drift.mjs');
    const dp = { opening: { id: 'shrink-into-intro', row: '#afternoon' }, moment: { kind: 'architecture', row: '#wine' } };
    const rt = '<script defer src="assets/openings/openings.js"></script>';
    const hero = '<main><section class="hero" data-opening="shrink-into-intro"><picture class="hero__bg"><source srcset="a.webp"><img src="a.webp" alt=""></picture><div class="wrap"><h1>Come hungry at six</h1></div></section>';
    const fails = (body) => openingDrift(hero + body + '</main>' + rt, dp).map((f) => f.msg);
    assert.deepEqual(fails('<section id="afternoon" data-op-next><div class="op-stage"><img src="b.webp" alt=""><p>x</p></div></section><section id="wine" data-ar-track="day"><div data-ar-step>18:00</div></section>'), [], 'the stage on its own row after the opening FAILs');
    for (const [what, body] of [['on it', '<section id="afternoon" data-op-next data-ar-track><div class="op-stage"></div></section>'], ['in it', '<section id="afternoon" data-op-next><div class="op-stage"></div><div data-scroll="steps"><div data-step>a</div></div></section>'], ['round it', '<div data-ar-track><section id="afternoon" data-op-next><div class="op-stage"></div></section><section id="menu"></section></div>']])
      assert.match(fails(body)[0] || '', /lands on #afternoon \(data-op-next\) and a held stage/, 'a held stage ' + what + ' passes the gate');
    ok(`item 2: ${n} plans, ${dealt} with an opening, none on the held stage's row; ${moved} whose Turn line names the opening's row hold the stage on a later row (the architecture line names it, a kept plan keeps it and follows a moved Turn line, never onto the opening's row); no free row, no opening; deal-drift FAILs a stage on, in or round the landing`);
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
  try { fs.rmSync(work, { recursive: true, force: true }); } catch {}
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean8-c: all passed');

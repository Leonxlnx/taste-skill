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
//   item 3  the kit and the deal agree, one rule each: no held stage counts its steps 01, 02 (the architecture
//           skeletons and demos, the kit's held steps: the beat's own words or hours); the object-flank hero has its
//           lead and terms; beside a quiet hero (not the name) the plan asks no statement heading over the h1; every
//           section after the hero takes the page ground unless dealt another (scene.js); a close dealt the brand colour
//           or a light ground other than the page's takes no gradient (r24 Tracewell; one on a dark neutral ground keeps
//           its closing field, itself a dark ground); an enquiry brief is dealt its form the first time, and the
//           flag given later keeps the deal (r24 Feld); a headline of links needs a lead that names the client (r24 Feld)
//   item 4  book-place: ten pages in a row took only the nav and the ride, in turn (beside every template but the place
//           hero only the band, the nav's panel and the ride fit, the band at a fifth, the last page's sits out): no run
//           of ten on two places in 1491 now, the fifth shares as they were, a seeded row takes three places or more
//   TASTE_SKILL_TMP=<dir> node tests/clean8-c.mjs [--only 1,2,3,4]
import { withoutCode } from '../skills/taste-skill/scripts/lib/source-markup.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';
import { R20 } from './r20-briefs.mjs';
import { runCheck } from './run-check.mjs';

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

// the r24 briefs of item 2 and 3, as their builders planned them (inputs, section plans, the Turn line), and a planner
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
  tracewell: { args: ['--page', 'software', '--trade', 'devtool', '--has', 'ui,command,plans:2', '--carry', 'words', '--action', 'link'],
    brief: 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.',
    rows: ['#top | beat central-view | what is this and does it fit my stack | the Tracewell trace window: recent slow requests with POST /checkout selected and its span waterfall | thread: POST /checkout at 2.31 s, selected | ground page | family hero | width wide | shows the Tracewell trace window with POST /checkout selected | client brief',
      '#install | beat first-step | how do I start, and does it read what my services already send | the one install line, the OpenTelemetry endpoint it listens on, the first trace arriving | thread: POST /checkout arrives as the first trace | ground page | family code-panel | width reading | shows the install line beside its terminal output | client brief',
      '#trace | beat next-step | where did the 2.31 seconds go | the request\'s spans across four services, the queue and the database, in three beats | thread: POST /checkout split into its spans | ground page | family wide-product-view | width wide | shows the trace waterfall of POST /checkout sorted into services, queue and database | client brief',
      '#span | beat result | which part do I fix | the slow database span opened: its statement, the service that sent it, rows and duration | thread: the database span of POST /checkout | ground page | family split | width content | shows the span detail panel with the SQL statement | client brief',
      '#pricing | beat price | what does it cost, and where does it run | two plans: self-hosted free for teams on your servers, hosted from $20 a month | thread: none | ground page | family pricing | width content | shows the two plans, each with where its traces are stored | client brief',
      '#close | beat close | what do I do now | the main action and its terms | thread: the next slow request, already traced | ground page | family closing-action | width reading | shows nothing | client brief'],
    story: ['Shape: work-path; the brief is a product used in a sequence: install in one line, see a real trace, understand it in a minute.',
      'Thread: one slow request, POST /checkout at 2.31 s (example data): selected in the hero window, arriving as the first trace after the install, opened hop by hop at the turn, read down to its query in #span, and named again in the close.',
      'Turn: #trace | change | the request\'s one 2.31 s bar fills with its spans hop by hop (services, the queue, the database) until one query is lit as the slow part',
      'Bookend: the close brings back the hero\'s slow request: the next one arrives already traced, on a server you run.',
      'Spine:', '- H1: Find the span that made it slow | beat: central-view | section: #top', '- One line, then your first trace | beat: first-step | section: #install | joins the previous by: so',
      '- Follow it hop by hop | beat: next-step | section: #trace | joins the previous by: then', '- The slow part, down to the query | beat: result | section: #span | joins the previous by: until',
      '- Free for teams on your own servers | beat: price | section: #pricing | joins the previous by: so', '- Close: Your next slow request, already traced | beat: close | section: #close', '',
      'Signature: #trace | the one 2.31 s bar of a slow request splitting into its spans and settling into services, queue and database as you scroll | a held stage built in HTML: the trace window pinned in the grid, its bars scrubbed by scroll position through three beats'].join('\n') },
};
const rowId = (x) => String(x || '').trim().split(/\s/)[0];
const beatOf = (c, id) => (/\|\s*beat\s+([\w-]+)/.exec(c.rows.find((r) => rowId(r) === id) || '') || [])[1] || '';
const plan = (c, dir, seed, extra = [], verbose = false) => {
  const dot = path.join(dir, '.taste-skill'); fs.mkdirSync(dot, { recursive: true });
  if (c.rows.length) fs.writeFileSync(path.join(dot, 'sections.txt'), c.rows.join('\n') + '\n');
  if (c.story && !fs.existsSync(path.join(dot, 'copy.md'))) fs.writeFileSync(path.join(dot, 'copy.md'), '# Copy notes\n\n## Story\n' + c.story + '\n');
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', '--brief', c.brief, ...c.args, ...(c.rows.length ? ['--section-plan', '.taste-skill/sections.txt'] : []), '--seed', seed, '--no-record', '--no-recent', ...extra], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off', TASTE_SKILL_PLAN: verbose ? 'verbose' : '' } }).replace(/\r\n/g, '\n');
  return { out, p: JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')) };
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
    // (the hero's entrance settles the picture from a touch larger: read it once its animations have ended)
    const settle = () => ev('Promise.race([Promise.all(document.getAnimations().map((a) => a.finished.catch(() => 0))), new Promise((r) => setTimeout(r, 4000))]).then(() => new Promise((r) => setTimeout(r, 100)))');
    await size(390, 844);
    for (const id of ['shrink-into-intro', 'sheet-rises']) {
      await open('phone-' + id + '.html', page(id, 'fetch'));
      await settle();
      const s = await ev(STATE);
      assert.ok(!s.on && s.tr === 'none' && near(s.img, s.box, 1), id + ': at 390 the <picture>\'s img does not fill the hero\'s picture: ' + JSON.stringify(s));
    }
    await size(1440, 900);
    await open('sheet-fetch.html', page('sheet-rises', 'fetch'));
    await settle();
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
    const cases = { feld: R24.feld, osteria: R24.osteria, chasa: R20.chasa, saal: R20.saal, osteria20: R20.osteria };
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

  // ---------------------------------------------------------------- item 3: the kit and the deal agree, one rule each
  if (want(3)) {
    const done = [];
    // a. no held stage counts its steps: the architecture skeletons and demos, and every kit section that holds its
    //    steps (data-scroll="steps" beside a [data-stage]), read without comments, styles and scripts
    {
  const visible = f => withoutCode(read(f));
      const arch = path.join(assets, 'architecture');
      const files = [...fs.readdirSync(arch).filter((f) => f.endsWith('.html')).map((f) => path.join(arch, f)), ...fs.readdirSync(path.join(arch, 'demo')).filter((f) => f.endsWith('.html')).map((f) => path.join(arch, 'demo', f)),
        ...fs.readdirSync(path.join(assets, 'sections')).filter((f) => f.endsWith('.html')).map((f) => path.join(assets, 'sections', f)).filter((f) => { const s = visible(f); return /data-scroll="steps"/.test(s) && /data-stage/.test(s); })];
      const counted = files.filter((f) => />\s*0\d\s*</.test(visible(f))).map((f) => path.relative(assets, f));
      assert.deepEqual(counted, [], 'a held stage counts its steps 01, 02: ' + counted.join(', '));
      const { architectureLines, readArchitectures } = await import('../skills/taste-skill/scripts/architecture.mjs');
      const ib = readArchitectures().find((a) => a.id === 'indexed-build');
      const lines = architectureLines({ pick: ib, why: 'test', pool: [] }, { turnRow: '#day', big: 'architecture' }).join(' ');
      assert.ok(!/a number, a name/.test(lines) && /never 01, 02/.test(lines) && !/numbered list/.test(read(path.join(skill, 'references', 'architecture.md'))), 'the indexed-build line or architecture.md still asks a numbered list');
      done.push(`no held stage of ${files.length} counts 01, 02`);
    }
    // b. the object-flank hero: a lead under the name and the terms under the price, as the hero rule asks
    {
      const t = read(path.join(assets, 'layout', 'hero-object-flank.html'));
      assert.match(t, /<div class="hb-flank__name"[^>]*>\s*<h1[\s\S]*?<\/h1>\s*<p class="hero__lead">[^<]{20,}<\/p>/, 'object-flank has no lead under its name');
      const h = JSON.parse(read(path.join(assets, 'layout', 'heroes-b.json'))).heroes.find((x) => x.id === 'object-flank');
      assert.ok(/lead/.test(h.job) && /lead/.test(h.grid.name) && /terms/.test(h.grid.buy), 'heroes-b.json object-flank: no lead slot or terms in its job and grid');
      done.push('object-flank takes a lead and terms');
    }
    // c. beside a quiet hero whose headline is not the name, no statement heading over the h1
    {
      const sd = await import('../skills/taste-skill/scripts/scene-deal.mjs');
      const quiet = sd.typeUse({ display: 'Archivo', heroPx: 52 }).lines[0] + ' ' + sd.typeEventLines({}, { heroPx: 52 })[0];
      assert.ok(!/3\.5 to 5vw/.test(quiet) && /never larger than the h1/.test(quiet) && /52px/.test(quiet), 'a quiet 52px hero is still asked statement headings at 3.5 to 5vw: ' + quiet);
      for (const o of [{ heroPx: 52, nameHero: true }, { heroPx: 100 }, {}]) assert.match(sd.typeUse({ display: 'Archivo', ...o }).lines[0], /the statement heading the sections line marks \(3\.5 to 5vw/);   // (clean-9d item 5: the statement size is one heading's)
      const { out } = plan({ ...R24.feld, args: ['--page', 'product', '--trade', 'consumer-product', '--has', 'object,form', '--action', 'order'], brief: 'Website for Nordlicht, a small Hamburg company that makes one product: a reading lamp machined from a single block of aluminium. 290 euros.', rows: [], story: '' }, path.join(work, 'flank'), 'flank', ['--hero', 'object-flank'], true);
      assert.match(out, /^ {2}type use .*every statement heading at that size or under \(never larger than the h1/m, 'the plan with a quiet object-flank hero asks statement headings over its h1');
      done.push('a quiet hero\'s plan asks no heading over its h1');
    }
    // d. every section after the hero takes the page ground unless dealt another (r24 Kalkhof): a held stage's track
    //    between a dark scene and a light one stands on the page ground, not the dark one before it
    {
      const { size, open, ev } = await browser();
      await size(1440, 900);
      const tall = (h) => `style="height:${h}vh"`;
      await open('grounds.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Grounds</title><style>:root{--p-bg:#f3efe6;--bg:#f3efe6;--p-inv-bg:#1c1b19;--p-ink:#1a1a1a;--ink:#1a1a1a}body{margin:0;font:18px/1.5 sans-serif}section{box-sizing:border-box;padding:40px}</style>
        <link rel="stylesheet" href="assets/scene/scene.css"></head><body><main>
        <section class="hero" ${tall(100)}><h1>Grounds</h1></section>
        <section id="dark" data-scene="split" data-ground="--p-inv-bg" ${tall(120)}><h2>Dark</h2></section>
        <section id="day" data-ar-track ${tall(260)}><h2>The day</h2></section>
        <section id="light" data-scene="quiet" data-ground="--p-bg" ${tall(120)}><h2>Light</h2></section>
        </main><script src="assets/scene/scene.js"></script></body></html>`);
      const at = await ev(`(async () => { const t = document.getElementById('day'), y = t.getBoundingClientRect().top + scrollY + t.offsetHeight / 2 - innerHeight / 2; scrollTo(0, y); for (let i = 0; i < 6; i++) await new Promise(r => requestAnimationFrame(() => r())); await new Promise(r => setTimeout(r, 300));
        return getComputedStyle(document.body).backgroundColor; })()`);
      const rgb = (at.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
      assert.ok(rgb.length === 3 && rgb.every((c, i) => Math.abs(c - [0xf3, 0xef, 0xe6][i]) <= 3), 'a held stage\'s track without data-ground stands on ' + at + ', not the page ground');
      done.push('a track between a dark and a light scene stands on the page ground');
    }
    // e. one ground on the close: a close dealt the brand colour, or a light ground other than the page's, takes no
    //    gradient (r24 Tracewell: the afterlight band on a close in the brand colour); the closing field is a dark ground
    //    of its own, so a close on a dark neutral ground (the opposite ground of a light page) may keep it (clean-8 fixup 2)
    {
      const { color } = await import('../skills/taste-skill/assets/effects/fx.js');
      let off = 0, own = 0, kept = 0;
      const look = (p, seed) => {
        const ground = p.scenes.at(-1)?.ground || '--p-bg', hex = p.colour?.hex?.[ground];
        if (ground === '--p-bg') return;
        off++;
        if (ground === '--p-accent' || !hex || !color.isDark(hex)) { own++; assert.notEqual(p.gradient?.slot, 'close', seed + ': the close on ' + ground + ' ' + hex + ' also takes the ' + p.gradient?.preset + ' gradient'); }
        else if (p.gradient?.slot === 'close') kept++;
      };
      // (clean-8a keeps the brand colour off a calm page's close unless it is muted, so the case is looked for across
      // the r24 clients and more seeds until two closes stand on a ground of their own)
      const cases = [];
      for (const k of ['tracewell', 'osteria', 'feld']) for (const s of ['0e0635371c64b6cc', 'tw1', 'tw2', 'tw3', 'tw4', 'tw5', 'tw6', 'tw7']) cases.push([k, s]);
      for (const [k, seed] of cases) {
        if (off >= 2) break;
        look(plan(R24[k], path.join(work, 'close-' + k + '-' + seed), seed).p, seed);
      }
      assert.ok(off >= 1, 'no r24 plan dealt its close a ground of its own');
      // software and tech pages, where the show gradient is dealt (clean-8 fixup 2): tech share-40 closes on its brand
      // colour #04535e and took the closing field before; a close on the dark opposite ground keeps it (close-ground-5,
      // and more: the rule took 24 of 34 closing fields in 100 plans, 22 of them on a dark close)
      const bare = (page, seed, extra = []) => {
        const dir = path.join(work, 'close-' + seed), dot = path.join(dir, '.taste-skill'); fs.mkdirSync(dot, { recursive: true });
        execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', '--page', page, ...extra, '--seed', seed, '--no-record', '--no-recent'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
        return JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8'));
      };
      const before = own;
      // (the seed that closed on the brand colour moves as the deal changes: share-40 until clean-9c and clean-10 kept
      // calm closes off the brand ground; look for one over sixty software and tech seeds instead of pinning one; with
      // none dealt at all, the rule has nothing to hold and the dark-close half below still runs)
      for (let i = 0; i < 60 && own === before; i++) look(bare(i % 2 ? 'software' : 'tech', 'share-' + i), 'share-' + i);
      const brandNote = own > before ? '' : ' (no software or tech plan in 60 closed on the brand colour: calm colour keeps it off)';
      for (let i = 0; i < 24 && !kept; i++) look(bare(i % 2 ? 'software' : 'tech', 'close-ground-' + i, ['--has', 'ui']), 'close-ground-' + i);
      assert.ok(kept >= 1, 'no software or tech close on a dark ground keeps its closing field');
      done.push(`${off} closes on a ground of their own: ${own} on the brand colour or a light one, none with a gradient; ${kept} on a dark one with its closing field${brandNote}`);
    }
    // f. an enquiry brief deals its form the first time; the flag given later keeps the deal (r24 Feld)
    {
      const feld = { ...R24.feld, args: R24.feld.args.filter((a, i, all) => a !== '--last-section' && all[i - 1] !== '--last-section') };
      const dir = path.join(work, 'enquiry');
      const first = plan(feld, dir, 'enq', [], true);
      assert.equal(first.p.deal.inputs['last-section'], 'form', 'the enquiry brief is not dealt its form the first time');
      assert.match(first.out, /^ {2}close +none: the final form section is the close/m);
      const again = plan(feld, dir, 'enq', ['--last-section', 'form']);
      assert.ok(/^KEPT from plan\.json/m.test(again.out) && again.p.palette === first.p.palette && again.p.hero === first.p.hero, 'the flag given later deals the page again');
      done.push('an enquiry brief closes on its form at once, the flag later keeps the deal');
    }
    // g. a headline of links names neither who nor what: its lead names the client (r24 Feld)
    {
      const OTHERS = ['--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-rules'];
      const site = (await browser()).site;
      const hero = (h1, lead) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Atelier Feld: architects in Vienna</title></head><body>
        <header class="nav"><a class="nav__logo" href="#top">Atelier Feld</a></header><main id="top"><section class="hero" data-hero-scale="quiet"><h1>${h1}</h1><p class="hero__lead">${lead}</p><a class="btn" href="#contact">Start a project</a></section>
        <section id="linz"><h2>Linz kept its old brewery</h2><p>A former brewery in Linz, now a music school, eleven competition wins since 2011.</p></section><section id="contact"><h2>Bring the people who will use it</h2><p>Write to us about the building.</p></section></main></body></html>`;
      const headline = async (name, html) => {
        fs.writeFileSync(path.join(site, name + '.html'), html);
        const r = await runCheck([path.join(skill, 'scripts/consistency.mjs'), path.join(site, name + '.html'), '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--category', 'architects', '--profile', path.join(work, 'cc-profile'), '--out', path.join(work, 'cc-' + name), ...OTHERS], work, 480000);
        if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
        return JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))).widths.flatMap((w) => w.findings).filter((x) => x.check === 'copy-headline' && /links/.test(x.msg || ''));
      };
      const doors = '<a href="#waldviertel">Library</a> <a href="#graz">Kindergarten</a> <a href="#linz">Music school</a>';
      const bad = await headline('doors-no-name', hero(doors, 'Four architects in Vienna, designing and converting small public buildings in timber and reused brick.'));
      // (clean-9c item 8 made it stricter: a headline of names alone is no message whatever the lead says, r25 Feld)
      assert.ok(bad.length >= 1 && bad.every((x) => x.sev === 'FAIL'), 'a doors h1 whose lead does not name the client passes: ' + JSON.stringify(bad));
      const named = await headline('doors-name', hero(doors, 'Atelier Feld: four architects in Vienna who design and convert small public buildings in timber.'));
      assert.ok(named.length >= 1 && named.every((x) => x.sev === 'FAIL'), 'a doors h1 passes because its lead names the client (clean-9c: never): ' + JSON.stringify(named));
      assert.deepEqual(await headline('claim', hero('Small public buildings in timber', 'Four architects in Vienna who design and convert them with the people who use them.')), [], 'a headline that says what it does FAILs');
      done.push('a doors h1 FAILs copy-headline whatever its lead says (clean-9c); a headline that says what the studio does passes');
    }
    ok('item 3: ' + done.join('; '));
  }

  // ---------------------------------------------------------------- item 4: the booking place in a row
  if (want(4)) {
    // beside every template but the place hero only the band, the nav's panel and the ride fit, the band at a fifth, and
    // the last page's place sits out: the nav and the ride took turns (225 of 1491 runs of ten pages on two places on
    // 4094f22f). Now a third place comes in once eight pages held two; the shares stay as they were
    const deal = path.join(assets, 'layout', 'deal.mjs');
    const booking = ['--type', 'place', '--kind', 'place', '--has', 'photo', '--action', 'booking', '--booking', 'table'];
    const env = { ...process.env, TASTE_SKILL_RECENT: 'off' };
    const stat = (extra) => execFileSync(process.execPath, [deal, ...booking, ...extra, '--stats', '1500'], { encoding: 'utf8', env, timeout: 240000 });
    const two = (out) => +(/ten pages in a row on two places or fewer: (\d+) of/.exec(out) || [])[1];
    const shares = (out, line) => Object.fromEntries([...((out.match(new RegExp('^' + line + ': (.*)$', 'm')) || [, ''])[1]).matchAll(/(\w+) (\d+)%/g)].map((m) => [m[1], +m[2]]));
    const free = stat([]), place = stat(['--hero', 'place']);
    assert.equal(two(free), 0, 'ten pages in a row on two places: ' + free);
    assert.equal(two(place), 0, 'ten place-hero pages in a row on two places: ' + place);
    const fresh = shares(place, 'booking bar places, a new folder each'), row = shares(place, 'booking bar places, in a row \\(away from the last page\'s\\)');
    for (const p of ['foot', 'section']) assert.ok(fresh[p] <= 12 && row[p] >= 2 && row[p] <= 13, p + ' takes more than its fifth: ' + JSON.stringify({ fresh, row }));
    // one folder, ten seeded deals in a row: three places at least, never the last page's
    const hist = path.join(work, 'book-row', 'layout-history.json'); fs.mkdirSync(path.dirname(hist), { recursive: true });
    const seen = [];
    for (let i = 0; i < 10; i++) seen.push(JSON.parse(execFileSync(process.execPath, [deal, ...booking, '--history', hist, '--seed', 'row' + i, '--json'], { encoding: 'utf8', env })).bookPlace);
    assert.ok(new Set(seen).size >= 3 && seen.every((p, i) => !i || p !== seen[i - 1]), 'ten seeded pages in a row: ' + seen.join(', '));
    ok(`item 4: no run of ten pages on two places in 1491 (free heroes and the place hero); the band and the foot keep their fifth (in a row ${row.section}% and ${row.foot}%); a seeded row: ${seen.join(', ')}`);
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
  try { fs.rmSync(work, { recursive: true, force: true }); } catch {}
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean8-c: all passed');

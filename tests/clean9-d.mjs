#!/usr/bin/env node
// clean9-d (clean-9 Part D, 10 Dec, from the builders' notes of round 25): one rule each where the deal, the kit, the
// docs and the gate disagreed.
//   item 1  big-missing reads the big piece from the top of the page down with the page's motion running: the kit's
//           sheet-rises opening rests the hero at visibility hidden once the sheet has risen (r25 Osteria and Kalkhof
//           FAILed "no element carries data-big" and painted the hero back with a CSS line); the hero's photograph,
//           read with the page left scrolled past the opening, covers the screen at scroll 0 and passes; a piece that
//           shows at no position still FAILs, and a missing one is still missing
//   item 2  the hero row is named: sections.txt's row with family hero is the hero and stands first; a plan without one
//           is read with the hero added before its first row (#top, showing what that row shows), and the plan says so
//           (plan.json heroRow, a hero row line in the short plan); r25 Osteria and Feld found the first line silently
//           the hero (Osteria's first plan dealt #pasta the hero)
//   item 3  the scroll-motion check sees every architecture's held stage as delivered: the stage of a track of sections
//           (day-journey, backdrop-statements, chapter-half, snap-chapters: a <div> in the track beside its sections) is
//           tracked with the track's first section, so motion-missing counts the held day as the scroll moment (r25
//           Kalkhof FAILed "no scroll-driven moment" and rebuilt the day as one section); the hours as a plain stack still FAIL
//   item 4  the held stage's own rows: the rows right after the held row that name themselves its steps (r25 Tracewell's
//           "hour two", "hour three") are the stage's: plan.json moment.steps, a quiet scene with no bleed on the stage's
//           ground and heading, no library pattern, a step line in the sections line and the grounds line; a stage in one
//           row has none; the gate's stage-own WARNs a step with data-bleed or a ground of its own (Tracewell's plan had
//           dealt #queue a screen and #path a bleed on the light ground inside the held day)
//   item 5  the smaller ones: (a) the time bar's clock in the axis's unit (data-ar-unit ms or s: r25 Tracewell's 2.31 s
//           read h:m); (b) a step of a track paints no ground over its stage under a cut; (c) the scene box rules leave the
//           dealt hero and close alone; (d) giant-word-behind fits ten letters, a longer name is not dealt it (r25
//           Nordlicht's nine against six); (e) the dealt 3D piece named beside no WebGL; (f) product-shown reads a tall
//           object by its height; (g) picture-cover asks no bleed the plan did not deal; (h) data-ground="--p-inv-bg" on
//           a hero or a track inverts the ink; (i) the named turn's first row takes the scene (r25 Feld); (j) the closing
//           form is no text-only row; (k) a scene's fixed hold is one number; (l) one heading takes the statement size
//           (r25 Kalkhof); (m) the nav part has a slot for the booking panel (r25 Osteria)
//   TASTE_SKILL_TMP=<dir> node tests/clean9-d.mjs [--only 1,2,3,4,5]
import { callPage } from '../skills/taste-skill/scripts/lib/page-call.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';
import { studyLib } from '../skills/taste-skill/scripts/study-checks.mjs';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const assets = path.join(skill, 'assets');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean9d-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// one Chrome told it is Chrome (the kit's motion keeps still for a headless browser, as the gate's live tab does), on a
// site folder whose assets are the skill's own (a junction)
let chrome = null, server = null;
const browser = async () => {
  if (chrome) return chrome;
  const site = path.join(work, 'site');
  fs.mkdirSync(site, { recursive: true });
  fs.symlinkSync(assets, path.join(site, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
  server = createStaticServer(site, { page: path.join(site, 'index.html') });
  const port = await listenLocal(server, 5630, 5639);
  const b = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  await b.ready;
  const ua = String((await b.call('Browser.getVersion', {})).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
  const open = async (file, html) => {
    if (html) fs.writeFileSync(path.join(site, file), html);
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p = {}) => b.call(m, p, sessionId, 300000);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setUserAgentOverride', { userAgent: ua });
    await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await S('Page.navigate', { url: 'http://127.0.0.1:' + port + '/' + file });
    const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; i < 100; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await ev('(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch {} document.documentElement.style.scrollBehavior = "auto"; await new Promise((r) => setTimeout(r, 1200)); return 1; })()');
    return { ev, send: S, close: () => b.call('Target.closeTarget', { targetId }) };
  };
  chrome = { b, open, site };
  return chrome;
};

let failed = null;
try {
  // ---------------------------------------------------------------- item 1: the big piece under an opening
  if (want(1)) {
    const { open } = await browser();
    // the kit's own sheet-rises demo, its paths moved to the site's assets, the hero marked as the plan's big piece
    const demo = fs.readFileSync(path.join(assets, 'openings', 'demo', 'sheet-rises.html'), 'utf8')
      .replace(/(href|src|srcset)="\.\.\/\.\.\//g, '$1="assets/').replace(/, \.\.\/\.\.\//g, ', assets/').replace(/(href|src)="\.\.\/openings/g, '$1="assets/openings/openings')
      .replace(/href="demo\.css"/, 'href="assets/openings/demo/demo.css"').replace(/<link rel="(?:preconnect|stylesheet)" href="https:[^>]*>/g, '');
    assert(/src="assets\/openings\/openings\.js"/.test(demo) && /href="assets\/openings\/openings\.css"/.test(demo), 'the demo\'s runtime is on the site');
    const page = demo.replace('data-opening="sheet-rises"', 'data-opening="sheet-rises" data-big="photo-bleed"');
    const lib = '(' + studyLib.toString() + ')([], false)';
    // past the opening, then straight back to the top and the check at once: the way the walk before it left the page
    // (bleeds() scrolls to 0 and returns; the opening's scroll listener has not run when the next call starts)
    const read = async (file, html, id = 'photo-bleed') => {
      const t = await open(file, html);
      try {
        await t.ev(lib);
        const state = await t.ev(`(async () => { scrollTo(0, innerHeight * 2.4); await new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 200));
          const hero = document.querySelector('main > [data-opening]'); return { on: document.documentElement.classList.contains('op-on'), done: hero.hasAttribute('data-op-done'), vis: getComputedStyle(hero).visibility }; })()`);
        const B = await callPage(t.send, name => {
          scrollTo(0, 0);
          return window.__st.bigCover(name);
        }, id);
        return { state, B };
      } finally { await t.close(); }
    };
    const a = await read('big-open.html', page);
    assert(a.state.on && a.state.done && a.state.vis === 'hidden', 'the opening ran and rests the hero hidden under the risen sheet: ' + JSON.stringify(a.state));
    assert(a.B.found && a.B.cover >= 0.9, 'the hero\'s photograph is read at the top of the page, the opening at rest, and covers the screen: ' + JSON.stringify(a.B));
    // a big piece that shows at no position FAILs (found, never seen); a page without it is still missing it
    const hidden = await read('big-hidden.html', page.replace('</style>', '  [data-big] { visibility: hidden !important; }\n</style>'));
    assert(hidden.B.found && hidden.B.cover < 0.5 && hidden.B.seen === false, 'a big piece hidden at every position is no big piece: ' + JSON.stringify(hidden.B));
    const none = await read('big-none.html', demo);
    assert(!none.B.found, 'a page that marks no big piece has none: ' + JSON.stringify(none.B));
    ok(`item 1: big-missing reads the hero from the top with the opening at rest (cover ${a.B.cover} while the page was left past the sheet-rises opening, the hero hidden there); a hidden piece and a missing one still FAIL`);
  }

  // ---------------------------------------------------------------- item 2: the hero row is named
  if (want(2)) {
    // r25 Osteria's rows (its #top row named the hero once the builder added it; written without it, #room was the hero)
    const hero = '#top | beat arrival | what is this and when is it open | the name, the pasta kitchen and wine bar, Tuesday to Saturday from 18:00 | thread: six o\'clock | ground page | family hero | width bleed | shows the dining room laid for the evening | stand-in photograph';
    const rest = [
      '#room | beat stage | what does the room look like | the room with its 40 seats | thread: the evening | ground page | family photo-gallery | width wide | shows the dining room laid with glasses | stand-in photograph',
      '#pasta | beat stage | is the pasta really fresh | one sheet of ravioli in three states | thread: the afternoon | ground page | family steps | width wide | shows ravioli being filled, sealed and cut | stand-in photographs',
      '#menu | beat practical | what can I eat | this week\'s four plates with their prices | thread: this week | ground page | family menu | width content | shows a bowl of tagliatelle beside the menu board | client brief',
      '#wine | beat stage | what is there to drink | about 120 natural wines | thread: after the plate | ground page | family split | width content | shows glasses of wine in low evening light | client brief',
      '#book | beat close | how do I get a table | the booking form: evening, time, guests, name and email | thread: six o\'clock again | ground page | family visit-hours | width content | shows the booking form | client brief',
    ];
    const plan = (name, rows, extra = []) => {
      const cwd = path.join(work, 'item2-' + name), dot = path.join(cwd, '.taste-skill');
      fs.mkdirSync(dot, { recursive: true });
      fs.writeFileSync(path.join(dot, 'sections.txt'), rows.join('\n') + '\n');
      const r = spawnSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', '--no-recent', '--section-plan', '.taste-skill/sections.txt', '--page', 'place', '--trade', 'restaurant',
        '--brief', 'Website for Osteria Lume, our wine bar and pasta kitchen in Leipzig-Plagwitz. Fresh pasta made every afternoon. Open Tuesday to Saturday from 18:00.',
        '--has', 'photo,pictures:6,form', '--carry', 'words,list,photos', '--action', 'booking', '--history', '.taste-skill/history.json', '--seed', 'c9d-2', ...extra], { cwd, encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
      assert.equal(r.status, 0, name + ': ' + r.stderr);
      return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')) };
    };
    const line = (out) => (/^ {2}hero row {5}(.*)$/m.exec(out) || [])[1] || '';
    const named = plan('named', [hero, ...rest]);
    assert(!line(named.out) && !named.p.heroRow, 'a plan whose first row is family hero reads it as the hero, no line: ' + line(named.out));
    assert.equal(named.p.sections, 6);
    const none = plan('none', rest);
    assert.deepEqual(none.p.heroRow, { added: '#top', before: '#room' }, 'a plan without a hero row is read with #top added before #room: ' + JSON.stringify(none.p.heroRow));
    assert.equal(none.p.sections, 6, 'the added hero counts: ' + none.p.sections);
    assert.equal(none.p.rhythm.mapped[0].family, 'hero');
    assert.equal(none.p.rhythm.mapped[1].family, 'photo-gallery', 'the first row is no longer the hero');
    assert.equal(none.p.shows[0], 'the dining room laid with glasses', 'the added hero shows what the first row shows');
    assert(/names no hero row \(family hero\): read with #top added as the hero before #room/.test(line(none.out)), 'the plan says so: ' + line(none.out));
    assert(/^ {2}hero row /m.test(none.out.split('==== PLAN')[1] || ''), 'the short plan carries the hero row line');
    const moved = plan('moved', [rest[0], hero, ...rest.slice(1)]);
    assert.deepEqual(moved.p.heroRow, { moved: '#top', from: 2 }, 'a hero row further down is read first: ' + JSON.stringify(moved.p.heroRow));
    assert.equal(moved.p.rhythm.mapped[0].family, 'hero');
    assert(/stood as row 2 of sections\.txt: read first, as the hero/.test(line(moved.out)), line(moved.out));
    // (--sections N with N rows counts the hero among them: the first row is the hero, as the plan says)
    const counted = plan('counted', rest, ['--sections', String(rest.length)]);
    assert(!counted.p.heroRow && counted.p.sections === rest.length, '--sections counting the rows keeps the first row the hero: ' + JSON.stringify(counted.p.heroRow));
    ok('item 2: the hero row is the family hero row; a plan without one is read with #top added before #room (plan.json heroRow, a hero row line in the short plan), one further down is read first, --sections N with N rows keeps the first');
  }

  // ---------------------------------------------------------------- item 3: the held stage of a track of sections
  if (want(3)) {
    // r25 Kalkhof's day, from the kit's day-journey skeleton: a still hero, the held day (its stage a <div> in the track
    // beside the hour sections, as the skeleton builds it), then a plain section; no other move on the page
    const { site } = await browser();
    const pic = (id, i) => `<figure class="ar-plate" data-ar-state="${i}"><img src="assets/photos/img/${id}-1200.webp" alt="" width="1200" height="800" style="width:100%;height:100%;object-fit:cover"></figure>`;
    const ids = ['m106905779', 'm108358720', 'm111881197'];
    const hours = [['7:30', 'Breakfast from the farm', 'Eggs, bread and the farm\'s own butter until ten.'], ['12:00', 'The Jura at noon', 'Three marked walks start at the gate, the longest four hours.'], ['17:00', 'The sauna in the barn', 'The old barn holds a sauna for eight, warm from five.']];
    const page = (track) => `<!doctype html><html lang="en" data-type="place" data-architecture="day-journey"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kalkhof: a farm guesthouse in the Swabian Jura</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/layout/layout.css"><link rel="stylesheet" href="assets/architecture/architecture.css">
<style>:root { --p-bg: #f6f1e8; --p-surface: #ece3d4; --p-ink: #2a2118; --p-muted: #5d5246; --p-accent: #8a4a2b; --p-accent-ink: #fff; } .plain { min-height: 80vh; padding: 128px 0; }</style></head><body>
<main id="top">
  <section class="hero" data-enter="still" style="min-height:90vh;padding:160px 0 96px"><div class="wrap"><h1>Stuttgart is behind you</h1><p class="t-lead">Eight rooms on a farm in the Swabian Jura, from 120 euros with breakfast.</p></div></section>
  ${track}
  <section class="plain" id="visit"><div class="wrap"><h2>An hour south of Stuttgart</h2><p>Check-in from 15:00, check-out by 11:00, parking in the yard.</p></div></section>
  <section class="plain" id="book"><div class="wrap"><h2>Book a night on the farm</h2><p>Write to us with your dates.</p></div></section>
</main>
<footer class="footer"><div class="wrap"><p>Kalkhof</p></div></footer>
<script type="module" src="assets/system.js"></script><script defer src="assets/architecture/architecture.js"></script></body></html>`;
    const day = `<div class="ar-day" id="stay" data-ar-track data-ar-steps data-ar-from="7" data-ar-to="17">
    <div class="ar-stage ar-day__stage">${ids.map(pic).join('')}
      <div class="ar-day__bar" aria-hidden="true"><div><span>7:30</span><span>12:00</span><span>17:00</span><span class="ar-day__hand" data-ar-clock></span></div></div>
    </div>
    ${hours.map(([t, h, p], i) => `<section class="ar-hour ar-step" id="hour-${i}" data-ar-step="${i}" aria-labelledby="hour-${i}-h"><div class="ar-hour__text"><h2 id="hour-${i}-h"><span class="ar-hour__time">${t}</span> ${h}</h2><p>${p}</p></div></section>`).join('\n    ')}
  </div>`;
    const cdir = path.join(site);
    const motion = async (name, html) => {
      fs.writeFileSync(path.join(cdir, name + '.html'), html);
      const r = await runCheck([path.join(skill, 'scripts', 'consistency.mjs'), path.join(cdir, name + '.html'), '--quick', '--type', 'place', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(work, 'profile-' + name), '--out', path.join(work, 'out-' + name),
        '--no-address', '--no-motion-hooks', '--no-area', '--no-story', '--no-choices', '--no-rules', '--no-study', '--no-phone2', '--no-pictures2', '--no-visuals', '--no-rhythm', '--no-basics', '--no-motion-rules', '--no-finish'], cdir, 600000);
      if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + String(r.error || r.stderr).slice(0, 600));
      const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
      return rep.widths.flatMap((w) => w.findings).filter((f) => f.check === 'motion-missing');
    };
    const held = await motion('day-held', page(day));
    const moments = held.filter((f) => /the scroll moments/.test(f.sel || '') || /no scroll-driven moment/.test(f.msg || ''));
    assert.deepEqual(moments.map((f) => f.msg), [], 'the held day (its stage a div beside the hour sections) is a scroll moment');
    // the same hours with no stage held: still no moment (the check still FAILs a page with nothing that moves on scroll)
    const flat = await motion('day-flat', page(`<div id="stay">${hours.map(([t, h, p], i) => `<section class="plain" id="hour-${i}"><div class="wrap"><h2>${t} ${h}</h2><p>${p}</p>${pic(ids[i], i).replace(' data-ar-state="' + i + '"', '')}</div></section>`).join('')}</div>`));
    assert(flat.some((f) => /no scroll-driven moment/.test(f.msg || '')), 'the same hours as a plain stack have no scroll moment: ' + JSON.stringify(flat.map((f) => f.msg)));
    ok('item 3: motion-missing sees the day-journey\'s held stage (a <div> in the track beside its hour sections) as the scroll moment; the hours as a plain stack still FAIL');
  }

  // ---------------------------------------------------------------- item 4: the held stage's own rows
  if (want(4)) {
    // r25 Tracewell's section plan and turn: the day-journey's hours written as rows #trace, #queue, #path
    const rows = [
      '#top | beat central-view | what is this | the headline, the install action and the trace view with POST /checkout at 2.31 s | thread: POST /checkout | ground page | family hero | width wide | shows the Tracewell trace view with the slow request | client brief',
      '#install | beat first-step | how do I try it today | the one-line install command | thread: none yet | ground page | family code-panel | width content | shows the terminal with the install | client brief',
      '#network | beat next-step | where does my data go | the OpenTelemetry endpoint and the path to your disk | thread: the first trace | ground page | family security | width content | shows a drawn path diagram of the data | client brief',
      '#trace | beat next-step | where did the 2.31 seconds go | hour one of the held stage at 0 ms: the POST /checkout trace whole, nine spans | thread: POST /checkout opened | ground page | family wide-product-view | width wide | shows the trace waterfall whole | client brief',
      '#queue | beat next-step | which part was slow | hour two at 310 ms: the charge waits 1.42 s in the payments queue | thread: its slow span selected | ground page | family wide-product-view | width wide | shows the queue span\'s detail panel | client brief',
      '#path | beat result | what do I fix | hour three at 2,310 ms: the critical path view, the queue wait on top | thread: read to its end | ground page | family wide-product-view | width wide | shows the critical path breakdown | client brief',
      '#pricing | beat price | what does it cost | two plans: self-hosted, free for teams; hosted, from $20 a month | thread: none | ground page | family pricing | width content | shows the two plans and their prices | client brief',
      '#close | beat close | what do I do now | the install command again with the main action | thread: your own slowest request | ground page | family closing-action | width reading | shows the install command beside the critical path view | client brief',
    ];
    const notes = '# Copy notes\n\nName: Tracewell\n\n## Story\nShape: work-path\nThread: POST /checkout, first seen slow\nTurn: #trace | steps | the same POST /checkout trace steps through its own clock, from nine spans at 0 ms to the 1.42 s queue wait to the critical path at 2,310 ms\nBookend: your own slowest request\n\nSignature: #trace | the trace read on its own clock | the product\'s trace view as the held stage\n';
    const plan = (name, sectionRows) => {
      const cwd = path.join(work, 'item4-' + name), dot = path.join(cwd, '.taste-skill');
      fs.mkdirSync(dot, { recursive: true });
      fs.writeFileSync(path.join(dot, 'sections.txt'), sectionRows.join('\n') + '\n');
      fs.writeFileSync(path.join(dot, 'copy.md'), notes);
      const r = spawnSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', '--no-recent', '--section-plan', '.taste-skill/sections.txt', '--page', 'software', '--trade', 'devtool',
        '--brief', 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month.',
        '--has', 'ui,command,plans:2', '--carry', 'words,steps', '--action', 'link', '--history', '.taste-skill/history.json', '--seed', '3c7691a0fc5f74da', '--architecture', 'day-journey'], { cwd, encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
      assert.equal(r.status, 0, name + ': ' + r.stderr);
      return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')) };
    };
    const { out, p } = plan('hours', rows);
    assert.equal(p.moment?.kind, 'architecture'); assert.equal(p.moment?.row, '#trace');
    assert.deepEqual(p.moment.steps, ['#queue', '#path'], 'the rows after the held row that name themselves its hours are its steps, #pricing is not: ' + JSON.stringify(p.moment.steps));
    const sc = (id) => p.scenes.find((s) => s.id === id);
    for (const id of ['#queue', '#path']) {
      assert(sc(id).role === 'quiet' && !sc(id).bleed, id + ' takes no picture role and no bleed of its own: ' + JSON.stringify(sc(id)));
      assert.equal(sc(id).ground, sc('#trace').ground, id + ' stands on the stage\'s ground');
      assert.equal(sc(id).heading, sc('#trace').heading, id + ' takes the stage\'s heading');
      assert(!(p.patterns?.sections || []).some((x) => String(x.row).split(/\s/)[0] === id), id + ' takes no library pattern');
    }
    assert(/#queue {7}quiet · [a-z]+ heading · \S+ · a step of the held stage on #trace/.test(out), 'the sections line names the step: ' + (/#queue .*/.exec(out) || [''])[0]);
    assert(/the held stage #trace and its steps #queue, #path on one ground/.test(out), 'the grounds line keeps the stage on one ground');
    // the stage in one row (r25 Kalkhof's #stay): no steps, the rows after it are scenes of their own
    const one = plan('one-row', [...rows.slice(0, 4).map((r, i) => i === 3 ? r.replace('hour one of the held stage at 0 ms: ', '') : r), rows[6], rows[7]]);
    assert(!one.p.moment?.steps, 'a stage written in one row has no steps: ' + JSON.stringify(one.p.moment));
    // the gate: stage-own WARNs a step with a bleed or a ground of its own, never one on the track's ground
    const { stageOwnChecks } = await import('../skills/taste-skill/scripts/lib/scene-checks.mjs');
    const track = (a, b) => `<main><div class="ar-day" data-ar-track data-ar-steps data-ground="--p-inv-bg"><div class="ar-stage ar-day__stage"></div><section class="ar-hour ar-step" id="trace" data-ar-step="0" data-ground="--p-inv-bg"></section><section class="ar-hour ar-step" id="queue" data-ar-step="1"${a}></section><section class="ar-hour ar-step" id="path" data-ar-step="2"${b}></section></div><section id="pricing" data-ground="--p-bg" data-bleed></section></main>`;
    const W = stageOwnChecks(track(' data-scene="screen"', ' data-scene="bleed" data-bleed data-ground="--p-bg"'));
    assert(W.length === 1 && W[0].check === 'stage-own' && W[0].where === '#path' && /data-bleed and stands on a ground of its own/.test(W[0].msg), 'stage-own WARNs #path: ' + JSON.stringify(W));
    assert.deepEqual(stageOwnChecks(track(' data-ground="--p-inv-bg"', '')), [], 'a step on the track\'s ground passes');
    ok(`item 4: the held stage's own rows (#queue, #path after #trace, "hour two", "hour three") are its steps: quiet, no bleed, the stage's ground (${sc('#trace').ground}) and heading, no pattern; a stage in one row has none; stage-own WARNs a step with a bleed or a ground of its own`);
  }

  // ---------------------------------------------------------------- item 5: the smaller ones
  if (want(5)) {
    const { open } = await browser();
    const read = (p) => fs.readFileSync(path.join(skill, p), 'utf8');
    const tokens = ':root { --p-bg: #f6f1e8; --p-surface: #ece3d4; --p-ink: #2a2118; --p-muted: #5d5246; --p-accent: #8a4a2b; --p-accent-ink: #ffffff; --p-inv-bg: #16120e; --p-inv-surface: #241e18; --p-inv-ink: #f3ede4; --p-inv-muted: #c9bfb2; --p-inv-accent: #e0a07a; --p-inv-accent-ink: #16120e; --p-action: #8a4a2b; --p-action-ink: #ffffff; --p-inv-action: #f3ede4; --p-inv-action-ink: #16120e; }';
    const head = (more = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fixture</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/layout/layout.css"><link rel="stylesheet" href="assets/scene/scene.css"><link rel="stylesheet" href="assets/architecture/architecture.css"><style>${tokens}${more}</style></head>`;
    // (a) the time bar's clock in the axis's own unit: a trace of 2,310 ms reads in ms, never "0:00" to "2:10"
    // (b) a step of the track paints no ground over the stage under a cut; a plain section still does
    // (h) data-ground="--p-inv-bg" on a hero and a track that are no scene takes the opposite ground's ink
    const day = (unit, to) => `<div class="ar-day" id="trace" data-ar-track data-ar-steps data-ar-from="0" data-ar-to="${to}" data-ar-unit="${unit}" data-ground="--p-inv-bg">
  <div class="ar-stage ar-day__stage"><figure class="ar-plate" data-ar-state="0"><img src="assets/photos/img/m106905779-1200.webp" alt="" style="width:100%;height:100%;object-fit:cover"></figure><figure class="ar-plate" data-ar-state="1"><img src="assets/photos/img/m108358720-1200.webp" alt="" style="width:100%;height:100%;object-fit:cover"></figure>
    <div class="ar-day__bar" aria-hidden="true"><div><span>0</span><span>${to}</span><span class="ar-day__hand" data-ar-clock></span></div></div></div>
  <section class="ar-hour ar-step" id="h0" data-ar-step="0"><div class="ar-hour__text"><h2>Nine spans</h2><p>The request whole.</p></div></section>
  <section class="ar-hour ar-step" id="h1" data-ar-step="1" data-sc-cut style="--sc-g: rgb(250 250 250)"><div class="ar-hour__text"><h2>The queue</h2><p>It waits 1.42 s.</p></div></section>
</div>`;
    const pageA = (unit, to) => head() + `<body><main id="top">
  <section class="hero" id="hero" data-ground="--p-inv-bg" style="min-height:80vh"><div class="wrap"><h1>Tracewell</h1><p>Where a slow request spends its time.</p></div></section>
  ${day(unit, to)}
  <section id="plain" data-sc-cut style="--sc-g: rgb(250 250 250); min-height: 60vh"><div class="wrap"><h2>Two plans</h2></div></section>
</main><script type="module" src="assets/system.js"></script><script defer src="assets/architecture/architecture.js"></script></body></html>`;
    const A = await open('item5-a.html', pageA('ms', '2310'));
    try {
      const r = await A.ev(`(async () => { document.documentElement.classList.add('scn-ground', 'scn-js');
        const t = document.querySelector('#trace'), wait = () => new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 250));
        const out = { clocks: [] };
        for (const f of [0.25, 0.5, 0.8]) { scrollTo(0, t.offsetTop + (t.offsetHeight - innerHeight) * f); await wait(); out.clocks.push(document.querySelector('[data-ar-clock]').textContent); }
        out.on = document.documentElement.classList.contains('ar-on');
        const cs = (s) => getComputedStyle(document.querySelector(s));
        out.step = cs('#h1').backgroundColor; out.plain = cs('#plain').backgroundColor;
        out.heroInk = cs('#hero').color; out.trackInk = cs('#trace .ar-hour__text').color;
        return out; })()`);
      assert(r.on, 'the architecture runs (html.ar-on)');
      assert(r.clocks.every((c) => /^\d{1,3}(,\d{3})* ms$/.test(c)) && new Set(r.clocks).size >= 2, 'the clock reads the trace in ms: ' + r.clocks.join(' / '));
      assert.equal(r.step, 'rgba(0, 0, 0, 0)', 'a step of the track under a cut paints no ground over the stage');
      assert.equal(r.plain, 'rgb(250, 250, 250)', 'a plain section under a cut still paints its ground');
      assert.equal(r.heroInk, 'rgb(243, 237, 228)', 'a hero on data-ground="--p-inv-bg" takes the opposite ground\'s ink');
      assert.equal(r.trackInk, 'rgb(243, 237, 228)', 'the held track on data-ground="--p-inv-bg" takes it too');
      ok(`item 5 (a, b, h): the time bar reads ${r.clocks.join(', ')}; a step paints no ground over the stage under a cut; a hero and a track on data-ground="--p-inv-bg" take the opposite ink`);
    } finally { await A.close(); }
    const S = await open('item5-s.html', pageA('s', '2.31'));
    try {
      const c = await S.ev(`(async () => { const t = document.querySelector('#trace'); scrollTo(0, t.offsetTop + (t.offsetHeight - innerHeight) * 0.5); await new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 250)); return document.querySelector('[data-ar-clock]').textContent; })()`);
      assert(/^\d\.\d\d s$/.test(c), 'data-ar-unit="s" reads seconds with data-ar-to\'s decimals: ' + c);
    } finally { await S.close(); }
    // (c) the scene box rules leave the dealt hero and the close alone; a scene of the scene layer keeps them
    const pageC = head() + `<body><main id="top">
  <section class="hero hero--collage" id="hero" data-scene="screen"><div class="hero__ground" style="height:200px">collage</div></section>
  <section id="scene" data-scene="split"><div class="sc-media"></div><div class="sc-words"><h2>A split scene</h2></div></section>
  <section id="close" data-scene="split"><div class="wrap"><div class="closing__cta"><h2>Try it</h2></div></div></section>
  <section id="part" data-scene="quiet" data-part="close-single-button"><div class="wrap"><h2>Book</h2></div></section>
</main></body></html>`;
    const C = await open('item5-c.html', pageC);
    try {
      const r = await C.ev(`(() => { const cs = (s) => getComputedStyle(document.querySelector(s)); return { hero: [cs('#hero').display, cs('#hero').justifyItems, cs('#hero').paddingTop], scene: cs('#scene').display, close: [cs('#close').display, cs('#close').minHeight], part: cs('#part').paddingLeft }; })()`);
      assert(r.hero[0] !== 'grid' && r.hero[1] !== 'center', 'the hero keeps its own layout under data-scene="screen": ' + JSON.stringify(r.hero));
      assert.equal(r.scene, 'grid', 'a split scene of the scene layer keeps the box rule');
      assert(r.close[0] !== 'grid', 'the starter\'s close keeps its own layout under data-scene="split": ' + JSON.stringify(r.close));
      ok('item 5 (c): the scene box rules leave the dealt hero, the starter\'s close and a close part alone, a scene of the scene layer keeps them');
    } finally { await C.close(); }
    // (d) giant-word-behind fits its word to the container: ten letters, a longer name is not dealt it, the line says so
    const deal = (args) => spawnSync(process.execPath, [path.join(assets, 'layout', 'deal.mjs'), '--type', 'product', '--kind', 'product', '--has', 'object', '--history', path.join(work, 'item5-lh.json'), '--no-record', ...args], { encoding: 'utf8' });
    const g9 = deal(['--hero', 'giant-word-behind', '--name-chars', '9']);
    assert.equal(g9.status, 0, g9.stderr);
    assert(/fitted by its script to the container's width/.test(g9.stdout) && /at most 10 characters/.test(g9.stdout), 'the plan line names the fitted word and ten letters: ' + (/scale: .*/.exec(g9.stdout) || [''])[0].slice(0, 200));
    let longDealt = 0;
    for (let k = 0; k < 24; k++) { const r = deal(['--name-chars', '13', '--seed', 'gw-' + k, '--no-recent']); const id = (/^hero: (\S+)/m.exec(r.stdout) || [])[1]; assert(id, 'deal.mjs dealt a hero: ' + r.stdout.slice(0, 200) + r.stderr.slice(0, 200)); if (id === 'giant-word-behind') longDealt++; }
    assert.equal(longDealt, 0, 'a thirteen-letter name is never dealt giant-word-behind');
    // (e) a page with no WebGL effects dealt a 3D piece says so in one line (r25 Nordlicht)
    const nl = path.join(work, 'item5-nordlicht'); fs.mkdirSync(path.join(nl, '.taste-skill'), { recursive: true });
    fs.copyFileSync('E:/tasteskill-test-255/r25-fable-nordlicht/.taste-skill/sections.txt', path.join(nl, '.taste-skill', 'sections.txt'));
    const np = spawnSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', '--no-recent', '--section-plan', '.taste-skill/sections.txt', '--page', 'product', '--trade', 'lamp', '--brief', 'Website for Nordlicht, a small Hamburg company that makes one product: a reading lamp machined from a single block of aluminium, with a warm dimmable LED that lasts 50,000 hours. 290 euros, in three finishes (raw, black, brass); ships within three days across the EU, five-year warranty. Readers should see the lamp, understand its light, and order one.',
      '--carry', 'words,figures', '--action', 'order', '--last-section', 'form', '--history', '.taste-skill/history.json', '--seed', '43dfd6582ba41dfe'], { cwd: nl, encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    assert.equal(np.status, 0, np.stderr);
    const npj = JSON.parse(fs.readFileSync(path.join(nl, '.taste-skill', 'plan.json'), 'utf8'));
    const kindLine = (/^ {2}page {9}(.*)$/m.exec(np.stdout) || [])[1] || '';
    if (['product-turn', 'exploded-assembly', 'thrown-piece', 'terrain-flyover'].includes(npj.big?.id)) assert(/no WebGL effects \(the dealt 3D piece \S+ excepted\)/.test(kindLine) && !/· no WebGL$/.test(kindLine), 'the page line names the dealt 3D piece: ' + kindLine);
    else assert(/no WebGL$/.test(kindLine), 'no 3D piece, no WebGL: ' + kindLine);
    // (l) one heading takes the statement size, marked in the sections line
    const marked = (np.stdout.match(/ statement heading \(\.h-statement\) · /g) || []).length;
    assert.equal(marked, 1, 'one heading of the sections line takes the statement size');
    assert.equal(npj.scenes.filter((s) => s.size === 'statement').length, 1, 'plan.json marks one');
    // (f) product-shown reads a tall object by its height; (g) picture-cover asks a bleed only where the plan deals one
    const cons = read('scripts/consistency.mjs'), study = await import(pathToFileURL(path.join(skill, 'scripts', 'study-checks.mjs')).href);
    assert(/frac: Math\.max\(best\.w \/ content, heroH > 0 \? best\.h \/ heroH : 0\)/.test(cons), 'product-shown takes the larger of the width and the height share');
    const pdir = path.join(work, 'item5-bleeds'); fs.mkdirSync(path.join(pdir, '.taste-skill'), { recursive: true });
    fs.writeFileSync(path.join(pdir, '.taste-skill', 'plan.json'), JSON.stringify({ scenes: [{ id: '#top', bleed: true }, { id: '#a', role: 'object' }, { id: '#b', role: 'split' }] }));
    assert.equal(study.planBleeds(path.join(pdir, 'index.html')), 0, 'a plan with no bleed after the hero');
    assert(/come back full bleed once or twice/.test(study.studyMod.fixes['picture-cover']) && /planBleeds\(ctx\.pageFile\) === 0 \? studyMod\.fixes\['picture-cover'\]\.replace\('come back full bleed once or twice'/.test(read('scripts/study-checks.mjs')), 'picture-cover asks the dealt scenes, not a bleed, where none is dealt');
    // (i) the turn's row takes the big moment, the first row after the hero too (r25 Feld: #music-school and #buildings)
    const { sceneRow } = await import(pathToFileURL(path.join(skill, 'scripts', 'library.mjs')).href);
    const rows4 = [{ id: '#music-school', family: 'steps' }, { id: '#buildings', family: 'case-studies' }, { id: '#first-sketch', family: 'about' }, { id: '#contact', family: 'closing-action' }];
    assert.equal(sceneRow({ rows: rows4, roles: ['showcase'], prefer: '#music-school' }), '#music-school', 'the named turn on the first row takes the scene');
    assert.equal(sceneRow({ rows: rows4, roles: ['showcase'] }), '#buildings', 'without a named turn the first row stays free');
    // (j) the closing form is no text-only row: a type row and the enquiry form pass on five rows
    const fd = path.join(work, 'item5-feld'); fs.mkdirSync(path.join(fd, '.taste-skill'), { recursive: true });
    const feldRows = fs.readFileSync('E:/tasteskill-test-255/r25-opus-feld/.taste-skill/sections.txt', 'utf8').split(/\r?\n/).filter(Boolean)
      .map((r) => r.startsWith('#first-sketch') ? r.replace(/\| shows [^|]+\| stand-in photograph/, '| shows nothing | client brief') : r);
    fs.writeFileSync(path.join(fd, '.taste-skill', 'sections.txt'), feldRows.join('\n') + '\n');
    const fp = spawnSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', '--no-recent', '--section-plan', '.taste-skill/sections.txt', '--page', 'service', '--trade', 'architecture', '--brief', 'Website for Atelier Feld, a four-person architecture studio in Vienna.', '--has', 'photo,pictures:5', '--carry', 'words,list,photos', '--action', 'contact', '--last-section', 'form', '--history', '.taste-skill/history.json', '--seed', '9300a1ba7c800957'], { cwd: fd, encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    assert.equal(fp.status, 0, 'two shows-nothing rows of five, one the closing form, plan: ' + fp.stderr.slice(0, 300));
    // (k) the scene's hold is one number: thumbnail-becomes-the-stage reads no hold option, its meta and the plan say so
    const tb = JSON.parse(read('assets/scenes/thumbnail-becomes-the-stage/meta.json')), tbjs = read('assets/scenes/thumbnail-becomes-the-stage/classic.js');
    assert(tb.hold === 1 && tb.holdOption === false && /hold: 1,/.test(tbjs) && !/hold\s+2\s+screens/.test(tbjs) && !/hold 1\.6/.test(tb.phone), 'the scene, its header and its meta say one hold');
    assert(/sceneMetaOf\(big\.id\)\.holdOption === false \? ' \(fixed by the scene: it reads no hold option\)'/.test(read('scripts/start.mjs')), 'the plan prints the fixed hold, never "up to 3", for it');
    // (m) the nav part has a slot for the booking panel; the gate reads it there
    const { BOOK_WHERE } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'hero-sig.mjs')).href);
    assert(/<details class="nav-book">\s*<summary class="ab__act btn btn--primary">/.test(read('assets/parts/nav-action-block.html')) && /in place of a nav part's own action/.test(BOOK_WHERE.nav), 'nav-action-block carries the booking panel slot');
    ok('item 5 (d to m): giant-word-behind fits ten letters and a longer name is not dealt it; the 3D piece named beside "no WebGL"; one statement-size heading; product-shown by height; picture-cover asks no bleed the plan did not deal; the turn\'s first row takes the scene; the closing form no text-only row; one hold number; the nav part\'s booking slot');
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
}
if (failed) { console.error(failed); process.exitCode = 1; }
else console.log('clean9-d: all passed');

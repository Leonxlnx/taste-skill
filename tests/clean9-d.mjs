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
//   TASTE_SKILL_TMP=<dir> node tests/clean9-d.mjs [--only 1,2,3,4,5]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';
import { studyLib } from '../skills/taste-skill/scripts/study-checks.mjs';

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
        const B = await t.ev(`(async () => { scrollTo(0, 0); return window.__st.bigCover(${JSON.stringify(id)}); })()`);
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
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
}
if (failed) { console.error(failed); process.exitCode = 1; }
else console.log('clean9-d: all passed');

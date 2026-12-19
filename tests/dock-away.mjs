#!/usr/bin/env node
// dock-away (fix-42 gate item 7, r20 Halde): the dealt nav-dock-bottom part as delivered passes the gate's bar-covers.
// The part's own demo page (assets/parts/nav-dock-bottom.html, its stylesheet links pointed at the kit) through
// consistency.mjs at 1440 and 390 (phone2 block): no bar-covers; the part as it was before (9fc38c9d, read from git
// when the repo has it) FAILed it. Then the behaviour in one headless Chrome at 1440: the dock is on the screen at the
// top, off it after reading down, back after a step up, back at the page's end, back when a link in it has the focus.
//   TASTE_SKILL_TMP=<dir> node tests/dock-away.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'dock-away-'));
const ok = (m) => console.log('ok - ' + m);
fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
fs.mkdirSync(path.join(TMP, 'parts'));
// the part page, its links to the kit pointed from parts/ to the junction; the web fonts left out (no network)
const local = (html) => html.replace(/<link rel="stylesheet" href="https:[^"]*">/g, '').replace(/(href|src)="\.\.\//g, '$1="../assets/');
const part = fs.readFileSync(path.join(SKILL, 'assets', 'parts', 'nav-dock-bottom.html'), 'utf8');
// (a longer stand-in page, so the walk reads the dock over several screens of running text)
const para = '<p style="max-width:none">Each bag names the farm, the lot and the day it left the drum; we roast on Fridays and post on Mondays, and a subscription can be paused from the account at any time without a fee.</p>';
const longer = (html) => html.replace(/(<section class="demo-next[^>]*><div class="wrap"><h2>[^<]*<\/h2>)/g, `$1${para.repeat(10)}`);
fs.writeFileSync(path.join(TMP, 'parts', 'now.html'), longer(local(part)));
let before = null;
try { before = execFileSync('git', ['show', '9fc38c9d:skills/taste-skill/assets/parts/nav-dock-bottom.html'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { /* not in this repo's history */ }
if (before) fs.writeFileSync(path.join(TMP, 'parts', 'before.html'), longer(local(before)));

const OTHERS = ['--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-motion', '--no-finish', '--no-study'];
async function gate(name) {
  const file = path.join(TMP, 'parts', name + '.html');
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(TMP, 'profile'), '--out', path.join(TMP, 'out-' + name), '--rules-widths', '1440,390', ...OTHERS], TMP, 600000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + String(r.error || r.stderr).slice(0, 600));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  assert.ok(!(rep.notChecked || []).some((x) => /^bar-covers/.test(String(x))), name + ': bar-covers not checked ' + JSON.stringify(rep.notChecked));
  return rep.widths.flatMap((w) => w.findings).filter((f) => f.check === 'bar-covers');
}
let failed = null;
try {
  const now = await gate('now');
  assert.deepEqual(now.map((f) => `${f.sev} ${f.sel}: ${f.msg}`), [], 'the part as delivered passes bar-covers');
  ok('the part as delivered: no bar-covers at 1440 and 390');
  if (before) {
    const was = await gate('before');
    assert(was.some((f) => f.sev === 'FAIL'), 'the part before fix-42 FAILed bar-covers: ' + JSON.stringify(was));
    ok('the part before (9fc38c9d) FAILed it: ' + was[0].msg.slice(0, 140));
  }
  // the behaviour at 1440
  const server = createStaticServer(TMP, { page: path.join(TMP, 'parts', 'now.html') });
  const port = await listenLocal(server, 5541, 5542);
  const chrome = startChrome({ base: path.join(TMP, 'chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
  try {
    await chrome.ready;
    const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p) => chrome.call(m, p, sessionId, 60000);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    const ev = async (expression) => { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/parts/now.html` });
    for (let i = 0; i < 100 && (await ev('document.readyState')) !== 'complete'; i++) await new Promise((x) => setTimeout(x, 100));
    // where the pill stands after a scroll to y (a few scroll events on the way, as a wheel gives)
    const at = (y) => ev(`(async () => { const from = scrollY; for (let k = 1; k <= 4; k++) { scrollTo(0, from + (${y} - from) * k / 4); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); } await new Promise((r) => setTimeout(r, 500)); const r = document.querySelector('[data-part="nav-dock-bottom"] .dock').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, hidden: document.querySelector('[data-part="nav-dock-bottom"]').hasAttribute('data-hidden'), max: document.documentElement.scrollHeight - innerHeight }; })()`);
    await new Promise((x) => setTimeout(x, 900));   // the entrance
    const top = await at(0);
    assert(top.bottom <= top.vh && !top.hidden, 'on the screen at the top: ' + JSON.stringify(top));
    assert(top.max > 1400, 'the stand-in page is long enough to read down: ' + JSON.stringify(top));
    const down = await at(900);
    assert(down.hidden && down.top >= down.vh, 'off the screen after reading down: ' + JSON.stringify(down));
    const up = await at(700);
    assert(!up.hidden && up.bottom <= up.vh, 'back after a step up: ' + JSON.stringify(up));
    await at(1000);
    const end = await at(top.max);
    assert(!end.hidden && end.bottom <= end.vh, 'back at the page\'s end: ' + JSON.stringify(end));
    await at(Math.round(top.max / 2));
    const mid = await at(Math.round(top.max / 2) + 200);
    assert(mid.hidden, 'away again while reading down: ' + JSON.stringify(mid));
    const focus = await ev(`(async () => { document.querySelector('[data-part="nav-dock-bottom"] .dock__links a').focus({ preventScroll: true }); await new Promise((r) => setTimeout(r, 500)); const r = document.querySelector('[data-part="nav-dock-bottom"] .dock').getBoundingClientRect(); return { bottom: Math.round(r.bottom), vh: innerHeight }; })()`);
    assert(focus.bottom <= focus.vh, 'back when a link in it has the focus: ' + JSON.stringify(focus));
    ok('at 1440: on the screen at the top, away while reading down, back on a step up, at the end and with the focus in it');
  } finally { try { await chrome.close(); } catch {} server.close(); }
} catch (e) { failed = e; }
finally { try { fs.unlinkSync(path.join(TMP, 'assets')); } catch { try { fs.rmdirSync(path.join(TMP, 'assets')); } catch {} } fs.rmSync(TMP, { recursive: true, force: true }); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('dock-away: all passed');

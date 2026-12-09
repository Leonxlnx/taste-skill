#!/usr/bin/env node
// fix-31 item 8c (r14 Fieldnote): the close-word close and its name line, plan and system.css agree. The rule
// (references/sections.md and sections-library.md, close-word; 25 Nov "no large footer wordmark by default"): the name
// across the .wrap is a large wordmark, so a quiet page shows it only with the dealt large wordmark, and then the
// footer's own name stays small; lively and loud pages show it. The plan said "then the name across the .wrap" on every
// page, while system.css hid it, and only when the close sat inside a footer.
//   the plan    a kept quiet plan with close-word: without the large wordmark the close line says to leave out
//               .close__word; with it the name shows as the page's large wordmark; a lively plan shows the name
//   the css     in a headless Chrome: a quiet page's .close__word in the last section of main is hidden without
//               footer[data-wordmark="large"] and shown with it (the footer's name then small); a loud page shows it
//   node tests/close-word.mjs [--no-browser]   (scratch in $TASTE_SKILL_TMP when set)
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'close-word-'));
const browser = !process.argv.includes('--no-browser');
const ok = (m) => console.log('ok - ' + m);
const cli = (args, cwd) => execFileSync(process.execPath, [path.join(SKILL, 'scripts/start.mjs'), ...args], { cwd, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });

// ---------------------------------------------------------------- the plan
// a first run deals; plan.json is set to close-word (with and without the large wordmark) and a second run with the
// same inputs keeps it and prints its close line
function closeLine(args, seed, set) {
  const dir = fs.mkdtempSync(path.join(TMP, 'plan-'));
  const run = () => cli(['plan', ...args, '--seed', seed, '--no-recent', '--history', path.join(dir, '.taste-skill/history.json')], dir);
  run();
  const file = path.join(dir, '.taste-skill/plan.json'), p = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.writeFileSync(file, JSON.stringify({ ...p, ...set }));
  const out = run(), kept = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(kept.close, 'close-word', 'the second run keeps the close: ' + kept.close);
  return { line: (out.match(/^ {2}close {2,}.*$/m) || [''])[0], temper: kept.temper };
}
// plan.json's wordmark.big says where the name stands large, once a page (fix-40: a name hero takes it, and then close-word
// leaves its name line out whatever the temper); each case pins it, since a fresh deal on a service page often makes the
// hero the name
const bare = closeLine(['--page', 'service', '--sections', '5'], 'cw-quiet', { close: 'close-word', footerWordmark: false, wordmark: { big: 'footer' } });
assert.equal(bare.temper, 'quiet');
assert.match(bare.line, /close-word: the h2 and the button on one row, without the name line: the name is large once a page, and here that is the footer, so leave out \.close__word/, bare.line);
assert.doesNotMatch(bare.line, /then the name across/, bare.line);
const named = closeLine(['--page', 'service', '--sections', '5'], 'cw-quiet', { close: 'close-word', footerWordmark: false, wordmark: { big: 'hero' } });
assert.match(named.line, /without the name line: the name is large once a page, and here that is the hero, so leave out \.close__word/, named.line);
const large = closeLine(['--page', 'service', '--sections', '5'], 'cw-quiet', { close: 'close-word', footerWordmark: true, wordmark: { big: 'close' } });
assert.match(large.line, /then the name across the \.wrap: it is the page's large wordmark \(the footer carries data-wordmark="large" and keeps its own name small\)/, large.line);
const loud = closeLine(['--page', 'gaming', '--sections', '5', '--temper', 'lively'], 'cw-lively', { close: 'close-word', wordmark: { big: 'close' } });
assert.notEqual(loud.temper, 'quiet');
assert.match(loud.line, /close-word: the h2 and the button on one row, then the name across the \.wrap; no picture/, loud.line);
const loudNamed = closeLine(['--page', 'gaming', '--sections', '5', '--temper', 'lively'], 'cw-lively', { close: 'close-word', wordmark: { big: 'hero' } });
assert.match(loudNamed.line, /without the name line: the name is large once a page, and here that is the hero/, loudNamed.line);
ok('the plan: close-word shows its name line only where the name stands large on the close (a quiet page with the large wordmark, a lively page), and leaves it out where the hero or the footer carries the name');

// ---------------------------------------------------------------- the css
if (browser) {
  fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
  const lib = (f) => import(new URL('../skills/taste-skill/scripts/' + f, import.meta.url).href);
  const { startChrome, CPU_GL } = await lib('lib/browser.mjs');
  const { serveFolder } = await lib('lib/serve.mjs');
  const page = (temper, wordmark) => `<!doctype html><html lang="en"${temper ? ` data-temper="${temper}"` : ''}><head><meta charset="utf-8"><title>Fieldnote</title><link rel="stylesheet" href="assets/system.css"></head><body>
<main><section class="hero"><div class="wrap"><h1>Notes that sort themselves</h1></div></section>
<section class="section closing" id="contact" aria-labelledby="close-h"><div class="wrap"><div class="closing__cta close--word"><div class="section-head--split"><div><h2 id="close-h">Twelve sessions sorted in an hour</h2></div><a class="btn btn--primary" href="#contact">Start a project</a></div><p class="close__word" aria-hidden="true">Fieldnote</p></div></div></section></main>
<footer class="footer"${wordmark ? ' data-wordmark="large"' : ''}><div class="wrap"><a class="nav__logo footer__mark" href="#top">Fieldnote</a></div></footer></body></html>`;
  const cases = { quiet: page('', false), wordmark: page('', true), loud: page('loud', false) };
  for (const [k, html] of Object.entries(cases)) fs.writeFileSync(path.join(TMP, k + '.html'), html);
  const srv = await serveFolder(TMP, { from: 5530, to: 5549 });
  const b = startChrome({ base: path.join(TMP, 'profile'), args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  const got = {};
  try {
    await b.ready;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p) => b.call(m, p, sessionId, 60000);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    const ev = async (expression) => { const r = await S('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text); return r.result.value; };
    for (const k of Object.keys(cases)) {
      await S('Page.navigate', { url: srv.url(path.join(TMP, k + '.html')) });
      for (let i = 0; i < 50; i++) { await new Promise((r) => setTimeout(r, 200)); if (await ev('document.readyState === "complete" && document.styleSheets.length > 0')) break; }
      got[k] = await ev(`(() => { const w = document.querySelector('.close__word'), m = document.querySelector('.footer__mark'); return { shown: getComputedStyle(w).display !== 'none' && w.getBoundingClientRect().height > 0, mark: parseFloat(getComputedStyle(m).fontSize) }; })()`);
    }
  } finally { await b.close(); await srv.close(); }
  assert.equal(got.quiet.shown, false, 'a quiet page without the large wordmark hides the close\'s name in main: ' + JSON.stringify(got));
  assert.equal(got.wordmark.shown, true, 'a quiet page with the large wordmark shows it: ' + JSON.stringify(got));
  assert.ok(got.wordmark.mark < 40 && Math.abs(got.wordmark.mark - got.quiet.mark) < 1, 'the footer\'s name stays small beside the close\'s name: ' + JSON.stringify(got));
  assert.equal(got.loud.shown, true, 'a loud page shows it: ' + JSON.stringify(got));
  ok(`the css: a quiet close's name in main hidden without the large wordmark, shown with it (footer name ${got.wordmark.mark}px), shown on a loud page`);
}

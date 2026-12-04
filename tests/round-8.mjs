#!/usr/bin/env node
// What the round-8 builders ran into (2.5.4), each fault both ways: the kit or the dealer that caused it, and the
// check that tells it.
//   node tests/round-8.mjs [--no-browser] [--only <group>]   (scratch in $TASTE_SKILL_TMP when set, else the OS temp
//   folder; the browser part runs the skill's own checkers on fixture pages, one headless Chrome at a time)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'round-8-'));
const browser = !process.argv.includes('--no-browser');
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : '';
const want = (group) => !only || only === group;
const ok = (m) => console.log('ok - ' + m);
const node = (args, cwd = TMP) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', windowsHide: true, timeout: 120000 });
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
if (browser) fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');

// consistency.mjs on one fixture page at 1440 (and more widths when asked): its findings
async function consistency(name, html, args = []) {
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, html);
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--profile', profile, '--out', path.join(TMP, name), ...args], TMP, 420000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  const f = rep.widths.flatMap((w) => w.findings);
  fs.writeFileSync(file + '.json', JSON.stringify(f, null, 1));
  return f;
}

// the palette tokens of a dark page (white action) and a light one (dark ink action, its inverse the accent)
const DARK = '--p-bg:#0f0f0f;--p-surface:#1a1a1a;--p-ink:#f2f2f2;--p-muted:#a0a0a0;--p-accent:#dafa9c;--p-accent-ink:#000000;--p-action:#ffffff;--p-action-ink:#0f0f0f;' +
  '--p-inv-bg:#f2f2f2;--p-inv-surface:#e5e5e5;--p-inv-ink:#0f0f0f;--p-inv-muted:#555555;--p-inv-accent:#0f0f0f;--p-inv-accent-ink:#ffffff;--p-inv-action:#0f0f0f;--p-inv-action-ink:#ffffff;';
const LIGHT = '--p-bg:#f5f3ee;--p-surface:#ebe7df;--p-ink:#1a2026;--p-muted:#555b60;--p-accent:#e0a83a;--p-accent-ink:#1a2026;--p-action:#1a2026;--p-action-ink:#ffffff;' +
  '--p-inv-bg:#1a2026;--p-inv-surface:#262c32;--p-inv-ink:#eef3f0;--p-inv-muted:#a3a8ab;--p-inv-accent:#e0a83a;--p-inv-accent-ink:#1a2026;--p-inv-action:#e0a83a;--p-inv-action-ink:#1a2026;';

// ---------------------------------------------------------------- 13: the button on a gradient band
// r8 Lumen: the show gradient's dark field took the page's inverse action (the kit read every .ts-gradient as an
// inverse ground): a near-black button on a near-black band. The tool now writes the band's own button pair, the kit
// falls back to the page's action on a dark page, and the gate measures a band button against the band's pixels.
if (want('band-button')) {
  const field = (tokens, args) => {
    const page = path.join(TMP, 'tokens.html');
    fs.writeFileSync(page, '<style>:root{' + tokens + '}</style>');
    const r = node([path.join(SKILL, 'tools/gradient.mjs'), ...args, '--from', page]);
    assert.equal(r.status, 0, r.stderr);
    const get = (k) => r.stdout.match(new RegExp('--gradient-' + k + ':\\s*(#[0-9a-f]{6})', 'i'))?.[1];
    return { action: get('action'), label: get('action-ink'), css: r.stdout, said: r.stderr };
  };
  const dark = field(DARK, ['--tier', 'show', '--preset', 'limb', '--seed', '146150', '--placement', 'ground', '--zone', 'left']);
  assert.equal(dark.action, '#ffffff', 'a dark page: the band keeps the page\'s own action');
  assert.match(dark.said, /Button on the band #ffffff/);
  const light = field(LIGHT, ['--tier', 'show', '--preset', 'limb', '--seed', '7', '--zone', 'left']);
  assert.equal(light.action, '#e0a83a', 'a light page: its dark action is lost on the dark show field, the inverse action holds');
  const quiet = field(LIGHT, ['--tier', 'quiet', '--preset', 'mist', '--seed', '7', '--zone', 'left']);
  assert.equal(quiet.action, '#1a2026', 'a light quiet field: the page\'s own action');
  // neither of the page's pairs holds: the band's own ink on its ground
  const none = field(DARK.replace('--p-action:#ffffff', '--p-action:#151515'), ['--tier', 'show', '--preset', 'limb', '--seed', '3', '--zone', 'left']);
  assert.equal(none.action, '#ffffff', 'no page pair holds: the band\'s ink');
  ok('the gradient tool writes the band\'s button pair: the page\'s action, else its inverse, else the band\'s ink');
  const css = fs.readFileSync(path.join(SKILL, 'assets/system.css'), 'utf8');
  assert.match(css, /html\[data-tone="dark"\] \.ts-gradient \.btn\.btn--primary \{ background: var\(--gradient-action, var\(--p-action\)\)/);
  ok('the kit pairs a gradient band\'s button with --gradient-action, the page\'s own action on a dark page');

  if (browser) {
    const band = (id, label, extra = '') => `<section class="section closing ts-gradient" id="${id}" data-text-zone="left"><div class="wrap"><div class="closing__cta close--type"><h2>Start with one call</h2><p>Lumen writes the follow-up while you talk.</p><a class="btn btn--primary" href="#${id}">${label}</a>${extra}</div></div></section>`;
    const toolCss = dark.css.replace('.ts-gradient {', '#tool.ts-gradient {');
    const html = `<!doctype html><html lang="en" data-type="software" data-tone="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Lumen: call notes for sales teams</title>
<link rel="stylesheet" href="assets/system.css"><style>:root{${DARK}--font-display:system-ui,sans-serif;--font-text:system-ui,sans-serif}
.ts-gradient{color:#ffffff;background-color:#0d0e11;background-image:radial-gradient(ellipse 106% 138% at 107% 146%, #0d0e11 46%, #51671a 82.4%, #f8ab94 83.4%, #cf862e 85%, #0d0e11 103%)}
#mid .btn.btn--primary{background:#3a3d44;color:#ffffff}
${toolCss}</style></head><body><main>
<section class="hero"><div class="wrap"><h1>Call notes for sales teams</h1><p class="t-lead">Lumen writes the follow-up while you talk, in your CRM by the time you hang up.</p></div></section>
${band('start', 'Try Lumen free')}${band('mid', 'Book a call review')}${band('tool', 'Open the sample notes')}
</main></body></html>`;
    const f = await consistency('band-button', html);
    const told = (id) => f.filter((x) => x.check === 'button-contrast' && (x.sel || '').includes('#' + id));
    assert.equal(told('start').length, 0, 'the kit\'s own band button holds on a dark page: ' + JSON.stringify(told('start')));
    assert.equal(told('tool').length, 0, 'the tool\'s band button holds: ' + JSON.stringify(told('tool')));
    assert.ok(told('mid').some((x) => x.sev === 'FAIL' && /gradient band/.test(x.msg)), 'a 1.8:1 button on a gradient band FAILs: ' + JSON.stringify(f.filter((x) => x.check === 'button-contrast')));
    ok('the gate measures a band button against the band\'s pixels (3:1): a 1.8:1 button FAILs, the kit\'s and the tool\'s pass');
  }
}

// ---------------------------------------------------------------- 16: two dealt combinations, as dealt
// The kit's own split hero with hero--peek and data-headline="across" (layout.css pushed the picture down by the
// side-by-side split's offset: 341 of the 420 px the peek needs at 1440x900), and the kit's close--form (a form panel
// across the whole .wrap: a band inside the section, SR-4). Built from the kit's hero-split demo as a builder would.
if (want('dealt-layouts') && browser) {
  let page = fs.readFileSync(path.join(SKILL, 'assets/layout/hero-split.html'), 'utf8')
    .replace('href="../system.css"', 'href="assets/system.css"').replace('href="../ui/cards.css"', 'href="assets/ui/cards.css"')
    .replace('href="layout.css"', 'href="assets/layout/layout.css"').replaceAll('src="img/', 'src="assets/layout/img/')
    .replace('src="layout.js"', 'src="assets/layout/layout.js"').replace('src="../system.js"', 'src="assets/system.js"')
    .split('\n').filter((l) => !/fonts\.(googleapis|gstatic)/.test(l)).join('\n')
    .replace('<section class="hero hero--split" data-enter="still"', '<section class="hero hero--split hero--peek" data-headline="across" data-enter="still"');
  assert.ok(page.includes('hero--peek" data-headline="across"'), 'the demo hero took the dealt classes');
  const form = '<div class="closing__cta close--form"><div class="section-head"><h2 id="close-h">Saturdays in June are half booked</h2><p>We reply within a day with the date and the price.</p></div>' +
    '<form class="form close__form" action="mailto:book@saltmarsh.example" method="post" enctype="text/plain" novalidate>' +
    ['Name:name:text', 'Email:email:email', 'Date:date:date', 'Guests:guests:text'].map((f) => { const [l, n, t] = f.split(':'); return `<div class="field"><label for="f-${n}">${l}</label><input id="f-${n}" name="${n}" type="${t}" required></div>`; }).join('') +
    '<div class="btn-row"><button class="btn btn--primary" type="submit">Ask for a date</button></div><p class="terms">Opens your email with the request filled in.</p></form></div>';
  const at = page.indexOf('<div class="closing__cta close--type">'), end = page.indexOf('</section>', at);
  const cut = page.lastIndexOf('</div>', page.lastIndexOf('</div>', end) - 1);
  page = page.slice(0, at) + form + page.slice(cut + 6);
  assert.ok(page.includes('close--form') && !page.includes('close--type'), 'the demo close is the form close');
  const file = path.join(TMP, 'dealt-layouts.html');
  fs.writeFileSync(file, page);
  const r = await runCheck([path.join(SKILL, 'assets/layout/check.mjs'), '--url', file, '--profile', profile, '--sizes', '1440x900,390x844', '--json', '--no-stress', '--still'], TMP, 300000);
  assert.ok(!r.timedOut && [0, 1].includes(r.status), 'check.mjs ran: ' + (r.error || r.stderr));
  const rows = JSON.parse(r.stdout);
  const fold = rows.flatMap((row) => row.findings.filter((f) => /hero-fold|hero-screen/.test(f.rule)).map((f) => row.size + ' ' + f.rule + ': ' + f.detail));
  assert.deepEqual(fold, [], 'the peek hero with the headline across shows its window as dealt');
  const f = await consistency('dealt-layouts', fs.readFileSync(file, 'utf8'), ['--page', 'service']);
  const sr = f.filter((x) => ['hero-screen', 'one-section'].includes(x.check) && x.sev === 'FAIL');
  assert.deepEqual(sr.map((x) => x.check + ': ' + x.msg), [], 'the dealt peek hero and close--form pass SR-1 and SR-4');
  ok('the kit\'s peek hero with the headline across and its close--form pass the gate as dealt (1440x900, 390)');
}

if (browser) {
  // the kit link first, alone (a non-recursive rmdir removes a junction, never what it points at), then the scratch
  try { fs.rmdirSync(path.join(TMP, 'assets')); } catch { try { fs.unlinkSync(path.join(TMP, 'assets')); } catch { /* gone */ } }
}
if (!fs.existsSync(path.join(TMP, 'assets'))) fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 3 });
console.log('round-8: all passed');

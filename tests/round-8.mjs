#!/usr/bin/env node
// What the round-8 builders ran into (2.5.4), each fault both ways: the kit or the dealer that caused it, and the
// check that tells it.
//   node tests/round-8.mjs [--no-browser] [--only <group>]   (scratch in $TASTE_SKILL_TMP when set, else the OS temp
//   folder; the browser part runs the skill's own checkers on fixture pages, one headless Chrome at a time)
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCheck, runCheckSync } from './run-check.mjs';
// the machine's recent deals (assets/layout/recent.mjs, on by default) stay out of this test's draws unless it names a file
process.env.TASTE_SKILL_RECENT ||= 'off';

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
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--profile', profile, '--out', path.join(TMP, name), '--no-rules', '--no-motion', ...args], TMP, 420000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  const f = rep.widths.flatMap((w) => w.findings);
  fs.writeFileSync(file + '.json', JSON.stringify(f, null, 1));
  return f;
}

// one page in the skill's own headless Chrome (lib/browser.mjs, a fresh profile under the given one, removed at close),
// served from the scratch folder (lib/serve.mjs); fn gets ev(expression), S(method, params) and the console messages
async function withPage(name, html, fn, { width = 1440, height = 900, reduced = false } = {}) {
  const lib = (f) => import(new URL('../skills/taste-skill/scripts/' + f, import.meta.url).href);
  const { startChrome, CPU_GL } = await lib('lib/browser.mjs');
  const { serveFolder } = await lib('lib/serve.mjs');
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, html);
  const srv = await serveFolder(TMP, { from: 5490, to: 5509 });
  const b = startChrome({ base: profile, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, `--window-size=${width},${height}`] });
  const consoleLines = [];
  try {
    await b.ready;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p) => b.call(m, p, sessionId, 60000);
    b.on((m) => {
      if (m.sessionId !== sessionId) return;
      if (m.method === 'Runtime.consoleAPICalled') consoleLines.push(m.params.type + ': ' + m.params.args.map((x) => x.value ?? x.description).join(' '));
      if (m.method === 'Runtime.exceptionThrown') consoleLines.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
      if (m.method === 'Log.entryAdded' && !/favicon\.ico/.test(m.params.entry.url || '')) consoleLines.push(m.params.entry.level + ': ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
    });
    await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable');
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    if (reduced) await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const ev = async (expression) => { const r = await S('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await S('Page.navigate', { url: srv.url(file) });
    for (let i = 0; i < 50; i++) { await new Promise((r) => setTimeout(r, 200)); if (await ev('document.readyState === "complete"')) break; }
    await new Promise((r) => setTimeout(r, 400));
    return await fn({ ev, S, consoleLines });
  } finally { await b.close(); await srv.close(); }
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

// ---------------------------------------------------------------- 13b: the secondary button on a gradient band
// fix-12 left it: the secondary on .ts-gradient took the page's ground as its fill (--p-bg: dark on a dark page's dark
// band, a 1.06:1 box). It now has no fill: its label and outline are the band's ink, which the tool holds at 4.5:1 or
// more against the band's text zone, and the gate reads a button with no fill on a band against the band's pixels.
if (want('band-secondary')) {
  const field = (tokens, args) => {
    const page = path.join(TMP, 'tokens-2.html');
    fs.writeFileSync(page, '<style>:root{' + tokens + '}</style>');
    const r = node([path.join(SKILL, 'tools/gradient.mjs'), ...args, '--from', page]);
    assert.equal(r.status, 0, r.stderr);
    const m = r.stderr.match(/Secondary on the band: no fill, label and outline (#[0-9a-f]{6}) \S+ ([\d.]+):1 against the text zone/i);
    assert.ok(m, 'the tool names the secondary: ' + r.stderr);
    const ink = r.stdout.match(/--gradient-ink:\s*(#[0-9a-f]{6})/i)?.[1];
    return { label: m[1], ratio: +m[2], ink, css: r.stdout };
  };
  const runs = [
    ['a dark page, show field', DARK, ['--tier', 'show', '--preset', 'limb', '--seed', '146150', '--placement', 'ground', '--zone', 'left']],
    ['a light page, show field', LIGHT, ['--tier', 'show', '--preset', 'limb', '--seed', '7', '--zone', 'left']],
    ['a light page, show field, text zone top', LIGHT, ['--tier', 'show', '--preset', 'occult', '--seed', '11', '--zone', 'top']],
    ['a light page, quiet field', LIGHT, ['--tier', 'quiet', '--preset', 'mist', '--seed', '7', '--zone', 'left']],
    ['a dark page, quiet field', DARK, ['--tier', 'quiet', '--preset', 'mist', '--seed', '9', '--zone', 'left']],
  ].map(([what, tokens, args]) => [what, field(tokens, args)]);
  for (const [what, f] of runs) {
    assert.equal(f.label, f.ink, what + ': the secondary takes the band\'s ink');
    assert.ok(f.ratio >= 4.5, what + ': the band\'s ink holds 4.5:1 against the text zone, got ' + f.ratio);
  }
  ok('the gradient tool measures the band\'s secondary (no fill, the band\'s ink) at 4.5:1 or more: ' + runs.map(([, f]) => f.ratio.toFixed(1)).join(', '));
  const css = fs.readFileSync(path.join(SKILL, 'assets/system.css'), 'utf8');
  assert.match(css, /:root \.ts-gradient \.btn\.btn--secondary \{ background: transparent; color: var\(--gradient-ink, currentColor\); border-color: var\(--gradient-ink, currentColor\); \}/);
  ok('the kit\'s secondary on a gradient band has no fill and takes --gradient-ink for its label and outline');

  if (browser) {
    const band = (id, second) => `<section class="section closing ts-gradient" id="${id}" data-text-zone="left"><div class="wrap"><div class="closing__cta close--type"><h2>Start with one call</h2><p>Lumen writes the follow-up while you talk.</p><div class="btn-row"><a class="btn btn--primary" href="#${id}">Try Lumen free</a><a class="btn btn--secondary" href="#${id}-b">${second}</a></div></div></div></section>`;
    const toolCss = runs[0][1].css.replace('.ts-gradient {', '#tool.ts-gradient {');
    const html = `<!doctype html><html lang="en" data-type="software" data-tone="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Lumen: call notes for sales teams</title>
<link rel="stylesheet" href="assets/system.css"><style>:root{${DARK}--font-display:system-ui,sans-serif;--font-text:system-ui,sans-serif}
.ts-gradient{color:#ffffff;background-color:#0d0e11;background-image:radial-gradient(ellipse 106% 138% at 107% 146%, #0d0e11 46%, #51671a 82.4%, #f8ab94 83.4%, #cf862e 85%, #0d0e11 103%)}
#mid .btn.btn--secondary{color:#4a4d55;border-color:#4a4d55}
${toolCss}</style></head><body><main>
<section class="hero"><div class="wrap"><h1>Call notes for sales teams</h1><p class="t-lead">Lumen writes the follow-up while you talk, in your CRM by the time you hang up.</p></div></section>
${band('start', 'Read a sample note')}${band('mid', 'See the team plan')}${band('tool', 'Watch a two minute tour')}
</main></body></html>`;
    // the rendered pair, read in the page: no fill, the band's ink
    const looks = await withPage('band-secondary-look', html, ({ ev }) => ev(`['start','mid','tool'].map((id) => { const c = getComputedStyle(document.querySelector('#' + id + ' .btn--secondary')); return [c.backgroundColor, c.color, c.borderTopColor]; })`));
    assert.deepEqual(looks[0], ['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)', 'rgb(255, 255, 255)'], 'a band written by hand: no fill, the band\'s own colour: ' + JSON.stringify(looks[0]));
    assert.deepEqual(looks[2], ['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)', 'rgb(255, 255, 255)'], 'the tool\'s band: --gradient-ink: ' + JSON.stringify(looks[2]));
    const f = await consistency('band-secondary', html);
    const told = (label) => f.filter((x) => x.check === 'button-contrast' && (x.text || '').startsWith(label));
    assert.equal(told('Read a sample').length, 0, 'the kit\'s secondary holds on a dark page\'s dark band: ' + JSON.stringify(told('Read a sample')));
    assert.equal(told('Watch a two').length, 0, 'the kit\'s secondary holds on the tool\'s band: ' + JSON.stringify(told('Watch a two')));
    assert.ok(told('See the team').some((x) => x.sev === 'WARN' && /no fill on a gradient band/.test(x.msg) && /needs 4\.5:1/.test(x.msg)), 'a grey label with no fill on a gradient band is told: ' + JSON.stringify(f.filter((x) => x.check === 'button-contrast')));
    ok('the gate reads a button with no fill on a gradient band against the band\'s pixels (4.5:1): the kit\'s secondary passes, a grey label is told');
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
  // fix-30: the split takes the quiet and the large scale; large sets the headline at 44px on three lines at 390, and
  // the window still shows its 300px there (the peek hero's air under the nav is --hgap on a phone)
  const large = path.join(TMP, 'dealt-layouts-large.html');
  fs.writeFileSync(large, page.replace('hero--peek" data-headline="across"', 'hero--peek" data-headline="across" data-hero-scale="large"'));
  const rl = await runCheck([path.join(SKILL, 'assets/layout/check.mjs'), '--url', large, '--profile', profile, '--sizes', '390x844', '--json', '--no-stress', '--still'], TMP, 300000);
  assert.ok(!rl.timedOut && [0, 1].includes(rl.status), 'check.mjs ran: ' + (rl.error || rl.stderr));
  const foldLarge = JSON.parse(rl.stdout).flatMap((row) => row.findings.filter((f) => /hero-fold|hero-screen/.test(f.rule)).map((f) => row.size + ' ' + f.detail));
  assert.deepEqual(foldLarge, [], 'the peek hero at the large scale shows its window on a phone');
  const f = await consistency('dealt-layouts', fs.readFileSync(file, 'utf8'), ['--page', 'service']);
  const sr = f.filter((x) => ['hero-screen', 'one-section'].includes(x.check) && x.sev === 'FAIL');
  assert.deepEqual(sr.map((x) => x.check + ': ' + x.msg), [], 'the dealt peek hero and close--form pass SR-1 and SR-4');
  ok('the kit\'s peek hero with the headline across and its close--form pass the gate as dealt (1440x900, 390; the large headline at 390 too)');
}

// ---------------------------------------------------------------- 2: a phone as the product view
// r8 Pebble (a phone-only app): its phone in the hero was told view-thin against the 880 x 480 hero-window rule, which
// a phone cannot meet. A portrait view now has its own minimum (PHONE_VIEW, 300 x 600 at 1440, its screen filled), in
// the check and in compose.md, craft.md and references/kit.md. The craft pair's finished phone passes; its crude phone is told.
if (want('phone-view')) {
  const { PHONE_VIEW } = await import('../skills/taste-skill/scripts/craft-checks.mjs');
  assert.deepEqual(PHONE_VIEW, { w: 300, h: 600 });
  for (const [file, re] of [['references/compose.md', /300 × 600px at 1440 with its screen filled/], ['references/kit.md', /a phone as the view at least 300 × 600px, its screen filled/], ['references/craft.md', /A phone is at least 300 × 600 px at 1440, its screen filled/]]) {
    assert.match(fs.readFileSync(path.join(SKILL, file), 'utf8'), re, file + ' gives the phone view its minimum');
  }
  ok('one phone-view minimum: PHONE_VIEW, compose.md, craft.md and references/kit.md say 300 x 600 at 1440');
  if (browser) {
    const pair = fs.readFileSync(path.join(SKILL, 'assets/craft/pairs/phone-app.html'), 'utf8');
    const styles = [...pair.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    // each phone runs from its own div to the marker after it (the finished phone's fourth comment, the crude one's
    // stat): a marker that is gone would slice to the end of the file and break the fixture page, so both must be found
    const cut = (from, to) => { const a = pair.indexOf(from), b = pair.indexOf(to, a); assert.ok(a > 0 && b > a, 'the pair has ' + from + ' and then ' + to); return pair.slice(a, b); };
    const finished = cut('<div class="ph" role="img"', '<!-- 4. ').replace('<div class="ph" role="img"', '<div class="ph" data-ui role="img"');
    const crude = cut('<div class="cr-phone" role="img"', '<p class="cr-stat">').replace('<div class="cr-phone" role="img"', '<div class="cr-phone" data-ui role="img"');
    assert.ok(finished.length > 2000 && crude.length > 200, 'the pair\'s two phones were found');
    const html = `<!doctype html><html lang="en" data-type="software"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pebble: a habit tracker for iPhone and Android</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/layout/layout.css"><style>${styles}
.stage{position:relative}</style></head><body><main>
<section class="hero hero--split" id="hero"><div class="wrap"><div class="hero-text grid hero__grid">
<div class="hero__text span-7"><h1>A habit tracker that takes one tap a day</h1><p class="hero__lead">Pebble is a habit app for iPhone and Android: tap each habit once a day and read every streak at a glance.</p><div class="btn-row"><a class="btn btn--primary" href="#today">Download the app</a></div></div>
<div class="hero__media span-5 start-8" data-pair="phone-app"><figure class="finished" style="margin:0"><div class="stage" style="height:720px;aspect-ratio:auto">${finished}</div></figure></div>
</div></div></section>
<section class="section" id="today"><div class="wrap grid"><div class="span-5"><h2>One tap a habit</h2><p>Each habit waits for its tap and keeps its streak.</p></div>
<div class="span-7" data-pair="phone-app"><figure class="crude" style="margin:0"><div class="stage" style="height:420px;aspect-ratio:auto">${crude}</div></figure></div></div></section>
</main></body></html>`;
    const f = await consistency('phone-view', html, ['--widths', '1440,390']);
    const thin = (id) => f.filter((x) => x.check === 'view-thin' && x.sel === '#' + id);
    assert.deepEqual(thin('hero').map((x) => x.msg), [], 'the finished phone (304 x 640, its screen filled) is no thin view');
    assert.ok(thin('today').some((x) => /^a phone view: 140 × 290px/.test(x.msg) && /300 × 600px/.test(x.fix || '')), 'the crude 140 x 290 phone is told against the phone minimum: ' + JSON.stringify(thin('today')));
    ok('view-thin holds a phone to the phone minimum: the pair\'s finished phone passes in the hero, the crude one is told');
  }
}

// ---------------------------------------------------------------- 12: a move the visitor drives
// r8 Lumen: data-m-progress followed the scroll only, so a signature move driven by a slider or buttons needed its own
// script. data-m-progress="#id" now binds --p to a range, a select or a group of buttons with data-m-value; an id that
// names nothing loads nothing and says so once; the scroll mode is unchanged.
if (want('control-progress')) {
  const motionMd = fs.readFileSync(path.join(SKILL, 'references/motion.md'), 'utf8');
  assert.match(motionMd, /data-m-progress="#wall-slider"/);
  assert.match(fs.readFileSync(path.join(SKILL, 'references/kit.md'), 'utf8'), /Show the result of the visitor’s action with `data-m-progress`/);
  ok('motion.md documents the control-driven progress; references/kit.md\'s signature line names it');
  if (browser) {
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Kestrel: the wall, twice</title><link rel="stylesheet" href="assets/system.css"></head><body><main>
<section data-own="wall" id="wall"><div class="wrap"><h2>One wall, twice</h2>
<input type="range" id="sweep" min="0" max="10" value="5" aria-label="Sweep the thermal view">
<div id="by-range" data-m-progress="#sweep" style="height:8px;width:calc(var(--p, 1) * 100%);background:#222"></div>
<select id="mode" aria-label="View"><option>Eye</option><option selected>Both</option><option>Heat</option></select>
<div id="by-select" data-m-progress="#mode"></div>
<div id="modes" role="group" aria-label="Palette"><button type="button" data-m-value="0">Eye</button><button type="button" data-m-value="0.5">Both</button><button type="button" data-m-value="1" aria-pressed="true">Heat</button></div>
<div id="by-buttons" data-m-progress="#modes"></div>
<div id="lost" data-m-progress="#nowhere"></div>
<div id="scroll" data-m-progress></div>
</div></section></main><script type="module" src="assets/motion/motion.js"></script></body></html>`;
    for (const reduced of [false, true]) {
      await withPage('control-progress', html, async ({ ev, consoleLines }) => {
        const p = (id) => ev(`document.getElementById('${id}').style.getPropertyValue('--p')`);
        assert.equal(await p('by-range'), '0.5000', 'a range binds --p to its value');
        await ev(`(() => { const s = document.getElementById('sweep'); s.value = 8; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
        assert.equal(await p('by-range'), '0.8000', 'the range moves --p at once');
        assert.equal(await p('by-select'), '0.5000', 'a select binds --p to the chosen option\'s place');
        assert.equal(await p('by-buttons'), '1.0000', 'the pressed button sets --p');
        await ev(`document.querySelector('#modes [data-m-value="0"]').click()`);
        assert.equal(await p('by-buttons'), '0.0000', 'another button moves --p');
        assert.equal(await ev(`[...document.querySelectorAll('#modes [data-m-value]')].map((b) => b.getAttribute('aria-pressed')).join(',')`), 'true,false,false', 'aria-pressed follows the pressed button');
        // the page calls refresh after adding markup: nothing is bound twice, nothing said twice
        await ev(`import('./assets/motion/motion.js').then((m) => m.refresh())`);
        await ev(`document.querySelector('#modes [data-m-value="0.5"]').click()`);
        assert.equal(await p('by-buttons'), '0.5000');
        assert.equal(await p('lost'), '', 'an id that names no control leaves the CSS fallback');
        assert.equal(consoleLines.filter((l) => /names no control/.test(l)).length, 1, 'said once: ' + JSON.stringify(consoleLines));
        assert.equal(await p('scroll'), '1', 'the scroll mode keeps its still state in a still shot');
      }, { reduced });
    }
    ok('data-m-progress="#id" follows a range, a select and a group of buttons, with and without reduced motion; a lost id says so once');
  }
}

// ---------------------------------------------------------------- 14: one headline length
// r8 Lumen: the centred hero's maxChars of 36 (its h1 at 16ch) cut a headline that the quiet-size rule (45 characters on
// two lines at 1440) and check.mjs's hero-lines allow. One number: heroes.json twoLineChars, read by check.mjs, and the
// maxChars of every hero at the quiet h1 size.
if (want('headline-length')) {
  const H = JSON.parse(fs.readFileSync(path.join(SKILL, 'assets/layout/heroes.json'), 'utf8'));
  assert.equal(H.twoLineChars, 45);
  for (const id of ['split', 'product', 'film', 'centred']) assert.equal(H.heroes.find((h) => h.id === id).h1.maxChars, H.twoLineChars, id + ' takes the two-line length');
  const check = fs.readFileSync(path.join(SKILL, 'assets/layout/check.mjs'), 'utf8');
  // 2.5.4 (the owner's rule): every headline, short or long, stands on 2 lines at a desktop width and 3 on a phone
  assert.match(check, /const limit = h && \(W >= 700 \? 2 : W <= 420 \? Math\.min\(3, h\.h1\.lines\[1\]\) : null\)/);
  assert.doesNotMatch(check, /authored\.length <= 45/);
  assert.match(fs.readFileSync(path.join(SKILL, 'assets/layout/layout.css'), 'utf8'), /\.hero--centred h1 \{ max-width: 24ch; \}/);
  assert.match(fs.readFileSync(path.join(SKILL, 'references/layout-v4.md'), 'utf8'), /45 characters or fewer fits two desktop lines \(`heroes.json` twoLineChars\)/);
  ok('one headline length: twoLineChars 45 in heroes.json, check.mjs and the quiet-size heroes; the centred h1 holds it on two lines');
}

// ---------------------------------------------------------------- 4: a Quickstart only where there is a setup step
// r8 Pebble (a habit app): the plan told every software page to link its setup section as Quickstart. Now a developer
// tool or software with a setup step links a Quickstart; a consumer app's route is its download or store link.
if (want('quickstart')) {
  const nav = (args) => {
    const dir = fs.mkdtempSync(path.join(TMP, 'plan-'));
    fs.mkdirSync(path.join(dir, '.taste-skill'));
    const r = node([path.join(SKILL, 'scripts/start.mjs'), 'plan', '--page', 'software', '--has', 'ui', '--no-recent', '--no-record', ...args], dir);
    assert.equal(r.status, 0, r.stderr);
    return (r.stdout.match(/^  nav  .*$/m) || [''])[0];
  };
  assert.match(nav(['--trade', 'devtool', '--brief', 'A CLI that syncs two databases']), /link the setup section as Quickstart/);
  assert.match(nav(['--brief', 'A self-hosted analytics tool: install it with one docker command']), /link the setup section as Quickstart/);
  const app = nav(['--action', 'link', '--brief', 'Pebble is a habit app for iPhone and Android']);
  assert.match(app, /the route is the download or store link/);
  assert.doesNotMatch(app, /as Quickstart/);
  assert.doesNotMatch(nav(['--brief', 'A scheduling tool for small clinics']), /link the setup section as Quickstart/);
  for (const f of ['references/sections.md', 'references/system.md']) assert.match(fs.readFileSync(path.join(SKILL, f), 'utf8'), /developer tool or software with a setup step/);
  ok('a Quickstart only for a developer tool or a setup step; a consumer app routes to its download or store link');
}

// ---------------------------------------------------------------- 5: --has art is the client's artwork, named in the brief
// r8 Pebble: --has art (meant as art the builder would draw) made the plan take its palette "from the art". The flag
// is the client's own artwork in hand; the planner leaves it out, and says so, when the brief names none.
if (want('has-art')) {
  const plan = (brief) => {
    const dir = fs.mkdtempSync(path.join(TMP, 'plan-'));
    fs.mkdirSync(path.join(dir, '.taste-skill'));
    const r = node([path.join(SKILL, 'scripts/start.mjs'), 'plan', '--page', 'software', '--has', 'ui,art', '--brief', brief, '--no-recent', '--no-record'], dir);
    assert.equal(r.status, 0, r.stderr);
    return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill/plan.json'), 'utf8')) };
  };
  const none = plan('A habit app for iPhone and Android with a pebble mascot');
  assert.equal(none.p.temper, 'lively');
  assert.notEqual(none.p.palette, 'art', 'no client artwork in the brief: no palette taken from it');
  assert.match(none.out, /^  art +left out: --has art is the client's own artwork in hand, and the brief names none/m);
  const named = plan('A habit app for iPhone and Android; the client supplies its illustrations of the pebble mascot');
  assert.equal(named.p.palette, 'art', 'artwork the brief names is planned on');
  assert.match(named.out, /^  art +the client's own artwork, named in the brief/m);
  assert.match(fs.readFileSync(path.join(SKILL, 'references/kit.md'), 'utf8'), /`art` is the client's own artwork in hand, named in the brief, never art you will draw/);
  ok('--has art is planned only when the brief names the client\'s artwork, and the plan says what it means');
}

// ---------------------------------------------------------------- 7, 8, 9: the kit's parts on a loud dark page
// r8 Moss & Ember (a loud game on a dark page): footer-statement drew a light sand slab with an ink button (same-action
// against the page's own button); the kit's collectible card had its type lines told visual-caption; and compose.md's
// centred reading column was told half-empty once it held a picture. One page, one checker run.
if (want('dark-kit') && browser) {
  const demo = fs.readFileSync(path.join(SKILL, 'assets/expressive/demo.html'), 'utf8');
  const card = demo.slice(demo.indexOf('<article class="span-4" data-collectible>'), demo.indexOf('</article>', demo.indexOf('<article class="span-4" data-collectible>')) + 10);
  assert.ok(card.includes('class="ex-type"'), 'the kit\'s collectible card was found');
  const picture = (w, h, label) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}" style="display:block;max-width:100%;height:auto"><defs><linearGradient id="g${w}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d4a3e"/><stop offset=".5" stop-color="#6f8f5a"/><stop offset="1" stop-color="#c9b37a"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g${w})"/><circle cx="${w * .3}" cy="${h * .4}" r="${h * .2}" fill="#f4e3b0"/><path d="M0 ${h * .8} Q ${w * .5} ${h * .55} ${w} ${h * .8} V ${h} H 0 Z" fill="#1d2b25"/></svg>`;
  const words = 'The forest floor gives way under the third lantern, and the run goes on below it, darker and quicker. Each lantern you light keeps one room of the forest open on the next run.';
  const html = `<!doctype html><html lang="en" data-type="software" data-tone="dark" data-ground="sand" data-temper="loud"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Moss and Ember: a pixel-art roguelike game</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/expressive/expressive.css"><style>:root{${DARK.replace('--p-bg:#0f0f0f;', '--p-bg:#06151a;').replace('--p-action:#ffffff;--p-action-ink:#0f0f0f;', '--p-action:#ffc24a;--p-action-ink:#111111;')}--font-display:system-ui,sans-serif;--font-text:system-ui,sans-serif}
.reading-column{max-width:680px;margin-inline:auto}.side-column{max-width:600px}</style></head><body><main>
<section class="hero"><div class="wrap"><h1>A roguelike under the forest floor</h1><p class="t-lead">${words}</p><div class="btn-row"><a class="btn btn--primary" href="#buy">Buy on Steam</a></div></div></section>
<section class="section" id="relics"><div class="wrap"><div class="section-head"><h2>Six of the forty relics</h2><p>Each relic changes one rule of the run. You keep the ones you find.</p></div><div class="grid">${card}</div></div></section>
<section class="section" id="story"><div class="wrap"><div class="reading-column"><h2>Why the lanterns go out</h2><p>${words}</p><figure style="margin:24px 0">${picture(680, 383, 'The sunken forest with one lantern lit')}</figure><p>${words}</p></div></div></section>
<section class="section" id="aside"><div class="wrap"><div class="side-column"><h2>The makers</h2><p>${words}</p><figure style="margin:24px 0">${picture(600, 338, 'Three makers at a campfire')}</figure></div></div></section>
<section class="section" id="coffee"><div class="wrap grid"><figure class="frame frame--photo" style="margin:0;grid-column:7 / -1"><img src="data:image/svg+xml;utf8,${encodeURIComponent(picture(560, 420, 'x').replace(' role="img" aria-label="x"', ' xmlns="http://www.w3.org/2000/svg"'))}" width="560" height="420" alt="Filter coffee poured at the counter" style="display:block;width:100%;height:auto"></figure><div class="span-5"><h2>Filter coffee</h2><p>${words}</p></div></div></section>
<section class="section closing footer--statement" data-family="closing-action" id="buy"><div class="wrap"><div class="closing__cta close--type"><h2>Four lanterns are out. You have twenty minutes.</h2><a class="btn btn--primary" href="#buy">Buy on Steam</a></div></div></section>
</main></body></html>`;
  const f = await consistency('dark-kit', html);
  const of = (check, id) => f.filter((x) => x.check === check && (!id || (x.sel || '').includes(id)));
  assert.deepEqual(of('same-action').filter((x) => x.sev === 'FAIL').map((x) => x.msg), [], 'footer-statement on a dark page keeps the page\'s button');
  assert.deepEqual(of('visual-caption').map((x) => x.msg), [], 'the collectible card\'s own lines are no captions');
  assert.deepEqual(of('half-empty', '#story').map((x) => x.msg), [], 'a centred reading column with its picture is not half-empty');
  assert.ok(of('half-empty', '#aside').some((x) => x.sev === 'FAIL'), 'a narrow column at one side is still half-empty: ' + JSON.stringify(of('half-empty')));
  // row-gap names the usual cause: the split's other half placed on another row (r8 Fika: a photograph given
  // grid-column 7 / -1 ahead of its text, which auto-placement put below it)
  assert.ok(of('row-gap', '#coffee').some((x) => /sits on another row: put both on one row/.test(x.msg)), 'row-gap names the split\'s other half: ' + JSON.stringify(of('row-gap')));
  ok('on a dark page: footer-statement keeps the page\'s action, the collectible card is no caption, a centred reading column holds its picture');
}

// ---------------------------------------------------------------- 10: the world hero's subject on a phone
// r8 Moss: the world hero (a drawing in a slice viewBox) showed the middle of the scene at 390 and hid the knight at its
// left. data-focus="x y" on the svg keeps that point in view at every width (layout.js); the plan's hero line asks for it.
if (want('world-focus')) {
  const startSrc = fs.readFileSync(path.join(SKILL, 'scripts/start.mjs'), 'utf8');
  assert.match(startSrc, /name the subject\\'s place with data-focus="x y" on the svg/);
  ok('the plan\'s world hero line asks for the subject\'s place (data-focus) or a phone composition');
  if (browser) {
    const world = (id, focus) => `<section class="hero hero--photo" data-view="world" id="${id}"><svg class="hero__bg" viewBox="0 0 112 64" role="img" aria-label="The knight at the forest's edge" preserveAspectRatio="xMidYMid slice"${focus ? ` data-focus="${focus}"` : ''}><rect width="112" height="64" fill="#0d2b2b"/><rect id="${id}-subject" x="10" y="28" width="8" height="14" fill="#ffc24a"/></svg><div class="wrap"><div class="hero-text"><div class="hero__text" data-plate="panel"><h1>Moss and Ember</h1></div></div></div></section>`;
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Moss and Ember</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/layout/layout.css"></head><body><main>${world('focused', '0.125 0.55')}${world('plain', '')}</main><script type="module" src="assets/layout/layout.js"></script></body></html>`;
    await withPage('world-focus', html, async ({ ev }) => {
      const box = (id) => ev(`(() => { const r = document.getElementById('${id}-subject').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; })()`);
      const [l, r] = await box('focused');
      assert.ok(l >= 0 && r <= 390, 'the focused subject is in view at 390: ' + [l, r]);
      const [pl, pr] = await box('plain');
      assert.ok(pr <= 0 || pl >= 390, 'without data-focus the centred slice leaves it out (the r8 fault): ' + [pl, pr]);
    }, { width: 390, height: 844 });
    ok('data-focus keeps the world hero\'s subject in a phone\'s slice; without it the centred slice hides it');
  }
}

// ---------------------------------------------------------------- 11: data-ui with a name that is no fragment
// r8 Lumen: data-ui="call-clock" on its own view made ui.js ask for assets/ui/call-clock/fragment.css and fragment.js.
// An unknown name now loads nothing and says so once; the names are listed where a builder reads them.
if (want('ui-names')) {
  const { FRAGMENTS } = await import('../skills/taste-skill/assets/ui/ui.js').catch(() => ({}));
  const folders = fs.readdirSync(path.join(SKILL, 'assets/ui'), { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(SKILL, 'assets/ui', d.name, 'meta.json'))).map((d) => d.name).sort();
  const index = JSON.parse(fs.readFileSync(path.join(SKILL, 'assets/ui/index.json'), 'utf8')).fragments.map((f) => f.name || f.id).sort();
  const listed = FRAGMENTS ? [...FRAGMENTS].sort() : (fs.readFileSync(path.join(SKILL, 'assets/ui/ui.js'), 'utf8').match(/export const FRAGMENTS = new Set\(\[([^\]]+)\]/) || ['', ''])[1].match(/[a-z-]+/g).sort();
  assert.deepEqual(listed, folders, 'ui.js FRAGMENTS names every fragment folder');
  assert.deepEqual(index, folders, 'index.json names every fragment folder');
  const compose = fs.readFileSync(path.join(SKILL, 'references/compose.md'), 'utf8');
  for (const name of folders) assert.ok(compose.includes(name), 'compose.md names ' + name);
  ok('ui.js, index.json and compose.md name the same ' + folders.length + ' fragments');
  if (browser) {
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Lumen</title><link rel="stylesheet" href="assets/system.css"></head><body><main><section><div class="wrap"><h2>The call clock</h2>
<div data-ui="call-clock" role="img" aria-label="The call clock"><p>28:10</p></div><div data-ui="call-clock"><p>12:04</p></div><div data-ui role="img" aria-label="A view"><p>Notes</p></div></div></section></main>
<script type="module">import ui from './assets/ui/ui.js'; window.__done = ui.startAll(document).then(() => true);</script></body></html>`;
    await withPage('ui-names', html, async ({ ev, consoleLines }) => {
      assert.equal(await ev('window.__done'), true);
      const failed = consoleLines.filter((l) => /call-clock\/fragment|404|Failed to load/i.test(l));
      assert.deepEqual(failed, [], 'no request for a fragment that does not exist');
      assert.equal(consoleLines.filter((l) => /names no kit fragment/.test(l)).length, 1, 'said once: ' + JSON.stringify(consoleLines));
      assert.equal(await ev(`[...document.styleSheets].filter((s) => /call-clock/.test(s.href || '')).length`), 0);
    });
    ok('an unknown data-ui name loads nothing and says so once');
  }
}

// ---------------------------------------------------------------- 27: no sample text in a motion part's script
// r8 Kestrel: feature-tabs named every page's tab list "Workshop editions" from its script. A part's words come from
// the markup (aria-label, the heading, data-* on the part); a script keeps only generic control words.
if (want('part-words')) {
  const dir = path.join(SKILL, 'assets/motion/parts');
  const SAMPLE = /Workshop editions|Edition desk|Save contact|Delivery contact|Reference copied|copy the reference|folio\.delivery-email/i;
  const said = fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, 'part.js'))).filter((d) => SAMPLE.test(fs.readFileSync(path.join(dir, d, 'part.js'), 'utf8')));
  assert.deepEqual(said, [], 'sample text in a part script');
  for (const d of fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, 'part.js')))) {
    const js = fs.readFileSync(path.join(dir, d, 'part.js'), 'utf8');
    for (const m of js.matchAll(/setAttribute\('aria-label',\s*'([^']+)'\)/g)) assert.match(m[1], /playback|^Menu$/, d + ': a fixed aria-label "' + m[1] + '"');
  }
  ok('the motion parts take their words from the markup');
}

// ---------------------------------------------------------------- 26: a show gradient under a headline across
// r8 Kestrel: the hero's headline was dealt across (over the window) and its show gradient kept the left text zone. The
// show presets now take a top zone (53%: what 1440x900 leaves above the window's 420 px), and the plan deals it.
if (want('gradient-top')) {
  const { show, TOP_ZONE } = await import('../skills/taste-skill/tools/lib/show.js');
  assert.equal(Math.round((900 - 420) / 900 * 100) / 100, TOP_ZONE, 'the top zone is what a 1440x900 screen leaves above a 420 px window');
  for (const preset of ['limb', 'selvedge', 'transit']) {
    const r = show({ preset, seed: 3, zone: 'top', palette: { bg: '#ffffff', ink: '#111111', accent: '#2457d6' } });
    assert.equal(r.zone, 'top'); assert.ok(r.ratio >= 4.5, preset + ' top zone ratio ' + r.ratio); assert.match(r.css, /background-position: center top/);
  }
  let closing = 0;
  // (8 Dec, wire item 8: the picture idea decides the hero, so a show gradient dealt for the hero gives way to it; the
  // tool's top zone above stays for a gradient a builder sets behind a headline across. Since fix-19 a software hero
  // holding its product window sends a gradient dealt for the hero to the closing band before the picture idea is read
  // (content-deal.mjs heroTaken), so the plan never prints "gave way" here: no hero gradient, some on the close)
  for (let i = 0; i < 24; i++) {
    const dir = fs.mkdtempSync(path.join(TMP, 'plan-'));
    fs.mkdirSync(path.join(dir, '.taste-skill'));
    const r = node([path.join(SKILL, 'scripts/start.mjs'), 'plan', '--page', 'software', '--has', 'ui', '--seed', 'gt-' + i, '--no-recent', '--no-record'], dir);
    assert.equal(r.status, 0, r.stderr);
    const p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill/plan.json'), 'utf8'));
    assert.ok(!(p.gradient && p.gradient.slot === 'hero' && !['effect', 'scene'].includes(p.picture?.family)), 'a hero gradient beside the picture idea ' + p.picture?.id);
    if (p.gradient?.slot === 'close') closing++;
  }
  assert.ok(closing > 0, 'no show gradient reached the closing band in 24 deals');
  ok('a show gradient behind a headline across takes the top zone (53%) in the tool; in the plan no hero gradient stands beside the picture idea (' + closing + ' of 24 on the closing band)');
}

// r13 Seamline (fix-23 item E): the contrast check read the close heading while it sat under the fixed nav (the nav's
// white under white words, 1.0:1). Text under a bar that stays on screen (a fixed nav, a riding bar) is read where it
// is clear of it; words all under the bar wait for a stop where they are clear. A white heading whose top runs under
// the white fixed nav (dark picture behind it; 1.0:1 before) is not told; a white heading on a white picture in the open still FAILs
if (want('contrast-bar') && browser) {
  const svg = (fill) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="${fill}"/><circle cx="400" cy="300" r="120" fill="${fill === '#ffffff' ? '#fafafa' : '#262626'}"/></svg>`);
  const html = `<!doctype html><html lang="en" data-type="software"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Barline: rota software for clinics</title>
<link rel="stylesheet" href="assets/system.css"><style>:root{--font-display:system-ui,sans-serif;--font-text:system-ui,sans-serif}
header.nav{position:fixed;inset:0 0 auto 0;height:72px;background:#ffffff;color:#111111;z-index:20;display:flex;align-items:center;padding-inline:80px}
.pic{position:relative;min-height:900px;color:#ffffff}.pic > img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.pic .wrap{position:relative;z-index:1}main,#under,#under .wrap{margin-top:0!important;padding-top:0!important}#under h2{margin:0;padding-top:52px;font-size:40px;line-height:48px}#open{margin-top:400px}#open h2{padding-top:300px;font-size:40px}</style></head>
<body><header class="nav"><a href="#under">Barline</a></header><main>
<section class="pic" id="under"><img src="${svg('#161616')}" alt="A dark ward corridor at night"><div class="wrap"><h2>Rotas that fill themselves</h2></div></section>
<section class="pic" id="open"><img src="${svg('#ffffff')}" alt="A white wall"><div class="wrap"><h2>Lost in the white</h2></div></section>
</main></body></html>`;
  const f = await consistency('contrast-bar', html);
  const c = f.filter((x) => x.check === 'contrast');
  assert.ok(!c.some((x) => /Rotas that fill/.test(x.text || '')), 'the heading under the fixed nav was read against the nav: ' + JSON.stringify(c));
  assert.ok(c.some((x) => /Lost in the white/.test(x.text || '') && x.sev === 'FAIL'), 'a white heading on a white picture in the open is no longer told: ' + JSON.stringify(c));
  ok('contrast reads text where no fixed bar covers it: a heading under the fixed nav is not read against the nav; white on a white picture in the open still FAILs');
}

// r13 Halde (fix-23 item G): a shop whose brief gives no prices marked seven assumed prices and got seven WARNs. A price
// the brief does not give is the client's to fill (data-price="to-fill", the currency and an en dash): the gate lists
// them in one WARN for the report and reads no invented, assumed or withheld price into them
if (want('price-to-fill') && browser) {
  const items = ['Dinner plate', 'Side plate', 'Pasta bowl', 'Cereal bowl', 'Cup', 'Mug', 'Serving dish'];
  const html = `<!doctype html><html lang="en" data-type="product"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Halde: stoneware from Lisbon</title>
<link rel="stylesheet" href="assets/system.css"><style>:root{--font-display:system-ui,sans-serif;--font-text:system-ui,sans-serif}.goods{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;list-style:none;padding:0}</style></head>
<body><main><section class="section" id="collection"><div class="wrap"><h2>Plates, bowls and cups in four glazes</h2>
<ul class="goods">${items.map((n) => `<li><h3>${n}</h3><p class="price"><span data-price="to-fill">€ –</span></p><a class="btn btn--primary" href="#order">Order the ${n.toLowerCase()}</a></li>`).join('')}</ul></div></section>
<section class="section" id="order"><div class="wrap"><h2>Order by the piece</h2><p>Tell us the pieces and the glaze; we reply with the total and the shipping.</p></div></section></main></body></html>`;
  const f = await consistency('price-to-fill', html);
  const fill = f.filter((x) => x.check === 'price-to-fill');
  assert.equal(fill.length, 1, 'the to-fill prices are not told once: ' + JSON.stringify(fill));
  assert.match(fill[0].msg, /^7 prices are the client's to fill/, fill[0].msg);
  assert.ok(!f.some((x) => ['assumed', 'copy-withheld', 'placeholder'].includes(x.check)), 'a to-fill price was read as assumed, withheld or a placeholder: ' + JSON.stringify(f.filter((x) => ['assumed', 'copy-withheld', 'placeholder'].includes(x.check))));
  const file = path.join(TMP, 'price-to-fill.html');
  const cl = node([path.join(SKILL, 'scripts/copy-lint.mjs'), file, '--json']);
  const lint = (() => { try { return JSON.parse(cl.stdout.slice(cl.stdout.indexOf('{'))); } catch { return null; } })();
  const hits = JSON.stringify(lint || cl.stdout);
  assert.ok(!/assumed-terms|copy-withheld|copy-em-dash/.test(hits), 'copy-lint reads the to-fill prices as invented, withheld or dashes: ' + hits.slice(0, 400));
  ok('seven prices the client fills (data-price="to-fill") are one price-to-fill WARN for the report, no assumed, withheld or placeholder finding, nothing in copy-lint');
}

// r13 Halde (fix-23, notes 9 and 14): perf FAILed twelve clones of one lazy poster that a scene cut into cells, and
// photos.md told builders to drop lazy loading where perf FAILs it. One rule: every picture below the fold is lazy; a
// kit scene's own stage pictures and a second copy of one file are not counted
if (want('perf-copies') && browser) {
  const photos = fs.readdirSync(path.join(SKILL, 'assets/photos/img')).filter((f) => /\.webp$/.test(f)).slice(0, 6);
  const img = (f, extra = '') => `<img src="assets/photos/img/${f}" width="400" height="300" alt="A stand-in photograph"${extra}>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Perf copies</title></head>
<body><main><section style="height:1400px"><h1>Copies of one file</h1></section>
<section>${img(photos[0], ' loading="lazy"')}${Array.from({ length: 12 }, () => img(photos[0])).join('')}</section>
<section data-big-scene="scatter-and-lock">${img(photos[1])}</section>
<section>${img(photos[2])}${img(photos[3])}</section></main></body></html>`;
  fs.writeFileSync(path.join(TMP, 'perf-copies.html'), html);
  const out = path.join(TMP, 'perf-copies.json');
  const r = runCheckSync([path.join(SKILL, 'scripts/perf.mjs'), path.join(TMP, 'perf-copies.html'), '--w', '1440', '--runs', '1', '--json', out, '--profile', profile], TMP, 120000);
  assert.ok(fs.existsSync(out), 'perf.mjs wrote no result: ' + (r.stderr || r.stdout).slice(-400));
  const res = JSON.parse(fs.readFileSync(out, 'utf8'));
  const rows = JSON.stringify(res);
  const m = rows.match(/below-fold images not lazy","value":(\d+)/) || rows.match(/"below-fold images not lazy"[^}]*?"value":\s*(\d+)/);
  assert.ok(m, 'no below-fold row in ' + rows.slice(0, 600));
  assert.equal(Number(m[1]), 2, 'twelve copies of a lazy poster or a scene stage picture were counted: ' + m[0]);
  ok('perf counts two plain below-fold pictures as not lazy, never the twelve copies of a lazy poster or a kit scene\'s stage picture');
}

// r13 Osteria Lume (fix-23 note 16): the kit's booking bar that rides under the nav (main > .book-ride, the dealt book
// place "ride") FAILed one-section and container-edges as a block of main that is no section; it is a bar, like the
// action bar. Any other div in main still FAILs
if (want('book-ride') && browser) {
  const page = (ride) => `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Osteria Lume: dinner in Trastevere</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/layout/layout.css"><style>:root{--font-display:system-ui,sans-serif;--font-text:system-ui,sans-serif}</style></head>
<body><main><section class="hero" id="top"><div class="wrap"><div class="hero-text"><h1>Dinner in Trastevere, six nights a week</h1><p class="t-lead">Twelve tables, a wood oven and the menu of the day.</p></div></div></section>
${ride}
<section class="section" id="menu"><div class="wrap"><h2>The menu of the day</h2><p>Three courses from the market, written each morning.</p></div></section></main></body></html>`;
  const bar = `<div class="book-ride"><form class="hero-book" action="#book"><label class="field">Day <input type="date" name="day"></label><label class="field">Guests <select name="guests"><option>2</option><option>4</option></select></label><button class="btn btn--primary" type="submit">Book a table</button></form><a class="hero-book-link btn btn--primary" href="#book">Book a table</a></div>`;
  const told = (f) => f.filter((x) => ['one-section', 'container-edges'].includes(x.check) && /book-ride|div/.test((x.sel || '') + ' ' + (x.msg || '')));
  const ok1 = told(await consistency('book-ride', page(bar)));
  assert.deepEqual(ok1.map((x) => x.check + ' ' + x.msg), [], 'the kit\'s ride bar was read as a block of main: ' + JSON.stringify(ok1));
  const bad = told(await consistency('book-ride-div', page('<div class="promo"><p>Open on Sundays in December.</p></div>')));
  assert.ok(bad.some((x) => x.check === 'one-section'), 'another div in main no longer FAILs one-section: ' + JSON.stringify(bad));
  ok('the kit\'s ride bar (main > .book-ride with its form) is a bar, not a block of main; another div in main still FAILs one-section');
}

if (browser) {
  // the kit link first, alone (a non-recursive rmdir removes a junction, never what it points at), then the scratch
  try { fs.rmdirSync(path.join(TMP, 'assets')); } catch { try { fs.unlinkSync(path.join(TMP, 'assets')); } catch { /* gone */ } }
}
if (!fs.existsSync(path.join(TMP, 'assets'))) fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 3 });
console.log('round-8: all passed');

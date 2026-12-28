#!/usr/bin/env node
// What the round-9 builders ran into (2.5.4: r9 Fika Nord, r9 Haus Alma), each fault both ways: the dealer or the check
// that caused it, and what it must still catch.
//   node tests/round-9.mjs [--no-browser] [--only <group>]   (scratch in $TASTE_SKILL_TMP when set, else the OS temp
//   folder; the browser part runs consistency.mjs on fixture pages, one headless Chrome at a time)
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { gateFixture } from './fixture-gate.mjs';
// the machine's recent deals (assets/layout/recent.mjs, on by default) stay out of this test's draws unless it names a file
process.env.TASTE_SKILL_RECENT ||= 'off';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'round-9-'));
const browser = !process.argv.includes('--no-browser');
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : '';
const want = (group) => !only || only === group;
const ok = (m) => console.log('ok - ' + m);
const node = (args, cwd = TMP) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', windowsHide: true, timeout: 120000 });
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
if (browser) fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');

// consistency.mjs on one fixture page at 1440: its findings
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
// served from the scratch folder (lib/serve.mjs); fn gets ev(expression)
async function withPage(name, html, fn, { width = 1440, height = 900 } = {}) {
  const lib = (f) => import(new URL('../skills/taste-skill/scripts/' + f, import.meta.url).href);
  const { startChrome, CPU_GL } = await lib('lib/browser.mjs');
  const { serveFolder } = await lib('lib/serve.mjs');
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, html);
  const srv = await serveFolder(TMP, { from: 5530, to: 5549 });
  const b = startChrome({ base: profile, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, `--window-size=${width},${height}`] });
  try {
    await b.ready;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p) => b.call(m, p, sessionId, 60000);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    const ev = async (expression) => { const r = await S('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await S('Page.navigate', { url: srv.url(file) });
    for (let i = 0; i < 50; i++) { await new Promise((r) => setTimeout(r, 200)); if (await ev('document.readyState === "complete"')) break; }
    await new Promise((r) => setTimeout(r, 300));
    return await fn({ ev });
  } finally { await b.close(); await srv.close(); }
}

// copy-lint.mjs --json on a page and its notes: the first file's report
function copyLint(name, html, notes, plan) {
  const dir = fs.mkdtempSync(path.join(TMP, name + '-'));
  fs.mkdirSync(path.join(dir, '.taste-skill'));
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  fs.writeFileSync(path.join(dir, '.taste-skill', 'copy.md'), notes);
  if (plan) fs.writeFileSync(path.join(dir, '.taste-skill', 'plan.json'), JSON.stringify(plan));
  const r = node([path.join(SKILL, 'scripts/copy-lint.mjs'), path.join(dir, 'index.html'), '--json'], dir);
  assert.ok([0, 1].includes(r.status), name + ': ' + r.stderr);
  return JSON.parse(r.stdout).files[0];
}

// ---------------------------------------------------------------- 7: a service named to avoid
// r9 Haus Alma: "book direct instead of through booking.com" read booking.com as the booking service the action had
// to link to (ask-outcome: "the action needs a destination link"), so the builder reworded the brief's own ask.
if (want('avoided-service')) {
  const { inferOutcome } = await import('../skills/taste-skill/scripts/ask-outcome.mjs');
  for (const ask of ['Book direct instead of through booking.com', 'Book a room direct, not through booking.com', 'Book a room rather than via Expedia', 'Book a stay without going through a portal'])
    assert.equal(inferOutcome(ask), 'send', ask);
  for (const ask of ['Book a room through Airbnb', 'Book a table via OpenTable', 'Book a room through Airbnb, not booking.com', 'Book via Calendly'])
    assert.equal(inferOutcome(ask), 'go', ask);
  const form = (id) => `<section id="${id}"><h2>Book a room</h2><form action="/api/book" method="post"><input name="name" autocomplete="name"><input name="email" type="email">` +
    '<input name="arrival" type="date"><input name="departure" type="date"><select name="guests"><option>2</option></select><button type="submit">Book a room</button></form></section>';
  const html = `<!doctype html><html lang="en"><head><title>Haus Alma</title></head><body><main>${form('direct')}${form('portal')}</main></body></html>`;
  const rep = copyLint('avoided', html, '# Copy notes: Haus Alma\n\nAsks:\n- Book a room direct instead of through booking.com -> #direct : send\n- Book a room through Airbnb -> #portal : send\n');
  const row = (id) => rep.asks.find((a) => a.id === id);
  assert.notEqual(row('direct').state, 'pretends', 'an ask that names a service to avoid is a send: ' + JSON.stringify(row('direct')));
  assert.ok(!rep.findings.some((f) => f.id === 'ask-outcome' && f.sev === 'FAIL' && f.hits.some((h) => h.match.includes('#direct '))), 'no FAIL on the direct booking');
  assert.equal(row('portal').state, 'pretends', 'a booking through a named service still needs its link');
  assert.match(row('portal').detail || '', /destination link/);
  ok('a service the ask names to avoid is not the service to use; "through Airbnb" still needs its link');
}

// ---------------------------------------------------------------- 5: rates derived from the brief's rate
// r9 Haus Alma: copy.md asks a guesthouse for its room rates; the brief gave "Rooms from 140 euro a night" and every
// assumed rate above it WARNed as invented. A rate the fact sheet derives from the brief's, on one line with it, is
// supplied; a rate with no source, or one under the brief's "from", still WARNs.
if (want('derived-rates')) {
  const plan = { version: '2.5.4', kind: 'place', brief: 'Website for Haus Alma, our 12-room guesthouse in Val Gardena. Rooms from 140 euro a night. We want guests to book direct.' };
  const room = (name, rate) => `<li data-assumed><span class="rows__name">${name}</span><span class="rows__value">from ${rate}</span></li>`;
  const page = (rates) => `<!doctype html><html lang="en"><head><title>Haus Alma</title></head><body><main><section id="rooms"><h2>Twelve rooms from €140 a night</h2><ul class="rows">${rates.map(([n, r]) => room(n, r)).join('')}</ul></section></main></body></html>`;
  const notes = (extra) => '# Copy notes: Haus Alma\n\n## Fact sheet\nWhat it is: a 12-room guesthouse in Val Gardena.\nNumbers: 12 rooms (brief); rooms from 140 euro a night (brief).\n' + extra + '\n\n## Voice card\nRegister: 1 plain\n';
  const told = (rep) => rep.findings.filter((f) => f.id === 'assumed-terms');
  const rooms = [['Double room', '€140'], ['Double room with balcony', '€165'], ['Family room', '€230']];
  const derived = copyLint('rates-derived', page(rooms), notes('Rates: double room from €140 (brief); balcony room €165 and family room €230, derived from it (assumed).'), plan);
  assert.equal(told(derived).length, 0, "rates the fact sheet derives from the brief's rate: " + JSON.stringify(told(derived).map((f) => f.msg)));
  const brief = copyLint('rates-brief', page([['Double room', '€140']]), notes(''), plan);
  assert.equal(told(brief).length, 0, "the brief's own 140 euro printed as €140");
  const unsourced = copyLint('rates-unsourced', page(rooms), notes('Assumed: room types and their rates (rooms section).'), plan);
  assert.equal(told(unsourced).length, 2, 'rates with no figure in the fact sheet are invented: ' + JSON.stringify(told(unsourced).map((f) => f.msg)));
  assert.match(told(unsourced)[0].fix, /Rates: from €140 \(brief\)/);
  const invented = copyLint('rates-invented', page([...rooms, ['Suite', '€310']]), notes('Rates: double room from €140 (brief); balcony room €165 and family room €230, derived from it (assumed).'), plan);
  assert.deepEqual(told(invented).map((f) => /€310/.test(f.msg)), [true], 'a rate the fact sheet does not derive: ' + JSON.stringify(told(invented).map((f) => f.msg)));
  const under = copyLint('rates-under', page([['Single room', '€95']]), notes('Rates: from €140 (brief); single room €95, derived from it.'), plan);
  assert.ok(told(under).some((f) => /under the brief's "from €140"/.test(f.msg)), "a rate under the brief's from-price: " + JSON.stringify(told(under).map((f) => f.msg)));
  ok('a rate the brief gives or the fact sheet derives from it is supplied; a rate with no source or under the brief\'s "from" WARNs');
}

// ---------------------------------------------------------------- 6: a picture laid across its neighbour's edge
// r9 Haus Alma: the detail photograph laid 96 px across the main picture's foot (craft.md, Detail beside the whole) FAILed
// spill, and the builder moved it inside. A picture marked data-overlap lies across its neighbour's or a band's edge on
// purpose; the same overlap unmarked, and a card that ran out of its panel, still FAIL.
if (want('overlap') ) {
  const css = fs.readFileSync(path.join(SKILL, 'assets/craft/pairs/photo-project.html'), 'utf8');
  assert.match(css, /<figure class="pj-detail" data-overlap>/, 'the pair that teaches the move marks it');
  for (const f of ['references/craft.md', 'subskills/image-direction/SKILL.md']) assert.match(fs.readFileSync(path.join(SKILL, f), 'utf8'), /data-overlap/, f + ' names the mark');
  ok('the photo-project pair, craft.md and image-direction name data-overlap for the picture laid across an edge');
  if (browser) {
    const door = (id, mark) => `<section class="section" id="${id}"><div class="wrap"><h2>${id === 'winter' ? 'The ski bus stops at the door' : 'Trails start at the door'}</h2>
<div class="door" style="position:relative;height:420px;margin-bottom:140px"><img class="door__main" src="assets/layout/img/photo-1081.jpg" alt="The valley under snow" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:12px">
<img class="door__detail" ${mark ? 'data-overlap ' : ''}src="assets/layout/img/photo-949.jpg" alt="Ski tourers on the slope" style="position:absolute;right:48px;bottom:-96px;width:200px;height:250px;object-fit:cover;border:8px solid #fff;border-radius:8px"></div></div></section>`;
    const card = `<section class="section" id="card"><div class="wrap"><div class="note" style="position:relative;width:520px;height:200px;background:#e9e4da;padding:24px;border-radius:12px"><h2>Breakfast from the valley</h2>
<div class="slip" style="position:absolute;left:24px;top:120px;width:300px;height:160px;background:#2b2b2b;border-radius:8px"></div></div><div style="height:160px"></div></div></section>`;
    const html = `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Haus Alma: a guesthouse in Val Gardena</title>
<link rel="stylesheet" href="assets/system.css"><style>:root{--font-display:system-ui,sans-serif;--font-text:system-ui,sans-serif}</style></head><body><main>
<section class="hero"><div class="wrap"><h1>A guesthouse in Val Gardena</h1><p class="t-lead">Twelve rooms from 140 euro a night, the ski bus at the door.</p></div></section>
${door('winter', true)}${door('summer', false)}${card}</main></body></html>`;
    const f = await consistency('overlap', html);
    const spill = (part) => f.filter((x) => x.check === 'spill' && (x.sel || '').includes(part));
    assert.equal(spill('#winter').length, 0, 'a picture marked data-overlap across its neighbour\'s foot: ' + JSON.stringify(spill('#winter')));
    assert.ok(spill('#summer').some((x) => x.sev === 'FAIL' && /past the bottom edge/.test(x.msg)), 'the same overlap unmarked FAILs: ' + JSON.stringify(f.filter((x) => x.check === 'spill')));
    assert.ok(spill('#card').some((x) => x.sev === 'FAIL'), 'a box that ran out of its card FAILs: ' + JSON.stringify(f.filter((x) => x.check === 'spill')));
    ok('spill: a picture marked data-overlap lies across its neighbour\'s edge; unmarked, and a box out of its card, still FAIL');
  }
}

// ---------------------------------------------------------------- 4: --help prints the usage and exits
// r9: --help on a script ran its check (consistency.mjs looked for a page called --help; gate.mjs read the build), and
// two indexers rewrote their files. Every script imports scripts/lib/help.mjs first: --help or -h prints the comment at
// its top and exits 0 before it reads, writes, serves or launches anything; a run without it runs as before.
if (want('help')) {
  const { usage } = await import('../skills/taste-skill/scripts/lib/help.mjs');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => { const p = path.join(d, e.name); return e.isDirectory() ? walk(p) : e.name.endsWith('.mjs') ? [p] : []; });
  const scripts = [...fs.readdirSync(path.join(SKILL, 'scripts')).filter((f) => f.endsWith('.mjs')).map((f) => path.join(SKILL, 'scripts', f)),
    ...walk(path.join(SKILL, 'assets')), ...walk(path.join(SKILL, 'subskills')), path.join(SKILL, 'tools', 'build-lab.mjs')];
  // what the indexers and builders write when they run: untouched by --help
  const written = ['assets/scenes/index.json', 'assets/own/index.html', 'assets/own/gallery-own-a.html', 'references/sections-library.md', 'tools/lab-bundle.js', 'assets/ui/index.json'].map((f) => path.join(SKILL, f));
  const stamp = () => written.map((f) => fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0).join(',');
  const before = stamp();
  const cwd = fs.mkdtempSync(path.join(TMP, 'help-'));
  let libraries = 0;
  for (const file of scripts) {
    const src = fs.readFileSync(file, 'utf8');
    // Some reusable modules are copied directly into a browser project. A Node
    // help import would break them. Run both flags on these files too, and
    // reject a silent CLI masquerading as a library.
    const library = /^assets\/(?:continuity|contours|exhibit|layers|panels|prints|solid|typeset|units)\/[^/]+\.mjs$/.test(path.relative(SKILL, file).split(path.sep).join('/')) &&
      /^export\s/m.test(src) && !/^#!|^import\b.*['"]node:|\bprocess\.|import\.meta\.main|lib\/help\.mjs/m.test(src);
    if (library) libraries++;
    else {
      assert.match(src, /^import '(?:\.\.?\/)+(?:scripts\/)?lib\/help\.mjs';/m, path.relative(SKILL, file) + ' imports lib/help.mjs');
      const firstImport = src.split(/\r?\n/).findIndex((l) => /^import\s/.test(l));
      assert.match(src.split(/\r?\n/)[firstImport], /lib\/help\.mjs/, path.relative(SKILL, file) + ': lib/help.mjs is its first import');
    }
    for (const flag of ['--help', '-h']) {
      const r = spawnSync(process.execPath, [file, flag], { cwd, encoding: 'utf8', windowsHide: true, timeout: 30000 });
      assert.equal(r.status, 0, path.relative(SKILL, file) + ' ' + flag + ': exit ' + r.status + ' ' + (r.stderr || '').slice(0, 300));
      if (library) {
        assert.equal(r.stdout + r.stderr, '', path.relative(SKILL, file) + ' has no command line');
        continue;
      }
      const want = usage(src, path.basename(file)).split('\n').find((l) => l.trim());
      assert.ok(r.stdout.includes(want.trim()), path.relative(SKILL, file) + ' ' + flag + ' prints its usage: ' + r.stdout.slice(0, 200));
    }
  }
  assert.deepEqual(fs.readdirSync(cwd), [], '--help wrote nothing in the folder it ran in');
  assert.equal(stamp(), before, '--help rewrote none of the files the indexers write');
  ok((scripts.length - libraries) + ' scripts answer --help and -h with their usage, exit 0, and write nothing');
  ok(libraries + ' reusable modules stay silent on both flags');
  // a run without --help runs as before
  const page = path.join(cwd, 'index.html');
  fs.writeFileSync(page, '<!doctype html><html lang="en"><head><title>Haus Alma</title></head><body><main><section><h2>Rooms</h2><p>Twelve rooms in Val Gardena.</p></section></main></body></html>');
  const lint = spawnSync(process.execPath, [path.join(SKILL, 'scripts/copy-lint.mjs'), page, '--json'], { cwd, encoding: 'utf8', windowsHide: true, timeout: 60000 });
  assert.ok([0, 1].includes(lint.status) && Array.isArray(JSON.parse(lint.stdout).files), 'copy-lint without --help lints: ' + lint.stderr);
  const deal = spawnSync(process.execPath, [path.join(SKILL, 'assets/layout/deal.mjs'), '--type', 'place', '--json', '--no-recent'], { cwd, encoding: 'utf8', windowsHide: true, timeout: 60000 });
  assert.ok(JSON.parse(deal.stdout).hero.types.place > 0, 'deal.mjs without --help deals');
  ok('without --help the scripts run as before (copy-lint lints, deal.mjs deals)');
}

// ---------------------------------------------------------------- 1: a second plan run keeps the deal
// r9 Fika: a second start.mjs plan run dealt everything again over plan.json; the builder built the first deal and the
// gate's deal-drift failed it. The same inputs keep the deal (printed again, the history untouched); --redeal or other
// inputs deal a new one and say that it replaces the old. (deal-drift naming the plan: tests/gate-flow.mjs)
const planIn = (dir, args) => {
  const r = node([path.join(SKILL, 'scripts/start.mjs'), 'plan', '--no-recent', ...args], dir);
  assert.equal(r.status, 0, r.stderr);
  return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill/plan.json'), 'utf8')) };
};
const printed = (out) => out.slice(out.indexOf('==== PLAN'));
const FIKA = ['--page', 'place', '--trade', 'cafe', '--has', 'photo', '--carry', 'photos', '--action', 'order', '--brief', 'Website for Fika Nord, a cafe and bakery in Hamburg-Ottensen. Pre-order a box of six buns for 21 euro.'];
if (want('keep-deal')) {
  const dir = fs.mkdtempSync(path.join(TMP, 'keep-'));
  fs.mkdirSync(path.join(dir, '.taste-skill'));
  const first = planIn(dir, FIKA);
  assert.equal(typeof first.p.deal?.at, 'string', 'plan.json records when it was dealt');
  assert.equal(first.p.deal.inputs.action, 'order', 'and from what');
  const hist = fs.readFileSync(path.join(dir, '.taste-skill/history.json'), 'utf8');
  const layoutHist = fs.readFileSync(path.join(dir, '.taste-skill/layout-history.json'), 'utf8');
  for (let i = 0; i < 2; i++) {
    const again = planIn(dir, FIKA);
    assert.deepEqual(again.p, first.p, 'the same inputs keep the deal in plan.json');
    assert.equal(printed(again.out), printed(first.out), 'and print the same PLAN');
    assert.match(again.out, /holds the deal of .* \(seed [0-9a-f]+\) for these inputs: it is kept and printed again\. --redeal deals a new one\./);
  }
  assert.equal(fs.readFileSync(path.join(dir, '.taste-skill/history.json'), 'utf8'), hist, 'a kept deal adds nothing to the history');
  assert.equal(fs.readFileSync(path.join(dir, '.taste-skill/layout-history.json'), 'utf8'), layoutHist, 'nor to the layout history');
  const redeal = planIn(dir, [...FIKA, '--redeal']);
  assert.notEqual(redeal.p.seed, first.p.seed, '--redeal deals a new one');
  assert.match(redeal.out, /held the deal of .*; --redeal deals a new one, which replaces it\. Build this one\./);
  const other = planIn(dir, FIKA.map((a) => a === 'order' ? 'visit' : a));
  assert.notEqual(other.p.seed, redeal.p.seed, 'other inputs deal a new one');
  assert.match(other.out, /other inputs \(--action\) deal a new one, which replaces it/);
  ok('a second plan run with the same inputs keeps the deal and the history; --redeal or other inputs deal a new one and say so');
}

// ---------------------------------------------------------------- 2: --story deals the story only
// r9 Fika: the first deal gave the story letter for a cafe where day-with-it fits; the builder dealt again with
// --story day-with-it and lost its palette and hero form. A run that changes only --story keeps every other dealt part.
if (want('story-only')) {
  const dir = fs.mkdtempSync(path.join(TMP, 'story-'));
  fs.mkdirSync(path.join(dir, '.taste-skill'));
  const first = planIn(dir, [...FIKA, '--story', 'letter']);
  assert.equal(first.p.story, 'letter');
  const frame = (p) => { const { story, turn, architecture, deal, pairs, rhythm, sections, own, ...rest } = p; return rest; };   // (the turn and the architecture are dealt for the story's shape)
  const again = planIn(dir, [...FIKA, '--story', 'day-with-it']);
  assert.equal(again.p.story, 'day-with-it', 'the story is dealt again');
  assert.deepEqual(frame(again.p), frame(first.p), 'every other dealt part is kept: ' + JSON.stringify(Object.keys(frame(first.p)).filter((k) => JSON.stringify(first.p[k]) !== JSON.stringify(again.p[k]))));
  assert.equal(again.p.deal.at, first.p.deal.at, 'the deal keeps its time');
  assert.match(again.out, /--story day-with-it deals the story only \(it was letter\); the palette, type, hero, close and every other dealt part are kept/);
  assert.match(again.out, /\n  story        day-with-it: .*\(dealt again with --story; every other part kept from plan\.json\)/);
  const hist = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill/history.json'), 'utf8'));
  assert.deepEqual(hist.stories.slice(-2), ['letter', 'day-with-it'], 'the history records the new story');
  // no --story after it: the same deal, the story it holds
  assert.equal(planIn(dir, FIKA).p.story, 'day-with-it', 'a run without --story keeps the story plan.json holds');
  // --story with another input changed is a new deal, said as such
  const other = planIn(dir, [...FIKA.map((a) => a === 'order' ? 'visit' : a), '--story', 'letter']);
  assert.notEqual(other.p.seed, first.p.seed);
  assert.match(other.out, /other inputs \(--action\) deal a new one/);
  ok('--story deals the story only: palette, type, hero, form, close and the rest are kept; with another input changed it is a new deal');
}

// ---------------------------------------------------------------- 3: the close row and the close agree
// r9 Fika (--action order): the plan dealt close-type ("the h2 large, the button"; no picture) while its close row
// showed "the box of six buns with its price · pair pricing"; the builder built a split close with the drawn box and
// deal-drift failed it. One close, one recipe: a close row that shows a subject takes a close with a picture slot, one
// that shows nothing a close without; the close row names the close and only a drawing pair, never a layout pair.
if (want('close-row')) {
  const rows = (last) => [
    '#hero | beat arrival | what is baked here | place hero | ground page | family hero | width wide | shows loaves on the floor of a bread oven | client brief',
    '#visit | beat practical | when can I come | hours and seats | ground page | family visit-hours | width content | shows the opening hours and the seats | client brief',
    '#box | beat stage | how do I pre-order a box | own order pad | ground page | family order-pad | width content | shows the box of six cardamom buns | client brief',
    '#bake | beat stage | what comes out of the oven | own row | ground surface | family photo-gallery | width wide | shows dough rising in proving baskets | client brief',
    '#coffee | beat stage | what else is on the counter | split | ground page | family split | width content | shows beans turning in a roaster\'s cooling tray | client brief',
    `#close | beat close | why come back this weekend | the close | ground page | family closing-action | width content | shows ${last} | client brief`,
  ].join('\n');
  const closeRun = (last, extra, seed) => {
    const dir = fs.mkdtempSync(path.join(TMP, 'close-'));
    fs.mkdirSync(path.join(dir, '.taste-skill'));
    fs.writeFileSync(path.join(dir, '.taste-skill/sections.txt'), rows(last));
    return planIn(dir, ['--section-plan', '.taste-skill/sections.txt', '--page', 'place', '--trade', 'cafe', '--carry', 'photos', '--story', 'day-with-it', '--seed', seed, ...extra]);
  };
  // a close with a picture slot is the starter's close-split or close-photo or a kit close with a photograph (tpl-1's
  // picture closes joined the deck in 2.5.4, so the id is whichever the deck deals; the slot is the point)
  const { partsDeck, closeHasPicture } = await import(new URL('../skills/taste-skill/scripts/lib/parts.mjs', import.meta.url).href);
  const deck = partsDeck();
  const pictured = (id) => closeHasPicture(id, deck);
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const fika = closeRun('the box of six buns with its price', ['--has', 'photo', '--action', 'order'], 'fika');
  assert.ok(pictured(fika.p.close), 'an order page whose close row shows the box: a close with a picture slot, not ' + fika.p.close);
  const sixth = fika.out.match(/^  section 6 .*$/m)[0];
  assert.match(sixth, new RegExp('the close, ' + esc(fika.p.close) + ': the subject in its picture slot · pair photo-product$'), sixth);
  assert.doesNotMatch(sixth, /pricing/, 'no layout pair on the close row');
  assert.deepEqual(fika.p.pairs.sections[5], ['photo-product']);   // a photographic page: the photograph twin, never the drawn bun
  assert.match(fika.out, new RegExp('^  close        ' + esc(fika.p.close) + ': .*section 6 is this close', 'm'));
  // (the order line now names the one form scene at the close, then "with the supplied delivery and return terms ...")
  assert.match(fika.out, new RegExp('^  order .*form scene at the close.*with the supplied delivery and return terms ' + (fika.p.close === 'close-split' ? 'as its facts' : 'in its \\.terms line') + '\\.$', 'm'));
  // a photograph the page does not have yet: still a photographic page, so no drawn stand-in, the photograph pair; this
  // seed's deck close has none, so the close row deals it again and says why
  const stand = closeRun('a photograph of the box of buns', ['--has', 'logo', '--action', 'order'], 'stand');
  assert.ok(pictured(stand.p.close), 'a close with a picture slot: ' + stand.p.close);
  assert.deepEqual(stand.p.pairs.sections[5], ['photo-product'], JSON.stringify(stand.p.pairs.sections[5]));
  const swaps = [stand.out];
  for (let i = 0; i < 6; i++) {
    const shown = closeRun('the box of six buns with its price', ['--has', 'photo,pictures:3', '--action', 'visit'], 'shown-' + i);
    assert.ok(pictured(shown.p.close), 'a close row with a subject: ' + shown.p.close);
    assert.ok(shown.p.pairs.sections[5].length, 'a pictured close row has its drawing pair: ' + shown.p.close);
    const none = closeRun('nothing', ['--has', 'photo,pictures:3', '--action', 'visit'], 'none-' + i);
    assert.ok(!pictured(none.p.close), 'a close row that shows nothing: ' + none.p.close);
    assert.deepEqual(none.p.pairs.sections[5], [], 'no pair on a close row that shows nothing');
    assert.match(none.out, new RegExp('^  section 6    shows  nothing · the close, ' + esc(none.p.close) + '$', 'm'));
    swaps.push(shown.out, none.out);
  }
  // the swap itself is said, both ways, by whichever seeds the deck sends through it
  const said = swaps.join('\n').match(/\(dealt for the close row: [^)]*\)/g) || [];
  assert.ok(said.length, 'at least one run deals the close again for its close row');
  for (const w of said) assert.match(w, /^\(dealt for the close row: \S+ (has no picture and the close row shows .+|needs a picture and the close row shows nothing)\)$/, w);
  ok('the close row and the close agree: a subject takes a close with a picture slot (starter or kit) and its drawing pair, nothing takes a close without one; one recipe, a drawing pair only');
}

// ---------------------------------------------------------------- fix-15 item 2: the footer's initial tile
// r9 Tern and Harborline: the footer's initial mark (.footer__mark .mark--initial) took width 1em of its own 0.6em font,
// an 11px tile beside an 18px name; Harborline's builder overrode it to 24px. The kit's tile is the header's 22px at
// least and grows with a large wordmark; the old rule, put back on the same page, measures the 11px tile.
if (want('footer-mark') && browser) {
  const page = (extra) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Tern</title><link rel="stylesheet" href="assets/system.css"><style>${extra}</style></head><body>
<header class="nav"><div class="wrap nav__bar"><a class="nav__logo" id="head" href="#top"><span class="mark mark--initial" data-mark="initial" aria-hidden="true">T</span>Tern</a></div></header>
<main><section class="hero" id="top"><div class="wrap"><h1>One page a day</h1></div></section></main>
<footer class="footer" id="small"><div class="wrap"><a class="nav__logo footer__mark" href="#top"><span class="mark mark--initial" data-mark="initial" aria-hidden="true">T</span>Tern</a></div></footer>
<footer class="footer" id="large" data-wordmark="large"><div class="wrap"><a class="nav__logo footer__mark" href="#top"><span class="mark mark--initial" data-mark="initial" aria-hidden="true">T</span>Tern</a></div></footer></body></html>`;
  const size = `JSON.stringify(['#head', '#small', '#large'].map((s) => { const m = document.querySelector(s + ' .mark--initial'), r = m.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), parseFloat(getComputedStyle(m).fontSize), parseFloat(getComputedStyle(m.parentElement).fontSize)]; }))`;
  const [head, small, large] = JSON.parse(await withPage('footer-mark', page(''), ({ ev }) => ev(size)));
  assert.ok(small[0] >= head[0] && small[1] >= head[1] && small[0] >= 22, 'the footer tile is at least the header tile: ' + JSON.stringify({ head, small }));
  assert.ok(small[2] >= 13, 'its letter is 13px or more: ' + small[2]);
  assert.ok(large[0] >= 0.9 * large[3] && large[0] <= 1.1 * large[3], 'beside a large wordmark the tile is the size of the name: ' + JSON.stringify(large));
  const old = '.footer__mark .mark--initial, .footer .nav__logo .mark--initial { width: 1em; height: 1em; font-size: 0.6em; }';
  const [, oldSmall] = JSON.parse(await withPage('footer-mark-old', page(old), ({ ev }) => ev(size)));
  assert.ok(oldSmall[0] < 16, 'the old rule gave the small tile: ' + JSON.stringify(oldSmall));
  ok(`the footer's initial tile: ${small[0]}px beside a ${small[3]}px name (header ${head[0]}px; the old rule ${oldSmall[0]}px), ${large[0]}px beside a ${large[3]}px wordmark`);
}

// ---------------------------------------------------------------- fix-15 item 4: the hero's line names <main id="top">
// r9 Tern and Harborline: the spine's H1 line named #top, the starter's <main id="top">, and copy-story FAILed "Missing
// story beats" without saying why; both builders renamed it to the hero's own id. The H1 line takes the id of the hero
// section or of <main>; any other line on <main>, and an id on no element, still FAIL and say what the id is.
if (want('story-main')) {
  const spine = (h1, old) => '# Copy notes: Tern\n\n## Fact sheet\nWhat it is: a paper planner.\n\n## Story\nShape: problem-turn. The brief names an old way.\n' +
    'Thread: one page for one day.\nTurn: #page, the list becomes one page.\nBookend: the close returns to the page.\nSpine:\n' +
    `- H1: Most apps make you feel behind. | beat: pain | section: #${h1}\n- The apps we tried first | beat: old-way | section: #${old} | joins the previous by: so\n` +
    '- One page a day | beat: turn | section: #page | joins the previous by: but\n- The app reminds you once | beat: outcome | section: #app | joins the previous by: then\n' +
    '- Close: Tomorrow starts blank | beat: close | section: #order\n\n## Voice card\nRegister: 3 the letter of the founders\n\n## Draft\nH1: Most apps make you feel behind.\n' +
    'h2: The apps we tried first\nh2: One page a day\nh2: The app reminds you once\nh2: Tomorrow starts blank\n## End of draft\n';
  const sec = (id, h) => `<section class="section" id="${id}"><div class="wrap"><h2>${h}</h2><p>Words.</p></div></section>`;
  const html = '<!doctype html><html lang="en"><head><title>Tern</title></head><body><main id="top"><section class="hero" id="hero"><div class="wrap"><h1>Most apps make you feel behind.</h1></div></section>' +
    sec('story', 'The apps we tried first') + sec('page', 'One page a day') + sec('app', 'The app reminds you once') + sec('order', 'Tomorrow starts blank') + '</main></body></html>';
  const story = (rep) => rep.findings.filter((f) => f.id === 'copy-story' && /Missing story beats/.test(f.msg));
  for (const h1 of ['hero', 'top']) assert.deepEqual(story(copyLint('main-' + h1, html, spine(h1, 'story'))), [], 'the H1 line on #' + h1 + ' holds the pain beat');
  const onMain = story(copyLint('main-h2', html, spine('hero', 'top')));
  assert.ok(onMain.length === 1 && onMain[0].sev === 'FAIL' && /#top is a <main>, not a section: the line takes the id of its own <section>/.test(onMain[0].msg), 'an h2 line on <main> still FAILs and says why: ' + JSON.stringify(onMain));
  const nowhere = story(copyLint('main-none', html, spine('oops', 'story')));
  assert.ok(nowhere.length === 1 && /#oops is on no element of the page: the H1 line takes the id of the hero section or of <main>/.test(nowhere[0].msg), 'an id on no element FAILs and says so: ' + JSON.stringify(nowhere));
  ok('the H1 spine line takes the id of the hero section or of <main>; an h2 line on <main> and an id on nothing FAIL and say which id they named');
}

// ---------------------------------------------------------------- fix-15 item 1: "Book a demo" is an enquiry
// r9 Harborline: "Book a demo" read as a slot booking ("lacks a day and a time") until the builder added a date field
// and a time select. A demo, call or consultation to book asks for a name and a work address; an ask that has the
// visitor pick a time, and a table or a room, still want the day and the time.
if (want('demo-enquiry')) {
  const form = (id, extra = '') => `<section id="${id}"><h2>Talk to us</h2><form action="/api/demo" method="post"><input name="name" autocomplete="name">` +
    `<input name="email" type="email" autocomplete="email"><input name="company" autocomplete="organization">${extra}<textarea name="message"></textarea><button type="submit">Send</button></form></section>`;
  const html = `<!doctype html><html lang="en"><head><title>Harborline</title></head><body><main>${form('demo')}${form('call')}${form('slot')}${form('table')}${form('picked', '<input name="day" type="date"><select name="time"><option>09:00</option></select>')}</main></body></html>`;
  const rep = copyLint('demo', html, '# Copy notes: Harborline\n\nAsks:\n- Book a demo -> #demo : send\n- Book a call with our team -> #call : send\n- Book a demo slot -> #slot : send\n- Book a table -> #table : send\n- Pick a time for your demo and book it -> #picked : send\n');
  const row = (id) => rep.asks.find((a) => a.id === id);
  for (const id of ['demo', 'call']) assert.ok(!/a day|a time/.test(row(id).detail || ''), id + ': a demo request needs no day or time: ' + JSON.stringify(row(id)));
  assert.notEqual(row('demo').state, 'pretends', JSON.stringify(row('demo')));
  assert.equal(row('slot').state, 'pretends', 'a demo slot still wants a day and a time: ' + JSON.stringify(row('slot')));
  assert.match(row('slot').detail, /a day and a time/);
  assert.equal(row('table').state, 'pretends', 'a table still wants its day, time and party: ' + JSON.stringify(row('table')));
  assert.ok(!/a day|a time/.test(row('picked').detail || ''), 'a demo whose time is picked, with the fields: ' + JSON.stringify(row('picked')));
  ok('"Book a demo" and "Book a call" are enquiries (name, work email); a demo slot and a table still want a day and a time');
}

// ---------------------------------------------------------------- fix-15 item 6: a link card older than the page
// r9 Tern: share.jpg was the hero's tile copied at 13:19, the page last edited at 13:29 after a layout change: the link
// card showed a hero the page no longer had. The gate FAILs share-image when the card is older than the page's last
// edit and prints the exact shoot and copy; a card made after the last edit passes.
if (want('share-fresh')) {
  const dir = path.join(TMP, 'share-fresh');
  fs.mkdirSync(path.join(dir, '.taste-skill'), { recursive: true });
  const page = '<!doctype html><html lang="en"><head><meta name="page-type" content="product"><title>Tern: a paper planner</title><meta property="og:image" content="share.jpg"></head><body><main>\n<section id="hero"><h1>One page a day</h1></section></main></body></html>\n';
  fs.writeFileSync(path.join(dir, 'index.html'), page);
  fs.writeFileSync(path.join(dir, '.taste-skill', 'copy.md'), '# Copy notes\n\n## Fact sheet\nWhat it is: a test.\nProducts: none\n');
  fs.writeFileSync(path.join(dir, 'stub.json'), JSON.stringify({ consistency: 'ok' }));
  fs.writeFileSync(path.join(dir, 'share.jpg'), 'jpeg');
  // GATE_STUB is read by the fixture checkers alone. Launching the installed gate for
  // --no-browser used to start Chrome and sometimes time out before writing gate.json.
  const scripts = path.join(SKILL, 'scripts');
  const checker = browser ? path.join(scripts, 'gate.mjs') : gateFixture(scripts, path.join(TMP, 'share-skill'));
  const gate = async (args) => {
    const r = await runCheck([checker, ...args], dir, browser ? 600000 : 120000, {
      env: { ...process.env, GATE_STUB: path.join(dir, 'stub.json'), TASTE_SKILL_TMP: TMP, TASTE_SKILL_GATE_HANDOFF: '' }
    });
    assert.ok(!r.timedOut && [0, 1].includes(r.status), 'share-fresh gate failed: ' + (r.error || r.stderr || r.stdout));
  };
  const shareFails = () => ((JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'gate.json'), 'utf8')).found || {}).fails || []).filter((f) => f.check === 'share-image');
  const now = Date.now() / 1000;
  await gate(['--start', 'index.html']);
  fs.utimesSync(path.join(dir, 'share.jpg'), now - 600, now - 600);   // the hero's tile, ten minutes before the last edit
  fs.utimesSync(path.join(dir, 'index.html'), now, now);
  await gate([]);
  const stale = shareFails();
  assert.equal(stale.length, 1, 'a card older than the page FAILs: ' + JSON.stringify(stale));
  assert.match(stale[0].msg, /share\.jpg is older than the page's last edit \(10 min before it\)/);
  assert.match(stale[0].fix, /shoot\.mjs" --url index\.html --w 1440 --out shots\/1440\.png --profile \.taste-skill\/profile && cp shots\/tiles\/desktop-sec-01-a\.jpg share\.jpg/);
  fs.utimesSync(path.join(dir, 'share.jpg'), now + 2, now + 2);   // copied again after the last edit
  fs.appendFileSync(path.join(dir, 'index.html'), '<!-- a new round -->\n');
  fs.utimesSync(path.join(dir, 'index.html'), now + 1, now + 1);
  await gate([]);
  assert.deepEqual(shareFails(), [], 'a card made after the last edit passes');
  ok('share-image: a card older than the page FAILs with the exact shoot and copy; one made after the last edit passes');
}

// ---------------------------------------------------------------- fix-15 item 3: the peek at 1024x768
// r9 Harborline: the peek rule wanted 420 px of the window on every desktop screen; at 1024x768 under a two-line
// headline the kit's centred hero showed 253 px (122 px of air above the h1 that the short-screen rule's smaller --hgap
// never reached). The rule is now 44% of the first screen, never under 300 px (396 at 900, 338 at 768), and the short
// screen's centred hero takes its smaller air. The kit's peek hero with a two-line headline passes at both sizes; one
// that piles words over its window FAILs and says the share.
if (want('peek-share') && browser) {
  const kit = (h1, extra = '') => fs.readFileSync(path.join(SKILL, 'assets/layout/hero-centred.html'), 'utf8')
    .replace('href="../system.css"', 'href="assets/system.css"').replace('href="../ui/cards.css"', 'href="assets/ui/cards.css"')
    .replace('href="layout.css"', 'href="assets/layout/layout.css"').replace('href="demo.css"', 'href="assets/layout/demo.css"').replaceAll('src="img/', 'src="assets/layout/img/')
    .replace('src="layout.js"', 'src="assets/layout/layout.js"').replace('src="../system.js"', 'src="assets/system.js"')
    .split('\n').filter((l) => !/fonts\.(googleapis|gstatic)/.test(l)).join('\n')
    .replace('<h1 id="hero-h">Relay answers your support inbox</h1>', `<h1 id="hero-h">${h1}</h1>${extra}`);
  const fold = async (name, html) => {
    const file = path.join(TMP, name + '.html');
    fs.writeFileSync(file, html);
    const r = await runCheck([path.join(SKILL, 'assets/layout/check.mjs'), '--url', file, '--profile', profile, '--sizes', '1440x900,1024x768', '--json', '--no-stress', '--still'], TMP, 300000);
    assert.ok(!r.timedOut && [0, 1].includes(r.status), 'check.mjs ran: ' + (r.error || r.stderr));
    return JSON.parse(r.stdout).flatMap((row) => row.findings.filter((f) => f.rule === 'hero-fold').map((f) => row.size + ' ' + f.detail));
  };
  const two = kit('Relay answers your support inbox while you sleep');
  assert.ok(two.includes('Relay answers your support inbox while you sleep'), 'the demo took the two-line headline');
  const shows = (html) => withPage('peek-two-m', html, ({ ev }) => ev(`JSON.stringify((() => { const h = document.querySelector('.hero h1').getBoundingClientRect(), w = document.querySelector('.hero__window').getBoundingClientRect(); return [Math.round(h.height / parseFloat(getComputedStyle(document.querySelector('.hero h1')).lineHeight)), Math.round(innerHeight - w.top)]; })())`), { width: 1024, height: 768 }).then(JSON.parse);
  const seen = await shows(two), before = await shows(two.replace('</head>', '<style>main > .hero--centred { --hero-clearance: 122px !important; }</style></head>'));
  assert.equal(seen[0], 2, 'the headline sets on two lines at 1024: ' + JSON.stringify(seen));
  assert.ok(seen[1] >= 338, 'at 1024x768 the window shows 338 px or more: ' + JSON.stringify(seen));
  assert.ok(before[1] < 420, 'the old kit air showed under the old 420 px: ' + JSON.stringify(before));
  assert.deepEqual(await fold('peek-two', two), [], 'the kit\'s peek hero with a two-line headline passes at 1440x900 and 1024x768');
  const piled = await fold('peek-piled', kit('Relay answers your support inbox while you sleep', '<p class="hero__lead">Three more lines of words over the window push it down the first screen until little of it shows; a short laptop keeps the headline, the lead and the buttons, and nothing else above the window, so this paragraph is the one to cut.</p><div style="height:160px"></div>'));
  assert.ok(piled.some((d) => /^1024x768 The first screen shows \d+(\.\d)?px of the window and needs 338px \(44% of the 768px screen, at least 300px\)/.test(d)), 'words piled over the window FAIL and say the share: ' + JSON.stringify(piled));
  ok(`the peek at 1024x768: a two-line headline shows ${seen[1]} px of the window (need 338; the old air ${before[1]} px against the old 420) and passes; words piled over it FAIL with the share`);
}

// ---------------------------------------------------------------- fix-15 item 7: the ground line is a suggestion
// r9 Tern: the plan printed "Follow the section order: page, page, page, page, ground-surface, page", dealt before the
// builder's section rows; the builder gave the signature section a tint the deal had put on the price row and felt it
// broke the deal. The line keeps the count and the kinds and says the order is a suggestion to move with the content;
// a one-ground deal says so in a line of its own.
// clean-4 item 5 (r22 Tracewell: the grounds line put the closing slab on the sand lit ground while the scenes line dealt a
// dark close): the grounds line reads the scenes' grounds, each named with its scenes, so the two never differ.
if (want('ground-line')) {
  const lines = new Set();
  for (let i = 0; i < 4; i++) {
    const dir = fs.mkdtempSync(path.join(TMP, 'grounds-'));
    fs.mkdirSync(path.join(dir, '.taste-skill'));
    const { out, p } = planIn(dir, ['--page', 'product', '--has', 'drawn', '--action', 'order', '--brief', 'Website for Tern, a paper planner: one page a day, three things that matter. Order the planner for 29 euro.']);
    const line = (out.match(/^ {2}grounds {6}(.*)$/m) || [])[1] || '';
    assert.ok(line, 'the plan prints a grounds line: ' + printed(out).slice(0, 400));
    assert.doesNotMatch(line, /Follow the section order|order is a suggestion|Move a /, 'no second order of grounds beside the scenes: ' + line);
    const g = p.scenes.map((s) => s.ground), used = [...new Set(g)], main = used.includes('--p-bg') ? '--p-bg' : used[0], others = used.filter((t) => t !== main);
    assert.ok(line.startsWith(used.length + (others.length ? ' grounds: ' + main + ' (' : ' ground: ' + main + ' (')), line);
    if (!others.length) assert.match(line, /\), every section on it, as the scenes line deals them/, line);
    // (clean-6a item 5: each ground with its scenes, run by run: "#top to #room on --p-bg, #private, #book on --p-accent")
    const runs = []; g.forEach((t, i) => { const r = runs[runs.length - 1]; if (r && r.t === t) r.to = i; else runs.push({ t, from: i, to: i }); });
    const span = (r) => p.scenes[r.from].id + (r.to === r.from ? '' : (r.to === r.from + 1 ? ', ' : ' to ') + p.scenes[r.to].id);
    for (const t of others) assert.ok(line.includes(t + ' (') && runs.filter((r) => r.t === t).every((r) => line.includes(span(r) + ' on ' + t)), 'the grounds line names ' + t + ' with its scenes: ' + line);
    if (others.length) assert.ok(runs.every((r) => line.includes(span(r) + ' on ' + r.t)), 'the grounds line names every run: ' + line);
    if (p.footer === 'footer-statement') assert.match(line, /The footer-statement stands on the close’s dealt ground/, line);
    lines.add(others.length + 1);
  }
  assert.match(printed(planIn(fs.mkdtempSync(path.join(TMP, 'grounds-h-')), ['--page', 'product', '--brief', 'Tern']).out || ''), /Paint each scene on the ground the scenes line deals it \(the grounds line says the same\)/);
  ok('the grounds line names the scenes\' grounds, each with its scenes (' + [...lines].join(', ') + ' grounds seen)');
}

// ---------------------------------------------------------------- fix-15 item 5: one way out for three checks
// r9 Tern: uneven-columns said "or let the taller column lose a picture"; the builder dropped the split and the next
// run FAILed half-empty ("centre a reading column"), no-visual and container-edges (a 720px box from x 80 to 800 must
// reach both wrap edges, though half-empty accepts a centred column of up to 720px); empty-band gave no fix line. The
// fix lines now point the same way (a centred column of at most 720px with the words and the picture, never a picture
// taken out), and container-edges accepts that column. The same box set on the left still FAILs both.
if (want('one-way-out')) {
  const check = fs.readFileSync(path.join(SKILL, 'assets/layout/layout-check.js'), 'utf8');
  assert.doesNotMatch(check, /lose a picture/, 'uneven-columns no longer says to drop a picture');
  assert.match(check, /add\('empty-band', name\(a\.el\) \+ ' \/ ' \+ name\(b\.el\), [^;]*EMPTY_BAND_FIX\)/, 'the between-sections empty-band carries a fix line');
  for (const [f, re] of [['assets/layout/layout-check.js', /one centred \.reading-column of at most 720px[^']*never take the picture out/], ['scripts/still-finish.mjs', /one centred \.reading-column of at most 720px, its text on its left line \(container-edges accepts it\)/], ['scripts/consistency.mjs', /'empty-band': 'close the strip where it starts[^']*never take a picture out/]])
    assert.match(fs.readFileSync(path.join(SKILL, f), 'utf8'), re, f);
  ok('uneven-columns, half-empty and empty-band give one way out: a centred column of at most 720px, never a picture taken out');
  if (browser) {
    const list = '<div class="oldlist" style="background:#ecebe6;border-radius:12px;padding:24px"><ul style="margin:0;padding:0;list-style:none;display:grid;gap:12px"><li>Plan the week: overdue</li><li>Reply to 212 messages: unread</li><li>Review the Q3 notes: overdue</li><li>Update the goals: open</li><li>Book the dentist: open</li><li>Water the plants: open</li></ul></div>';
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tern: a paper planner</title>
<link rel="stylesheet" href="assets/system.css"><style>:root{--font-display:system-ui,sans-serif;--font-text:system-ui,sans-serif}</style></head><body><main>
<section class="hero"><div class="wrap"><h1>Most productivity apps make you feel behind</h1><p class="t-lead">One page a day, three things that matter.</p></div></section>
<section class="section" id="centred"><div class="wrap"><div class="reading-column" style="max-width:720px;margin-inline:auto"><h2>The apps we tried first</h2><p>Each one added a list, a streak and a count of what was late.</p>${list}<svg viewBox="0 0 720 160" width="720" height="160" role="img" aria-label="Six apps on one phone, each with a red count"><rect width="720" height="160" rx="12" fill="#d9d6cc"/><circle cx="80" cy="80" r="40" fill="#c0392b"/></svg></div></div></section>
<section class="section" id="left"><div class="wrap"><h2>The apps we tried next</h2><p>Each one added a list, a streak and a count of what was late.</p><div style="max-width:720px">${list}</div></div></section>
</main></body></html>`;
    const f = await consistency('one-way-out', html);
    const at = (check, part) => f.filter((x) => x.check === check && x.sev === 'FAIL' && ((x.sel || '') + ' ' + (x.msg || '')).includes(part));
    assert.deepEqual([...at('container-edges', '#centred'), ...at('half-empty', '#centred')], [], 'a centred .reading-column of 720px with the words, the box and a picture: ' + JSON.stringify(f.filter((x) => /container-edges|half-empty/.test(x.check) && /#centred/.test(x.sel + x.msg))));
    assert.ok(at('container-edges', '#left').some((x) => /The wide div runs from/.test(x.msg)), 'the same box on the left still FAILs container-edges: ' + JSON.stringify(f.filter((x) => x.check === 'container-edges')));
    assert.ok(at('half-empty', '#left').length, 'and half-empty: ' + JSON.stringify(f.filter((x) => x.check === 'half-empty')));
    ok('a centred column of 720px passes half-empty and container-edges; the same box on the left FAILs both');
  }
}

if (browser) {
  // the kit link first, alone (a non-recursive rmdir removes a junction, never what it points at), then the scratch
  try { fs.rmdirSync(path.join(TMP, 'assets')); } catch { try { fs.unlinkSync(path.join(TMP, 'assets')); } catch { /* gone */ } }
}
// A gate watchdog can still have the scratch directory open briefly on Windows.
if (!fs.existsSync(path.join(TMP, 'assets'))) await fs.promises.rm(TMP, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 });
console.log('round-9: all passed');

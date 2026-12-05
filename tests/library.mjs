#!/usr/bin/env node
// The reference library (library/sites.json, patterns.json, norms.json), library.mjs and the plan's deal from it.
//   node tests/library.mjs   (set TASTE_SKILL_TMP for the plan runs' folders)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/taste-skill');
const lib = f => path.join(root, 'library', f);
const ok = m => console.log('ok - ' + m);

// the files parse, carry no address and hold their counts
const raw = Object.fromEntries(['sites', 'patterns', 'norms'].map(f => [f, fs.readFileSync(lib(f + '.json'), 'utf8')]));
const sites = JSON.parse(raw.sites).sites, families = JSON.parse(raw.patterns).families, norms = JSON.parse(raw.norms).byKind;
for (const [f, text] of Object.entries(raw)) {
  assert.ok(!/https?:\/\/|www\.[a-z]/i.test(text), f + '.json holds an address');
  assert.ok(!/"url"\s*:/.test(text), f + '.json holds a url field');
}
assert.ok(fs.statSync(lib('sites.json')).size < 1.5e6, 'sites.json is 1.5 MB or more');
assert.ok(sites.length >= 300, 'fewer than 300 sites: ' + sites.length);
assert.ok(families.sections.length >= 150, 'fewer than 150 section patterns');
assert.ok(families.heroes.length >= 60, 'fewer than 60 heroes');
assert.ok(families.motion.length >= 80, 'fewer than 80 motion moves');
for (const k of ['nav', 'footers', 'cards', 'type']) assert.ok(families[k].length > 0, 'no ' + k + ' patterns');
const KINDS = ['software', 'gaming', 'tech', 'product', 'service', 'place', 'studio', 'editorial'];
const ids = new Set(Object.values(families).flat().map(p => p.id));
assert.equal(ids.size, Object.values(families).flat().length, 'a pattern id twice');
for (const s of sites) {
  assert.ok(s.name && KINDS.includes(s.kind), 'a site without a name or a kind: ' + JSON.stringify(s).slice(0, 80));
  assert.ok(s.sells && s.sells.split(/\s+/).length <= 8, s.name + ': sells is empty or over 8 words');
  for (const id of [s.hero, ...s.sections, ...s.motion].filter(Boolean)) assert.ok(id.startsWith('own:') || ids.has(id), s.name + ' names an unknown pattern ' + id);
  assert.ok(s.why && s.why.length > 40, s.name + ': no why');
}
for (const p of Object.values(families).flat()) {
  assert.ok(p.id && p.name && p.what && p.blueprint?.at1440 && p.blueprint?.at390 !== undefined && p.sites >= 1 && p.seen.length <= 3, 'a pattern lacks a field: ' + p.id);
  if (p.fits?.needs) for (const n of ['pictures', 'ui', 'steps', 'list', 'figures', 'words']) assert.ok(n in p.fits.needs, p.id + ' fits.needs lacks ' + n);
}
for (const k of ['software', 'gaming', 'tech', 'product', 'service', 'place', 'companies', 'all'])
  for (const f of ['h1Px', 'h2Px', 'heroWords', 'sectionWords', 'wordsPerScreen', 'spaceBetweenSectionsPx', 'motionMovesPerSite', 'motionKindShare', 'estimated']) assert.ok(norms[k]?.[f], 'norms ' + k + ' lacks ' + f);
ok(`${sites.length} sites, ${families.sections.length} sections, ${families.heroes.length} heroes, ${families.motion.length} motion moves; no address; every named pattern exists`);

// library.mjs answers its four commands and makes no network call
const cli = (...a) => spawnSync(process.execPath, [path.join(root, 'scripts/library.mjs'), ...a], { encoding: 'utf8', windowsHide: true });
const src = fs.readFileSync(path.join(root, 'scripts/library.mjs'), 'utf8');
assert.ok(!/node:(?:https?|net|dns|tls)|\bfetch\(|from ['"](?!node:|\.)/.test(src), 'library.mjs imports a network module or a dependency');
let r = cli('search', '--family', 'sections', '--kind', 'place', '--needs', 'pictures', '--q', 'photo');
assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^sec-[a-z0-9-]+ +\d+ sites/m);
const first = r.stdout.split('\n')[0].split(/\s+/)[0];
r = cli('show', first); assert.equal(r.status, 0, r.stderr); for (const w of ['1440:', '390:', 'seen on', 'fits:']) assert.ok(r.stdout.includes(w), 'show lacks ' + w);
r = cli('site', 'stripe'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^Stripe +\(software\)/);
r = cli('norms', '--kind', 'software'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^software +\d+ +h1 \d+/);
r = cli('--help'); assert.equal(r.status, 0); assert.match(r.stdout, /search the reference library/);
r = cli('search', '--kind', 'castle'); assert.equal(r.status, 2);
ok('library.mjs search, show, site, norms and --help');

// the deal: ten seeded deals of one kind give at least 15 distinct section patterns, each deal 4 to 6 sections on rows,
// two hero blueprints and 3 to 4 moves with a text split reveal and two scroll-driven moves
const { dealLibrary } = await import(pathToUrl(path.join(root, 'scripts/library.mjs')));
const { rng } = await import(pathToUrl(path.join(root, 'scripts/moments.mjs')));
function pathToUrl(p) { return 'file:///' + p.split(path.sep).join('/').replace(/^\/+/, ''); }
const byId = new Map(Object.values(families).flat().map(p => [p.id, p]));
const ROWS = {
  place: ['product-shelf | shows the cakes of the day', 'photo-gallery | shows the room and the counter', 'split | shows the baker at work', 'event-list | shows the week\'s events', 'visit-hours | shows the hours and the street'],
  software: ['wide-product-view | shows the editor with a review open', 'logo-wall | shows six customer logos', 'feature-grid | shows four features', 'split | shows the timeline of a release', 'pricing | shows three plans'],
};
for (const kind of ['place', 'software', 'service', 'product', 'tech', 'gaming']) {
  const rows = (ROWS[kind] || ROWS.place).map((t, i) => ({ id: 'section ' + (i + 2), text: t, family: t.split(' |')[0], shows: t.split('shows ')[1] }));
  const content = { pictures: kind !== 'software', ui: ['software', 'tech'].includes(kind), steps: true, list: true, figures: kind === 'software', words: false };
  const seen = new Set();
  for (let i = 0; i < 10; i++) {
    const d = dealLibrary({ kind, rows, content, temper: kind === 'gaming' ? 'lively' : 'quiet', rand: rng(kind + '-lib-' + i) });
    assert.ok(d.sections.length >= 4 && d.sections.length <= 6, kind + ' dealt ' + d.sections.length + ' sections');
    assert.equal(new Set(d.sections.map(s => s.row)).size, d.sections.length, kind + ': two patterns on one row');
    for (const s of d.sections) { assert.ok(byId.has(s.id) && rows.some(x => x.id === s.row) && s.why.length > 10, kind + ': ' + JSON.stringify(s)); seen.add(s.id); }
    assert.equal(d.heroes.length, 2, kind + ' heroes');
    const moves = d.motion.map(m => byId.get(m.id));
    assert.ok(d.motion.length >= 3 && d.motion.length <= 4, kind + ' dealt ' + d.motion.length + ' moves');
    assert.equal(moves[0].kind, 'text-split-reveal', kind + ': the first move is no text split reveal');
    assert.ok(moves.filter(m => m.scroll).length >= 2, kind + ': fewer than two scroll-driven moves');
    if (!['software', 'tech', 'gaming'].includes(kind)) for (const id of [...d.sections.map(s => s.id), ...d.heroes.map(x => x.id), ...d.motion.map(m => m.id)]) assert.ok(!byId.get(id).webgl, kind + ' was dealt the WebGL pattern ' + id);
  }
  assert.ok(seen.size >= 15, kind + ': ten deals gave only ' + seen.size + ' distinct section patterns');
}
ok('ten seeded deals of each kind give 15 or more distinct section patterns, two heroes and a text split plus two scroll moves');

// the plan prints and records them
const temp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(temp, { recursive: true });
const dir = fs.mkdtempSync(path.join(temp, 'library-'));
fs.mkdirSync(path.join(dir, '.taste-skill'));
fs.writeFileSync(path.join(dir, '.taste-skill/sections.txt'), ['Hero | family split | shows the counter with the morning bake', 'Bakes | family product-shelf | shows the cakes of the day',
  'Room | family photo-gallery | shows the room and the window seat', 'Baker | family split | shows the baker shaping dough', 'Week | family event-list | shows the week\'s classes',
  'Visit | family visit-hours | shows the street door and the hours', 'Close | family closing-action | shows nothing'].join('\n'));
const plan = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'place', '--trade', 'bakery', '--carry', 'photos,list', '--seed', 'lib-plan', '--no-recent'], { cwd: dir, encoding: 'utf8', windowsHide: true, timeout: 60000 });
assert.equal(plan.status, 0, plan.stderr);
const p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill/plan.json'), 'utf8'));
assert.ok(p.patterns && p.patterns.sections.length >= 4 && p.patterns.heroes.length === 2 && p.patterns.motion.length >= 3, 'plan.json patterns: ' + JSON.stringify(p.patterns));
assert.ok(p.patterns.sections.every(s => ['Bakes', 'Room', 'Baker', 'Week', 'Visit'].includes(s.row)), 'a pattern off the content rows: ' + JSON.stringify(p.patterns.sections));
const out = plan.stdout.slice(plan.stdout.indexOf('==== PLAN'));
for (const s of p.patterns.sections) assert.ok(out.includes(s.id + ' on ' + s.row + ': '), 'the PLAN does not print ' + s.id);
assert.ok(/^ {15}1440: /m.test(out) && /^ {15}390: /m.test(out), 'the PLAN prints no blueprint lines');
assert.equal(p.reveals, 'rise'); assert.notEqual(p.entrance, 'still');
assert.ok(!/^  moment +none/m.test(out) && !/^  reveals +none/m.test(out), 'a quiet page still deals moment none or reveals none');
ok('start.mjs plan prints each dealt pattern with its blueprint and stores it in plan.json; a quiet page enters and reveals');

// the gate's pattern check, both ways
const { patternChecks } = await import(pathToUrl(path.join(root, 'scripts/lib/pattern-check.mjs')));
const dot = path.join(dir, '.taste-skill');
const dealt = p.patterns.sections;
const section = (id, body = '<h2>A heading</h2><p>Real words in this section, enough of them to count as content.</p>') => `<section data-pattern="${id}">${body}</section>`;
let f = patternChecks(dealt.map(s => section(s.id)).join(''), dot);
assert.deepEqual(f, [], 'every dealt pattern built and still a FAIL: ' + JSON.stringify(f));
f = patternChecks(dealt.slice(1).map(s => section(s.id)).join(''), dot);
assert.equal(f.length, 1); assert.equal(f[0].check, 'pattern-missing'); assert.ok(f[0].where.includes(dealt[0].id) && f[0].msg.includes(dealt[0].row), JSON.stringify(f[0]));
f = patternChecks(section(dealt[0].id, '<div></div>') + dealt.slice(1).map(s => section(s.id)).join(''), dot);
assert.equal(f.length, 1, 'an empty dealt section passed'); assert.equal(f[0].check, 'pattern-missing');
const other = families.sections.find(x => !dealt.some(s => s.id === x.id)).id;
fs.writeFileSync(path.join(dot, 'copy.md'), `# Notes\n\nPattern: ${dealt[0].id} -> ${other} | the week reads better as a list than as a carousel\n`);
f = patternChecks(section(other) + dealt.slice(1).map(s => section(s.id)).join(''), dot);
assert.deepEqual(f, [], 'a swap written in copy.md and built still FAILs: ' + JSON.stringify(f));
f = patternChecks(dealt.slice(1).map(s => section(s.id)).join(''), dot);
assert.equal(f.length, 1, 'a swap written but not built passed');
fs.writeFileSync(path.join(dot, 'copy.md'), `Pattern: ${dealt[0].id} -> sec-no-such-pattern | because\n`);
f = patternChecks(section('sec-no-such-pattern') + dealt.slice(1).map(s => section(s.id)).join(''), dot);
assert.equal(f.length, 1, 'a swap to an id outside the library passed');
fs.rmSync(path.join(dot, 'plan.json'));
assert.deepEqual(patternChecks('<main></main>', dot), [], 'no plan.json, and still a FAIL');
assert.ok(fs.readFileSync(path.join(root, 'scripts/gate.mjs'), 'utf8').includes("(await import('./lib/pattern-check.mjs')).patternChecks("), 'gate.mjs does not run the pattern check');
ok('pattern-check: built or swapped passes; missing, empty, unbuilt swap and unknown swap FAIL pattern-missing');
fs.rmSync(dir, { recursive: true, force: true });

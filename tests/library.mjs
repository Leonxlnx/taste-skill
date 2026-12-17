#!/usr/bin/env node
// The reference library (library/sites.json, patterns.json, norms.json), library.mjs and the plan's deal from it.
//   node tests/library.mjs   (set TASTE_SKILL_TMP for the plan runs' folders)
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import { withoutCode } from '../skills/taste-skill/scripts/lib/source-markup.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { kitManifest as kitManifestAll } from '../skills/taste-skill/scripts/lib/kit-manifest.mjs';   // manifest.json and its manifest-*.json fragments
// the machine's recent deals (assets/layout/recent.mjs, on by default) stay out of this test's draws unless it names a file
process.env.TASTE_SKILL_RECENT ||= 'off';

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

// the studied moves, the generic forms and the blocks: no address, no site name from sites.json, every id an
// alternative names exists; library.mjs moves and blocks list and show them, read-only
{
  const files = ['studied-moves', 'generic', 'blocks'].map(f => [f, fs.readFileSync(lib(f + '.json'), 'utf8')]);
  for (const [f, text] of files) assert.ok(!/https?:\/\/|www\.[a-z]/i.test(text), f + '.json holds an address');
  const moves = JSON.parse(files[0][1]).moves, generic = JSON.parse(files[1][1]).forms, blocks = JSON.parse(files[2][1]).blocks;
  assert.ok(moves.length >= 200, 'fewer than 200 studied moves');
  assert.ok(generic.length >= 20, 'fewer than 20 generic forms');
  for (const m of moves) assert.ok(m.id && m.area && ['calm', 'bold', 'wild'].includes(m.level) && m.what && m.mechanics && m.rebuild && Array.isArray(m.fits), 'a studied move lacks a field: ' + m.id);
  const moveIds = new Set(moves.map(m => m.id)), blockIds = new Set(blocks.map(b => b.id));
  for (const g of generic) {
    assert.ok(g.share > 0 && g.share < 1 && new RegExp(g.pattern, 'i'), g.id + ': no share or pattern');
    for (const a of g.alternatives) { const id = a.replace(/\s*\(.*$/, ''); assert.ok(id.startsWith('kit:') ? blockIds.has(id.slice(4)) || blockIds.has('recipe:' + id.slice(4)) : moveIds.has(id), g.id + ' names an unknown alternative ' + id); }
  }
  // the studied site names, from sites.json: none in the moves (a capitalised word inside a sentence)
  // (Framer is also the motion library a mechanics line quotes: "Framer appear", a tool, not the site)
  const TOOLS = new Set(['Framer']);
  const names = sites.map(s => s.name).filter(n => n.length > 4 && /^[A-Z][a-z]+(?: [A-Z][a-z]+)*$/.test(n) && !TOOLS.has(n));
  const movesText = files[0][1];
  for (const n of names) assert.ok(!new RegExp('[a-z,;] ' + n + '\\b').test(movesText), 'studied-moves.json names the site ' + n);
  for (const t of ['section', 'recipe', 'scene', 'moment', 'part', 'attribute', 'own', 'tool']) assert.ok(blocks.some(b => b.type === t), 'blocks.json has no ' + t);
  for (const b of blocks) assert.ok(b.id && b.does && b.where && b.keywords.length && b.fits.length, 'a block lacks a field: ' + b.id);
  for (const a of ['data-scroll="steps"', 'data-scroll="scrub"', 'data-m-progress']) assert.ok(blocks.some(b => b.type === 'attribute' && b.where.startsWith(a)), 'blocks.json lacks the attribute ' + a);
  // blocks.json is what blocks-index.mjs writes from the files today
  const idx = spawnSync(process.execPath, [path.join(root, 'scripts/blocks-index.mjs'), '--check'], { encoding: 'utf8', windowsHide: true });
  assert.equal(idx.status, 0, 'blocks.json is out of date: ' + idx.stdout + idx.stderr);
  r = cli('moves', '--area', 'big-motion', '--kind', 'place'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^[a-z0-9-]+ +big-motion, (?:calm|bold|wild)/m);
  const firstMove = r.stdout.split('\n')[0].split(/\s+/)[0];
  r = cli('moves', firstMove); assert.equal(r.status, 0, r.stderr); for (const w of ['what:', 'why:', 'mechanics:', 'rebuild:']) assert.ok(r.stdout.includes(w), 'moves <id> lacks ' + w);
  r = cli('moves', '--q', 'zzzz-nothing'); assert.equal(r.status, 0); assert.match(r.stdout, /no studied move matches/);
  r = cli('moves', 'no-such-move'); assert.equal(r.status, 2);
  r = cli('blocks', '--type', 'attribute', '--q', 'scroll'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^attr:data-scroll=/m);
  r = cli('blocks', 'own:receipt'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /where: assets\/own\/receipt\.html/);
  r = cli('blocks', '--kind', 'castle'); assert.equal(r.status, 2);
  ok(`${moves.length} studied moves, ${generic.length} generic forms, ${blocks.length} blocks: no address or site name, every alternative exists; library.mjs moves and blocks`);
}

// the curation: 80 to 150 dealable sections, each seen on two sites or more (one a company site), with a form and a
// recipe in the kit's tokens whose headings run two lines at most; the art pieces are never dealable off tech and gaming
const dealable = families.sections.filter(p => p.deal), dealHeroes = families.heroes.filter(p => p.deal);
assert.ok(dealable.length >= 80 && dealable.length <= 150, dealable.length + ' dealable sections');
assert.ok(dealHeroes.length >= 10, dealHeroes.length + ' dealable heroes');
for (const p of [...dealable, ...dealHeroes]) {
  assert.ok(p.sites >= 2 && p.companySites >= 1 && p.form && p.recipe, p.id + ': dealt without two sites, a company site, a form or a recipe');
  assert.ok(!/\b(?:three|four|five|six|seven|[3-7])[- ]line\b/i.test(p.recipe) && /two lines at most/.test(p.recipe), p.id + ': its recipe lets a heading run past two lines');
  assert.ok(!/#[0-9a-f]{6}\b|\b\d{1,2}px (?:upper-?case|caps|mono)|\bmono(?:space)?\b|upper-?case label/i.test(p.recipe), p.id + ': its recipe carries a site colour or a tiny label');
  if (p.webgl) assert.deepEqual(p.dealKinds, ['tech', 'gaming'], p.id + ': a WebGL pattern dealable beyond tech and gaming');
}
ok(`${dealable.length} dealable sections and ${dealHeroes.length} heroes, each with a form and a two-line recipe`);

// the deal: rows matched by form, kit sections first, ten seeded deals of one kind give 15 or more distinct patterns
const { dealLibrary, rowForms } = await import(pathToUrl(path.join(root, 'scripts/library.mjs')));
const { rng } = await import(pathToUrl(path.join(root, 'scripts/moments.mjs')));
function pathToUrl(p) { return 'file:///' + p.split(path.sep).join('/').replace(/^\/+/, ''); }
const byId = new Map(Object.values(families).flat().map(p => [p.id, p]));
const ROWS = {
  place: ['product-shelf | shows the cakes of the day', 'photo-gallery | shows the room and the counter', 'split | shows the baker at work in the kitchen', 'event-list | shows the week\'s events', 'editorial-statement | shows why the bakery bakes at night', 'faq | shows questions about orders'],
  software: ['wide-product-view | shows the editor with a review open', 'logo-wall | shows six customer logos', 'feature-grid | shows four features', 'steps | shows how a release ships in three steps', 'figures | shows review time and teams', 'single-quote | shows a customer quote'],
  service: ['case-studies | shows four finished homes', 'editorial-statement | shows what the studio believes', 'steps | shows the four stages of a project', 'team | shows the partners', 'faq | shows questions about fees', 'single-quote | shows a client quote'],
  product: ['product-shelf | shows sheets, throws and cushions', 'split | shows the linen up close in the weaving room', 'steps | shows how to wash linen', 'single-quote | shows customer reviews', 'faq | shows delivery questions', 'photo-gallery | shows the linen at home'],
  gaming: ['photo-gallery | shows the forest regions', 'editorial-statement | shows the premise', 'product-shelf | shows the five characters', 'feature-grid | shows crafting, seasons and co-op', 'split | shows the trailer still', 'figures | shows players and reviews'],
};
ROWS.tech = ROWS.software;
const CONTENT = { place: { pictures: true }, software: { ui: true, logos: true, figures: true }, tech: { ui: true, pictures: true, figures: true }, service: { pictures: true }, product: { pictures: true }, gaming: { pictures: true, figures: true } };
const GL_OK = ['tech', 'gaming'];
for (const kind of ['place', 'software', 'service', 'product', 'tech', 'gaming']) {
  const rows = ROWS[kind].map((t, i) => ({ id: 'section ' + (i + 2), text: t, family: t.split(' |')[0], shows: t.split('shows ')[1] }));
  const content = CONTENT[kind];
  const seen = new Set();
  for (let i = 0; i < 10; i++) {
    const d = dealLibrary({ kind, rows, content, temper: kind === 'gaming' ? 'lively' : 'quiet', rand: rng(kind + '-lib-' + i) });
    assert.ok(d.sections.length >= 3 && d.sections.length <= 6, kind + ' dealt ' + d.sections.length + ' sections');
    assert.equal(new Set(d.sections.map(s => s.row)).size, d.sections.length, kind + ': two patterns on one row');
    for (const s of d.sections) {
      const p = byId.get(s.id), row = rows.find(x => x.id === s.row);
      assert.ok(p && p.deal && row && s.why.length > 10, kind + ': an undealable or unknown pattern ' + JSON.stringify(s));
      assert.ok(rowForms(row, content).includes(p.form) && s.form === p.form, kind + ': ' + s.id + ' (' + p.form + ') does not fit ' + row.text + ' (' + rowForms(row, content).join(', ') + ')');
      if (!GL_OK.includes(kind)) assert.ok(!p.webgl, kind + ' was dealt the WebGL pattern ' + s.id);
      if (!content.pictures) assert.ok(!['gallery', 'horizontal-gallery', 'photo-story', 'team', 'case-list', 'product-grid'].includes(p.form), kind + ': a photo form with no photographs');
      if (!content.ui) assert.ok(!['product-view', 'product-tour'].includes(p.form), kind + ': a UI form with no UI');
      seen.add(s.id);
    }
    // no hero beside the dealt one (deal-1 item 2): an alternative handed the choice back to the builder
    assert.equal(d.heroes.length, 0, kind + ': the library dealt hero alternatives ' + JSON.stringify(d.heroes));
    const moves = d.motion.map(m => byId.get(m.id));
    assert.ok(d.motion.length >= 3 && d.motion.length <= 4, kind + ' dealt ' + d.motion.length + ' moves');
    assert.equal(moves[0].kind, 'text-split-reveal', kind + ': the first move is no text split reveal');
    assert.ok(moves.filter(m => m.scroll).length >= 2, kind + ': fewer than two scroll-driven moves');
    for (const m of moves) { assert.ok(!['cursor', 'webgl-scene', 'shader-background'].includes(m.kind), kind + ': ' + m.id); if (!GL_OK.includes(kind)) assert.ok(!m.webgl, kind + ' was dealt the WebGL move ' + m.id); }
  }
  assert.ok(seen.size >= 15, kind + ': ten deals gave only ' + seen.size + ' distinct section patterns');
}
// the rows ask for forms: a product view gets a product view, pricing gets pricing or nothing, never a photo off a photo page
assert.deepEqual(rowForms({ family: 'wide-product-view', shows: 'live call view' }, { ui: true }).slice(0, 2), ['product-view', 'product-tour']);
assert.deepEqual(rowForms({ family: 'split', shows: 'hubspot record' }, { ui: true, pictures: false }), ['product-view', 'product-tour']);
assert.deepEqual(rowForms({ family: 'pricing', shows: 'three plans' }, { ui: true }), ['pricing']);
assert.ok(rowForms({ family: 'steps', shows: 'three steps' }, { ui: true })[0] === 'product-tour');
const sales = dealLibrary({ kind: 'software', content: { ui: true, logos: true }, rand: rng('sales-ai'), rows: [
  { id: '#call', family: 'wide-product-view', shows: 'live call view' }, { id: '#crm', family: 'split', shows: 'hubspot record' },
  { id: '#steps', family: 'steps', shows: 'three steps from call to follow-up' }, { id: '#price', family: 'pricing', shows: 'three plans' }] });
assert.ok(!sales.sections.some(s => s.row === '#price'), 'pricing was dealt a pattern of another form');
for (const s of sales.sections) assert.ok(['product-view', 'product-tour', 'steps'].includes(s.form) && !byId.get(s.id).webgl, 'the sales page was dealt ' + s.id);
// a place page never gets an art piece, WebGL or a non-curated pattern, also from the kit's manifest
const kitManifest = [{ id: 'sec-full-bleed-photo-caption-lower-left', file: 'assets/sections/sec-full-bleed-photo-caption-lower-left.html', kinds: ['place', 'product'], needs: { photos: 1 }, motion: ['reveal:up'] },
  { id: 'sec-pinned-giant-word-sequence', file: 'assets/sections/sec-pinned-giant-word-sequence.html', kinds: ['gaming', 'tech', 'software'], needs: {}, motion: ['scroll:steps'] }];
for (let i = 0; i < 10; i++) {
  const d = dealLibrary({ kind: 'place', content: { pictures: true }, rand: rng('place-kit-' + i), manifest: kitManifest, rows: ROWS.place.map((t, j) => ({ id: 'r' + j, text: t, family: t.split(' |')[0], shows: t.split('shows ')[1] })) });
  assert.ok(!d.sections.some(s => s.id === 'sec-pinned-giant-word-sequence'), 'a gaming kit section on a place page');
  for (const s of d.sections) { const p = byId.get(s.id); assert.ok(s.kit || (p.deal && !p.webgl), 'place: ' + s.id); }
}
ok('rows are matched by form (UI and photo forms only with that material, no fit no pattern), no WebGL, cursor or art piece off tech and gaming');
// deal-2 item 1: no kit-first. A kit section and the library's patterns of one form compete at one weight (the kit came
// first, so a form with one kit section got it on every page); one the folder's last plan dealt is never dealt again
// while another fits, and one of its recent pages at a quarter
{
  const kitAll = kitManifestAll();
  const marquee = 'sec-centred-line-over-logo-marquee';
  const logoRow = [{ id: '#logos', family: 'logo-wall', shows: 'six customer logos', text: 'six customer logos' }];
  const dealt = (extra, i) => dealLibrary({ kind: 'software', rows: logoRow, content: { ui: true, logos: true }, rand: rng('kit-first-' + i), manifest: kitAll, ...extra }).sections[0]?.id;
  const others = new Set(); let kit = 0, kitLast = 0, kitRecent = 0;
  for (let i = 0; i < 200; i++) {
    const a = dealt({}, i); if (a === marquee) kit++; else others.add(a);
    if (dealt({ last: [marquee] }, i) === marquee) kitLast++;
    if (dealt({ recent: [marquee] }, i) === marquee) kitRecent++;
  }
  assert.ok(others.size >= 3, 'the logos row saw only ' + others.size + ' library patterns beside the kit section');
  assert.ok(kit > 0 && kit < 200 * 2 / (others.size + 1), `the kit section ${marquee} took ${kit} of 200 logo rows beside ${others.size} library patterns: it still comes first`);
  assert.equal(kitLast, 0, 'the kit section the last plan dealt was dealt again');
  assert.ok(kitRecent < kit, 'a recent kit section kept its full weight');
  ok(`no kit-first: the logos kit section takes ${kit} of 200 logo rows beside ${others.size} library patterns (${kitRecent} when recent, 0 when the last plan had it)`);
}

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
// (fix-36: patterns stand only on practical rows and on quiet rows as a small spread; the other rows are scenes)
{ const roleOf = Object.fromEntries((p.scenes || []).map((s) => [s.id, s.role])), fits = (r, f) => r === 'practical' || (r === 'quiet' && /^(?:statement|editorial-statement|quote|testimonial|figures|faq|menu-offer|pricing|hours|logos|logo-row)$/.test(f));
  for (const s of p.patterns.sections) assert.ok((p.moment?.kind === 'kit' && p.moment.row === s.row) || fits(roleOf[s.row], s.form), 'pattern ' + s.id + ' on the ' + roleOf[s.row] + ' row ' + s.row);
  assert.ok(/^  no pattern +.*no library pattern/m.test(plan.stdout), 'the PLAN names the rows built from the scene layer'); }
assert.ok(p.patterns && p.patterns.sections.length <= 6 && p.patterns.heroes.length === 0 && p.patterns.motion.length <= 1, 'plan.json patterns (clean-1: one move at most): ' + JSON.stringify(p.patterns));
assert.ok(p.patterns.sections.every(s => ['Bakes', 'Room', 'Baker', 'Week', 'Visit'].includes(s.row)), 'a pattern off the content rows: ' + JSON.stringify(p.patterns.sections));
const out = plan.stdout.slice(plan.stdout.indexOf('==== PLAN'));
for (const s of p.patterns.sections) assert.ok(out.includes(s.id + ' on ' + s.row + ': '), 'the PLAN does not print ' + s.id);
if (p.patterns.sections.some(s => !s.kit)) assert.ok(/^ {15}recipe: .*two lines at most/m.test(out), 'the PLAN prints no recipe lines');
assert.ok(p.patterns.sections.length >= 1, 'no pattern on the practical rows of the bakery page');
assert.ok(!/^  hero option /m.test(out), 'the PLAN prints a hero alternative beside the dealt hero');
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
// a swap to a finished kit section that is no library pattern (r11 Lumen, Fika): one of a form its row takes passes, one
// of another form FAILs and names the forms the row takes
{
  const { kitSectionForms } = await import(pathToUrl(path.join(root, 'scripts/lib/pattern-check.mjs')));
  const libIds = new Set(Object.values(families).flat().flatMap(x => [x.id, ...(x.also || [])]));
  const kitOnly = [...kitSectionForms()].filter(([id]) => !libIds.has(id) && !dealt.some(s => s.id === id));
  assert.ok(Array.isArray(dealt[0].forms) && dealt[0].forms.length, 'plan.json keeps no row forms with a dealt pattern: ' + JSON.stringify(dealt[0]));
  const fitting = kitOnly.find(([, form]) => dealt[0].forms.includes(form));
  const foreign = kitOnly.find(([, form]) => form && !dealt[0].forms.includes(form));
  assert.ok(fitting && foreign, 'no kit-only sections to test with: ' + JSON.stringify(dealt[0].forms));
  fs.writeFileSync(path.join(dot, 'copy.md'), `Pattern: ${dealt[0].id} -> ${fitting[0]} | the kit section carries this content better\n`);
  f = patternChecks(section(fitting[0]) + dealt.slice(1).map(s => section(s.id)).join(''), dot);
  assert.deepEqual(f, [], `a swap to the kit section ${fitting[0]} (${fitting[1]}) on a row that takes ${dealt[0].forms} still FAILs: ` + JSON.stringify(f));
  fs.writeFileSync(path.join(dot, 'copy.md'), `Pattern: ${dealt[0].id} -> ${foreign[0]} | another form\n`);
  f = patternChecks(section(foreign[0]) + dealt.slice(1).map(s => section(s.id)).join(''), dot);
  assert.equal(f.length, 1, `a swap to the kit section ${foreign[0]} (${foreign[1]}) on a row that takes ${dealt[0].forms} passed`);
  assert.ok(f[0].msg.includes(foreign[1]) && f[0].msg.includes(dealt[0].forms[0]), 'the FAIL names neither form: ' + f[0].msg);
  ok('pattern-check: a swap to a kit section of a form the row takes passes; one of another form FAILs');
}
fs.rmSync(path.join(dot, 'plan.json'));
assert.deepEqual(patternChecks('<main></main>', dot), [], 'no plan.json, and still a FAIL');
assert.ok(fs.readFileSync(path.join(root, 'scripts/gate.mjs'), 'utf8').includes("(await import('./lib/pattern-check.mjs')).patternChecks("), 'gate.mjs does not run the pattern check');
ok('pattern-check: built or swapped passes; missing, empty, unbuilt swap and unknown swap FAIL pattern-missing');

// heading alignment (r10: three builders were dealt left headings and a pattern with a centred header): a pattern's own
// heading alignment wins inside its section, data-align="centre" on that section; anywhere else it FAILs pattern-align
{
  const { patternAlign } = await import(pathToUrl(path.join(root, 'scripts/lib/pattern-check.mjs')));
  assert.equal(patternAlign('sec-centred-header-over-ui-card-collage'), 'centre');
  assert.equal(patternAlign('sec-centred-heading-four-rounded-cutout-tiles'), 'centre');
  assert.equal(patternAlign('sec-split-square-tile-pair-centred-object'), 'left', 'a centred object is no centred heading');
  assert.equal(patternAlign('sec-news-three-article-cards-centred-link'), 'left');
  const centredRow = { id: '#tiles', family: 'product-shelf', shows: 'four relics as tiles', text: 'four relics as tiles' };
  const kitCentred = [{ id: 'sec-centred-header-over-ui-card-collage', file: 'assets/sections/sec-centred-header-over-ui-card-collage.html', kinds: ['software'], needs: { ui: 'cards' }, motion: ['reveal:up'] }];
  const d = dealLibrary({ kind: 'software', content: { ui: true }, rand: rng('align'), manifest: kitCentred, rows: [{ id: '#crm', family: 'wide-product-view', shows: 'the CRM record' }, centredRow] });
  const crm = d.sections.find(s => s.row === '#crm');
  assert.ok(crm && crm.id === 'sec-centred-header-over-ui-card-collage' && crm.align === 'centre', 'the kit collage is dealt with align centre: ' + JSON.stringify(d.sections));
  for (const s of d.sections) assert.equal(s.align, patternAlign(s.id), s.id + ' align');
  fs.writeFileSync(path.join(dot, 'plan.json'), JSON.stringify({ patterns: { sections: [{ id: 'sec-centred-header-over-ui-card-collage', row: '#crm', align: 'centre' }, { id: 'sec-tile-pair-caption-inside', row: '#pair', align: 'left' }] } }));
  fs.rmSync(path.join(dot, 'copy.md'), { force: true });
  const body = '<h2>A heading</h2><p>Real words in this section, enough of them to count as content.</p>';
  const centredOk = `<section data-pattern="sec-centred-header-over-ui-card-collage" data-align="centre">${body}</section><section data-pattern="sec-tile-pair-caption-inside">${body}</section>`;
  assert.deepEqual(patternChecks(centredOk, dot), [], 'a centred pattern with data-align="centre": ' + JSON.stringify(patternChecks(centredOk, dot)));
  f = patternChecks(`<section data-pattern="sec-centred-header-over-ui-card-collage">${body}</section><section data-pattern="sec-tile-pair-caption-inside" data-align="centre">${body}</section>`, dot);
  assert.deepEqual(f.map(x => x.check), ['pattern-align'], 'data-align="centre" on a left pattern: ' + JSON.stringify(f));
  assert.match(f[0].msg, /sec-tile-pair-caption-inside, which the plan did not deal with a centred heading/);
  f = patternChecks(centredOk + `<section data-align="center">${body}</section>`, dot);
  assert.deepEqual(f.map(x => x.check), ['pattern-align'], 'data-align on a section with no pattern: ' + JSON.stringify(f));
  // the dealt close from the kit with its own centred heading carries data-align="centre" too (r20 Tracewell)
  { const pj = JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8'));
    fs.writeFileSync(path.join(dot, 'plan.json'), JSON.stringify({ ...pj, close: 'sec-close-cta-centred-heading-band-turns-colour' }));
    f = patternChecks(centredOk + `<section data-pattern="sec-close-cta-centred-heading-band-turns-colour" data-align="centre">${body}</section>`, dot);
    assert.deepEqual(f, [], 'a centred kit close with data-align="centre": ' + JSON.stringify(f));
    fs.writeFileSync(path.join(dot, 'plan.json'), JSON.stringify(pj)); }
  const printed = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'place', '--trade', 'bakery', '--carry', 'photos,list', '--seed', 'lib-plan', '--no-recent', '--no-record', '--redeal'], { cwd: dir, encoding: 'utf8', windowsHide: true, timeout: 60000 });
  assert.equal(printed.status, 0, printed.stderr);
  const p2 = JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8'));
  for (const s of p2.patterns.sections) {
    assert.equal(s.align, patternAlign(s.id), 'plan.json records each pattern\'s align');
    const at = printed.stdout.indexOf(s.id + ' on ' + s.row + ': '), next = printed.stdout.slice(at).split('\n')[1];
    if (s.align === 'centre') assert.match(next, /heading centred: this pattern's own alignment wins inside its section\. Set data-align="centre"/);
    else if (p2.align === 'left') assert.ok(!/heading centred/.test(next), 'a left pattern is told to centre');
  }
  assert.match(printed.stdout, /^  align +.*A dealt pattern's own heading alignment wins inside its section/m);
  ok('heading alignment: a pattern\'s own wins in its section (align in plan.json, the PLAN line, data-align="centre"); data-align elsewhere FAILs pattern-align');

  // fix-16c: the kit sections agree with their recipes and the gate. A kit section whose pattern centres its heading
  // carries data-align="centre" on its <section> (and no other does); a kit h1 or h2 holds 8 words at most and never the
  // word reveal; no manifest entry asks for a heading, line or statement of more than 8 words (a lead 22 at most); the
  // pinned statement is an h2 of 4 to 8 words whose lead of 22 words at most carries the word reveal
  const words = s => s.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
  const kitIssues = (id, html, entry) => {
    const out = [];
  const sec = withoutCode(html);
    const open = sec.match(new RegExp(`<section\\b[^>]*data-pattern="${id}"[^>]*>`));
    if (!open) return ['no <section data-pattern="' + id + '">'];
    const body = sec.slice(sec.indexOf(open[0]));
    const aligned = /\sdata-align="cent(?:re|er)"/.test(open[0]);
    // (a hero is dealt as a hero option, never with align: data-align on it would FAIL pattern-align)
    if (id.startsWith('sec-') && patternAlign(id) === 'centre' && !aligned) out.push('its pattern centres the heading and the <section> has no data-align="centre"');
    if (patternAlign(id) === 'left' && aligned) out.push('data-align="centre" on a left pattern');
    for (const h of body.matchAll(/<(h[12])\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
      if (words(h[3]) > 8) out.push(`an ${h[1]} of ${words(h[3])} words`);
      if (/\sdata-words\b/.test(h[2])) out.push(`the word reveal on its ${h[1]}`);
    }
    for (const [k, v] of Object.entries(entry.needs || {})) {
      const m = typeof v === 'string' && v.match(/(\d+)\s*-\s*(\d+)\s+words/);
      // (a builder's fragment names its text by what it is: quoted speech may run as long as the kit's quote, one
      // sentence or line of running text as long as a lead, under its key or where the entry says "sentence" or "paragraph";
      // everything else is a heading or a label, 8 at most)
      const cap = /^(quotes?|reviews?|press)$/.test(k) ? 40 : /^(leads?|sentences?|lines?)$/.test(k) || /\b(?:sentence|paragraph)s?\b/i.test(v) ? 22 : 8;
      if (m && +m[2] > cap) out.push(`needs.${k} asks for ${m[1]} to ${m[2]} words`);
    }
    if (id === 'sec-pinned-centred-statement-char-reveal') {
      const h2 = body.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
      if (!h2 || words(h2[1]) < 4 || words(h2[1]) > 8) out.push('no h2 of 4 to 8 words');
      const lead = body.match(/<p\b[^>]*\sdata-words\b[^>]*>([\s\S]*?)<\/p>/i);
      if (!lead || words(lead[1]) > 22) out.push('no lead of 22 words at most carrying the word reveal');
    }
    return out;
  };
  const manifest = kitManifestAll();
  let centredKits = 0;
  for (const m of manifest) {
    const issues = kitIssues(m.id, fs.readFileSync(path.join(root, m.file), 'utf8'), m);
    assert.deepEqual(issues, [], m.id);
    if (patternAlign(m.id) === 'centre' && m.id.startsWith('sec-')) centredKits++;
  }
  assert.ok(centredKits >= 7, 'the kit sections that centre their heading: seven before the section builders, and each fragment may add its own');
  // the other way: the v2.5.4 statement section and its manifest entry, and a centred kit section without the attribute
  const oldStatement = '<section data-pattern="sec-pinned-centred-statement-char-reveal" class="brand-service ground-base"><div class="pin" data-scroll="words" data-range="contain"><div class="stage"><div class="wrap inner"><p class="label">What we hold to</p><p class="statement" data-words>We draw buildings that are cheap to heat, easy to mend and good to live in for a hundred years.</p><p class="who">Holm Arkitekter, since 1998</p></div></div></div></section>';
  assert.deepEqual(kitIssues('sec-pinned-centred-statement-char-reveal', oldStatement, { needs: { statement: '15-25 words' } }), ['its pattern centres the heading and the <section> has no data-align="centre"', 'needs.statement asks for 15 to 25 words', 'no h2 of 4 to 8 words']);
  assert.deepEqual(kitIssues('sec-pinned-centred-statement-char-reveal', oldStatement.replace('<p class="statement" data-words>', '<h2 data-words>').replace('years.</p>', 'years.</h2>').replace('class="brand', 'data-align="centre" class="brand'), { needs: {} }), ['an h2 of 20 words', 'the word reveal on its h2', 'no h2 of 4 to 8 words', 'no lead of 22 words at most carrying the word reveal']);
  assert.deepEqual(kitIssues('sec-flat-screen-centred-display-line', '<section data-pattern="sec-flat-screen-centred-display-line"><h2>Season three lands on 14 May</h2></section>', { needs: { words: 'one display line of 6-12 words' } }), ['its pattern centres the heading and the <section> has no data-align="centre"', 'needs.words asks for 6 to 12 words']);
  assert.deepEqual(kitIssues('sec-tile-pair-caption-inside', '<section data-pattern="sec-tile-pair-caption-inside" data-align="centre"><h2>Two rooms</h2></section>', {}), ['data-align="centre" on a left pattern']);
  ok(`the kit sections agree with their recipes: ${centredKits} with a centred head carry data-align="centre", every h1 and h2 8 words at most, no manifest asks for more; the pinned statement is an h2 of 4 to 8 words over a lead that carries the word reveal`);
}
// a dealt hero option built in place of the dealt hero (r10 Lumen: the plan's alternative heroes failed deal-drift), and no
// hero window under 880 x 480: a split's five columns hold about 483px, so a desktop window runs across
{
  const { builtHeroOption } = await import(pathToUrl(path.join(root, 'scripts/lib/pattern-check.mjs')));
  const plan = { patterns: { heroes: [{ id: 'hero-split-text-left-device-mockups-right', form: 'hero-product' }, { id: 'hero-centred-headline-then-wide-media', form: 'hero-media-below' }] } };
  const hero = (id) => `<main><section class="hero"${id ? ` data-pattern="${id}"` : ''}><h1>Calls become notes</h1><p>Every sales call written into the CRM.</p></section></main>`;
  assert.equal(builtHeroOption(hero('hero-centred-headline-then-wide-media'), plan), 'hero-centred-headline-then-wide-media', 'a built hero option is found');
  assert.equal(builtHeroOption(hero(null), plan), null, 'a hero without data-pattern is no option');
  assert.equal(builtHeroOption(hero('hero-tilted-sticker-word-pair'), plan), null, 'a hero option the plan did not deal');
  assert.equal(builtHeroOption(hero('hero-centred-headline-then-wide-media'), {}), null, 'no dealt options');
  assert.ok(fs.readFileSync(path.join(root, 'scripts/gate.mjs'), 'utf8').includes("builtHeroOption(html, machine)"), 'gate.mjs deal-drift does not read the built hero option');
  const heroes = JSON.parse(fs.readFileSync(path.join(root, 'assets/layout/heroes.json'), 'utf8')).heroes;
  const windowed = new Set(heroes.filter((x) => x.window).map((x) => x.id));
  const hdir = fs.mkdtempSync(path.join(temp, 'window-'));
  fs.mkdirSync(path.join(hdir, '.taste-skill'));
  let splits = 0;
  for (let i = 0; i < 24; i++) {
    const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'software', '--has', 'ui', '--seed', 'window-' + i, '--no-recent', '--no-record', '--redeal', '--brief', 'Lumen writes the CRM notes of every sales call'], { cwd: hdir, encoding: 'utf8', windowsHide: true, timeout: 60000 });
    assert.equal(r.status, 0, r.stderr);
    const q = JSON.parse(fs.readFileSync(path.join(hdir, '.taste-skill/plan.json'), 'utf8'));
    if (windowed.has(q.hero) && ['split', 'collage', 'triptych'].includes(q.hero)) { splits++; assert.equal(q.headline, 'across', `seed ${i}: a ${q.hero} hero with a product window was dealt the split headline (five columns, under 880px)`); }
  }
  assert.ok(splits > 0, 'no split or collage hero in 24 software deals');
  for (const p of families.heroes.filter((x) => x.deal && ['hero-product', 'hero-split'].includes(x.form))) assert.match(p.recipe, /880 × 480px/, p.id + ': its recipe does not hold the window to 880 x 480');
  ok(`a built hero option is the page's hero for deal-drift; ${splits} split or collage heroes with a product window all run the window across (880 x 480)`);
}
// the dealable recipes and moves keep the house rules (r10: "alternating tilt" on a quiet page, a berth scrub over 7200px,
// word-highlight on a 12-40 word h2): no h2 over 8 words, one screen a pinned step, no tag, badge or outline in a name, nothing
// that turns on a quiet page, no move past four screens or with a bounce
{
  const recipes = [...families.sections, ...families.heroes].filter((p) => p.deal);
  for (const p of recipes) {
    for (const m of p.recipe.matchAll(/(\d+) to (\d+) words as the h2/g)) assert.ok(Number(m[2]) <= 8, p.id + ': an h2 of ' + m[0]);
    if (/\bpinned\b/.test(p.recipe) && p.form === 'steps') assert.match(p.recipe, /one screen of scroll a step at most/, p.id + ': a pinned step recipe without its screen');
    const name = p.recipe.split('. ')[0].replace(/\([^)]*\)/g, '');
    assert.ok(!/\b(?:tag|badges?|outlined|label|cycling|loop|typed|headline-less|tilt(?:ed)?|rotating|tumble)\b/i.test(name), p.id + ': its recipe name asks for ' + name);
    if (/tilt|rotat|tumble|fans?-|sticker/.test(p.id)) assert.match(p.recipe, /dealt on lively and loud pages only/, p.id + ': a turning pattern dealable on a quiet page');
  }
  const LONG = (p) => (p.blueprint?.numbers?.scrollPx || 0) > 3600 || /bounce|elastic|back\.out|overshoot/i.test((p.blueprint?.at1440 || '') + ' ' + (p.motion || ''));
  const NEVER = ['mo-scroll-infinite-scene-loop', 'mo-loop-clock-blink', 'mo-text-glyph-slot-roll'];   // a scroll-jack, a blink, a looping heading
  let scramble = 0;
  const quietRows = (kind) => ROWS[kind].map((t, j) => ({ id: 'r' + j, text: t, family: t.split(' |')[0], shows: t.split('shows ')[1] }));
  let lively = 0;
  for (const kind of ['place', 'software', 'service', 'product', 'tech', 'gaming']) for (let i = 0; i < 30; i++) for (const temper of ['quiet', 'lively']) {
    const d = dealLibrary({ kind, rows: [...quietRows(kind), { id: 'statement', family: 'editorial-statement', shows: 'the belief' }, { id: 'steps', family: 'steps', shows: 'three steps' }], content: { ...CONTENT[kind], steps: true }, temper, rand: rng(kind + '-rules-' + temper + i) });
    for (const s of [...d.sections, ...d.heroes]) {
      const p = byId.get(s.id);
      if (temper === 'quiet') assert.ok(!/dealt on lively and loud pages only/.test(p?.recipe || ''), kind + ': a quiet page was dealt ' + s.id);
      else if (/dealt on lively and loud pages only/.test(p?.recipe || '')) lively++;
    }
    for (const m of d.motion) assert.ok(!LONG(byId.get(m.id)), kind + '/' + temper + ': the move ' + m.id + ' runs past four screens or bounces');
    for (const m of d.motion) assert.ok(!NEVER.includes(m.id), kind + '/' + temper + ': the move ' + m.id + ' jacks the scroll or loops');
    if (temper === 'quiet' && d.motion.some((m) => /scramble|3d/.test(m.id))) scramble++;
  }
  assert.ok(lively > 0, 'a lively page never took a pattern that turns');
  assert.equal(scramble, 0, 'a quiet page took a scramble decode or a 3D turn');
  const wh = JSON.parse(fs.readFileSync(path.join(root, 'assets/moments/word-highlight/meta.json'), 'utf8'));
  assert.ok(!/\bh2\b/.test(wh.text.sel) && /never on an h2/.test(wh.needs.words), 'word-highlight still asks for an h2: ' + wh.text.sel + ' / ' + wh.needs.words);
  assert.ok(!/querySelector\([^)]*\bh2\b/.test(fs.readFileSync(path.join(root, 'assets/moments/word-highlight/moment.js'), 'utf8')), 'word-highlight still lights an h2');
  assert.match(fs.readFileSync(path.join(root, 'scripts/moments.mjs'), 'utf8'), /m\.id === 'word-highlight'\) \{ rides\[m\.id\] = statement \? 'close' : 'statement'/);
  ok(`the dealable recipes keep the h2 to 8 words, a pinned step to one screen and their names free of tags, badges, outlines and turns; quiet pages get no turning pattern (lively took ${lively}); no move past four screens or with a bounce; word-highlight lights a paragraph`);
}
// the recipe the PLAN prints for every dealable pattern, read for the skill's bans as the kit sections are
// (tests/kit-sections.mjs, the audit): no check-icon list (a tick in a yes or no cell of a table is a value), no kicker
// above a heading, no capitals or monospace labels, no glow (r11 Pebble: a pricing section with check-icon lists)
{
  const BANS = [['a check-icon list', /\b(?:check(?:mark)?s?|ticks?)\b(?![^.]*\b(?:yes or no|yes\/no)\b)/i], ['a kicker', /\b(?:eyebrows?|kickers?|overlines?|labels? above (?:the )?head)/i],
    ['capitals', /\b(?:uppercase|all caps|in capitals)\b/i], ['a monospace face', /\bmono(?:space|spaced)?\b/i], ['a glow', /\bglow(?:s|ing)?\b/i]];
  // (a ban the recipe states, 'no labels above headings', is no use of it)
  const audit = (recipe) => { const said = String(recipe || '').replace(/\bticks? (?:only )?where [^.;]*\byes or no\b/gi, ' ').replace(/\b(?:no|never|without)\b[^.;]*/gi, ' '); return BANS.filter(([, re]) => re.test(said)).map(([ban]) => ban); };
  const hits = Object.values(families).flat().filter((p) => p.deal).map((p) => [p.id, audit(p.recipe)]).filter(([, h]) => h.length);
  assert.deepEqual(hits, [], 'dealable recipes against the bans: ' + JSON.stringify(hits));
  for (const [ban, line] of [['a check-icon list', 'Three plan cards, each a price and a list of checks.'], ['a kicker', 'An eyebrow over each heading.'], ['capitals', 'Names set in uppercase.'], ['a monospace face', 'Labels in mono.'], ['a glow', 'A soft glow behind the window.']])
    assert.deepEqual(audit(line), [ban], ban + ' not seen in "' + line + '"');
  assert.deepEqual(audit('The product beside the usual way, one row a fact, ticks only where a fact is yes or no.'), [], 'a yes or no tick in a table is a value');
  ok('the recipes of every dealable pattern carry no check-icon list, kicker, capitals, monospace or glow; each ban is seen in a bad line');
}
// weak fits (r10 Ostra: three news article cards on a shop's pieces) and kit sections (r10: 3 of 10 builders started from
// one): a pattern whose name gives it a subject only on a row about it, a family bound to one content keeps its forms, an
// annotated plate is a picture, and kit sections of a row's forms are dealt among the patterns
{
  const pieces = { id: '#pieces', family: 'inventory', shows: 'sheets, pillowcases and throws with prices', text: 'sheets, pillowcases and throws with prices' };
  const journal = { id: '#journal', family: 'event-list', shows: 'the latest news and articles from the studio', text: 'the latest news and articles from the studio' };
  let news = 0;
  for (let i = 0; i < 20; i++) {
    const shop = dealLibrary({ kind: 'product', rows: [pieces], content: {}, rand: rng('pieces-' + i) });
    assert.ok(!shop.sections.some((s) => /news|article|link-index/.test(s.id)), 'a shop\'s pieces were dealt ' + JSON.stringify(shop.sections.map((s) => s.id)));
    if (dealLibrary({ kind: 'service', rows: [journal], content: { pictures: true }, rand: rng('journal-' + i) }).sections.some((s) => /news/.test(s.id))) news++;
  }
  assert.ok(news > 0, 'a journal row is never dealt a news pattern');
  assert.deepEqual(rowForms({ family: 'pricing', shows: 'the three ways to work with us' }, { pictures: true }), ['pricing'], 'a pricing row took the forms of its words');
  assert.deepEqual(rowForms({ family: 'faq', shows: 'questions about the work and the rooms' }, { pictures: true }), ['faq']);
  assert.ok(!rowForms({ family: 'annotated-plate', shows: 'the camera with its parts named' }, { ui: true, pictures: true }).includes('product-view'), 'an annotated plate is no product UI view');
  assert.ok(rowForms({ family: 'split', shows: 'the studio at work' }, { pictures: true }).includes('photo-story'), 'a split row still takes the forms of its words');
  const manifest = kitManifestAll();
  const kitList = Array.isArray(manifest) ? manifest : manifest.sections;
  let kitsDealt = 0, deals = 0;
  for (const kind of ['place', 'service', 'software']) for (let i = 0; i < 10; i++) {
    const rows = ROWS[kind].map((t, j) => ({ id: 'r' + j, text: t, family: t.split(' |')[0], shows: t.split('shows ')[1] }));
    const d = dealLibrary({ kind, rows, content: CONTENT[kind], rand: rng(kind + '-kits-' + i), manifest: kitList });
    kitsDealt += d.sections.filter((s) => s.kit).length; deals++;
    for (const s of d.sections.filter((x) => x.kit)) assert.ok(rowForms(rows.find((r) => r.id === s.row), CONTENT[kind]).includes(s.form), s.id + ' dealt on a row whose forms it does not fit');
  }
  // (at most 4 before the builders' sections; with 296 kit sections beside the library's patterns one pool deals 4.3)
  assert.ok(kitsDealt / deals >= 1 && kitsDealt / deals <= 5, 'kit sections per deal: ' + (kitsDealt / deals).toFixed(1));
  ok(`no news, article or link-index pattern on a shop's pieces (a journal row takes one ${news} of 20 times); bound families keep their forms; ${(kitsDealt / deals).toFixed(1)} kit sections a deal on place, service and software`);
}
// a kit section is dealt by its manifest entry's own form when library.mjs's KIT_FORMS table does not name it, and the
// table's form still wins for the first sections it names; an entry with neither (and no library pattern) is never dealt
{
  const faqRow = { id: '#questions', family: 'faq', shows: 'questions before the stay' };
  const priceRow = { id: '#prices', family: 'pricing', shows: 'the three room rates' };
  // (the kit competes with the library at one weight: the entry is looked for over 40 seeds, the first deal that has it)
  const deal = (manifest, row) => { let first = null; for (let i = 0; i < 40; i++) { const s = dealLibrary({ kind: 'place', rows: [row], content: { pictures: true }, rand: rng('kit-form-' + row.id + i), manifest }).sections.find((x) => x.row === row.id); first ||= s; if (s && manifest.some((m) => m.id === s.id)) return s; } return first; };
  const own = { id: 'sec-test-own-form-only', file: 'assets/sections/sec-test-own-form-only.html', kinds: ['place'], form: 'faq', needs: {}, motion: [], summary: 'A test entry.' };
  let s = deal([own], faqRow);
  assert.equal(s?.id, own.id, 'a manifest entry outside KIT_FORMS was not dealt by its own form: ' + JSON.stringify(s));
  assert.equal(s.form, 'faq');
  assert.equal(s.kit, own.file);
  s = deal([{ ...own, form: undefined }], faqRow);
  assert.notEqual(s?.id, own.id, 'an entry with no form, in no table and no library was dealt');
  s = deal([{ ...own, form: 'pricing' }], faqRow);
  assert.notEqual(s?.id, own.id, 'an entry was dealt for a form it does not carry');
  // the other way: an id KIT_FORMS names keeps the table's form over a manifest form that says otherwise
  const named = { ...own, id: 'sec-faq-sticky-title-contact-beside-accordion', file: 'assets/sections/sec-faq-sticky-title-contact-beside-accordion.html', form: 'pricing' };
  assert.equal(deal([named], faqRow)?.id, named.id, 'a KIT_FORMS section lost its table form to the manifest');
  assert.notEqual(deal([named], priceRow)?.id, named.id, 'a KIT_FORMS section was dealt by the manifest form over its table form');
  // and every kit section in the manifest has a form the deal can read
  const kitManifest = kitManifestAll();
  const { ROW_FORMS } = await import(pathToFileURL(path.join(root, 'scripts/library.mjs')).href);
  const known = new Set([...Object.values(JSON.parse(fs.readFileSync(lib('patterns.json'), 'utf8')).families).flat().map((p) => p.form).filter(Boolean), ...ROW_FORMS]);
  for (const m of kitManifest.filter((x) => x.form)) assert.ok(known.has(m.form), m.id + ': its manifest form "' + m.form + '" is no form of the library or of a section row');
  ok('a kit section outside KIT_FORMS is dealt by its own manifest form, one in the table keeps the table\'s form, one with neither is never dealt; every manifest form is a library form');
}
// the section builders' fragments (assets/sections/manifest-<builder>.json, the same entry shape) are read as if folded into
// manifest.json, manifest.json winning on an id; the study's section types are forms of their own, dealt on their rows
{
  const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'fragments-'));
  fs.mkdirSync(path.join(tmp, 'assets/sections'), { recursive: true });
  const entry = (id, form, kinds = ['service']) => ({ id, file: 'assets/sections/' + id + '.html', kinds, form, needs: {}, motion: [], summary: 'A test entry.' });
  fs.writeFileSync(path.join(tmp, 'assets/sections/manifest.json'), JSON.stringify([entry('sec-test-a', 'faq')]));
  fs.writeFileSync(path.join(tmp, 'assets/sections/manifest-s9.json'), JSON.stringify([{ ...entry('sec-test-a', 'pricing') }, entry('sec-careers-test-open-roles', 'careers')]));
  fs.writeFileSync(path.join(tmp, 'assets/sections/manifest-broken.json'), '{ not json');
  const folded = kitManifestAll(tmp);
  assert.deepEqual(folded.map((m) => m.id + ':' + m.form), ['sec-test-a:faq', 'sec-careers-test-open-roles:careers'], 'the fragments were not folded in: ' + JSON.stringify(folded));
  fs.rmSync(tmp, { recursive: true, force: true });
  const { ROW_FORMS: forms } = await import(pathToFileURL(path.join(root, 'scripts/library.mjs')).href);
  for (const f of ['testimonial', 'integrations', 'security', 'contact', 'about', 'journal', 'careers', 'events', 'showcase']) assert.ok(forms.has(f), 'no row takes the form ' + f);
  const R = (family, shows) => ({ id: '#' + family, family, shows, text: shows });
  const want = [[R('careers', 'the open roles'), 'careers'], [R('contact', 'write to the studio'), 'contact'], [R('about', 'who we are'), 'about'], [R('journal', 'the latest notes'), 'journal'],
    [R('event-list', 'the classes this week'), 'events'], [R('security', 'how the data is kept'), 'security'], [R('integration-grid', 'the tools it works with'), 'integrations'],
    [R('single-quote', 'a client quote'), 'testimonial'], [R('wide-product-view', 'the board in detail'), 'showcase'], [R('split', 'our story since 1998'), 'about']];
  for (const [row, f] of want) assert.ok(rowForms(row, { ui: true, pictures: true }).includes(f), row.family + ' row does not take ' + f + ': ' + rowForms(row, { ui: true, pictures: true }));
  const careersKit = [entry('sec-careers-test-open-roles', 'careers')];
  let got = 0;
  for (let i = 0; i < 20; i++) if (dealLibrary({ kind: 'service', rows: [R('careers', 'the open roles')], content: { pictures: true }, rand: rng('careers-' + i), manifest: careersKit }).sections[0]?.id === 'sec-careers-test-open-roles') got++;
  assert.ok(got > 0, 'a careers kit section was never dealt on a careers row');
  ok(`the builders' manifest-*.json fragments fold into manifest.json (manifest.json wins on an id, a broken fragment adds nothing); the study's types are forms (careers kit section on ${got} of 20 careers rows)`);
}
// where the big moment stands (r11 Moss, Fika, Kanto): in the middle of the page, never the first row after the hero of a
// longer page nor the close, never a row its scene's notes exclude; the scene's row takes no pattern and no move; a big
// kit section is never dealt beside a scene; a section of several shops only for a client with several
{
  const { sceneRow, dealBig } = await import(pathToUrl(path.join(root, 'scripts/library.mjs')));
  const kitManifest = kitManifestAll();
  const relay = JSON.parse(fs.readFileSync(path.join(root, 'assets/scenes/window-relay-with-stamps/meta.json'), 'utf8'));
  const R = (id, family, shows) => ({ id, family, shows, text: shows });
  const rows = [R('#day', 'visit-hours', 'the four chairs day board'), R('#work', 'photo-gallery', 'a cut, a fade, a shave and the chairs'), R('#shop', 'editorial-statement', 'the room with its chairs'), R('#prices', 'pricing', 'the cut and the shave')];
  assert.ok(relay.avoidRows?.includes('work'), 'the relay scene names no row it stays off');
  assert.equal(sceneRow({ rows, content: { pictures: true }, roles: relay.roles }), '#work', 'without its notes the relay takes the gallery row');
  assert.equal(sceneRow({ rows, content: { pictures: true }, roles: relay.roles, avoid: relay.avoidRows }), '#shop', 'the relay was put on a row its notes exclude');
  assert.equal(sceneRow({ rows: [rows[0], rows[1]], content: { pictures: true }, roles: relay.roles, avoid: relay.avoidRows }), '#day', 'a short page: the first row may hold the scene');
  assert.equal(sceneRow({ rows: [rows[1]], content: { pictures: true }, roles: relay.roles, avoid: relay.avoidRows }), null, 'a page with only a work row still got the relay');
  // a longer page: never the first row after the hero, whatever fits it best; never the close
  const five = [R('#gallery', 'photo-gallery', 'the rooms'), R('#story', 'editorial-statement', 'the house'), R('#menu', 'menu', 'the dishes'), R('#visit', 'visit-hours', 'the street'), R('#close', 'closing-action', 'nothing')];
  assert.notEqual(sceneRow({ rows: five, content: { pictures: true }, roles: ['gallery'] }), '#gallery', 'the scene was put right after the hero');
  for (let i = 0; i < 12; i++) {
    const k = dealBig({ kind: 'place', rows: five, content: { pictures: true, words: true }, manifest: kitManifest, rand: rng('big-place-' + i) });
    if (k) assert.ok(!['#gallery', '#close'].includes(k.row), 'the big kit section was dealt to ' + k.row);
    const d = dealLibrary({ kind: 'place', rows: five, content: { pictures: true, words: true }, rand: rng('big-lib-' + i), manifest: kitManifest, scene: true });
    assert.ok(!d.sections.some((s) => kitManifest.find((m) => m.id === s.id)?.big), 'a big kit section was dealt beside a scene: ' + JSON.stringify(d.sections.map((s) => s.id)));
    const n = dealLibrary({ kind: 'place', rows: five, content: { pictures: true, words: true }, rand: rng('big-lib-' + i), manifest: kitManifest });
    assert.ok(n.sections.filter((s) => kitManifest.find((m) => m.id === s.id)?.big).length <= 1 && !n.sections.some((s) => s.row === '#gallery' && kitManifest.find((m) => m.id === s.id)?.big), 'two big kit sections, or one right after the hero: ' + JSON.stringify(n.sections.map((s) => s.id + ' ' + s.row)));
  }
  // several shops: a storefront pair or a stack of cities only for a client with that many
  const visit = [R('#visit', 'visit-hours', 'the shop and its hours')];
  const multi = kitManifest.filter((m) => m.needs?.locations > 1).map((m) => m.id);
  assert.ok(multi.includes('sec-visit-map-storefront-photo-pair') && multi.includes('sec-visit-map-city-names-stack'), 'no kit section asks for several locations: ' + multi);
  let one = 0, two = 0;
  // (120 seeds: with the builders' visit sections the row's pool holds 13 kit sections, three of them for several shops)
  for (let i = 0; i < 120; i++) {
    if (multi.includes(dealLibrary({ kind: 'place', rows: visit, content: { pictures: true }, rand: rng('shops-' + i), manifest: kitManifest }).sections[0]?.id)) one++;
    if (multi.includes(dealLibrary({ kind: 'place', rows: visit, content: { pictures: true, locations: 2 }, rand: rng('shops-' + i), manifest: kitManifest }).sections[0]?.id)) two++;
  }
  assert.equal(one, 0, 'a section of several shops was dealt to a client with one');
  assert.ok(two > 0, 'a client with two shops never got a section of several');
  // the whole deal: a barbershop's rows with its own booking form at the end, over several seeds
  const shop = fs.mkdtempSync(path.join(temp, 'kanto-'));
  fs.mkdirSync(path.join(shop, '.taste-skill'));
  fs.writeFileSync(path.join(shop, '.taste-skill/sections.txt'), [
    '#top | beat arrival | can I come in now | the noon rule | ground page | family hero | width content | shows the shop\'s chairs | stand-in',
    '#day | beat practical | when can I come | one day across four chairs | ground surface | family visit-hours | width wide | shows the four chairs\' day board | brief',
    '#work | beat stage | what do they do | the services one at a time | ground page | family photo-gallery | width wide | shows a cut, a fade, a shave and the chairs | stand-in',
    '#shop | beat stage | how late can I come | the room edge to edge | ground page | family editorial-statement | width bleed | shows the room with its chairs | stand-in',
    '#book | beat close | can I get an afternoon chair | the booking form | ground page | family closing-action | width content | shows nothing | brief'].join('\n') + '\n');
  let scenes = 0, held = 0;
  for (let i = 0; i < 8; i++) {
    const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--section-plan', '.taste-skill/sections.txt', '--page', 'place', '--trade', 'barbershop', '--sections', '5', '--has', 'photo', '--carry', 'words,list,photos',
      '--action', 'booking', '--booking', 'table', '--last-section', 'form', '--seed', 'kanto-' + i, '--no-recent', '--no-record', '--redeal', '--brief', 'Kanto, our barbershop in Leipzig-Plagwitz. Four chairs. People should see our work and book a chair online.'], { cwd: shop, encoding: 'utf8', windowsHide: true, timeout: 60000 });
    assert.equal(r.status, 0, r.stderr);
    const p = JSON.parse(fs.readFileSync(path.join(shop, '.taste-skill/plan.json'), 'utf8'));
    const printed = r.stdout.slice(r.stdout.indexOf('==== PLAN'));
    assert.ok(!p.patterns.sections.some((s) => multi.includes(s.id)), i + ': a section of several shops for one barbershop: ' + JSON.stringify(p.patterns.sections));
    assert.ok(!p.patterns.sections.some((s) => s.row === '#book' && s.form === 'close-cta'), i + ': a close-cta pattern on the booking form that closes the page');
    if (p.moment?.kind === 'scene' && p.moment.row) {
      scenes++;
      const meta = JSON.parse(fs.readFileSync(path.join(root, 'assets/scenes', p.moment.id, 'meta.json'), 'utf8'));
      assert.ok(!(meta.avoidRows || []).length || p.moment.row !== '#work', i + ': ' + p.moment.id + ' was put on #work against its notes');
      assert.notEqual(p.moment.row, '#day', i + ': the scene stands right after the hero');
      assert.ok(!p.patterns.sections.some((s) => s.row === p.moment.row) && !p.patterns.motion.some((m) => String(m.on).startsWith(p.moment.row)), i + ': a pattern or move on the scene\'s row ' + p.moment.row);
      assert.ok(!p.patterns.sections.some((s) => kitManifest.find((m) => m.id === s.id)?.big), i + ': a big kit section beside the scene');
      assert.ok(new RegExp('^  scene +' + p.moment.id + ' on ' + p.moment.row, 'm').test(printed) && new RegExp('^  big moment +the scene ' + p.moment.id + ' on ' + p.moment.row, 'm').test(printed), i + ': the PLAN does not name the scene\'s row');
    } else if (p.moment?.kind === 'kit') assert.notEqual(p.moment.row, '#day', i + ': the big kit section stands right after the hero');
    // (2.5.5: a page of five sections is dealt a built architecture; one that holds the screen is the held stage in the
    // scene's place: on a middle row too, never the close, no scene or big kit section beside it, named in the PLAN)
    else if (p.moment?.kind === 'architecture') {
      held++;
      assert.equal(p.moment.id, p.architecture, i + ': the held stage is not the dealt architecture');
      assert.ok(!p.scene && !p.patterns.sections.some((s) => kitManifest.find((m) => m.id === s.id)?.big), i + ': a scene or a big kit section beside the held architecture');
      assert.notEqual(p.moment.row, '#book', i + ': the held architecture stands on the close');
      assert.ok(new RegExp('^  big moment +the architecture ' + p.moment.id + ' ', 'm').test(printed) && /^  scene +none: the architecture/m.test(printed), i + ': the PLAN does not name the held architecture');
    }
    assert.notEqual(p.architecture, 'classic-stack', i + ': a page of five sections on the classic stack');
  }
  assert.ok(scenes + held >= 6, 'a scene or a held architecture with a row: ' + scenes + ' + ' + held + ' of 8');
  fs.rmSync(shop, { recursive: true, force: true });
  ok(`the big moment stands in the middle (never right after the hero of a longer page, never the close, never a row its scene's notes exclude: the relay stays off #work), its row takes no pattern or move, no big kit section beside a scene; several-shop sections only for several shops (${two} of 30 with two); an own-form close takes no close-cta pattern`);
}
// deal-2 item 3: the nav, the footer and the close are decks (assets/parts/manifest.json, every parts-<builder>.json beside it,
// the kit's close-cta sections), dealt evenly from the plan's seed and away from the folder's last ones; an order is no
// longer always close-type, a booking no longer always close-form; the PLAN prints each with its demo
{
  const { partsDeck, partFits, dealPart } = await import(pathToFileURL(path.join(root, 'scripts/lib/parts.mjs')).href);
  const tmp = fs.mkdtempSync(path.join(temp, 'parts-'));
  fs.mkdirSync(path.join(tmp, 'assets/parts'), { recursive: true }); fs.mkdirSync(path.join(tmp, 'assets/sections'), { recursive: true });
  const P = (id, part, extra = {}) => ({ id, part, file: 'assets/parts/' + id + '.html', kinds: ['software'], summary: 'A test part.', ...extra });
  fs.writeFileSync(path.join(tmp, 'assets/parts/manifest.json'), JSON.stringify({ fields: {}, parts: [P('nav-test-bar', 'nav')] }));
  fs.writeFileSync(path.join(tmp, 'assets/parts/parts-s9.json'), JSON.stringify({ parts: [P('nav-test-bar', 'footer'), P('nav-test-rail', 'nav', { kinds: ['studio'] }), P('footer-test-no-kinds', 'footer', { kinds: [] }), P('close-test-wide', 'close', { needs: { photos: 3 } })] }));
  fs.writeFileSync(path.join(tmp, 'assets/sections/manifest.json'), JSON.stringify([{ id: 'sec-close-cta-test', file: 'assets/sections/sec-close-cta-test.html', kinds: ['software'], form: 'close-cta', needs: { photos: 1 }, motion: [], summary: 'A test close.' }]));
  const d = partsDeck(tmp);
  assert.deepEqual(d.map((e) => e.part + ':' + e.id), ['nav:nav-test-bar', 'nav:nav-test-rail', 'close:close-test-wide', 'close:sec-close-cta-test'], 'the deck: ' + JSON.stringify(d.map((e) => e.part + ':' + e.id)));
  assert.deepEqual(d.skipped, ['footer-test-no-kinds (parts-s9.json)']);
  assert.equal(d.find((e) => e.id === 'nav-test-rail').kinds[0], 'service', 'studio is the service kind');
  assert.equal(d.find((e) => e.id === 'sec-close-cta-test').match, '[data-pattern="sec-close-cta-test"]');
  const page = { kind: 'software', temper: 'quiet', pictures: 1 };
  assert.ok(!partFits(d.find((e) => e.id === 'close-test-wide'), page) && partFits(d.find((e) => e.id === 'sec-close-cta-test'), page), 'a close that needs three photographs fits a page with one');
  fs.rmSync(tmp, { recursive: true, force: true });
  // evenly, away from the last ones: every nav of the software deck dealt, never the same twice running
  const navs = partsDeck().filter((e) => e.part === 'nav' && partFits(e, page));
  const counts = {}; let recent = [], twice = 0;
  for (let i = 0; i < 300; i++) { const e = dealPart(navs, { rand: rng('nav-' + i), recent }); counts[e.id] = (counts[e.id] || 0) + 1; if (recent[recent.length - 1] === e.id) twice++; recent = [...recent, e.id].slice(-8); }
  assert.equal(Object.keys(counts).length, navs.length, 'a nav of the deck never dealt: ' + JSON.stringify(counts));
  assert.equal(twice, 0, 'the same nav twice in a row');
  // the plan: an order page and a place booking over six seeds each
  const pd = fs.mkdtempSync(path.join(temp, 'frame-'));
  const plan = (seed, ...extra) => { const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--seed', seed, '--no-recent', '--no-record', '--redeal', ...extra], { cwd: pd, encoding: 'utf8', windowsHide: true, timeout: 60000 }); assert.equal(r.status, 0, r.stderr); return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(pd, '.taste-skill/plan.json'), 'utf8')) }; };
  const orders = new Set(), bookings = new Set();
  for (let i = 0; i < 6; i++) {
    const o = plan('order-' + i, '--page', 'product', '--trade', 'consumer-product', '--has', 'photo', '--action', 'order');
    orders.add(o.p.close);
    for (const key of ['nav', 'footer', 'close']) assert.match(o.out, new RegExp('^  ' + key + ' +' + o.p[key] + '[: ].*· demo <skill>/assets/', 'm'), 'the PLAN prints no demo for the ' + key + ' ' + o.p[key]);
    const b = plan('book-' + i, '--page', 'place', '--trade', 'cafe', '--has', 'photo', '--action', 'booking', '--booking', 'table');
    bookings.add(b.p.compositions.form + '/' + b.p.close);
  }
  assert.ok(orders.size >= 2 && !(orders.size === 1 && orders.has('close-type')), 'an order page is always dealt ' + [...orders]);
  assert.ok([...bookings].some((x) => !x.startsWith('close-form')), 'a booking is always dealt close-form: ' + [...bookings]);
  const again = plan('order-0', '--page', 'product', '--trade', 'consumer-product', '--has', 'photo', '--action', 'order');
  const first = plan('order-0', '--page', 'product', '--trade', 'consumer-product', '--has', 'photo', '--action', 'order');
  assert.deepEqual([again.p.nav, again.p.footer, again.p.close], [first.p.nav, first.p.footer, first.p.close], 'one seed dealt two frames');
  fs.rmSync(pd, { recursive: true, force: true });
  ok(`the nav, footer and close decks: fragments read, ${navs.length} navs dealt evenly (${Object.values(counts).join(', ')} of 300), never twice running; order closes ${[...orders].join(', ')}; booking forms ${[...bookings].join(', ')}; the PLAN prints each demo; one seed, one frame`);
}
// deal-2 item 2: each kind has three or four orders of sections (page-rhythm.mjs), one dealt from the plan's seed and
// kept off the folder's last ones; every order opens with the hero and ends on the close, the wide product view stands
// second in one order of a kind at most, every family names a form the deal knows, and layouts.md lists the same orders
{
  const { RHYTHMS, pickRhythm } = await import(pathToFileURL(path.join(root, 'scripts/page-rhythm.mjs')).href);
  const { rowForms } = await import(pathToFileURL(path.join(root, 'scripts/library.mjs')).href);
  const layouts = fs.readFileSync(path.join(root, 'references/layouts.md'), 'utf8');
  let orders = 0, wideSecond = 0;
  for (const [kind, set] of Object.entries(RHYTHMS)) {
    const ids = Object.keys(set);
    assert.ok(ids.length >= 3 && ids.length <= 4, kind + ' has ' + ids.length + ' orders (3 or 4)');
    assert.equal(new Set(Object.values(set).map((o) => o.join(' '))).size, ids.length, kind + ': two orders are the same');
    assert.equal(new Set(Object.values(set).map((o) => o.length)).size, 1, kind + ': its orders differ in length');
    assert.ok(Object.values(set).filter((o) => o[1] === 'wide-product-view').length <= 1, kind + ': the wide product view second in more than one order');
    for (const [id, o] of Object.entries(set)) {
      orders++; if (o[1] === 'wide-product-view') wideSecond++;
      assert.equal(o[0], 'hero', id); assert.equal(o[o.length - 1], 'closing-action', id);
      assert.equal(new Set(o).size, o.length, id + ' repeats a family');
      for (const f of o.slice(1, -1)) if (f !== 'split') assert.ok(rowForms({ family: f, text: f.replace(/-/g, ' ') }, { ui: true, pictures: true }).length, id + ': the family ' + f + ' names no form');
      if (kind !== 'product') assert.ok(layouts.includes(o.join(' → ')), 'layouts.md does not list ' + id);
    }
    // dealt: every order comes up, never the same twice running
    const counts = {}; let recent = [], twice = 0;
    for (let i = 0; i < 200; i++) { const id = pickRhythm(kind, { rand: rng(kind + '-rhythm-' + i), recent }); counts[id] = (counts[id] || 0) + 1; if (recent[recent.length - 1] === id) twice++; recent = [...recent, id].slice(-8); }
    assert.equal(Object.keys(counts).length, ids.length, kind + ': an order never dealt ' + JSON.stringify(counts));
    assert.equal(twice, 0, kind + ': the same order twice in a row');
    assert.ok(Math.max(...Object.values(counts)) <= 200 * 0.5, kind + ': one order takes more than half ' + JSON.stringify(counts));
  }
  assert.ok(wideSecond <= 2, 'the wide product view stands second in ' + wideSecond + ' of ' + orders + ' orders');
  // the plan: one folder with its history, six software pages; the order is printed, kept in plan.json and moves on
  const pd = fs.mkdtempSync(path.join(temp, 'rhythm-'));
  const plan = (seed, ...extra) => { const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--seed', seed, '--no-recent', '--redeal', '--page', 'software', '--trade', 'saas', '--has', 'ui', ...extra], { cwd: pd, encoding: 'utf8', windowsHide: true, timeout: 60000 }); assert.equal(r.status, 0, r.stderr); return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(pd, '.taste-skill/plan.json'), 'utf8')) }; };
  const seen = [];
  for (let i = 0; i < 6; i++) {
    const { out, p } = plan('rhythm-' + i);
    assert.ok(RHYTHMS.software[p.rhythm.id], 'plan.json keeps no rhythm id: ' + JSON.stringify(p.rhythm.id));
    assert.deepEqual(p.rhythm.sequence, RHYTHMS.software[p.rhythm.id]);
    assert.match(out, new RegExp('^  rhythm +' + p.rhythm.id + ' \\(one of the kind.s 4 orders, dealt\\)', 'm'), 'the PLAN does not name the dealt order');
    assert.notEqual(p.rhythm.id, seen[seen.length - 1], 'the same order on two pages running: ' + seen.join(', '));
    seen.push(p.rhythm.id);
  }
  assert.ok(new Set(seen).size >= 3, 'six pages in one folder saw ' + [...new Set(seen)].join(', '));
  // a section plan written from the dealt order keeps it
  const last = seen[seen.length - 1];
  fs.writeFileSync(path.join(pd, 'sections.txt'), RHYTHMS.software[last].map((f, i) => '#s' + i + ' | shows ' + (i === 0 || i === 8 ? 'the app window' : 'the ' + f.replace(/-/g, ' ')) + ' | family ' + f).join('\n'));
  const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--seed', 'rhythm-rows', '--no-recent', '--page', 'software', '--trade', 'saas', '--has', 'ui', '--section-plan', path.join(pd, 'sections.txt')], { cwd: pd, encoding: 'utf8', windowsHide: true, timeout: 60000 });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(fs.readFileSync(path.join(pd, '.taste-skill/plan.json'), 'utf8')).rhythm.id, last, 'a section plan written from the dealt order was dealt another order');
  fs.rmSync(pd, { recursive: true, force: true });
  ok(`rhythms: ${orders} orders over ${Object.keys(RHYTHMS).length} kinds (3 or 4 each), the wide product view second in ${wideSecond}; each dealt, never twice running; six software pages in one folder ran ${seen.join(', ')}; a section plan keeps its order`);
}
// deal-2 item 4: a price row takes only the pricing sections of the plans the brief gives (--has plans:<n>, or the row's
// own words): one price never gets a plan table, two plans a pair, three or more a table of three or more; a pricing kit
// section of a builder's fragment that names one price joins the one-price row; with no count every pricing section fits
{
  const lib4 = await import(pathToFileURL(path.join(root, 'scripts/library.mjs')).href);
  const kitAll = kitManifestAll(root);
  const pricing = kitAll.filter((m) => m.form === 'pricing');
  assert.ok(pricing.length >= 3, 'fewer than three pricing kit sections');
  for (const m of pricing) assert.ok(lib4.plansOf(m), m.id + ': a pricing kit section names no plan count in needs.plans');
  assert.deepEqual([lib4.rowPlans({ shows: 'one price and what it buys' }), lib4.rowPlans({ shows: 'three plans side by side' }), lib4.rowPlans({ shows: 'a price list of services' }), lib4.rowPlans({ shows: 'the plans' }, { plans: 2 }), lib4.rowPlans({ shows: 'the plans' })], [1, 2 + 1, null, 2, null]);
  const row = (shows) => [{ id: 'price', text: 'pricing', family: 'pricing', shows }];
  const priceDeal = (kind, plans, i, manifest = kitAll, shows = 'the plans') => dealLibrary({ kind, rows: row(shows), content: { ui: true, pictures: true, logos: true, plans }, rand: rng('plans-' + kind + '-' + plans + '-' + i), manifest }).sections.find((s) => s.row === 'price')?.id || null;
  const classOf = (id) => lib4.planClass(lib4.plansOf(kitAll.find((m) => m.id === id) || {}));
  const seen = {};
  for (const kind of ['software', 'service']) for (const plans of [null, 1, 2, 3, 4]) {
    const got = new Set();
    for (let i = 0; i < 40; i++) {
      const id = priceDeal(kind, plans, i);
      if (plans) assert.ok(id === null || classOf(id) === lib4.planClass(plans), kind + ' with ' + plans + ' plans was dealt ' + id + ' (' + lib4.plansOf(kitAll.find((m) => m.id === id) || {}) + ' plans)');
      if (id) got.add(id);
    }
    seen[kind + ':' + (plans || 'any')] = [...got];
  }
  assert.equal(seen['software:1'].length, 0, 'one price was dealt a plan table: ' + seen['software:1']);
  assert.ok(seen['software:2'].length >= 2 && seen['software:3'].length >= 2, 'two or three plans dealt too few sections ' + JSON.stringify(seen));
  assert.ok(seen['software:any'].length > seen['software:3'].length, 'with no count every pricing section fits');
  // the row's own words win over the page's count
  for (let i = 0; i < 20; i++) assert.equal(priceDeal('software', 3, i, kitAll, 'one price and what it buys'), null, 'a row saying one price was dealt a plan table');
  // a builder's one-price section (needs.plans 1) is dealt to the one-price row, never to a three-plan row
  const oneKit = { id: 'sec-pricing-fixture-price-line', form: 'pricing', file: 'assets/sections/x.html', kinds: ['software'], needs: { plans: 1 }, motion: [], summary: 'one price beside the action' };
  const withOne = [...kitAll, oneKit];
  assert.ok([...Array(20).keys()].every((i) => priceDeal('software', 1, i, withOne) === oneKit.id), 'the one-price section is not dealt to the one-price row');
  assert.ok([...Array(40).keys()].every((i) => priceDeal('software', 3, i, withOne) !== oneKit.id), 'the one-price section was dealt to three plans');
  // a pricing section that names no count is dealt only where the count is unknown
  const noCount = { ...oneKit, id: 'sec-pricing-fixture-no-count', needs: {} };
  assert.ok([...Array(40).keys()].every((i) => priceDeal('software', 3, i, [...kitAll, noCount]) !== noCount.id), 'a pricing section with no count was dealt to three plans');
  // the plan: --has plans:1 prints the one-price line and deals no plan table; plans:2 deals a pair
  const pd = fs.mkdtempSync(path.join(temp, 'plans-'));
  fs.mkdirSync(path.join(pd, '.taste-skill'), { recursive: true });
  const rowsTxt = ['#hero | shows the app window | family hero', '#view | shows the board | family wide-product-view', '#price | shows the plans | family pricing', '#faq | shows questions | family faq', '#close | shows nothing | family closing-action'].join('\n');
  fs.writeFileSync(path.join(pd, 'sections.txt'), rowsTxt);
  const planWith = (n, seed) => { const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--seed', seed, '--no-recent', '--redeal', '--page', 'software', '--trade', 'saas', '--has', 'ui,plans:' + n, '--section-plan', path.join(pd, 'sections.txt')], { cwd: pd, encoding: 'utf8', windowsHide: true, timeout: 60000 }); assert.equal(r.status, 0, r.stderr); return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(pd, '.taste-skill/plan.json'), 'utf8')) }; };
  const one = planWith(1, 'plans-one');
  assert.match(one.out, /^  plans +one price: set it as a price line/m, 'the PLAN does not print the one-price line');
  assert.ok(!(one.p.patterns?.sections || []).some((s) => s.form === 'pricing' && classOf(s.id) !== 1), 'plans:1 was dealt a plan table: ' + JSON.stringify(one.p.patterns?.sections));
  const two = planWith(2, 'plans-two');
  assert.match(two.out, /^  plans +two plans side by side/m);
  assert.ok((two.p.patterns?.sections || []).filter((s) => s.form === 'pricing').every((s) => classOf(s.id) === 2), 'plans:2 was dealt ' + JSON.stringify(two.p.patterns?.sections));
  fs.rmSync(pd, { recursive: true, force: true });
  ok(`pricing by plan count: ${pricing.length} pricing kit sections each name their count; one price ${seen['software:1'].length} plan tables (a one-price section of a fragment always), two plans ${seen['software:2'].join(', ')}, three ${seen['software:3'].join(', ')}, no count ${seen['software:any'].length} sections; the row's words win; the PLAN prints the line of the count`);
}
// deal-2 item 7: a repeated client. A plan replacing an earlier plan in the same folder prints the earlier hero,
// signature and big moment (plan.json records the signature copy.md held), and deals away from them, also when the
// folder's histories are gone; copy.md still holding the earlier signature is asked for a new one; a kept deal prints none
{
  const rd = fs.mkdtempSync(path.join(temp, 'repeat-'));
  const planR = (seed, ...extra) => { const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--seed', seed, '--no-recent', '--page', 'software', '--trade', 'saas', '--has', 'ui', ...extra], { cwd: rd, encoding: 'utf8', windowsHide: true, timeout: 90000 }); assert.equal(r.status, 0, r.stderr); return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(rd, '.taste-skill/plan.json'), 'utf8')) }; };
  const first = planR('repeat-0');
  assert.ok(!/^  earlier /m.test(first.out), 'a first plan in a fresh folder names an earlier one');
  const sig = '#view | the board fills the screen as the week runs past';
  fs.writeFileSync(path.join(rd, '.taste-skill/copy.md'), 'Signature: ' + sig + '\n');
  const kept = planR('repeat-0');
  assert.ok(!/^  earlier /m.test(kept.out), 'a kept deal names an earlier plan');
  assert.equal(kept.p.signature, sig, 'plan.json does not record the signature copy.md holds');
  let prev = kept.p; const heroes = [prev.hero], bigs = [prev.moment?.id];
  // a new build armed after the earlier plan (gate.mjs --start writes build.json with its start): the earlier plan is
  // another page's
  const armNew = () => fs.writeFileSync(path.join(rd, '.taste-skill/build.json'), JSON.stringify({ page: 'index.html', start: new Date().toISOString(), by: 'gate.mjs --start' }));
  for (let i = 1; i <= 4; i++) {
    armNew();
    // from the second repeat on, the folder's histories are gone: only plan.json remembers
    if (i > 1) for (const f of ['history.json', 'layout-history.json']) fs.rmSync(path.join(rd, '.taste-skill', f), { force: true });
    const { out, p } = planR('repeat-' + i, '--redeal');
    const line = out.match(/^  earlier +(.*)$/m)?.[1] || '';
    assert.ok(line.includes('hero ' + prev.hero), 'the earlier line does not name the earlier hero ' + prev.hero + ': ' + line);
    assert.ok(line.includes('big moment ' + (prev.moment?.id || 'none')), 'the earlier line does not name the earlier big moment: ' + line);
    assert.ok(line.includes('"' + sig), 'the earlier line does not name the earlier signature: ' + line);
    assert.notEqual(p.hero, prev.hero, 'repeat ' + i + ': the earlier hero ' + prev.hero + ' dealt again');
    assert.notEqual(p.moment?.id, prev.moment?.id, 'repeat ' + i + ': the earlier big moment ' + prev.moment?.id + ' dealt again');
    assert.match(out, /^  signature +copy\.md still holds the earlier plan's signature/m, 'repeat ' + i + ': the plan does not ask for a new signature');
    heroes.push(p.hero); bigs.push(p.moment?.id); prev = p;
  }
  // a new signature in copy.md is taken as this page's
  fs.writeFileSync(path.join(rd, '.taste-skill/copy.md'), 'Signature: #price | one price set large beside the button that buys it\n');
  const fresh = planR('repeat-5', '--redeal');
  assert.match(fresh.out, /^  signature +from \.taste-skill\/copy\.md: #price/m);
  // the gate closed the earlier build and no new one is armed: the earlier plan is still another page's
  const closedAt = new Date().toISOString();
  fs.rmSync(path.join(rd, '.taste-skill/build.json'), { force: true });
  fs.writeFileSync(path.join(rd, '.taste-skill/gate.json'), JSON.stringify({ start: '2026-01-01T00:00:00.000Z', status: 'pass', round: 1, history: [{ at: closedAt, mode: 'manual', status: 'pass', round: 1 }] }));
  const afterClose = planR('repeat-6', '--redeal');
  assert.match(afterClose.out, /^  signature +copy\.md still holds the earlier plan's signature/m, 'a closed earlier build: the plan does not ask for a new signature');
  fs.rmSync(rd, { recursive: true, force: true });
  ok(`a repeated client: the plan names the earlier hero, signature and big moment and deals away from them, histories gone or not (heroes ${heroes.join(', ')}; big moments ${bigs.join(', ')}); the earlier signature in copy.md asks for a new one; a kept deal names none`);
}
// r13 Seamline, Halde: a re-deal inside the build that dealt the plan (gate.mjs --start armed before the plan, or no gate
// at all) is the builder's own. Its hero and big moment sit out, its signature stays: no "earlier" line, no ask for a
// new signature, the signature read from copy.md as this page's
{
  const od = fs.mkdtempSync(path.join(temp, 'own-redeal-'));
  fs.mkdirSync(path.join(od, '.taste-skill'), { recursive: true });
  const planO = (seed, ...extra) => { const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--seed', seed, '--no-recent', '--page', 'software', '--trade', 'saas', '--has', 'ui', ...extra], { cwd: od, encoding: 'utf8', windowsHide: true, timeout: 90000 }); assert.equal(r.status, 0, r.stderr); return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(od, '.taste-skill/plan.json'), 'utf8')) }; };
  const sig = '#week | the week window lifts the waitlist card into the dashed gap as the page scrolls';
  for (const armed of [true, false]) {
    for (const f of ['build.json', 'gate.json', 'plan.json', 'history.json', 'layout-history.json']) fs.rmSync(path.join(od, '.taste-skill', f), { force: true });
    if (armed) fs.writeFileSync(path.join(od, '.taste-skill/build.json'), JSON.stringify({ page: 'index.html', start: new Date().toISOString(), by: 'gate.mjs --start' }));
    const first = planO('own-0');
    fs.writeFileSync(path.join(od, '.taste-skill/copy.md'), 'Signature: ' + sig + '\n');
    let prev = first.p;
    for (let i = 1; i <= 2; i++) {
      const { out, p } = planO('own-' + i, '--redeal');
      const what = (armed ? 'an armed build' : 'no gate') + ', re-deal ' + i;
      assert.ok(!/^  earlier /m.test(out), what + ': the build\'s own plan was named as an earlier page\'s');
      assert.ok(!/still holds the earlier plan's signature/.test(out), what + ': the builder\'s own signature was asked to change');
      assert.match(out, /^  signature +from \.taste-skill\/copy\.md: #week/m, what + ': the signature is not read as this page\'s');
      assert.match(out, /^  redeal +this replaces this build's own plan .*The signature is your idea and stays/m, what + ': no redeal line');
      assert.equal(p.signature, sig, what + ': plan.json does not keep the signature');
      assert.ok(String(out.match(/^  redeal +(.*)$/m)?.[1] || '').includes('hero ' + prev.hero), what + ': the redeal line does not name the replaced hero');
      prev = p;
    }
  }
  fs.rmSync(od, { recursive: true, force: true });
  ok('a re-deal inside the build (armed or no gate) keeps the builder\'s signature: no earlier-page line, no ask for a new one, read from copy.md as this page\'s');
}
// the section builders' fragments (assets/sections/manifest-sec-<n>.json, assets/parts/parts-sec-<n>.json) are read and
// their forms dealt where the page's type fits: one fixture kit section per form a builder adds, each dealt on a row of
// its form on a page of its kind, never on a kind it does not list; a parts fragment as { parts } or a bare array joins
// the nav, footer and close decks
{
  const { partsDeck } = await import(pathToFileURL(path.join(root, 'scripts/lib/parts.mjs')).href);
  const bd = fs.mkdtempSync(path.join(temp, 'builders-'));
  fs.mkdirSync(path.join(bd, 'assets/sections'), { recursive: true }); fs.mkdirSync(path.join(bd, 'assets/parts'), { recursive: true });
  fs.copyFileSync(path.join(root, 'assets/sections/manifest.json'), path.join(bd, 'assets/sections/manifest.json'));
  fs.copyFileSync(path.join(root, 'assets/parts/manifest.json'), path.join(bd, 'assets/parts/manifest.json'));
  // form: [kind, row family, row shows, needs]
  const FORMS = {
    'feature-list': ['software', 'features', 'what the app does', {}], 'product-view': ['software', 'wide-product-view', 'the board', { ui: 1 }],
    'product-tour': ['software', 'steps', 'set up in three steps in the app', { ui: 1 }], 'photo-story': ['place', 'story', 'the room at night', { photos: 1 }],
    contact: ['service', 'contact', 'write to us', {}], integrations: ['software', 'integrations', 'works with your tools', {}], security: ['software', 'security', 'security and privacy', {}],
    careers: ['software', 'careers', 'open roles', {}], events: ['place', 'events', 'the classes this season', {}], gallery: ['place', 'gallery', 'photos of the rooms', { photos: 3 }],
    about: ['service', 'about', 'about the studio', {}], team: ['service', 'team', 'the team', { photos: 3 }], 'menu-offer': ['place', 'menu', 'the menu', {}],
    booking: ['place', 'booking', 'book a table', {}], 'visit-map': ['place', 'visit', 'find us: the address and hours', {}], bento: ['software', 'bento', 'what the app does', {}],
    pricing: ['software', 'pricing', 'three plans', { plans: 3 }], comparison: ['software', 'comparison', 'us versus the spreadsheet', {}],
    testimonial: ['service', 'testimonial', 'what clients say', {}], logos: ['software', 'logos', 'customers\' logos', { logos: 6 }],
  };
  const frag = Object.entries(FORMS).map(([form, [kind, , , needs]]) => ({ id: 'sec-fixture-' + form, file: 'assets/sections/sec-fixture-' + form + '.html', form, kinds: [kind], needs, motion: [], summary: 'a fixture ' + form }));
  fs.writeFileSync(path.join(bd, 'assets/sections/manifest-sec-9.json'), JSON.stringify(frag));
  const kitB = kitManifestAll(bd);
  for (const e of frag) assert.ok(kitB.some((m) => m.id === e.id), e.id + ' of manifest-sec-9.json was not read');
  const content = { ui: true, pictures: true, logos: true, figures: true, plans: 3 };
  const counts = {};
  for (const [form, [kind, family, shows]] of Object.entries(FORMS)) {
    let n = 0, elsewhere = 0;
    const other = kind === 'place' ? 'software' : 'place';
    for (let i = 0; i < 60; i++) {
      const rows = [{ id: 'r', text: shows, family, shows }];
      if (dealLibrary({ kind, rows, content, rand: rng('builders-' + form + '-' + i), manifest: kitB }).sections[0]?.id === 'sec-fixture-' + form) n++;
      if (dealLibrary({ kind: other, rows, content, rand: rng('builders-x-' + form + '-' + i), manifest: kitB }).sections[0]?.id === 'sec-fixture-' + form) elsewhere++;
    }
    assert.ok(n >= 1, 'the builders\' ' + form + ' section was never dealt in 60 deals on its own row and kind');
    assert.equal(elsewhere, 0, 'the builders\' ' + form + ' section was dealt on a ' + other + ' page');
    counts[form] = n;
  }
  // the parts fragments: { parts } and a bare array
  const part = (id, p) => ({ id, part: p, file: 'assets/parts/' + id + '.html', kinds: ['software', 'service'], needs: {}, motion: [], summary: 'a fixture ' + p });
  fs.writeFileSync(path.join(bd, 'assets/parts/parts-sec-9.json'), JSON.stringify({ parts: [part('nav-fixture-rail', 'nav'), part('footer-fixture-index', 'footer')] }));
  fs.writeFileSync(path.join(bd, 'assets/parts/parts-sec-10.json'), JSON.stringify([part('close-fixture-line', 'close')]));
  const deck = partsDeck(bd);
  for (const id of ['nav-fixture-rail', 'footer-fixture-index', 'close-fixture-line']) assert.ok(deck.some((e) => e.id === id), id + ' of a parts fragment was not read');
  fs.rmSync(bd, { recursive: true, force: true });
  // every form a builder adds stands in an order of some kind, or is reached from a section plan's family
  ok(`the builders' fragments: ${Object.keys(FORMS).length} forms each dealt on its own row and kind (${Object.entries(counts).map(([f, n]) => f + ' ' + n).join(', ')} of 60), never on another kind; parts fragments as { parts } or a bare array join the decks`);
}
// one more section keeps the deal (r11 Pebble: re-running the plan with one more section dealt everything again); another
// input still deals a new one
{
  const cnt = fs.mkdtempSync(path.join(temp, 'count-'));
  const plan = (...extra) => { const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'place', '--trade', 'bakery', '--has', 'photo', '--carry', 'photos,list', '--history', '.taste-skill/history.json', ...extra], { cwd: cnt, encoding: 'utf8', windowsHide: true, timeout: 60000 }); assert.equal(r.status, 0, r.stderr); return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(cnt, '.taste-skill/plan.json'), 'utf8')) }; };
  const frame = (p) => [p.seed, p.palette, p.type, p.hero, p.close, p.nav, p.moment?.id, p.patterns.sections.map((s) => s.id).join(',')].join(' | ');
  const a = plan('--sections', '6');
  const b = plan('--sections', '7');
  assert.equal(frame(b.p), frame(a.p), 'one more section dealt a new frame');
  assert.equal(b.p.sections, 7); assert.equal(b.p.grounds.bySection.length, 7);
  assert.match(b.out, /only the section count changed \(6 to 7\), so the deal is kept/);
  const c = plan('--sections', '7', '--trade', 'cafe');
  assert.notEqual(c.p.seed, b.p.seed, 'another trade kept the deal');
  fs.rmSync(cnt, { recursive: true, force: true });
  ok('one more section keeps the deal (frame, patterns, big moment) and fits the grounds to the new count; another input deals again');
}
// a pinned steps section only on a row that has steps (r11 Pebble: one streak grid was dealt the sticky product tour and
// its three short facts became tabs)
{
  const man = kitManifestAll();
  const single = { id: '#streaks', family: 'wide-product-view', shows: 'the streak grid', text: 'four weeks of pebble rows per habit, one habit selected with its detail' };
  const steps = { id: '#call', family: 'wide-product-view', shows: 'the call clock', text: 'one call in four minutes: each step a moment of the call' };
  const tour = 'sec-sticky-notched-media-beside-text-steps';
  let a = 0, b = 0, c = 0;
  for (let i = 0; i < 30; i++) {
    if (dealLibrary({ kind: 'software', rows: [single], content: { ui: true }, rand: rng('st' + i), manifest: man }).sections.some((s) => s.id === tour)) a++;
    if (dealLibrary({ kind: 'software', rows: [steps], content: { ui: true }, rand: rng('st' + i), manifest: man }).sections.some((s) => s.id === tour)) b++;
    if (dealLibrary({ kind: 'software', rows: [single], content: { ui: true, steps: true }, rand: rng('st' + i), manifest: man }).sections.some((s) => s.id === tour)) c++;
  }
  assert.equal(a, 0, 'the pinned product tour was dealt to a row with one view and no steps');
  assert.ok(b > 0 && c > 0, `a row with steps never got it (${b}, ${c})`);
  ok(`a pinned steps section goes only to a row that has steps (${b} of 30 on a steps row, 0 on one view)`);
}
// the statement footer is the close's lit ground, never a second statement in the footer (r11 Tempo built it on both)
{
  const sf = fs.mkdtempSync(path.join(temp, 'footer-'));
  let seen = null;
  for (let i = 0; i < 40 && !seen; i++) {
    const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'software', '--has', 'ui', '--seed', 'footer-' + i, '--no-recent', '--no-record', '--redeal', '--history', '.taste-skill/history.json'], { cwd: sf, encoding: 'utf8', windowsHide: true, timeout: 60000 });
    assert.equal(r.status, 0, r.stderr);
    const line = (r.stdout.match(/^  footer +(.*)$/m) || [])[1] || '';
    if (/^footer-statement/.test(line)) seen = line;
    else assert.ok(!/footer--statement/.test(line), 'another footer names the statement class: ' + line);
  }
  assert.ok(seen, 'no software deal of 40 took the statement footer');
  assert.match(seen, /the closing section, the last of main, carries class="footer--statement"/);
  assert.ok(!/<footer class="footer footer--statement">/.test(seen) && /One statement a page: the close\./.test(seen), seen);
  fs.rmSync(sf, { recursive: true, force: true });
  ok('the statement footer is dealt as the close\'s lit ground with a plain <footer> after it: one statement a page');
}
// a scene whose column becomes the next section's ground (meta after: "inverse") has that ground dealt to the section
// after its row (r11 Harborline: the type scene asked for the inverse section after it, its notes said never a light one,
// and the dark page was dealt one ground). Harborline's rows on a dark page over 30 seeds
{
  const hb = fs.mkdtempSync(path.join(temp, 'harbor-'));
  fs.mkdirSync(path.join(hb, '.taste-skill'));
  const rows = ['#top | beat central-view | what is this | the timeline window | ground page | family hero | width content | shows the timeline window with a ship arriving | built UI',
    '#call | beat central-view | how do the three fit | one call across three lanes | ground page | family wide-product-view | width wide | shows the shared timeline for one call | built UI',
    '#berth | beat first-step | how is the quay planned | the quay plan | ground surface | family split | width content | shows the quay plan with one ship selected | built UI',
    '#clearance | beat next-step | how does the paperwork move | the declaration list | ground surface | family app-frame | width content | shows the declaration list and one record | built UI',
    '#gate | beat result | how do trucks get a slot | the slot board | ground page | family slot-board | width wide | shows the truck slot board for the day | built UI',
    '#pricing | beat price | what does a terminal cost | the rate per terminal | ground page | family pricing | width reading | shows the price per terminal | brief',
    '#demo | beat close | how do we see it | the demo form | ground band | family closing-action | width content | shows the demo request form | brief'];
  fs.writeFileSync(path.join(hb, '.taste-skill/sections.txt'), rows.join('\n') + '\n');
  const ids = rows.map((r) => r.split('|')[0].trim());
  const FG = { 'footer-dark': 'ground-inverse', 'footer-statement': 'ground-lit' };
  let after = 0, other = 0;
  for (let i = 0; i < 30; i++) {
    // the scene follows the story's turn (story-motion): every other seed the notes name a claim as the turn, so a type
    // scene of a claim (the dot, after: inverse) comes up; the others turn on a change in the product
    fs.writeFileSync(path.join(hb, '.taste-skill/copy.md'), i % 2 ? '# Notes\n\n## Story\nTurn: #call | claim | one place for three teams\n' : '# Notes\n\n## Story\nTurn: #clearance | change | a declaration cleared\n');
    const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--section-plan', '.taste-skill/sections.txt', '--page', 'software', '--trade', 'saas', '--sections', '7', '--has', 'ui,views:4,form', '--carry', 'words,steps',
      // (--architecture calm: the scene's after-ground is this check's subject; a held architecture takes the scene's
      // place, and clean-5's new pool moved which of these seeds draw one)
      '--action', 'contact', '--last-section', 'form', '--dark', '--architecture', 'calm', '--seed', 'harbor-' + i, '--no-recent', '--no-record', '--redeal', '--brief', 'Harborline, one place for berth planning, customs paperwork and truck slots at 14 port terminals.'], { cwd: hb, encoding: 'utf8', windowsHide: true, timeout: 60000 });
    assert.equal(r.status, 0, r.stderr);
    const p = JSON.parse(fs.readFileSync(path.join(hb, '.taste-skill/plan.json'), 'utf8'));
    const meta = p.moment?.kind === 'scene' ? JSON.parse(fs.readFileSync(path.join(root, 'assets/scenes', p.moment.id, 'meta.json'), 'utf8')) : {};
    const scene = (r.stdout.match(/^  scene +(.*)$/m) || [])[1] || '';
    if (meta.after === 'inverse' && p.moment.row) {
      after++;
      const at = ids.indexOf(p.moment.row);
      assert.deepEqual(p.moment.after, { row: ids[at + 1], ground: 'ground-inverse' }, i + ': ' + JSON.stringify(p.moment));
      assert.equal(p.grounds.bySection[at + 1], 'ground-inverse', i + ': the section after ' + p.moment.id + ' is on ' + p.grounds.bySection[at + 1]);
      assert.equal(p.grounds.bySection[at], 'page', i + ': the scene\'s own row is on ' + p.grounds.bySection[at]);
      assert.ok(new Set([...p.grounds.bySection, FG[p.footer] || 'page']).size <= 2, i + ': a quiet page on three grounds: ' + p.grounds.bySection + ' + ' + p.footer);
      assert.match(scene, new RegExp('The section after it, ' + ids[at + 1] + ', stands on the inverse ground \\(light on this dark page'), i + ': ' + scene);
    } else { other++; assert.ok(!p.moment?.after, i + ': ' + p.moment?.id + ' has no after in its notes: ' + JSON.stringify(p.moment)); assert.ok(!/stands on the inverse ground/.test(scene)); }
  }
  for (const id of ['letter-bar-floods-the-ground', 'dot-becomes-the-full-stop']) {
    const m = JSON.parse(fs.readFileSync(path.join(root, 'assets/scenes', id, 'meta.json'), 'utf8'));
    assert.equal(m.after, 'inverse', id);
    assert.ok(!/a light section after it/.test(m.never) && /inverse ground/.test(m.needs.words), id + ': its notes and its needs disagree');
  }
  // (fix-36: the screen in the hero narrows the hero pool, which moves the scene draw: one such deal in 30 is enough)
  assert.ok(after >= 1 && other >= 2, `deals with and without an inverse-after scene: ${after}, ${other}`);
  fs.rmSync(hb, { recursive: true, force: true });
  ok(`a scene whose column becomes the next ground gets the inverse ground dealt after its row (${after} of 30 Harborline deals, light on the dark page, two grounds with the footer's); other scenes keep the dealt grounds (${other})`);
}
// never two pinned stages side by side (r11 Haus Alma: the scene and a pinned pattern next to each other): beside the
// scene's row no kit section, pattern or move that pins; without the scene there, the same row takes one
{
  const { kitPins, patternPins, PIN_MOVES } = await import('../skills/taste-skill/scripts/library.mjs');
  const man = kitManifestAll();
  const pats = new Map(Object.values(JSON.parse(fs.readFileSync(path.join(root, 'library/patterns.json'), 'utf8')).families).flat().map((x) => [x.id, x]));
  const rows = [{ id: '#intro', family: 'statement', shows: 'one sentence about the tool', text: 'what it is' },
    { id: '#how', family: 'steps', shows: 'the four steps of a set-up', text: 'set up in four steps, one after the other' },
    { id: '#scene', family: 'feature-list', shows: 'the product window', text: 'the features' },
    { id: '#price', family: 'pricing', shows: 'two plans', text: 'the price' }];
  const order = rows.map((r) => r.id);
  const pinsOn = (d, id) => d.sections.some((s) => s.row === id && (man.find((m) => m.id === s.id) ? kitPins(man.find((m) => m.id === s.id)) : patternPins(pats.get(s.id))))
    || d.motion.some((m) => PIN_MOVES.includes(m.kind) && String(m.on).startsWith(id));
  let beside = 0, free = 0;
  for (let i = 0; i < 30; i++) {
    const base = { kind: 'software', rows: rows.filter((r) => r.id !== '#scene'), content: { ui: true, steps: true }, manifest: man, order };
    const a = dealLibrary({ ...base, rand: rng('pin' + i), scene: true, sceneRow: '#scene' });
    if (pinsOn(a, '#how') || pinsOn(a, '#price')) beside++;
    const b = dealLibrary({ ...base, rand: rng('pin' + i), scene: true, sceneRow: null });
    if (pinsOn(b, '#how')) free++;
  }
  assert.equal(beside, 0, 'a pinned stage was dealt beside the scene');
  assert.ok(free > 0, 'the steps row never takes a pinned stage when no scene stands beside it');
  ok(`no pinned stage beside the scene's row (0 of 30); the same steps row takes one ${free} of 30 times with no scene beside it`);
}
fs.rmSync(dir, { recursive: true, force: true });

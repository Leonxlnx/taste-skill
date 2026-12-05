#!/usr/bin/env node
/*
  taste-skill library.mjs - search the reference library: our analysis of 312 studied sites (library/sites.json),
  the pattern vocabulary (library/patterns.json) and the measured norms by kind (library/norms.json).
  references/library.md says what it is and how a plan deals from it. No network, no dependencies.

  node scripts/library.mjs search [--family sections] [--kind place] [--needs pictures,steps] [--q "timeline"] [--limit 20]
      matching pattern ids, one line each (sites that use it, the kinds it fits, its name).
      --family  heroes | sections | motion | nav | footers | cards | type   (default sections)
      --kind    software | gaming | tech | product | service | place | studio | editorial
      --needs   pictures, ui, steps, list, figures, words: the content the pattern needs (all must hold)
      --q       words to look for in the id, name and description (all must match)
  node scripts/library.mjs show <id>
      the whole pattern: what it is, the blueprint at 1440 with its numbers, 390, motion, what it fits, where seen
  node scripts/library.mjs site <name>
      one studied site's analysis (a part of the name is enough)
  node scripts/library.mjs norms [--kind software]
      the measured norms of a kind (also: companies, all); with no kind, the table of every kind
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const LIB = path.join(here, '..', 'library');
let cache = null;
export function loadLibrary() {
  if (cache) return cache;
  const read = f => JSON.parse(fs.readFileSync(path.join(LIB, f), 'utf8'));
  const patterns = read('patterns.json').families;
  const byId = new Map();
  for (const [family, list] of Object.entries(patterns)) for (const p of list) {
    byId.set(p.id, { ...p, family });
    for (const a of p.also || []) if (!byId.has(a)) byId.set(a, { ...p, family, aliasOf: p.id });
  }
  cache = { patterns, byId, sites: read('sites.json').sites, norms: read('norms.json').byKind };
  return cache;
}
const FAMILIES = ['heroes', 'sections', 'motion', 'nav', 'footers', 'cards', 'type'];
const FAMILY_ALIAS = { hero: 'heroes', section: 'sections', moves: 'motion', move: 'motion', footer: 'footers', card: 'cards' };
const KINDS = ['software', 'gaming', 'tech', 'product', 'service', 'place', 'studio', 'editorial'];
const NEEDS = ['pictures', 'ui', 'steps', 'list', 'figures', 'words'];
const needOk = (p, n) => { const v = p.fits?.needs?.[n]; return typeof v === 'number' ? v > 0 : !!v; };

// ---------------------------------------------------------------- the deal (start.mjs plan)
// How well a pattern seen on one kind of site suits a page of another kind: a studio's section suits a service page
// well, a place page less; a pattern seen only on WebGL pieces (webgl) suits software, tech and gaming pages only.
const AFFINITY = {
  software: { software: 1, tech: 0.8, product: 0.4, studio: 0.35, editorial: 0.3, gaming: 0.3, service: 0.3 },
  gaming: { gaming: 1, software: 0.6, tech: 0.6, studio: 0.5, editorial: 0.4, product: 0.3 },
  tech: { tech: 1, software: 0.7, product: 0.7, studio: 0.4, editorial: 0.3 },
  product: { product: 1, tech: 0.6, studio: 0.45, editorial: 0.45, place: 0.35, service: 0.3, software: 0.3 },
  service: { service: 1, studio: 0.8, editorial: 0.45, place: 0.45, product: 0.35, software: 0.3 },
  place: { place: 1, service: 0.55, product: 0.5, editorial: 0.5, studio: 0.45 },
};
const TECH = new Set(['software', 'tech', 'gaming']);
const STOP = new Set('the a an and with over of to then in on at by from under for as its one two that into each per its this our your their is are'.split(' '));
const tok = s => String(s || '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP.has(w));
// what a row of the section plan holds, from its family and its subject
function rowNeeds(text, family) {
  const t = (family + ' ' + text).toLowerCase();
  return {
    pictures: /photo|picture|gallery|portrait|room|interior|dish|food|plate|shop ?front|street|landscape|product-shelf|case-stud|work|project|place|setting|object|archive/.test(t),
    ui: /\bui\b|window|dashboard|screen|interface|editor|app view|product view|wide-product-view|code|terminal|console|inbox|board/.test(t),
    steps: /steps?\b|process|how it works|timeline|stages?|journey|day\b|sequence|first-step|next-step|route/.test(t),
    list: /list|menu|prices?|pricing|services|faq|questions|logos?|logo-wall|team|events?|rooms|hours|inventory|plans|names|catalogue/.test(t),
    figures: /figures?|numbers?|stats?|%|metrics|results|comparison|evidence|readings|data/.test(t),
    words: /statement|quote|editorial|story|letter|manifesto|words/.test(t),
  };
}
// a pattern known from the page's code only (its scene was never seen) is not dealt
const UNSEEN = /unseen|not seen|DOM only/i;
const fitWords = need => Object.entries(need).filter(([, v]) => v).map(([k]) => k);
function affinity(p, kind) {
  if (p.webgl && !TECH.has(kind)) return 0;
  const a = AFFINITY[kind] || {};
  return Math.max(0, ...(p.fits?.kinds || []).map(k => a[k] || 0));
}
const short = (s, n = 18) => { const w = String(s || '').split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '...' : w.join(' '); };
function why(p, row, need) {
  const n = p.fits?.needs || {};
  const shared = fitWords(need).filter(k => needOk(p, k));
  const hits = [...new Set(tok(p.id + ' ' + p.name).filter(w => tok(row.text).includes(w)))].slice(0, 3);
  const parts = [];
  if (shared.length) parts.push('it carries ' + shared.join(' and ') + ', as this row does');
  if (hits.length) parts.push('built for ' + hits.join(', '));
  if (!parts.length) parts.push(n.pictures > 0 ? 'it gives ' + (n.pictures > 1 ? n.pictures + ' pictures' : 'one picture') + ' room beside short text' : 'it sets this row\'s words as a composed section, no picture needed');
  return parts.join('; ') + ' (seen on ' + p.sites + ' site' + (p.sites > 1 ? 's' : '') + ')';
}
const SCROLL = { 'pin-sequence': ['steps', 'pictures', 'ui'], 'horizontal-pan': ['list', 'pictures'], 'scroll-scrub': ['ui', 'pictures'], parallax: ['pictures'],
  'media-scale': ['pictures', 'ui'], 'colour-turn': [], counter: ['figures'], marquee: ['list', 'words'] };

// rows: [{ id, text, family }], the section rows after the hero; content: { pictures, ui, steps, list, figures, words } of the
// page (from --has and --carry); rand: a seeded generator; recent: section ids dealt to this folder lately
export function dealLibrary({ kind, rows, content, temper = 'quiet', rand, recent = [], manifest = [] }) {
  const L = loadLibrary();
  const kit = id => (manifest.find(m => m.id === id) || {}).file || null;
  // a fitting pattern, drawn from the best few in proportion to how well each fits: the deal rotates and still fits
  const draw = (list, k) => { const top = list.filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, k); let t = rand() * top.reduce((n, x) => n + x[1], 0); for (const x of top) if ((t -= x[1]) <= 0) return x[0]; return top[top.length - 1]?.[0] || null; };
  const pageNeeds = content;
  // section rows: the hero row is the kit's; the close keeps its dealt recipe when there are rows enough
  const cand = rows;
  const target = Math.min(cand.length, Math.max(4, Math.min(6, 4 + Math.floor(rand() * 3))));
  const order = cand.map((r, i) => ({ r, k: rand() + (i % 2 ? 0.1 : 0) })).sort((a, b) => a.k - b.k).map(x => x.r).slice(0, target);
  const taken = new Set();
  const sections = [];
  for (const row of cand.filter(r => order.includes(r))) {
    const need = rowNeeds(row.text, row.family);
    const words = new Set(tok(row.text + ' ' + row.family));
    const pool = [];
    for (const p of L.patterns.sections) {
      if (taken.has(p.id)) continue;
      const aff = affinity(p, kind); if (!aff || UNSEEN.test(p.name + ' ' + (p.blueprint?.at1440 || ''))) continue;
      const n = p.fits?.needs || {};
      if (n.ui && !pageNeeds.ui && !need.ui) continue;                 // a product view the page does not have
      if ((n.pictures || 0) >= 2 && !pageNeeds.pictures && !need.pictures) continue;   // a picture wall with no pictures
      let s = aff * (1 + Math.log2(1 + (p.sites || 1)) / 3);
      for (const k of ['steps', 'list', 'figures', 'ui']) { if (need[k] && needOk(p, k)) s *= 1.8; else if (!need[k] && needOk(p, k) && k !== 'list') s *= 0.6; }
      if (need.pictures && (n.pictures || 0) > 0) s *= 1.4;
      if (!need.pictures && !pageNeeds.pictures && (n.pictures || 0) > 0) s *= 0.5;
      const hit = tok(p.id + ' ' + p.name).filter(w => words.has(w)).length;
      s *= 1 + 0.35 * Math.min(3, hit);
      if ((n.words || 0) > 90) s *= 0.5;                              // a text-heavy pattern: the page keeps under 60 words a section
      if (recent.includes(p.id)) s *= 0.2;
      pool.push([p, s]);
    }
    const best = draw(pool, 8);
    if (!best) continue;
    taken.add(best.id);
    sections.push({ id: best.id, row: row.id, shows: row.shows || '', why: why(best, row, need), kit: kit(best.id) });
  }
  // two heroes as alternatives to the kit hero
  const heroes = [];
  for (let i = 0; i < 2; i++) {
    const pool = [];
    for (const p of L.patterns.heroes) {
      if (heroes.some(h => h.id === p.id)) continue;
      const aff = affinity(p, kind); if (!aff || UNSEEN.test(p.name + ' ' + (p.blueprint?.at1440 || ''))) continue;
      const n = p.fits?.needs || {};
      if (n.ui && !pageNeeds.ui) continue;
      let s = aff * (1 + Math.log2(1 + (p.sites || 1)) / 3);
      if ((n.pictures || 0) > 0) s *= pageNeeds.pictures || pageNeeds.ui ? 1.3 : 0.25;
      if (n.ui && pageNeeds.ui) s *= 1.6;
      if (recent.includes(p.id)) s *= 0.2;
      pool.push([p, s]);
    }
    const best = draw(pool, 10);
    if (best) heroes.push({ id: best.id, kit: kit(best.id) });
  }
  // motion: a text split reveal for headings, then two scroll-driven moves that fit the content (three on a lively or
  // loud page), each on the row whose content suits it
  const moves = [];
  const pickMove = (filter, weight) => {
    const pool = [];
    for (const p of L.patterns.motion) {
      if (moves.some(m => m.id === p.id) || !filter(p)) continue;
      const aff = affinity(p, kind) || (p.webgl ? 0 : 0.3); if (!aff) continue;
      const s = aff * (1 + Math.log2(1 + (p.sites || 1)) / 2) * weight(p) * (recent.includes(p.id) ? 0.3 : 1);
      pool.push([p, s]);
    }
    return draw(pool, 6);
  };
  // a quiet page takes the plain forms: lines rise without a tilt, a blur or a bounce, and no move that brings drawn
  // decor or a 3D object onto a photographic page (one picture language a page)
  const quiet = temper === 'quiet';
  const WILD = /rotat|tilt|skew|blur|scale 0\.[0-6]|bounce|elastic|back\.out|scramble|glitch/i;
  const DECOR = /cut-?outs?|icons?|decor|stickers?|doodles?|3d|particles?|blobs?|characters?|mascot/i;
  const plain = p => !quiet || (!WILD.test(p.blueprint?.at1440 || '') && !DECOR.test(p.what || ''));
  const split = pickMove(p => p.kind === 'text-split-reveal' && !p.webgl && plain(p), () => 1) || pickMove(p => p.kind === 'text-split-reveal' && !p.webgl, () => 1);
  if (split) moves.push({ id: split.id, kind: split.kind, on: 'every section heading (h1 by line on load, h2 by line on entry)' });
  const has = k => !!pageNeeds[k] || rows.some(r => rowNeeds(r.text, r.family)[k]);
  const kindsFit = Object.entries(SCROLL).filter(([, needs]) => !needs.length || needs.some(has)).map(([k]) => k);
  const want = quiet ? 2 : 3;
  const usedKinds = new Set(), usedRows = new Set();
  for (let i = 0; i < want; i++) {
    const p = pickMove(m => !m.webgl && kindsFit.includes(m.kind) && !usedKinds.has(m.kind) && plain(m), m => (m.kind === 'colour-turn' ? 0.6 : 1));
    if (!p) break;
    usedKinds.add(p.kind);
    const needs = SCROLL[p.kind];
    const fitRow = rows.find(r => !usedRows.has(r.id) && needs.some(k => rowNeeds(r.text, r.family)[k])) || rows.find(r => !usedRows.has(r.id)) || rows[0];
    if (fitRow) usedRows.add(fitRow.id);
    moves.push({ id: p.id, kind: p.kind, on: fitRow ? fitRow.id + (fitRow.shows ? ' (' + short(fitRow.shows, 8) + ')' : '') : 'a content section' });
  }
  return { sections, heroes, motion: moves };
}

// the lines the PLAN prints for one pattern: its blueprint in full
export function patternLines(id) {
  const p = loadLibrary().byId.get(id);
  if (!p) return [];
  const b = p.blueprint || {};
  const nums = Object.entries(b.numbers || {}).map(([k, v]) => k + ' ' + v).join(', ');
  return [
    'what: ' + p.what,
    '1440: ' + (b.at1440 || ''),
    ...(nums ? ['numbers: ' + nums] : []),
    '390: ' + (b.at390 || p.phone || ''),
    ...(p.motion && p.family !== 'motion' ? ['motion: ' + p.motion] : []),
    ...(p.leaveOut ? ['leave out (house rules): ' + p.leaveOut.join(', ')] : []),
    'seen on ' + p.sites + ' site' + (p.sites > 1 ? 's' : '') + (p.seen?.length ? ': ' + p.seen.join(', ') : ''),
  ];
}

// ---------------------------------------------------------------- the command line
function cli(argv) {
  const L = loadLibrary();
  const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : true; };
  const cmd = argv[0];
  const fail = msg => { console.error('library: ' + msg); process.exit(2); };
  if (cmd === 'search') {
    const fam = FAMILY_ALIAS[opt('family', 'sections')] || opt('family', 'sections');
    if (!FAMILIES.includes(fam)) fail('--family needs one of ' + FAMILIES.join(', '));
    const kind = opt('kind'); if (kind !== undefined && !KINDS.includes(kind)) fail('--kind needs one of ' + KINDS.join(', '));
    const needs = opt('needs') === undefined ? [] : String(opt('needs')).split(',').map(s => s.trim()).filter(Boolean);
    for (const n of needs) if (!NEEDS.includes(n)) fail('--needs takes ' + NEEDS.join(', '));
    const words = opt('q') === undefined ? [] : String(opt('q')).toLowerCase().split(/\s+/).filter(Boolean);
    const limit = Number(opt('limit', 20)) || 20;
    const hits = L.patterns[fam].filter(p => (!kind || (p.fits?.kinds || []).includes(kind)) && needs.every(n => needOk(p, n))
      && words.every(w => (p.id + ' ' + p.name + ' ' + p.what + ' ' + (p.kind || '') + ' ' + (p.blueprint?.at1440 || '')).toLowerCase().includes(w)))
      .sort((a, b) => b.sites - a.sites);
    if (!hits.length) { console.log('no ' + fam + ' pattern matches'); return; }
    for (const p of hits.slice(0, limit)) console.log(p.id.padEnd(56) + ' ' + String(p.sites).padStart(3) + ' sites  ' + (p.fits?.kinds || []).join(',') + '  ' + p.name);
    if (hits.length > limit) console.log('... ' + (hits.length - limit) + ' more (--limit)');
  } else if (cmd === 'show') {
    const id = argv[1]; if (!id || id.startsWith('--')) fail('show needs a pattern id');
    const p = L.byId.get(id); if (!p) fail('no pattern ' + id + ' (library.mjs search finds one)');
    console.log(p.id + (p.aliasOf ? ' (merged into ' + p.aliasOf + ')' : '') + '  [' + p.family + ']  ' + p.name);
    if (p.kind) console.log('  kind: ' + p.kind + (p.trigger ? ', on ' + p.trigger : '') + (p.scroll ? ', scroll-driven' : ''));
    for (const l of patternLines(p.aliasOf || p.id)) console.log('  ' + l);
    if (p.fits) console.log('  fits: ' + (p.fits.kinds || []).join(', ') + (p.fits.needs ? '; needs ' + Object.entries(p.fits.needs).filter(([, v]) => v).map(([k, v]) => typeof v === 'number' ? k + ' ' + v : k).join(', ') : '') + (p.webgl ? '; WebGL: software, tech and gaming pages only' : ''));
    if (p.also?.length) console.log('  also: ' + p.also.join(', '));
  } else if (cmd === 'site') {
    const q = argv.slice(1).filter(a => !a.startsWith('--')).join(' ').toLowerCase(); if (!q) fail('site needs a name');
    const s = L.sites.find(x => x.name.toLowerCase() === q) || L.sites.find(x => x.name.toLowerCase().includes(q));
    if (!s) fail('no studied site named ' + q);
    console.log(s.name + '  (' + s.kind + '): ' + s.sells);
    console.log('  type: ' + s.type.families.join('; ') + ' · h1 ' + s.type.h1 + ', h2 ' + s.type.h2 + ', body ' + s.type.body);
    console.log('  palette: ' + s.palette);
    console.log('  space: gap ' + s.space.gap + 'px, container ' + s.space.container + 'px, ' + s.space.density + ', ' + s.space.wordsPerScreen + ' words a screen');
    console.log('  hero: ' + s.hero);
    console.log('  sections (' + s.scenes + ' scenes): ' + s.sections.join(' → '));
    console.log('  motion: ' + (s.motion.join(', ') || 'none named') + (s.moves.length ? ' (' + s.moves.join(', ') + ')' : ''));
    console.log('  why: ' + s.why);
  } else if (cmd === 'norms') {
    const kind = opt('kind');
    if (kind !== undefined && !L.norms[kind]) fail('--kind needs one of ' + Object.keys(L.norms).join(', '));
    const row = (k, n) => k.padEnd(10) + String(n.sites).padStart(4) + '  h1 ' + n.h1Px.med + ' (' + n.h1Px.p75 + ')  h2 ' + n.h2Px.med + ' (' + n.h2Px.p75 + ')  hero words ' + n.heroWords.med + '  section words ' + n.sectionWords.med + ' (' + n.sectionWords.p75 + ')  words a screen ' + n.wordsPerScreen.med + '  gap ' + n.spaceBetweenSectionsPx.med + ' (' + n.spaceBetweenSectionsPx.p75 + ')  moves ' + n.motionMovesPerSite.med + ' (' + n.motionMovesPerSite.p75 + ')';
    if (!kind) { for (const [k, n] of Object.entries(L.norms)) console.log(row(k, n)); return; }
    const n = L.norms[kind];
    console.log(row(kind, n));
    console.log('  hero headline lines ' + JSON.stringify(n.heroHeadlineLines) + ', section headline lines ' + JSON.stringify(n.sectionHeadlineLines));
    console.log('  section height ' + n.sectionHeightPx.med + 'px (' + n.sectionHeightScreens.med + ' screens), density ' + JSON.stringify(n.density));
    console.log('  sites with each kind of move: ' + Object.entries(n.motionKindShare).map(([k, v]) => k + ' ' + Math.round(v * 100) + '%').join(', '));
    console.log('  estimated: ' + Object.values(n.estimated).filter(Boolean).join('; '));
  } else {
    console.log('usage: node scripts/library.mjs search [--family sections] [--kind place] [--needs pictures] [--q "timeline"] | show <id> | site <name> | norms [--kind software]   (--help for more)');
    if (cmd) process.exit(2);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) cli(process.argv.slice(2));

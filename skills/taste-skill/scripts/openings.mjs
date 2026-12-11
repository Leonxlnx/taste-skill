#!/usr/bin/env node
/*
  openings.mjs - the opening move at the top of the page (references/motion.md, The opening; assets/openings).

    node scripts/openings.mjs deal --page <kind> --hero <hero id> [--form <place form>] [--trade <trade>]
                                   [--has <a,b>] [--brief "<words>"] [--architecture <id>] [--seed <s>] [--json]
    node scripts/openings.mjs list [--json]
    node scripts/openings.mjs stats [--n 400]

  deal   Deals an opening on about half the pages, by the kind, what the client has and the dealt hero (it lays on that
         hero): a place's or hotel's photographs take shrink-into-intro (a hero whose photograph fills it) or sheet-rises
         (a hero whose picture runs to its edges); a studio's work reel-from-words or shrink-into-intro; software with its product UI camera-push (a hero with
         a picture: the window); a physical product camera-push, sheet-rises, or object-assembles when the brief names
         its parts. None beside a scene in the hero, nor with an architecture that opens the hero itself (zoom-through,
         backdrop-statements, growing-line, index-first, snap-chapters). --seed fixes the pick.
  list   The five, their sources, numbers and needs.
  stats  How often each kind of page is dealt one over n seeds of the hero deal's usual heroes (about half overall).

  start.mjs plan runs the same deal and prints it on the plan's opening line.
*/
import './lib/help.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const readOpenings = () => JSON.parse(fs.readFileSync(path.join(here, '..', 'assets', 'openings', 'index.json'), 'utf8')).openings;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// the heroes whose photograph fills them (img.hero__bg over the whole hero): the shrink and the sheet lay on these
export const BLEED_HEROES = ['photo', 'bleed-foot-left', 'bleed-centre', 'bleed-left-stack', 'bleed-doors', 'bleed-emblem', 'wordmark-foot', 'facts-rail', 'side-spine', 'keyart-lockup'];
// architectures that open the hero themselves or snap the page: no opening beside them
export const NO_OPENING_WITH = ['zoom-through', 'backdrop-statements', 'growing-line', 'index-first', 'snap-chapters'];
// a brief that names the parts of a physical product (object-assembles: the builder draws its own outline)
export const PARTS = /\b(parts?|components?|assembled|assembly|made (?:of|from)|machined|turned from|frame|base|arm|shade|body|blade|handle|lid|lens|strap|sole|spokes?|wheel|hub|hinge|spring|screws?|single (?:block|piece))\b/i;
// how often a page that can take one is dealt one: about half the pages over the kinds (a place and software take one
// wherever their hero allows, a service or product, which nearly always can, a little over half the time)
const RATE = { place: 1, software: 0.8, tech: 0.6, product: 0.6, service: 0.55, gaming: 0 };
const STUDIO = /^(studio|agency|workshop|venue|architect|architecture|design|gallery)$/i;

let heroSigs = null;
function heroSig(id) {
  if (!heroSigs) {
    heroSigs = {};
    const dir = path.join(here, '..', 'assets', 'layout');
    for (const f of fs.readdirSync(dir).filter((x) => /^heroes(-[a-z0-9]+)?\.json$/.test(x))) {
      try { for (const h of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).heroes || []) heroSigs[h.id] = h.sig || {}; } catch { /* a fragment being written */ }
    }
  }
  return heroSigs[id] || null;
}

// the openings this page can take: [{ id, weight, why }]
export function openingCandidates({ page, hero, form = null, trade = '', has = [], brief = '', sceneHero = false, architecture = '' }) {
  const H = new Set(has || []), out = [];
  if (!hero || sceneHero || NO_OPENING_WITH.includes(architecture) || page === 'gaming') return out;
  const sig = heroSig(hero) || {};
  const bleed = BLEED_HEROES.includes(hero) || (hero === 'place' && form === 'bleed');
  const picture = bleed || (sig.media && sig.media !== 'none');
  const photos = H.has('photo') || H.has('archive') || H.has('setting') || H.has('film');
  const studio = STUDIO.test(trade || '') || /\b(studio|architects?|design office|agency)\b/i.test(brief);
  const add = (id, weight, why) => out.push({ id, weight, why });
  if (page === 'place') {
    // (the sheet holds the whole hero, so a hero whose picture runs to its edges takes it too: the place hero's forms)
    if (bleed && photos) add('shrink-into-intro', 1, 'a place with its photographs and a hero its photograph fills');
    if ((bleed || sig.bleed) && photos) add('sheet-rises', 1, 'a place with its photographs and a hero whose picture runs to its edges');
    if (/venue|club|theatre|gallery|museum|concert/i.test(trade + ' ' + brief) && picture) add('reel-from-words', 0.8, 'a venue with its own pictures');
  } else if (page === 'service') {
    if (studio || photos) {
      if (picture || hero) add('reel-from-words', 1.2, 'a studio\'s work, opened from the headline');
      if (bleed) add('shrink-into-intro', 0.8, 'a studio\'s work over the whole first screen, shrunk into the intro');
    }
  } else if (page === 'software') {
    if (H.has('ui') && picture) add('camera-push', 1, 'software with its product UI: the camera goes into the product\'s window');
  } else if (page === 'product' || page === 'tech') {
    const physical = !H.has('ui') || H.has('product') || H.has('object');
    if (physical && PARTS.test(brief)) add('object-assembles', 1.6, 'a physical product whose parts the brief names');
    if (picture) add('camera-push', 0.8, 'the product\'s picture to go into');
    if (bleed) add('sheet-rises', 0.8, 'the product in its setting over the whole first screen');
  }
  return out;
}

// the deal: about half the pages, then one of the candidates by weight
export function dealOpening(o) {
  const rand = rng((o.seed ?? 'opening') + ':opening');
  const cands = openingCandidates(o);
  const rate = RATE[o.page] ?? 0.5;
  if (o.force) {
    const f = readOpenings().find((x) => x.id === o.force);
    return f ? { pick: f, why: 'taken by name', cands } : { pick: null, cands };
  }
  if (!cands.length || rand() >= rate) return { pick: null, cands, why: cands.length ? 'not dealt this page (about half the pages take one)' : 'none fits this page and its hero' };
  const total = cands.reduce((s, c) => s + c.weight, 0);
  let r = rand() * total, chosen = cands[cands.length - 1];
  for (const c of cands) { r -= c.weight; if (r <= 0) { chosen = c; break; } }
  return { pick: readOpenings().find((x) => x.id === chosen.id), why: chosen.why, cands };
}

// the plan's lines: the first is the opening line, the rest go under it
// the sheet's top edge (clean-11a item 2; r27 Kalkhof: a trapezoid notch "cut into" the hero photograph, both critics):
// straight on a quiet or lively page, the only edge there; a loud page may cut the notch, follow the subject's own line or
// lay a fog (motion-1's options)
export const EDGE_WORDS = {
  straight: 'its top edge straight: data-edge="straight" on the .op-edge (the default; no notch, no line, no fog on a quiet or lively page)',
  shaped: 'its top edge straight (data-edge="straight"), or on this loud page a notch (data-edge="notch"), the subject's own line (data-edge="line") or a fog of its ground where that ground is close to the sky (data-edge="fog")',
};
export const edgeOf = (temper = 'quiet') => (temper === 'loud' ? 'shaped' : 'straight');
export function openingLines(deal, { hero = '', nextRow = '', temper = 'quiet' } = {}) {
  if (!deal || !deal.pick) return ['none: ' + (deal && deal.held ? deal.why + ': ' : '') + 'the hero stands and the held stage below is the page\'s one moment'];
  const p = deal.pick;
  return [
    `${p.id}: ${p.line} (${p.from.join(', ')}) · ${p.numbers}`,
    `laid on the dealt hero ${hero} (data-opening="${p.id}" on its section) and the section after it${nextRow ? ' (' + nextRow + ', data-op-next)' : ' (data-op-next)'}; the first screen is the hero as dealt, complete before any scroll`,
    `build: <skill>/assets/openings/${p.file} (the skeleton) and ${p.demo} (a demo), openings.css and openings.js (defer); needs ${p.needs}${p.id === 'sheet-rises' ? '; the sheet rises with ' + EDGE_WORDS[edgeOf(temper)] : ''}`,
    'after it at most one held stage (the big moment below, 2 to 4 screens) and no other pinned piece; phones, reduced motion and stills show the plain stack',
  ];
}

// ---- the command line
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2), cmd = args[0];
  const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
  if (cmd === 'list') {
    const all = readOpenings();
    if (opt('json')) console.log(JSON.stringify(all, null, 1));
    else for (const o of all) console.log(o.id.padEnd(18) + ' ' + o.kinds.join(',').padEnd(30) + ' ' + o.line);
  } else if (cmd === 'deal') {
    const d = dealOpening({ page: opt('page', 'place'), hero: opt('hero', ''), form: opt('form', null), trade: opt('trade', ''), has: String(opt('has', '')).split(',').filter(Boolean), brief: String(opt('brief', '')), architecture: opt('architecture', ''), seed: opt('seed', 'cli') });
    if (opt('json')) console.log(JSON.stringify({ pick: d.pick?.id || null, why: d.why, candidates: d.cands }, null, 1));
    else openingLines(d, { hero: opt('hero', '') }).forEach((l, i) => console.log((i ? '             ' : 'opening      ') + l));
  } else if (cmd === 'stats') {
    const n = +opt('n', 400);
    const heroesOf = { place: ['place', 'bleed-foot-left', 'bleed-centre', 'shaped-window', 'inset-frame', 'caption-bar', 'wordmark-foot', 'bleed-left-stack', 'split-halves', 'diptych', 'door-row', 'stepped-type', 'wordmark-poster', 'type-over-panel', 'wordmark-top', 'masthead', 'headline-photo-strip', 'side-spine'],
      service: ['photo', 'bleed-foot-left', 'bleed-centre', 'shaped-window', 'inset-frame', 'caption-bar', 'wordmark-foot', 'bleed-left-stack', 'split-halves', 'diptych', 'door-row', 'stepped-type', 'wordmark-poster', 'type-over-panel', 'wordmark-top', 'masthead', 'headline-photo-strip', 'side-spine'],
      software: ['centred-statement', 'prompt-centre', 'door-row', 'collage', 'object-then-words', 'split', 'short-rise', 'centred'],
      product: ['side-spine', 'bleed-centre', 'masthead', 'shaped-window', 'object-stage', 'split-halves', 'wordmark-top', 'bleed-left-stack', 'bleed-foot-left', 'stepped-type', 'caption-bar', 'diptych', 'object-flank', 'inset-frame', 'wordmark-foot', 'headline-photo-strip'] };
    const setups = { place: { has: ['photo'], trade: 'restaurant' }, service: { has: ['photo'], trade: 'studio' }, software: { has: ['ui'], trade: 'saas' }, product: { has: ['photo', 'product'], trade: 'consumer-product', brief: 'a lamp machined from a single block' } };
    let all = 0, dealt = 0;
    for (const [page, hs] of Object.entries(heroesOf)) {
      const count = {};
      for (let i = 0; i < n; i++) {
        const hero = hs[i % hs.length], d = dealOpening({ page, hero, form: hero === 'place' ? ['band', 'bleed', 'split', 'name', 'foot'][i % 5] : null, ...setups[page], seed: page + i });
        const id = d.pick?.id || 'none'; count[id] = (count[id] || 0) + 1; all++; if (d.pick) dealt++;
      }
      console.log(page.padEnd(9) + Object.entries(count).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + Math.round(v * 100 / n) + '%').join(', '));
    }
    console.log('all      ' + Math.round(dealt * 100 / all) + '% of pages take an opening');
  } else console.log('usage: openings.mjs deal | list | stats (--help)');
}

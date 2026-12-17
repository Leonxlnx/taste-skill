#!/usr/bin/env node
/*
  architecture.mjs - how the page is built along the scroll (references/architecture.md, assets/architecture).

    node scripts/architecture.mjs deal --page <kind> --story <id> --sections <n> --brief "<words>" [--seed <n>]
                                       [--has <a,b>] [--turn <kind,kind>] [--big scene|kit|own] [--trade <trade>] [--architecture calm|<id>] [--move <id>] [--json]
    node scripts/architecture.mjs list [--json]

  deal  Picks one of the built architectures for every page of five sections or more: by the kind, the trade, the
        story shape, what the brief has in hand (--has: photographs, the product UI, steps, a range, hours, parts,
        figures, someone who signs) and the words of the brief each architecture listens for. One whose picture holds
        the whole width ("pool": false in the index: pinned-chapter) is never dealt, only taken by name. The pick is random among the
        fitting ones, weighted by fit, spread by the machine's recent deals and fixed by --seed. The classic stack
        only under five sections or with --architecture calm; --architecture <id> takes that one. --turn weighs the
        held ones by whether they show the turn's kind of change. --move <id> (start.mjs plan passes the dealt move,
        scripts/move-deal.mjs) keeps only the architectures whose carries names it; none, the classic stack.
        Prints the plan lines: what is pinned, what moves, what the visitor sees change, what it needs.
  list  Every architecture with what it fits.

  start.mjs plan runs the same deal and prints the same lines under "architecture".
*/
import './lib/help.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { capShares, recentBehind } from './picture-idea.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const readArchitectures = () => JSON.parse(fs.readFileSync(path.join(here, '..', 'assets', 'architecture', 'index.json'), 'utf8'));

// a small seeded generator (the same seed, the same pick)
function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// what in the brief speaks for an architecture: the words its cues find, each once
export function cuesFound(a, brief) {
  const found = [];
  for (const c of a.cues || []) for (const m of String(brief || '').matchAll(new RegExp('(?<![\\w-])(?:' + c + ')', 'gi'))) { const w = m[0].trim().toLowerCase(); if (w && !found.includes(w)) found.push(w); }
  return found;
}

// what the brief has in hand, as the architectures name it (index.json "has"): photo, ui, steps, range, hours, parts,
// figures, signer. Read from --has / --carry tokens and from the brief's own words.
export function inHand(has = [], brief = '') {
  const t = new Set((Array.isArray(has) ? has : String(has || '').split(',')).map(x => String(x).trim().toLowerCase()).filter(Boolean));
  const any = (re) => [...t].some(x => re.test(x)), w = String(brief || '');
  const out = new Set();
  if (any(/^(?:photos?|film|pictures:[1-9]\d*|photos:[1-9]\d*|archive|setting|art)$/)) out.add('photo');
  if (any(/^(?:ui|views:[1-9]\d*)$/)) out.add('ui');
  if (any(/^picture-hero$/)) out.add('picture-hero');                       // start.mjs: the dealt hero opens on a picture, an object or a screen, not on a list
  if (any(/^object$/)) out.add('object');                                   // start.mjs: the big piece is the object in 3D, pinned on the turn
  if (any(/^steps$/) || /\b(?:first|then|step by step|in (?:three|four|five) steps|how it works)\b/i.test(w)) out.add('steps');
  if (any(/^(?:list|names:[1-9]\d*|products:[1-9]\d*|projects:[1-9]\d*)$/) || /\b(?:collection|range|projects|case studies|portfolio|menu|rooms|releases|typefaces|(?:three|four|five|six|eight|\d+) (?:colou?rs|glazes|wines|rooms|products|typefaces|projects))\b/i.test(w)) out.add('range');
  if (/\bopen (?:daily|every|mon|tue|wed|thu|fri|sat|sun)|\b\d{1,2}(?::\d\d)? to \d{1,2}\b|\bfrom \d{1,2}:\d\d\b|\bevery (?:morning|afternoon|evening|night)\b|\bopening hours\b/i.test(w)) out.add('hours');
  if (/\b(?:parts?|layers?|inside|modular|repairable|assembl\w+|motor|sensor|battery|body|handle|lid|spout|made (?:of|from))\b/i.test(w)) out.add('parts');
  if (any(/^figures$/) || /\d+ ?(?:db|g|kg|mm|cm|ml|l|h|hours?|w|°c|euros?|dollars?|%)\b/i.test(w)) out.add('figures');
  if (/\b(?:we started|i started|founded by|run by|our story|two-person|three people|four people|family[- ]run|our studio|our workshop|open-source)\b/i.test(w)) out.add('signer');
  return out;
}

/* the deal. opts: page, story, sections, brief, seed, turn (kinds), has (tokens: --has and --carry), recent (ids),
   exclude (ids), calm, force, move (the dealt move, scripts/move-deal.mjs: its id, or { id, fact })
   With a move (clean-9a item 3; r25 Tracewell drew day-journey, "the best fit of 6", for a trace): only the
   architectures whose carries list names it; the move's fact speaks for them as a cue; no recency spread on the carrier
   (the variety is in the moves); a held one that finds no cue leaves the pool (it stood at x0.3); none left, the
   classic stack, the move built as the builder's own held stage (or a piece of assets/moves).
   A page of five sections or more always gets one of the built architectures (deal-35, r16: the classic stack took
   most deals and the one architecture dealt was swapped for it): chosen by fit (the kind, the story, what the brief has
   in hand, the words of the brief), spread by the machine's recent deals. The classic stack only under five sections or
   with --architecture calm.
   returns { pick, why, found, pool: [{ id, weight }], held } */
export function dealArchitecture(opts = {}) {
  const all = opts.all || readArchitectures();
  const page = String(opts.page || ''), story = String(opts.story || ''), n = Number(opts.sections) || 0, brief = String(opts.brief || '');
  const turn = (Array.isArray(opts.turn) ? opts.turn : String(opts.turn || '').split(',')).map(s => String(s).trim()).filter(Boolean);
  const classic = all.find(a => a.id === 'classic-stack');
  const hand = inHand(opts.has, brief);
  const small = !!n && n < 5;
  const moveId = typeof opts.move === 'string' ? opts.move : opts.move?.id || null;
  const factCue = moveId && (typeof opts.move === 'string' ? moveId !== 'range-opened' : !!opts.move.fact) ? 1 : 0;
  const score = (a, strict) => {
    if ((opts.exclude || []).includes(a.id)) return null;                    // its need is not in hand (start.mjs: zoom-through without a wide photograph)
    if (a.pool === false) return null;                                       // out of the deal, taken by name only (clean-5: a picture that holds the whole width)
    if (moveId && !(a.carries || []).includes(moveId)) return null;          // only the carriers of the dealt move (clean-9a item 3)
    if (page && !a.kinds.includes(page)) return null;
    if (n && n > a.sections[1]) return null;
    if ((a.not || []).some(x => hand.has(x))) return null;                    // a drawing never beside photographs
    const found = cuesFound(a, brief), have = (a.has || []).filter(x => hand.has(x));
    if (strict && a.load >= 3 && found.length + have.length + factCue < 2) return null; // the heaviest need two things in the brief
    // the kind and the story it lists first are the ones it was made for; a story it does not list, a turn it does not
    // show and a brief that names nothing for it count against it without ruling it out
    const fit = (a.kinds[0] === page ? 1.5 : 1) * (!story ? 1 : a.stories.indexOf(story) === 0 ? 1.5 : a.stories.includes(story) ? 1 : 0.4)
      * (a.holds && turn.length && !a.shows.some(k => turn.includes(k)) ? 0.5 : 1);
    // (the object in 3D as hero and spine: the architectures that hold one object while its qualities pass lead)
    // (the move's fact is a cue for its carriers: the brief names what they hold)
    const says = Math.min(4, found.length) + have.length * 1.5 + (have.includes('object') ? 6 : 0) + factCue * 1.5;
    // (with a move, a held one that the brief names nothing for leaves the pool: no generic held stage, clean-9a)
    if (moveId && a.holds && !says) return null;
    return { a, found, have, weight: a.weight * fit * tradeLean(opts.trade, a.id) * (says ? 1 + says : 0.3) * (hand.has('object') && !(a.has || []).includes('object') ? 0.12 : 1) };
  };
  let pool = [];
  if (!small && !opts.calm) {
    pool = all.filter(a => a !== classic).map(a => score(a, true)).filter(Boolean);
    if (!pool.length) pool = all.filter(a => a !== classic).map(a => score(a, false)).filter(Boolean);
  }
  // (the object in 3D is hero and spine: only the architectures that hold one object while its qualities pass)
  if (hand.has('object') && pool.some(p => p.have.includes('object'))) pool = pool.filter(p => p.have.includes('object'));
  if (!pool.length) pool.push({ a: classic, found: [], have: [], weight: 1 });
  // no architecture takes more than 30% of a pool of four or more (38% of three) (picture-idea.mjs capShares): the best fit stays the
  // most likely, and similar briefs still get different builds. Not on the carriers of a move: the move is the variety
  if (!moveId) {
    const capped = capShares(recentBehind(pool.map((p) => p.weight), pool.map((p) => p.a.id), opts.recent));
    pool.forEach((p, i) => { p.weight = capped[i]; });
  }
  const total = pool.reduce((s, p) => s + p.weight, 0);
  let ticket = rng((opts.seed ?? 1) + ':architecture')() * total;
  const forced = opts.force && opts.force !== 'calm' ? all.find(a => a.id === opts.force) : null;
  if (opts.force && opts.force !== 'calm' && !forced) throw new Error('--architecture needs calm or one of ' + all.map(a => a.id).join(', '));
  const hit = forced ? (pool.find(p => p.a === forced) || { a: forced, found: cuesFound(forced, brief), have: [], weight: 0 }) : pool.find(p => (ticket -= p.weight) < 0) || pool[pool.length - 1];
  const has = [...(hit.have || []).map(x => HAND_WORD[x] || x), ...hit.found].slice(0, 5);
  const why = forced ? 'chosen with --architecture' : hit.a === classic
    ? (opts.calm ? 'chosen with --architecture calm' : small ? 'a page of ' + n + ' sections is too short for a built scroll experience' : moveId ? 'no built architecture carries the ' + moveId + ' move on a ' + (page || 'page') + ' like this one: the move is built as the page\'s own held stage (the move line)' : 'no built architecture is made for a ' + (page || 'page of this kind'))
    : 'fits ' + [page, story, n ? n + ' sections' : ''].filter(Boolean).join(', ') + (moveId ? '; it carries the ' + moveId + ' move' : '') + (has.length ? '; the brief has: ' + has.join(', ') : moveId ? '' : '; the best fit of ' + pool.length);
  return { pick: hit.a, why, found: hit.found, have: hit.have || [], held: !!hit.a.holds, carries: !!moveId && (hit.a.carries || []).includes(moveId), replaces: !!hit.a.holds && (opts.big === 'scene' || opts.big === 'kit'), pool: pool.map(p => ({ id: p.a.id, weight: +p.weight.toFixed(2) })) };
}
// the trades each of the calm sites' five moves was made for (clean-5): a restaurant's dishes and chapters, a hotel's
// rooms and its arrival, a studio's projects and its intro, a product's parts, a pipeline, a service's process
const TRADE_LEANS = {
  restaurant: { 'held-column': 1.6, 'chapter-half': 1.8, 'growing-line': 1.6, 'indexed-build': 1.4 },
  cafe: { 'held-column': 1.4, 'chapter-half': 1.4, 'growing-line': 1.4, 'indexed-build': 1.5 },
  bakery: { 'indexed-build': 1.8, 'held-column': 1.4, 'growing-line': 1.3 },
  hotel: { 'backdrop-statements': 2, 'held-column': 1.8, 'chapter-half': 1.3 },
  studio: { 'backdrop-statements': 1.8, 'held-column': 1.8, 'chapter-half': 1.4, 'growing-line': 1.4 },
  agency: { 'backdrop-statements': 1.8, 'held-column': 1.8, 'chapter-half': 1.4, 'growing-line': 1.6 },
  wedding: { 'held-column': 1.8, 'chapter-half': 1.6, 'growing-line': 1.4 },
  workshop: { 'indexed-build': 1.6, 'held-column': 1.4 },
  wellness: { 'held-column': 1.4, 'indexed-build': 1.3, 'backdrop-statements': 1.3 },
  saas: { 'indexed-build': 1.6 }, devtool: { 'indexed-build': 1.6 }, ai: { 'indexed-build': 1.5 }, fintech: { 'indexed-build': 1.4 },
  hardware: { 'indexed-build': 1.7 }, 'consumer-product': { 'indexed-build': 1.7 },
};
const tradeLean = (trade, id) => (TRADE_LEANS[String(trade || '')] || {})[id] || 1;
const HAND_WORD = { object: 'the object in 3D', photo: 'photographs', ui: 'the product UI', steps: 'steps', range: 'a range', hours: 'hours', parts: 'parts', figures: 'figures', signer: 'someone who signs' };

// the plan lines (start.mjs prints them under "architecture"); turnRow: the id of the turn's section, when known; heldRow:
// the row the stage stands on when the deal moved it off the turn (the opening lands on the turn's row: clean-8c item 2)
export function architectureLines(deal, { turnRow = '', big = '', heldRow = '', calm = false } = {}) {
  const a = deal.pick, out = [];
  const on = heldRow || turnRow, moved = heldRow && turnRow && heldRow !== turnRow;
  out.push(a.id + ': ' + a.line + ' (' + deal.why + ')');
  if (a.numbers) out.push('numbers: ' + a.numbers);
  if (a.id === 'classic-stack') {
    out.push('pinned: ' + a.pinned + '. Build the sections as dealt.');
  } else {
    out.push('pinned: ' + a.pinned + (a.holds && on ? (moved ? ' (on ' + on + ': the opening lands on the turn, ' + turnRow + ', so the stage shows it one step on)' : ' (the turn: ' + on + ')') : ''));
    out.push('moves: ' + a.moves);
    out.push('sees: ' + a.sees);
    out.push('needs: ' + a.needs + '. Where the brief gives fewer, find them in the content (states of the view, crops of the photographs, the hours) before you swap.');
    out.push(a.holds
      ? (big === 'architecture' ? 'This is the page\'s one big moment and its one held stage, showing the turn: no scene, pinned kit section or held signature on another row is dealt or built beside it (the big moment line points here). The other sections hold nothing: each is its own scene (the scenes line), none pinned.'
        : deal.replaces ? 'This takes the place of the dealt big moment: leave the scene or pinned kit section of the big moment line out (its row becomes a plain section) and build this as the one big scroll experience of the page, showing the turn. The other sections hold nothing: each is its own scene (the scenes line), none pinned.'
        : big === 'own' ? 'This is the page\'s big moment (your own, on the turn): nothing else on the page pins or holds the screen.' : 'This is the page\'s one big scroll experience: no second pinned section or held scene beside it; the other sections are scenes of their own (the scenes line).')
      : 'It holds nothing: the dealt big moment stays the page\'s one held stage.');
    out.push('build: <skill>/assets/architecture/' + a.file + ' (the skeleton), architecture.css and architecture.js beside it; rules in <skill>/references/architecture.md. The skeleton shows the architecture only: replace everything marked data-ar-filler with the dealt hero and kit sections' + (a.holds ? ', and make the pinned picture a different picture at each step (camera, second state, parts), never one picture with a moving highlight' : '') + '.'
      + (a.id === 'day-journey' ? ' The day is one held stage: the track is a <div data-ar-track> directly in <main> holding the stage and each hour as a real <section> with its h2 (direct children, each a row of the section plan), pinned a screen an hour for three or four hours; the picture of the hour (a data-ar-state each, in the grid beside its caption, never edge to edge for the whole hold) and the ground change while it is held, so the gate check motion-big measures the stage, not the bar.' : '')
      + ' The track element stands directly in <main> as the skeleton has it: a <section> or <article> with data-ar-track is the section itself; a <div data-ar-track> (snap-chapters, day-journey) is a transparent wrapper whose child sections are the page sections, one h2 each. Neither needs data-scene.');
  }
  if (a.id === 'backdrop-statements') out.push('It is the page\'s opening: its first screen is the hero (the dealt hero\'s h1 says who and what, on the first photograph, with no second headline), and each later screen is one row of the section plan with one statement of at most three lines as its h2. Only the client\'s own photographs, one subject each in one light; the bar is clear over them.');
  if (a.id === 'growing-line') out.push('The line is laid on the dealt hero: class ar-line and data-ar-track="line" on the hero section, the svg as its first child, data-ar-line-from on the hero\'s picture or under its words and data-ar-line-to on the first real sentence of the next row, at its top beside its heading: a short line in the ink (2px) inside the space the two sections take, never a screen of its own or an empty screen while it draws. The hero keeps its own composition.');
  if (a.id === 'chapter-half') out.push('The panel is a photograph a chapter (the room, the dish, the glass, the work); a chapter without one takes one tone of the page\'s own palette (the ground\'s deeper step, --p-surface' + (calm ? '; never the brand colour on a calm page: the gate\'s accent-wide FAILs a coloured half on a held stage, clean-8a item 1' : ', or the brand colour') + '), the same for every such chapter, never a new hue a chapter, so the page keeps one ground plus the panel. A heading crosses the seam (ar-half__cross) only where it holds its contrast on both sides all the way up the screen (a light tone, or a photograph quiet and light along the whole path of the heading); by default the headings stay in the right half.');
  if (a.id === 'indexed-build') out.push('The list carries the words (a name of two or three words, the step\'s own hour or date before it when it has one, never 01, 02; one line that opens when lit); the object is one frame of layers (data-ar-state="<step>" data-ar-keep), photographs of the same thing in one crop and light or the parts of one drawing, never both.');
  if (['day-journey', 'pinned-chapter', 'sideways-chapter', 'snap-chapters'].includes(a.id)) out.push('Its words over each picture: a type-only caption, class sc-caption, over the picture\'s dark area or a soft scrim from its edge, or to the left or right of the picture on the stage ground; never under it (the gate FAILs a caption under a picture, visual-caption), never a filled panel, card or box over the photograph (no background, border or radius on the words).');
  if (a.id !== 'classic-stack') out.push('Built as dealt: its data-ar-track on ' + (a.holds && on ? on : 'its row') + ' (the gate looks for it). Another one only at plan time, with --architecture <id>, and a line in .taste-skill/copy.md: Swap: <dealt id> to <built id> | <the reason in the content>.');
  const rest = deal.pool.filter(p => p.id !== a.id).sort((x, y) => y.weight - x.weight).map(p => p.id);
  if (rest.length) out.push('also fit: ' + rest.join(', ') + ' (your informed choice when the content suits one better: plan again with --architecture <id> and write the Swap line)');
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), cmd = argv[0];
  const opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : argv[i + 1]; };
  const json = argv.includes('--json');
  if (cmd === 'list') {
    const all = readArchitectures();
    if (json) console.log(JSON.stringify(all, null, 1));
    else for (const a of all) console.log(a.id.padEnd(17) + a.line + '\n' + ' '.repeat(17) + 'kinds ' + a.kinds.join(', ') + ' · stories ' + a.stories.join(', ') + ' · ' + a.sections.join(' to ') + ' sections' + (a.needs ? '\n' + ' '.repeat(17) + 'needs ' + a.needs : ''));
  } else if (cmd === 'deal') {
    const all = readArchitectures();
    const page = opt('page'), story = opt('story');
    if (!page || !all[0].kinds.includes(page)) { console.error('architecture: deal needs --page <' + all[0].kinds.join('|') + '>'); process.exit(2); }
    if (story && !all[0].stories.includes(story)) { console.error('architecture: --story needs one of ' + all[0].stories.join(', ')); process.exit(2); }
    const deal = dealArchitecture({ all, page, story, sections: opt('sections'), brief: opt('brief', ''), seed: opt('seed', 1), turn: opt('turn', ''), has: opt('has', ''), trade: opt('trade', ''), big: opt('big'), calm: opt('architecture') === 'calm', force: opt('architecture'), move: opt('move') || null });
    if (json) console.log(JSON.stringify({ id: deal.pick.id, held: deal.held, why: deal.why, found: deal.found, pool: deal.pool, lines: architectureLines(deal, { big: opt('big', '') }) }, null, 1));
    else architectureLines(deal, { big: opt('big', '') }).forEach((l, i) => console.log(i ? '               ' + l : '  architecture ' + l));
  } else {
    console.error('usage: node scripts/architecture.mjs deal --page <kind> --story <id> --sections <n> --brief "<words>" [--seed <n>] | list');
    process.exit(2);
  }
}

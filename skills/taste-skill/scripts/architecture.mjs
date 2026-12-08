#!/usr/bin/env node
/*
  architecture.mjs - how the page is built along the scroll (references/architecture.md, assets/architecture).

    node scripts/architecture.mjs deal --page <kind> --story <id> --sections <n> --brief "<words>" [--seed <n>]
                                       [--turn <kind,kind>] [--big scene|kit|own] [--architecture calm|<id>] [--json]
    node scripts/architecture.mjs list [--json]

  deal  Picks one architecture among the ones that fit: the kind, the story shape, the number of sections, and what
        the brief carries (each architecture lists the words it needs to find there). The pick is random among the
        fitting ones, weighted by how much of the brief speaks for each, and fixed by --seed: two briefs that read
        alike can get different builds, and the same seed gives the same build again.
        A page gets a held scroll experience only when its content carries one: under six sections, or with nothing in
        the brief that speaks for an architecture, the pick is the classic stack (or the list or the long read, which
        hold nothing). --big scene|kit says the plan already deals a held stage as the big moment: then an
        architecture that holds the screen takes that stage's place when it is picked (the lines say so), and the
        classic stack, which keeps the dealt stage, gets half the weight. --architecture calm never replaces the dealt
        stage; --architecture <id> takes that one. --turn narrows the held ones to those that show the turn's kind of
        change.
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

/* the deal. opts: page, story, sections, brief, seed, turn (kinds), big ('scene' | 'kit' | 'own' | undefined), recent (ids)
   returns { pick, why, found, pool: [{ id, weight }], held } */
export function dealArchitecture(opts = {}) {
  const all = opts.all || readArchitectures();
  const page = String(opts.page || ''), story = String(opts.story || ''), n = Number(opts.sections) || 0, brief = String(opts.brief || '');
  const turn = (Array.isArray(opts.turn) ? opts.turn : String(opts.turn || '').split(',')).map(s => String(s).trim()).filter(Boolean);
  const dealtStage = opts.big === 'scene' || opts.big === 'kit';
  const classic = all.find(a => a.id === 'classic-stack');
  const pool = [];
  for (const a of all) {
    if (a === classic) continue;
    if ((opts.exclude || []).includes(a.id)) continue;                        // its need is not in hand (start.mjs: zoom-through without a wide photograph)
    if (page && !a.kinds.includes(page)) continue;
    if (story && !a.stories.includes(story)) continue;
    if (n && (n < a.sections[0] || n > a.sections[1])) continue;
    if (a.holds && ((dealtStage && opts.calm) || (n && n < 6))) continue;   // calm: the dealt stage stays the one experience                                      // one big scroll experience per page
    if (a.holds && turn.length && !a.shows.some(k => turn.includes(k))) continue;
    const found = cuesFound(a, brief);
    if (!found.length) continue;                                              // complex only when the content carries it
    if (a.load >= 3 && found.length < 2) continue;                            // the heaviest need two things in the brief
    // the kind it lists first and the story it lists first are the ones it was made for
    const fit = (a.kinds[0] === page ? 1.5 : 1) * (a.stories.indexOf(story) === 0 ? 1.5 : 1);
    pool.push({ a, found, weight: a.weight * fit * Math.min(4, found.length) });
  }
  // the classic stack is always in: about a third of the weight of the fitting ones, all of it when nothing fits
  const others = pool.reduce((s, p) => s + p.weight, 0);
  // (as much as the others together when the plan already deals a held stage: then the stack keeps that stage)
  pool.push({ a: classic, found: [], weight: others ? Math.max(classic.weight, others * (dealtStage ? 1 : .3)) : 1 });
  // no architecture takes more than 30% of a pool of four or more (38% of three) (picture-idea.mjs capShares): the best fit stays the
  // most likely, and similar briefs still get different builds
  const capped = capShares(recentBehind(pool.map((p) => p.weight), pool.map((p) => p.a.id), opts.recent));
  pool.forEach((p, i) => { p.weight = capped[i]; });
  const total = pool.reduce((s, p) => s + p.weight, 0);
  let ticket = rng((opts.seed ?? 1) + ':architecture')() * total;
  const forced = opts.force && opts.force !== 'calm' ? all.find(a => a.id === opts.force) : null;
  if (opts.force && opts.force !== 'calm' && !forced) throw new Error('--architecture needs calm or one of ' + all.map(a => a.id).join(', '));
  const hit = forced ? (pool.find(p => p.a === forced) || { a: forced, found: cuesFound(forced, brief), weight: 0 }) : pool.find(p => (ticket -= p.weight) < 0) || pool[pool.length - 1];
  const why = forced ? 'chosen with --architecture' : hit.a === classic
    ? (others ? 'dealt among ' + pool.length + ' that fit' : n && n < 6 ? 'a page of ' + n + ' sections carries no held scroll experience' : dealtStage ? 'the dealt big moment is the page\'s one held stage, and no calm architecture fits the brief' : 'nothing in the brief speaks for another')
    : 'fits ' + [page, story, n ? n + ' sections' : ''].filter(Boolean).join(', ') + '; the brief has: ' + hit.found.slice(0, 4).join(', ');
  return { pick: hit.a, why, found: hit.found, held: !!hit.a.holds, replaces: !!hit.a.holds && dealtStage, pool: pool.map(p => ({ id: p.a.id, weight: +p.weight.toFixed(2) })) };
}

// the plan lines (start.mjs prints them under "architecture"); turnRow: the id of the turn's section, when known
export function architectureLines(deal, { turnRow = '', big = '' } = {}) {
  const a = deal.pick, out = [];
  out.push(a.id + ': ' + a.line + ' (' + deal.why + ')');
  if (a.id === 'classic-stack') {
    out.push('pinned: ' + a.pinned + '. Build the sections as dealt.');
  } else {
    out.push('pinned: ' + a.pinned + (a.holds && turnRow ? ' (the turn: ' + turnRow + ')' : ''));
    out.push('moves: ' + a.moves);
    out.push('sees: ' + a.sees);
    out.push('needs: ' + a.needs + '. Without it, build the classic stack.');
    out.push(a.holds
      ? (big === 'architecture' ? 'This is the page\'s one big moment and its one held stage, showing the turn: no scene, pinned kit section or held signature on another row is dealt or built beside it (the big moment line points here). Every other section is a plain stack.'
        : deal.replaces ? 'This takes the place of the dealt big moment: leave the scene or pinned kit section of the big moment line out (its row becomes a plain section) and build this as the one big scroll experience of the page, showing the turn. Every other section is a plain stack.'
        : big === 'own' ? 'This is the page\'s big moment (your own, on the turn): nothing else on the page pins or holds the screen.' : 'This is the page\'s one big scroll experience: every other section is a plain stack, and no scene or pinned section is built beside it.')
      : 'It holds nothing: the dealt big moment stays the page\'s one held stage.');
    out.push('build: <skill>/assets/architecture/' + a.file + ' (the skeleton), architecture.css and architecture.js beside it; rules in <skill>/references/architecture.md. The skeleton shows the architecture only: replace everything marked data-ar-filler with the dealt hero and kit sections' + (a.holds ? ', and make the pinned picture a different picture at each step (camera, second state, parts), never one picture with a moving highlight' : '') + '.');
  }
  const rest = deal.pool.filter(p => p.id !== a.id).map(p => p.id);
  if (rest.length) out.push('also fit: ' + rest.join(', ') + ' (take one of these when the content suits it better, and say why on plan line 3)');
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
    const deal = dealArchitecture({ all, page, story, sections: opt('sections'), brief: opt('brief', ''), seed: opt('seed', 1), turn: opt('turn', ''), big: opt('big'), calm: opt('architecture') === 'calm', force: opt('architecture') });
    if (json) console.log(JSON.stringify({ id: deal.pick.id, held: deal.held, why: deal.why, found: deal.found, pool: deal.pool, lines: architectureLines(deal, { big: opt('big', '') }) }, null, 1));
    else architectureLines(deal, { big: opt('big', '') }).forEach((l, i) => console.log(i ? '               ' + l : '  architecture ' + l));
  } else {
    console.error('usage: node scripts/architecture.mjs deal --page <kind> --story <id> --sections <n> --brief "<words>" [--seed <n>] | list');
    process.exit(2);
  }
}

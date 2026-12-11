#!/usr/bin/env node
/*
  move-deal.mjs - the page's one move, taken from a fact of the brief (library/moves.json; references/story.md, The turn).

    node scripts/move-deal.mjs facts --brief "<words>" [--json]
    node scripts/move-deal.mjs deal --brief "<words>" --page <kind> [--name <client>] [--json]

  facts  The brief's facts, each typed (time, level, quantity, cause, conversion, process, choice, comparison, place,
         count) with its words quoted verbatim from the brief.
  deal   Scores every move of library/moves.json from the facts it uses, times its fit to the page kind, and deals the
         best (range-opened only when no fact fits): the move, the quoted facts, the axis with each end from the brief
         or marked Assumed, the readout and the beats. A brief whose best move was dealt to the last page of another
         client on this machine (the recent deals, assets/layout/recent.mjs) takes its next fact. The move's form:
         type on every page that is not software (the readout in the display face with a line of words, no instrument
         drawn), ui on a software page (the product's own instrument); formOf, and the move's line says which.

  start.mjs plan deals it before the architecture and prints the move line; plan.json keeps it as move. The carriers
  (carriersOf): the architectures of assets/architecture/index.json and the pieces of assets/moves/index.json whose
  carries list names the move, and the scenes its fact kind allows (moments.mjs FACT_KINDS).
*/
import './lib/help.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { FACT_KINDS } from './moments.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const skill = path.join(here, '..');
let LIB = null;
export const readMoves = () => (LIB ||= JSON.parse(fs.readFileSync(path.join(skill, 'library', 'moves.json'), 'utf8')));

// ---------------------------------------------------------------- the words of the brief
const WORDNUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, 'half an': 0.5 };
const numOf = (w) => { const t = String(w || '').toLowerCase().trim(); return t in WORDNUM ? WORDNUM[t] : Number(t.replace(/,/g, '')); };
const cap = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
const isEdge = (t, i) => /[;()!?]/.test(t[i]) || (/[.,:]/.test(t[i]) && (i + 1 >= t.length || /\s/.test(t[i + 1])));
// the clause a fact stands in, verbatim: from the boundary before it (a full stop, a comma, a semicolon, a colon or a
// bracket) to the one after; the fact's own words when the clause runs long
function clauseOf(t, at, end) {
  let s = at, e = end;
  while (s > 0 && !isEdge(t, s - 1)) s--;
  while (e < t.length && !isEdge(t, e)) e++;
  let q = t.slice(s, e).trim().replace(/^(?:and|but|or|while|so)\s+/i, '');
  if (q.length > 96) q = t.slice(at, end).trim();
  return q;
}
// the client's offer as the brief names it ("Website for Saal 4, a 300-seat concert hall in ...": "300-seat concert hall")
function offerOf(t) {
  const m = /\b(?:website|site|page)\s+for\s+[^,]{1,40},\s+(?:a|an|our|the)\s+([^,.;:]+?)(?=\s+(?:in|with|for|that|from|on|at|which)\b|[,.;:]|$)/i.exec(t);
  return m ? m[1].trim() : '';
}
const clientHash = (name, brief) => crypto.createHash('sha1').update(String(name || brief || '').toLowerCase().trim()).digest('hex').slice(0, 8);

// ---------------------------------------------------------------- the facts
const STEP_VERBS = /^(?:(?:you|it|we|they|then)\s+)?(?:record|upload|transcribes?|tags?|connects?|sorts?|closes?|starts?|sends?|plans?|books?|installs?|adds?|picks?|chooses?|orders?|ships?|checks?|reviews?|deploys?|writes?|draws?|tests?|signs?|imports?|exports?|shares?|tracks?|scans?|pays?|files?|matches?|invoices?|measures?|sets?|shows?|builds?|packs?|delivers?)\b/i;
const MONTHS = /^(?:January|February|March|April|May|June|July|August|September|October|November|December|Spring|Summer|Autumn|Winter)$/;
function placesOf(t, client) {
  const skip = new Set(String(client || '').split(/\s+/).filter(Boolean));
  const seen = [];
  for (const m of t.matchAll(/\b(?:in|from|to|near|at)\s+(?:the\s+)?(\p{Lu}[\p{L}-]+(?:\s+\p{Lu}[\p{L}-]+)?)/gu)) {
    const p = m[1];
    if (MONTHS.test(p) || skip.has(p.split(/\s+/)[0]) || /^(?:PC|EU|Steam|OpenTelemetry|Mac)$/.test(p) || seen.some((x) => x.p === p)) continue;
    seen.push({ p, at: m.index, end: m.index + m[0].length });
  }
  return seen;
}
function stepsOf(t) {
  const out = [];
  for (const sent of t.matchAll(/[^.;:]+/g)) {
    const parts = [], s0 = sent.index;
    let i = 0;
    for (const m of sent[0].matchAll(/[^,]+/g)) for (const piece of m[0].split(/\s+and\s+(?=(?:you|it|we|then\s+)?[a-z]+\s)/)) if (piece.trim()) parts.push({ text: piece.trim(), at: s0 + m.index + m[0].indexOf(piece) });
    let run = [];
    for (const p of [...parts, { text: '' }]) {
      const ok = STEP_VERBS.test(p.text.replace(/^and\s+/i, ''));
      if (ok) run.push(p);
      if (!ok || !p.text) { if (run.length >= 3) out.push(run); run = []; }
      i++;
    }
  }
  return out;
}
export function factsOf(brief, { client = '' } = {}) {
  const t = String(brief || ''), lib = readMoves(), found = [];
  for (const [kind, list] of Object.entries(lib.facts)) for (const e of list) for (const m of t.matchAll(new RegExp(e.re, 'gi'))) {
    let w = e.w;
    const text = m[0].trim(), low = text.toLowerCase();
    if (kind === 'process' && e.sub === 'making' && /^(?:made|built)$/i.test(text)) continue;   // ("the built work": a word, no making)
    if (kind === 'cause' && e.sub === 'shows-where') w = /\b(?:slow|spends?|time|fails?|errors?|cause|breaks?|leaks?|waits?)\b/.test(low) ? 4 : 1.5;
    if (kind === 'comparison' && e.sub === 'speed') w = /\b(?:ships?|shipped|delivered|delivery|arrives?|out)\b/.test(low) ? 0.8 : /\b(?:understand|learn|read|see|know)\b/.test(low) ? 1.5 : /\b(?:close|plan|warm|set up|install|build|cook|ready|done|sort|book)\w*\b/.test(low) ? 2.5 : 2;
    if (kind === 'quantity') { const near = t.slice(Math.max(0, m.index - 24), m.index).toLowerCase(); if (/\b(?:lasts?|keeps?|for|up to|battery)\b/.test(near)) w += 0.5; if (/\bdb\b/.test(low) && /\bquiet/i.test(t)) w += 0.5; }
    if (kind === 'process' && e.sub === 'making' && /\bfrom\b/.test(low)) w += 0.5;
    found.push({ kind, sub: e.sub, w, text, at: m.index, end: m.index + m[0].length });
  }
  // (named places: three or more, the first the client's own town when there are four)
  const places = placesOf(t, client);
  if (places.length >= 3) {
    const stops = places.length >= 4 ? places.slice(1) : places;
    found.push({ kind: 'place', sub: 'places', w: Math.min(3.5, 2.5 + 0.5 * (stops.length - 3)), text: t.slice(stops[0].at, stops[stops.length - 1].end).trim(), at: stops[0].at, end: stops[stops.length - 1].end, values: stops.map((x) => x.p) });
  }
  // (a priced list of three or more: "Plates 38 euros, bowls 32, cups 24")
  for (const m of t.matchAll(/(?:[\p{L}][\p{L} '-]{1,40}?\s\d+(?:[.,]\d+)?(?:\s*(?:euros?|francs?|dollars?))?,\s*){2,}(?:and\s+)?[\p{L}][\p{L} '-]{1,40}?\s\d+(?:[.,]\d+)?\b/gu)) {
    const items = m[0].split(/,\s*(?:and\s+)?/).map((x) => x.replace(/\s\d.*$/, '').trim()).filter(Boolean);
    if (items.length >= 3) found.push({ kind: 'choice', sub: 'priced', w: 1.5, text: m[0].trim(), at: m.index, end: m.index + m[0].length, values: items });
  }
  // (steps in the brief's own order: "connect the bank, sort each receipt, close the month")
  for (const run of stepsOf(t)) {
    const at = run[0].at, last = run[run.length - 1], end = last.at + last.text.length;
    found.push({ kind: 'process', sub: 'steps', w: 2.5, text: t.slice(at, end), at, end, values: run.map((p) => p.text.replace(/^and\s+/i, '')) });
  }
  // one fact a span: of two that overlap in the same kind the heavier stays
  found.sort((a, b) => b.w - a.w || (b.end - b.at) - (a.end - a.at));
  const kept = [];
  for (const f of found) if (!kept.some((k) => k.kind === f.kind && f.at < k.end && k.at < f.end)) kept.push(f);
  return kept.sort((a, b) => a.at - b.at).map((f) => ({ ...f, quote: clauseOf(t, f.at, f.end) }));
}

// ---------------------------------------------------------------- the axis of each move
const hm = (min) => { const m = ((min % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
const DAYPART = { morning: 480, afternoon: 840, evening: 1140, night: 1320, overnight: 1320, dawn: 360, sunrise: 360, dusk: 1140, sunset: 1140 };
const MEAL = { breakfast: 450, brunch: 630, lunch: 750, dinner: 1170, supper: 1170, 'half board': 1170 };
const WORDHOUR = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, noon: 12 };
const label = (q, cut) => q.replace(cut, ' ').replace(/\s{2,}/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '').replace(/\s+(?:from|at|every|each|in the|by)$/i, '').trim();
function clockAxis(facts, t) {
  const pts = [], days = [], seasons = [];
  let stay = false, openAt = null;
  for (const f of facts) {
    if (f.sub === 'hour') {
      for (const m of f.text.matchAll(/\b(\d{1,2}):(\d\d)\b/g)) pts.push({ min: +m[1] * 60 + +m[2], value: m[0], assumed: false, quote: f.quote, from: new RegExp('\\b(?:from|opens? at)\\s+' + m[0]).test(f.quote) });
      const w = /\bfrom\s+(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon)\b(?!:)/i.exec(f.text);
      if (w) { const h = WORDHOUR[w[1].toLowerCase()] || +w[1]; pts.push({ min: h * 60, value: hm(h * 60), assumed: false, quote: f.quote, from: true, said: w[1] }); }
      const r = /\b(\d{1,2})\s*(?:to|-|–)\s*(\d{1,2})\b(?!:)/.exec(f.text);
      if (r && !/:/.test(f.text)) { pts.push({ min: +r[1] * 60, value: hm(+r[1] * 60), assumed: false, quote: f.quote }); pts.push({ min: +r[2] * 60, value: hm(+r[2] * 60), assumed: false, quote: f.quote }); }
      const ap = /\b(\d{1,2})\s*(am|pm|a\.m\.|p\.m\.)/i.exec(f.text);
      if (ap) { const h = (+ap[1] % 12) + (/^p/i.test(ap[2]) ? 12 : 0); pts.push({ min: h * 60, value: hm(h * 60), assumed: false, quote: f.quote, said: ap[0] }); }
    } else if (f.sub === 'daypart') {
      const k = (/(morning|afternoon|evening|night|overnight|dawn|sunrise|dusk|sunset|working day)/i.exec(f.text) || [])[1]?.toLowerCase();
      if (k === 'working day') { pts.push({ min: 540, value: '9:00', assumed: true, quote: f.quote }); pts.push({ min: 1050, value: '17:30', assumed: true, quote: f.quote }); }
      else if (k) pts.push({ min: DAYPART[k], value: hm(DAYPART[k]), assumed: true, quote: f.quote, said: k });
    } else if (f.sub === 'meal') {
      const k = f.text.toLowerCase(); pts.push({ min: MEAL[k] ?? 450, value: hm(MEAL[k] ?? 450), assumed: true, quote: f.quote, meal: true }); stay ||= /breakfast/.test(k);
    } else if (f.sub === 'stay') { stay = true; const was = pts.find((p) => p.arrive); if (!was) pts.push({ min: 900, value: '15:00', assumed: true, quote: f.quote, arrive: true }); else if (/\bstay\b/i.test(f.text)) was.quote = f.quote;
    } else if (f.sub === 'days') days.push(f);
    else if (f.sub === 'season') seasons.push(f);
  }
  // a stay's evening: what the brief keeps for it (the sauna, the bar), an hour of its own
  if (stay) for (const m of t.matchAll(/[^,.;]*\b(?:sauna|pool|bar|terrace|tea room|fireplace|spa|garden)\b[^,.;]*/gi)) {
    const q = clauseOf(t, m.index + m[0].length - m[0].trimStart().length, m.index + m[0].length);
    if (!pts.some((p) => p.quote === q) && pts.length < 5) pts.push({ min: 1080, value: '18:00', assumed: true, quote: q });
  }
  if (!pts.length && days.length) {
    const d = /(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?\s+(?:to|-|–|through)\s+(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i.exec(days[0].text);
    return d ? { unit: 'days', points: [{ value: d[1], quote: days[0].quote }, { value: d[2], quote: days[0].quote }] } : { unit: 'days', points: [{ value: 'the first night', assumed: true, quote: days[0].quote }, { value: 'the last', assumed: true, quote: days[0].quote }] };
  }
  if (!pts.length && seasons.length) return { unit: 'seasons', points: ['spring', 'summer', 'autumn', 'winter'].map((s) => ({ value: s, assumed: !new RegExp(s, 'i').test(t) && !/four seasons/i.test(t), quote: seasons[0].quote })) };
  if (!pts.length) return { unit: 'hours', points: [{ value: '8:00', assumed: true }, { value: '20:00', assumed: true }] };
  const key = (p) => (stay && p.min < 720 ? p.min + 1440 : p.min);
  const uniq = [];
  for (const p of pts.sort((a, b) => key(a) - key(b) || String(b.quote || '').length - String(a.quote || '').length)) if (!uniq.some((u) => u.min === p.min)) uniq.push(p);
  if (stay && uniq.length === 1) uniq.push({ min: 600, value: '10:00', assumed: true, end: true, morning: true });
  // an opening hour with nothing after it: the evening it opens runs on (Assumed)
  const last = uniq[uniq.length - 1];
  if (!stay && (uniq.length === 1 || last.from)) { const add = last.min >= 720 ? 180 : 300; uniq.push({ min: last.min + add, value: hm(last.min + add), assumed: true, end: true }); }
  if (days.length) for (const p of uniq) p.days = days[0].quote;
  return { unit: 'hours', points: uniq.slice(0, 5) };
}
const UNIT = (u) => { const t = u.toLowerCase(); return /^h|hour/.test(t) ? 'hours' : /square|m²|sq m/.test(t) ? 'm2' : /^km|kilomet/.test(t) ? 'km' : /mile/.test(t) ? 'miles' : /^db$/.test(t) ? 'dB' : /lit|^l$/.test(t) ? 'litres' : /^kg|tonne/.test(t) ? 'kg' : t; };
function restate(n, unit) {
  const f = (x, d = 0) => x.toLocaleString('en-GB', { maximumFractionDigits: d });
  if (unit === 'hours') return n >= 1000 ? f(n / (4 * 365)) + ' years of evenings (Assumed: four hours an evening)' : n >= 24 ? (n % 24 === 0 ? (n === 24 ? 'a day and a night' : f(n / 24) + ' days and nights') : f(n / 24, 1) + ' days') + ', from one breakfast on (Assumed)' : n >= 8 ? 'a working day (Assumed)' : f(n) + ' hours of an evening (Assumed)';
  if (unit === 'm2') return f(n / 261, 1) + ' tennis courts (Assumed: 261 m² a court)';
  if (unit === 'km') return f(n / 42.2, 1) + ' marathons (Assumed)';
  if (unit === 'miles') return f(n / 26.2, 1) + ' marathons (Assumed)';
  if (unit === 'dB') return n < 30 ? 'quieter than a whisper (Assumed: a whisper is 30 dB)' : 'as loud as a quiet office (Assumed: 40 to 50 dB)';
  if (unit === 'litres') return f(n / 0.33, 0) + ' glasses (Assumed: 0.33 l a glass)';
  return 'the figure in the reader\'s own units (Assumed)';
}
function quantityAxis(facts) {
  const f = facts.slice().sort((a, b) => b.w - a.w)[0];
  const m = /(\d{1,3}(?:[,.]\d{3})+|\d+(?:\.\d+)?)\s*([\p{L}²°]+(?:\s+met(?:re|er)s?)?)/u.exec(f.text) || [];
  const n = numOf(m[1]), unit = UNIT(m[2] || '');
  const said = (m[0] || f.text).trim();
  return { unit, figure: said, restated: restate(n, unit), points: [{ value: '0', assumed: true }, { value: said, quote: f.quote }] };
}
function trailAxis(facts) {
  const f = facts.find((x) => x.sub === 'shows-where') || facts[0];
  const across = /\b(?:across|in|between|through)\s+(?:your\s+|the\s+|its\s+)?([^.;]+)$/i.exec(f.text);
  let suspects = across ? across[1].split(/,\s*(?:and\s+|or\s+)?|\s+and\s+|\s+or\s+/).map((s) => s.trim()).filter((s) => s && s.split(/\s+/).length <= 3).slice(0, 4) : [];
  const assumed = suspects.length < 2;
  if (assumed) suspects = ['the services', 'the database', 'the queue'];
  const ci = Math.max(0, suspects.findIndex((s) => /queue|wait|lock/i.test(s)));
  const culprit = suspects.findIndex((s) => /queue|wait|lock/i.test(s)) >= 0 ? ci : suspects.length - 1;
  const figs = suspects.map((s, i) => i === culprit ? '1.42 s' : /data|sql|quer/i.test(s) ? '23 queries, 410 ms' : (180 + 160 * i) + ' ms');
  const total = suspects.reduce((t, s, i) => t + (i === culprit ? 1420 : /data|sql|quer/i.test(s) ? 410 : 180 + 160 * i), 0);
  const sing = (s) => s.replace(/(?<=\w)ies$/, 'y').replace(/(?<=[^s])s$/, '');
  return { unit: 'ms', suspects, culprit: suspects[culprit], assumedSuspects: assumed, figures: figs, total, points: [{ value: '0 ms', assumed: true }, { value: (total / 1000).toFixed(2) + ' s', assumed: true }], sing };
}
function conversionOf(facts, t, client) {
  const f = facts.filter((x) => ['turned', 'former', 'restored', 'renovation', 'old'].includes(x.sub)).sort((a, b) => b.w - a.w)[0];
  if (!f) return null;
  const txt = f.text.replace(/^(?:in|from)\s+/i, '');
  let from = '', to = '';
  let m;
  if ((m = /(?:(?:a|an|the)\s+)?(?:former\s+)?([a-z][\w-]*(?:\s+[a-z][\w-]*)*?)\s+(?:turned|converted)\s+(?:into\s+)?(?:a |an )?(.+)$/i.exec(txt))) { from = m[1].replace(/^(?:a|an|the)\s+/i, ''); to = m[2]; }
  else if ((m = /former\s+(.+)$/i.exec(txt))) { from = m[1]; to = offerOf(t) || client || 'what it is now'; }
  else if ((m = /(?:restored|renovated|converted|rebuilt)\s+(?:\d{4}s?\s+)?(.+)$/i.exec(txt))) { from = m[1]; to = offerOf(t) || client || 'what it is now'; }
  else if ((m = /old\s+(.+)$/i.exec(txt))) { from = 'the old ' + m[1]; const before = f.quote.split(/\s+(?:is\s+)?in\s+(?:the|an|our)\s+old\b/i)[0].replace(/^(?:the|a|an|our)\s+/i, '').trim(); to = before && before !== f.quote ? before : offerOf(t) || 'what it is now'; }
  else { from = (/(\w+)\s+(?:renovations?|conversions?)/i.exec(txt) || [])[1] || 'the building as found'; to = 'the same building, converted (Assumed)'; }
  const kept = (/\b(?:reused|kept|original|old)\s+(?:the\s+)?([a-z]+(?:\s+(?!and\b)[a-z]+)?)/i.exec(t) || [])[0] || '';
  return { fact: f, from: from.trim(), to: to.trim(), kept };
}
function buildAxis(facts, t, client) {
  const steps = facts.find((x) => x.sub === 'steps');
  if (steps?.values) return { unit: 'steps', points: steps.values.map((v) => ({ value: v, quote: steps.quote })) };
  const ft = facts.find((x) => x.sub === 'from-to');
  const making = facts.filter((x) => x.sub === 'making');
  const pts = [];
  // (the raw material as the brief names it; one making verb a stem, the fuller one; the finished thing the clause names)
  const raw = (/\bfrom\s+((?:a single|one|local|raw|reclaimed|recycled|wild|organic)\s+[\w-]+(?:\s+(?:and\s+)?(?!in\b|with\b|we\b|\w+ed\b)[\w-]+){0,3})/i.exec(t) || [])[1];
  const stem = (x) => x.text.toLowerCase().replace(/^hand-/, '').split(/\s+/)[0];
  const one = making.filter((x, i) => !making.some((y, j) => j !== i && stem(y) === stem(x) && (y.text.length > x.text.length || (y.text.length === x.text.length && j < i))));
  const thing = making[0] ? making[0].quote.split(/\s+(?:hand-woven|hand-thrown|woven|thrown|baked|machined|roasted|brewed|distilled|fermented|carved|forged|sewn|knitted|glazed|dyed|milled|made|built)\b/i)[0].trim() : '';
  if (ft) { const m = /from the first ([\w\s-]+?)\s+to\s+(.+)$/i.exec(ft.text); if (m) return { unit: 'steps', points: [{ value: 'the first ' + m[1], quote: ft.quote }, { value: 'the work between (Assumed)', assumed: true }, { value: m[2], quote: ft.quote }] }; }
  pts.push(raw ? { value: raw, quote: clauseOf(t, t.indexOf(raw), t.indexOf(raw) + raw.length) } : { value: 'the raw material (Assumed)', assumed: true });
  for (const x of one) pts.push({ value: x.text.replace(/\s+from\s+.*$/i, ''), quote: x.quote });
  if (pts.length < 3) pts.push({ value: 'finished: ' + (thing && thing.split(/\s+/).length <= 4 ? thing : 'the piece') + ' (Assumed)', assumed: true });
  return { unit: 'steps', points: pts.slice(0, 5) };
}
function choiceAxis(facts, t) {
  const o = facts.find((x) => x.sub === 'options'), p = facts.find((x) => x.sub === 'priced'), e = facts.find((x) => x.sub === 'either');
  let values = [], quote = '';
  const list = o && /\(([^)]+)\)/.exec(o.text);
  if (list) { values = list[1].split(/,\s*(?:and\s+|or\s+)?|\s+and\s+|\s+or\s+/).map((s) => s.trim()).filter(Boolean); quote = o.quote; }
  else if (p) { values = p.values; quote = p.quote; }
  else if (e) { values = e.text.split(/\s+or\s+/).map((s) => s.replace(/^(?:a|one)\s+/i, '').trim()); quote = e.quote; }
  else if (o) { const n = numOf((/^\w+/.exec(o.text) || [])[0]) || 3; const what = (/\s([a-z]+)\b/i.exec(o.text) || [])[1] || 'options'; values = Array.from({ length: Math.min(n, 6) }, (_, i) => what.replace(/(?<=[^s])s$/, '').replace(/ies$/, 'y') + ' ' + (i + 1) + ' (Assumed name)'); quote = o.quote; }
  const price = (/\b\d[\d,.]*\s*(?:euros?|francs?|dollars?)\b|(?:€|\$|CHF)\s?\d[\d,.]*/i.exec(t) || [])[0] || '';
  return { unit: 'options', price, points: values.slice(0, 6).map((v) => ({ value: v, quote, assumed: /Assumed/.test(v) })) };
}
const durOf = (s) => { const m = new RegExp('\\b(a|an|one|two|three|four|five|six|ten|fifteen|twenty|thirty|half an|\\d+(?:\\.\\d+)?)\\s*(hours?|minutes?|mins?|km|kilomet(?:re|er)s?|miles?|seconds?|afternoon|morning|days?|weeks?)\\b', 'i').exec(s); return m ? m[0] : ''; };
function raceAxis(facts, client) {
  const f = facts.slice().sort((a, b) => b.w - a.w)[0];
  const d = durOf(f.text);
  if (f.sub === 'distance') {
    const other = (/(?:of|from)\s+([A-Z][\w-]+)\s*$/.exec(f.text) || [])[1] || 'the city (Assumed)';
    const mins = /hour/i.test(d) ? 60 * (numOf(d.split(/\s+/)[0]) || 1) : /min/i.test(d) ? numOf(d.split(/\s+/)[0]) || 30 : 60;
    return { unit: 'two clocks', other, duration: d, points: [{ value: other + ' 9:00', assumed: true, quote: f.quote }, { value: (client || 'here') + ' ' + hm(540 + mins), assumed: true, quote: f.quote }] };
  }
  return { unit: 'two times', other: 'the usual way (Assumed)', duration: d, points: [{ value: 'the usual way: ' + (/minute|second/i.test(d) ? 'an hour' : /afternoon|morning|hour/i.test(d) ? 'a week' : 'twice as long') + ' (Assumed)', assumed: true }, { value: (client || 'with it') + ': ' + (d || 'the brief\'s time'), quote: f.quote }] };
}
function routeAxis(facts, t) {
  const p = facts.find((x) => x.sub === 'places');
  if (p) return { unit: 'stops', points: p.values.map((v) => { const m = new RegExp('([^,.;:]*?)\\s+(?:in|at|near)\\s+(?:the\\s+)?' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').exec(t); const what = m ? m[1].trim().replace(/^(?:and|a|an)\s+/i, '') : ''; return { value: v, what, quote: p.quote }; }) };
  const r = facts.filter((x) => x.sub === 'route');
  return { unit: 'stops', points: [{ value: 'the start (Assumed)', assumed: true, quote: r[0]?.quote }, { value: 'the way (Assumed)', assumed: true }, { value: 'the top (Assumed)', assumed: true }] };
}
function yearsAxis(facts) {
  const f = facts.slice().sort((a, b) => b.w - a.w)[0], now = String(new Date().getFullYear());
  const y = (/\b(1[89]\d\d|20\d\d)\b/.exec(f.text) || [])[1];
  const count = (/^(\w+)\s+(?:[\w-]+\s+){0,3}since\b/i.exec(f.text) || [])[1];
  if (y) return { unit: 'years', count: count || '', points: [{ value: y, quote: f.quote }, { value: now, assumed: true }] };
  const d = (/\b(1[89]\d0)s\b/.exec(f.text) || [])[1];
  if (d) return { unit: 'years', points: [{ value: 'the ' + d + 's', quote: f.quote }, { value: now, assumed: true }] };
  return { unit: 'years', points: [{ value: f.text, quote: f.quote }, { value: now, assumed: true }] };
}
const axisText = (ax) => ax.points.map((p) => p.value + (p.assumed && !/Assumed/.test(p.value) ? ' (Assumed)' : '')).join(' → ');

// ---------------------------------------------------------------- the form
// the readout's form (clean-10a item 1; r26 Kalkhof's race as two progress bars on a farm guesthouse, "dashboard UI on a
// farm site", and its week of seven "Open" tiles): on a page that is not software the readout is type, the figures in
// the display face at the statement size with a line of words, one thin rule at most (data-mv-form="type", the
// pieces' default); a software page, or a tech page whose brief hands over the product's UI, keeps the product's own
// instrument (data-mv-form="ui")
const hasOf = (has) => new Set((Array.isArray(has) ? has : String(has || '').split(',')).map((x) => String(x).trim().split(':')[0]).filter(Boolean));
export const formOf = (page = '', has = '') => (page === 'software' || (page === 'tech' && hasOf(has).has('ui')) ? 'ui' : 'type');
export const FORM_WORDS = { pair: 'in its wipe form (data-mv-form="pair": the two frames of one subject, one framing, the new wiped over the old)', type: 'in its type form (data-mv-form="type": the figures in the display face at the statement size, each with its line of words, one thin rule at most)', ui: 'in its ui form (data-mv-form="ui": the product\'s own instrument in its window)' };

// ---------------------------------------------------------------- the sketch
// a drawing in hand (clean-10a item 2; r26 Feld's "first sketch" was crude rectangles traced from the stand-in
// photograph): the client's drawings or sketches named as theirs or supplied in the brief, or --has drawing (or sketch;
// a library drawing of the right kind, a real one the builder found, is planned the same way). Without one
// sketch-to-building is never dealt: the conversion goes to before-after on two photographs of one subject, else the
// brief's next fact
const DRAWING_NOUN = String.raw`(?:drawings?|sketch(?:es|book)?|plans?|elevations?)`;
const DRAWING_SUPPLIED = new RegExp(String.raw`\b(?:suppl(?:y|ies|ied)|provid(?:e|es|ed)|attach(?:ed|es)?|sends?|sent|shar(?:e|es|ed)|hands? over|handed over|we have|we've kept|they have|their(?: own)?|our(?: own)?|client'?s|original|archived?|scans? of)\b[^.;]{0,24}\b${DRAWING_NOUN}\b|\b${DRAWING_NOUN}\b[^.;]{0,24}\b(?:supplied|provided|attached|in hand|we have|we kept|scanned|from the archive)\b`, 'i');
export const drawingInHand = (brief = '', has = '') => { const h = hasOf(has); return h.has('drawing') || h.has('drawings') || h.has('sketch') || DRAWING_SUPPLIED.test(String(brief || '')); };

// ---------------------------------------------------------------- the pair
// a before-after wipes only between two frames of one subject (clean-11a item 3; r27 Feld's wipe ran between two
// different brick breweries, Toppila in Oulu and the Engelhardt brewery in Halle, as stand-ins for one in Linz: "the same
// tower twice under stacked Then/Now chips, reads broken", "two near-identical brewery shots, hard seam"): the client's
// two frames (named in the brief as theirs, or --has pair) or two library frames of the same building, one source, one
// landmark name and one viewpoint, found with photos.mjs pair "<the building>" and planned with --has pair. Without a
// pair the move takes its type form: "Then: <the old>. Now: <the new>." as two lines beside one photograph, no wipe, no chips
const PAIR_SUPPLIED = /\b(?:before and after|then and now|old and new|historic|archive|archival|old)\s+(?:photo(?:graph)?s|pictures|shots|images)\b[^.;]{0,40}\b(?:supplied|provided|attached|in hand|we have|we kept|of (?:it|the building))\b|\b(?:our|their|the client'?s)\s+(?:own\s+)?(?:before and after|then and now)\s+(?:photo(?:graph)?s|pictures|shots)\b/i;
export const pairInHand = (brief = '', has = '') => { const h = hasOf(has); return h.has('pair') || h.has('then-now') || PAIR_SUPPLIED.test(String(brief || '')); };

// ---------------------------------------------------------------- the deal
export function scoreMoves(facts, page = '') {
  const lib = readMoves();
  return lib.moves.filter((m) => m.fact).map((m) => {
    const mine = facts.filter((f) => f.kind === m.fact && m.uses.includes(f.sub));
    if (!mine.length || (m.needs && !mine.some((f) => m.needs.includes(f.sub)))) return { id: m.id, score: 0, facts: [] };
    const ws = mine.map((f) => f.w).sort((a, b) => b - a);
    return { id: m.id, score: +(ws.reduce((t, w, i) => t + w / 2 ** i, 0) * ((m.kinds || {})[page] || 1)).toFixed(3), facts: mine };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
}
// the recent deals' move entries: "<move>|<client>|<axis>" (ids and figures only, never the client's words)
export const moveKey = (move, client, brief) => [move.id, clientHash(client, brief), (move.axis?.points || []).map((p) => String(p.value).replace(/[^\d:.,]/g, '')).filter(Boolean).join('>') || move.axis?.unit || ''].join('|');
export function dealMove({ brief = '', page = '', client = '', recent = [], facts = null, has = '' } = {}) {
  const t = String(brief || '');
  const all = facts || factsOf(t, { client });
  let ranked = scoreMoves(all, page);
  const lib = readMoves();
  // (no drawing in hand: a sketch is never traced from a photograph, so sketch-to-building leaves the ranking; its
  // conversion, when the brief has one, is before-after's on two photographs of one subject)
  const noSketch = !drawingInHand(t, has) && ranked.some((r) => r.id === 'sketch-to-building');
  if (noSketch) ranked = ranked.filter((r) => r.id !== 'sketch-to-building');
  const me = clientHash(client, t);
  // two briefs, two moves (clean-9a item 5): the last move dealt on this machine to another client's page
  const last = [...recent].reverse().map((r) => String(r).split('|')).find((r) => r[0]);
  const taken = last && last[1] !== me ? last[0] : null;
  let pick = ranked[0], why = ranked[0] ? 'its strongest fact' : 'no fact of the brief fits a move';
  if (pick && taken === pick.id && ranked[1]) { why = 'its next fact: ' + pick.id + ' was dealt to the last page of another client this round'; pick = ranked[1]; }
  const entry = lib.moves.find((m) => m.id === (pick ? pick.id : 'range-opened'));
  const used = pick ? pick.facts.slice().sort((a, b) => b.w - a.w) : [];
  const quotes = [...new Set(used.map((f) => f.quote))].slice(0, 3);
  // (before-after: the wipe with a pair in hand, else its type form whatever the page; clean-11a item 3)
  const paired = entry.id === 'before-after' ? pairInHand(t, has) : null;
  const form = paired === null ? formOf(page, has) : paired ? 'pair' : 'type', words = form === 'type' && entry.typeForm ? entry.typeForm : {};
  const move = { id: entry.id, fact: entry.fact, why, score: pick ? pick.score : 0, quotes, line: words.line || entry.line, readout: words.readout || entry.readout, form };
  if (paired === false) move.pair = 'no pair in hand (two frames of one building, one source, one landmark name, one viewpoint), so no wipe: the two states as two lines beside one photograph of it now. photos.mjs pair "<the building and its town>" looks for two library frames of it; with two frames the client hands over, or a pair it finds, plan again with --has pair';
  if (noSketch) move.sketch = 'no drawing in hand, so no sketch-to-building (a sketch is never traced from a photograph): ' + (entry.id === 'before-after' ? (paired ? 'before-after on two photographs of one subject' : 'before-after in its type form, as no pair of one subject is in hand (two photographs of one subject make the wipe)') : 'the brief\'s next fact');
  const conv = ['before-after', 'sketch-to-building'].includes(entry.id) ? conversionOf(used, t, client) : null;
  let ax = null, beats = [];
  if (entry.id === 'clock') {
    ax = clockAxis(used, t);
    beats = ax.points.map((p) => p.value + ' ' + (p.morning ? '(Assumed: the morning after)' : p.end ? '(Assumed: the hour the evening fills)' : p.arrive ? 'arrival, the keys (Assumed)' : p.meal || (p.assumed && !p.said) ? p.quote || '' : label(p.quote || '', new RegExp('\\b(?:every|each|in the|by|at|from|this)?\\s*' + (p.said || p.value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i')) || p.quote || ''));
    quotes.splice(0, quotes.length, ...new Set(ax.points.map((p) => p.quote).filter(Boolean)));
    const race = all.find((f) => f.kind === 'comparison' && f.sub === 'distance');
    if (race) { move.opens = { id: 'race', quote: race.quote }; beats.unshift('the way there: "' + race.quote + '"'); if (!quotes.includes(race.quote)) quotes.push(race.quote); }
  } else if (entry.id === 'dial') {
    const f = used.slice().sort((a, b) => b.w - a.w)[0];
    const n = numOf((/^(\w+)\s+(?:speeds|settings|levels|modes|strengths|intensities)/i.exec(f.text) || [])[1]);
    const what = (/\b(CO2|humidity|temperature|noise|air quality|pressure|heart rate)\b/i.exec(f.text) || [])[1];
    const R = { co2: ['450 ppm', '1,000 ppm', '1,400 ppm'], humidity: ['30%', '50%', '70%'], temperature: ['18 °C', '21 °C', '24 °C'], noise: ['35 dB', '55 dB', '75 dB'] };
    const fl = /\bfrom\s+(\w+)\s+to\s+(\w+)/i.exec(f.text);
    ax = n > 1 ? { unit: 'level', points: Array.from({ length: Math.min(n, 5) }, (_, i) => ({ value: (/(speed|setting|level|mode)/i.exec(f.text) || ['', 'level'])[1].toLowerCase() + ' ' + (i + 1), quote: f.quote })) }
      : what ? { unit: what, points: (R[what.toLowerCase()] || ['low', 'mid', 'high']).map((v) => ({ value: v, assumed: true, quote: f.quote })) }
      : fl ? { unit: 'level', points: [{ value: fl[1], quote: f.quote }, { value: fl[2], quote: f.quote }] }
      : { unit: 'level', points: ['Full', 'Half', 'Low'].map((v) => ({ value: v, assumed: true, quote: f.quote })) };
    beats = ax.points.map((p, i) => p.value + (i === 0 ? ': "' + f.quote + '"' : ''));
  } else if (entry.id === 'converter') {
    ax = quantityAxis(used);
    beats = [ax.figure, ax.figure + ' is ' + ax.restated, form === 'type' && words.last ? words.last : 'set your own: a slider for the reader\'s figure recomputes the line'];
  } else if (entry.id === 'trail') {
    ax = trailAxis(used);
    beats = [...ax.suspects.map((s, i) => cap(s) + ': ' + ax.figures[i] + ' (Assumed)'), 'the culprit line: the time went to the ' + ax.sing(ax.culprit) + (ax.assumedSuspects ? ' (Assumed)' : '')];
  } else if (conv && entry.id === 'before-after') {
    ax = { unit: 'states', points: [{ value: conv.from, quote: conv.fact.quote }, { value: conv.to, quote: conv.fact.quote, assumed: /Assumed/.test(conv.to) }] };
    beats = paired === false ? ['Then: ' + conv.from + '. Now: ' + conv.to + '. (two lines beside one photograph of it now)', conv.kept ? cap(conv.kept) + ' (kept)' : 'what was kept (Assumed)', 'what is new (Assumed)']
      : [cap(conv.from) + ' (a photograph of it then)', conv.kept ? cap(conv.kept) + ' (kept)' : 'what was kept (Assumed)', 'what is new (Assumed)', 'Now ' + conv.to + ' (a photograph of it now, one framing)'];
  } else if (entry.id === 'sketch-to-building') {
    const sk = used.find((f) => f.sub === 'sketch');
    const people = (/\bwith the (?:people|users|readers|children|teachers|neighbours) who [^,.;]+/i.exec(t) || [])[0];
    const to = conv ? conv.to : offerOf(t) || 'the building';
    ax = { unit: 'states', points: [{ value: 'the first sketch', quote: sk.quote }, { value: to + (conv ? ' (the ' + conv.from + ')' : ''), quote: conv ? conv.fact.quote : '', assumed: !conv && !offerOf(t) }] };
    if (conv && !quotes.includes(conv.fact.quote)) quotes.unshift(conv.fact.quote);
    beats = ['the first sketch' + (conv ? ' of the ' + conv.from : ''), people ? '"' + people + '"' : 'drawn with the people who use it (Assumed)', conv ? 'built: ' + (conv.kept || 'what was kept') + ', the new inside' : 'built (Assumed)', cap(to) + ' in use'];
  } else if (entry.id === 'build') {
    ax = buildAxis(used, t, client);
    beats = ax.points.map((p, i) => (i + 1) + ' ' + p.value);
  } else if (entry.id === 'choice') {
    ax = choiceAxis(used, t);
    beats = [...ax.points.map((p) => p.value), 'yours' + (ax.price ? ', ' + ax.price : '') + ': the pick goes into the order'];
  } else if (entry.id === 'race') {
    ax = raceAxis(used, client);
    beats = [...ax.points.map((p) => p.value), 'the difference as the label: ' + (ax.duration || 'the brief\'s time')];
  } else if (entry.id === 'route') {
    ax = routeAxis(used, t);
    beats = ax.points.map((p) => p.value + (p.what ? ': ' + p.what : ''));
  } else if (entry.id === 'push-inside') {
    const f = used[0];
    const inside = (/\b(room|rooms|house|hall|studio|kitchen|workshop|space|interior|barn)\b/i.exec(f.text) || [])[1] || 'the inside';
    ax = { unit: 'depth', points: [{ value: 'outside: ' + (offerOf(t) || 'the street') + ' (Assumed)', assumed: true }, { value: 'inside: the ' + inside, quote: f.quote }] };
    beats = ['the headline over the outside', 'the push through the door', 'inside: the ' + inside + '\'s own heading'];
  } else if (entry.id === 'years') {
    ax = yearsAxis(used);
    beats = [ax.points[0].value, (ax.count ? cap(ax.count) + ', ' : '') + ax.points[1].value];
  } else {
    ax = { unit: 'items', points: [] };
    beats = ['each named item of the brief with one fact; one grows to the stage'];
  }
  const end = (p) => (p ? p.value + (p.assumed && !/Assumed/.test(p.value) ? ' (Assumed)' : '') : '');
  move.axis = { unit: ax.unit, text: ax.points.length ? axisText(ax) : 'none: the named items', from: end(ax.points[0]), to: end(ax.points[ax.points.length - 1]), points: ax.points.map((p) => ({ value: String(p.value), ...(p.assumed ? { assumed: true } : {}), ...(p.quote ? { quote: p.quote } : {}) })) };
  if (ax.suspects) Object.assign(move.axis, { suspects: ax.suspects, culprit: ax.culprit });
  if (ax.restated) move.axis.restated = ax.restated;
  move.beats = beats.filter(Boolean).slice(0, 6);
  move.quotes = [...new Set(quotes)].slice(0, 3);
  const nx = ranked.find((r) => r.id !== move.id);
  if (nx) move.next = { id: nx.id, quote: nx.facts.slice().sort((a, b) => b.w - a.w)[0].quote };
  move.facts = all.map((f) => f.kind + ': "' + f.quote + '"').slice(0, 12);
  move.terms = termsOf(used.map((f) => f.text));
  return move;
}
// the words that name a move's fact (its facts' own words: "brewery", "sketch", "18:00", "afternoon", "dimmable"), and
// how many of them a text (a section row, a Signature line) names
const STOP = new Set('the a an and or of to in on for with from by at as is are be it its this that your our you we they their every each first former turned made open opens from one two three four five six seven eight nine ten eleven twelve hour hours across into over under about after before just new now own very can will has have'.split(' '));
const stemW = (w) => w.length > 4 ? w.replace(/(?:ies)$/, 'y').replace(/(?:es|s)$/, '') : w;
export const termsOf = (texts) => [...new Set(texts.join(' ').toLowerCase().replace(/[‘’']/g, '').split(/[^\p{L}\p{N}:]+/u).filter((w) => (w.length >= 4 || /^\d{1,2}:\d\d$/.test(w)) && !STOP.has(w)).map(stemW))];
export function namesMove(move, text) {
  if (!move?.terms?.length) return 0;
  const words = new Set(String(text || '').toLowerCase().replace(/[‘’']/g, '').split(/[^\p{L}\p{N}:]+/u).map(stemW));
  return move.terms.filter((t) => words.has(t)).length;
}

// ---------------------------------------------------------------- the carriers
export function readPieces(file = path.join(skill, 'assets', 'moves', 'index.json')) {
  try { const x = JSON.parse(fs.readFileSync(file, 'utf8')); return (Array.isArray(x) ? x : x.pieces || x.moves || []).filter((p) => p && p.id && Array.isArray(p.carries)); } catch { return []; }   // (no kit of moves yet: none)
}
export function carriersOf(id, { architectures = null, pieces = null } = {}) {
  const lib = readMoves(), m = lib.moves.find((x) => x.id === id);
  let archs = architectures;
  if (!archs) try { archs = JSON.parse(fs.readFileSync(path.join(skill, 'assets', 'architecture', 'index.json'), 'utf8')); } catch { archs = []; }
  const kind = m?.fact ? FACT_KINDS[m.fact] : FACT_KINDS.none;
  return {
    architectures: archs.filter((a) => (a.carries || []).includes(id)).map((a) => a.id),
    pieces: (pieces || readPieces()).filter((p) => p && Array.isArray(p.carries) && p.carries.includes(id)),
    scenes: kind ? kind.scenes.slice() : [],
  };
}

// ---------------------------------------------------------------- the plan's lines
// carrier: { kind: 'architecture' | 'scene' | 'piece' | 'own', id, file, row }
// (the form is named for a move whose piece has two, moves.json typeForm: race, converter, years, route)
const formed = (move) => (move && move.form && readMoves().moves.find((m) => m.id === move.id)?.typeForm ? move.form : '');
export function carrierWords(c, form = '') {
  if (!c) return 'your own held stage';
  const own = form === 'type' ? readMoves().moves.find((m) => m.typeForm?.words && (c.file || c.id || '').replace(/\.html$/, '') === m.id)?.typeForm.words : '';
  const f = form && (c.kind === 'piece' || c.kind === 'own') ? ' ' + (own || FORM_WORDS[form]) : '';
  return c.kind === 'architecture' ? 'the architecture ' + c.id + ' (its line below)' : c.kind === 'scene' ? 'the scene ' + c.id + ' (the scene line)' : c.kind === 'kit' ? 'the kit section ' + c.id + ' (the big moment line)' : c.kind === 'piece' ? 'the piece <skill>/assets/moves/' + (c.file || c.id) + f : 'your own held stage' + (c.row ? ' on ' + c.row : '') + f;
}
export function moveLines(move, { carrier = null, row = '' } = {}) {
  if (!move) return [];
  const q = move.quotes.map((x) => '"' + x + '"').join(' and ');
  const out = [move.id + (q ? ' on ' + q : ' (no fact of the brief fits a move)') + ': ' + move.line + (row ? ', on ' + row : '') + ' · axis ' + move.axis.text + ' · readout: ' + move.readout + ', marked data-readout · beats: ' + move.beats.join(' · ') + ' · built with ' + carrierWords(carrier, formed(move))];
  if (move.id !== 'range-opened') out.push('Turn line in copy.md: Turn: #<row> | ' + move.fact + ' | <what changes> | axis: ' + move.axis.from + ' → ' + move.axis.to + ' (each end the brief\'s own or marked Assumed; copy-lint FAILs one that is neither). The page shows the readout at every beat and no hour words on an axis that is no time of day (story-check)');
  if (move.opens) out.push('opened by the race: "' + move.opens.quote + '" is the first beat, the way there, before the first hour');
  if (move.next) out.push('next: ' + move.next.id + ' on "' + move.next.quote + '" (the fact the brief takes when its first move was just dealt to another client\'s page)');
  if (/next fact/.test(move.why)) out.push('why: ' + move.why);
  if (move.pair) out.push(move.pair);
  if (move.sketch) out.push(move.sketch + '. A drawing the client hands over, or a real library drawing of the right kind, is planned with --has drawing');
  return out;
}

// the short plan's line: the move, its quotes, axis, readout, beats and what builds it (the long form adds the Turn
// line, the next fact and the opener)
// (it stands for the turn line there: where = the turn's row, or what to do when no row holds it; with an architecture
// carrying it, the architecture line gives the form)
export function shortMove(move, where = '') {
  if (!move) return '';
  const q = move.quotes.map((x) => '"' + x + '"').join(', ');
  const c = move.carrier || {};
  return move.id + (q ? ' on ' + q : '') + (where ? ', ' + where : '') + ': ' + (c.kind === 'architecture' ? 'built in the architecture ' + c.id : move.line + ', built with ' + carrierWords(c, formed(move))) + ' · axis ' + move.axis.text + ' · readout (data-readout): ' + move.readout.replace(/, on screen\b.*$/, '') + ' · beats: ' + move.beats.map((b) => b.replace(/\(Assumed: [^)]*\)/, '(Assumed)')).join(' · ') + (move.made ? ' · ' + move.made : '');
}

// ---------------------------------------------------------------- the command
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), cmd = argv[0];
  const opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : argv[i + 1]; };
  const brief = opt('brief', ''), json = argv.includes('--json');
  if (cmd === 'facts') {
    const f = factsOf(brief, { client: opt('name', '') });
    if (json) console.log(JSON.stringify(f, null, 1)); else for (const x of f) console.log(x.kind.padEnd(11) + (x.sub + ' ' + x.w).padEnd(16) + '"' + x.quote + '"');
  } else if (cmd === 'deal') {
    const m = dealMove({ brief, page: opt('page', ''), client: opt('name', '') });
    if (json) console.log(JSON.stringify({ move: m, carriers: carriersOf(m.id), ranked: scoreMoves(factsOf(brief, { client: opt('name', '') }), opt('page', '')).map((r) => r.id + ' ' + r.score) }, null, 1));
    else moveLines(m).forEach((l, i) => console.log(i ? '       ' + l : 'move   ' + l));
  } else { console.error('usage: node scripts/move-deal.mjs facts --brief "<words>" | deal --brief "<words>" --page <kind> [--name <client>]'); process.exit(2); }
}

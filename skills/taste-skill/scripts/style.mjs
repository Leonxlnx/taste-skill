#!/usr/bin/env node
/*
  Offline. Node 22+. Public English or German facts. No shell syntax.
    node "<skill>/scripts/style.mjs" portfolio "Alpine essays" --media photo
    Add --from auto --start --type.
  product | site | portfolio | place | software (marketing) | dashboard (tool)
  --media photo|work|film|ui|model|data|type    --single one subject
  --pool 2–100 choices, never with --single or on dashboards   --all   --json   --count 1–8   --at low-left
  --invent only for open products, neutral software demos or requested studies

  With --from auto or --from id,id,...
  --start HTML + CSS under .taste-skill/start
  --story under .taste-skill/story   --views N pictures including lead
  --pace calm|normal|showcase|still   whole-page direction with --story
  --chapter reel|prints|drift|track|transfer|album|drawer|arc|intertitle|dial|field|passage|planes|register|frieze|cutaway|off
  --surface canopy|window|beam|pool|ridge|crossing|shore|off   --gsap uses existing globals
  --scene auto|pairing|arch|mapfold|curtain|expand|panes|loupe|halftone|fold|cut|wall|ripple|off with --story.
  --type Latin fonts unless --media type (supplied)
  --display same|wide|condensed|stacked|poster|rounded|contrast|geometric|serif
    Public pages. Request serif explicitly. Stack two short lines.

  With --start --type and Chrome or Edge
  --title "Heading" or --words labels.json. Edit proof.html. Compare with --sheet.
    {"title":"Drei Zimmer","brand":"Haus August","lang":"de",
     "context":"In Bad Aussee.","menu":["Anreise"],"action":"Anfragen"}
  --image hill.jpg 1–24 photos or works. Keep --embed previews private (up to four).
  software --media ui --image screen.webp --embed [--image phone.webp]
    window,showcase,instrument,viewport,measure
  --kinetic RRGGBB,RRGGBB,RRGGBB paper, text, accent. No image.
    Optional --from playbill,broadside,register,specimen,manifest
  --light RRGGBB,RRGGBB 2–6 colors, paper first. Alone or with UI.
    Alone use instrument,track,window,viewport,showcase,afterimage,spectrum.

  --seed 0–4294967295 skips history. Replay inputs, flags, ID and position.
  --fresh or TASTE_SKILL_RECENT=off skips history in temp or TASTE_SKILL_TMP.
*/
import './lib/help.mjs';
import { randomInt } from 'node:crypto';
import { existsSync, realpathSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { intent, prepare } from './direct.mjs';
import { timeHints } from './lib/timed-work.mjs';
import { hash } from './lib/style-random.mjs';
import { editionFor } from './lib/series.mjs';
import { weightBand, font as bundled } from './lib/style-type.mjs';
import { buttonFit, buttonNames } from './lib/button-fit.mjs';
import { lettering, displays, withDisplay } from './lib/lettering.mjs';
import { styles, index, menus, positions, canPlace, guide, lane } from './lib/style-catalogue.mjs';
import { colorChoices, roles } from './lib/paint-roles.mjs';
import { relevance } from './lib/style-offer.mjs';
import { detailDraw } from './lib/finish-note.mjs';
import { shots } from './lib/art-brief.mjs';
import { withHistory } from './lib/style-history.mjs';
import { siteFrames, scene } from './lib/frame-sites.mjs';
import { deskFrames } from './lib/frame-desk.mjs';

const key = (seed, label) => hash(seed + '/' + label);
const random = () => randomInt(2 ** 32);
const fontId = item => item.type?.folder.split('/').at(-1);
const valid = ({ id, font, weight, display, button, position, lead, paint, bin, art }, group) => {
  const row = index.get(id);
  return row && lane(row.kinds[0]) === group &&
    (!position || (typeof position === 'string' && canPlace(row) && Object.hasOwn(positions, position))) &&
    (lead === undefined || (group === 'sites' && Number.isInteger(lead) && lead > 0 && lead <= 100)) &&
    (bin === undefined || (lead && Number.isInteger(bin) && bin >= 1 && bin <= 251)) &&
    (paint === undefined || (group === 'sites' && typeof paint === 'string' && Object.hasOwn(roles, paint))) &&
    (display === undefined || (group === 'sites' && font && displays.includes(display))) &&
    (art === undefined || (group === 'sites' && Number.isInteger(art) && art >= 0 && art < 64)) &&
    (button === undefined || buttonNames.includes(button)) &&
    (weight === undefined || [1,2,3].includes(weight)) &&
    (!font || (typeof font === 'string' && !!bundled('assets/fonts/' + font)));
};
const recent = (items, n, field) => new Set(n ? items.slice(-n).map(field) : []);
const byId = row => row.id;
const shape = item => index.get(item.id).shape;
const family = item => index.get(item.id).family;
const menu = item => item.position ? positions[item.position][1] : index.get(item.id).nav;
const move = item => index.get(item.id).motion;

// Compare phone reading order without captions, actions and repeated spans.
const covers = Object.keys(positions).map(p => [p, scene(p, 'horizon')]);
const actions = new Set([...Object.entries(siteFrames), ...Object.entries(deskFrames), ...covers]
  .filter(([, frame])=>frame.wide[1].includes('A') || frame.narrow[1].includes('A')).map(([id])=>id));
const narrow = new Map([...Object.entries(siteFrames), ...covers].map(([id, frame]) => {
  const rows = frame.narrow[1].replace(/[.CA]/g, '').replace(/([TNWS])\1+/g, '$1');
  return [id, rows.split('/').filter(Boolean).join('/')];
}));
// The order of scope and commands matters for a task, so keep both.
for (const [id, desk] of Object.entries(deskFrames)) narrow.set(id, desk.narrow[1]);
const phone = row => narrow.get(row.position || row.id) || row.id;

// Draw the shape first, then one of its treatments.
function ordered(rows, seed, score, group = byId) {
  const draws = new Map();
  function draw(label) {
    if (!draws.has(label)) draws.set(label, key(seed, label));
    return draws.get(label);
  }
  return rows.map(row => ({ row, rank: score(row) + draw(group(row)) / 2 ** 32 }))
    .sort((a, b) => b.rank - a.rank || draw(b.row.id) - draw(a.row.id) ||
      a.row.id.localeCompare(b.row.id)).map(x => x.row);
}

// Check subject details like gaze against the actual image.
export function compatible(task, { media, single = false } = {}) {
  return styles.filter(row => row.kinds.includes(task.kind) &&
    (!row.media || row.media.includes(media || 'none')) && !(single && row.multiple) &&
    (!row.tasks || (task.cues.length && row.tasks.includes(task.id))));
}

// Mix matches with alternatives. Draw independently of list order.
function propose(pool, task, options, history, seed, facts) {
  if (options.all) return { shown: pool };
  const {named,score:scores,matches,desk}=relevance(pool,facts,task,options.media);
  const seen = recent(history, 10, byId);
  const old = recent(history, 4, shape);
  const selected = [], families = new Set(), shapes = new Set();
  const phones = new Set(), menus = new Set(), moves = new Set();
  const size = Math.min(12, pool.length);
  for (let i = 0; i < size; i++) {
    // Favor different grids, reading orders, menus and motion first.
    // Shuffle the whole menu, including the editable starting set.
    const mix = i < 5, range = mix && !desk ? 11 : 5;
    const ranks = new Map();
    let best = -Infinity;
    for (const r of pool) {
      if (selected.includes(r)) continue;
      const score = (named.has(r) && i < 3 ? 128 : 0)
        + (mix ? scores.get(r) : i < 7 && matches(r) ? 4 : 0)
        - (seen.has(r.id) ? 32 : 0) - (old.has(r.shape) ? 2 : 0)
        - (shapes.has(r.shape) ? (mix ? 28 : 8) : 0) - (families.has(r.family) ? 2 : 0)
        - (phones.has(phone(r)) ? (mix ? 18 : 2) : 0)
        - (mix && menus.has(r.nav) ? 4 : 0) - (mix && moves.has(r.motion) ? 5 : 0);
      best = Math.max(best, score);
      if (score > best - range) ranks.set(r, score);
    }
    const choices = [...ranks.keys()].filter(r => ranks.get(r) > best - range);
    // Once a public layout clears the bar, let close alternatives win too.
    const scale = mix && !desk ? 33 : range;
    const [item] = ordered(choices, seed + '/offer/' + i, r => ranks.get(r) / scale, shape);
    selected.push(item);
    families.add(item.family);
    shapes.add(item.shape);
    phones.add(phone(item));
    menus.add(item.nav);
    moves.add(item.motion);
  }
  const shown = ordered(selected, seed + '/show', () => 0);
  const five = selected.slice(0, 5);
  return { shown, mix: shown.filter(r => five.includes(r)).map(byId), selected };
}

// Choose an unused ID first. On a short list prefer the least recent of the last four.
function recency(history) {
  const tail = history.slice(-4).map(byId);
  const seen = recent(history, 10, byId);
  return row => (tail.lastIndexOf(row.id) + 1) * 64 + (seen.has(row.id) ? 32 : 0);
}

function priority(pool, history, seed) {
  const cost = recency(history);
  const shapes = recent(history, 4, shape);
  const phones = recent(history, 4, phone);
  const families = recent(history, 4, family);
  const menus = recent(history, 4, menu);
  const moves = recent(history, 4, move);
  return ordered(pool, seed + '/pick', r =>
    -cost(r) -
    (shapes.has(r.shape) ? 16 : 0) - (phones.has(phone(r)) ? 8 : 0) -
    (families.has(r.family) ? 3 : 0) - (menus.has(r.nav) ? 3 : 0) - (moves.has(r.motion) ? 1 : 0), shape);
}

function placements(row, requested, history, batch, seed, required) {
  if (!canPlace(row)) return row;
  if (requested) return { ...row, position: requested };
  const used = new Set(batch.map(x => x.position));
  const last = recent(history.filter(x => x.position), 6, x => x.position);
  const nav = recent(history, 4, menu);
  const phones = recent(history, 4, phone);
  // A full list may force several styles with the same wide shape later.
  for (const other of required) phones.add(phone(other));
  const pool = Object.keys(positions).filter(id => !used.has(id)).map(id => ({ id }));
  return ordered(pool, seed + '/position', p =>
    -(last.has(p.id) ? 4 : 0) - (phones.has(phone(p)) ? 2 : 0) - (nav.has(positions[p.id][1]) ? 1 : 0))
    .map(p => ({ ...row, position: p.id }));
}

// Try pairs in draw order. Reserve a phone order for every remaining wide shape if possible.
function pair(order, history, batch, left) {
  const cost = recency(history);
  const first = cost(order[0]);
  const used = new Set(batch.map(phone));
  const groups = new Map(), choices = new Set();
  for (const row of order) {
    const small = phone(row);
    if (used.has(small)) continue;
    if (!groups.has(row.shape)) groups.set(row.shape, new Set());
    groups.get(row.shape).add(small);
    choices.add(small);
  }
  const goal = Math.min(left, groups.size, choices.size);
  let result = order[0], best = 0;
  for (const row of order) {
    const reserved = phone(row);
    if (used.has(reserved) || cost(row) > first) continue;
    const occupied = new Map();
    function fit(wide, visited) {
      for (const small of groups.get(wide)) {
        if (small === reserved || visited.has(small)) continue;
        visited.add(small);
        if (!occupied.has(small) || fit(occupied.get(small), visited)) {
          occupied.set(small, wide);
          return true;
        }
      }
      return false;
    }
    for (const wide of groups.keys()) {
      if (occupied.size + 1 >= goal) break;
      if (wide !== row.shape) fit(wide, new Set());
    }
    if (occupied.size + 1 > best) {
      result = row;
      best = occupied.size + 1;
      if (best === goal) break;
    }
  }
  return result;
}

// For an open identity, suggest one construction. A supplied identity always wins.
// The two independent digits refer only to these fixed sets, never user content.
const namesForPrint = [
  'set it upright in the reading face',
  'modify a single letter to echo the work',
  'fit the words tightly on two lines if long enough',
  'draw the initial from the main silhouette',
  ...['arch','loop','block --upright','stamp'].map(c=>'try sign.mjs --cut '+c)
];
const drawing = seed => key(seed,'art') % 64;

// Replay the effective seed without history to keep artwork and type in sync.
function subject(kind, plan, options, history, seed, initial, row, batch, choose) {
  const dense = kind === 'dashboard' || ['data','ui'].includes(options.media);
  const costOfDetail = options.details?.rate(history);
  const recentSites = recent(history, 4, entry => entry.edition);
  const fonts = recent(history, dense ? 2 : 3, x => x.font);
  const weights = recent(history, 2, x => x.weight);
  const headlines = options.letters?.(row);
  const lastFaces = recent(history, 4, x => x.display);
  const controls = actions.has(row.position || row.id) ? options.buttons(row) : [];
  const lastControls = controls.length && recent(history.filter(x=>x.button), Math.min(4,new Set(controls).size-1), x=>x.button);
  // Reserve known positions inside a batch, even for files of similar size.
  const used = options.pool && recent(batch, options.pool - 1, x => x.lead);
  const leads = options.pool ? recent(history, Math.min(4, options.pool - 1), x => x.lead) : new Set();
  // Buckets survive reordering and renaming. Fall back to order on a tie.
  const bins = options.bins;
  const last = history.slice(-4).map(h=>h.bin);
  const ranks = bins?.map(bin=>last.lastIndexOf(bin));
  const first = ranks ? Math.min(...ranks) : -1;
  const ordinal = !bins || new Set(bins).size < bins.length;
  const colors = colorChoices(row,options.tonal?'work':options.media);
  const recentPaint = recent(history, Math.min(4, Math.max(0,colors.length-1)), x => x.paint);
  // Some photo pools cannot avoid both an ordinal and a size repeat.
  // Stop as soon as the best possible cost for this pool is reached.
  const light=options.lightForm;
  const forms=light && batch.map(b=>light(b.id,b.seed));
  const identity = !!headlines?.length && !headlines.includes('contrast') && !headlines.includes('serif');
  const shot = !options.media && !options.invent && !options.lightForm && ['site','place','product'].includes(kind) &&
    ['spectrum','sampler','feature','afterimage','showcase','broadside','cutout','pairing','light','tabletop','stage'].includes(row.id);
  const old = history.filter(r => r.art !== undefined);
  const marks = recent(old,4,r=>r.art % 8), angles = recent(old,4,r=>r.art >> 3);
  const costs = [0];
  for (let lead = 1; lead <= options.pool; lead++)
    costs.push((used.has(lead) ? 32 : 0) +
      (ranks && ranks[lead-1]>first ? 16 : 0) +
      (ordinal && leads.has(lead) ? 8 : 0));
  const minimum = options.pool ? Math.min(...costs.slice(1)) : 0;
  const ties = choose && [], cap = 14;
  let best, paint, display, button, penalty = Infinity;
  // For a return visit, reserve alternatives for the body as well as
  // the opening. Stop early once there are enough clean choices.
  let limit = (identity || shot) && old.length >= 2 ? 3072 : colors.length > 1 ? 1024 : 256;
  if (choose && costOfDetail) limit *= 3;
  for (let i = 0; i < limit; i++) {
    const trySeed = i ? key(seed, 'font/' + i) : seed;
    const role = colors.length ? colors[key(trySeed,'paint') % colors.length] : undefined;
    const candidate = headlines?.length ? headlines[key(trySeed,'display') % headlines.length] : null;
    const control = controls.length ? controls[key(trySeed,'button') % controls.length] : undefined;
    const art = identity || shot ? drawing(trySeed) : 0;
    const cost = (costOfDetail ? costOfDetail(trySeed) : 0) +
      (options.edition && recentSites.has(options.edition(trySeed)) ? 10 : 0) +
      (identity && marks.has(art % 8) ? 1.125 : 0) +
      (shot && angles.has(art >> 3) ? .875 : 0) +
      (light && forms.includes(light(row.id,trySeed)) ? 12 : 0) +
      // Prefer a new color role to a fresh weight on the same font.
      (colors.length > 1 && recentPaint.has(role) ? 3 : 0) +
      (headlines?.length > 1 && candidate && lastFaces.has(candidate) ? .75 : 0) +
      (control && lastControls.has(control) ? 1 : 0);
    const full = !ties || ties.length === cap;
    if (cost + minimum > penalty || (full && cost + minimum === penalty)) continue;
    const task = !i && initial ? initial : plan.trial(trySeed);
    const band = weightBand(task.type);
    const repeated = costs[task.lead || 0] +
      (task.type && fonts.has(fontId(task)) ? 4 : 0) +
      (band && weights.has(band) ? 2 : 0) + cost;
    if (repeated < penalty) {
      if (ties) ties.length = 0;
      best = trySeed; paint = role; display = candidate; button = control; penalty = repeated;
    }
    if (ties && repeated === penalty && ties.length < cap) ties.push([trySeed,role,candidate,control]);
    if (penalty === minimum) {
      if (!ties || ties.length === cap) break;
      if (!costOfDetail || ties.length >= 9) limit = Math.min(limit, i + (costOfDetail ? 257 : 513));
    }
  }
  if (ties?.length > 1) [best,paint,display,button] = choose(ties);
  const chosen = best === seed && initial ? initial : plan.draw(best);
  const art = identity || shot ? drawing(best) : undefined;
  return { ...chosen, art, identity:identity && namesForPrint[art % 8], shot:shot && shots[art >> 3],
    ...(display && { type: withDisplay(chosen.type, display) }), seed: best, paint, button };
}

// An unsupported visual guess is fine for a sketch. It must not turn a
// generic site into an exhibition or a report in the story editor.
const taskId = task => task.kind === 'site' && !task.cues.length ? 'friction' : task.id;

function assemble(task, row, position) {
  const { id, family, shape, motion, turn, phone } = row;
  const work=task.workload&&({
    distribution:'Hold the unassigned queue in place. Compare current and proposed loads for each person beside it.',
    roster:'Give each person a row on one time or capacity scale. Preview new work against existing commitments.',
    inline:'Expand the selected row across the queue. Compare possible owners in place.',
    handover:'Start with work awaiting an owner. Move a draft into the receiving column. Keep the original place until confirmed.',
    agenda:'Run the day down a time column. Put the newly affected jobs together under their deadline.',
    'ledger-room':'Make the main table one row per owner, current and proposed loads side by side. Expand to see the jobs.',
    switchboard:'Switch between open work and people at full width. Keep the same selection visible in both.'
  })[id];
  const opening=work||row.opening;
  const nav = position ? positions[position][1] : row.nav;
  const light = id === 'spectrum' && position;
  return {
    id, family, shape, nav, motion, guide: guide(row),
    ...(position && { position, placement: positions[position][0] }), navigation: menus[nav],
    ...(light && { gradient: { at:light, seed:task.seed } }),
    opening, turn, phone, seed: task.seed, kind: task.kind, task: taskId(task),
    ...(task.cues.length || task.kind === 'dashboard' ? { aim: task.idea, test: task.test } : {}),
    ...(task.link?.text && { link: task.link.text }), ...(task.lead && { lead: task.lead }),
    ...(task.button && { button: task.button }), ...(task.paint && { paint: task.paint }), ...(task.type && { type: task.type }), ...(task.prompt && { prompt: task.prompt }),
    ...(task.identity && { identity:task.identity }), ...(task.shot && { shot:task.shot }),
    ...(task.material && { material: task.material })
  };
}

// Tie the art direction to one thing a visitor could actually try.
// The existing detail index is replayable and already rotates on return.
// These are prompts for an unspecified example, never product facts.
const exampleSubjects={
  print:[
    'a night train timetable. Test wide station names at pocket size',
    'a dance programme. Move the same title from poster to ticket',
    'a field guide. Fit a long species name beside one close-up',
    'a poetry reading. Keep a difficult line intact at two sizes',
    'film titles. Match a single opening credit to the full cast',
    'a museum catalogue. Take a wall title down to a caption'
  ],
  listen:[
    'two phrases that almost line up. Let the listener close the gap',
    'a late entrance. Show where the second part joins the first',
    'a quiet detail inside a dense passage. Let it play alone',
    'one repeated phrase. Make the last pass sound different',
    'a strong downbeat. Let its accents set the spacing',
    'a short rest. Compare the sound on either side'
  ],
  review:[
    'a tight crop and its wider shot. Preserve the subject',
    'two near-identical frames. Set the changed detail at actual size',
    'a marked area. Carry its position into the revision',
    'one undecided selection. Return to it from the shortlist',
    'a pair that must stay together in the final selection',
    'a new edit of an approved frame. Keep the earlier choice visible'
  ],
  show:[
    'a short gap between acts. Fit it to the real schedule',
    'the same work at two different times. Keep the chosen time',
    'one performer. Trace their work from the programme to a seat',
    'a first visit. Start with the work and end at the right door',
    'a late arrival. Show what remains on the programme',
    'the start of the evening. Bring its key image into the booking'
  ],
  request:[
    'a missing title. Keep its exact location in the result',
    'a second request that changes just one field',
    'a batch with one exception. Inspect only that item',
    'a tiny answer inside a long response. Isolate its source',
    'one record in two formats. Match their fields',
    'an input with accented names. Check the returned text'
  ],
  table:[
    'one order as served. Let its proportions guide the menu',
    'two sizes shown at the same scale',
    'one item at the counter. Show the inside in a close view',
    'a real ingredient. Locate it again in the finished order',
    'the smallest thing on the menu at its actual serving size',
    'a favourite in its usual setting. Show the whole table'
  ],
  work:[
    'what someone sees from across the room, then within reach',
    'a finished detail matched to the decision that shaped it',
    'what stays fixed across two editions or applications',
    'the part people touch most and how it holds up in use',
    'one piece seen by its maker and by its audience',
    'an awkward constraint. Show where the solution sits'
  ],
  visit:[
    'the view from the entrance. Follow a landmark inside',
    'the same spot in two different lights',
    'the quietest space and its position in the whole place',
    'the last stretch of a real visit in reverse',
    'a detail at eye level. Reveal its surroundings',
    'the moment of arrival. Pair it with a practical choice'
  ],
  object:[
    'the surface that meets the hand. Show the grip in use',
    'the smallest moving joint. Reveal the range it allows',
    'one object at two distances. Keep scale legible',
    'the reverse side. Use a hidden detail to explain the front',
    'an edge where two materials meet. Match it to a choice',
    'a single item in a familiar space. Show exactly how it fits'
  ],
  tool:[
    'a project midway through. Resume it and finish one change',
    'an awkward input. Carry it through to a clean result',
    'two versions. Show what the second kept from the first',
    'one unusually large job. Work on a small part in place',
    'a changed setting. Follow its effect into the output',
    'a real result in use. Work back to the action that made it'
  ],
  page:[
    'two close alternatives. Show the smallest decisive difference',
    'a real object the visitor takes away',
    'a first attempt. Show what changes after one decision',
    'a specific moment the visitor can recognise immediately',
    'one constraint that shapes the result',
    'a familiar task at an unfamiliar scale'
  ]
};

function exampleFor(detail) {
  const [subject,n]=detail.id.split('-');
  const prompt=exampleSubjects[subject]?.[n-1];
  return prompt && 'If the example is open, try '+prompt+'. Use evidence or label a concept.';
}

export function style(kind, facts, options = {}) {
  const { count = 1, all = false, from, at, single = false, fresh = false, media, invent, type, pool } = options;
  const seed = options.seed === undefined ? random() : options.seed;
  const bins = options.bins;
  if (bins !== undefined && (!Array.isArray(bins) || bins.length!==pool || pool>24 ||
      !['work','photo'].includes(media) || Array.from(bins).some(n=>!Number.isInteger(n)||n<1||n>251)))
    throw Error('Check the local picture choices.');
  const input = { media, invent, type, pool, bins, lightForm:options.lightForm, headline:!!options.story,
    tonal:options.story&&!['dashboard','software'].includes(kind)&&!options.lightForm&&!options.image&&!options.kinetic&&!invent&&options.scene!=='off' };
  const plan = prepare(kind, facts, { ...input, seed });
  const brief = plan.draw();
  const raw = facts;
  facts = intent(facts);
  if (options.story && from !== undefined) {
    input.details = detailDraw(kind, raw, facts, options);
    input.edition = editionFor(kind,options);
  }
  input.letters = lettering(kind, facts, options);
  input.buttons = buttonFit(kind, facts, options.action);
  if (![single, all, fresh].every(x => typeof x === 'boolean')) throw Error('Use --single, --all and --fresh as flags.');
  if (single && (!media || pool || invent)) throw Error('Use --single with --media for one subject. Drop --pool and --invent.');
  if (!Number.isInteger(count) || count < 1 || count > 8) throw Error('Use a count from 1 to 8.');
  const list = compatible(brief, { media, single:single||from==='auto'&&options.views===1 });
  if (!list.length) throw Error('Check kind and media.');
  const pick = from !== undefined;
  if (!pick && (options.count !== undefined || at !== undefined)) throw Error('Give the vetted set with --from first.');
  if (pick && all) throw Error('Use --all to browse or --from to draw.');
  const auto = from === 'auto';
  const ids = typeof from === 'string' && !auto ? from.split(',').map(s => s.trim()) : [];
  const explicit = ids.map(id => index.get(id));
  if (pick && !auto && (!ids.length || new Set(ids).size < ids.length || explicit.some(row => !list.includes(row))))
    throw Error('Choose distinct IDs from --all.');
  const fixed = explicit.length === 1 && canPlace(explicit[0]);
  if (pick && count > (auto ? list : explicit).length && !fixed) throw Error('Use one ID per draw or one scene.');
  if (at !== undefined && (!fixed || count !== 1 || typeof at !== 'string' || !Object.hasOwn(positions, at)))
    throw Error('Use --at with one full scene and a position from ' + Object.keys(positions).join(', ') + '.');

  return withHistory({ enabled: options.seed === undefined && !fresh, write: pick, valid }, saved => {
    const history = saved[lane(kind)];
    if (!pick) {
      const { shown, mix } = propose(list, brief, options, history, seed, facts);
      // Label drafts are often written before the second command. Give one angle
      // now. Never rewrite a supplied line or turn the angle into a claim.
      const copy=mix && kind==='product' && [
        'a choice the maker makes',
        'one choice and where it appears',
        'what visitors can try and keep',
        'what changes with the size',
        'who uses it and where it comes from'
      ][key(seed,'copy')%5];
      return {
        kind, task: taskId(brief), total: list.length, ...(copy && {copy}), ...(mix && { mix }),
        options: shown.map(({ id, family, hint, multiple }) => ({ id, family, hint, ...(multiple && { multiple }) }))
      };
    }
    const rows = auto ? propose(list, brief, options, history, seed, facts).selected.slice(0, Math.max(5,count)) : explicit;
    const picks = [];
    for (let i = 0; i < count; i++) {
      const nonce = i ? key(seed, 'draw/' + i) : seed;
      const choices = auto && !i ? rows.slice(0,5) : rows;
      const available = choices.filter(r => !picks.some(p => r.id === p.id));
      const other = available.filter(r => !picks.some(p => r.shape === p.shape));
      const ranked = fixed ? rows : priority(other.length ? other : available, history, nonce);
      // Keep the first draw identical to a single draw with the same seed.
      const required = i && count === rows.length ? available : [];
      const order = (i ? ranked : [ranked[0]])
        .flatMap(row => placements(row, at, history, picks, nonce, required));
      const row = !i || fixed ? order[0] : pair(order, history, picks, count - i);
      const { position } = row;
      const page = options.judge?.(row.id,taskId(brief),history);
      const task = subject(kind, plan, input, history, nonce, i ? null : brief, row, picks, page?.choose);
      const item = assemble(task, row, position);
      const finish = input.details?.pick(task.seed);
      if (finish) {
        item.detail = finish.detail;
        const prompt=exampleFor(item.detail);
        if(prompt)item.example=prompt;
        if(prompt&&item.detail.id.startsWith('print-')&&
           /(?:typeface|type (?:foundr|famil)|variable font|schrift(?:art|familie|gießerei))/iu.test(facts)) {
          const fits=['archivo encode-sans','anybody geologica','noto-serif-display roboto-serif',
            'bodoni-moda playfair','geologica recursive','archivo roboto-serif'];
          const set=fits[+item.detail.id.slice(6)-1];
          if(set)item.face=set.split(' ')[key(task.seed,'specimen')%2];
        }
      }
      if (plan.timed) timeHints(item,plan.timed,media);
      if (task.cues[0] === 'deployment' && (!media || ['ui', 'data'].includes(media))) item.turn = task.study;
      // A requested configurable sample is distinct from a price, specification, default or stock fact.
      // Keep choices out of history and derive them solely from the replayable effective seed.
      if (type && !pool && !media && !invent && !options.lightForm && ['site','product','software'].includes(kind) &&
          /\b(custom(?!er)|personali[sz]|konfigur|configur|colou?rs\b|farb|gestalt)/i.test(facts)) {
        const d=key(task.seed,'demo'), a=d%5;
        item.demo=[a+1,(a+1+(d>>8&3))%5+1,10+(d>>>10)%81];
      }
      picks.push(item);
      history.push({ id:row.id, position, edition:input.edition?.(task.seed), page:page?.record(task.seed), button:task.button, paint:task.paint, art:task.art, d:finish?.d,
        ...(task.lead && { lead:task.lead, bin:bins?.[task.lead-1] }),
        ...(task.type && { font:fontId(task), weight:weightBand(task.type), display:task.type.display?.role }) });
      if (history.length > 10) history.shift();
    }
    return { picks };
  });
}

export function printStyles(result) {
  if (result.options) return [
    ...result.options.map(r => r.id + '   ' + r.hint + (r.multiple ? ' (several works)' : '')),
    ...(result.copy?['For new copy, explain '+result.copy+' if the brief says so.']:[]),
    result.mix ? 'Try --from '+result.mix.join(',')+' --start. Drop only conflicts. Keep about five.' :
      'Keep about five fits. Use --from id,id,... --start'
  ].join('\n');
  return result.picks.map(p => [
    p.guide + '   --from ' + p.id + ' --seed ' + p.seed + (p.position ? ' --at ' + p.position : ''),
    p.example,
    p.face && 'Only for an open type demo without a supplied face, try node face.mjs '+p.face+' online. Test proof.html. Keep the real name and OFL.txt.',
    p.story && p.story.folder + '/sequence.txt. ' + p.story.cue,
    p.start && p.start.folder + '/opening.html and opening.css. ' + p.start.cue,
    (p.lead ? 'Lead with choice ' + p.lead + '. ' : '') + (p.aim || ''),
    p.opening, p.placement, p.navigation, p.story?.through??p.turn, 'On a phone, ' + p.phone[0].toLowerCase() + p.phone.slice(1),
    p.link, p.prompt || p.material,
    p.detail?.cue,
    p.detail?.color && 'If unbranded, start with ' + p.detail.color.paper + ' paper, ' +
      p.detail.color.ink + ' ink and ' + p.detail.color.mark + ' for the active state.' +
      (p.start ? ' See .ts-tone.' : '') + ' ' + p.detail.art,
    p.demo && 'Without defaults, try option '+p.demo[0]+' then '+p.demo[1]+' (wrap), '+p.demo[2]+'% on a range. Skip conflicts.',
    p.shot && 'If you control the view, '+p.shot[0].toLowerCase()+p.shot.slice(1),
    p.identity && 'For a new wordmark, '+p.identity+'.',
    p.gradient && 'Run gradient.mjs with your comma-separated hex colors and --at '+p.gradient.at+' --seed '+p.gradient.seed+'. Check both crops.',
    p.story ? p.story.ground : p.paint && (p.palette ? 'Colors in opening.css. ' : '') + roles[p.paint],
    p.type?.display ? (p.start ? 'Link font.css. Keep OFL.txt. '+(p.type.display.role==='stacked'?'Use .title and .line. ':'Use .ts-title. ') : 'Add --start for font files. ') + p.type.note :
    p.type && (p.start ? p.type.family + '. Link font.css. Keep OFL.txt. Use .ts-title (' +
      p.type.title + ', ' + (p.type.tracking ? p.type.tracking+'em' : 'native spacing') + '). Menu ' + p.type.menu + ', native spacing.' :
      p.type.family + ' in ' + p.type.folder + '. ' + p.type.note),
    p.test
  ].filter(Boolean).join('\n')).join('\n\n');
}

if (import.meta.main ?? (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))) {
  try {
    const flags = ['all', 'fresh', 'single', 'type', 'invent', 'json', 'start', 'story', 'gsap', 'embed', 'sheet'];
    const strings = ['display', 'media', 'from', 'seed', 'count', 'at', 'pool', 'views', 'title', 'words', 'light', 'kinetic', 'scene', 'chapter', 'surface', 'pace'];
    const { values, positionals } = parseArgs({
      allowPositionals: true, options: {
        image: { type:'string', multiple:true },
        ...Object.fromEntries([...flags, ...strings].map(k => [k, { type: flags.includes(k) ? 'boolean' : 'string' }]))
      }
    });
    if (positionals.length !== 2) throw Error('Run style.mjs <kind> "<short factual summary>". See --help.');
    for (const k of ['seed', 'count', 'pool', 'views']) if (values[k] !== undefined) {
      if (!/^\d+$/.test(values[k])) throw Error('Use an integer for --' + k + '.');
      values[k] = Number(values[k]);
    }
    if ((values.start||values.story) && values.from===undefined && !values.kinetic) throw Error('Use --from with --start or --story.');
    if (values.pace !== undefined) {
      if (!values.story || !['calm','normal','showcase','still'].includes(values.pace))
        throw Error('Use --pace calm, normal, showcase or still with --story.');
      if (['calm','still'].includes(values.pace)) {
        if (['chapter','surface','scene'].some(k=>values[k]&&!['off','auto'].includes(values[k])))
          throw Error('Drop the explicit animation or change --pace.');
        values.scene='off';
      }
    }
    const story = (values.story || ['chapter','surface','scene','views','gsap'].some(k=>values[k]!==undefined)) &&
      (await import('./lib/page-draw.mjs')).pageDraw(...positionals,values);
    const sheet=values.sheet && (await import('./lib/sheet-source.mjs')).sheet(values);
    let refine, title, action, art, lang;
    const ui=values.image && values.media==='ui' && positionals[0]==='software';
    if (!ui && values.light!==undefined) {
      const { lighting, formats } = await import('./lib/light-source.mjs');
      if(values.from==='auto')values.from=Object.keys(formats).filter(id=>index.get(id).kinds.includes(positionals[0])).join(',');
      art=lighting(values,positionals[0],intent(positionals[1]));
    }
    if (values.title !== undefined || values.words !== undefined) {
      if (!values.start || (!values.type && values.media !== 'type') || (values.title !== undefined && values.words !== undefined))
        throw Error('Use either --title or --words with --start --type.');
      const { readWords, proofStarts } = await import('./lib/words-source.mjs');
      const words = readWords(values.words,values.title);
      title = words.title;
      action = words.action;
      lang = words.lang;
      refine = (p,f,tab,images,photos) => proofStarts(p,f,words,tab,images,photos,sheet?.take);
    }
    if (values.embed && !(values.image && refine)) throw Error('Use --embed with --image and --title or --words.');
    if (values.kinetic!==undefined) {
      art=(await import('./lib/kinetic.mjs')).kinetic(values,positionals[0],title);
    } else if (ui) {
      art=(await import('./lib/screen.mjs')).screens(values,lang);
    } else if (values.image) {
      if (positionals[0]==='dashboard') throw Error('On dashboards keep --media. Skip --image and --pool.');
      if (!values.start || !['work','photo'].includes(values.media) ||
          values.image.length>24 || (values.pool !== undefined && values.pool!==values.image.length))
        throw Error('Use --start --media photo or work and 1–24 --image files. Skip --pool.');
      const { picture } = await import('./lib/style-picture.mjs');
      const files = values.image.map(picture);
      if (new Set(files.map(item=>item.file)).size!==files.length) throw Error('Use distinct pictures.');
      if (files.length > 1) {
        values.pool = files.length;
        values.bins = files.map(item=>item.bin);
      }
    }
    const result = style(...positionals, { ...values, title, action, lightForm:art?.pick, judge:story?.judge });
    const stories = story && result.picks.map(story.options);
    function assemble(files) {
      result.picks.forEach((p,i)=>{
        if (files) p.start=files[i];
        if (stories) p.story=story.build(p.kind,p.id,{...stories[i],paint:p.paint,palette:p.palette,tone:p.detail?.color,pace:values.pace});
        if (p.story?.motif) delete p.shot;
      });
    }
    if (values.start) {
      const { startFrames } = await import('./lib/frame-engine.mjs');
      async function start(tab,read) {
        let images, photos;
        if (values.image && !ui) {
          const { paintDraws } = await import('./lib/paint-source.mjs');
          images = await paintDraws(result.picks,values.image,tab,read);
          if (values.embed) {
            const { proofPhotos } = await import('./lib/style-picture.mjs');
            photos = proofPhotos(result.picks,images,values.image,read);
            // Extra files enter a motion preview only with both opt-ins.
            if (values.scene && stories) for (const [i,s] of stories.entries()) {
              if (s.scene&&values.image.length>=({wall:3,cut:2,pairing:2}[s.scene]||1))
                s.stills=await photos(result.picks[i],null,['cut','wall','curtain','pairing'].includes(s.scene)?4:1);
            }
          }
          result.picks.forEach((p,i)=>{ p.palette = images[i].palette; });
        }
        const files = await startFrames(result.picks,refine && (async (p,f)=>{
          if (art) await art.draw(p,f,tab,read);
          await refine(p,f,tab,images,photos);
        }),art?.layout,images);
        assemble(files);
        if (sheet) result.sheet = await sheet.save(tab,result.picks);
      }
      if (refine || values.image) {
        const { pictureLab } = await import('./lib/style-picture.mjs');
        await pictureLab(start);
      } else await start();
    } else if (stories) assemble();
    console.log(values.json ? JSON.stringify(result) : printStyles(result));
  } catch (error) {
    console.error(error.code?.startsWith('ERR_PARSE_ARGS') ? 'Check style.mjs --help for supported flags.' : error.message);
    process.exitCode = 1;
  }
}

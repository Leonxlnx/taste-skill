#!/usr/bin/env node
/*
  Node 22+, offline. Run from the project. Give brief facts in English or
  German. Omit private text and shell syntax.
    node <skill>/scripts/style.mjs portfolio "Alpine photo essays" --media photo
  Repeat with about five suitable IDs. Order does not affect the draw.
    node <skill>/scripts/style.mjs portfolio "Alpine photo essays" --media photo --from salon,horizon,proofs,library,cameo --start --type

  Choose site, product, portfolio, place, software (marketing) or dashboard (tool).
  --media photo|work|film|ui|model|data|type for supplied material
  --single for one available work
  --pool 2–100 possible leads in source order, outside dashboards
  --invent only for an open product, neutral software demo or requested graphic study
  --all lists every compatible approach
  --from id,id,... draws from one or more suitable IDs
  --start with --from writes .taste-skill/start/<id>/opening.html and opening.css
  --type chooses Latin text and headline fonts. Omit with --media type.
  --display with --type on public pages is for explicit requests only.
    same, wide, condensed, poster, rounded or serif. Leave it out to draw.
    The draw uses the subject, layout and title. It never adds a serif.

  With Chrome or Edge available, add these to --start
  --title "Public heading" with --type fits 15 widths. Edit in proof.html.
  --words labels.json instead of --title for a label set. Only title is required.
    {"title":"Leni Auer","lang":"de","context":"Fotografin in Innsbruck",
     "menu":["Arbeit","Kontakt"],"action":"Bilder ansehen"}
    One optional title break. Connect the menu and action. With --media type
    the proof uses system type. Check again with your font.
  --image hill.jpg samples colors for --start --media photo or work outside
    dashboards. Repeat for 1–24 trusted stills in source order. With --words
    or --title, check contrast over full photos at 20 sizes.
  --embed with --image and --words or --title keeps up to four re-encoded
    photos in proof.html. Keep this file private. Off by default.

  --story with --from writes a sequence and transition in .taste-skill/story/<id>/
  --gsap with --story uses existing project globals
  --count 1–8 distinct picks on request. For one full scene, try multiple
    positions or pin one with --at low-left.
  --seed 0–4294967295 skips history. Replay with the same brief, flags, ID and position.
  --fresh or TASTE_SKILL_RECENT=off skips local memory. Otherwise keep up to ten
    style, position, lead, file size bucket, color role, font, weight and headline IDs
    per list in system temp or TASTE_SKILL_TMP. --json gives structured output.
*/
import './lib/help.mjs';
import { randomInt } from 'node:crypto';
import { existsSync, realpathSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { prepare } from './direct.mjs';
import { hash } from './lib/style-random.mjs';
import { weightBand, font as bundled } from './lib/style-type.mjs';
import { lettering, displays, withDisplay } from './lib/lettering.mjs';
import { styles, index, menus, positions, canPlace, guide, lane } from './lib/style-catalogue.mjs';
import { colorChoices, roles } from './lib/paint-roles.mjs';
import { withHistory } from './lib/style-history.mjs';
import { siteFrames, scene } from './lib/frame-sites.mjs';
import { deskFrames } from './lib/frame-desk.mjs';

const key = (seed, label) => hash(seed + '/' + label);
const random = () => randomInt(2 ** 32);
const fontId = item => item.type?.folder.split('/').at(-1);
const valid = ({ id, font, weight, display, position, lead, paint, bin }, group) => {
  const row = index.get(id);
  return row && lane(row.kinds[0]) === group &&
    (!position || (typeof position === 'string' && canPlace(row) && Object.hasOwn(positions, position))) &&
    (lead === undefined || (group === 'sites' && Number.isInteger(lead) && lead > 0 && lead <= 100)) &&
    (bin === undefined || (lead && Number.isInteger(bin) && bin >= 1 && bin <= 251)) &&
    (paint === undefined || (group === 'sites' && typeof paint === 'string' && Object.hasOwn(roles, paint))) &&
    (display === undefined || (group === 'sites' && font && displays.includes(display))) &&
    (weight === undefined || [1,2,3].includes(weight)) &&
    (!font || (typeof font === 'string' && !!bundled('assets/fonts/' + font)));
};
const recent = (items, n, field) => new Set(items.slice(-n).map(field));
const byId = row => row.id;
const shape = item => index.get(item.id).shape;
const family = item => index.get(item.id).family;
const menu = item => item.position ? positions[item.position][1] : index.get(item.id).nav;
const move = item => index.get(item.id).motion;

// Remove caption and action cells, then collapse spans. Two desktop grids
// can both reduce to a menu, name and hero, in that order, on phones.
const covers = Object.keys(positions).map(p => [p, scene(p, 'horizon')]);
const narrow = new Map([...Object.entries(siteFrames), ...covers].map(([id, frame]) => {
  const rows = frame.narrow[1].replace(/[.CA]/g, '').replace(/([TNWS])\1+/g, '$1');
  return [id, rows.split('/').filter(Boolean).join('/')];
}));
// The order of scope and commands matters for a task, so keep both.
for (const [id, desk] of Object.entries(deskFrames)) narrow.set(id, desk.narrow[1]);
const phone = row => narrow.get(row.position || row.id) || row.id;

// Give each composition a single chance even if it has several treatments.
// On a tie within that shape the actual IDs get a separate draw.
function ordered(rows, seed, score, group = byId) {
  return rows.map(row => ({ row, rank: score(row) + key(seed, group(row)) / 2 ** 32 }))
    .sort((a, b) => b.rank - a.rank || key(seed, b.row.id) - key(seed, a.row.id) ||
      a.row.id.localeCompare(b.row.id)).map(x => x.row);
}

// The brief fixes the task. Material removes impossible cases. Human or model
// judgment still decides whether, for example, a portrait actually has a gaze.
export function compatible(task, { media, single = false } = {}) {
  return styles.filter(row => row.kinds.includes(task.kind) &&
    (!row.media || row.media.includes(media || 'none')) && !(single && row.multiple) &&
    (!row.tasks || (task.cues.length && row.tasks.includes(task.id))));
}

// An explicit visual request should be among the choices. Leave ordinary
// subject words (light, script, field, etc.) alone. Filter media and tasks
// before this bonus. The final draw and the printed order stay independent.
const names={
  foldout:/\b(fold ?outs?|concertina|accordion (?:book|print)|facing pages|leporellos?|faltbuch|faltblatt|faltbogen)\b/,
  proofs:/\b(contact sheet|kontaktbogen)\b/,diptych:/\b(diptych|diptychon)\b/,
  panorama:/\b(panorama|panoramic|panoramabild)\b/,
  exploded:/\b(exploded view|explosionszeichnung)\b/,
  sampler:/\b(swatch(?:es)?|farbfächer|stoffmuster)\b/,
  section:/\b(cutaway|cross section|querschnitt)\b/,
  register:/\b(overprint|überdruck)\b/,
  track:/\b(playhead|waveform|wellenform)\b/,
  handover:/\bkanban\b/
};
function requested(facts) {
  const wants=facts.normalize('NFKC').toLowerCase().split(/[.!?;,\n]/)
    .filter(x=>!/\b(no|not|without|avoid|kein\w*|ohne|nicht)\b/.test(x))
    .map(x=>' '+x.replace(/[^\p{L}\d]+/gu,' ').trim()+' ').join('|');
  return r=>names[r.id]?.test(wants)||wants.includes(' layout '+r.id.replaceAll('-',' ')+' ');
}

// Mix direct evidence and alternatives. Never place the strongest match first
// by convention. The set used for the final draw need not match this sample.
function propose(pool, task, options, history, seed, facts) {
  if (options.all) return pool;
  const named = new Set(pool.filter(requested(facts)));
  const seen = recent(history, 10, byId);
  const old = recent(history, 4, shape);
  const phones = new Set();
  const selected = [], families = new Set(), shapes = new Set();
  const fit = r => r.tasks || (task.cues.length && r.when?.includes(task.id));
  const size = Math.min(12, pool.length);
  for (let i = 0; i < size; i++) {
    const choices = pool.filter(r => !selected.includes(r));
    const [item] = ordered(choices, seed + '/offer/' + i, r =>
      (named.has(r) && i < 3 ? 40 : 0) + (fit(r) && i < 6 ? 4 : 0) + (r.media && options.media && i < 4 ? 2 : 0)
      - (seen.has(r.id) ? 16 : 0) - (old.has(r.shape) ? 1 : 0)
      - (shapes.has(r.shape) ? 8 : 0) - (families.has(r.family) ? 3 : 0) - (phones.has(phone(r)) ? 2 : 0), shape);
    selected.push(item);
    families.add(item.family);
    shapes.add(item.shape);
    phones.add(phone(item));
  }
  return ordered(selected, seed + '/show', () => 0);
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

// A greedy pick can spend the only phone order available to a second
// desktop layout. Try candidates in draw order, reserving their two
// layouts. Match the remaining wide shapes to different narrow orders.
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

// Picking a different grid can still put the same image on every page.
// Re-run the direct draw so the subject, any generated artwork and type agree.
// Return the effective seed. A replay needs no local state.
function subject(kind, plan, options, history, seed, initial, row, batch) {
  const dense = kind === 'dashboard' || ['data','ui'].includes(options.media);
  const fonts = recent(history, dense ? 2 : 3, x => x.font);
  const weights = recent(history, 2, x => x.weight);
  const headlines = options.letters?.(row);
  const lastFaces = recent(history, 4, x => x.display);
  // Within a draw the actual list is fixed. Two files of similar size may
  // be different pictures. Reserve their known positions first.
  const used = options.pool && recent(batch, options.pool - 1, x => x.lead);
  const leads = options.pool ? recent(history, Math.min(4, options.pool - 1), x => x.lead) : new Set();
  // The same subject can be #2 in one shortlist and #3 in another. File
  // size buckets survive a move or rename. Equal buckets fall back to order.
  const bins = options.bins;
  const last = history.slice(-4).map(h=>h.bin);
  const ranks = bins?.map(bin=>last.lastIndexOf(bin));
  const first = ranks ? Math.min(...ranks) : -1;
  const ordinal = !bins || new Set(bins).size < bins.length;
  const colors = colorChoices(row,options.media);
  const recentPaint = recent(history, Math.min(4, Math.max(0,colors.length-1)), x => x.paint);
  let best, paint, display, penalty = Infinity;
  for (let i = 0; i < (colors.length > 1 ? 1024 : 256); i++) {
    const trySeed = i ? key(seed, 'font/' + i) : seed;
    const role = colors.length ? colors[key(trySeed,'paint') % colors.length] : undefined;
    const candidate = headlines?.length ? headlines[key(trySeed,'display') % headlines.length] : null;
    const cost = (colors.length > 1 && recentPaint.has(role) ? 1 : 0) +
      (headlines?.length > 1 && candidate && lastFaces.has(candidate) ? .5 : 0);
    if (cost >= penalty) continue;
    const task = !i && initial ? initial : plan.trial(trySeed);
    const band = weightBand(task.type);
    const repeated = (used && used.has(task.lead) ? 32 : 0) +
      (ranks && ranks[task.lead-1]>first ? 16 : 0) +
      (ordinal && task.lead && leads.has(task.lead) ? 8 : 0) +
      (task.type && fonts.has(fontId(task)) ? 4 : 0) +
      (band && weights.has(band) ? 2 : 0) + cost;
    if (repeated < penalty) { best = trySeed; paint = role; display = candidate; penalty = repeated; }
    if (!penalty) break;
  }
  const chosen = best === seed && initial ? initial : plan.draw(best);
  return { ...chosen, ...(display && { type: withDisplay(chosen.type, display) }), seed: best, paint };
}

// An unsupported visual guess is fine for a sketch. It must not turn a
// generic site into an exhibition or a report in the story editor.
const taskId = task => task.kind === 'site' && !task.cues.length ? 'friction' : task.id;

function assemble(task, row, position) {
  const { id, family, shape, motion, opening, turn, phone } = row;
  const nav = position ? positions[position][1] : row.nav;
  const light = id === 'spectrum' ? position :
    task.kind === 'software' && !task.lead && ['instrument','viewport'].includes(id) ? 'high-center' : null;
  return {
    id, family, shape, nav, motion, guide: guide(row),
    ...(position && { position, placement: positions[position][0] }), navigation: menus[nav],
    ...(light && { gradient: { at:light, seed:task.seed } }),
    opening, turn, phone, seed: task.seed, kind: task.kind, task: taskId(task),
    ...(task.cues.length || task.kind === 'dashboard' ? { aim: task.idea, test: task.test } : {}),
    ...(task.link?.text && { link: task.link.text }), ...(task.lead && { lead: task.lead }),
    ...(task.paint && { paint: task.paint }), ...(task.type && { type: task.type }), ...(task.prompt && { prompt: task.prompt }),
    ...(task.material && { material: task.material })
  };
}

export function style(kind, facts, options = {}) {
  const { count = 1, all = false, from, at, single = false, fresh = false, media, invent, type, pool } = options;
  const seed = options.seed === undefined ? random() : options.seed;
  const bins = options.bins;
  if (bins !== undefined && (!Array.isArray(bins) || bins.length!==pool || pool>24 ||
      !['work','photo'].includes(media) || Array.from(bins).some(n=>!Number.isInteger(n)||n<1||n>251)))
    throw Error('Check the local picture choices.');
  const input = { media, invent, type, pool, bins };
  const plan = prepare(kind, facts, { ...input, seed });
  const brief = plan.draw();
  input.letters = lettering(kind, facts, options);
  if (![single, all, fresh].every(x => typeof x === 'boolean')) throw Error('Use --single, --all and --fresh as flags.');
  if (single && (!media || pool || invent)) throw Error('Use --single for one supplied subject.');
  if (!Number.isInteger(count) || count < 1 || count > 8) throw Error('Use a count from 1 to 8.');
  const list = compatible(brief, { media, single });
  if (!list.length) throw Error('No matching material. Check the kind and media.');
  const pick = from !== undefined;
  if (!pick && (options.count !== undefined || at !== undefined)) throw Error('Give the vetted set with --from first.');
  if (pick && all) throw Error('Use --all to browse or --from to draw.');
  const ids = typeof from === 'string' ? from.split(',').map(s => s.trim()) : [];
  const rows = ids.map(id => index.get(id));
  if (pick && (!ids.length || new Set(ids).size < ids.length || rows.some(row => !list.includes(row))))
    throw Error('Give distinct compatible IDs with --from. See --all for this brief and material.');
  const fixed = rows.length === 1 && canPlace(rows[0]);
  if (pick && count > rows.length && !fixed) throw Error('Give at least one compatible ID per result, or one full scene with positions.');
  if (at !== undefined && (!fixed || count !== 1 || typeof at !== 'string' || !Object.hasOwn(positions, at)))
    throw Error('Use --at with one full scene and a position from ' + Object.keys(positions).join(', ') + '.');

  return withHistory({ enabled: options.seed === undefined && !fresh, write: pick, valid }, saved => {
    const history = saved[lane(kind)];
    if (!pick) {
      const shown = propose(list, brief, options, history, seed, facts);
      return {
        kind, task: taskId(brief), total: list.length,
        options: shown.map(({ id, family, hint, multiple }) => ({ id, family, hint, ...(multiple && { multiple }) }))
      };
    }
    const picks = [];
    for (let i = 0; i < count; i++) {
      const nonce = i ? key(seed, 'draw/' + i) : seed;
      const available = rows.filter(r => !picks.some(p => r.id === p.id));
      const other = available.filter(r => !picks.some(p => r.shape === p.shape));
      const ranked = fixed ? rows : priority(other.length ? other : available, history, nonce);
      // Keep the first draw identical to a single draw with the same seed.
      const required = i && count === rows.length ? available : [];
      const order = (i ? ranked : [ranked[0]])
        .flatMap(row => placements(row, at, history, picks, nonce, required));
      const row = !i || fixed ? order[0] : pair(order, history, picks, count - i);
      const { position } = row;
      const task = subject(kind, plan, input, history, nonce, i ? null : brief, row, picks);
      picks.push(assemble(task, row, position));
      history.push({ id: row.id, ...(bins && { bin: bins[task.lead-1] }), ...(task.paint && { paint: task.paint }), ...(task.lead && { lead: task.lead }), ...(position && { position }), ...(task.type && { font: fontId(task), weight: weightBand(task.type), display: task.type.display?.role }) });
      if (history.length > 10) history.shift();
    }
    return { picks };
  });
}

export function printStyles(result) {
  if (result.options) return [
    ...result.options.map(r => r.id + '   ' + r.hint + (r.multiple ? ' (several works)' : '')),
    'Keep about five that the subject, assets and task support. Repeat with --from id,id,... --start'
  ].join('\n');
  return result.picks.map(p => [
    p.guide + '   --from ' + p.id + ' --seed ' + p.seed + (p.position ? ' --at ' + p.position : ''),
    p.story && p.story.folder + '/sequence.txt. ' + p.story.cue,
    p.start && p.start.folder + '/opening.html and opening.css. ' + p.start.cue,
    (p.lead ? 'Lead with choice ' + p.lead + '. ' : '') + (p.aim || ''),
    p.opening, p.placement, p.navigation, p.turn, 'On a phone, ' + p.phone[0].toLowerCase() + p.phone.slice(1),
    p.link, p.prompt || p.material,
    p.gradient && 'For light behind the result, run gradient.mjs with your comma-separated hex colors and --at '+p.gradient.at+' --seed '+p.gradient.seed+'. Check both crops.',
    p.paint && (p.palette ? 'Sampled colors in opening.css. ' : 'For an open palette, ') +
      (p.palette ? roles[p.paint] : roles[p.paint][0].toLowerCase()+roles[p.paint].slice(1)),
    p.type?.display ? (p.start ? 'Link font.css and keep OFL.txt. Use .ts-title. ' : 'Add --start for font files. ') + p.type.note :
    p.type && (p.start ? p.type.family + '. Link font.css and keep OFL.txt. Use .ts-title (' +
      p.type.title + ', ' + (p.type.tracking ? p.type.tracking+'em' : 'native spacing') + '). Menu ' + p.type.menu + ', native spacing.' :
      p.type.family + ' in ' + p.type.folder + '. ' + p.type.note),
    p.test
  ].filter(Boolean).join('\n')).join('\n\n');
}

if (import.meta.main ?? (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))) {
  try {
    const flags = ['all', 'fresh', 'single', 'type', 'invent', 'json', 'start', 'story', 'gsap', 'embed'];
    const strings = ['display', 'media', 'from', 'seed', 'count', 'at', 'pool', 'title', 'words'];
    const { values, positionals } = parseArgs({
      allowPositionals: true, options: {
        image: { type:'string', multiple:true },
        ...Object.fromEntries([...flags, ...strings].map(k => [k, { type: flags.includes(k) ? 'boolean' : 'string' }]))
      }
    });
    if (positionals.length !== 2) throw Error('Run style.mjs <kind> "<short factual summary>". See --help.');
    for (const k of ['seed', 'count', 'pool']) if (values[k] !== undefined) {
      if (!/^\d+$/.test(values[k])) throw Error('Pass a whole number to --' + k + '.');
      values[k] = Number(values[k]);
    }
    if (values.start && values.from === undefined) throw Error('Use --start with --from after choosing suitable IDs.');
    if (values.story && values.from === undefined) throw Error('Use --story with --from after choosing suitable IDs.');
    if (values.gsap && !values.story) throw Error('Use --gsap with --story.');
    let refine, title;
    if (values.title !== undefined || values.words !== undefined) {
      if (!values.start || (!values.type && values.media !== 'type') || (values.title !== undefined && values.words !== undefined))
        throw Error('Use either --title or --words with --start --type.');
      const { readWords, proofStarts } = await import('./lib/words-source.mjs');
      const words = readWords(values.words,values.title);
      title = words.title;
      refine = (picks,files,tab,images,photos) => proofStarts(picks,files,words,tab,images,photos);
    }
    if (values.embed && !(values.image && refine)) throw Error('Use --embed with --image and either --title or --words.');
    if (values.image) {
      if (positionals[0]==='dashboard') throw Error('On dashboards keep --media. Skip --image and --pool.');
      if (!values.start || !['work','photo'].includes(values.media) ||
          values.image.length>24 || (values.pool !== undefined && values.pool!==values.image.length))
        throw Error('Use --image for 1–24 trusted stills with --start and --media photo or work. Let the picture count set the pool.');
      const { picture } = await import('./lib/style-picture.mjs');
      const files = values.image.map(picture);
      if (new Set(files.map(item=>item.file)).size!==files.length) throw Error('Use distinct pictures.');
      if (files.length > 1) {
        values.pool = files.length;
        values.bins = files.map(item=>item.bin);
      }
    }
    const result = style(...positionals, { ...values, title });
    if (values.start) {
      const { startFrames } = await import('./lib/frame-engine.mjs');
      async function start(tab,read) {
        let images, photos;
        if (values.image) {
          const { paintDraws } = await import('./lib/paint-source.mjs');
          images = await paintDraws(result.picks,values.image,tab,read);
          if (values.embed) {
            const { proofPhotos } = await import('./lib/style-picture.mjs');
            photos = proofPhotos(result.picks,images,values.image,read);
          }
          result.picks.forEach((p,i)=>{ p.palette = images[i].palette; });
        }
        const files = await startFrames(result.picks,refine && ((p,f)=>refine(p,f,tab,images,photos)));
        result.picks.forEach((p,i) => { p.start = files[i]; });
      }
      if (refine || values.image) {
        const { pictureLab } = await import('./lib/style-picture.mjs');
        await pictureLab(start);
      } else await start();
    }
    if (values.story) {
      const { buildStory } = await import('./story.mjs');
      for (const p of result.picks)
        p.story = buildStory(p.kind, p.id, { task:p.task, seed:p.seed, gsap:!!values.gsap });
    }
    console.log(values.json ? JSON.stringify(result) : printStyles(result));
  } catch (error) {
    console.error(error.code?.startsWith('ERR_PARSE_ARGS') ? 'Check style.mjs --help for supported flags.' : error.message);
    process.exitCode = 1;
  }
}

#!/usr/bin/env node
/*
  moments.mjs - the creative moments command line (taste-skill, references/moments.md).

    node scripts/moments.mjs index                      scan assets/moments/<id>/meta.json into index.json
    node scripts/moments.mjs list [--kind text] [--fits hero] [--page tech] [--json]
    node scripts/moments.mjs pick --page tech|gaming|software|place|product|service --history .taste-skill/history.json
                                  [--long] [--tone warm|editorial|product|tech|playful] [--scene deal|<id>]
                                  [--has photo,ui,film,product,figures,archive,route]
                                  [--sections N] [--carry words,list,photos,steps,figures] [--count 1|2] [--seed S] [--effects a,b] [--contexts n]
                                  [--exclude a,b] [--kind text,scroll] [--fits hero,section] [--photo|--no-photo] [--json]
                                  [--turn change,steps]  the kinds of change the page's turn shows, its own first (story.md)
                                  [--allow a,b]  the only scenes that may be dealt (the page's move: its fact kind's FACT_KINDS scenes)
    node scripts/moments.mjs scene --page <kind> --history .taste-skill/history.json [--tone t] [--has ...] [--seed S] [--json]
                                  deal the page's one scene by fit (every page whose material a scene fits gets one)
    node scripts/moments.mjs check <page.html> [--page tech] [--scene <id>] [--effects a,b] [--contexts n]
                                  audit a built page: its moments, the still rule, cards, the WebGL budget
    node scripts/moments.mjs gallery                    write assets/moments/gallery.html (every demo, one page)
    node scripts/moments.mjs serve --port 5720          static server for the taste-skill folder (5720-5729)
    node scripts/moments.mjs shoot --out <out-dir> --profile <profile-dir in the OS temp folder or .taste-skill>
                                  [--only a,b] [--widths 1440,390] [--states start,middle,end] [--port 5720] [--reduced]
                                  [--probe "<js expression>"]   (its value is printed after every state)
    node scripts/moments.mjs sheet --out <out-dir>        rebuild index.html from the shots in that folder
    (shoot --url assets/moments/_demo/in-card.html shoots one other page of the skill, e.g. a test page)

  pick deals by fit. --page is required: tech, gaming or software (ai and saas are tech and software;
  "technical product" is software), or place, product or service (a cafe, shop or guesthouse is a place,
  a studio, firm or clinic a service, a brand's goods a product). Every moment, scene and effect carries
  meta.tones (warm, editorial, product, tech, playful), meta.intensity (quiet, lively, bold) and
  meta.webgl (0 or 1), and FIT below says what each kind takes; nothing is locked to one kind. A place,
  service or product page also wants the kind's own tone on the part (warm, editorial, product), or the
  brief's --tone in its place: --tone narrows the deal to one tone of the brief (a cafe: warm; a hotel
  brand or an architect: editorial).
  Every page is dealt one big moment (SKILL.md rule 5): a scene here, or a pinned kit section from start.mjs plan when no
  scene fits. A moment is dealt beside it for --motion ask or a lively or loud temper. A text moment rides on a heading.
  --carry names the material the notes hold. Its default is photos on place, product and service only.
  Only --carry words can give a main claim one thin statement section. A retired moment is never dealt. --scene deal deals the scene first (as the scene command does); a page
  may hold its scene and one moment in different thirds of the page (the deal names the thirds: the scene's place decides,
  the moment takes another), with one plain section between them. The WebGL budget: a page holds at most 4 live contexts (perf.mjs glPeak). The deal
  counts the contexts the page already spends - the big scene (--scene <id>: its `webgl` in
  assets/scenes/<id>/meta.json; it also leaves out that scene's avoidMoments, its twins and the ones that
  fight it, so neither pick nor check needs them as --exclude), each effect (--effects a,b: one each, worst case) and any others
  (--contexts n: objects, components) - and never deals a moment whose own meta.webgl would push the
  total over 4. Every moment has a still variant for reduced motion (meta.reduced) and says what a phone
  shows (meta.phone; the loader enforces it, moments.js); every moment but the two mouse ones runs on a
  phone in a lighter version (meta.phoneRuns true, and `export const phone = true` in its moment.js), and
  the deal makes sure at least one of the page's moments does. A pointer-only moment is left out of the deal. None may sit in a card (check reports it). meta.text gives the counts the
  checker measures on the built page (words or lines of its heading, items of its row); pick prints them.

  --turn ranks the scenes by what the page's turn shows before anything else (change, steps, journey, compare, scale,
  range, claim: SCENE_SHOWS below, or a meta's own `shows`): only the best rank is dealt from, the history and the weights
  choose inside it, and a scene that shows none of the kinds is not dealt. A scene that shows nothing is spectacle and
  is held (scenes.md, Held). The scene line and the JSON (sceneShows) name the kind it shows.
  --allow keeps the deal to the scenes that carry the page's move (start.mjs plan passes the dealt move's fact kind's
  scenes, FACT_KINDS below: a clock has light-flood, a trail window-steps-through-states, a place the journeys; none, no scene).

  scene reads every assets/scenes/<id>/meta.json at run time (a scene without tones is read by its
  `types`; on tech, software and gaming its `types` still name which of the three it suits), leaves
  out retired ones and favours scenes still fresh in this folder, never
  deals a game a scene that takes the hero (its key art is the hero), and deals one whenever one fits the
  page's material. Scenes of intensity quiet and lively go to every temper; a bold or WebGL scene only to a lively or loud
  page and to tech and gaming. "none" means no scene fits the material: the plan then deals a pinned kit section. A scene that is the close leaves out the
  closing moments (closing-lift): one close a page.

  --has names supplied assets (default by kind: place and service photo, product and tech ground,
  software ui, gaming setting). A moment or scene whose meta.needs.list
  asks for more is never dealt: more than one picture needs an explicit --has pictures:N count,
  product-photo needs product, product-ui needs ui, video needs film, figures needs two proof figures in
  the fact sheet (counter-rolls; opening hours are not proof), route a real route, site the client's own
  site or world seen from high up and from below (a launch site, a plant, a test range, a game's world:
  setting brings it; a pocket device has none). Add figures to --carry when the fact sheet's Numbers line
  holds two counts, times or prices. A scene that writes its needs as keys, not a list: ui needs ui, a
  photo that is not optional one picture.

  pick deals up to two moments at random, seeded. The history file's `moments` list is read as
  cycles: once every moment that fits has been dealt, the next cycle starts empty, so an id comes
  back only after all the others, never straight after itself (recent ids stay out even
  across a cycle's end), and when a cycle has one fresh id left and two are asked for, that one is
  dealt first and the second comes from the ids dealt longest ago. Never two of one kind on a page
  (hover and liquid count as one kind: one pointer effect a page), never two of one slot, never two
  that list each other in meta.avoidWith, never two WebGL moments, and a moment that needs a
  photograph only when photos are carried. It appends the deal to the history (the same file start.mjs and
  effects.mjs use; their keys are kept).

  shoot opens every moment's demo page in one headless Chrome with WebGL on the CPU (SwiftShader),
  one page at a time, at each width, and captures the viewport in the start, middle and end states
  that meta.states describe (a scroll position, a wait, a pointer path), reloading the page for each
  state so load and enter moments are caught fresh. Files: <out>/<id>-<w>-<state>.png and a contact
  sheet <out>/index.html. Chrome is closed by its own PID.
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { startChrome, findBrowser, CPU_GL } from './lib/browser.mjs';
import { createStaticServer, listenLocal } from './lib/serve.mjs';
import { writeFile, ensureDir } from './lib/files.mjs';
// the machine's recent deals (recent.mjs), read when the kit has it: a copy of this file alone (the gate reads its moment
// lists) deals as before
let recentIds = () => [];
try { ({ recentIds } = await import('../assets/layout/recent.mjs')); } catch { /* no recent deals */ }

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'assets', 'moments');
const INDEX = path.join(DIR, 'index.json');
const KINDS = ['text', 'scroll', 'hover', 'transition', 'liquid'];
const FITS = ['hero', 'section', 'statement', 'closing', 'between'];
const TRIGGERS = ['load', 'enter', 'scroll', 'hover', 'pointer', 'loop'];
const COSTS = ['low', 'mid', 'high'];
const TECH = ['tech', 'gaming', 'software'];
const OTHER = ['place', 'product', 'service'];   // site-kind other: photographs, type and flat colour lead
const PAGES = [...TECH, ...OTHER];
const BUDGET = 4;                       // live WebGL contexts a page may hold (references/perf.md, perf.mjs glPeak)
export const TONES = ['warm', 'editorial', 'product', 'tech', 'playful'];
export const INTENSITIES = ['quiet', 'lively', 'bold'];
// the fit rule (references/moments.md, The fit rule): what each kind takes. A moment, scene or effect
// fits a kind when one of its tones is in the kind's tones, its intensity is in the kind's list and,
// with webgl 1, the kind takes WebGL. A place, service or product page is strict: the part must also
// carry the kind's own tone (`lead`: warm, editorial, product), or the brief's --tone when one is given,
// so a part made for games and software never reaches a florist through a shared "editorial".
// A cafe gets nothing too wild; a tech page may take anything.
export const FIT = {
  place:    { tones: ['warm', 'editorial'], lead: 'warm', intensity: ['quiet', 'lively'], webgl: false },
  service:  { tones: ['editorial', 'warm', 'product'], lead: 'editorial', intensity: ['quiet', 'lively'], webgl: false },
  product:  { tones: ['product', 'editorial', 'warm'], lead: 'product', intensity: ['quiet', 'lively', 'bold'], webgl: false }, // WebGL only as a photo treatment or a render the brief asks for
  tech:     { tones: ['product', 'tech', 'editorial'], intensity: INTENSITIES, webgl: true },
  software: { tones: ['tech', 'editorial', 'product'], intensity: INTENSITIES, webgl: true },
  gaming:   { tones: ['playful', 'tech'], intensity: INTENSITIES, webgl: true },
};
// a scene written before the fit fields: its types read as tones
const TYPE_TONES = { tech: ['tech', 'product'], software: ['tech'], gaming: ['playful'], place: ['warm'], service: ['editorial'], product: ['product'] };
export const tonesOf = x => (Array.isArray(x.tones) && x.tones.length ? x.tones : [...new Set((x.types || []).flatMap(t => TYPE_TONES[t] || []))]);
// does a moment, scene or effect fit this kind (and, with tone, carry that tone)? webglOk lets a
// WebGL item through on a kind without WebGL (an effect marked as a photo treatment)
export function fitsKind(x, kind, { tone, temper, webglOk = false } = {}) {
  const f = FIT[kind];
  if (x.retired || x.weight === 0 || (x.kinds && !x.kinds.includes(kind))) return false;
  if (!f || (temper && x.tempers && !x.tempers.includes(temper))) return false;
  const tones = tonesOf(x);
  if (!tones.some(t => f.tones.includes(t))) return false;
  if (tone && !tones.includes(tone)) return false;
  if (!tone && f.lead && !tones.includes(f.lead)) return false;
  if (!f.intensity.includes(x.intensity || 'lively')) return false;
  if ((x.webgl || 0) > 0 && !f.webgl && !webglOk) return false;
  return true;
}
// every kind the deal can reach, with or without a --tone (the checker reads this list as "pages")
const kindsFor = x => (x.retired ? [] : PAGES.filter(k => fitsKind(x, k) || FIT[k].tones.some(t => fitsKind(x, k, { tone: t }))));
// what a page can fill: meta.needs.list on a moment or scene names the material its content demands, and
// --has names what the brief really has (default: what the kind normally has). photo: photographs (the
// client's or stand-ins: one unless counted, four on a place, service or product page, whose builder fetches stand-ins
// anyway (STAND_IN; the plan line says how many to fetch); archive: the client's own body of pictures (more than eight: a project
// archive, a room-by-room shoot); product: a photograph or cut-out of the client's own product; ui: its
// screens; film: footage or a frame sequence; figures: two or more proof figures the brief gives (counts,
// times, prices; opening hours are not proof); route: a real route to draw. pictures:0, names:N and series:N
// use the briefâ€™s named list. An explicit pictures:N gives its actual photograph count.
export const HAS_BY_KIND = { place: ['photo'], service: ['photo'], product: ['ground'], tech: ['ground'], software: ['ui'], gaming: ['setting'] };
export const STAND_IN = 4;
export function hasFor(page, given) {
  const s = new Set(typeof given === 'string' ? String(given).split(',').map(x => x.trim()).filter(Boolean) : HAS_BY_KIND[page] || []);
  // an uncounted "photo" on a place, service or product page stands for STAND_IN photographs (r10: every such page
  // fetched four to eight stand-ins, and no scene that needs two to four pictures was ever dealt to one)
  if (OTHER.includes(page) && s.has('photo') && ![...s].some(n => /^pictures:\d+$/.test(n))) s.standIn = STAND_IN;
  if (s.has('setting')) { s.add('photo'); s.add('site'); }   // a game's stand-in photographs of its setting, its world from above
  if ([...s].some(n => /^pictures:[1-9]\d*$/.test(n))) s.add('photo');
  if (s.has('archive')) s.add('photo');
  if (s.has('object')) s.add('product');
  return s;
}
// the exact file whose section a page copies for a dealt moment or scene (start.mjs plan prints it, the gate's
// deal-drift fix names it): the in-page demo that already holds the moment in a page section, else its own demo
export const headingMoments = new Set(['letters-assemble', 'word-highlight', 'word-rotate', 'lines-rise', 'giant-type-pass', 'liquid-type']);
export function momentSource(id, ref = '<skill>') {
  if (id === 'word-rotate') return 'retired: use the written word. Legacy example: ' + ref + '/assets/moments/word-rotate/demo.html';
  if (headingMoments.has(id)) return 'adapt the heading and its data-moment host from ' + ref + '/assets/moments/' + id + '/demo.html';
  for (const f of ['in-page.html', 'in-page-service.html']) {
    let src = '';
    try { src = fs.readFileSync(path.join(DIR, '_demo', f), 'utf8'); } catch { continue; }
    const sec = [...src.matchAll(/<section[^>]*>/g)].find(x => x[0].includes('data-moment="' + id + '"'));
    if (sec) return 'copy the <section' + ((sec[0].match(/ id="[^"]+"/) || [''])[0]) + ' data-moment="' + id + '"> of ' + ref + '/assets/moments/_demo/' + f;
  }
  return 'copy the [data-moment="' + id + '"] element and its section from ' + ref + '/assets/moments/' + id + '/demo.html (section shape: ' + ref + '/assets/moments/_demo/in-page.html)';
}
export const sceneSource = (id, ref = '<skill>') => 'copy the whole <section data-big-scene="' + id + '"> of ' + ref + '/assets/scenes/' + id + '/demo.html, link ' + ref + '/assets/scenes/scenes.css and ' + id + '/scene.css, load assets/scenes/scenes.js once';
const carryNames = ['words', 'list', 'photos', 'steps', 'figures'];
export function carryFor(page, value) {
  if (value instanceof Set) return value;
  const items = value == null ? (OTHER.includes(page) ? ['photos'] : []) : String(value).split(',').map(s => s.trim()).filter(Boolean);
  for (const name of items) if (!carryNames.includes(name)) throw new Error('unknown --carry value "' + name + '": use ' + carryNames.join(', '));
  return new Set(items);
}

export function needsMet(x, has, carry) {
  const nd = x.needs || {};
  const needs = new Set([...(nd.list || []), ...(nd.carry || [])]);
  if (nd.ui) needs.add('product-ui');
  if (nd.object) needs.add('object');
  if (nd.mark) needs.add('logo');
  if (nd.photo && !/^optional/i.test(String(nd.photo))) needs.add('pictures:1');
  if (x.id === 'word-rotate') needs.add('words');
  if (x.id === 'pinned-chapters' && !has.has('ui')) needs.add('pictures:2');
  const suppliedPictures = [...has].find(n => /^pictures:\d+$/.test(n));
  const pictures = suppliedPictures ? Number(suppliedPictures.split(':')[1]) : has.standIn || Number(has.has('photo') || has.has('film'));
  const missing = [];
  for (const need of needs) {
    const [key, count] = need.split(':');
    if (key === 'pictures' && Number(count) === 0) continue;
    if (key === 'pictures' && pictures < Number(count)) { missing.push(need); continue; }
    if (['names', 'series'].includes(key) && count && ![...has].some(v => v.startsWith(key + ':') && Number(v.split(':')[1]) >= Number(count))) { missing.push(need); continue; }
    const material = { pictures: 'photos', 'product-photo': 'photos', names: 'list', series: 'list' }[key] || key;
    // photographs are material the page has (--has photo, stand-ins counted), not words the copy carries: a page with them
    // meets a scene's photos need whatever --carry says, and the product's UI names its own parts, so a UI scene's list
    // comes with --has ui (r11: --carry words left only the type scenes in the pool)
    if (carry && carryNames.includes(material) && !carry.has(material) && !(material === 'photos' && (has.has('photo') || has.has('film'))) && !(material === 'list' && needs.has('product-ui') && has.has('ui'))) missing.push(need);
    else if (key === 'pictures' && !has.has('photo') && !has.has('film')) missing.push(need);
    else if (key === 'product-photo' && !has.has('product')) missing.push(need);
    else if (key === 'product-ui' && !has.has('ui')) missing.push(need);
    else if (key === 'video' && !has.has('film')) missing.push(need);
    else if (['route', 'site', 'object', 'logo'].includes(key) && !has.has(key)) missing.push(need);
    else if (key === 'figures' && !carry && !has.has(key)) missing.push(need);
  }
  return missing;
}
// the photographs a dealt part asks of a page whose --has photo was not counted: the plan line says to fetch them
export function fetchCount(x, has) {
  if (!x || !has || !has.standIn) return 0;
  const n = Math.max(0, ...[...(x.needs?.list || []), ...(x.id === 'pinned-chapters' && !has.has('ui') ? ['pictures:2'] : [])].map(v => (/^pictures:(\d+)$/.exec(v) || [])[1] | 0));
  return n > 1 ? n : 0;
}
// meta.text: the counts the checker measures on the built page (consistency.mjs moment-text): words or
// lines of its heading, or items of its row
export const textRule = t => {
  if (!t || typeof t !== 'object') return '';
  const [k] = ['words', 'lines', 'items'].filter(x => Array.isArray(t[x]));
  return k ? ` (measured: ${t[k][0]} to ${t[k][1]} ${k})` : '';
};
function toneArg(a, page) {
  if (a.tone == null) return undefined;
  const t = String(a.tone).toLowerCase();
  if (!TONES.includes(t)) die(`--tone "${a.tone}": use one of ${TONES.join(', ')}`);
  if (page && !FIT[page].tones.includes(t)) die(`--tone ${t} is not a tone a ${page} page takes (${FIT[page].tones.join(', ')})`);
  return t;
}
// page kinds as other files say them -> the three kinds a moment is dealt on
const PAGE_ALIAS = { tech: 'tech', technology: 'tech', ai: 'tech', gaming: 'gaming', game: 'gaming', games: 'gaming', software: 'software', saas: 'software', app: 'software', 'technical-product': 'software', 'tech-product': 'software',
  place: 'place', cafe: 'place', 'cafÃ©': 'place', bar: 'place', bakery: 'place', restaurant: 'place', guesthouse: 'place', hotel: 'place', shop: 'place', florist: 'place', gym: 'place',
  product: 'product', brand: 'product', goods: 'product', service: 'service', studio: 'service', agency: 'service', firm: 'service', clinic: 'service', trade: 'service' };

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2), next = argv[i + 1];
      if (next == null || next.startsWith('--')) out[k] = true;
      else { out[k] = next; i++; }
    } else out._.push(a);
  }
  return out;
}
const die = m => { console.error(m); process.exit(1); };
const list = v => (v && v !== true ? String(v).split(',').map(s => s.trim()).filter(Boolean) : null);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ------------------------------------------------------------------ index */
function validate(meta, folder) {
  const errs = [];
  for (const k of ['id', 'name', 'look', 'reduced']) if (typeof meta[k] !== 'string' || !meta[k].trim()) errs.push(`meta.${k} must be a non-empty string`);
  if (meta.id && meta.id !== folder) errs.push(`meta.id "${meta.id}" must match the folder "${folder}"`);
  if (!KINDS.includes(meta.kind)) errs.push(`meta.kind must be one of ${KINDS.join(', ')}`);
  if (!Array.isArray(meta.fits) || !meta.fits.length || meta.fits.some(f => !FITS.includes(f))) errs.push(`meta.fits must list some of ${FITS.join(', ')}`);
  if (!TRIGGERS.includes(meta.trigger)) errs.push(`meta.trigger must be one of ${TRIGGERS.join(', ')}`);
  if (!COSTS.includes(meta.cost)) errs.push(`meta.cost must be one of ${COSTS.join(', ')}`);
  if (typeof meta.webgl !== 'number' || meta.webgl < 0 || meta.webgl > 1) errs.push('meta.webgl must be 0 or 1 (at most one context)');
  if (!Array.isArray(meta.tones) || !meta.tones.length || meta.tones.some(t => !TONES.includes(t))) errs.push(`meta.tones must list some of ${TONES.join(', ')}`);
  if (!INTENSITIES.includes(meta.intensity)) errs.push(`meta.intensity must be one of ${INTENSITIES.join(', ')}`);
  if (meta.pages != null) errs.push('meta.pages is gone: the kinds a moment is dealt to come from meta.tones, meta.intensity and meta.webgl (the index writes them as "pages")');
  if (meta.retired != null && !(typeof meta.retired === 'string' && meta.retired.trim())) errs.push('meta.retired must say why');
  if (typeof meta.phone !== 'string' || !meta.phone.trim()) errs.push('meta.phone must say what a phone shows (a static variant, or how it runs there with phoneRuns)');
  if (meta.phoneRuns != null && typeof meta.phoneRuns !== 'boolean') errs.push('meta.phoneRuns must be true or false');
  if (meta.phoneRuns && !/export const phone = true/.test(fs.existsSync(path.join(DIR, folder, 'moment.js')) ? fs.readFileSync(path.join(DIR, folder, 'moment.js'), 'utf8') : '')) errs.push('meta.phoneRuns needs `export const phone = true` in moment.js (the loader reads that)');
  if (meta.pointerOnly != null && typeof meta.pointerOnly !== 'boolean') errs.push('meta.pointerOnly must be true or false');
  if (meta.pointerOnly && meta.phoneRuns) errs.push('meta.pointerOnly and meta.phoneRuns cannot both hold: a phone has no mouse');
  if (meta.text != null) {
    const t = meta.text, keys = ['words', 'lines', 'items'].filter(k => t && t[k] != null);
    if (!t || typeof t !== 'object' || typeof t.sel !== 'string' || !t.sel.trim()) errs.push('meta.text needs sel (a selector inside the host, or "self")');
    else if (keys.length !== 1 || !Array.isArray(t[keys[0]]) || t[keys[0]].length !== 2 || !(t[keys[0]][0] <= t[keys[0]][1])) errs.push('meta.text needs one of words, lines or items as [min, max]');
  }
  if (meta.retired && (meta.weight ?? 1) !== 0) errs.push('a retired moment needs weight 0');
  if (meta.maxPerPage !== 1) errs.push('meta.maxPerPage must be 1');
  if (meta.avoidWith != null && !Array.isArray(meta.avoidWith)) errs.push('meta.avoidWith must be an array');
  if (!meta.states || !['start', 'middle', 'end'].every(s => meta.states[s])) errs.push('meta.states needs start, middle and end');
  for (const f of ['moment.js', 'moment.css', 'demo.html']) if (!fs.existsSync(path.join(DIR, folder, f))) errs.push(`${f} is missing`);
  return errs;
}
function buildIndex({ quiet = false } = {}) {
  const dirs = fs.readdirSync(DIR, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('_')).map(d => d.name).sort();
  const moments = [], problems = [];
  for (const id of dirs) {
    const mp = path.join(DIR, id, 'meta.json');
    if (!fs.existsSync(mp)) continue;
    let meta;
    try { meta = JSON.parse(fs.readFileSync(mp, 'utf8')); } catch (e) { problems.push(`${id}: meta.json: ${e.message}`); continue; }
    const errs = validate(meta, id);
    if (errs.length) { problems.push(...errs.map(e => `${id}: ${e}`)); continue; }
    // pages: the kinds the fit rule deals it to (consistency.mjs reads this list)
    moments.push({ ...meta, weight: meta.weight ?? 1, avoidWith: meta.avoidWith || [], needs: meta.needs || {}, pages: kindsFor(meta) });
  }
  const kinds = {};
  moments.forEach(m => { kinds[m.kind] = (kinds[m.kind] || 0) + 1; });
  const dealt = moments.filter(m => !m.retired && m.counts !== false && m.weight > 0);
  const index = { version: 3, generated: new Date().toISOString(), count: moments.length, dealt: dealt.length, kinds, pages: PAGES, fit: FIT, budget: BUDGET, moments };
  writeFile(INDEX, JSON.stringify(index, null, 1) + '\n');
  if (!quiet) {
    console.log(`index: ${moments.length} moments, ${dealt.length} dealt (${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ')})`);
    if (problems.length) console.log('problems:\n  ' + problems.join('\n  '));
  }
  return index;
}
function readIndex() {
  if (!fs.existsSync(INDEX)) return buildIndex({ quiet: true });
  try { return JSON.parse(fs.readFileSync(INDEX, 'utf8')); } catch { return buildIndex({ quiet: true }); }
}

/* ------------------------------------------------------------------ list */
function cmdList(a) {
  const idx = readIndex();
  let ms = idx.moments;
  const kinds = list(a.kind), fits = list(a.fits), pg = pageKind(a.page || a.type);
  const tone = toneArg(a, pg && pg.page);
  if (pg && pg.page) ms = ms.filter(m => !m.retired && fitsKind(m, pg.page, { tone }));
  if (pg && !pg.page) ms = [];
  if (kinds) ms = ms.filter(m => kinds.includes(m.kind));
  if (fits) ms = ms.filter(m => m.fits.some(f => fits.includes(f)));
  if (a.json) return console.log(JSON.stringify(ms, null, 1));
  for (const m of ms) console.log(`${m.id.padEnd(20)} ${m.kind.padEnd(10)} ${m.fits.join(',').padEnd(18)} ${(m.intensity || '').padEnd(6)} ${(m.tones || []).join(',').padEnd(34)} ${m.webgl ? 'gl ' : '   '}${m.retired ? 'retired' : ''}`);
}

/* ------------------------------------------------------------------ pick */
export function rng(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = (h >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function readHistory(file) {
  if (!file || file === true || !fs.existsSync(file)) return {};
  try { const h = JSON.parse(fs.readFileSync(file, 'utf8')); return h && typeof h === 'object' && !Array.isArray(h) ? h : {}; } catch { return {}; }
}
// a page kind as a caller says it -> { page } or { none: why } (a word that names no kind: "other" is
// three kinds, so the caller says which)
export function pageKind(v) {
  if (v == null || v === true) return null;
  const k = String(v).toLowerCase().trim();
  if (PAGE_ALIAS[k]) return { page: PAGE_ALIAS[k] };
  return { none: `"${k}" is not a page kind: pass the kind from references/kit.md step 1, one of ${PAGES.join(', ')} (site-kind other is place, product or service)` };
}
export const isOther = page => OTHER.includes(page);
const group = m => (m.kind === 'hover' || m.kind === 'liquid' ? 'pointer' : m.kind);
const isStatement = m => m.fits.includes('statement');
// two moments that may share a page (pick and check use the same rule)
export function canShare(m, p) {
  const kindOk = group(m) !== group(p) || (m.id !== p.id && headingMoments.has(m.id) && headingMoments.has(p.id)) || (group(m) !== 'pointer' && isStatement(m) !== isStatement(p));
  return kindOk && !(p.avoidWith || []).includes(m.id) && !(m.avoidWith || []).includes(p.id)
    && !(m.fits.length === 1 && p.fits.length === 1 && m.fits[0] === p.fits[0])
    && !((m.webgl || 0) && (p.webgl || 0));
}
// the live WebGL contexts the page already spends besides a moment: the scene, the effects, the rest
// and the moments that scene keeps off its page (its meta avoidMoments in assets/scenes/index.json: its twins and the ones that fight it)
export function pageContexts({ scene, effects = [], contexts = 0 } = {}) {
  let n = Math.max(0, +contexts || 0);
  const notes = [];
  let avoid = [];
  if (scene) {
    const sc = readScenes().find(x => x.id === scene);
    if (!sc) notes.push(`pick: scene "${scene}" has no assets/scenes/${scene}/meta.json; counted as one context`);
    n += sc ? (sc.webgl || 0) : 1;
    avoid = sc && Array.isArray(sc.avoidMoments) ? sc.avoidMoments : [];
  }
  n += effects.length;
  return { n, notes, avoid };
}
// every scene folder's meta.json, read now (scenes restored later are dealt without a rebuilt index)
export function readScenes() {
  const dir = path.join(ROOT, 'assets', 'scenes');
  const out = [];
  let dirs = [];
  try { dirs = fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('_')).map(d => d.name).sort(); } catch { return out; }
  for (const id of dirs) {
    try { const m = JSON.parse(fs.readFileSync(path.join(dir, id, 'meta.json'), 'utf8')); out.push({ ...m, id: m.id || id }); } catch { /* no meta: not a scene */ }
  }
  return out;
}
// a scene's material: what its needs list asks the page to supply (photographs, the product's UI or photograph, a film,
// a route, an object, a site, a logo, a series); pictures:0 and a count of names are words, not material
export const sceneMaterial = s => (s.needs?.list || []).filter(n => !/^(?:pictures:0|names:\d+)$/.test(String(n)));
export const typeOnly = s => sceneMaterial(s).length === 0;
export const TYPE_SHARE = 0.2, ONE_SHARE = 0.3;
// what a scene can tell (references/story.md, The turn): the kind of change between its first and its last frame, in the
// client's own content. change: one thing before and after; steps: a process in order; journey: a passage through places
// or a day; compare: two or more side by side, or old against new; scale: a detail and the whole; range: many items, one
// opened; claim: a statement in words; bookend: the close bringing the hero back. A scene's meta.json `shows` overrides
// this table. A scene that shows nothing (an empty list) is spectacle: its content ends as it began, or the effect is its
// subject (look-r13: tiles that fly apart and lock, a list re-set to broken justification); it is held, dealt only by name
export const TURN_KINDS = ['change', 'steps', 'journey', 'compare', 'scale', 'range', 'claim'];
// the kinds of fact a brief gives the page's move (clean-9a; library/moves.json, scripts/move-deal.mjs): each with the
// turn kinds it shows, the moves it makes and the only scenes that may carry it as the page's big moment (none: the
// move's carrier is an architecture, a piece of assets/moves or the builder's own held stage). none: no fact fits, the
// range opened
export const FACT_KINDS = {
  time: { turn: ['journey', 'steps'], moves: ['clock'], scenes: ['light-flood'] },
  level: { turn: ['change', 'compare'], moves: ['dial'], scenes: ['instrument-dial-stage'] },
  quantity: { turn: ['scale'], moves: ['converter'], scenes: ['instrument-dial-stage', 'powers-of-ten-pullback'] },
  cause: { turn: ['steps', 'change'], moves: ['trail'], scenes: ['window-steps-through-states'] },
  conversion: { turn: ['change', 'compare'], moves: ['before-after', 'sketch-to-building'], scenes: ['twin-image-scanner', 'scrubbed-transformation-sequence'] },
  process: { turn: ['steps', 'change'], moves: ['build'], scenes: ['scrubbed-transformation-sequence', 'one-figure-reforms', 'fixed-hero-object', 'product-plays-its-story', 'window-steps-through-states'] },
  choice: { turn: ['compare', 'range'], moves: ['choice'], scenes: ['instrument-dial-stage', 'window-relay-with-stamps'] },
  comparison: { turn: ['compare'], moves: ['race'], scenes: ['instrument-dial-stage', 'twin-image-scanner'] },
  place: { turn: ['journey', 'scale'], moves: ['route', 'push-inside'], scenes: ['route-journey', 'through-the-openings', 'depth-card-flythrough', 'shaped-window-over-fixed-world', 'descend-through-weather', 'room-walk-track'] },
  count: { turn: ['scale', 'claim'], moves: ['years'], scenes: ['instrument-dial-stage'] },
  none: { turn: ['range'], moves: ['range-opened'], scenes: ['thumbnail-becomes-the-stage', 'sheets-tip-in-and-away', 'window-relay-with-stamps', 'scroll-turned-drum', 'lens-over-thumbnail-stream', 'orbit-to-formation', 'room-walk-track', 'seam-pocket-gathers-the-words'] },
};
export const SCENE_SHOWS = {
  'closing-cut-under-the-rise': ['bookend'], 'closing-line-in-a-field-of-words': ['bookend'], 'closing-object-turns': ['bookend'],
  'page-lifts-off-closing-picture': ['bookend'], 'object-lowered-onto-the-last-line': ['bookend'], 'arrive-and-settle-track': ['bookend'],
  'depth-card-flythrough': ['journey', 'range'], 'descend-through-weather': ['scale', 'journey'], 'dot-becomes-the-full-stop': ['claim'],
  'film-shrinks-into-the-window': ['change', 'scale'], 'fixed-hero-object': ['steps', 'scale'], 'instrument-dial-stage': ['compare', 'range'],
  'lens-over-thumbnail-stream': ['range'], 'light-flood': ['claim', 'journey'], 'one-figure-reforms': ['steps', 'change'],
  'orbit-to-formation': ['range'], 'panels-reproportion-on-arrival': ['range'], 'powers-of-ten-pullback': ['scale'],
  'product-plays-its-story': ['change', 'steps'], 'raster-cut': ['change'], 'room-walk-track': ['journey', 'range'],
  'route-journey': ['journey'], 'scroll-turned-drum': ['range'], 'scrubbed-transformation-sequence': ['change', 'steps'],
  'seam-pocket-gathers-the-words': ['range'], 'shaped-window-over-fixed-world': ['scale', 'journey'], 'sheets-tip-in-and-away': ['range', 'steps'],
  'speed-bent-row': ['range'], 'through-the-openings': ['journey'], 'thumbnail-becomes-the-stage': ['range', 'scale'],
  'twin-image-scanner': ['scale', 'compare', 'change'], 'window-names-its-parts': ['scale'], 'window-relay-with-stamps': ['range', 'steps'],
  'window-steps-through-states': ['steps', 'change'],
  // held: spectacle (by name in the brief only)
  'scatter-and-lock': [], 'type-flip-relayout': [], 'letter-bar-floods-the-ground': [], 'fly-into-the-shape': [],
  'shaped-edge-ground-change': [], 'peel-tear-and-drag': [],
};
export const showsOf = s => (Array.isArray(s?.shows) ? s.shows : SCENE_SHOWS[s?.id] || []);
// a scene's rank for a turn: the place of its first kind in the turn's list (0 is the turn's own kind), Infinity when it
// shows none of them; with no turn every story scene ranks 0
export const turnRank = (s, kinds = []) => {
  const shows = showsOf(s);
  if (!kinds.length) return shows.length ? 0 : Infinity;
  const i = kinds.findIndex(k => shows.includes(k));
  // a close that brings the hero back is story too, after every kind of the turn (a page with no section plan only:
  // a mapped close is the builder's)
  // (a scene made for that kind, its first, comes before one that shows it besides: half a rank)
  return i >= 0 ? i + (shows[0] === kinds[i] ? 0 : 0.5) : shows.includes('bookend') ? kinds.length : Infinity;
};
const sceneWeight = s => (s.weight ?? 1) * (typeOnly(s) ? 1 : 1 + 0.5 * sceneMaterial(s).length);
// Choose among eligible scenes, cycling the eligible pool before repeating.
// turn: the kinds of change the page's turn shows, its own kind first (start.mjs plan: the story's turn, copy.md's Turn
// line); the best rank decides, the cycle and the weights only choose inside it, and a scene that shows none is not dealt
export function dealScene(scenes, { page, tone, temper, seed, history = [], chance = 1, exclude = [], has, carry, keepClose = false, keepHero = false, room = BUDGET, accepts = () => true, turn = [] } = {}) {
  seed = seed != null ? String(seed) : crypto.randomBytes(4).toString('hex');
  const rand = rng(seed + ':scene');
  const notes = [];
  has = has instanceof Set ? has : hasFor(page, has);
  // on tech, software and gaming a scene's `types` still say which of the three it was made for (a
  // software screen is not a game's); on the other kinds its tones decide
  const madeFor = s => !TECH.includes(page) || !Array.isArray(s.types) || !s.types.length || s.types.includes(page);
  // a game's hero is its key art (sections.md, Gaming): never a scene that takes the hero's place there
  const heroOnly = s => Array.isArray(s.fits) && s.fits.length > 0 && s.fits.every(f => f === 'hero');
  // every temper takes a scene of intensity quiet or lively; a bold or a WebGL scene goes to a lively or loud page and to
  // tech and gaming, whatever their temper (r10: 8 of 10 pages were quiet and were dealt no scene at all)
  const strong = s => (s.intensity || 'lively') === 'bold' || (s.webgl || 0) > 0;
  const wild = ['lively', 'loud'].includes(temper) || ['tech', 'gaming'].includes(page);
  // a scene is dealt as the page's big moment: one that changes too little of the screen (meta big: false, measured by
  // tests/motion-big.mjs --scenes) is left to a brief that names it
  const fit = scenes.filter(s => !s.retired && s.big !== false && (s.weight ?? 1) > 0 && !exclude.includes(s.id) && turnRank(s, turn) < Infinity && (strong(s) ? wild && fitsKind(s, page, { tone }) : fitsKind(s, page, { tone, temper })) && madeFor(s) && !(page === 'gaming' && heroOnly(s)));
  // only what the page can fill (meta.needs.list against --has): never a picture archive on a page without one
  carry = carryFor(page, carry);
  const admits = s => (s.webgl || 0) <= room
    && !(keepClose && s.needs?.excludes?.includes('purchase'))
    && !(keepClose && s.fits?.includes('close')) && !(keepHero && heroOnly(s)) && accepts(s);
  let pool = fit.filter(s => !needsMet(s, has, carry).length && admits(s));
  // nothing fits the material: a type scene whose one missing need is the words comes before the kit section start.mjs
  // falls back to (motion-audit-2: 102 of 340 default deals got one of the same two kit sections, while the type scenes,
  // which need no more than the giant word kit does, never came up); the page's own main claim gives it its words
  let words = false;
  if (!pool.length) {
    pool = fit.filter(s => typeOnly(s) && needsMet(s, has, carry).every(n => n === 'words') && admits(s));
    words = pool.length > 0;
    if (words) notes.push('scene: nothing fits the material; a type scene takes the page\'s own main claim as its words');
  }
  if (!pool.length) return { seed, scene: null, notes: [`scene: none fits a ${page} page${tone ? ` in the ${tone} tone` : ''} with ${[...has].join(', ') || 'nothing'}${turn.length ? ` and shows a ${turn.join(' or ')}` : ''}`] };
  // the turn first: only the scenes of the best rank stay (recency and weight choose among them, never across ranks)
  const best = Math.min(...pool.map(s => turnRank(s, turn)));
  pool = pool.filter(s => turnRank(s, turn) === best);
  const shown = turn.length ? (turn[Math.floor(best)] || 'bookend') : null;
  const eligible = new Set(pool.map(s => s.id));
  const fresh = new Set(eligible);
  let last;
  for (const id of history) {
    if (!eligible.has(id)) continue;
    if (!fresh.size) for (const next of eligible) fresh.add(next);
    fresh.delete(id);
    last = id;
  }
  const cands = fresh.size ? pool.filter(s => fresh.has(s.id)) : pool.filter(s => pool.length === 1 || s.id !== last);
  if (rand() >= chance) return { seed, scene: null, notes: ['scene: none this time'] };
  // the big moment spreads over the pool (r11: four of nine pages got one of two type scenes, the letter that floods the
  // ground and the dot that becomes the full stop): a scene that shows the page's own material (photographs, the product's
  // UI, a list, a route) weighs more for each kind of it, and the scenes with no material (type only) share at most
  // TYPE_SHARE of the weight when anything else fits
  const w = new Map(cands.map(s => [s, sceneWeight(s)]));
  const typeW = cands.filter(typeOnly).reduce((t, s) => t + w.get(s), 0), restW = cands.filter(s => !typeOnly(s)).reduce((t, s) => t + w.get(s), 0);
  if (typeW > 0 && restW > 0 && typeW / (typeW + restW) > TYPE_SHARE) { const k = TYPE_SHARE * restW / ((1 - TYPE_SHARE) * typeW); for (const s of cands.filter(typeOnly)) w.set(s, w.get(s) * k); }
  // and no one scene takes more than ONE_SHARE of the weight where four or more fit (a software page's one UI scene took
  // over half the deals)
  if (cands.length >= 4) { const sum = cands.reduce((t, s) => t + w.get(s), 0); for (const s of cands) { const rest = sum - w.get(s); if (w.get(s) / sum > ONE_SHARE) w.set(s, ONE_SHARE * rest / (1 - ONE_SHARE)); } }
  const total = cands.reduce((t, s) => t + w.get(s), 0);
  let r = rand() * total, chosen = cands[cands.length - 1];
  for (const s of cands) { r -= w.get(s); if (r <= 0) { chosen = s; break; } }
  return { seed, scene: chosen, notes, ...(words ? { words } : {}), ...(shown ? { shows: shown } : {}) };
}
export function deal(moments, { count = 1, seed, history = [], exclude = [], kinds, fits, photo = false, page, tone, temper, used: spent = 0, has, carry } = {}) {
  seed = seed != null ? String(seed) : crypto.randomBytes(4).toString('hex');
  const rand = rng(seed);
  const notes = [];
  count = Math.min(2, Math.max(1, count));
  carry = carryFor(page, carry);
  has = has instanceof Set ? has : hasFor(page, has);
  let pool = moments.filter(m => m.counts !== false && !m.pointerOnly && !exclude.includes(m.id) && (m.weight ?? 1) > 0 && !m.retired);
  if (page) pool = pool.filter(m => fitsKind(m, page, { tone, temper }));
  // the WebGL budget: what the page already holds plus the moment's own contexts stays within BUDGET
  const room = BUDGET - spent;
  const over = pool.filter(m => (m.webgl || 0) > room);
  if (over.length) { notes.push(`pick: ${over.map(m => m.id).join(', ')} left out: the page already holds ${spent} live WebGL context(s) of ${BUDGET}`); pool = pool.filter(m => (m.webgl || 0) <= room); }
  if (kinds) pool = pool.filter(m => kinds.includes(m.kind));
  if (fits) pool = pool.filter(m => m.fits.some(f => fits.includes(f)));
  if (!photo) pool = pool.filter(m => !m.needs?.photo);
  // what the page cannot fill (meta.needs.list against --has): counter-rolls only with two proof figures
  pool = pool.filter(m => !needsMet(m, has, carry).length);
  if (!pool.length) return { seed, picks: [], notes };
  const ids = new Set(pool.map(m => m.id));
  // the history as cycles: walking it forward, each time every id in the pool has been dealt a cycle
  // ends and the next starts empty. `used` is the current, unfinished cycle; those ids are out.
  const used = new Set(), lastAt = new Map();
  history.forEach((id, i) => {
    if (!ids.has(id)) return;
    lastAt.set(id, i);
    used.add(id);
    if (used.size === ids.size) used.clear();
  });
  // the few dealt last never come straight back, even when a cycle has just ended
  const tail = new Set(), keep = Math.min(3, Math.max(0, ids.size - count));
  for (let i = history.length - 1; i >= 0 && tail.size < keep; i--) if (ids.has(history[i])) tail.add(history[i]);
  // what can share a page: hover and liquid are one group (one pointer effect a page); two of one
  // kind only when one is a statement and the other a section (type, then photographs); one of a
  // slot, never two that avoid each other, never two WebGL contexts
  const together = (m, p) => canShare(m, p) && (m.webgl || 0) + (p.webgl || 0) <= room;
  // On a two-moment page, put the more visible one first. A single moment can be quiet.
  // (a moment that fits only the close cannot be early)
  const early = m => m.intensity !== 'quiet' && m.fits.some(f => f !== 'closing');
  const picks = [];
  for (let n = 0; n < count; n++) {
    let open = pool.filter(m => !picks.includes(m) && picks.every(p => together(m, p)));
    if (n === 0 && count > 1) {
      const withPartner = open.filter(m => pool.some(p => p !== m && together(m, p)));
      if (withPartner.length) open = withPartner;
    }
    if (count > 1 && n === 0 && open.some(early)) open = open.filter(early);
    if (!open.length) { notes.push(`pick: only ${picks.length} moment(s) fit together`); break; }
    let cands = open.filter(m => !used.has(m.id) && !tail.has(m.id));
    if (!cands.length) {
      // this cycle is used up: the ones dealt longest ago, the oldest half of what fits
      const stale = open.filter(m => !tail.has(m.id)).sort((a, b) => (lastAt.get(a.id) ?? -1) - (lastAt.get(b.id) ?? -1));
      const from = stale.length ? stale : open;
      cands = from.slice(0, Math.max(1, Math.ceil(from.length / 2)));
      notes.push('pick: every moment that fits has been dealt this cycle; dealing from the ones dealt longest ago');
    }
    const total = cands.reduce((s, m) => s + (m.weight ?? 1), 0);
    let r = rand() * total;
    let chosen = cands[cands.length - 1];
    for (const m of cands) { r -= (m.weight ?? 1); if (r <= 0) { chosen = m; break; } }
    picks.push(chosen);
    used.add(chosen.id);
  }
  // phones: at least one of the page's moments runs there (meta.phoneRuns); when none does, the last one
  // that can be swapped is dealt again from the moments that run on a phone and share the page
  if (picks.length && !picks.some(m => m.phoneRuns)) {
    for (let i = picks.length - 1; i >= 0; i--) {
      const others = picks.filter((_, j) => j !== i);
      let alt = pool.filter(m => m.phoneRuns && !m.pointerOnly && !picks.includes(m) && others.every(p => together(m, p)) && (i > 0 || early(m)));
      if (!alt.length) continue;
      const fresh = alt.filter(m => !used.has(m.id) && !tail.has(m.id));
      if (fresh.length) alt = fresh;
      const was = picks[i];
      picks[i] = alt[Math.floor(rand() * alt.length)];
      used.add(picks[i].id);
      notes.push(`pick: ${was.id} gave way to ${picks[i].id}, so one moment runs on a phone`);
      break;
    }
    if (!picks.some(m => m.phoneRuns)) notes.push('pick: no moment that runs on a phone fits beside these; the phone shows the hero entrance and the reveals');
  }
  return { seed, picks, notes };
}
const seedArg = a => (a.seed != null && a.seed !== true ? String(a.seed) : undefined);
export function writeHistory(file, hist, indent = 1) {
  if (!file || file === true) return;
  // a new file beside it, renamed over it; never through a link (lib/files.mjs)
  writeFile(file, JSON.stringify(hist, null, indent) + '\n');
}
function pageArg(a, cmd) {
  const pg = pageKind(a.page || a.type);
  if (!pg) die(`${cmd}: pass --page <kind>, one of ${PAGES.join(', ')} (references/kit.md step 1). Use --motion ask for an explicitly requested moment.`);
  if (!pg.page) die(`${cmd}: ` + pg.none);
  return pg.page;
}
// the scene deal, shared by `scene` and `pick --scene deal`; it appends the scene to the history
const wantsMotion = a => a.motion === 'ask' || ['lively','loud'].includes(a.temper);
function sceneFor(a, page, tone, hist, accepts) {
  const out = dealScene(readScenes(), { page, tone, temper:a.temper || 'quiet', accepts, seed: seedArg(a),
    // the big moments other builds on this machine were dealt lately (recent.mjs) first, then this folder's: a scene of a
    // build planned a minute before in another folder waits behind the fresh ones (r13: one scene on two of four pages)
    history: [...recentIds('bigs'), ...(hist.scenes || []).map(s => s.id)], exclude: list(a.exclude) || [], has: hasFor(page, a.has),
    carry: carryFor(page, a.carry), keepClose: !!a['keep-close'] || a.action === 'booking' || a.action === 'order', keepHero: !!a['keep-hero'] || a.action === 'booking',
    room: BUDGET - (list(a.effects) || []).length - (+a.contexts || 0), turn: (list(a.turn) || []).filter(k => TURN_KINDS.includes(k)),
    // (--allow: the only scenes that may carry the page's move, its fact kind's FACT_KINDS scenes; clean-9a item 4)
    ...(list(a.allow) ? { accepts: s => list(a.allow).includes(s.id) && (!accepts || accepts(s)) } : accepts ? { accepts } : {}) });
  out.notes.forEach(n => console.error(n));
  if (out.scene) hist.scenes = [...(hist.scenes || []), { id: out.scene.id, at: new Date().toISOString(), seed: out.seed }].slice(-200);
  return out;
}
// the third of the page a scene or a moment stands in: the hero is the first, the close the last
export const thirdOf = x => (x?.fits?.includes('hero') ? 'first' : x?.fits?.includes('close') || (x?.fits?.length === 1 && x.fits[0] === 'closing') ? 'last' : 'middle');
const sceneLine = s => (s ? `scene ${s.id} Â· ${(s.fits || []).join('/')} Â· ${s.intensity || ''}${s.webgl ? ` Â· ${s.webgl} WebGL context` : ''}\n   ${s.look || ''}\n   needs: ${Object.values(s.needs || {}).join('; ')}` : 'scene: none fits this page\'s material (start.mjs plan deals a pinned kit section as the big moment)');
function cmdScene(a) {
  const page = pageArg(a, 'scene');
  const tone = toneArg(a, page);
  const hist = readHistory(a.history);
  const out = sceneFor(a, page, tone, hist);
  if (!a['no-record']) writeHistory(a.history, hist);
  if (a.json) console.log(JSON.stringify({ seed: out.seed, page, scene: out.scene ? { id: out.scene.id, fits: out.scene.fits, intensity: out.scene.intensity, webgl: out.scene.webgl || 0, needs: out.scene.needs } : null }));
  else console.log(sceneLine(out.scene));
}
export const rideLine = ride => ({ h2: "on the h2 of a content section", close: "on the close's heading", statement: "on the main claim in one thin statement section (section--thin)" })[ride];
function cmdPick(a) {
  const idx = readIndex();
  const page = pageArg(a, 'pick');
  const tone = toneArg(a, page);
  const count = Math.max(1, Math.min(2, Number(a.count) || 1));
  const carry = carryFor(page, a.carry);
  const hist = readHistory(a.history);
  const has = hasFor(page, a.has);
  const base = pageContexts({ effects: list(a.effects) || [], contexts: a.contexts });
  const excluded = list(a.exclude) || [];
  const closingMoments = idx.moments.filter(m => m.fits.length === 1 && m.fits[0] === 'closing').map(m => m.id);
  const options = {
    count, seed: seedArg(a), history: (hist.moments || []).map(m => m.id),
    kinds: list(a.kind), fits: list(a.fits) || ['section', 'statement', 'closing', 'between'],
    photo: !a['no-photo'] && (!!a.photo || carry.has('photos')), page, tone, temper:a.temper || 'quiet', has, carry,
  };
  const beside = sc => {
    const keepClose = !!a['keep-close'] || a.action === 'booking' || a.action === 'order' || sc?.fits?.includes('close');
    const exclude = [...excluded, ...(sc?.avoidMoments || []), ...(keepClose ? closingMoments : [])];
    if (!wantsMotion(a)) return { seed: options.seed, picks: [], notes: [] };
    // beside a scene one moment at most: the scene is the page's peak
    return deal(idx.moments, { ...options, ...(sc ? { count: 1 } : {}), exclude, used: base.n + (sc?.webgl || 0) });
  };
  let scene = a.scene && a.scene !== true ? String(a.scene) : null;
  let sceneMeta, dealtScene;
  if (scene === 'deal') {
    dealtScene = sceneFor(a, page, tone, hist);
    sceneMeta = dealtScene.scene;
    scene = sceneMeta?.id || null;
  } else if (scene) {
    sceneMeta = readScenes().find(sc => sc.id === scene);
    if (!sceneMeta) {
      console.error('pick: unknown scene ' + scene + ', reserving one WebGL context');
      sceneMeta = { id: scene, webgl: 1 };
    }
  }
  const ctx = { n: base.n + (sceneMeta?.webgl || 0) };
  let out;
  // a scene and one moment may share a page in different thirds: beside a scene the moment is never one that sits in
  // the scene's own third (a closing moment under a closing scene is already out)
  try { out = beside(sceneMeta); } catch (e) { die(e.message); }
  const sceneThird = sceneMeta ? thirdOf(sceneMeta) : null;
  const thirds = {};
  for (const [i, p] of out.picks.entries()) {
    const own = thirdOf(p);
    thirds[p.id] = !sceneThird ? own : own === 'last' && sceneThird !== 'last' ? 'last' : sceneThird === 'middle' ? (i === 0 && p.intensity !== 'quiet' ? 'first' : 'last') : sceneThird === 'first' ? 'middle' : 'middle';
  }
  const fetch = fetchCount(sceneMeta, has) || Math.max(0, ...out.picks.map(p => fetchCount(p, has)));
  if (a.json && !out.picks.length) console.error('moment none');
  out.notes.forEach(n => console.error(n));
  if (a.history && a.history !== true && !a['no-record']) {
    const at = new Date().toISOString();
    hist.moments = [...(hist.moments || []), ...out.picks.map(p => ({ id: p.id, at, seed: out.seed }))].slice(-200);
    writeHistory(a.history, hist);
  }
  const rides = {};
  let statement = !!sceneMeta?.fits?.includes('statement');
  const rideRoll = rng(out.seed + ':headings');
  for (const [i, m] of out.picks.entries()) {
    if (!headingMoments.has(m.id)) continue;
    // word-highlight needs 12 to 40 words, which an h2 (8 at most) never holds: it lights the statement paragraph of the
    // main claim, else the close's lead, never an h2 of a content section (r10 Pebble)
    if (m.id === 'word-highlight') { rides[m.id] = statement ? 'close' : 'statement'; statement = true; continue; }
    if (carry.has('words') && !statement && rideRoll() < 1 / 3) { rides[m.id] = 'statement'; statement = true; }
    else rides[m.id] = i > 0 && !sceneMeta?.fits?.includes('close') && !out.picks.some(p => p.fits.length === 1 && p.fits[0] === 'closing') && rideRoll() < 0.5 ? 'close' : 'h2';
  }
  const gl = ctx.n + out.picks.reduce((t, p) => t + (p.webgl || 0), 0);
  if (a.json) console.log(JSON.stringify({ seed: out.seed, page, tone: tone || null, rides, thirds, sceneThird, fetch, sceneHold: sceneMeta?.hold ?? null, sceneFits: sceneMeta?.fits || [], scene: dealtScene ? (dealtScene.scene ? dealtScene.scene.id : null) : scene, ...(dealtScene?.words ? { sceneWords: true } : {}), ...(dealtScene?.shows ? { sceneShows: dealtScene.shows } : {}), contexts: { page: ctx.n, moments: gl - ctx.n, budget: BUDGET }, picks: out.picks.map((p, i) => ({ id: p.id, kind: p.kind, fits: p.fits, intensity: p.intensity, early: i === 0 && p.intensity !== 'quiet' && p.fits.some(f => f !== 'closing'), trigger: p.trigger, webgl: p.webgl, phone: p.phone, phoneRuns: !!p.phoneRuns, pointerOnly: !!p.pointerOnly, needs: p.needs, text: p.text || null })) }));
  else {
    console.log(`seed ${out.seed} Â· page ${page}${tone ? ' Â· tone ' + tone : ''} Â· live WebGL contexts ${gl} of ${BUDGET}`);
    if (dealtScene) console.log(sceneLine(dealtScene.scene) + (dealtScene.shows ? `\n   shows the turn's ${dealtScene.shows}` : ''));
    if (!out.picks.length) { console.log('moment none'); return; }
    out.picks.forEach((p, i) => console.log(`${i + 1}. ${p.id.padEnd(20)} ${p.kind} Â· ${p.fits.join('/')} Â· ${p.intensity}${i === 0 && p.intensity !== 'quiet' && p.fits.some(f => f !== 'closing') ? ' Â· place it in the first three screens' : ''}${p.fits.length === 1 && p.fits[0] === 'closing' ? ' Â· the close: the footer keeps its links row only' : ''}${p.webgl ? ' Â· one WebGL context' : ''}${p.needs?.photo ? ' Â· needs a photograph' : ''}${p.phoneRuns ? ' Â· runs on a phone' : ''}${p.pointerOnly ? ' Â· the extra: it answers a mouse only' : ''}\n   ${p.look}${rides[p.id] ? '\n   ' + rideLine(rides[p.id]) + textRule(p.text) : p.needs?.words ? '\n   the copy: ' + p.needs.words.replace('the closing section of its own', 'the close') + textRule(p.text) : ''}`));
    console.log("Give each moment a different content section. Write its id, section and purpose in the plan and use the indicated copy count.");
    console.log('Dealt again to swap one moment: take one of these, keep the others, and write it on the plan comment\'s moments line as "<id> (re-dealt for <the old id>)"; the gate\'s deal-drift reads that line.');
  }
}

/* ------------------------------------------------------------------ serve */
// lib/serve.mjs: 127.0.0.1 only, GET and HEAD, nothing outside the served folder (links and junctions followed first)
async function server(port, root = ROOT) {
  const srv = createStaticServer(root);
  await listenLocal(srv, port, port);
  return srv;
}
async function cmdServe(a) {
  const port = +(a.port || 5720);
  if (port < 5720 || port > 5729) die('serve: use a port from 5720 to 5729');
  await server(port);
  console.log(`serving ${ROOT} at http://127.0.0.1:${port}/  (demos: /assets/moments/<id>/demo.html, gallery: /assets/moments/gallery.html)`);
}

/* ------------------------------------------------------------------ gallery */
function cmdGallery() {
  const idx = readIndex();
  const shown = idx.moments.filter(m => !m.retired);
  const rows = shown.map(m => `<li><a href="${m.id}/demo.html"><b>${m.name}</b> <span>${m.kind} Â· ${m.fits.join(', ')} Â· ${m.trigger} Â· ${m.intensity}${m.webgl ? ' Â· WebGL' : ''} Â· ${(m.tones || []).join(', ')}</span><p>${m.look}</p><p class="ph">Phone: ${m.phone} Reduced motion: ${m.reduced}</p></a></li>`).join('\n');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Moments</title>
<style>body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#111;background:#fff;padding:48px 24px}h1{font-size:28px;font-weight:500;margin:0 0 8px}p.lead{color:#555;margin:0 0 32px;max-width:60ch}ul{list-style:none;padding:0;margin:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(320px,1fr))}li a{display:block;padding:16px 20px;border:1px solid #e5e5e5;border-radius:12px;color:inherit;text-decoration:none}li a:hover{border-color:#999}li b{font-weight:500}li span{display:block;color:#666;font-size:13px;margin:2px 0 6px}li p{margin:0;color:#333;font-size:14px}li p.ph{margin-top:6px;color:#666;font-size:13px}</style></head>
<body><h1>Moments</h1><p class="lead">${shown.length} creative moments, dealt by fit: each carries tones (warm, editorial, product, tech, playful) and an intensity, and every kind takes the tones and intensities that fit it (references/moments.md, The fit rule). Each link is a full demo page; the moment is marked data-moment in its source.</p><ul>${rows}</ul></body></html>`;
  writeFile(path.join(DIR, 'gallery.html'), html);
  console.log(`wrote ${path.join(DIR, 'gallery.html')} (${shown.length} moments)`);
}

/* ------------------------------------------------------------------ shoot */
function findChrome() {
  const f = findBrowser();
  if (!f) throw new Error('no Chrome found (set CHROME_PATH)');
  return f;
}
// text from a page (its console, a failure note) and file names, shown in the contact sheet as text, never as markup
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// a profile stays in the OS temp folder or the project: a relative --profile that leads out of this folder (or the folder
// itself) goes to .taste-skill/chrome-<name>
const inProject = (p, name) => {
  const abs = path.resolve(p), rel = path.relative(process.cwd(), abs);
  const out = !path.isAbsolute(p) && (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel));
  if (rel !== '' && !out) return abs;
  const to = path.join(process.cwd(), '.taste-skill', 'chrome-' + name);
  console.error(`${name}: --profile ${p} ${out ? 'leads outside the project folder' : 'is the project folder itself'}; using ${to} (a profile goes in the OS temp folder or the project's .taste-skill folder)`);
  return to;
};
async function cmdShoot(a) {
  const out = a.out && a.out !== true ? path.resolve(a.out) : die('shoot: pass --out <dir>');
  // default Chrome profile folder: --profile, else $TASTE_SKILL_TMP/chrome/<tool>-<pid>, else a fresh folder under the system temp dir
  const defaultProfile = () => process.env.TASTE_SKILL_TMP ? path.join(process.env.TASTE_SKILL_TMP, 'chrome', 'moments-' + process.pid) : path.join(os.tmpdir(), 'taste-skill-moments-' + process.pid);
  const profile = a.profile && a.profile !== true ? inProject(a.profile, 'moments') : defaultProfile();
  const port = +(a.port || 5720);
  const widths = (list(a.widths) || ['1440', '390']).map(Number);
  const states = list(a.states) || ['start', 'middle', 'end'];
  const idx = readIndex();
  const only = list(a.only);
  let moments = idx.moments.filter(m => !only || only.includes(m.id));
  if (a.url && a.url !== true) { const rel = String(a.url).replace(/^\/+/, ''); moments = [{ id: path.basename(rel, '.html'), demo: rel, states: { start: { see: true, wait: 400 }, middle: { see: true, wait: 400 }, end: { see: true, wait: 900 } } }]; }
  if (!moments.length) die('shoot: no moment matches --only');
  ensureDir(out);
  const srv = await server(port);
  const W0 = widths[0], H0 = W0 < 600 ? 844 : 900;
  // a fresh profile folder under --profile, removed at close; the protocol over a pipe, no debugging port (lib/browser.mjs)
  let chrome;
  try { chrome = startChrome({ exe: findChrome(), base: profile, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, `--window-size=${W0},${H0}`] }); }
  catch (e) { srv.close(); die('shoot: ' + e.message); }
  const kill = () => chrome.kill();
  const guard = setTimeout(() => { console.error('shoot: timed out'); kill(); process.exit(2); }, 20 * 60 * 1000);
  const report = [];
  try {
    await chrome.ready;
    const subs = [];
    chrome.on(m => subs.forEach(f => f(m)));
    const send = chrome.send;
    const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
    const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
    const S = async (m, p) => { const r = await send(m, p, sessionId); if (r.error) throw new Error(`${m}: ${r.error.message}`); return r.result; };
    const ev = async x => (await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result.value;
    let logs = [];
    subs.push(m => {
      if (m.sessionId !== sessionId) return;
      if (m.method === 'Runtime.exceptionThrown') logs.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
      if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push(`${m.params.type}: ${m.params.args.map(x => x.value ?? x.description ?? '').join(' ').slice(0, 200)}`);
    });
    await S('Page.enable'); await S('Runtime.enable');
    if (a.reduced) await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    let loaded;
    subs.push(m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired' && loaded) loaded(); });
    for (const m of moments) {
      for (const W of widths) {
        const VH = W < 600 ? 844 : 900;
        await S('Emulation.setDeviceMetricsOverride', { width: W, height: VH, deviceScaleFactor: 1, mobile: W < 600 });
        for (const st of states) {
          const spec = m.states[st] || {};
          logs = [];
          const url = `http://127.0.0.1:${port}/${m.demo || `assets/moments/${m.id}/demo.html`}`;
          const waitLoad = new Promise(r => { loaded = r; });
          await S('Page.navigate', { url });
          await Promise.race([waitLoad, sleep(15000)]);
          await ev(`new Promise(r => { const t = performance.now(); (function w() { if (document.documentElement.dataset.momentsReady != null || performance.now() - t > 6000) r(); else setTimeout(w, 30); })(); })`);
          await ev('document.fonts ? Promise.race([document.fonts.ready.then(() => 1), new Promise((r) => setTimeout(r, 5000, 0))]) : 1');
          // the state: a scroll position relative to the moment's box, then a pointer path, then a wait
          await ev(`(async () => {
            const st = ${JSON.stringify(spec)};
            const el = document.querySelector('[data-moment]');
            if (!el) return;
            const vh = innerHeight; const r = el.getBoundingClientRect(); const top = r.top + scrollY;
            let y = scrollY;
            if (st.p != null) y = top + st.p * Math.max(0, r.height - vh);
            else if (st.view != null) y = top - (vh - st.view * (vh + r.height));
            else if (st.see) y = r.height < vh ? top - (vh - r.height) / 2 : top;
            if (st.y != null) y = top + st.y;
            scrollTo(0, Math.max(0, Math.round(y)));
          })()`);
          if (spec.pointer) {
            const { result: { objectId } } = await S('Runtime.evaluate', { expression: 'globalThis' });
            let box;
            try {
              const { result } = await S('Runtime.callFunctionOn', {
                objectId,
                functionDeclaration: function (selector) {
                  const el = document.querySelector('[data-moment]');
                  const target = (selector && el.querySelector(selector)) || el;
                  const rect = target.getBoundingClientRect();
                  return [rect.left, rect.top, rect.width, rect.height];
                }.toString(),
                arguments: [{ value: spec.pointer.target || null }],
                returnByValue: true,
              });
              box = result.value;
            } finally {
              await S('Runtime.releaseObject', { objectId }).catch(() => {});
            }
            if (!Array.isArray(box)) { console.log(`${m.id}-${W}-${st}: no box for the pointer`); continue; }
            const [x0, y0, w, h] = box;
            const from = spec.pointer.from || [0.3, 0.5], to = spec.pointer.to || from, n = spec.pointer.moves || 1;
            for (let i = 0; i <= n; i++) {
              const t = n ? i / n : 1;
              const x = x0 + w * (from[0] + (to[0] - from[0]) * t), y = y0 + h * (from[1] + (to[1] - from[1]) * t);
              await S('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(x), y: Math.round(y) });
              await sleep(spec.pointer.step || 24);
            }
          }
          await sleep(spec.wait ?? 400);
          const { data } = await S('Page.captureScreenshot', { format: 'png' });
          const name = `${m.id}-${W}-${st}${a.reduced ? '-reduced' : ''}.png`;
          writeFile(path.join(out, name), Buffer.from(data, 'base64'));
          if (a.probe && a.probe !== true) { try { console.log(`  probe: ${JSON.stringify(await ev(String(a.probe)))}`); } catch (e) { console.log(`  probe failed: ${e.message}`); } }
          const failed = await ev(`[...document.querySelectorAll('[data-moment-failed]')].map(e => e.dataset.moment + ': ' + e.dataset.momentFailed).join('; ')`);
          const gl = await ev(`document.querySelectorAll('canvas').length`);
          // the still rule: under reduced motion, and on a phone width unless the moment runs there
          // (meta.phoneRuns), the host says so and nothing runs
          const still = await ev(`(() => { const el = document.querySelector('[data-moment]'); return (el && el.dataset.momentStill) || ''; })()`);
          const running = await ev(`document.getAnimations().filter(x => x.playState === 'running' && x.effect && x.effect.target && x.effect.target.closest && x.effect.target.closest('[data-moment]')).length`);
          const expectStill = a.reduced || (W < 640 && !m.phoneRuns);
          const note = expectStill && (still !== (a.reduced ? 'reduced' : 'phone') || running) ? `  STILL? mark "${still}", ${running} running` : '';
          report.push({ id: m.id, w: W, state: st, file: name, failed, canvases: gl, still, running, logs: [...new Set(logs)].slice(0, 6) });
          console.log(`${name}${still ? '  still:' + still : ''}${note}${failed ? '  FAILED ' + failed : ''}${logs.length ? '  ' + [...new Set(logs)].slice(0, 3).join(' | ') : ''}`);
        }
      }
    }
    try { await Promise.race([send('Browser.close'), sleep(3000)]); } catch { /* closing */ }
  } catch (e) {
    console.error('shoot:', e.message);
    process.exitCode = 1;
  } finally {
    clearTimeout(guard);
    await chrome.close();
    srv.close();
  }
  // contact sheet
  const byMoment = new Map();
  report.forEach(r => { if (!byMoment.has(r.id)) byMoment.set(r.id, []); byMoment.get(r.id).push(r); });
  const sheet = `<!doctype html><html><head><meta charset="utf-8"><title>moment shots</title><style>body{margin:0;padding:24px;font:14px system-ui;background:#eee;color:#111}h2{font-weight:500;margin:32px 0 8px}div.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}figure{margin:0}img{display:block;border:1px solid #ccc;background:#fff;max-height:420px}figcaption{color:#555;font-size:12px;margin-top:4px}.bad{color:#b00}</style></head><body><h1 style="font-weight:500">Moments: ${moments.length} Ã— ${widths.join('/')} Ã— ${states.join('/')}${a.reduced ? ' (reduced motion)' : ''}</h1>${[...byMoment].map(([mid, rows]) => `<h2>${esc(mid)}</h2><div class="row">${rows.map(r => `<figure><img src="${esc(encodeURIComponent(r.file))}" alt=""><figcaption>${esc(r.w)} Â· ${esc(r.state)}${r.failed ? ` <span class="bad">${esc(r.failed)}</span>` : ''}${r.logs.length ? ` <span class="bad">${esc(r.logs.join(' | '))}</span>` : ''}</figcaption></figure>`).join('')}</div>`).join('')}</body></html>`;
  writeFile(path.join(out, 'index.html'), sheet);
  writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 1));
  console.log(`contact sheet: ${path.join(out, 'index.html')}`);
}

/* ------------------------------------------------------------------ sheet: a contact sheet of the shots already in --out */
function cmdSheet(a) {
  const out = a.out && a.out !== true ? path.resolve(a.out) : die('sheet: pass --out <dir>');
  const files = fs.readdirSync(out).filter(f => /\.png$/i.test(f)).sort();
  const by = new Map();
  for (const f of files) {
    const m = f.match(/^(.+?)-(\d+)-(start|middle|end)(-reduced)?\.png$/);
    if (!m) continue;
    if (!by.has(m[1])) by.set(m[1], []);
    by.get(m[1]).push({ file: f, w: m[2], state: m[3] + (m[4] || '') });
  }
  const order = { start: 0, middle: 1, end: 2 };
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>moment shots</title><style>body{margin:0;padding:24px;font:14px system-ui;background:#eee;color:#111}h2{font-weight:500;margin:32px 0 8px}div.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}figure{margin:0}img{display:block;border:1px solid #ccc;background:#fff;max-height:420px}figcaption{color:#555;font-size:12px;margin-top:4px}</style></head><body><h1 style="font-weight:500">Moments: ${by.size} (${files.length} shots)</h1>${[...by].map(([id, rows]) => `<h2>${esc(id)}</h2><div class="row">${rows.sort((x, y) => (+y.w - +x.w) || (order[x.state.split('-')[0]] - order[y.state.split('-')[0]])).map(r => `<figure><img src="${esc(encodeURIComponent(r.file))}" alt="" loading="lazy"><figcaption>${esc(r.w)} Â· ${esc(r.state)}</figcaption></figure>`).join('')}</div>`).join('')}</body></html>`;
  writeFile(path.join(out, 'index.html'), html);
  console.log(`contact sheet: ${path.join(out, 'index.html')} (${files.length} shots, ${by.size} moments)`);
}

/* ------------------------------------------------------------------ check: a built page, read as text */
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'stop', 'use']);
const CARDISH = /(^|\s)(card|plan|result|knock|bento)(\s|$)|data-card/;
// the page's moments: id, whether one sits in a card, a caption inside it (a figcaption under a visual)
export function auditPage(html) {
  const found = [];
  const stack = [];
  const tag = /<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  let m;
  const body = html.replace(/<!--[\s\S]*?--!?>/g, ' ')
    .replace(/(<(script|style)(?=[\t\n\f\r />])[^>]*>)[\s\S]*?(<\/\2(?=[\t\n\f\r />])(?:[^>"']|"[^"]*"|'[^']*')*>)/gi, '$1 $3');
  while ((m = tag.exec(body))) {
    const [, close, name, attrs] = m, n = name.toLowerCase();
    if (close) {
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i].n === n) { stack.length = i; break; }
      continue;
    }
    const cls = (attrs.match(/class\s*=\s*"([^"]*)"/) || [])[1] || '';
    const el = { n, cls, card: CARDISH.test(cls) || /data-card/.test(attrs) };
    const dm = attrs.match(/data-moment\s*=\s*"([^"]+)"/);
    if (n === 'figcaption') { const host = [...stack].reverse().find(x => x.moment); if (host) host.moment.captions++; }
    if (dm) {
      el.moment = { id: dm[1], inCard: el.card || stack.some(x => x.card), captions: 0 };
      found.push(el.moment);
    }
    if (!VOID.has(n) && !/\/\s*$/.test(attrs)) stack.push(el);
  }
  return found;
}
function cmdCheck(a) {
  const file = a._[1] ? path.resolve(a._[1]) : die('check: pass the page, node moments.mjs check <page.html>');
  if (!fs.existsSync(file)) die(`check: no such file ${file}`);
  const html = fs.readFileSync(file, 'utf8');
  const idx = readIndex();
  const byId = new Map(idx.moments.map(m => [m.id, m]));
  const pg = pageKind(a.page || a.type);
  const faults = [], warns = [];
  if (pg && !pg.page) faults.push(pg.none);
  const found = auditPage(html);
  if (found.length && !pg) warns.push('pass --page <kind> to check the page kind and the WebGL budget');
  const counted = found.filter(f => byId.get(f.id)?.counts !== false);
  if (counted.length > 2) faults.push(`${counted.length} moments on the page (at most two on a long page)`);
  const ids = found.map(f => f.id);
  ids.filter((id, i) => ids.indexOf(id) !== i).forEach(id => faults.push(`${id} twice`));
  let gl = 0;
  for (const f of found) {
    const m = byId.get(f.id);
    if (!m) { faults.push(`${f.id} is not a moment (assets/moments/index.json)`); continue; }
    if (m.retired) faults.push(`${f.id} is retired (${m.retired})`);
    // m.pages: every kind the deal can reach, with or without a --tone (kindsFor)
    if (pg && pg.page && !m.retired && !(m.pages || []).includes(pg.page)) faults.push(`${f.id} does not fit a ${pg.page} page (its tones ${(m.tones || []).join(', ')}, ${m.intensity}${m.webgl ? ', WebGL' : ''}; a ${pg.page} page takes ${FIT[pg.page].tones.join(', ')}, ${FIT[pg.page].intensity.join(', ')})`);
    if (f.inCard) faults.push(`${f.id} sits in a card: nothing on a card moves on scroll`);
    if (f.captions) faults.push(`${f.id} holds a figcaption: no caption under a visual`);
    gl += m.webgl || 0;
  }
  for (const f of found) for (const g of found) {
    if (f === g) continue;
    const m = byId.get(f.id), n = byId.get(g.id);
    if (m && n && f.id < g.id) {
      if ((m.avoidWith || []).includes(n.id) || (n.avoidWith || []).includes(m.id)) faults.push(`${f.id} and ${g.id} avoid each other`);
      else if (m.counts !== false && n.counts !== false && !canShare(m, n)) faults.push(`${f.id} and ${g.id} do not share a page: two of one kind are one statement and one section, one pointer moment a page, one WebGL moment a page`);
    }
  }
  const known = counted.map(f => byId.get(f.id)).filter(Boolean);
  if (known.length && !known.some(m => m.phoneRuns)) warns.push('no moment on the page runs on a phone: deal again (every moment but liquid-hover and cursor-spotlight runs there)');
  if (known.some(m => m.pointerOnly)) warns.push('a dealt moment must also work without a mouse');
  const ctx = pageContexts({ scene: a.scene && a.scene !== true ? a.scene : null, effects: list(a.effects) || [], contexts: a.contexts });
  for (const f of found) if (ctx.avoid.includes(f.id)) faults.push(`${f.id} is in the avoidMoments of the scene ${a.scene} (assets/scenes/${a.scene}/meta.json)`);
  if (ctx.n + gl > BUDGET) faults.push(`${ctx.n + gl} live WebGL contexts (${ctx.n} on the page, ${gl} in moments), the cap is ${BUDGET}`);
  if (found.length) {
    if (!/moments\.js|system\.js/.test(html)) faults.push('no loader: the page names neither assets/moments/moments.js nor system.js');
    if (!/classList\.add\('mo-js'\)/.test(html)) warns.push("the head line (mo-js and the 2.5 s mo-safe timer) is missing: a hidden-until-mounted moment may flash");
    if (!/rel="modulepreload"[^>]*moments\.js/.test(html)) warns.push('no modulepreload for moments.js and the dealt moment');
  }
  console.log(`${path.basename(file)}: ${found.length} moment(s) ${ids.join(', ') || '-'} Â· WebGL ${ctx.n + gl} of ${BUDGET}`);
  faults.forEach(f => console.log('  FAULT ' + f));
  warns.forEach(w => console.log('  WARN  ' + w));
  if (!faults.length) console.log('  ok');
  process.exitCode = faults.length ? 1 : 0;
}

/* ------------------------------------------------------------------ main (only when run, not when `deal` is imported) */
// a path compared by its real location, so a symlinked install (install.sh) is the same file
const realOf = (p) => { try { return fs.realpathSync(p).toLowerCase(); } catch { return path.resolve(p).toLowerCase(); } };
const isMain = process.argv[1] && realOf(process.argv[1]) === realOf(fileURLToPath(import.meta.url));
if (isMain) {
  const a = parseArgs(process.argv.slice(2));
  const cmd = a._[0];
  if (cmd === 'index') buildIndex();
  else if (cmd === 'sheet') cmdSheet(a);
  else if (cmd === 'list') cmdList(a);
  else if (cmd === 'pick') cmdPick(a);
  else if (cmd === 'scene') cmdScene(a);
  else if (cmd === 'check') cmdCheck(a);
  else if (cmd === 'gallery') cmdGallery();
  else if (cmd === 'serve') cmdServe(a);
  else if (cmd === 'shoot') cmdShoot(a);
  else if (cmd) die(`unknown command "${cmd}"`);
  else console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(1).join('\n'));
}

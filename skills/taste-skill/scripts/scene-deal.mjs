#!/usr/bin/env node
/*
  scene-deal.mjs - the page's one big piece and the scene role of every section (start.mjs plan prints both and keeps
  them in plan.json as big: { id, row, how } and scenes: [{ id, role, heading }]).

  The big piece, by brief:
    software, tech without a device     screen             the app's own view full bleed, stepping through its states
    a product, a device                 product-turn       the object modelled in code with the three kit, turning
                                        exploded-assembly  when the brief names its parts
                                        photo-bleed        with the client's own photographs of the goods
    a place, a service, a portfolio     photo-bleed        the hero picture full bleed and one or two full-bleed returns
      without photographs               scene-map          a drawn map or scene (tools/draw.mjs), never beside photographs
    a pure type brand                   wordmark           the name drawn at page width
    a game                              photo-bleed with its art in hand, scene-map for its drawn world
  It stands in the hero when the hero's picture idea is the same thing, else pinned on the turn's row. The builder
  marks it data-big="<id>".

  The scene roles (data-scene on each section): bleed, display, object, screen, split, quiet, practical. Heading roles:
  display (8 to 14vw, one line), statement (5.5 to 7vw), quiet (caption size); half the headings at most are quiet. Dealt so that at least three scenes after the hero are bleed, object or
  screen (the big piece counts), at least two headings after the hero are display or statement (three to six
  statements a page), one or two scenes are quiet, at most two are practical and those near the end, a display line
  stands one to three times on a place, a studio or a game, and no two neighbours share a role.
*/
import { color } from '../assets/effects/fx.js';

const PARTS = /\b(?:parts?|inside|modular|repairable|repair|assembl\w+|comes apart|exploded|layers?)\b/i;

export const BIG_IDS = ['product-turn', 'exploded-assembly', 'thrown-piece', 'screen', 'photo-bleed', 'scene-map', 'wordmark', 'terrain-flyover'];
const BIG_ROLE = { 'product-turn': 'object', 'exploded-assembly': 'object', 'thrown-piece': 'object', screen: 'screen', 'photo-bleed': 'bleed', 'scene-map': 'bleed', 'terrain-flyover': 'bleed', wordmark: 'display' };
// the picture idea family that is the same thing as the big piece (then the hero holds it)
const SAME = { 'product-turn': ['three'], 'exploded-assembly': ['three'], 'thrown-piece': ['three'], 'terrain-flyover': ['three'], screen: ['screen'], 'photo-bleed': ['photo'], 'scene-map': ['drawn'], wordmark: ['type'] };
// the 3D objects (the three kit's object pieces)
export const THREE_OBJECTS = ['product-turn', 'exploded-assembly', 'thrown-piece'];

/* the glazes of a thrown piece (fix-38b): the ones the brief names, else the kit's four presets (white, celadon,
   amber, black), as many as the brief counts ("glazed in four colours"), two to four. Each glaze's colour is a ground
   the stage takes in turn: plan.json big.glazes [{ name, hex }] */
const GLAZE = [
  ['white', /\b(?:white|chalk|milk|cream|shino|porcelain white)\b/i, '#ebe6dc'], ['celadon', /\bceladon\b/i, '#9fb39a'],
  ['green', /\b(?:green|sage|moss|olive|ash glaze)\b/i, '#6e7f55'], ['blue', /\b(?:blue|cobalt|indigo)\b/i, '#33496f'],
  ['amber', /\b(?:amber|honey|ochre|yellow)\b/i, '#a5622a'], ['tenmoku', /\b(?:tenmoku|temmoku|hare'?s fur)\b/i, '#4a2a17'],
  ['rust', /\b(?:rust|iron red|red|terracotta)\b/i, '#8e3b24'], ['black', /\b(?:black|charcoal|ink)\b/i, '#1f1c19'],
];
const PRESET_GLAZES = ['white', 'celadon', 'amber', 'black'];
const COUNT = { two: 2, three: 3, four: 4, five: 5, six: 6, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 };
/* the ground a glaze's beat stands on (fix-39 deal item 6; r19 Halde's builder: one line kept the piece off a ground of
   its own glaze while glaze grounds asked for the stage in each glaze's colour, so he used a deeper tone): the same hue,
   a deeper tone for a light glaze and a lighter one for a dark glaze (OKLCH lightness 0.2 away, chroma kept), so the glazed
   piece stays visible on it */
export function glazeGround(hex) {
  try { const [L, C, h] = color.lch(hex); return color.hex(color.fromLch([L >= 0.55 ? L - 0.2 : Math.min(0.62, L + 0.22), Math.min(C, 0.12), h])); } catch { return hex; }
}
export function glazesOf(brief = '') {
  const b = String(brief);
  // only colour words near glaze words count (a "white van" is no glaze)
  const near = (b.match(/[^.]*\bglaz\w*[^.]*/gi) || []).join(' ');
  const named = GLAZE.filter(([, re]) => re.test(near)).map(([n]) => n);
  const n = Math.min(4, Math.max(2, COUNT[(/\b(two|three|four|five|six|[2-6])\s+(?:glazes|colou?rs)\b/i.exec(b) || [])[1]?.toLowerCase()] || 4));
  const names = named.length >= 2 ? named.slice(0, 4) : [...new Set([...named, ...PRESET_GLAZES])].slice(0, n);
  return names.map((name) => ({ name, hex: GLAZE.find(([g]) => g === name)[2] }));
}

/* o: page, brief, physical, software UI (ui), photoPage, photoRich (the page is carried by photographs of the goods),
      typeBrand, art, picture { id, family }, heroRow, turnRow, afterHero (the first row after the hero), architecture { id, holds },
      returns (the picture idea's returns) */
export function dealBig(o = {}) {
  const page = String(o.page || ''), brief = String(o.brief || ''), pic = o.picture || {};
  let id, why;
  if (pic.id === 'three terrain-flyover') { id = 'terrain-flyover'; why = 'the picture idea is the relief of the place with its route'; }
  else if (pic.id === 'three thrown-piece') { id = 'thrown-piece'; why = 'thrown goods without photographs of the client\'s own: the piece modelled in code, thrown, dipped and glazed'; }
  else if (page === 'software' || (page === 'tech' && !o.physical)) { id = 'screen'; why = 'software shows its own screen'; }
  else if (page === 'product' || page === 'tech') {
    if ((o.photoRich || pic.family === 'photo' && o.picked) && pic.family !== 'three') { id = 'photo-bleed'; why = 'the client\'s own photographs of the goods carry the page (no render of the same goods beside them)'; }
    else if (PARTS.test(brief) && page === 'tech' || /\b(?:inside|modular|repairable|comes apart|exploded)\b/i.test(brief) || pic.id === 'three exploded-assembly') { id = 'exploded-assembly'; why = 'the brief names the parts of the object'; }
    else { id = 'product-turn'; why = 'a physical object: shown whole, large and turning'; }
  } else if (o.typeBrand && pic.family !== 'photo') { id = 'wordmark'; why = 'a type brand: the letters are the picture'; }
  else if (page === 'gaming') { id = o.art ? 'photo-bleed' : 'scene-map'; why = o.art ? 'the game\'s own art full bleed' : 'the game\'s world, drawn'; }
  else if (o.photoPage || pic.family === 'photo') { id = 'photo-bleed'; why = 'a ' + (page || 'page') + ' with photographs shows them edge to edge'; }
  else if (pic.family === 'type' || o.typeBrand) { id = 'wordmark'; why = 'a type brand: the letters are the picture'; }
  else { id = 'scene-map'; why = 'no photographs and no product screen: the place or the work drawn in one hand'; }
  const inHero = (SAME[id] || []).includes(pic.family);
  const row = inHero ? (o.heroRow || 'the hero') : (o.turnRow || o.afterHero || o.heroRow || 'the hero');
  const ar = o.architecture || {};
  const back = (o.returns || []).length ? ' and comes back full bleed on ' + o.returns.join(' and ') : '';
  const glazes = id === 'thrown-piece' ? glazesOf(brief) : null, form = pic.shape || 'bowl';
  let how = {
    'thrown-piece': 'it opens on the finished ' + form + ' in the first glaze (a product shot), goes back to the wheel where the wet clay is pulled up, the glaze dip line climbs from the foot, then the glazes change (' + (glazes || []).map((g) => g.name).join(', ') + ') and the stage’s ground takes each glaze’s colour' + (ar.holds && !inHero ? ', as the pinned part of ' + ar.id : ''),
    'product-turn': 'turns with the scroll while its qualities pass beside it' + (ar.id === 'snap-chapters' ? ', a new side at each chapter' : ar.holds && !inHero ? ', as the pinned part of ' + ar.id : ''),
    'exploded-assembly': 'comes apart along its axis and back together with the scroll while its parts are named',
    screen: 'steps through its states as the steps are named' + (ar.holds && !inHero ? ', as the pinned part of ' + ar.id : inHero ? '; the same screen returns in another state on the turn' : ''),
    'photo-bleed': (ar.id === 'zoom-through' ? 'opens from a window to the whole screen' : 'settles on load (scale 1.08 to 1) and drifts slower than the scroll') + back,
    'scene-map': 'the route draws with the scroll and the places on it appear in order',
    'terrain-flyover': 'the camera rides the route while the places on it are named',
    wordmark: 'the letters rise out of a mask on load; one word of the offer returns at page width later',
  }[id];
  // the screen in the hero never stands as a pale headline over a screenshot (fix-38 item 5; r17 and r18 Tracewell): one
  // of four treatments, dealt by the seed, each on the dark or the brand ground (heroGround, read by sceneGrounds)
  let heroGround = null;
  if (id === 'screen' && inHero) {
    const T = [
      ['the screen edge to edge on the dark ground, the headline over its quiet top left, the window running past the right and bottom edges', '--p-inv-bg'],
      ['the screen tilted back into depth (rotateX 12 to 18deg, its far edge smaller) on the dark ground, laid flat as the first scroll passes', '--p-inv-bg'],
      ['the product’s own object as display type: its name or its one number at display size across the width, the screen rising under it to the fold', '--p-inv-bg'],
      ...(o.brandOk ? [['the screen edge to edge on the brand ground (--p-accent, ink --p-accent-ink), the headline over its quiet part', '--p-accent']] : []),
    ];
    // (the treatment the dealt hero template can hold: live-demo's app fills the screen flat, so edge to edge on the dark
    // or the brand ground; centred's window under the headline only tilted back into depth on the dark ground, never a
    // flat window under a centred headline; short-rise (a tech page's one window hero) tilted or under the object as display
    // type; collage holds every one of them; fix-39 deal item 5)
    const TT = o.heroId === 'live-demo' ? T.filter((t) => /edge to edge/.test(t[0])) : o.heroId === 'centred' ? T.filter((t) => /tilted/.test(t[0])) : o.heroId === 'short-rise' ? T.filter((t) => /tilted|display type/.test(t[0])) : T;
    const pickT = TT[Math.floor(rng((o.seed ?? 1) + ':screen-hero')() * TT.length)];
    how = how + '; in the hero: ' + pickT[0] + ', never a pale headline over a screenshot';
    heroGround = pickT[1];
  }
  return { id, row, how, why, role: BIG_ROLE[id], inHero, ...(heroGround ? { heroGround } : {}), ...(glazes ?{ form, glazes, beats: ['finished ' + glazes[0].name, 'throw', 'dip', ...glazes.map((g) => 'glaze ' + g.name)] } : {}) };
}

const MAKE = {
  'product-turn': 'the three kit\'s product-turn piece (<skill>/references/three.md): the client\'s object modelled in code (the kit\'s bottle, can, jar or vase where it is one; otherwise your own lathe, tube and extrude profile on the piece\'s lights and materials), one light, real materials, its poster from scripts/three-poster.mjs',
  'exploded-assembly': 'the three kit\'s exploded-assembly piece (<skill>/references/three.md) pinned in a track of about 300svh, three to six parts named in HTML',
  'thrown-piece': 'the three kit\'s thrown-piece section: copy <skill>/assets/three/thrown-piece/ (vessel() in assets/three/kit.js; <skill>/references/three.md, Thrown piece), a pinned stage whose beats are the plan\'s big.beats (throw, dip, one a glaze), the glazes from big.glazes, procedural stoneware and glaze (no image files), one warm light, the palette-toned ground with its light pool and floor shadow, captions by data-three-caption, its poster from scripts/three-poster.mjs',
  screen: 'the product\'s own screen in HTML, edge to edge (scripts/ground.mjs make screen; references/grounds.md): no bezel, no glow, no floating cards; each state a real view of the app',
  'photo-bleed': 'the hero photograph edge to edge and the returns as full-bleed sections (references/picture-idea.md, Full-bleed returns: comp-bleed, photo-band, edge-split, colour-half), every photograph graded to one look; its words a type-only sc-caption over the picture’s dark area or a scrim, never a panel',
  'scene-map': 'node <skill>/tools/draw.mjs make map|scene --from index.html --ratio wide (references/drawing.md): one hand for the whole page, never beside photographs',
  'terrain-flyover': 'the three kit\'s terrain-flyover piece pinned in a track of about 260svh (references/three.md)',
  wordmark: 'node <skill>/scripts/type.mjs wordmark, set at the full page width (references/type-elements.md)',
};
export function bigLines(big, o = {}) {
  const out = [big.id + ' on ' + big.row + ' (' + big.why + '): ' + big.how + (big.inHero && !['product-turn', 'thrown-piece', 'screen'].includes(big.id) ? '' : '; where it is held, 4 to 8 screens with one new beat a screen, never a full screen with nothing new') + '. Mark it data-big="' + big.id + '"; it covers at least half of the 1440x900 screen where it stands and is the largest thing on the page.'];
  out.push('make: ' + MAKE[big.id]);
  if (big.glazes) out.push('beats: ' + big.beats.join(' · ') + '; glazes ' + big.glazes.map((g) => g.name + ' ' + g.hex).join(', ') + ' (the brief\'s, else the kit\'s presets): at each glaze beat the stage\'s ground takes a deeper or lighter tone of that glaze edge to edge (' + big.glazes.map((g) => g.name + ' on ' + glazeGround(g.hex)).join(', ') + ': the same hue, so the piece stays visible on it, never the glaze\'s own colour behind the piece) and the ink switches at the luminance midpoint; the section\'s data-ground stays the dealt token');
  if (big.glazes) out.push('mount: <div class="three" data-three="thrown-piece" data-three-poster="poster.webp" data-three-opts=\'' + JSON.stringify({ shape: big.form || 'bowl', glazes: big.glazes }) + '\'></div> (the plan\'s form and glazes as they are: piece.js reads { name, hex })');
  if (THREE_OBJECTS.includes(big.id)) out.push('photographs on this page show use and setting only (a desk, a hand, a room, the workshop, the material close up): never the same kind of goods from a photo library, which would show a second, different product beside the render (references/three.md)' + (big.id === 'thrown-piece' ? '; none at all where no right one exists (a museum piece or another maker\'s bowl is not this studio)' : ''));
  if ([...THREE_OBJECTS, 'terrain-flyover'].includes(big.id)) out.push('WebGL: starts in view, pauses off screen, pixel ratio 1.5 at most, a still poster before the start, on failure and under reduced motion');
  if (big.inHero && THREE_OBJECTS.includes(big.id) && o.architecture?.holds) out.push('It is hero and spine: the same model is what the architecture ' + o.architecture.id + ' holds' + (o.turnRow ? ' on ' + o.turnRow : '') + ' (one piece a page, carried from the hero: closer, turned, another side for each quality), never a second object or a photograph of it there');
  if (!big.inHero && o.architecture?.holds) out.push('It is what the architecture ' + o.architecture.id + ' holds on ' + big.row + ': one experience, the big piece inside its data-ar-track, never a second pin');
  return out;
}

const PRACTICAL = /^(?:pricing|plans?|faq|questions|booking|form|contact|closing-form|hours|event-list|timetable|comparison|compare-table|specs?|spec-table|details|logistics|visit)$/;
const PRACTICAL_RANK = (r, i, n) => (/(?:form|booking|contact)/.test(r.family) || r.form ? 4 : /pricing|plans?/.test(r.family) ? 3 : /hours|event-list|timetable|visit/.test(r.family) ? 2 : 1) + (i === n - 1 ? 0.5 : 0);
const WORDY = /^(?:editorial-statement|statement|manifesto|quote|testimonial|pull-quote|letter|story|about|closing-action|close|cta)$/;
const nothing = (s) => !s || /^nothing\.?$/i.test(String(s).trim());

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* rows: [{ id, family, shows, form }] hero first; big: dealBig's; o: page, physical, picture { id, family, comp }, heroSplit,
   returns (the picture idea's returns), turnRow, seed
   returns [{ id, role, heading }] */
export function dealScenes(rows = [], big = {}, o = {}) {
  const n = rows.length, page = String(o.page || ''), pic = o.picture || {};
  const rand = rng((o.seed ?? 1) + ':scenes');
  const role = new Array(n).fill(null), locked = new Array(n).fill(false);
  if (!n) return [];
  const SUBJECT = new Set(['bleed', 'object', 'screen']);
  const known = rows.some((r) => r.shows);                       // a section plan says what each row shows
  // the hero: what its picture idea is
  role[0] = pic.family === 'screen' ? 'screen' : pic.family === 'three' && pic.id !== 'three terrain-flyover' ? 'object' : pic.family === 'type' ? 'display' : o.heroSplit || /beside/.test(pic.id || '') ? 'split' : 'bleed';
  locked[0] = true;
  const bigAt = rows.findIndex((r) => r.id === big.row);
  if (bigAt > 0) { role[bigAt] = big.role; locked[bigAt] = true; }
  // the route scene of a place (start.mjs, plan.json big.also: the terrain flyover after a photograph hero): full bleed,
  // or a split beside a bleed hero (no two neighbours share a role), its heading a statement
  const routeAt = o.routeRow ? rows.findIndex((r) => r.id === o.routeRow) : -1;
  if (routeAt > 0 && routeAt !== bigAt) { role[routeAt] = role[routeAt - 1] === 'bleed' ? 'split' : 'bleed'; locked[routeAt] = true; }
  // the close's layout and its scene role agree (fix-36 item 4; r17 Tracewell: the close dealt split with a close
  // layout that has no picture): a close without a picture slot is a quiet scene, its large line and the button
  const closeAt = o.closePlain && n > 2 && bigAt !== n - 1 && !rows[n - 1].form ? n - 1 : -1;
  if (closeAt > 0) { role[closeAt] = 'quiet'; locked[closeAt] = true; }
  // practical: two at most and near the end (the last three rows), the form and the prices first; prices or hours earlier
  // on the page are set as plain lines beside a picture (a split) or in a quiet spread
  // (fix-40 deal item 8, no forms before the story: never in the first three scenes after the hero on a page of six or
  // more, only the last row on a shorter one; one form scene a page, a price list may be the second practical)
  const early = n >= 6 ? 4 : n - 1;
  const prac = rows.map((r, i) => ({ r, i })).filter(({ r, i }) => i > 0 && !locked[i] && i >= Math.max(1, early, n - 3 - (closeAt > 0 ? 1 : 0)) && (PRACTICAL.test(r.family || '') || r.form)).sort((a, b) => PRACTICAL_RANK(b.r, b.i, n) - PRACTICAL_RANK(a.r, a.i, n));
  const kept = [], FORMISH = (r) => r.form || /form|booking|contact|order/.test(r.family || '');
  for (const p of prac) { if (kept.length >= 2) break; if (kept.some((k) => Math.abs(k - p.i) === 1)) continue; if (FORMISH(p.r) && kept.some((k) => FORMISH(rows[k]))) continue; kept.push(p.i); role[p.i] = 'practical'; locked[p.i] = true; }
  // the subject scenes: three after the hero (the big piece counts, wherever it stands)
  const subjectRoles = page === 'software' || (page === 'tech' && !o.physical) ? ['screen', 'bleed', 'object'] : page === 'product' || page === 'tech' ? ['object', 'bleed'] : ['bleed', 'object'];
  const free = () => rows.map((r, i) => i).filter((i) => i > 0 && !role[i]);
  const subjects = () => role.filter((x, i) => i > 0 && SUBJECT.has(x)).length + (bigAt <= 0 && big.id && SUBJECT.has(big.role) ? 1 : 0);
  const back = (o.returns || []).join(' ');
  const want = (i) => {
    const r = rows[i], third = i / Math.max(1, n - 1);
    let s = nothing(r.shows) && rows.some((x) => x.shows) ? -2 : 1;
    if (/photo|gallery|picture|film|split|feature|showcase|product|demo|screen|view|map|bleed/.test(r.family || '')) s += 2;
    if (/bleed/.test(r.width || '')) s += 2;
    if (/middle third/.test(back) && third > 0.33 && third < 0.67) s += 1;
    if (/after the turn/.test(back) && o.turnRow && rows[i - 1]?.id === o.turnRow) s += 1.5;
    if (/the close/.test(back) && i === n - 1) s += 1.5;
    if (SUBJECT.has(role[i - 1]) && i - 1 > 0) s -= 1.5;
    if (SUBJECT.has(role[i + 1])) s -= 1.5;
    return s + rand() * 0.5;
  };
  // (a row takes a subject role only where one differs from both neighbours)
  const fits = (i) => subjectRoles.find((x) => x !== role[i - 1] && x !== role[i + 1]);
  for (let guard = 0; subjects() < 3 && guard < 12; guard++) {
    const i = free().filter(fits).sort((a, b) => want(b) - want(a))[0];
    if (i === undefined) break;
    role[i] = fits(i);
  }
  // (a short page whose rows are all taken: a practical scene gives way before the page loses its subject scenes)
  for (let guard = 0; subjects() < 3 && guard < 4; guard++) {
    const i = kept.pop(); if (i === undefined) break;
    role[i] = null; role[i] = fits(i) || 'split'; locked[i] = false;
  }
  // the rest: a display line where the row is words, a split where it shows something, a quiet spread between big ones
  const placeish = ['place', 'service', 'gaming'].includes(page);
  for (const i of free()) {
    const r = rows[i], around = [role[i - 1], role[i + 1]];
    const wordy = WORDY.test(r.family || '') || (known && nothing(r.shows));
    const pref = wordy ? (placeish ? ['display', 'quiet', 'split'] : ['quiet', 'split', 'display']) : SUBJECT.has(role[i - 1]) ? ['quiet', 'split', 'display'] : ['split', 'quiet', 'display'];
    role[i] = pref.find((x) => !around.includes(x)) || pref[0];
  }
  // the measured pages (16 studied): one or two quiet scenes on every page, a display line one to three times on a
  // place, a studio or a game and optional elsewhere (the object or the screen carries the scale there)
  const count = (x) => role.filter((y, i) => i > 0 && y === x).length;
  const open = (i, x) => i > 0 && !locked[i] && role[i - 1] !== x && role[i + 1] !== x;
  const swap = (from, to, back) => { const order = rows.map((r, i) => i).filter((i) => role[i] === from && open(i, to)); const i = back ? order.pop() : order.shift(); if (i === undefined) return false; role[i] = to; return true; };
  for (let g = 0; g < 8 && count('quiet') > 2; g++) if (!swap('quiet', 'split') && !(placeish && count('display') < 3 && swap('quiet', 'display')) && !subjectRoles.some((x) => swap('quiet', x))) break;
  for (let g = 0; g < 8 && count('display') > (placeish ? 3 : 1); g++) if (!swap('display', 'split') && !(count('quiet') < 2 && swap('display', 'quiet')) && !subjectRoles.some((x) => swap('display', x))) break;
  if (!count('quiet')) swap('split', 'quiet', true) || swap('display', 'quiet', true);
  if (placeish && n >= 6 && !count('display')) (count('quiet') > 1 && swap('quiet', 'display', true)) || swap('split', 'display', true);
  // the gate's count (fix-38 item 8; r18 builders: the deal gave two owning scenes after the hero, the gate's scene-flat
  // wants three): on a page of five sections or more, three sections after the hero where one thing owns the screen (a
  // bleed, an object, a screen or a page-wide display line); the big piece in the hero does not count there. A split or
  // a spare quiet scene (on a page of five, the only one: the gate wins) takes the owning role its neighbours leave
  const owning = () => role.filter((x, i) => i > 0 && (SUBJECT.has(x) || x === 'display')).length;
  if (n >= 5) for (let g = 0; g < 6 && owning() < 3; g++) {
    const quietN = role.filter((x, i) => i > 0 && x === 'quiet').length;
    const cand = rows.map((r, i) => i).filter((i) => i > 0 && !locked[i] && (role[i] === 'split' || (role[i] === 'quiet' && (quietN > 1 || n === 5))))
      .sort((a, b) => (role[a] === 'split' ? 0 : 1) - (role[b] === 'split' ? 0 : 1) || want(b) - want(a));
    let done = false;
    for (const i of cand) { const to = [...subjectRoles, 'display'].find((x) => x !== role[i - 1] && x !== role[i + 1]); if (to) { role[i] = to; done = true; break; } }
    if (!done) break;
  }
  // neighbours never share a role
  for (let i = 1; i < n; i++) if (role[i] === role[i - 1]) {
    const j = locked[i] && !locked[i - 1] ? i - 1 : i;
    const around = [role[j - 1], role[j + 1]];
    const pool = (SUBJECT.has(role[j]) ? [...subjectRoles, 'split'] : ['split', 'quiet', 'display', ...subjectRoles]).filter((x) => !around.includes(x));
    if (pool.length) role[j] = pool[0];
  }
  // headings: display where the line is the visual; statements where a chapter turns (three to six a page: the big
  // piece, the splits, every other subject scene); on the other scenes, about half, the heading is caption size (quiet)
  // because the picture is the big thing
  const heading = role.map((x, i) => i === 0 ? (pic.family === 'type' ? 'display' : o.heroQuiet ? 'quiet' : 'statement') : x === 'display' ? 'display' : i === bigAt || x === 'split' ? 'statement' : 'quiet');
  let flip = true;
  for (let i = 1; i < n; i++) if (SUBJECT.has(role[i]) && i !== bigAt) { heading[i] = flip ? 'statement' : 'quiet'; flip = !flip; }
  const st = () => heading.filter((h) => h === 'statement').length, loud = () => heading.filter((h, i) => i > 0 && h !== 'quiet').length;
  for (let i = 1; i < n && (st() < 3 || loud() < 2); i++) if (heading[i] === 'quiet' && (SUBJECT.has(role[i]) || role[i] === 'split')) heading[i] = 'statement';
  for (let i = n - 1; i > 0 && st() > 6; i--) if (heading[i] === 'statement' && i !== bigAt && SUBJECT.has(role[i])) heading[i] = 'quiet';
  for (let i = n - 1; i > 0 && loud() < 2; i--) if (role[i] === 'quiet' && !locked[i]) { role[i] = role[i - 1] === 'split' || role[i + 1] === 'split' ? 'display' : 'split'; heading[i] = role[i] === 'display' ? 'display' : 'statement'; }
  // a practical scene is a scene (fix-37 item 3; r17: "two forms in the middle of the page", "a pale pricing panel breaks
  // the palette"): its heading takes the statement role, the form or the prices stand at the scene's scale
  for (let i = 1; i < n; i++) if (role[i] === 'practical') heading[i] = 'statement';
  if (routeAt > 0 && routeAt !== bigAt) heading[routeAt] = 'statement';
  // at most half the headings are quiet (fix-37 item 2; r17: the display face stood once, in the hero): the subject
  // scenes that kept a caption-size heading take a statement, from the top of the page down
  const quietH = () => heading.filter((h) => h === 'quiet').length;
  for (let i = 1; i < n && quietH() > Math.floor(n / 2) && st() < 7; i++) if (heading[i] === 'quiet' && (SUBJECT.has(role[i]) || role[i] === 'split')) heading[i] = 'statement';
  return rows.map((r, i) => ({ id: r.id, role: role[i], heading: heading[i] }));
}

/* the back half keeps the story (fix-38 item 7; r18: "stages end by about frame 9 of 14; menus, pricing, FAQ and forms
   fall back to small type on flat grey; the close rarely calls back"). A second change in the back half: a practical
   scene that transforms (the menu fills as the week passes, the price follows a slider, the set sheet assembles in the
   chosen glaze), else a smaller held beat of the big piece; and a close that calls back to the big piece (its last
   state, its colour, its object). rows: the dealt rows ({ id, family, shows }); returns { second: { row, how }, callback: { row, how } }
   (plan.json big.second and big.callback) */
export function backHalf(scenes = [], rows = [], big = {}, o = {}) {
  const n = scenes.length; if (n < 4) return {};
  const brief = String(o.brief || ''), page = String(o.page || '');
  const bigAt = scenes.findIndex((s) => s.id === big.row);
  const fam = (i) => String(rows[i]?.family || '') + ' ' + String(rows[i]?.shows || '') + ' ' + String(scenes[i]?.id || '');
  const back = scenes.map((s, i) => i).filter((i) => i >= Math.ceil(n / 2) - (n <= 5 ? 1 : 0) && i < n - 1 && i !== bigAt && i > 0);
  const glaze = big.glazes?.length ? big.glazes[big.glazes.length - 1].name : '';
  const change = (i) => {
    const f = fam(i);
    if (/menu|dish|kitchen|food/i.test(f) || (/hours|week|menu/i.test(f) && /\b(?:menu|dish|pasta|kitchen)\b/i.test(brief))) return 'the menu fills as the week passes: the days stand in a row and each day’s dishes set in as the scroll reaches it, today’s held largest';
    if (/pricing|plans?|price/i.test(f)) return page === 'software' || page === 'tech' ? 'the price follows a slider of the one thing it is billed by (seats, events, projects): the figure at display size changes as the handle moves, the plan names beside it' : 'the price follows the choice: the figure at display size changes as the quantity or the set is chosen';
    if (/booking|form|quote|contact|order|set/i.test(f)) return big.id === 'thrown-piece' ? 'the set sheet assembles in the chosen glaze: as plates, bowls and cups are chosen they stack into the set, drawn in ' + (glaze || 'the chosen glaze') + ', the count and the price at display size' : /\b(?:table|book|booking|seats?)\b/i.test(brief) ? 'the booking fills in as it is chosen: the evening, the time and the seats set in as one large sentence, the button finishing it' : 'the form builds the answer as it is filled: the choices set in as one large sentence above the button';
    if (/faq|questions/i.test(f)) return 'the questions open one at a time at statement size, the answer replacing the last one, never a boxed accordion of small rows';
    if (/hours|timetable|event|visit/i.test(f)) return 'the hours as one large line that changes with the day: today held, the week passing under it';
    return '';
  };
  let second = null;
  for (const i of back) { const how = scenes[i].role === 'practical' ? change(i) : ''; if (how) { second = { row: scenes[i].id, how }; break; } }
  if (!second) for (const i of back) { const how = change(i); if (how) { second = { row: scenes[i].id, how }; break; } }
  if (!second) { const i = back.find((j) => ['object', 'screen', 'bleed', 'split'].includes(scenes[j].role)) ?? back[0];
    if (i !== undefined) second = { row: scenes[i].id, how: 'a smaller held beat (one to two screens): ' + ({ 'thrown-piece': 'the piece turns in its last glaze while the range is named', screen: 'the screen returns in a second state, the result after the turn', 'product-turn': 'the object comes back turned to another side, one quality named', 'exploded-assembly': 'one part comes out alone and is named', 'photo-bleed': 'one picture opens from a crop to the whole frame as the line is read', 'scene-map': 'the drawn route draws its last leg', wordmark: 'one word of the offer rises across the width' }[big.id] || 'one thing of the page changes state as the line is read') }; }
  const last = scenes[n - 1];
  const callback = { row: last.id, how: 'calls back to ' + big.id + ': ' + ({
    'thrown-piece': 'the piece in its last glaze' + (glaze ? ' (' + glaze + ')' : '') + ' or its poster beside the last line, on that glaze’s colour',
    screen: 'the screen’s last state (the result the page promised), small beside the button or as the ground under it',
    'product-turn': 'the object at rest, front on, beside the last line', 'exploded-assembly': 'the object whole again beside the last line',
    'photo-bleed': 'the hero’s picture again in its last light, in another crop (never the same frame), inside an element marked data-callback (photo-repeat lets that one return through)', 'scene-map': 'the route’s end point, the place it arrives at',
    wordmark: 'the name at page width under the last line', 'terrain-flyover': 'the route’s end, the camera at rest',
  }[big.id] || 'the opening picture’s last state') + '; never a generic band' };
  return { ...(second ? { second } : {}), callback };
}

// a library pattern stands only where a module belongs: on a practical row, and on a quiet row when its form is a
// small spread (a statement, a quote, figures in a sentence, a list of prices or questions set as plain lines)
export const QUIET_FORMS = /^(?:statement|editorial-statement|quote|testimonial|figures|faq|menu-offer|pricing|hours|logos|logo-row)$/;
export const patternFits = (role, form) => role === 'practical' || (role === 'quiet' && QUIET_FORMS.test(String(form || '')));

// what the deal holds, for the tests and the plan's own check
export function sceneFacts(scenes, big = {}) {
  const after = scenes.slice(1), SUBJECT = new Set(['bleed', 'object', 'screen']);
  return {
    subjects: after.filter((s) => SUBJECT.has(s.role)).length + (big.id && scenes[0]?.id === big.row && SUBJECT.has(big.role || BIG_ROLE[big.id]) ? 1 : 0),
    // the gate's scene-flat count: sections after the hero where one thing owns the screen (the hero's big piece not counted)
    owning: after.filter((s) => SUBJECT.has(s.role) || s.role === 'display').length,
    loud: after.filter((s) => s.heading === 'display' || s.heading === 'statement').length,
    practical: scenes.filter((s) => s.role === 'practical').length,
    twins: scenes.filter((s, i) => i > 0 && s.role === scenes[i - 1].role).length,
    quiet: after.filter((s) => s.role === 'quiet').length, display: after.filter((s) => s.role === 'display').length,
    statements: scenes.filter((s) => s.heading === 'statement').length,
    practicalEarly: scenes.filter((s, i) => s.role === 'practical' && i < scenes.length - 3).length,
  };
}

/* type as an event (fix-40 deal item 7; the r19 critic: "no big type: one modest heading size on every screen"; the
   round's sheets: Halde never above 4.5vw, the peak study's statements 5.2 to 6.7vw and a frame-filling word or figure
   once or twice a page). Statements of composed scenes at 5.5 to 7vw, two lines at most; one or two display moments where
   the story peaks: one word, name or figure at 12 to 22vw set into the scene's picture or ground, the figure the story
   turns on. Returns { statement: [5.5, 7], moments: [{ row, word, why }] } (plan.json typeEvents) */
const NOT_PLACE = /^(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|The|Our|We|OpenTelemetry)$/;
// The word on a scene belongs to that scene (deal-41 item 6; r20 Osteria: the #room moment was dealt "15,", a fragment of
// "ravioli ... 15," from the brief's menu, where the room's figure is 40 seats). A count is a whole number token followed
// by its noun ("40 seats", "300-seat"), never a price and never a number with a comma or bracket after it; it goes on a
// scene whose id, family or subject names its noun or a word of the same thing (RELATED: seats on the room or the hall,
// rooms on the house, wines on the wine). A place goes on a scene about where (a visit, the valley, the view, the route),
// a glaze on the glazes or a thrown piece's peak, the name on a house or about scene. A scene none of them belongs to gets
// one word or figure of its own content. o.rows: [{ id, family, shows }] (start.mjs sdRows) for the scenes' subjects
const RELATED = {
  seat: ['seat', 'room', 'hall', 'dining', 'table', 'guest', 'house', 'space', 'auditorium', 'stage'], room: ['room', 'stay', 'bed', 'house', 'suite', 'sleep'], bed: ['bed', 'room', 'stay'],
  wine: ['wine', 'cellar', 'bar', 'glass', 'bottle', 'drink'], bottle: ['bottle', 'wine', 'cellar', 'bar'], glaze: ['glaze', 'colour', 'color', 'dip'], colour: ['colour', 'color', 'glaze'],
  night: ['night', 'programme', 'program', 'week', 'evening', 'concert', 'stay'], dish: ['dish', 'menu', 'kitchen', 'plate', 'food', 'course'], course: ['course', 'menu', 'dish', 'kitchen'],
  table: ['table', 'room', 'dining'], cover: ['room', 'table', 'dining'], guest: ['guest', 'room', 'table', 'stay'], year: ['year', 'story', 'history', 'house', 'about'],
  minute: ['minute', 'step', 'setup', 'install', 'start'], step: ['step', 'setup', 'install', 'how'],
};
const PLACE_ROW = /\b(?:visit|arriv\w*|route|valley|views?|window|map|town|city|street|door|outside|landscape|mountains?|pass|lake|coast|sea|where|location|getting|journey|region|neighbou?rhood)\b/i;
const NAME_ROW = /\b(?:house|about|story|name|studio|home|who|founders?|makers?|us|history)\b/i;
const GLAZE_ROW = /\b(?:glazes?|colou?rs?|dip\w*)\b/i;
const stemOf = (w) => String(w || '').toLowerCase().replace(/ies$/, 'y').replace(/(?:(?<=ss|x|ch|sh)es|(?<!s)s)$/, '');
export function typeEvents(scenes = [], big = {}, o = {}) {
  const brief = String(o.brief || ''), name = String(o.name || '').trim(), n = scenes.length;
  if (n < 3) return { statement: [5.5, 7], moments: [] };
  const rowOf = new Map((o.rows || []).map((r) => [String(r.id), r]));
  // a scene's words: its id, family and subject, scored 3, 2 and 1 where a word is found
  const parts = (id) => { const r = rowOf.get(String(id)) || {}; return [String(id).replace(/[#-]/g, ' '), String(r.family || '').replace(/-/g, ' '), String(r.shows || '')]; };
  const score = (id, test) => { const [a, b, c] = parts(id); return test(a) ? 3 : test(b) ? 2 : test(c) ? 1 : 0; };
  const has = (stems) => (t) => stems.some((s) => new RegExp('\\b' + s + '(?:e?s)?\\b', 'i').test(t));
  // the words: a glaze, the counts the brief gives (never a price), the places it names, the client's name
  const words = [];
  if (big.glazes?.length) words.push({ word: big.glazes[0].name, why: 'the first glaze', fits: (id, peak) => (id === peak ? 3 : score(id, (t) => GLAZE_ROW.test(t))) });
  const CURRENCY = /^(?:francs?|euros?|dollars?|pounds?|chf|eur|usd|gbp|kr|cents?|percent)$/i;
  for (const m of brief.matchAll(/(?:^|[\s(])(\d+(?:[.,']\d{3})*)(?:-|\s)([a-z][a-z-]+)(?:\s([a-z][a-z-]+))?/gi)) {
    if (CURRENCY.test(m[2]) || /^(?:am|pm|a|to|and|or|of|in|at|from)$/i.test(m[2])) continue;
    const second = m[3] && !/^(?:and|or|a|an|the|in|of|to|from|for|with|at|on|by|per|each|is|are)$/i.test(m[3]) ? m[3] : '';
    const nouns = [m[2], second].filter(Boolean).map(stemOf);
    const stems = [...new Set(nouns.flatMap((s) => RELATED[s] || [s]))];
    words.push({ word: m[1], why: 'the count the brief gives (' + m[1] + ' ' + m[2] + (second ? ' ' + second : '') + ')', fits: (id) => score(id, has(stems)) });
  }
  const places = [...brief.matchAll(/\b(?:in|at|of|below|near|above|under|from)\s+(?:the\s+)?(\p{Lu}[\p{L}'’-]+(?:[\s-]\p{Lu}[\p{L}'’-]+)*)/gu)].map((m) => m[1]).filter((p) => !NOT_PLACE.test(p) && !name.includes(p) && !p.includes(name || '\u0000'));
  for (const p of [...new Set(places)]) words.push({ word: p, why: 'the place the brief names', fits: (id) => score(id, (t) => PLACE_ROW.test(t)) });
  if (name) words.push({ word: name, why: 'the client’s name', fits: (id) => score(id, (t) => NAME_ROW.test(t)) });
  // (a product page with no count or place: the figure the product shows, on its peak)
  const tech = ['software', 'tech'].includes(String(o.page));
  if (tech && !words.some((w) => w.why !== 'the client’s name')) words.unshift({ word: '<the product’s one number>', why: 'the figure the product shows (a duration, a count, a result) at the turn', fits: (id, peak) => (id === peak ? 3 : 0) });
  // the scenes: the peak (the big piece's row after the hero, the turn, the signature, the second change), then a display line
  const ids = scenes.map((s) => s.id), at = (r) => { const i = ids.indexOf(String(r || '')); return i > 0 && scenes[i].role !== 'practical' ? scenes[i].id : ''; };
  const big1 = (r) => { const id = at(r); return id && ['bleed', 'object', 'screen', 'split', 'display'].includes(scenes[ids.indexOf(id)].role) ? id : ''; };
  const peak = at(big.row) || big1(o.turnRow) || big1(o.signature) || big1(big.second?.row) || (scenes.find((s, i) => i > 0 && ['bleed', 'object', 'screen'].includes(s.role)) || {}).id || '';
  const rows = [peak];
  const disp = scenes.find((s, i) => i > 0 && s.role === 'display' && s.id !== peak);
  if (n >= 7 && disp) rows.push(disp.id);
  // each scene takes the word that belongs to it best (its id over its family over its subject, then the brief's order),
  // one word a scene; none belongs: a word or figure of its own
  const used = new Set();
  const moments = rows.filter(Boolean).map((row) => {
    const best = words.map((w, i) => [w, w.fits(row, peak), i]).filter(([w, s]) => s > 0 && !used.has(w.word)).sort((a, b) => b[1] - a[1] || a[2] - b[2])[0];
    if (!best) return { row, word: '<one word or figure of this scene>', why: 'no count, place or name of the brief belongs to this scene: one word or figure of its own content, never a fact of another scene' };
    used.add(best[0].word);
    return { row, word: best[0].word, why: best[0].why };
  });
  return { statement: [5.5, 7], moments };
}
export function typeEventLines(ev = {}, o = {}) {
  const px = (vw) => Math.round(vw * 14.4);
  const out = ['statements of the composed scenes at 5.5 to 7vw (' + px(5.5) + ' to ' + px(7) + 'px at 1440), two lines at most; the hero headline at its template\'s largest size the hero size line allows, or the name or one noun alone at display size when the lead carries the offer; quiet and practical scenes keep small headings, but for the one the posters line sets as type'];
  for (const m of ev.moments || []) out.push('display moment on ' + m.row + ': "' + m.word + '" (' + m.why + ') at 12 to 22vw (' + px(12) + ' to ' + px(22) + 'px at 1440), one line, set into the scene\'s picture or ground (over its calm part, in the ground colour\'s ink), the largest type on its screen; one word or figure, never a sentence');
  return out;
}

/* the colour idea (fix-37 item 1; r17: "grey on white ... no colour idea", "small type on cream"). One a plan, dealt
   by the palette, the kind and the brief; the scenes take their grounds from it, so at least two scenes after the
   hero stand on a ground that is not white, cream or pale grey:
     colour-blocks   two or three scenes in the full brand colour (--p-accent), their text in --p-accent-ink
     dark-stage      the experience and the big piece on the dark ground, the rest light (a dark palette: the whole page)
     day-passes      the grounds move from light to dark with the story
     one-field       the whole page on one strong colour (a palette whose own ground is one)
     ink-and-paper   near-black and paper in whole screens, the one bright accent used large
   o: page, brief, seed, big (dealBig's), fit (the trade family, start.mjs tradeFit), palette { bg, accent, tags } (hex values; none for an art palette) */
//   glaze-grounds   a thrown piece's glazes are the colour: its stage takes each glaze's colour as the ground in turn
//                   (dealt with the thrown-piece big piece only; r18 Halde's glaze screens, the critic's best part)
export const COLOUR_IDEAS = ['colour-blocks', 'dark-stage', 'day-passes', 'one-field', 'ink-and-paper', 'glaze-grounds'];
// white, cream, pale grey: light and nearly without colour (OKLCH lightness over 0.8, chroma under 0.045)
export const isPale = (hex) => { try { return color.lab(hex)[0] > 0.8 && color.chroma(hex) < 0.045; } catch { return true; } };
const DAY = /\b(?:mornings?|afternoons?|evenings?|nights?|dusk|dawn|sunset|sunrise|all day|working day|day pass|open (?:daily|late)|until late|from \d{1,2}(?::\d\d)?|\d{1,2} to \d{1,2})\b/i;
// a colour that may fill whole screens for a trade family (o.fit, as library/palettes.json "fits" names it): handmade
// goods and food wear earths (clay, ochre, terracotta, walnut, oxblood, olive; the reds for food), deep greens and deep
// blues, never a cool grey, a neon or a magenta; software, games and the rest may go electric
export function blockSuits(fit, hex) {
  if (!['food', 'handmade'].includes(fit)) return true;
  let L, C, h; try { [L, C, h] = color.lch(hex); } catch { return true; }
  if (C < 0.04) return false;                                             // a grey block is no colour idea for a warm trade
  if (h >= 20 && h <= 110) return C <= 0.15 || (fit === 'food' && h <= 45 && L <= 0.62);   // earths (no bright yellow); tomato and red for food
  if (h > 110 && h <= 185) return L <= 0.55 && C <= 0.15;                 // olive, moss, pine, bottle green
  if (h >= 215 && h <= 275) return L <= 0.42 && C <= 0.18;                // deep blue, never electric
  return false;
}
export function dealColour(o = {}) {
  const page = String(o.page || ''), pal = o.palette || {}, tags = pal.tags || [], rand = rng((o.seed ?? 1) + ':colour');
  const has = !!pal.bg, dark = has && color.isDark(pal.bg), day = DAY.test(String(o.brief || ''));
  const chroma = (c) => { try { return color.chroma(c); } catch { return 0.1; } };
  if (o.big?.id === 'thrown-piece' && o.big.glazes?.length) return { id: 'glaze-grounds', why: 'the glazes are the colour: the thrown piece’s stage takes a tone of ' + o.big.glazes.map((g) => g.name).join(', ') + ' as its ground in turn', dark, glazes: o.big.glazes };
  let w;
  if (has && (dark ? chroma(pal.bg) > 0.05 : !isPale(pal.bg))) w = { 'one-field': 1 };
  else if (dark) w = { 'dark-stage': 3, 'colour-blocks': 2, 'ink-and-paper': 1 };
  else {
    w = { software: { 'dark-stage': 3, 'colour-blocks': 2, 'ink-and-paper': 2 }, tech: { 'dark-stage': 3, 'ink-and-paper': 2, 'colour-blocks': 1 },
      product: { 'colour-blocks': 2, 'dark-stage': 2, 'ink-and-paper': 1 }, place: { 'colour-blocks': 3, 'ink-and-paper': 1, 'dark-stage': 1 },
      service: { 'ink-and-paper': 3, 'colour-blocks': 2, 'dark-stage': 1 }, gaming: { 'dark-stage': 3, 'colour-blocks': 3 } }[page] || { 'colour-blocks': 2, 'dark-stage': 2, 'ink-and-paper': 2 };
    w = { ...w };
    if (day && ['place', 'product', 'service'].includes(page)) w['day-passes'] = 4;
    if ([...THREE_OBJECTS, 'terrain-flyover'].includes(o.big?.id)) w['dark-stage'] += 2;   // an object in 3D wants a stage, never unbroken white
  }
  if (has) {
    const ac = chroma(pal.accent);
    if (w['colour-blocks']) w['colour-blocks'] *= ac < 0.06 || isPale(pal.accent) ? 0 : tags.some((t) => ['two-tone', 'flat-loud', 'pastel-fields'].includes(t)) ? 1.5 : 1;
    // a whole screen in a colour the trade does not wear: none (fix-38 item 2; r18 Halde's magenta, r17 Osteria's teal)
    if (!blockSuits(o.fit, pal.accent)) delete w['colour-blocks'];
    if (w['one-field'] && !blockSuits(o.fit, pal.bg)) { delete w['one-field']; if (!Object.keys(w).length) w = { 'ink-and-paper': 1 }; }
    if (w['ink-and-paper']) w['ink-and-paper'] *= ac < 0.1 ? 0.3 : tags.includes('mono-accent') ? 1.5 : 1;
  }
  const list = Object.entries(w).filter(([, n]) => n > 0), tot = list.reduce((n, [, x]) => n + x, 0);
  let r = rand() * tot, id = list[0][0];
  for (const [k, n] of list) { r -= n; if (r <= 0) { id = k; break; } }
  const why = id === 'one-field' ? 'the palette’s own ground is a strong colour' : id === 'day-passes' ? 'the brief tells a day: its hours pass across the page'
    : id === 'dark-stage' ? (dark ? 'a dark palette: the page is the stage' : [...THREE_OBJECTS, 'terrain-flyover', 'screen'].includes(o.big?.id) ? 'the ' + o.big.id + ' is lit on a dark ground' : 'the page’s one experience takes a dark ground')
    : id === 'colour-blocks' ? 'the brand colour carries whole screens' : 'two grounds only, so the one accent reads large';
  return { id, why, dark };
}
/* the scenes' grounds under a colour idea. Tokens only: --p-bg, --p-surface, --p-accent, --p-inv-bg, --p-inv-surface.
   Coloured grounds go to scenes that show their ground first (display, quiet, split, practical, object, screen: a
   bleed scene's picture covers it). o: idea (the id), dark (the palette is dark), turnRow */
function ideaGrounds(scenes, big, o) {
  const n = scenes.length, g = new Array(n).fill('--p-bg'), SUBJECT = new Set(['bleed', 'object', 'screen']);
  if (n < 2) return g;
  const at = (id) => scenes.findIndex((s, i) => i > 0 && s.id === id);
  const subject = scenes.map((s, i) => i).filter((i) => i > 0 && SUBJECT.has(scenes[i].role));
  let turn = at(o.turnRow); if (turn < 0) turn = at(big.row); if (turn < 0) turn = subject.find((i) => i >= n / 3 && i < n - 1) ?? subject.find((i) => i < n - 1) ?? subject[0] ?? Math.min(n - 1, Math.max(1, Math.floor(n / 2)));
  const shows = (i) => scenes[i].role !== 'bleed';
  // k scenes after the hero for a coloured ground, by role order, apart from one another and from `taken`
  const pick = (k, order, taken = []) => {
    const out = [];
    const free = (i, gap) => !taken.includes(i) && !out.includes(i) && (!gap || ![...taken, ...out].some((j) => Math.abs(j - i) === 1));
    for (const gap of [true, false]) for (const role of order) for (let i = n - 1; i > 0 && out.length < (gap ? k : Math.min(k, 2)); i--) if (scenes[i].role === role && free(i, gap)) out.push(i);
    return out;
  };
  const tints = (skip) => { let tint = false; for (let i = 1; i < n; i++) { if (skip.includes(i) || g[i] !== '--p-bg') continue; const r = scenes[i].role;
    if (r === 'display' || r === 'split') { if (!tint && g[i - 1] !== '--p-surface') g[i] = '--p-surface'; tint = !tint; } } };
  const idea = o.idea;
  if (idea === 'one-field') { tints([]); return g; }                       // the field everywhere, its own shade under the display lines
  if (idea === 'day-passes' && !o.dark) {
    for (let i = 1; i < n; i++) { const f = i / (n - 1); g[i] = f < 0.3 ? '--p-bg' : f < 0.55 ? '--p-surface' : f < 0.8 ? '--p-inv-surface' : '--p-inv-bg'; }
    if (n > 2) { g[n - 1] = '--p-inv-bg'; if (!['--p-inv-surface', '--p-inv-bg'].includes(g[n - 2])) g[n - 2] = '--p-inv-surface'; }
    return g;
  }
  // (glaze-grounds: the stage's tokens are a dark stage's; the glaze colours are painted inside the thrown piece's stage)
  if (idea === 'dark-stage' || idea === 'day-passes' || idea === 'glaze-grounds') {
    if (o.dark) { tints([]); return g; }                                   // the page is the stage: no light slab on it
    const heroBig = big.row && scenes[0].id === big.row && big.role !== 'bleed';
    if (heroBig) g[0] = '--p-inv-bg';
    g[turn] = '--p-inv-bg';
    // the stage is the experience: the scene after the turn stays on it (the one before, at the end of the page)
    const next = turn + 1 < n && scenes[turn + 1].role !== 'practical' ? turn + 1 : turn - 1 > 0 ? turn - 1 : turn + 1 < n ? turn + 1 : -1;
    if (next > 0) g[next] = '--p-inv-bg';
    const stage = [turn, next].filter((i) => i > 0);
    if (stage.filter(shows).length < 2 && !heroBig) for (const i of pick(1, ['quiet', 'display', 'split', 'practical', 'object', 'screen'], stage)) g[i] = '--p-inv-bg';   // (the close, most often: the stage returns)
    tints(stage);
    return g;
  }
  if (idea === 'colour-blocks') {
    if (!o.dark) g[turn] = '--p-inv-bg';
    const blocks = pick(n >= 7 ? 3 : 2, ['display', 'quiet', 'practical', 'split', 'object', 'screen', 'bleed'], [turn]);
    for (const i of blocks) g[i] = '--p-accent';
    tints([turn, ...blocks]);
    return g;
  }
  // ink-and-paper: two grounds, no tint
  if (o.dark) { for (const i of pick(1, ['display', 'quiet', 'split'], [])) g[i] = '--p-inv-bg'; return g; }   // one paper screen on the ink page, never the practical one
  g[turn] = '--p-inv-bg';
  for (const i of pick(n >= 8 ? 2 : 1, ['display', 'quiet', 'practical', 'split', 'object', 'screen', 'bleed'], [turn])) g[i] = '--p-inv-bg';
  return g;
}
const IDEA_NAME = { 'colour-blocks': 'colour blocks', 'dark-stage': 'dark stage', 'day-passes': 'day passes', 'one-field': 'one field', 'ink-and-paper': 'ink and paper', 'glaze-grounds': 'glaze grounds' };
export function colourLines(idea, scenes = [], o = {}) {
  const on = (t) => scenes.filter((s) => s.ground === t).map((s) => s.id);
  const acc = on('--p-accent'), inv = scenes.filter((s) => ['--p-inv-bg', '--p-inv-surface'].includes(s.ground)).map((s) => s.id);
  const what = {
    'colour-blocks': 'whole screens in the brand colour: ' + (acc.join(', ') || 'the dealt scenes') + ' on --p-accent edge to edge with every word in --p-accent-ink (buttons there in the ink, never accent on accent)' + (inv.length ? '; ' + inv.join(', ') + ' on the palette’s opposite ground' : ''),
    'dark-stage': idea.dark ? 'the page is the stage: every scene on the dark ground or its shade, the pictures and the screen lit on it; no white or pale panel anywhere, prices and forms included'
      : 'the experience and the big piece stand on the dark ground (' + (inv.join(', ') || 'the dealt scenes') + ': --p-inv-bg, ink --p-inv-ink), lit from one side; the rest of the page stays light, so the page goes dark once and comes back',
    'day-passes': 'the grounds move from light to dark with the story, one step a scene and never back: ' + scenes.map((s) => s.ground.replace('--p-', '')).filter((x, i, a) => x !== a[i - 1]).join(' to ') + '; a mix of two neighbouring tokens between steps is fine, pictures graded to their hour',
    'one-field': 'the whole page on the palette’s one strong colour (--p-bg), nav and footer included: no white or cream section, its shade (--p-surface) under the display lines only',
    'ink-and-paper': 'two grounds only, near-black and paper, each a whole screen (' + (idea.dark ? 'paper once: ' : 'ink: ') + (inv.join(', ') || 'the dealt scenes') + '), no grey tint between; the one accent used large once or twice (a display line, a figure, the key part of the big piece in --p-accent), never only as a small label',
    'glaze-grounds': 'the thrown piece’s stage (' + (inv.join(', ') || 'the dealt scenes') + ', dealt --p-inv-bg) turns its whole screen to a deeper or lighter tone of each glaze in turn (the same hue, so the piece stays visible on it): ' + (idea.glazes || []).map((g) => g.name + ' ' + g.hex + ' on ' + glazeGround(g.hex)).join(', ') + ', the ink switching at the luminance midpoint; the rest of the page stays on the palette’s grounds, so the glazes are the only strong colours and they belong to the goods',
  }[idea.id];
  return [IDEA_NAME[idea.id] + ' (' + idea.why + '): ' + what + '.',
    'Every scene paints its dealt ground from the grounds line under the scenes; at least two scenes after the hero stand on a ground that is not white, cream or pale grey. A page that ends with every scene on the page ground has lost its colour idea.'];
}

/* the ground of every scene, as values the page can paint (fix-36 item 3; r17 Fieldnote: data-ground="sage", a light
   lit ground, on a dark palette; Osteria: a grounds-kit surface name on a scene). Only the page's own palette tokens:
   --p-bg (the page), --p-surface (its tint), --p-inv-bg (the palette's opposite: dark on a light page, light on a
   dark one) and, on a page dealt a brand ground, --p-accent. Three a page, four with the brand ground: the opposite
   ground stands once, under the turn or the big piece (else under the first subject scene past the first third),
   the tint under the display lines and every other split, the page everywhere else.
   o: turnRow, brand (the grounds line dealt a brand ground) */
export function sceneGrounds(scenes = [], big = {}, o = {}) {
  // (a screen hero dealt on the dark or the brand ground: dealBig's heroGround; a dark palette is the dark ground already)
  const heroOn = (g) => { if (big.heroGround && scenes.length && o.idea !== 'one-field' && (!o.dark || big.heroGround === '--p-accent')) g[0] = big.heroGround; return g; };
  if (o.idea) return heroOn(ideaGrounds(scenes, big, o));
  return sceneGroundsPlain(scenes, big, o);
}
function sceneGroundsPlain(scenes = [], big = {}, o = {}) {
  const n = scenes.length, SUBJECT = new Set(['bleed', 'object', 'screen']);
  const g = new Array(n).fill('--p-bg');
  const subject = scenes.map((s, i) => i).filter((i) => i > 0 && SUBJECT.has(scenes[i].role));
  const at = (id) => scenes.findIndex((s, i) => i > 0 && s.id === id && SUBJECT.has(s.role));
  let turn = at(o.turnRow); if (turn < 0) turn = at(big.row); if (turn < 0) turn = subject.find((i) => i >= n / 3 && i < n - 1) ?? subject.find((i) => i < n - 1) ?? subject[0] ?? -1;
  if (turn > 0) g[turn] = '--p-inv-bg';
  let tint = false;
  for (let i = 1; i < n; i++) {
    if (i === turn) continue;
    const r = scenes[i].role;
    if (r === 'display') g[i] = '--p-surface';
    else if (r === 'split') { g[i] = tint ? '--p-bg' : '--p-surface'; tint = !tint; }
    if (g[i] === '--p-surface' && g[i - 1] === '--p-surface') g[i] = '--p-bg';
  }
  if (o.brand) { const d = scenes.findIndex((s, i) => i > 0 && i !== turn && s.role === 'display'); if (d > 0) g[d] = '--p-accent'; }
  if (turn < 0 && !g.includes('--p-surface') && n > 2) g[Math.floor(n / 2)] = '--p-surface';
  return g;
}
export function groundLines(scenes, o = {}) {
  const hex = o.hex || {}, used = [...new Set(scenes.map((s) => s.ground).filter(Boolean))];
  const NAME = { '--p-bg': 'the page', '--p-surface': 'its tint', '--p-inv-bg': 'the palette’s opposite ground, ' + (o.dark ? 'light on this dark page' : 'dark on this light page') + ', ink --p-inv-ink', '--p-inv-surface': 'the opposite ground’s shade, ink --p-inv-ink', '--p-accent': 'the brand colour, ink --p-accent-ink' };
  return [
    'grounds: ' + scenes.map((s) => s.id + ' ' + s.ground).join(' · '),
    'data-ground="<token>" on each scene, as dealt (assets/scene/scene.js mixes the page ground between neighbours): ' + used.map((t) => t + (hex[t] ? ' ' + hex[t] : '') + ' (' + NAME[t] + ')').join(', ') + '. ' + used.length + ' grounds, all of this ' + (o.dark ? 'dark' : 'light') + ' palette; a hex only when it is a mix of these tokens. Never a ground name from another system on a scene: not the lit grounds of <html> (sand, sage, sky), not a grounds-kit surface (limewash, window, leaves: that name belongs on the .ground element ground.mjs makes, inside the scene). Leave data-tone off so the ink follows; a practical scene stands on its dealt ground like every other scene, its form or prices set straight on it. These are the grounds line’s kinds written for scenes; where the two differ, the scenes win.',
  ];
}

/* photographs: fewer and right (fix-37 item 4; r17 Halde: glazes shown by a honey pot, eggs and a mug on gingham).
   The subject words of the brief go into every search, a page without the client's own photographs holds five or six
   at most, each in a named scene, and a scene whose photograph would be a stand-in of another subject is built
   without one. o: brief, trade, client (the client's own photographs are in hand), big (dealBig's) */
const PHOTO_STOP = new Set('website with from that this their your our have should and the for see into about them they will what when where which who are can each every also only just very more most some small large little independent handmade studio open daily people customers guests players designers developers researchers'.split(' '));
export function photoSubject(brief = '', trade = '') {
  const first = String(brief).replace(/^\s*(?:website|site|page|landing page)\s+for\s+[^,.]+,?\s*/i, '').split(/[.!?]/)[0] || '';
  // (lower-case words only: a town or a name finds the wrong pictures)
  const words = (first.match(/(?<![\p{L}-])[a-z][a-z-]{3,}/gu) || []).filter((w) => !PHOTO_STOP.has(w));
  return [...new Set([...words, ...String(trade || '').toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3)])].slice(0, 5);
}
export function photoLines(scenes = [], o = {}) {
  // (the cap grows with the held stage's beats: beats + 2; fix-38 item 8, r18 Halde: five photographs could not cover
  // four glazes and the hero without a repeat)
  // (and with what the dealt parts take, deal-41 item 7; r20 Osteria: "6 photographs at most" beside a slider hero of three
  // pictures, a sideways chapter of three or more steps and the returns, ten in all): the hero template's pictures
  // (o.hero), the held stage's beats and one for each other photograph scene. o.heldRow: the held stage's row; o.inHand:
  // the photographs in hand (--has pictures:<n>)
  const three = THREE_OBJECTS.includes(o.big?.id);
  const photoScenes = scenes.filter((s) => ['bleed', 'split'].includes(s.role) || (s.role === 'object' && !three)).map((s) => s.id);
  const others = photoScenes.filter((id) => id !== scenes[0]?.id && id !== String(o.heldRow || '').split(/\s/)[0]).length;
  const heroPics = Math.max(1, Number(o.hero) || 1), beats = Number(o.beats) || 0, need = heroPics + beats + others;
  const subj = photoSubject(o.brief, o.trade), n = scenes.length, max = Math.max(n >= 8 ? 6 : 5, beats + 2, need);
  const where = photoScenes.slice(0, max);
  const takes = need > Math.max(n >= 8 ? 6 : 5, beats + 2) ? ', as many as the dealt parts take (the hero ' + heroPics + (heroPics > 1 ? ' pictures' : ' picture') + (beats ? ', the held stage ' + beats + ' steps' : '') + ', ' + others + ' other photograph scene' + (others === 1 ? '' : 's') + ')' : '';
  const inHand = Number(o.inHand) > 0 && Number(o.inHand) < max ? ' ' + o.inHand + ' are in hand: find the rest for their own subjects the same way, or build a scene without one (below).' : '';
  const out = ['subject words for every search: ' + (subj.join(', ') || 'the goods and the place the brief names') + (three ? ' (beside the 3D piece: its use and setting only, the desk, the hand, the room, never the goods)' : '') + '. Each query holds at least one of them; a frame whose own title or tags name another subject is not taken, however good it looks.'];
  out.push(o.client ? 'the client’s own photographs stand in: ' + (where.join(', ') || 'the hero') + '; a library frame only where they leave a gap, of the same subject and graded to them.'
    : max + ' photographs at most on this page (the brief gives none of the client’s own)' + takes + ', one a scene: ' + (where.join(', ') || 'the hero') + '. Fewer is fine.' + inHand);
  out.push('A wrong-subject stand-in is worse than no photograph: a scene whose photograph cannot be found for its own subject is built as a display line or a colour scene on its dealt ground (data-scene="display", the line at 8 to 14vw), and the missing photograph is listed under Client must supply.');
  return out;
}

/* the pairing with how each face is used (fix-37 item 2). o: display, text, mono (family names), cls, weight */
export function typeUse(o = {}) {
  const d = o.display || 'the display face', t = o.text || d, one = d === t;
  const short = (one ? d + ' for everything, large and tight in the display and statement roles' : d + ' display / ' + t + ' text') + (o.mono ? ' / ' + o.mono + ' code only' : '');
  return { short, lines: [
    d + (o.cls ? ' (' + o.cls + (o.weight ? ', ' + o.weight : '') + ')' : '') + ': every display heading (8 to 14vw, one line, leading 0.9 to 1), every statement heading (5.5 to 7vw, two lines at most, leading 1 to 1.08), the wordmark and the large figures. It is on the page at scale at least three times after the hero, never once in the hero only.',
    (one ? t + ' again, at reading sizes' : t) + ': leads, body, quiet headings, captions, fields, buttons, the nav.' + (o.mono ? ' ' + o.mono + ': code, commands and data in a product view, never a label or a heading.' : ' No mono on this page.')
      + (one ? ' One family carries both: the character comes from the jump in size, so nothing sits between 2.5vw and 4.5vw; when the name set at 12vw reads as a default face, take the next pairing.' : ''),
    // (fix-38 item 6; r18: labels and body "too small to read" on every page; the gate's readable-size WARN measures it)
    'sizes at 1440: body and leads 17px or more (a lead 19 to 22px), labels, captions, table text, fields and the nav 13px or more; on a phone body 16px or more. Small text is set in the text face at its regular weight, never light grey on a tint.',
  ] };
}

export function sceneLines(scenes, o = {}) {
  const H = { display: 'D', statement: 'S', quiet: 'q' }, face = o.display ? ' in ' + o.display : ' in the display face', small = o.text && o.text !== o.display ? ' in ' + o.text : '';
  const quiet = scenes.filter((s) => s.heading === 'quiet').length;
  const prac = scenes.filter((s) => s.role === 'practical');
  const out = [
    scenes.map((s) => s.id + ' ' + s.role + '/' + H[s.heading]).join(' · '),
    'data-scene="<role>" on each section. bleed: a picture, film, 3D or screen edge to edge · display: one page-wide line of type is the visual · object: the product or one thing large, alone · screen: the app’s own view at full size · split: picture and words share the screen, the picture to the edge · quiet: a small text spread, the pause · practical: a form, prices, FAQ, hours (the only place boxed panels belong)',
    'headings: D display (.h-display) 8 to 14vw on one line' + face + ' · S statement (.h-statement) 5.5 to 7vw' + face + ', two lines at most, where a chapter turns · q quiet (.h-quiet) caption size, under 2.5vw' + small + ': the picture is the big thing there. ' + quiet + ' of ' + scenes.length + ' headings are quiet (half at most); a heading dealt D or S is never set back to a section-heading size (40 to 56px at 1440 is neither role). One dominant thing a scene, a quiet scene under 25 words; the scale changes hard from scene to scene.',
  ];
  out.push('captions: words on a photograph (a bleed or split scene, the photo-bleed hero and its returns, each hour of day-journey, each step of pinned-chapter or sideways-chapter): a type-only caption, class sc-caption, over the picture\'s own dark area or a soft scrim from its edge, or to the left or right of the picture on the page ground; never under it (the gate FAILs a caption under a picture, visual-caption), never a filled panel, card or box over a photograph (no background, border or radius on the words).');
  if (prac.length) out.push('practical (' + prac.map((s) => s.id + (s.ground ? ' on ' + s.ground : '')).join(', ') + '): a scene like the others, on its dealt ground (the page’s or the colour idea’s), never a white or pale panel laid on a cream, coloured or dark page. The heading in the statement role' + face + ' (at display size where the posters line makes it the poster of its screen); the form or the prices at the scene’s scale: fields set straight on the ground in the page’s type (a rule under each or a tint of the ground, the label in the text face, inputs 18px or more), prices as large figures in a row or a plain list, one button. ' + (prac.length > 1 ? 'The two practical rows stand near the end of the page; ' : 'It stands near the end of the page; ') + 'prices, hours or a short form earlier on the page are set as plain lines inside a split or a quiet scene, never a third panel.');
  return out;
}

/* every screen a poster (fix-42 deal item 1; r20's critic: "the stories are there, they lack the scale to land"). On
   each 900px screen one element owns it: a picture edge to edge (40% of the screen or more, no card or box on it, type
   set on it) or a line of type at 8vw or more. The deal names, per scene row, how many screens it takes and the poster
   of each; a row never takes more screens than it has posters. A row that can give none (a list, a few lines of text)
   is set as type at display size or folded into its neighbour, and the plan says which. The held stage's beats each
   name their own picture and word: no two beats on one picture, no heading held unchanged over two beats (r20 Saal 4's
   f7=f8 and f9=f10, Osteria's heading over f4 to f6).
   o: rows ({ id, family, shows }), moments (typeEvents().moments), heldRow, beats, big (dealBig's, with also and glazes),
      patterns ([{ row, form }]), keep (row ids that keep a screen of their own: the second change, the callback)
   returns [{ row, role, screens, how: 'picture' | 'type' | 'stage' | 'fold', into?, posters: [{ kind: 'picture' | 'type', what, word? }] }]
   (plan.json posters) */
const LIST_ROW = /^(?:menu|menu-offer|pricing|plans?|faq|questions|hours|visit-hours|event-list|timetable|figures|product-shelf|index|specs?|spec-table|comparison|compare-table|steps|logos?|logo-row)$/;
const beatParts = (shows) => {
  const parts = String(shows || '').split(/\s*,\s*then\s+|\s*;\s*|\s+then\s+|\s*,\s*and\s+|\s+and\s+|\s*,\s*/).map((t) => t.trim()).filter(Boolean);
  return parts.length > 1 && parts.every((t) => t.split(/\s+/).length >= 2) ? parts : [];
};
export function dealPosters(scenes = [], o = {}) {
  const rowOf = new Map((o.rows || []).map((r) => [String(r.id), r])), big = o.big || {};
  const moment = new Map((o.moments || []).map((m) => [String(m.row), m]));
  const form = new Map((o.patterns || []).map((p) => [String(p.row), String(p.form || '')]));
  const held = String(o.heldRow || ''), keep = new Set((o.keep || []).map(String));
  const subject = (s) => { const t = String(rowOf.get(String(s.id))?.shows || '').trim().replace(/\.$/, ''); return t && !nothing(t) ? t : ''; };
  const piece = (s) => (s.id === big.row && THREE_OBJECTS.includes(big.id) ? 'the ' + big.id.replace(/-/g, ' ') + ' in 3D' : s.id === big.also?.row ? 'the ' + big.also.id.replace(/-/g, ' ') + ' in 3D' : '');
  const PICTURE = new Set(['bleed', 'split', 'object', 'screen']);
  const out = scenes.map((s, i) => {
    const id = String(s.id), what = piece(s) || subject(s), m = moment.get(id), r = rowOf.get(id) || {};
    const base = { row: id, role: s.role, screens: 1 };
    // the held stage: a beat a screen, each beat its own picture and its own word
    if (i > 0 && id === held) {
      const n = Math.max(2, Math.min(6, Number(o.beats) || big.glazes?.length || 3));
      const glazes = big.glazes || [], parts = glazes.length ? [] : beatParts(subject(s));
      const thing = what || 'the stage\'s subject';
      const posters = Array.from({ length: n }, (x, k) => glazes[k]
        ? { kind: 'picture', what: 'the piece in ' + glazes[k].name, word: glazes[k].name }
        : { kind: 'picture', what: parts[k] || (parts.length ? 'a further picture of its own (the next state, crop or moment of the stage, none of the ' + k + ' before it)' : thing + ', picture ' + (k + 1) + ' of ' + n + ' (its own state, crop or moment)'), word: k === 0 && m ? m.word : '' });
      return { ...base, screens: n, how: 'stage', posters };
    }
    if (PICTURE.has(s.role) && i > 0 || (i === 0 && s.role !== 'display')) return { ...base, how: 'picture', posters: [{ kind: 'picture', what: what || (s.role === 'screen' ? 'the app\'s own view' : s.role === 'object' ? 'the product or the one thing of this scene' : 'the scene\'s picture'), ...(m ? { word: m.word } : {}) }] };
    if (s.role === 'display') return { ...base, how: 'type', posters: [{ kind: 'type', what: m ? '"' + m.word + '"' : 'the scene\'s one line (a word, a name or a figure of its own)', ...(m ? { word: m.word } : {}) }] };
    if (s.role === 'practical') {
      const f = form.get(id) || r.family || '', priced = /pricing|plans?|menu|rates?|tickets?/.test(f + ' ' + id);
      return { ...base, how: 'type', posters: [{ kind: 'type', what: priced ? 'its first price or figure' : 'its heading (four words at most)' }] };
    }
    // quiet: its display moment, a list or a statement set as type, else folded into a neighbour that has a picture
    if (m) return { ...base, how: 'type', posters: [{ kind: 'type', what: '"' + m.word + '"', word: m.word }] };
    const f = form.get(id) || '';
    if (LIST_ROW.test(f) || LIST_ROW.test(r.family || '')) return { ...base, how: 'type', list: true, posters: [{ kind: 'type', what: 'the first name, price or figure of its list' }] };
    if (WORDY.test(r.family || '') || /statement|quote/.test(f) || keep.has(id) || i === scenes.length - 1) return { ...base, how: 'type', posters: [{ kind: 'type', what: 'its one line (the statement itself, two to five words)' }] };
    return { ...base, how: 'fold', screens: 0, posters: [] };
  });
  // a fold needs a neighbour with a picture that is not the hero, not the held stage and not taken by another fold
  const taken = new Set();
  out.forEach((p, i) => {
    if (p.how !== 'fold') return;
    const fits = (j) => j > 0 && out[j] && out[j].how === 'picture' && !taken.has(j);
    const j = fits(i + 1) ? i + 1 : fits(i - 1) ? i - 1 : -1;
    if (j > 0) { p.into = out[j].row; taken.add(j); }
    else { p.how = 'type'; p.screens = 1; p.posters = [{ kind: 'type', what: 'its one line (a name, a figure or the statement itself)' }]; }
  });
  return out;
}
export function posterLines(posters = [], scenes = [], o = {}) {
  const role = new Map(scenes.map((s) => [String(s.id), s.role]));
  const total = posters.slice(1).reduce((n, p) => n + p.screens, 0);
  const picture = (p, r) => 'poster: ' + p.what + ',' + (r === 'bleed' ? ' edge to edge, its words on it'
    : r === 'split' ? ' to the screen\'s edge over 40% of the screen or more, its words beside it on the ground'
    : r === 'object' ? ' large and alone over 40% of the screen or more (no card or box around it), its words on its ground'
    : r === 'screen' ? ' at full size edge to edge (no card or box around it), its words on it or in a narrow band beside it'
    : ' edge to edge, its words on it') + (p.word ? ' ("' + p.word + '" at display size on it)' : '');
  const out = ['every 900px screen has one owner: a picture edge to edge (one picture, film, 3D piece or screen over 40% of the screen or more, no card or box on it, type set on it) or a line of type at 8vw or more (115px at 1440). ' + total + ' screens after the hero, a poster each (plan.json posters); a row takes as many screens as it has posters, never more, and a screen with neither is merged into its neighbour or cut. The gate measures it at every one-screen step (poster-screen).'];
  for (const p of posters) {
    const r = role.get(p.row) || p.role, sc = p.screens + (p.screens === 1 ? ' screen' : ' screens');
    if (p.how === 'stage') out.push(p.row + ' · ' + sc + ', the held stage, a beat a screen · ' + p.posters.map((b, k) => 'beat ' + (k + 1) + ' poster: ' + b.what + ', edge to edge, ' + (b.word ? 'its word "' + b.word + '"' : 'its own word or line') + ' on it').join(' · ') + '. No picture stands for two beats, and no heading stays unchanged over two beats: the words change with the picture (the row\'s heading stands on beat 1 only, or each beat\'s line takes its place).');
    else if (p.how === 'picture') out.push(p.row + ' · ' + sc + ' · ' + picture(p.posters[0], r));
    else if (p.how === 'fold') out.push(p.row + ' · no screen of its own · no poster (a few lines of text): folded into ' + p.into + ', as a band of a third of a screen at most set against that poster with no gap, or as lines on that picture; never a screen of small text alone.');
    else out.push(p.row + ' · ' + sc + ' · poster: ' + p.posters[0].what + ' at 8vw or more' + (r === 'display' ? ', one line' : r === 'practical' ? ' (set as type at display size, over the statement size), ' + (/price|figure/.test(p.posters[0].what) ? 'the other prices as plain rows' : 'the fields') + ' under it in the same screen'
      : p.list ? ' (no picture: the list is set as type at display size), the other items as plain rows under it in the same screen' : ' (no picture: set as type at display size), the rest one lead under it'));
  }
  // (a held stage whose row the plan does not know yet: no Turn line in the copy notes)
  if (o.stage && !posters.some((p) => p.how === 'stage')) out.push('the held stage (' + o.stage.id + ', on the row of the turn) · ' + o.stage.beats + ' screens, a beat a screen, each beat its own picture edge to edge and its own word or line on it. No picture stands for two beats, and no heading stays unchanged over two beats. Write the Turn line in .taste-skill/copy.md and plan again: the beats of that row are named then.');
  return out;
}

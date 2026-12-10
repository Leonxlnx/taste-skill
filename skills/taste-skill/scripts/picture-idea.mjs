#!/usr/bin/env node
/*
  picture-idea.mjs - the page's one picture idea, its word budget, its hard scale change and its wordmark
  (references/picture-idea.md). start.mjs plan runs the same deal and prints the same lines.

    node scripts/picture-idea.mjs deal --page <kind> --brief "<words>" [--has photo,ui,art,logo] [--sections <n>]
                                       [--seed <n>] [--dark] [--accent "#hex"] [--photo-page] [--type-hero] [--hero-field] [--close-field]
                                       [--picture <id|family>] [--name "<client>"] [--face "<display family>"]
                                       [--weight <w>] [--physical] [--mapped-view] [--json]

  deal  One picture idea carries the hero and comes back in one or two full-bleed moments later on the page:
          photo   the client's own photograph, plain or treated by the grounds kit (photo, halftone, dither; duotone only
                  when the brief asks for it by name),
                  or beside a felt surface (paper, limewash); needs photographs in hand (or stand-ins, --photo-page)
          ground  a ground of role picture from the grounds kit (window, leaves, sky, topo, mark, terrazzo, metal, and
                  the tech shaders flow, bars, dots) in a composition its index.json allows
          three   a Three.js piece from the three kit, only for the kinds and briefs its index.json names, one a page
          drawn   a drawn scene or map from tools/draw.mjs; never on a page with photographs or supplied art
          type    a type-led poster: the drawn wordmark at page width, or a page-wide word
          screen  the product's own screen at full bleed: dealt first for software, and tech that is no device, with the
                  product UI in hand (--has ui, a software page's default) or a hero row that shows a product view
                  (--mapped-view), unless the brief says no screen
        Every cued idea is dealt only on its cue: a ground, a treatment and a 3D piece or drawing on the words of the brief
        its index names (bars only for speed, launches or deploys; dots only for counting or monitoring).
        Every idea is scored by what the brief names and what is in hand, and the pick is random among the fitting ones
        by their weights, fixed by --seed: briefs that read alike can get different ideas, and the same seed gives
        the same one again. The machine's last one or two ideas stand behind the others (recent deals), and no idea
        takes more than about a third of the weight when three or more fit. A page of five sections or fewer keeps one moment (the hero, and the close at most).
        Also prints the word budget (about 40 words a screen, nav and footer not counted), the one place where the
        scale changes hard, and the wordmark treatment for the client's name.
*/
import './lib/help.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { wordBudget } from './lib/study-measure.mjs';
import { carries } from './lib/hero-carry.mjs';
import { calmTemper } from './lib/calm-colour.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.resolve(here, '..');
const readJson = (rel, fallback) => { try { return JSON.parse(fs.readFileSync(path.join(SKILL, rel), 'utf8')); } catch { return fallback; } };

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// words of the brief, whole words, a plural or a trailing s either way
function wordsOf(brief) {
  // (the verb is no material: "book a table" names no book, fix-32a)
  const text = ' ' + String(brief || '').toLowerCase().replace(/[^a-z0-9äöüß -]+/g, ' ').replace(/\b(?:to )?book(?:s|ed|ing)? (?:a|an|the|your|our|online|now|ahead|direct\w*|in|it|them)\b/g, ' ')
    // (a ticket is no mountain pass, a climbing route no trail: r15 Kalkwand, a bouldering hall dealt a terrain flyover)
    .replace(/\b(?:day|season|annual|monthly|weekly|week|month|year|ski|bus|boarding|guest|visitor|family|kids?|student|access|free|entry|gym|climbing|\d+[- ]visit)[- ]pass(?:es)?\b/g, ' ')
    .replace(/\b(?:new|fresh|set|climbing|bouldering|boulder|indoor|wall)\s+routes?\b|\broute[- ]?set\w*|\broutes?\s+(?:every|each)\s+\w+/g, ' ') + ' ';
  const set = new Set(text.trim().split(/\s+/).filter(Boolean));
  const has = (w) => (w.includes(' ') ? text.includes(' ' + w + ' ') : set.has(w) || set.has(w + 's') || set.has(w + 'es') || (w.endsWith('s') && set.has(w.slice(0, -1))));
  return { text, has, hits: (list) => [...new Set((list || []).filter(has))] };
}

// an accent is cool or neutral when its OKLCH hue lies from green-teal to violet (140 to 300 degrees) or its chroma is low
export function coolAccent(hexIn) {
  const m = String(hexIn || '').match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return true;
  let h = m[1]; if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = [0, 2, 4].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s;
  const C = Math.hypot(A, B), hue = (Math.atan2(B, A) * 180 / Math.PI + 360) % 360;
  return C < 0.05 || (hue >= 140 && hue <= 300);
}

const TECHISH = new Set(['tech', 'software', 'gaming']);
const PHOTO_TREAT = ['photo', 'duotone', 'halftone', 'dither'];
// the dots ground's cue: a product that counts or monitors
const DOTS_CUE = /\b(?:count|counts|counting|monitor|monitors|monitoring|metrics|uptime|events|signals|sensors?|telemetry|requests)\b/i;
// a brief that says no screen: the one way a software page with its UI is dealt another picture than the screen
const NO_SCREEN = /\b(?:no|without|never|not)\s+(?:show(?:ing)?\s+)?(?:the\s+|any\s+|a\s+)?(?:product\s+|app\s+)?(?:screenshots?|screens?|ui|interface|mock-?ups?|product shots?)\b/i;

// the kinds whose page shows a subject (a place, a product, a service or its portfolio): never a hero without a picture
const SUBJECT_KINDS = new Set(['place', 'product', 'service']);
// a pure type brand: its letters or its words are what it sells, so the name or a word may be the whole first screen
const TYPE_BRAND = /\b(?:type ?foundry|foundry|typefaces?|fonts?|lettering|letterpress|calligraph\w+|writer|author|poet|novelist|essayist|copywriter|copywriting|ghostwriter|translator|publisher|publishing house|small press|literary|newsletter|zine)\b/i;
export const typeBrand = (brief) => TYPE_BRAND.test(String(brief || ''));

// handmade and organic goods read as CG when modelled in code: with photographs on the page they keep the photograph
// (r16 Halde's glazes in photographs; a lathe bowl in WebGL does not hold beside them). Made, engineered objects take the
// 3D opening. When the brief names both, the engineered side wins only with a mechanism in the brief
const HANDMADE = /\b(?:handmade|hand-made|hand ?thrown|thrown on the wheel|ceramics?|pottery|stoneware|porcelain|earthenware|glazes?|glazed|clay|food|bread|bakery|baked|sourdough|pastr(?:y|ies)|cheese|chocolate|coffee beans?|roastery|roasted|tea leaves|textiles?|woven|linen|wool|knit(?:ted|wear)?|yarn|leather|wood ?carving|carved|plants?|flowers?|bouquets?|soaps?|cosmetics|skincare|candles?)\b/i;
const ENGINEERED = /\b(?:metal|steel|alumin(?:i)?um|plastic|glass|device|appliance|tool|fan|kettle|lamp|speaker|bottle|headphones|keyboard|camera|drone|radio|watch|machine|gadget|hardware)\b/i;
const MECHANISM = /\b(?:motor|battery|sensor|chip|usb(?:-c)?|bluetooth|firmware|circuit|brushless|charg(?:es|ing|er))\b/i;
export const handmadeGoods = (brief) => { const b = String(brief || ''); return HANDMADE.test(b) && !(ENGINEERED.test(b) && MECHANISM.test(b)); };
// lathe-shaped handmade goods (pottery, ceramics, stoneware, porcelain, turned wood, blown glass): a vessel is a lathe
// profile, and its story (thrown on the wheel, dipped, glazed) is a held 3D stage. Without the client's own photographs
// they take the three kit's thrown piece (fix-38b; r18 Halde: the only CC0 stoneware at size was museum antiques); other
// handmade goods keep the photograph rule above
const LATHE = /\b(?:pottery|potters?|ceramics?|ceramicists?|stoneware|porcelain|earthenware|hand ?thrown|wheel-thrown|thrown on the wheel|wood ?turn(?:ing|ers?|ed)|turned (?:wood|bowls?|vessels?)|lathe-turned|hand-?blown|blown glass|glassblow\w*|studio glass)\b/i;
const VESSEL = /\b(?:bowls?|plates?|cups?|mugs?|beakers?|tumblers?|vases?|vessels?|jugs?|pitchers?|teapots?|jars?|pots?|tableware|dinnerware|crockery|carafes?|goblets?|thrown|turned|wheel)\b/i;
export const latheGoods = (brief) => { const b = String(brief || ''); return LATHE.test(b) && VESSEL.test(b); };
// the form the thrown piece takes, of the kit's presets the brief names (bowl, then vase, cup, plate: a bowl holds the
// glaze's pooling best at hero size; a plate alone reads flat)
export const latheShape = (brief) => { const b = String(brief || ''); return /\bbowls?\b/i.test(b) ? 'bowl' : /\b(?:vases?|jugs?|pitchers?|jars?|vessels?|carafes?)\b/i.test(b) ? 'vase' : /\b(?:cups?|mugs?|beakers?|tumblers?|goblets?)\b/i.test(b) ? 'cup' : /\bplates?\b/i.test(b) ? 'plate' : 'bowl'; };

/* the product's own screen is the picture (references/picture-idea.md, fix-33a): software, and tech that is no physical
   device, with the product UI in hand (--has ui, a software page's default) or a hero row that shows a product view
   (o.mappedView, start.mjs), unless the brief says no screen. r16 Fieldnote: a notes app dealt bars behind a word, its
   mapped hero "the transcript window with tagged moments"; r16 Tracewell: a trace viewer dealt flow behind giant type */
export function screenFirst(o = {}) {
  const page = String(o.page || '');
  if (!['software', 'tech'].includes(page) || page === 'tech' && o.physical) return false;
  const assets = new Set(Array.isArray(o.has) ? o.has : String(o.has || '').split(',').map((s) => s.trim()).filter(Boolean));
  return (assets.has('ui') || !!o.mappedView) && !NO_SCREEN.test(String(o.brief || ''));
}
// three pieces: the page kinds and the brief words each is dealt for (assets/three/index.json names the subjects)
const THREE_FIT = {
  'product-turn': { kinds: ['product'], words: ['bottle', 'oil', 'olive oil', 'wine', 'gin', 'spirits', 'vinegar', 'can', 'soda', 'beer', 'lemonade', 'drink', 'drinks', 'jar', 'cream', 'balm', 'honey', 'jam', 'skincare', 'vase', 'vases', 'ceramic', 'ceramics', 'stoneware', 'pottery', 'glaze', 'glazed'], shape: (w) => (w.has('vase') || w.has('ceramic') || w.has('ceramics') || w.has('stoneware') || w.has('pottery') || w.has('glaze') || w.has('glazed') ? 'vase' : w.has('can') || w.has('soda') || w.has('beer') || w.has('lemonade') ? 'can' : w.has('jar') || w.has('cream') || w.has('balm') || w.has('honey') || w.has('jam') || w.has('skincare') ? 'jar' : 'bottle') },
  'terrain-flyover': { kinds: ['place', 'service'], words: ['route', 'trail', 'trails', 'hike', 'hiking', 'valley', 'ridge', 'pass', 'tour', 'tours', 'trek', 'ride', 'cycling', 'ferry', 'island', 'islands', 'mountain', 'mountains', 'alps', 'fjord', 'river', 'canal', 'expedition', 'walks', 'pilgrimage', 'stage', 'stages'], shape: () => '' },
  'exploded-assembly': { kinds: ['product', 'tech'], words: ['speaker', 'device', 'hardware', 'repairable', 'repair', 'modular', 'parts', 'inside', 'sensor', 'battery', 'headphones', 'amplifier', 'radio', 'lamp', 'router', 'gadget', 'driver'], shape: () => '' },
};
// drawn scenes and maps (tools/draw.mjs): the words that name each subject
// (shore and street are left out as hero ideas: at full size they still read as stock; draw.mjs keeps them)
const DRAWN_FIT = [
  { id: 'scene valley', kind: 'scene', preset: 'valley', kinds: ['place', 'service', 'product'], words: ['valley', 'route', 'hike', 'trail', 'farm', 'vineyard', 'ride', 'mountain', 'cycling', 'alps', 'walk', 'orchard', 'meadow', 'hills', 'winery', 'estate'] },
  { id: 'map town', kind: 'map', preset: 'town', kinds: ['place', 'service', 'product'], words: ['map', 'walk', 'walks', 'tour', 'tours', 'stops', 'old town', 'square', 'delivery', 'deliver', 'route', 'venues', 'locations', 'branches', 'stores'] },
  { id: 'map district', kind: 'map', preset: 'district', kinds: ['place', 'service'], words: ['district', 'neighbourhood', 'neighborhood', 'quarter', 'harbour', 'harbor', 'canal', 'river', 'quay', 'docks', 'port'] },
];
const SERIOUS = /\b(?:law|lawyer|legal|tax|accountant|accounting|clinic|medical|dentist|insurance|bank|audit|compliance)\b/i;
// a business under a roof: the land around it is no picture of it unless the brief walks it (a trail, a tour, a ride).
// The terrain flyover and the drawn valley stay out for these (r15 Kalkwand: a bouldering hall)
const INDOOR = /\b(?:boulder\w*|climbing (?:hall|gym|wall|centre|center)|gym|fitness|yoga|pilates|sauna|spa|bath ?house|swimming pool|caf[eé]|coffee|bakery|restaurant|bistro|osteria|trattoria|bar|pub|salon|barber|clinic|dentist|physio|cinema|theatre|museum|shop|store|boutique|practice|office)\b/i;
const WALKED = /\b(?:trail|trails|hike|hiking|trek|trekking|expedition|pilgrimage|cycling|ferry|tours?|walks|guided)\b/i;
// a place people come to (a hotel, a restaurant, a venue) or a trip (a travel or tour brief): its first screen is a
// photograph of the place, never a relief or a map (fix-39 deal item 1; r19 Chasa, a hotel in the Albula valley, opened on
// a grey CG relief with contour lines and a route: a map, not the valley or the house). The terrain flyover stays for the
// arrival or route scene and the back half's second change (start.mjs, plan.json big.also)
const TRAVEL = /\b(?:travel|trips?|holidays?|tour operator|tours?|trekking|expeditions?|safaris?|voyages?|cruises?)\b/i;
export const placeBrief = (page, brief) => String(page || '') === 'place' || (String(page || '') === 'service' && TRAVEL.test(String(brief || '')));
/* the relief of the place with its route fits the brief (the words the terrain flyover is dealt on, not indoor-only):
   start.mjs deals it on a place brief as the arrival or route scene, never the hero */
export function terrainFits(o = {}) {
  const page = String(o.page || ''), brief = String(o.brief || ''), w = wordsOf(brief), fit = THREE_FIT['terrain-flyover'];
  if (!fit.kinds.includes(page) || !w.hits(fit.words).length) return false;
  return !(INDOOR.test(brief) && !WALKED.test(w.text));
}

/* the candidates: [{ id, family, weight, why, ... }] */
export function pictureCandidates(o = {}) {
  const page = String(o.page || ''), brief = String(o.brief || ''), w = wordsOf(brief);
  const assets = new Set(Array.isArray(o.has) ? o.has : String(o.has || '').split(',').map((s) => s.trim()).filter(Boolean));
  const photo = assets.has('photo') || assets.has('film'), art = assets.has('art'), ui = assets.has('ui');
  // photographs will be on the page anyway: stand-ins for a photographic hero, or a scene that fetches photographs
  const photoPage = photo || !!o.photoPage;
  const dark = !!o.dark, cool = o.accent ? coolAccent(o.accent) : true;
  const grounds = (o.grounds || readJson('assets/grounds/index.json', { grounds: [] })).grounds || [];
  const pieces = (o.three || readJson('assets/three/index.json', { pieces: [] })).pieces || [];
  const out = [];
  const g = (id) => grounds.find((x) => x.id === id);
  // photo: the client's photograph carries the page
  if (photoPage) {
    out.push({ id: 'photo', family: 'photo', weight: (page === 'place' ? 4 : 3) * (photo ? 1 : 0.6), why: photo ? 'the client\'s photographs are in hand' : 'the page carries photographs (stand-ins until the client sends theirs)', ground: null, comp: 'full-bleed' });
    for (const id of ['duotone', 'halftone', 'dither']) {
      const x = g(id); if (!x || !(x.kinds || []).includes(page) && !(page === 'gaming' && (x.kinds || []).includes('tech'))) continue;
      // (duotone only for a brief that asks for it by name: photographs keep their own colour and the brand colour goes to
      // type, buttons and one ground; clean-6a item 2, r23 Feld: a cobalt duotone on "studio" and "foundation" made a
      // timber and brick practice look like blueprints, both critics; assets/grounds/index.json gives it its names as words)
      const hits = w.hits(x.words);
      // (every treatment only on its cue, duotone too: two tones hide the colours a fan is sold in and make food grey;
      // r16 Brisa, a desk fan in three colours, was dealt a duotone hero with no word of the brief for it; fix-33a)
      if (!hits.length) continue;
      // (never on goods whose colours are what is sold, handmade goods and food: photos.md keeps treatments off those
      // photographs; fix-38 item 8, r18 Halde: "studio" dealt a duotone on four glazes)
      if (handmadeGoods(brief)) continue;
      out.push({ id: 'photo ' + id, family: 'photo', weight: 1 + Math.min(3, hits.length) * 0.8, why: 'the client\'s photograph in ' + id + (hits.length ? '; the brief names ' + hits.slice(0, 3).join(', ') : ''), ground: id, comp: (x.compositions || ['full-bleed'])[0] });
    }
    for (const id of ['paper', 'limewash']) {
      const x = g(id); if (!x || !(x.kinds || []).includes(page)) continue;
      const hits = w.hits(x.words);
      if (!hits.length) continue;
      out.push({ id: 'photo beside ' + id, family: 'photo', weight: 1 + Math.min(2, hits.length) * 0.6, why: 'the client\'s photograph off the edge beside ' + id + ' felt on the text side; the brief names ' + hits.slice(0, 3).join(', '), ground: id, comp: 'photo-beside' });
    }
  }
  // ground: a made picture from the grounds kit (role picture only; surfaces never carry a hero alone)
  // (a gradient field, an effect or a scene the plan already put on the hero is its ground: no second one, no 3D, no drawing)
  const fieldHero = !!o.heroField;
  // (a place or a trip without photographs in hand still opens on a photograph of the place: stand-ins from the photo
  // library until the client sends theirs; where the library holds none, start.mjs deals noPhotoHero and the type ideas)
  if (!photoPage && placeBrief(page, brief) && !o.noPhotoHero && !art && !fieldHero) out.push({ id: 'photo', family: 'photo', weight: 3, why: 'a place opens on a photograph of the place: stand-ins of the subject until the client sends theirs (references/photos.md)', ground: null, comp: 'full-bleed' });
  if (!fieldHero) for (const x of grounds) {
    if (x.role !== 'picture' || PHOTO_TREAT.includes(x.id) || x.id === 'screen') continue;   // screen: the screen idea below
    const kindOk = (x.kinds || []).includes(page) || (page === 'gaming' && (x.kinds || []).includes('tech'));
    if (!kindOk) continue;
    if (x.webgl && !TECHISH.has(page)) continue;
    if (x.palette === 'light' && dark) continue;                 // a light ground on a dark page would sit on a band: not a hero
    if (x.accent === 'cool' && !cool) continue;                  // flow in warm tones reads as smoke
    const hits = w.hits(x.words);
    if (x.id === 'dots' && !DOTS_CUE.test(brief)) continue;
    if (x.id === 'mark' && !hits.length && !assets.has('logo') && !/\b(?:brand|label|studio|house|press|edition)\b/i.test(brief)) continue;
    // a ground needs the brief to speak for it: its dealt-when words, the shaders too (bars only for speed, launches or
    // deploys, flow only for data or sound that moves; r16 Fieldnote, a notes app, was dealt bars on no word; fix-33a)
    if (!hits.length && x.id !== 'mark' && x.id !== 'dots') continue;
    if (photoPage && x.id === 'mark') continue;                    // its shape is a drawn svg: never beside photographs (picture-mix)
    // (a place, product or service page with photographs in hand or to find opens on its subject: a made ground, light and
    // shadow or a plaster wall, is no hero idea there, it comes back as a section ground. fix-38 item 5; r18 Osteria: window
    // light on grey, no food and no room in the first screen. Only when no photograph can open the page, noPhotoHero)
    if (photoPage && SUBJECT_KINDS.has(page) && !o.noPhotoHero) continue;
    if (photoPage && x.family !== 'shader') { if (hits.length < 2) continue; }   // photographs win unless the brief names the material twice
    const weight = (x.family === 'shader' ? 1.4 : 1) + Math.min(3, hits.length) * 0.9 + (x.weight === 3 ? 0.4 : 0);
    const comps = x.compositions || ['full-bleed'];
    out.push({ id: 'ground ' + x.id, family: 'ground', weight, why: hits.length ? 'the brief names ' + hits.slice(0, 3).join(', ') + ': ' + String(x.says || '').split(':')[0] : String(x.says || '').split(':')[0], ground: x.id, comp: o.typeHero && comps.includes('statement') ? 'statement' : comps.includes('full-bleed') ? 'full-bleed' : comps[0] });
  }
  // three: one piece a page, only where its index.json names the subject, never beside photographs of the same subject
  // (lathe-shaped handmade goods without the client's photographs: the thrown piece, the kit's vessel thrown, dipped and
  // glazed in turn; o.thrownPiece from start.mjs. It takes the object's place, so product-turn's vase is not dealt too)
  if (!fieldHero && o.thrownPiece) out.push({ id: 'three thrown-piece', family: 'three', weight: 3, why: 'thrown goods without photographs of the client\'s own: the piece itself, modelled in code, thrown on the wheel, dipped and glazed', piece: 'thrown-piece', shape: latheShape(brief) });
  // (no WebGL on a place or a service, clean-1 item 3; r20 Chasa: the terrain relief read as a grey placeholder and cost
  // frames: its picture is a photograph or its own type and layout)
  if (!fieldHero && !['place', 'service'].includes(page)) for (const p of pieces) {
    const fit = THREE_FIT[p.id]; if (!fit || !fit.kinds.includes(page)) continue;
    if (o.thrownPiece && p.id !== 'terrain-flyover') continue;
    if (p.id === 'terrain-flyover' && placeBrief(page, brief)) continue;
    const hits = w.hits(fit.words);
    // (a physical product without photographs of the client's own opens on the object itself, modelled in code: the
    // 3D piece is hero and spine, and stand-in photographs show only use and setting, never the same kind of goods,
    // which would be a second, different product; o.objectFirst from start.mjs, deal-35 a)
    if (o.objectFirst && p.id !== 'terrain-flyover') {
      const parts = /\b(?:inside|modular|repairable|comes apart|exploded|take[ns]? apart)\b/i.test(brief);
      if ((p.id === 'exploded-assembly') !== parts) continue;
      out.push({ id: 'three ' + p.id, family: 'three', weight: 3, why: 'a physical product without photographs of the client\'s own: the object itself, modelled in code' + (hits.length ? ' (the brief names ' + hits.slice(0, 3).join(', ') + ')' : ''), piece: p.id, shape: hits.length ? fit.shape(w) : '', own: !hits.length });
      continue;
    }
    if (!hits.length) continue;
    if (photoPage && p.id !== 'terrain-flyover') continue;
    if (p.id === 'terrain-flyover' && INDOOR.test(brief) && !WALKED.test(w.text)) continue;
    if (p.id === 'terrain-flyover' && placeBrief(page, brief)) continue;   // the route scene, never the hero (start.mjs)
    if (p.id === 'exploded-assembly' && hits.length < 2 && !/\b(?:inside|parts|repair\w*|modular)\b/i.test(brief)) continue;
    const shape = fit.shape(w);
    out.push({ id: 'three ' + p.id, family: 'three', weight: (photoPage ? 0.8 : 1.6) + Math.min(3, hits.length) * 0.7, why: 'the brief names ' + hits.slice(0, 3).join(', ') + ': ' + String(p.shows || '').split(':')[0], piece: p.id, shape });
  }
  // drawn: one hand a page, never with photographs or supplied art
  if (!photoPage && !art && !fieldHero && !placeBrief(page, brief)) for (const d of DRAWN_FIT) {
    if (!d.kinds.includes(page)) continue;
    const hits = w.hits(d.words); if (!hits.length) continue;
    if (d.preset === 'valley' && INDOOR.test(brief) && !w.hits(['valley', 'vineyard', 'farm', 'orchard', 'meadow', 'estate', 'winery', 'hills']).length && !WALKED.test(w.text)) continue;
    out.push({ id: 'drawn ' + d.id, family: 'drawn', weight: 1 + Math.min(3, hits.length) * 0.7, why: 'the brief names ' + hits.slice(0, 3).join(', ') + ': a ' + d.kind + ' of ' + (d.kind === 'map' ? 'the ' + d.preset : 'the ' + d.preset) + ' in one hand', draw: d });
  }
  // type: the drawn wordmark or a page-wide word, for a type-led hero (a hero with a picture slot keeps a picture)
  // (typeW: a lower weight with photographs in hand was tried and dropped: the share cap, capShares, spreads the weight
  // back over a pool of four, and the restaurant pool then gave the photograph 15 of 40; fix-32a)
  // (a place, product, service or portfolio shows its subject: no type idea opens it, with photographs in hand or
  // stand-ins to find; the wordmark then sits over or beside the picture (the plan's wordmark line). A pure type brand
  // (a type foundry, a writer, a press) keeps the type ideas, and so does a page no photograph can open. r16 Kalkwand,
  // a bouldering hall whose brief says "see the walls", was dealt the name alone on a title page; fix-33a item 7)
  const serious = SERIOUS.test(brief), typeW = 1;
  const typeOk = !SUBJECT_KINDS.has(page) || typeBrand(brief) || !!o.noPhotoHero;
  if (typeOk && !o.slotHero) out.push({ id: 'type wordmark', family: 'type', weight: typeW * (['service', 'place', 'product'].includes(page) ? 1.6 : page === 'gaming' ? 1 : 1.2), why: 'the client\'s name, drawn, at page width: one graphic thing no font gives' });
  if (typeOk && !o.slotHero && !serious && ['place', 'product', 'service'].includes(page)) out.push({ id: 'type page-word', family: 'type', weight: typeW, why: 'one word of the offer across the whole width, the picture of a type-led page' });
  // screen: the product's own UI at full bleed (dealt first where screenFirst holds: dealPicture)
  if (['software', 'tech'].includes(page) && (ui || page === 'software' || o.mappedView)) out.push({ id: 'screen', family: 'screen', weight: ui ? 2.4 : 1.6, why: screenFirst(o) ? 'the product\'s own screen at full bleed (the grounds kit\'s screen): a ' + page + ' page with its product UI shows that UI first' : 'the product\'s own screen at full bleed (the grounds kit\'s screen) is the software page\'s picture' });
  // gaming: the game's own drawn world stays the illustrate subskill's (supplied art first)
  if (page === 'gaming') out.push({ id: art ? 'art' : 'drawn world', family: art ? 'photo' : 'drawn', weight: 3, why: art ? 'the supplied game art carries the page' : 'the game\'s own world, drawn (subskills/illustrate)' });
  // a scene dealt as the hero is the hero's picture: nothing else is dealt there
  if (o.sceneHero) return [{ id: 'scene', family: 'scene', weight: 1, why: 'the dealt scene is the hero' }];
  // an effect the brief or --effect asked for is the hero's picture
  if (o.effectHero) return [{ id: 'effect ' + o.effectHero, family: 'effect', weight: 1, why: 'the effect asked for is the hero' }];
  // a game that opens on its own art (in hand, or its world drawn on a lively or loud page: deal.mjs's art-led pool,
  // fix-27, tests/expressive.mjs) takes that art as its one idea (o.artLed from start.mjs)
  if (page === 'gaming' && (art || o.artLed)) return out.filter((c) => c.id === 'art' || c.id === 'drawn world');
  // nothing in hand and nothing in the brief: the hero's slot takes stand-in photographs (the screen on a software page)
  if (!out.length) out.push(['software', 'tech'].includes(page) ? { id: 'screen', family: 'screen', weight: 1, why: 'nothing else fits: the product\'s own screen at full bleed is the page\'s picture' }
    : { id: 'photo', family: 'photo', weight: 1, why: 'nothing else fits: stand-in photographs of the subject until the client sends theirs (references/photos.md)', ground: null, comp: 'full-bleed' });
  return out;
}

/* no entry of a pool of three or more takes more than `cap` of its weight (at least a fair share and 5%) (water-filling: the capped ones share the cap,
   the rest keep their proportions), so the best fit stays the most likely without taking every page */
export function capShares(ws, cap = 0.3) {
  const out = ws.slice();
  if (out.length < 3) return out;
  cap = Math.max(cap, 1 / out.length + 0.05);
  const fixed = new Set();
  for (let k = 0; k < out.length; k++) {
    const free = out.reduce((s, w, i) => s + (fixed.has(i) ? 0 : w), 0);
    const c = (cap * free) / (1 - cap * fixed.size || 1e-9);
    const over = out.map((w, i) => i).filter((i) => !fixed.has(i) && out[i] > c);
    if (!over.length) { for (const i of fixed) out[i] = c; break; }
    over.forEach((i) => fixed.add(i));
    if (cap * fixed.size >= 1) break;
  }
  return out;
}

/* the last one or two dealt (the machine's recent deals, recent.mjs) stand behind the others while three or more fit */
export function recentBehind(ws, ids, recent = []) {
  if (ws.length < 3 || !Array.isArray(recent) || !recent.length) return ws;
  const last = recent.slice(ws.length >= 4 ? -2 : -1);
  return ws.map((w, i) => (last.includes(ids[i]) ? w * 0.2 : w));
}

/* the deal: { pick, why, pool, returns, small } */
export function dealPicture(o = {}) {
  // (start.mjs deals the idea first and the hero from the templates that carry it: an idea no template carries with this
  // material is dealt again without it (exclude); a hero given by name or kept takes an idea it carries (carriedBy))
  const all = pictureCandidates(o);
  // (noPhotoHero: no photograph can open this page, start.mjs leadNote: no photograph idea)
  const kept = all.filter((c) => !(o.exclude || []).includes(c.id) && !(o.noPhotoHero && c.family === 'photo'));
  let carried = o.carriedBy ? kept.filter((c) => carries(o.carriedBy, c.id)) : kept;
  // (every idea the brief speaks for was tried: the plain one, stand-in photographs of the subject or the product's
  // screen, before the hero is dealt without an idea; r15 run: a shop without photographs fell back to a type hero)
  const plain = ['software', 'tech'].includes(String(o.page)) ? { id: 'screen', family: 'screen', weight: 1, why: 'nothing else fits: the product\'s own screen at full bleed is the page\'s picture' }
    : !o.noPhotoHero && String(o.page) !== 'gaming' ? { id: 'photo', family: 'photo', weight: 1, why: 'nothing else fits: stand-in photographs of the subject until the client sends theirs (references/photos.md)', ground: null, comp: 'full-bleed' } : null;
  if (!carried.length && !o.carriedBy && plain && !(o.exclude || []).includes(plain.id)) carried = [plain];
  // (a hero that carries none of the brief's ideas but the plain one: that one, as it was dealt)
  if (!carried.length && o.carriedBy && plain && carries(o.carriedBy, plain.id)) carried = [plain];
  if (!carried.length && o.allowNone) return { pick: null, why: 'no idea left', pool: [], returns: [], small: false };
  const cands = carried.length ? carried : kept.length ? kept : all;
  const n = Number(o.sections) || 0;
  // (the plain idea, dealt when every other was tried, is found by name too: start.mjs deals it again as its hero carries it)
  const forced = o.force ? (cands.find((c) => c.id === o.force || c.family === o.force) || all.find((c) => c.id === o.force || c.family === o.force) || (plain && plain.id === o.force ? plain : null)) : null;
  // (a kept plan's idea that no longer fits is dealt again quietly: softForce)
  if (o.force && !forced && o.softForce) return dealPicture({ ...o, force: null, softForce: false });
  if (o.force && !forced) throw new Error('--picture needs one of ' + cands.map((c) => c.id).join(', '));
  const ws = capShares(recentBehind(cands.map((c) => c.weight), cands.map((c) => c.id), o.recent));
  // (software, and tech with its product UI: the screen, never a ground or a word in its place; the rest of the pool
  // stays on the also-fit line. A hero that carries no screen (one given by name) takes what it carries)
  let pick = forced || (screenFirst(o) && cands.find((c) => c.id === 'screen')) || (o.objectFirst && cands.find((c) => c.family === 'three' && c.piece !== 'terrain-flyover')) || null;
  if (!pick) {
    const total = ws.reduce((s, w) => s + w, 0);
    let t = rng((o.seed ?? 1) + ':picture')() * total;
    pick = cands.find((c, i) => (t -= ws[i]) < 0) || cands[cands.length - 1];
  }
  const famW = [...new Set(cands.map((c) => c.family))].map((f) => ({ f }));
  // where it comes back: small pages keep one moment (the hero, and the close), larger ones one or two full-bleed returns
  const r2 = rng((o.seed ?? 1) + ':picture-returns')();
  const returns = n && n <= 5 ? ['the close'] : n >= 8 ? (r2 < 0.5 ? ['a full-bleed band in the middle third', 'the close'] : ['a full-bleed band after the turn', 'the close'])
    : [r2 < 0.5 ? 'a full-bleed band in the middle third' : 'the close'];
  // a gradient field dealt for the close keeps the close: the idea comes back in the middle of the page instead
  // (a type idea comes back once: the name or the word three times reads as a logo wall)
  const once = pick.id === 'type wordmark' ? ['the close'] : pick.family === 'type' ? ['a full-bleed band in the middle third'] : ['scene', 'effect'].includes(pick.family) ? [] : returns;
  const back = o.closeField ? [...new Set(once.map((x) => (x === 'the close' ? 'a full-bleed band in the middle third' : x)))] : once;
  // (quietForce: a kept plan's own idea, printed as it was dealt)
  return { pick, why: forced && !o.quietForce ? 'chosen with --picture' : !forced && pick.id === 'screen' && screenFirst(o) ? 'the product UI is in hand: the screen first' : !forced && o.objectFirst && pick.family === 'three' ? 'no photographs of the client\'s own: the object in 3D first' : 'dealt among ' + cands.length + ' that fit (' + famW.map((x) => x.f).join(', ') + ')', pool: cands.map((c) => ({ id: c.id, family: c.family, weight: +c.weight.toFixed(2) })), returns: back, small: !!(n && n <= 5) };
}

// the brief as a command argument: no quotes, cut at a word within 80 characters
const shortBrief = (b) => { const t = String(b || '').replace(/["`$\\]/g, '').replace(/\s+/g, ' ').trim(); return t.length <= 80 ? t : t.slice(0, 80).replace(/\s+\S*$/, '').replace(/[,;:.\s]+$/, ''); };

// the brief for the wordmark command: whole (the move is chosen from its words: r17 Halde's glaze dip stood past the
// 80th character and the builder had to run the command again with the full brief), only the shell's own characters out
const wholeBrief = (b) => { const t = String(b || "").replace(/["`$!%^\\]/g, "").replace(/\s+/g, " ").trim(); return t.length <= 900 ? t : t.slice(0, 900).replace(/ [^ ]*$/, ""); };

// the kit command that makes the idea, and what comes back later
function make(p, o = {}) {
  const name = o.name || '<client name>', face = o.face || '<display face>', wt = o.weight || 600, page = o.page || '<kind>';
  const brief = shortBrief(o.brief);
  // a made ground takes the page's own palette (clean-4 item 2, r22 Feld's mauve duotone: without --palette ground.mjs
  // wrote another palette's tokens)
  const pal = o.palette ? ' --palette ' + o.palette : '';
  switch (p.family) {
    case 'photo':
      if (p.id === 'art') return { make: 'the supplied artwork edge to edge (subskills/illustrate for what is missing)', back: 'another crop of the same artwork' };
      if (p.ground) return { make: 'node <skill>/scripts/ground.mjs make ' + p.ground + pal + ' --src <the client\'s photograph> --out assets/ground (composition ' + p.comp + '; references/grounds.md)', back: p.comp === 'photo-beside' ? 'a second photograph of the client full bleed, without the surface' : 'the same treatment on another photograph of the client, full bleed' };
      return { make: 'the client\'s own photograph full bleed, graded darker where the words sit (references/photos.md); node <skill>/scripts/ground.mjs make photo' + pal + ' --src <photograph> --out assets/ground when it needs the scrim', back: 'another photograph of the client full bleed (another subject or crop, never the same picture twice)' };
    case 'ground':
      if (p.ground === 'mark') return { make: 'node <skill>/tools/draw.mjs make mark --preset crop --from index.html --out assets/mark-crop.svg (the shape; --mark-path for the client\'s own mark), placed by the grounds kit: node <skill>/scripts/ground.mjs make mark' + pal + ' --out assets/ground (one big crop, never the repeated field)', back: 'the same mark crop on the close' };
      return { make: 'node <skill>/scripts/ground.mjs make ' + p.ground + pal + ' --out assets/ground, on the hero as <section class="ground" data-ground="' + p.ground + '"> (composition ' + p.comp + '; references/grounds.md)', back: 'the same ground on one band or the close (data-ground on that section)' };
    case 'three':
      if (p.piece === 'thrown-piece') return { make: 'the three kit\'s thrown-piece section: copy <skill>/assets/three/thrown-piece/ (vessel() in assets/three/kit.js; references/three.md, Thrown piece) with data-three="thrown-piece"' + (p.shape ? ' and its form "' + p.shape + '"' : '') + ', the brief\'s glazes as its beats (the big line), its poster from node <skill>/scripts/three-poster.mjs (about 690 KB more script, lazy, paused off screen, the poster under reduced motion)', back: 'the piece in its last glaze, or its poster, at full width (one live piece a page)' };
      return { make: (p.own ? 'model the client\'s object in code on this piece (its own lathe, tube and extrude profile, the piece\'s light and materials; references/three.md): ' : '') + '<div data-three="' + p.piece + '"' + (p.shape ? ' data-three-opts=\'{"shape":"' + p.shape + '"}\'' : '') + '> with assets/three/kit.js and kit.css, its poster from node <skill>/scripts/three-poster.mjs (references/three.md; about 690 KB more script, lazy, paused off screen, the poster under reduced motion)', back: 'the piece\'s poster or a second view at full width (one live piece a page)' };
    case 'drawn':
      if (p.id === 'drawn world') return { make: 'the game\'s own world, drawn edge to edge (subskills/illustrate)', back: 'another place of the same world full bleed' };
      return { make: 'node <skill>/tools/draw.mjs make ' + p.draw.kind + ' --preset ' + p.draw.preset + ' --from index.html --ratio wide --out assets/' + p.draw.preset + '.svg (references/drawing.md; the headline over its calm sky)', back: 'a second crop of the same drawing (--ratio tall on a phone), or the ' + (p.draw.kind === 'map' ? 'scene of the place' : 'map of the place') + ' in the same hand' };
    case 'type':
      if (p.id === 'type page-word') return { make: 'node <skill>/scripts/type.mjs make edge-word --out assets/edge-word.css: one word of the offer across the full width (references/type-elements.md)', back: 'the word again across the width, on its own band' };
      return { make: 'node <skill>/scripts/type.mjs wordmark --name "' + name + '" --family "' + face + '" --weight ' + wt + ' --move auto --page ' + page + ' --brief "' + wholeBrief(o.brief) + '" --out assets/wordmark.svg, set at the full column width', back: 'one word of the offer across the width (type kit edge-word), never the name a second time' };
    case 'screen':
      return { make: 'node <skill>/scripts/ground.mjs make screen' + pal + ' --out assets/ground: the page’s own product screen in HTML past the right and bottom edges, one region in focus (references/grounds.md; no bezel, no glow, no floating cards, no gradient behind it)', back: 'a second state of the same screen full bleed (the result after the turn)' };
    case 'scene':
      return { make: 'the dealt scene (the scene line below)', back: '' };
  }
  return { make: '', back: '' };
}

export function pictureLines(deal, o = {}) {
  const p = deal.pick, m = make(p, o), out = [];
  if (p.family === 'effect') return [p.id + ': the effect asked for is the hero’s picture (the effect line below); no other picture, gradient or window there'];
  if (p.family === 'scene') return ['scene: the dealt scene is the hero’s picture; no other picture, gradient or window there'];
  out.push(p.id + ': ' + p.why + '. ' + (p.family === 'type' ? 'It is the hero: ' + (p.id === 'type page-word' ? 'the word' : 'the name') + ' at the full column width on a plain ground of the palette, no window, picture or gradient beside it'
    : p.family === 'screen' ? 'The hero’s picture is the product screen at full width under a short headline, on a plain band: no gradient or effect behind it'
    : 'It fills the hero’s picture slot, or its whole ground behind a type-led hero; no gradient, effect or window beside it; the words sit where it is quiet'));
  // (the structures the gate reads as a picture at the edge: r16 Osteria built a return three checks failed, and took it out)
  const built = ['photo', 'drawn', 'screen', 'three', 'ground'].includes(p.family) ? '. Build each return as one of: the photo band (section class photo-band, the kit section sec-photo-band); comp-bleed (the picture a direct child of the section with class layer, edge to edge, data-scene="bleed"); edge-split or colour-half (.edge-split > .edge-photo, .colour-half > .edge-photo, data-scene="split"). Never a picture boxed in the container (references/picture-idea.md, Full-bleed returns)' : '';
  if (deal.returns.length && m.back) out.push('returns: ' + deal.returns.join(' and ') + ': ' + m.back + (deal.small ? ' (a page of five sections or fewer keeps this one moment)' : '; the scenes between follow the scenes line') + built);
  out.push('make: ' + m.make);
  const rest = deal.pool.filter((x) => x.id !== p.id).map((x) => x.id);
  if (rest.length) out.push('also fit: ' + rest.slice(0, 4).join(', ') + ' (another one only with a reason on plan line 3)');
  return out;
}

// words: the formula is shared with the gate (lib/study-measure.mjs)
export { wordBudget };

/* the one hard scale change: a statement at the statement size or a full-bleed picture after a small text spread */
export function dealScale(o = {}) {
  const page = String(o.page || '');
  const r = rng((o.seed ?? 1) + ':scale')();
  const ideaBack = o.picture && !o.picture.small && o.picture.returns.some((x) => /band/.test(x));
  const opts = [];
  if (ideaBack) opts.push({ id: 'picture', weight: 2, line: 'the picture idea\'s full-bleed band, straight after a small text spread (one short paragraph at body size in a narrow column, lots of air): small to full screen in one cut' });
  const typeIdx = readJson('assets/type/index.json', { treatments: [] }).treatments || [];
  const t = (id) => typeIdx.find((x) => x.id === id);
  const fits = (id) => ((t(id)?.fits || {})[page] || 0);
  // (one rule with the type scale line, clean-6c item 3: no display moments, no word or figure set at page width; r23 Feld's
  // plan dealt a page-wide edge-word beside "No display moments". The type kit's edge-word and figure-unit stay for a
  // brief that asks for them by name; the jump is a statement at the statement size or the picture's band)
  if (fits('statement-text') >= 2) opts.push({ id: 'statement-text', weight: fits('statement-text') - 0.5, line: 'one statement at the statement size (type kit statement-text, 3.2vw, 48px at 1440, a 30ch measure) after a section of small text and lists' });
  if (!opts.length) opts.push({ id: 'statement-text', weight: 1, line: 'one statement at the statement size (type kit statement-text, 48px at 1440) after a section of small text' });
  const total = opts.reduce((s, x) => s + x.weight, 0);
  let u = r * total;
  return opts.find((x) => (u -= x.weight) < 0) || opts[opts.length - 1];
}

/* the weights a face has: library/type.json (w: a wght range, s: the static weights; neither: one weight), and the faces
   the type kit offers that the library lacks, as Google Fonts serves them. Unknown: null */
const KIT_FACES = { 'gloock': { list: [400] }, 'young serif': { list: [400] }, 'libre caslon display': { list: [400] }, 'bodoni moda': { range: [400, 900] } };
export function faceWeights(family) {
  const f = String(family || '').trim().toLowerCase();
  if (!f) return null;
  for (const e of readJson('library/type.json', [])) for (const part of [e.display, e.text]) {
    if (!part || String(part.family || '').toLowerCase() !== f) continue;
    if (Array.isArray(part.w) && part.w.length === 2) return { range: part.w };
    if (Array.isArray(part.s) && part.s.length) return { list: part.s };
    return { list: [part.tech || 400] };
  }
  return KIT_FACES[f] || null;
}
/* the weight the wordmark command asks for: the wanted one where the face has it, else its nearest (the heavier on a
   tie); an unknown face gets 400, which every face has (r15 Halde: 600 asked of Instrument Serif, which has 400 only) */
export function wordmarkWeight(family, want = 600) {
  const fw = faceWeights(family);
  if (!fw) return 400;
  if (fw.range) return Math.min(fw.range[1], Math.max(fw.range[0], want));
  return [...fw.list].sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || b - a)[0];
}

/* the wordmark: one treatment for the client's name, in the header, and large once at most (clean-8a item 3; r24
   Tracewell: the overused swap drew a software page's name in Newsreader 600 and the plan set it large on the hero, so
   the builder put a huge serif name over the real headline at body size, "upside down" to both critics; Nordlicht: Libre
   Caslon Display on a sans page; Kalkhof: a large wordmark the hero template has no place for). The name takes the
   page's own face, the display face of its pairing (an overused face too: the page is set in it, and the move makes
   the mark), with a quiet move on a calm page (tracking, a pair, a join, a stack). A serif only where the pairing's
   display face is one and the brief names a serif or the face, or the trade is one where the owner takes a serif mark
   (SERIF_TRADE: a press, a writer or a type foundry, a law firm or a notary, a winery or a wine merchant, a bookshop);
   a serif display face anywhere else draws the name in its sans sibling, the pairing's text face. Large only where
   the hero is the name (its h1 or its picture idea), in the footer where the footer's large wordmark was dealt, on the
   close where a page-wide word holds the hero, on a loud page's close; else nowhere: in the hero the name never stands
   larger than the headline, the headline is the hero.
   o: page, brief, trade, temper, seed, face (the display face), text (the text face), cls (the pairing's class),
   weight, picture (dealPicture's), heroWordmark (the hero is the name), footer (the footer's large wordmark) */
export const SERIF_TRADE = /\b(?:type ?foundry|typefaces?|letterpress|publish(?:er|ers|ing)|small press|press|writer|author|poet|novelist|bookshops?|bookstores?|booksellers?|law ?firm|lawyers?|solicitors?|notary|attorneys?|winery|wineries|vineyards?|wine (?:merchant|estate|maker|shop)s?|vintners?)\b/i;
const SERIF_CLASS = new Set(['serif', 'slab', 'didone', 'blackletter']);
export function dealWordmark(o = {}) {
  const page = String(o.page || ''), brief = String(o.brief || ''), calm = calmTemper(o.temper);
  const face = String(o.face || '');
  // (the pairing: its class and text face, from the type library when the caller leaves them out)
  const pair = (readJson('library/type.json', []) || []).find((t) => String(t.display?.family || '').toLowerCase() === face.toLowerCase()) || {};
  const cls = String(o.cls || pair.class || ''), text = String(o.text || pair.text?.family || '');
  const serif = SERIF_CLASS.has(cls) || /\bserif\b(?!.*\bsans\b)/i.test(face) && !/\bsans\b/i.test(face);
  const named = new RegExp('\\bserif\\b', 'i').test(brief) || (!!face && brief.toLowerCase().includes(face.toLowerCase()));
  const serifOk = named || SERIF_TRADE.test(brief + ' ' + String(o.trade || ''));
  const sibling = serif && !serifOk && !!text && text.toLowerCase() !== face.toLowerCase();
  const wmFace = sibling ? text : face || '<display face>';
  const quiet = calm || ['software', 'tech'].includes(page) || SERIOUS.test(brief);
  const id = o.picture?.pick?.id || '';
  const big = id === 'type wordmark' || o.heroWordmark ? 'hero' : o.footer ? 'footer' : id === 'type page-word' || !calm ? 'close' : 'none';
  return { face: wmFace, sibling, quiet, big, weight: wordmarkWeight(wmFace, Number(o.weight) || 600) };
}

export function studyLines({ budget, scale, wordmark, name = '<client name>', page = '<kind>', brief = '', heroName = false } = {}) {
  const b = shortBrief(brief);
  return {
    words: 'about ' + budget.target + ' words in main over about ' + budget.screens + ' screens (' + budget.lo + ' to ' + budget.hi + '; about 40 a section, nav and footer not counted; the gate WARNs over ' + budget.warn + '). Each section runs 0.85 to 1.4 screens' + (budget.held ? ', the held stage 2 to 4 with a line or two a beat' : '') + '; cut sentences before sections: pictures carry what words would say.',
    scale: scale.line + '. Everywhere else the headings keep one size; this is the one place the page jumps: put data-scale-jump on the element that makes it' + ({ 'edge-word': ' (with the type kit class tt-edge)', 'figure-unit': ' (with tt-figure)', 'statement-text': ' (with tt-statement)' }[scale.id] || '') + ', and the gate\'s heading-scale leaves that one element alone.',
    wordmark: (wordmark.quiet ? 'a quiet move (tracking, a pair, a join or a stack)' : 'one move the letters allow (a join, a stack, a dip, a drawn form or dot when the brief names it)') + ', in the page\'s own face: node <skill>/scripts/type.mjs wordmark --name "' + name + '" --family "' + wordmark.face + '" --page-face --weight ' + wordmark.weight + ' --move auto' + (wordmark.quiet ? ' --quiet' : '') + ' --page ' + page + ' --brief "' + wholeBrief(brief) + '" --out assets/wordmark.svg. ' + (heroName ? 'The hero\'s h1 is the name: drawn large there, once; the header carries the mark, the links and the action, never the name again (the template\'s rule); nowhere else large.' : wordmark.big === 'none' ? 'In the header at nav size, and nowhere large: in the hero the name never stands larger than the headline, the headline is the hero.' : 'In the header at nav size, and once large ' + (wordmark.big === 'footer' ? 'in the footer (as the footer line says)' : wordmark.big === 'close' ? 'on the close (as the close line says)' : 'on the ' + wordmark.big + ' (the full column width)') + '; nowhere else large' + (wordmark.big === 'hero' ? '' : ', and in the hero never larger than the headline') + '.') + (wordmark.sibling ? ' (The pairing\'s display face is a serif this page does not call for, so the name is drawn in its sans sibling, ' + wordmark.face + '.)' : ''),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), cmd = argv[0];
  const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
  if (cmd !== 'deal') { console.error('usage: node scripts/picture-idea.mjs deal --page <kind> --brief "<words>" [--has photo,ui] [--sections n] [--seed n] [--dark] [--accent #hex] [--json]'); process.exit(2); }
  const o = { page: opt('page', 'product'), brief: opt('brief', ''), has: opt('has', ''), sections: opt('sections', 7), seed: opt('seed', 1), dark: !!opt('dark'), accent: opt('accent') === true ? undefined : opt('accent'), force: typeof opt('picture') === 'string' ? opt('picture') : null, photoPage: !!opt('photo-page'), typeHero: !!opt('type-hero'), heroField: !!opt('hero-field'), closeField: !!opt('close-field'), name: opt('name'), face: opt('face'), weight: opt('weight'), physical: !!opt('physical'), mappedView: !!opt('mapped-view') };
  const deal = dealPicture(o);
  const budget = wordBudget(o.sections, { held: !!opt('held') });
  const scale = dealScale({ ...o, picture: deal });
  const wm = dealWordmark({ ...o, picture: deal });
  const lines = pictureLines(deal, o), more = studyLines({ budget, scale, wordmark: wm, name: o.name, page: o.page, brief: o.brief });
  if (opt('json')) console.log(JSON.stringify({ id: deal.pick.id, family: deal.pick.family, returns: deal.returns, pool: deal.pool, budget, scale: scale.id, wordmark: wm, lines, ...more }, null, 1));
  else {
    const pad = ' '.repeat(15);
    lines.forEach((l, i) => console.log(i ? pad + l : '  picture      ' + l));
    console.log('  words        ' + more.words);
    console.log('  scale        ' + more.scale);
    console.log('  wordmark     ' + more.wordmark);
  }
}

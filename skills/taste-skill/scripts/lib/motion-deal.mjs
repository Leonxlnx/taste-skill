// The motion a page is dealt beyond its big moment: the hero entrance, and (below) the heading reveal, the curve and
// the hover. A model left to choose takes its favourite every time (340 of 340 plans printed the same line-mask
// stagger), so each is drawn here from a weighted deck with the plan's seed, and the plan prints exactly the one drawn.
// start.mjs calls these, prints the lines and records the ids in plan.json; the gate's deal-drift holds the page to them.

// plan.json carries motionDeal: MOTION_DEAL since the entrance is printed as dealt (before it, a dealt fade or rise was
// printed as data-enter="stagger"; the gate still reads such an old plan that way)
export const MOTION_DEAL = 2;
/** the share of pages dealt no hero entrance (data-enter="still"): about half */
export const NO_ENTRANCE = 0.45;

const draw = (pool, rand) => {
  let ticket = rand() * pool.reduce((sum, e) => sum + (e.weight ?? 1), 0);
  return pool.find(e => (ticket -= e.weight ?? 1) < 0) || pool.at(-1);
};

/** entrances that leave the type standing: the picture must not lie under the headline */
export const besideType = hero => !['photo', 'film', 'place', 'word', 'statement', 'editorial'].includes(hero?.id);

/**
 * The hero entrance of a page, drawn from assets/motion/meta.json (entrances) by weight.
 * deck: the entrances; fits(e): the entrance suits the page's kind, tone and temper; meets(need): the hero has what
 * one of its needs names; rand: a seeded generator; recent: the entrances of this project's last plans (the last two
 * are left out while four or more others remain); sceneHero: a scene is the hero, so its own load motion is the entrance
 * (the one place still is dealt). Every entrance drawn moves the picture or window and the words, 900 to 1200ms.
 */
export function dealEntrance({ deck, fits, meets, rand, recent = [], sceneHero = false }) {
  const still = deck.find(e => e.default) || deck[0];
  if (sceneHero) return still;
  // none at all on about half the pages (motion-1; the admired sites: 5 of 14 have no text entrance, Terminal only fades;
  // the others rise 14 to 32px over 470 to 1000ms, 60 to 130ms apart, as the deck's do)
  if (rand() < NO_ENTRANCE) return still;
  let pool = deck.filter(e => (e.weight ?? 1) > 0 && !e.retired && fits(e) && (e.needs || []).every(meets));
  const fresh = pool.filter(e => !recent.slice(-2).includes(e.id));
  if (fresh.length >= 4) pool = fresh;
  // still and fade weigh 0 (2.5.4 fix-25: r13's heroes were 0.5s fades and one stood still): a page with nothing else
  // that fits rises, picture and words
  return pool.length ? draw(pool, rand) : deck.find(e => e.id === 'rise') || still;
}

/** the plan's entrance line: the attribute as dealt, what a visitor sees, what the builder marks */
export function entranceLine(entrance) {
  if (entrance.id === 'still') return 'data-enter="still" on the hero: no entrance. ' + entrance.sees + ' The page moves from the first scroll on (references/motion.md)';
  const detail = String(entrance.markup || '').replace(/^data-enter(?:="[\w-]+")?\s*/, '').replace(/^\((.*)\)$/, '$1');
  return 'data-enter="' + entrance.id + '" on the hero, as dealt (the kit has it: write the attribute, no keyframes of your own)' + (detail ? '; ' + detail : '') + '. ' +
    entrance.sees + (entrance.build ? ' ' + entrance.build : '') + ' Over within a second, never a bounce (references/motion.md, The hero entrance)';
}

/** entrances the gate reads as one: nothing moves, or a retired name that stands still */
export const STILL_ENTRANCES = ['still', 'off', 'focus', 'exposure', 'doors'];
/** the page's data-enter against the plan's dealt entrance: true when the page drifted from the deal */
export function entranceDrift(machine, built) {
  const dealt = machine.entrance, page = built || 'still';
  if (!dealt || dealt === page) return false;
  if (STILL_ENTRANCES.includes(dealt) && STILL_ENTRANCES.includes(page)) return false;
  // a plan from before the dealt deck printed the stagger for a dealt fade or rise, and stood still for the retired names
  if (!machine.motionDeal) {
    if (page === 'stagger' && ['fade', 'rise'].includes(dealt)) return false;
    const old = [...STILL_ENTRANCES, 'aperture', 'product-at-work'];
    if (old.includes(dealt) && old.includes(page)) return false;
  }
  return true;
}

// ---------------------------------------------------------------- the heading reveal
// One way a page's section headings arrive, set once on <html data-heading-reveal="..."> and read by motion.js for
// every data-reveal="heading". Of 236 studied sites 32 raise heading lines from masks (14%), and 88% of the built
// pages' h2s did, so the masks are one of five and the rarest.
export const HEADING_REVEALS = [
  { id: 'fade', weight: 1.3, sees: 'each heading fades up 14px as one block, 700ms' },
  { id: 'words', weight: 1.1, sees: 'each heading arrives word by word, every word fading up a third of its height' },
  { id: 'blur', weight: 0.8, sees: 'each heading sharpens into place from an 8px blur over 700ms; nothing travels' },
  { id: 'none', weight: 0.8, sees: 'the headings stand as the section arrives and only the content under them moves' },
  { id: 'lines', weight: 0.5, sees: 'the lines of each heading rise from masks, 90ms apart' },
];
/** the page's heading reveal: by weight, never the one of this project's last plan */
export function dealHeadingReveal({ rand, recent = [] }) {
  const pool = HEADING_REVEALS.filter(r => r.id !== recent.at(-1));
  return draw(pool, rand).id;
}
export function headingLine(id) {
  const r = HEADING_REVEALS.find(r => r.id === id) || HEADING_REVEALS[0];
  return 'data-heading-reveal="' + r.id + '" on <html>, as dealt: ' + r.sees + '. Write data-reveal="heading" on the headings of a third to half of the scenes, two at least: the statement and display headings, where a chapter turns (the scenes line). A caption-size heading beside a big picture and the practical scenes stand still, so the page does not move the same way in every section (the gate check motion-same); take the attribute off the heading of a kit section where it would be one too many. The kit moves them this way; ' +
    (r.id === 'lines' ? 'no other heading reveal on this page' : 'never data-reveal="lines" on a section heading of this page') + ' (references/motion.md, The floor)';
}
const htmlAttr = (page, name) => ((String(page).match(/<html\b[^>]*>/i) || [''])[0].match(new RegExp('\\b' + name + '="([^"]*)"')) || [])[1] || '';
/** what the page shows against the dealt motion beyond the entrance: [{ field, expected, actual }] */
export function motionDrift(machine, page) {
  const out = [];
  if (machine.headingReveal) {
    const built = htmlAttr(page, 'data-heading-reveal');
    if (built !== machine.headingReveal) out.push({ field: 'heading reveal', expected: 'data-heading-reveal="' + machine.headingReveal + '" on <html>', actual: built ? 'data-heading-reveal="' + built + '"' : 'no data-heading-reveal' });
    const masks = (String(page).match(/<h[2-6]\b[^>]*\bdata-reveal="lines"/g) || []).length;
    if (machine.headingReveal !== 'lines' && masks > 1) out.push({ field: 'heading reveal', expected: 'data-reveal="heading" on the section headings', actual: 'data-reveal="lines" on ' + masks + ' headings' });
  }
  if (machine.hover && (htmlAttr(page, 'data-hovers') || 'colour') !== machine.hover) out.push({ field: 'hover', expected: machine.hover === 'lift' ? 'data-hovers="lift" on <html>' : 'no data-hovers on <html> (colour and fill only)', actual: 'data-hovers="' + htmlAttr(page, 'data-hovers') + '"' });
  if (machine.pictureReveal && (htmlAttr(page, 'data-picture-reveal') || 'fade') !== (machine.pictureReveal === 'rise' && !htmlAttr(page, 'data-picture-reveal') ? 'fade' : machine.pictureReveal)) out.push({ field: 'picture reveal', expected: 'data-picture-reveal="' + machine.pictureReveal + '" on <html>', actual: htmlAttr(page, 'data-picture-reveal') ? 'data-picture-reveal="' + htmlAttr(page, 'data-picture-reveal') + '"' : 'no data-picture-reveal' });
  if (machine.curve && (htmlAttr(page, 'data-curve') || 'out') !== machine.curve) out.push({ field: 'curve', expected: 'data-curve="' + machine.curve + '" on <html>', actual: htmlAttr(page, 'data-curve') ? 'data-curve="' + htmlAttr(page, 'data-curve') + '"' : 'no data-curve' });
  return out;
}

// ---------------------------------------------------------------- the picture reveal
// Reveals come in two sizes a page (2.5.4 fix-25: r13's six pages revealed everything with one 16px fade-up and read
// as polite): text keeps its small rise, and every picture and product window that reveals takes the page's larger
// reveal, dealt here once a page and written <html data-picture-reveal="..."> (motion.js reads it; rise without it)
// (clean-1 item 2; owner on r20: random picture animations): every page is dealt the quiet fade, the kit's default
// without the attribute (motion.js: a 14px rise and a fade, 600ms, once); rise and clip stay for a page that names them
export const PICTURE_REVEALS = [
  { id: 'fade', weight: 1, sees: 'fades in with a 14px rise, 600ms, once, on an ease-out; no clip, no scale, no parallax' },
  { id: 'rise', weight: 0, sees: 'rises 40px as it settles from .97 and fades in, 1000ms' },
  { id: 'clip', weight: 0, sees: 'is uncovered from its lower edge up, 1000ms, the photograph inside settling from 1.06 where its frame crops it' },
];
/** the page's picture reveal: by weight, never the one of this project's last two plans when both had it */
export const dealPictureReveal = ({ rand, recent = [] }) =>
  'fade';
export function pictureLine(id) {
  const r = PICTURE_REVEALS.find(r => r.id === id) || PICTURE_REVEALS[0];
  if (r.id === 'fade') return 'data-picture-reveal="fade" on <html>, as dealt: every picture and product window that reveals ' + r.sees + '; text keeps its small rise (16px); the kit moves them, write no keyframes of your own';
  return 'data-picture-reveal="' + r.id + '" on <html>, as dealt: two sizes of reveal on this page. Text keeps its small rise (16px); every picture and product window that reveals (data-reveal="up" on it, or a picture in a "stagger" row) ' + r.sees + '; the kit moves them, write no keyframes of your own (references/motion.md, Two sizes)';
}

// ---------------------------------------------------------------- the curve
// One curve a page for its reveals, entrance and picture settles (<html data-curve>). Every built page ran on
// cubic-bezier(.16,1,.3,1); the studied sites spread over plain ease, (.22,1,.36,1), ease-out and expo curves.
export const CURVES = [
  { id: 'out', value: 'cubic-bezier(.16,1,.3,1)', sees: 'a fast start and a long soft landing' },
  { id: 'soft', value: 'cubic-bezier(.22,1,.36,1)', sees: 'a softer start, a calm landing' },
  // (motion-1: one expo-out curve or its kin, cubic-bezier(.19,1,.22,1), on 9 of 14 admired sites for every move of 700
  // to 1600ms; the plain ease is kept for older plans and never dealt)
  { id: 'ease', value: 'cubic-bezier(.25,.1,.25,1)', sees: 'the plain ease: even, unhurried', dealt: false },
];
export const dealCurve = ({ rand, recent = [] }) => { const pool = CURVES.filter(c => c.dealt !== false); return draw(pool.filter(c => c.id !== recent.at(-1)).length ? pool.filter(c => c.id !== recent.at(-1)) : pool, rand).id; };
export function curveLine(id) {
  const c = CURVES.find(c => c.id === id) || CURVES[0];
  return 'data-curve="' + c.id + '" on <html>, as dealt: every reveal, the entrance and the picture settles of this page run on ' + c.value + ' (' + c.sees + '); the kit sets it, write no other curve on a reveal';
}

// ---------------------------------------------------------------- the hover
// Every built page lifted its buttons 2px and its cards 4px; of 236 studied sites 24 lift anything (10%), 135 answer
// in colour or fill, 68 move an arrow, 36 draw a line. So colour is the house answer and the card lift is dealt to
// about one page in five (<html data-hovers="lift">); a button never lifts.
export const HOVERS = [
  { id: 'colour', weight: 4, line: 'colour and fill only: a button changes its fill, a linked card its border and heading, a text link draws its line (.m-line), a button arrow (.m-arrow) moves, over 100 to 400ms. Nothing lifts, nothing casts a shadow; a picture grows (.m-zoom, to 1.045) only where the picture itself is the link' },
  // (motion-1: nothing lifts on any of the 14 admired sites; kept for older plans, never dealt)
  { id: 'lift', weight: 0, line: 'data-hovers="lift" on <html>: linked cards rise 4px on hover (the kit moves them); buttons answer in colour and fill and never lift; a text link draws its line; a picture grows (.m-zoom) only where it is the link' },
];
export const dealHover = ({ rand, recent = [] }) => draw(HOVERS.filter(x => x.weight > 0), rand).id;
export const hoverLine = id => (HOVERS.find(x => x.id === id) || HOVERS[0]).line + '; press .97 (references/motion.md, Hover)';

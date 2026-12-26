// The idea check's shared logic (idea-check.mjs, blocks-index.mjs and the gate): the craft words an idea is made of,
// the section plan and the idea notes read as rows, each row judged generic or own, and the gate's two findings.
//
// A row is generic when it matches a form that was ordinary on the studied sites (library/generic.json): its pattern
// on the row's form, family and subject, or its family alone (a pricing row is a pricing table, a closing-action row a
// closing band). A generic row is resolved when the plan or the idea notes take one of the library's alternatives (the
// row or a "Take: #id -> <id>" line names a studied move or a kit block), or keep it with one line on what makes it
// unlike the common form ("Unlike: #id | <why>" in idea.md, or "unlike: <why>" in the row). Every other row is own:
// its blocks are chosen by the craft words of the idea (pin, scrub, mask, letters, count, horizontal, sticky, draw,
// parallax, map, timeline, compare, 3D ...).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { SCENE_ROLES } from './composed.mjs';

export const KINDS = ['software', 'gaming', 'tech', 'product', 'service', 'place'];
// a kind the library writes in other words
export const KIND_ALIAS = { studio: 'service', editorial: 'service', publication: 'service', agency: 'service', shop: 'place', hardware: 'tech', app: 'software', game: 'gaming' };

// ---------------------------------------------------------------- the craft words
// [term, weight, pattern]: weight 3 for a motion or interaction move, 2 for a built form, 1 for the material it shows
export const CRAFT = [
  ['pin', 3, /\bpin(?:s|ned|ning)?\b|\bheld (?:stage|screen|in place)\b|\bstays? (?:put|in place|where it is)\b|\bholds? (?:still|in place|for)\b|\bsticky stage\b/i],
  ['sticky', 3, /\bsticky\b|position: ?sticky|\bsticks?\b/i],
  ['scrub', 3, /\bscrub(?:s|bed|bing)?\b|scroll progress|--m-p\b|\bwith (?:the )?(?:page )?scroll\b|\bby (?:the )?scroll\b|\bas (?:it|you|the page|the section|the visitor|one) scrolls?\b|\bscroll-driven\b|\bscroll drives?\b|\bscroll(?:ing)? (?:moves|turns|fills|draws|carries)\b/i],
  ['steps', 2, /\b(?:two|three|four|five|six|[2-6]) (?:\w+ )?(?:steps|stages|states|chapters)\b|\bstep by step\b|\b(?:each|per|one) (?:step|stage|chapter)\b|\bsteps? (?:scroll|change|pass|rail)\b|\bchapters\b/i],
  ['mask', 3, /\bmask(?:s|ed)?\b|\bclip(?:s|ped|-path)?\b|\bwipes?\b|\biris\b|\bcover (?:draws|lifts)\b/i],
  ['letters', 3, /\bletters?\b|\bglyphs?\b|\bper-letter\b|\bletter by letter\b/i],
  ['lines', 3, /\bby line\b|\blines? rises?\b|\bline by line\b|\bheading lines\b|\bsplit (?:text|reveal)\b|\btext split\b/i],
  ['words', 3, /\bwords? (?:light|rise|take)\b|\bword by word\b|\bwords light up\b/i],
  ['count', 3, /\bcount(?:s|ed|ing)? ?(?:up|down)\b|\b(?:re)?counted\b|\brecounts?\b|\bcounts? as\b|\bodometer\b|\bdigits? roll|\btally\b|\bnumerals?\b|data-m-count|data-reveal="?count|\bcounter (?:rolls|runs|turns)\b|\b(?:a|the) [\w-]+ counter\b/i],
  ['horizontal', 3, /\bhorizontal\b|\bsideways\b|\bpan(?:s|ned|ning)?\b|\bleft to right\b|\bright to left\b|\bside-?scroll/i],
  ['marquee', 3, /\bmarquee\b|\bticker\b|\bdrifts? sideways\b/i],
  ['draw', 3, /\bstroke(?:-draw)?\b|\bline draws\b|\bdraws? (?:itself|in|on|out|its)\b|\bredraws?\b|data-m-draw|\btraces?\b|\bpath draws\b|\bdrawn on\b/i],
  ['parallax', 3, /\bparallax\b|\bslower than the page\b|\bdrifts? (?:slower|inside|down)\b|\blayers? (?:of|at) (?:different )?(?:depth|speed)/i],
  ['scale', 3, /\bgrows?\b|\bscales? (?:up|down|from|to)\b|\bscaled\b|\bzooms? (?:in|out|into)\b|\bzoomed\b|\bzooming\b|\bto full (?:width|bleed)\b|\bshrinks?\b/i],
  ['map', 2, /\bmaps?\b|\broute\b|\bfloor ?plans?\b|\bseat(?:ing)? plan\b|\broom plan\b|\bcoordinates\b|\bplan of the\b/i],
  ['timeline', 2, /\btimeline\b|\bcalendar\b|\btime ?bar\b|\bhour axis\b|\bplayhead\b|\bschedule\b|\bweek strip\b|\bday by day\b|\bnight by night\b|\bclock\b/i],
  ['compare', 2, /\bcompar(?:e|es|ed|ison|ing)\b|\bbefore and after\b|\bbefore\/after\b|\bvs\b|\bversus\b|\btwo states\b|\bseasons?\b|\bwinter\b.*\bsummer\b|\bside by side\b/i],
  ['3d', 3, /\b3d\b|three\.js|\bwebgl\b|\bperspective\b|\brotate[xyz]\b|\bin space\b|\bshaders?\b|\bturns? in depth\b/i],
  ['colour', 3, /\bcolou?r turn\b|\bturns? (?:to )?(?:its |the |a )?(?:own |new |dark |second )?(?:ground|colou?r)\b|\bground (?:change|turns)\b|\bcolou?r (?:shift|change|carried|fills?)\b|\bwarms? from\b|\bfills? with (?:the )?colou?r\b/i],
  ['stack', 3, /\bstack(?:s|ed|ing)?\b|\bone over the other\b|\bpiles?\b|\bsheets? (?:slide|stick|pile)\b/i],
  ['reveal', 1, /\breveal(?:s|ed)?\b|\brises? in\b|\bfades? in\b|\bopens? by\b/i],
  ['hover', 2, /\bhover\b|\bpointer\b|\bcursor\b|\bcrosshair\b/i],
  ['drag', 3, /\bdrag(?:s|ged|ging)?\b|\bslider\b|\brange input\b|\bscrubber\b/i],
  // (a capital Switch is a games console, never a control)
  ['toggle', 2, /\b(?:[Tt]oggles?|[Tt]abs?|[Cc]hips?|[Ss]egmented)\b|\bswitch(?:es|er|ed)?\b|\bpress (?:[Ww]inter|[Ss]ummer|one)\b/],
  ['stepper', 2, /\bstepper\b|\bquantity\b|\bparty size\b|\bplus and minus\b|\bcount stepper\b/i],
  ['form', 2, /\bforms?\b|\bfields?\b|\bbooking\b|\border (?:pad|form|slip)\b|\benquir(?:y|ies)\b|\bcheckout\b/i],
  ['chart', 2, /\bcharts?\b|\bbar chart\b|\bgraphs?\b|\bmeters?\b|\bgauges?\b|\bscale from\b|\breadouts?\b|\bdistribution\b/i],
  ['type', 2, /\bgiant (?:type|words?|line|letters|numerals?)\b|\bdisplay (?:size|line|numeral)\b|\bwordmark\b|\bbig type\b|\blarge type\b|\boff-scale\b|\bset (?:very )?large\b/i],
  ['loop', 2, /\bloops?\b|\bautoplay\b|\bplays? by itself\b|\bdemo loop\b/i],
  ['canvas', 2, /\bcanvas\b|\bpixels?\b|\bsprites?\b|\bplayable\b/i],
  ['grid', 1, /\bgrid\b|\bcells?\b|\bmosaic\b/i],
  ['photo', 1, /\bphoto(?:graph)?s?\b|\bpictures?\b|\bportraits?\b|\bfilm\b|\bvideo\b/i],
  ['ui', 1, /\bui\b|\bproduct view\b|\bwindows?\b|\bscreens?\b|\binterface\b|\bdashboard\b/i],
  ['price', 1, /\bpric(?:e|es|ing)\b|\btotals?\b|\breceipt\b|\bfees?\b|\bper (?:month|night|seat|year)\b/i],
];
export const CRAFT_WEIGHT = Object.fromEntries(CRAFT.map(([t, w]) => [t, w]));
export function craftTerms(text) {
  const t = String(text || '');
  return new Set(CRAFT.filter(([, , re]) => re.test(t)).map(([term]) => term));
}
// the nouns and verbs a text is about, for a second, weaker match (a calendar to a calendar, a receipt to a receipt)
const STOP = new Set(('about above after again against all also always among another any are around back because been before being below beside between both built but can cannot card cards could does done down each either else even every from further give given gives have here into its itself just keep keeps kind kinds large less like made make makes many more most much must near never next none not off once one only onto other ours over own page pages part parts same section sections shows side since small some such than that the their them then there these they this those three through to too two under until upon very what when where which while whole will with within without would your yours each one ones sees seen take takes taken uses using used set sets real show shown its them every once first last four five six seven eight nine ten').split(' '));
export function nounsOf(text) {
  const out = new Set();
  for (const w of String(text || '').toLowerCase().replace(/[^a-z0-9 -]+/g, ' ').split(/[\s-]+/)) {
    if (w.length < 4 || STOP.has(w) || /\d/.test(w)) continue;
    out.add(/(?:series|species|ss|us|is)$/.test(w) ? w : w.length > 5 && /ies$/.test(w) ? w.replace(/ies$/, 'y') : /(?:ches|shes|xes|sses)$/.test(w) ? w.slice(0, -2) : w.replace(/s$/, ''));
  }
  return out;
}
export const normKind = k => { const v = String(k || '').toLowerCase().trim(); return KINDS.includes(v) ? v : KIND_ALIAS[v] || null; };
export const fitsKind = (fits, kind) => !kind || !Array.isArray(fits) || !fits.length || fits.map(normKind).includes(kind);

// ---------------------------------------------------------------- the plan and the notes
// one row of .taste-skill/sections.txt: "#id | beat b | question | form | thread: t | ground g | family f | width w |
// shows s | source", the unlabelled fields in order (question, form, then the rest)
export function parseRows(text) {
  const rows = [];
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!/^#[A-Za-z][\w-]*/.test(line)) continue;
    const f = line.split('|').map(s => s.trim());
    const row = { id: f[0].replace(/^#/, '').split(/\s/)[0], line, beat: '', question: '', form: '', family: '', shows: '', ground: '', width: '', thread: '', unlike: '', rest: [] };
    const free = [];
    for (const x of f.slice(1)) {
      let m;
      if ((m = x.match(/^(beat|ground|family|width)\s+(.+)$/i))) row[m[1].toLowerCase()] = m[2].trim();
      else if ((m = x.match(/^shows\s+(.+)$/i))) row.shows = m[1].trim();
      else if ((m = x.match(/^thread\s*:\s*(.*)$/i))) row.thread = m[1].trim();
      else if ((m = x.match(/^unlike\s*:\s*(.+)$/i))) row.unlike = m[1].trim();
      else if (x) free.push(x);
    }
    row.question = free[0] || '';
    row.form = free[1] || '';
    row.rest = free.slice(2);
    rows.push(row);
  }
  return rows;
}
// the Signature line of the copy notes: "Signature: #id | what they remember | how"
export function parseSignature(text) {
  const t = String(text || '').replace(/<!--[\s\S]*?-->/g, '');
  const m = t.match(/^[ \t>*-]*\**Signature\**[ \t]*:[ \t]*(.+)$/im);
  if (!m) return null;
  const parts = m[1].split('|').map(s => s.trim());
  const id = (parts[0].match(/#([A-Za-z][\w-]*)/) || [])[1] || null;
  const how = parts.slice(2).join(' | ').replace(/^how\s*:\s*/i, '');
  return { text: m[1].trim(), id, what: parts[1] || (id ? '' : parts[0]), how };
}
// .taste-skill/idea.md: "Kind:", "Idea:" (the concept), "Has:", one "#id | ..." line a row in your own words, and the
// resolutions "Unlike: #id | <why>" and "Take: #id -> <id>"
export function parseIdea(text) {
  const out = { kind: null, concept: '', has: '', rows: new Map(), unlike: new Map(), take: new Map() };
  for (const raw of String(text || '').replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const line = raw.replace(/^[ \t>*-]+/, '').replace(/\*\*/g, '').trim();
    let m;
    if ((m = line.match(/^kind\s*:\s*([a-z-]+)/i))) out.kind = normKind(m[1]);
    else if ((m = line.match(/^(?:idea|concept)\s*:\s*(.+)$/i))) out.concept = m[1].trim();
    else if ((m = line.match(/^has\s*:\s*(.+)$/i))) out.has = m[1].trim();
    else if ((m = line.match(/^unlike\s*:\s*#([A-Za-z][\w-]*)\s*\|\s*(.{8,})$/i))) out.unlike.set(m[1], m[2].trim());
    else if ((m = line.match(/^take\s*:\s*#([A-Za-z][\w-]*)\s*(?:->|â†’|\|)\s*`?((?:kit:)?[a-z0-9][\w:-]*)`?/i))) out.take.set(m[1], m[2]);
    else if ((m = line.match(/^#([A-Za-z][\w-]*)\s*[|:]\s*(.+)$/))) out.rows.set(m[1], (out.rows.has(m[1]) ? out.rows.get(m[1]) + ' ' : '') + m[2].trim());
  }
  return out;
}

// ---------------------------------------------------------------- the generic forms, tuned
// generic.json is regenerated from the study and never edited; the skill's own reading of a plan row lives here:
// families that are the form whatever their words, words a pattern must not take for the form (a range slider is
// no carousel), and forms that need a test of their own
const TUNE = {
  'footer-link-columns': { families: ['footer', 'footers'] },
  'logo-row': { families: ['logo-wall', 'logos', 'logo-row'] },
  'testimonial-slider': { families: ['testimonials', 'testimonial', 'reviews', 'quote-row', 'quotes'], not: /\bpreviews?\b/i },
  'three-card-row': { families: ['feature-grid', 'features', 'feature-cards', 'card-grid'], also: /\bthree (?:feature |benefit )?(?:cards|tiles|columns)\b|\bcards? in a row\b/i },
  'stats-row': { families: ['figures', 'stats', 'evidence', 'stats-row', 'numbers'], also: /\b(?:three|four) (?:big )?(?:figures|numbers|stats)\b|\bbig numbers\b/i },
  'pricing-table': { families: ['pricing', 'plans', 'price-and-delivery', 'pricing-table'], pattern: /\bpricing table\b|\bthree plans\b|\b(?:plan|pricing|price|feature|tier) comparison\b|\bcomparison (?:table|ticks|grid)\b|\bplans? side by side\b|\bplan cards\b|\bfree and (?:a )?(?:paid|pro) plan\b/i },
  'faq-accordion': { families: ['faq', 'question-list', 'questions', 'faqs'], not: /\bvisitor'?s? question\b/i },
  'closing-cta-band': { families: ['closing-action', 'close', 'cta', 'closing', 'close-cta'] },
  'team-grid': { families: ['team', 'people', 'team-grid'] },
  'product-grid-rail': { families: ['product-shelf', 'products', 'shop', 'product-grid', 'product-row'], also: /\bcaptioned row of (?:photographs|photos|pictures|cards)\b|\b(?:four|six|eight) (?:products|plates|cards|items|pieces)\b/i },
  'hairline-rows': { families: ['specifications', 'spec-rows', 'specs'], also: /\bruled (?:size |spec |price )?(?:table|list|rows)\b/i },
  'zigzag-rows': { families: ['split', 'zigzag', 'alternating'], also: /\bbeside (?:the |a |its )?(?:photo|photograph|picture|image)\b/i, notFamilies: ['hero'], alsoFamilies: ['split', ''] },
  'carousel-arrows': { pattern: /\bcarousel\b|\bslideshow\b|\bwith arrows\b|\b(?:card|photo|product|image|review|testimonial|logo|news) slider\b|\bslider of\b/i },
  'news-cards': { pattern: /\bnews\b|\bblog\b|\blatest articles\b|\bjournal (?:cards|entries|posts)\b|\barticle cards\b/i },
  'map-list': { pattern: /\bmap with (?:a )?(?:list|pins)\b|\blocations list\b|\bembedded map\b|\bgoogle map\b|\bmap embed\b/i },
  'social-grid': { pattern: /\binstagram\b|\bsocial (?:feed|grid)\b|\bgallery grid\b|\bphoto grid\b|\bgrid of (?:photos|photographs|pictures)\b/i, families: ['photo-gallery', 'gallery', 'social-grid'] },
  'split-photo-hero': { test: r => /^hero$/i.test(r.family) && /\bbeside\b|\bleft\b.*\bright\b|\bsplit\b/i.test(r.form) && /photo|photograph|picture/i.test(r.shows + ' ' + r.rest.join(' ')) },
  'hero-slider': { families: [] },
  'fade-up-everything': { motionOnly: true },
  'eyebrows-mono-labels': { pattern: /\beyebrow\b|\blabel above (?:the )?heading\b|\bsection numbers?\b|\bkicker\b/i },
  'learn-more-links': { pattern: /\blearn more\b|\bread more\b/i },
  'icon-feature-row': { pattern: /\bicon row\b|\bfeatures? with icons\b|\bvalue props?\b|\bicon (?:tiles|cards)\b|\brow of icons\b/i },
};
const wordy = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const asRegex = p => { try { return new RegExp('\\b(?:' + p + ')', 'i'); } catch { return null; } };
export function genericMatcher(generic) {
  const forms = (generic?.forms || []).map(g => {
    const t = TUNE[g.id] || {};
    return { ...g, re: t.pattern || asRegex(g.pattern), also: t.also || null, not: t.not || null, families: t.families || [], notFamilies: t.notFamilies || [], alsoFamilies: t.alsoFamilies || null, test: t.test || null, motionOnly: !!t.motionOnly };
  });
  // the row's form, family and subject (not its question or thread, which say what the visitor asks, not what is built)
  const rowMatch = row => {
    const fam = wordy(row.family);
    const text = [row.form, row.family, row.shows].join(' | ');
    const hits = [];
    for (const g of forms) {
      if (g.motionOnly || g.notFamilies.includes(fam)) continue;
      if (g.not && g.not.test(text) && !g.families.includes(fam)) continue;
      const by = g.families.includes(fam) ? 'family' : g.test ? (g.test(row) ? 'form' : null)
        : (g.re && g.re.test(text)) || (g.also && (!g.alsoFamilies || g.alsoFamilies.includes(fam)) && g.also.test(text)) ? 'words' : null;
      if (by) hits.push({ g, by });
    }
    // the family names the form first; else the most common form the words name
    hits.sort((a, b) => (b.by === 'family') - (a.by === 'family') || b.g.share - a.g.share);
    return hits[0] || null;
  };
  const textMatch = text => {
    for (const g of [...forms].sort((a, b) => b.share - a.share)) {
      if (g.motionOnly || g.test) continue;
      if (g.not && g.not.test(text)) continue;
      if ((g.re && g.re.test(text)) || (g.also && g.also.test(text))) return { g, by: 'words' };
    }
    return null;
  };
  const motion = forms.find(g => g.motionOnly) || null;
  const motionMatch = text => motion && text && motion.re && motion.re.test(text) && !/\bmask|\bclip|\bletters?\b|\bby line\b|\bscrub|\bpin/i.test(text) ? motion : null;
  return { forms, rowMatch, textMatch, motionMatch };
}

// ---------------------------------------------------------------- the library
export function loadIdeaLibrary(skillDir) {
  const read = f => JSON.parse(fs.readFileSync(path.join(skillDir, 'library', f), 'utf8'));
  return { generic: read('generic.json'), moves: read('studied-moves.json').moves, blocks: read('blocks.json').blocks };
}
// the page's material, read from the plan's subjects and sources (or the idea notes' Has: line)
export function materialOf(rows, has = '') {
  const t = (rows.map(r => [r.shows, ...r.rest].join(' ')).join(' ') + ' ' + has).toLowerCase();
  return {
    photos: /photo|photograph|picture|film|video|portrait/.test(t),
    ui: /\bui\b|product view|window|screen|\bapp\b|interface|dashboard/.test(t),
    drawn: /\bdrawn\b|drawing|illustrat|pixel/.test(t),
    figures: /figure|number|\bstat|price|â‚¬|\$|%/.test(t),
  };
}
const moveFits = (m, kind, mat) => fitsKind(m.fits, kind) && !(m.needs || []).some(n => (n === 'photos' && !mat.photos) || (n === 'ui' && !mat.ui) || (n === 'figures' && !mat.figures));
const blockFits = (b, kind, mat) => fitsKind(b.fits, kind) && !((b.needs || []).includes('photos') && !mat.photos) && !((b.needs || []).includes('ui') && !mat.ui);

// a score of shared craft words (weighted) and shared nouns (a little)
// (divided by the root of the other side's craft weight, so a block with many craft words, a long scene, does not win
// on breadth alone)
function score(terms, nouns, otherTerms, otherNouns) {
  let s = 0, all = 0;
  const shared = [];
  for (const t of otherTerms) all += CRAFT_WEIGHT[t] || 1;
  for (const t of terms) if (otherTerms.has(t)) { s += CRAFT_WEIGHT[t] || 1; shared.push(t); }
  let n = 0;
  for (const w of nouns) if (otherNouns.has(w)) n++;
  return { s: (s / Math.sqrt(Math.max(all, 4))) * 2 + Math.min(n, 4) * 0.35, shared, nouns: n };
}
// the attributes an idea names in so many words (data-scroll="scrub", data-m-progress): those blocks first
export function attributesNamed(text, lib) {
  const out = [];
  for (const m of String(text || '').matchAll(/\b(data-[a-z]+(?:-[a-z]+)*)(?:\s*=\s*["']?([a-z-]+))?/gi)) {
    const id = 'attr:' + m[1].toLowerCase() + (m[2] ? '=' + m[2].toLowerCase() : '');
    const b = lib.blocks.find(x => x.id === id) || lib.blocks.find(x => x.id === 'attr:' + m[1].toLowerCase());
    if (b && !out.includes(b)) out.push(b);
  }
  return out;
}
const one = s => { const t = String(s || '').replace(/\s+/g, ' ').trim(); const m = t.match(/^(.{20,170}?[.;])(?:\s|$)/); return m ? m[1] : t.length > 170 ? t.slice(0, 167).replace(/\s+\S*$/, '') + '...' : t; };

// the blocks that build an own idea: the best by shared craft words, a motion attribute first when the idea moves,
// at most two of a type, five in all
// (a hero row takes the hero's entrance, moments and kit heroes; a content row never a nav or footer recipe)
export function blocksFor(text, lib, kind, mat, n = 5, { hero = false, close = false } = {}) {
  const terms = craftTerms(text), nouns = nounsOf(text);
  // a scene or moment made for one place on the page (the hero, the close) goes only there
  const slotOk = b => !Array.isArray(b.slots) || !b.slots.length || (hero ? b.slots.includes('hero') : close ? b.slots.includes('close') || b.slots.some(x => !['hero', 'close'].includes(x)) : b.slots.some(x => !['hero', 'close'].includes(x)));
  const fitsRow = b => slotOk(b) && (hero ? ['attribute', 'moment', 'scene'].includes(b.type) || b.id.startsWith('hero-') : !/^(?:navigation|footers)$/i.test(b.group || '') && !b.id.startsWith('hero-'));
  const ranked = lib.blocks.filter(b => blockFits(b, kind, mat) && fitsRow(b)).map(b => ({ b, ...score(terms, nouns, new Set((b.keywords || []).filter(k => k in CRAFT_WEIGHT)), new Set((b.keywords || []).filter(k => !(k in CRAFT_WEIGHT)))) }))
    .filter(x => x.shared.some(t => (CRAFT_WEIGHT[t] || 1) >= 2) || x.nouns >= 3).sort((a, b) => b.s - a.s || a.b.id.localeCompare(b.b.id));
  const out = [], perType = {};
  for (const b of attributesNamed(text, lib).slice(0, 3)) { out.push({ b, shared: ['named'] }); perType.attribute = (perType.attribute || 0) + 1; }
  const attr = !out.length && ranked.find(x => x.b.type === 'attribute' && x.shared.some(t => CRAFT_WEIGHT[t] === 3));
  if (attr) { out.push(attr); perType.attribute = 1; }
  for (const x of ranked) {
    if (out.length >= n) break;
    if (out.some(o => o.b === x.b) || (perType[x.b.type] || 0) >= (x.b.type === 'attribute' ? 3 : 2)) continue;
    perType[x.b.type] = (perType[x.b.type] || 0) + 1;
    out.push(x);
  }
  return out.map(x => ({ id: x.b.id, type: x.b.type, does: x.b.does, where: x.b.where, why: x.shared.join(', ') }));
}
// the studied moves whose mechanics are closest to the idea, as references for the craft
export function movesFor(text, lib, kind, mat, n = 3, skipAreas = []) {
  const terms = craftTerms(text), nouns = nounsOf(text);
  return lib.moves.filter(m => moveFits(m, kind, mat) && !skipAreas.includes(m.area)).map(m => {
    const body = [m.what, m.mechanics, m.rebuild].join(' ');
    return { m, ...score(terms, nouns, craftTerms(body), nounsOf(body)) };
  }).filter(x => x.shared.some(t => (CRAFT_WEIGHT[t] || 1) >= 2)).sort((a, b) => b.s - a.s || b.m.seen - a.m.seen || a.m.id.localeCompare(b.m.id)).slice(0, n)
    .map(x => ({ id: x.m.id, level: x.m.level, what: one(x.m.what), rebuild: one(x.m.rebuild), why: x.shared.join(', ') }));
}
// the alternatives to a generic form that fit the page: the study's own list first, then kit sections of the same form
// (a kit section that is itself a generic form, a carousel with arrows, is never offered in its place)
export function alternativesFor(g, row, lib, kind, mat, forms = [], matcher = null) {
  const out = [];
  const byBlock = new Map(lib.blocks.map(b => [b.id, b]));
  const byMove = new Map(lib.moves.map(m => [m.id, m]));
  for (const a of g.alternatives || []) {
    const id = String(a).replace(/\s*\(.*$/, '').trim(), note = (String(a).match(/\((.+)\)\s*$/) || [])[1];
    if (id.startsWith('kit:')) {
      const b = byBlock.get(id.slice(4)) || byBlock.get('recipe:' + id.slice(4));
      if (b && blockFits(b, kind, mat)) out.push({ id: b.id, type: b.type, does: one(b.does) + (note ? ' (' + note + ')' : ''), where: b.where });
    } else {
      const m = byMove.get(id);
      // the study's own pick fits the page's material; its kinds say where it was seen, so a fitting kind comes first
      if (m && moveFits(m, null, mat)) out.push({ id: m.id, type: 'move', level: m.level, does: one(m.what), seenOn: fitsKind(m.fits, kind) ? 0 : 1 });
    }
  }
  out.sort((a, b) => (a.seenOn || 0) - (b.seenOn || 0));
  for (const o of out) delete o.seenOn;
  for (const b of lib.blocks) {
    if (out.length >= 4) break;
    if (b.type !== 'section' || !b.form || !forms.includes(b.form) || out.some(x => x.id === b.id) || !blockFits(b, kind, mat) || b.id.startsWith('hero-')) continue;
    if (matcher && matcher.textMatch(b.id.replace(/-/g, ' ') + ' ' + b.does)) continue;
    out.push({ id: b.id, type: b.type, does: one(b.does), where: b.where });
  }
  // too few: the worked own sections and kit sections closest to the row's own words (an inventory for a size table),
  // never one that is itself a generic form
  if (out.length < 2) for (const x of blocksFor([row.form, row.shows].join(' '), lib, kind, mat, 8)) {
    if (out.length >= 3) break;
    if (!['own', 'section', 'recipe'].includes(x.type) || out.some(o => o.id === x.id) || (matcher && matcher.textMatch(x.id.replace(/^[a-z]+:/, '').replace(/-/g, ' ') + ' ' + x.does))) continue;
    out.push({ id: x.id, type: x.type, does: one(x.does), where: x.where });
  }
  return out.slice(0, 4);
}

// ---------------------------------------------------------------- the check
// every id a builder may name to take an alternative: a studied move, a block, a kit recipe
// a worked own example named by its one word (a receipt, a configurator) counts as taken; words a plan uses for
// other things (states, bars, a scale, a letter, a rail, an index) count only with their prefix, own:<id>
const COMMON_OWN = new Set(['states', 'bars', 'scale', 'letter', 'rail', 'index', 'meter']);
function knownIds(lib) {
  const s = new Set(lib.moves.map(m => m.id)), words = new Map();
  for (const b of lib.blocks) {
    s.add(b.id);
    const bare = b.id.replace(/^[a-z]+:/, '');
    if (bare.includes('-') && !s.has(bare)) s.add(bare);
    if (b.type === 'own' && /^[a-z]{6,}$/.test(bare) && !COMMON_OWN.has(bare)) words.set(bare, b.id);
  }
  return { s, words };
}
const named = (text, ids) => {
  const t = String(text || '').toLowerCase();
  for (const m of t.matchAll(/(?:(?:kit|recipe|own|part|scene|moment|tool):)?[a-z0-9]+(?:-[a-z0-9]+)*/g)) {
    const id = m[0].replace(/^kit:/, '');
    if ((id.includes('-') || id.includes(':')) && ids.s.has(id)) return id;
  }
  for (const [w, id] of ids.words) if (new RegExp('\\b' + w + 's?\\b').test(t)) return id;
  return null;
};
export function hashOf(text) { return crypto.createHash('sha1').update(String(text || '').replace(/\r\n/g, '\n')).digest('hex').slice(0, 16); }

// rows: parseRows; signature: parseSignature; idea: parseIdea; rowForms: library.mjs's rowForms (optional)
export function checkIdea({ rows, signature, idea, lib, kind = null, rowForms = null }) {
  idea = idea || parseIdea('');
  kind = normKind(kind) || idea.kind || null;
  const mat = materialOf(rows, idea.has);
  const M = genericMatcher(lib.generic);
  const ids = knownIds(lib);
  const out = [];
  for (const row of rows) {
    // (the labels of an idea line, "form:" and "motion:", are no craft words)
    const said = idea.rows.get(row.id) || '';
    const own = said.replace(/\b(?:form|motion)\s*:/gi, ' ');
    const isSig = signature && signature.id === row.id;
    const words = [row.form, row.shows, own, isSig ? signature.what + ' ' + signature.how : ''].join(' ');
    let hit = M.rowMatch(row);
    const r = { id: row.id, family: row.family || null, signature: !!isSig };
    // a row in a generic family (a product shelf, a pricing row) whose own words carry two motion moves or more (letters
    // rising from masks, a pin with a scrub) is an own take on that family, not the common form
    const moves3 = [...craftTerms([row.form, own].join(' '))].filter(t => CRAFT_WEIGHT[t] === 3);
    if (hit && hit.by === 'family' && moves3.length >= 2) { r.ownTake = hit.g.id; hit = null; }
    const motionText = (said.match(/\bmotion\s*:\s*([^|]+)/i) || [])[1] || '';
    const motionGeneric = M.motionMatch(motionText);
    if (motionGeneric) r.motion = { verdict: 'generic', generic: motionGeneric.id, share: motionGeneric.share, alternatives: alternativesFor(motionGeneric, row, lib, kind, mat, [], M) };
    if (hit) {
      const g = hit.g;
      r.generic = g.id; r.share = g.share; r.form = g.form; r.by = hit.by;
      const took = idea.take.get(row.id) ? (idea.take.get(row.id).replace(/^kit:/, '')) : named(row.line + ' ' + own, ids);
      const unlike = idea.unlike.get(row.id) || row.unlike || '';
      if (took) { r.verdict = 'alternative'; r.took = took; }
      else if (unlike) { r.verdict = 'kept'; r.unlike = unlike; }
      else r.verdict = 'generic';
      const forms = rowForms ? rowForms({ id: row.id, family: row.family, shows: row.shows, text: row.form }, { pictures: mat.photos, ui: mat.ui, logos: true, figures: mat.figures }) : [];
      r.alternatives = alternativesFor(g, row, lib, kind, mat, forms, M);
    } else {
      r.verdict = 'own';
      r.craft = [...craftTerms(words)];
      r.hero = /^hero$/i.test(row.family || '') || out.length === 0 && !row.family;
      r.blocks = blocksFor(words, lib, kind, mat, 5, { hero: r.hero, close: /^(?:close|closing|closing-action|cta)$/i.test(row.family || '') });
      r.moves = movesFor(words, lib, kind, mat);
    }
    out.push(r);
  }
  // the signature: its row's verdict, and its own words (what a visitor remembers) read for a generic form
  let sig = null;
  if (signature) {
    const row = out.find(r => r.id === signature.id);
    const said = M.textMatch(signature.what || '');
    sig = { id: signature.id, text: signature.text, verdict: row ? (row.verdict === 'own' && said ? 'generic' : row.verdict) : said ? 'generic' : 'own', ...(said ? { generic: said.g.id, share: said.g.share } : row?.generic ? { generic: row.generic, share: row.share } : {}) };
    if (!row) { sig.missingRow = true; const w = signature.what + ' ' + signature.how; sig.blocks = blocksFor(w, lib, kind, mat); sig.moves = movesFor(w, lib, kind, mat); }
  }
  const generic = out.filter(r => r.verdict === 'generic').length;
  return { kind, material: mat, concept: idea.concept || '', rows: out, signature: sig, counts: { rows: out.length, own: out.filter(r => r.verdict === 'own').length, generic, kept: out.filter(r => r.verdict === 'kept').length, alternative: out.filter(r => r.verdict === 'alternative').length } };
}
const EXPECTED = new Set(['closing-cta-band', 'footer-link-columns', 'faq-accordion']);
// at most a third of the rows stay generic (no alternative taken, no "unlike" line); the signature is own
export function ideaVerdicts(result) {
  const F = [];
  // the dealt close, the footer and a FAQ are expected on most pages: they still get their alternatives, but they do not
  // count toward the third (6 of the 10 r10 plans failed on them alone)
  const expected = result.rows.filter(r => r.verdict === 'generic' && EXPECTED.has(r.generic)).length;
  const n = result.counts.rows - expected, g = result.rows.filter(r => r.verdict === 'generic' && !EXPECTED.has(r.generic));
  if (result.signature && result.signature.verdict !== 'own') F.push({ what: 'signature', msg: `the signature${result.signature.id ? ' on #' + result.signature.id : ''} is ${result.signature.verdict === 'alternative' ? 'taken from the library' : 'a generic form'}${result.signature.generic ? ' (' + result.signature.generic + ', on ' + Math.round((result.signature.share || 0) * 100) + '% of studied sites)' : ''}`, fix: 'make the signature your own idea for this content, from the brief: change its row in sections.txt and its line in copy.md, then run idea-check.mjs again' });
  if (g.length * 3 > n) F.push({ what: 'rows', msg: `${g.length} of ${n} rows stay generic${expected ? ' (besides the close, the footer and a FAQ)' : ''} (${g.map(r => '#' + r.id + ' ' + r.generic).join(', ')}); at most a third may`, fix: 'for each, take one of the alternatives idea-check.mjs printed (name its id in the row, or "Take: #id -> <id>" in idea.md) or keep it with "Unlike: #id | <what makes yours unlike the common form>" in idea.md' });
  return F;
}

// ---------------------------------------------------------------- what is built (the gate reads the page too)
// A row the idea check calls own may still be built as the common form: renaming the form's words in sections.txt
// flipped two r11 rows to own (Ostra #sizes, #trial). The gate reads each section of the page for the structures the
// studied sites show most (library/generic.json): a row of three or four alike cards with an icon, a title and text
// (icon-feature-row) or a title and text (three-card-row), text and pictures alternating sides (zigzag-rows), a row of
// four logos or more (logo-row), an arrow carousel (carousel-arrows) or a slider of quotes (testimonial-slider), three
// price cards or more (pricing-table), a band of a heading, a line and a button alone (closing-cta-band).
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// a small tree of the markup: { tag, attrs, kids, text } (scripts, styles, templates and comments left out)
export function htmlTree(html) {
  const src = String(html || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, '');
  const root = { tag: '#root', attrs: '', kids: [], text: '' };
  const stack = [root];
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(src))) {
    const top = stack[stack.length - 1];
    if (m[4] !== undefined) { top.kids.push({ tag: '#text', text: m[4] }); continue; }
    const tag = m[2].toLowerCase();
    if (m[1]) { for (let i = stack.length - 1; i > 0; i--) if (stack[i].tag === tag) { stack.length = i; break; } continue; }
    const el = { tag, attrs: m[3] || '', kids: [] };
    top.kids.push(el);
    if (!VOID.has(tag) && !/\/\s*$/.test(m[3] || '') && tag !== 'svg' || tag === 'svg' && !/\/\s*$/.test(m[3] || '')) stack.push(el);
  }
  return root;
}
const attr = (el, name) => { const m = new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i').exec(' ' + (el.attrs || '')); return m ? (m[1] ?? m[2] ?? m[3]) : null; };
// a scene's stage: a kit scene (data-big-scene) or an objects-kit mount (data-scene="product-turntable"...); a section's
// v2.5.5 scene role (data-scene="bleed", "split", ...: lib/composed.mjs SCENE_ROLES) is no mount, its form is read
const sceneMount = (el) => /\sdata-big-scene\b/i.test(' ' + (el.attrs || '')) || (/\sdata-scene\b/i.test(' ' + (el.attrs || '')) && !SCENE_ROLES.includes(String(attr(el, 'data-scene') || '').trim()));
const els = el => (el.kids || []).filter(k => k.tag !== '#text');
const textOf = el => el.tag === '#text' ? el.text : (el.kids || []).map(textOf).join(' ');
const wordsOf = el => textOf(el).replace(/&[a-z#0-9]+;/gi, ' ').split(/\s+/).filter(w => /\p{L}|\d/u.test(w)).length;
function walk(el, fn) { for (const k of els(el)) { fn(k); walk(k, fn); } }
const has = (el, test) => { let hit = false; walk(el, k => { if (!hit && test(k)) hit = true; }); return hit; };
const isPic = k => ['img', 'picture', 'video'].includes(k.tag) || k.tag === 'svg' && /role\s*=\s*"img"/.test(k.attrs || '');
const isIcon = k => k.tag === 'svg' && !/role\s*=\s*"img"/.test(k.attrs || '') || /\b(?:icon|ic|glyph|i)\b/.test(attr(k, 'class') || '') && ['span', 'i', 'svg', 'img'].includes(k.tag);
const isHead = k => /^h[2-4]$/.test(k.tag);
const PRICE = /(?:[â‚¬$Â£Â¥]\s?\d|\d[\d.,]*\s?(?:â‚¬|EUR|USD|GBP|kr)\b)/;
const sig = k => k.tag + '.' + ((attr(k, 'class') || '').trim().split(/\s+/)[0] || '');
// the generic structure one section is built as, else null
export function builtForm(section) {
  const found = [];
  if (has(section, k => k.tag === 'button' && /\b(?:prev(?:ious)?|next|back|forward)\b/i.test((attr(k, 'aria-label') || '') + ' ' + textOf(k))) || has(section, k => /\b(?:carousel|slider|swiper|splide|glide|slick)\b/i.test(attr(k, 'class') || ''))) {
    found.push(has(section, k => k.tag === 'blockquote') ? 'testimonial-slider' : 'carousel-arrows');
  }
  // the page's own parts are not read for the common forms: a product view, a device, a drawing, a form, a nav, a held
  // scene, and a sequence of steps (an ordered list, [data-step], [data-seq]) whose items are its steps, never cards
  const OWN = x => ['svg', 'canvas', 'form', 'nav', 'figure', 'ol', 'table', 'pre', 'code'].includes(x.tag) || /\sdata-(?:ui|work-window|big-scene|step|seq|stage|drawn|own-view)\b/i.test(' ' + (x.attrs || '')) || sceneMount(x)
    || /\b(?:hero__window|app-frame|app-window|device|panel__screen|ui|view|window|board|screen)\b/.test(attr(x, 'class') || '');
  const open = (el, fn) => { for (const k of els(el)) { if (OWN(k)) continue; fn(k); open(k, fn); } };
  // (a row of tabs or buttons that carry logos is a switcher, never a logo wall)
  const isLogo = k => !['button', 'a'].includes(k.tag) && !/\srole\s*=\s*"tab"/.test(' ' + (k.attrs || '')) && !has(k, x => x.tag === 'button' || /\srole\s*=\s*"tab"/.test(' ' + (x.attrs || ''))) && (k.tag === 'img' || has(k, x => x.tag === 'img') || /\sdata-logo\b/.test(' ' + (k.attrs || '')) || has(k, x => /\sdata-logo\b/.test(' ' + (x.attrs || '')))) && wordsOf(k) <= 2;
  open(section, c => {
    const kids = els(c);
    if (kids.length < 3) return;
    const groups = new Map();
    for (const k of kids) if (!OWN(k)) groups.set(sig(k), [...(groups.get(sig(k)) || []), k]);
    for (const alike of groups.values()) {
      if (alike.length < 3) continue;
      if (alike.length >= 4 && alike.every(isLogo)) found.push('logo-row');
      else if (alike.every(k => PRICE.test(textOf(k)) && has(k, x => x.tag === 'ul'))) found.push('pricing-table');
      else if (alike.length <= 4 && alike.every(k => has(k, isHead) && has(k, x => x.tag === 'p'))) {
        const pics = alike.map(k => { const order = []; walk(k, x => { if (isPic(x)) order.push('pic'); else if (isHead(x)) order.push('head'); }); return order; });
        const picFirst = pics.map(o => o.indexOf('pic') >= 0 && o.indexOf('pic') < o.indexOf('head'));
        const alternates = pics.every(o => o.includes('pic')) && picFirst.some((v, i) => i > 0 && v !== picFirst[i - 1]);
        if (alternates || pics.every(o => o.includes('pic')) && alike.some(k => /\b(?:zigzag|alternat\w*|reverse|mirror(?:ed)?|flip(?:ped)?)\b/i.test(attr(k, 'class') || ''))) found.push('zigzag-rows');
        else if (alike.every(k => has(k, isIcon) && !has(k, isPic))) found.push('icon-feature-row');
        else if (alike.length === 3 || alike.length === 4) found.push('three-card-row');
      }
    }
  });
  if (!found.length) {
    const inner = { ...section };
    const plain = !has(inner, x => isPic(x) || ['form', 'ul', 'ol', 'table', 'input', 'select', 'textarea', 'dl', 'canvas', 'iframe', 'blockquote'].includes(x.tag) || x.tag === 'svg' && !/\bm-arrow\b/.test(attr(x, 'class') || ''));
    const heads = []; walk(section, x => { if (/^h[1-6]$/.test(x.tag)) heads.push(x); });
    const buttons = []; walk(section, x => { if ((x.tag === 'a' || x.tag === 'button') && /\bbtn\b/.test(attr(x, 'class') || '')) buttons.push(x); });
    if (plain && heads.length === 1 && heads[0].tag === 'h2' && buttons.length >= 1 && buttons.length <= 2 && wordsOf(section) <= 45) found.push('closing-cta-band');
  }
  return found[0] || null;
}
// each <section id> of the page's main (or the page) with the generic structure it is built as; a section that carries a
// dealt or swapped library pattern (data-pattern) is the library's form taken on purpose, never a row passed off as own,
// and a section that is a dealt scene's stage (data-big-scene, data-scene) is the scene's own composition: its three
// sheets or panels are the scene's parts, never a card row (r12 Ostra: sheets-tip-in-and-away read as three-card-row)
export function builtForms(html) {
  const out = new Map();
  const root = htmlTree(html);
  let main = null; walk(root, k => { if (!main && k.tag === 'main') main = k; });
  // the dealt architecture's track (data-ar-track) and what it holds are the architecture's form, not a common one (r17
  // Osteria: the pinned chapter's three step articles read as a three-card row)
  const track = new Set();
  walk(main || root, k => { if (/\sdata-ar-track(?![\w-])/i.test(' ' + (k.attrs || ''))) { track.add(k); walk(k, x => track.add(x)); } });
  walk(main || root, k => { if (k.tag === 'section' && !track.has(k) && attr(k, 'id') && !attr(k, 'data-pattern') && !sceneMount(k)) { const f = builtForm(k); if (f) out.set(attr(k, 'id'), f); } });
  return out;
}

// ---------------------------------------------------------------- the gate
// FAIL idea-missing: .taste-skill/sections.txt exists and idea.json is missing, or was written for another
// sections.txt, idea.md or signature line (idea-check.mjs records their fingerprints). FAIL idea-generic: the signature
// is not own, or more than a third of the rows stay generic, or a row called own is built on the page as a common form
// (builtForms: a card row, a zigzag, a logo row, a carousel, a price table, a closing band) with no Unlike line; the
// signature row built so FAILs as well. No sections.txt: no check. No library: idea-missing only. html: the page.
export async function ideaGateChecks(dot, skillDir, html = '') {
  const read = f => { try { return fs.readFileSync(path.join(dot, f), 'utf8'); } catch { return null; } };
  const sections = read('sections.txt');
  if (sections === null || !parseRows(sections).length) return [];
  const fix = 'write your idea in .taste-skill/idea.md, then run node <skill>/scripts/idea-check.mjs and act on what it prints (references/kit.md step 3)';
  let rec = null;
  try { rec = JSON.parse(read('idea.json') || 'null'); } catch { rec = null; }
  const copy = read('copy.md') || '';
  const sig = parseSignature(copy);
  const ideaText = read('idea.md');
  if (!rec) return [{ check: 'idea-missing', where: '.taste-skill/idea.json', msg: 'no idea check: .taste-skill/idea.json is missing beside the section plan', fix }];
  const stale = [];
  if (rec.inputs?.sections !== hashOf(sections)) stale.push('sections.txt');
  if ((rec.inputs?.idea || null) !== (ideaText === null ? null : hashOf(ideaText))) stale.push('idea.md');
  if ((rec.inputs?.signature || null) !== (sig ? hashOf(sig.text) : null)) stale.push('the Signature line');
  if (stale.length) return [{ check: 'idea-missing', where: '.taste-skill/idea.json', msg: `the idea check is older than ${stale.join(', ')}: it was run on another plan`, fix: 'run node <skill>/scripts/idea-check.mjs again and act on what it prints' }];
  let lib;
  try { lib = loadIdeaLibrary(skillDir); } catch { return []; }
  let rowForms = null;
  try { rowForms = (await import('../library.mjs')).rowForms; } catch { /* no deal module beside the gate: no kit top-up */ }
  const idea = parseIdea(ideaText || '');
  const rows = parseRows(sections);
  const result = checkIdea({ rows, signature: sig, idea, lib, kind: rec.kind, rowForms });
  const out = ideaVerdicts(result).map(v => ({ check: 'idea-generic', where: v.what === 'signature' ? '.taste-skill/copy.md (Signature)' : '.taste-skill/sections.txt', msg: v.msg, fix: v.fix }));
  // what is built: a row the words call own, built as a common form, with no Unlike line (r11 Ostra: two rows turned own
  // by renaming their form words). A closing band on the close row is the expected close, unless that row is the signature
  if (html) {
    const built = builtForms(html);
    const share = id => Math.round(((lib.generic?.forms || []).find(g => g.id === id)?.share || 0) * 100);
    for (const r of result.rows) {
      const form = built.get(r.id);
      if (!form || r.verdict !== 'own' || idea.unlike.get(r.id) || rows.find(x => x.id === r.id)?.unlike) continue;
      if (EXPECTED.has(form) && !r.signature) continue;
      out.push({ check: 'idea-generic', where: 'section#' + r.id, msg: '#' + r.id + ' is called own in the plan, and the page builds it as ' + form + ' (the common form on ' + share(form) + '% of studied sites)', fix: 'build the own idea the row names, or keep the common form with "Unlike: #' + r.id + ' | <what makes yours unlike it>" in .taste-skill/idea.md and run idea-check.mjs again' });
    }
  }
  return out;
}

#!/usr/bin/env node
/*
  taste-skill library.mjs - search the reference library: our analysis of 312 studied sites (library/sites.json),
  the pattern vocabulary (library/patterns.json) and the measured norms by kind (library/norms.json).
  references/library.md says what it is and how a plan deals from it. No network, no dependencies.

  node scripts/library.mjs search [--family sections] [--kind place] [--needs pictures,steps] [--q "timeline"] [--limit 20]
      matching pattern ids, one line each (sites that use it, the kinds it fits, its name).
      --family  heroes | sections | motion | nav | footers | cards | type   (default sections)
      --kind    software | gaming | tech | product | service | place | studio | editorial
      --needs   pictures, ui, steps, list, figures, words: the content the pattern needs (all must hold)
      --q       words to look for in the id, name and description (all must match)
  node scripts/library.mjs show <id>
      the whole pattern: what it is, the blueprint at 1440 with its numbers, 390, motion, what it fits, where seen
  node scripts/library.mjs site <name>
      one studied site's analysis (a part of the name is enough)
  node scripts/library.mjs norms [--kind software]
      the measured norms of a kind (also: companies, all); with no kind, the table of every kind
  node scripts/library.mjs moves [<id>] [--area big-motion] [--level calm|bold|wild] [--kind place] [--q "scroll"]
      the studied moves (library/studied-moves.json): what a visitor sees, why, the mechanics and how to rebuild it;
      with an id, the whole move. Areas: big-motion, text-animation, reveal, entrance, interaction, story, layout, card,
      picture, product-view, type, colour, copy, form
  node scripts/library.mjs blocks [<id>] [--type section|recipe|scene|moment|part|attribute|own|tool] [--kind] [--q]
      the kit's small building blocks (library/blocks.json, written by blocks-index.mjs); with an id, the whole block
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { patternAlign } from './lib/pattern-check.mjs';
import { placesFit } from './lib/parts.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const LIB = path.join(here, '..', 'library');
let cache = null;
export function loadLibrary() {
  if (cache) return cache;
  const read = f => JSON.parse(fs.readFileSync(path.join(LIB, f), 'utf8'));
  const patterns = read('patterns.json').families;
  const byId = new Map();
  for (const [family, list] of Object.entries(patterns)) for (const p of list) {
    byId.set(p.id, { ...p, family });
    for (const a of p.also || []) if (!byId.has(a)) byId.set(a, { ...p, family, aliasOf: p.id });
  }
  cache = { patterns, byId, sites: read('sites.json').sites, norms: read('norms.json').byKind };
  return cache;
}
const FAMILIES = ['heroes', 'sections', 'motion', 'nav', 'footers', 'cards', 'type'];
const FAMILY_ALIAS = { hero: 'heroes', section: 'sections', moves: 'motion', move: 'motion', footer: 'footers', card: 'cards' };
const KINDS = ['software', 'gaming', 'tech', 'product', 'service', 'place', 'studio', 'editorial'];
const NEEDS = ['pictures', 'ui', 'steps', 'list', 'figures', 'words'];
const needOk = (p, n) => { const v = p.fits?.needs?.[n]; return typeof v === 'number' ? v > 0 : !!v; };

// ---------------------------------------------------------------- the deal (start.mjs plan)
// Only the curated patterns are dealt (deal: true in patterns.json: seen on two sites or more, one of them a company
// site, never a loader, a gate, a never-scrolling or art piece; WebGL ones on tech and gaming pages only), each by its
// form. A section row asks for forms from its family and its subject; a photo form needs photographs, a UI form the
// product's UI. The kit's finished sections (assets/sections/manifest.json and its manifest-*.json fragments) of a fitting
// form compete with the patterns at one weight.
const AFFINITY = {
  software: { software: 1, tech: 0.8, product: 0.45, studio: 0.4, editorial: 0.35, gaming: 0.3, service: 0.35, place: 0.2 },
  gaming: { gaming: 1, software: 0.6, tech: 0.6, studio: 0.5, editorial: 0.45, product: 0.35 },
  tech: { tech: 1, software: 0.7, product: 0.7, studio: 0.4, editorial: 0.35 },
  product: { product: 1, tech: 0.55, studio: 0.5, editorial: 0.45, place: 0.4, service: 0.35, software: 0.3 },
  service: { service: 1, studio: 0.85, editorial: 0.45, place: 0.45, product: 0.4, software: 0.35 },
  place: { place: 1, service: 0.6, product: 0.55, editorial: 0.5, studio: 0.5 },
};
const GL_KINDS = new Set(['tech', 'gaming']);
const PHOTO_FORMS = new Set(['gallery', 'horizontal-gallery', 'photo-story', 'team', 'case-list', 'product-grid', 'hero-photo', 'hero-media-below', 'hero-split']);
const UI_FORMS = new Set(['product-view', 'product-tour', 'hero-product']);
// the kit's first finished sections by form, written before the manifest carried one; an entry not in this table is
// dealt by its own manifest `form` (kitForm in dealLibrary), so a new kit section needs no line here
export const KIT_FORMS = {
  'hero-centred-headline-then-wide-media': 'hero-media-below', 'sec-asymmetric-two-portrait-lookbook': 'gallery', 'sec-centred-display-cta-docking-pill': 'close-cta',
  'sec-centred-header-over-ui-card-collage': 'product-view', 'sec-centred-line-over-logo-marquee': 'logos', 'sec-colour-panel-text-left-media-right': 'photo-story',
  'sec-copy-left-dark-form-card-right': 'booking', 'sec-edge-split-title-above-full-width-media': 'photo-story', 'sec-faq-sticky-title-contact-beside-accordion': 'faq',
  'sec-flat-screen-centred-display-line': 'statement', 'sec-framed-parallax-photo-left-info-right-rows': 'index-list', 'sec-full-bleed-photo-caption-lower-left': 'photo-story',
  'sec-greying-line-list-beside-sticky-picture-card': 'menu-offer', 'sec-grouped-ruled-lists-labels-left-rows-right': 'index-list', 'sec-header-arrows-captioned-card-carousel': 'horizontal-gallery',
  'sec-hover-dim-giant-list-gliding-image': 'case-list', 'sec-pinned-centred-statement-char-reveal': 'statement', 'sec-pinned-giant-word-sequence': 'statement',
  'sec-pinned-stacking-sheets-safe-area-frames': 'steps', 'sec-pinned-three-step-media-panel-and-word-roller': 'steps', 'sec-quote-offset-dark-band': 'testimonial',
  'sec-split-title-closing-on-growing-media': 'photo-story', 'sec-stats-mixed-size-bento-big-numbers': 'figures', 'sec-sticky-notched-media-beside-text-steps': 'product-tour',
  'sec-tile-pair-caption-inside': 'photo-story', 'sec-wheel-panned-artwork-row-on-flat-ground': 'horizontal-gallery', 'sec-wordless-full-bleed-parallax-photo': 'photo-story',
};
// a row's family (page-rhythm.mjs and the section plan's own words) to the forms that build it, the best first
// (2.5.4 deal-2: the section study's types join as forms of their own, so the kit sections built for them are dealt on
// their rows: integrations, security, contact, about, journal, careers, events, showcase; a form with no kit section or
// pattern yet adds nothing to a row's deal)
const FAMILY_FORMS = {
  'wide-product-view': ['product-view', 'product-tour', 'showcase'], 'code-panel': ['product-view'], 'logo-wall': ['logos'], logos: ['logos'], 'integration-grid': ['integrations', 'logos', 'feature-list'],
  integrations: ['integrations', 'logos'], security: ['security'], trust: ['security'], compliance: ['security'], showcase: ['showcase', 'product-view', 'photo-story'],
  about: ['about', 'statement', 'photo-story'], journal: ['journal', 'index-list'], news: ['journal', 'index-list'], blog: ['journal', 'index-list'],
  careers: ['careers', 'index-list'], jobs: ['careers', 'index-list'],
  'feature-grid': ['bento', 'feature-list'], features: ['feature-list', 'bento'], bento: ['bento'], comparison: ['comparison'], 'single-quote': ['testimonial'], quote: ['testimonial'], testimonial: ['testimonial'], testimonials: ['testimonial'],
  pricing: ['pricing'], 'price-and-delivery': ['pricing'], plans: ['pricing'], evidence: ['figures'], figures: ['figures'], stats: ['figures'],
  'annotated-plate': ['photo-story', 'showcase'], 'object-in-use': ['photo-story', 'showcase'], specifications: ['comparison', 'index-list'], 'box-contents': ['feature-list'], compatibility: ['index-list', 'logos'],
  steps: ['steps', 'product-tour'], timeline: ['steps'], process: ['steps'], 'case-studies': ['case-list', 'horizontal-gallery'], work: ['case-list', 'gallery'], projects: ['case-list', 'gallery'],
  inventory: ['product-grid', 'index-list'], 'product-shelf': ['product-grid', 'menu-offer', 'horizontal-gallery'], shop: ['product-grid'], products: ['product-grid'],
  'editorial-statement': ['statement'], statement: ['statement'], story: ['photo-story', 'statement'], 'photo-gallery': ['gallery', 'horizontal-gallery'], gallery: ['gallery', 'horizontal-gallery'],
  team: ['team'], 'event-list': ['events', 'index-list'], events: ['events', 'index-list'], list: ['index-list'], 'visit-hours': ['visit-map'], visit: ['visit-map'], map: ['visit-map'],
  menu: ['menu-offer'], offer: ['menu-offer', 'feature-list'], services: ['index-list', 'feature-list'], faq: ['faq'], booking: ['booking'], form: ['booking'], contact: ['contact', 'booking'],
  'closing-action': ['close-cta'], close: ['close-cta'], cta: ['close-cta'],
};
// the subject's words to forms: they decide a generic row (split, own, timeline of a product) and add to the others
const SUBJECT_FORMS = [
  [/\bpric(?:e|es|ing)\b|\bplans?\b|\btiers?\b/, ['pricing']], [/\bfaq\b|questions/, ['faq']], [/\blogos?\b|customers|clients' marks|partners/, ['logos']],
  [/\bquotes?\b|testimonials?|customer reviews|reviews from|\bsays\b/, ['testimonial']], [/\bvs\b|versus|compar/, ['comparison']],
  [/\bsteps?\b|how it works|process|set ?up|onboard|\bstages?\b|\bday\b|journey/, ['steps', 'product-tour']], [/timeline/, ['steps']],
  [/\bfigures?\b|numbers|\bstats?\b|%|metrics|results/, ['figures']], [/\bteam\b|people|founders?|staff/, ['team']],
  [/\bmap\b|address|\bhours\b|visit|find us|getting here|\bstreet\b/, ['visit-map']], [/\bbook(?:ing)?\b|reserv|enquir|\bform\b|contact|sign ?up/, ['booking']],
  [/\bmenu\b|dishes|bakes|cakes|pastr|drinks list|price list/, ['menu-offer', 'product-grid']],
  [/\bui\b|window|dashboard|\bview\b|screen|\bapp\b|editor|inbox|record|crm|interface|console|board|call view|transcript/, ['product-view', 'product-tour']],
  [/photo|room|interior|portrait|landscape|shop ?front|workshop|studio|garden|counter|baker|maker|at work|in use|place/, ['photo-story', 'gallery']],
  [/\bprojects?\b|case stud|\bwork\b|portfolio/, ['case-list', 'gallery']], [/\bproducts?\b|range|collection|linen|goods|\bshop\b|catalogue|\bbox\b|cushions?|throws?|sheets?|pillowcases?|\bpieces\b|\bitems\b|editions?|\bprints\b/, ['product-grid', 'horizontal-gallery']],
  [/statement|belief|promise|manifesto|\bwhy\b/, ['statement']],
  [/integrat|connects? (?:to|with)|works with|plug-?ins?|\bapi\b/, ['integrations']], [/security|privacy|complian|encrypt|soc ?2|gdpr|\baudit/, ['security']],
  [/contact|get in touch|write to us|enquir|newsletter/, ['contact']], [/\babout (?:us|the (?:studio|company|team|house|firm|practice))\b|our story|who we are|history of|founded/, ['about']], [/showcase|deep[- ]dive|in detail|up close|close-?up/, ['showcase']], [/features?|capabilit|benefits/, ['feature-list', 'bento']],
  [/\bnews\b|journal|\bblog\b|articles|\bposts?\b/, ['journal']], [/careers?|\bjobs?\b|hiring|open roles|vacanc/, ['careers']], [/\bevents?\b|classes|courses|workshops|programme|schedule/, ['events']],
  [/\bnews\b|journal|events?|classes|courses|\blist\b|releases/, ['index-list']], [/trailer|\bfilm\b|video/, ['photo-story']], [/world|levels?|characters?|maps? of|art\b/, ['gallery', 'horizontal-gallery', 'photo-story']],
];
const BOUND_FORMS = new Set(['pricing', 'faq', 'booking', 'logos', 'testimonial', 'figures', 'comparison', 'close-cta', 'visit-map', 'team', 'menu-offer', 'security', 'contact', 'careers']);
// every form a section row can ask for (its family, its subject, a bound family): a kit section's manifest form is one
export const ROW_FORMS = new Set([...Object.values(FAMILY_FORMS).flat(), ...SUBJECT_FORMS.flatMap(([, f]) => f), ...BOUND_FORMS]);
export function rowForms(row, content = {}) {
  const fam = String(row.family || '').toLowerCase();
  const subject = String(row.shows || row.text || '').toLowerCase();
  const out = [];
  for (const [re, forms] of SUBJECT_FORMS) if (re.test(subject)) out.push(...forms);
  const byFamily = FAMILY_FORMS[fam] || FAMILY_FORMS[fam.replace(/^split-.*/, 'split')] || [];
  // the family leads; a split or an own row is decided by its subject; a family bound to one kind of content (prices,
  // questions, a form, logos, quotes, figures, a comparison, the close, the visit, a team, a menu) keeps its own forms
  const bound = byFamily.length && byFamily.every(x => BOUND_FORMS.has(x));
  const list = [...new Set([...byFamily, ...(bound ? [] : out)])];
  if (content.ui && list.includes('product-tour') && list.includes('steps')) { list.splice(list.indexOf('product-tour'), 1); list.splice(list.indexOf('steps'), 0, 'product-tour'); }
  return list.filter(f => (!PHOTO_FORMS.has(f) || content.pictures) && (!UI_FORMS.has(f) || content.ui));
}
// a pinned stage: a kit section that holds or pins its stage (manifest big, or a steps, pan or stack scroll), a library
// pattern whose motion pins, a move that pins (a pin sequence, a sideways pan) and the dealt scene. Never two side by
// side: one plain section at least between them (r11 Haus Alma: the scene and a pinned pattern next to each other)
export const PIN_MOVES = ['pin-sequence', 'horizontal-pan'];
export const kitPins = m => !!m?.big || (m?.motion || []).some(x => /^scroll:(?:steps|pan|stack)$/.test(x));
export const patternPins = p => /\bpinned\b/.test(typeof p?.motion === 'string' ? p.motion : JSON.stringify(p?.motion || ''));
const besideIn = (order, pinned, id) => { const i = order.indexOf(id); return i >= 0 && (pinned.has(order[i - 1]) || pinned.has(order[i + 1])); };
const MOVE_BY_FORM = {
  'product-tour': ['pin-sequence'], steps: ['pin-sequence'], 'horizontal-gallery': ['horizontal-pan'], gallery: ['parallax', 'media-scale'], 'case-list': ['media-scale', 'horizontal-pan'],
  logos: ['marquee'], figures: ['counter'], 'photo-story': ['parallax', 'media-scale'], 'product-view': ['scroll-scrub', 'media-scale'], statement: ['colour-turn', 'scroll-scrub'],
  'product-grid': ['parallax'], 'menu-offer': ['parallax'], showcase: ['media-scale', 'parallax'], about: ['parallax'], 'visit-map': ['parallax'], 'close-cta': ['colour-turn', 'media-scale'], bento: ['media-scale'], team: ['parallax'],
};
const short = (s, n = 18) => { const w = String(s || '').split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '...' : w.join(' '); };
const kindOk = (p, kind) => p.webgl ? GL_KINDS.has(kind) : true;
function affinity(p, kind) {
  if (!kindOk(p, kind)) return 0;
  const a = AFFINITY[kind] || {};
  return Math.max(0, ...(p.fits?.kinds || []).map(k => a[k] || 0));
}
// the pictures the page can fill (deal-41 item 3; r20 Tracewell: a field of eight pictures over 1.3 screens dealt to a
// software page with two product views and no photograph): its photographs (content.photoCount, the client's or the
// stand-ins' pictures:N; photographs to find, with no count, as many as needed) and its product views (content.views,
// views:N; four with the product's UI and no count, as many as the plan's views line names fragments and a chart). A
// pattern that needs N pictures, a kit section that needs N photographs,
// is dealt only where the page gives N
const COUNT_WORDS = { one: 1, a: 1, single: 1, two: 2, pair: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const countIn = v => { if (typeof v === 'number') return v > 0 ? v : 0; const m = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/i.exec(String(v ?? '')); return m ? Number(m[1]) || COUNT_WORDS[m[1].toLowerCase()] : 0; };
export const photosFor = (content = {}) => Number.isFinite(content.photoCount) && content.photoCount > 0 ? content.photoCount : content.pictures ? Infinity : 0;
export const picturesFor = (content = {}) => photosFor(content) + (content.ui ? Number(content.views) || 4 : 0);
// the pictures a pattern needs: a kit section's needs.photos (the count it names first), else the count the pattern's
// recipe names (the kit's own number: "8 pictures or views"), else the studied page's; m: its kit section, when it is one
export function picturesNeeded(id, m = null) {
  if (m?.needs && m.needs.photos !== undefined) return /^\s*none\b/i.test(String(m.needs.photos)) ? 0 : countIn(m.needs.photos);
  const p = loadLibrary().byId.get(id);
  if (!p) return 0;
  const r = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:pictures|photographs|photos|images|views|frames|thumbnails|tiles|portraits|stills)\b/i.exec(p.recipe || '');
  return r ? (Number(r[1]) || COUNT_WORDS[r[1].toLowerCase()]) : countIn(p.fits?.needs?.pictures);
}
// a logo row fills with the client's logos, not with pictures
const logoPattern = p => p.form === 'logos' || /\blogos?\b/.test(String(p.id).replace(/-/g, ' '));
const picturesOk = (p, content) => logoPattern(p) ? (content.logos || picturesNeeded(p.id) <= picturesFor(content)) : picturesNeeded(p.id) <= picturesFor(content);
// a kit section's needs against the page: photographs (as many as it shows), the product's UI, client logos, figures
function kitFits(m, kind, content) {
  const kinds = m.kinds || [];
  if (!(kinds.includes(kind) || (kind === 'service' && kinds.includes('studio')))) return false;
  const n = m.needs || {};
  if (n.photos && !content.pictures) return false;
  if (n.photos && picturesNeeded(m.id, m) > photosFor(content)) return false;
  if (n.ui && !content.ui) return false;
  if (n.logos && !content.logos) return false;
  if (n.figures && !content.figures) return false;
  // a section of several shops or offices (a storefront pair, a stack of cities) only for a client with that many
  // (r11 Kanto: two storefronts and a street were dealt to one barbershop with no street)
  if (n.locations && (content.locations || 1) < n.locations) return false;
  // (and a section of three or four venues side by side, needs.places "3, each a name, where it is and the hours": deal-41
  // item 4, the same rule as the footers of several houses)
  if (n.places && !placesFit({ places: n.places }, content.locations)) return false;
  return true;
}
const formName = f => f.replace(/-/g, ' ');
// a pattern whose name gives it a subject (news or articles, a team, jobs, events, a menu, prices, quotes, logos) fits only a
// row about that subject (r10 Ostra: three news article cards were dealt for a shop's pieces)
const NAMED_SUBJECTS = [
  [/\b(?:news|articles?|journal|blog|press|posts?)\b/, /\b(?:news|articles?|journal|blog|press|posts?|stories|updates|writing|notes)\b/],
  [/\b(?:team|people|founders?|staff)\b/, /\b(?:team|people|staff|founders?|partners|crew|makers|who|portraits?)\b/],
  [/\b(?:jobs?|careers?|hiring)\b/, /\b(?:jobs?|careers?|hiring|roles|openings)\b/],
  [/\b(?:events?|calendar|dated)\b/, /\b(?:events?|classes|courses|dates?|dated|calendar|programme|program|workshops?|week|season|releases?|timeline)\b/],
  [/\b(?:menu|dishes|wines?)\b/, /\b(?:menu|dishes|wines?|drinks|food|bakes|cakes|coffee)\b/],
  [/\b(?:pric(?:e|es|ing)|plans?)\b/, /\b(?:pric(?:e|es|ing)|plans?|tiers?|cost)\b/],
  [/\b(?:quotes?|testimonials?|reviews?)\b/, /\b(?:quotes?|testimonials?|reviews?|says)\b/],
  [/\b(?:logos?|clients?)\b/, /\b(?:logos?|clients?|customers|partners?|marks|press)\b/],
  [/\blink index\b/, /\b(?:links?|pages|guides?|resources|docs|destinations|categories|collections|ranges?|places|routes)\b/],
];
const subjectOk = (id, about) => { const name = id.replace(/-/g, ' '); return NAMED_SUBJECTS.every(([named, row]) => !named.test(name) || row.test(about)); };
// the number of plans a price row sells (2.5.4 deal-2: a three-plan table was dealt to a shop with one price). The row's
// own words first ("one price", "two plans", "3 tiers"), else the page's --has plans:<n>; null when neither says.
// A pricing kit section or pattern names its count in needs.plans (a number, or words that start with one: "3 rows per
// group"); the classes are one price (a price line, a buy box, a price board), two, and three or more
const NUMBER_WORDS = { one: 1, single: 1, a: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
export function rowPlans(row, content = {}) {
  const words = (String(row.shows || '') + ' ' + String(row.text || '')).toLowerCase();
  const m = words.match(/\b(\d|one|single|two|three|four|five|six)\s+(?:prices?|plans?|tiers?|editions?|packages?)\b(?!\s+list)/) || words.match(/\b(a)\s+(?:single\s+)?price\b(?!s|\s+list)/);
  if (m) return Number(m[1]) || NUMBER_WORDS[m[1]] || null;
  const n = Number(content.plans);
  return n > 0 ? n : null;
}
export const planClass = n => !(Number(n) > 0) ? null : Number(n) >= 3 ? 3 : Number(n);
export function plansOf(x) {
  const v = x?.needs?.plans ?? x?.fits?.needs?.plans;
  if (typeof v === 'number') return v > 0 ? v : null;
  const lead = String(v ?? '').match(/^\s*(\d+)/);
  return lead ? Number(lead[1]) : null;
}
// a price row with a known count takes only the sections of its class; a pricing section that names no count is dealt
// only where the count is unknown
const plansOk = (x, form, plans) => { if (!plans) return true; const own = plansOf(x); if (own === null) return form !== 'pricing'; return planClass(own) === planClass(plans); };
// the items a list row holds (deal-41 item 7; r20 Osteria: sec-menu-offer-one-row-two-prices, "exactly 2 prices", was
// dealt to a menu of four dishes): the row's own words ("four dishes", "6 wines"), else the brief's named list (--has
// names:<n>) on a row of a menu, an index or a dated list; null when neither says
const ITEM_WORDS = /\b(\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:\w+\s+)?(?:dishes|courses|items|wines|beers|drinks|products|goods|services|treatments|pieces|classes|events|concerts|nights|dates|shows|menus|cakes|breads|flavours|plates)\b/i;
const LIST_FORMS = new Set(['menu-offer', 'index-list', 'events']);
export function rowItems(row, content = {}, forms = []) {
  const m = ITEM_WORDS.exec(String(row.shows || '') + ' ' + String(row.text || ''));
  if (m) return Number(m[1]) || COUNT_WORDS[m[1].toLowerCase()] || null;
  return forms.some(f => LIST_FORMS.has(f)) && Number(content.names) > 0 ? Number(content.names) : null;
}
// a kit section built for a number of items (needs.list "exactly 2 prices", "4 to 6 items", "a menu of 12 to 30 items")
// fits a row of about that many: one fewer than its least, half again its most
export function listRange(m) {
  const s = String(m?.needs?.list || '');
  const exact = /\bexactly\s+(\d+)/i.exec(s); if (exact) return [Number(exact[1]), Number(exact[1])];
  const span = /\b(\d+)\s*(?:to|or|-)\s*(\d+)\b/.exec(s); if (span) return [Number(span[1]), Number(span[2])];
  const one = /\b(\d+)\b/.exec(s); return one ? [Number(one[1]), Number(one[1])] : null;
}
const itemsOk = (m, items) => { const r = items && listRange(m); return !r || (items >= r[0] - 1 && items <= Math.ceil(r[1] * 1.5)); };
const PHOTOISH = /photo|video|film|footage|portrait|picture|image/i;
// (a name that says "without images" or "no images" asks for none)
const materialOk = (p, content) => !PHOTOISH.test((p.id + ' ' + p.name).replace(/\b(?:without|no)[ -]images?\b/gi, '')) || content.pictures;
// a pattern whose look turns things (a tilt, a fan, a turning disc, a tumble: its recipe says "dealt on lively and loud pages
// only") is never dealt on a quiet page, where nothing turns (SKILL.md, Never; r10 Harborline: "alternating tilt")
const livelyOnly = p => /dealt on lively and loud pages only/.test(p.recipe || '');
// a move a page never takes, whatever its temper: a bounce or an overshoot, or a scroll run past four screens (a pin holds one
// screen a step at most, references/motion.md; r10 Harborline: a berth scrub over 7200px of scroll)
// Nor scroll-jacking ("no native scroll", the wheel driving scenes), a loop or a blink on words or figures, or a text move
// that runs on a timer (r10 sample plans: an endless scene loop, a blinking clock and a looping glyph roll were dealt)
const MAX_SCROLL = 3600;
const neverMove = p => /bounce|elastic|back\.out|overshoot/i.test((p.blueprint?.at1440 || '') + ' ' + (p.motion || '')) || (p.blueprint?.numbers?.scrollPx || 0) > MAX_SCROLL
  || /no native scroll|hijack|scroll-?jack|wheel moves|endless|looping|\bloops?\b|blink/i.test(p.what || '')
  || (p.trigger === 'time' && ['text-split-reveal', 'counter'].includes(p.kind));

// rows: [{ id, text, family, shows }] after the hero; content: { pictures, ui, logos, steps, list, figures, words } of the
// page; rand: a seeded generator; recent: ids dealt to this folder lately; last: the ids the folder's last plan dealt
// (history.json patternsLast), none of them dealt again while another fits; manifest: the kit's sections
// (lib/kit-manifest.mjs: manifest.json and every manifest-*.json beside it)
// secondGround: the page's sections stand on two grounds; a colour turn turns a section to that second ground, so a page
// on one ground is dealt none (r10 Studio Vale: one ground and a colour turn that needed a second)
// a kit section that pins a stage beside steps (manifest motion scroll:steps on a steps or product-tour section) needs a row
// that has steps: three short facts in it turn into tabs, never a held scroll (r11 Pebble: a single streak grid was dealt
// the sticky product tour)
const pinnedSteps = (m, f) => ['steps', 'product-tour'].includes(f) && (m.motion || []).includes('scroll:steps');
const stepsRow = (row, content) => !!content.steps || /\b(?:steps?|stages?|how it works|process|set ?up|onboard\w*|journey|minutes?|chapters?|in turn|one after (?:another|the other))\b/i.test(String(row.text || '') + ' ' + String(row.shows || ''));
// scene: the page has a dealt scene, its one big moment, so no kit section that holds its stage (manifest big) is dealt
// beside it; without one, one such section at most (r11 Kanto: a scene and the pinned giant-word sequence on one page)
// order: every content row id of the page in its order (the scene's row too); sceneRow: the row the scene stands on.
// Returns pinned: the rows that hold a pinned stage of the deal (a kit section, a pattern or a move)
export function dealLibrary({ kind, rows, content, temper = 'quiet', rand, recent = [], last = [], manifest = [], secondGround = true, scene = false, order = null, sceneRow = null, exclude = [] }) {
  const L = loadLibrary();
  const draw = (list, k) => { const top = list.filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, k); let t = rand() * top.reduce((n, x) => n + x[1], 0); for (const x of top) if ((t -= x[1]) <= 0) return x[0]; return top[top.length - 1]?.[0] || null; };
  // a kit section's form: the table's for the first sections, else the manifest entry's own, else its library pattern's
  const kitForm = m => KIT_FORMS[m.id] || (typeof m.form === 'string' && m.form.trim()) || L.byId.get(m.id)?.form || null;
  const kits = (Array.isArray(manifest) ? manifest : []).filter(m => m && m.id && kitFits(m, kind, content));
  const taken = new Set(exclude);
  const sections = [];
  const rowOrder = Array.isArray(order) && order.length ? order : rows.map(r => r.id);
  const pinned = new Set(sceneRow ? [sceneRow] : []);
  const besidePin = id => besideIn(rowOrder, pinned, id);
  // a library pattern that is also a kit section pins when either says so
  const kitById = new Map((Array.isArray(manifest) ? manifest : []).filter(m => m && m.id).map(m => [m.id, m]));
  const pins = p => patternPins(p) || kitPins(kitById.get(p.id));
  // a kit section pins when its manifest or its library twin says so (the gate and tests/deal-variety.mjs read both)
  const kitPinsAll = m => kitPins(m) || patternPins(L.byId.get(m.id));
  for (const [ri, row] of rows.entries()) {
    if (sections.length >= 6) break;
    const forms = rowForms(row, content);
    if (!forms.length) continue;
    const about = (String(row.family || '') + ' ' + String(row.shows || '') + ' ' + String(row.text || '')).toLowerCase().replace(/-/g, ' ');
    const plans = forms.includes('pricing') ? rowPlans(row, content) : null;
    const items = rowItems(row, content, forms);
    let dealt = null;
    // the kit's finished sections and the library's curated patterns compete at one weight within a form (2.5.4 deal-2: the
    // kit came first, so a form with one kit section got it on every page: 77% of the dealt patterns were kit sections,
    // a place saw 9 distinct patterns over 40 pages). The row's first two forms that have a candidate, the second at half
    // weight; a kit section or pattern of this folder's recent pages at a quarter, one of the last plan's at none while
    // another fits (never the same section twice in a row); on the page, never one twice (taken)
    const pool = [];
    let found = 0;
    const away = (id, w) => w * (recent.includes(id) ? 0.25 : 1);
    for (const f of forms) {
      if (found >= 2) break;
      const before = pool.length;
      // a kit section that holds its stage (manifest big) is the page's peak: never the first row after the hero of a
      // longer page (bigPlace below), never beside a scene or a second one
      // (a section whose words light up as they are read, manifest motion scroll:words, only on a loud page: r26
      // Osteria's grey-to-white wine sentence on an empty dark screen, "the stock AI trick"; clean-10a item 3)
      const fit = kits.filter(m => !m.id.startsWith('hero-') && !m.closeHeld && (!Array.isArray(m.closeTempers) || m.closeTempers.includes(temper)) && !(temper !== 'loud' && (m.motion || []).includes('scroll:words')) && kitForm(m) === f && !taken.has(m.id) && subjectOk(m.id, about) && plansOk(m, f, plans) && itemsOk(m, items) && (!pinnedSteps(m, f) || stepsRow(row, content)) && !(m.big && (scene || ri === 0 && rows.length >= 3 || sections.some(s => kits.find(k => k.id === s.id)?.big))) && !(kitPinsAll(m) && besidePin(row.id)));
      for (const m of fit) pool.push([{ m, f }, away(m.id, found ? 0.5 : 1)]);
      // (a library pattern that is a kit section which holds its stage comes only as that kit section, with its rules)
      for (const p of L.patterns.sections) {
        if (!p.deal || taken.has(p.id) || p.form !== f || !plansOk(p, f, plans) || fit.some(m => m.id === p.id) || kitById.get(p.id)?.big || (temper !== 'loud' && (kitById.get(p.id)?.motion || []).includes('scroll:words')) || !materialOk(p, content) || !picturesOk(p, content) || (temper === 'quiet' && livelyOnly(p)) || !subjectOk(p.id, about) || (pins(p) && besidePin(row.id))) continue;
        const aff = affinity(p, kind); if (!aff) continue;
        pool.push([{ p, f }, away(p.id, aff * (found ? 0.5 : 1))]);
      }
      if (pool.length > before) found++;
    }
    const fresh = pool.map(([x, w]) => [x, last.includes((x.m || x.p).id) ? 0 : w]);
    const pick = draw(fresh.some(([, w]) => w > 0) ? fresh : pool, pool.length);
    if (pick?.m) { const m = pick.m; dealt = { id: m.id, form: pick.f, kit: m.file || ('assets/sections/' + m.id + '.html'), pins: kitPinsAll(m), why: 'a finished kit section for ' + formName(pick.f) + (m.summary ? ': ' + short(m.summary, 14) : '') }; }
    else if (pick?.p) { const p = pick.p; dealt = { id: p.id, form: p.form, kit: null, pins: pins(p), why: formName(p.form) + ' for ' + (row.shows ? '"' + short(row.shows, 10) + '"' : 'this row') + ' (seen on ' + p.sites + ' sites, ' + p.companySites + ' of them companies)' }; }
    if (!dealt) continue;
    taken.add(dealt.id);
    if (dealt.pins) pinned.add(row.id);
    // align: the pattern's own heading alignment, which wins inside its section (the PLAN prints it on the pattern's line)
    // forms: every form the row takes, so a swap to a kit section of one of them passes the gate (lib/pattern-check.mjs)
    sections.push({ id: dealt.id, row: row.id, form: dealt.form, forms, align: patternAlign(dealt.id), shows: row.shows || '', why: dealt.why, ...(dealt.kit ? { kit: dealt.kit } : {}) });
  }
  // no hero here: the plan prints one hero to build, the one deal.mjs dealt (deal-1 item 2). The library's hero
  // blueprints have no buildable template, and offered beside the dealt hero as alternatives they handed the choice back
  // to the builder, who took its favourite. A studied hero joins the deal once it is built as assets/layout/hero-<id>.html
  // with its heroes.json entry. (heroes stays in the result, empty, for older callers and kept plans.)
  const heroes = [];
  // motion: a text split reveal for the headings, then scroll moves that suit the dealt sections (a pin for steps or a
  // product tour, a pan for a gallery, a marquee for logos, a counter for figures), two on a quiet page, three on a
  // lively or loud one; no WebGL or cursor move off tech and gaming pages
  const moves = [];
  const quiet = temper === 'quiet';
  const plain = plainMove(temper);
  const pickMove = filter => {
    const pool = [];
    for (const p of L.patterns.motion) {
      if (moves.some(m => m.id === p.id) || !filter(p) || !kindOk(p, kind) || neverMove(p) || ['cursor', 'webgl-scene', 'shader-background', 'physics', 'preloader', 'page-transition'].includes(p.kind)) continue;
      pool.push([p, (affinity(p, kind) || 0.3) * (1 + Math.log2(1 + (p.sites || 1)) / 2) * (recent.includes(p.id) ? 0.3 : 1)]);
    }
    return draw(pool, 6);
  };
  const split = pickMove(p => p.kind === 'text-split-reveal' && plain(p)) || pickMove(p => p.kind === 'text-split-reveal');
  if (split) moves.push({ id: split.id, kind: split.kind, on: 'every section heading (h1 by line on load, h2 by line on entry)' });
  const want = quiet ? 2 : 3;
  const used = new Set(), usedRows = new Set();
  const FIRST = ['product-tour', 'steps', 'horizontal-gallery', 'logos', 'figures', 'case-list', 'photo-story', 'gallery', 'product-view', 'statement'];
  const rank = f => { const i = FIRST.indexOf(f); return i < 0 ? 99 : i; };
  const movesItself = s => s.kit && ((Array.isArray(manifest) ? manifest : []).find(m => m.id === s.id)?.motion || []).some(x => /^scroll:/.test(x));
  for (const s of sections) if (movesItself(s)) usedRows.add(s.row);
  const places = [...sections.filter(s => !movesItself(s)).map(s => ({ id: s.row, form: s.form, shows: s.shows })).sort((a, b) => rank(a.form) - rank(b.form)),
    ...rows.map(r => ({ id: r.id, form: rowForms(r, content)[0], shows: r.shows || '' }))];
  for (const at of places) {
    if (moves.length - 1 >= want) break;
    if (usedRows.has(at.id)) continue;
    for (const k of MOVE_BY_FORM[at.form] || []) {
      if (used.has(k) || (k === 'colour-turn' && !secondGround) || (PIN_MOVES.includes(k) && besidePin(at.id))) continue;
      const p = pickMove(m => m.kind === k && m.scroll && plain(m));
      if (!p) continue;
      used.add(k); usedRows.add(at.id);
      if (PIN_MOVES.includes(k)) pinned.add(at.id);
      moves.push({ id: p.id, kind: p.kind, on: at.id + (at.shows ? ' (' + short(at.shows, 8) + ')' : '') });
      break;
    }
  }
  // too few fitting rows: a colour turn or a gentle parallax on a row that has none yet
  for (const k of ['colour-turn', 'media-scale', 'parallax', 'scroll-scrub']) {
    if (moves.length - 1 >= want) break;
    if (used.has(k) || (k === 'colour-turn' && !secondGround) || (['parallax', 'media-scale'].includes(k) && !content.pictures && !content.ui)) continue;
    const at = places.find(r => !usedRows.has(r.id)) || places[0];
    const p = pickMove(m => m.kind === k && m.scroll && plain(m));
    if (!p) continue;
    used.add(k); if (at) usedRows.add(at.id);
    moves.push({ id: p.id, kind: p.kind, on: at ? at.id + (at.shows ? ' (' + short(at.shows, 8) + ')' : '') : 'a content section' });
  }
  // a page with no pictures, no UI and one ground still takes two scroll moves: a second display-line scrub (its gap or
  // line form) on a row that has none yet
  if (moves.length - 1 < 2) {
    const at = places.find(r => !usedRows.has(r.id));
    const p = at && pickMove(m => m.kind === 'scroll-scrub' && m.scroll && plain(m));
    if (p) { usedRows.add(at.id); moves.push({ id: p.id, kind: p.kind, on: at.id + (at.shows ? ' (' + short(at.shows, 8) + ')' : '') }); }
  }
  if (sceneRow) pinned.delete(sceneRow);
  return { sections, heroes, motion: moves, pinned: [...pinned] };
}

// Where the page's big moment stands (SKILL.md rule 5, references/motion.md, The peak; each scene's meta place): on a
// content row in the middle of the page with a section before it, never the first row after the hero when three rows
// or more follow the hero, never the close. bigOrder lists the rows it may take, the middle first (r11 Moss: the rule
// said "right after the hero" while the deal put the moment on row three; r11 Fika: the scene had no row of its own).
const bigPlace = (i, n) => Math.abs((i + 1) / (n + 1) - 0.5) + (i === 0 && n >= 3 ? 1 : 0);
const closeRow = r => /\b(?:closing|close|cta)\b/.test(String(r.family || '').replace(/-/g, ' '));
function bigOrder(rows) {
  const n = rows.length;
  const open = rows.map((r, i) => ({ r, i })).filter(({ r, i }) => !closeRow(r) && !(i === 0 && n >= 3));
  return (open.length ? open : rows.map((r, i) => ({ r, i }))).sort((a, b) => bigPlace(a.i, n) - bigPlace(b.i, n)).map(x => x.r);
}
// a scene's roles (its meta.json) to the forms of the rows it suits
const ROLE_FORMS = { showcase: ['product-view', 'product-tour', 'showcase', 'gallery', 'photo-story', 'product-grid', 'case-list'], gallery: ['gallery', 'horizontal-gallery', 'product-grid', 'photo-story'],
  work: ['case-list', 'gallery', 'horizontal-gallery'], list: ['index-list', 'product-grid', 'menu-offer', 'feature-list'], features: ['feature-list', 'bento', 'product-view', 'product-tour'],
  'how-it-works': ['steps', 'product-tour'], about: ['about', 'statement', 'photo-story'], intro: ['statement', 'photo-story'], stats: ['figures'], proof: ['figures', 'testimonial'], testimonial: ['testimonial'] };
// the content row a dealt scene stands on: of the rows a big moment may take (bigOrder) and its own notes allow (meta
// avoidRows: words of a row it never stands on, "work" for a scene that is not the work's showcase), the first whose
// forms its roles name and that is not bound to one kind of content (prices, questions, a form), else the first free
// one, else the middle one; null when its notes keep it off every row (start.mjs plan then deals another scene).
// start.mjs plan deals that row no pattern and no move: the scene is that section.
// prefer: the story's turn row (start.mjs plan): the scene stands there whenever it may (references/story.md, The turn)
export function sceneRow({ rows, content = {}, roles = [], avoid = [], prefer = null }) {
  if (!rows?.length) return null;
  const want = new Set(roles.flatMap(x => ROLE_FORMS[x] || []));
  // the row's id, family and subject (never "at work": a maker at work is no portfolio)
  const words = r => (String(r.id || '') + ' ' + String(r.family || '') + ' ' + String(r.shows || '')).toLowerCase().replace(/[#-]/g, ' ').replace(/\bat work\b/g, ' ');
  const off = avoid.length ? new RegExp('\\b(?:' + avoid.map(w => String(w).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')).join('|') + ')\\b') : null;
  const order = bigOrder(rows).filter(r => !off || !off.test(words(r)));
  if (!order.length) return null;
  // (the turn's row is taken where the notes name it, the first row after the hero too: the turn and the big moment
  // stand on one row; clean-9d item 5, r25 Feld's Turn named #music-school, the first row, and the scene went to
  // #buildings. A dealt opening that lands on that row takes the next one, start.mjs)
  const first = rows[0] && String(rows[0].id).split(/\s/)[0] === prefer && !closeRow(rows[0]) && !(off && off.test(words(rows[0]))) ? rows[0] : null;
  const turnRow = prefer ? order.find(r => String(r.id).split(/\s/)[0] === prefer) || first : null;
  if (turnRow) return turnRow.id;
  const forms = r => rowForms(r, content);
  const free = r => { const f = forms(r); return !f.length || !f.every(x => BOUND_FORMS.has(x)); };
  return (order.find(r => free(r) && forms(r).some(f => want.has(f))) || order.find(free) || order[0]).id;
}

// the page's one big moment when no scene fits its material (SKILL.md rule 5, the peak): a kit section that holds its
// stage for a screen or more while at least 40% of the viewport changes (manifest "big": true; tests/motion-big.mjs
// measures each). One already dealt stands; else one is put on the row whose forms hold its form, else on the first
// row that is not bound to one kind of content (prices, questions, a form), in place of that row's pattern.
// pinned: the rows that hold a pinned stage of the deal (dealLibrary's pinned); the big section stands on none beside
// them, the row it takes excepted (its pattern gives way)
// exclude: the big sections that sit out while another fits (the folder's earlier plan's: start.mjs, deal-2 item 7)
// kinds: the kinds of change the page's turn shows (start.mjs plan, references/story.md): only a kit section that shows one
// of them is dealt (KIT_SHOWS), the turn's own kind first; prefer: the turn's row, taken when the section may stand there
export const KIT_SHOWS = { 'sec-pinned-giant-word-sequence': ['claim'], 'sec-pinned-stacking-sheets-safe-area-frames': ['range', 'steps'],
  'sec-split-title-closing-on-growing-media': ['scale', 'claim'], 'sec-pinned-three-step-media-panel-and-word-roller': ['steps', 'change'] };
export function dealBig({ kind, rows, content, sections = [], manifest = [], rand, recent = [], pinned = [], exclude = [], kinds = [], prefer = null }) {
  const L = loadLibrary();
  const kitForm = m => m.form || KIT_FORMS[m.id] || L.byId.get(m.id)?.form || null;
  const rank = m => { if (!kinds.length) return 0; const i = kinds.findIndex(k => (m.shows || KIT_SHOWS[m.id] || []).includes(k)); return i < 0 ? Infinity : i; };
  const fitting = (Array.isArray(manifest) ? manifest : []).filter(m => m && m.id && m.big && kitFits(m, kind, content) && rank(m) < Infinity);
  const bestRank = Math.min(...fitting.map(rank));
  const kits = fitting.filter(m => rank(m) === bestRank);
  const made = k => ({ id: k.id, hold: k.hold || 2, ...(kinds.length ? { turnShows: kinds[rank(k)] } : {}) });
  const has = sections.find(s => kits.some(m => m.id === s.id));
  if (has) return { ...made(kits.find(m => m.id === has.id)), row: has.row, already: true };
  if (!kits.length || !rows.length) return null;
  const forms = new Map(rows.map(r => [r, rowForms(r, content)]));
  const about = r => (String(r.family || '') + ' ' + String(r.shows || '') + ' ' + String(r.text || '')).toLowerCase().replace(/-/g, ' ');
  // the rows where a big moment may stand, the middle of the page first (bigPlace), never beside another pinned stage
  const ids = rows.map(r => r.id), pins = new Set(pinned);
  const order = bigOrder(rows).filter(r => !besideIn(ids, new Set([...pins].filter(x => x !== r.id)), r.id));
  // the turn's row first
  if (prefer) order.sort((a, b) => (String(b.id).split(/\s/)[0] === prefer) - (String(a.id).split(/\s/)[0] === prefer));
  const free = order.filter(r => { const f = forms.get(r); return !f.length || !f.every(x => BOUND_FORMS.has(x)); });
  const pool = [];
  for (const m of kits) {
    const f = kitForm(m);
    const own = order.find(r => forms.get(r).includes(f) && subjectOk(m.id, about(r)));
    // a statement or a steps section can stand on any free row; a picture or product one needs a row of its form
    const row = own || (['statement', 'steps', 'photo-story'].includes(f) ? free.find(r => !sections.some(s => s.row === r.id && s.kit)) || free[0] : null);
    if (row) pool.push([{ m, row, f }, (own ? 2 : 1) * (recent.includes(m.id) ? 0.3 : 1)]);
  }
  if (!pool.length) return null;
  if (exclude.length && pool.some(([x]) => !exclude.includes(x.m.id))) pool.splice(0, pool.length, ...pool.filter(([x]) => !exclude.includes(x.m.id)));
  let t = rand() * pool.reduce((n, x) => n + x[1], 0), pick = pool[pool.length - 1][0];
  for (const x of pool) if ((t -= x[1]) <= 0) { pick = x[0]; break; }
  const { m, row, f } = pick;
  return { ...made(m), row: row.id, form: f, forms: [...new Set([f, ...forms.get(row)])], align: patternAlign(m.id), shows: row.shows || '', kit: m.file || ('assets/sections/' + m.id + '.html'),
    why: 'the big moment of the page, a finished kit section that holds its stage' + (m.summary ? ': ' + short(m.summary, 14) : '') };
}

// a move a quiet page takes: nothing turns, tilts, blurs or scrambles, and no decoration moves (the id, name and what count
// too: a scramble decode or a 3D card turn says so only there)
const WILD = /rotat|tilt|skew|blur|scale 0\.[0-6]|bounce|elastic|back\.out|scramble|glitch|\d+ degrees/i;
const DECOR = /cut-?outs?|icons?|decor|stickers?|doodles?|3d|particles?|blobs?|characters?|mascot|cursor|pointer/i;
const plainMove = temper => p => temper !== 'quiet' || (!WILD.test((p.blueprint?.at1440 || '') + ' ' + p.id + ' ' + (p.name || '') + ' ' + (p.what || '')) && !DECOR.test(p.id + ' ' + (p.what || '')));

// One pin a page (deal-41 item 1; r20 Tracewell: the pinned-chapter architecture, whose line says "the other sections hold
// nothing ... none pinned", was dealt beside a pin sequence on #install, "pinned, over 900px of scroll", and a colour turn
// "pinned, scrubbed" on #pricing; the builder dropped the pin, whose heading went under the nav). On a page with a held
// stage (a held architecture, the scene, a kit section that holds, the builder's own held turn) no dealt move pins
// elsewhere: a move that pins by its kind (a pin sequence, a sideways pan) is dealt again as a move that does not pin
// (unpinnedMove), else built in place (MOVE_IN_PLACE); a move whose studied numbers only say "pinned" prints them without
// the pin (patternLines, held)
export const movePins = m => PIN_MOVES.includes(m?.kind) || /\bpinned\b/.test(loadLibrary().byId.get(m?.id)?.blueprint?.at1440 || '');
export const MOVE_IN_PLACE = {
  'pin-sequence': 'in place, unpinned: the frames or steps stand one under the other and each is uncovered as it enters (data-reveal="up" on each frame, which takes the page\'s picture reveal), or one view changes its state as it crosses the screen (data-scroll="scrub" on it: --m-p runs from 0 to 1, write the change of state in your CSS); never data-scroll="sequence", "steps", "pan" or "stack" here',
  'horizontal-pan': 'in place, unpinned: the row scrolls sideways under the hand with snap (overflow-x with scroll-snap) and its cards arrive with data-reveal="stagger"; never data-scroll="pan" here',
};
// the move that takes a pinning move's row on a page with a held stage: a scroll move of a kind that never pins, whose own
// numbers hold no pin, one the page does not have yet first; null when none fits (the move is then built in place)
const UNPINNED_FOR = { 'pin-sequence': ['scroll-scrub', 'media-scale', 'parallax'], 'horizontal-pan': ['parallax', 'media-scale', 'scroll-scrub'] };
export function unpinnedMove(m, { kind, content = {}, temper = 'quiet', rand = Math.random, recent = [], taken = [] } = {}) {
  const L = loadLibrary();
  const plain = plainMove(temper);
  const kinds = UNPINNED_FOR[m?.kind] || ['scroll-scrub'];
  const have = new Set(taken.map(id => L.byId.get(id)?.kind).filter(Boolean));
  const pool = [];
  for (const p of L.patterns.motion) {
    if (!kinds.includes(p.kind) || !p.scroll || taken.includes(p.id) || !kindOk(p, kind) || neverMove(p) || !plain(p) || /\bpinned\b/.test(p.blueprint?.at1440 || '')) continue;
    if (['parallax', 'media-scale'].includes(p.kind) && !content.pictures && !content.ui) continue;
    pool.push([p, (affinity(p, kind) || 0.3) * (1 + Math.log2(1 + (p.sites || 1)) / 2) * (recent.includes(p.id) ? 0.3 : 1) * (have.has(p.kind) ? 0.25 : 1) * (kinds.length - kinds.indexOf(p.kind))]);
  }
  const top = pool.sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (!top.length) return null;
  let t = rand() * top.reduce((n, x) => n + x[1], 0);
  const pick = top.find(x => (t -= x[1]) <= 0)?.[0] || top[top.length - 1][0];
  return { id: pick.id, kind: pick.kind, on: m.on, was: m.id };
}

// the kit attribute that builds each kind of dealt move at a range a visitor sees (references/motion.md, Moves as code;
// assets/motion/motion.js and motion.css). The PLAN prints the line under the move.
export const MOVE_ATTRS = {
  'text-split-reveal': 'data-reveal="heading" on the statement and display headings (a third to half of the scenes, as the headings line of the plan says): the kit reveals them the one way the plan\'s headings line dealt. For this studied move itself, one statement or display heading on its row may carry its own attribute: data-reveal="words" (words one by one), "chars" (letters one by one, a short line), "blur" (it sharpens into place), or on a loud page only data-scroll="words" (the words fill with ink as the page scrolls; a quiet or lively page shows its words at full ink). One display line a page may scrub instead: data-scroll="line" on a block of two or three [data-line] rows at display size, which slide past each other by 14vw as the page scrolls',
  'scroll-scrub': 'data-scroll="gap" on a display heading of two [data-gap] halves that part by 30vw over the picture between them, or data-scroll="line" on display rows that slide past each other by 14vw; a small part follows with data-scroll="scrub" (48px)',
  'pin-sequence': 'data-scroll="sequence" (a pinned screen, its [data-seq] pictures wipe in one after the other, a screen of scroll each) or data-scroll="steps" (a sticky [data-stage] beside the [data-step] texts)',
  'horizontal-pan': 'data-scroll="pan" ([data-pan-stage] pinned for the width of [data-pan-track])',
  'parallax': 'data-scroll="parallax" on the picture frame (96px of travel; style="--depth: 160px" for a full-bleed picture)',
  'media-scale': 'data-scroll="grow" data-from="deep" on the picture frame (it grows from .4 to its full size as it enters), or data-scroll="open" on a full-width frame (it opens from an inset, rounded window to the full bleed)',
  'marquee': 'data-scroll="marquee" with a [data-marquee-track] (48px a second)',
  'counter': 'data-reveal="count" on the figure',
  'colour-turn': 'data-scroll="wipe" on the section (the second ground opens over it as a growing circle, data-wipe="up" as a rising edge), or data-scroll="turn" for a plain fade to that ground',
};

// the studied site's own colours in a move's numbers become the page's (deal-41 item 2; r20 Tracewell: "from fill #000000,
// to fill #d60001", a studied site's raw red, printed beside "the dealt tint ground, never a colour of its own"). own:
// { from, to, ink, turn } as the PLAN prints them: a ground or fill takes the grounds the move turns between (from: the
// ground before its row, to: its own dealt ground, each with its token), a text colour the page's ink (from a fifth of
// it), a border a line of the ink; on a colour turn (turn) every colour but a border is a ground
export const RAW_COLOUR = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/i;
export function ownColours(text, own = {}) {
  let side = 'from';
  return String(text).split(', ').map(part => {
    const lead = /^(from|to)\b/.exec(part);
    if (lead) side = lead[1];
    return part.replace(/\b([a-zA-Z]+) (#[0-9a-f]{3,8}\b|rgba?\([^)]*\))/gi, (all, prop) => {
      const p = prop.toLowerCase();
      if (/border|stroke|outline|ring/.test(p)) return prop + ' ' + (own.ink ? own.ink + ' at 15%' : 'a line of the page\'s ink');
      if (!own.turn && /^(?:color|colour|ink|text)$/.test(p)) return prop + ' ' + (own.ink ? (side === 'from' ? own.ink + ' at 20%' : own.ink) : 'the page\'s ink');
      return prop + ' ' + ((side === 'from' ? own.from : own.to) || (side === 'from' ? 'the ground before it' : 'its own dealt ground'));
    });
  }).join(', ');
}

// the lines the PLAN prints for one pattern: the recipe of a dealt pattern (the kit's tokens), else its blueprint
// held: the page's one held stage ("the architecture pinned-chapter on #trace"): a move's studied pin is printed without
// the pin, with its kind's in-place build when it pins by its kind (deal-41 item 1)
// own: the page's grounds and ink for a move's studied colours (ownColours; deal-41 item 2)
export function patternLines(id, { recipe = true, held = '', own = null } = {}) {
  const p = loadLibrary().byId.get(id);
  if (!p) return [];
  const b = p.blueprint || {};
  const nums = Object.entries(b.numbers || {}).map(([k, v]) => k + ' ' + v).join(', ');
  const seen = 'seen on ' + p.sites + ' site' + (p.sites > 1 ? 's' : '') + (p.seen?.length ? ': ' + p.seen.join(', ') : '');
  if (recipe && p.recipe) return ['recipe: ' + p.recipe, ...(p.motion && p.motion !== 'none measured' && p.family !== 'motion' ? ['motion seen: ' + p.motion] : []), seen + ' (the raw blueprint: library.mjs show ' + p.id + ')'];
  const pinned = p.family === 'motion' && /\bpinned\b/.test(b.at1440 || '');
  const unpin = t => String(t).replace(/,\s*pinned\b|\bpinned,\s*|\bpinned\b\s*/g, '').trim();
  const inPlace = !!held && p.family === 'motion' && (pinned || PIN_MOVES.includes(p.kind));
  const tint = t => own && p.family === 'motion' ? ownColours(t, { ...own, turn: p.kind === 'colour-turn' }) : t;
  const at1440 = tint(b.at1440 || ''), at390 = tint(b.at390 || p.phone || '');
  return [
    'what: ' + p.what,
    '1440: ' + (inPlace ? unpin(at1440) + '; here in place, never pinned: ' + held + ' is the page\'s one held stage' : at1440) + (own && RAW_COLOUR.test(b.at1440 || '') ? ' (the studied site\'s colours given as this page\'s own)' : ''),
    ...(nums ? ['numbers: ' + nums] : []),
    '390: ' + (inPlace && /\bpin/i.test(at390) ? 'the same in place, each step with its picture, nothing pinned' : at390),
    ...(p.motion && p.family !== 'motion' ? ['motion: ' + p.motion] : []),
    ...(p.leaveOut ? ['leave out (house rules): ' + p.leaveOut.join(', ')] : []),
    // the studied site's scroll length is not the house's: a pin holds one screen a step at most (references/motion.md);
    // on a page with a held stage that stage is the one pin
    ...(inPlace ? ['house rule: one pin a page, its held stage; this move pins nothing (build it as its build line says)']
      : pinned ? ['house rule: hold the pin one screen of scroll a step at most, whatever the studied site ran'] : []),
    seen,
  ];
}

// ---------------------------------------------------------------- the command line
function cli(argv) {
  const L = loadLibrary();
  const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : true; };
  const cmd = argv[0];
  const fail = msg => { console.error('library: ' + msg); process.exit(2); };
  if (cmd === 'search') {
    const fam = FAMILY_ALIAS[opt('family', 'sections')] || opt('family', 'sections');
    if (!FAMILIES.includes(fam)) fail('--family needs one of ' + FAMILIES.join(', '));
    const kind = opt('kind'); if (kind !== undefined && !KINDS.includes(kind)) fail('--kind needs one of ' + KINDS.join(', '));
    const needs = opt('needs') === undefined ? [] : String(opt('needs')).split(',').map(s => s.trim()).filter(Boolean);
    for (const n of needs) if (!NEEDS.includes(n)) fail('--needs takes ' + NEEDS.join(', '));
    const words = opt('q') === undefined ? [] : String(opt('q')).toLowerCase().split(/\s+/).filter(Boolean);
    const limit = Number(opt('limit', 20)) || 20;
    const hits = L.patterns[fam].filter(p => (!kind || (p.fits?.kinds || []).includes(kind)) && needs.every(n => needOk(p, n))
      && words.every(w => (p.id + ' ' + p.name + ' ' + p.what + ' ' + (p.kind || '') + ' ' + (p.blueprint?.at1440 || '')).toLowerCase().includes(w)))
      .sort((a, b) => b.sites - a.sites);
    if (!hits.length) { console.log('no ' + fam + ' pattern matches'); return; }
    for (const p of hits.slice(0, limit)) console.log(p.id.padEnd(56) + ' ' + String(p.sites).padStart(3) + ' sites  ' + (p.fits?.kinds || []).join(',') + '  ' + p.name);
    if (hits.length > limit) console.log('... ' + (hits.length - limit) + ' more (--limit)');
  } else if (cmd === 'show') {
    const id = argv[1]; if (!id || id.startsWith('--')) fail('show needs a pattern id');
    const p = L.byId.get(id); if (!p) fail('no pattern ' + id + ' (library.mjs search finds one)');
    console.log(p.id + (p.aliasOf ? ' (merged into ' + p.aliasOf + ')' : '') + '  [' + p.family + ']  ' + p.name);
    if (p.kind) console.log('  kind: ' + p.kind + (p.trigger ? ', on ' + p.trigger : '') + (p.scroll ? ', scroll-driven' : ''));
    for (const l of patternLines(p.aliasOf || p.id, { recipe: false })) console.log('  ' + l);
    if (p.recipe) console.log('  recipe (' + p.form + ', dealt): ' + p.recipe);
    if (p.fits) console.log('  fits: ' + (p.fits.kinds || []).join(', ') + (p.fits.needs ? '; needs ' + Object.entries(p.fits.needs).filter(([, v]) => v).map(([k, v]) => typeof v === 'number' ? k + ' ' + v : k).join(', ') : '') + (p.webgl ? '; WebGL: software, tech and gaming pages only' : ''));
    if (p.also?.length) console.log('  also: ' + p.also.join(', '));
  } else if (cmd === 'site') {
    const q = argv.slice(1).filter(a => !a.startsWith('--')).join(' ').toLowerCase(); if (!q) fail('site needs a name');
    const s = L.sites.find(x => x.name.toLowerCase() === q) || L.sites.find(x => x.name.toLowerCase().includes(q));
    if (!s) fail('no studied site named ' + q);
    console.log(s.name + '  (' + s.kind + '): ' + s.sells);
    console.log('  type: ' + s.type.families.join('; ') + ' · h1 ' + s.type.h1 + ', h2 ' + s.type.h2 + ', body ' + s.type.body);
    console.log('  palette: ' + s.palette);
    console.log('  space: gap ' + s.space.gap + 'px, container ' + s.space.container + 'px, ' + s.space.density + ', ' + s.space.wordsPerScreen + ' words a screen');
    console.log('  hero: ' + s.hero);
    console.log('  sections (' + s.scenes + ' scenes): ' + s.sections.join(' → '));
    console.log('  motion: ' + (s.motion.join(', ') || 'none named') + (s.moves.length ? ' (' + s.moves.join(', ') + ')' : ''));
    console.log('  why: ' + s.why);
  } else if (cmd === 'norms') {
    const kind = opt('kind');
    if (kind !== undefined && !L.norms[kind]) fail('--kind needs one of ' + Object.keys(L.norms).join(', '));
    const row = (k, n) => k.padEnd(10) + String(n.sites).padStart(4) + '  h1 ' + n.h1Px.med + ' (' + n.h1Px.p75 + ')  h2 ' + n.h2Px.med + ' (' + n.h2Px.p75 + ')  hero words ' + n.heroWords.med + '  section words ' + n.sectionWords.med + ' (' + n.sectionWords.p75 + ')  words a screen ' + n.wordsPerScreen.med + '  gap ' + n.spaceBetweenSectionsPx.med + ' (' + n.spaceBetweenSectionsPx.p75 + ')  moves ' + n.motionMovesPerSite.med + ' (' + n.motionMovesPerSite.p75 + ')';
    if (!kind) { for (const [k, n] of Object.entries(L.norms)) console.log(row(k, n)); return; }
    const n = L.norms[kind];
    console.log(row(kind, n));
    console.log('  hero headline lines ' + JSON.stringify(n.heroHeadlineLines) + ', section headline lines ' + JSON.stringify(n.sectionHeadlineLines));
    console.log('  section height ' + n.sectionHeightPx.med + 'px (' + n.sectionHeightScreens.med + ' screens), density ' + JSON.stringify(n.density));
    console.log('  sites with each kind of move: ' + Object.entries(n.motionKindShare).map(([k, v]) => k + ' ' + Math.round(v * 100) + '%').join(', '));
    console.log('  estimated: ' + Object.values(n.estimated).filter(Boolean).join('; '));
  } else if (cmd === 'moves' || cmd === 'blocks') {
    // the studied moves (library/studied-moves.json) and the kit's blocks (library/blocks.json): read-only lists for
    // an idea of your own (idea-check.mjs names them; references/library.md)
    const file = cmd === 'moves' ? 'studied-moves.json' : 'blocks.json';
    let list; try { list = JSON.parse(fs.readFileSync(path.join(LIB, file), 'utf8'))[cmd]; } catch { fail('no library/' + file); }
    const id = argv[1] && !argv[1].startsWith('--') ? argv[1] : null;
    const kind = opt('kind'); if (kind !== undefined && !KINDS.includes(kind)) fail('--kind needs one of ' + KINDS.join(', '));
    const kindOf = k => ({ studio: 'service', editorial: 'service' }[k] || k);
    if (id) {
      const x = list.find(m => m.id === id) || list.find(m => m.id.replace(/^[a-z]+:/, '') === id);
      if (!x) fail('no ' + (cmd === 'moves' ? 'studied move' : 'block') + ' ' + id + ' (library.mjs ' + cmd + ' --q <words> finds one)');
      if (cmd === 'moves') {
        console.log(x.id + '  [' + x.area + ', ' + x.level + ']  fits ' + x.fits.join(', ') + (x.needs.length ? '; needs ' + x.needs.join(', ') : '') + '; seen on ' + x.seen + ' site' + (x.seen > 1 ? 's' : ''));
        for (const k of ['what', 'why', 'mechanics', 'rebuild']) console.log('  ' + k + ': ' + x[k]);
      } else {
        console.log(x.id + '  [' + x.type + ']  fits ' + x.fits.join(', ') + (x.form ? '; form ' + x.form : '') + (x.needs?.length ? '; needs ' + x.needs.join(', ') : ''));
        console.log('  does: ' + x.does);
        console.log('  where: ' + x.where);
        console.log('  keywords: ' + x.keywords.join(', '));
      }
      return;
    }
    const words = opt('q') === undefined ? [] : String(opt('q')).toLowerCase().split(/\s+/).filter(Boolean);
    const area = opt('area'), level = opt('level'), type = opt('type');
    const limit = Number(opt('limit', 30)) || 30;
    const hits = list.filter(x => (!kind || (x.fits || []).map(kindOf).includes(kind))
      && (cmd !== 'moves' || ((!area || x.area === area) && (!level || x.level === level)))
      && (cmd !== 'blocks' || !type || x.type === type)
      && words.every(w => JSON.stringify([x.id, x.what, x.mechanics, x.rebuild, x.does, x.keywords]).toLowerCase().includes(w)));
    if (cmd === 'moves') hits.sort((a, b) => b.seen - a.seen || a.id.localeCompare(b.id));
    if (!hits.length) { console.log('no ' + (cmd === 'moves' ? 'studied move' : 'block') + ' matches'); return; }
    const line = x => cmd === 'moves' ? x.id.padEnd(44) + ' ' + (x.area + ', ' + x.level).padEnd(20) + ' ' + short(x.what, 16)
      : x.id.padEnd(52) + ' ' + x.type.padEnd(9) + ' ' + short(x.does, 16);
    for (const x of hits.slice(0, limit)) console.log(line(x));
    if (hits.length > limit) console.log('... ' + (hits.length - limit) + ' more (--limit)');
    if (cmd === 'moves' && !area && !words.length) console.log('areas: ' + [...new Set(list.map(m => m.area))].sort().join(', '));
  } else {
    console.log('usage: node scripts/library.mjs search [--family sections] [--kind place] [--needs pictures] [--q "timeline"] | show <id> | site <name> | norms [--kind software] | moves [<id>] [--area big-motion] [--level calm|bold|wild] [--kind place] [--q words] | blocks [<id>] [--type section|recipe|scene|moment|part|attribute|own|tool] [--kind] [--q words]   (--help for more)');
    if (cmd) process.exit(2);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) cli(process.argv.slice(2));

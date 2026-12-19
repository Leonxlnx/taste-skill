#!/usr/bin/env node
/*
  taste-skill layout deal - deals the hero (heroes.json) for a page at random, away from the last pages' deals
  (references/layout-v4.md). "Models aren't random": whatever is left to the builder comes out as its favourite, so
  the deal is even. Every hero that fits is in the pool at the same weight: its type weight above 0 (a yes or no,
  never a preference), its needs met by --has and nothing it avoids in --has; the last 6 heroes dealt (this folder's
  --history and the shared recent file, recent.mjs) sit out while others are left. The four forms the owner saw on
  nearly every page (an entry marked "often" in heroes.json, the place hero's bleed form, a booking bar under the
  hero) are dealt at a fifth of a share, and once one of the often heroes is among the recent ones the others sit out
  with it while anything else fits; --hero still prints any of them when the brief asks for it. Only material narrows the pool:
  three separate subjects for the triptych (--subjects 3), a wide view (--view wide) is the centred hero's, and a
  place takes hero-place among the other templates that take a place, its form one of five dealt here at even weight
  (band, bleed, split, name, foot: layout.css 0b), away from the last two places' forms (--form <id> prints that one).
  A hero's needs (material in --has; form when --action contact) and its carry (what the copy holds, --carry) must be
  met, and nothing it avoids may be in --has. It deals the hero only: the type pairing comes from start.mjs (VI-02), and its :root lines stay as start.mjs
  prints them.

    node <skill>/assets/layout/deal.mjs --type software|product|place|service
         [--kind tech]                         hardware or a tech device (page type product, kind tech): the grounds, moments
                                               print as for software; without it a product, service or
                                               place prints none (kind other is flat)
         [--kind gaming]                       a game: page type software, kind gaming (references/kit.md step 1).
                                               It deals the game's world or actual product window;
                                               --type gaming means the same. Also read as a game:
                                               --type software with film, photo or setting in --has and no ui
         [--has photo,ui,film,object,setting,ground,logo,art]   material supplied by the brief (art: the client's own artwork in hand)
         [--carry words,list,photos,steps,figures]   what the copy notes hold (start.mjs --carry): a hero whose heroes.json
                                               carry names one of these is dealt only when it is here
         [--action booking|order|trial|visit|contact|link]     contact: the page's action is an enquiry form (a hero that
                                               needs form holds it); add --booking stay|table|class for a dated place reservation:
                                               the booking bar's place is dealt too (--book-place <id> prints that one)
         [--last-section form]                 the page ends on its own form (or a dealt close-form): no hero that
                                               holds a form beside it (one form a page)
         [--hero <id>]                         print that one instead of dealing it
         [--picture <idea id>]                 the picture idea start.mjs dealt first (picture-idea.mjs): only the
                                               templates that carry it large are dealt (scripts/lib/hero-carry.mjs);
                                               none fits: with --json it prints {"noHero": true} and start.mjs deals
                                               the idea again without it
         [--name-chars <n>]                    the client's name in characters: a template whose h1 is the name is
                                               dealt only when the name fits its character limit
         [--seed <s>]                          the draws (hero, form, scale, align, peek, booking place) follow the
                                               seed: the same seed and history give the same hero
         [--history .taste-skill/layout-history.json] [--json]
         [--stats 1000]                        the shares over that many pages: each in a new folder (no history,
                                               as every test page is) and in a row in one folder (away from the last 6)

  Prints the hero: its demo page, its numbers, and the moment and ground ids that fit the type.
  Start.mjs chooses an effect with the full page plan. word and editorial need a face with a wght or wdth
  axis: when start.mjs's pairing has none, deal the type again with start.mjs (VI-02).
  Node 18+, no packages.
*/
import '../../scripts/lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
// heroes.json and every fragment beside it (heroes-<group>.json) until it is folded in (lib/hero-sig.mjs)
import { loadHeroes, scalesOf, alignsOf, maxCharsAt, heroGroupFiles } from '../../scripts/lib/hero-sig.mjs';
const { heroes } = loadHeroes(here);
const TYPES = ['software', 'product', 'place', 'service'];
let type = opt('type');
if (type === 'gaming') type = 'software';   // a game is page type software, kind gaming
if (!TYPES.includes(type) && !opt('hero')) { console.error('deal: --type software|product|place|service (a game: --kind gaming)'); process.exit(2); }
// A product uses a built view until the brief supplies its own picture.
const HAS = { software: ['ui', 'ground'], product: ['ground'], place: ['photo', 'ground'], service: ['photo', 'ground'] };
const given = typeof opt('has') === 'string' ? String(opt('has')).split(',').map(s => s.trim()).filter(Boolean) : null;
const gaming = type === 'software' && (opt('kind') === 'gaming' || opt('type') === 'gaming'
  || (!opt('kind') && given && !given.includes('ui') && (given.includes('film') || given.includes('photo') || given.includes('setting'))));
const has = new Set(given ? given.concat('ground') : (gaming ? ['ground'] : (HAS[type] || [])));
// A game can supply its actual playable window with --has ui.
if (!gaming && has.delete('setting')) has.add('photo');   // only a game has a setting: on any other page it is a photograph
const weightKey = gaming ? 'gaming' : type;    // the types weights to read
// an enquiry page's form is material too: a hero that needs form (the quote form beside the words) holds the page's one
// action, so it is dealt only when that action is an enquiry
// (a page that ends on its own form, --last-section form or a dealt close-form, holds its one form there: no form hero
// beside it, r13 Kessler)
if (opt('action') === 'contact' && opt('last-section') !== 'form') has.add('form');
// what the copy notes hold (start.mjs --carry): a priced list, true figures, a few exact words, several photographs, real
// steps. A hero that carries one of them (heroes.json carry) is dealt only when the notes hold it; without --carry none is
const carry = new Set(typeof opt('carry') === 'string' ? String(opt('carry')).split(',').map(s => s.trim()).filter(Boolean) : []);
import { recentIds, recordIds } from './recent.mjs';
import { writeFile } from '../../scripts/lib/files.mjs';
const separateSubjects = Number(opt('subjects') || 1) === 3;
const histFile = opt('history');
let hist = { heroes: [] };
if (histFile) try { hist = { heroes: [], ...JSON.parse(fs.readFileSync(histFile, 'utf8')) }; } catch { /* a new history */ }

// the draws follow --seed when it is given (start.mjs passes the plan's seed): the same seed, the same hero (wire-1)
function seeded(seed) {
  let h = 2166136261;
  for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const random = typeof opt('seed') === 'string' && !opt('stats') ? seeded(opt('seed') + ':hero') : Math.random;
// the picture idea the plan dealt first: only the templates that carry it large (fix-32a), with the material it brings
import { heroesFor, NAME_H1, PLACE_FORMS_LARGE } from '../../scripts/lib/hero-carry.mjs';
const pictureIdea = typeof opt('picture') === 'string' ? opt('picture') : null;
const ideaHeroes = pictureIdea ? heroesFor(pictureIdea) : null;
for (const m of ideaHeroes?.drop || []) { has.delete(m); if (m === 'photo') for (const k of [...has]) if (/^(?:pictures|photos):/.test(k)) has.delete(k); }
for (const m of ideaHeroes?.add || []) has.add(m);
// the page's big piece when it stands in the hero (start.mjs passes --big photo-bleed|product-turn|exploded-assembly|
// screen; fix-36 item 2): only the templates where that piece fills the first screen. A photograph bleeds behind the
// words or above a caption strip (never an inset frame or a half: r17 Kalkwand inset-frame, Osteria split-halves at 39%
// of the screen); the object stands on a stage behind or under the words; the screen runs behind or under them at full
// width (never in a half column). Templates outside stay for pages whose big piece stands later.
const bigPiece = typeof opt('big') === 'string' ? opt('big') : null;
const SCREEN_ABOVE = ['short-rise'];
const bigFills = (h, big) => { const s = h.sig || {};
  if (big === 'photo-bleed') return !!s.bleed && ['behind', 'above'].includes(s.media);
  if (big === 'product-turn' || big === 'exploded-assembly' || big === 'thrown-piece') return !!s.bleed || (['behind', 'below'].includes(s.media) && (h.needs || []).some(n => n.split('|').includes('object')));
  // (the screen as the big piece in the hero opens edge to edge, tilted or under the product's object as display type:
  // never a headline above a boxed window, short-rise; centred stays only with the screen tilted into depth on the dark
  // ground, scene-deal.mjs dealBig; fix-39 deal item 5, r19 Tracewell: centred took the pool while collage and live-demo
  // were recent, and the plan printed the brand-ground edge-to-edge screen over it)
  if (big === 'screen') return ['behind', 'below'].includes(s.media);
  return true; };
const BIG_FORMS = ['bleed', 'foot'];
const nameChars = Number(opt('name-chars')) || 0;
// a template whose h1 is the client's name takes it only when the name fits its limit at one of its scales (r15 Atelier
// Ronne: a nine-character hero dealt to a thirteen-character name)
// (a template that fits its word to the container, h1.fit, sets the name there too: giant-word-behind's six-letter limit
// stood beside r25 Nordlicht's nine, while its script set any word across the container: its limit is now the fitted
// word's, ten letters, and a longer name is not dealt it; clean-9d item 5)
const nameFits = h => !nameChars || !(NAME_H1.includes(h.id) || h.h1?.fit) || scalesOf(h).some(sc => (maxCharsAt(h, sc) || 99) >= nameChars);

// an even draw, away from the recent ones while others are left (the least recent of them when none is)
function draw(list, weight, recent) {
  const eligible = list.filter(x => weight(x) > 0);
  const fresh = eligible.filter(x => !recent.includes(x.id));
  const oldest = Math.min(...eligible.map(x => recent.lastIndexOf(x.id)));
  const pool = fresh.length ? fresh : eligible.filter(x => recent.lastIndexOf(x.id) === oldest);
  const total = pool.reduce((a, x) => a + weight(x), 0);
  let r = random() * total;
  for (const x of pool) { r -= weight(x); if (r <= 0) return x; }
  return pool[pool.length - 1];
}
// (a lively or loud game with no art in hand draws its world, drawnWorld below: the drawing meets a need for art, except
// the product hero's, which shows the product itself: a photograph, the client's art or an object)
const needsMet = h => h.needs.every(n => n.split('|').some(k => has.has(k) || (k === 'art' && drawnWorld && h.id !== 'product'))) && !(h.avoid || []).some(k => has.has(k))
  && (h.carry || []).every(c => carry.has(c));
// heroes.json moments and grounds are { id, only?, dark?, as? }: only "tech" is for software briefs
// Tech is software, a game, or hardware passed as --kind tech. Every other page (product, service, place)
// is flat: heroes.json's grounds and moments are all tech-only except the photograph ground,
// so a page of kind other is printed none (backgrounds.md "Other kinds stay flat").
const tech = type === 'software' || opt('kind') === 'tech';   // a game counts as tech
const fits = x => (tech ? (!x.only || x.only === 'tech') : (!x.only && x.id === 'photo'));
const ids = list => (list || []).filter(fits).filter(x => !x.dark).map(x => x.id);
const darkIds = list => (list || []).filter(fits).filter(x => x.dark).map(x => x.id);

// a wide working view (--view wide) shapes the centred hero's window when that hero is dealt; it never deals the centred
// hero itself (the model asked for it on 7 of 28 pages and it forced the headline above the window: audit-1)
const wideView = opt('view') === 'wide' && has.has('ui') && !gaming && (type === 'software' || opt('kind') === 'tech');
// a lively or loud game whose photo hero is dealt draws its world edge to edge (the world variant); it is one hero of
// the game's pool, never forced
const worldView = gaming && ['lively','loud'].includes(opt('temper')) && (has.has('art') || opt('illustrate'));
// with no art in hand such a game draws its world (--illustrate, subskills/illustrate): the drawing fills a template
// that takes art, so the game opens on its world like one whose art is in hand (fix-27)
const drawnWorld = worldView && !has.has('art');
// The heroes that fit this page, all at one weight. A type weight in heroes.json says only whether the hero suits the
// type (above 0) or not; none is preferred. Nothing else forces a hero: a product without a photograph deals every
// hero its material meets (a built view beside the words, a cut-out or drawing on the product stage), a game deals
// its world among the others, and no group of heroes is preferred. A place with a photograph takes the place hero (its
// five forms are its variety) among every other template that takes a place and whose material the brief holds; without
// a photograph the type-led ones (the statement hero among them).
// A game whose own art is in hand (--has art), or a lively or loud one that draws its world, opens on that art: the art
// is the product. Its pool is the templates whose picture the art fills (a need that names art or setting) while one
// fits; a type-led opening (a giant word, a number, a row of doors) would leave the game's art below the fold (fix-27;
// tests/expressive.mjs). The photo hero among them draws the world edge to edge (the world variant).
const artLed = h => h.needs.some(n => n.split('|').some(k => k === 'art' || k === 'setting'));
// A physical product's page (kind product: the gate's product-shown and hero-object) never opens on type alone: a hero
// that shows no picture (its needs are only a ground, a form or a route, or nothing) is not dealt to it, and the split,
// the stage or a picture hero shows the product as a photograph, a cut-out or a built view (fix-31; r14 Halde: a
// headline-only hero dealt to a shop, then FAILed by product-shown)
const PICTURE = ['photo', 'ui', 'film', 'object', 'art', 'setting'];
const showsPicture = h => h.needs.some(n => n.split('|').some(k => PICTURE.includes(k)));
const productShown = type === 'product' && !gaming && opt('kind') !== 'tech';
// Pictures in hand (fix-31): --has pictures:N is the page's count of usable photographs (fetched or dealt); a bare photo
// counts as four (references/scenes.md: the stand-ins a place or service fetches). A hero built from many photographs is
// dealt only when that many are in hand (r14 Kalkwand: a hero of fourteen pictures dealt with six stand-ins)
const counted = [...has].map(k => /^(?:pictures|photos):(\d+)$/.exec(k)).filter(Boolean).map(m => Number(m[1]));
if (counted.some(n => n > 0)) has.add('photo');
const inHand = counted.length ? Math.max(...counted) : has.has('photo') ? 4 : 0;
// the fewest different photographs each many-picture template holds without repeating one (its entry's own words)
const PICTURES = { 'picture-wall': 12, 'centred-scatter': 10, 'index-first': 6, 'centred-tile-arc': 5, 'horizontal-reel': 5,
  'slider-stage': 4, 'list-hero': 4, 'news-front': 4, 'headline-photo-strip': 3, 'banner-stack': 3, triptych: 3, diptych: 2, 'split-halves': 2 };
// (a need met by other material, a game's drawn setting or a UI, takes no photographs)
const enoughPictures = h => !(PICTURES[h.id] > 1) || inHand >= PICTURES[h.id]
  || h.needs.every(n => n.split('|').some(k => k !== 'photo' && has.has(k) && PICTURE.includes(k)));
// A quiet or lively page names the client horizontally, in the page's face, and sets no offer in a card on the
// photograph (clean-11a item 1; r27 Kalkhof's side-spine: the name turned a quarter on an accent band beside the
// photograph and a dark offer card floating on it, "gimmicky" to both critics): a hero whose entry is marked loud (the
// spine, the badge's ribbon, the rolling name, the photo hero's solid box) is dealt on a loud page only. A lively or
// loud game's world variant of the photo hero (its world drawn edge to edge, no photograph) keeps its place.
const temperGiven = typeof opt('temper') === 'string' ? opt('temper') : null;
const loudOnly = h => !!temperGiven && temperGiven !== 'loud' && !!h.loud && !(h.id === 'photo' && worldView);
function fitting() {
  // (a template its entry marks held, with the reason, stays out of the deal until it passes the gate on a page)
  const all = heroes.filter(h => !h.held && !loudOnly(h) && (h.types[weightKey] || 0) > 0 && needsMet(h) && (h.id !== 'triptych' || separateSubjects)
    && (!productShown || showsPicture(h)) && enoughPictures(h) && nameFits(h) && (!ideaHeroes || ideaHeroes.ids.includes(h.id)));
  const led = gaming && (has.has('art') || drawnWorld) ? all.filter(artLed) : [];
  const pool = led.length ? led : all;
  // (no template fills the screen with this picture idea, a photograph beside a surface for one: none fits, and
  // start.mjs deals the next idea)
  const filled = bigPiece ? pool.filter(h => bigFills(h, bigPiece)) : pool;
  // (short-rise only where nothing else holds the screen: a tech page's one window template)
  const open = bigPiece === 'screen' ? filled.filter(h => !SCREEN_ABOVE.includes(h.id)) : filled;
  return open.length ? open : filled;
}
const even = () => 1;
// The four forms the owner found on nearly every page (RULES.md of the 7 Dec run, the round 13 review): a small left
// headline beside a boxed picture (split), a headline above a full-width window or picture (centred, product,
// short-rise), a full-bleed photograph with the words on a card or its calm side (photo; the place hero's bleed form)
// and a booking bar under the hero (the foot and section places below). Each stays possible, at a fifth of an even
// share: a brief that truly asks for one names it (--hero, --form, --book-place). A hero entry marks it with "often"
// (the reason); the place form and the bar places carry often here.
const OFTEN = 0.2;
const weighed = x => x.often ? OFTEN : 1;
// (the photo hero of a lively or loud game is its world drawn edge to edge with the name lettered on a plate, the world
// variant: not the card on a photograph, so it keeps a full share there)
const heroWeight = h => h.id === 'photo' && worldView ? 1 : weighed(h);
const OFTEN_IDS = heroes.filter(h => h.often && !(h.id === 'photo' && worldView)).map(h => h.id);
// once one of the often heroes is among the recent ones, the others sit out with it while anything else fits: two
// pages a week apart never open on a headline over a window and then a headline beside a boxed picture
const withFamily = recent => recent.some(id => OFTEN_IDS.includes(id)) ? [...recent, ...OFTEN_IDS.filter(id => !recent.includes(id))] : recent;
function dealOnce(recentHeroes, projectHeroes = []) {
  let hero = opt('hero') && opt('hero') !== true ? heroes.find(h => h.id === opt('hero')) : null;
  // a hero asked for by name is that hero or an error, never a dealt one in its place
  if (!hero && opt('hero') && opt('hero') !== true) { console.error(`deal: unknown --hero ${opt('hero')} (one of ${heroes.map(h => h.id).join(', ')})`); process.exit(2); }
  if (!hero) {
    const ok = fitting();
    // no template carries the dealt picture idea with this material: start.mjs deals the idea again without it
    if (!ok.length && ideaHeroes && opt('json')) { console.log(JSON.stringify({ noHero: true, picture: pictureIdea })); process.exit(0); }
    if (!ok.length) { console.error(`deal: no hero for ${gaming ? 'a game' : type} with ${[...has].join(', ')}`); process.exit(1); }
    // the shared recent ones (recent.mjs) sit out first, then this folder's: the folder's history never takes the last
    // hero the shared file leaves fresh
    const family = withFamily([...recentHeroes, ...projectHeroes]);
    const apart = ok.filter(h => !recentHeroes.includes(h.id) && !family.includes(h.id));
    const fresh = apart.length ? apart : ok.filter(h => !recentHeroes.includes(h.id));
    hero = draw(fresh.length ? fresh : ok, heroWeight, fresh.length ? projectHeroes : recentHeroes);
  }
  return hero;
}
// the place forms (layout.css 0b), all at one weight: band, the old place hero, is one of five like the others
const PLACE_FORMS = [
  { id: 'foot', how: 'the photograph needs a calm lower left for the heading, one line and action. Fall back to bleed when the crop has none. data-form="foot"' },
  { id: 'band', how: 'the photograph under the header down to the words; the words end on the fold. data-form="band"' },
  { id: 'bleed', often: true, how: 'the photograph over the whole first screen; the h1, the line and the button set straight on the photographâ€™s calm lower left area over a soft scrim from that edge, class sc-caption, type only, no panel, box or radius (data-corner="end" when the calm side is right). data-form="bleed"' },
  { id: 'split', how: 'the words on seven columns (title, lead and action together at the top), the photograph on five down to the fold. data-form="split"' },
  { id: 'name', how: 'band, with the name or the street set large across the .wrap first in .hero__text: <p class="hero__name">Henderson Street</p>. It is the page\'s one type moment (the address|name moment is then this). data-form="name"' },
];
// (a photograph idea keeps the photograph over most of the first screen: the split form, five columns, is not dealt then)
// (the photograph as the page's big piece: the forms where it covers the whole first screen)
const dealForm = recent => draw(bigPiece === 'photo-bleed' ? PLACE_FORMS.filter(f => BIG_FORMS.includes(f.id)) : ideaHeroes ? PLACE_FORMS.filter(f => PLACE_FORMS_LARGE.includes(f.id)) : PLACE_FORMS, bigPiece === 'photo-bleed' ? even : weighed, recent);
// Where a dated booking's bar stands. audit-1 found it on the hero's foot on 6 of 6 place booking pages, because the
// skill always put it there. Real booking sites use several places (lab study of 250 sites: heroes and booking
// sections), so the place is dealt evenly per page, away from the last page's, like the hero. Each is the same
// one-row form.hero-book in another spot; layout-check.js lyRules.bookPlace measures where it stands and the gate's
// book-match holds the page to the dealt place. "words" needs a words column with room for two fields: not the bleed
// panel or the foot's calm corner, which hold the heading, one line and the action only.
const BOOK_PLACES = [
  { id: 'foot', often: true, how: "a one-row bar docked on the hero's foot: form.hero-book in the hero's .wrap right after .hero-text (the foot comment in assets/layout/hero-place.html)" },
  { id: 'words', how: "the day, time and party fields in the hero's words column, in place of its button row: form.hero-book inside .hero__text, under the lead (the words comment in hero-place.html)", fits: form => !['bleed', 'foot'].includes(form) },
  { id: 'section', often: true, how: 'a short booking band right after the hero: main > section.book-after with an h2 of a few words and the one-row form.hero-book, before the first content section (the section comment in hero-place.html)' },
  { id: 'nav', how: "the nav's main button opens the booking panel: details.nav-book in .nav__actions or in a nav part's action place, its summary the button (the booking words), the form.hero-book its panel (the part's booking comment); the hero keeps one plain button to the full form (the nav comment in hero-place.html)" },
  { id: 'ride', how: 'a compact bar that rides under the nav once the visitor scrolls past the hero: div.book-ride right after the hero holding the form.hero-book; on phones leave it out (display: none under 640px): the hero button already leads to the booking, and a second one under the nav repeats it (the ride comment in hero-place.html)' },
];
// foot and words stand inside the place hero's own words block (.hero__text); any other template on a booking page takes
// the bar outside its hero: the band after it, the nav's panel or the bar that rides under the nav
const IN_HERO = ['foot', 'words'];
// In a row (this folder's history, run): when the folder's last eight pages took two places or fewer, a place that fits
// and is not among them is dealt now (clean-8c item 4: beside every template but the place hero only the band after it,
// the nav's panel and the ride fit, the band at a fifth of a share, and the last page's place sits out, so the nav and
// the ride took turns: ten pages in a row held only those two about one row in five). The shares stay as they were.
const STARVED = 8;
const dealBookPlace = (form, recent, heroId = 'place', run = []) => {
  const fits = BOOK_PLACES.filter(p => (!p.fits || p.fits(form)) && (heroId === 'place' || !IN_HERO.includes(p.id)));
  const last = run.slice(-STARVED);
  const starved = last.length >= STARVED && new Set(last).size <= 2 ? fits.filter(p => !last.includes(p.id) && !recent.includes(p.id)) : [];
  return draw(starved.length ? starved : fits, weighed, recent);
};
// The headline scale and the alignment, dealt per page within what the template takes (heroes.json scales and aligns;
// lib/hero-sig.mjs), evenly and away from the last page's, independently of the hero: the builder never picks its
// favourite size. The hero carries them as data-hero-scale and data-hero-align (layout.css); --scale and --align print the given one (a kept deal).
const SCALES = { quiet: 'the quiet size the template sets (64px at 1440, 36px at 390)', large: '84px at 1440, 42px at 390', display: '100px at 1440 (7vw, the largest a headline goes), 48px at 390' };
// The hero rule (clean-5 item 3; the clean refs, 7: headlines of five words or more sit at 26 to 65px, 80px and up only
// for a name or four words at most, never beside a second headline): a display size (80px and up at 1440) is for the
// client's name or a headline of four words or fewer, alone in the hero; a headline of five words or more takes the
// quiet size, 40 to 64px. The gate's hero-match holds both.
// (a template with no aligns keeps its own fixed alignment: nothing is dealt or printed for it)
const ALIGN_ATTR = { left: 'left', centre: 'centre', right: 'right' };
const dealAxis = (list, given, recent) => typeof given === 'string' && list.includes(given) ? given : draw(list.map(id => ({ id })), even, recent).id;
// a dated place reservation (a stay, a table, a class) takes a booking bar, its place dealt below
const bookDealt = opt('action') === 'booking' && (opt('kind') || type) === 'place' && ['stay', 'table', 'class'].includes(opt('booking'));
if (opt('stats')) {
  const n = parseInt(opt('stats'), 10) || 1000;
  // a share of all pages; the place forms as a share of the pages the place hero was dealt to
  const show = (o, of = n) => Object.entries(o).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(([k, v]) => `${k} ${Math.round(100 * v / (of || 1))}%`).join(', ');
  const count = (o, k) => { o[k] = (o[k] || 0) + 1; };
  // a new folder each time: no history, as every test page of a round is built
  const F = {}, FF = {};
  const FS = {}, FA = {};
  const FB = {}, RB = {}, rb = [];
  for (let i = 0; i < n; i++) { const h = dealOnce([]); count(F, h.id); const fm = h.id === 'place' ? dealForm([]).id : null; if (fm) count(FF, fm); count(FS, dealAxis(scalesOf(h), null, [])); count(FA, alignsOf(h) ? dealAxis(alignsOf(h), null, []) : 'fixed'); if (bookDealt) count(FB, dealBookPlace(fm, [], h.id).id); }
  // one folder in a row: each away from the last 6 heroes and the last two place forms
  const R = {}, RF = {}, rh = [], rf = [];
  for (let i = 0; i < n; i++) { const h = dealOnce(rh.slice(-6)); rh.push(h.id); count(R, h.id); let fm = null; if (h.id === 'place') { const f = dealForm(rf.slice(-2)); rf.push(f.id); count(RF, f.id); fm = f.id; } if (bookDealt) { const b = dealBookPlace(fm, rb.slice(-1), h.id, rb); rb.push(b.id); count(RB, b.id); } }
  const fit = fitting();
  console.log(`${n} pages of ${gaming ? 'a game' : 'type ' + type} with ${[...has].join(', ')}${carry.size ? ' carrying ' + [...carry].join(', ') : ''}:
fitting heroes: ${fit.length} (${fit.map(h => h.id).join(', ')})
dealt at ${OFTEN} of a share (often): ${fit.filter(h => heroWeight(h) < 1).map(h => h.id).join(', ') || 'none'}; place form bleed; booking bar places foot, section
heroes, a new folder each (no history): ${show(F)}
heroes, in a row (away from the last 6): ${show(R)}${Object.keys(FF).length ? `
place forms, a new folder each (of the ${F.place || 0} place heroes): ${show(FF, F.place)}
place forms, in a row (away from the last 2; of the ${R.place || 0} place heroes): ${show(RF, R.place)}` : ''}${bookDealt ? `
booking bar places, a new folder each: ${show(FB)}
booking bar places, in a row (away from the last page's): ${show(RB)}
booking bar places, ten pages in a row on two places or fewer: ${rb.slice(9).filter((x, i) => new Set(rb.slice(i, i + 10)).size <= 2).length} of ${Math.max(0, rb.length - 9)}` : ''}
scales, a new folder each: ${show(FS)}
aligns, a new folder each: ${show(FA)}`);
  process.exit(0);
}
const hero = dealOnce(recentIds('heroes'), hist.heroes.slice(-6));
if (hero && !opt('hero')) recordIds({heroes: hero.id});
const variant = hero?.id === 'centred' && wideView ? 'wide' : hero?.id === 'photo' && worldView ? 'world' : null;
if (!hero) { console.error('deal: unknown --hero id'); process.exit(2); }

// a place's hero has five forms (layout.css 0b), dealt evenly away from the last two: two cafes in a row never share one.
// A place with no photograph keeps the statement hero (sections.md section 2), so no form is dealt.
let placeForm = null;
if (hero.id === 'place') {
  const forced = opt('form') && opt('form') !== true ? PLACE_FORMS.find(f => f.id === opt('form')) : null;
  placeForm = forced || dealForm((hist.placeForms || []).slice(-2));
}
const scale = dealAxis(scalesOf(hero), opt('scale'), (hist.heroScales || []).slice(-1));
const align = alignsOf(hero) ? dealAxis(alignsOf(hero), opt('align'), (hist.heroAligns || []).slice(-1)) : null;
// (the display size keeps its two lines down to 1280, where the measure narrows faster than the type: fix-38 item 8,
// r18 Osteria: three h1 lines below 1440)
const maxChars = scale === 'display' && hero.h1?.maxCharsAt?.display == null ? Math.floor(maxCharsAt(hero, scale) * 0.85) : maxCharsAt(hero, scale);
// a group template whose size is its layout (fitted type, a small index headline) keeps its own size at its one scale:
// the line names that size, not the kit's
const KIT_PX = { quiet: [64, 36], large: [96, 44], display: [140, 52] };
const ownSize = hero.file !== 'heroes.json' && scalesOf(hero).length === 1 && Array.isArray(hero.h1?.size) && Math.abs(hero.h1.size[0] - KIT_PX[scale][0]) > 8;
const px1440 = ownSize ? hero.h1.size[0] : { quiet: 64, large: 84, display: 100 }[scale];
const nameHero = NAME_H1.includes(hero.id), shout = px1440 >= 80;
// (a display size holds four words: about 30 characters at most, the name's own length on a name hero)
const charsAt = shout && !nameHero ? Math.min(maxChars, 30) : maxChars;
const scaleLine = scale + ' (data-hero-scale="' + scale + '" on the hero)' + ': ' + (hero.h1?.fit === 'container' ? "fitted by its script to the container's width at every width, the fewer the letters the taller (about 560px for four letters at 1440, 250px for nine)" : ownSize ? "the template's own size, about " + hero.h1.size[0] + 'px at 1440 and ' + hero.h1.size[1] + 'px at 390' + (/^fitted/.test(String(hero.h1.token)) ? ', fitted to the headline by its script' : '') + ', set by its stylesheet' : SCALES[scale]) + '; at most ' + charsAt + ' characters' + ((hero.h1?.lines || [2])[0] === 1 ? ': one line at 1440 at this size (the template sets it on one line), and two lines at most at every narrower width, as house rule 1 holds every h1' : ', so it stays on two lines' + (scale === 'display' ? ' down to 1280' : '') + ', two lines at most at every width (house rule 1)')
  + (shout ? '. A display size is for ' + (nameHero ? 'the name alone' : 'the client\'s name or a headline of four words or fewer') + ', alone in the hero: no second headline beside it (the lead at the lead size, a wordmark not as large); a headline of five words or more takes data-hero-scale="quiet" instead (40 to 64px), and the gate holds it there (hero-match)'
    : '. A headline of five words or more stays at this size or under it (40 to 64px), never larger; 80px and up only for a name or four words');
const alignLine = !align ? null : align + (alignsOf(hero).length > 1 ? ' (data-hero-align="' + ALIGN_ATTR[align] + '" on the hero; the template takes ' + alignsOf(hero).join(' or ') + ')' : " (the template's only alignment)");

const window = !!hero.window && has.has('ui') && tech;
const recentPeeks = (hist.heroPeek || []).slice(-2);
const stackedWindow = window && hero.id === 'centred';
const peek = stackedWindow || (window && (recentPeeks.length === 2 && recentPeeks[0] === recentPeeks[1] ? !recentPeeks[0] : random() < 0.5));
const peekLine = 'class hero--peek: the window may run past the first screen (its top inside it, at least 420 px showing at 1440x900), up to 760 px tall';
const book = bookDealt;
// the booking bar's place: the given one (a kept deal), else dealt evenly away from the last page's (this folder's
// history and the shared recent file)
let bookPlace = null;
if (book) {
  const given = typeof opt('book-place') === 'string' ? BOOK_PLACES.find(p => p.id === opt('book-place')) : null;
  if (opt('book-place') && opt('book-place') !== true && !given) { console.error(`deal: unknown --book-place ${opt('book-place')} (one of ${BOOK_PLACES.map(p => p.id).join(', ')})`); process.exit(2); }
  // (a page that ends on its own booking form carries one form: the bar is the nav's panel, never a bar on the hero or a
  // band after it in the first screens; fix-40 deal item 8, r19 Chasa's bar at screens 2 and 10)
  const late = opt('last-section') === 'form' ? BOOK_PLACES.find(p => p.id === 'nav') : null;
  bookPlace = given || late || dealBookPlace(placeForm?.id || null, [...recentIds('bookPlaces').slice(-1), ...(hist.bookPlaces || []).slice(-1)], hero.id, hist.bookPlaces || []);
  if (!given && !opt('no-record')) recordIds({ bookPlaces: bookPlace.id });
}
const bookLine = !bookPlace ? null : bookPlace.id + ' (dealt per page; the gate measures where the bar stands): ' + bookPlace.how + '. Same fields everywhere: day or dates, guests, time or room, the "from" price and the main button; its link on phones; the full form at the close';
if (histFile && !opt('hero') && !opt('no-record')) {
  if (window) hist.heroPeek = [...(hist.heroPeek || []), peek].slice(-20);
  // a place's hero is dealt among many now, so it is kept like any other (it was always the place hero before)
  hist.heroes.push(hero.id); hist.heroes = hist.heroes.slice(-20);
  if (placeForm && !opt('form')) hist.placeForms = [...(hist.placeForms || []), placeForm.id].slice(-12);
  if (!opt('scale')) hist.heroScales = [...(hist.heroScales || []), scale].slice(-12);
  if (align && !opt('align')) hist.heroAligns = [...(hist.heroAligns || []), align].slice(-12);
  if (bookPlace && !opt('book-place')) hist.bookPlaces = [...(hist.bookPlaces || []), bookPlace.id].slice(-12);
  // a new file beside it, renamed over it; never through a link (lib/files.mjs)
  writeFile(histFile, JSON.stringify(hist, null, 1) + '\n');
}

// the template's own stylesheet and script (a group fragment's heroes-<g>.css and .js): linked by the palette command and
// named on the plan's hero line
const files = heroGroupFiles(hero, here);
if (opt('json')) {
  console.log(JSON.stringify({ type, kind: gaming ? 'gaming' : undefined, has: [...has], hero, files, variant, peek, book, bookPlace: bookPlace ? bookPlace.id : undefined, peekLine, bookLine, form: placeForm ? placeForm.id : undefined, scale, align, maxChars: charsAt, heroPx: px1440, nameHero, scaleLine, alignLine }, null, 1));
} else {
  const s = h => (typeof h === 'object' ? Object.entries(h).map(([k, v]) => `    ${k}: ${v}`).join('\n') : h);
  const axis = hero.id === 'word' || hero.id === 'editorial' ? ' This hero needs a face with a wght or wdth axis.' : '';
  console.log(`hero: ${hero.id} (${hero.name})  demo: <skill>/assets/layout/${hero.demo}${files.css || files.js ? `
  files: ${[files.css, files.js].filter(Boolean).map(f => '<skill>/' + f).join(', ')} (link the stylesheet after layout.css, load the script after layout.js)` : ''}${placeForm ? `\n  form: ${placeForm.id}: ${placeForm.how}` : ''}
  ${hero.job}${peek ? '\n  ' + peekLine : ''}${book ? '\n  booking: ' + bookLine : ''}
  h1: ${hero.h1.token} ${hero.h1.size.join(' / ')}px, leading ${hero.h1.leading}, at most ${hero.h1.lines.join(' / ')} lines, ${maxChars} characters
  scale: ${scaleLine}${alignLine ? '\n  align: ' + alignLine : ''}
  grid:\n${s(hero.grid)}
  at 1440:\n${s(hero.at1440)}
  at 390:\n${s(hero.at390)}
  moment: ${hero.moment}${tech ? '' : '\n  grounds: flat (kind other: flat colour, photographs, type; --kind tech for hardware); one moment, a second on a long page and an occasional scene are dealt by fit (start.mjs plan, or moments.mjs pick --page <kind> --scene deal)'}${ids(hero.moments).length ? `\n  moments: ${ids(hero.moments).join(', ')}` : ''}${ids(hero.grounds).length ? `\n  grounds: ${ids(hero.grounds).join(', ')}` : ''}${darkIds(hero.grounds).length ? `\n  grounds on a dark page: ${darkIds(hero.grounds).join(', ')}` : ''}
  mistakes: ${hero.mistakes.join('; ')}

type: the pairing start.mjs dealt (VI-02); keep its :root lines as printed (headlines 400; 400 to 500 on tech).${axis}`);
}

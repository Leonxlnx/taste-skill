#!/usr/bin/env node
/*
  taste-skill start.mjs - deals colours and type, then prints the Google Fonts link, the six stylesheet links
  and the :root block. library/type.json is the one source of every face, weight, tracking and size.

  node scripts/start.mjs deal --page <kind> --trade <trade> [--history .taste-skill/history.json] [--dark|--light] [--axis]
                               [--character] [--types-only] [--no-recent]
      three palettes and three type pairings for that kind of page, at random, away from the recent ones,
      weighted by how well each face suits the kind (the Figma and x.ai faces first on tech and software).
      --page is required (--trade alone names it: a cafe is a place, a law firm a service). --trade deals
      the palettes made for the trade first (library/palettes.json "trades"), so two cafes do not share a
      ground and an accent; a place takes only palettes whose ground fits a place (light, low saturation).
      Take the first palette and the first pairing; the next only when the first clashes with the client's
      own logo or photographs, said on plan line 2 with the one sentence on why the palette fits the trade;
      after the plan, swap-palette [<id>] makes that swap in plan.json and history.json (the gate reads plan.json).
      A place is dealt plain and soft sans faces; every page is sans unless --serif (the client asks for a classic or editorial look, or its logo is a serif). Add --axis when
      the hero is a word or editorial one: it keeps only faces with a weight or width axis. Add --character when
      the hero's entry says "face": "character" (the wordmarks, the masthead, giant-left-type, giant-word-behind,
      title-page, side-spine): it keeps only faces with character, a serif, a slab, a wide or a condensed face, never a
      plain grotesque or a playful face (sans: a wide or condensed face; a serif only with --serif). plan does this itself for the hero it deals.
      Trades: cafe, bakery, restaurant, hotel, wellness, studio, workshop, wedding, retail, law, clinic,
      agency, saas, devtool, fintech, ai, game, hardware, consumer-product (a brief's word works too:
      guesthouse, yoga studio, bike shop, florist, dentist, developer tool).
      The folder's own history (--history) keeps two pages of one project apart. Pages of different projects on this
      machine are kept apart by the recent deals (assets/layout/recent.mjs): ids only (palette, pairing, hero, big
      moment, section patterns, photographs) in the skill's own <skill>/.taste-skill/recent.json; --recent <file> or
      TASTE_SKILL_RECENT=<file> names another file, --no-recent or TASTE_SKILL_RECENT=off turns it off.
  node scripts/start.mjs swap-palette [<id>] [--why "..."] [--history .taste-skill/history.json]
      the next palette (or <id>) in plan.json: palette and colour.hex rewritten, the grounds keep their tokens, the
      swap recorded in history.json (paletteSwaps), the new tokens printed. No id: the next that fits the kind, the
      trade's family (library/palettes.json "fits") and the colour idea.
  node scripts/start.mjs css --page <kind> --palette <id> --type <id> [--radius sharp|soft|round]
                             [--no-mono|--mono] [--force] [--history <file>]
      prints the Google Fonts link, the six stylesheet links in their order, and the :root block (palette,
      --font-display, --font-text, --font-mono, --display-weight, --display-tracking, --display-tracking-xl,
      --display-stretch, --display-axes, --ly-scale), and records the choice in the history. A pairing that
      is not on the kind's list stops (exit 2) unless --force.
  node scripts/start.mjs brand --page <kind> --bg "#.." --ink "#.." --accent "#.." [--surface "#.."] [--muted "#.."] --type <id>
      the same block from a client's own colours
  node scripts/start.mjs types --page <kind>
      every pairing the kind can be dealt, with its exact Google Fonts link
  node scripts/start.mjs plan --page <kind> [--trade <trade>] [--type <page type>]
      [--sections N] [--section-plan <file>] [--motion ask] [--effect ask] [--street "<street from brief>"] [--long] [--has photo,ui,film,object,setting,logo,art] (art: files the client supplied, named in --brief as supplied; never what you will draw, never a style the brief names such as pixel art)
      [--carry words,list,photos,steps,figures] [--action booking|order|trial|visit|contact|link] [--booking stay|table|class] [--last-section form]
      [--tone warm|editorial|product|tech|playful] [--axis] [--story <id>] [--history .taste-skill/history.json]
      [--hero <id>]   a hero layout the brief prescribes (assets/layout/heroes.json and heroes-<g>.json: split, centred, photo, ...): planned
                      as given instead of dealt, so the gate's deal-drift holds the page to it
      Deal the frame, four prompts for the content and one story shape (library/stories.json: one that lists the kind,
      weighted by --carry, --action and --has, away from the folder's last three; --story <id> chooses it). On quiet pages, one ground or a single band is usual.
      A requested story or eight sections also permits a two-ground chapter run. Sections include the hero and close (default: mapped row count, otherwise the kindâ€™s suggested sequence).
      Every plan holds one big moment, whatever its temper: a scene, or a pinned kit section where no scene fits the
      material (the big moment line). A lively or loud page, or --motion ask, also gets one moment in another third. --carry names what the
      copy notes hold. With no flag only place, product and service assume photos. --has names actual
      assets, including product for a photograph of the client's own product, archive for a large set,
      film for footage, route or site for those subjects. For a dated place reservation pass --booking stay|table|class. Service enquiries use one action.
      --action link: a store, download or app link (Buy on Steam, the App Store, Install): never dealt a form. With no
      --action, a --primary given here or to the armed gate that names a store, download, install or sign-up is read as link.
      The printed PLAN and the machine-readable plan.json beside the history describe the same page. plan.json records
      when the deal was dealt and from which inputs: a second plan run with the same inputs keeps that deal and prints it
      again (the section file is read again); --redeal deals a new one, and so do other inputs, saying that it replaces it.

  --page, the SKILL.md kinds as start.mjs names them:
      Tech (software, an app, AI, developer tools, fintech) ......... software
      Technical product (hardware, a device, a technical product) ... tech
      Gaming ........................................................ gaming
      Product (any other product or brand) .......................... product
      Service (people are hired) .................................... service
      Place (people come to it) ..................................... place
  tech, software and gaming take display 500 and a mono face (the UI fragments use it as --font-mono).
  A product page prints a mono only with --mono (an app or code is shown); service and place never.
  Every face is on Google Fonts and every printed value comes from type.json: keep the block as printed.
  Weights: display 400 (500 on tech, software and gaming), text 400, 500 for buttons, labels, card titles
  and strong; 600 is loaded only for the nav's initial tile (system.css), never 700 or 800. A static face
  such as Instrument Serif has one weight: set that tile in var(--display-weight). --kind is the same
  flag as --page. --google is accepted and changes nothing.
  The six links come first and the <style> after them: layout.css resets --ly-scale to 1 when it is
  linked after the :root block.
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import { dealRhythm } from './page-rhythm.mjs';
import { briefCommand, partsDeck, partFits, dealPart, closeHasPicture, placeCount, placesFit } from './lib/parts.mjs';
import { closeCallback } from './lib/close-callback.mjs';
import { mascotRequest } from './heading-copy.mjs';
import { suppliedStreet } from './place-address.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { color } from '../assets/effects/fx.js';
import { writeHistory, TURN_KINDS, FACT_KINDS } from './moments.mjs';
import { readStory } from './story-check.mjs';
import { writeJson } from './lib/files.mjs';   // every write here: never through a link (lib/files.mjs)
import { runNode } from './lib/proc.mjs';
import { bandOf, bandWords } from './lib/photo-band.mjs';
import { calmTemper, mutedBlock, coloured as colouredGround, neonAccent, accentFits, WARM_LIGHT } from './lib/calm-colour.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const lib = f => JSON.parse(fs.readFileSync(path.join(here, '..', 'library', f), 'utf8'));
const args = process.argv.slice(2);
const cmd = args[0];
// a row's printed name: '#menu' from a section plan row, 'section 4' from a page without one (the first word alone
// printed 'section' for every row)
const rowName = id => /^section \d+/i.test(String(id)) ? String(id).replace(/\s*\(.*$/, '') : String(id).split(/\s/)[0];
// a brief whose name is the product or the story: a type foundry, lettering, a writer or a press (picture-idea.mjs TYPE_BRAND)
const NAME_STORY = /\b(?:type ?foundry|foundry|typefaces?|fonts?|lettering|letterpress|calligraph\w+|writer|author|poet|novelist|essayist|publisher|publishing house|small press|literary|zine)\b/i;
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[i + 1] : true); };

// company-site palettes: quiet grounds
// never violet (SKILL.md, Never): no colour of a dealt palette (ground, surface, ink, muted, accent, fields) carries a
// violet, purple or lavender hue, OKLCH 268 to 332 degrees, the band tools/lib/colour.js keeps the gradient out of
// (r10 Pebble: the dealt gradient held violet)
const isViolet = c => { if (!c) return false; const [, C, h] = color.lch(c); return C > 0.03 && h >= 268 && h <= 332; };
const paletteColours = p => [p.bg, p.surface, p.ink, p.muted, p.accent, p.headingInk, ...(p.fields || []).flatMap(f => [f.bg, f.ink])].filter(Boolean);
const violetFree = p => !paletteColours(p).some(isViolet);
const paletteOk = p => color.chroma(p.bg) < 0.045 && violetFree(p) && !p.tags.includes('flat-loud');

const palettes = lib('palettes.json').filter(paletteOk);
// never beige (SKILL.md, Never; r15 Osteria: a cream ground under an ochre accent read as beige): a light ground in the
// warm band (OKLCH hue 60 to 100) with colour in it, or a cream ground under an ochre, mustard or brown accent. The deal
// leaves such a palette out; the library keeps it (fix-32a)
const warmBand = (c, min) => { if (!c) return false; const [L, C, h] = color.lch(c); return L >= 0.78 && C >= min && h >= 60 && h <= 100; };
const earthAccent = c => { const [, C, h] = color.lch(c); return h >= 45 && h <= 110 && C < 0.17; };
const beigePalette = p => warmBand(p.bg, 0.015) || (warmBand(p.bg, 0.008) && earthAccent(p.accent));
// a calm trade on a quiet page (an architect, a lawyer, a clinic, a hotel) takes no loud accent: magenta or pink at
// OKLCH chroma 0.2 or more, or a bright neon (r15 Atelier Ronne: magenta on an architecture practice)
const loudAccent = c => { const [L, C, h] = color.lch(c); return C >= 0.2 && (h >= 320 || h <= 15 || (L >= 0.75 && h >= 110 && h <= 200)); };
const CALM_WORDS = /architect|interior|consult|estate agent|letting|property|insurance|recruit|notary|\blaw\b|legal|solicitor|attorney|accountan|tax advis|clinic|dental|dentist|physio|medical|therap|doctor|funeral|hotel|guest ?house|wellness|yoga|\bspa\b|retreat|\bbank\b/i;
const calmTrade = () => ['law', 'clinic', 'hotel', 'wellness'].includes(trade) || CALM_WORDS.test(String(opt('trade') || '')) || (['agency', 'studio'].includes(trade) && CALM_WORDS.test(String(opt('brief') || '')));

// the history file is shared with moments.mjs and others: keep their keys, make sure ours exist
function readHistory(file) {
  let h = {};
  try { h = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* none yet */ }
  if (!h || typeof h !== 'object' || Array.isArray(h)) h = {};
  for (const k of ['palettes', 'types', 'dealt']) if (!Array.isArray(h[k])) h[k] = [];
  return h;
}
// fresh ones first in a random order, then the recent ones, the oldest first: n of them
function drawFresh(list, n, recent) {
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(frameRand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fresh = shuffle(list.filter(x => !recent.includes(x.id)));
  const stale = list.filter(x => recent.includes(x.id)).sort((a, b) => recent.lastIndexOf(a.id) - recent.lastIndexOf(b.id));
  return [...fresh, ...stale].slice(0, n);
}

import { recentIds, recordIds } from '../assets/layout/recent.mjs';

// ---------------------------------------------------------------- trades
// library/palettes.json gives each palette the trades it is made for; --trade deals those first
const TRADES = ['cafe', 'bakery', 'restaurant', 'hotel', 'wellness', 'gym', 'studio', 'workshop', 'wedding', 'retail', 'law', 'clinic',
  'agency', 'saas', 'devtool', 'fintech', 'ai', 'game', 'hardware', 'consumer-product'];
// a brief's word for its trade, the first rule that matches wins
const TRADE_WORDS = [
  [/wedding|bridal|\belope(?:ment)?s?\b/i, 'wedding'], [/bak(?:e|ery|er)|patisserie|boulangerie|sourdough|bread/i, 'bakery'],
  [/caf[eÃ©]|coffee|espresso|barista|roast|tea ?room/i, 'cafe'], [/\b(?:brand|maker|manufacturer)s?\b/i, 'consumer-product'], [/restaurant|bistro|brasserie|trattoria|pizzeria|diner|\bbar\b|\bpub\b|wine|kitchen(?! ?(?:fitt|design|install|renovat|refit|cabinet|worktop))|eatery/i, 'restaurant'],
  [/hotel|guest ?house|\binn\b|lodge|hostel|b&b|bed and breakfast|cabin|holiday (?:home|rooms?)/i, 'hotel'],
  [/\bgym\b|fitness|boulder|climbing|boxing|crossfit|martial|\bdojo\b|sports? (?:club|hall|centre|center)/i, 'gym'],
  [/yoga|pilates|spa\b|sauna|massage|wellness|retreat|bath ?house/i, 'wellness'],
  [/dentist|dental|clinic|physio|therap|doctor|medical|\bvet\b|optician|pharmac/i, 'clinic'],
  [/\blaw\b|\blaw ?firm|lawyer|solicitor|notary|legal|attorney|accountan|tax advis/i, 'law'],
  [/bike ?shop|repair|workshop|smith|joiner|carpent|\bfitters?\b|forge|garage|mechanic|letterpress|weav/i, 'workshop'],
  [/potter|ceramic|photo(?:graphy)? studio|studio/i, 'studio'],
  // an estate, travel or insurance agent is a service business, never an AI product
  [/agency|consult|architect|design firm|branding|marketing|\b(?:estate|travel|letting|insurance|property|recruitment|talent|booking) agents?\b|realtor|real estate/i, 'agency'],
  [/florist|bookshop|book ?store|boutique|shop|store|grocer|\bdeli\b|delicatessen|gift|homeware|retail/i, 'retail'],
  [/game|gaming/i, 'game'], [/fintech|bank|payment|invoic|accounting (?:app|software)|wallet|lending|payroll/i, 'fintech'],
  [/\bai\b|\bllms?\b|machine learning|\b(?:ai|language|ml|foundation) models?\b|\bai agents?\b|\bagentic\b/i, 'ai'], [/developer|dev ?tool|\bapi\b|\bsdk\b|\bcli\b|code|database|infra/i, 'devtool'],
  [/saas|software|\bapp\b|platform|dashboard/i, 'saas'],
  [/hardware|device|robot|drone|sensor|keyboard|camera|printer|charger/i, 'hardware'],
  [/product|brand|maker|bike|bicycle|chair|lamp|furniture|bottle|bag|shoe|skincare|cosmetic|apparel|kettle|tableware/i, 'consumer-product'],
];
// the kind a trade is when --page is left out (a yoga or pottery studio people visit is a place: pass --page place)
const TRADE_PAGE = { cafe: 'place', bakery: 'place', restaurant: 'place', hotel: 'place', wellness: 'place', studio: 'service',
  workshop: 'place', gym: 'place', wedding: 'service', retail: 'place', law: 'service', clinic: 'service', agency: 'service', saas: 'software',
  devtool: 'software', fintech: 'software', ai: 'software', game: 'gaming', hardware: 'tech', 'consumer-product': 'product' };
const TRADE_NAME = { cafe: 'a cafe', bakery: 'a bakery', restaurant: 'a restaurant', hotel: 'a hotel or guesthouse', wellness: 'a wellness or yoga studio', gym: 'a gym or climbing hall',
  studio: 'a studio', workshop: 'a workshop', wedding: 'a wedding business', retail: 'a shop', law: 'a law firm', clinic: 'a clinic', agency: 'an agency',
  saas: 'a software product', devtool: 'a developer tool', fintech: 'a fintech product', ai: 'an AI product', game: 'a game', hardware: 'hardware',
  'consumer-product': 'a consumer product' };
// the trade's family, as library/palettes.json "fits" names it (fix-38 item 2): the palette deal draws only from the
// palettes that fit it. A studio, workshop, shop or product brief that names handmade work (stoneware, the wheel, a
// kiln, weaving) is handmade goods, whose palettes are earths, clay, olive, stone and deep greens (r18 Halde: sky-sand's
// magenta took whole screens next to earth glazes)
const TRADE_FIT = { cafe: 'food', bakery: 'food', restaurant: 'food', hotel: 'places', wellness: 'care', clinic: 'care', gym: 'sport',
  studio: 'creative', workshop: 'handmade', wedding: 'culture', retail: 'retail', law: 'professional', agency: 'creative', saas: 'software',
  devtool: 'software', ai: 'software', fintech: 'finance', game: 'games', hardware: 'tech', 'consumer-product': 'retail' };
const HANDMADE_WORDS = /hand-?made|hand ?thrown|thrown on the wheel|\bwheel-thrown|stoneware|earthenware|porcelain|ceramic|potter|\bkiln|glaze|weav(?:e|er|ing)|woodwork|joiner|furniture maker|leather ?work|blacksmith|letterpress|bookbind|hand-?knit|quilt|hand-?dyed|hand-?poured/i;
// the page's light (clean-8a item 2): the one grade its photographs take and the warmth its accent sits with. Mono for
// black and white or an archive; warm for food, handmade goods, places and care, or a brief that names warm light (a
// warm LED, lamplight, candles, a fire, a sauna: lib/calm-colour.mjs WARM_LIGHT; r24 Nordlicht's lamp lit in amber);
// cool for software, tech and finance; else neutral (the subject sets it, never the accent: clean-6a item 2)
const gradeIdOf = (brief, fit, pg) => /\b(?:black and white|black-and-white|monochrome|b&w|archive|archival|documentary)\b/i.test(String(brief || '')) ? 'mono'
  : ['food', 'handmade', 'places', 'care'].includes(fit) || WARM_LIGHT.test(String(brief || '')) ? 'warm'
  : ['software', 'tech', 'finance'].includes(fit) || TECH.has(pg) ? 'cool' : 'neutral';
export const tradeFit = (t, brief) => (!t || ['studio', 'workshop', 'consumer-product', 'retail'].includes(t)) && HANDMADE_WORDS.test(String(brief || '')) ? 'handmade' : TRADE_FIT[t] || '';
const tradeArg = opt('trade');
let trade = '';
if (typeof tradeArg === 'string') {
  const w = tradeArg.toLowerCase().trim();
  trade = TRADES.includes(w) ? w : (TRADE_WORDS.find(([re]) => re.test(w)) || [])[1] || '';
  if (!trade) { console.error(`start: --trade "${tradeArg}" names no trade; one of ${TRADES.join(', ')}`); process.exit(2); }
} else if (tradeArg === true) { console.error(`start: --trade needs a trade: ${TRADES.join(', ')}`); process.exit(2); }
// a place's ground (backgrounds.md, --g-main): light (0.80 or more), saturation 0.12 or less
const rgb01 = h => [1, 3, 5].map(i => parseInt(color.hex(h).slice(i, i + 2), 16) / 255);
const placeGround = p => { const c = rgb01(p.bg); return !color.isDark(p.bg) && color.lab(p.bg)[0] >= 0.8 && Math.max(...c) - Math.min(...c) <= 0.12; };
// plain words for a colour, for the one sentence on plan line 2 (why the palette fits the trade)
function hueWord(c) {
  const [L, C, h] = color.lch(c);
  if (C < 0.03) return L > 0.9 ? 'white' : L < 0.3 ? 'near-black' : 'grey';
  const name = h < 20 || h >= 345 ? (L < 0.55 ? 'deep rose' : 'pink') : h < 40 ? (L < 0.45 ? 'oxblood' : 'red') : h < 70 ? (L < 0.55 ? 'brown' : 'orange')
    : h < 95 ? (L < 0.6 ? 'ochre' : 'gold') : h < 115 ? 'yellow' : h < 135 ? (L > 0.85 ? 'lime' : 'olive') : h < 175 ? 'green' : h < 225 ? 'teal' : h < 275 ? (L < 0.4 ? 'navy' : 'blue') : 'magenta';
  return C < 0.06 ? 'muted ' + name : name;
}
function groundWord(c) {
  const [L, C, h] = color.lch(c);
  if (color.isDark(c)) return C < 0.02 ? 'near-black' : `dark ${hueWord(c).replace(/^muted /, '')}`;
  if (L > 0.985 && C < 0.006) return 'white';
  const warm = C > 0.004 && h > 30 && h < 115, cool = C > 0.004 && h > 180 && h < 280;
  return `${warm ? 'warm ' : cool ? 'cool ' : ''}${L > 0.95 ? 'off-white' : L > 0.88 ? 'stone' : 'putty'}`;
}

// Choose a neutral secondary ink for both reading grounds, aiming for 8.5:1.
function readableMuted(grounds, supplied) {
  if (supplied && grounds.every(g => color.contrast(supplied,g) >= 7 && color.contrast(supplied,g) <= 10)) return supplied;
  let best = '#555555', penalty = Infinity;
  for (let i = 0; i <= 255; i++) {
    const grey = '#' + i.toString(16).padStart(2, '0').repeat(3);
    const ratios = grounds.map(g => color.contrast(grey, g));
    const low = Math.min(...ratios), high = Math.max(...ratios);
    const distance = 100 * Math.max(0, 7 - low, high - 10) + Math.abs((low + high) / 2 - 8.5);
    if (distance < penalty) { penalty = distance; best = grey; }
  }
  return best;
}
function buttonInk(accent, ...cands) { return color.readable(accent, ...cands); }

// Preserve the lightness and a trace of the hue on coloured grounds.
function readingInk(c) {
  const [l, chroma, hue] = color.lch(c);
  return chroma <= 0.02 ? color.hex(c) : color.fromLch([l, 0.014, hue]);
}

// a panel on a dark ground (clean-6c item 4): at least this contrast against the ground, reached by mixing the ink in a
// little at a time while the ink keeps 7:1 on the panel
const PANEL_DARK = 1.3;
// (a mid-dark ground whose ink would drop under 7:1 on a lighter panel takes a deeper one: r23 teal-on-paper's #404b4c)
function stepOff(ground, ink, min) {
  let s = color.hex(color.mix(ground, ink, 0.07));
  for (let t = 0.09; t <= 0.4 && color.contrast(s, ground) < min; t += 0.02) {
    const next = color.hex(color.mix(ground, ink, t));
    if (color.contrast(next, ink) < 7) break;
    s = next;
  }
  if (color.contrast(s, ground) >= min) return s;
  for (let t = 0.1; t <= 0.6; t += 0.02) { const deeper = color.hex(color.mix(ground, '#000000', t)); if (color.contrast(deeper, ground) >= min) return deeper; }
  return s;
}
function tokens(p, adjustSurface = true) {
  const bg = color.hex(p.bg), ink = readingInk(p.ink);
  const supplied = color.hex(p.surface || color.mix(bg, ink, 0.05));
  const distance = Math.abs(color.lab(supplied)[0] - color.lab(bg)[0]);
  // the tint ground must read as a second ground: OKLab lightness is steep near black, so a 6% step from #000000 is
  // #010101, the ground itself (r11 Lumen: candy-on-black's tint #010101 on #000000). Below 1.08:1 against the ground
  // it is derived again, stepping on until it reads
  // A panel on a dark ground is a clear step off it, 1.3:1 at least (clean-6c item 4; r23 Tracewell: the slate ground
  // #262f33 and its shade #333b3f stood 1.2:1 apart, "grey on grey, drab and low in contrast", critic 8; the dark
  // palettes' own tints 1.08 to 1.16:1)
  // (a neutral dark ground: a strong colour field, cobalt-field, reads its tint by hue as well and keeps 1.08)
  const neutralDark = (c) => color.isDark(c) && color.chroma(c) < 0.08;
  const SEEN = neutralDark(bg) ? PANEL_DARK : 1.08;
  const derived = adjustSurface && (distance < 0.04 || distance > 0.09 || color.contrast(supplied, bg) < SEEN);
  let surface = derived ? color.lighten(bg, color.isDark(bg) ? 0.06 : -0.06) : supplied;
  for (let d = 0.08; derived && color.contrast(surface, bg) < SEEN && d <= 0.3; d += 0.02) surface = color.lighten(bg, color.isDark(bg) ? d : -d);
  // (the ink keeps 7:1 on a dark ground's panel: where the step would cost it, the furthest step that keeps it, else the
  // palette's own tint; a dim ink as navy-pink's #c9bdc0)
  if (derived && neutralDark(bg) && color.contrast(surface, ink) < 7) {
    let keep = null;
    for (let d = 0.02; d <= 0.3; d += 0.01) { const s = color.lighten(bg, d); if (color.contrast(s, ink) < 7) break; keep = s; }
    surface = keep && color.contrast(keep, bg) >= 1.08 ? keep : supplied;
  }
  const muted = readableMuted([bg, surface], p.muted && readingInk(p.muted));
  const accent = color.hex(p.accent || ink);
  const preferred = readingInk(p.accentInk || bg);
  const accentInk = color.contrast(accent, preferred) >= 4.5 ? preferred : buttonInk(accent, '#ffffff', '#111111');
  // the one inverse band: a dark field of the palette when there is one, else the ink. On a calm page a near-neutral one
  // (clean-8a item 1, lib/calm-colour.mjs; r24 Feld: oxblood-grey's field #7d0c14 made ink and paper six crimson frames):
  // a field in a colour is the brand colour as a ground, which stands on one section at most, so the ink takes its place
  const dark = color.isDark(bg);
  const calmField = c => !calmTemper(temper) || !colouredGround(c);
  const field = (p.fields || []).map(f => f.bg).find(c => (dark ? !color.isDark(c) : color.lab(c)[0] < 0.4) && calmField(c));
  const invBg = color.hex(field || (calmField(ink) ? ink : color.adjust(ink, { c: 0.3 })));
  const neutralGround = readingInk(bg);
  const inverseTint = color.mix(invBg, neutralGround, 0.07);
  const invInk = [invBg, inverseTint].every(g => color.contrast(g, neutralGround) >= 7) ? neutralGround : color.readable(invBg, '#ffffff', '#111111');
  const tint = color.mix(invBg, invInk, 0.07);
  // (the opposite ground's shade, the panel on a dark band: a clear step off it, its ink still 7:1 on it)
  const invSurface = neutralDark(invBg) ? stepOff(invBg, invInk, PANEL_DARK) : color.contrast(tint, invInk) >= 7 ? tint : color.lighten(invBg, color.isDark(invInk) ? 0.04 : -0.04);
  const invMuted = readableMuted([invBg, invSurface]);
  const invAccent = color.contrast(accent, invBg) >= 3 && (color.chroma(invBg) < 0.03 || color.hueDistance(accent, invBg) > 20) ? accent : invInk;
  const inverseLabel = readingInk(invBg);
  const invAccentInk = invAccent === accent ? accentInk : buttonInk(invAccent, inverseLabel, '#ffffff', '#111111');
  // buttons and links: the accent when it stands out from the ground, else the ink
  const action = opt('action-colour') !== 'ink' && color.contrast(accent, bg) >= 3 ? accent : ink;
  const actionInk = action === accent ? accentInk : buttonInk(action, neutralGround, '#ffffff', '#111111');
  const invAction = opt('action-colour') !== 'ink' && color.contrast(invAccent, invBg) >= 3 ? invAccent : invInk;
  const invActionInk = invAction === invAccent ? invAccentInk : buttonInk(invAction, inverseLabel, '#ffffff', '#111111');
  const headingInk = expressive && p.headingInk && [bg, surface].every(g => color.contrast(p.headingInk, g) >= 3) ? p.headingInk : null;
  return { bg, surface, derived, ink, headingInk, muted, accent, accentInk, action, actionInk, invBg, invSurface, invInk, invMuted, invAccent, invAccentInk, invAction, invActionInk };
}

// ---------------------------------------------------------------- type
const PAGES = ['tech', 'software', 'gaming', 'product', 'service', 'place'];
const ALIAS = { other: 'service', 'technical-product': 'tech', technical: 'tech', hardware: 'tech', device: 'tech',
  event:'service', 'consumer-app':'software', leisure:'product', 'food-brand':'product', 'drink-brand':'product', app: 'software', tool: 'software', devtool: 'software', food: 'place', ai: 'software', dev: 'software', developer: 'software', fintech: 'software', saas: 'software',
  game: 'gaming', games: 'gaming', brand: 'product', shop: 'product', studio: 'service', firm: 'service' };
const TECH = new Set(['tech', 'software', 'gaming']);
const pageArg = opt('page', opt('kind', undefined));
let page = typeof pageArg === 'string' ? pageArg.toLowerCase() : '';
page = ALIAS[page] || page;
if (!page && trade) page = TRADE_PAGE[trade];   // --trade alone names the kind
if (page && !PAGES.includes(page)) { console.error(`start: --page must be one of ${PAGES.join(', ')} (got "${pageArg}")`); process.exit(2); }
if ((cmd === 'deal' || cmd === 'plan') && !page) {
  console.error(`start: deal needs --page <${PAGES.join('|')}> (or --trade <trade>): the kind decides which faces are dealt, the display weight and the mono.\n  Tech (software, apps, AI, fintech) = software; technical product (hardware) = tech; add --axis for a word or editorial hero.\n  node scripts/start.mjs deal --page <kind> --trade <trade> [--axis] --history .taste-skill/history.json`);
  process.exit(2);
}
let placePage = page === 'place';
let techPage = TECH.has(page);
const setPage = p => { page = p; placePage = p === 'place'; techPage = TECH.has(p); };

// ---------------------------------------------------------------- temper (references/expressive.md)
// quiet keeps every rule as it is; lively and loud are the expressive pages. Decided in this order: the client's own
// words for a quiet look win; then loud or lively words in the brief (--brief "<the brief's own words>"); then the kind;
// then supplied art with a strong style moves it one step toward loud. --temper sets it outright.
const TEMPERS = ['quiet', 'lively', 'loud'];
const TEMPER_WORDS = {
  quiet: /\b(calm|serious|premium|clinical|financial|legal|minimal(?:ist)?|trusted|enterprise|regulated|sober|understated)\b/i,
  loud: /\b(loud|punk|metal|retro|arcade|pixel(?:[- ]?art)?|pixels|8[- ]?bit|16[- ]?bit|horror|chiptune|comedy)\b/i,
  lively: /\b(fun|playful|weird|cute|cos[yz]|mascot|character|kids?|toys?|snacks?|candy|drinks?|soda|music|festival|merch|silly|cartoon)\b/i,
};
const ART_STYLE = /\b(pixel|sprites?|hand[- ]?drawn|painted|drawn|cartoon|illustrated)\b/i;
// the brief names artwork of the client's own (for --has art): files the client supplied (art, artwork, key art,
// illustrations, paintings, sprites) with a word that says they are in hand (supplies, provided, attached, their own,
// we have ...), or a file kind that is always the client's (key art, box art, a sprite sheet). A style the brief names
// (pixel art, line art, an art style) is how the page may look, never art in hand (r10 Moss: "pixel-art" in the brief
// was counted as client art)
const ART_STYLE_NAMED = /\b(?:pixel|line|ascii|vector|voxel|low[- ]?poly|flat|digital|clip|concept|8[- ]?bit|16[- ]?bit|hand[- ]?drawn|hand[- ]?painted|painted|cartoon|comic|retro|isometric)[- ]?(?:art(?:work)?|style|illustrations?|look|graphics)\b|\bart[- ](?:style|direction|deco|nouveau)\b|\b(?:in|with) (?:a|an|the) [\w -]{0,24}style\b/gi;
const ART_NOUN = String.raw`(?:art(?:work)?s?|illustrations?|drawings?|paintings?|sprites?|comics?|sketch(?:es|book)?|renders?)`;
const ART_SUPPLIED = new RegExp(String.raw`\b(?:key|box|cover)[- ]art\b|\bsprite[- ]?sheets?\b|\b(?:suppl(?:y|ies|ied)|provid(?:e|es|ed)|attach(?:ed|es)?|includ(?:e|es|ed)|sends?|sent|deliver(?:s|ed)?|shar(?:e|es|ed)|hands? over|handed over|we have|they have|has|have|their|its own|our|own|existing|client'?s?|commissioned)\b[^.;]{0,40}\b${ART_NOUN}\b|\b${ART_NOUN}\b[^.;]{0,30}\b(?:supplied|provided|attached|included|in hand|from the client|by the client|we have|they have|files?)\b`, 'i');
const artSupplied = words => ART_SUPPLIED.test(String(words || '').replace(ART_STYLE_NAMED, ' '));
// the brief names photographs of the client's own, in hand (our photos, photographs supplied, the shoot we have, each
// piece photographed): wanting pictures ("customers should see the pieces") is no photograph
const PHOTO_NOUN = String.raw`(?:photo(?:graph)?s|photography|pictures|images|imagery|photo[- ]?shoots?|lookbook)`;
const PHOTO_SUPPLIED = new RegExp(String.raw`\b(?:suppl(?:y|ies|ied)|provid(?:e|es|ed)|attach(?:ed|es)?|includ(?:e|es|ed)|sends?|sent|deliver(?:s|ed)?|shar(?:e|es|ed)|hands? over|handed over|we have|we've got|they have|their|its own|our|own|existing|client'?s?|commissioned)\b[^.;]{0,40}\b${PHOTO_NOUN}\b|\b${PHOTO_NOUN}\b[^.;]{0,30}\b(?:supplied|provided|attached|included|in hand|from the client|by the client|we have|they have|files?)\b|\b(?:are|were|is|was|been|each|all|every)\b[^.;]{0,30}\bphotographed\b`, 'i');
const photosSupplied = words => PHOTO_SUPPLIED.test(String(words || ''));
const briefWords = typeof opt('brief') === 'string' ? opt('brief') : '';

// The pairs of assets/craft/pairs a section's subject (its "shows" words) and family point to, at most two: the first
// pattern that matches names the kind. A photograph the page does not have yet takes the drawn stand-in; a split of a
// heading and a small card takes the recomposed section.
const PAIRS = [
  [/\b(isometric|exploded|blocks?|racks?|warehouse|stack)\b/i, 'iso-object'],
  [/\b(callouts?|parts|specifications?|specs|anatomy|annotated|close details?|ports?)\b/i, 'callout'],
  [/\b(game|level|quest|knight|world map)\b/i, 'game-hero'],
  [/\b(mascot|character|creature)\b/i, 'mascot'],
  [/\b(camera|device|hardware|object|drawing|illustration|gadget|sensor)\b/i, 'camera'],
  [/\b(phone|app screen|mobile|ios|android|lock screen)\b/i, 'phone-app'],
  [/\b(floor ?plan|room plan|blueprint|diagram|schematic|wiring)\b/i, 'floor-plan'],
  [/\b(map|route|trail|directions|getting here|area)\b/i, 'route-map'],
  [/\b(window|dashboard|console|inbox|editor|board|workspace|product view|interface|ui|app view|screens?)\b/i, 'product-window'],
  [/\b(charts?|graphs?|timeline|meter|trend|figures?|ranges?|scale|comparison|streaks?|readings?|data|numbers)\b/i, 'data-picture'],
  [/\b(pricing|prices?|plans|tiers?|preorder|pre-order)\b/i, 'pricing'],
  [/\b(quotes?|testimonials?|reviews?)\b/i, 'quote'],
  [/\b(logos?|customers?|clients?|proof|press|partners?)\b/i, 'proof-row'],
  [/\b(features?|cards?|benefits|capabilities)\b/i, 'feature-grid'],
  [/\bicons?\b/i, 'icons'],
  [/\b(buns?|bread|cakes?|pastr\w*|dish(es)?|food|plates?|bak\w+|croissants?|pizza|menu)\b/i, 'bun'],
  [/\b(shop ?front|storefront|faÃ§ade|facade|interior|shop|cafÃ©|cafe|bar|restaurant|counter|walls?|rooms?|hallway|kitchen|ceiling)\b/i, 'shop-front'],
  [/\b(harbou?r|quay|port|ship|landscape|street|scene|coast|town|city|place|site)\b/i, 'quay'],
  [/\b(statement|headline|closing line|type|words?)\b/i, 'type-hero'],
  [/\b(product|tool|kit|box)\b/i, 'camera'],
];
function pairsFor(subject, family, assets) {
  const s = String(subject || '');
  if (!s || /^nothing\.?$/i.test(s)) return [];
  const out = [];
  if (/\b(photo(graph)?s?|pictures? of|portraits?)\b/i.test(s) && !assets.has('photo')) out.push('photo-stand-in');
  const hit = PAIRS.find(([re]) => re.test(s));
  if (hit && !out.includes(hit[1])) out.push(hit[1]);
  if (family === 'split' && out.length < 2) out.push('section');
  return out.slice(0, 2);
}
// the drawing guides for a picture alone (the close row's picture): the first pair of PAIRS that is no layout
function drawPairs(subject, assets, layoutPairs) {
  const s = String(subject || ''), out = [];
  if (/\b(photo(graph)?s?|pictures? of|portraits?)\b/i.test(s) && !assets.has('photo')) out.push('photo-stand-in');
  const hit = PAIRS.find(([re, id]) => !layoutPairs.includes(id) && re.test(s));
  if (hit && !out.includes(hit[1])) out.push(hit[1]);
  return out.slice(0, 2);
}
function decideTemper({ kind, words = '', has = '', forced } = {}) {
  if (forced !== undefined) return { temper: forced, why: 'set with --temper' };
  const cues = mascotRequest(words) === false ? words.replace(/\bmascots?\b/gi, '') : words;
  const hit = k => (cues.match(TEMPER_WORDS[k]) || [])[0];
  if (hit('quiet')) return { temper: 'quiet', why: `"${hit('quiet').toLowerCase()}" in the brief: the client's words win` };
  // a place or a service is quiet whatever its words: only --temper makes one expressive
  if (kind==='software' && (['fintech','devtool'].includes(trade) || /\b(?:medical|finance|banking|business|b2b|payroll|invoicing|employees?|developer tools?|for (?:[\w-]+ ){0,3}(?:teams|staff)|health app)\b/i.test(words))) return {temper:'quiet',why:'business, developer, finance or health software'};
  if (pageArg==='event' || kind !== 'place' && /\b(?:ticketed event|conference|festival|concert|event page|event website)\b/i.test(words)) return { temper:'lively', why:'an event' };
  if (['place', 'service'].includes(kind) && !/\b(?:mascot|character)\b/i.test(cues)) return { temper: 'quiet', why: `a ${kind} page` };
  let t = 'quiet', why = `a ${kind} page`;
  if (hit('loud')) { t = 'loud'; why = `"${hit('loud').toLowerCase()}" in the brief`; }
  else if (hit('lively')) { t = 'lively'; why = `"${hit('lively').toLowerCase()}" in the brief`; }
  else if (kind === 'software' && /\b(?:iphone|android|habits?|fitness|food|travel|games?|children|hobbies|hobby|character)\b/i.test(words)) { t = 'lively'; why = 'an app for personal use'; }
  else if (kind === 'gaming') {
    if (/\b(strategy|simulation|management|4x|wargame)\b/i.test(words)) why = 'a strategy or simulation game with a sober brief';
    else { t = 'lively'; why = 'a game'; }
  } else if (kind === 'software' && (['app','consumer-app'].includes(pageArg) || /\b(?:consumer|mobile|personal|walking|travel|notebook|fitness|consumer mobile) app\b/i.test(words)) && !/\b(?:finance|health|medical|business|developer|banking)\b/i.test(words)) { t = 'lively'; why = 'a consumer app'; }
  else if (kind === 'product' && (['leisure','food-brand','drink-brand'].includes(pageArg) || /\b(?:food|leisure|children|childrenâ€™s|children's|juice|coffee|tea|beverage|bread|spice|ice cream)\b/i.test(words))) { t='lively'; why='a food, childrenâ€™s or leisure product'; }
  else if (kind === 'software' && /\b(streaks?|points|badges|habits?|levels?|xp|game)\b/i.test(words)) { t = 'lively'; why = 'an app with a game mechanic'; }
  else if (kind === 'product' && /\b(drinks?|soda|snacks?|toys?|apparel|sneakers?|music gear|synth|candy|chocolate|beer|cider)\b/i.test(words)) { t = 'lively'; why = 'a drink, snack, toy, apparel or music brand'; }
  const art = String(has).split(',').map(s => s.trim()).includes('art') && artSupplied(words) && ART_STYLE.test(words);
  if (art && t !== 'loud' && (t === 'lively' || kind === 'gaming')) { t = t === 'quiet' ? 'lively' : 'loud'; why += `, supplied ${(words.match(ART_STYLE) || [])[0].toLowerCase()} art`; }
  return { temper: t, why };
}
const temperArg = opt('temper');
if (temperArg !== undefined && !TEMPERS.includes(temperArg)) { console.error(`start: --temper needs ${TEMPERS.join(', ')}`); process.exit(2); }
const { temper, why: temperWhy } = page ? decideTemper({ kind: page, words: briefWords, has: opt('has', ''), forced: temperArg }) : { temper: 'quiet', why: '' };
const expressive = temper !== 'quiet';
const isExpressiveType = t => t.temper === 'expressive';

// the finish gate (scripts/gate.mjs) holds a build open from a deal until its checks pass. Only a deal arms it (a
// css or brand run restyles a page that may be finished): a folder with an open build keeps it, a folder one or two below
// an open build joins that one, any other gets a new one. The page is left to gate.mjs to find in this folder (or one
// below); gate.mjs --start names it.
if (cmd === 'deal' || cmd === 'plan') {
  try {
    const read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^ï»¿/, '')); } catch { return null; } };
    // an open build here, or one or two folders up (gate.mjs --start run in the session's folder, the site in site/ or
    // site/web/ of it): the nearest one is kept, so the folder never holds a second build that its PASS would not close
    const open = d => { const b = read(path.join(d, '.taste-skill', 'build.json')), g = read(path.join(d, '.taste-skill', 'gate.json'));
      return (b && typeof b === 'object' && typeof b.start === 'string') || (g && typeof g.start === 'string' && /^(active|fail|error)$/.test(g.status || '')); };
    const here = path.resolve('.'), up = [here, path.dirname(here), path.dirname(path.dirname(here))].filter((d, i, a) => a.indexOf(d) === i);
    const home = up.find(open) || here;
    const dot = path.join(home, '.taste-skill'), marker = path.join(dot, 'build.json');
    const m = read(marker);
    if (home !== here) console.error(`start: the finish gate is already armed in ${home}; this deal joins that build`);
    if (m && typeof m === 'object' && typeof m.start === 'string') {
      let changed = false;
      if (!m.kind && page) { m.kind = page; changed = true; }
      // a build joined from below whose page is not there yet names this folder as its page (gate.mjs reads a folder as
      // its index.html), so the gate finds a page two folders down too
      if (home !== here && !m.url && !(typeof m.page === 'string' && m.page && fs.existsSync(path.resolve(home, m.page)))) { m.page = path.relative(home, here).split(path.sep).join('/'); changed = true; }
      if (changed) writeJson(marker, m, 1, { roots: [home] });   // checked from the build folder: never through a link
    } else if (home === here) {
      // the marker arms the gate; it names no code (the hook runs the gate from the skill's own folder)
      writeJson(marker, { page: null, dir: process.cwd(), kind: page || null, start: new Date().toISOString(), by: 'start.mjs' });
      console.error(`start: the finish gate is armed in ${process.cwd()}; run start.mjs from the project folder (the one that holds the page)`);
    }
  } catch { /* the gate is optional: never stop a deal over it */ }
}
const GROUPS = { serif: 'a serif', plain: 'a plain sans', soft: 'a soft sans' };
// sans by default on every page (9 Dec, the owner: "serif is not used that often"); a serif only when the client asks
// for one (--serif: a classic or editorial look, or a serif logo), never dealt for character or by trade
const SERIF_OK = !!opt('serif');
const PLACE_GROUP = { bakery: 'plain', hotel: 'plain', restaurant: 'plain', wedding: 'plain', retail: 'plain', workshop: 'plain',
  studio: 'plain', clinic: 'plain', law: 'plain', agency: 'plain', wellness: 'soft', cafe: 'soft' };

const allTypes = lib('type.json');
function suits(t, p) {
  if (!p) return Object.values(t.kinds || {}).some(n => n > 0) || !!t.place;
  if (p === 'place') return !!t.place;
  return (t.kinds || {})[p] > 0;
}
// a one-weight expressive face (Anton, Lilita One, Press Start 2P) or a heavy one keeps its own designed weight
const weightOf = t => t.display.fixedWeight || (techPage ? t.display.tech : 400);
const kindWeight = (t, p) => p === 'place' ? 1 : ((t.kinds || {})[p] || 1);
// the kind a pairing is first meant for (when a caller leaves --page out of css or brand)
const inferPage = t => (t.place && !Object.values(t.kinds || {}).some(n => n > 0)) ? 'place'
  : PAGES.filter(p => p !== 'place').sort((a, b) => ((t.kinds || {})[b] || 0) - ((t.kinds || {})[a] || 0))[0];
// a Google mono when a face has none of its own (tech pages, or --mono)
const DEFAULT_MONO = { family: 'JetBrains Mono', w: [400, 500] };
const monoOf = t => (!placePage && !opt('no-mono') && (techPage || opt('mono'))) ? (t.mono || DEFAULT_MONO) : null;

// the Google Fonts CSS2 link: one request, the exact axes, display=swap
const axisVal = r => (r[0] === r[1] ? String(r[0]) : r[0] + '..' + r[1]);
const isLower = x => x[0] === x[0].toLowerCase();
const axisOrder = (a, b) => (isLower(a) !== isLower(b) ? (isLower(a) ? -1 : 1) : (a < b ? -1 : a > b ? 1 : 0));
function fontLink(t) {
  const letters = !placePage && t.display.letters;
  const fam = new Map();
  const add = (f, isDisplay) => {
    if (!f) return;
    const e = fam.get(f.family) || { axes: {}, statics: new Set(), variable: false };
    fam.set(f.family, e);
    if (f.w) {
      e.variable = true;
      // the letters moment lifts the weight by 200 on a face with a weight axis: load 700 for it
      const w = isDisplay && letters === 'wght' ? [f.w[0], 700] : f.w;
      const put = (k, r) => { const c = e.axes[k]; e.axes[k] = c ? [Math.min(c[0], r[0]), Math.max(c[1], r[1])] : r; };
      put('wght', w);
      for (const k of ['wdth', 'opsz', 'SOFT', 'WONK']) if (f[k]) put(k, f[k]);
    } else if (f.s && f.s.length) f.s.forEach(x => e.statics.add(x));
    // a static face dealt at its own weight loads that weight too
    if (isDisplay && !f.w && f.s && f.fixedWeight) e.statics.add(f.fixedWeight);
  };
  add(t.display, true); add(t.text, false);
  add(monoOf(t), false);
  const parts = [];
  for (const [name, e] of fam) {
    const nm = name.replace(/ /g, '+');
    if (e.variable) {
      const keys = Object.keys(e.axes).sort(axisOrder);
      parts.push(`${nm}:${keys.join(',')}@${keys.map(k => axisVal(e.axes[k])).join(',')}`);
    } else if (e.statics.size) parts.push(`${nm}:wght@${[...e.statics].sort().join(';')}`);
    else parts.push(nm);
  }
  return 'https://fonts.googleapis.com/css2?' + parts.map(p => 'family=' + p).join('&') + '&display=swap';
}

// the fallback while the face loads, by its class: a pixel or mono face falls back to a monospace, a hand face to
// cursive, a slab or blackletter face to a serif
const FALLBACK = { pixel: 'ui-monospace, monospace', 'mono-voice': 'ui-monospace, monospace', hand: 'cursive, system-ui, sans-serif',
  slab: 'Georgia, serif', blackletter: 'Georgia, serif', serif: 'Georgia, serif' };
const stack = (f, cls) => `"${f.family}", ${FALLBACK[cls] || 'system-ui, sans-serif'}`;
function typeVars(t) {
  // tracking: 0 or tighter, except a face drawn for capitals or on a pixel grid (up to +0.06em, study section 4)
  const open = t.display.caps || t.class === 'pixel';
  const clamp = v => Math.max(expressive ? -0.045 : -0.02, Math.min(open ? 0.06 : 0, v));
  const w = t.display.fixedWeight || Math.max(400, Math.min(techPage ? 500 : 400, weightOf(t) || 400));
  return {
    w, tr: clamp(t.display.tracking), trXl: clamp(t.display.trackingXl ?? t.display.tracking),
    caps: !!t.display.caps, grid: t.display.grid || 0, expressive: isExpressiveType(t), cls: t.class,
    stretch: placePage ? '100%' : (t.display.stretch || '100%'), axes: t.display.axes || '',
    scale: placePage ? 1 : (t.display.scale || 1),
    display: stack(t.display, t.class), text: stack(t.text, 'plain'),
    mono: monoOf(t) ? `"${monoOf(t).family}", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace` : '',
    link: fontLink(t),
  };
}
const FONT_TAGS = link => `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${link}" rel="stylesheet">`;

function block(tk, ty, radius, materials = []) {
  const lines = [
    `  --font-display: ${ty.display};`,
    `  --font-text: ${ty.text};`,
    ...(ty.mono ? [`  --font-mono: ${ty.mono};`] : []),
    `  --display-weight: ${ty.w};`,
    `  --display-tracking: ${ty.tr}em;`,
    ...(placePage ? [] : [`  --display-tracking-xl: ${ty.trXl}em;`]),
    ...(ty.stretch !== '100%' ? [`  --display-stretch: ${ty.stretch};`] : []),
    ...(ty.axes ? [`  --display-axes: ${ty.axes};`] : []),
    ...(ty.scale !== 1 ? [`  --ly-scale: ${ty.scale};`] : []),
    // an expressive face (assets/expressive/expressive.css reads these): capitals on h1 and h2, sizes on its pixel grid
    ...(ty.expressive ? [`  --display-class: ${ty.cls};`] : []),
    ...(ty.caps ? ['  --display-case: uppercase;'] : []),
    ...(ty.grid ? [`  --display-grid: ${ty.grid}px;`] : []),
  ];
  return `${FONT_TAGS(ty.link)}
<link rel="stylesheet" href="assets/system.css">
<link rel="stylesheet" href="assets/ui/cards.css">
<link rel="stylesheet" href="assets/motion/motion.css">
<link rel="stylesheet" href="assets/backgrounds/backgrounds.css">
<link rel="stylesheet" href="assets/layout/layout.css">
<link rel="stylesheet" href="assets/icons/icon.css">${materials.map(file => `\n<link rel="stylesheet" href="${file}">`).join('')}${ty.expressive ? '\n<link rel="stylesheet" href="assets/expressive/expressive.css">' : ''}
<!-- <html lang="en" data-radius="${radius}" data-action="${opt('action-colour') === 'ink' ? 'ink' : 'accent'}"${ty.expressive ? ` data-temper="${temper === 'quiet' ? 'lively' : temper}"` : ''}>; keep this <style> after the links: layout.css resets --ly-scale -->
<style>
:root {
  --p-bg: ${tk.bg}; --p-surface: ${tk.surface}; --p-ink: ${tk.ink}; --p-muted: ${tk.muted};${tk.headingInk ? ` --p-heading-ink: ${tk.headingInk};` : ''}
  --p-accent: ${tk.accent}; --p-accent-ink: ${tk.accentInk}; --p-action: ${tk.action}; --p-action-ink: ${tk.actionInk};
  --p-inv-bg: ${tk.invBg}; --p-inv-surface: ${tk.invSurface}; --p-inv-ink: ${tk.invInk}; --p-inv-muted: ${tk.invMuted};
  --p-inv-accent: ${tk.invAccent}; --p-inv-accent-ink: ${tk.invAccentInk}; --p-inv-action: ${tk.invAction}; --p-inv-action-ink: ${tk.invActionInk};
${lines.join('\n')}
}
</style>`;
}

// ---------------------------------------------------------------- dealing
function wpick(items, wf) {
  const tot = items.reduce((n, x) => n + wf(x), 0);
  let r = frameRand() * tot;
  for (const x of items) { r -= wf(x); if (r <= 0) return x; }
  return items[items.length - 1];
}
// a face whose cues (pixel, arcade, cosy ...) are in the brief's words comes up first on an expressive page
// (both spellings: cosy and cozy, colour and color, grey and gray; r14 Saltmarsh: "cozy" missed the cosy cue, fix-31.
// The cosy stem takes cosy, cozy, cosier, coziness, never cosmic, cost or costume)
const spelled = c => String(c).replace(/^co[sz]y?$/i, 'co[sz](?:y|i)').replace(/colou?r/i, 'colou?r').replace(/gr[ae]y/i, 'gr[ae]y').replace(/harbou?r/i, 'harbou?r');
const cueWeight = t => (t.cues || []).some(c => new RegExp('\\b' + spelled(c), 'i').test(briefWords)) ? 30 : 1;
const temperWeight = t => !t.tempers || t.tempers.includes(temper) ? 1 : 0.2;
// a face with character for a hero whose name or headline is the picture (its entry's "face": "character": the
// wordmarks, the masthead, the giant type, the title page): a serif or a slab, a wide or a condensed face. Never a plain
// grotesque or a neutral sans (a poster-sized name in one reads as a default), never a playful face (serious type)
const CHARACTER_CLASSES = SERIF_OK ? ['serif', 'wide', 'condensed', 'grotesk-soft'] : ['wide', 'condensed', 'grotesk-soft'];
const hasCharacter = t => CHARACTER_CLASSES.includes(t.class) && !(t.moods || []).includes('playful');
function dealTypes(h, { axis = false, character = false } = {}) {
  // a quiet page never sees an expressive face; a lively or loud one is dealt two of them and one plain pairing as the exit
  const fits = t => (!axis || t.display.letters || isExpressiveType(t)) && (expressive || !isExpressiveType(t));
  let pool = allTypes.filter(t => suits(t, page) && fits(t) && (SERIF_OK || !['serif', 'slab'].includes(t.class)));
  if (SERIF_OK) { const ser = pool.filter(t => t.class === 'serif'); if (ser.length) pool = [...ser, ...pool.filter(t => t.class !== 'serif')]; }
  // a type-led hero: the kind's faces with character, else (software has none) those of the other kinds the page's
  // temper allows; sans faces with character (a serif only with --serif)
  if (character) {
    // (on a lively or loud page its expressive faces are its character, never a rounded or playful one: a pixel game's
    // masthead in its pixel face; fix-27 retired the poster and slab faces that stood here before)
    const own = pool.filter(t => hasCharacter(t) || (expressive && isExpressiveType(t) && !['rounded', 'soft'].includes(t.class) && !(t.moods || []).includes('playful')));
    pool = own.length ? own : allTypes.filter(t => hasCharacter(t) && fits(t) && (SERIF_OK || !['serif', 'slab'].includes(t.class)) && Object.values(t.kinds || {}).some(n => n > 0));
  }
  const recent = recentIds('types');
  const fresh = pool.filter(t => !recent.includes(t.id));
  if (fresh.length >= 3) pool = fresh;
  const used = (h.types || []).slice(-3), dealt = (h.dealt || []).slice(-3);
  const out = [];
  // The first suggestion becomes the project choice. Keep any eligible fresh face ahead
  // of repeat alternatives when fewer than three fresh faces remain.
  const choices = () => {
    if (!fresh.length || !out.length || !recent.includes(out[0].id)) return out;
    const first = out.find(t => !recent.includes(t.id)) || fresh[0];
    return [first, ...out.filter(t => t.id !== first.id)].slice(0,out.length);
  };
  if (placePage) {
    const seen = [...(h.types || []).slice(-6), ...dealt];
    // a type-led hero: three faces with character from the pool (sans unless --serif)
    if (character) {
      for (let gp = pool.slice(), i = 0; i < 3 && gp.length; i++) {
        const gf = gp.filter(t => !seen.includes(t.id));
        const pick = wpick(gf.length ? gf : gp, () => 1);
        out.push(pick); gp = gp.filter(t => t.id !== pick.id);
      }
      return choices();
    }
    // the trade's group first (sections.md section 4, Look): a plain sans for most trades (a serif only with --serif)
    // for a shop, a workshop or a studio, a soft sans for a cafe; so the first pairing is the one to take
    const first = SERIF_OK ? 'serif' : PLACE_GROUP[trade];
    for (const g of Object.keys(GROUPS).filter(g => SERIF_OK || g !== 'serif').sort((a, b) => (b === first) - (a === first))) {
      const gp = pool.filter(t => t.place === g);
      const gf = gp.filter(t => !seen.includes(t.id));
      const pick = wpick(gf.length ? gf : gp, () => 1);
      if (pick) out.push(pick);
    }
    return choices();
  }
  // the kind's weight counts cubed (3 is 27 times a 1) and a recent face is only dimmed, never removed:
  // the faces that suit the kind keep coming up, a pairing just built or dealt rests
  const recency = t => used.includes(t.id) ? 0.15 : dealt.includes(t.id) ? 0.5 : 1;
  let src = pool.slice();
  const cls = new Set();
  const want = expressive ? [true, true, false] : [null, null, null];
  // the first pairing has a display face with character more often than not (fix-37 item 2; r17: "small neutral sans
  // headlines ... no type character"): a serif with optical sizes, a slab, a wide or a condensed face, from the kind's
  // own list, else (software has none) from the other kinds'. The next two stay the kind's plain pairings, the exit.
  // (software and tech: always, fix-38 item 6; r17 and r18 Tracewell were dealt IBM Plex and Funnel, plain grotesks
  // the critic called neutral: a wide grotesk, a condensed one or a serif display there, the mono for code only)
  const CHARACTER_SHARE = { software: 0.4, tech: 0.4, gaming: 0.5 };
  if (!expressive && !character && !axis && frameRand() < (CHARACTER_SHARE[page] ?? 0.3)) {
    const own = src.filter(hasCharacter);
    const wide = own.length >= 2 ? own : allTypes.filter(t => hasCharacter(t) && !isExpressiveType(t) && fits(t) && (SERIF_OK || !['serif', 'slab'].includes(t.class)) && Object.values(t.kinds || {}).some(n => n > 0));
    const rested = wide.filter(t => !recent.includes(t.id));
    const from = rested.length >= 2 ? rested : wide;
    if (from.length) {
      const pick = wpick(from, t => (own.includes(t) ? kindWeight(t, page) ** 2 : Math.max(...Object.values(t.kinds || { x: 1 }))) * recency(t));
      out.push(pick); cls.add(pick.class); src = src.filter(t => t.id !== pick.id); want.pop();
    }
  }
  for (const wantExp of want) {
    const from = src.filter(t => wantExp === null || isExpressiveType(t) === wantExp);
    if (!from.length) continue;
    const pick = wpick(from, t => kindWeight(t, page) ** 3 * recency(t) * (cls.has(t.class) ? 0.15 : 1) * (expressive ? cueWeight(t) * temperWeight(t) : 1));
    out.push(pick); cls.add(pick.class);
    src = src.filter(t => t.id !== pick.id);
  }
  return choices();
}
const pc = n => (Math.round(n * 1000) / 10) + '%';
function describe(t, withLink) {
  const mono = monoOf(t) ? ` + ${monoOf(t).family}` : '';
  const fams = t.display.family === t.text.family ? t.display.family : `${t.display.family} / ${t.text.family}`;
  const axis = placePage ? '' : (t.display.letters ? `, axis ${t.display.letters}` : ', static');
  const tag = placePage ? GROUPS[t.place] : t.class;
  const trk = placePage ? '' : `, tracking ${pc(t.display.trackingXl ?? t.display.tracking)} at hero size`;
  const exp = isExpressiveType(t) ? `expressive${t.display.caps ? ', capitals' : ''}${t.display.grid ? `, ${t.display.grid}px grid` : ''}; ` : '';
  let s = `  ${t.id.padEnd(18)} ${fams}${mono}  (${tag}; ${exp}display ${weightOf(t) || 400}${trk}${axis}; ${t.moods.join(', ')})\n      suits: ${t.suits}${t.avoid ? `\n      avoid: ${t.avoid}` : ''}`;
  if (withLink) s += `\n      ${fontLink(t)}`;
  return s;
}

// ---------------------------------------------------------------- the layout deal (sections.md section 2)
// In testing every page of one kind had the same parts in the same order: one place hero, one close (a big
// button across the .wrap), the same visit split. So the parts a template fixes are dealt here with the
// palette and the pairing, each away from the last pages' (h.layout keeps the last ids per part). The nav, the footer
// and the close are decks (assets/parts/manifest.json, its parts-*.json fragments and the kit's close-cta sections;
// lib/parts.mjs): every entry that fits the page, evenly, so a new part is dealt the moment its entry lands.
// A plan draws them from its seed (layoutRand), so 400 seeded plans give the same 400 frames again.
let layoutRand = Math.random;
// the palette and type draws (drawFresh, wpick, the dark roll): seeded by the plan like the parts, so the same seed and
// history deal the same palette (fix-32a; it was Math.random, so one seed gave other palettes and grounds)
let frameRand = Math.random;
const PART_DECK = partsDeck();
const LISTS = {
  buttons: { software: 'solid|pill|tonal|arrow', gaming: 'solid|pill|block', tech: 'arrow|solid|block|pill', product: 'arrow|solid|block|pill',
    service: 'solid|tonal|block|arrow', place: 'block|solid|arrow' },
  mark: { place: 'dots|arc|ring|petal|leaf|stack', '*': 'wordmark|initial|arc|ring|stack|dots' },
  grounds: { software: 'blocks|blocks|contrast|calm|islands', gaming: 'islands|islands|contrast|blocks|calm', tech: 'blocks|blocks|contrast|islands|calm',
    product: 'contrast|contrast|islands|blocks|calm', service: 'calm|calm|blocks|contrast|islands', place: 'calm|calm|islands|contrast|blocks' },
};
// an expressive page deals one of the world's button families (assets/expressive/expressive.css), one a page
const EXPRESSIVE_BUTTONS = 'push|bevel|offset';   // (ribbon out: look-r13, and its deal-drift, note 10)
// section compositions (system.css, compositions; sections-library.md, Compositions), a pool per section type
const COMPS = {
  offer: 'list-tall|split-7-5|split-5-7|offset-pair',            // a menu, prices, services, repairs
  showcase: 'bleed-panel|offset-pair|three-up|mirrored|wall|story',      // the place, the work, the house, the product in use
  rooms: 'row|side|list-tall',                                           // rooms, goods, bouquets, models
  feature: 'split-7-5|split-5-7|mirrored|bleed-panel|offset-pair|three-up', // a product's or a service's point
  visit: 'split-6-6|mirrored|street-large',    // never bleed-panel: the visit comes right after a place's hero (sections-library.md)
  form: 'form-photo|form-band|close-form',
};
const KIND_COMPS = { software: ['feature', 'form'], gaming: ['showcase', 'form'], tech: ['feature', 'showcase'],
  product: ['feature', 'showcase', 'rooms'], service: ['offer', 'showcase', 'feature', 'visit', 'form'],
  place: ['visit', 'offer', 'showcase', 'feature', 'rooms', 'form'] };
const COMP_WHAT = { offer: 'the offer (menu, prices, services)', showcase: 'the showcase (the place, the work, the house, in use)',
  rooms: 'rooms or goods', feature: 'each feature section', visit: 'the visit', form: 'the booking or order form' };
// compositions sections-library.md allows once a page (2.5.3: a showcase and a feature were both dealt bleed-panel)
const ONCE_A_PAGE = ['bleed-panel', 'mirrored'];
const sectionsArg = opt('sections', 7);
let sections = Number(sectionsArg);
// the page's main action. link: a store, download or app link (Buy on Steam, the App Store, Install): a link button,
// never a form (references/kit.md step 2). With no --action, the armed gate's --primary is read: a primary that names a store,
// a download, an install, a wishlist or a sign-up is a link action, so the deal never makes it a form (r8: a Steam
// purchase was dealt close-form)
const LINK_ACTIONS = ['trial', 'visit', 'link'];
function linkLabel(label) {
  const s = String(label || '');
  if (/\b(?:newsletter|news|updates|waitlist|wait list|mailing list|demo|quote|enquir\w*|inquir\w*|contact)\b/i.test(s)) return false;
  return /\b(?:steam|app store|google play|play store|itch(?:\.io)?|epic games|gog|e-?shop|playstation store|xbox store|microsoft store|wishlist|download|install|get (?:it|the app|the game) on|sign[- ]?up|start (?:a |the |your )?free|try (?:it )?(?:for )?free|open the app|add to (?:chrome|firefox|slack)|play (?:now|free|in (?:the |your )?browser))\b/i.test(s)
    || /\bbuy(?: [\w-]+){0,5} (?:in|on|at|from) (?:the |our |a )?(?:[\w-]+ )?(?:store|shop)\b/i.test(s);
}
function armedPrimary() {
  if (typeof opt('primary') === 'string') return opt('primary');
  try {
    const g = JSON.parse(fs.readFileSync(path.join(path.dirname(String(opt('history', '.taste-skill/history.json'))), 'gate.json'), 'utf8'));
    return typeof g?.marker?.primary === 'string' ? g.marker.primary : '';
  } catch { return ''; }
}
const actionArg = opt('action');
const inferredPrimary = actionArg === undefined && ['plan', 'deal'].includes(cmd) ? armedPrimary() : '';
const action = actionArg !== undefined ? actionArg : linkLabel(inferredPrimary) ? 'link' : undefined;
// an enquiry brief deals its form the first time (clean-8c item 3; r24 Feld: "get in touch about a new project", action
// contact, was dealt no form, and --last-section form, given after, changed the inputs and dealt the whole page again):
// a contact action, or a brief that asks the visitor to get in touch, enquire or ask for a quote, with no booking and no
// order, closes on its form unless --last-section names another end. plan.json records it as an input, so the flag given
// later keeps the deal
const ENQUIRY = /\b(get in touch|enquir\w*|inquir\w*|request (?:a |an )?(?:quote|proposal|estimate|consultation)|ask (?:us )?for a (?:quote|proposal)|start a project)\b/i;
const lastSectionArg = opt('last-section');
const lastSection = lastSectionArg !== undefined ? lastSectionArg
  : ['plan', 'deal'].includes(cmd) && opt('booking') === undefined && !['booking', 'order', 'trial', 'visit'].includes(action) && (action === 'contact' || ENQUIRY.test(briefWords)) ? 'form' : undefined;
// the inputs of a plan run, as plan.json records them: every flag but the ones that name no part of the deal (the
// history file, --no-record, --redeal), the seed only when given, and the action the run resolved. --story is no input
// of the frame: a run that changes only the story keeps every other dealt part (r9 Fika: --story day-with-it dealt a new
// palette and hero form too). --architecture and --picture are the same: each changes its own line (fix-32a; r15
// Kalkwand: --architecture classic-stack dealt the whole plan again)
const NOT_INPUTS = ['history', 'no-record', 'redeal', 'json', 'seed', 'story', 'architecture', 'picture', 'verbose', 'opening'];
function planInputs() {
  const out = {}, rest = args.slice(1);
  for (let i = 0; i < rest.length; i++) {
    if (!rest[i].startsWith('--')) continue;
    const k = rest[i].slice(2), v = rest[i + 1] !== undefined && !rest[i + 1].startsWith('--') ? rest[++i] : true;
    if (!NOT_INPUTS.includes(k)) out[k] = v;
  }
  if (typeof opt('seed') === 'string') out.seed = opt('seed');
  out.action = action ?? null;
  if (lastSection !== undefined) out['last-section'] = lastSection;
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a < b ? -1 : 1));
}
const bookingSubject = opt('booking');
if (['plan', 'deal'].includes(cmd)) {
  if (sectionsArg === true || !Number.isSafeInteger(sections) || sections < 1) { console.error('start: --sections needs a positive integer'); process.exit(2); }
  if (bookingSubject !== undefined && !['stay', 'table', 'class'].includes(bookingSubject)) { console.error('start: --booking needs stay, table or class'); process.exit(2); }
  if (action !== undefined && !['booking', 'order', 'trial', 'visit', 'contact', 'link'].includes(action)) { console.error('start: --action needs booking, order, trial, visit, contact or link'); process.exit(2); }
  if (actionArg === undefined && action === 'link') console.log('start: the armed primary "' + inferredPrimary + '" is a link (store, download, install or sign-up): dealt as --action link, no form.');
  if (opt('hero') !== undefined) {
    const heroIds = (await import('./lib/hero-sig.mjs')).loadHeroes(path.join(here, '..', 'assets', 'layout')).heroes.map((h) => h.id);
    if (!heroIds.includes(opt('hero'))) { console.error('start: --hero needs one of ' + heroIds.join(', ')); process.exit(2); }
  }
}

// the ground of a chapters or two-part-promise page (references/story.md): one ground per chapter run or half,
// changing only at their boundaries, never at every section (the study's stripe-grounds)
function chapterGrounds(story, n) {
  const by = Array(n).fill('page');
  if (n < 3) return { pattern: 'chapters', bySection: by };
  const last = techPage ? 'ground-inverse' : 'ground-brand';
  if (story === 'two-part-promise') {
    const mids = n - 2, meet = mids >= 3 ? 1 : 0, a = Math.ceil((mids - meet) / 2);
    for (let i = 1 + a; i <= mids - meet; i++) by[i] = 'ground-surface';
    if (meet) by[n - 2] = last;
    by[n - 1] = last;
  } else {
    const tail = n >= 9 ? 2 : n >= 5 ? 1 : 0, run = n - 2 - tail;
    for (let i = 1; i <= run; i++) by[i] = 'ground-surface';
    for (let i = run + 1; i < n - 1; i++) by[i] = techPage ? 'ground-inverse' : 'page';
    by[n - 1] = last;
  }
  return { pattern: 'chapters', bySection: by };
}
// the story shape (library/stories.json): one that lists the kind, weighted by what the brief carries, its action and
// its material, kept off this folder's last three (references/story.md). A prompt like the idea seeds: the brief decides.
const STORY_FAVOURS = {
  carry: { steps: { 'work-path': 3 }, photos: { 'day-with-it': 2.5, 'catalogue-argued': 2 }, words: { letter: 3, 'two-part-promise': 1.5 },
    figures: { 'claim-proofs': 3, 'problem-turn': 1.5 }, list: { 'catalogue-argued': 2.5, chapters: 2.5, sequel: 1.5 } },
  action: { booking: { 'day-with-it': 3 }, visit: { 'day-with-it': 2.5, letter: 1.3 }, order: { 'catalogue-argued': 2.5 },
    trial: { 'work-path': 1.5, 'problem-turn': 1.5 }, contact: { letter: 1.5, 'work-path': 1.3 } },
  has: { ui: { 'work-path': 1.5, 'problem-turn': 1.3 }, object: { chapters: 1.5, sequel: 1.2 }, product: { chapters: 1.3 },
    setting: { 'day-with-it': 1.5 }, art: { 'day-with-it': 1.3, chapters: 1.2 }, photo: { 'day-with-it': 1.3 }, archive: { 'catalogue-argued': 1.5 } },
};
// the story letter is signed: it is dealt only when the brief names someone to sign it, a person (founded by, run by,
// "<role> <Name>", "<Name>, the founder", "I am <Name>") or a small team speaking as "we" with a named founder (r10: it
// was dealt twice for briefs that named no one, and both builders dealt again)
const NAME = "(?!(?:The|Our|Its|Their|This|That|These|A|An|My|Your|We|They|Each|Every|Some|Two|Three|Four)\\b)\\p{Lu}[\\p{Ll}'â€™-]+";
const ROLE = '(?:[Cc]o-?)?[Ff]ounders?|[Oo]wners?|[Cc]hefs?|[Hh]ead [Bb]akers?|[Bb]akers?|[Mm]akers?|[Pp]otters?|[Ww]eavers?|[Bb]rewers?|[Rr]oasters?|[Dd]irectors?|[Pp]rincipals?|[Pp]artners?|[Pp]roprietors?|[Hh]osts?|[Ll]andlady|[Ll]andlord|[Aa]rchitects?|[Dd]esigners?';
const SIGNER = [
  new RegExp(`\\b(?:founded|run|owned|started|opened|made|kept|led|baked|brewed|built|designed|written|signed)\\s+by\\s+${NAME}`, 'u'),
  new RegExp(`\\b(?:${ROLE})\\b[,:]?\\s+(?:is\\s+)?${NAME}`, 'u'),
  new RegExp(`${NAME}(?:\\s+${NAME})?,?\\s+(?:the\\s+|our\\s+|its\\s+)?(?:${ROLE})\\b`, 'u'),
  new RegExp(`\\b(?:I am|I'm|Iâ€™m|my name is)\\s+${NAME}`, 'u'),
  new RegExp(`${NAME}\\s+(?:and|&)\\s+${NAME}\\s+(?:run|own|founded|started|opened|make|bake|brew|built)\\b`, 'u'),
];
const namesSigner = words => SIGNER.some(re => re.test(String(words || '')));
// a shape whose turn needs a kind of fact (stories.json turn.needs: day-with-it walks hours) is dealt only when the brief
// gives that fact (clean-9a item 4; r25: day-with-it was the Shape of 3 of 5 notes, the lamp's included, and the plan
// dealt its day to a brief with no hour in it). facts: the fact kinds of the brief, null without a brief
const turnNeeds = (s, facts) => !facts || !s?.turn?.needs || facts.has(s.turn.needs);
function dealStory(h, { carry, action: act, assets, rand, forced, mappedCount, facts = null }) {
  const all = lib('stories.json');
  h.stories = Array.isArray(h.stories) ? h.stories : [];
  let story;
  if (forced) {
    story = all.find(s => s.id === forced);
    if (!story) throw new Error('--story needs one of ' + all.map(s => s.id).join(', '));
  } else {
    const signer = namesSigner(briefWords);
    const eligible = all.filter(s => s.kinds.includes(page) && (s.id !== 'letter' || signer) && turnNeeds(s, facts));
    const withinRows = eligible.filter(s => s.beats.filter(b => b.required).length <= mappedCount);
    const fits = withinRows.length ? withinRows : eligible;
    const recent = h.stories.slice(-Math.min(3, fits.length - 1));
    const fresh = fits.filter(s => !recent.includes(s.id));
    const pool = fresh.length ? fresh : fits;
    const weight = s => {
      let w = sections >= s.sections[0] && sections <= s.sections[1] ? 1 : 0.35;
      for (const c of carry) w *= (STORY_FAVOURS.carry[c] || {})[s.id] || 1;
      if (act) w *= (STORY_FAVOURS.action[act] || {})[s.id] || 1;
      for (const a of assets) w *= (STORY_FAVOURS.has[a] || {})[s.id] || 1;
      return w;
    };
    let ticket = rand() * pool.reduce((sum, s) => sum + weight(s), 0);
    story = pool.find(s => (ticket -= weight(s)) < 0) || pool[pool.length - 1];
  }
  h.stories = [...h.stories, story.id].slice(-8);
  return story;
}
function groundsFor(pattern, n) {
  const bySection = Array(n).fill('page');
  const middle = Math.max(1, Math.floor((n - 1) / 2));
  if (pattern === 'contrast') {
    if (n > 1) bySection[n - 1] = 'ground-surface';
    if (n > 2) bySection[middle] = 'ground-inverse';
  } else if (pattern === 'blocks') {
    for (let i = 2; i < n; i += 3) bySection[i] = 'ground-surface';
    if (n > 1) bySection[n - 1] = 'ground-inverse';
  } else if (pattern === 'islands') {
    if (n > 1) bySection[Math.max(1, Math.floor(n / 3))] = 'ground-inverse';
    if (n > 2) bySection[Math.min(n - 1, Math.ceil(n * 2 / 3))] = layoutRand() < 0.5 ? 'ground-brand' : 'ground-surface';
  } else if (n > 1) {
    bySection[middle] = layoutRand() < 0.5 ? 'ground-surface' : 'ground-inverse';
    if (n >= 5 && layoutRand() < 0.5) bySection[n - 1] = 'ground-brand';
  }
  return { pattern, bySection };
}
// the ground a footer type stands on of its own (system.css footer types): it counts toward a quiet page's two
const FOOTER_GROUND = { 'footer-dark': 'ground-inverse', 'footer-statement': 'ground-lit' };
function groundLine({ bySection }, footer) {
  const names = [...new Set(bySection)].map(g => g === 'ground-surface' ? 'tint' : g === 'ground-inverse' ? 'dark' : g === 'ground-brand' ? 'brand' : 'page');
  const fg = FOOTER_GROUND[footer], fname = fg === 'ground-inverse' ? 'dark' : 'lit';
  const foot = !fg ? '' : ' The ' + footer + ' stands on the ' + fname + ' ground' + (bySection.includes(fg) ? ', one of these.' : names.length === 1 ? ': the page\'s second ground, so no section takes a ground of its own.' : '.');
  // the order is dealt before the builder's section rows are built, so it is a suggestion (r9 Tern: the builder gave
  // the signature section the tint the deal had put on the price row); the count and the kinds are the deal
  if (names.length === 1) return '1 ground (' + names[0] + '): every section on it.' + foot;
  return names.length + ' grounds (' + names.join(', ') + '). Keep the count and the kinds; the order is a suggestion dealt before your section rows: ' + bySection.join(', ') +
    '. Move a ' + names.filter(n => n !== 'page').join(' or ') + ' ground to the section whose content wants it (the signature, a drawn object on its own ground), never onto the hero.' + foot;
}
function dealIdeas(h, carry) {
  const recent = (h.ideas || []).slice(-8);
  const pool = lib('ideas.json').filter(s => s.kinds.includes(page) && !recent.includes(s.id) && !(action === 'trial' && s.id === 'enquiry-preview') && (s.id !== 'meter' || carry.has('figures')) && (s.id !== 'week-strip' || carry.has('steps')));
  if (pool.length < 4) throw new Error('too few fresh idea seeds for ' + page);
  const shuffled = drawFresh(pool, pool.length, []);
  const picks = [];
  while (picks.length < 4) {
    const ix = shuffled.findIndex(s => !picks.some(p => p.shape === s.shape));
    picks.push(shuffled.splice(Math.max(0, ix), 1)[0]);
  }
  h.ideas = [...recent, ...picks.map(s => s.id)].slice(-8);
  return picks;
}
function dealLayout(h) {
  const L = (h.layout && typeof h.layout === 'object' && !Array.isArray(h.layout)) ? h.layout : (h.layout = {});
  // not: options this page cannot take (a once-a-page composition already dealt, the feature's first one)
  const pick = (key, line, avoidLast = 1, not = []) => {
    const all = line.split('|'), opts = all.filter(o => !not.includes(o)), list = opts.length ? opts : all;
    const recent = (L[key] || []).slice(-avoidLast);
    const fresh = list.filter(o => !recent.includes(o)), pool = fresh.length ? fresh : list;
    const v = pool[Math.floor(layoutRand() * pool.length)];
    L[key] = [...(L[key] || []), v].slice(-8);
    return v;
  };
  const k = page;
  const materials = String(opt('has', ['place','service'].includes(k) ? 'photo' : '')).split(',');
  const amount = materials.find(v => /^pictures:\d+$/.test(v));
  const pictures = amount ? Number(amount.split(':')[1]) : materials.some(v => ['photo','setting','archive'].includes(v)) ? 1 : 0;
  const carry = opt('carry');
  // Name the supplied street explicitly when the brief uses a local address format.
  const namedStreet = opt('street');
  const hasStreet = !!suppliedStreet(briefWords) || typeof namedStreet === 'string' && briefWords.toLowerCase().includes(namedStreet.toLowerCase()) &&
    (/\p{L}/u.test(namedStreet) && /\d/.test(namedStreet) || /^(?:rue|via|calle|rua|avenida|quai|chemin|piazza)\s+\S/i.test(namedStreet));
  const partPage = { kind: k, temper, pictures, carry: carry === undefined ? undefined : new Set(String(carry).split(',').map(x => x.trim())), action, logo: materials.includes('logo'), street: hasStreet, command: briefCommand(briefWords), places: placeCount(briefWords, materials) };
  // one booking place a page: a dated booking takes its bar where deal.mjs deals it (foot, words, section, nav, ride),
  // so a nav that carries its own booking form is not dealt beside it (r13 Osteria Lume: the nav's fields and a riding bar)
  const dealtBar = action === 'booking' && k === 'place' && ['stay', 'table', 'class'].includes(String(opt('booking')));
  const formNav = e => e.part === 'nav' && /\b(?:arrival|departure|guests|dates?|time|party)\b/i.test(String(e.needs?.form || ''));
  // the faded, outlined or giant name across the footer (footer-ghost-name, footer-outline-name) only where the name is itself
  // the story, a type foundry or a writer (fix-40 deal item 9; the r19 critics: "the most generic close possible"): the
  // close is the callback scene, the footer plain and small
  // (the name as the footer's picture too: colour-centre, photo-ground; footer-dark keeps its name, the quiet page's one
  // dark block rests on it)
  const fadedName = e => ['footer-ghost-name', 'footer-outline-name', 'footer-colour-centre', 'footer-photo-ground'].includes(e.id) && !NAME_STORY.test(String(opt('brief') || ''));
  const deckOf = part => PART_DECK.filter(e => e.part === part && !e.composition && partFits(e, partPage) && !(dealtBar && formNav(e)) && !fadedName(e));
  const acceptsClose = id => { const e = PART_DECK.find(x => x.id === id); return !!e && partFits(e, partPage); };
  const get = key => LISTS[key][k] || LISTS[key]['*'];
  const out = {};
  // the nav, the footer and the close: one entry of the deck that fits the page, evenly, away from this folder's last ones
  for (const key of ['nav', 'footer', 'close']) {
    const e = dealPart(deckOf(key), { rand: layoutRand, recent: L[`${k}:${key}`] || [], shared: recentIds(key + 's') });
    out[key] = e ? e.id : key === 'close' ? 'close-type' : null;
    L[`${k}:${key}`] = [...(L[`${k}:${key}`] || []), out[key]].slice(-8);
  }
  for (const key of ['buttons', 'mark']) out[key] = pick(`${k}:${key}`, key === 'buttons' && expressive ? EXPRESSIVE_BUTTONS : get(key), 1);
  if (expressive) out.grounds = groundsFor(pick(k + ':grounds', get('grounds'), 2), sections);
  else {
    const eligible = sections >= 8 || !!opt('story');
    const roll = layoutRand() * (eligible ? 100 : 85);
    const pattern = sections === 1 || roll < 45 ? 'one' : roll < 85 ? 'band' : 'chapters';
    const bySection = Array(sections).fill('page');
    if (pattern === 'band') {
      const at = 1 + Math.floor(layoutRand() * (sections - 1));
      bySection[at] = layoutRand() < .27 ? 'ground-brand' : 'ground-surface';
    } else if (pattern === 'chapters') {
      bySection.fill('ground-surface', Math.floor(sections / 2));
    }
    out.grounds = {pattern, bySection};
    // a quiet page stands on two grounds at most, the footer's own ground counted (footer-dark is the dark ground,
    // footer-statement the lit one): a footer that would add a third gives way to one of the kind's footers that adds
    // none; with none left the sections keep to the page ground (r10 Harborline: a footer type asked for a third ground)
    const kinds = new Set(bySection), fg = FOOTER_GROUND[out.footer];
    if (fg && !kinds.has(fg) && kinds.size >= 2) {
      const alt = deckOf('footer').filter(e => !FOOTER_GROUND[e.id] || kinds.has(FOOTER_GROUND[e.id]));
      if (alt.length) {
        out.footer = dealPart(alt, { rand: layoutRand, recent: L[`${k}:footer`].slice(0, -1) }).id;
        L[`${k}:footer`][L[`${k}:footer`].length - 1] = out.footer;
      } else out.grounds = { pattern: 'one', bySection: Array(sections).fill('page') };
    }
  }
  const densities = techPage ? 'compact|regular|compact|regular|open' : page === 'product' ? 'open|regular|compact' : 'open|regular|open|regular|compact';
  out.density = pick(`${k}:density`, densities);
  out.align = pick(`${k}:align`, 'left|centred heads on proof and close');
  // (square or one soft radius for every photograph: the shaped mask, one arched corner on one picture, is retired;
  // clean-6a item 3, r23 Osteria #private f10 and Feld #contact f9, "random" to both critics)
  out.pictures = pick(`${k}:pictures`, 'square|soft');
  out.compositions = {};
  const lines = [], used = [];
  const dealt = v => { if (ONCE_A_PAGE.includes(v)) used.push(v); return v; };
  for (const sec of KIND_COMPS[k] || []) {
    if (sec === 'form' && LINK_ACTIONS.includes(action)) continue;
    const edgeOptions = ['place', 'product', 'service'].includes(k) && ['showcase', 'feature'].includes(sec);
    const pool = (sec === 'visit' && !hasStreet ? COMPS.visit.replace('|street-large','') : COMPS[sec]) + (edgeOptions ? '|edge-split|colour-half' : '');
    if (sec === 'feature') {
      const a = dealt(pick(`${k}:feature`, pool, 2, used));
      const b = dealt(pick(`${k}:feature`, pool, 2, [...used, a]));
      out.compositions.feature = [a, b];
      lines.push(`${COMP_WHAT.feature}: ${a}, then ${b} (no composition twice in a row)`);
    } else {
      // (the booking form of a place is dealt among the form's compositions like any other: close-form is one of them, no
      // longer every booking's; 2.5.4 deal-2)
      const options = pool.split('|').filter(id => id !== 'close-form' || acceptsClose(id)).join('|');
      const v = dealt(pick(`${k}:${sec}`, options, 2, used));
      out.compositions[sec] = v;
      // a form dealt as close-form is the page's close: no other close row beside it (2.5.3: close-photo and
      // close-form were both dealt, and one build made both, one after the other)
      if (sec === 'form' && v === 'close-form') { out.close = 'close-form'; L[`${k}:close`][L[`${k}:close`].length - 1] = 'close-form'; }
      lines.push(`${COMP_WHAT[sec]}: ${v}${v === 'close-form' ? ' (the form is the close)' : ''}`);
    }
  }
  if (cmd === 'plan') return out;
  console.log(`\nLAYOUT for ${k} (build the frame as dealt, choose section forms from the content):`);
  console.log(`  nav ${out.nav} Â· footer ${out.footer} Â· close ${out.close} Â· buttons ${out.buttons} Â· mark ${out.mark}`);
  console.log('  grounds: ' + groundLine(out.grounds, out.footer));
  if (lines.length) {
    console.log('  compositions (markup: sections-library.md, Compositions; use only the sections the page has):');
    for (const l of lines) console.log('    ' + l);
  }
  console.log(`  ${out.close === 'close-type' ? 'close-type: the h2 large, the button at its own width (never across the .wrap)'
    : out.close === 'close-form' ? 'close-form: the booking or order form is the close, in the last section of main; use one full form'
    : `${out.close}; a page whose last section is a form ends on close-form instead`}; keep the name, link groups and legal line in the footer; use the form once`);
  return out;
}

const histFile = opt('history', '.taste-skill/history.json');

// the frame of a kept deal (plan.json from an earlier run with the same inputs), read back as dealt: nothing is drawn
// again and nothing new goes into the history
function keptFrame(kept) {
  const palette = kept.palette === 'art' ? { id: 'art' } : lib('palettes.json').find(p => p.id === kept.palette);
  const type = allTypes.find(t => t.id === kept.type);
  if (!palette || !type) throw new Error('plan.json names a palette or type this skill no longer has (' + kept.palette + ', ' + kept.type + '): deal again with --redeal');
  const layout = { nav: kept.nav, footer: kept.footer, close: kept.close, buttons: kept.buttons, mark: kept.mark, grounds: kept.grounds,
    density: kept.density, align: kept.align, pictures: String(kept.pictures || 'square').replace(/ with one shaped mask$/, ''), compositions: kept.compositions || {} };
  console.log(`KEPT from plan.json: palette ${palette.id}, type ${type.id}, hero ${kept.hero}${kept.heroForm ? ' (' + kept.heroForm + ')' : ''}, nav ${kept.nav}, footer ${kept.footer}, close ${kept.close || 'none'}, buttons ${kept.buttons}, mark ${kept.mark}, density ${kept.density}`);
  // (the plan's next dealt faces stay the gate's allowed next ones, the faces the library still has)
  return { palette, type, typeNext: (kept.typeNext || []).filter(id => allTypes.some(t => t.id === id)), layout };
}
// the kept moments and scene, as moments.mjs pick would print them (assets/moments/index.json, the scene's meta.json)
function keptMotion(kept) {
  const read = f => { try { return JSON.parse(fs.readFileSync(path.join(here, '..', f), 'utf8')); } catch { return null; } };
  const deck = read('assets/moments/index.json')?.moments || [];
  const picks = (kept.moments || []).map((id, i) => { const m = deck.find(x => x.id === id) || { fits: [] };
    return { id, fits: m.fits || [], early: i === 0 && m.intensity !== 'quiet' && (m.fits || []).some(f => f !== 'closing'), text: m.text || null, phoneRuns: !!m.phoneRuns }; });
  const scene = kept.scene ? read('assets/scenes/' + kept.scene + '/meta.json') : null;
  return { picks, rides: kept.rides || {}, scene: kept.scene || null, sceneFits: scene?.fits || [], thirds: kept.thirds || {}, sceneThird: kept.big?.third || null, fetch: kept.big?.fetch || 0, sceneHold: scene?.hold ?? null, ...(kept.big?.words ? { sceneWords: true } : {}) };
}
// heroFace: the dealt hero's id when its entry asks for a face with character ("face": "character"); deal --character
// asks the same of the deal command
function dealFrame(h, artPalette = false, heroFace = null) {
  let palette;
  const character = heroFace || (opt('character') ? 'type-led' : null);
  const tys = dealTypes(h, { axis: !!opt('axis'), character: !!character });
  if (artPalette) palette = {id:'art'};
  else if (!opt('types-only')) {
    // a loud page may take a flat poster palette (flat-loud): four flat grounds at most, the expressive limit
    let pals = temper === 'loud' ? lib('palettes.json').filter(p => paletteOk(p) || (p.tags.includes('flat-loud') && violetFree(p))) : palettes;
    if (!techPage && page) pals = pals.filter(p => !color.isDark(p.bg)); // dark pages are tech only
    if (opt('dark')) pals = pals.filter(p => color.isDark(p.bg));
    if (opt('light')) pals = pals.filter(p => !color.isDark(p.bg));
    if (placePage) pals = pals.filter(placeGround);   // a place's ground: light and quiet (backgrounds.md, --g-main)
    // never beige; no loud accent for a calm trade on a quiet page (fix-32a; each only while palettes are left)
    { const nb = pals.filter(p => !beigePalette(p)); if (nb.length) pals = nb; }
    if (!expressive && calmTrade()) { const nl = pals.filter(p => !loudAccent(p.accent)); if (nl.length) pals = nl; }
    // no neon accent on a calm page, and the accent sits with the page's light: warm photographs or renders take a warm
    // or neutral accent (clean-8a item 2, lib/calm-colour.mjs; r24 Nordlicht: white-mint-tiles' #00db62 on every button
    // and a card beside a lamp lit in amber, "cheap and app-like"); each only while palettes are left
    if (calmTemper(temper)) {
      const nn = pals.filter(p => !neonAccent(p.accent)); if (nn.length) pals = nn;
      const warmth = gradeIdOf(opt('brief'), tradeFit(trade, opt('brief')), page);
      const wa = pals.filter(p => accentFits(p.accent, warmth)); if (wa.length) pals = wa;
    }
    // the palettes made for the trade first, away from this folder's last ones and (with TASTE_SKILL_RECENT) the trade's
    // last six in the shared file; topped up from the rest of the kind only when fewer than three are made for it
    // (the earth palettes stay for food and handmade goods on any kind: a ceramics studio is a product page)
    const fam = tradeFit(trade, opt('brief'));
    if (!expressive && !placePage && !['food', 'handmade'].includes(fam)) pals = pals.filter(p => !['moss-sand','green-mat-chocolate','warm-paper-walnut','flour-terracotta','limewash-ochre','clay-pine'].includes(p.id));
    // only the palettes that fit the trade's family (fits), while any are left (fix-38 item 2)
    if (fam) { const f = pals.filter(p => (p.fits || []).includes(fam)); if (f.length) pals = f; }
    const shared = recentIds('palettes');
    const avoid = [...shared, ...h.palettes.slice(-12)];
    const fresh = pals.filter(p => !shared.includes(p.id));
    if (fresh.length >= 3) pals = fresh;
    if (!expressive && techPage && !opt('dark') && !opt('light')) {
      const dark = frameRand() < .25;
      const group = pals.filter(p => color.isDark(p.bg) === dark);
      if (group.length >= 3 && (!shared.length || fresh.length >= 3)) pals = group;
    }
    // (made for the trade first; fewer than three of those: every palette that fits the trade's family, so one made
    // palette is not dealt first every time)
    let fit = trade ? pals.filter(p => (p.trades || []).includes(trade)) : [];
    if (fam && fit.length < 3) fit = pals.filter(p => (p.trades || []).includes(trade) || (p.fits || []).includes(fam));
    const consumerFields = page === 'software' && temper === 'lively' ? fit.filter(p => p.tags.some(t => ['pastel-fields','flat-loud'].includes(t))) : [];
    const dealt = drawFresh(consumerFields.length ? consumerFields : fit, 3, avoid);
    if (dealt.length < 3) dealt.push(...drawFresh(pals.filter(p => !dealt.includes(p)), 3 - dealt.length, avoid));
    if (fresh.length && dealt.length && shared.includes(dealt[0].id)) {
      const first = dealt.find(p => !shared.includes(p.id)) || fresh[0];
      const alternatives = dealt.filter(p => p.id !== first.id);
      dealt.splice(0,dealt.length,first,...alternatives.slice(0,2));
    }
    console.log(trade
      ? `PALETTES for ${TRADE_NAME[trade]} (made for the trade; take the first, the next only when the first clashes with the client's own logo or photographs: then start.mjs swap-palette [<id>] after the plan, which rewrites plan.json so the gate takes it; ignore a "note" about layout):`
      : `PALETTES (take the first; --trade <trade> deals the palettes made for the trade; ignore a "note" about layout):`);
    for (const p of dealt) {
      const tk = tokens(p);
      const made = !trade ? `made for ${(p.trades || []).join(', ') || 'any trade'}` : (p.trades || []).includes(trade) ? `made for ${trade}` : fam && (p.fits || []).includes(fam) ? `fits ${fam === 'handmade' ? 'handmade goods' : fam}` : `from the rest of the ${page} palettes: fewer than three are made for ${trade}`;
      console.log(`  ${p.id.padEnd(26)} ${p.name}  bg ${tk.bg} surface ${tk.surface} ink ${tk.ink} accent ${tk.accent}  [${p.tags.join(', ')}]`);
      console.log(`      ${groundWord(tk.bg)} ground, ${hueWord(tk.accent)} accent; ${made}`);
    }
    if (dealt.length) {
      palette = dealt[0];
      const p = dealt[0], tk = tokens(p);
      console.log(`  plan line 2: "palette ${p.id}" and one sentence on why it fits ${trade ? TRADE_NAME[trade] : 'the client'}: what in the trade its ${groundWord(tk.bg)} ground and ${hueWord(tk.accent)} accent answer (the room, the material, the goods; never a fact the brief does not give)`);
    }
  }
  console.log(expressive && !placePage
    ? `TYPE for ${page}, ${temper} (take the first, the next only when the first does not fit the hero's size or the words: name why in the report; all Google Fonts; two expressive faces and one plain pairing as the exit; the display face at its own weight, capitals only in a face drawn for them, on h1 and h2; reading text stays in the text face at 400; references/expressive.md):`
    : `TYPE for ${page}${placePage && character ? ` (the ${character} hero: a serif)` : placePage && PLACE_GROUP[trade] ? ` (${TRADE_NAME[trade]}: ${GROUPS[PLACE_GROUP[trade]]} first)` : ''} (take the first, the next only when the first does not fit the hero's size or the words: name why in the report; all Google Fonts; headlines ${techPage ? '400 or 500' : '400'}, text 400, 500 for buttons and labels; sentence case, sizes come from system.css):`);
  if (character) console.log(`  (the ${character} hero sets the name or the headline as its picture: faces with character only, a serif, a slab, a wide or a condensed face; never a plain grotesque, a neutral sans or a playful face)`);
  for (const t of tys) console.log(describe(t, false));
  if (!tys.length) console.log('  (no pairing matches; drop --axis)');
  const layout = dealLayout(h);
  h.dealt = [...(h.dealt || []), ...tys.map(t => t.id)].slice(-30);
  if (cmd === 'deal' && !opt('axis') && !placePage) console.log('  (a word or editorial hero needs a weight or width axis: deal again with --axis)');
  const self = fileURLToPath(import.meta.url).split(path.sep).join('/');
  if (cmd === 'deal') console.log(`\nthen: node ${/\s/.test(self) ? `"${self}"` : self} css --page ${page} --palette <id> --type <id> --radius soft${expressive ? ' --temper ' + temper : ''} --history ${histFile}${placePage ? '\n  (the client\'s own colours, a painted shopfront or a logo the brief gives, in place of the palette: start.mjs brand)' : ''}`);
  recordIds({ palettes: palette?.id, types: tys[0]?.id });
  // (the other dealt faces are the rule's next ones: the gate's deal-drift takes one of them, with a WARN, fix-31)
  return { palette, type: tys[0], typeNext: tys.slice(1).map(t => t.id), layout };
}
if (cmd === 'deal') {
  const h = readHistory(histFile);
  dealFrame(h);
  if (!opt('no-record')) writeHistory(histFile, h);
} else if (cmd === 'plan') {
  const { randomBytes } = await import('node:crypto');
  // a short plan (clean-1 item 4; r20 Saal printed 156 lines, about 36 KB, and builders drowned in it): what the plan
  // prints goes to a buffer, and its end prints the decisions only (shortPlan, about 8 KB at most). --verbose (or
  // TASTE_SKILL_PLAN=verbose) prints the long form: every reason, the studied sites' numbers, the alternatives. plan.json
  // stays complete either way, and a run that stops early prints what it had
  const VERBOSE = !!opt('verbose') || process.env.TASTE_SKILL_PLAN === 'verbose';
  const planBuffer = [], planLog = console.log;
  if (!VERBOSE) {
    console.log = (...a) => { planBuffer.push(a.map(String).join(' ')); };
    process.on('exit', () => { if (planBuffer.length) { console.log = planLog; try { fs.writeSync(1, planBuffer.join('\n') + '\n'); } catch { /* closed */ } } });
  }
  const { FIT, fitsKind, HAS_BY_KIND, carryFor, momentSource, rideLine, textRule, rng } = await import('./moments.mjs');
  const skill = path.join(here, '..');
  const dir = path.dirname(histFile);
  // A second plan run in this folder with the same inputs keeps the deal in plan.json: the same palette, type, hero,
  // close and the rest, read back from it (r9 Fika: a second run dealt everything again over plan.json, the builder
  // built the first deal and the gate's deal-drift failed it). --redeal deals a new one; other inputs deal a new one
  // and say so. The section file is read again either way: its rows are content, never the deal.
  const inputs = planInputs();
  const priorFile = path.join(dir, 'plan.json');
  const prior = (() => { try { const p = JSON.parse(fs.readFileSync(priorFile, 'utf8')); return p?.version === '2.5.4' && p.deal?.inputs ? p : null; } catch { return null; } })();
  const changed = prior ? [...new Set([...Object.keys(inputs), ...Object.keys(prior.deal.inputs)])].filter(k => JSON.stringify(inputs[k] ?? null) !== JSON.stringify(prior.deal.inputs[k] ?? null)) : [];
  // a section count alone (one more row in the plan) keeps the deal: the frame, the patterns and the big moment stay, the
  // new row takes the page's grounds (r11 Pebble: one more section dealt everything again)
  const countOnly = changed.length > 0 && changed.every(k => k === 'sections');
  const keep = prior && !opt('redeal') && (!changed.length || countOnly) ? prior : null;
  // (the held stage of a kept plan: plan.json's moment; plans from before 2.5.5 kept it as big)
  const keptMoment = keep ? (keep.moment !== undefined ? keep.moment : keep.big && keep.big.how === undefined ? keep.big : null) : null;
  // a repeated client (2.5.4 deal-2 item 7): the plan of an earlier build in this folder, which this deal replaces. The
  // PLAN prints its hero, signature and big moment, and the deal stays away from them (the hero and the big moment sit
  // out while another fits, also when the folder's history no longer holds them)
  // It is another page's only when it belongs to an earlier build: the build open now (build.json, armed by gate --start
  // before the plan) started after it was dealt, or no build is open and the gate closed the one that ran on it. A
  // re-deal inside the build that dealt it is the builder's own: its hero and big moment sit out, its signature stays
  // the builder's (r13 Seamline, Halde: a re-deal read the build's own signature as an earlier page's and moved it)
  const earlier = prior && !keep ? (() => {
    const at = Date.parse(String(prior.deal.at || ''));
    const dot = f => { try { const x = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^ï»¿/, '')); return x && typeof x === 'object' && !Array.isArray(x) ? x : null; } catch { return null; } };
    const open = dot('build.json'), gs = dot('gate.json');
    const ranAfter = !!gs && Number.isFinite(at) && (Array.isArray(gs.history) ? gs.history : []).some(r => r && r.mode !== 'reopen' && Date.parse(String(r.at)) > at);
    const otherPage = Number.isFinite(at) && (open && typeof open.start === 'string' ? Date.parse(open.start) > at
      : ranAfter && /^(pass|open|done)$/.test(String(gs.status || '')));
    return { at: String(prior.deal.at || ''), seed: prior.seed, hero: prior.hero || null, heroForm: prior.heroForm || null,
      signature: typeof prior.signature === 'string' ? prior.signature : null, big: (prior.moment !== undefined ? prior.moment : prior.big)?.id || null, bigKind: (prior.moment !== undefined ? prior.moment : prior.big)?.kind || null,
      built: ranAfter, otherPage };
  })() : null;
  const dealtAt = keep ? keep.deal.at : new Date().toISOString();
  const seed = keep ? String(keep.seed) : String(opt('seed', randomBytes(8).toString('hex')));
  const planName = path.relative('.', priorFile).split(path.sep).join('/') || priorFile;
  const newStory = keep && typeof opt('story') === 'string' && opt('story') !== keep.story ? opt('story') : null;
  if (newStory) console.log(`start: ${planName} holds the deal of ${dealtAt.slice(0, 16).replace('T', ' ')} (seed ${seed}): --story ${newStory} deals the story only (it was ${keep.story}); the palette, type, hero, close and every other dealt part are kept. --redeal deals them all again.`);
  else if (keep && countOnly) console.log(`start: ${planName} holds the deal of ${dealtAt.slice(0, 16).replace('T', ' ')} (seed ${seed}); only the section count changed (${prior.deal.inputs.sections ?? 'none'} to ${inputs.sections ?? 'none'}), so the deal is kept and printed again. --redeal deals a new one.`);
  else if (keep) console.log(`start: ${planName} holds the deal of ${dealtAt.slice(0, 16).replace('T', ' ')} (seed ${seed}) for these inputs: it is kept and printed again. --redeal deals a new one.`);
  else if (prior) console.log(`start: ${planName} held the deal of ${String(prior.deal.at).slice(0, 16).replace('T', ' ')} (seed ${prior.seed}); ${opt('redeal') ? '--redeal deals' : 'other inputs (' + changed.map(k => '--' + k).join(', ') + ') deal'} a new one, which replaces it. Build this one.`);
  const requestedType = opt('type', ({ gaming: 'software', tech: 'product' })[page] || page);
  const pageType = requestedType === 'gaming' ? 'software' : requestedType;
  const tone = opt('tone');
  if (!['software', 'product', 'service', 'place'].includes(pageType)) throw new Error('invalid hero page type: ' + pageType);
  if (tone && !FIT[page].tones.includes(tone)) throw new Error('invalid tone for ' + page + ': ' + tone);
  let has = opt('has', HAS_BY_KIND[page].join(','));
  if (typeof has !== 'string') throw new Error('--has needs a comma-separated list of assets');
  const assets = new Set(String(has).split(',').map(s => s.trim()).filter(Boolean));
  // --has art is the client's own artwork in hand (key art, illustrations, paintings): never art you will draw. The
  // plan takes its palette and hero from it, so it is planned only when the brief names it (r8: --has art made the plan
  // assume client artwork the brief did not give)
  let artNote = '';
  if (assets.has('art') && !artSupplied(briefWords)) {
    assets.delete('art'); has = [...assets].join(',');
    artNote = 'left out: --has art is the client\'s own artwork in hand, and the brief names none' + (briefWords ? '' : ' (no --brief)') + '. Art means files the client supplied, never a style the brief names (pixel art, line art: the look you draw in). What you draw is yours, finished to its pair; to plan on supplied art, say in --brief that the client supplies it.';
  } else if (assets.has('art')) artNote = 'the client\'s own artwork, named in the brief as supplied files: the palette and the hero are taken from it.';
  const carry = carryFor(page, opt('carry'));
  // photographs in hand: a place or a service may plan on stand-ins from the photo library (it honestly shows a kind of
  // room, dish or job); a product, a device or software shows its own goods, which no stand-in can. There photo,
  // pictures:<n>, archive and --carry photos (a product's default) count only when the brief names the client's own
  // photographs, so no hero or scene that needs one is dealt without them (r13 Halde: every hero asked for the client's
  // own photos, re-dealt twice; r13 Seamline: a scene asked for a 3200px photograph the build did not have)
  let photoNote = '';
  // (a physical product's hero shows the product, the gate's product-shown: its marked stand-ins of the same kind of
  // goods stay in the hero deal only, so a shop is never dealt a hero of type alone; fix-31, r14 Halde)
  let heroStandIns = [];
  if (['product', 'tech', 'software'].includes(page) && !photosSupplied(briefWords)) {
    const dropped = [...assets].filter(a => a === 'photo' || a === 'archive' || /^(?:pictures|photos):[1-9]\d*$/.test(a));
    const carried = carry.has('photos') && typeof opt('carry') === 'string';
    for (const a of dropped) assets.delete(a);
    carry.delete('photos');
    if (dropped.length) has = [...assets].join(',');
    if (page === 'product') heroStandIns = dropped.filter(a => a !== 'archive');
    // (house rule 6, one rule since fix-32a: on a product page marked stand-ins of the same kind of goods count as the
    // page's photographs: the hero shows one, no 3D render or drawing of the goods beside them; scenes and the other
    // sections are dealt as if none were in hand. r15 Halde: the note said "left out" while the hero needed them)
    if (heroStandIns.length) photoNote = 'left out: ' + [...dropped.map(a => '--has ' + a), ...(carried ? ['--carry photos'] : [])].join(', ') + ' from the scene and section deal only. The brief names no photographs of the client\'s own' + (briefWords ? '' : ' (no --brief)') + ', so these are marked stand-ins of the same kind of goods, and they count as the page\'s photographs (house rule 6, references/photos.md): the hero shows one (product-shown; data-source="stand-in", 60% of its frame or more, listed under Client must supply), no 3D render or drawing of the goods goes beside them, and the scenes and other sections are dealt as if none were in hand. When the client sends their own, say so in --brief and plan again.';
    else if (dropped.length || carried) photoNote = 'left out: ' + [...dropped.map(a => '--has ' + a), ...(carried ? ['--carry photos'] : [])].join(', ') + '. A ' + page + ' page shows its own ' + (page === 'software' ? 'product' : 'goods') + ', which no stand-in photograph can, and the brief names no photographs of the client\'s own' + (briefWords ? '' : ' (no --brief)') + ': this deal gives scenes and sections that need none. Show the thing as you can make it (its UI or a built view, type; stand-in photographs of the same kind of goods may carry sections: references/photos.md); to plan on photographs, say in --brief that the client supplies them.';
  }
  const run = (file, args) => {
    const result = runNode(file, [...args, '--json'], { encoding: 'utf8' });
    if (result.stderr) process.stderr.write(result.stderr);
    if (result.error || result.status !== 0) throw result.error || new Error(path.basename(file) + ' failed (exit ' + result.status + ')');
    return JSON.parse(result.stdout);
  };
  const frameHistory = readHistory(histFile);
  const forcedStory = opt('story');
  if (forcedStory === true) throw new Error('--story needs a shape id from library/stories.json');
  // the copy notes' ## Story (references/kit.md step 2, written before the deal): its Shape is the page's story unless --story names
  // another, and its Turn line names the row and the kind of change the big moment shows (references/story.md, The turn).
  // (r13: the notes of seamline said work-path and halde two-part-promise; the plan dealt other shapes and its scene
  // ignored the turn)
  const notesStory = (() => { try { return readStory(fs.readFileSync(path.join(dir, 'copy.md'), 'utf8')); } catch { return null; } })();
  const notesShape = (() => { const id = (/^[*\s\x60]*([a-z][a-z-]+)/.exec(String(notesStory?.shape || '')) || [])[1]; return id && lib('stories.json').some(s => s.id === id) ? id : null; })();
  const defaultSections = path.join(dir,'sections.txt');
  const sectionPlan = opt('section-plan', fs.existsSync(defaultSections) ? defaultSections : undefined);
  if (sectionPlan !== undefined && typeof sectionPlan !== 'string') throw new Error('--section-plan needs a text file with one line per section');
  const fileRows = sectionPlan === undefined ? [] : fs.readFileSync(sectionPlan,'utf8').trim().split(/\r?\n/).filter(row => row.trim());
  // the hero row is named (clean-9d item 2; r25 Osteria and Feld: the first line of sections.txt was silently the hero,
  // and Osteria's first plan, written without one, dealt #pasta the hero): the row whose family is hero is the hero and
  // stands first; a plan without one is read with the hero added before its first row (#top, showing what that row
  // shows), and the plan says so (its hero row line, plan.json heroRow). --sections N with N rows counts the hero among
  // them: the first row is the hero
  const HERO_ROW = /(?:^|\|)\s*family\s+hero\s*(?=\||$)/i;
  const heroRow = (() => {
    const at = fileRows.findIndex(r => HERO_ROW.test(r));
    if (!fileRows.length || at === 0 || (at < 0 && opt('sections') && Number(opt('sections')) === fileRows.length)) return null;
    if (at > 0) return { moved: rowName(fileRows[at].split('|')[0].trim()), from: at + 1 };
    const ids = new Set(fileRows.map(r => r.split('|')[0].trim())), id = ['#top', '#hero', '#intro'].find(x => !ids.has(x)) || '#top';
    const what = (fileRows[0].match(/(?:^|\|)\s*shows\s+([^|]+?)\s*(?:\||$)/i) || [])[1];
    return { added: id, before: rowName(fileRows[0].split('|')[0].trim()), row: id + ' | the name, what it is and the main action | family hero | shows ' + (what || 'the subject of the page') + ' | the hero, added by the deal' };
  })();
  const planRows = !heroRow ? fileRows : heroRow.added ? [heroRow.row, ...fileRows] : [fileRows[heroRow.from - 1], ...fileRows.filter((r, i) => i !== heroRow.from - 1)];
  // a form at the close is the end (clean-8a item 5; r24 Nordlicht: the order form #order, then a #close row dealt the
  // creed card, "the page ends twice"): a section plan whose last row is a close and whose row before it holds the
  // page's form ends on that form; the close row folds into it (its line goes into the form's heading or lead), so
  // nothing with words stands after the form but the footer
  const FORM_ROW = /\b(?:order|booking|enquiry|inquiry|contact|reservation|request|sign-?up)?\s*form\b/i, CLOSE_ROW = /\|\s*(?:beat\s+close|family\s+closing-action)\s*(?:\||$)/i;
  const foldedClose = planRows.length >= 4 && CLOSE_ROW.test(planRows[planRows.length - 1]) && !FORM_ROW.test(planRows[planRows.length - 1].replace(/\|\s*thread:[^|]*/i, ''))
    && FORM_ROW.test(planRows[planRows.length - 2].replace(/\|\s*thread:[^|]*/i, '')) ? { close: rowName(planRows[planRows.length - 1].split('|')[0].trim()), form: rowName(planRows[planRows.length - 2].split('|')[0].trim()) } : null;
  const rows = foldedClose ? planRows.slice(0, -1) : planRows;
  if (!opt('sections') || foldedClose) sections = sectionPlan === undefined ? dealRhythm(page, [], [], { rand: rng(seed + ':rhythm') }).sequence.length : rows.length;
  // the brief's facts (scripts/move-deal.mjs): the kinds a shape's turn may need, and below the page's move. Hours are
  // any time fact but a season ("open all year" is no hour of a day)
  const md = await import('./move-deal.mjs');
  const briefFacts = briefWords ? md.factsOf(briefWords) : null;
  const factKinds = briefFacts ? new Set(briefFacts.filter(f => !(f.kind === 'time' && f.sub === 'season')).map(f => f.kind)) : null;
  const notesFits = notesShape && turnNeeds(lib('stories.json').find(s => s.id === notesShape), factKinds);
  if (notesShape && !notesFits && !forcedStory && !keep) console.log('start: the Shape line of copy.md names ' + notesShape + ', whose turn walks hours, and the brief names none (no time, meal or night): another shape is dealt. Write its id in the Shape line, or plan with --story ' + notesShape + ' if the client gave you hours.');
  const story = (keep && !newStory && lib('stories.json').find(s => s.id === keep.story)) || dealStory(frameHistory, { carry: [...carry], action, assets: [...assets], rand: rng(seed + ':story'), forced: forcedStory || (notesFits ? notesShape : null), mappedCount: rows.length, facts: factKinds });
  const minimum = story.beats.filter(b => b.required).length;
  if (sections < minimum) {
    console.log('Raised --sections from ' + sections + ' to ' + minimum + ' for the required beats of ' + story.id + '.');
    sections = minimum;
  }
  let shows, reactionSection;
  if (sectionPlan !== undefined) {
    // (the field that begins with "shows", before a "shows" inside another field: r16 Tracewell's hero row "... as
    // Tracewell shows it, the slow span marked | ... | shows the trace view" mapped its hero as "it, the slow span marked")
    shows = rows.map(row => (row.match(/(?:^|\|)\s*shows\s+([^|]+?)\s*(?:\||$)/i) || row.match(/\bshows\s+([^|]+?)(?:\s*\||$)/i))?.[1].trim());
    if (rows.length !== sections || shows.some(subject => !subject)) throw new Error('Each of the '+sections+' section lines needs shows followed by its subject.');
    const reaction = rows.findIndex((row,i) => i > 0 && i < rows.length-1 && !/^nothing\.?$/i.test(shows[i]));
    if (reaction >= 0) reactionSection = rows[reaction].split('|')[0].trim() + ' showing ' + shows[reaction];
    // (the closing form is no text-only section, as the gate's text-only reads it; a type row that carries a figure, a
    // list or the move's readout names it after shows and counts as pictured: clean-9d item 5, r25 Feld's builder gave
    // #first-sketch a stand-in photograph to stay under a quarter beside its enquiry form)
    const closeForm = (i) => i === rows.length - 1 && FORM_ROW.test(rows[i].replace(/\|\s*thread:[^|]*/i, ''));
    if (!expressive && shows.filter((subject, i) => /^nothing[.]?$/i.test(subject) && !closeForm(i)).length * 4 > sections) throw new Error('More than a quarter of the section plan shows nothing (the closing form not counted). Show the subject, name the figure, list or readout a type section carries after shows, or merge a section.');
  }
  const physical = page === 'product' || trade === 'hardware' || ['hardware','device','technical-product'].includes(pageArg) || page === 'tech' && (assets.has('object') || /\b(?:hardware|camera|sensor|keyboard|device|headphones|drone)\b/i.test(briefWords));
  // the order of sections is dealt: one of the kind's three or four, from the seed, away from this folder's last ones. A
  // section plan written from the folder's earlier plan keeps that plan's order (the rows follow it) until --redeal
  const rhythmKind = physical ? 'physical' : page;
  const rhythmKept = keep?.rhythm?.id || (rows.length && !opt('redeal') && prior?.rhythm?.id) || null;
  const rhythm = dealRhythm(rhythmKind, rows, shows, { id: rhythmKept, rand: rng(seed + ':rhythm'), recent: frameHistory.layout?.[rhythmKind + ':rhythm'] || [] });
  if (rhythm.families.includes(null)) throw new Error('Each section row needs | family <layout-family>.');
  if (rhythm.families.some((f,i,a) => f === 'split' && a[i-1] === f && a[i-2] === f)) throw new Error('Three consecutive splits. Choose another family for one subject.');
  const artPalette = expressive && (assets.has('art') || page === 'gaming');
  if (!keep) { layoutRand = rng(seed + ':layout'); frameRand = rng(seed + ':frame'); }
  // the earlier plan's hero (and a place's form) sit out of this deal: written into the folder's layout history when it
  // no longer holds them among the ones deal.mjs keeps off (the last 6 heroes, the last 2 place forms)
  if (earlier?.hero && typeof opt('hero') !== 'string' && !opt('no-record')) {
    const lf = path.join(dir, 'layout-history.json');
    const lh = (() => { try { const x = JSON.parse(fs.readFileSync(lf, 'utf8')); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } })();
    const hs = Array.isArray(lh.heroes) ? lh.heroes : [], pf = Array.isArray(lh.placeForms) ? lh.placeForms : [];
    let add = false;
    if (earlier.hero !== 'place' && !hs.slice(-6).includes(earlier.hero)) { lh.heroes = [...hs, earlier.hero].slice(-20); add = true; }
    if (earlier.heroForm && !pf.slice(-2).includes(earlier.heroForm)) { lh.placeForms = [...pf, earlier.heroForm].slice(-12); add = true; }
    if (add) writeHistory(lf, lh, 1);
  }
  // the hero is dealt before the type: a hero whose name or headline is the picture asks for a face with character
  // (its entry's "face": "character"), which the type deal then keeps to
  // a photograph hero needs a photograph to open on: on a place or service page whose brief names none of the client's
  // own and that counts none in hand (--has pictures:N), the library must hold a lead for the trade (photos.mjs pick
  // --draft-lead); without one the hero is dealt from the heroes that need no photograph (fix-31; r14 Osteria: a photo
  // hero dealt, no hero photograph from the library). Fetched stand-ins count once passed as --has pictures:N
  let heroHas = heroStandIns.length ? [has, ...heroStandIns].filter(Boolean).join(',') : has, leadNote = '';
  if (['place', 'service'].includes(page) && assets.has('photo') && !photosSupplied(briefWords) && ![...assets].some(a => /^(?:pictures|photos):[1-9]\d*$/.test(a)) && typeof opt('hero') !== 'string' && !keep) {
    const { leadsFor } = await import('./photos.mjs');
    if (leadsFor(typeof opt('trade') === 'string' ? opt('trade') : '') === 0) {
      heroHas = [...assets].filter(a => a !== 'photo').join(',') || 'ground';
      // (it names --has photo, which was given: the photographs stay for the sections; r15 smoke plan, G)
      leadNote = '--has photo came without a count (pictures:<n>), the brief names no photographs of the client\'s own, and the photo library holds no frame that may open a ' + opt('trade') + ' page: the photographs stay for the sections, and the hero and its picture idea were dealt from those that need no photograph. Once a hero photograph is in hand (the client\'s, or a stand-in found with photos.mjs search and fetched), plan again with --redeal --has photo,pictures:<n> to deal the photograph heroes.';
    }
  }
  // the page's one picture idea is dealt first and decides the hero (references/picture-idea.md, fix-32a): the hero is
  // dealt only from the templates that carry that idea large (scripts/lib/hero-carry.mjs). An idea no template carries
  // with this material is dealt again without it. A hero given by name or kept takes an idea it carries.
  const pi = await import('./picture-idea.mjs');
  const { NAME_H1 } = await import('./lib/hero-carry.mjs');
  // the client's name: --name, a Name line or the heading of the copy notes, else the brief's "Website for <Name>"
  const clientName = typeof opt('name') === 'string' ? opt('name') : (() => {
    let notes = ''; try { notes = fs.readFileSync(path.join(dir, 'copy.md'), 'utf8'); } catch { /* no notes yet */ }
    const said = (notes.match(/^(?:Name|Client|Brand):[ \t]*([^\r\n|]{2,40})$/mi) || notes.match(/^#\s*Copy notes:\s*([^\r\n|]{2,40})$/mi) || [])[1];
    if (said) return said.trim();
    return ((/\b(?:[Ww]ebsite|[Ss]ite|[Pp]age|[Ll]anding page)\s+for\s+((?:[\p{Lu}\d][\p{L}\d&'â€™.-]*)(?:\s+(?:[\p{Lu}\d&][\p{L}\d&'â€™.-]*|de|di|du|la|le|von|van|am|an|im|of|the))*)/u.exec(briefWords || '') || [])[1] || '').replace(/\s+(?:de|di|du|la|le|von|van|am|an|im|of|the)$/, '').trim();
  })();
  // photographs on the page, stand-ins included (house rule 6: a product page's stand-ins of the same kind of goods count as
  // photographs, so no 3D render or drawing of those goods is dealt beside them; r15 Halde)
  const photoOnPage = ['photo', 'film'].some(a => assets.has(a)) || heroStandIns.length > 0 || [...assets].some(a => /^(?:pictures|photos):[1-9]\d*$/.test(a));
  // (no photograph can open this page, the hero photo line below: no photograph idea for the hero)
  // (a software or tech hero row that shows a product view takes the screen idea and a window hero: fix-33a, r16 Fieldnote's
  // mapped hero "the transcript window with tagged moments" was dealt a word over bars)
  const mappedView = ['software', 'tech'].includes(page) && !!shows?.[0] && /\b(?:window|screens?|views?|dashboard|app|editor|inbox|interface|ui|workspace|transcript|trace|timeline|terminal|console|side ?bar|diff|board)\b/i.test(shows[0]);
  // (a physical product without photographs of the client's own opens on the object in 3D: deal-35 a)
  // (handmade and organic goods with stand-in photographs keep the photograph: a bowl modelled in code reads as CG)
  // (but lathe-shaped goods, a potter's or a wood turner's, without the client's photographs take the thrown piece: no
  // right stand-in exists, a museum piece or another maker's bowl is not this studio; fix-38b, r18 Halde)
  const thrownPiece = page === 'product' && !photosSupplied(briefWords) && !assets.has('film') && !assets.has('art') && pi.latheGoods(briefWords);
  const handmadePhotos = photoOnPage && pi.handmadeGoods(briefWords) && !thrownPiece;
  const objectFirst = (physical || thrownPiece) && ['product', 'tech'].includes(page) && !photosSupplied(briefWords) && !assets.has('film') && !assets.has('art') && !handmadePhotos;
  const pictureBase = { objectFirst, thrownPiece, page, brief: briefWords, has: [...assets], sections, seed, photoPage: photoOnPage, noPhotoHero: !!leadNote, physical, mappedView, artLed: page === 'gaming' && (assets.has('art') || ['lively', 'loud'].includes(temper)), recent: keep ? [] : recentIds('pictures') };
  const ideaForce = (typeof opt('picture') === 'string' ? opt('picture') : null) || keep?.picture?.id || null;
  const heroArgs = [
    '--type', pageType, '--kind', page, '--has', heroHas, '--carry', [...carry].join(','), '--temper', temper,
    '--subjects', String(opt('subjects', 1)), ...(opt('no-recent') ? ['--no-recent'] : []),
    // a hero the brief prescribes is planned as given, so deal-drift holds the page to it (#223)
    // a kept deal names its hero and form: printed again, never dealt or recorded again
    ...(keep ? ['--hero', keep.hero, ...(keep.heroForm ? ['--form', keep.heroForm] : []), ...(keep.heroScale ? ['--scale', keep.heroScale] : []), ...(keep.heroAlign ? ['--align', keep.heroAlign] : []), ...(keep.heroBook ? ['--book-place', keep.bookPlace || 'foot'] : []), '--no-record'] : typeof opt('hero') === 'string' ? ['--hero', opt('hero')] : []),
    ...(opt('view') === 'wide' ? ['--view','wide'] : []), ...(page === 'gaming' && !assets.has('art') ? ['--illustrate'] : []), '--history', path.join(dir, 'layout-history.json'),
    ...(action ? ['--action', action] : []), ...(bookingSubject ? ['--booking', bookingSubject] : []),
    // the page's one form: a last section of its own takes it, never also a form hero (r13 Kessler); a close-form dealt
    // after a form hero gives way below
    ...(!keep && (lastSection === 'form' || foldedClose) ? ['--last-section', 'form'] : []), ...(opt('no-record') && !keep ? ['--no-record'] : []),
    '--seed', String(seed), ...(clientName ? ['--name-chars', String([...clientName].length)] : []),
  ];
  const dealPath = path.join(skill, 'assets/layout/deal.mjs');
  // the heroes that are a list or a page of type: the ones the index-first architecture can open on
  const LIST_HEROES = ['index-first', 'list-hero', 'title-page', 'door-row', 'plain-document', 'news-front', 'chooser'];
  const sdEarly = await import('./scene-deal.mjs');
  let pictureDeal = null, dealtHero = null;
  if (keep || typeof opt('hero') === 'string') {
    dealtHero = run(dealPath, heroArgs);
    pictureDeal = pi.dealPicture({ ...pictureBase, carriedBy: dealtHero.hero.id, force: ideaForce, softForce: !!keep, quietForce: !!keep && typeof opt('picture') !== 'string' });
  } else {
    const tried = [];
    for (let i = 0; i < 16 && !dealtHero; i++) {
      const d = pi.dealPicture({ ...pictureBase, exclude: tried, force: i === 0 ? ideaForce : null, allowNone: true });
      if (!d.pick) break;
      // the big piece this picture idea brings into the hero (scene-deal.mjs dealBig, dealt again below with the
      // architecture): the hero deal then draws only templates where it fills the first screen (fix-36 item 2)
      const bigHere = sdEarly.dealBig({ page, brief: briefWords, physical, photoPage: photoOnPage, photoRich: photoOnPage && (photosSupplied(briefWords) || handmadePhotos), typeBrand: pi.typeBrand(briefWords), art: assets.has('art'), picture: d.pick });
      const fill = bigHere.inHero && ['photo-bleed', 'product-turn', 'exploded-assembly', 'thrown-piece', 'screen'].includes(bigHere.id) ? ['--big', bigHere.id] : [];
      const r = run(dealPath, [...heroArgs, '--picture', d.pick.id, ...fill]);
      // (the idea as the hero carries it: its also-fit line names the ideas this hero carries, as a kept plan prints it)
      if (!r.noHero) { dealtHero = r; pictureDeal = pi.dealPicture({ ...pictureBase, carriedBy: r.hero.id, force: d.pick.id, quietForce: !ideaForce }); break; }
      // (an idea asked for with --picture that no template carries: the hero is dealt as before and the idea kept)
      if (i === 0 && ideaForce) { pictureDeal = d; dealtHero = run(dealPath, heroArgs); break; }
      tried.push(d.pick.id);
    }
    if (!dealtHero) { dealtHero = run(dealPath, heroArgs); pictureDeal = pi.dealPicture({ ...pictureBase, carriedBy: dealtHero.hero.id }); }
  }
  // (the hero is the object in 3D: the stand-ins of the same kind of goods go; photographs show use and setting only)
  if (pictureDeal.pick.family === 'three' && objectFirst && photoNote) photoNote = photoNote.split(' from the scene')[0].split('. ')[0] + ' as photographs of the goods: the brief names no photographs of the client\'s own, so the product itself is modelled in code (the picture and big lines): no stand-in photograph of the same kind of goods anywhere on the page, which would show a second, different product. Photographs from the library show use and setting only (a desk, a hand, a room, the workshop, the material close up), marked data-source="stand-in" and listed under Client must supply. With the client\'s own product photographs in hand, say so in the brief and plan again: the page is then dealt photo-bleed.';
  // the headline scale and alignment deal.mjs dealt within the template's (deal-1 item 3): printed, recorded, measured
  const { hero, form, book, bookPlace, peekLine, bookLine, scale: heroScale, align: heroAlign, scaleLine, alignLine, files: heroFiles = {} } = dealtHero;
  const { palette, type, layout, typeNext = [] } = keep ? keptFrame(keep) : dealFrame(frameHistory, artPalette, hero.face === 'character' ? hero.id : null);
  // a kept deal over a section file of another length: the kept grounds, the close's ground kept last
  if (keep && layout.grounds?.bySection?.length !== sections) {
    const was = layout.grounds?.bySection || ['page'];
    layout.grounds = { pattern: layout.grounds?.pattern || 'one', bySection: Array.from({ length: sections }, (_, i) => i === sections - 1 ? was[was.length - 1] : (i < was.length - 1 ? was[i] : 'page')) };
  }
  if (!palette || !type) throw new Error('no palette or pairing fits the requested flags');
  if (artPalette && opt('bg') && opt('accent')) {
    palette.bg = color.hex(opt('bg'));
    palette.accent = color.hex(opt('accent'));
  }
  const variant = keep ? keep.heroVariant || null : dealtHero.variant;
  let peek = keep ? !!keep.heroPeek : dealtHero.peek;
  const ownFormClose = lastSection === 'form' || !!foldedClose;
  // a section plan maps its last row to the close (its subject, its recipe): the big moment is then never a closing
  // scene, which would take that close's place (every page is dealt a scene now, so this met every mapped page)
  const reserveClose = ownFormClose || layout.close === 'close-form' || rows.length > 0;
  const common = ['--page', page, '--history', histFile, '--seed', seed, ...(tone ? ['--tone', tone] : []),
    ...(opt('no-record') ? ['--no-record'] : [])];
  // how many shops, offices or venues the client has: --has locations:N, else the brief's words ("two shops", "our
  // branches", "studios in Leipzig and Halle", "a group of three guesthouses"), else one; a section of several (manifest
  // needs.locations, or a count in needs.places) needs as many (lib/parts.mjs placeCount, deal-41 item 4)
  const locationCount = (words, has) => placeCount(words, has);
  // the content rows after the hero (the close row too on a short page): the rows the library deals patterns, moves and
  // the big moment to
  const contentRows = rows.length
    // a page that ends with its own form: the close row is that form, a booking row to the deal (r11 Kanto: a close-cta
    // pattern was dealt to the booking form that closes the page)
    ? rows.map((row, i) => ({ id: row.split('|')[0].trim() || 'section ' + (i + 1), text: (shows[i] || '') + ' ' + row, family: ownFormClose && i === rows.length - 1 ? 'booking' : rhythm.families[i] || '', shows: shows[i] || '' }))
      .filter((r, i, all) => i > 0 && (i < all.length - 1 || all.length - 2 < 4))
    : rhythm.sequence.map((f, i) => ({ id: 'section ' + (i + 1) + ' (' + f + ')', text: f.replace(/-/g, ' '), family: f, shows: '' })).filter((r, i) => i > 0 && r.family !== 'closing-action');
  const libContent = { pictures: ['photo', 'archive', 'setting', 'product', 'film', 'art'].some(a => assets.has(a)) || [...assets].some(a => /^(?:pictures|photos):\d+$/.test(a)) || carry.has('photos') || page === 'gaming',
    ui: assets.has('ui'), logos: [...assets].some(a => /^logos(?::\d+)?$/.test(a)),
    steps: carry.has('steps'), list: carry.has('list'), figures: carry.has('figures'), words: carry.has('words'), locations: locationCount(briefWords, assets),
    // the plans the brief sells (--has plans:<n>): a price row takes the pricing sections of that count (library.mjs rowPlans)
    plans: Math.max(0, ...[...assets].map(a => /^plans:(\d+)$/.exec(a)?.[1] || 0).map(Number)) || null,
    // the pictures the page can fill (deal-41 item 3): the photographs in hand (--has pictures:<n>; none counted, as many as
    // can be found) and the product's views (--has views:<n>); a pattern that needs more is not dealt (library.mjs picturesFor)
    photoCount: Math.max(0, ...[...assets].map(a => /^(?:pictures|photos):(\d+)$/.exec(a)?.[1] || 0).map(Number)) || null,
    views: Math.max(0, ...[...assets].map(a => /^views:(\d+)$/.exec(a)?.[1] || 0).map(Number)) || null,
    // the named list the copy holds (--has names:<n>: dishes, dates, towns): a list row takes a kit section built for about
    // that many items (deal-41 item 7, library.mjs rowItems)
    names: Math.max(0, ...[...assets].map(a => /^names:(\d+)$/.exec(a)?.[1] || 0).map(Number)) || null };
  const { dealLibrary, dealBig, sceneRow, patternLines, MOVE_ATTRS, PIN_MOVES, MOVE_IN_PLACE, unpinnedMove } = await import('./library.mjs');
  // the story's turn (references/story.md, The turn; library/stories.json turn): the row where the client's offer changes
  // something and the kinds of change it shows, its own first. The notes' Turn line wins ("Turn: #waitlist | change |
  // ..."), else the shape's turn beat on the section plan. The big moment is dealt by these kinds and stands on that row.
  const rowBeat = id => { const r = rows.find(x => x.split('|')[0].trim() === id); return (/\|\s*beat[:\s]+([\w-]+)/i.exec(r || '') || [])[1] || ''; };
  const turn = (() => {
    const t = story.turn || {};
    const said = String(notesStory?.turn || '');
    const fields = said.split('|').map(x => x.trim().toLowerCase());
    const named = (/^#([\w-]+)/.exec(said.trim()) || [])[1];
    // (a fact kind names the kind of change its fact shows: "Turn: #stay | time | ..." is a journey; clean-9a item 4)
    const said1 = fields.slice(1).map(f => (/^([a-z]+)/.exec(f) || [])[1]).find(k => TURN_KINDS.includes(k) || (k !== 'none' && FACT_KINDS[k]));
    const kind = said1 ? (TURN_KINDS.includes(said1) ? said1 : FACT_KINDS[said1].turn[0]) : null;
    const ids = contentRows.map(r => r.id.split(/\s/)[0]);
    let row = named && ids.includes('#' + named) ? '#' + named : null;
    if (!row && t.beat) { const m = ids.filter(id => rowBeat(id) === t.beat); row = (m.length > 1 && m[0] === ids[0] ? m[1] : m[0]) || null; }
    const kinds = [...new Set([...(kind ? [kind] : []), ...(t.shows || [])])];
    return { beat: (row && rowBeat(row)) || t.beat || '', row, kinds, what: t.what || '', from: named || kind ? 'copy.md' : 'the shape' };
  })();
  // the page's one move, from a fact of the brief (clean-9a item 2; scripts/move-deal.mjs, library/moves.json): the
  // facts typed and quoted, the move scored from them, its axis, readout and beats; dealt before the scenes and the
  // architecture, which carry it. A kept plan keeps its move; a plan without --brief has none (r25: Osteria's clock and
  // Tracewell's culprit trail were in the brief, and no step read them)
  // (two briefs, two moves: a brief whose best move was dealt to the last page of another client on this machine takes
  // its next fact; recent.mjs keeps the move, a hash of the client and its axis's figures; clean-9a item 5)
  // (the move's form, clean-10a item 1: type on a page that is not software, ui on a software page; a kept plan of
  // before 2.5.5 takes it from its page kind)
  const move = keep ? keep.move || null : briefWords ? md.dealMove({ brief: briefWords, page, client: clientName, recent: recentIds('moves'), has: [...assets] }) : null;
  if (move && !move.form) move.form = md.formOf(page, [...assets]);
  // (the scenes that may carry it: its fact kind's, ranked by the kinds its fact shows first; clean-9a item 4)
  const moveFact = move?.fact ? FACT_KINDS[move.fact] : null;
  // the held stage's own rows (clean-9d item 4; r25 Tracewell wrote the day-journey's hours as rows, "#trace ... hour one
  // of the held stage", "#queue ... hour two", "#path ... hour three", and the plan dealt #queue a screen of its own and
  // #path a bleed on the light ground, against the stage's rules): the rows right after the turn's row whose words name
  // them its steps (hour, step, beat, state, stop or screen two to six; "of the stage"; a stage field) are that stage's.
  // No library pattern stands on them, and where the turn holds the page's stage they take no scene, picture or ground
  // of their own (scene-deal.mjs dealScenes and sceneGrounds: a quiet scene on the stage's ground)
  const STEP_ROW = /\b(?:hour|step|beat|state|stop|screen|chapter|moment)\s+(?:two|three|four|five|six|[2-6])\b|\b(?:of|in) the (?:held )?stage\b|(?:^|\|)\s*stage\b/i;
  const stageSteps = (() => {
    const ids = rows.map(r => r.split('|')[0].trim().split(/\s/)[0]), at = turn.row ? ids.indexOf(turn.row) : -1, out = [];
    if (at < 0 || !rows.length) return out;
    for (let i = at + 1; i < rows.length - 1 && STEP_ROW.test(rows[i].split('|').slice(1).join('|')); i++) out.push(ids[i]);
    return out;
  })();
  const sceneMetaOf = id => { try { return JSON.parse(fs.readFileSync(path.join(skill, 'assets/scenes', id, 'meta.json'), 'utf8')); } catch { return {}; } };
  const dealMotion = exclude => run(path.join(here, 'moments.mjs'), ['pick', ...common, '--temper', temper, ...(opt('motion') === 'ask' ? ['--motion','ask'] : []), '--scene', 'deal', '--has', has,
    '--carry', [...carry].join(','), '--sections', String(sections), ...(opt('long') ? ['--long'] : []), ...(exclude.length ? ['--exclude', exclude.join(',')] : []), ...(turn.kinds.length || moveFact ? ['--turn', [...new Set([...(moveFact?.turn || []), ...turn.kinds])].join(',')] : []),
    ...(moveFact ? ['--allow', moveFact.scenes.join(',')] : []),
    // (the picture idea dealt first carries the hero: a scene stands on a content row, never as the hero; fix-32a)
    '--keep-hero', ...(reserveClose ? ['--keep-close'] : []), ...(action ? ['--action', action] : [])]);
  // the dealt scene's own row (library.mjs sceneRow): in the middle of the page, never the first row after the hero of a
  // longer page nor the close, never a row its own notes keep it off (meta avoidRows: "not on the work"). A scene that
  // finds no row on this page is dealt again without it (r11 Kanto: the relay, whose notes say not on the work, was dealt
  // to #work)
  // the builder's signature row (copy.md's Signature line, written before the deal) is theirs: the scene stands on
  // another row (r13 Kessler: the scene was dealt to the signature's row and the signature had to move)
  const signatureRow = (() => { try { return ((fs.readFileSync(path.join(dir, 'copy.md'), 'utf8').match(/^Signature:[ \t]*(#[\w-]+)/m) || [])[1] || '').trim(); } catch { return ''; } })();
  // ... unless the signature is the turn: then the scene is the signature, on the turn's row (one job)
  const sceneRows = signatureRow && signatureRow !== turn.row ? contentRows.filter(r => r.id.split(/\s/)[0] !== signatureRow) : contentRows;
  const sceneRowOf = (mo, meta) => mo.sceneFits.includes('hero') || mo.sceneFits.includes('close') ? undefined
    : sceneRow({ rows: sceneRows, content: libContent, roles: meta.roles || [], avoid: meta.avoidRows || [], prefer: turn.row });
  // (the earlier plan's scene sits out: item 7)
  const earlierScene = earlier?.bigKind === 'scene' && earlier.big ? [earlier.big] : [];
  let motion = keep ? keptMotion(keep) : dealMotion(earlierScene);
  for (const tried = []; !keep && motion.scene && contentRows.length && tried.length < 6 && sceneRowOf(motion, sceneMetaOf(motion.scene)) === null;) {
    tried.push(motion.scene);
    motion = dealMotion([...earlierScene, ...tried]);
  }
  const sceneHero = motion.sceneFits.includes('hero');
  const sceneClose = motion.sceneFits.includes('close');
  const effectRequest = opt('effect') === 'ask' || /\b(?:add|use|want|include|with|show)\s+(?:an? |a subtle |a quiet )?(?:shader|background effect|canvas background)\b/i.test(briefWords);
  const { dealContent } = await import('./content-deal.mjs');
  // (a template from a group fragment, heroes-<g>.json, is built whole with its own ground, picture or type: a dealt
  // gradient or effect goes behind it only when its entry lists a tech ground, as a type-led one on a plain ground does)
  const ownHero = !!heroFiles.css && !(hero.grounds || []).some(g => g && g.only === 'tech');
  const occupiedHero = variant === 'wide' || hero.window && assets.has('ui') || ['photo','film','place','collage','triptych'].includes(hero.id) || ['split','product'].includes(hero.id) && assets.has('photo') || ownHero || page === 'gaming' && assets.has('setting');   // (a game's setting is its hero's world)
  // heroTaken: a product window, a full-bleed photograph or a drawn world fills the hero, so a show gradient there would
  // glow behind the product view (mockup-glow) or vanish under the picture; it goes to the closing band (r11 Lumen, Moss)
  let { parts, gradient, demo, tools } = dealContent({ page, hardware: trade === 'hardware' || ['hardware','device'].includes(pageArg),
    assets: typeof opt('has') === 'string' ? assets : new Set(), rows, seed, palette, heroWindow: hero.window || variant === 'wide',
    heroTaken: occupiedHero || !!hero.window || page === 'gaming',
    dark: palette.bg && color.isDark(palette.bg), sceneHero, sceneClose, moving: effectRequest || opt('motion') === 'ask', brief: briefWords });
  if (keep) { gradient = keep.gradient ?? null; demo = keep.demo ?? null; }
  let effect = keep ? keep.effect ?? null : gradient?.moving ? gradient.effect : null;
  if (!keep && !gradient && effectRequest && techPage && !sceneHero && !occupiedHero && !expressive) {
    effect = run(path.join(here,'effects.mjs'), ['pick', ...common, '--palette', color.isDark(palette.bg) ? 'dark' : 'light', '--slots', page === 'gaming' ? 'band' : 'hero']).picks[0]?.id || null;
  }
  const h = readHistory(histFile);
  h.layout = frameHistory.layout;
  if (!keep && h.layout && typeof h.layout === 'object') h.layout[rhythmKind + ':rhythm'] = [...(h.layout[rhythmKind + ':rhythm'] || []), rhythm.id].slice(-8);
  h.dealt = frameHistory.dealt;
  const deck = JSON.parse(fs.readFileSync(path.join(skill, 'assets/motion/meta.json'), 'utf8')).entrances;
  const picture = assets.has('art') || assets.has('photo') || assets.has('film') || assets.has('object') || ['place', 'split', 'photo', 'product', 'film'].includes(hero.id);
  const meets = need => /window|ui/i.test(need) ? hero.window && assets.has('ui')
    : /moving|scene/i.test(need) ? sceneHero || hero.id === 'film'
    : /beside/i.test(need) ? picture && besideType(hero) && !['bleed', 'foot', 'name'].includes(form)
    : /70%|half/i.test(need) ? picture && (form || hero.id) !== 'split'
    : /photograph/i.test(need) ? assets.has('photo') : /picture/i.test(need) ? picture : true;
  // the entrance is dealt from the deck by weight (lib/motion-deal.mjs): the studied heroes stand, fade, rise, set
  // their words or open their picture, and only 2 in 100 raise the headline from line masks
  const { dealEntrance, entranceLine, besideType, MOTION_DEAL, dealHeadingReveal, headingLine, dealCurve, curveLine, dealHover, hoverLine } = await import('./lib/motion-deal.mjs');
  const entrance = (keep && deck.find(e => e.id === keep.entrance)) || dealEntrance({ deck, sceneHero, recent: h.entrances || [], rand: rng(seed + ':entrance'),
    fits: e => (!e.tempers || e.tempers.includes(temper)) && fitsKind(e, page, { tone }), meets });
  // the sections that carry a beat reveal as they enter, quiet pages too, two at least (the moves dealt from the library below)
  const reveals = keep ? keep.reveals : 'rise';
  if (!keep) h.entrances = [...(h.entrances || []), entrance.id].slice(-8);
  // one heading reveal a page, dealt (lib/motion-deal.mjs); a kept plan from before it has none and keeps its line masks
  const headingReveal = keep ? keep.headingReveal : dealHeadingReveal({ rand: rng(seed + ':heading-reveal'), recent: h.headingReveals || [] });
  if (!keep) h.headingReveals = [...(h.headingReveals || []), headingReveal].slice(-8);
  // reveals in two sizes: the page's picture reveal, dealt (lib/motion-deal.mjs, 2.5.4 fix-25); a kept plan from before keeps none
  const { dealPictureReveal, pictureLine } = await import('./lib/motion-deal.mjs');
  // (clean-1 item 2: the quiet fade only, every page; the older reveals stay in the kit by name)
  const pictureReveal = 'fade';
  if (!keep) h.pictureReveals = [...(h.pictureReveals || []), pictureReveal].slice(-8);
  const curve = keep ? keep.curve : dealCurve({ rand: rng(seed + ':curve'), recent: h.curves || [] });
  if (!keep) h.curves = [...(h.curves || []), curve].slice(-8);
  const hover = keep ? keep.hover : dealHover({ rand: rng(seed + ':hover'), recent: h.hovers || [] });
  if (!keep) h.hovers = [...(h.hovers || []), hover].slice(-8);

  const closeMoment = motion.picks.find(p => p.fits.length === 1 && p.fits[0] === 'closing');
  const closeTaken = ownFormClose ? 'the final form section' : sceneClose ? motion.scene : closeMoment?.id;
  const order = action === 'order';
  // the close is the deck's for every page, an order's too (2.5.4 deal-2: an order always took close-type)
  let close = keep ? keep.close ?? null : closeTaken ? null : layout.close;
  // one form a page: a hero that holds the enquiry form (needs form: split-form) leaves the close its plain close
  // (r13 Kessler: the form hero and a second form at the end)
  const formHero = (hero.needs || []).some(n => String(n).split('|').includes('form'));
  if (!keep && close === 'close-form' && formHero) close = 'close-type';
  // the close row of the section plan (its last row) and the dealt close agree: one close, one recipe. A close row that
  // shows a subject takes a close with a picture slot (close-split: the panel with the h2, the facts and the button,
  // beside it), one that shows nothing a close without one (close-type). (r9 Fika: an order page was dealt close-type
  // while its close row showed the box of six buns with its price; the builder built a split and deal-drift failed it)
  const closeRow = shows && close && close !== 'close-form' ? shows.length - 1 : -1;
  const closeShows = closeRow >= 0 && !/^nothing\.?$/i.test(shows[closeRow]);
  let closeWhy = '';
  // a close with a picture slot: the starter's split and photo closes and any deck entry that needs photographs
  const pictured = id => closeHasPicture(id, PART_DECK);
  if (!keep && closeRow >= 0 && close !== 'close-form') {
    const fitsHere = e => e.part === 'close' && !e.composition && e.kinds.includes(page) && (!e.tempers || e.tempers.includes(temper));
    const swapTo = want => dealPart(PART_DECK.filter(e => fitsHere(e) && pictured(e.id) === want && (want || !Object.keys(e.needs || {}).length)), { rand: rng(seed + ':close-row'), recent: frameHistory.layout?.[page + ':close'] || [] });
    if (closeShows && !pictured(close)) { closeWhy = `${close} has no picture and the close row shows ${shows[closeRow]}`; close = swapTo(true)?.id || 'close-split'; }
    else if (!closeShows && pictured(close)) { closeWhy = `${close} needs a picture and the close row shows nothing`; close = swapTo(false)?.id || 'close-type'; }
  }
  // a gradient dealt to the closing band and a close that turns its own band to a colour (data-scroll="turn") or stands
  // on the brand ground are one band asking for two grounds: the close is dealt again among the ones that keep the page's
  // ground, else the gradient goes (r13 Seamline: the colour-turn close and the dealt gradient band)
  // (its own band of colour: the part's element turns (data-scroll="turn") or stands on the brand ground)
  const turnsColour = id => { const e = PART_DECK.find(x => x.id === id); if (!e?.file) return false; try { const tag = (fs.readFileSync(path.join(skill, e.file), 'utf8').match(new RegExp('<[a-z]+[^>]*data-(?:part|pattern)="' + id + '"[^>]*>')) || [''])[0]; return /data-scroll=["']?turn\b|\bground-brand\b/.test(tag); } catch { return false; } };
  if (!keep && gradient?.slot === 'close' && close && turnsColour(close)) {
    const was = close, want = pictured(close);
    const alt = dealPart(PART_DECK.filter(e => e.part === 'close' && !e.composition && e.kinds.includes(page) && (!e.tempers || e.tempers.includes(temper)) && !turnsColour(e.id) && pictured(e.id) === want && (want || !Object.keys(e.needs || {}).length)), { rand: rng(seed + ':close-gradient'), recent: frameHistory.layout?.[page + ':close'] || [] });
    if (alt) { close = alt.id; closeWhy = `${was} turns its band to a colour and the closing band carries the dealt gradient: one ground a band`; }
    else { if (gradient.moving) effect = null; gradient = null; }
  }
  // a close on its own band of the brand colour (data-scroll="turn", .ground-brand) on a calm page whose brand colour is
  // not muted: the brand colour as a ground is one muted section at most (clean-8a item 1, lib/calm-colour.mjs; r24
  // Tracewell's safety orange under #pricing and #close), so the close is dealt again among those on the page's ground
  if (!keep && calmTemper(temper) && close && turnsColour(close) && palette.accent && !mutedBlock(palette.accent)) {
    const was = close, want = pictured(close);
    const alt = dealPart(PART_DECK.filter(e => e.part === 'close' && !e.composition && e.kinds.includes(page) && (!e.tempers || e.tempers.includes(temper)) && !turnsColour(e.id) && pictured(e.id) === want && (want || !Object.keys(e.needs || {}).length)), { rand: rng(seed + ':close-calm'), recent: frameHistory.layout?.[page + ':close'] || [] });
    if (alt) { close = alt.id; closeWhy = `${was} stands on the brand colour ${palette.accent}, too strong for a calm page's ground`; }
  }
  // a gradient never takes the place of a close's photographs: a close with a picture slot keeps its pictures on the
  // page's ground and the closing gradient goes (fix-27, look-r13 K)
  if (!keep && gradient?.slot === 'close' && close && pictured(close)) { if (gradient.moving) effect = null; gradient = null; }
  const comps = layout.compositions;
  if (!keep && (closeTaken || order) && comps.form === 'close-form') {
    comps.form = assets.has('photo') ? 'form-photo' : 'form-band';
    const forms = h.layout[page + ':form'];
    forms[forms.length - 1] = comps.form;
  }
  if (!keep) { const closes = h.layout[page + ':close']; closes[closes.length - 1] = close; }

  const ideaDeck = lib('ideas.json');
  const ideas = keep ? (keep.ideas || []).map(id => ideaDeck.find(s => s.id === id)).filter(Boolean) : dealIdeas(h, carry);
  h.stories = frameHistory.stories;
  // the reference library (references/library.md): 4 to 6 section patterns on the section rows (no hero: one is dealt) and
  // 3 to 4 motion moves, seeded and kept off this folder's recent ones; a kept deal keeps them
  const kitSections = (await import('./lib/kit-manifest.mjs')).kitManifest(skill);
  // a chapters or two-part-promise page changes ground only where a chapter or half begins (the dealt pattern stays in the history)
  if ((!keep || newStory) && expressive && ['chapters', 'two-part-promise'].includes(story.id)) layout.grounds = chapterGrounds(story.id, sections);
  // a colour turn turns a section to the page's second ground: a page whose sections stand on one ground is dealt none
  const secondGround = new Set(layout.grounds?.bySection || ['page']).size > 1;
  // the dealt scene's row gets no pattern and no move: the scene is that section (r11 Fika: the scene and a pattern were
  // dealt to the same section)
  const sceneAt = keep ? (keptMoment?.kind === 'scene' ? keptMoment.row || null : null) : motion.scene ? sceneRowOf(motion, sceneMetaOf(motion.scene)) || null : null;
  // a scene whose column or cut becomes the next section's ground (meta after: "inverse") has the inverse ground dealt to
  // the section after its row, on its own row the page's ground (r11 Harborline: the type scene asked for the inverse
  // section after it, its notes said never a light one, and the deal gave the dark page one ground). A quiet page keeps
  // two grounds, the footer's own counted: the other band goes, and a footer on a third ground gives way to one on none
  let sceneAfter = keep?.big?.after || null;
  if (!keep && sceneAt && sceneMetaOf(motion.scene).after === 'inverse') {
    const at = rows.length ? rows.findIndex((row, i) => (row.split('|')[0].trim() || 'section ' + (i + 1)) === sceneAt) : Number(/^section (\d+)/.exec(sceneAt)?.[1] || 0) - 1;
    if (at >= 0 && at + 1 < sections) {
      const by = expressive ? layout.grounds.bySection.slice() : Array(sections).fill('page');
      by[at] = 'page'; by[at + 1] = 'ground-inverse';
      // a chapters page keeps its grounds changing three times at most (the story's runs): when the scene's turn breaks
      // them, the page runs on its own ground through the scene and on the inverse after it, the closing ground last
      // (2.5.4 deal-2: a dealt order put the scene inside the first chapter run, five changes on a gaming page)
      if (expressive && layout.grounds.pattern === 'chapters' && by.slice(1).filter((g, i) => g !== by[i]).length > 3) {
        const lastGround = by[sections - 1];
        for (let i = 0; i < sections; i++) by[i] = i <= at ? 'page' : i < sections - 1 ? 'ground-inverse' : lastGround;
      }
      layout.grounds ={ ...layout.grounds, pattern: expressive ? layout.grounds.pattern : 'band', bySection: by };
      const own = FOOTER_GROUND[layout.footer];
      if (!expressive && own && own !== 'ground-inverse') {
        // (a footer of several houses only for a client with several: deal-41 item 4)
        const alt = PART_DECK.filter(e => e.part === 'footer' && e.kinds.includes(page) && (!FOOTER_GROUND[e.id] || FOOTER_GROUND[e.id] === 'ground-inverse') && placesFit(e.needs || {}, libContent.locations)).map(e => e.id);
        if (alt.length) {
          layout.footer = alt[Math.floor(rng(seed + ':scene-footer')() * alt.length)];
          const fh = frameHistory.layout?.[page + ':footer'];
          if (Array.isArray(fh) && fh.length) fh[fh.length - 1] = layout.footer;
        }
      }
      const nextRow = rows.length ? (rows[at + 1].split('|')[0].trim() || 'section ' + (at + 2)) : (contentRows.find(r => r.id.startsWith('section ' + (at + 2) + ' '))?.id || 'section ' + (at + 2));
      sceneAfter = { row: nextRow, ground: 'ground-inverse' };
    }
  }
  // no library pattern on the row the plan names for the turn (story-motion's big moment, built by the builder there when
  // no scene holds it) nor on the builder's signature row: those rows are the builder's own (fix-31; r14 Haus am Deich: a
  // pattern dealt onto the signature row). The scene's row was already kept off
  const ownRows = new Set([sceneAt, turn.row, ...stageSteps].filter(Boolean));
  const patternRows = contentRows.filter(r => !ownRows.has(r.id) && !(signatureRow && r.id.split(/\s/)[0] === signatureRow));
  const library = keep?.patterns || dealLibrary({ kind: page, rows: patternRows, content: libContent, temper, rand: rng(seed + ':library'), recent: (h.patterns || []).slice(-24), last: [...(Array.isArray(h.patternsLast) ? h.patternsLast : []), ...(earlier?.big && earlier.bigKind !== 'scene' ? [earlier.big] : []), ...recentIds('patterns')], manifest: kitSections, secondGround, scene: !!motion.scene, order: contentRows.map(r => r.id), sceneRow: sceneAt });
  // the page's one big moment (SKILL.md rule 5, the peak): the dealt scene, else a kit section that holds its stage
  // (manifest "big"), on the row that suits it. Every page gets one, whatever its temper (r10: 0 scenes on 10 pages)
  let big = keep ? keptMoment || null : null;
  if (!keep) {
    if (motion.scene) big = { kind: 'scene', id: motion.scene, beat: rowBeat(sceneAt) || turn.beat, shows: motion.sceneShows || turn.kinds[0] || '', ...(sceneAt ? { row: sceneAt } : {}), ...(sceneAfter ? { after: sceneAfter } : {}), third: motion.sceneThird || 'middle', hold: Math.min(3, motion.sceneHold || 1), ...(motion.fetch ? { fetch: motion.fetch } : {}), ...(motion.sceneWords ? { words: 'claim' } : {}) };
    else {
      const k = dealBig({ kind: page, rows: contentRows, content: libContent, sections: library.sections, manifest: kitSections, rand: rng(seed + ':big'), recent: [...recentIds('bigs'), ...(h.patterns || []).slice(-24)], pinned: library.pinned || [], exclude: earlier?.big && earlier.bigKind !== 'scene' ? [earlier.big] : [], kinds: turn.kinds, prefer: turn.row });
      if (k) {
        if (!k.already) {
          const at = library.sections.findIndex(s => s.row === k.row);
          const entry = { id: k.id, row: k.row, form: k.form, forms: k.forms, align: k.align, shows: k.shows || '', why: k.why, kit: k.kit };
          // (six patterns at most: on a row that had none, the last dealt pattern makes room)
          if (at >= 0) library.sections[at] = entry; else { if (library.sections.length >= 6) library.sections.pop(); library.sections.push(entry); }
          // the kit section moves itself: a library move dealt to its row goes to a row that has none yet
          const taken = on => library.motion.some(m => String(m.on).startsWith(on)) || on === k.row;
          // (a move that pins never lands beside the big section or another pinned stage)
          const ids = contentRows.map(r => r.id), pins = new Set([...(library.pinned || []), k.row]);
          const near = id => { const i = ids.indexOf(id); return pins.has(ids[i - 1]) || pins.has(ids[i + 1]); };
          for (const m of library.motion.filter(m => String(m.on).startsWith(k.row))) {
            const to = contentRows.find(r => !taken(r.id) && !(PIN_MOVES.includes(m.kind) && (near(r.id) || pins.has(r.id))));
            m.on = to ? to.id + (to.shows ? ' (' + to.shows.split(' ').slice(0, 8).join(' ') + ')' : '') : 'a content section that has no move yet';
          }
        }
        big = { kind: 'kit', id: k.id, row: k.row, hold: k.hold || 2, beat: rowBeat(k.row) || turn.beat, shows: k.turnShows || turn.kinds[0] || '' };
      }
      // no scene and no kit section shows this turn: the builder builds the turn itself as the held stage, on its row
      // (a scene that cannot carry the client's content is not dealt)
      else if (turn.beat) big = { kind: 'own', row: turn.row || null, hold: 2, beat: turn.beat, shows: turn.kinds[0] || '' };
    }
  }
  if (!keep) h.patterns = [...(h.patterns || []), ...library.sections.map(s => s.id), ...library.heroes.map(x => x.id)].slice(-40);
  // the last plan's section patterns: the next plan in this folder deals none of them again while another fits (library.mjs)
  if (!keep) h.patternsLast = library.sections.map(s => s.id);
  // the big moment and the section patterns go into the machine's recent deals now (recent.mjs, at plan time under its
  // lock), so a build planned in another folder a minute later is dealt others (r13: one scene on two of four pages)
  if (!keep && !opt('no-record')) recordIds({ bigs: big?.id, patterns: library.sections.map(s => s.id) });
  const sub = {};
  if (page === 'gaming' && !assets.has('art')) sub.illustrate = "draw the game's own world";
  if (['product', 'tech'].includes(page) && !assets.has('photo')) sub.illustrate = 'show the product itself in a built picture';
  if (['software', 'tech', 'service'].includes(page)) sub['data-picture'] = 'show a figure, range or comparison when the copy supplies one';
  if (['place', 'product', 'service'].includes(page) && assets.has('photo')) sub['image-direction'] = 'direct the crops and scale when the page carries six or more photographs';
  if (!assets.has('logo')) sub['brand-mark'] = 'draw a mark if the brief needs one, or use the dealt mark';
  const requestedMascot = mascotRequest(briefWords);
  if (requestedMascot === true || (requestedMascot === null && ['software', 'gaming', 'product'].includes(page) && !['clinic', 'law', 'hotel'].includes(trade))) {
    const mascot = requestedMascot === true || rng(seed + ':mascot')() < 1 / 3;
    if (!keep) h.mascot = [...(h.mascot || []), { seed, dealt: mascot }].slice(-40);
    if (mascot) sub.mascot = 'give a recurring guide or character one consistent form';
  }
  let placements;
  if (requestedMascot) {
    const beat = story.beats[1];
    placements = [
      {place:'hero', pose:'greeting'},
      {place:reactionSection || beat.id + ' showing ' + beat.show, pose:'reacting to the result'},
      {place:'footer', pose:'resting'}
    ];
    sub.mascot = placements.map(p => p.place + ': ' + p.pose).join('. ') + '. Use three distinct poses from subskills/mascot, each marked data-mascot and at least 96px tall at 1440px';
  }
  const actionColour = keep ? keep.actionColour : !expressive && rng(seed + ':action-colour')() < 1/3 ? 'ink' : 'accent';
  // (the name large in the footer only where the name is the story: fix-40 deal item 9)
  let footerWordmark = keep ? !!keep.footerWordmark : !expressive && NAME_STORY.test(briefWords || '') && rng(seed + ':footer-wordmark')() < 1/2;
  // the picture idea was dealt before the hero (above). What the frame dealt since may still ask for another one: the
  // palette (a light ground on a dark page, a cool-only ground on a warm accent), a scene that fetches photographs (one
  // picture language: no drawing or 3D object beside them), or an effect the brief asked for (it is the hero's picture)
  const darkPage = !!(palette.bg && color.isDark(palette.bg));
  if (!keep && !ideaForce && pictureDeal.pick.family === 'ground' && !pi.pictureCandidates({ ...pictureBase, dark: darkPage, accent: palette.accent }).some(c => c.id === pictureDeal.pick.id))
    pictureDeal = pi.dealPicture({ ...pictureBase, dark: darkPage, accent: palette.accent, carriedBy: hero.id });
  if (!keep && !ideaForce && big?.fetch && (['drawn'].includes(pictureDeal.pick.family) || pictureDeal.pick.family === 'three' && pictureDeal.pick.id !== 'three terrain-flyover' || pictureDeal.pick.id === 'ground mark'))
    pictureDeal = pi.dealPicture({ ...pictureBase, dark: darkPage, accent: palette.accent, photoPage: true, carriedBy: hero.id });
  // an effect the brief or --effect asked for, and dealt, is the hero's picture itself; a kept scene hero is its own
  const effectAsked = !keep && effectRequest && (!!effect || !!gradient?.moving) && !sceneHero ? (effect || gradient?.effect || 'moving field') : null;
  const keptEffect = keep?.picture?.family === 'effect' ? String(keep.picture.id).replace(/^effect /, '') : null;
  if (effectAsked || keptEffect || sceneHero) pictureDeal = pi.dealPicture({ ...pictureBase, sceneHero: !!sceneHero, effectHero: effectAsked || keptEffect });
  const pictureFamily = pictureDeal.pick.family;
  if (!keep && !opt('no-record')) recordIds({ pictures: pictureDeal.pick.id });
  let gaveWay = '';
  if (!keep && !['scene', 'effect'].includes(pictureFamily) && gradient && gradient.slot !== 'close') { gaveWay = (gradient.moving ? 'the moving field ' : 'the gradient ') + (gradient.preset || gradient.tier); if (gradient.moving) effect = null; gradient = null; }
  if (!keep && !['scene', 'effect'].includes(pictureFamily) && effect && page !== 'gaming') { gaveWay = gaveWay || 'the effect ' + effect; effect = null; }
  // (the words and the screens a page runs: wordBudget again once the held stage is known, below the architecture)
  let wordsDeal = pi.wordBudget(sections);
  const scaleDeal = pi.dealScale({ page, brief: briefWords, seed, picture: pictureDeal });
  const wordmarkDeal = pi.dealWordmark({ page, brief: briefWords, trade, temper, seed, face: type?.display?.family || '', text: type?.text?.family || '', cls: type?.class || '', weight: type?.display?.[page] || (type?.display?.w || [])[1] || 600, picture: pictureDeal, heroWordmark: /wordmark|masthead|title-page/.test(hero.id) || NAME_H1.includes(hero.id), footer: footerWordmark });
  // (a kept plan keeps where its name stands large: the rules below ran when it was dealt)
  if (keep?.wordmark?.big) wordmarkDeal.big = keep.wordmark.big;
  // the name large once: a footer wordmark only when the deal put the large one there
  if (!keep && wordmarkDeal.big !== 'footer') footerWordmark = false;
  const split = ['split','collage','triptych'].includes(hero.id);
  const acrossRoll = rng(seed + ':across')();
  // Keep the suited hero and its recency history. A split can also stage its subject below the offer.
  const builtProduct = pageType === 'product' && !['photo','film','art'].some(material => assets.has(material));
  const stackChance = builtProduct ? .6 : pageType === 'software' ? .44 : pageType === 'product' ? 0 : .2;
  let headline = 'across';
  if (hero.id === 'place' && (form === 'split' || form === 'bleed' && acrossRoll < .5)) headline = 'split';
  if (split && opt('view') !== 'wide' && (expressive || acrossRoll >= stackChance)) headline = 'split';
  // a hero window of the product's own UI needs 880 x 480 at 1440 (SKILL.md, compose.md): beside a split's copy it gets
  // five of twelve columns, about 483px, so a desktop window always runs across below the headline; only a phone view
  // (300 x 600) fits beside it (r10 Lumen: a five-column window could not meet the rule)
  const windowHero = !!hero.window && assets.has('ui') && !/\b(?:phone|mobile|ios|android|iphone)\b/i.test(briefWords);
  if (split && windowHero && headline === 'split') headline = 'across';
  if (keep?.headline) headline = keep.headline;
  // the window across below the headline is the 880 x 480 one only as a peek: under a two-line headline, its lead and
  // buttons, a window that ends at the fold stands about 390px tall at 1440x900 (r13 Driftwatch: 387px), so it runs past
  // the first screen (hero--peek: 560 to 760px tall, 420px or more in the first screen)
  if (!keep && split && windowHero && headline === 'across') peek = true;
  // a show gradient behind a hero whose headline runs across above the window: the words take the field's top, not its
  // left (r8: the left text zone fought the headline across and the window's 420 px)
  if (gradient?.tier === 'show' && gradient.slot === 'hero' && headline === 'across') gradient.zone = 'top';
  const fragmentSets = {
    software:['window','doc','stat'], tech:['terminal-run','stat'], gaming:['slider','stat'],
    product:['slider','stat'], service:['calendar','doc'], place:['calendar','checklist']
  };
  let views = fragmentSets[page];
  if (physical) views = ['object in use', 'two or three close details with callouts (tools/frame.mjs)', 'specification table', 'box contents', 'connections and compatibility', 'comparison if supplied', 'price and delivery'];
  else if (trade==='devtool' || page==='software' && /\b(build|repository|developer tool|commit)\b/i.test(briefWords)) views=['diff-review','terminal-run','stat'];
  else if (page==='software' && /\b(schedule|scheduling|calendar|booking)\b/i.test(briefWords)) views=['calendar','checklist','notify'];
  // the closest finished pair in assets/craft/pairs for each visual the plan names (references/craft.md): the builder
  // opens it before drawing and sets its own crops beside it in the polish rounds
  const dark = !!(palette.bg && color.isDark(palette.bg));
  // (a template from a group fragment is its own finished pair: its demo)
  const heroPairRaw = heroFiles.css ? null : page === 'gaming' ? (assets.has('art') ? null : 'game-hero')
    : physical ? (assets.has('photo') ? 'callout' : 'camera')
    : (pictureFamily === 'screen' || variant === 'wide') && (hero.window || variant === 'wide' || (['software', 'tech'].includes(page) && assets.has('ui'))) ? (dark ? 'dark-hero' : 'product-window')
    : ['statement', 'word', 'centred', 'editorial'].includes(hero.id) && !picture ? 'type-hero'
    : ['photo', 'film', 'place', 'collage', 'triptych', 'split', 'product'].includes(hero.id) && !assets.has('photo') && !assets.has('film') ? (page === 'place' ? 'shop-front' : 'photo-stand-in')
    : null;
  const viewPairsRaw = physical ? ['camera', 'callout'] : page === 'gaming' ? ['game-hero']
    : ['product-window', ...(/\b(app|phone|mobile|ios|android)\b/i.test(briefWords) || page === 'software' && trade === 'app' ? ['phone-app'] : [])];
  // the close row's pairs: only a drawing guide for the picture in a close that has one (the starter's split and photo
  // closes and a kit close with a photograph alike), never a layout of its own (pricing, quote, proof, features, a split
  // section): the close's recipe is the layout
  const LAYOUT_PAIRS = ['pricing', 'quote', 'proof-row', 'feature-grid', 'icons', 'section', 'type-hero', 'data-picture'];
  const sectionPairsRaw = shows ? shows.map((subject, i) => i === closeRow ? (closeShows && pictured(close) ? drawPairs(subject, assets, LAYOUT_PAIRS) : []) : pairsFor(subject, rhythm.families[i], assets)) : null;
  // one picture language a page: a drawn pair only on a drawn page (gaming, a mascot, supplied art or an illustrated
  // brand); a photographic page takes its photograph twin or none, and keeps the product window, the device in HTML,
  // the chart, the type-led and the layout pairs
  const drawnPage = page === 'gaming' || !!sub.mascot || assets.has('art') || /\b(?:illustrat\w*|hand[- ]drawn|drawn|cartoon|comic)\b/i.test(briefWords);
  const DRAWN_PAIRS = new Set(['bun', 'callout', 'camera', 'floor-plan', 'game-hero', 'iso-object', 'mascot', 'quay', 'route-map', 'shop-front', 'photo-stand-in', 'feature-grid']);
  const PHOTO_TWIN = { camera: 'photo-product', callout: 'photo-product', bun: 'photo-product', 'shop-front': 'photo-hero', quay: 'photo-hero' };
  // a product window or an app screen only where the page shows the product's UI (r: a cafe's "window seats" named it)
  const UI_PAIRS = ['product-window', 'dark-hero', 'phone-app'];
  const uiPage = assets.has('ui') || ['software', 'tech'].includes(page);
  const pairOk = id => !id ? id : UI_PAIRS.includes(id) && !uiPage ? null : drawnPage || !DRAWN_PAIRS.has(id) ? id : PHOTO_TWIN[id] || null;
  const pairList = list => [...new Set(list.map(pairOk).filter(Boolean))];
  // the hero's pair follows the picture idea: none for a ground, a 3D piece or a scene; the type hero's for a type idea
  const heroPair = ['ground', 'three', 'scene', 'effect'].includes(pictureFamily) ? null : pictureFamily === 'type' ? 'type-hero' : pairOk(heroPairRaw);
  const viewPairs = pairList(viewPairsRaw);
  const sectionPairs = sectionPairsRaw ? sectionPairsRaw.map(pairList) : null;
  const CLOSE_RECIPE = {
    'close-type': 'the h2 large, one line and the button at its own width, the terms in .terms beside it; no picture (starter.html: the default closing__cta close--type)',
    // the name across the wrap is a large wordmark: a quiet page shows it only with the dealt large wordmark (sections.md,
    // sections-library.md close-word; system.css hides it otherwise), and then the footer's name stays small (fix-31 8c,
    // r14 Fieldnote: the plan said the name shows, system.css hid it)
    'close-word': expressive ? 'the h2 and the button on one row, then the name across the .wrap; no picture (starter.html: template close-word)'
      : footerWordmark ? 'the h2 and the button on one row, then the name across the .wrap: it is the page\'s large wordmark (the footer carries data-wordmark="large" and keeps its own name small); no picture (starter.html: template close-word)'
      : 'the h2 and the button on one row, without the name line: a quiet page sets the name large only with a dealt large wordmark, so leave out .close__word (system.css hides it); no picture (starter.html: template close-word)',
    'close-split': 'a tinted panel with the h2, one line, up to three supplied facts and the button, beside one picture (starter.html: template close-split)',
    'close-photo': 'the head row (h2, one line, the button), then the clientâ€™s photograph down to the links (starter.html: template close-photo)',
  };
  // the lit ground of a tech page (data-ground on <html>): dealt from the seed and kept in plan.json with the grounds, so a
  // second print and a --story run name the same one (r10 Moss, Harborline: it changed on every print)
  // the name drawn large once a page (r15 Halde: close-word and the outline-name footer both drew it). A footer part
  // whose design is the name large (its summary says so) is the page's large name; beside a hero that is the name it is
  // dealt again among the footers on the same ground that keep the name small
  // a hero whose h1 is the name: the header carries the mark, the links and the action, never the name again (the
  // templates' rule). No nav part that is the name itself (the corner name, the corner stack: r15 Osteria, masthead under
  // nav-corners), and the mark is a mark, not the name alone (r15 Atelier Ronne: three nav-name instructions disagreed)
  const NAME_NAVS = ['nav-corners', 'nav-corner-stack'];
  if (!keep && NAME_H1.includes(hero.id)) {
    if (NAME_NAVS.includes(layout.nav)) {
      const alt = dealPart(PART_DECK.filter(e => e.part === 'nav' && e.kinds.includes(page) && (!e.tempers || e.tempers.includes(temper)) && !NAME_NAVS.includes(e.id) && !Object.keys(e.needs || {}).length), { rand: rng(seed + ':nav-name'), recent: frameHistory.layout?.[page + ':nav'] || [] });
      if (alt) { layout.nav = alt.id; const nl = h.layout?.[page + ':nav']; if (Array.isArray(nl) && nl.length) nl[nl.length - 1] = alt.id; }
    }
    if (layout.mark === 'wordmark') layout.mark = 'initial';
  }
  const nameFooter = id => /\bname\b[^.]*\b(?:large|across the whole)/i.test(PART_DECK.find(e => e.id === id)?.summary || '');
  const footerGroundOf = id => { if (FOOTER_GROUND[id]) return FOOTER_GROUND[id]; const e = PART_DECK.find(x => x.id === id); if (!e?.file) return null; try { const tag = (fs.readFileSync(path.join(skill, e.file), 'utf8').match(new RegExp('<[a-z]+[^>]*data-part="' + id + '"[^>]*>')) || [''])[0]; return (tag.match(/\bground-(?:inverse|brand|surface|lit)\b/) || [])[0] || null; } catch { return null; } };
  // (the hero is the name when its h1 or its picture idea is the name; a wordmark dealt large on the hero by the seed gives
  // way to a footer part that draws the name, below)
  const heroIsName = pictureDeal.pick.id === 'type wordmark' || NAME_H1.includes(hero.id);
  if (!keep && heroIsName && nameFooter(layout.footer)) {
    const g = footerGroundOf(layout.footer);
    // (the same ground first; else one on the page's own ground, which adds no ground and no dark block)
    const fits = e => e.part === 'footer' && e.kinds.includes(page) && (!e.tempers || e.tempers.includes(temper)) && !nameFooter(e.id) && !Object.keys(e.needs || {}).length;
    const same = PART_DECK.filter(e => fits(e) && footerGroundOf(e.id) === g);
    const alt = dealPart(same.length ? same : PART_DECK.filter(e => fits(e) && !footerGroundOf(e.id)), { rand: rng(seed + ':footer-name'), recent: frameHistory.layout?.[page + ':footer'] || [] });
    if (alt) { layout.footer = alt.id; const fl = h.layout?.[page + ':footer']; if (Array.isArray(fl) && fl.length) fl[fl.length - 1] = alt.id; }
  }
  // (a lit ground is a pale field: never on a dark palette; r17 Fieldnote was dealt sage on blue-black)
  if (techPage && layout.grounds && !(palette.bg && color.isDark(palette.bg))) layout.grounds.lit = layout.grounds.lit || ['sand', 'sage'][Math.floor(rng(seed + ':lit')() * 2)];   // (never sky: grounds.js paints the kit's sky ground on any [data-ground], <html> too; r15 Fieldnote)
  // a quiet page shows one dark block at most: a close on its own band of colour above a dark footer is two (r13
  // Driftwatch: the three-cell close on the brand ground over footer-dark); the close is dealt again among those that
  // keep the page's ground (read after the footer is final: a scene may deal it again)
  const footerTag = (() => { const e = PART_DECK.find(x => x.id === layout.footer); if (!e?.file) return ''; try { return (fs.readFileSync(path.join(skill, e.file), 'utf8').match(new RegExp('<[a-z]+[^>]*data-part="' + e.id + '"[^>]*>')) || [''])[0]; } catch { return ''; } })();
  const darkFooter = layout.footer === 'footer-dark' || /\bground-inverse\b/.test(footerTag);
  const darkClose = id => turnsColour(id) || (() => { const e = PART_DECK.find(x => x.id === id); if (!e?.file) return false; try { return /ground-inverse/.test((fs.readFileSync(path.join(skill, e.file), 'utf8').match(new RegExp('<[a-z]+[^>]*data-(?:part|pattern)="' + id + '"[^>]*>')) || [''])[0]); } catch { return false; } })();
  if (!keep && temper === 'quiet' && darkFooter && close && darkClose(close)) {
    const was = close, want = pictured(close);
    const alt = dealPart(PART_DECK.filter(e => e.part === 'close' && !e.composition && e.kinds.includes(page) && (!e.tempers || e.tempers.includes(temper)) && !darkClose(e.id) && pictured(e.id) === want && (want || !Object.keys(e.needs || {}).length)), { rand: rng(seed + ':close-dark'), recent: frameHistory.layout?.[page + ':close'] || [] });
    if (alt) { close = alt.id; closeWhy = `${was} stands on its own band of colour above the dark footer of a quiet page: one dark block a page`; const cl = h.layout?.[page + ':close']; if (Array.isArray(cl) && cl.length) cl[cl.length - 1] = close; }
  }
  // a quiet page keeps to three flat grounds (the gate's grounds check: the page, one tint, one dark): a dealt close or kit
  // section that brings a ground of its own the page does not already use is the fourth. The close is dealt again among
  // those that keep to the page's grounds; a kit section dealt as a pattern is built on the page ground (fix-31; r14
  // Halde: the colour-turning close and the steps section each brought another ground)
  const ownGround = id => {
    const e = PART_DECK.find(x => x.id === id) || kitSections.find(m => m && m.id === id);
    if (!e?.file) return null;
    try {
      const tag = (fs.readFileSync(path.join(skill, e.file), 'utf8').match(new RegExp('<[a-z]+[^>]*data-(?:part|pattern)="' + id + '"[^>]*>')) || [''])[0];
      if (/data-scroll=["']?turn\b|\bground-brand\b/.test(tag)) return 'ground-brand';
      const m = tag.match(/\bground-(inverse|surface|lit)\b/);
      return m ? 'ground-' + m[1] : null;
    } catch { return null; }
  };
  if (!keep && temper === 'quiet' && !expressive) {
    const used = new Set(['page', ...(layout.grounds?.bySection || []).filter(g => g && g !== 'page'), ...(FOOTER_GROUND[layout.footer] ? [FOOTER_GROUND[layout.footer]] : [])]);
    const fourth = g => g && !used.has(g) && used.size >= 3;
    if (close && fourth(ownGround(close))) {
      const was = close, want = pictured(close);
      const alt = dealPart(PART_DECK.filter(e => e.part === 'close' && !e.composition && e.kinds.includes(page) && (!e.tempers || e.tempers.includes(temper)) && !fourth(ownGround(e.id)) && pictured(e.id) === want && (want || !Object.keys(e.needs || {}).length) && !(darkFooter && darkClose(e.id))), { rand: rng(seed + ':close-grounds'), recent: frameHistory.layout?.[page + ':close'] || [] });
      if (alt) { close = alt.id; closeWhy = `${was} brings a ground of its own, a fourth on a quiet page that already shows ${[...used].join(', ')}`; const cl = h.layout?.[page + ':close']; if (Array.isArray(cl) && cl.length) cl[cl.length - 1] = close; }
    }
    if (close && ownGround(close)) used.add(ownGround(close));
    for (const s of library.sections) {
      const g = s.kit ? ownGround(s.id) : null;
      if (fourth(g)) s.onPage = g; else if (g) used.add(g);
    }
  }
  // the nav, footer and close as finally dealt go into the machine's recent deals (recent.mjs): the next build in another
  // folder is dealt others while others fit (look-r13: one close, one footer on two pages of a round)
  if (!keep && !opt('no-record')) recordIds({ navs: layout.nav, footers: layout.footer, closes: close });
  // the signature move as copy.md holds it at this deal: recorded, so a later plan in this folder can name it (item 7)
  const signatureLine = (() => { try { return (fs.readFileSync(path.join(dir, 'copy.md'), 'utf8').match(/^Signature:[ \t]*(#[^|\r\n]+\|[^\r\n]{10,})$/m) || [])[1] || ''; } catch { return ''; } })();
  const signatureOwn = signatureLine && !/<[^>]+>/.test(signatureLine) ? signatureLine.trim() : '';
  // the page's architecture (references/architecture.md): dealt among the ones the kind, story, sections and brief carry
  const { dealArchitecture, architectureLines } = await import('./architecture.mjs');
  // zoom-through opens the hero's picture to the whole screen: only with the client's own wide photograph or film in hand
  // and a photograph idea on the hero (stand-ins are no strong wide photograph; r15 Osteria)
  const widePhoto = pictureDeal.pick.family === 'photo' && (assets.has('film') || assets.has('photo') && photosSupplied(briefWords));
  const archOpts = { page, story: story.id, sections, brief: briefWords, has: [...assets, ...carry, ...(photoOnPage ? ['photo'] : []), ...(pictureDeal.pick.family === 'three' && pictureDeal.pick.id !== 'three terrain-flyover' ? ['object'] : []),
    // (index-first opens on the list itself: never dealt behind a hero that opens on a picture, an object or a screen; fix-36 item 8)
    ...(LIST_HEROES.includes(hero.id) ? [] : ['picture-hero'])], seed, turn: turn.kinds, big: big?.kind === 'architecture' ? 'scene' : big?.kind, calm: opt('architecture') === 'calm', recent: keep ? [] : recentIds('architectures'), trade,
    // (zoom-through and backdrop-statements open on the client's own photographs over the whole screen: never on stand-ins)
    exclude: widePhoto ? [] : ['zoom-through', 'backdrop-statements'],
    // (only the architectures that carry the dealt move: clean-9a item 3)
    ...(move ? { move } : {}) };
  let architecture = dealArchitecture({ ...archOpts, force: typeof opt('architecture') === 'string' ? opt('architecture') : null });
  // (a kept plan prints its own architecture: the seed deals it again, and it is taken by name only where that differs)
  if (keep?.architecture && typeof opt('architecture') !== 'string' && architecture.pick.id !== keep.architecture) architecture = dealArchitecture({ ...archOpts, force: keep.architecture });
  if (!keep && !opt('no-record')) recordIds({ architectures: architecture.pick.id, ...(move ? { moves: md.moveKey(move, clientName, briefWords) } : {}) });
  // an architecture that holds the screen is the page's one big moment (r15 Osteria zoom-through, Tracewell sticky-spine:
  // each printed beside a scene as "the one big moment"): the dealt scene or kit section goes (its row becomes a plain
  // section), the scene line prints none and the big moment line points to the architecture, on the turn
  // (a kept plan with --architecture <id> takes that one: a held one takes the big moment here too, and a kept plan whose
  // architecture held the stage gives it back to the turn when the flag takes a calm one)
  const archFlag = keep && typeof opt('architecture') === 'string';
  if (archFlag && !architecture.held && big?.kind === 'architecture') big = { kind: 'own', row: turn.row || null, hold: 2, beat: turn.beat, shows: turn.kinds[0] || '' };
  if ((!keep || archFlag) && architecture.held) {
    if (big?.kind === 'kit') library.sections = library.sections.filter(s => s.id !== big.id);
    big = { kind: 'architecture', id: architecture.pick.id, row: turn.row || null, hold: 2, beat: turn.beat, shows: turn.kinds[0] || '' };
    motion.scene = null;
  }
  // the move's carrier (clean-9a item 3): the architecture that carries it (a held one is the big moment above), else a
  // piece of assets/moves that carries it, else a scene its fact kind allows (moments.mjs FACT_KINDS), else the builder's
  // own held stage on the turn. A scene or kit section dealt by the turn's kind that does not carry the move gives its
  // place to it (r25 Feld: a range scene held the kindergarten while the brewery, the brief's fact, shrank)
  // (a held architecture taken with --architecture <id>, the builder's swap, keeps its stage)
  if (move?.fact && !keep && !architecture.carries && !architecture.held) {
    const carriers = md.carriersOf(move.id), piece = carriers.pieces[0] || null;
    const sceneCarries = big?.kind === 'scene' && carriers.scenes.includes(big.id);
    if (!big || piece || !sceneCarries) {
      if (big?.kind === 'kit') library.sections = library.sections.filter(s => s.id !== big.id);
      if (big?.kind === 'scene') motion.scene = null;
      big = { kind: 'own', row: turn.row || null, hold: 2, beat: turn.beat, shows: turn.kinds[0] || '', ...(piece ? { piece: piece.id } : {}) };
    }
  }
  // a Signature line that names the move's fact keeps the held slot (clean-9a item 6; r25 Feld: "#music-school | the Linz
  // brewery held on the screen ...", while a range scene dealt by the turn's kind held the kindergarten on #buildings and
  // the plan told the signature to stay small; the brewery shrank to a postage stamp): a scene or kit section dealt on
  // another row gives its place, the builder's own stage of the move (or its piece) on the signature's row; the
  // builder's own stage moves there. A held architecture stays on the turn: the signature line asks for it there
  const sigNames = !!move && !keep && !!signatureRow && md.namesMove(move, signatureLine) > 0 && contentRows.some(r => r.id.split(/\s/)[0] === signatureRow);
  if (sigNames && big && ['scene', 'kit', 'own'].includes(big.kind) && String(big.row || '').split(/\s/)[0] !== signatureRow) {
    if (big.kind === 'kit') library.sections = library.sections.filter(s => s.id !== big.id);
    if (big.kind === 'scene') motion.scene = null;
    const piece = big.piece || (move.fact ? md.carriersOf(move.id).pieces[0]?.id : null);
    big = { kind: 'own', row: signatureRow, hold: 2, beat: rowBeat(signatureRow) || turn.beat, shows: turn.kinds[0] || '', ...(piece ? { piece } : {}) };
    library.sections = library.sections.filter(s => s.row.split(/\s/)[0] !== signatureRow);
  }
  // the opening move at the top (motion-1; references/motion.md, The opening; scripts/openings.mjs): about half the pages,
  // by the kind, what the client has and the dealt hero it lays on; none beside a scene or a 3D object in the hero, nor
  // with an architecture that opens the hero itself. A kept plan keeps its own; --opening <id|none> changes this line
  // alone. With one, the page keeps at most one held stage after it and no other pinned piece (the moves below unpin,
  // a pinned moment goes)
  const { dealOpening, openingLines } = await import('./openings.mjs');
  const openingFlag = typeof opt('opening') === 'string' ? opt('opening') : null;
  let openingDeal = openingFlag === 'none' ? { pick: null }
    : openingFlag ? dealOpening({ force: openingFlag })
    : keep ? (keep.opening?.id ? dealOpening({ force: keep.opening.id }) : { pick: null })
    : dealOpening({ page, hero: hero.id, form, trade, has: [...assets, ...(photoOnPage ? ['photo'] : [])], brief: briefWords, architecture: architecture.pick.id, seed,
        sceneHero: sceneHero || pictureDeal.pick.family === 'three' });
  let opening = openingDeal.pick ? { id: openingDeal.pick.id, row: (rows[1] || '').split('|')[0].trim() || null } : null;
  // (the sheet's top edge: straight on a quiet or lively page, clean-11a item 2; openings.mjs edgeOf)
  if (opening?.id === 'sheet-rises') { const { edgeOf } = await import('./openings.mjs'); opening.edge = edgeOf(temper); }
  // the opening and the held stage never share a row (clean-8c item 2; r24 Osteria's day-journey and Feld's chapter-half
  // were dealt on the row the opening lands on, the builder's Turn line naming the row after the hero: Osteria's builder
  // moved the turn a row on and its kept plan still printed the old row, Feld's dropped the opening). The opening lands on
  // the row after the hero (data-op-next); a held architecture or the builder's own stage there takes the next free row
  // after it (the turn's beat first; no pattern, move or pin on it, not practical, not the close) and shows the turn's
  // object one step on. A scene or a kit section keeps the row its fit chose, and the page takes no opening, as when no
  // row is free. A kept plan's stage follows a Turn line moved since, never onto the opening's row
  {
    const rowId = (x) => String(x || '').trim().split(/\s/)[0];
    const landing = opening?.row || '';
    const ownStage = big && ['architecture', 'own'].includes(big.kind);
    if (keep && ownStage && turn.from === 'copy.md' && turn.row && rowId(turn.row) !== rowId(big.row) && rowId(turn.row) !== rowId(landing) && contentRows.some(r => rowId(r.id) === rowId(turn.row)))
      big = { ...big, row: turn.row, beat: turn.beat || big.beat };
    // (the signature that names the move's fact keeps its row: the page takes no opening, as beside a scene; clean-9a item 6)
    if (opening && landing && sigNames && big && rowId(big.row) === rowId(landing) && rowId(landing) === signatureRow) { openingDeal = { pick: null, held: true, why: 'the Signature line names the move\'s fact on ' + landing + ', the row an opening lands on: the stage stays there' }; opening = null; }
    if (opening && landing && big && ['architecture', 'scene', 'kit', 'own'].includes(big.kind) && rowId(big.row) === rowId(landing)) {
      const last = rowId((rows[rows.length - 1] || '').split('|')[0]);
      const taken = new Set([...(library.pinned || []).map(rowId), rowId(sceneAt), rowId(signatureRow !== turn.row ? signatureRow : '')]);
      const at = contentRows.findIndex(r => rowId(r.id) === rowId(landing));
      const free = ownStage && at >= 0 ? contentRows.slice(at + 1).filter(r => rowId(r.id) !== last && !taken.has(rowId(r.id)) && !['booking', 'closing-action'].includes(r.family) && !['practical', 'close'].includes(rowBeat(rowId(r.id)))) : [];
      // (a row without a library pattern first; on a row with one the stage takes its place, as an architecture takes a kit section's)
      const plain = free.filter(r => !library.sections.some(s => rowId(s.row) === rowId(r.id)));
      // (the row that names the move's fact first: r24 Feld's #first-sketch for the sketch to building, clean-9a item 4)
      const named = move ? free.map(r => [r, md.namesMove(move, r.text)]).filter(([, k]) => k > 0).sort((a, b) => b[1] - a[1])[0]?.[0] : null;
      const to = named || plain.find(r => rowBeat(rowId(r.id)) === turn.beat) || free.find(r => rowBeat(rowId(r.id)) === turn.beat) || plain[0] || free[0];
      if (to) {
        big = { ...big, row: rowId(to.id) };
        library.sections = library.sections.filter(s => rowId(s.row) !== big.row);
        // a scroll detail dealt to that row goes to a row that has none yet (as beside a kit section that holds)
        for (const m of library.motion.filter(m => rowId(m.on) === big.row)) {
          const busy = new Set([big.row, rowId(landing), ...library.motion.map(x => rowId(x.on))]);
          const other = contentRows.find(r => !busy.has(rowId(r.id)) && rowId(r.id) !== last);
          m.on = other ? other.id + (other.shows ? ' (' + other.shows.split(' ').slice(0, 8).join(' ') + ')' : '') : 'a content section that has no move yet';
        }
      } else { openingDeal = { pick: null, held: true, why: 'the held stage stands on ' + landing + ', the row an opening lands on, and no other row is free for it' }; opening = null; }
    }
  }
  if (opening) motion.picks = motion.picks.filter(m => !['photo-chapters', 'pinned-chapters'].includes(m.id));
  // a section runs 0.85 to 1.4 screens and the one held stage 2 to 4 (clean-5 item 4): the page's screens and its words
  // follow the section count and that one stage
  wordsDeal = pi.wordBudget(sections, { held: !!big && ['architecture', 'scene', 'kit', 'own'].includes(big.kind) });
  // where the name stands large, one place a page: the hero (its h1 or its picture idea is the name), else a footer part
  // that draws it, else close-word's name line (a quiet page shows it with the footer's data-wordmark="large", system.css),
  // else the footer's large wordmark; close-word leaves its name line out anywhere else
  if (!keep) {
    if (heroIsName) { wordmarkDeal.big = 'hero'; footerWordmark = false; }
    else if (nameFooter(layout.footer)) { wordmarkDeal.big = 'footer'; footerWordmark = false; }
    else if (close === 'close-word' && (expressive || footerWordmark)) wordmarkDeal.big = 'close';
    else if (footerWordmark) wordmarkDeal.big = 'footer';
  }
  if (close === 'close-word' && wordmarkDeal.big !== 'close') CLOSE_RECIPE['close-word'] = 'the h2 and the button on one row, without the name line: ' + (wordmarkDeal.big === 'none' ? 'the name stands large nowhere on this page (the headline is the hero)' : 'the name is large once a page, and here that is ' + (wordmarkDeal.big === 'hero' ? 'the hero' : 'the footer')) + ', so leave out .close__word; no picture (starter.html: template close-word)';
  // close-type is the h2, a line and the button on the page's own ground: no gradient there (r15 Fieldnote; read after
  // every close swap above)
  if (!keep && gradient?.slot === 'close' && close === 'close-type') { if (gradient.moving) effect = null; gradient = null; }
  // a gradient dealt for the close keeps the close: the idea comes back in the middle of the page instead (read
  // after every change to the gradient above, so a kept plan prints the same returns)
  if (gradient?.slot === 'close' && pictureDeal.returns.includes('the close')) pictureDeal.returns = [...new Set(pictureDeal.returns.map(x => x === 'the close' ? 'a full-bleed band in the middle third' : x))];
  // the picture returns on the close only when the dealt close carries a picture (fix-36 item 7; r17 Halde: "returns
  // on the close" beside a close template without a picture slot; Osteria, Kalkwand: beside a booking form that is the
  // close): otherwise the return moves into the page, or goes when a band already stands there
  if (pictureDeal.returns.includes('the close') && (closeTaken || !close || close === 'close-form' || !closeHasPicture(close, PART_DECK))) {
    const rest = pictureDeal.returns.filter(x => x !== 'the close');
    pictureDeal.returns = rest.length ? rest : sections > 5 ? ['a full-bleed band in the middle third'] : [];
  }
  // no picture returns (clean-1 item 2; owner on r20: pictures too large): the hero picture is not brought back edge to
  // edge again and again; the hero and at most one other section carry data-bleed (scene-deal.mjs dealScenes)
  pictureDeal.returns = [];
  // the page's one big piece and the scene role of every section (scripts/scene-deal.mjs, deal-35): plan.json keeps
  // them as big: { id, row, how } and scenes: [{ id, role, heading }]; the held stage dealt above is plan.json's moment
  const sd = await import('./scene-deal.mjs');
  const sdRows = rows.length
    ? rows.map((row, i) => ({ id: row.split('|')[0].trim() || 'section ' + (i + 1), family: rhythm.families[i] || '', shows: shows?.[i] || '', width: (row.match(/\|\s*width\s+([\w-]+)/i) || [])[1] || '', form: i === rows.length - 1 && (ownFormClose || close === 'close-form') }))
    : rhythm.sequence.map((f, i, all) => ({ id: i === 0 ? 'hero' : 'section ' + (i + 1) + ' (' + f + ')', family: f, shows: '', form: i === all.length - 1 && (ownFormClose || close === 'close-form') }));
  // (as the brief gave them: the product deal above leaves stand-in photographs out of the section deal)
  const pictureCount = Math.max(0, ...String(opt('has', '') || '').split(',').map(a => a.trim()).map(a => +(/^(?:pictures|photos):(\d+)$/.exec(a) || [])[1] || 0));
  const bigPiece = sd.dealBig({ page, seed, heroId: hero.id, brandOk: (() => { try { return !!palette.accent && (calmTemper(temper) ? mutedBlock(palette.accent) : color.chroma(palette.accent) >= 0.1 && color.lab(palette.accent)[0] < 0.75); } catch { return false; } })(), brief: briefWords, physical, photoPage: photoOnPage, photoRich: photoOnPage && (photosSupplied(briefWords) || handmadePhotos), typeBrand: pi.typeBrand(briefWords), art: assets.has('art'),
    picture: pictureDeal.pick, heroRow: sdRows[0]?.id || 'hero', turnRow: turn.row && turn.row !== sdRows[0]?.id ? turn.row : '', afterHero: sdRows[1]?.id || '', architecture: { id: architecture.pick.id, holds: !!architecture.held }, returns: pictureDeal.returns,
    // (one motion idea, clean-6c item 3: a stage held after the hero, or the opening, and the hero's piece takes its entrance only)
    held: !!big && ['architecture', 'scene', 'kit', 'own'].includes(big.kind) && String(big.row || '').split(/\s/)[0] !== String(sdRows[0]?.id || 'hero').split(/\s/)[0], opening: opening?.id || '' });
  // (clean-1 item 1: no second "also" 3D piece beside the big piece; the terrain relief on a place brief is gone, so no
  // route scene is dealt for it)
  const routeAt = -1;
  // (the held stage's steps: the rows after its row that name themselves its steps, where the turn's row holds it)
  const heldSteps = big && ['architecture', 'scene', 'kit', 'own'].includes(big.kind) && big.row && big.row === turn.row ? stageSteps.filter(id => sdRows.some(r => r.id === id)) : [];
  if (big && heldSteps.length) big.steps = heldSteps; else if (big) delete big.steps;
  const scenes = sd.dealScenes(sdRows, bigPiece, { page, physical, picture: pictureDeal.pick, routeRow: routeAt > 0 ? sdRows[routeAt].id : '', heldRow: big && big.kind === 'architecture' && big.row ? big.row : '', stage: heldSteps.length ? { row: big.row, steps: heldSteps } : null, heroSplit: /split|halves|diptych|beside|flank/.test(hero.id), heroQuiet: /quiet|small|compact/.test(String(heroScale || '')), returns: pictureDeal.returns, turnRow: turn.row || '', seed,
    // (the section plan's last row is the close: a dealt close layout without a picture slot makes it a quiet scene)
    closePlain: rows.length > 0 && !!close && close !== 'close-form' && !closeTaken && !closeHasPicture(close, PART_DECK) });
  // the ground of each scene as a palette token the page can paint (fix-36 item 3)
  // the colour idea (fix-37 item 1): one a plan, by palette, kind and brief; the scenes take their grounds from it
  const sceneTk = palette.bg ? tokens(palette) : null;
  const sceneHex = sceneTk ? { '--p-bg': sceneTk.bg, '--p-surface': sceneTk.surface, '--p-accent': sceneTk.accent, '--p-inv-bg': sceneTk.invBg, '--p-inv-surface': sceneTk.invSurface } : {};
  // (a close part that stands on the brand ground itself is the calm page's one block: clean-8a item 1)
  const closeBrand = !!close && !closeTaken && turnsColour(close);
  const colourIdea = sd.dealColour({ page, brief: briefWords, seed, big: bigPiece, fit: tradeFit(trade, briefWords), palette: sceneTk ? { bg: sceneTk.bg, accent: sceneTk.accent, tags: palette.tags || [] } : null, temper, closeBrand, scenes, held: big && ['architecture', 'scene', 'kit', 'own'].includes(big.kind) ? big.row || '' : '' });
  { const sg = sd.sceneGrounds(scenes, bigPiece, { turnRow: turn.row || '', idea: colourIdea.id, dark: colourIdea.dark, calm: !!colourIdea.calm, closeBrand, held: big && ['architecture', 'scene', 'kit', 'own'].includes(big.kind) ? big.row || '' : '' }); scenes.forEach((s, i) => { s.ground = sg[i]; }); }
  // one ground on the close (clean-8c item 3; r24 Tracewell: the close dealt on the brand colour also got the dark
  // afterlight gradient as its closing band): the closing field is a dark ground of its own (placement ground), so a
  // close dealt the brand colour, or a light ground other than the page's, takes no gradient; a close on the page's
  // ground or on a dark neutral one (the opposite ground of a light page) keeps it, the field lit on that dark (clean-8
  // fixup 2: the rule took every close off the page ground, 24 of 34 closing fields in 100 software and tech plans)
  const closeGround = scenes.at(-1)?.ground || '--p-bg';
  const closeOwn = closeGround !== '--p-bg' && (closeGround === '--p-accent' || !sceneHex[closeGround] || !color.isDark(sceneHex[closeGround]));
  if (!keep && gradient?.slot === 'close' && scenes.length > 1 && closeOwn) { if (gradient.moving) effect = null; gradient = null; }
  // the back half keeps the story (fix-38 item 7): a second change past the middle and a close that calls back
  // the held stage's beats (the photo cap grows with them): the thrown piece's glazes, else the items the brief counts
  // ("four glazes", "three rooms"), else a held architecture's three or four states
  const stageBeats = bigPiece.glazes?.length || (() => { const m = /\b(two|three|four|five|six|[2-6])\s+(?:glazes|colou?rs|rooms|courses|steps|dishes|seasons|chapters|routes|walls|models|parts|stages)\b/i.exec(briefWords); return m ? ({ two: 2, three: 3, four: 4, five: 5, six: 6 }[m[1].toLowerCase()] || +m[1]) : 0; })() || (architecture.held ? 4 : 0);
  const storyBack = sd.backHalf(scenes, sdRows, bigPiece, { page, brief: briefWords });
  // the close is words and the one action, or one picture in the grid: never a small chip or card floating beside its
  // headline (clean-6c item 3; r23 Tracewell's close back line asked for "the screen's last state, small beside the
  // button", and the close put a trace chip beside its headline). A close with a picture slot takes the callback as that
  // one picture; a close without one says it in words (lib/close-callback.mjs)
  if (storyBack.callback) storyBack.callback = closeCallback(storyBack.callback, { big: bigPiece.id, picture: !!close && close !== 'close-form' && !closeTaken && closeHasPicture(close, PART_DECK) });
  // library patterns stand only where a module belongs (fix-36 item 1; r17 Fieldnote, Kalkwand, Osteria: a pattern on a
  // bleed, display or split row brought the small h2 in .wrap over boxed content back into the scene): on the practical
  // rows, and on a quiet row when the pattern is a small spread (scene-deal.mjs patternFits). Every other row is built
  // from the scene layer and the exemplars; the kit section that is the page's big moment keeps its row. A practical
  // row left without a pattern is dealt one now.
  const sceneRole = Object.fromEntries(scenes.map(s => [s.id, s.role]));
  const sceneBuilt = [];
  if (library?.sections) {
    library.sections = library.sections.filter(s => {
      const role = sceneRole[s.row];
      if (!role || sd.patternFits(role, s.form, s.kit ? kitSections.find(m => m.id === s.id) : null) || (big?.kind === 'kit' && big.row === s.row)) return true;
      sceneBuilt.push({ row: s.row, role, id: s.id }); return false;
    });
    const bare = contentRows.filter(r => sceneRole[r.id] === 'practical' && !library.sections.some(s => s.row === r.id) && !(signatureRow && r.id.split(/\s/)[0] === signatureRow) && r.id !== big?.row);
    if (!keep && bare.length) {
      const more = dealLibrary({ kind: page, rows: bare, content: libContent, temper, rand: rng(seed + ':library-practical'), recent: (h.patterns || []).slice(-24), last: recentIds('patterns'), manifest: kitSections, secondGround: false, scene: true, order: contentRows.map(r => r.id), sceneRow: null, exclude: [...library.sections.map(s => s.id), ...sceneBuilt.map(s => s.id)] });
      for (const s of more.sections || []) if (sceneRole[s.row] === 'practical' && !library.sections.some(x => x.row === s.row) && library.sections.length < 6) library.sections.push(s);
      const order = contentRows.map(r => r.id);
      library.sections.sort((a, b) => order.indexOf(a.row) - order.indexOf(b.row));
      h.patternsLast = library.sections.map(s => s.id);
    }
  }
  // the page's one held stage (its big moment: a held architecture, the scene, a kit section that holds, the builder's own
  // held turn), named for the move lines: beside it no move pins (deal-41 item 1)
  const heldStage = big && ['architecture', 'scene', 'kit', 'own'].includes(big.kind) ? ({ architecture: 'the architecture ' + big.id, scene: 'the scene ' + big.id, kit: 'the kit section ' + big.id }[big.kind] || 'your own held stage') + (big.row ? ' on ' + rowName(big.row) : '') : '';
  // one held stage a page (clean-2; motion.md, How long a stage holds: with a stage that holds, no other move pins): the
  // back half's "smaller held beat" would be a second pin beside it, so the page keeps one motion idea and that row stays
  // a plain scene (a practical scene that transforms is kept: it changes with the visitor's choice, not a second pin)
  if (heldStage && /^a smaller held beat/.test(storyBack.second?.how || '')) delete storyBack.second;
  // one motion idea (clean-6c item 3; r23 Tracewell: a demo loop in the hero window and a hero tilt on top of the
  // sticky-spine): beside a held stage or a dealt opening no product window loops by itself; the window shows its
  // complete result and the held stage steps through its states (the demo line says still)
  if ((heldStage || opening) && demo) { demo = null; parts = parts.filter(p => p.id !== 'demo-loop'); }
  // the moves land where their object changes (fix-39 deal item 3; r19: Tracewell's scrub on #install and colour turn on
  // #pricing, Osteria's parallax on #visit were never built, the line let them go): a scrub, a pin, a scale, a parallax or
  // a counter on the scene that changes (the signature, the big piece's or the architecture's held row, the back half's
  // second change), a colour turn where the dealt grounds change; at most two besides the heading move, one a row; a move
  // with no such scene is dealt none. The builder marks the element that carries it data-move="<id>" (gate-39 motion-dealt)
  if (!keep && Array.isArray(library?.motion)) {
    const ids = scenes.map(s => s.id), heroId = ids[0];
    // (a row id may hold spaces, "section 3 (steps)" on a page without a section plan: the longest id the text starts with)
    const rowOf = (r) => { const t = String(r || ''); const id = ids.filter(x => t === x || t.startsWith(x + ' ')).sort((a, b) => b.length - a.length)[0] || ''; return id && id !== heroId ? id : ''; };
    const changing = [...new Set([rowOf(signatureRow), rowOf(bigPiece.row), rowOf(bigPiece.also?.row), rowOf(turn.row), rowOf(storyBack.second?.row)].filter(Boolean))];
    const turns = scenes.map((s, i) => (i > 0 && s.ground && s.ground !== scenes[i - 1].ground ? s.id : '')).filter(Boolean);
    // (then the scenes where one thing owns the screen and can change with the scroll: a bleed, an object, a screen)
    const owning = scenes.filter((s, i) => i > 0 && ['bleed', 'object', 'screen'].includes(s.role)).map(s => s.id).filter(id => !changing.includes(id));
    const what = (id) => { const r = sdRows.find(x => x.id === id); const t = String(r?.shows || '').trim(); return t && !/^nothing\.?$/i.test(t) ? ' (' + t.split(/\s+/).slice(0, 8).join(' ') + ')' : ''; };
    // fewer dealt pieces (clean-1 item 1; owner on r20: busy pages, motion only where it tells the story): beside the held
    // stage at most one move, on the row where the story turns when the held stage stands elsewhere, and none when the held
    // stage carries the turn itself; the studied heading move is no longer dealt (the headings line keeps the page's one
    // heading reveal)
    const held = big?.row ? rowOf(big.row) : '';
    const storyRow = rowOf(turn.row) || rowOf(signatureRow);
    const storyHeld = !storyRow || storyRow === held;
    const used = new Set(), kept = [];
    for (const m of library.motion) {
      if (m.kind === 'text-split-reveal') continue;
      if (kept.length >= 1 || storyHeld) continue;
      // (a kit scene's row takes no move, it carries its own; a pin never stands on a held row: no two pinned stages; the
      // row the opening lands on is held by the opening)
      const pool = (m.kind === 'colour-turn' ? turns : [...changing, ...owning]).filter(r => r === storyRow && r !== rowOf(opening?.row) && !(r === held && (big?.kind === 'scene' || /pin/.test(m.kind))));
      const was = rowOf(m.on);
      const row = (pool.includes(was) && !used.has(was) ? was : pool.find(r => !used.has(r))) || '';
      if (!row) continue;
      used.add(row); kept.push({ ...m, on: row === was ? m.on : row + what(row) });
    }
    library.motion = kept;
    // one pin a page (deal-41 item 1; r20 Tracewell: a pin sequence on #install beside the pinned-chapter architecture,
    // whose line says none pinned): beside the page's held stage a move that pins by its kind is dealt again as one that
    // does not (library.mjs unpinnedMove: a scrub, a scale or a parallax on the same row), else built in place; a move whose
    // studied numbers say pinned prints them without the pin (patternLines, held)
    if (heldStage || opening) {
      const freed = new Set();
      library.motion = library.motion.map(m => {
        if (!PIN_MOVES.includes(m.kind)) return m;
        freed.add(rowOf(m.on));
        return unpinnedMove(m, { kind: page, content: libContent, temper, rand: rng(seed + ':unpin:' + m.id), recent: recentIds('patterns'), taken: library.motion.map(x => x.id) }) || { ...m, inPlace: true };
      });
      if (Array.isArray(library.pinned)) library.pinned = library.pinned.filter(r => !freed.has(rowOf(r)));
    }
  }
  // one grade for the page's photographs (fix-40 deal item 10; the r19 critic: stock in three colour grades): warm for food,
  // handmade goods, places and care, cool for software, tech and finance (never by the accent: clean-6a), mono when the
  // brief asks for black and white or an archive, else neutral. The kit applies it (gate-39, system.css html[data-grade]:
  // photographs only); plan.json grade { id, temp (b* shift), sat }
  const photoGrade = (() => {
    if (!photoOnPage && pictureDeal.pick.family !== 'photo') return null;
    const G = { warm: { temp: 6, sat: 1 }, neutral: { temp: 0, sat: 0.95 }, cool: { temp: -5, sat: 0.92 }, mono: { temp: 0, sat: 0 } };
    const fit = tradeFit(trade, briefWords);
    // (the subject sets it, never the accent: photographs keep their own colour and the brand colour goes to type,
    // buttons and one ground; clean-6a item 2, r23 Feld: a cobalt accent graded timber and brick cool, then a duotone)
    // (one rule with the palette deal, gradeIdOf: a brief that names warm light grades warm too; clean-8a item 2)
    const id = gradeIdOf(briefWords, fit, page);
    // one light with the grade (clean-6a item 1; r23 Osteria: a nest cut out on studio white beside dim evening rooms):
    // low light for a place that lives in the evening, daylight otherwise (lib/photo-band.mjs); the photos line names it
    return { id, ...G[id], light: bandOf({ page, brief: briefWords, trade, grade: id }).light };
  })();
  const photoBand = photoGrade ? bandOf({ page, brief: briefWords, trade, grade: photoGrade.id }) : null;
  // no type events (clean-1 item 1, the gate's type-event FAIL goes too): headings in a calm range, no display moments
  // at 12 to 22vw; plan.json keeps the key with no moments (scene-deal.mjs typeEvents stays for a later opt-in)
  const typeEv = { statement: [3.5, 5], hero: 7, moments: [] };
  // what carries the move: the held architecture, the scene, the kit section, or the builder's own held stage on its row
  const moveCarrier = !move ? null : architecture.carries || big?.kind === 'architecture' ? { kind: 'architecture', id: architecture.pick.id } : big?.kind === 'scene' ? { kind: 'scene', id: big.id } : big?.kind === 'kit' ? { kind: 'kit', id: big.id }
    : big?.piece ? { kind: 'piece', id: big.piece, file: (md.readPieces().find(x => x.id === big.piece) || {}).file || big.piece } : { kind: 'own', ...(big?.row || turn.row ? { row: big?.row || turn.row } : {}) };
  if (move) { move.carrier = moveCarrier; move.row = big?.row || turn.row || null; }
  // (a product modelled in code carries the move: r26 Nordlicht's lamp "looks like a bent pipe", r25's scored 7.5; the
  // method stays, the bar comes first; clean-10a item 2)
  if (move && ['product-turn', 'exploded-assembly'].includes(bigPiece?.id)) move.made = 'the product modelled in code reads as the brief\'s object at 1440 and 390 (form, material, light) in the close look against the kit\'s craft pairs before it ships, else a photographed stand-in of the category (architecture.md, Made pictures)';
  const plan = {
    ...(move ? { move } : {}),
    architecture: architecture.pick.id, opening, ...(foldedClose ? { foldedClose } : {}), ...(heroRow ? { heroRow: heroRow.added ? { added: heroRow.added, before: heroRow.before } : { moved: heroRow.moved, from: heroRow.from } } : {}),
    ...(photoGrade ? { grade: photoGrade } : {}), typeEvents: typeEv,
    scenes, moment: big,
    picture: { id: pictureDeal.pick.id, family: pictureDeal.pick.family, returns: pictureDeal.returns }, words: wordsDeal, scale: scaleDeal.id, wordmark: { face: wordmarkDeal.face, big: wordmarkDeal.big },
    rhythm, ...(signatureOwn ? { signature: signatureOwn } : {}),
    actionColour, footerWordmark, headline, ...(requestedMascot ? {mascot: placements} : {}), ...(shows ? {shows} : {}),
    version: '2.5.4', kind: page, pageType, trade: trade || null, temper, temperWhy, sections, palette: artPalette ? "art" : palette.id, type: type.id, typeUse: sd.typeUse({ display: type.display?.family, text: type.text?.family, mono: monoOf(type)?.family }).short, colour: { id: colourIdea.id, why: colourIdea.why, grounds: scenes.map(s => s.ground), hex: sceneHex }, ...(typeNext.length ? { typeNext } : {}),
    hero: hero.id, ...(variant ? {heroVariant:variant} : {}), ...(form ? { heroForm: form } : {}), heroScale, ...(heroAlign ? { heroAlign } : {}), heroPeek: peek, heroBook: book, ...(book && bookPlace ? { bookPlace } : {}), entrance: entrance.id, motionDeal: keep ? keep.motionDeal : MOTION_DEAL, ...(headingReveal ? { headingReveal } : {}), ...(curve ? { curve } : {}), ...(hover ? { hover } : {}), reveals, nav: layout.nav, footer: layout.footer,
    close, buttons: layout.buttons, mark: layout.mark, grounds: layout.grounds, density: layout.density,
    align: gradient?.slot === 'close' && layout.align !== 'left' ? 'centred heads on proof, left on the closing band' : layout.align, pictures: layout.pictures, compositions: comps, own: sections < 6 ? 1 : 2,
    ideas: ideas.map(s => s.id), sub: Object.keys(sub), moments: motion.picks.map(m => m.id), rides: motion.rides, thirds: motion.thirds || {}, big: { id: bigPiece.id, row: bigPiece.row, how: bigPiece.how, role: bigPiece.role, beat: bigPiece.row === turn.row ? turn.beat : big?.beat || turn.beat || null, ...(bigPiece.still ? { still: true } : {}), ...(bigPiece.glazes ? { form: bigPiece.form, glazes: bigPiece.glazes, beats: bigPiece.beats } : {}), ...(bigPiece.also ? { also: bigPiece.also } : {}), ...storyBack },
    parts, gradient, demo, tools, seed, scene: motion.scene, effect, story: story.id, turn, ...(briefWords ? { brief: briefWords } : {}),
    pairs: { hero: heroPair, views: viewPairs, ...(sectionPairs ? { sections: sectionPairs } : {}) },
    patterns: library,
    // when and from what this deal was dealt: a later plan run with the same inputs keeps it, and the gate names it
    deal: { at: dealtAt, inputs },
  };
  if (pictureReveal) plan.pictureReveal = pictureReveal;
  if (!opt('no-record')) writeHistory(histFile, h);
  writeHistory(path.join(dir, 'plan.json'), plan, 2);

  const ref = '<skill>';
  console.log('\n==== PLAN (build the frame as dealt: palette, type, hero, entrance, nav, footer, close, buttons, mark, density. Paint each scene on the ground the scenes line deals it (the grounds line says the same). Section forms come from the content.) ====');
  const line = (name, value) => console.log('  ' + name.padEnd(13) + value);
  if (artNote) line('art', artNote);
  // (a page with no WebGL effects may still be dealt a live 3D piece: the line names it, never a bare "no WebGL" beside
  // it; clean-9d item 5, r25 Nordlicht's plan said no WebGL and dealt a product-turn)
  line('kind', page + ' Â· page type ' + pageType + (trade ? ' Â· trade ' + trade : '') + ' Â· ' + sections + ' sections, about ' + wordsDeal.screens + ' screens (0.85 to 1.4 a section' + (wordsDeal.held ? ', the held stage 2 to 4' : '') + ') Â· ' + FIT[page].tones.join('/') + ' Â· ' + (techPage ? 'WebGL available' : [...sd.THREE_OBJECTS, 'terrain-flyover'].includes(bigPiece?.id) ? 'no WebGL effects (the dealt 3D piece ' + bigPiece.id + ' excepted)' : 'no WebGL'));
  const awayLine = earlier ? (hero.id === earlier.hero && (form || null) === earlier.heroForm ? 'the hero is the same (the only one this material takes)' : 'hero ' + hero.id + (form ? ' (' + form + ')' : '')) + ', big moment ' + (big?.id || 'none') + (big?.id && big.id === earlier.big ? ' (the only one that fits)' : '') : '';
  if (earlier?.otherPage) line('earlier', 'this folder held the plan of ' + earlier.at.slice(0, 16).replace('T', ' ') + ' (seed ' + earlier.seed + ')' + (earlier.built ? ', built (the gate ran on it)' : '') + ': hero ' + earlier.hero + (earlier.heroForm ? ' (' + earlier.heroForm + ')' : '') + ', signature ' + (earlier.signature ? '"' + earlier.signature.slice(0, 100) + '"' : 'not recorded') + ', big moment ' + (earlier.big || 'none') + '. This deal stays away from them: ' + awayLine + '; write a signature of its own.');
  else if (earlier) line('redeal', 'this replaces this build\'s own plan of ' + earlier.at.slice(0, 16).replace('T', ' ') + ' (seed ' + earlier.seed + '): hero ' + earlier.hero + (earlier.heroForm ? ' (' + earlier.heroForm + ')' : '') + ' and big moment ' + (earlier.big || 'none') + ' sit out, now ' + awayLine + '. The signature is your idea and stays: keep the Signature line in copy.md, on its section, and fit this deal around it.');
  line('rhythm', rhythm.id + ' (one of the kind\'s ' + rhythm.of + ' orders, dealt): ' + rhythm.usualSections + ' sections (five to seven and the close; fewer when the content is thin' + (sections > 8 ? '; this plan has ' + sections + ': merge or cut rows to eight at most' : '') + '): ' + rhythm.sequence.map((family,i) => family + ' (' + rhythm.widths[i] + ')').join(' â†’ '));
  line('widths', rhythm.rules + (physical ? ' Set data-physical on html. Draw the object with illustrate or use the picture ladder. Give it five of twelve columns or more and 420px height. At 1440px start copy within 200px below navigation when the hero is shorter than the viewport.' : ''));
  if (heroRow) line('hero row', heroRow.added ? 'sections.txt names no hero row (family hero): read with ' + heroRow.added + ' added as the hero before ' + heroRow.before + ', showing what ' + heroRow.before + ' shows; write the hero row first in sections.txt (' + heroRow.added + ' | beat ... | family hero | shows ...) and plan again'
    : 'the hero row ' + heroRow.moved + ' (family hero) stood as row ' + heroRow.from + ' of sections.txt: read first, as the hero; move it to the top of sections.txt');
  if (rows.length) line('mapped', rhythm.mapped.map(({subject,family,width}) => subject + ' (' + family + ', ' + width + ')').join(' â†’ '));

  // the price row by the number of plans the brief gives (2.5.4 deal-2): one price is never a plan table
  if (!physical && (rhythm.families.includes('pricing') || rhythm.sequence.includes('pricing'))) line('plans', libContent.plans === 1 ? 'one price: set it as a price line beside the action, a buy box beside the product or a price board with its terms; never a plan table of one column.'
    : libContent.plans === 2 ? 'two plans side by side, each with its supplied inclusions, price and action.'
    : libContent.plans ? libContent.plans + ' plans: give each its supplied inclusions, price and action in a full column or card.'
    : 'Give each plan its supplied inclusions, price and action in a full column or card. Pass --has plans:<n> with the number of plans the brief gives, so the dealt price section fits it (one price takes a price line, a buy box or a price board).');
  line('views',(physical ? views.join(', ') : views.map(f=>'assets/ui/'+f).join(', ')+'; tools/device.mjs for the frame, tools/chart.mjs for a chart') + ' Â· pair ' + viewPairs.join(', ') + '.');
  line('temper', temper + ': ' + temperWhy + (expressive
    ? '. Set data-temper="' + temper + '" on <html> and enable the expressive.css line in starter.html. Every expressive move names its source in the game or brand on the plan comment ("torn edge: the game\'s menus are paper"); no source, no move. Permissions, limits and the never list: ' + ref + '/references/expressive.md'
    : '. Every style rule holds as written (references/expressive.md only for a lively or loud page: --temper)'));
  line('story', story.id + ': ' + story.line + (newStory ? ' (dealt again with --story; every other part kept from plan.json)' : forcedStory ? ' (chosen with --story)' : !keep && notesShape === story.id ? ' (from the Shape line of .taste-skill/copy.md)' : ''));
  // the turn and the motion that shows it (references/story.md, The turn): every motion line below says what it shows
  line('turn', (turn.beat || 'none') + (turn.row ? ' on ' + turn.row : ' (no row of the section plan holds this beat: map it, or write Turn: #<id> | <kind> | <what changes> in copy.md)') + ', shows a ' + (turn.kinds[0] || 'change') + (turn.what ? ': ' + turn.what : '') + ' (' + (turn.from === 'copy.md' ? 'from the Turn line of .taste-skill/copy.md' : 'the shape\'s turn; write Turn: #<id> | <kind> | <what changes> in copy.md to name your own') + '). The big moment shows it with the client\'s own content, and it is the signature.');
  const pad = ' '.repeat(15);
  md.moveLines(move, { carrier: move?.carrier, row: move?.row || '' }).forEach((l, i) => i ? console.log(pad + l.split('<skill>').join(ref)) : line('move', l.split('<skill>').join(ref)));
  architectureLines(architecture, { turnRow: turn.row || '', big: big?.kind || '', heldRow: big?.kind === 'architecture' ? big.row || '' : '', calm: calmTemper(temper) }).forEach((l, i) => i ? console.log(pad + l.replace('<skill>', ref)) : line('architecture', l));
  openingLines(openingDeal, { hero: hero.id + (form ? ' (data-form="' + form + '")' : ''), nextRow: opening?.row || '', temper }).forEach((l, i) => i ? console.log(pad + l.replace('<skill>', ref)) : line('opening', l));
  // the picture idea and the study's numbers (references/picture-idea.md): one picture that carries the hero and comes back
  // (the made grounds in the page's own palette: ground.mjs make wrote limewash-ochre's tokens without --palette; clean-4 item 2, r22 Feld's mauve duotone)
  const piOpts = { name: clientName || '<client name>', face: wordmarkDeal.face, weight: wordmarkDeal.weight, page, brief: briefWords, palette: palette.id && palette.id !== 'art' && lib('palettes.json').some(x => x.id === palette.id) ? palette.id : null };
  const studyL = pi.studyLines({ budget: wordsDeal, scale: scaleDeal, wordmark: wordmarkDeal, name: piOpts.name, page, brief: briefWords, heroName: NAME_H1.includes(hero.id) });
  for (const k of ['words', 'scale']) line(k, studyL[k].split('<skill>').join(ref));
  console.log(pad + 'minimum ' + minimum + ' sections; map every required beat to its section id.');
  story.beats.forEach((b, i) => console.log(pad + 'beat ' + (i + 1) + ' ' + (b.required ? 'required' : 'optional') + ' | beat: ' + b.id + ' | ' + b.show));
  console.log(pad + 'thread: ' + story.thread);
  console.log(pad + 'not this: ' + story.fake);
  console.log(pad + 'Take it, or another shape from ' + ref + '/library/stories.json when the brief fits it better (the table in references/story.md): deal again with --story <id> to match the story in your notes (the story only: every other dealt part is kept), and say why on plan line 3. Write the ## Story block in the copy notes first.');
  // (no invitation to --view wide: the model took it on 7 of 28 pages and it forced the headline above the window; the
  // flag still shapes the centred hero's window when the deal gives that hero)
  // the signature move is written before the deal (references/kit.md step 3): the plan reads it back, or says it is missing
  // (r8: the order of steps let a builder write it after the deal, while the plan said "before the build")
  // copy.md still holding an earlier page's signature asks for a new one (item 7); the build's own re-deal never does
  if (earlier?.otherPage && earlier.signature && signatureOwn && signatureOwn === earlier.signature) line('signature', 'copy.md still holds the earlier plan\'s signature ("' + signatureOwn.slice(0, 100) + '"): write a new Signature line for this page, on another section and another move, before the build.');
  else line('signature', (signatureLine && !/<[^>]+>/.test(signatureLine) ? 'from .taste-skill/copy.md: ' + signatureLine.trim().slice(0, 140) + '. Build that section first.' + (sigNames && String(big?.row || '').split(/\s/)[0] === signatureRow ? ' It names the move\'s fact: it is the page\'s one held stage, the ' + move.id + ' move (the move line) on ' + signatureRow + '.' : '') + (big?.kind === 'architecture' ? ' The architecture ' + big.id + ' is the page\'s one held stage: make this signature that experience (what its pinned part shows' + (big.row ? ', on ' + big.row : '') + '), or keep the signature small (what moves stays under a third of the screen, nothing pinned) and say why in the report.' : '') + (big?.kind !== 'architecture' && !sigNames && turn.row && signatureRow && signatureRow !== turn.row ? ' It stands off the turn (' + turn.row + '): the page\'s one big moment is the turn, so move the Signature line to ' + turn.row + ' and make it that moment, or keep this one small (what moves stays under a third of the screen) and say why in the report.' : '') : 'not written yet: references/kit.md step 3 asks for it before the deal. Write it now, before any section is built, as one line in .taste-skill/copy.md: Signature: #<section id> | <the one thing a visitor will remember, from the brief and your own idea, not from a list> | <how: the craft moves and tools it takes>.') + ' Mark that section data-signature. It may bend this frame (its own layout, ground, scale, or motion within references/motion.md) and is finished to the bar of its pair before anything else is polished.');
  line('copy first', '.taste-skill/copy.md from references/copy.md. Lint it with node ' + ref + '/scripts/copy-lint.mjs .taste-skill/copy.md');
  // a face of another kind's list (a type-led hero on a kind with no face of character) is given to css with --force
  const typeForce = suits(type, page) ? '' : ' --force';
  if (artPalette) line('palette','art, type ' + type.id + ': take the grounds, ink and action colour from the artwork (the game world you draw, or the clientâ€™s). Run node '+ref+'/scripts/start.mjs brand --page '+page+' --type '+type.id+typeForce+' --temper '+temper+' --bg "<art ground>" --surface "<second ground>" --ink "<reading ink>" --accent "<action colour>"');
  else line('palette', palette.id + ', type ' + type.id + ': node ' + ref + '/scripts/start.mjs css --page ' + page + ' --palette ' + palette.id + ' --type ' + type.id + typeForce + ' --radius ' + (placePage ? 'sharp' : 'soft') + (expressive ? ' --temper ' + temper : '') + ' --action-colour ' + actionColour + ' --history ' + histFile.split(path.sep).join('/'));
  // how each face of the pairing is used (fix-37 item 2)
  const typeUse = sd.typeUse({ display: type.display?.family, text: type.text?.family, mono: monoOf(type)?.family, cls: placePage ? GROUPS[type.place] : type.class, weight: weightOf(type) || 400, heroPx: heroScale === 'quiet' ? dealtHero.heroPx : 0, nameHero: !!dealtHero.nameHero || !!heroIsName });
  typeUse.lines.forEach((l, i) => i ? console.log(pad + l) : line('type use', l));
  sd.colourLines(colourIdea, scenes).forEach((l, i) => i ? console.log(pad + l) : line('colour idea', l));
  const heroPairLine = heroPair ? ' Â· pair ' + heroPair + ' for its visual' : '';
  // the template's own stylesheet comes with the palette command's links; its script, the dealt scale and alignment and
  // what the copy must carry for it are named here (a template from a group fragment: heroes-<g>.css and .js)
  const heroAttrs = ' with data-hero-scale="' + heroScale + '"' + (heroAlign && (hero.aligns || []).length > 1 ? ' and data-hero-align="' + heroAlign + '"' : '');
  const CARRY_WORDS = { list: 'a list of real named items (with their prices where it sells them)', figures: 'true figures', words: 'a few exact words of the clientâ€™s own', photos: 'several of the clientâ€™s own photographs', steps: 'real steps in order' };
  const heroCarry = (hero.carry || []).length ? ' Â· It carries ' + hero.carry.map(c => CARRY_WORDS[c] || c).join(' and ') + ' from the copy notes; without them ask for them or deal again.' : '';
  const heroFileLine = heroFiles.css || heroFiles.js ? ' Â· Its own files: ' + [heroFiles.css ? heroFiles.css + ' (the palette command links it after layout.css)' : '', heroFiles.js ? '<script type="module" src="' + heroFiles.js + '"></script> after layout.js' : ''].filter(Boolean).join(', ') + '.' : '';
  if (variant==='wide') line('hero',hero.id+' with data-view="wide" and class hero--peek: copy the frame from '+ref+'/assets/layout/wide-view.html and show the projectâ€™s working view. Keep labels beside their values on phones.' + heroPairLine);
  else if (variant==='world') line('hero',hero.id+' with data-view="world": copy the hero from '+ref+'/assets/expressive/demo.html. Use the supplied or illustrated world edge to edge with the game name as lettering on a plate. Under 1024px the drawing stands as a band above the words (layout.css), so a tablet and a phone show a slice of it: name the subject\'s place with data-focus="x y" on the svg (fractions of the drawing; layout.js keeps that point in view at every width) and look at the 390 shot, or draw a phone composition of its own.' + heroPairLine);
  else line('hero', hero.id + (form ? ' data-form="' + form + '"' : '') + ' (dealt: build this one): copy the hero section of ' + ref + '/assets/layout/' + hero.demo + heroAttrs + heroFileLine + heroCarry + (form === 'foot' ? ' Â· Use a photograph with a calm lower left at both crops. Fall back to bleed when it has none.' : '') + (pictureFamily === 'screen' && ['split','collage'].includes(hero.id) && page === 'software' && headline === 'across' ? ' Â· For a work-led window add data-work-window.' : '') + (peek ? ' Â· ' + peekLine : '') + (sceneHero ? '. Use the dealt scene for the hero visual and entrance.' : '') + heroPairLine);
  line('hero size', scaleLine);
  if (alignLine) line('hero align', alignLine);
  // the hero block goes on: its picture idea and the name, which every hero line above agrees with
  pi.pictureLines(pictureDeal, piOpts).forEach((l, i) => i ? console.log(pad + l.split('<skill>').join(ref)) : line('picture', l.split('<skill>').join(ref)));
  if (gaveWay) console.log(pad + gaveWay + ' dealt for the hero gave way to the picture idea (one picture a hero)');
  line('wordmark', studyL.wordmark.split('<skill>').join(ref));
  sd.bigLines(bigPiece, { turnRow: turn.row || '', photoPage: photoOnPage, architecture: { id: architecture.pick.id, holds: !!architecture.held } }).forEach((l, i) => i ? console.log(pad + l.split('<skill>').join(ref)) : line('big', l.split('<skill>').join(ref)));
  sd.sceneLines(scenes, { display: type.display?.family, text: type.text?.family, heroPx: heroScale === 'quiet' ? dealtHero.heroPx : 0, nameHero: !!dealtHero.nameHero || !!heroIsName }).forEach((l, i) => i ? console.log(pad + l) : line('scenes', l));
  // a menu, shop or price list whose brief names no price (fix-39 deal item 4, as the orchestrator turned it: prices come
  // only from the brief, references/copy.md; r19 Osteria's menu was a pale grid of "â‚¬ â€“" cells): the price stays the
  // client's to fill and the scene is still finished, its names large and the to-fill price small after each name
  {
    const priced = /[â‚¬$Â£Â¥]\s?\d|\d[\d.,]*\s?(?:â‚¬|euros?|eur|dollars?|usd|francs?|chf|pounds?|gbp|kr|sek|nok|dkk)\b|\b(?:chf|eur|usd|gbp)\s?\d/i.test(briefWords);
    // (rooms are sold only by a house that lets them: a restaurant's room is its dining room)
    const lets = /\b(?:hotel|guest ?house|inn|b&b|hostel|lodge|holiday (?:home|flat|rooms?))\b/i.test(briefWords);
    const PRICE_ROW = new RegExp(String.raw`\b(?:menu|menus|dishes|prices?|pricing|plans?|shop|store|products?|pieces|range|rates?|tariffs?|order|wines?|courses${lets ? '|rooms?' : ''})\b`, 'i');
    const priceRows = priced ? [] : sdRows.slice(1).filter(r => PRICE_ROW.test(r.id + ' ' + (r.family || '') + ' ' + (r.shows || ''))).map(r => rowName(r.id));
    // (no forms before the story, fix-40 deal item 8: a row of the section plan that is a form, a booking bar, prices or a
    // timetable in the first three after the hero is set as part of the story; a tool whose offer is the form keeps it)
    const toolForm = /\b(?:calculator|quote tool|estimator|configurator|converter|checker|generator|form builder)\b/i.test(briefWords);
    const EARLY_PRACTICAL = /^(?:form|booking|contact|closing-form|pricing|plans?|hours|timetable|visit-hours|visit|comparison|compare-table)$/;
    // (fix-42 deal item 2, practical blocks after the story: r20 Osteria had three forms, Chasa a booking form in its
    // second screen; a practical row before the turn or in the first three after the hero is set as part of the story)
    const turnAt = turn.row ? sdRows.findIndex(r => r.id === turn.row) : -1;
    const earlyRows = toolForm || sdRows.length < 6 ? [] : sdRows.filter((r, i) => i > 0 && (i < 4 || (turnAt > 0 && i < turnAt)) && i < sdRows.length - 1 && (EARLY_PRACTICAL.test(r.family || '') || r.form)).map(r => rowName(r.id));
    const formRow = scenes.find(s => s.role === 'practical' && (sdRows.find(r => r.id === s.id)?.form || /form|booking|contact|order|quote|tickets?/.test((sdRows.find(r => r.id === s.id)?.family || '') + ' ' + s.id)))?.id;
    line('forms', 'the story runs first: forms, menus, prices and FAQ come after its turn' + (turn.row ? ' (' + turn.row + ')' : '') + ', one practical scene each at most, in the page\'s own look (its type, its ground, its spacing; never a template block or a pale panel). '
      + (earlyRows.length ? earlyRows.join(', ') + ' stand' + (earlyRows.length === 1 ? 's' : '') + ' before the story has turned: build ' + (earlyRows.length === 1 ? 'it' : 'them') + ' as part of the story, no fields and no price cards there (the hours or the prices as one line in the scene, the times on the picture). ' : '')
      + (formRow ? 'One form on the page, ' + rowName(formRow) + ', at the close:' : 'One form on the page at most, in its last practical scene:') + ' every other ask (the nav action, the close\'s button, an enquiry for a private room, a group or a quote) is a button or a link to it, never a second form' + (book ? '; the bar of the booking line is that form\'s short entry, closed in the nav or one thin row, never a block of fields in the story' : '') + '. No booking bar on the hero or right after it when the page ends on its form.');
    sd.typeEventLines(typeEv, { heroPx: heroScale === 'quiet' ? dealtHero.heroPx : 0, nameHero: !!dealtHero.nameHero || !!heroIsName }).forEach((l, i) => i ? console.log(pad + l) : line('type scale', l));
    if (photoGrade) line('grade', photoGrade.id + (photoGrade.id === 'mono' ? ' (no colour)' : ' (b* ' + (photoGrade.temp > 0 ? '+' : '') + photoGrade.temp + ', saturation ' + photoGrade.sat + ')') + ': every photograph on the page in one grade and one light (' + bandWords(photoBand) + ', the photos line). Put data-grade="' + photoGrade.id + '" on <html> (system.css applies it to photographs only, never to 3D, screens or drawn work; plan.json grade). photos.mjs fetch grades every photograph it writes into that light (white balance, colour and light, the originals kept in assets/img/original); photos.mjs grade --out . <files> does the same for the clientâ€™s own: never two grades on one page (the gate FAILs photo-band, WARNs photo-grade).');
    if (priceRows.length) line('prices', 'the brief names no prices for ' + priceRows.join(', ') + ': they stay the client\'s to fill (references/copy.md: <span data-price="to-fill">â‚¬ â€“</span>, each listed under Client must supply), and the scene still looks finished: the dish, piece or room names large in the display or statement face, each to-fill price small after its name in the text tone; never a price column, a table of dashes or a grid of cards with a dash in each.');
  }
  if (scenes.some(s => s.ground)) sd.groundLines(scenes, { dark: !!(palette.bg && color.isDark(palette.bg)), hex: sceneHex }).forEach(l => console.log(pad + l));
  if (storyBack.second) line('second', storyBack.second.row + ': ' + storyBack.second.how + '. The back half changes once more after the big piece, at the scene\'s full scale and on its dealt ground (plan.json big.second); small type on a flat panel there is the page dropping off.');
  if (storyBack.callback) line('close back', storyBack.callback.row + ' ' + storyBack.callback.how + ' (plan.json big.callback).');
  // where the booking bar stands, dealt per page (deal.mjs BOOK_PLACES); the gate's book-match holds the page to it
  if (book) line('booking', comps.form === 'close-form' ? bookLine : String(bookLine).replace('the full form at the close', 'the full form in its ' + comps.form + ' section (the dealt form composition)'));
  if (action === 'trial') line('destination','Use a link button to the app. With no address use https://app.brand.example/signup and data-needs="sign-up address". List it first under Client must supply.');
  if (action === 'link') line('destination','Use a link button to the store, download or app page. With no address use a reserved URL such as https://store.brand.example/ and data-needs="store address". List it first under Client must supply. No form.');
  if (page === 'service') line('work', 'Use supplied project titles or caption the kinds of work. List every stand-in with its section first under Client must supply. Give process steps their deliverables and only durations from the brief.');
  // (fix-42 deal item 2, the shop's order without a form: r20 Halde's plan said both "put the configurator or order pad
  // within the first three sections" and "one form scene a page"; its shop ran f2 to f7 as price panels before the story)
  if (order) {
    const shopRow = sdRows.slice(1).find(r => /product-shelf|shop|collection|range/.test((r.family || '') + ' ' + r.id))?.id.split(/\s/)[0] || '';
    const lastForm = scenes.find(s => s.role === 'practical')?.id.split(/\s/)[0] || '';
    const tool = /\b(?:calculator|quote tool|estimator|configurator|converter|checker|generator|form builder)\b/i.test(briefWords);
    line('order', (tool ? 'the configurator is the offer and may stand in the first three sections, its choices as plain controls on the scene\'s ground; ' : '')
      + 'the collection' + (shopRow ? ' (' + shopRow + ')' : '') + ' may stand early, before the turn: each piece shown at a sensible size with its price and its choices beside it as plain controls (the glaze or the size, the count, an add button), no text fields, no price panels and no form there. The order\'s contact fields (name, address, email) stand in the one form scene at the close' + (lastForm ? ', ' + lastForm : '') + ', with the supplied delivery and return terms' + (close === 'close-split' ? ' as its facts' : close ? ' in its .terms line' : '') + '.');
  }
  const heroBeat = rows.length ? rowBeat(rows[0].split('|')[0].trim()) : (story.beats[0]?.id || '');
  line('entrance', (keep && !keep.motionDeal && ['fade','rise'].includes(entrance.id) ? 'data-enter="stagger" on the hero, as this plan first printed it (references/motion.md)' : entranceLine(entrance)) + ' Â· shows: ' + (heroBeat || 'the hero') + ' (the offer arriving, quiet, on the page\'s one curve)');
  if (headingReveal) line('headings', headingLine(headingReveal));
  if (pictureReveal) line('reveal size', pictureLine(pictureReveal));
  if (curve) line('curve', curveLine(curve));
  line('headline', headline + (split && headline === 'across' ? ': add data-headline="across" to stack the picture below the full-width copy.' : form === 'bleed' && headline === 'split' ? ': add data-headline="split" for a seven-column panel.' : split && headline === 'split' ? ': keep seven copy columns and five picture columns. Omit data-work-window from the side-by-side template.' : ''));
  // on the brand colour the button is that ground's ink, never a second shade of the same hue (clean-4 item 2; r22 Osteria:
  // bright red buttons on a ground the kit had dulled from the same red to maroon)
  const brandRows = scenes.filter(s => s.ground === '--p-accent').map(s => s.id);
  line('action', actionColour + ': set data-action="' + actionColour + '" on html.' + (brandRows.length ? ' On the brand-colour scenes (' + brandRows.join(', ') + ', the brand colour itself) the button is the ground\'s ink: filled in --p-accent-ink, its label in --p-accent; never the brand colour or a second shade of it there.' : ''));
  if (shows) shows.forEach((subject,i) => line('section ' + (i+1), 'shows  ' + subject + (i === closeRow ? ' Â· the close, ' + close + (closeShows ? ': the subject in its picture slot' : '') : '') + (sectionPairs[i].length ? ' Â· pair ' + sectionPairs[i].join(', ') : '')));
  console.log(pad + 'A pair is a finished piece of the same kind: ' + ref + '/assets/craft/pairs/<id>.html. Open it before you draw; references/craft.md names its moves.');
  // a Quickstart only for a developer tool or software with a setup step; a consumer app's route is its download or
  // store link (r8: a habit app was told to link a Quickstart it does not have)
  const told = briefWords + ' ' + (shows || []).join(' ');
  const setupStep = trade === 'devtool' || assets.has('command') || /\b(?:install|set ?up|setup|npm|pip|brew|cli|sdk|api keys?|quickstart|self-host\w*|docker)\b/i.test(told);
  const consumerApp = !setupStep && (action === 'link' || /\b(?:iphone|android|app store|google play|ios app|mobile app|download the app|habit app)\b/i.test(told));
  // a part of the deck: its demo, and for a new part its markup and its own <style data-part> to copy (assets/parts)
  const partDemo = id => { const e = PART_DECK.find(x => x.id === id); if (!e) return '';
    return e.kit ? ' Â· demo ' + ref + '/' + e.file + ': copy the finished kit section as the last section of main, data-pattern="' + e.id + '" on it'
      : e.starter ? ' Â· demo ' + ref + '/' + e.file + (e.template ? ' (template data-part="' + e.template + '")' : '') + (e.recipe ? ', recipe ' + e.recipe : '')
      : ' Â· demo ' + ref + '/' + e.file + ': copy its markup and its <style data-part>, data-part="' + e.id + '" stays on it' + (e.part === 'nav' ? '; its menu and scroll states run from the starter (assets/parts/nav.js), nothing to copy' : '') + ' (' + (e.summary || '').replace(/\.$/, '') + ')'; };
  // (clean-6c item 1: the calm sites' bar, 16 of 16; r23 Nordlicht's colour bands "looks like a widget")
  line('nav', plan.nav + partDemo(plan.nav) + ': link directly, the links as text on the page ground or clear over the hero, six at most and one action. A panel groups several real destinations.' + (page === 'software' ? ' Put supplied sign-in, docs, status or store routes here and in the footer.' +
    (setupStep ? ' Without them, link the setup section as Quickstart in both.'
      : consumerApp ? ' Without them, the route is the download or store link (a reserved address with data-needs while it is missing), never a Quickstart.'
      : ' Without them, link the sections the page has; a Quickstart only for a setup step.') : ''));
  // an install the brief names in one line without writing the line (r17 Tracewell: "one line to install" beside
  // "show an install command only when supplied"; the builder assumed a docker line)
  const installNamed = /\b(?:one|a single|1)[- ](?:line|liner|command)\b[^.]{0,40}\b(?:install|set ?up|start|run)|\b(?:install\w*|set ?up|starts?|runs?)\b[^.]{0,40}\b(?:one|a single|1)[- ](?:line|liner|command)\b/i.test(briefWords) && !briefCommand(briefWords);
  if (installNamed) line('install', 'the brief names an install in one line and does not write the line: show one placeholder command in the copyable box, marked data-assumed on its element (the product name and a plain verb, such as "<name> install"; no registry, image or flag the brief does not give), and list "the install command" first under Client must supply. Everywhere else an install command is shown only when the brief supplies it.');
  line('close', closeTaken ? 'none: ' + closeTaken + ' is the close' + (foldedClose ? ' (' + foldedClose.form + ', its form: the section plan\'s ' + foldedClose.close + ' after it folds into it, its line in the form\'s heading or lead; a form at the close is the end, nothing with words after it but the footer)' : '') + '. Keep only the footer links row.' : close + (close === 'close-form' ? ' (the full form in the last section of main, starter.html close-form template)' : ': ' + (CLOSE_RECIPE[close] || (PART_DECK.find(e => e.id === close)?.summary || '').replace(/\.$/, '')) + partDemo(close) + ', in the last section of main (use only if the final section has no form or booking panel)' + (closeRow >= 0 ? '; section ' + (closeRow + 1) + ' is this close' : '') + (closeWhy ? ' (dealt for the close row: ' + closeWhy + ')' : '')));
  // a close from the kit whose own heading is centred says so as a pattern line does, and the gate's pattern-align takes it
  // (r20 Tracewell: "a centred two-line heading" printed, data-align="centre" FAILed)
  if (!closeTaken && close && !CLOSE_RECIPE[close] && close !== 'close-form' && (await import('./lib/pattern-check.mjs')).patternAlign(close) === 'centre') console.log(pad + 'heading centred: this closeâ€™s own alignment wins inside its section. Set data-align="centre" on its <section> beside data-pattern and .section-head--center on its heading block.');
  // the class the checks read (footer--visit, --dark, --statement; footer-columns is the plain footer) (r8: not said)
  // footer-statement is the lit ground of the close, never a second statement in the footer: the closing section carries
  // footer--statement, the <footer> stays plain (r11 Tempo: the statement was built on both)
  line('footer', plan.footer + partDemo(plan.footer) + (plan.footer === 'footer-statement' ? ' (the closing section, the last of main, carries class="footer--statement": the lit slab with the close\'s line and button; the <footer class="footer"> after it holds the links on its own ground, with no statement of its own)' : plan.footer === 'footer-columns' ? ' (<footer class="footer">)' : PART_DECK.find(e => e.id === plan.footer)?.starter ? ' (<footer class="footer ' + plan.footer.replace('footer-', 'footer--') + '">)' : '') + (footerWordmark ? ' with data-wordmark="large"' : '') + ': group supplied product parts, page sections, company routes and legal links by task. Set the name, links and supplied legal line in a row for sparse destinations. A column heading needs at least three links.' + (plan.footer === 'footer-statement' ? ' One statement a page: the close.' : ' Put a statement or gradient ground on the closing section, leaving the links on their own ground.'));
  line('buttons', 'data-buttons="' + plan.buttons + '" on <html>' + (expressive ? ' (an expressive family, expressive.css; name its source, else take solid)' : '') + (plan.buttons === 'arrow' ? ' (keep the main button text-only)' : '') + ' Â· mark data-mark="' + plan.mark + '" (or the client\'s logo)' + (plan.mark === 'wordmark' ? ': the name alone, no mark' : ': ' + (plan.mark === 'initial' ? '<span class="mark mark--initial" aria-hidden="true">(the name\'s first letter)</span>' : '<span class="mark" data-mark="' + plan.mark + '" aria-hidden="true"></span>') + (NAME_H1.includes(hero.id) ? ' alone in the nav\'s .nav__logo or a nav part\'s name link, the link\'s aria-label the name, no name text: the hero\'s h1 is the name' : ' before the name in the nav\'s .nav__logo, or in a nav part\'s name link')));
  // the grounds line reads the scenes' grounds (clean-4 item 5; r22 Tracewell: "1 ground (page) ... the footer-statement on
  // the lit ground, data-ground=sand" against a dark close in the scenes line); plan.json grounds keeps the frame's deal
  line('grounds', sd.groundsLine(scenes, { footer: plan.footer, lit: plan.grounds?.lit, held: big && ['architecture', 'scene', 'kit', 'own'].includes(big.kind) ? scenes.find(s => s.id === big.row)?.id || '' : '' }));
  line('density', 'data-density="' + plan.density + '" on <html>');
  line('align', plan.align + (plan.align === 'left' ? '' : gradient?.slot === 'close' ? ': use .section-head--center on proof only' : ': use .section-head--center on those headings') + '. Keep headings left on bands with a left text zone. A dealt pattern\'s own heading alignment wins inside its section (its pattern line says so).');
  line('pictures', plan.pictures + ': set data-pictures="' + (plan.pictures === 'square' ? 'square' : 'soft') + '" on <html>: ' + (plan.pictures === 'square' ? 'every photograph square' : 'every photograph the same soft radius') + ', no shaped corner on any of them');
  for (const [key, v] of Object.entries(comps)) {
    if (key === 'feature' && !assets.has('photo')) continue;
    line('composition', COMP_WHAT[key] + ': ' + (Array.isArray(v) ? v.join(', then ') + ' (no composition twice in a row)' : v) + ' (references/sections-library.md, Compositions)');
  }
  console.log('  Use a dealt composition for photographs with words. Steps, a core view, plans, a comparison, cases with facts, hours or a booking take an own section (references/compose.md). An own section is never drift.');
  line('own', 'at least ' + (plan.own === 1 ? 'one section of this page is' : 'two sections of this page are') + ' your own design for its content (data-own); name ' + (plan.own === 1 ? 'it' : 'them') + ' in the plan');
  console.log('  Take a seed as a prompt for your own section where the content has that shape, or compose something else (references/compose.md).');
  for (const s of ideas) line('ideas', s.id + ': ' + s.line);
  for (const [name, why] of Object.entries(sub)) line('sub', name + ': ' + why + '. ' + ref + '/subskills/' + name + '/SKILL.md');
  if (photoNote) line('photos', photoNote);
  if (leadNote) line('hero photo', leadNote);
  else if (!techPage || assets.has('photo')) line('photos', "show the subject itself with client pictures, a built view or a matching photograph (references/photos.md)");
  // fewer and right (fix-37 item 4): the brief's subject words in every search, five or six at most without the client's own, each in a named scene
  // (the photo cap counts what the dealt parts take, deal-41 item 7: the hero template's own photographs, the distinct
  // pictures in the hero section of its demo, one when it shows none)
  const heroPictures = (() => { try {
    const html = fs.readFileSync(path.join(skill, 'assets', 'layout', 'hero-' + hero.id + '.html'), 'utf8');
    const sec = (html.match(/<(section|header)\b[^>]*class="[^"]*\bhero\b[\s\S]*?<\/\1>/i) || [''])[0];
    return new Set([...sec.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/gi)].map(m => m[1].replace(/^.*\//, '').replace(/-\d+\.\w+$/, ''))).size || 1;
  } catch { return 1; } })();
  if (photoOnPage || assets.has('photo') || pictureDeal.pick.family === 'photo') sd.photoLines(scenes, { brief: briefWords, trade, client: photosSupplied(briefWords), big: bigPiece, beats: stageBeats, hero: heroPictures, heldRow: big?.row || '', inHand: pictureCount, band: photoBand, opening: opening?.id || '', page }).forEach(l => line('photos', l));
  line('reveals', reveals === 'rise' ? 'rise Â· the sections that carry a beat reveal as they enter, about a third to a half and two at least (the gate WARNs one entrance on more than 70% of the sections); the others sit still or carry a scroll detail: ' + (headingReveal ? 'data-reveal="heading" on its h2 (it arrives as the headings line says)' : 'data-reveal="lines" on its h2 (the lines rise from a mask)') + ', "stagger" on a list or grid and "up" on a block (the content follows 60 to 90ms apart), "up" or "stagger" on a picture or product window too (it takes the reveal size line); 600 to 900ms on the page\'s curve (a picture\'s larger reveal 1000ms), travel 16px for text, what arrives together at most 240ms apart, never a bounce; no reveal inside a block that itself reveals, none on an element that carries a data-scroll. With reduced motion everything sits in place; with no script everything is visible (references/motion.md)'
    : reveals === 'fade' ? 'fade Â· mark one section content block data-reveal="fade".' : 'none');
  // the library deal: section patterns on their rows and motion moves, each with its blueprint
  line('library', 'dealt from the studied sites (references/library.md). Patterns stand only on the practical rows of the scenes line (and on a quiet row when the pattern is a small spread); every other row is a scene built from the scene layer, with no pattern. Build each pattern on its row with data-pattern="<id>" on the <section>: take its structure and numbers, never a site\'s words. To swap one, write "Pattern: <dealt id> -> <other id> | <why>" in .taste-skill/copy.md and build that one: another library pattern (node ' + ref + '/scripts/library.mjs search finds one) or a finished kit section of a form the row takes (' + ref + '/assets/sections/manifest.json); a dealt pattern neither built nor swapped FAILs pattern-missing at the gate.');
  const formName = f => String(f || '').replace(/-/g, ' ');
  const kitEntry = id => kitSections.find(m => m && m.id === id);
  const blue = (id, kit) => { if (kit) { const m = kitEntry(id) || {}; console.log(pad + 'kit: ' + ref + '/' + kit + ': the finished section; copy it and put your content in' + (m.summary ? ' (' + m.summary + ')' : '') + (m.motion?.length ? '; it moves: ' + m.motion.join(', ') : '')); }
    // a kit section already holds the house sizes, air and motion: its recipe at most, never the raw site numbers
    // (a 13px label, 47px padding or a hairline there contradict the gate's cramped and section-air checks)
    const ls = patternLines(id), raw = !ls.some(l => l.startsWith('recipe: '));
    for (const l of kit ? ls.filter(l => /^(recipe|seen on) /.test(l)).map(l => raw && l.startsWith('seen on ') ? l + ' (the raw blueprint: library.mjs show ' + id + ')' : l) : ls) console.log(pad + l); };
  // a pattern's own heading alignment wins inside its section, the page's align line holds elsewhere (r10: three builders
  // were dealt left headings and a pattern with a centred header, and the gate failed the centred one)
  const { patternAlign } = await import('./lib/pattern-check.mjs');
  const alignNote = s => (s.align || patternAlign(s.id)) === 'centre'
    ? 'heading centred: this pattern\'s own alignment wins inside its section. Set data-align="centre" on its <section> beside data-pattern and .section-head--center on its heading block; the align line holds everywhere else.'
    : plan.align !== 'left' ? 'heading on the left: this pattern\'s own alignment wins inside its section, whatever the align line says.' : '';
  library.sections.forEach((s, i) => { line('pattern ' + (i + 1), s.id + ' on ' + s.row + ': ' + s.why); if (alignNote(s)) console.log(pad + alignNote(s));
    { const sc = scenes.find(x => x.id === s.row); if (sc?.role === 'practical') console.log(pad + 'scene: a practical scene on ' + sc.ground + ' (the practical line under the scenes): take the patternâ€™s structure and numbers without its own panel ground, band class or white cards; its heading in the statement role, its fields and figures in the pageâ€™s type on that ground.'); }
    if (s.onPage) console.log(pad + 'ground: build it on the page ground, without its own ' + s.onPage + ' class: that would be a fourth flat ground on this quiet page (the page, one tint and one dark at most).');
    if (sceneRole[s.row] === 'quiet') console.log(pad + 'on a quiet scene: set it as a small spread of plain lines (names and prices or questions in rows, one sentence with its figures), no boxed panels and no cards; under 25 words of running text.');
    blue(s.id, s.kit); });
  const noPattern = scenes.slice(1).filter(s => s.role && !library.sections.some(x => x.row === s.id) && !['practical'].includes(s.role));
  if (noPattern.length) line('no pattern', noPattern.map(s => s.id + ' (' + s.role + ')').join(', ') + ': no library pattern. Build each as its scene role says, from the scene layer (' + ref + '/assets/scene/scene.css and scene.js, ' + ref + '/references/scene.md) and the exemplars (' + ref + '/assets/exemplars): one dominant thing a screen, the heading at its dealt size, never a small h2 in .wrap over a block of boxed content. A kit section there only as a swap you can defend ("Pattern:" line), rebuilt to the role of the scene.');
  // one hero to build, the dealt one: no alternative hero is printed beside it (deal-1 item 2: the builder took its
  // favourite whenever one was offered). A kept plan from before keeps its options in plan.json, unprinted.
  const groundName = g => ({ 'ground-surface': 'tint', 'ground-inverse': 'dark', 'ground-brand': 'brand' })[g] || g;
  const turnTo = [...new Set(plan.grounds?.bySection || [])].filter(g => g !== 'page').map(groundName);
  const beatOn = on => { const b = rowBeat(String(on).split(/\s/)[0]); return b ? ' Â· shows: ' + b + ' (dealt where that scene\'s object changes: build it there)'
    : /^every\b/.test(String(on)) ? ' Â· shows: every heading, in the page\'s one heading grammar (no beat of its own)' : ' Â· shows: the beat of the row you build it on; on none, leave it out'; };
  // the page's own grounds and ink for a move's colours (deal-41 item 2; r20 Tracewell: a colour turn printed "from fill
  // #000000, to fill #d60001", a studied site's red): a colour turn turns from the ground of the scene before its row to its
  // row's dealt ground, each printed with its token and hex; a studied colour in the numbers becomes one of these
  const GROUND_NAME = { '--p-bg': 'the page ground', '--p-surface': 'the tint ground', '--p-accent': 'the brand ground', '--p-inv-bg': 'the opposite ground', '--p-inv-surface': 'the opposite ground\'s shade' };
  const groundOf = t => t + (sceneHex[t] ? ' ' + sceneHex[t] : '') + ' (' + (GROUND_NAME[t] || 'a dealt ground') + ')';
  const moveOwn = m => {
    const on = String(m.on || ''), at = scenes.map((s, j) => [s, j]).filter(([s]) => on === s.id || on.startsWith(s.id + ' ')).sort((a, b) => b[0].id.length - a[0].id.length)[0];
    const to = at?.[0].ground || '--p-bg', before = at && at[1] > 0 ? scenes[at[1] - 1].ground : '--p-bg';
    const from = before && before !== to ? before : to !== '--p-bg' ? '--p-bg' : '';
    return { from: from ? groundOf(from) : '', to: groundOf(to), ink: '--p-ink' + (sceneTk?.ink ? ' ' + sceneTk.ink : '') + ' (the page\'s ink)', turns: !!from };
  };
  library.motion.forEach((m, i) => { const own = moveOwn(m);
    line('move ' + (i + 1), m.id + ' (' + m.kind + ') on ' + m.on + beatOn(m.on) + (m.kind === 'colour-turn' ? (own.turns ? ': it turns that section from ' + own.from + ' to its own dealt ground ' + own.to + ' (the grounds line), never a colour of its own' : ': it turns that section to the dealt ' + (turnTo.join(' or ') || 'second') + ' ground (put that ground there), never a colour of its own') : ''));
    // (dealt in place of a pin, or built in place: the page's held stage is its one pin, deal-41 item 1)
    if (m.was) console.log(pad + 'dealt in place of ' + m.was + ', which pins: ' + (heldStage || 'the page\'s held stage') + ' is the page\'s one held stage, and no other section pins');
    // the kit attribute that builds this kind of move at a visible range (references/motion.md, Moves as code)
    const build = (m.inPlace && MOVE_IN_PLACE[m.kind]) || MOVE_ATTRS[m.kind];
    if (build) console.log(pad + 'build: ' + build);
    if (m.kind !== 'text-split-reveal') console.log(pad + 'mark: data-move="' + m.id + '" on the element that carries it in ' + String(m.on).split(/\s/)[0] + '; left out only with the reason in .taste-skill/report (the gate WARNs a dealt move with no marked element)');
    for (const l of patternLines(m.id, { held: heldStage, own })) console.log(pad + l); });
  if (library.motion.length || library.sections.length) line('timing', 'reveals take the kit timing whatever a studied site ran: 600 to 900ms on the dealt curve, 60 to 90ms apart, 16px of travel for text and the quiet fade for pictures, never a bounce; headings arrive as the headings line says.' + (library.motion.length ? ' A dealt move keeps its own range: build it with the attribute on its build line at that attribute\'s range (a grow from .4, a 96px parallax, a pin of a screen a step), never cut down to a reveal (references/motion.md)' : ''));
  motion.picks.forEach((m, i) => {
    const place = motion.rides[m.id] ? rideLine(motion.rides[m.id]) : m.fits.includes('closing') ? 'at the close' : 'in a content section';
    const third = motion.scene && motion.thirds?.[m.id] ? ', in the ' + motion.thirds[m.id] + ' third of the page (the scene holds the ' + (motion.sceneThird || 'middle') + ' third; one plain section between them)' : '';
    line('moment ' + (i + 1), m.id + ' ' + place + (i === 0 && m.early && !third ? ', within the first three screens' : '') + third + ': ' + momentSource(m.id) + ', link assets/moments/' + m.id + '/moment.css' + textRule(m.text) + (m.id === 'word-highlight' ? '. It lights a lead or statement paragraph (.mo-wh__text on a <p> under a short h2), never the h2: an h2 holds 8 words at most' : '') + (m.id === 'photo-chapters' ? '. Phone photographs flow with their captions' : m.phoneRuns ? '. Runs on a phone' : '') + ' (references/moments.md)' + ' Â· shows: ' + (motion.rides[m.id] === 'close' || m.fits.includes('closing') ? 'close (the bookend: what the close brings back from the hero)' : 'the beat of the section it stands in, a thread or a fact of that beat, never an effect alone'));
  });
  const sceneOn = big?.kind === 'scene' && big.row ? big.row : null;
  const rowShows = id => { const r = contentRows.find(x => x.id === id); return r?.shows ? ' (' + r.shows.split(' ').slice(0, 8).join(' ') + ')' : ''; };
  line('scene', motion.scene ? motion.scene + ' ' + (sceneHero ? 'as the hero' : sceneClose ? 'at the close' : sceneOn ? 'on ' + sceneOn + rowShows(sceneOn) + ', that section itself (no pattern or move is dealt there)' : 'in the matching content section') + ': ' + ref + '/assets/scenes/' + motion.scene + '/demo.html. Link scenes.css and ' + motion.scene + '/scene.css and load scenes.js.'
    + (big?.fetch ? ' Fetch ' + big.fetch + ' photographs for this scene (photos.mjs): the page\'s --has photo was counted as stand-ins.' : '')
    + (big?.words ? ' Nothing in --has or --carry fits a picture or list scene, so this type scene carries the page\'s own main claim: its words are that claim, 3 to 6 words, never filler.' : '')
    + (big?.after ? ' The section after it, ' + big.after.row + ', stands on the inverse ground (' + (palette.bg && color.isDark(palette.bg) ? 'light on this dark page' : 'dark on this light page') + ', --p-inv-bg): the scene\'s column becomes that ground, so keep it there whatever the grounds line suggests.' : '') : big?.kind === 'architecture' ? 'none: the architecture ' + big.id + ' is the page\'s one held stage (the big moment line)' : move?.fact && big?.kind === 'own' ? 'none: the ' + move.id + ' move is the page\'s one held stage (the move line)' : 'none fits this page\'s material');
  // the peak of rule 5: one big moment a page, named here so nobody has to find it among the lines above
  const bigShows = big?.beat ? ' Â· shows: ' + big.beat + (big.shows ? ' (a ' + big.shows + ')' : '') + (turn.row && big.row && big.row !== turn.row ? '; the turn is ' + turn.row + ', where this stage may not stand: show the turn\'s object here, one step on' : '') : '';
  const openingNote = opening ? ' The opening ' + opening.id + ' moves first, on the hero picture itself (1 to 1.6 screens, or 0.7 a beat for an assembly): this stage is the one held stage after it (2 to 4 screens), and nothing else pins.' : ' No opening on this page: the hero stands and this held stage is the one moment of the page.';
  line('big moment', (!big ? 'none dealt: build one yourself, a held or scrubbed stage that changes at least half the screen over 1 to 3 screens of scroll (references/motion.md, The peak); the gate\'s motion-big measures it'
    : big.kind === 'architecture' ? 'the architecture ' + big.id + ' (the architecture line above)' + (big.row ? ', showing the turn on ' + big.row : '') + ': the page\'s one held stage and its peak, held 2 to 4 screens with a new beat about every screen (3 or 4 beats), its picture in the grid (6 or 7 of the 12 columns, at most 55% of the screen, or the product window at its own width), never edge to edge for the whole hold; no scene or pinned kit section is built beside it. Build it first, after the hero, from its skeleton with the client\'s own content at each step; the gate\'s motion-big measures it with motion on (references/architecture.md)'
    : big.kind === 'own' && move?.fact ? 'your own, on ' + (big.row || 'the section of the ' + big.beat + ' beat') + ': the ' + move.id + ' move (the move line) as a held stage of 2 to 4 screens that walks its axis, a beat a screen, the readout on screen at every beat' + (big.piece ? ', built from <skill>/assets/moves/' + ((md.readPieces().find(x => x.id === big.piece) || {}).file || big.piece) + ((md.readPieces().find(x => x.id === big.piece) || {}).forms ? ' (data-mv-form="' + (move.form || 'type') + '"; its demo shows it whole)' : ' (its demo shows it whole)') : ', the client\'s own object in its states (references/motion.md, The peak)') + '; it is the signature. The gate\'s motion-big measures it'
    : big.kind === 'own' ? 'your own, on ' + (big.row || 'the section of the ' + big.beat + ' beat') + ': no scene or kit section shows a ' + (turn.kinds.join(' or ') || 'change') + ' with this material, so build the turn yourself as a held or scrubbed stage of about 2 screens that changes at least half the screen, the client\'s own object in its states (references/motion.md, The peak); it is the signature. The gate\'s motion-big measures it'
    : big.kind === 'scene' ? 'the scene ' + big.id + (big.row ? ' on ' + big.row : '') + ', in the ' + big.third + ' third of the page, held for ' + big.hold + ' screen' + (big.hold === 1 ? '' : 's') + ' of scroll' + (sceneMetaOf(big.id).holdOption === false ? ' (fixed by the scene: it reads no hold option)' : ' (the one scene of a page may hold up to 3: its hold option, where its meta.json lists one)') + '. It is the page\'s peak: it changes at least half the screen while it is held. It stands where this line says; build it first, before the other sections after the hero, and finish it to the bar of the studied sites; the gate\'s motion-big measures it with motion on (references/motion.md, The peak; references/scenes.md)'
    : 'the kit section ' + big.id + ' on ' + big.row + ': it holds its stage for about ' + big.hold + ' screens of scroll while at least half the screen changes. It stands on that row; build it first, before the other sections after the hero. Keep its pin, its sizes and its range as the file has them (never cut down to a reveal); the gate\'s motion-big measures it with motion on (references/motion.md, The peak)') + bigShows + (big ? openingNote : ''));
  line('parts', 'Copy matching static markup and its local stylesheet and script (references/interactions.md).');
  for (const part of parts) line('  ' + part.id, ref + '/' + part.path + ' Â· ' + part.needs);
  if (parts.some(p => ['feature-tabs','logo-row','video-inview'].includes(p.id))) line('playback', 'When two frames can share a viewport or more than two play automatically, set data-playback="manual" on extra tabs, film or logo rows.');
  if (demo) line('demo', 'loop in the ' + demo.place + ' only, 8 to 14 seconds. Script 3 to 5 steps from the notes: ' + demo.source);
  else if (page === 'software' && (typeof opt('has') === 'string' && assets.has('ui') || rows.some(row => /\b(product window|core view)\b/i.test(row)))) line('demo', 'still: keep product windows on their complete result. Set data-ui-still on a kit UI fragment.');
  if (gradient?.tier === 'quiet') {
    line('gradient', 'quiet mist Â· ' + gradient.place + '. node "' + path.join(skill,'tools','gradient.mjs') + '" --tier quiet --preset mist --from index.html --zone left --seed ' + gradient.seed + ' --out assets/field.css');
  } else if (gradient) {
    const command = 'node "' + path.join(skill,'tools','gradient.mjs') + '" --tier show --preset ' + gradient.preset +
      ' --from index.html --zone ' + (gradient.zone || 'left') + ' --seed ' + gradient.seed + (gradient.placement ? ' --placement ' + gradient.placement : '');
    line(gradient.moving ? 'moving field' : 'gradient', 'show ' + gradient.preset + ' Â· ' +
      gradient.place + (gradient.slot === 'close' ? '; set data-text-zone="left" on the closing section' : '') + (gradient.zone === 'top' ? '; white ink in the top 53% (the headline runs across above the window: 480 of 900 px at 1440x900 leave the window its 420)' : '; white ink in the left 38%') + '; hues ' + (gradient.hues?.join(', ') || 'art accent at 0, âˆ’29, âˆ’58 and âˆ’87 degrees; brand resolves the four colours') + '. ' +
      command + (gradient.moving ? ' --format settings --out assets/field.json' : ' --out assets/field.css'));
    if (gradient.moving) line('mount', 'node "' + path.join(skill,'scripts','effects.mjs') + '" mount --settings assets/field.json');
  }
  line('effect', effect || 'none this page');
  line('tools', tools + '. Use only what the section needs.');

  line('hover layer', hover ? hoverLine(hover) : 'Hover motion on every button, linked card, link and picture, in colour and fill over 100 to 400ms: nothing lifts or casts a shadow, a linked picture grows to 1.045 in its frame, a link draws its line; press .97 (references/motion.md, Hover)');
  if (motion.picks.length) line('re-deal', 'to replace one moment, write "<id> (re-dealt for <the old id>)" on the plan comment\'s moments line.');
  line('then', 'record this plan in the comment at the top of <body>, build in index.html from starter.html, then run node ' + ref + '/scripts/type.mjs check index.html (the type: treatments, two-line headlines, faces as loaded)' + (pictureDeal.pick.family === 'drawn' ? ', node ' + ref + '/scripts/svg-quality.mjs index.html (the drawing)' : '') + ' and node ' + ref + '/scripts/gate.mjs index.html');
  // ---- the short plan (clean-1 item 4): the decisions, one line each, read back from the long form and plan.json
  if (!VERBOSE) {
    console.log = planLog;
    const full = planBuffer.splice(0).join('\n').split('\n');
    const at = full.findIndex(l => l.startsWith('==== PLAN'));
    const blocks = [];
    for (const x of at < 0 ? [] : full.slice(at + 1)) {
      if (/^ {15}\S/.test(x) && blocks.length) blocks[blocks.length - 1].more.push(x.trim());
      else if (/^ {2}\S/.test(x)) blocks.push({ label: x.slice(2, 15).trim(), first: x.slice(15).trim(), more: [] });
      else if (blocks.length && x.trim()) blocks[blocks.length - 1].more.push(x.trim());
    }
    const get = (label) => blocks.find(b => b.label === label);
    const cut = (t, n = 220) => {
      t = String(t || '').replace(/\s+/g, ' ').trim(); if (t.length <= n) return t;
      const s = t.slice(0, n), i = Math.max(s.lastIndexOf('. '), s.lastIndexOf('; '), s.lastIndexOf(' Â· '));
      return (i > n * 0.45 ? s.slice(0, i) : s.replace(/\s+\S*$/, '')) + ' ...';
    };
    const out = [];
    const put = (name, value) => { if (value) out.push('  ' + name.padEnd(13) + value); };
    // (the notes before the plan: a kept or replaced deal, a raised section count)
    // (a kept deal's KEPT note lists what the lines below print again: it says so in a few words)
    for (const l of full.slice(0, Math.max(0, at))) if (/^(?:start:|Raised|KEPT|scene:)/.test(l)) out.push(/^KEPT from plan\.json: /.test(l) ? 'KEPT from plan.json: every decision below.' : l.replace(/^start: \S+ holds the deal of (.{16}) \((seed \w+)\) for these inputs: it is kept and printed again\. --redeal deals a new one\.$/, 'start: the deal of $1 ($2) is kept and printed again; --redeal deals a new one.'));
    // (clean-7 item 3: each rule once in the short plan; a line the section lines or another line already say points
    // there, and the long form and the references keep the rest)
    out.push('', '==== PLAN (the decisions: build them as dealt; --verbose prints the long form, every reason, number and alternative, and keeps this deal) ====');
    put('page', String(get('kind')?.first || '').replace(/^(\w+) Â· page type \1 Â· /, '$1 Â· '));   // (the page type when it is the kind: once)
    put('hero row', cut(get('hero row')?.first, 260));
    put('story', cut(get('story')?.first, 200));
    // (with a move, its line stands for the turn line: the move is what the turn shows, on the turn's row; clean-9a item 2)
    if (!plan.move) put('turn', cut(get('turn')?.first, 170));
    put('move', md.shortMove(plan.move, plan.move?.row ? 'on ' + plan.move.row + (String(plan.move.row).split(' ')[0] === String(plan.turn?.row || '').split(' ')[0] ? ' (the turn)' : '') : 'on the turn (' + (plan.turn?.beat || 'its beat') + ': name its row in the Turn line)').split('<skill>').join(ref));
    put('palette', String(get('palette')?.first || '').replace(/^[^:]*: (?=node )/, ''));   // (its ids are in the command)
    put('type', plan.typeUse + ': ' + cut(get('type use')?.first.replace(/^[^:]*: /, ''), 200));
    put('sizes', cut(get('type scale')?.first, 240));
    put('colour', cut(String(get('colour idea')?.first || '').replace(/ \((?:ink|paper once): (?:[^()]|\([^)]*\))*\)/, '').replace(/ \((?:section \d|#|hero\b)(?:[^()]|\([^)]*\))*? on --p-[\w-]+\)/, ''), 220));   // (which sections: their lines and the grounds line)
    put('grounds', cut(get('grounds')?.first, 480));
    put('hero', cut(String(get('hero')?.first || '').replace(' (dealt: build this one)', '').replace(' (the palette command links it after layout.css)', '').replace(get('hero size') ? / with data-hero-scale="[^"]*"/ : /^$/, ''), 460));   // (the scale: the hero size line)
    put('hero size', cut(get('hero size')?.first, 160));
    put('picture', cut(get('picture')?.first, 220));
    // (clean-2: a place or service dealt without a hero photograph says how to get one, so the short plan keeps it)
    put('hero photo', cut(get('hero photo')?.first, 600));
    const arch = get('architecture'), archBuild = (arch?.more || []).find(l => /^build: /.test(l)), archNumbers = (arch?.more || []).find(l => /^numbers: /.test(l));
    // (clean-5: every built architecture is printed with its numbers, also one that holds nothing, as growing-line)
    // (with its numbers the first line is the id and those numbers: the long form keeps the line and why it was dealt)
    if (arch && plan.architecture !== 'classic-stack' && (plan.moment?.kind === 'architecture' || archNumbers)) put('architecture', (archNumbers ? plan.architecture + ': ' + cut(archNumbers.replace(/^numbers: /, ''), 190) + (archBuild ? ' Â· build: ' + (/<skill>\S+\.html/.exec(archBuild) || [''])[0] + ' and the runtime beside it' : '') : cut(arch.first, 160) + (archBuild ? ' Â· ' + cut(archBuild, 200) : '')));
    { const len = { 'object-assembles': '0.7 screen a beat', 'sheet-rises': '1 to 1.6 screens' }[plan.opening?.id] || '1.5 screens';
      put('opening', plan.opening ? plan.opening.id + ', ' + len + ', hero + ' + (plan.opening.row || 'next section') + ': <skill>/assets/openings/' + plan.opening.id + '.html' + (plan.opening.id === 'sheet-rises' ? (plan.opening.edge === 'shaped' ? ' Â· its top edge straight, a notch, a line or a fog (data-edge)' : ' Â· its top edge straight (data-edge="straight")') : '') : 'none'); }
    { const bm = String(get('big moment')?.first || ''), ar = /^(the architecture \S+ \(the architecture line above\)[^:]*: the page's one held stage and its peak)/.exec(bm);
      put('big moment', ar ? ar[1] + '; nothing else pins beside it; build it first, after the hero' : cut(bm, 260)); }
    put('second', cut(get('second')?.first, 200));
    put('signature', cut(String(get('signature')?.first || '').replace('references/kit.md step 3 asks for it before the deal. Write it now, before any section is built, as one line in', 'write it now, before any section (references/kit.md step 3), as one line in')
      .replace(/<the one thing a visitor will remember[^>]*>/, '<the one thing a visitor will remember>').replace(/<how: [^>]*>/, '<how>'), 220));
    // each section in one line: its scene role (data-bleed where dealt), heading size, ground, what builds it, its picture
    const H = { display: 'display line', statement: 'statement heading', quiet: 'quiet heading' };
    const shows = (i) => { const b = get('section ' + (i + 1)); return b ? b.first.replace(/^shows\s+/, '').split(' Â· ')[0] : (plan.shows || [])[i] || ''; };
    // (a row's key: '#menu', or 'section 3' on a page without a section plan; the first word alone matched every
    // 'section N' row to the big piece's row)
    const rowKey = (r) => { const t = String(r || '').trim(); return (/^section \d+/i.exec(t) || /^\S+/.exec(t) || [''])[0].toLowerCase(); };
    const rowIs = (r, id) => !!r && rowKey(r) === rowKey(id);
    put('sections', plan.scenes.length + ': role Â· heading Â· ground Â· what builds it Â· its picture (data-bleed only where it says so)');
    plan.scenes.forEach((s, i) => {
      const pat = (plan.patterns?.sections || []).find(p => rowIs(p.row, s.id));
      const build = i === 0 ? 'the hero ' + plan.hero
        : rowIs(plan.moment?.row, s.id) ? 'the held stage: ' + (plan.moment.kind === 'own' ? 'your own' : plan.moment.kind + ' ' + plan.moment.id)
        : (plan.moment?.steps || []).some(r => rowIs(r, s.id)) ? 'a step of the held stage on ' + rowKey(plan.moment.row) + ', its picture and ground the stage\'s'
        : rowIs(plan.big?.row, s.id) ? 'the big piece ' + plan.big.id
        : pat ? (pat.kit ? 'kit section ' + ref + '/' + pat.kit : 'pattern ' + pat.id)
        : rowIs(plan.big?.second?.row, s.id) ? 'the second change (above)'
        : i === plan.scenes.length - 1 && plan.big?.callback ? (plan.big.id === 'photo-bleed' ? 'the close, answering the hero in words, never its photograph again' : 'the close, calling back to the hero') : 'the scene layer';
      const what = shows(i);
      out.push('    ' + String(s.id).padEnd(12) + ' ' + s.role + (s.bleed ? ' (data-bleed)' : '') + ' Â· ' + (H[s.heading] || s.heading) + (s.size === 'statement' ? ' (.h-statement)' : '') + ' Â· ' + (s.ground || '--p-bg') + ' Â· ' + build + (what ? ' Â· ' + cut(what, 90) : ''));
    });
    const sc = get('scenes');
    if (sc) {
      put('scene roles', 'data-scene="<role>" and data-ground on each section as its line names them; boxed panels only in a practical scene (references/picture-idea.md)');
      put('captions', cut('words on a photograph: ' + String(sc.more.find(l => /^captions: /.test(l)) || '').replace(/^captions: [^:]*: /, '').replace(/ \([^)]*\)/g, ''), 300)); }
    const moves = blocks.filter(b => /^move \d/.test(b.label));
    put('motion', moves.length ? moves.map(b => cut(b.first, 200) + (b.more.find(l => /^build: /.test(l)) ? ' Â· ' + cut(b.more.find(l => /^build: /.test(l)), 200) : '')).join(' | ')
      : 'one idea: ' + (plan.move ? 'the move' : plan.moment ? 'the held stage' + (plan.moment.row ? ' on ' + rowKey(plan.moment.row) : '') + ' carries the page\'s story' : 'the hero entrance') + '; everything else stays quiet: text rises 16px, pictures fade in, no parallax, no scale-in');
    const attrs = [];
    for (const l of ['entrance', 'headings', 'reveal size', 'curve', 'action', 'buttons', 'density', 'pictures', 'grade']) { const m = /data-[\w-]+="[^"]*"/.exec(get(l)?.first || '') || /data-[\w-]+="[^"]*"/.exec((get(l)?.more || []).join(' ')); if (m) attrs.push(m[0]); }
    put('attributes', attrs.join(' ') + (attrs.length ? ' (on <html>; data-enter on the hero)' : ''));
    { const mk = /data-mark="([^"]+)"/.exec((get('buttons')?.first || '') + ' ' + (get('buttons')?.more || []).join(' '));
      put('nav', cut((get('nav')?.first || '').split(' Â· ')[0], 80) + (mk ? ' Â· mark data-mark="' + mk[1] + '" on the logo' : '') + ' Â· close ' + cut(get('close')?.first, 120) + ' Â· footer ' + cut((get('footer')?.first || '').split(' Â· ')[0], 60)); }
    if (get('booking')) put('booking', cut(get('booking').first, 200));
    // (the forms line keeps its decisions whole: the one form and where it stands, the rows built as part of the story;
    // cutting it at 200 characters dropped "never a second form")
    { const f = String(get('forms')?.first || ''), one = (/One form on the page[^.]*\./.exec(f) || [''])[0], early = (/(?:section \d+|\S+)(?:, (?:section \d+|\S+))* stands? before the story has turned[^.]*\./.exec(f) || [''])[0];
      put('forms', [one, early.replace(/ \([^)]*\)\.$/, '.'), 'Forms, menus, prices and FAQ come after the turn, in the page\'s own look.'].filter(Boolean).join(' ')); }
    const ph = blocks.filter(b => b.label === 'photos'), light = ph.find(b => /^one light: /.test(b.first));
    if (ph.length) put('photos', ph.filter(b => b !== light).slice(1, 3).map(b => cut(b.first.replace(/ Each query holds one of them;[^.]*\./, '').replace(/, one a scene: [^.]*\./, '.'), 190)).join(' '));
    if (light) put('one light', light.first.replace(/^one light: /, ''));
    if (plan.parts?.length) put('parts', plan.parts.map(p => p.id).join(', ') + ' (' + ref + '/assets/motion/parts/<id>/demo.html)');
    put('words', String(get('words')?.first || '').replace(/ over about [\d.]+ screens/, '').replace(/\. Each section runs .*$/, '.'));   // (the screens and a section's length: the page line; the rest in the long form)
    put('copy first', get('copy first')?.first);
    put('then', String(get('then')?.first || '').replace(' (the type: treatments, two-line headlines, faces as loaded)', ''));
    console.log(out.join('\n'));
  }
} else if (cmd === 'types') {
  for (const t of allTypes.filter(t => suits(t, page))) console.log(describe(t, true));
} else if (cmd === 'css' || cmd === 'brand') {
  let typeId = opt('type');
  // a retired id such as hanken-medium still resolves to its pairing (the weight is the kind's now)
  if (typeof typeId === 'string' && !allTypes.some(x => x.id === typeId)) {
    const base = typeId.replace(/-(regular|medium|semibold|bold)$/, '');
    if (base !== typeId && allTypes.some(x => x.id === base)) { console.error(`start: note: --type ${typeId} is retired, using ${base}.`); typeId = base; }
  }
  const t = allTypes.find(x => x.id === typeId);
  if (!t) { console.error('start: --type <id> is required; ids: ' + allTypes.map(x => x.id).join(', ')); process.exit(1); }
  if (!page) {
    setPage(inferPage(t));
    console.error(`start: note: no --page, taking ${page} from the pairing (display weight, mono). Pass --page <${PAGES.join('|')}> so the block fits the page.`);
  } else if (!suits(t, page) && !opt('force')) {
    console.error(`start: ${t.id} is not on the ${page} list; pick one from: node "${fileURLToPath(import.meta.url)}" types --page ${page} (--force to use it anyway).`);
    process.exit(2);
  }
  let p;
  if (cmd === 'css') {
    if (opt('brand') !== undefined) {
      try {
        const {generate} = await import('../tools/lib/palette.js');
        p = generate({brand:opt('brand')}).json;
      } catch (error) { console.error('start: --brand '+error.message); process.exit(2); }
    } else p = lib('palettes.json').find(x => x.id === opt('palette'));
    if (!p) { console.error('start: --palette <id> from library/palettes.json is required'); process.exit(1); }
  } else {
    p = { bg: opt('bg'), ink: opt('ink'), accent: opt('accent'), surface: opt('surface', undefined), muted: opt('muted', undefined), fields: [] };
    if (typeof p.bg !== 'string' || typeof p.ink !== 'string' || typeof p.accent !== 'string') { console.error('start: brand needs --bg --ink --accent'); process.exit(1); }
  }
  const radius = ['sharp', 'soft', 'round'].includes(opt('radius')) ? opt('radius') : 'soft';
  const tk = tokens(p, cmd === 'css');
  if (tk.derived) console.log('<!-- Surface tint derived from the page ground at 6% OKLCH lightness distance (further near black, until it reads at 1.08:1). -->');
  const planFile = path.join(path.dirname(histFile), 'plan.json');
  const materials = [];
  if (fs.existsSync(planFile)) {
    const dealt = JSON.parse(fs.readFileSync(planFile,'utf8'));
    if (dealt.kind === page && dealt.type === t.id && (dealt.palette === p.id || dealt.palette === 'art' || cmd==='css' && opt('brand')!==undefined)) {
      if ((cmd === 'brand' && !dealt.gradient?.hues || cmd === 'css' && opt('brand')!==undefined) && dealt.gradient?.tier === 'show') {
        const {spectrum} = await import('../tools/lib/colour.js');
        const field = dealt.gradient;
        field.hues = spectrum(tk.accent,.88);
        field.placement = field.slot === 'close' || color.isDark(tk.bg) ? 'ground' : 'panel';
        field.place = field.slot === 'close' ? 'closing band' : field.placement === 'ground' ? 'dark hero ground' : 'hero panel';
        writeHistory(planFile,dealt,2);
        console.log('<!-- Show field: '+field.place+', left reading zone, '+field.hues.join(', ')+' -->');
      }
      // the dealt hero's own stylesheet (a template from a group fragment, assets/layout/heroes-<g>.css), first after
      // layout.css: the template's sizes and layout travel with the page, its script is named on the plan's hero line
      if (typeof dealt.hero === 'string') {
        const { loadHeroes, heroGroupFiles } = await import('./lib/hero-sig.mjs');
        const dirL = path.join(here, '..', 'assets', 'layout');
        const css = heroGroupFiles(loadHeroes(dirL).heroes.find(x => x.id === dealt.hero), dirL).css;
        if (css) materials.push(css);
      }
      for (const {id} of dealt.parts || []) {
        if (['nav-highlight','menu-sheet','form-states'].includes(id) || !/^[a-z]+(?:-[a-z]+)*$/.test(id)) continue;
        const file = 'assets/motion/parts/' + id + '/part.css';
        if (fs.existsSync(path.join(here,'..',file))) materials.push(file);
      }
      if (dealt.gradient && !dealt.gradient.moving) materials.push('assets/field.css');
    }
  }
  console.log(block(tk, typeVars(t), radius, materials));
  if (cmd === 'css') {
    const h = readHistory(histFile);
    h.palettes.push(p.id); h.types.push(t.id);
    writeHistory(histFile, h);
  }
} else if (cmd === 'swap-palette' || cmd === '--swap-palette') {
  // the plan's "the next palette only when the first clashes with the client's own logo or photographs", as a command
  // (fix-38 item 3; r18 Halde: the builder wanted the next palette and the gate failed it, since the gate reads
  // plan.json): rewrites plan.json palette and colour.hex (the grounds keep their tokens), records the swap in
  // history.json (paletteSwaps) and prints the new tokens. No id: the next palette that fits the same kind and trade.
  //   node scripts/start.mjs swap-palette [<id>] [--why "the client's logo is red"] [--history .taste-skill/history.json]
  const planFile = path.join(path.dirname(histFile), 'plan.json');
  if (!fs.existsSync(planFile)) { console.error('start: swap-palette needs a plan: no ' + planFile + ' (run start.mjs plan first)'); process.exit(1); }
  const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
  if (plan.palette === 'art' || !plan.palette) { console.error('start: this plan takes its colours from the artwork (palette art): nothing to swap; use start.mjs brand'); process.exit(2); }
  const all = lib('palettes.json'), from = all.find(p => p.id === plan.palette);
  const h = readHistory(histFile);
  const swaps = Array.isArray(h.paletteSwaps) ? h.paletteSwaps : [];
  const want = args[1] && !args[1].startsWith('--') ? args[1] : null;
  const fam = tradeFit(plan.trade || '', plan.brief || '');
  const darkFrom = from ? color.isDark(from.bg) : false;
  const blockIdea = ['colour-blocks', 'one-field'].includes(plan.colour?.id);
  const sd = await import('./scene-deal.mjs');
  // the next ones: same darkness, the kind's grounds (a place: light and quiet), never beige, violet or a poster
  // palette on a quiet page, fitting the trade's family and the colour idea; made for the trade first
  const ok = p => p.id !== plan.palette && !swaps.some(s => s.from === p.id) && color.isDark(p.bg) === darkFrom && violetFree(p) && !beigePalette(p)
    && (plan.temper !== 'quiet' || paletteOk(p)) && (plan.temper === 'loud' || !neonAccent(p.accent)) && (plan.kind !== 'place' || placeGround(p)) && (!fam || (p.fits || []).includes(fam))
    && (!blockIdea || sd.blockSuits(fam, plan.colour.id === 'one-field' ? p.bg : p.accent))
    // (calm colour blocks keep a muted brand colour: clean-8a item 1)
    && (plan.colour?.id !== 'colour-blocks' || plan.temper === 'loud' || mutedBlock(p.accent));
  const next = all.filter(ok).sort((a, b) => ((b.trades || []).includes(plan.trade) - (a.trades || []).includes(plan.trade)));
  const to = want ? all.find(p => p.id === want) : next[0];
  if (!to) { console.error(want ? `start: no palette "${want}" in library/palettes.json` : 'start: no other palette fits this kind, trade and colour idea; name one: swap-palette <id>'); process.exit(2); }
  if (to.id === plan.palette) { console.error('start: the plan already holds ' + to.id); process.exit(2); }
  const notes = [];
  if (fam && !(to.fits || []).includes(fam)) notes.push(to.id + ' does not fit ' + fam + ' (fits ' + (to.fits || []).join(', ') + ')');
  if (blockIdea && !sd.blockSuits(fam, plan.colour.id === 'one-field' ? to.bg : to.accent)) notes.push('the colour idea ' + plan.colour.id + ' fills whole screens with ' + (plan.colour.id === 'one-field' ? to.bg : to.accent) + ', a colour ' + (fam || 'the trade') + ' does not wear');
  if (color.isDark(to.bg) !== darkFrom) notes.push(to.id + ' turns the page ' + (darkFrom ? 'light' : 'dark'));
  const tk = tokens(to);
  plan.palette = to.id;
  if (plan.colour && typeof plan.colour === 'object') plan.colour.hex = { '--p-bg': tk.bg, '--p-surface': tk.surface, '--p-accent': tk.accent, '--p-inv-bg': tk.invBg, '--p-inv-surface': tk.invSurface };
  writeHistory(planFile, plan, 2);
  const why = typeof opt('why') === 'string' ? opt('why') : '';
  h.paletteSwaps = [...swaps, { from: from?.id || null, to: to.id, at: new Date().toISOString(), ...(why ? { why } : {}) }];
  h.palettes.push(to.id);
  writeHistory(histFile, h);
  console.log(`SWAPPED palette ${from?.id || '?'} -> ${to.id} (${to.name}) in ${path.relative('.', planFile).split(path.sep).join('/')}; the grounds keep their tokens (${(plan.colour?.grounds || []).join(' ') || 'none'}); recorded in ${histFile}`);
  console.log(`  bg ${tk.bg} surface ${tk.surface} ink ${tk.ink} accent ${tk.accent} accent-ink ${tk.accentInk} inv-bg ${tk.invBg} inv-surface ${tk.invSurface}`);
  console.log(`  ${groundWord(tk.bg)} ground, ${hueWord(tk.accent)} accent; fits ${(to.fits || []).join(', ')}`);
  for (const n of notes) console.log('  note: ' + n);
  if (!want && next.length > 1) console.log('  the next ones after it: ' + next.slice(1, 4).map(p => p.id).join(', '));
  console.log(`then: node scripts/start.mjs css --page ${plan.kind} --palette ${to.id} --type ${plan.type} --history ${histFile} (the :root block for the page; the gate reads plan.json, so the swapped palette passes)`);
  console.log(`  plan line 2: "palette ${to.id}" and the one sentence on why it fits, plus why the first clashed${why ? ' (' + why + ')' : ''}`);
} else {
  console.log('usage: node scripts/start.mjs plan --page <kind> [--sections N] [--carry words,list,photos,steps,figures] [--action booking|order|trial|visit|contact|link] [--booking stay|table|class] [--last-section form] | deal --page <kind> | css --page <kind> (--palette <id> | --brand <hex>) --type <id> [--radius soft] | brand --page <kind> --bg .. --ink .. --accent .. --type <id> | types --page <kind>\n  kind: ' + PAGES.join(' | '));
}

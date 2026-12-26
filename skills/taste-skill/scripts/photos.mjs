#!/usr/bin/env node
/*
  taste-skill photos.mjs - vetted photographs for place pages (assets/photos/photos.json).

    node <skill>/scripts/photos.mjs list                          the trades, with how many photographs each holds
    node <skill>/scripts/photos.mjs list --trade hotel            every photograph a trade may be dealt
    node <skill>/scripts/photos.mjs list --places                 the place names the library knows, for --place
    node <skill>/scripts/photos.mjs pick --trade cafe --sections hero,bar,roastery,coffee,visit --seed s1 --history .taste-skill/history.json
                                    [--count 6] [--tone light|dark] [--place "Westfjords, Iceland"] [--setting coast,mountain]
                                    [--pictures 12] [--brief BRIEF.md] [--draft-lead | --no-client-photos] [--own-land] [--shop] [--mono] [--commons-only] [--json]
                                    [--band low,warm | day,neutral]   (the plan's one light: frames outside it are left out)
    node <skill>/scripts/photos.mjs pick --product-without-photos   a physical product with no photographs: no library frame; prints the picture ladder
    node <skill>/scripts/photos.mjs search "yoga studio interior" [--trade wellness] [--count 12] [--min 1600] [--orientation landscape|portrait] [--out .]
    node <skill>/scripts/photos.mjs search --file "File:Example.jpg" [--out .]   check a public Commons JPEG title directly
    node <skill>/scripts/photos.mjs search --series "Category:Public place" [--count 6] [--out .]   one named credit and date, up to 50 files checked
    node <skill>/scripts/photos.mjs search --trade hotel          a live search of Wikimedia Commons (CC0 and public-domain JPEGs only), by
                                                                  the trade's own search words when no words are given; writes .taste-skill/found.json
    node <skill>/scripts/photos.mjs pair "Toppila brewery Oulu" [--out .]   a before-after's pair: searches Commons for the building (as
                                                                  search does) and names two frames of it, one source, one landmark
                                                                  name, one orientation; says when it finds none (the move then
                                                                  takes its type form: clean-11a item 3). With no words it reads found.json
    node <skill>/scripts/photos.mjs fetch 326,m61713103,f12345 --out <site folder> [--hero 326] [--big id] [--lqip] [--dir assets/img] [--no-grade]
    node <skill>/scripts/photos.mjs grade --out <site folder> [--band day,warm] [--dir assets/img] [file ...] [--undo]
                                    every photograph of the folder into the plan's one light (fetch runs it on what it writes)
    node <skill>/scripts/photos.mjs credits --out <site folder> [--adapted c141] [--write] [--text]    the ONE footer line and the credits list for the photographs the pages use
    node <skill>/scripts/photos.mjs measure [--write]               (the library's upkeep) each frame on disk's grade and light: its warmth, luminance,
                                                                  mean L* and b*, near-white and near-black shares, read from its pixels with ffmpeg;
                                                                  --write keeps them in photos.json for pick and its --band

  pick deals library frames as DETAIL slots: hands, tools, materials, process (the oven, the roasting drum, a hammer,
  stems, a bag of beans), never a hero, a room, a shopfront, a product or a person (PH-02), and at most 1 in 3 of the
  page's pictures: --pictures N says how many pictures the page carries in all (12 if not said), so N/3 frames at most
  are dealt and the rest of the sections come back empty for the client's own photographs. --sections names the page's
  sections in order (bar, roastery, coffee, rooms, breakfast, oven...); each gets a detail of its subject or nothing:
  never a mood picture in its place. Hero, menu, visit, contact, booking and closing sections are dealt nothing, and
  so are land, sky and street. Only photographs rated 7 or more, with no whole figure, animal, vehicle, landmark or
  mood frame (curtain, sky, fog, aurora, waterfall), are dealt; a lead is rated 8 or more and never soft, and every
  frame says whether it may close the page (close: yes). No subject more than twice on a page (the frames already
  fetched into it count), and the frames keep near the first one's measured warmth (one grade). --band names the plan's one
  light (the photos line: low light or daylight, warm or neutral; lib/photo-band.mjs): a frame outside it is left out (a
  cut-out on studio white beside dim evening rooms, a dark room on a daylight page), and fetch says when a search result
  falls outside the band of the plan beside --out (plan.json grade). With a history file it
  never repeats a frame dealt before. Two explicit exceptions, both for a draft, both listed in the report as stand-ins:
    --draft-lead  a hero frame may be dealt (the client has no hero photograph yet); Recipe 3, nothing on it. This is the DRAFT
                  path for a brief that supplies no photograph files (a cafe, a guesthouse): the 1-in-3 cap and the one frame per
                  section lift, so it deals the lead plus N frames (pick --draft-lead --pictures 8 --sections hero,bar,coffee,...:
                  each picture section gets one, then a second and third in turn, never the same motif twice) for a whole page
                  that leads with photographs (under 8 frames, every word repeated, it is the short page); it prints every frame as a STAND-IN for the build report;
                  nothing on the page says so (no captions). A place whose lead is land (a guesthouse) is dealt a landscape lead
                  when the --brief or --place names its region (a lead needs no --own-land); with no region, its frames still come and the hero is the statement. --no-client-photos is the same flag.
    --own-land    the brief says the client IS that landscape (a tour, a lodge on its own land): with --place, frames
                  of that place (landscape, road) are dealt. --place names the place as the library names it
                  ("Westfjords, Iceland", "Iceland; Faroe Islands"; list --places): a frame is dealt when its source
                  names the client's place exactly or a place inside it; a broader tag (Iceland for Reykjavik) is not.
                  --setting (coast, mountain, lake...) only narrows frames with no named place.
  A physical product uses the client's picture; without one, its UI, output and facts (a drawing only on a drawn page).
  A stand-in may show the actual material or process. Use --shop for a shop that fixes many makes.
  search asks Wikimedia Commons for JPEGs under CC0 or in the public domain (never CC BY or CC BY-SA), at least --min pixels wide
  (1600), and keeps them in .taste-skill/found.json under --out, so fetch and credits treat them as library frames. With
  no words it runs the trade's own search words (TERMS below: yoga and studio interiors, bike workshop benches and whole
  bikes, hotel buildings and rooms, weddings, a game's setting...). Every result is a candidate: look at it full size.
  A search for a project the brief names in its list (plan.json brief: a library, a kindergarten, a brewery turned
  music school; or any words with --whole) looks for all of it ("music school building") and leaves out a file whose
  title names only a part or a material (a wall, bricks, a window, a texture); words that name only a material while the
  brief names projects are told to search each project whole (clean-10b item 6, r26 Feld's "brick wall").
  Recent photographs: pick and fetch keep the frame ids of every build on this machine in one small file, the skill's
  own <skill>/.taste-skill/recent.json (the deal's recent ids live there too: assets/layout/recent.mjs), and pick and
  search put a frame another build used lately behind the fresh ones, so two cafes built in two folders do not show
  the same frames. TASTE_SKILL_RECENT=<file> or --recent <file> names another file; --no-recent leaves it out for one
  run, TASTE_SKILL_RECENT=off for good. Only frame ids and the trade word are written.
  A bakery gets ovens, dough and loaves; a florist the stems and buds; a workshop only the frames of its own craft
  (--trade blacksmith, weaving, letterpress: a smithy is never a weaver's bench; a goldsmith, silversmith or locksmith
  has no trade here). A photograph marked moodOnly (its file names a business, or it is another's named room) is
  never the lead and never dealt to a trade that has the client's own room, counter or product.
  --commons-only: Wikimedia Commons files only (--detail-only is accepted and does nothing: it is the default).
  fetch copies a library file (assets/photos/img: WebP, always a 1200, some also 1600, 1800, 2144 or 2400) or downloads
  JPEGs at 500, 960 and 1280 wide. Use --big id for a full-width section. It also asks for 1920 or the largest
  library frame, subject to the 250 KB cap. Only --hero requests a phone crop and eager loading. Fetch keeps every
  file inside the weight caps (a hero 400 KB, any other 250 KB: a larger one is left out of the srcset; the page's
  images together stay under 2,400 KiB at 1440, the figure perf.mjs FAILs above: fetch prints the estimate), writes
  credits.json and prints the <img> to paste, with data-source="library-057" (a search result: data-source="stand-in")
  and data-subject. Any picture but the hero also gets a 300 and a 600 (made with ffmpeg from the 1200) and
  sizes="auto, ...": its own box picks the file (system.js sets that width before it turns a lazy picture eager), so a
  card row or a thumbnail strip passes perf.mjs's oversized check without re-encoding. A --hero also gets a
  780x975 (4:5) crop for the phone (a <picture>, needs ffmpeg) and sizes="100vw"; without ffmpeg its phone sizes term
  covers a 4:5 box instead. Either way it carries data-phone-fill, so a place hero's photograph may grow on a phone into
  what its words leave (assets/layout/layout.css). With the plan beside --out (.taste-skill/plan.json) the hero carries
  class="hero__bg" where the dealt hero's photograph fills it, and data-op-picture where the plan deals an opening that
  moves it (openings.js moves a <picture> by its img). The hero's 2x at 1440 (2880 wide) is not
  in the library. Node 22+, no packages (ffmpeg only for the crops, WebP and the grade).
  grade (clean-8b; fetch runs it by default on the folder it writes, --no-grade leaves the files as they come) brings every
  photograph of the folder into the plan's one light (plan.json grade beside --out, or --band; lib/photo-grade.mjs),
  solved as one set: white balance toward the band's warmth, a frame far more colourful than the set calmed toward it,
  the tone toward its light, one soft shoulder on the highlights; a correction, never a look laid over them. Every
  width and the phone crop of a photograph get the same correction. The originals stay in <dir>/original (with
  grade.json; a second grade starts from them; --undo puts them back). The photographs are the ones credits.json lists
  (fetch's) and the files named after it (the client's own: photos.mjs grade --out . assets/img/room-1200.jpg). It
  prints each photograph's L* and b* before and after, and the ones still outside the band (the gate FAILs them:
  photo-band); a frame the grade cannot bring in (a dim room on a daylight page, a cut-out on studio white beside
  low-light photographs) is swapped or cut out onto the page ground.
  credits prints TWO things: the ONE footer line ("Photographs via Unsplash and Wikimedia Commons", a link to credits.html) and the
  credits list block (photographers, licences (the Public Domain Mark's own page for a public-domain file) and source pages),
  which belongs on its own page: --write makes credits.html in the site's legal-page shell. Never one link per photograph in the
  footer (a credit wall; consistency.mjs FAILs more than one line of credits there, also inside a closed <details>).
  A place page leads with a photograph whenever any frame fits (no --draft-lead needed). --brief BRIEF.md (text or a file; the
  --trade words count too) names the client's region: a guesthouse "in the Westfjords of Iceland" is dealt a landscape lead, and
  land frames, whose source names that region (Westfjords, not Iceland alone), without --own-land. --place does the same; a region
  the library holds nothing of (the Lake District) deals no land, never another place's.
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import { imageSize } from './image-size.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { request } from './lib/net.mjs';
import { categoryName, sameFile, captured, oneSeries } from './lib/photo-series.mjs';
import { MUSEUM_WORDS as SHARED_MUSEUM } from './lib/photo-subject.mjs';
import { ffmpeg, hasFfmpeg } from './lib/proc.mjs';
import { lightOf, outOfBand, parseBand, bandWords, bandArg, coldOdd } from './lib/photo-band.mjs';
import { gradeSet, gradePixels, isIdentity } from './lib/photo-grade.mjs';
import { namedItems, itemsIn } from './lib/named-items.mjs';
import { writeFile, writeJson, copyFile, moveFile, ensureDir, makeTempDir } from './lib/files.mjs';
import { recentPath } from '../assets/layout/recent.mjs';
import { BLEED_HEROES } from './openings.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// a path printed in a command: absolute, forward slashes, quoted when it holds a space (the same in Git Bash, PowerShell and cmd)
const slash = (p) => path.resolve(p).replace(/\\/g, '/');
const cmdPath = (p) => (/\s/.test(slash(p)) ? '"' + slash(p) + '"' : slash(p));
const LIB_FILE = path.join(HERE, '..', 'assets', 'photos', 'photos.json');
const UA = 'taste-skill-photos/1.0 (+https://github.com/Leonxlnx/taste-skill)';
const lib = JSON.parse(fs.readFileSync(LIB_FILE, 'utf8'));
const byId = new Map(lib.photos.map((p) => [p.id, p]));

const argv = process.argv.slice(2);
const cmd = argv[0];
const FLAGS = ['shop', 'mono', 'json', 'product-without-photos', 'detail-only', 'draft-lead', 'no-client-photos', 'own-land', 'commons-only', 'lqip', 'text', 'places', 'write', 'no-recent', 'no-grade', 'undo', 'whole'];
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : (!FLAGS.includes(k) && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const positional = () => { const out = []; for (let i = 1; i < argv.length; i++) { if (argv[i].startsWith('--')) { if (argv[i + 1] && !argv[i + 1].startsWith('--') && !FLAGS.includes(argv[i].slice(2))) i++; continue; } out.push(argv[i]); } return out; };
const die = (m) => { console.error('photos: ' + m); process.exit(1); };

// ------------------------------------------------------------------ a physical product without photographs
const PRODUCT = "Show the client's own picture first. Without one, show what it does: its UI or output built in HTML and its facts as type; a stand-in photograph may show a matching material, setting or process. A drawn product belongs to a drawn page only (an illustrated brand: subskills/illustrate/SKILL.md), never in a photograph's place (house rule 6). Never show another maker's product as this one. List the product views the client should supply.";
function refuse(trade, why) {
  if (opt('json')) console.log(JSON.stringify({ trade: trade || null, refused: true, why, ids: [], photos: [], next: PRODUCT, search: [] }, null, 1));
  else console.log(PRODUCT);
  process.exit(0);
}

// ------------------------------------------------------------------ recent photographs, across builds
// the frames every build that shares one file was dealt or fetched (shared with start.mjs, which keeps its palettes
// there): a page in a new folder starts with an empty --history, so without it two builds of one trade show the same
// frames. On by default in the skill's own state folder (recent.mjs recentPath: --recent <file>, TASTE_SKILL_RECENT,
// else <skill>/.taste-skill/recent.json; off with --no-recent or TASTE_SKILL_RECENT=off)
const RECENT_FILE = recentPath();
function readRecent() {
  if (!RECENT_FILE || opt('no-recent')) return null;
  try { const r = JSON.parse(fs.readFileSync(RECENT_FILE, 'utf8')); return r && typeof r === 'object' && !Array.isArray(r) ? r : {}; } catch { return {}; }
}
function writeRecent(r) {
  if (!r) return;
  try { writeJson(RECENT_FILE, r); } catch { /* optional: never stop a deal over it */ }
}
// how lately and how often another build used each frame: the last 6 deals of this trade (the last one counts 6, the
// oldest 1) and the last 60 frames fetched anywhere (1 each); a frame with no score is fresh
function recentIds(r, trade) {
  const m = new Map();
  if (!r) return m;
  const deals = Array.isArray(r.photos) ? r.photos.filter((d) => d && (!trade || d.trade === trade)).slice(-6) : [];
  deals.forEach((d, i) => { for (const id of d.ids || []) m.set(id, (m.get(id) || 0) + i + 1); });
  for (const id of Array.isArray(r.fetched) ? r.fetched.slice(-60) : []) m.set(id, (m.get(id) || 0) + 1);
  return m;
}

// ------------------------------------------------------------------ live search words, for what the library lacks
// (references/photos.md, Live search). A trade word in --trade, or the first rule its word matches
// an interior design studio shows rooms of homes, never an artist's, a brand's or a photographer's studio (2.5.4: Studio
// Vale's searches came back with an IKEA store, a cocktail bar, an apartment hotel and a woman at home)
const INTERIOR = /\binterior(?:s\b| (?:design|architect|decorat|styl))|\bhome styl|\brenovat/i;
const TERMS = [
  [/yoga|pilates|wellness|\bspa\b|sauna|massage|retreat/i, ['yoga studio', 'yoga class', 'pilates studio', 'sauna interior']],
  [/\bgym\b|fitness|climb|boulder|boxing/i, ['climbing gym', 'gym interior', 'dumbbells']],
  [/dent(?:ist|al)|clinic|physio|doctor|medical/i, ['dental clinic', 'dental instruments', 'treatment room']],
  [/pizz|wood-?fired/i, ['wood fired pizza oven', 'pizza dough', 'pizza peel']],
  [/potter|ceramic|clay|stoneware/i, ['pottery wheel', 'pottery studio', 'ceramics workshop', 'stoneware tableware', 'potter hands clay']],
  [INTERIOR, ['living room interior', 'kitchen interior', 'bedroom interior', 'dining room interior']],
  [/studio|atelier/i, ['artist studio', 'design studio', 'photography studio']],
  [/bike|bicycle|cycl/i, ['bicycle workshop', 'bicycle repair stand', 'bicycle mechanic', 'city bicycle', 'cargo bicycle']],
  [/hotel|guest ?house|\binn\b|lodge|b&b|bed and breakfast|hostel|cabin/i, ['hotel facade', 'guesthouse', 'hotel room', 'hotel bedroom', 'inn exterior']],
  [/wedding|bridal|elope/i, ['wedding ceremony', 'wedding table', 'wedding bouquet', 'wedding reception', 'wedding rings']],
  [/restaurant|bistro|brasserie|trattoria|kitchen|chef/i, ['restaurant kitchen', 'restaurant interior', 'chef plating']],
  [/workshop|smith|forge|joiner|carpent|wood ?work|letterpress|weav/i, ['woodworking workshop', 'blacksmith forge', 'workshop tools']],
  [/salon|barber|hair/i, ['barber shop', 'hair salon']],
  [/bak(?:e|er|ery)|bread|patisserie/i, ['bakery bread', 'bakery counter', 'baker dough', 'bread oven']],
  [/caf[eé]|coffee|espresso|roast/i, ['coffee shop interior', 'espresso machine', 'coffee roaster', 'cafe interior']],
  [/florist|flower|bouquet/i, ['florist shop', 'flower bouquet', 'flower market']],
];
export const termsFor = (word) => { const hit = TERMS.find(([re]) => re.test(String(word || ''))); return hit ? hit[1] : []; };

// a brief's word for its trade
// no trade: a business whose subject the library cannot show without passing another's work as its own
// (6 Dec 2026: a barbershop, a hair or nail salon, a gym, a clinic or dental practice and a pizzeria have trades of their own now)
const NONE = /ceramic|potter|restaurant|bistro|brasserie|trattoria|sushi|patisserie|jewel|(?:gold|silver|lock|word|copper|tin|white|gun)smith|tattoo|tailor|gallery|museum|\bvet\b/i;
// a pizzeria or a wood-fired kitchen is its own trade even where the brief calls it a restaurant
const PIZZA = /pizz|wood[- ]?fired/i;
// a thing that is made and sold: its own photographs or its object, never stock (a shop, rental or repair of every make is a place)
const OBJECT = /maker|manufactur|device|hardware|gadget|furniture|appliance|scooter|e-?bike|skateboard|sneaker|shoe|boots?\b|backpack|\bbags?\b|luggage|chair|sofa|\btables?\b|lamp|lighting|headphone|speaker|watch|eyewear|glasses|bottle|apparel|clothing|garment|cosmetic|skincare|candle|\btoys?\b|instrument|guitar|camera|drone|kettle|knife|knives|cookware|tableware|\bmugs?\b|helmet|snowboard|surfboard|\bkit\b/i;
const PLACE_WORD = /shop|store|rental|hire|repair|boutique/i;
const ALIAS = [
  [PIZZA, 'pizza'], [/barber|men'?s grooming|beard|\bshave\b/i, 'barber'],
  [/hair ?(?:dress|salon|stylist|studio)|hairdress|\bsalon\b|beauty (?:salon|parlou?r|studio)|\bnails?\b|manicur|pedicur|\blash/i, 'salon'],
  [/dent(?:ist|al)|orthodont|clinic|physio|osteopath|chiropract|doctor|\bgp\b|medical (?:practice|centre|center)|surgery/i, 'clinic'],
  [/\bgym\b|fitness|crossfit|climbing (?:gym|hall|wall|cent)|boulder|boxing|martial art|dojo|personal train/i, 'gym'],
  [INTERIOR, 'interior'], [/logistic|freight|shipping|haulage|\bport\b|container|cargo terminal/i, 'logistics'],
  [/bakery|bakehouse|boulangerie|\bbaker\b|sourdough|\bbread\b/i, 'bakery'], [/florist|flower ?(?:shop|stall)|bouquet/i, 'florist'],
  [/caf[eé]|coffee|espresso|roast/i, 'cafe'], [/guest ?house|hotel|inn\b|lodge|hostel|cabin|b&b|bed and breakfast|holiday (?:home|rooms?)|stay/i, 'hotel'],
  [/bike|bicycle|cycl/i, 'bike'], [/\bblacksmith|\bsmith(?:y|ing|s)?\b|forge|farrier|joiner|carpent|wood ?work|cabinet ?maker|weav|\bloom\b|letterpress|printing press|luthier|\bsew|seamstress|dressmak|embroider|quilt|leather ?work|saddler|workshop/i, 'workshop'], [/\bspa\b|sauna|bath ?house|hammam|thermal bath|banya|onsen|yoga|pilates|wellness|massage|retreat/i, 'wellness'], [/\bdeli\b|farm ?shop|food|grocer|market/i, 'food'], [/studio|agency|architect|design/i, 'studio'],
  [/office|cowork|firm|practice|consult/i, 'office'], [/book|publish|\bstationer|\bwrit(?:er|ing)\b|bindery|binderies/i, 'books'], [/shop|store|boutique|gift|homeware/i, 'shop'],
  [/tour|guide|outdoor|hike|camp|travel/i, 'outdoors'],
  [/farm|garden|nursery|grow/i, 'farm'], [/wine|vineyard|winery/i, 'wine'], [/bar\b|taproom|brew|pub|cocktail/i, 'bar'],
];
const NO_TRADE = (word) => `no trade for "${word}": the library holds ${Object.keys(lib.trades).join(', ')}, and none shows this business without passing another's work, room or goods as its own. Use the client's own photographs; until they exist, stand-ins from a live search (photos.mjs search${termsFor(word).length ? ` --trade "${word}"` : ' "<its subject>"'}), each listed in the report, else type and its real UI. A physical product: pick --product-without-photos (its UI, output and facts).`;
function tradeOf(word) {
  if (!word || word === true) die('name a trade: --trade ' + Object.keys(lib.trades).join('|') + ' (a physical product without photographs: --product-without-photos)');
  if (lib.trades[word]) return word;
  if (NONE.test(word) && !PIZZA.test(word)) die(NO_TRADE(word));
  if (OBJECT.test(word) && !PLACE_WORD.test(word)) return '__product';
  const hit = ALIAS.find(([re]) => re.test(word));
  if (hit) return hit[1];
  // a brand, a company or a label with no place word sells a thing
  if (/brand|company|label|startup|\bco\b|goods|product/i.test(word)) return '__product';
  die(NO_TRADE(word));
}

const norm = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const NORTH = /iceland|norw|fjord|faroe|lofoten|svalbard|greenland|lapland|arctic|nordic|scandinav|finland|sweden|shetland|orkney|hebrides|alaska|yukon/;
// trades whose pages have slots for the client's own rooms, products or dishes: a mood-only picture never goes there
const SLOTTED = new Set(['cafe', 'hotel', 'bike', 'food', 'shop', 'farm', 'wine', 'bar', 'bakery', 'florist', 'workshop', 'barber', 'salon', 'gym', 'clinic', 'pizza']);
// the craft a workshop brief names: a smith's page is only ever dealt a smithy, a weaver's a loom
const CRAFTS = [['smith', /\bblacksmith|\bsmith(?:y|ing|s)?\b|forge|farrier|metal ?work|iron ?work/i], ['weaving', /weav|\bloom\b|textile|tapestry|yarn/i], ['printing', /letterpress|printing press|printer|type ?setting|typograph/i],
  ['wood', /wood|joiner|carpent|cabinet|timber/i], ['instrument', /luthier|violin|guitar maker|lutherie/i], ['bookbinding', /bookbind|bindery|binderies/i],
  ['sewing', /\bsew|seamstress|dressmak|alteration|embroider|quilt|haberdash/i], ['leather', /leather|saddler|tanner/i],
  // a clinic's speciality: a dentist is never dealt massage hands, a physiotherapist never a dental tray; a plain clinic gets both
  ['dental', /dent(?:ist|al)|orthodont|teeth|tooth/i], ['massage', /physio|massage|osteopath|chiropract|therap|shiatsu/i],
  // a sauna's benches and stove go to a spa, a sauna or a bath house, never to a yoga studio
  ['sauna', /sauna|bath ?house|banya|hammam|\bspa\b|steam|thermal|onsen/i],
  // a yoga room goes to a yoga or pilates studio, never to a sauna
  ['yoga', /yoga|pilates/i]];
const craftOf = (word) => CRAFTS.filter(([, re]) => re.test(String(word))).map(([c]) => c);
// a frame tagged with a craft is another business's work unless the brief names that craft: a bookbinder's hands go to a bindery only, a smith's to a smithy only
const craftFits = (p, trade, names) => trade === 'workshop' ? names.includes(p.craft)
  : trade === 'clinic' ? (!names.length || !p.craft || names.includes(p.craft))
  : (!p.craft || names.includes(p.craft) || (trade === 'wellness' && p.craft === 'massage'));
// a library frame shows a detail or a process, never a lead, a place, a street, a room or a whole product (references/photos.md, --detail-only)
// (desk: a pencil on a notebook, a binding, card and paper close up; breakfast: bread and butter, a jug and a bowl, a hotel's only)
const DETAIL_SUBJECTS = new Set(['hands', 'detail', 'part', 'load', 'oven', 'dough', 'roast', 'bar', 'plant', 'texture', 'food', 'desk', 'breakfast', 'port']);
// a whole room (a living room, a guest room, a cafe, a bar, a meeting room: the stock-2026-12 sets) is an interior studio's subject; any other
// trade is dealt one only in a draft (--draft-lead), as a stand-in the report lists, never as the client's own room
const roomOK = (p, trade, draft) => p.subject === 'room' && (trade === 'interior' || !!draft);
// a drink on a table (a glass of wine, a cup) is the menu's picture: a draft deals it into a drinks or wine section, a finished page keeps the menu in type
// loaves on a shelf are a bakery's product (a pizza on the peel a pizzeria's), not a detail of its making (a draft stands them in, listed in the report): the oven and the dough are; a plate of breakfast is a guesthouse's, never a deli's menu
const isDetailIn = (p, trade, draft) => roomOK(p, trade, draft) || (!!draft && p.subject === 'drink') || (DETAIL_SUBJECTS.has(p.subject) && !((trade === 'bakery' || trade === 'pizza') && p.subject === 'food' && !draft) && !(p.subject === 'breakfast' && trade !== 'hotel'));
const PD = (p) => /public domain/i.test(p.licence || '');

// a Commons file whose author field is empty, "Unknown", or a link to a category ("Category:Government of ...") has no
// author to name: it is credited as an unknown author on Wikimedia Commons, never by the category's name
const UNKNOWN_BY = 'unknown author, Wikimedia Commons';
const noAuthor = (by) => !String(by || '').trim() || /^\s*(category|user talk|template)\s*:/i.test(by) || /^\s*unknown(\s+author)?\b/i.test(by) || /^\s*(anonymous|anonyme?|n\/a)\s*$/i.test(by);
const commonsBy = (by) => (noAuthor(by) ? UNKNOWN_BY : String(by).trim());
function credit(p) {
  return p.source === 'commons' ? `Photo by ${commonsBy(p.by)}, ${p.licence}, via Wikimedia Commons (${p.page})` : `Photo by ${p.by} on Unsplash (${p.page})`;
}
const PLACE = {
  lead: 'hero: full-bleed, or the large first picture beside the headline, plain (no print, grade or reveal over it); text only on its calm side',
  bar: 'the bar or the making: beside what is made there and when; a tall one beside the menu',
  roast: 'the roastery or the beans: beside the roast days, origins or bag prices',
  drink: 'the menu or the visit: beside the list or the address it shows, never one per menu line',
  breakfast: 'breakfast: beside its hours and what is served; never captioned as a named dish',
  food: 'beside the produce or supplier it stands for; a dish on the menu stays type or the client\'s own photograph',
  hands: 'the making: beside how it is made, or a half-width picture in a split',
  detail: 'a detail of the material or furnishing, beside a whole view of the room',
  desk: 'beside the line about the work it shows',
  street: 'a band or the visit section: the town and the weather, never captioned as the client\'s street',
  road: 'a full-width band, or the getting-there section',
  landscape: 'a full-width band, or the place section beside its facts (distance, season)',
  sky: 'a quiet band or the closing call to action; text may sit on its calm side',
  building: 'a split beside the text, or a full-width band',
  texture: 'a quiet ground for a card or band; no other effect on top',
  plant: 'a split or a detail in a row',
  bike: 'the shop\'s range or service: a bicycle of another make, never the client\'s own model',
  part: 'the workshop or service row: beside the repair it shows',
  load: 'beside what the bike carries',
  oven: 'the process of baking: beside the bake times or the bread it makes; another oven, never called the client\'s own',
  dough: 'the making: beside how the dough is made and rested; never called the client\'s own bake room',
};
// a place hero follows its dealt form (one option is a full-bleed
// top photograph with nothing on it, the words under it on the ground), a closing is the 1:1 shopfront without words, a menu is plain text
const PLACE_PAGE = {
  lead: 'stand-in for the hero only (a place page, or --draft-lead): follow the dealt hero and keep text on its own ground or on a calm, contrast-checked crop, replaced by the client\'s own before the page ships',
  road: 'stand-in for the client\'s own land photograph (the brief\'s region, or --own-land): in its place section beside the facts (distance, season), never a band',
  landscape: 'stand-in for the client\'s own land photograph (the brief\'s region, or --own-land): in its place section beside the facts (distance, season), never a band',
  sky: 'never dealt to a place page',
  building: 'beside the text in the place section, one picture; never a band',
  street: 'never dealt to a place page: the street is the client\'s own photograph',
  drink: 'beside the menu, which is plain text on the page: one 4:5 picture of the kind, never one per line, never a tab',
  hands: 'the making: beside how it is made, text left and the picture right',
  desk: 'beside the line about the work it shows',
  texture: 'a quiet detail in a row or beside a card; never a band or a ground for words',
};
// where the words go, from the photograph's calm side (product, service and software pages only): photo-band sets them lower
// left (or centre left with --left), so a photograph calm only at the top or right takes its words beside it or above it, never over it
const WORDS = {
  bottom: 'over it, lower left: photo-band (or hero-photo)',
  left: 'over it, centre left: photo-band photo-band--left',
  all: 'over it: photo-band, --light for a bright photograph',
  top: 'above it on the page ground (hero-editorial, a heading over a wide frame) or beside it in a split; never over it in a photo-band',
  right: 'beside it in a split, the photograph on the right; never over it',
  'top right': 'above it on the page ground or beside it in a split; never over it',
  centre: 'beside it in a split; never over it',
  none: 'beside it in a split or a frame of its own; never over it',
};
// a section's words -> the subjects that show it, best first (the first rule whose subjects the trade holds wins);
// the third item prefers photographs whose description matches it; a string instead of subjects: the section is
// dealt nothing, and why
const SECTIONS = [
  [/^(hero|lead|top|intro|header|first)$/, 'lead'],
  [/\bports?\b|terminal|containers?|freight|logistic|shipping|harbou?r|quay|cranes?/, ['port']],
  [/menu|prices?|pastr|cake|dish|lunch|dinner/, 'a menu is the list in type (or the client\'s own photograph of its dishes)'],
  [/\bclos(?:e|ing)\b|\bcta\b|\bbook(?:ing|ings)?\b|reserv|contact|newsletter|signup|footer|\bend\b/, 'a closing, contact or booking section is the client\'s own: its shopfront or room from the door, never a library frame, sky or land'],
  [/visit|terrace|\bfind\b|hours|location|address|street|town|\bmap\b|direction/, 'the visit is the client\'s own shopfront and street: the library holds other towns\' streets, so it is dealt nothing'],
  [/dough|prov(?:e|ing)|\brise|rising|flour|stretch/, ['dough', 'oven']],
  // a pizza on the peel stands in only in a draft (a finished page keeps its menu in type); the fire and the wood are the oven's details
  [/pizzas?\b|peel/, ['food', 'oven'], /peel|pizza/i],
  [/firewood|\blogs?\b|embers?/, ['detail', 'oven'], /fire|flame|wood|log|ember/i],
  [/oven|bak(?:e|ing|ery)|fire|wood-?fired/, ['oven', 'food', 'dough']],
  [/bread|loaf|loaves|shelf|shelves/, ['food', 'oven', 'dough']],
  // a barbershop or salon, a spa, a gym, a clinic (stock-2026-12, 6 Dec): the work close, the room only in a draft
  [/\bnails?\b|manicur|pedicur/, ['hands', 'detail'], /nail/i],
  [/\bcuts?\b|fades?\b|trim|shav|beard|razor|clipper|groom|barber|\bhair|salon/, ['hands', 'detail'], /hair|beard|clipper|scissors|comb/i],
  [/sauna|steam|\bpools?\b|bath ?house|plunge|soak|towels?|\bspa\b|thermal|hammam/, ['room', 'detail', 'texture'], /sauna|towel|bench|stove|stone|bucket|tile|bath/i],
  [/climb|boulder|\bholds?\b|\brope/, ['room', 'detail', 'hands'], /climb|hold|wall|rope|boulder/i],
  [/\bgym\b|train|weights?|lift|equipment/, ['room', 'detail', 'hands'], /dumbbell|medicine|weight|training hall/i],
  [/treat|massage|dental|dentist|teeth|clinic|physio|therap|surgery|check-?up|instrument/, ['room', 'hands', 'detail']],
  [/workshop|forge|smith|bench|craft|tools?|materials?|loom|weav|letterpress|joiner|carpent/, ['hands', 'detail']],
  [/bouquet|arrang|stems?|wrap|bucket|buds?|bloom/, ['hands', 'plant']],
  [/roast|bean|green|origin|sourc|bags?$|retail|subscri|wholesale|^shop$/, ['roast']],
  [/^bar$|\bbar\b|counter|espresso|barista|machine|team|staff|people|service/, ['bar', 'hands']],
  [/\bhands?\b|writing|notebook|paper|pencil|binding|stationery|journal/, ['hands', 'desk', 'detail']],
  [/brew|pour|filter|making|craft|how|process/, ['hands', 'bar']],
  [/coffee|drink|cup|order|wine|cocktail|glass|beer/, ['drink', 'bar', 'roast']],
  [/breakfast|morning|kitchen|dining|eat|food|meal/, ['breakfast', 'food']],
  // a room frame only where one may be dealt (an interior studio, or a draft); else the next rule says why nothing is
  [/room|bed|stay|sleep|suite|living|kitchen|interior|home|apartment|house|lounge|projects?|portfolio/, ['room']],
  [/room|bed|stay|sleep|suite|cabin|house|apartment/, "show the whole room or building with the client's picture or a verified whole-room search result. A detail goes beside a whole view"],
  [/area|around|landscape|place|walk|hike|nature|view|surround|getting|journey|arriv|season|weather|coast|fjord|mountain|lake|land/, ['landscape', 'road']],
  [/workshop|repair|parts?|servic/, ['part']],
  [/load|carry|cargo|basket|deliver/, ['load']],
  [/range|bikes?|fleet|rental|models?/, ['bike']],
  [/studio|work|desk|office|projects?/, ['desk', 'building', 'detail', 'texture']],
  [/detail|texture|surface|linen|fabric|material/, ['detail', 'texture', 'desk']],
  [/produce|garden|field|harvest|grow|flowers?/, ['food', 'plant', 'landscape']],
];
// a mood-only photograph (its file names a business, or it is another's identifiable room) goes only into a section asking for mood
const MOOD_SECTION = /mood|atmos|ambien|interior|inside/;
SECTIONS.push([MOOD_SECTION, ['detail', 'texture', 'building'], undefined, true]);

// ------------------------------------------------------------------ seeded random
function rngFrom(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ------------------------------------------------------------------ history
function readHistory(file) {
  if (!file || file === true) return { data: {}, deals: [] };
  let data = {};
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* new file */ }
  if (Array.isArray(data) || typeof data !== 'object' || !data) die(`${file} is not a history object`);
  return { data, deals: Array.isArray(data.photos) ? data.photos : [] };
}
function writeHistory(file, hist, deal) {
  if (!file || file === true) return;
  hist.data.photos = [...hist.deals, deal].slice(-40);
  // the file is shared with start.mjs, which reads palettes and types without a default
  for (const k of ['palettes', 'types']) if (!Array.isArray(hist.data[k])) hist.data[k] = [];
  writeJson(file, hist.data);
}

// ------------------------------------------------------------------ pick
// round 13 (7 Dec): snapshots opened and closed pages (a parked car, garden chairs, a flat grey sky), one page showed six
// glasses of wine, and a blue-sky frame sat on a clay palette. So: the hero and the close take a frame rated LEAD_MIN or
// more and never one marked soft; no subject more than SUBJECT_MAX times on a page (the frames already fetched into the
// page's folder count); and the frames of one page keep within GRADE_SPAN of the first one's warmth where the library allows
const LEAD_MIN = 8, SUBJECT_MAX = 2, GRADE_SPAN = 0.08;
// a frame's own words: its alt, motif, subject, craft and tags (photos.json "tags": the state a picture shows that its
// alt does not say, as antique, dried, fresh, modern, handmade)
export const frameWords = (p) => norm([p.alt, p.motif, p.subject, p.craft, ...(p.tags || [])].filter(Boolean).join(' ')).replace(/-/g, ' ');
// pairs a brief and a frame cannot both hold: the brief names one side (and not the other), the frame the other side
export const CONTRARY = [
  ['fresh', /\bfresh(?:ly)?\b|\bhand ?(?:rolled|cut|made pasta)\b/, 'dried', /\bdried\b|\bdry (?:pasta|goods)\b|\btinned\b|\bcanned\b|\bpackaged\b/],
  ['modern', /\bmodern\b|\bcontemporary\b|\bminimal(?:ist)?\b|\bnew\b/, 'antique', /\bantique\b|\bvintage\b|\bancient\b|\bhistoric(?:al)?\b|\bmuseum\b|\bmedieval\b|\bcentury\b|\bretro\b|\bdynasty\b/],
  ['handmade', /\bhand ?(?:made|thrown|crafted|built|formed)\b|\bthrown on the wheel\b|\bsmall batch(?:es)?\b/, 'factory', /\bfactory\b|\bmass produced\b|\bmachine made\b|\bproduction line\b|\bindustrial(?:ly)? made\b/],
];
export function contradicts(brief, words) {
  const b = norm(brief).replace(/-/g, ' ');
  for (const [, one, , other] of CONTRARY) {
    if (one.test(b) && !other.test(b) && other.test(words)) return true;
    if (other.test(b) && !one.test(b) && one.test(words)) return true;
  }
  return false;
}
// the brief's nouns and adjectives a frame may share (four letters or more, no function words, a plural's s off)
const STOP = new Set('about after also and are because been before being both but can could each every from have here into its just like made make more most much must need only other our over same should some such than that their them then there these they this those through under very want were what when where which while will with without would your page site website should customers people client brief'.split(' '));
export const subjectWords = (text) => [...new Set(norm(text).replace(/-/g, ' ').split(/[^a-z]+/).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.replace(/(?<=[^s])s$/, '')))];
export const closeOK = (p) => !!p && p.quality >= LEAD_MIN && !p.soft && !p.weak;
// the page's frames so far: the library ids in credits.json in its picture folder (photos.mjs fetch writes it there)
function pageFrames(root, dir) {
  try {
    const c = JSON.parse(fs.readFileSync(path.join(root, dir, 'credits.json'), 'utf8'));
    return (Array.isArray(c.photos) ? c.photos : []).map((x) => byId.get(String(x.id))).filter(Boolean);
  } catch { return []; }
}
function pick() {
  if (opt('product-without-photos')) refuse(opt('trade') === true ? '' : opt('trade'), 'a physical product without photographs');
  const word = opt('trade');
  const trade = tradeOf(word);
  // a word that names a shop, rental or repair of every make (bike shop, e-bike rental) is --shop
  const shop = !!opt('shop') || (typeof word === 'string' && trade !== '__product' && PLACE_WORD.test(word)), mono = !!opt('mono');
  if (trade === '__product' && !shop) refuse(word, `"${word}" is a product`);
  if (trade === '__product') die('--shop needs the shop\'s trade, e.g. --trade bike --shop');
  const T = lib.trades[trade];
  if (T.shopOnly && !shop) refuse(typeof word === 'string' ? word : trade, `the ${trade} trade holds photographs only for a shop, workshop or rental of every make (--shop); a maker of its own ${trade} is a product without photographs`);
  const sectionsArg = opt('sections');
  const sections = sectionsArg && sectionsArg !== true ? String(sectionsArg).split(/[\s,]+/).filter(Boolean) : [];
  // PH-02: library frames are at most 1 in 3 of the page's pictures (--pictures is the page's whole count, 12 when not said)
  const pictures = Math.max(3, Math.min(60, parseInt(opt('pictures', 12), 10) || 12));
  // a draft (--draft-lead, or --no-client-photos: the brief supplies no photograph files) lifts the cap: every non-text section may get a frame
  const draftPath = !!opt('draft-lead') || !!opt('no-client-photos');
  const libCap = draftPath ? pictures : Math.max(1, Math.floor(pictures / 3));
  const countAsked = Math.min(libCap, sections.length || Math.max(1, Math.min(16, parseInt(opt('count', 6), 10) || 6)));
  const count = countAsked;
  const seed = opt('seed') && opt('seed') !== true ? String(opt('seed')) : Math.random().toString(36).slice(2, 8);
  const tone = opt('tone'); if (tone && !['light', 'dark'].includes(tone)) die('--tone light or dark');
  const place = opt('place') && opt('place') !== true ? norm(opt('place')) : '';
  // the client's own places, each by its most exact name: "Lofoten, Norway" is Lofoten; "Iceland; Norway; Faroe Islands" is three
  const explicitHeads = place.split(/[;|]/).map((x) => x.split(',')[0].trim()).filter((w) => w.length > 2);
  // the brief itself (--brief "text" or a file path, and the --trade words) names the client's region: a guesthouse "in the Westfjords of
  // Iceland" has --place "Westfjords" without anyone passing it. Only places the library knows are found, and where the brief names a place
  // and one inside it, the inner one counts (Westfjords, not Iceland); a region the library holds no frame of deals nothing (never another place's)
  const briefArg = opt('brief');
  let briefText = '';
  if (briefArg && briefArg !== true) { try { if (fs.existsSync(briefArg)) briefText = fs.readFileSync(briefArg, 'utf8'); } catch { /* it is text */ } if (!briefText) briefText = String(briefArg); }
  const regionWords = norm([briefText, typeof opt('trade') === 'string' ? opt('trade') : ''].join(' \n '));
  // the brief's own subject (fix-31): a frame that takes the other side of a word the brief uses (fresh pasta, dried in a
  // jar; modern stoneware, antique museum pieces) is never dealt, and the rest rank by the brief's nouns and adjectives
  // they share
  const briefSubject = subjectWords(regionWords);
  const against = (p) => contradicts(regionWords, frameWords(p));
  const fit = (p) => { const w = frameWords(p); return briefSubject.filter((x) => w.includes(x)).length; };
  const briefHeads = (() => {
    if (!regionWords.trim()) return [];
    const found = new Set(), within = new Map();
    for (const q of lib.photos) if (q.where) {
      const w = q.where.map(norm);
      w.forEach((x, i) => {
        if (x.length > 3 && new RegExp('(?<![\\p{L}\\p{N}])' + escRe(x) + '(?![\\p{L}\\p{N}])', 'u').test(regionWords)) found.add(x);
        if (i) { if (!within.has(x)) within.set(x, new Set()); for (const y of w.slice(0, i)) within.get(x).add(y); }
      });
    }
    return [...found].filter((x) => ![...(within.get(x) || [])].some((y) => found.has(y)));
  })();
  const placeHeads = [...new Set([...explicitHeads, ...briefHeads])];
  const craftNames = craftOf(opt('trade'));
  // a place page (a cafe, a guesthouse, a shop: every SLOTTED trade) gets a lead photograph whenever any frame fits; a draft is not required
  const commonsOnly = !!opt('commons-only');
  // a trade that leads with land (a guesthouse, a lodge, a tour) whose brief or --place names its region deals that region's landscapes as its
  // own land without --own-land: only frames whose source names the region (a broader tag, or another place, is never dealt)
  const leadsWithLand = T.lead.some((x) => ['landscape', 'road', 'street', 'sky'].includes(x));
  const ownLandFlag = !!opt('own-land') || (leadsWithLand && placeHeads.length > 0);
  // a trade that leads with land (a lodge, a tour) and names its region leads with that landscape too, as a place page does
  const draftLead = draftPath || SLOTTED.has(trade) || (leadsWithLand && placeHeads.length > 0);
  const TERRAINS = ['coast', 'mountain', 'lake', 'river', 'forest', 'field', 'snow', 'desert'];
  const setting = opt('setting') && opt('setting') !== true ? String(opt('setting')).split(/[\s,]+/).filter(Boolean) : [];
  for (const s of setting) if (!TERRAINS.includes(s)) die(`--setting takes ${TERRAINS.join(', ')}`);
  const histFile = opt('history');
  const hist = readHistory(histFile);
  // the page's own frames so far (fetched into its folder: --out, else the folder that holds .taste-skill/history.json, else here)
  const histDir = typeof histFile === 'string' ? path.dirname(path.resolve(histFile)) : '';
  const root = typeof opt('out') === 'string' ? opt('out') : histDir && path.basename(histDir) === '.taste-skill' ? path.dirname(histDir) : '.';
  const earlier = pageFrames(root, typeof opt('dir') === 'string' ? opt('dir') : 'assets/img');
  const earlierIds = new Set(earlier.map((p) => p.id));
  const mine = hist.deals.filter((d) => d.trade === trade);
  const rnd = rngFrom(`${seed}|${trade}|${mine.length}`);

  const north = NORTH.test(place);
  // whether --place names the place a photograph's source names: its most exact name is the client's place (2), or the client's
  // place is a broader one it lies in (1: --place Iceland, a Westfjords frame). A source that names only a broader place than the
  // client's (a country for a town) is 0, and so is a different place that merely starts with the same letters. Whole names only.
  const named = (p) => {
    if (!p.where || !placeHeads.length) return 0;
    const w = p.where.map(norm);
    if (placeHeads.includes(w[0])) return 2;
    return w.slice(1).some((x) => placeHeads.includes(x)) ? 1 : 0;
  };
  // --setting only narrows frames whose source names no place; a place the source names overrides it
  const fits = (p) => !setting.length || named(p) >= 1 || !p.terrain || p.terrain.every((t) => setting.includes(t));
  const settingNames = (p) => !!(setting.length && p.terrain && p.terrain.length && p.terrain.every((t) => setting.includes(t)));
  // the land around the client (a landscape, road, street or sky) is only ever its own (PH-03, PH-50): never dealt by default;
  // with --own-land (the brief says the client is that landscape) only frames whose source names the --place; never by --setting alone
  const LAND = new Set(['landscape', 'road', 'street', 'sky']);
  // a draft (no client photographs) with --setting naming all of a frame's terrain may stand in land whose source names no place (an alpine
  // valley for a mountain guesthouse): listed in the report as a stand-in, never captioned as the client's place
  const landOK = (p) => LAND.has(p.subject) && ((ownLandFlag && named(p) >= 1) || (draftPath && !p.where && settingNames(p)));
  const isDetail = (p) => isDetailIn(p, trade, draftPath);
  // a frame fills a slot as a detail or, with --own-land, as the client's own land; it leads only with --draft-lead
  const slotOK = (p) => isDetail(p) || landOK(p);
  // a frame the library did not mark as a lead still leads when its source names the client's region (a wide landscape rated 7 or more)
  const leadOK = (p) => draftLead && !p.moodOnly && !p.soft && (p.subject !== 'room' || roomOK(p, trade, draftPath)) && (p.lead || (LAND.has(p.subject) && named(p) >= 1)) && p.quality >= LEAD_MIN && T.lead.includes(p.subject) && p.orientation === 'landscape' && (!LAND.has(p.subject) || landOK(p));
  const notes = [];
  // eligible: rated 7 or more, no whole figure, not the trade's stock shot, of a subject the trade deals, whatever the place
  // (a frame marked soft, out of focus at full size, is never dealt: clean-4 item 4, r22 Osteria's long table)
  const eligible = (p) => p.trades.includes(trade) && !p.cliche && !p.weak && !p.soft && p.quality >= 7 && p.people !== 'figure'
    && (!T.only || T.only.includes(p.subject) || (p.craft && craftNames.includes(p.craft))) && (mono || !p.mono) && !(T.day && p.night)
    && !(p.warm && north) && (shop || !p.shows) && !(p.moodOnly && SLOTTED.has(trade))
    && !(p.house && trade === 'hotel') && (p.files || p.url) && (!commonsOnly || p.source === 'commons')
    && craftFits(p, trade, craftNames) && !against(p);
  const eligibleAll = lib.photos.filter(eligible);
  const base = eligibleAll.filter((p) => (!p.where || named(p) >= 1) && fits(p) && (slotOK(p) || leadOK(p)));
  // a photograph that reads as one kind of place (needsSetting) is dealt only when --setting names all its terrain (land: its named place decides)
  let pool = base.filter((p) => (LAND.has(p.subject) ? landOK(p) : !p.needsSetting || settingNames(p)));
  const landHeld = eligibleAll.some((p) => LAND.has(p.subject));
  const ownHeld = pool.some((p) => LAND.has(p.subject));
  if (landHeld && !ownHeld) {
    if (!ownLandFlag) notes.push(`no land is dealt: scenery is only the client's own landscape (PH-03, PH-50), so the ${trade} trade's land, road, street and sky stay the client's own photographs, unless the brief names the client's region: pass --brief BRIEF.md (or --place "Lofoten, Norway") and the frames whose source names that region are dealt (list --places shows the names the library knows)`);
    else if (!placeHeads.length) notes.push('--own-land needs --place or a --brief that names the region: the land is only ever the client\'s own place (list --places shows the names the library knows)');
    else notes.push(`the library holds no photograph of ${opt('place')} for ${trade} with these options: the land sections stay empty (never another place's coast, fog or sky); give them the client's own photographs, or open on type or the rooms; search the open collections for the place itself (CC0 or public domain, looked at full size)`);
  }
  const untoned = pool;
  if (tone) {
    const toned = pool.filter((p) => p.tone === tone || p.tone === 'mid');
    if (toned.length >= Math.min(count, 4)) pool = toned; else notes.push(`--tone ${tone} left ${toned.length}: the tone is ignored for this deal`);
  }
  // one light (clean-6a item 1; r23 Osteria: a nest cut out on studio white beside dim evening rooms): with --band (the
  // plan's photos line), a measured frame outside the band is left out where the library leaves three inside it, else it
  // goes behind the others; a frame with no measure (an older remote file) is not judged
  const bandOpt = opt('band'), band = bandOpt && bandOpt !== true ? parseBand(bandOpt) : null;
  if (bandOpt && !band) die('--band takes the plan\'s light and temperature: low,warm or day,neutral (lib/photo-band.mjs)');
  const outBand = (p) => (band && outOfBand(p, band) ? 1 : 0);
  if (band) {
    const inBand = pool.filter((p) => !outBand(p)), off = pool.length - inBand.length;
    if (inBand.length >= Math.min(count, 3)) { pool = inBand; if (off) notes.push(`one light (${bandWords(band)}): ${off} frame${off === 1 ? '' : 's'} outside it left out`); }
    else if (off) notes.push(`--band ${bandArg(band)} leaves ${inBand.length} frame${inBand.length === 1 ? '' : 's'}: the ${off} outside it go behind the others; give a section none rather than a frame in another light`);
  }

  const recent = mine.slice(-8);
  const uses = (p) => recent.filter((d) => d.ids.includes(p.id)).length;
  const last = new Set(mine.at(-1)?.ids || []);
  const leadsBack = (n) => new Set(mine.slice(-n).map((d) => d.lead));
  // frames another build on this machine was dealt or fetched lately (the shared recent file): behind the fresh ones,
  // ahead of a better hint, so two builds of one trade in two folders do not show the same frames
  const recentLog = readRecent();
  const shared = recentIds(recentLog, trade);
  const elsewhere = (p) => shared.get(p.id) || 0;
  const jitter = new Map(pool.map((p) => [p.id, rnd()]));
  // the seed ranks: a frame rated 8 or more gets a head start of 0.3 in a 0-1 draw, not a place at the top, so one seed's deal differs from the next
  // (a small or soft frame goes behind the others of its subject; a frame dealt in an earlier build behind the fresh ones)
  const score = (p) => jitter.get(p.id) - (p.quality >= 8 ? 0.3 : 0);
  const order = (a, b) => (named(b) - named(a)) || (fit(b) - fit(a)) || (((a.small || a.soft) ? 1 : 0) - ((b.small || b.soft) ? 1 : 0)) || (elsewhere(a) - elsewhere(b)) || ((last.has(a.id) ? 1 : 0) - (last.has(b.id) ? 1 : 0)) || (uses(a) - uses(b)) || (score(a) - score(b));

  // the lead: strong, wide, of a subject that may open this trade's page, not one of its last leads
  // none when these options leave no photograph made to lead: the hero is then the client's own, type or UI, never a row picture blown up
  const canLead = leadOK; // only with --draft-lead (a draft or the short page: the client has no hero photograph yet)
  const chooseLead = () => {
    let leads = left.filter(canLead);
    if (!leads.length && tone) { leads = untoned.filter((p) => canLead(p) && !chosen.some((c) => c.p === p)); if (leads.length) notes.push(`no lead in a ${tone} tone: the lead keeps its own`); }
    for (const n of [3, 2, 1]) { const back = leadsBack(n); const fresh = leads.filter((p) => !back.has(p.id)); if (fresh.length) { leads = fresh; break; } }
    if (leads.length) { const lo = Math.min(...leads.map(elsewhere)); leads = leads.filter((p) => elsewhere(p) === lo); }   // the one other builds used least lately
    // a sharp, well-made photograph opens the page whenever these options leave one (older soft, hazy files stay in rows)
    leads = leads.filter((p) => !full(p.subject));
    if (band && leads.some((p) => !outBand(p))) leads = leads.filter((p) => !outBand(p));   // the lead in the page's light
    if (leads.length === 1 && leadsBack(1).has(leads[0].id) && mine.length) notes.push('only one photograph can lead this trade with these options: it led last time too');
    if (!leads.length) {
      if (!draftLead) notes.push('no hero is dealt: a library frame never leads a page (PH-02), the hero is the client\'s own photograph (Recipe 3 on a place), else type, its UI or its object. Only a draft (the brief supplies no photograph files) may stand one in: --draft-lead (or --no-client-photos)');
      else notes.push(T.lead.length ? `no photograph can lead ${trade} with these options (a hero is a frame rated ${LEAD_MIN} or more, never one marked soft): the hero is the client's own photograph, else type, its UI or its object; never a row picture blown up` : `the ${trade} trade deals no hero: the hero is the client's own photograph`);
      return null;
    }
    leads.sort((a, b) => (named(b) - named(a)) || (fit(b) - fit(a)) || ((b.lead ? 1 : 0) - (a.lead ? 1 : 0)) || (uses(a) - uses(b)));
    const top = leads.filter((p) => named(p) === named(leads[0]) && !!p.lead === !!leads[0].lead && uses(p) === uses(leads[0]));
    const weight = (p) => Math.max(1, p.quality - 3);
    let r = rnd() * top.reduce((s, p) => s + weight(p), 0), lead = top[0];
    for (const p of top) { r -= weight(p); if (r <= 0) { lead = p; break; } }
    return lead;
  };

  // one look: once a dark or light photograph is dealt, the opposite tone goes behind the others (mid fits both)
  const clash = (p) => { const t = chosen.find((c) => c.p && c.p.tone !== 'mid')?.p.tone; return t && p.tone !== 'mid' && p.tone !== t ? 1 : 0; };
  // no subject more than SUBJECT_MAX times on the page, the frames already fetched into it counted
  const onPage = (s) => earlier.filter((p) => p.subject === s).length + chosen.filter((c) => c.p && c.p.subject === s).length;
  const full = (s) => onPage(s) >= SUBJECT_MAX;
  const capped2 = new Set();
  // one grade: once a frame with a measured warmth is on the page, a frame more than GRADE_SPAN warmer or colder goes behind
  const anchor = () => earlier.find((p) => typeof p.warmth === 'number') || chosen.map((c) => c.p).find((p) => p && typeof p.warmth === 'number') || null;
  // (0 within the span; beyond it, one step a span, so a nearer frame still goes before a farther one)
  const gradeOff = (p) => { const a = anchor(); return a && a !== p && typeof p.warmth === 'number' ? Math.floor(Math.abs(p.warmth - a.warmth) / GRADE_SPAN + 1e-9) : 0; };
  const chosen = []; // { p, slot, section }
  const motifs = new Set();
  const left = pool.filter((p) => !earlierIds.has(p.id)).sort(order);
  const take = (p, slot, section) => { left.splice(left.indexOf(p), 1); chosen.push({ p, slot, section }); motifs.add(p.motif); };
  const empty = [], capped = [];
  // a section the library cannot show, or one whose frames these options keep out (a land frame without --own-land, another craft, --shop, a tone, a motif already dealt)
  const heldBack = (w) => {
    const subs = new Set(SECTIONS.filter(([re, x]) => re.test(w) && Array.isArray(x)).flatMap(([, x]) => x));
    return lib.photos.filter((p) => p.trades.includes(trade) && subs.has(p.subject) && !p.weak && !p.cliche && p.quality >= 7 && p.people !== 'figure' && (!T.only || T.only.includes(p.subject) || (p.craft && craftNames.includes(p.craft))) && craftFits(p, trade, craftNames)).length;
  };

  if (sections.length) {
    // one photograph per section, of the section's subject; nothing when the library holds none
    const why = [];
    for (const s of sections) {
      const w = norm(s);
      const avail = left.filter(slotOK);
      const rule = SECTIONS.find(([re, subj]) => re.test(w) && (typeof subj === 'string' || subj.some((x) => avail.some((p) => p.subject === x))));
      if (!rule) { empty.push(s); chosen.push({ p: null, slot: '', section: s }); continue; }
      if (typeof rule[1] === 'string' && rule[1] !== 'lead') { why.push([s, rule[1]]); chosen.push({ p: null, slot: '', section: s }); continue; }
      // PH-02: at most 1 in 3 of the page's pictures is a library frame; the later sections go to the client's own photographs
      // (a draft: N frames besides the lead)
      if (chosen.filter((c) => c.p && c.slot !== 'lead').length >= libCap) { capped.push(s); chosen.push({ p: null, slot: '', section: s }); continue; }
      if (rule[1] === 'lead') { const lead = chooseLead(); if (lead && left.includes(lead)) take(lead, 'lead', s); else chosen.push({ p: null, slot: '', section: s }); continue; }
      const [, subj, hint, mood] = rule;
      // a row (the same word again: rooms,rooms,rooms) keeps the orientation of its first picture, so no tile outgrows the others
      // (within a subject, the frames that share more of the brief's words go first: fix-31)
      const row = chosen.find((c) => c.p && norm(c.section) === w)?.p.orientation;
      const repeated = sections.filter((x) => norm(x) === w).length > 1;
      // a repeated word opens the row in the orientation most of its frames have (landscape on a tie), so a row is as long as the library allows
      const nOf = (o) => avail.filter((p) => subj.includes(p.subject) && p.orientation === o && (!p.moodOnly || mood)).length;
      const rowPref = nOf('landscape') >= nOf('portrait') ? 'landscape' : 'portrait';
      const rank = (p) => [subj.indexOf(p.subject), outBand(p), (repeated && p.orientation !== rowPref ? 100 : 0) - fit(p), elsewhere(p) * 2 + (hint && hint.test(p.alt) ? 0 : 1), motifs.has(p.motif) ? 1 : 0, clash(p), gradeOff(p), last.has(p.id) ? 1 : 0, uses(p), p.soft ? 1 : 0, score(p)];
      const fits = avail.filter((p) => subj.includes(p.subject) && (!row || p.orientation === row) && (!p.moodOnly || mood));
      if (fits.length && fits.every((p) => full(p.subject))) capped2.add(s);
      const cands = fits.filter((p) => !full(p.subject)).map((p) => [rank(p), p])
        .sort((a, b) => { for (let i = 0; i < a[0].length; i++) if (a[0][i] !== b[0][i]) return a[0][i] - b[0][i]; return 0; });
      const best = cands.find(([r]) => r[4] === 0) || null; // never the same motif twice: a section goes empty rather than repeat
      if (best) take(best[1], best[1].subject, s); else { empty.push(s); chosen.push({ p: null, slot: '', section: s }); }
    }
    // a draft deals N frames besides the lead: the one-frame-per-section limit lifts, and the picture sections take a
    // second and third frame in turn (a row, a pair) until N are dealt or the library has no new motif left for them
    if (draftPath) {
      const frames = () => chosen.filter((c) => c.p && c.slot !== 'lead').length;
      const ruleOf = (w) => SECTIONS.find(([re]) => re.test(w));
      const picSecs = [...new Set(sections.map(norm))].filter((w) => { const r = ruleOf(w); return r && Array.isArray(r[1]); });
      for (const strictRow of [true, false]) {
        let added = true;
        while (frames() < pictures && added) {
          added = false;
          for (const w of picSecs) {
            if (frames() >= pictures) break;
            const avail = left.filter(slotOK);
            const rule = SECTIONS.find(([re, subj]) => re.test(w) && Array.isArray(subj) && subj.some((x) => avail.some((p) => p.subject === x)));
            if (!rule) continue;
            const [, subj, hint, mood] = rule;
            const row = chosen.find((c) => c.p && norm(c.section) === w)?.p.orientation;
            const rank = (p) => [subj.indexOf(p.subject), outBand(p), -fit(p), clash(p), gradeOff(p), elsewhere(p) * 2 + (hint && hint.test(p.alt) ? 0 : 1), last.has(p.id) ? 1 : 0, uses(p), p.soft ? 1 : 0, score(p)];
            const cands = avail.filter((p) => subj.includes(p.subject) && !full(p.subject) && !motifs.has(p.motif) && (!p.moodOnly || mood) && (!strictRow || !row || p.orientation === row))
              .map((p) => [rank(p), p]).sort((a, b) => { for (let i = 0; i < a[0].length; i++) if (a[0][i] !== b[0][i]) return a[0][i] - b[0][i]; return 0; });
            if (!cands.length) continue;
            const p = cands[0][1];
            const at = chosen.map((c) => norm(c.section)).lastIndexOf(w);
            left.splice(left.indexOf(p), 1); motifs.add(p.motif);
            const entry = { p, slot: p.subject, section: chosen[at]?.section || w };
            // the section's empty placeholder (no frame in the first pass) takes it; else it follows the section's last frame
            if (at >= 0 && !chosen[at].p) chosen[at] = entry; else chosen.splice(at + 1, 0, entry);
            const ei = empty.indexOf(entry.section); if (ei >= 0) empty.splice(ei, 1);
            added = true;
          }
        }
      }
      if (frames() < pictures) notes.push(`DRAFT: dealt ${frames()} of ${pictures} frames besides the lead: the library has no new motif left for ${picSecs.length ? picSecs.map((w) => `"${w}"`).join(', ') : 'these sections'} (never the same motif twice); name more picture sections (the trade's own words: list --trade ${trade}) or leave the rest to type`);
    }
    if (why.length) { const by = new Map(); for (const [sec, r] of why) by.set(r, [...(by.get(r) || []), `"${sec}"`]); notes.push(`dealt nothing on purpose: ${[...by].map(([r, secs]) => `${secs.join(', ')}: ${r}`).join('; ')}`); }
    if (capped.length && draftPath) notes.push(`DRAFT: ${pictures} frames besides the lead are dealt (--pictures ${pictures}): ${capped.map((s) => `"${s}"`).join(', ')} take${capped.length === 1 ? 's' : ''} none; pass a larger --pictures to fill ${capped.length === 1 ? 'it' : 'them'}`);
    else if (capped.length) notes.push(`over the 1-in-3 cap (${libCap} library frame${libCap === 1 ? '' : 's'} of ${pictures} pictures): ${capped.map((s) => `"${s}"`).join(', ')} go to the client's own photographs; pass --pictures with the page's real count if it is not ${pictures}`);
    const none = empty.filter((s) => !heldBack(norm(s))), held = empty.filter((s) => heldBack(norm(s)) && !capped2.has(s));
    if (none.length) notes.push(`nothing in the library shows ${none.map((s) => `"${s}"`).join(', ')}: give ${none.length > 1 ? 'those sections' : 'that section'} the client's own photograph, its UI or object, or type; never a mood picture in its place (or search: ${T.search.map((q) => `"${q}"`).join(', ')})`);
    if (held.length) notes.push(`the library holds frames of ${held.map((s) => `"${s}"`).join(', ')} that these options keep out (land without --own-land and a --place, another craft, a tone, a motif or an orientation already dealt, no frame left after the others): give ${held.length > 1 ? 'those sections' : 'that section'} the client's own photograph, its UI or object, or type; never a mood picture in its place`);
  } else {
    const lead = chooseLead(); if (lead) take(lead, 'lead', '');
    const wanted = Math.max(1, Math.min(16, parseInt(opt('count', 6), 10) || 6));
    // a draft deals the lead plus --pictures N frames (--count is not asked)
    const count = draftPath ? pictures + (lead ? 1 : 0) : countAsked;
    if (!draftPath && wanted > libCap) notes.push(`--count ${wanted} is over the 1-in-3 cap (${libCap} library frame${libCap === 1 ? '' : 's'} of ${pictures} pictures): ${libCap} dealt, the rest of the page is the client's own photographs`);
    const mix = T.mix;
    const avail = left.filter(slotOK);
    const subjects = [...new Set([...mix, ...avail.map((p) => p.subject)])].filter((s) => avail.some((p) => p.subject === s));
    // first the photographs the last deal did not list, then all; no subject more than half the set, two skies or textures at most
    const cap = (s) => Math.min(SUBJECT_MAX - earlier.filter((p) => p.subject === s).length, ['sky', 'texture'].includes(s) ? 2 : Math.max(2, Math.ceil(count / 2)));
    const per = (s) => chosen.filter((c) => c.p.subject === s).length;
    for (const [fresh, newMotif] of [[true, true], [true, false], [false, true], [false, false]]) {
      let took = true;
      while (chosen.length < count && took) {
        took = false;
        for (const s of subjects) {
          if (chosen.length >= count) break;
          if (per(s) >= cap(s)) continue;
          const fit = (q) => q.subject === s && slotOK(q) && !q.moodOnly && !(newMotif && motifs.has(q.motif)) && !(fresh && last.has(q.id));
          const p = left.find((q) => fit(q) && !outBand(q) && !clash(q) && !gradeOff(q)) || left.find((q) => fit(q) && !outBand(q) && !clash(q)) || left.find((q) => fit(q) && !outBand(q)) || left.find(fit);
          if (!p) continue;
          take(p, p.subject, ''); took = true;
        }
      }
    }
    if (chosen.length < count) notes.push(`dealt ${chosen.length} of ${count}: the library has no more variety for these options; leave the other slots to type, or search (${T.search.map((q) => `"${q}"`).join(', ')})`);
    // one upright picture when the set has none, for a pair or a phone
    if (chosen.length >= 4 && !chosen.some((c) => c.p.orientation !== 'landscape')) {
      const tall = left.find((p) => slotOK(p) && p.orientation !== 'landscape' && !motifs.has(p.motif));
      if (tall) chosen[chosen.length - 1] = { p: tall, slot: tall.subject, section: '' };
    }
    if (pool.length < count) notes.push(`the library holds ${pool.length} for ${trade} with these options: search the open collections first (${T.search.map((q) => `"${q}"`).join(', ')}) or use the client's own; never fill a slot with a near fit`);
  }
  const got = chosen.filter((c) => c.p);
  if (!got.length) notes.unshift(`no photograph of ${trade} fits these options: every section is the client's own photograph, its UI or object, or type`);
  const ps = got.map((c) => c.p);
  if (ps.some((p) => p.where)) notes.push('a photograph marked where shows the place --place names: say the place in its alt text, never in a caption under it');
  if (ps.some((p) => p.wide)) notes.push('a photograph marked wide keeps its own ratio at every width (style="--ratio: 66.7%" on its frame): a square phone crop cuts its subject');
  if (ps.some((p) => p.small)) notes.push('a photograph marked small is under 1600 pixels wide: a row or half-width picture, never full-bleed');
  if (ps.some((p) => p.shows)) notes.push('bicycles and parts here are other makes: a shop\'s range or service, never the client\'s own model');
  if (ps.some((p) => p.people)) notes.push('a photograph marked people shows hands or backs, never a face: never name them as the client\'s staff or guests');
  if (ps.some((p) => p.moodOnly)) notes.push('a photograph marked mood only shows another business\'s named room or work: an atmosphere band at most, never the client\'s room, counter or product, never the lead, never captioned as theirs');
  if (trade === 'workshop' && !craftNames.length) notes.push('no craft named: a workshop is dealt only the frames of its own craft (a smithy is never a weaver\'s bench), so nothing is dealt; name it in --trade (blacksmith, weaving, letterpress)');
  else if (trade === 'workshop' && !pool.length) notes.push(`the library holds no ${craftNames.join(' or ')} frames: the work shown is the client's own photograph`);
  if (ps.some((p) => p.files)) notes.push('these are library frames with files on disk: photos.mjs fetch copies them (no download) and prints data-source="library-057" on each <img>');
  if (draftPath) notes.unshift(`DRAFT (no client photograph files): the 1-in-3 cap is lifted (${got.length} of ${pictures} pictures are library frames). Every frame below is a stand-in of another place: list each one in the build report as a stand-in with the client's photograph to shoot in its place (the lead: the room or shopfront from the door; a detail: the same subject at the client's own). Nothing on the page says so: no caption, no note; credits in the footer (photos.mjs credits). Never the client's room, shopfront, product or people as if theirs (PH-02)`);
  else notes.unshift(`library frames are stock of another place: details and processes only (hands, tools, materials), at most 1 in 3 of the page's pictures (cap ${libCap} of ${pictures}; dealt ${got.length}), and the client's own photographs are the other ${pictures - got.length}; never the client's room, shopfront, product or people (PH-02)`);
  if (!got.some((c) => c.slot === 'lead') && T.lead.some((x) => LAND.has(x)) && !ownLandFlag) notes.push(`a ${trade} page leads with land, and land is only the client's own place: if the brief names where it stands, pass --brief BRIEF.md (or --place "<the place as written>", list --places) to deal that region's landscape as the lead; else, or when the library holds none of that region, the hero is type on the brand ground`);
  if (got.some((c) => c.slot === 'lead')) notes.push((draftPath ? '--draft-lead: ' : 'a place page leads with a photograph: ') + 'the lead is a stand-in for the client\'s hero photograph: say so in the report, list the hero photograph to shoot, replace it before the page ships');
  if (got.some((c) => LAND.has(c.p.subject))) notes.push("--own-land: the land frames are another photographer's picture of the client's place, a draft stand-in: list the client's own land photographs to shoot and replace them");
  if (ps.some((p) => p.subject === 'street') && T.town) notes.push('a street here is another town\'s: never caption it as the client\'s');
  notes.push('every photograph stays plain and in colour: no halftone, dither, engraving or reveal over the lead, one short fact line where it belongs; credits go in the footer (photos.mjs credits)');

  if (capped2.size) notes.push(`no subject more than ${SUBJECT_MAX} times on a page${earlier.length ? ` (the ${earlier.length} frame${earlier.length === 1 ? '' : 's'} already fetched into ${slash(path.join(root, 'assets/img'))} counted)` : ''}: ${[...capped2].map((x) => `"${x}"`).join(', ')} took none; give ${capped2.size > 1 ? 'those sections' : 'that section'} another subject, the client's own photograph or type`);
  const warm = ps.filter((p) => typeof p.warmth === 'number').map((p) => p.warmth);
  if (warm.length >= 2 && Math.max(...warm) - Math.min(...warm) > GRADE_SPAN * 2) notes.push(`these frames differ in colour temperature (warmth ${Math.min(...warm).toFixed(2)} to ${Math.max(...warm).toFixed(2)}): the page holds one grade; fetch grades the set into the plan’s one light (photos.mjs grade), or leave the odd one out`);
  if (ps.length) notes.push(`the hero and the close take only a frame rated ${LEAD_MIN} or more and never one marked soft: ${ps.filter(closeOK).length ? ps.filter(closeOK).map((p) => p.id).join(', ') + (ps.filter(closeOK).length === 1 ? ' is' : ' are') + ' one' : 'none of these is one, so the close is type, the product or the client\'s own photograph'}${ps.some(closeOK) ? ' (close: yes below)' : ''}`);
  const leadId = got.find((c) => c.slot === 'lead')?.p.id || null;
  const deal = { trade, ...(draftPath ? { draft: true } : {}), lead: leadId, ids: ps.map((p) => p.id), ...(sections.length ? { sections } : {}), seed, at: new Date().toISOString() };
  writeHistory(histFile, hist, deal);
  if (recentLog && deal.ids.length) {
    recentLog.photos = [...(Array.isArray(recentLog.photos) ? recentLog.photos : []), { trade, ids: deal.ids, at: deal.at }].slice(-40);
    writeRecent(recentLog);
  }
  if (shared.size && ps.some((p) => shared.has(p.id))) notes.push(`${ps.filter((p) => shared.has(p.id)).length} of these frames another build on this machine used lately: the library has no fresher frame of their subjects with these options; a live search (photos.mjs search${termsFor(word).length ? ` --trade "${word}"` : ''}) finds others`);
  // a place page (every SLOTTED trade) has no band, tab or text on a photograph: its hints and words come from PLACE_PAGE
  const slotted = SLOTTED.has(trade);
  const where = (c) => (slotted && (PLACE_PAGE[c.slot] || PLACE_PAGE[c.p.subject])) || PLACE[c.slot] || PLACE[c.p.subject] || PLACE.landscape;
  const wordsFor = (p) => (WORDS[p.calm] || WORDS.none) + '; use text over a calm crop only when contrast passes';
  // a place page never prints its photographs (references/photos.md): the hint stays out of the deal
  const strip = ({ prints, weak, set, needsSetting, lqip, files, why, ...p }) => (files ? { ...p, local: true } : p);
  // a draft frame, as the build report lists it: what it stands in for and what the client shoots in its place
  const standIn = (c) => (c.slot === 'lead'
    ? `stand-in for the client's hero photograph (${c.p.subject}, another place's): shoot the client's own ${LAND.has(c.p.subject) ? 'land from the house' : 'room or shopfront from the door'}, then replace it`
    : `stand-in for the client's own ${c.p.subject} (another place's): shoot the same subject at the client's${c.section ? ` for "${c.section}"` : ''}, then replace it`);
  if (opt('json')) { console.log(JSON.stringify({ ...deal, ...(band ? { band: bandArg(band) } : {}), pool: pool.length, notes, empty, photos: chosen.map((c) => (c.p ? { ...strip(c.p), section: c.section || undefined, slot: c.slot, place: where(c), words: wordsFor(c.p), credit: credit(c.p), close: closeOK(c.p), ...(draftPath ? { standIn: standIn(c) } : {}) } : { section: c.section, empty: true })) }, null, 1)); return; }

  console.log(`${trade}: ${got.length} photograph${got.length === 1 ? '' : 's'} (seed ${seed}; ${pool.length} fit these options)`);
  console.log(`show: ${T.show}\nnever: ${T.never}\n`);
  chosen.forEach((c, i) => {
    const head = `${String(i + 1).padStart(2)}  ${c.section ? c.section.padEnd(10) : (c.slot === 'lead' ? 'LEAD' : '    ').padEnd(10)}`;
    if (!c.p) { console.log(`${head} (none: the client's photograph, its UI or object, or type)`); return; }
    const p = c.p;
    console.log(`${head} ${p.id.padEnd(10)} ${p.subject.padEnd(9)} ${p.orientation} ${p.ratio}  ${p.tone}  calm: ${p.calm}${p.where ? '  where: ' + p.where.join(', ') : ''}${p.small ? '  small' : ''}${p.people ? '  people: ' + p.people : ''}${p.focus ? '  focus: ' + p.focus : ''}  close: ${closeOK(p) ? 'yes' : 'no'}`);
    if (p.wide) console.log('              crop: its subject runs across the width: --ratio: 66.7% on its frame at every width, never a square or taller crop');
    console.log(`              ${p.alt}`);
    console.log(`              place: ${where(c)}`);
    console.log(`              words: ${wordsFor(p)}`);
    console.log(`              ${credit(p)}`);
    if (draftPath) console.log(`              STAND-IN: ${standIn(c)}`);
  });
  if (notes.length) console.log('\n' + notes.map((n) => '- ' + n).join('\n'));
  if (draftPath && got.length) {
    console.log(`\nfor the build report, stand-ins to replace (${got.length}; never on the page, no caption):`);
    for (const c of got) console.log(`- ${c.p.id} (${c.slot === 'lead' ? 'hero' : c.section || c.p.subject}): ${standIn(c)}`);
  }
  if (ps.length) console.log(`\nthen: node ${cmdPath(path.join(HERE, 'photos.mjs'))} fetch ${ps.map((p) => p.id).join(',')}${leadId ? ' --hero ' + leadId : ''} --out .\n  (as printed from the site folder; from elsewhere give --out the site's path. fetch writes the files to <site folder>/assets/img/, or to --dir <a folder under the site>, and prints the markup that loads them as assets/img/<file>, or <--dir>/<file>)`);
  if (!histFile) console.log('(no --history: the next deal may lead with the same photograph)');
}

// ------------------------------------------------------------------ search
// a live search of Wikimedia Commons for what the library lacks (a yoga studio, a bike workshop's bench, a hotel's
// building and rooms, a wedding, a product of the client's kind). Results are candidates, kept in
// <out>/.taste-skill/found.json so fetch and credits treat them as library frames; every one is looked at full size and
// listed in the report as a stand-in for the client's own photograph.
// the only links that reach credits.json and the credits markup: http(s), on the host each source serves its pages and licences from
const LINK_HOSTS = { commons: { page: ['commons.wikimedia.org'], licence: ['creativecommons.org'] }, unsplash: { page: ['unsplash.com'], licence: ['unsplash.com'] } };
function okUrl(u, hosts, httpsOnly) {
  if (typeof u !== 'string' || u.length > 2000 || /[\s"'<>`\\]/.test(u)) return false;
  let x; try { x = new URL(u); } catch { return false; }
  return (x.protocol === 'https:' || (!httpsOnly && x.protocol === 'http:')) && !x.username && !x.password && !x.port && hosts.some((h) => x.hostname === h || x.hostname === 'www.' + h);
}
const foundFile = (out) => path.join(out, '.taste-skill', 'found.json');
// found.json sits in the project and anyone can edit it: an entry is read only when it has the shape search writes (an f and
// a number, a JPEG on upload.wikimedia.org, its page on Commons, a licence search keeps and its link on creativecommons.org
// or none, no files), and it is rebuilt from those fields alone, so it never names a file to copy, a path or a link of its own.
// Anything else is skipped with one warning line.
const plain = (x, n) => (typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n) : '');
function foundEntry(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return 'not an entry';
  if (typeof p.id !== 'string' || !/^f\d{1,12}$/.test(p.id)) return 'its id is not an f and a number';
  if ('files' in p) return 'it lists files (only library frames have files)';
  if (p.source !== 'commons') return 'its source is not commons';
  if (!okUrl(p.url, ['upload.wikimedia.org'], true) || !/^\/wikipedia\/commons\/\w\/\w\w\/[^/]+$/.test(new URL(p.url).pathname)) return 'its url is not a Commons file on upload.wikimedia.org';
  if (!okUrl(p.page, LINK_HOSTS.commons.page)) return 'its page is not an http(s) link on ' + LINK_HOSTS.commons.page.join(' or ');
  if (p.licenceUrl && !okUrl(p.licenceUrl, LINK_HOSTS.commons.licence)) return 'its licenceUrl is not an http(s) link on ' + LINK_HOSTS.commons.licence.join(' or ');
  const licence = plain(p.licence, 60);
  if (!LICENCE_OK.test(licence) || /\b(nc|nd)\b/i.test(licence)) return 'its licence is not one search keeps';
  const width = Math.round(+p.width), height = Math.round(+p.height);
  if (!(width > 0 && height > 0 && width <= 1e5 && height <= 1e5)) return 'its width or height is not a number';
  const ratio = Math.round((width / height) * 100) / 100;
  return { id: p.id, source: 'commons', url: p.url, width, height, ratio, orientation: ratio >= 1.05 ? 'landscape' : ratio <= 0.95 ? 'portrait' : 'square',
    by: commonsBy(plain(p.by, 200)), licence, licenceUrl: p.licenceUrl || '', page: p.page, alt: plain(p.alt, 300) || p.id,
    subject: /^[a-z][a-z -]{0,30}$/.test(p.subject) ? p.subject : 'stand-in', tone: 'mid', calm: 'none', standIn: true,
    ...(plain(p.query, 120) ? { query: plain(p.query, 120) } : {}), ...(plain(p.trade, 60) ? { trade: plain(p.trade, 60) } : {}) };
}
function readFound(...outs) {
  const m = new Map();
  m.refused = new Map();
  for (const f of [...new Set(outs.map((o) => path.resolve(foundFile(o))))]) {
    let list;
    try { list = JSON.parse(fs.readFileSync(f, 'utf8')).photos; } catch { continue; }
    for (const p of Array.isArray(list) ? list : []) {
      const q = foundEntry(p);
      if (typeof q === 'object') { m.set(q.id, q); continue; }
      const id = JSON.stringify(String(p && p.id).slice(0, 40));
      m.refused.set(String(p && p.id), q);
      console.warn(`photos: skipped ${id} in ${slash(f)}: ${q}`);
    }
  }
  return m;
}
// CC0 and the public domain only: a CC BY or CC BY-SA file is never kept (the library holds none since 5 Dec 2026)
const LICENCE_OK = /^(cc0|public domain|pd\b|pdm)/i;
// a file of something other than a photograph of the subject, or one a builder cannot pass as a neutral stand-in
const NOT_A_PHOTO = /\b(logo|sign(?:age|board)?|map|diagram|drawing|poster|screenshot|chart|plan|coat of arms|flag|painting|illustration|engraving|lithograph|stamp|postcard|advert|brochure|label|render(?:ing)?|3d|cgi|collage)\b/i;
// a room of a home (an interior studio's living room, kitchen, bedroom): the search leaves out people and other
// businesses, and a file whose title or categories name a restaurant, cafe, bar, hotel, shop, brand, logo or a person
// is dropped (a stand-in is never another business's room or a stranger at home)
const HOME_ROOM = /\b(?:living|sitting|dining|drawing|bed|bath) ?rooms?\b|\bkitchens?\b|\bapartments?\b|\bflats?\b|\bhomes?\b|\bhouses?\b|\bwoonkamer|\binterieur/i;
const NOT_HOME = /\b(?:restaurant|caf[eé]|coffee|bar|pub|bistro|hotel|hostel|inn|shop|store|showroom|boutique)s?\b/i;
export const homeRoom = (q, trade) => INTERIOR.test(String(trade || '')) || (HOME_ROOM.test(q) && !NOT_HOME.test(q));
const NOT_A_ROOM = /\b(?:restaurants?|caf[eé]s?|coffee ?(?:shop|house)s?|(?<!breakfast )bars?(?! ?stools?)|pubs?|bistros?|brasseries?|diners?|canteens?|hotels?|hostels?|lobb(?:y|ies)|stores?|shops?|showrooms?|boutiques?|malls?|ikea|brands?|logos?|trademarks?|people|persons?|m[ae]n|wom[ae]n|girls?|boys?|couples?|portraits?|selfies?|staff|crowds?|seated|posing|née)\b|\bsitting\b(?! ?rooms?)|\bin (?:his|her|their) (?:apartment|home|house|flat|room)\b/i;
export const offRoom = (title, categories = '') => NOT_A_ROOM.test(String(title) + ' | ' + String(categories));
// a living maker (handmade goods, a studio, a workshop) without its own photographs: the search wants today's pieces in
// use and in the studio (on a table, in hands, on the wheel, in the kiln room, a shelf of the range), never a museum's
// catalogue shot of an old piece on grey seamless (fix-38 item 4; r18 Halde: tea bowls from museum collections). A brief
// that is itself a museum, a gallery or an antiques dealer keeps them. MUSEUM_WORDS is the list the gate's museum-photo
// check reads too (gate-38 item 6)
export const MAKER_BRIEF = /hand-?made|hand ?thrown|thrown on the wheel|stoneware|earthenware|porcelain|ceramic|potter|\bkiln|glaze|\bstudio\b|workshop|atelier|\bmakers?\b|weav(?:e|er|ing)|woodwork|joiner|leather ?work|blacksmith|letterpress|bookbind/i;
export const MUSEUM_BRIEF = /\bmuseums?\b|\bantiques?\b|\bantiquarian|\bauction|\bheritage\b|archaeolog|\bcollectors?\b|\bart gallery|\bgallery of\b/i;
// one list: lib/photo-subject.mjs holds it for the gate's museum-photo check; the search adds a bare 'period' and a
// year before 1970 (a file title like 'Bowl, 1650'), which the gate leaves out (an 'IMG 1234' file name is no museum)
export const MUSEUM_WORDS = new RegExp(SHARED_MUSEUM.source + '|\\bperiod\\b|\\b(?:1[0-8]\\d\\d|19[0-6]\\d)s?\\b', 'i');
// a potter's stand-in names its craft in the title or categories (a "stoneware bowl" search also finds the Super Bowl)
const POTTERY_BRIEF = /stoneware|earthenware|porcelain|ceramic|potter|\bkiln|glaze/i;
const POTTERY_FILE = /stoneware|earthenware|porcelain|ceramic|potter|pottery|\bkiln|glaze|\bclay\b|tableware|crockery/i;
export const offCraft = (brief, words) => POTTERY_BRIEF.test(String(brief || '')) && !POTTERY_FILE.test(String(words || ''));
export const makerBrief = (brief) => MAKER_BRIEF.test(String(brief || '')) && !MUSEUM_BRIEF.test(String(brief || ''));
export const museumFile = (words) => MUSEUM_WORDS.test(String(words || ''));
// in use, in the studio, made today: these rank first among a maker's candidates
const IN_USE = /\b(?:table|tableware|dinner|breakfast|lunch|meal|food|served|serving|hands?|wheel|throwing|thrown|kiln|studio|workshop|shel(?:f|ves)|glazing|potter|making|handmade|contemporary|modern|cafe|kitchen)\b/i;
export const inUse = (words) => IN_USE.test(String(words || ''));
export const searchText = (q, trade, maker = false) => q + ' filetype:bitmap -painting -paintings -drawing -engraving -illustration -lithograph -poster -map' +
  (homeRoom(q, trade) ? ' -people -woman -man -portrait -restaurant -cafe -bar -hotel -store -shop -showroom -ikea' : '') +
  (maker ? ' -museum -dynasty -antique -accession -century' : '');
// a named project is the whole of it (clean-10b item 6; r26 Feld: the music school in a former brewery was searched as
// "brick wall" and showed a wall close-up, "a generic brick wall"): the kind of building or place a search names, the
// words that make the search look for all of it, and a result whose title names only a part or a material
export const BUILDING_KIND = /\b(?:library|libraries|kindergarten|nursery|school|brewery|museum|church|chapel|town hall|hall|house|villa|barn|pavilion|station|tower|bridge|theat(?:re|er)|cinema|gallery|hotel|guesthouse|inn|cabin|cottage|office|factory|mill|warehouse|market|gym(?:nasium)?|clinic|hospital|studio|workshop|restaurant|cafe|bakery|shop|store|farm(?:house)?|stable|kiosk|bath(?:house)?|pool|centre|center)s?\b/i;
const WHOLE_WORDS = /\b(?:building|exterior|facade|façade|outside|front|interior|room)\b/i;
export const PART_ONLY = /\b(?:wall|walls|brick|bricks|brickwork|masonry|texture|pattern|detail|close-?up|macro|window|door|cladding|plank|planks|beam|beams|joist|timber|lumber|wood ?grain|tiles?|shingles?|bolt|joint|stone|concrete|plaster|render)\b/i;
export const wholeQuery = (q) => (WHOLE_WORDS.test(q) ? q : q + ' building');
export const partOnly = (title) => PART_ONLY.test(title) && !BUILDING_KIND.test(title) && !/\bbuilding\b/i.test(title);
const DRAWN = `rather than a photograph of the wrong room, build the section type-led (or around the product's UI) and list the photograph to shoot under Client must supply; never a drawing in a photograph's place (house rule 6)`;
const stripHtml = (s) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
// Accept one public file title. The only endpoint remains the Commons API.
function commonsTitle(value, words) {
  const title = typeof value === 'string' && value.trim().replace(/^file:/i, '').replace(/[_ ]+/g, ' ').trim();
  if (!title || words || argv.indexOf('--file') !== argv.lastIndexOf('--file') || Buffer.byteLength(title) > 240 ||
      !/^[\p{L}\d][\p{L}\p{M}\d ,.'()’_+–-]*\.jpe?g$/iu.test(title))
    die('Use --file with one public Commons JPEG title, e.g. "File:Example.jpg". No URLs or search terms.');
  return 'File:' + title;
}
async function searchCmd() {
  const words = positional().join(' ').trim();
  const file = opt('file') === undefined ? null : commonsTitle(opt('file'), words);
  const category = categoryName(opt('series'));
  if (opt('series') !== undefined && (!category || file || words || cmd !== 'search' ||
      argv.indexOf('--series') !== argv.lastIndexOf('--series')))
    die('Use --series with one public Commons category name. Leave out URLs, --file and search terms.');
  if (category && opt('count') !== undefined && !/^(?:[2-9]|[1-4]\d|50)$/.test(opt('count')))
    die('Use --count 2 to 50 for a series.');
  const tradeWord = typeof opt('trade') === 'string' ? opt('trade') : '';
  const out = typeof opt('out') === 'string' ? opt('out') : '.';
  // the run's trade word for every design practice is "studio": the plan's brief says when it is an interior studio
  const brief = (() => { try { return String(JSON.parse(fs.readFileSync(path.join(out, '.taste-skill', 'plan.json'), 'utf8')).brief || ''); } catch { return ''; } })();
  const trade = /^studios?$/i.test(tradeWord) && INTERIOR.test(brief) ? 'interior design studio' : tradeWord;
  const briefSays = [brief, typeof opt('brief') === 'string' ? opt('brief') : ''].join(' ').trim();
  let against = 0, museum = 0, offCraftN = 0;
  const maker = makerBrief([briefSays, tradeWord].join(' '));
  // a search for a project the brief names (or --whole) looks for all of it, never a part or a material (clean-10b item 6;
  // a yoga studio, a cafe or a hotel room keeps its words)
  const named = namedItems(brief), forProject = (q) => (!!opt('whole') || named.some((it) => itemsIn(q, [it]).length > 0)) && !partOnly(q);
  let parts = 0;
  const queries = category ? [category] : file ? [file] : words ? [words] : termsFor(trade);
  if (!queries.length) die(tradeWord ? `no search words for "${tradeWord}": name the subject, e.g. photos.mjs search "${tradeWord} interior" (a game: its setting in plain words, "flooded coastal town at dusk")` : 'usage: photos.mjs search "<what the photograph shows>" [--trade <trade>] [--count 12] [--min 1600] [--orientation landscape|portrait] [--out .]');
  const count = Math.max(1, Math.min(60, parseInt(opt('count', 12), 10) || 12));
  const per = Math.max(3, Math.ceil(count / queries.length));
  const min = Math.max(800, parseInt(opt('min', 1600), 10) || 1600);
  const orient = opt('orientation');
  const recent = recentIds(readRecent(), '');
  const seen = new Set(), results = [], failed = [];
  let offRooms = 0;
  for (const [qi, q] of queries.entries()) {
    const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
      action: 'query', format: 'json', formatversion: '2',
      ...(category ? { generator: 'categorymembers', gcmtitle: category, gcmtype: 'file', gcmlimit: '50' } :
        file ? { titles: file } : { generator: 'search', gsrnamespace: '6', gsrlimit: '50',
        gsrsearch: searchText(forProject(q) ? wholeQuery(q) : q, trade, maker) }),
      prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist|ObjectName|Restrictions|Categories|DateTimeOriginal|Credit',
    });
    let data = null, err = '';
    for (let attempt = 0; attempt < 4 && !data; attempt++) {
      try {
        const r = await request(u, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
        if (r.status === 429 || r.status >= 500) { err = 'HTTP ' + r.status; await sleep(2000 * 2 ** attempt); continue; }
        if (!r.ok) { err = 'HTTP ' + r.status; break; }
        const text = await r.text();
        try { data = JSON.parse(text); } catch { err = 'invalid Commons response'; await sleep(2000 * 2 ** attempt); }
      } catch (e) { err = e.message; await sleep(1500); }
    }
    if (!data) { failed.push(`"${q}": ${err}`); continue; }
    // MediaWiki can return an API error with HTTP 200. Never describe
    // a service failure as a lack of suitable material or echo remote text.
    if (data.error || data.errors?.length || (data.query?.pages !== undefined && !Array.isArray(data.query.pages))) {
      const code = data.error?.code ?? data.errors?.[0]?.code;
      const busy = ['cirrussearch-too-busy-error', 'maxlag', 'ratelimited'].includes(code);
      failed.push('"' + q + '": ' + (busy ? 'Commons busy. Try again later.' : 'Commons lookup failed.'));
      continue;
    }
    const pages = (data.query?.pages || []).filter(Boolean).sort((a, b) => (a.index || 0) - (b.index || 0));
    const mine = [];
    for (const pg of pages) {
      if (file && (typeof pg.title !== 'string' || pg.title.normalize('NFC').toLowerCase() !== file.normalize('NFC').toLowerCase())) continue;
      if (category && pg.ns !== 6) continue;
      const ii = (pg.imageinfo || [])[0]; if (!ii) continue;
      const md = ii.extmetadata || {}, val = (k) => stripHtml((md[k] || {}).value);
      const id = 'f' + pg.pageid, title = String(pg.title || '').replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ');
      const licence = val('LicenseShortName');
      if (seen.has(id) || ii.mime !== 'image/jpeg' || ii.width < min || !LICENCE_OK.test(licence) || /\b(nc|nd)\b/i.test(licence)) continue;
      // Signs can be the subject of a specific documentary photograph.
      // Keep generic searches clear of signboards and retain the rights filters.
      if (/personality|trademark|insignia/i.test(val('Restrictions')) ||
          NOT_A_PHOTO.test(file ? title.replace(/\bsign(?:age|board)?\b/ig, '') : title)) continue;
      if ((file || category) && (!Number.isSafeInteger(pg.pageid) || pg.pageid < 1 || pg.pageid > 999999999999 ||
          !Number.isInteger(ii.width) || !Number.isInteger(ii.height) || ii.height < 1 || ii.width > 1e5 || ii.height > 1e5 ||
          !okUrl(ii.url, ['upload.wikimedia.org'], true) || !okUrl(ii.descriptionurl, LINK_HOSTS.commons.page, true) ||
          !/^\/wikipedia\/commons\/\w\/\w\w\/[^/]+\.jpe?g$/i.test(new URL(ii.url).pathname) ||
          !sameFile(pg.title,ii.url,ii.descriptionurl))) continue;
      if (homeRoom(q, trade) && offRoom(title + ' | ' + val('ObjectName'), val('Categories'))) { offRooms++; continue; }
      if (forProject(q) && partOnly(title + ' ' + val('ObjectName'))) { parts++; continue; }
      // a file whose title or categories take the other side of the brief's words (a modern stoneware shop, a museum's
      // antique bowl; fresh pasta, a jar of dried) is never a candidate (fix-31, r14 Halde and Osteria)
      if (briefSays && contradicts(briefSays, norm(title + ' ' + val('ObjectName') + ' ' + val('Categories')).replace(/-/g, ' '))) { against++; continue; }
      // a living maker's stand-in is never a museum's catalogue piece (title, categories or credit name a museum, a
      // dynasty, a period, an accession, a century or an old year)
      if (maker && museumFile([title, val('ObjectName'), val('Categories'), val('Credit')].join(' | '))) { museum++; continue; }
      if (maker && offCraft(briefSays, title + ' | ' + val('ObjectName') + ' | ' + val('Categories'))) { offCraftN++; continue; }
      const ratio = Math.round((ii.width / ii.height) * 100) / 100;
      const orientation = ratio >= 1.05 ? 'landscape' : ratio <= 0.95 ? 'portrait' : 'square';
      if (orient && orient !== true && orientation !== orient) continue;
      // one file of a series (the same place shot five times: "Hotel X, room (1)", "(2)"...), so the candidates differ
      const series = title.toLowerCase().replace(/[\d()[\]_.,-]+/g, ' ').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
      if (!category && mine.some((m) => m.series === series)) continue;
      const taken = category && captured(val('DateTimeOriginal'));
      if (category && (!taken || noAuthor(val('Artist')))) continue;
      seen.add(id);
      // the plain file URL (Commons adds tracking words after "?"): fetch makes its 500, 960 and 1280 thumbnails from it
      mine.push({ id, source: 'commons', url: String(ii.url).split('?')[0], width: ii.width, height: ii.height, ratio, orientation, by: commonsBy(val('Artist')), licence,
        licenceUrl: okUrl(val('LicenseUrl'), LINK_HOSTS.commons.licence) ? val('LicenseUrl') : (/public domain|pd/i.test(licence) ? 'https://creativecommons.org/publicdomain/mark/1.0/' : ''), page: String(ii.descriptionurl).split('?')[0],
        alt: val('ObjectName') || title, subject: typeof opt('subject') === 'string' ? opt('subject') : 'stand-in', tone: 'mid', calm: 'none',
        standIn: true, query: q, series, ...(taken ? { taken } : {}), ...(tradeWord ? { trade: tradeWord } : {}), ...(Math.max(ii.width, ii.height) < 1600 ? { small: true } : {}),
        ...(maker ? { inUse: inUse(title + ' ' + val('ObjectName') + ' ' + val('Categories')), year: parseInt((val('DateTimeOriginal').match(/\b(?:19|20)\d\d\b/) || [])[0], 10) || null } : {}), at: new Date().toISOString() });
    }
    // fresh first: a file another build fetched lately goes behind the others of its query
    // a maker's: in use or in the studio first, then the recent photographs (2010 on)
    mine.sort((a, b) => (recent.has(a.id) ? 1 : 0) - (recent.has(b.id) ? 1 : 0) || (maker ? (b.inUse ? 1 : 0) - (a.inUse ? 1 : 0) || ((b.year || 0) >= 2010) - ((a.year || 0) >= 2010) : 0));
    results.push(...(category ? oneSeries(mine, count) : mine.slice(0, per)));
    if (qi < queries.length - 1) await sleep(1200);   // Commons answers 429 to quick runs
  }
  const keep = results.slice(0, Math.max(count, queries.length * 3));
  if (keep.length) {
    const file = foundFile(out);
    let store = { note: 'Live search results (photos.mjs search): candidates, each looked at full size before use and listed in the build report as a stand-in.', photos: [] };
    try { store = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* new */ }
    const ids = new Set(keep.map((p) => p.id));
    store.photos = [...(store.photos || []).filter((p) => !ids.has(p.id)), ...keep];
    writeJson(file, store);
  }
  const rooms = queries.some((q) => homeRoom(q, trade));
  const unavailable = failed.length === queries.length;
  if (opt('json')) { console.log(JSON.stringify({ queries, photos: keep, failed, ...(offRooms ? { leftOut: offRooms } : {}), ...(rooms && !keep.length && !unavailable ? { drawn: DRAWN } : {}) }, null, 1)); return; }
  if (unavailable) {
    console.log('not searched: ' + failed.join(', '));
    if (!file) console.log('Already found a public Commons JPEG? Verify it with photos.mjs search --file "File:Example.jpg".');
    return;
  }
  if (category) {
    if (!keep.length) {
      console.log('No set with the same credit and date in the first batch. Check a more specific category or look up a title with --file.');
      return;
    }
    console.log(category + ' · ' + keep[0].by + ' · ' + keep[0].taken.slice(0,10));
    for (const p of keep)
      console.log(p.id + ' ' + p.width + ' × ' + p.height + ' ' + p.licence + ' ' + p.page);
    console.log('Inspect the actual light, location, permission and credit. Keep a wide view and a distinct detail. Label proposals.');
    console.log('node ' + cmdPath(path.join(HERE, 'photos.mjs')) + ' fetch ' + keep.map(p => p.id).join(',') + ' --out ' + (out === '.' ? '.' : cmdPath(out)));
    return;
  }
  if (file && !keep.length) {
    console.log('No suitable photograph at that title. Check the exact file name, rights, resolution and subject on Commons.');
    return;
  }
  if (file) {
    const p = keep[0];
    console.log(p.id + ' ' + p.width + ' × ' + p.height + ' ' + p.licence + ' ' + p.by + '\n' + p.page);
    console.log('Inspect the photograph, permissions and credit. Label proposals. Never imply a client relationship.');
    console.log('node ' + cmdPath(path.join(HERE, 'photos.mjs')) + ' fetch ' + p.id + ' --out ' + (out === '.' ? '.' : cmdPath(out)));
    return;
  }
  console.log(`search: ${keep.length} candidate${keep.length === 1 ? '' : 's'} from Wikimedia Commons (JPEG, ${min}px wide or more, CC0 or public domain) for ${queries.map((q) => `"${q}"`).join(', ')}\n`);
  for (const p of keep) {
    console.log(`${p.id.padEnd(11)} ${String(p.width + 'x' + p.height).padEnd(10)} ${p.orientation.padEnd(9)} ${p.licence.padEnd(13)} ${p.by.slice(0, 40)}${recent.has(p.id) ? '  [another build used it lately]' : ''}`);
    console.log(`            ${p.alt.slice(0, 110)}  (${p.query})`);
    console.log(`            ${p.page}`);
  }
  if (failed.length) console.log('\nnot searched: ' + failed.join('; '));
  if (against) console.log(`
${against} left out: the title or categories contradict the brief's words (antique or museum pieces for modern goods, dried for fresh)`);
  if (offCraftN) console.log(`\n${offCraftN} left out: the title and categories name no pottery (stoneware, ceramic, glaze, clay)`);
  if (museum) console.log(`\n${museum} left out: museum catalogue pieces (museum, dynasty, period, accession, century or an old year in the title, categories or credit), never a living maker's stand-in`);
  if (offRooms) console.log(`\n${offRooms} left out: the title or categories name a restaurant, cafe, bar, hotel, shop, brand or a person, not a room of a home`);
  if (queries.some(forProject)) console.log(`\na named project or building is searched whole (${queries.filter(forProject).map((q) => `"${wholeQuery(q)}"`).join(', ')}): its picture shows all of it, from outside or as the room it is${parts ? `; ${parts} left out, a part or a material only (a wall, bricks, a window, a texture)` : ''}`);
  if (named.length && queries.some(partOnly)) console.log(`\nthe brief names ${named.length} projects (${named.map((it) => it.name).join('; ')}): search each as a whole building ("${wholeQuery(named[0].name.replace(/^(?:a|an|the|our)\s+/i, '').split(/\s+in\s+/)[0])}"), never a wall or a material as its picture; a material close-up is a detail beside the building's own photograph at most`);
  if (!keep.length) { console.log(`nothing fits: other words (the subject plainly, "bicycle workshop", "hotel room"), --min 1200, or leave the slot to the client's own photograph or type`); if (rooms) console.log(DRAWN); return; }
  console.log(`\n- candidates only: open each page and look at the file full size. Keep a frame only when it shows the subject sharp, in plain colour, with no readable name, logo or sign of another business, no face shown as the client's staff or guests, no landmark passed off as the client's place; one light and grade across the set (references/photos.md, Live search)
- every frame used is a STAND-IN: list it in the build report with the client's photograph to shoot in its place; nothing on the page says so (no caption); write its alt text new, the file's title names someone else's place
- kept in ${slash(foundFile(out))}; fetch takes the ids like library ids:
  node ${cmdPath(path.join(HERE, 'photos.mjs'))} fetch ${keep.slice(0, 3).map((p) => p.id).join(',')} --out ${out === '.' ? '.' : cmdPath(out)}   (the ids you kept; --hero <id> for the lead)`);
}

// ------------------------------------------------------------------ list
// what pick may deal at all (the options narrow it further)
const dealable = (p, T) => !p.cliche && !p.weak && p.quality >= 7 && p.people !== 'figure' && (!T.only || T.only.includes(p.subject));
// what --draft-lead may open a page with (a landscape frame of the trade's lead subjects, not another business's room)
const leadable = (p, T) => dealable(p, T) && p.lead && T.lead.includes(p.subject) && p.orientation === 'landscape' && !p.moodOnly;
// how many library frames may lead a draft of this trade (pick's lead: rated 8 or more, never soft, wide, of the trade's
// lead subjects): 0 for a word the library holds no trade for (a restaurant, a potter), null for no word. start.mjs deals
// a photograph hero to a page without the client's own photographs only when one is there (fix-31; r14 Osteria: a photo
// hero dealt, and the library had no hero photograph to give it)
export function leadsFor(word) {
  if (!word || typeof word !== 'string') return null;
  const trade = lib.trades[word] ? word : PIZZA.test(word) ? 'pizza' : NONE.test(word) ? null : (ALIAS.find(([re]) => re.test(word)) || [])[1];
  const T = trade && lib.trades[trade];
  if (!T) return 0;
  return lib.photos.filter((p) => p.trades.includes(trade) && leadable(p, T) && !p.soft && p.quality >= LEAD_MIN).length;
}
const LAND_SUBJECTS = new Set(['landscape', 'road', 'street', 'sky']);
function listPlaces() {
  const n = new Map();
  for (const p of lib.photos) if (p.where && !p.weak && p.quality >= 7) for (const w of p.where) n.set(w, (n.get(w) || 0) + 1);
  console.log('place names the library knows (--place takes one as written, most exact first: "Westfjords, Iceland"; a frame is dealt when its source names your place or one inside it):');
  for (const [w, c] of [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) console.log('  ' + w.padEnd(24) + c);
}
function list() {
  if (opt('places')) return listPlaces();
  const t = opt('trade');
  if (!t) {
    if (opt('json')) { console.log(JSON.stringify(lib.trades, null, 1)); return; }
    console.log(`${lib.photos.length} photographs. Trades (--trade):`);
    for (const [id, T] of Object.entries(lib.trades)) {
      const ps = lib.photos.filter((p) => p.trades.includes(id) && dealable(p, T));
      const details = ps.filter((p) => isDetailIn(p, id)).length, land = ps.filter((p) => LAND_SUBJECTS.has(p.subject)).length;
      const subj = {}; for (const p of ps) subj[p.subject] = (subj[p.subject] || 0) + 1;
      console.log(`  ${id.padEnd(9)} ${String(ps.length).padStart(3)} (${details} detail frames dealt by default, ${land} land with --own-land, ${ps.filter((p) => leadable(p, T)).length} can lead with --draft-lead)  ${T.for}${T.shopOnly ? ' [--shop only]' : ''}${id === 'workshop' ? ' [one craft: name it in --trade, e.g. blacksmith, weaving, letterpress]' : ''}\n            ${Object.entries(subj).map(([k, v]) => `${k} ${v}`).join(', ')}${id === 'workshop' ? '; by craft: ' + CRAFTS.filter(([c]) => !['dental', 'massage', 'sauna', 'yoga'].includes(c)).map(([c]) => `${c} ${ps.filter((p) => p.craft === c && isDetailIn(p, id)).length}`).join(', ') : ''}${details <= 3 ? '  [thin: a page gets at most ' + details + ', the rest is for photographs of the client]' : ''}`);
    }
    console.log('  a physical product without its own photographs: none (pick --product-without-photos says what to show instead)');
    return;
  }
  const trade = tradeOf(t);
  if (trade === '__product') { console.log(PRODUCT); return; }
  const ps = lib.photos.filter((p) => p.trades.includes(trade));
  if (opt('json')) { console.log(JSON.stringify(ps, null, 1)); return; }
  const T = lib.trades[trade];
  console.log(`${trade}: ${ps.length} photographs. ${T.for}.\nshow: ${T.show}\nnever: ${T.never}\n`);
  for (const p of ps.sort((a, b) => a.subject.localeCompare(b.subject) || (b.lead - a.lead))) {
    const flags = [leadable(p, T) ? 'lead (a place page, or --draft-lead)' : '', dealable(p, T) && LAND_SUBJECTS.has(p.subject) ? 'land: only when the --brief or --place names its region' : '', dealable(p, T) && !isDetailIn(p, trade) && !LAND_SUBJECTS.has(p.subject) ? 'not a detail: only as a --draft-lead lead' : '', p.cliche ? 'stock shot, never dealt' : '', p.weak ? 'weak, never dealt' : '', p.soft ? 'soft: never dealt, under 60% of the width at most' : '',
      p.quality < 7 ? `rated ${p.quality}, never dealt` : '', p.people === 'figure' ? 'a figure in it, never dealt' : '', T.only && !T.only.includes(p.subject) ? 'not dealt to this trade' : '', p.needsSetting ? 'only with a --setting that names its terrain' : '', p.mono ? 'b/w' : '', p.night ? 'night' : '', p.warm ? 'warm coast' : '', p.shows ? `shows a ${p.shows} (--shop)` : '', p.where ? 'where: ' + p.where.join(', ') : '', p.moodOnly ? 'mood only: never the client\'s premises or product' : '', p.craft ? 'craft: ' + p.craft : '', PD(p) ? 'Public Domain Mark' : '', p.files ? 'files on disk' : '', p.why ? p.why : '', p.people && p.people !== 'figure' ? 'people: ' + p.people : ''].filter(Boolean).join(', ');
    console.log(`${p.id.padEnd(10)} ${p.subject.padEnd(9)} ${p.orientation.padEnd(9)} ${p.tone.padEnd(5)} ${p.alt}${flags ? `  [${flags}]` : ''}`);
  }
}

// ------------------------------------------------------------------ fetch
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Commons serves thumbnails only at its standard widths (330, 500, 960, 1280, 1920, 3840); Picsum at any width
const STEPS = [500, 960, 1280, 1920];
// found.json sits in the project and anyone can edit it: a file is fetched only from Commons' own file host, and a
// library frame only by its number
function fileUrl(p, w) {
  if (p.source !== 'commons') {
    if (!/^\d+$/.test(String(p.id))) throw new Error('not a library frame id');
    const x = Math.min(w, p.width || w); return `https://picsum.photos/id/${p.id}/${x}/${Math.round(x / p.ratio)}`;
  }
  if (!/^https:\/\/upload\.wikimedia\.org\//.test(String(p.url || ''))) throw new Error('not a Commons file');
  if (!p.width || w >= p.width) return p.url;
  const m = /\/commons\/(\w\/\w\w)\/([^/?]+)$/.exec(p.url);
  return m ? `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${w}px-${m[2]}` : p.url;
}
async function download(url) {
  for (let attempt = 0; attempt < 5; attempt++) {
    let r;
    // lib/net.mjs: picsum.photos (and its fastly redirect) or upload.wikimedia.org only, every redirect checked
    try { r = await request(url, { headers: { 'User-Agent': UA, Accept: 'image/*' }, signal: AbortSignal.timeout(60000) }); } catch (e) { if (/^net:/.test(e.message)) throw e; await sleep(1500 * (attempt + 1)); continue; }
    if (r.ok) {
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf[0] === 0xff && buf[1] === 0xd8) return buf;
      throw new Error('not a JPEG');
    }
    if (r.status === 429 || r.status >= 500) { const ra = +(r.headers.get('retry-after') || 0); await sleep(Math.min(30000, ra ? ra * 1000 : 2000 * 2 ** attempt)); continue; }
    throw new Error('HTTP ' + r.status);
  }
  throw new Error('gave up after 5 tries');
}
// the width the browser should fetch for: the shown width, or for a wide photograph cropped into a taller box
// (a hero that fills the screen, a 4:5 frame on a phone) the box's height times the photograph's ratio
// ffmpeg is looked for only when a photograph is converted (lib/proc.mjs hasFfmpeg runs ffmpeg -version once)
// the hero is Recipe 3's top photograph: the full width of the screen and 480 px tall, so the browser is told 100vw, never a vh term
// (a vh term sends a tablet and a 3x phone to the largest file). On a phone a place hero's photograph grows from 4:3 to at most 4:5
// into what its words leave, so its crop is 4:5 (a 4:3 one shown that tall is blown up 1.7x)
const HERO_CROP = { w: 780, h: 975, media: '(max-width: 639px)' }; // PH-28: the phone's crop at twice its width
const kb = (f) => Math.round(fs.statSync(f).size / 1024);
// every ffmpeg input here is opened with -protocol_whitelist file,pipe: a file or the pipe, never a URL, a concat: or a
// playlist's segment (a project's credits.json may list a "photograph" that is anything named .jpg)
// a JPEG as WebP (smaller at the same look) when ffmpeg is on the path. ffmpeg writes to a file, not to pipe:1: on a
// pipe it cannot seek back to fill in the RIFF size, so any WebP over its 32 KB write buffer came out with a size of 0
// and 4 stray bytes, which Chrome and Pillow refuse to decode (#224). The file is in a new folder of its own in the OS
// temp folder (files.mjs makeTempDir), written with -n (never over a file), read back and removed with its folder
export function toWebp(buf) {
  if (!hasFfmpeg()) return null;
  let tmp;
  try { tmp = makeTempDir('taste-skill-webp-'); } catch { return null; } // no temp folder: keep the JPEG
  try {
    const file = path.join(tmp, 'out.webp');
    const r = ffmpeg(['-loglevel', 'error', '-n', '-protocol_whitelist', 'file,pipe', '-i', 'pipe:0', '-c:v', 'libwebp', '-quality', '78', '-compression_level', '6', '-f', 'webp', file], { input: buf });
    const out = r.status === 0 && fs.existsSync(file) ? fs.readFileSync(file) : null;
    return out && out.length > 1000 && out.length < buf.length ? out : null;
  } finally {
    try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 }); } catch { /* a leftover temp folder, not a lost photograph */ }
  }
}
// the phone crop of a hero: cover-cropped to 780x975 around the photograph's focus, from the first file at least that tall
function cropFile(from, to, focus) {
  if (!hasFfmpeg()) return false;
  const [fx, fy] = (focus || '50% 50%').split(/\s+/).map((v) => Math.min(1, Math.max(0, parseFloat(v) / 100)));
  const { w, h } = HERO_CROP;
  const vf = `scale=${w}:${h}:force_original_aspect_ratio=increase:flags=lanczos,crop=${w}:${h}:'(iw-${w})*${fx}':'(ih-${h})*${fy}'`;
  // ffmpeg writes a new file of its own name beside the crop (-n: never over a file), renamed over it: never through a link
  const tmp = path.join(path.dirname(to), `.${path.basename(to)}.${process.pid}.${Math.random().toString(36).slice(2, 10)}.webp`);
  const r = ffmpeg(['-loglevel', 'error', '-n', '-protocol_whitelist', 'file,pipe', '-i', from, '-vf', vf, '-c:v', 'libwebp', '-quality', '74', '-compression_level', '6', tmp]);
  if (r.status !== 0 || !fs.existsSync(tmp)) { try { fs.rmSync(tmp, { force: true }); } catch { /* none */ } return false; }
  try { moveFile(tmp, to); } catch { try { fs.rmSync(tmp, { force: true }); } catch { /* left */ } return false; }
  return fs.existsSync(to);
}
// a smaller width of a library frame for small slots (a card in a row, a thumbnail): scaled from its smallest file
// (perf.mjs counts a file over 2.2x its shown width as oversized: a 1200 alone is over for any slot under 546px, so
// the row and thumbnail slots take the 300 and 600; r11 Haus Alma made these by hand with ffmpeg)
const SMALL_STEPS = [300, 600];
function scaleFile(from, to, w) {
  if (!hasFfmpeg()) return false;
  const tmp = path.join(path.dirname(to), `.${path.basename(to)}.${process.pid}.${Math.random().toString(36).slice(2, 10)}.webp`);
  const r = ffmpeg(['-loglevel', 'error', '-n', '-protocol_whitelist', 'file,pipe', '-i', from, '-vf', `scale=${w}:-2:flags=lanczos`, '-c:v', 'libwebp', '-quality', '76', '-compression_level', '6', tmp]);
  if (r.status !== 0 || !fs.existsSync(tmp)) { try { fs.rmSync(tmp, { force: true }); } catch { /* none */ } return false; }
  try { moveFile(tmp, to); } catch { try { fs.rmSync(tmp, { force: true }); } catch { /* left */ } return false; }
  return fs.existsSync(to);
}
function sizesFor(p, hero, wide) {
  const r = Math.max(1, Math.round(p.ratio * 100) / 100);
  // a hero without its phone crop: on a phone the file must cover a 4:5 box (the place hero grows to it), so its width there is the box's height times the ratio
  if (hero) return hero === 'crop' ? '100vw' : `(max-width: 639px) ${Math.ceil(r * 125)}vw, 100vw`;
  if (wide) return 'auto, 100vw';
  // any other picture is lazy: sizes auto (its own laid-out width picks the file; system.js sets that width in px before
  // it fetches the lazy ones), the list after it for a browser without auto
  if (p.orientation === 'landscape' && !p.wide) return `auto, (max-width: 639px) ${Math.round(r * 125)}vw, (max-width: 1023px) 100vw, 50vw`;
  return 'auto, (max-width: 1023px) 100vw, 50vw';
}
// the hero's marks from the plan beside --out (plan.json hero, heroForm, opening): class="hero__bg" where the dealt hero's
// photograph fills it, and where an opening is dealt that moves or holds the hero's picture (assets/openings) its marks:
// data-op-picture (openings.js moves a <picture> by its img; clean-8c item 1, r24 Kalkhof and Osteria) and, for the
// camera push, data-op-focus at the photograph's focus
function heroMarks(out, p) {
  let plan = null;
  try { plan = JSON.parse(fs.readFileSync(path.join(out, '.taste-skill', 'plan.json'), 'utf8')); } catch { return { attrs: '', note: '' }; }
  const bleed = BLEED_HEROES.includes(plan.hero) || (plan.hero === 'place' && plan.heroForm === 'bleed');
  const op = plan.opening && plan.opening.id;
  const moves = ['shrink-into-intro', 'camera-push', 'sheet-rises'].includes(op);
  const focus = op === 'camera-push' && p && p.focus ? String(p.focus).split(/\s+/).map((v) => parseFloat(v)).filter((v) => !isNaN(v)) : [];
  const attrs = (bleed ? ' class="hero__bg"' : '') + (moves ? ' data-op-picture' : '') + (focus.length === 2 ? ' data-op-focus="' + focus.join(' ') + '"' : '');
  const next = op && plan.opening.row ? ' and data-op-next on ' + plan.opening.row : '';
  const note = !op ? '' : moves ? `  <!-- the opening ${op} (the plan's opening line): data-opening="${op}" on the hero's section${next}; this picture is the one it ${op === 'sheet-rises' ? 'holds' : 'moves'}${op === 'shrink-into-intro' ? '; the photographs on the way: img[data-op-cross] beside it, alt=""' : ''} -->`
    : `  <!-- the opening ${op} (the plan's opening line): ${op === 'reel-from-words' ? "this picture goes in the headline's [data-op-reel]" : "it builds on the product's cut-out, not this picture"} -->`;
  return { attrs, note, bleed };
}
const LIB_DIR = path.join(HERE, '..', 'assets', 'photos');
// a file fetch copies or writes: a plain name (letters, digits, dot, dash, underscore) that resolves inside its folder, never a path
const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,159}$/;
function fileIn(dir, name) {
  const base = path.resolve(dir), to = path.resolve(base, String(name));
  if (!SAFE_NAME.test(String(name)) || path.dirname(to) !== base) throw new Error('refused the file name ' + JSON.stringify(String(name).slice(0, 60)) + ': not a plain name inside ' + slash(base));
  return to;
}
const libFile = (f) => fileIn(path.join(LIB_DIR, 'img'), String(f.file).replace(/^img\//, ''));
// the page's images together (perf.mjs: WARN above 1,200 KiB, FAIL above 2,400 KiB at 1440; references/perf.md). Counted: the file each
// photograph of the folder loads on a 1440 screen (a hero at 2x the full width: its largest; any other at 2x half the width: 1440 wide, else its largest); the phone crop is not
const PAGE_KIB = { warn: 1200, fail: 2400 };
function pageWeight(dir, photos) {
  const rows = [], crop = /\d+x\d+\.\w+$/;
  for (const c of photos) {
    const fl = (Array.isArray(c.files) ? c.files : []).filter((n) => SAFE_NAME.test(String(n)) && !crop.test(n)).map((n) => ({ n, w: +(/-(\d+)\.\w+$/.exec(n) || [0, 1e9])[1] || 1e9, p: path.join(dir, n) })).filter((f) => fs.existsSync(f.p)).sort((a, b) => a.w - b.w);
    if (!fl.length) continue;
    const hero = (c.files || []).some((n) => crop.test(n));
    const f = hero ? fl.at(-1) : (fl.find((x) => x.w >= 1440) || fl.at(-1));
    rows.push({ id: c.id, n: f.n, kb: kb(f.p), hero });
  }
  return rows;
}
const escRe = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
async function fetchCmd() {
  const ids = positional().flatMap((x) => x.split(',')).map((x) => x.trim()).filter(Boolean);
  const out = opt('out');
  if (!ids.length || !out || out === true) die('usage: photos.mjs fetch <id,id,...> --out <site folder> [--hero <id>] [--big <id>] [--lqip] [--dir assets/img]');
  const hero = new Set(String(opt('hero', '')).split(',').filter(Boolean));
  const bigger = new Set(String(opt('big', '')).split(',').filter(Boolean)); // a full-bleed band: the largest file too
  const lqip = !!opt('lqip');
  const rel = String(opt('dir', 'assets/img')).replace(/\\/g, '/').replace(/\/$/, '');
  const dir = path.join(out, rel);
  ensureDir(dir);
  const credFile = path.join(dir, 'credits.json');
  let cred = { note: 'Credits for the photographs in this folder: photos.mjs credits prints the footer block for the ones the pages use.', photos: [] };
  try { cred = JSON.parse(fs.readFileSync(credFile, 'utf8')); } catch { /* new */ }
  if (!cred || typeof cred !== 'object' || Array.isArray(cred)) cred = { photos: [] };
  cred.photos = goodCredits(cred, credFile); // an entry with a link of its own is dropped from credits.json, not written back
  const failed = [], tags = [], saved = [];
  // a live search's results (photos.mjs search, .taste-skill/found.json in the site folder or here) fetch like library frames
  const found = readFound(out, '.');
  // the page's one light (clean-6a item 1): --band, else the plan beside --out (plan.json grade { id, light }); each
  // saved frame is measured and named when it falls outside it
  const band = bandFor(out);
  const grading = !!band && !opt('no-grade') && hasFfmpeg();
  const offBand = [];
  for (const id of ids) {
    const p = byId.get(id) || found.get(id);
    if (!p) { failed.push(id + (found.refused.has(id) ? ': refused, its .taste-skill/found.json entry is not one photos.mjs search writes (' + found.refused.get(id) + ')' : /^f\d+$/.test(id) ? ': not in .taste-skill/found.json (run photos.mjs search with the same --out first)' : ': not in the library')); continue; }
    if (p.weak) { failed.push(id + ': never dealt' + (p.why ? ' (' + p.why + ')' : '')); continue; }
    // a frame marked soft (out of focus at full size) is never a picture 60% of the width or more: never the hero or a
    // full-width band (clean-10b item 1; r26 Osteria: the soft long table m61911937 fetched by id and shown full bleed)
    if (p.soft && (hero.has(id) || bigger.has(id))) { failed.push(id + ': refused, marked soft (out of focus at full size): never the hero or a full-width band (--' + (hero.has(id) ? 'hero' : 'big') + '); a row or half-width picture at most, under 60% of the width (the gate FAILs one shown wider: photo-soft)'); continue; }
    const H = LINK_HOSTS[p.source];
    if (!H || !okUrl(p.page, H.page) || (p.licenceUrl && !okUrl(p.licenceUrl, H.licence))) { failed.push(id + ': refused, its page or licence link is not an http(s) link on its source\'s own host'); continue; }
    const isHero = hero.has(id);
    let files = [], names = [], srcName, srcW;
    try {
      if (p.files && byId.get(id) === p) {
        // a file of the library (a shipped frame only, never a found.json entry): copied, no download. The hero gets every size, any other photograph its 1200 (and the largest with --big)
        const have = p.files.filter((f) => fs.existsSync(libFile(f)));
        if (!have.length) throw new Error('its files are missing from assets/photos/img');
        let use = isHero ? have : have.filter((f) => f.w <= 1280);
        if (!use.length) use = [have[0]];
        if (bigger.has(id) && !isHero) use = [...use, have.at(-1)];
        use = [...new Map(use.map((f) => [f.w, f])).values()].sort((x, y) => x.w - y.w);
        for (const f of use) {
          const name = 'photo-' + id + '-' + f.w + path.extname(f.file);
          copyFile(libFile(f), fileIn(dir, name));
          files.push({ file: name, w: f.w, kb: Math.round(fs.statSync(fileIn(dir, name)).size / 1024) });
        }
        // any picture but the hero also gets a 300 and a 600 for the small slots (ffmpeg; without it the srcset starts at the library's smallest)
        if (!isHero) for (const w of SMALL_STEPS.filter((x) => x < files[0].w).reverse()) {
          const name = 'photo-' + id + '-' + w + '.webp';
          if (scaleFile(fileIn(dir, files[0].file), fileIn(dir, name), w)) files.unshift({ file: name, w, kb: kb(fileIn(dir, name)) });
        }
      } else {
        const big = Math.min(isHero || bigger.has(id) ? 1920 : 1280, p.width || 1920);
        const sizes = [...STEPS.filter((w) => w < big), big];
        fileIn(dir, 'photo-' + id + '.webp'); // the id makes the file names: refused before anything is downloaded
        for (const w of sizes) {
          let buf;
          try { buf = await download(fileUrl(p, w)); }
          catch (error) {
            // If a server lacks just the extra rendition, preserve the
            // previous full set. All regular download checks still apply.
            if (isHero || !bigger.has(id) || files.at(-1)?.w !== 1280 || error.message !== 'HTTP 404') throw error;
            console.warn(id + ': ' + w + ' unavailable (HTTP 404). Retained sizes up to 1280.');
            continue;
          }
          const webp = toWebp(buf); // WebP when ffmpeg is on the path (PH-27), else the JPEG as served
          if (webp) buf = webp;
          const ext = webp ? '.webp' : '.jpg';
          const file = w === big ? 'photo-' + id + ext : 'photo-' + id + '-' + w + ext;
          writeFile(fileIn(dir, file), buf);
          files.push({ file, w, kb: Math.round(buf.length / 1024) });
          if (p.source === 'commons') await sleep(700); // Commons answers 429 to quick runs
        }
      }
    } catch (e) { failed.push(id + ': ' + e.message); continue; }
    // weight caps (PH-27): a file over the cap (hero 400 KB, any other 250 KB) is left out of the srcset and deleted, unless every file is over
    const capKb = isHero ? 400 : 250, dropped = [];
    if (files.some((f) => f.kb <= capKb)) {
      for (const f of files.filter((x) => x.kb > capKb)) { fs.rmSync(path.join(dir, f.file), { force: true }); dropped.push(f); }
      files = files.filter((f) => f.kb <= capKb);
    }
    const src = isHero ? (files.find((f) => f.w >= 1440) || files.at(-1)) : files.at(-1);
    srcName = src.file; srcW = src.w;
    // the hero's phone crop (PH-28): 780x975 around the subject, for a <picture> source at 639px and under
    let crop = null;
    if (isHero) {
      const from = files.find((f) => f.w / p.ratio >= HERO_CROP.h) || files.at(-1), name = 'photo-' + id + '-' + HERO_CROP.w + 'x' + HERO_CROP.h + '.webp';
      if (cropFile(fileIn(dir, from.file), fileIn(dir, name), p.focus)) crop = { file: name, kb: kb(fileIn(dir, name)) };
    }
    names = [...files.map((f) => f.file), ...(crop ? [crop.file] : [])];
    cred.photos = cred.photos.filter((x) => x.id !== id);
    cred.photos.push({ file: srcName, files: names, id, alt: p.alt, ...(p.where ? { where: p.where.join(', ') } : {}), by: p.by, licence: p.licence, licenceUrl: p.licenceUrl, page: p.page, source: p.source === 'commons' ? 'Wikimedia Commons' : 'Unsplash' });
    const dimensions = imageSize(fs.readFileSync(fileIn(dir, srcName)));
    const h = dimensions?.[1] || Math.round(srcW * (p.height / p.width || 1 / p.ratio));
    srcW = dimensions?.[0] || srcW;
    const srcset = files.map((f) => rel + '/' + f.file + ' ' + f.w + 'w').join(', ');
    const style = [p.focus ? 'object-position: ' + p.focus : '', lqip && p.lqip ? 'background: center / cover url(' + p.lqip + ')' : ''].filter(Boolean).join('; ');
    tags.push('<img src="' + rel + '/' + srcName + '" srcset="' + srcset + '" sizes="' + sizesFor(p, isHero && (crop ? 'crop' : 'whole'), bigger.has(id)) + '" width="' + srcW + '" height="' + h + '" alt="' + escH(p.alt) + '"' + (isHero ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' + (isHero && !crop ? ' data-phone-fill' : '') + ' data-source="' + (p.standIn ? 'stand-in' : 'library-057') + '" data-subject="' + escH(p.subject) + '"' + (p.soft ? ' data-soft' : '') + (style ? ' style="' + style + '"' : '') + '>' + (p.wide ? '  <!-- wide: style="--ratio: 66.7%" on its frame -->' : ''));
    const marks = isHero ? heroMarks(out, p) : { attrs: '', note: '' };
    if (crop) { const i = tags.length - 1; tags[i] = '<picture' + marks.attrs + ' data-phone-fill><source media="' + HERO_CROP.media + '" srcset="' + rel + '/' + crop.file + ' ' + HERO_CROP.w + 'w" sizes="100vw">' + tags[i] + '</picture>'; }
    else if (marks.attrs) tags[tags.length - 1] = tags[tags.length - 1].replace(/^<img /, '<img' + marks.attrs + ' ');
    // where the hero's tag goes: a full-bleed photograph (hero--place, hero--photo, the bleed heroes) is the section's one layer
    if (isHero && marks.bleed) tags[tags.length - 1] += "  <!-- the dealt hero's photograph layer: a direct child of the section beside its .wrap -->" + marks.note;
    else if (isHero) tags[tags.length - 1] += (crop ? '  <!-- full-bleed (hero--place, hero--photo): <picture class="hero__bg">, a direct child of the section beside its .wrap; in a frame (.hero__media): as printed -->'
      : '  <!-- full-bleed (hero--place, hero--photo): <img class="hero__bg">, a direct child of the section beside its .wrap; in a frame (.hero__media): as printed -->') + marks.note;
    console.log('saved ' + files.map((f) => f.file + ' (' + f.kb + ' KB)').join(', ') + '  ' + p.orientation + ' ' + p.ratio + '  ' + p.alt);
    if (dropped.length) console.log('  left out (over the ' + capKb + ' KB ' + (isHero ? 'hero' : 'image') + ' cap): ' + dropped.map((f) => f.w + 'w ' + f.kb + ' KB').join(', '));
    const over = files.filter((f) => f.kb > capKb);
    if (over.length) console.log('  over the weight cap (' + capKb + ' KB): ' + over.map((f) => f.file + ' ' + f.kb + ' KB').join(', ') + ' (every file of this photograph is over it: pick another, or re-encode it)');
    if (isHero && srcW < 1440) console.log('  the hero is ' + srcW + ' wide: a 1440 screen at 2x would want 2880, which the library does not hold (PH-27); the page keeps the largest file within the cap');
    if (isHero && !crop) console.log('  no phone crop: ffmpeg is not on the path (the phone sizes term on the img fetches a file that covers a 4:5 box at 390 until a 780x975 crop exists)');
    if (!isHero && !p.files && p.source === 'commons' && !hasFfmpeg()) console.log('  JPEG: ffmpeg is not on the path, so no WebP (PH-27 asks for WebP or AVIF)');
    if (p.standIn) console.log('  a live search result: a STAND-IN for the client\'s own photograph; list it in the build report, write its alt text new');
    if (p.soft) console.log('  SOFT: out of focus at full size: a row or half-width picture only, under 60% of the screen width (never a bleed, a held stage grown to the width or the hero); the gate FAILs it shown wider (photo-soft)');
    if (band && hasFfmpeg() && !grading) { const why = outOfBand(fileLight(fileIn(dir, srcName)), band); if (why) { offBand.push(id); console.log('  OUTSIDE the page\'s one light (' + bandWords(band) + '): ' + why + '; take a frame in the page\'s light, or leave it out'); } }
    saved.push(id);
  }
  writeJson(credFile, cred);
  // the grade (clean-8b item 1): every photograph of the folder, these and the ones fetched before, into the page's one
  // light, solved as one set; the originals kept in <dir>/original. Then each saved frame is judged as graded
  if (grading && saved.length) {
    const g = gradeFolder(dir, band, cred);
    console.log('\n' + gradeReport(g, band, dir, out));
    for (const r of g.rows.filter((x) => saved.includes(x.id) && x.why)) { offBand.push(r.id); console.log('  OUTSIDE the page\'s one light (' + bandWords(band) + ') after the grade: ' + r.id + ': ' + r.why + '; take a frame in the page\'s light, or leave it out'); }
  } else if (band && saved.length && !opt('no-grade')) console.log('\nnot graded: ffmpeg is not on the path (photos.mjs grade brings the photographs into the page\'s one light once it is)');
  else if (!band && saved.length) console.log('\nnot graded: no plan.json grade beside --out and no --band (photos.mjs grade --out <site folder> --band day,warm grades them into one light)');
  // the shared recent file: the next build on this machine puts these frames behind the fresh ones
  const recentLog = readRecent();
  if (recentLog && saved.length) { recentLog.fetched = [...(Array.isArray(recentLog.fetched) ? recentLog.fetched.filter((x) => !saved.includes(x)) : []), ...saved].slice(-120); writeRecent(recentLog); }
  console.log('\nwrote to ' + slash(dir) + '/ (' + rel + '/ in the site folder ' + slash(out) + '; a page in that folder loads them as ' + rel + '/<file>)');
  const wt = pageWeight(dir, cred.photos), total = wt.reduce((a, r) => a + r.kb, 0), n = (v) => v.toLocaleString('en');
  if (wt.length) {
    const verdict = total > PAGE_KIB.fail ? 'FAIL: perf.mjs fails a page whose images pass ' + n(PAGE_KIB.fail) + ' KiB; drop a photograph or its largest file'
      : total > PAGE_KIB.warn ? 'WARN: perf.mjs warns above ' + n(PAGE_KIB.warn) + ' KiB (it fails above ' + n(PAGE_KIB.fail) + ')' : 'PASS';
    console.log('\npage images at 1440 (the file each of the ' + wt.length + ' photograph' + (wt.length === 1 ? '' : 's') + ' in this folder loads, the hero at 2x): about ' + n(total) + ' KiB of ' + n(PAGE_KIB.fail) + ' - ' + verdict);
    if (total > PAGE_KIB.warn) console.log('  heaviest: ' + [...wt].sort((a, b) => b.kb - a.kb).slice(0, 3).map((r) => r.n + ' ' + r.kb + ' KiB').join(', '));
  }
  if (tags.length) console.log('\nKeep data-source, data-subject and any data-phone-fill. Let only the hero load eagerly. Leave other pictures lazy with sizes="auto, ...". --big gives a full-width fallback. For hidden rows without system.js see references/photos.md.\n' + tags.join('\n'));
  console.log('\n' + slash(credFile) + '\nonce the page\'s markup uses these files (credits reads the page for them, so not before): node ' + cmdPath(path.join(HERE, 'photos.mjs')) + ' credits --out ' + cmdPath(out) + (rel !== 'assets/img' ? ' --dir ' + rel : '') + ' prints the footer credits for the photographs it uses');
  if (offBand.length) console.log('\noutside the page\'s one light (' + bandWords(band) + '): ' + offBand.join(', ') + ': the gate FAILs a photograph outside it (photo-band)' + (grading ? '; the grade could not bring it in' : ''));
  if (failed.length) { console.log('\nnot saved:\n' + failed.join('\n')); process.exitCode = 1; }
}
// the footer holds ONE line that links the credits page; the list of photographers, licences and source pages is a block of its own
// (credits.html), never one link per photograph in the footer (a credit wall: the judges marked 18 and 20 links)
const escH = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const creditSources = (list) => [...new Set(list.map((c) => c.source))].sort().join(' and ');
function creditLine(list, href) {
  return '<a class="credits" href="' + escH(href) + '">Photographs via ' + escH(creditSources(list)) + '</a>';
}
// credits.json sits in the site folder and anyone can edit it: an entry is credited only when its source is one fetch writes and its
// page and licence links are http(s) on that source's own host (LINK_HOSTS); any other is skipped with one warning line
const CREDIT_HOSTS = { 'Wikimedia Commons': LINK_HOSTS.commons, Unsplash: LINK_HOSTS.unsplash };
function creditWhy(c) {
  if (!c || typeof c !== 'object' || typeof c.id !== 'string' || !c.id) return 'not an entry';
  const H = Object.hasOwn(CREDIT_HOSTS, c.source) ? CREDIT_HOSTS[c.source] : null;
  if (!H) return 'its source is not Wikimedia Commons or Unsplash';
  if (!okUrl(c.page, H.page)) return 'its page is not an http(s) link on ' + H.page.join(' or ');
  if (c.licenceUrl && !okUrl(c.licenceUrl, H.licence)) return 'its licenceUrl is not an http(s) link on ' + H.licence.join(' or ');
  return '';
}
const goodCredits = (cred, file) => (Array.isArray(cred && cred.photos) ? cred.photos : []).filter((c) => {
  const why = creditWhy(c);
  if (why) console.warn('photos: skipped ' + JSON.stringify(String(c && c.id).slice(0, 40)) + ' in ' + slash(file) + ': ' + why);
  return !why;
});
function creditList(list) {
  const set = [...new Set(list.map((c) => c.source))];
  const via = (c) => (set.length > 1 && !(c.source === 'Wikimedia Commons' && noAuthor(c.by)) ? (c.source === 'Unsplash' ? ' on Unsplash' : ', via Wikimedia Commons') : '');
  const items = list.map((c) => c.source === 'Wikimedia Commons'
    ? '<li><a href="' + escH(c.page) + '">' + escH(commonsBy(c.by)) + '</a>, ' + (c.licenceUrl ? '<a href="' + escH(c.licenceUrl) + '">' + escH(c.licence) + '</a>' : escH(c.licence)) + (c.adapted ? ', adapted' : '') + via(c) + '</li>'
    : '<li><a href="' + escH(c.page) + '">' + escH(c.by) + '</a>' + (c.adapted ? ', adapted' : '') + via(c) + '</li>');
  return '<section class="credits-list" id="credits" aria-labelledby="credits-h">\n  <h1 id="credits-h">Photograph credits</h1>\n  <ul>\n    ' + items.join('\n    ') + '\n  </ul>\n</section>';
}
// the same list as plain text (a report, a README): the one footer line, then every photograph
function creditText(list) {
  const line = 'Photographs via ' + creditSources(list);
  return [line, ...list.map((c) => '- ' + (c.source === 'Wikimedia Commons' ? commonsBy(c.by) : c.by) + (c.source === 'Wikimedia Commons' ? ', ' + c.licence + (c.licenceUrl ? ' (' + c.licenceUrl + ')' : '') : '') + (c.adapted ? ', adapted' : '') + ', ' + c.page + (c.where ? ' [' + c.where + ']' : ''))].join('\n');
}
// the credits page: the site's own legal-page shell (privacy.html, terms.html, else the first other page) with its main replaced by the list
function creditsPage(out, name, list, brand) {
  const shells = ['privacy.html', 'terms.html', 'imprint.html'].concat(fs.readdirSync(out).filter((f) => f.endsWith('.html')));
  const shellFile = shells.find((f) => f !== name && fs.existsSync(path.join(out, f)));
  const body = creditList(list).replace(/^/gm, '  ');
  if (shellFile) {
    let h = fs.readFileSync(path.join(out, shellFile), 'utf8');
    const main = /<main\b([^>]*)>[\s\S]*?<\/main>/i;
    if (main.test(h)) {
      h = h.replace(main, (m, attrs) => '<main' + attrs + '>\n  <p><a class="link" href="index.html">' + escH(brand) + '</a></p>\n' + body + '\n</main>');
      h = h.replace(/<title>[^<]*<\/title>/i, () => '<title>' + escH(brand) + ': photograph credits</title>').replace(/(<meta name="description" content=")[^"]*"/i, (m, a) => a + 'The photographers, licences and source pages of the photographs on the ' + escH(brand) + ' website."');
      return h;
    }
  }
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>' + escH(brand) + ': photograph credits</title>\n<link rel="stylesheet" href="assets/system.css">\n</head>\n<body>\n<main class="wrap">\n  <p><a class="link" href="index.html">' + escH(brand) + '</a></p>\n' + body + '\n</main>\n</body>\n</html>\n';
}
// credits: the footer line and the list block for the photographs the pages really use (a fetched file left out of the page is not credited)
function creditsCmd() {
  const out = opt('out');
  if (!out || out === true) die('usage: photos.mjs credits --out <site folder> [--dir assets/img] [--page index.html] [--adapted id,id] [--href credits.html] [--write] [--text]');
  const dir = path.join(out, opt('dir', path.join('assets', 'img')));
  let cred;
  try { cred = JSON.parse(fs.readFileSync(path.join(dir, 'credits.json'), 'utf8')); } catch { die('no credits.json in ' + dir + ': fetch first'); }
  const href = opt('href') && opt('href') !== true ? String(opt('href')) : 'credits.html';
  const pages = opt('page') && opt('page') !== true ? [path.join(out, opt('page'))] : fs.readdirSync(out).filter((f) => f.endsWith('.html') && f !== href).map((f) => path.join(out, f));
  const html = pages.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const adapted = new Set(String(opt('adapted', '')).split(',').filter(Boolean));
  const on = (c) => new RegExp('photo-' + escRe(c.id) + '(?![0-9A-Za-z])').test(html);
  const fine = goodCredits(cred, path.join(dir, 'credits.json'));
  const used = fine.filter(on).map((c) => ({ ...c, adapted: adapted.has(c.id) }));
  const unused = fine.filter((c) => !on(c)).map((c) => c.id);
  if (!used.length) die('none of the fetched photographs is on the page');
  const line = creditLine(used, href);
  const text = /<a [^>]*>(.*?)<\/a>/.exec(line)[1];
  if (opt('text')) console.log(creditText(used));
  else if (opt('write')) {
    const brand = ((/<title>([^<:]*)/i.exec(html) || [])[1] || 'Home').trim() || 'Home';
    writeFile(path.join(out, href), creditsPage(out, href, used, brand));
    console.log('wrote ' + path.join(out, href) + ' (' + used.length + ' credits, in the site\'s legal-page shell)\n\nthe footer line, in the legal row (the only credit in the footer):\n' + line);
  } else {
    console.log('1. the footer line, in the legal row (replacing starter.html\'s credits block): ONE line, no credit per photograph\n\n' + line + '\n\n2. the list: its own page (' + href + ', or: node ' + cmdPath(path.join(HERE, 'photos.mjs')) + ' credits --out ' + cmdPath(out) + (opt('dir') && opt('dir') !== true ? ' --dir ' + opt('dir') : '') + ' --write) or a block outside the footer\n\n' + creditList(used));
    console.log('\n(never a credit under a picture, never a link per photograph in the footer: consistency.mjs FAILs both)');
  }
  if (text.length > 110) console.log('WARNING: the footer line is ' + text.length + ' characters (110 at most): name the sources only');
  if (unused.length) console.log('not on the page, so not credited (delete their files): ' + unused.join(', '));
  // every photograph the pages use has its credit: one entry each, counted against the files the markup loads
  const onPage = [...new Set([...html.matchAll(/photo-([a-z]?\d+)(?![0-9A-Za-z])/g)].map((m) => m[1]))];
  const bare = onPage.filter((id) => !fine.some((c) => c.id === id));
  console.log(onPage.length + ' photographs on the page, ' + used.length + ' credited' + (bare.length ? '; NOT CREDITED (no entry in credits.json: fetch them with photos.mjs fetch, or credit them by hand): ' + bare.map((id) => 'photo-' + id).join(', ') : ''));
  const unknown = used.filter((c) => c.source === 'Wikimedia Commons' && noAuthor(c.by));
  if (unknown.length) console.log('no author on Commons, credited as "' + UNKNOWN_BY + '": ' + unknown.map((c) => c.id).join(', '));
}

// ------------------------------------------------------------------ measure (the library's upkeep)
// a frame's grade, read from its own pixels: the 1200 file scaled to 16x16 by area (ffmpeg), its mean red, green and
// blue. warmth = (red - blue) / 255 (a golden evening frame +0.15, a blue sky -0.1), luma = its mean luminance (0-1).
// pick keeps a page's frames near the first one's warmth (GRADE_SPAN), so one page never sets a cold blue frame beside
// warm clay ones. Frames with no file on disk (an older remote frame) carry no grade and are ranked as any grade.
export function gradeOf(rgb) {
  const n = Math.floor(rgb.length / 3); if (!n) return null;
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < n * 3; i += 3) { r += rgb[i]; g += rgb[i + 1]; b += rgb[i + 2]; }
  r /= n; g /= n; b /= n;
  const round = (x) => Math.round(x * 100) / 100;
  return { warmth: round((r - b) / 255), luma: round((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255) };
}
// a picture file's light (lib/photo-band.mjs lightOf): 48x48 by area with its alpha, so a cut-out on a transparent ground
// reads as one; null without ffmpeg or a readable file
export function fileLight(file) {
  const r = ffmpeg(['-v', 'error', '-protocol_whitelist', 'file,pipe', '-i', file, '-vf', 'scale=48:48:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgba', 'pipe:1'], { maxBuffer: 1 << 22 });
  return r.status === 0 && r.stdout && r.stdout.length >= 4 ? lightOf(r.stdout, 4) : null;
}
function measureCmd() {
  if (!hasFfmpeg()) die('measure needs ffmpeg on the path');
  let done = 0, failed = 0;
  for (const p of lib.photos) {
    if (!Array.isArray(p.files) || !p.files.length) continue;
    const f = [...p.files].sort((a, b) => a.w - b.w)[0];
    let file; try { file = libFile(f); } catch { failed++; continue; }
    const r = ffmpeg(['-v', 'error', '-protocol_whitelist', 'file,pipe', '-i', file, '-vf', 'scale=16:16:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'], { maxBuffer: 1 << 20 });
    const g = r.status === 0 && r.stdout && r.stdout.length >= 3 ? gradeOf(r.stdout) : null;
    const m = g ? fileLight(file) : null;
    if (!g || !m) { failed++; continue; }
    p.warmth = g.warmth; p.luma = g.luma; p.lstar = m.lstar; p.bstar = m.bstar; p.white = m.white; p.dark = m.dark; p.edge = m.edge; done++;
    if (!opt('write')) console.log(`${p.id.padEnd(12)} warmth ${g.warmth.toFixed(2).padStart(5)}  luma ${g.luma.toFixed(2)}  L* ${String(m.lstar).padStart(4)}  b* ${String(m.bstar).padStart(5)}  white ${m.white.toFixed(2)}  edge ${m.edge.toFixed(2)}  dark ${m.dark.toFixed(2)}  ${p.alt.slice(0, 50)}`);
  }
  if (opt('write')) {
    lib.fields = { ...lib.fields, warmth: 'its grade, measured from its pixels (photos.mjs measure): (mean red - mean blue) / 255; pick keeps the frames of a page within ' + GRADE_SPAN + ' of the first one, so one page holds one colour temperature', luma: 'its mean luminance, 0 to 1, measured with warmth (photos.mjs measure)',
      lstar: 'its light (photos.mjs measure, lib/photo-band.mjs): mean CIELAB L*, 0 to 100; with white and dark it puts the frame in daylight (L* 68 or more, or on studio white), low light (under 38, or 45% near-black) or between (fits either); pick --band keeps a page in one light',
      bstar: 'its mean CIELAB b*: warm over 0, cool under; a warm band takes nothing under -4, a neutral one -10 to 16',
      white: 'the share of its pixels near white (L* 88 or more, chroma under 10): with its edge, a cut-out on studio white, a daylight frame',
      dark: 'the share of its pixels near black (L* under 25)',
      edge: 'the share of its outer ring (3 of 48 pixels deep) near white: with white 0.25 or more, 0.6 or more is a cut-out on studio white (snow or a pale sky is not)' };
    writeJson(LIB_FILE, lib);
  }
  console.log(`measured ${done} frames${failed ? `, ${failed} could not be read` : ''}${opt('write') ? ': written to photos.json' : ' (--write keeps them in photos.json)'}`);
}

// ------------------------------------------------------------------ grade (clean-8b item 1)
// every photograph of the page into the plan's one light (lib/photo-grade.mjs: white balance toward the band's warmth,
// a colourful frame calmed toward the set, the tone toward its light, one shoulder): solved as one set from each
// photograph's small copy, then the same correction written into each of its files (every width, the phone crop). The
// originals stay in <dir>/original (a second grade starts from them, so grading twice is grading once; --undo puts them
// back), and <dir>/original/grade.json keeps what was done. r24: Osteria's builder did this by hand with ffmpeg and that
// page's pictures scored best; Kalkhof's stayed in two grades (an orange sauna beside cold white eggs)
const ORIGINAL = 'original';
const PICTURE_EXT = /\.(webp|jpe?g|png)$/i;
// the page's one light: --band, else the plan beside the site folder (plan.json grade { id, light })
function bandFor(out) {
  const b = opt('band'); if (b && b !== true) return parseBand(b);
  try { const g = JSON.parse(fs.readFileSync(path.join(out, '.taste-skill', 'plan.json'), 'utf8')).grade; if (g && g.light) return { light: g.light, temp: g.id === 'warm' ? 'warm' : g.id === 'mono' ? null : 'neutral' }; } catch { /* no plan */ }
  return null;
}
// a picture file as rgba pixels with its size (ffmpeg writes one PAM frame: its header names the size), or null
function readPixels(file, w = 0) {
  const r = ffmpeg(['-v', 'error', '-protocol_whitelist', 'file,pipe', '-i', file, ...(w ? ['-vf', `scale=${w}:-2:flags=area`] : []), '-frames:v', '1', '-pix_fmt', 'rgba', '-f', 'image2pipe', '-c:v', 'pam', 'pipe:1'], { maxBuffer: 1 << 28 });
  if (r.status !== 0 || !r.stdout) return null;
  const buf = r.stdout, end = buf.indexOf('ENDHDR\n');
  if (end < 0) return null;
  const head = buf.subarray(0, end).toString('latin1'), W = +(/WIDTH (\d+)/.exec(head) || [])[1], H = +(/HEIGHT (\d+)/.exec(head) || [])[1];
  const px = buf.subarray(end + 7);
  return W && H && px.length >= W * H * 4 ? { w: W, h: H, px: px.subarray(0, W * H * 4) } : null;
}
// pixels written as the file's own kind (WebP, JPEG or PNG), through a new file beside it renamed over it; an opaque
// picture loses its alpha channel. Kept within a tenth over the original's weight (a lower WebP or JPEG quality)
function writePixels(to, img, maxBytes) {
  const ext = path.extname(to).toLowerCase(), opaque = (() => { for (let i = 3; i < img.px.length; i += 4) if (img.px[i] < 255) return false; return true; })();
  let input = img.px;
  if (opaque) { input = Buffer.alloc(img.w * img.h * 3); for (let i = 0, j = 0; i < img.px.length; i += 4, j += 3) { input[j] = img.px[i]; input[j + 1] = img.px[i + 1]; input[j + 2] = img.px[i + 2]; } }
  const tmp = path.join(path.dirname(to), `.${path.basename(to)}.${process.pid}.${Math.random().toString(36).slice(2, 10)}${ext}`);
  const tries = ext === '.png' ? [null] : ext === '.webp' ? [80, 74, 68, 60] : [2, 3, 5, 7];
  for (const q of tries) {
    const codec = ext === '.webp' ? ['-c:v', 'libwebp', '-quality', String(q), '-compression_level', '6'] : ext === '.png' ? ['-c:v', 'png'] : ['-c:v', 'mjpeg', '-q:v', String(q), '-pix_fmt', 'yuvj420p'];
    try { fs.rmSync(tmp, { force: true }); } catch { /* none */ }
    const r = ffmpeg(['-loglevel', 'error', '-n', '-f', 'rawvideo', '-pix_fmt', opaque ? 'rgb24' : 'rgba', '-s', `${img.w}x${img.h}`, '-protocol_whitelist', 'file,pipe', '-i', 'pipe:0', ...codec, tmp], { input });
    if (r.status !== 0 || !fs.existsSync(tmp)) continue;
    if (!maxBytes || fs.statSync(tmp).size <= maxBytes || q === tries.at(-1)) break;
  }
  if (!fs.existsSync(tmp)) return false;
  try { moveFile(tmp, to); } catch { try { fs.rmSync(tmp, { force: true }); } catch { /* left */ } return false; }
  return true;
}
// the photographs of a folder, each with its files: the ones credits.json lists (fetch writes it), and any picture file
// named on the command line (the client's own: its widths grouped by name, photo-12-600.webp with photo-12-1200.webp)
function photoSets(dir, cred, extra = []) {
  const sets = new Map(), stem = (n) => n.replace(/-\d{2,4}(x\d{2,4})?(?=\.\w+$)/, '').replace(PICTURE_EXT, '');
  for (const c of (cred && Array.isArray(cred.photos) ? cred.photos : [])) {
    // (with any other width or crop of it made by hand beside them: photo-<id>-1152x1440.webp)
    const pre = 'photo-' + String(c.id), own = (n) => n.startsWith(pre) && /^(-\d{2,4}(x\d{2,4})?)?\.(webp|jpe?g|png)$/i.test(n.slice(pre.length));
    const listed = (Array.isArray(c.files) ? c.files : [c.file]).filter((n) => SAFE_NAME.test(String(n)) && PICTURE_EXT.test(n) && fs.existsSync(path.join(dir, n)));
    const files = [...new Set([...listed, ...fs.readdirSync(dir).filter((n) => own(n) && SAFE_NAME.test(n))])];
    if (files.length) sets.set(String(c.id), { id: String(c.id), files, main: SAFE_NAME.test(String(c.file)) && files.includes(c.file) ? c.file : files.at(-1) });
  }
  for (const f of extra) {
    const n = path.basename(f);
    if (path.resolve(path.dirname(f)) !== path.resolve(dir) || !SAFE_NAME.test(n) || !PICTURE_EXT.test(n)) throw new Error('grade takes picture files inside ' + slash(dir) + ' (WebP, JPEG or PNG): ' + f);
    if (!fs.existsSync(path.join(dir, n))) throw new Error('no such file: ' + slash(path.join(dir, n)));
    const k = stem(n), s = [...sets.values()].find((x) => x.files.includes(n)) || sets.get(k) || { id: k, files: [], main: n };
    if (!s.files.includes(n)) s.files.push(n);
    s.main = s.files.map((x) => ({ x, w: (readSizeOf(path.join(dir, x)) || [0])[0] })).sort((a, b) => b.w - a.w)[0].x;
    sets.set(s.id, s);
  }
  return [...sets.values()];
}
const readSizeOf = (f) => { try { return imageSize(fs.readFileSync(f)); } catch { return null; } };
// grade a folder's photographs as one set; returns { rows: [{ id, files, params, before, after, why }], failed }
export function gradeFolder(dir, band, cred, extra = []) {
  const orig = path.join(dir, ORIGINAL), sets = photoSets(dir, cred, extra), rows = [], failed = [];
  const from = (n) => (fs.existsSync(path.join(orig, n)) ? path.join(orig, n) : path.join(dir, n));
  const samples = sets.map((s) => { const img = readPixels(from(s.main), 64); return img ? { px: img.px, channels: 4, w: img.w } : null; });
  const ok = sets.map((s, i) => (samples[i] ? i : -1)).filter((i) => i >= 0);
  sets.forEach((s, i) => { if (!samples[i]) failed.push(s.id + ': could not be read'); });
  const solved = gradeSet(ok.map((i) => samples[i]), band);
  ok.forEach((i, k) => {
    const s = sets[i], g = solved[k];
    if (!isIdentity(g.params)) {
      ensureDir(orig);
      for (const n of s.files) {
        if (!fs.existsSync(path.join(orig, n))) copyFile(path.join(dir, n), fileIn(orig, n));
        const img = readPixels(path.join(orig, n));
        if (!img) { failed.push(s.id + ': ' + n + ' could not be read'); continue; }
        img.px = gradePixels(img.px, 4, g.params);
        if (!writePixels(fileIn(dir, n), img, Math.round(fs.statSync(path.join(orig, n)).size * 1.1))) failed.push(s.id + ': ' + n + ' could not be written');
      }
    } else for (const n of s.files) if (fs.existsSync(path.join(orig, n))) copyFile(path.join(orig, n), fileIn(dir, n)); // inside the band as it came: its original back
    const m = fileLight(path.join(dir, s.main));
    rows.push({ id: s.id, files: s.files, params: g.params, before: g.before, after: m, why: outOfBand(m, band, true) });
  });
  // (a cold part no grade brings into a warm set, clean-9c item 4: the gate's photo-band FAILs it, so it is said here)
  for (const x of coldOdd(rows.map((r) => r.after), band)) rows[x.i].why = [rows[x.i].why, x.why].filter(Boolean).join('; ');
  if (rows.some((r) => !isIdentity(r.params))) writeJson(path.join(orig, 'grade.json'), { band: bandArg(band), note: 'photos.mjs grade: each photograph\'s correction (t white balance, u tint, s colour, g light), solved as one set; the files here are the originals (photos.mjs grade --undo puts them back)', photos: rows.map((r) => ({ id: r.id, files: r.files, params: r.params, before: r.before && { lstar: +r.before.L.toFixed(1), bstar: +r.before.b.toFixed(1), chroma: +r.before.C.toFixed(1) }, after: r.after && { lstar: r.after.lstar, bstar: r.after.bstar } })) });
  return { rows, failed };
}
function gradeReport(g, band, dir, out) {
  const changed = g.rows.filter((r) => !isIdentity(r.params)), f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
  const lines = g.rows.map((r) => '  ' + r.id.padEnd(12) + (isIdentity(r.params) ? 'as it came  ' : 'graded      ') + (r.before ? 'L* ' + f1(r.before.L) + ' b* ' + f1(r.before.b) : '') + (r.after ? '  ->  L* ' + r.after.lstar + ' b* ' + r.after.bstar : '') + (r.why ? '  OUTSIDE: ' + r.why : ''));
  return 'graded into the page\'s one light (' + bandWords(band) + '): ' + changed.length + ' of ' + g.rows.length + ' photograph' + (g.rows.length === 1 ? '' : 's') + ' corrected (white balance, colour, light; never a look laid over them), the originals in ' + slash(path.join(dir, ORIGINAL)) + '/ (node ' + cmdPath(path.join(HERE, 'photos.mjs')) + ' grade --out ' + cmdPath(out) + ' --undo puts them back; --no-grade on fetch leaves them as they come)\n' + lines.join('\n') + (g.failed.length ? '\n  not graded: ' + g.failed.join('; ') : '');
}
function gradeCmd() {
  const out = opt('out');
  if (!out || out === true) die('usage: photos.mjs grade --out <site folder> [--band day,warm] [--dir assets/img] [file ...] [--undo]');
  const rel = String(opt('dir', 'assets/img')).replace(/\\/g, '/').replace(/\/$/, ''), dir = path.join(out, rel), orig = path.join(dir, ORIGINAL);
  if (!fs.existsSync(dir)) die('no picture folder ' + slash(dir));
  if (!hasFfmpeg()) die('grade needs ffmpeg on the path');
  if (opt('undo')) {
    const names = fs.existsSync(orig) ? fs.readdirSync(orig).filter((n) => SAFE_NAME.test(n) && PICTURE_EXT.test(n)) : [];
    for (const n of names) moveFile(path.join(orig, n), fileIn(dir, n));
    try { fs.rmSync(path.join(orig, 'grade.json'), { force: true }); fs.rmdirSync(orig); } catch { /* something else in it */ }
    console.log('put back ' + names.length + ' original file' + (names.length === 1 ? '' : 's') + ' into ' + slash(dir));
    return;
  }
  const band = bandFor(out);
  if (!band) die('grade needs the page\'s one light: --band day,warm (or low,neutral; day,mono for black and white), or a plan.json grade beside --out');
  let cred = null; try { cred = JSON.parse(fs.readFileSync(path.join(dir, 'credits.json'), 'utf8')); } catch { /* the client's own photographs only */ }
  let g; try { g = gradeFolder(dir, band, cred, positional().map((f) => path.resolve(f))); } catch (e) { die(e.message); }
  if (!g.rows.length) die('no photographs to grade in ' + slash(dir) + ': fetch lists its own in credits.json; name the client\'s files: photos.mjs grade --out <site> assets/img/rooms-1200.jpg ...');
  console.log(gradeReport(g, band, dir, out));
  const off = g.rows.filter((r) => r.why);
  if (off.length) { console.log('\nstill outside the page\'s one light: ' + off.map((r) => r.id).join(', ') + ': the gate FAILs a photograph outside it (photo-band): swap it for one in the page\'s light, or cut a studio-white product out onto the page ground'); process.exitCode = 1; }
}

// a before-after's pair (clean-11a item 3; r27 Feld wiped between two different breweries): the search's frames of one
// building, one source, one landmark name, one orientation (lib/photo-pair.mjs); none: the move's type form
async function pairCmd() {
  const out = typeof opt('out') === 'string' ? opt('out') : '.';
  if (positional().length) { argv.splice(1, 0, '--whole'); await searchCmd(); }
  const { pairsOf } = await import('./lib/photo-pair.mjs');
  const frames = [...readFound(out).values()];
  const pairs = pairsOf(frames);
  if (!pairs.length) {
    console.log('\npair: no two frames of one building among the ' + frames.length + ' found (one source, one landmark name, one orientation). The before-after takes its type form: one photograph of it now and "Then: ..." "Now: ..." as two lines beside it, no wipe (references/architecture.md, the move pieces). Two frames the client hands over are planned with --has pair.');
    return;
  }
  console.log('\npair: ' + pairs.length + ' pair' + (pairs.length === 1 ? '' : 's') + ' of one building; look at both full size and keep one only when they show the same side from about the same place:');
  for (const p of pairs.slice(0, 8)) console.log('  ' + p.a.id + ' + ' + p.b.id + '  (' + p.name + ')  ' + p.a.alt + ' | ' + p.b.alt);
  console.log('fetch both (photos.mjs fetch ' + pairs[0].a.id + ',' + pairs[0].b.id + ' --out ' + out + ') and plan again with --has pair: the wipe (data-mv-form="pair")');
}

// the commands run only when this file is the script (as in moments.mjs), so tests/photos-webp.mjs can import toWebp
const realOf = (p) => { try { return fs.realpathSync(p).toLowerCase(); } catch { return path.resolve(p).toLowerCase(); } };
const isMain = process.argv[1] && realOf(process.argv[1]) === realOf(fileURLToPath(import.meta.url));
if (isMain) {
  if (cmd === 'pick') pick();
  else if (cmd === 'list') list();
  else if (cmd === 'fetch') await fetchCmd();
  else if (cmd === 'search') await searchCmd();
  else if (cmd === 'credits') creditsCmd();
  else if (cmd === 'measure') measureCmd();
  else if (cmd === 'grade') gradeCmd();
  else if (cmd === 'pair') await pairCmd();
  else { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\n?/, '')); process.exitCode = cmd ? 1 : 0; }
}

// photo-subject.mjs - a library or stand-in photograph against the page's subject (9 Dec, gate-36 item 7).
//
// House rule: never a stand-in of the wrong subject. r17 Halde (handmade stoneware) shipped a honey pot, eggs in a
// bowl, a cup of coffee and a meal on a plate as its glazes, with alts written for stoneware. The alt on the page is the
// builder's; the source's own words are not: photos.mjs keeps them in credits.json beside the pictures (alt: the
// library frame's alt or the stand-in's title on its source; page: its link, whose file name is a title too).
//
//   photoSubjectChecks(html, pageDir, { category, notes, brief })
//     -> [{ check: 'photo-off-subject', sev, where, msg, fix }]
//   WARN for a picture whose source words share no word with the page's subject words (the category, the copy notes'
//   Products and What it is lines, the plan's brief), or that name a food or a drink on a page that sells none (the
//   bowl holds honey: the picture is of the honey). FAIL when that picture is in the hero or in the big piece
//   ([data-big]). A few words stand for one another (stoneware is ceramic, a mug is a cup, dinnerware is plates).
import { visibleMarkup } from './source-markup.mjs';
import { checkPlace, localPhotographs, sourceName } from './photo-credits.mjs';
import path from 'node:path';

const FAMILIES = [
  'ceramic ceramics stoneware pottery porcelain earthenware terracotta clay glaze glazed potter kiln wheel',
  'cup mug teacup beaker tumbler',
  'plate dish dinnerware tableware platter saucer crockery',
  'bowl',
  'vase jug pitcher jar',
  'coffee espresso latte cappuccino cortado roast beans',
  'bread loaf sourdough baguette bakery',
  'cake pastry tart torte',
  'bike bicycle cycle',
  'flower bouquet rose tulip bloom',
  'chair stool seat',
  'pasta tagliatelle tagliatelles spaghetti ravioli raviolo tortellini tortelli tortelloni cappelletti agnolotti gnocchi pappardelle linguine fettuccine fettuccini penne rigatoni fusilli orecchiette cavatelli bucatini maccheroni macaroni lasagne lasagna paccheri trofie pici strozzapreti farfalle conchiglie mezzelune noodle noodles',
  'climbing climb climber bouldering boulder crag chalk harness',
  'table desk',
  'lamp light',
];
const FOOD = new Set('honey egg eggs coffee cappuccino espresso latte tea soup salad vegetable vegetables veggies fish meat steak chicken wine beer cocktail cake bread fruit fruits berries berry strawberries lemon lemons orange oranges meal breakfast lunch dinner pasta rice noodles cereal granola yogurt yoghurt cream chocolate cookies cookie pancake pancakes pizza burger sandwich cheese olives oil butter jam milk juice smoothie dessert'.split(' '));
const FOOD_PLACE = new Set('cafe bar restaurant kitchen bakery bistro deli osteria trattoria brasserie pub canteen menu food eat eating drink drinks catering'.split(' '));
const STOP = new Set('the and for with from our your their this that these those into onto over under beside near page website site studio shop store online europe customers customer should see buy sell sells sold make makes made handmade hand small large local custom sets set pieces piece collection quote restaurants restaurant ask able also each every one two three four five colours colors colour color up close across thrown glazed photo photograph picture image unsplash commons file jpg jpeg png webp wikimedia stand-in'.split(' '));

// the common German and French words for the trades' subjects (clean-8b item 4; r24 Kalkhof: its hero, Commons'
// "Bauernhaus Riedern 3", a farmhouse on a farm guesthouse's page, FAILed until the builder waived it), read without
// accents as words() reads them; a German compound is read by its parts (Bauern+haus, Obst+garten)
const FOREIGN = {
  // German
  bauernhaus: 'farmhouse farm house', bauernhof: 'farm farmhouse', bauern: 'farm', hof: 'farm', gutshof: 'farm estate', haus: 'house', hauser: 'house', fachwerkhaus: 'house timber', fachwerk: 'timber', scheune: 'barn', stall: 'barn stable', zimmer: 'room', schlafzimmer: 'bedroom room', gastezimmer: 'room', gastzimmer: 'room', gasthof: 'inn guesthouse', gasthaus: 'inn guesthouse', pension: 'guesthouse', ferienwohnung: 'apartment', bett: 'bed', betten: 'bed', fruhstuck: 'breakfast', ei: 'egg', eier: 'egg', brot: 'bread', brotchen: 'bread', backerei: 'bakery bread', backstube: 'bakery bread', kaffee: 'coffee', kuchen: 'cake', torte: 'cake', wein: 'wine', weingut: 'winery wine vineyard', weinberg: 'vineyard wine', bier: 'beer', brauerei: 'brewery', kuche: 'kitchen', obstgarten: 'orchard', obstwiese: 'orchard', streuobstwiese: 'orchard meadow', apfelbaum: 'apple tree', apfel: 'apple', baum: 'tree', baume: 'tree', garten: 'garden', wiese: 'meadow', wald: 'forest', berg: 'mountain', berge: 'mountain', see: 'lake', fluss: 'river', dorf: 'village', schnee: 'snow', sauna: 'sauna', bad: 'bath', tisch: 'table', stuhl: 'chair', lampe: 'lamp', leuchte: 'lamp', keramik: 'ceramic', topferei: 'pottery', topfer: 'potter', schale: 'bowl', schussel: 'bowl', tasse: 'cup', becher: 'cup', teller: 'plate', vase: 'vase', krug: 'jug', fahrrad: 'bicycle', rad: 'bicycle', werkstatt: 'workshop', holz: 'wood timber', ziegel: 'brick', backstein: 'brick', bibliothek: 'library', bucherei: 'library', schule: 'school', musikschule: 'music school', kirche: 'church', laden: 'shop', markt: 'market', blume: 'flower', blumen: 'flower', nudeln: 'pasta noodle', alb: 'jura', schwabisch: 'swabian', schwabische: 'swabian', schwabischen: 'swabian',
  // French
  ferme: 'farm', fermes: 'farm', maison: 'house', grange: 'barn', chambre: 'room bedroom', chambres: 'room', auberge: 'inn guesthouse', gite: 'guesthouse', lit: 'bed', oeuf: 'egg', oeufs: 'egg', pain: 'bread', boulangerie: 'bakery bread', gateau: 'cake', vin: 'wine', vignoble: 'vineyard wine', vigne: 'vineyard', biere: 'beer', brasserie: 'brewery', cuisine: 'kitchen', verger: 'orchard', pommier: 'apple tree', pomme: 'apple', arbre: 'tree', arbres: 'tree', jardin: 'garden', foret: 'forest', montagne: 'mountain', lac: 'lake', riviere: 'river', neige: 'snow', bain: 'bath', bains: 'bath', chaise: 'chair', ceramique: 'ceramic', poterie: 'pottery', potier: 'potter', bol: 'bowl', assiette: 'plate', velo: 'bicycle', bois: 'wood timber', brique: 'brick', bibliotheque: 'library', ecole: 'school', eglise: 'church', marche: 'market', fleur: 'flower', fleurs: 'flower', pates: 'pasta',
};
// a title in German or French: its function words, or a word read above
const FOREIGN_WORDS = /^(der|die|das|dem|den|des|und|mit|auf|im|am|vom|zum|zur|bei|von|nach|aus|le|la|les|du|et|avec|sur|dans|au|aux|pres|une|un)$/;
const foreignOf = (w) => FOREIGN[w] || (w.length >= 7 && (() => { for (let i = 3; i <= w.length - 3; i++) { const a = w.slice(0, i), b = w.slice(i); if (FOREIGN[b] && (FOREIGN[a] || b.length >= 4)) return [FOREIGN[a] || '', FOREIGN[b]].join(' ').trim(); } return ''; })()) || '';
export const translated = (t) => words(t).map(foreignOf).filter(Boolean).join(' ');
const ENGLISH_TOO = new Set('see bad rad lit pension sauna vase pain hof bol marche'.split(' '));
export const foreignTitle = (t) => words(t).some((w) => FOREIGN_WORDS.test(w) || (!ENGLISH_TOO.has(w) && !!foreignOf(w))) || /[äöüßéèêàçœ]/i.test(String(t || ''));
const stem = (w) => w.toLowerCase().replace(/ies$/, 'y').replace(/(s|x|sh|ch)es$/, '$1').replace(/([^s])s$/, '$1');
const words = (t) => (String(t || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[_%]/g, ' ').match(/\p{L}[\p{L}'-]*/gu) || []).map((w) => w.replace(/['-]+$/, '')).filter(Boolean);
const family = (w) => { const s = stem(w); const f = FAMILIES.find((x) => x.split(' ').some((y) => stem(y) === s)); return f ? 'fam:' + f.split(' ')[0] : s; };
const keys = (t) => new Set(words(t).filter((w) => w.length > 2 && !STOP.has(w)).map(family));

// the end of the element that opens at i (a tag counted with its own nesting)
function spanEnd(html, i, tag) {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
  re.lastIndex = i;
  let depth = 0, m;
  while ((m = re.exec(html))) { if (m[1]) { depth--; if (depth <= 0) return m.index; } else if (!/\/>$/.test(m[0])) depth++; }
  return html.length;
}

// museum-photo (gate-38 item 6): a living maker's page (handmade, studio, workshop, potter ...) whose photographs come
// from museum catalogues: two or more page photographs whose source words (alt, title, link, source) carry museum
// words. The words agree with photos.mjs's antique side (deal-38): museum, dynasty, accession, antique, ancient,
// medieval, century, BCE, "collection of", a period or dynasty name, a circa date (c. 1941), a museum's initials (NGA).
// A brief about a museum, antiques or an archive is left alone.
const LIVING = /\bhand[- ]?(made|thrown|built|crafted)\b|\bthrown\b|\bstudio\b|\bworkshop\b|\batelier\b|\bmakers?\b|\bpotters?\b|\bceramicists?\b|\bcraft(s|ed|speople|sman|swoman)?\b|\bsmall[- ]batch\b|\bbespoke\b/i;
const OLD_BRIEF = /museum|\bantiques?\b|\bauction|\barchive|\bantiquarian|\bheritage\b|\bvintage dealer/i;
// the one museum word list (photos.mjs's maker search adds a bare 'period' and years before 1970 on top of it)
export const MUSEUM_WORDS = /museum|musée|museo|\bantiquit|\bcollections of\b|\bdynast(y|ies)\b|\baccession\b|\bantiques?\b|\bancient\b|\bmedieval\b|\bcentury\b|\bcenturies\b|\bBCE?\b|\bB\.C\.|\bcollection of\b|\b(song|tang|ming|qing|yuan|han|jin|edo|joseon|goryeo|heian|muromachi|momoyama|kamakura|nara|jomon|meiji|safavid|ottoman|byzantine|roman|etruscan|mycenaean|minoan|islamic|mamluk|timurid)\b[ ,_-]+(dynasty|period|era|empire|ware)\b|\bc\. ?\d{3,4}\b|\bNGA\b|\bLACMA\b|\bthe met\b|\brijks|\bsmithsonian\b|\bfreer\b/i;
export const museumWords = (p) => { const t = [p.alt, sourceName(p.page).replace(/_/g, ' '), p.source, p.title].filter(Boolean).join(' | '); const m = t.match(MUSEUM_WORDS); return m ? m[0] : ''; };

export function photoSubjectChecks(html, pageDir, { category = '', notes = '', brief = '' } = {}) {
  const out = [];
  if (!html || !pageDir) return out;
  const live = visibleMarkup(html);
  const line = (k) => ((notes.match(new RegExp(`^\\s*${k}\\s*:\\s*(.+)$`, 'im')) || [])[1] || '');
  const subject = keys([category, line('Products'), line('What it is'), line('Category'), brief].join(' '));
  const named = [...keys([category, line('Products')].join(' '))].map((k) => k.replace(/^fam:/, ''));
  // a page that serves food or drink anywhere (a cafe beside the bouldering walls) may show it
  const sellsFood = [...subject].some((k) => FOOD.has(k) || /^fam:(coffee|bread|cake|pasta)/.test(k))
    || words([category, line('Products'), line('What it is'), line('Category')].join(' ')).some((w) => FOOD_PLACE.has(w) || FOOD_PLACE.has(stem(w)) || FOOD.has(stem(w)));
  const imgs = localPhotographs(live, pageDir);
  if (!imgs.length) return out;
  // where the hero and the big piece stand in the markup
  const mainAt = live.search(/<main\b/i);
  const heroOpen = (() => { const m = /<(section|header|div)\b[^>]*class\s*=\s*["'][^"']*\bhero\b[^"']*["'][^>]*>/i.exec(live.slice(Math.max(0, mainAt))); if (m) return { at: Math.max(0, mainAt) + m.index, tag: m[1] }; const s = /<section\b/i.exec(live.slice(Math.max(0, mainAt))); return s ? { at: Math.max(0, mainAt) + s.index, tag: 'section' } : null; })();
  const spans = [];
  if (heroOpen) spans.push({ what: 'the hero', a: heroOpen.at, b: spanEnd(live, heroOpen.at, heroOpen.tag) });
  for (const m of live.matchAll(/<([a-z][\w-]*)\b[^>]*\sdata-big\s*=\s*["']([^"']*)["'][^>]*>/gi)) spans.push({ what: `the big piece (${m[2]})`, a: m.index, b: spanEnd(live, m.index, m[1]) });
  const seen = new Set(), located = new Set(), museum = [];
  const briefText = [category, line('Products'), line('What it is'), line('Category'), brief].join(' ');
  const living = LIVING.test(briefText) && !OLD_BRIEF.test(briefText);
  // Check a repeated source in the prominent frame first, even if a small
  // thumbnail linking to it precedes the hero in the document.
  const inside = (im) => spans.find(s => im.at >= s.a && im.at < s.b);
  for (const im of imgs) im.frame = inside(im);
  imgs.sort((a,b) => Number(!!b.frame) - Number(!!a.frame));
  for (const im of imgs) {
    const p = im.record;
    const loc = checkPlace(p, im.claim);
    if (loc === 'unknown' || loc === 'review') {
      const key = JSON.stringify([p || im.src,im.claim]);
      if (!located.has(key)) {
        located.add(key);
        out.push({ check:'photo-place', sev:'WARN', where:'img '+path.posix.basename(im.src),
          msg:loc==='unknown' ? 'No independent place entry for this photograph.' : 'The place on the page is absent from the source locations.',
          fix:'Check the original caption and the visible crop. Use a frame from the named place or identify the actual place near the image. Keep the verified location in the credit.' });
      }
    }
    if (!subject.size || !p || seen.has(p)) continue;
    seen.add(p);
    if (living) { const w = museumWords(p); if (w) museum.push({ file: path.posix.basename(im.src), w, said: (p.alt || p.title).slice(0, 60) }); }
    const title = sourceName(p.page);
    const said0 = [p.alt, p.title, /^[A-Za-z0-9_-]{8,14}$/.test(title) ? '' : title].join(' ');
    // (a German or French title is read in English too: clean-8b item 4)
    const own = new Set([...keys(said0), ...keys(translated(said0))]);
    if (!own.size) continue;
    const shared = [...own].filter((k) => subject.has(k));
    const food = sellsFood ? [] : [...new Set(words(said0).filter((w) => FOOD.has(w) || FOOD.has(stem(w))).map(stem))];
    if (shared.length && !food.length) continue;
    const at = im.frame;
    const said = String(p.alt || p.title || title).slice(0, 80);
    // a title in another language whose words this list does not read is not judged on them alone: a WARN, never a
    // FAIL in the hero (clean-8b item 4)
    const foreign = !food.length && foreignTitle(said0);
    out.push({ check: 'photo-off-subject', sev: at && !foreign ? 'FAIL' : 'WARN', where: `img ${im.src.split('/').pop()}${at ? ' in ' + at.what : ''}`,
      msg: food.length ? `its source calls it "${said}": a picture of ${food.join(', ')}, on a page that sells ${category || 'no food'}` : `its source calls it "${said}": nothing of what the page is about (${(named.length ? named : [...subject].map((k) => k.replace(/^fam:/, ''))).slice(0, 5).join(', ')})`,
      fix: 'show the client\'s own subject: their photograph, a library frame of that subject (photos.mjs search with the product\'s noun), or a drawing or 3D of it; never a stand-in of another subject under an alt written for this one (house rule 6)' });
  }
  if (museum.length >= 2) out.push({ check: 'museum-photo', sev: 'WARN', where: `img ${museum.slice(0, 4).map((m) => m.file).join(', ')}${museum.length > 4 ? ` (+${museum.length - 4})` : ''}`,
    msg: `${museum.length} photographs come from museum catalogues (${museum.slice(0, 3).map((m) => `"${m.said}": ${m.w}`).join('; ')}) on the page of a living maker: old pieces on grey seamless read as antiques, not this studio's work`,
    fix: 'show the studio\'s own pieces: the client\'s photographs, or library frames of contemporary work in use and in the studio (on a table, in hands, on the wheel, a shelf of the range); photos.mjs search drops museum results for a maker' });
  return out;
}

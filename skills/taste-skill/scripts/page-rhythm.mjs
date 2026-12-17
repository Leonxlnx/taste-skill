import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
// The page's order of sections when no section plan gives one: three or four orders a kind, dealt from the plan's seed
// and kept off this folder's last ones (2.5.4 deal-2: one order a kind put the wide product view second on five kinds of
// six, so every page of a kind ran the same sections in the same order). Every order opens with the hero and ends on the
// close; the wide subject stands in the middle of most, where the big moment goes (library.mjs bigOrder).
// Five to seven sections and the close (clean-1 item 1; owner on r20: not too much information): no order runs longer.
const routes = {
  physical: {
    a: 'hero object-in-use annotated-plate specifications comparison price-and-delivery closing-action',
    b: 'hero annotated-plate specifications object-in-use single-quote price-and-delivery closing-action',
    c: 'hero box-contents object-in-use annotated-plate specifications price-and-delivery closing-action',
  },
  software: {
    a: 'hero wide-product-view logo-wall feature-grid single-quote pricing closing-action',
    b: 'hero logo-wall steps wide-product-view feature-grid pricing closing-action',
    c: 'hero feature-grid split wide-product-view integration-grid pricing closing-action',
    d: 'hero editorial-statement steps wide-product-view security pricing closing-action',
  },
  tech: {
    a: 'hero evidence wide-product-view code-panel integration-grid pricing closing-action',
    b: 'hero feature-grid code-panel wide-product-view single-quote pricing closing-action',
    c: 'hero editorial-statement steps code-panel wide-product-view pricing closing-action',
  },
  product: {
    a: 'hero figures wide-product-view annotated-plate steps inventory closing-action',
    b: 'hero inventory annotated-plate wide-product-view steps faq closing-action',
    c: 'hero editorial-statement object-in-use wide-product-view case-studies inventory closing-action',
  },
  gaming: {
    a: 'hero wide-product-view editorial-statement photo-gallery product-shelf closing-action',
    b: 'hero editorial-statement photo-gallery wide-product-view figures closing-action',
    c: 'hero photo-gallery product-shelf wide-product-view single-quote closing-action',
  },
  service: {
    a: 'hero case-studies wide-product-view steps team closing-action',
    b: 'hero about steps case-studies single-quote closing-action',
    c: 'hero steps case-studies team faq closing-action',
    d: 'hero team photo-gallery steps pricing closing-action',
  },
  place: {
    a: 'hero product-shelf photo-gallery split event-list visit-hours closing-action',
    b: 'hero visit-hours photo-gallery product-shelf single-quote faq closing-action',
    c: 'hero about product-shelf event-list photo-gallery visit-hours closing-action',
    d: 'hero photo-gallery menu split visit-hours faq closing-action',
  },
};
export const RHYTHMS = Object.fromEntries(Object.entries(routes).map(([k, o]) => [k, Object.fromEntries(Object.entries(o).map(([id, s]) => [k + '-' + id, s.split(' ')]))]));
function rowFamily(row) {
  const word = row.match(/(?:^|\|)\s*family\s+([a-z][a-z0-9-]*)\s*(?=\||$)/i)?.[1].toLowerCase();
  return word?.startsWith('split-') ? 'split' : word || null;
}
const widths = {
  'wide-product-view':'wide', 'object-in-use':'wide', 'annotated-plate':'wide', 'photo-gallery':'wide',
  'product-shelf':'wide', 'case-studies':'wide', 'editorial-statement':'reading',
  'code-panel':'reading', 'single-quote':'reading', 'closing-action':'reading', faq: 'reading'
};
function rhythmWidth(family) {
  return widths[family] || 'content';
}
// one order of the kind: the one named (a kept deal's), else a seeded draw (rand) away from the folder's last ones
// (recent: rhythm ids, the last half of the kind's orders kept off while another is left)
export function pickRhythm(kind, { rand = Math.random, recent = [], id = null } = {}) {
  const all = RHYTHMS[kind] || RHYTHMS.software;
  const ids = Object.keys(all);
  if (id && all[id]) return id;
  const last = recent.slice(-Math.max(1, Math.floor(ids.length / 2)));
  const fresh = ids.filter(x => !last.includes(x));
  const pool = fresh.length ? fresh : ids;
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}
export function dealRhythm(kind, rows = [], shows = [], deal = {}) {
  const id = pickRhythm(kind, deal);
  const sequence = (RHYTHMS[kind] || RHYTHMS.software)[id];
  const families = rows.map(rowFamily);
  const mapped = rows.map((row, i) => {
    const family = families[i];
    const width = row.match(/(?:^|\|)\s*width\s+(wide|content|reading|bleed)\s*(?=\||$)/i)?.[1];
    return { subject: shows[i], family, width: width?.toLowerCase() || rhythmWidth(family) };
  });
  const orders = Object.keys(RHYTHMS[kind] || RHYTHMS.software);
  return {
    id,
    of: orders.length,
    usualSections: sequence.length,
    range: [6, 8],
    sequence,
    widths: sequence.map(rhythmWidth),
    families,
    mapped,
    rules: 'Drop unsupported subjects. Use one wide view and change content width twice. At seven sections use four families or more. Keep consecutive splits to two.'
  };
}

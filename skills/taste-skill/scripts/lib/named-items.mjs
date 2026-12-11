// The projects, rooms or buildings a brief names in one list, each with the words that name it on a page (clean-10b
// item 6; r26 Feld: "small public buildings in timber and reused brick: a village library in the Waldviertel, a timber
// kindergarten in Graz, a former brewery turned music school in Linz", and two of the three never got a picture).
// A list is two to four items after a colon whose sentence names buildings, projects, rooms or places, each led by an
// article (a, an, the, our) and nine words at most: a menu in brackets, a run of finishes, a list of plain nouns or a
// concert programme is no list of named places. Each item's words: the last word and the last two of each name in it
// (a brewery turned music school: brewery, music school, school), the adjectives of material and age left out, a lone
// generic word (room, house) kept only in its two words, and its place (Waldviertel, Graz, Linz); a word two items
// share names neither. Node 18+, no packages.

const ART = /^(?:a|an|the|our)\s+/i;
const ADJ = new Set(['village', 'small', 'large', 'little', 'big', 'old', 'new', 'former', 'timber', 'wooden', 'wood', 'brick', 'stone', 'glass', 'concrete', 'steel', 'modern', 'historic', 'public', 'private', 'converted', 'restored', 'reused', 'listed', 'tiny', 'single', 'double', 'family']);
// a single word every such item could be (the room, the house): named by its two words only
const GENERIC = new Set(['room', 'rooms', 'suite', 'hall', 'house', 'home', 'building', 'space', 'place', 'flat', 'apartment', 'cabin', 'studio', 'shop', 'site', 'project', 'garden']);
// the list names buildings, projects, rooms or places: the words before its colon say so
const OF_PLACES = /\b(?:buildings?|projects?|rooms?|suites?|cabins?|cottages?|houses?|homes?|apartments?|flats?|venues?|halls?|spaces?|works?|commissions?|schools?|libraries|shops?|stores?|caf[eé]s?|restaurants?|bars?|branches|locations?|sites?|gardens?|places?|properties|offices?)\b/i;
const TURN = /\s+(?:turned(?:\s+into)?|converted\s+(?:in)?to|now|into|become|becomes|became|as)\s+/i;

function itemOf(s) {
  const t = s.replace(ART, '').trim();
  const [what, place] = t.split(/\s+(?:in|at|near|by)\s+(?:the\s+)?/i);
  const keys = new Set();
  for (const part of what.split(TURN)) {
    const w = part.split(/\s+/).map((x) => x.replace(/[^\p{L}\p{N}'-]/gu, '')).filter((x) => x && !ADJ.has(x.toLowerCase()));
    if (!w.length) continue;
    keys.add(w.slice(-2).join(' ').toLowerCase());
    if (w.length === 1 || !GENERIC.has(w[w.length - 1].toLowerCase())) keys.add(w[w.length - 1].toLowerCase());
  }
  if (place) keys.add(place.replace(/[.,;]+$/, '').trim().toLowerCase());
  return { name: s.trim(), keys: [...keys].filter((k) => k.length >= 3) };
}

export function namedItems(brief) {
  const text = String(brief || '');
  for (const m of text.matchAll(/:\s*([^.:;()]+?)(?=[.;]|$)/g)) {
    const before = text.slice(0, m.index).split(/[.!?]\s/).pop();
    if (!OF_PLACES.test(before)) continue;
    const items = m[1].split(/\s*,\s*(?:and\s+)?|\s+and\s+(?=(?:a|an|the|our)\s)/i).map((x) => x.trim()).filter(Boolean);
    if (items.length < 2 || items.length > 4 || !items.every((x) => ART.test(x) && x.split(/\s+/).length <= 9)) continue;
    const out = items.map(itemOf);
    // a word two items share names neither (rooms all called "room", two schools)
    const count = new Map();
    for (const it of out) for (const k of it.keys) count.set(k, (count.get(k) || 0) + 1);
    for (const it of out) it.keys = it.keys.filter((k) => count.get(k) === 1);
    if (out.every((it) => it.keys.length)) return out;
  }
  return [];
}

// the items a piece of text names (each by any of its words, whole words only)
export function itemsIn(text, items) {
  const t = ' ' + String(text || '').toLowerCase().replace(/[^\p{L}\p{N}' -]+/gu, ' ').replace(/\s+/g, ' ') + ' ';
  return items.map((it, i) => (it.keys.some((k) => t.includes(' ' + k + ' ')) ? i : -1)).filter((i) => i >= 0);
}

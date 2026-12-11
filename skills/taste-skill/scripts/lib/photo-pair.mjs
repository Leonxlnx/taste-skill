// A before-after's pair (clean-11a item 3; r27 Feld wiped between "Toppila Brewery Oulu 20190530 01" and "Halle,
// Engelhardt-Brauerei-2", two different brick breweries standing in for one in Linz: "the same tower twice under
// stacked Then/Now chips, reads broken", "two near-identical brewery shots, hard seam"). Two frames show one subject when
// their titles name one landmark: the words of a title that name it (a place, a proper name), its dates, numbers, file
// counters and the kind of building left out, the fewer of the two all within the other. photos.mjs pair groups the
// frames a search found by it; the gate's pair-subject WARNs a wipe whose two frames' credits name different subjects.
// Node 18+, no packages.

// the words that name a kind, a view or a file, never which building it is
const GENERIC = new Set(('the a an of in and on at from by with to for de der die das la le el il von van am im und et '
  + 'building buildings view views front facade exterior interior inside outside old new former today now then before after '
  + 'photo photograph image picture file jpg jpeg png webp img dsc dscn pict '
  + 'brewery breweries brauerei brewhouse library libraries bibliothek kirjasto school schools schule kindergarten kindergarden paivakoti '
  + 'church kirche chapel museum hall halle house haus villa barn farm station mill tower towers chimney factory works '
  + 'music musikschule school theatre theater hotel inn restaurant cafe bar shop store office offices block street road square park garden '
  + 'north south east west upper lower big small great little main central city town village').split(/\s+/).filter(Boolean));

const fold = (s) => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
// the landmark words of a title: letters only, three or more, none of the generic ones (a town stays: "Oulu")
export function landmarkWords(title) {
  return [...new Set(fold(title).replace(/\.(?:jpe?g|png|webp|tiff?)$/i, '').split(/[^a-z]+/).filter((w) => w.length >= 3 && !GENERIC.has(w)))];
}
// one subject: both titles name a landmark and the fewer words all stand in the other ("Toppila Brewery Oulu 2015" and
// "Toppila Brewery Oulu 2019 01"); null when a title names none (nothing to compare)
export function sameSubject(a, b) {
  const A = landmarkWords(a), B = landmarkWords(b);
  if (!A.length || !B.length) return null;
  const [few, many] = A.length <= B.length ? [A, new Set(B)] : [B, new Set(A)];
  return few.every((w) => many.has(w));
}
// the pairs among frames ({ id, alt|title, source, orientation }): one source, one landmark name, one orientation (the
// viewpoint is the builder's look: the same side of the building, at full size)
export function pairsOf(frames) {
  const out = [];
  for (let i = 0; i < frames.length; i++) for (let j = i + 1; j < frames.length; j++) {
    const a = frames[i], b = frames[j];
    if ((a.source || '') !== (b.source || '') || (a.orientation && b.orientation && a.orientation !== b.orientation)) continue;
    if (sameSubject(a.alt || a.title, b.alt || b.title)) out.push({ a, b, name: landmarkWords(a.alt || a.title).join(' ') });
  }
  return out;
}

// the gate's pair-subject (WARN): a before-after wipe ([data-mv="before-after"], not its type form) whose two frames'
// credits (assets/img/credits.json beside the page) name different subjects
import fs from 'node:fs';
import path from 'node:path';
export function pairChecks(page, html) {
  const out = [];
  if (!page || !html) return out;
  let cred; try { cred = JSON.parse(fs.readFileSync(path.join(path.dirname(page), 'assets', 'img', 'credits.json'), 'utf8')); } catch { return out; }
  const list = Array.isArray(cred) ? cred : Array.isArray(cred?.photos) ? cred.photos : Array.isArray(cred?.credits) ? cred.credits : [];
  const byId = new Map(list.filter((c) => c && typeof c.id === 'string').map((c) => [c.id, c]));
  const idOf = (tag) => (/\bsrc\s*=\s*["'][^"']*photo-([a-z]?\d+)(?![0-9A-Za-z])/i.exec(tag) || [])[1];
  for (const m of html.matchAll(/<section\b[^>]*\bdata-mv\s*=\s*["']before-after["'][^>]*>([\s\S]*?)<\/section>/gi)) {
    if (/\bdata-mv-form\s*=\s*["']type["']/i.test(m[0].slice(0, m[0].indexOf('>') + 1))) continue;
    const img = (cls) => [...m[1].matchAll(/<img\b[^>]*>/gi)].map((x) => x[0]).find((tag) => new RegExp('\\bclass\\s*=\\s*["\'][^"\']*\\b' + cls + '\\b', 'i').test(tag)) || '';
    const a = byId.get(idOf(img('mv-ba__old'))), b = byId.get(idOf(img('mv-ba__new')));
    if (!a || !b) continue;
    if (sameSubject(a.alt || a.title, b.alt || b.title) !== false) continue;
    const id = (/\bid\s*=\s*["']([^"']+)/.exec(m[0]) || [])[1] || 'before-after';
    out.push({ check: 'pair-subject', where: '#' + id + ' before-after',
      msg: `the wipe runs between "${String(a.alt || a.id).slice(0, 50)}" and "${String(b.alt || b.id).slice(0, 50)}", two different subjects in credits.json, so it reads as two buildings: a before-after shows one subject in both frames`,
      fix: 'take two frames of the one building (the client\'s, or a pair photos.mjs pair "<the building and its town>" finds), or set the move in its type form: data-mv-form="type", one photograph of it now and "Then: ..." "Now: ..." as two lines beside it (assets/moves/demo/before-after-type.html)' });
  }
  return out;
}

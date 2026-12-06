// The gate's pattern check (references/library.md): every section pattern start.mjs plan dealt from the library
// (plan.json patterns.sections) is built: an element with data-pattern="<id>" that holds real content (four words or
// more, or a picture, film or drawing). A dealt pattern may be swapped for another library id, or for a finished kit
// section (assets/sections/manifest.json) of a form its row takes, when the copy notes (.taste-skill/copy.md) carry the
// line "Pattern: <dealt> -> <other> | <why>" and the other is built (r11 Lumen, Fika: 72 of the 99 kit sections are no
// library ids, and a swap to one FAILed). Anything else FAILs pattern-missing, naming the id and the row it was dealt
// for. No plan.json, or a plan without patterns: no check.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KIT_FORMS, loadLibrary } from '../library.mjs';

// the library ids, read from library/patterns.json (an id merged into another counts too); no library beside the
// script: every swap is taken at its word
let ids = null;
function libraryIds() {
  if (ids) return ids;
  try {
    const fams = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'library', 'patterns.json'), 'utf8')).families;
    ids = new Set(Object.values(fams).flat().flatMap(p => [p.id, ...(p.also || [])]));
  } catch { ids = false; }
  return ids;
}
// the kit's finished sections (assets/sections/manifest.json, no hero), each with its form: the manifest's own, else the
// table in library.mjs, else its library pattern's (the form dealLibrary deals it by)
let kits = null;
export function kitSectionForms() {
  if (kits) return kits;
  kits = new Map();
  try {
    const m = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'assets', 'sections', 'manifest.json'), 'utf8'));
    let lib = null; try { lib = loadLibrary().byId; } catch { /* no library: the manifest and the table */ }
    for (const e of Array.isArray(m) ? m : m.sections || []) if (e && e.id && !e.id.startsWith('hero-'))
      kits.set(e.id, (typeof e.form === 'string' && e.form.trim()) || KIT_FORMS[e.id] || lib?.get(e.id)?.form || null);
  } catch { /* no manifest: no kit swaps */ }
  return kits;
}

// A pattern's own heading alignment wins inside its section, the page's alignment (the PLAN's align line) holds elsewhere.
// A pattern whose name centres its heading (a centred header, heading, headline, title, line, statement, display line or
// row; the kit's pinned word sequence) is dealt with align "centre": its <section> carries data-pattern="<id>" and
// data-align="centre", its heading block .section-head--center. Any other data-align="centre" FAILs pattern-align: the
// attribute is the pattern's, never a way around the page's alignment.
const CENTRED_HEAD = /\bcent(?:red|ered|re)-(?:header|heading|headline|title|line|statement|display|giant|word|row)\b/;
const CENTRED_KIT = new Set(['sec-pinned-giant-word-sequence']);
export const patternAlign = id => CENTRED_HEAD.test(String(id || '')) || CENTRED_KIT.has(id) ? 'centre' : 'left';

const strip = s => String(s || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, '');
// each element that says data-align="centre" (or "center"), with the data-pattern it carries
function aligned(html) {
  const out = [];
  for (const m of html.matchAll(/<([a-z][\w-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*?\sdata-align\s*=\s*["']?cent(?:re|er)["']?(?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
    const p = m[0].match(/\sdata-pattern\s*=\s*["']?([a-z0-9:_-]+)/i);
    out.push({ tag: m[1].toLowerCase(), pattern: p ? p[1] : null });
  }
  return out;
}
// each element that carries data-pattern, with its inner markup (the same tag counted to its own close)
function patterned(html) {
  const out = new Map();
  const open = /<([a-z][\w-]*)\b[^>]*?\sdata-pattern\s*=\s*["']?([a-z0-9:_-]+)["']?[^>]*>/gi;
  let m;
  while ((m = open.exec(html))) {
    const tag = m[1].toLowerCase(), start = m.index + m[0].length;
    const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
    re.lastIndex = start;
    let depth = 1, end = html.length, t;
    while ((t = re.exec(html))) { depth += t[1] ? -1 : 1; if (!depth) { end = t.index; break; } }
    const inner = html.slice(start, end);
    const words = inner.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').split(/\s+/).filter(w => /\p{L}|\d/u.test(w)).length;
    const real = words >= 4 || /<(?:img|picture|video|svg|canvas|iframe)\b/i.test(inner);
    out.set(m[2], (out.get(m[2]) || false) || real);
  }
  return out;
}
function swaps(dot) {
  let t = '';
  try { t = fs.readFileSync(path.join(dot, 'copy.md'), 'utf8').replace(/<!--[\s\S]*?-->/g, ''); } catch { return new Map(); }
  const out = new Map();
  for (const m of t.matchAll(/^[ \t>*-]*\**Pattern\**[ \t]*:[ \t]*`?([a-z0-9-]+)`?[ \t]*(?:->|→)[ \t]*`?([a-z0-9-]+)`?[ \t]*\|[ \t]*(\S.{3,})$/gim)) out.set(m[1], { to: m[2], why: m[3].trim() });
  return out;
}
// a hero option the plan dealt (plan.json patterns.heroes, the PLAN's "hero option" lines) built in place of the dealt
// hero, with data-pattern="<id>" and real content: its id, else null. The gate's deal-drift then takes the hero, its
// variant and its peek from that option (r10 Lumen: the plan's alternative heroes failed deal-drift when used)
export function builtHeroOption(html, plan) {
  const ids = (plan?.patterns?.heroes || []).map(x => x && x.id).filter(Boolean);
  if (!ids.length || !html) return null;
  const built = patterned(strip(html));
  return ids.find(id => built.get(id)) || null;
}
export function patternChecks(html, dot) {
  let plan;
  try { plan = JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')); } catch { return []; }
  const dealt = plan?.patterns?.sections;
  if (!Array.isArray(dealt) || !dealt.length) return [];
  const built = patterned(strip(html));
  const swap = swaps(dot);
  const kit = kitSectionForms();
  const known = id => { const all = libraryIds(); return all === false || all.has(id) || kit.has(id); };
  // a kit section that is no library pattern fits a swap when its form is one its row takes (plan.json keeps the row's
  // forms with each dealt pattern; an older plan without them: the dealt pattern's own form, else any)
  const rowTakes = s => Array.isArray(s.forms) && s.forms.length ? s.forms : s.form ? [s.form] : null;
  const fits = (s, to) => { const all = libraryIds(); if (all !== false && all.has(to) || !kit.has(to)) return true; const f = kit.get(to), takes = rowTakes(s); return !takes || !f || takes.includes(f); };
  const out = [];
  for (const s of dealt) {
    if (built.get(s.id)) continue;
    const sw = swap.get(s.id);
    if (sw && known(sw.to) && fits(s, sw.to) && built.get(sw.to)) continue;
    const said = sw ? (!known(sw.to) ? `; the notes swap it for ${sw.to}, which is no library id and no kit section`
      : !fits(s, sw.to) ? `; the notes swap it for the kit section ${sw.to}, a ${kit.get(sw.to)} section, and ${s.row} takes ${rowTakes(s).join(' or ')}`
      : `; the notes swap it for ${sw.to}, and no section with real content carries data-pattern="${sw.to}"`)
      : built.has(s.id) ? '; the element that carries it is empty' : '';
    out.push({ check: 'pattern-missing', where: `data-pattern="${s.id}" (${s.row})`,
      msg: `the plan dealt ${s.id} for ${s.row} and no section with real content carries data-pattern="${s.id}"${said}`,
      fix: `build it on ${s.row} with data-pattern="${s.id}" on its <section> (node <skill>/scripts/library.mjs show ${s.id}), or swap it: one line in .taste-skill/copy.md, "Pattern: ${s.id} -> <other library id, or a kit section of a form ${s.row} takes> | <why>", and build that one` });
  }
  // data-align="centre" only on the section of a pattern dealt (or swapped in) with a centred heading
  const centred = new Set(dealt.filter(s => (s.align || patternAlign(s.id)) === 'centre').map(s => s.id));
  for (const [from, sw] of swap) if (dealt.some(s => s.id === from) && patternAlign(sw.to) === 'centre') centred.add(sw.to);
  for (const a of aligned(strip(html))) {
    if (a.pattern && centred.has(a.pattern)) continue;
    out.push({ check: 'pattern-align', where: a.pattern ? `data-pattern="${a.pattern}" data-align="centre"` : `<${a.tag} data-align="centre">`,
      msg: a.pattern ? `data-align="centre" sits on the section of ${a.pattern}, which the plan did not deal with a centred heading` : `data-align="centre" sits on a <${a.tag}> that carries no dealt pattern`,
      fix: `take data-align="centre" off it and keep its heading on the page's alignment (the PLAN's align line); only a pattern whose pattern line says "heading centred" carries it, on its <section> beside data-pattern` });
  }
  return out;
}

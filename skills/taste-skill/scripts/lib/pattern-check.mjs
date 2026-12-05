// The gate's pattern check (references/library.md): every section pattern start.mjs plan dealt from the library
// (plan.json patterns.sections) is built: an element with data-pattern="<id>" that holds real content (four words or
// more, or a picture, film or drawing). A dealt pattern may be swapped for another library id when the copy notes
// (.taste-skill/copy.md) carry the line "Pattern: <dealt> -> <other> | <why>" and the other is built. Anything else
// FAILs pattern-missing, naming the id and the row it was dealt for. No plan.json, or a plan without patterns: no check.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

const strip = s => String(s || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, '');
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
export function patternChecks(html, dot) {
  let plan;
  try { plan = JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')); } catch { return []; }
  const dealt = plan?.patterns?.sections;
  if (!Array.isArray(dealt) || !dealt.length) return [];
  const built = patterned(strip(html));
  const swap = swaps(dot);
  const known = id => { const all = libraryIds(); return all === false || all.has(id); };
  const out = [];
  for (const s of dealt) {
    if (built.get(s.id)) continue;
    const sw = swap.get(s.id);
    if (sw && known(sw.to) && built.get(sw.to)) continue;
    const said = sw ? (!known(sw.to) ? `; the notes swap it for ${sw.to}, which is no library id` : `; the notes swap it for ${sw.to}, and no section with real content carries data-pattern="${sw.to}"`)
      : built.has(s.id) ? '; the element that carries it is empty' : '';
    out.push({ check: 'pattern-missing', where: `data-pattern="${s.id}" (${s.row})`,
      msg: `the plan dealt ${s.id} for ${s.row} and no section with real content carries data-pattern="${s.id}"${said}`,
      fix: `build it on ${s.row} with data-pattern="${s.id}" on its <section> (node <skill>/scripts/library.mjs show ${s.id}), or swap it: one line in .taste-skill/copy.md, "Pattern: ${s.id} -> <other library id> | <why>", and build that one` });
  }
  return out;
}

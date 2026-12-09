// experience-missing (v2.5.5, a FAIL no waiver takes): the plan deals a page architecture other than classic-stack
// (plan.json architecture) and the page holds no [data-ar-track] of it. An architecture is known on the page by its
// skeleton's own marks (assets/architecture/<id>.html: the element that carries data-ar-track, its ar- class, and its
// data-own or data-ar-track value), so a track with the wrong skeleton is not the dealt one. The one way out is a swap
// the builder wrote down: a Swap: line in .taste-skill/copy.md that names another built architecture (never
// classic-stack) whose track is on the page. A plan without an architecture (an older build) is not read; nor is the
// plan's big piece here (big-missing is measured in the browser, study-checks.mjs).
import fs from 'node:fs';
import path from 'node:path';

const strip = (html) => String(html || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, '');
const attr = (tag, name) => { const m = tag.match(new RegExp('\\s' + name + '(?:\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+)))?', 'i')); return m ? (m[1] ?? m[2] ?? m[3] ?? '') : null; };

// the marks of each built architecture, read from its skeleton: { id: { cls, own, track } }
export function architectureMarks(skill) {
  const dir = path.join(skill, 'assets', 'architecture'), out = {};
  let list = [];
  try { list = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')); } catch { return out; }
  for (const a of Array.isArray(list) ? list : []) {
    if (!a || !a.id || !a.file) continue;
    let src = ''; try { src = strip(fs.readFileSync(path.join(dir, a.file), 'utf8')); } catch { continue; }
    const tag = (src.match(/<[a-z][\w-]*\b[^>]*\sdata-ar-track\b[^>]*>/i) || [])[0];
    if (!tag) continue;
    const cls = ((attr(tag, 'class') || '').split(/\s+/).find((c) => /^ar-[\w-]+$/.test(c))) || '';
    out[a.id] = { cls, own: attr(tag, 'data-own') || '', track: attr(tag, 'data-ar-track') || '' };
  }
  return out;
}

// the architectures whose track the page holds
export function tracksOn(html, marks) {
  const tags = strip(html).match(/<[a-z][\w-]*\b[^>]*\sdata-ar-track\b[^>]*>/gi) || [];
  const found = new Set();
  for (const tag of tags) {
    const cls = (attr(tag, 'class') || '').split(/\s+/), own = attr(tag, 'data-own') || '', track = attr(tag, 'data-ar-track') || '';
    for (const [id, m] of Object.entries(marks)) if ((m.cls && cls.includes(m.cls)) || own === id || (m.own && own === m.own) || (m.track && track === m.track) || track === id) found.add(id);
  }
  return { found, tracks: tags.length };
}

export function experienceChecks(html, dot, skill) {
  let plan = null;
  try { plan = JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')); } catch { return []; }
  const dealt = plan && typeof plan.architecture === 'string' ? plan.architecture : (plan && plan.architecture && plan.architecture.id) || '';
  if (!dealt || dealt === 'classic-stack') return [];
  const marks = architectureMarks(skill);
  if (!marks[dealt]) return [];
  const { found, tracks } = tracksOn(html, marks);
  if (found.has(dealt)) return [];
  let notes = ''; try { notes = fs.readFileSync(path.join(dot, 'copy.md'), 'utf8'); } catch { /* no notes */ }
  const swaps = [...notes.matchAll(/^\s*Swap:\s*([^\r\n]+)/gim)].map((m) => m[1]);
  const named = swaps.flatMap((l) => Object.keys(marks).filter((id) => id !== dealt && new RegExp('(^|[^\\w-])' + id + '(?![\\w-])').test(l)));
  const built = named.find((id) => found.has(id));
  if (built) return [];
  const have = [...found];
  return [{ check: 'experience-missing', where: '(the page)', hard: true, widths: [], from: 'gate',
    msg: `the plan deals the architecture ${dealt} and the page holds ${tracks ? `${tracks} data-ar-track${tracks > 1 ? 's' : ''}${have.length ? ' of ' + have.join(', ') : ' of no known architecture'}` : 'no data-ar-track'}${named.length ? `; the Swap line names ${named.join(', ')}, which is not on the page` : swaps.length ? '; the Swap line names no built architecture (classic-stack is no swap)' : ''}`,
    fix: `build ${dealt} from assets/architecture/${dealt}.html (its data-ar-track and ${marks[dealt].cls ? '.' + marks[dealt].cls : 'its marks'}, with assets/architecture/architecture.js and .css) with the client's own content at each step (references/architecture.md); a swap to another built architecture is planned with start.mjs plan --architecture <id> and written as Swap: <id> | <why> in .taste-skill/copy.md` }];
}

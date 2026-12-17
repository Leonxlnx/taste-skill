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

// motion-dealt (fix-39 item 6, a WARN): a move the plan deals (plan.json patterns.motion[], not the page-wide heading
// move of kind text-split-reveal) with no element marked data-move="<id>" on the page (the builder writes the mark on
// the element that carries the move; the motion kit sets none), unless .taste-skill/report*.md, copy.md or a waiver
// names the move as left out with a reason (r19 Tracewell: scrub and ground retone dealt, neither built).
export function motionDealtChecks(html, dot) {
  let plan = null;
  try { plan = JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')); } catch { return []; }
  const moves = (plan && plan.patterns && Array.isArray(plan.patterns.motion) ? plan.patterns.motion : []).filter((m) => m && m.id && m.kind !== 'text-split-reveal');
  if (!moves.length) return [];
  const src = strip(html);
  const marked = new Set([...src.matchAll(/\sdata-move\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)].flatMap((m) => String(m[1] ?? m[2] ?? m[3] ?? '').split(/\s+/)).filter(Boolean));
  // the builder's own words: the report, the copy notes and the waivers
  let words = '';
  try { for (const f of fs.readdirSync(dot)) if (/^(report[\w.-]*\.(md|txt)|copy\.md)$/i.test(f)) words += '\n' + fs.readFileSync(path.join(dot, f), 'utf8'); } catch { /* none */ }
  try { const w = JSON.parse(fs.readFileSync(path.join(dot, 'waivers.json'), 'utf8')); if (Array.isArray(w)) words += '\n' + w.map((x) => `${x.check || ''} ${x.target || ''} ${x.reason || ''}`).join('\n'); } catch { /* none */ }
  const LEFT = /\b(left (it )?out|leave (it )?out|not built|never built|skipped|dropped|omitted|without it|no (picture|object|scene|ground change|room) for it)\b/i;
  const named = (id) => words.split(/\r?\n/).some((l) => l.includes(id) && LEFT.test(l) && l.replace(id, '').replace(LEFT, '').replace(/[^\p{L}]+/gu, ' ').trim().split(' ').length >= 4);
  return moves.filter((m) => !marked.has(m.id) && !named(m.id)).map((m) => ({ check: 'motion-dealt', where: `[data-move="${m.id}"]`, widths: [], from: 'gate',
    msg: `the plan deals the move ${m.id} (${m.kind || 'a move'}${m.on ? ` on ${String(m.on).slice(0, 70)}` : ''}) and no element carries data-move="${m.id}"`,
    fix: `build the move on the element whose object changes at that beat and mark it data-move="${m.id}" (references/motion.md); a move left out is named in .taste-skill/report.md with its id and the reason` }));
}

// stage-own (clean-9d item 4, a WARN): a step of a held stage built as a track of sections (the day-journey's hours, the
// backdrop's screens, the chapter-half's chapters: <section data-ar-step> in a <div data-ar-track>) with a data-bleed,
// or a data-ground other than its track's: the stage carries its steps' picture and ground, and the plan deals those
// rows as the stage's steps (r25 Tracewell's plan dealt #queue a screen and #path a bleed on the light ground inside the
// held day; the builder named the contradiction)
export function stageOwnChecks(html) {
  const src = strip(html), out = [];
  let track = null;
  for (const m of src.matchAll(/<(div|section)\b[^>]*>/gi)) {
    const tag = m[0];
    if (/^<div\b/i.test(tag) && attr(tag, 'data-ar-track') !== null) { track = { ground: (attr(tag, 'data-ground') || '').trim() }; continue; }
    if (!track || !/^<section\b/i.test(tag) || attr(tag, 'data-ar-step') === null) continue;
    const cls = (attr(tag, 'class') || '').split(/\s+/);
    if (!cls.some((c) => /^(?:ar-hour|ar-backdrop__screen|ar-half__chapter)$/.test(c))) continue;
    const bleed = attr(tag, 'data-bleed') !== null, ground = (attr(tag, 'data-ground') || '').trim(), own = ground && ground !== track.ground;
    if (!bleed && !own) continue;
    const id = attr(tag, 'id'), where = id ? '#' + id : 'section.' + cls.find((c) => /^ar-/.test(c));
    out.push({ check: 'stage-own', where, widths: [], from: 'gate',
      msg: `${where}, a step of the held stage, ${bleed ? 'carries data-bleed' : ''}${bleed && own ? ' and ' : ''}${own ? `stands on a ground of its own (data-ground="${ground}"${track.ground ? `, the track's "${track.ground}"` : ''})` : ''}: the stage carries its steps' picture and ground`,
      fix: 'take the data-bleed and the data-ground off the step: its picture is a state of the stage (data-ar-state) and its ground the stage\'s; the plan deals the stage\'s rows as its steps (references/architecture.md)' });
  }
  return out;
}

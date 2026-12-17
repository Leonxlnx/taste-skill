import { visibleMarkup } from './source-markup.mjs';
// opening-drift.mjs: the dealt opening move is built (motion-1 left it open; clean-6b item 6). plan.json opening { id,
// row } names a move of assets/openings: the page lays data-opening="<id>" on the hero and loads the openings runtime
// (openings.js), or the gate's deal-drift FAILs, as a missing big moment does. The section the opening lands on
// (data-op-next) holds no held stage: no data-ar-track on it, inside it or round it, no held steps part (data-scroll=
// "steps") in it (clean-8c item 2; r24 Osteria and Feld: the opening's landing and the held stage dealt on one section).
//   openingDrift(live, plan) -> [{ check: 'deal-drift', where, msg, fix }]   live: the page's HTML without its comments
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const STAGE = /\sdata-ar-track\b|\sdata-scroll\s*=\s*["']?steps(?![\w-])/i;
const name = (attrs, tag) => { const m = /\sid\s*=\s*["']?([\w-]+)/i.exec(attrs); return m ? '#' + m[1] : 'its <' + tag + '>'; };

// the opening's landing section when a held stage stands on it, in it or round it: '#id' (or its tag), else null
function stageOnLanding(html) {
  const stack = [];
  let landing = -1;
  const src = visibleMarkup(html);
  for (const m of src.matchAll(/<(\/?)([a-z][\w-]*)\b([^>]*)>/gi)) {
    const close = m[1] === '/', tag = m[2].toLowerCase(), attrs = m[3] || '';
    if (close) {
      const at = stack.map((e) => e.tag).lastIndexOf(tag);
      if (at >= 0) { stack.length = at; if (landing >= stack.length) return null; }
      continue;
    }
    if (VOID.has(tag) || /\/\s*$/.test(attrs)) continue;
    const el = { tag, attrs };
    stack.push(el);
    if (landing < 0 && /\sdata-op-next\b/i.test(attrs)) {
      landing = stack.length - 1;
      const round = stack.find((e) => STAGE.test(' ' + e.attrs));
      if (round) return name(attrs, tag);
    } else if (landing >= 0 && STAGE.test(' ' + attrs)) return name(stack[landing].attrs, stack[landing].tag);
  }
  return null;
}

export function openingDrift(live, plan) {
  const o = plan && plan.opening, id = o && typeof o.id === 'string' ? o.id.trim() : '';
  if (!id) return [];
  const html = String(live || '');
  const mounted = new RegExp(`\\sdata-opening\\s*=\\s*["']?${reEsc(id)}(?![\\w-])`, 'i').test(html);
  const runtime = /<script\b[^>]*\bsrc\s*=\s*["'][^"']*\bopenings\.js(?:[?#][^"']*)?["']/i.test(html);
  const lay = `copy <skill>/assets/openings/${id}.html onto the dealt hero (data-opening="${id}" on its section, data-op-next on the section after it), link assets/openings/openings.css and load assets/openings/openings.js once (the demo: assets/openings/demo/${id}.html); a move the page cannot take: start.mjs plan --opening none, and say why in .taste-skill/copy.md`;
  if (!mounted) return [{ check: 'deal-drift', where: `opening ${id}`, msg: `The plan in .taste-skill/plan.json deals the opening ${id} on the hero${o.row ? ' and ' + o.row : ''} and the page has no element with data-opening="${id}", so lay the move on the hero as its skeleton shows.`, fix: lay }];
  if (!runtime) return [{ check: 'deal-drift', where: `opening ${id}`, msg: `The page lays data-opening="${id}" on the hero and loads no openings.js, so the move never plays: load the openings runtime.`, fix: lay }];
  const shared = stageOnLanding(html);
  if (shared) {
    const held = plan.moment && plan.moment.row ? plan.moment.row : '';
    return [{ check: 'deal-drift', where: `opening ${id}`, msg: `The opening ${id} lands on ${shared} (data-op-next) and a held stage (data-ar-track or a held steps part) stands on that section too: the opening holds it under the hero, and a second hold there reads as one move stopping twice.`,
      fix: `build the held stage on its own row${held ? ' (the plan\'s big moment line: ' + held + ')' : ''}, after the section the opening lands on; a page that cannot: start.mjs plan --opening none, and say why in .taste-skill/copy.md` }];
  }
  return [];
}

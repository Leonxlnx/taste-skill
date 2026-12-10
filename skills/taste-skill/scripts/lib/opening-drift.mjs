// opening-drift.mjs: the dealt opening move is built (motion-1 left it open; clean-6b item 6). plan.json opening { id,
// row } names a move of assets/openings: the page lays data-opening="<id>" on the hero and loads the openings runtime
// (openings.js), or the gate's deal-drift FAILs, as a missing big moment does.
//   openingDrift(live, plan) -> [{ check: 'deal-drift', where, msg, fix }]   live: the page's HTML without its comments
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');

export function openingDrift(live, plan) {
  const o = plan && plan.opening, id = o && typeof o.id === 'string' ? o.id.trim() : '';
  if (!id) return [];
  const html = String(live || '');
  const mounted = new RegExp(`\\sdata-opening\\s*=\\s*["']?${reEsc(id)}(?![\\w-])`, 'i').test(html);
  const runtime = /<script\b[^>]*\bsrc\s*=\s*["'][^"']*\bopenings\.js(?:[?#][^"']*)?["']/i.test(html);
  const lay = `copy <skill>/assets/openings/${id}.html onto the dealt hero (data-opening="${id}" on its section, data-op-next on the section after it), link assets/openings/openings.css and load assets/openings/openings.js once (the demo: assets/openings/demo/${id}.html); a move the page cannot take: start.mjs plan --opening none, and say why in .taste-skill/copy.md`;
  if (!mounted) return [{ check: 'deal-drift', where: `opening ${id}`, msg: `The plan in .taste-skill/plan.json deals the opening ${id} on the hero${o.row ? ' and ' + o.row : ''} and the page has no element with data-opening="${id}", so lay the move on the hero as its skeleton shows.`, fix: lay }];
  if (!runtime) return [{ check: 'deal-drift', where: `opening ${id}`, msg: `The page lays data-opening="${id}" on the hero and loads no openings.js, so the move never plays: load the openings runtime.`, fix: lay }];
  return [];
}

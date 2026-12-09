// The composed licence (v2.5.5): a section built as a scene is composed on purpose, so the checks that read
// composition (where a block starts and ends, how tall a section is against its content, how columns and rows line up,
// how headings rank) do not judge inside it; the checks that read breakage always do.
//
// Composed, as RULES and SKILL.md name it: [data-scene] other than "practical" (a form, prices, FAQ, hours: boxed
// panels belong there and are judged), [data-big] (the plan's one big piece), [data-ar-track] (the dealt page
// architecture) and [data-signature] (the builder's own idea). The licence reaches the section that holds one (the
// scene is its section: a big piece or a signature inside a section composes that section), or the whole of an
// architecture's track (a wrapper of several sections). It is read in the browser (composedProbe) and applied to the
// findings by where they point (licence): the id of the section, or of anything inside it, in the finding's where.
//
// Not judged inside a composed scene (LICENSED, each reads composition):
//   container-edges, row-lines, section-height, section-air, empty-area, empty-band, one-section, split-pair,
//   hero-screen, hero-fold, edge-left, edge-right, bleed-one-side, spill, lines, one-sided, uneven-columns,
//   thin-section, split-run, boxed-run, stagger, top-stagger, off-grid, col-edge, right-edge, centre-axis, row-gap,
//   section-gaps, hole, proximity, heading-scale, heading-align, split-align, tilt, no-visual, text-only, card-visual,
//   card-layout, half-empty, view-thin, picture-sparse, small-in-frame, headline-narrow, no-scale-contrast,
//   photo-tall, hero-empty-column, words-beside-picture (finish-checks.mjs leaves a composed section out of
//   its count; a split scene still counts), cramped (the section's padding,
//   the heading's gap and the card gap; text against a picture's edge stays), hero-match (the hero's composition; a
//   hero dealt with a picture and built with none still FAILs: lib/hero-sig.mjs).
// Judged everywhere (breakage, the house rules, the slop list): overflow and off-viewport, collide, cut-text,
//   fold-cut, overlap-text, contrast, text-contrast, busy-ground, button-contrast, assets, console-error,
//   empty-visual, blank-screen, broken, missing, stretched or upscaled photographs (photo-upscale, photo-stretch,
//   photo-sharp, photo-weight, photo-repeat), perf, reduced-motion, hidden-content and still-wrong (no-script
//   visibility), tap-size, focus, heading-lines, too-much-text and word-budget, picture-mix and line-diagram,
//   hairline-heavy, icon-rainbow, mockup-glow, device-bezel, device-satellites, mockup-words, the copy and motion
//   lints, and every check not named above.
// (and [data-big-scene], a kit scene's held stage: the kit composes it, lib/scene-stage.mjs)
// the seven scene roles a section carries (data-scene="<role>", RULES' contract); any other data-scene value is the objects
// kit's mount (product-turntable, exploded-layers, split-reveal, dot-object, dither-sequence), which the effect checks read
export const SCENE_ROLES = ['bleed', 'display', 'object', 'screen', 'split', 'quiet', 'practical'];
// the objects kit's mounts alone, as a selector: [data-scene] whose value is no role
export const SCENE_MOUNT = '[data-scene]:not(' + SCENE_ROLES.map((r) => '[data-scene=' + r + ']').join(',') + ')';
export const COMPOSED = '[data-scene]:not([data-scene="practical"]), [data-big], [data-ar-track], [data-signature], [data-big-scene]';
// an architecture's wrapper (9 Dec, gate-36 with deal-36): a track that is no section of its own (the day-journey's div of
// hour sections) stands straight in <main> and is transparent: its child sections are the page's sections (one h2 each),
// the wrapper holds no heading and needs no data-scene. A section[data-ar-track] stays one section with its steps inside.
export const AR_WRAPPER = 'main > [data-ar-track]:not(section):not(article)';
export const AR_SECTIONS = AR_WRAPPER + ' > section';

export const LICENSED = new Set([
  'container-edges', 'row-lines', 'section-height', 'section-air', 'empty-area', 'empty-band', 'one-section', 'split-pair',
  'hero-screen', 'hero-fold', 'edge-left', 'edge-right', 'bleed-one-side', 'spill', 'lines', 'one-sided', 'uneven-columns',
  'thin-section', 'split-run', 'boxed-run', 'stagger', 'top-stagger', 'off-grid', 'col-edge', 'right-edge', 'centre-axis',
  'row-gap', 'section-gaps', 'hole', 'proximity', 'heading-scale', 'heading-align', 'split-align', 'tilt', 'no-visual',
  'text-only', 'card-visual', 'card-layout', 'half-empty', 'view-thin', 'picture-sparse', 'small-in-frame',
  'headline-narrow', 'no-scale-contrast', 'photo-tall', 'hero-empty-column', 'cramped', 'flush',
]);
// cramped's text-against-an-edge part (key "edge") is a reading fault, kept everywhere
const licensedCheck = (f) => LICENSED.has(f.check) && !(f.check === 'cramped' && /^edge/.test(String(f.key || '')));

// in the page (serialised: nothing from module scope). Returns the ids the licence covers, the scenes found, how many
// composed scopes carry no id (the licence cannot point at them) and whether the hero is one.
export function composedProbe(COMPOSED) {
  const roots = [...document.querySelectorAll(COMPOSED)];
  const scopes = new Set();
  for (const e of roots) {
    if (e.matches('[data-ar-track]')) { scopes.add(e); continue; }
    let s = e.matches('section') ? e : e.closest('section');
    while (s && s.parentElement && s.parentElement.closest('section')) s = s.parentElement.closest('section');
    scopes.add(s || e.closest('header, footer, main > *') || e);
  }
  // a wrapper in main (an article, a div) whose every section is composed is one scene with them (the Okan exemplar's
  // project chapters: an article of a bleed and a sideways run); a wrapper with one plain section stays as it is
  for (const s of [...scopes]) {
    const w = s.closest('main > *');
    if (!w || w === s || scopes.has(w)) continue;
    const parts = [...w.querySelectorAll(':scope > section, :scope > article, :scope > div')].filter((x) => x.offsetHeight > 0);
    if (parts.length && parts.every((x) => [...scopes].some((o) => o === x || o.contains(x) || x.contains(o)))) scopes.add(w);
  }
  // an architecture's track holds its sections: one scope, not each again
  const top = [...scopes].filter((s) => ![...scopes].some((o) => o !== s && o.contains(s)));
  const ids = new Set(), names = [];
  let unnamed = 0;
  // a scope with no id is found by its tag and first class (section.height) when no section outside the licence shares it
  const all = [...document.querySelectorAll('section, article, [data-ar-track]')];
  for (const s of top) {
    if (s.id) ids.add(s.id);
    else {
      const c = [...s.classList].find((x) => /^[A-Za-z_][\w-]*$/.test(x)), token = c ? s.localName + '.' + c : '';
      if (token && all.every((o) => !o.matches(token) || top.some((t) => t.contains(o)))) names.push(token); else unnamed++;
    }
    for (const e of s.querySelectorAll('[id]')) if (e.id) ids.add(e.id);
  }
  // by the marks alone (9 Dec, r17 Fieldnote): a finding names its element by a path of at most four steps (the checkers'
  // selOf), so an element deep in a scene names no id of its scope. Every element inside a scope is listed by that same
  // path, when the path finds nothing outside the licence
  const pathOf = (el) => {
    const parts = [];
    for (let e = el; e && e.nodeType === 1 && e !== document.body && e !== document.documentElement && parts.length < 4; e = e.parentElement) {
      const tag = e.tagName.toLowerCase();
      if (e.id && /^[A-Za-z][\w-]*$/.test(e.id)) { parts.unshift(tag + '#' + e.id); break; }
      const cls = [...e.classList].filter((c) => /^[A-Za-z_][\w-]*$/.test(c) && !/^(is|js|has)-/.test(c)).slice(0, 2);
      let x = tag + cls.map((c) => '.' + c).join('');
      const p = e.parentElement;
      if (p) { const same = [...p.children].filter((y) => y.tagName === e.tagName); if (same.length > 1 && (!cls.length || same.filter((y) => cls.every((c) => y.classList.contains(c))).length > 1)) x += ':nth-of-type(' + (same.indexOf(e) + 1) + ')'; }
      parts.unshift(x);
    }
    return parts.join(' > ');
  };
  const inside = (e) => top.some((t) => t === e || t.contains(e));
  const paths = new Set();
  let listed = 0;
  for (const s of top) for (const e of [s, ...s.querySelectorAll('*')]) {
    if (listed > 6000) break;
    if (/^(script|style|template|path|g|use|defs|stop|lineargradient|radialgradient|tspan|source|br)$/i.test(e.localName)) continue;
    const p = pathOf(e);
    if (!p || paths.has(p)) continue;
    listed++;
    try { if ([...document.querySelectorAll(p)].every(inside)) paths.add(p); } catch { /* a class the selector cannot hold */ }
  }
  const hero = document.querySelector('main > .hero, main > section:first-of-type, .hero');
  const scenes = roots.map((e) => ({ id: e.id || (e.closest('[id]') || {}).id || '', tag: e.localName, scene: e.getAttribute('data-scene'), big: e.getAttribute('data-big'), ar: e.hasAttribute('data-ar-track'), signature: e.hasAttribute('data-signature') }));
  const sections = document.querySelectorAll('main > section, main > article, main > .section, main > [data-ar-track]:not(section):not(article) > section').length;
  return { ids: [...ids], names: [...new Set(names)], paths: [...paths], scopes: top.length, sections, scenes, unnamed, hero: !!(hero && top.some((s) => s.contains(hero) || hero.contains(s))) };
}

// the part of a where that names elements: up to the quoted text a checker adds ("... "the words"")
const namesOf = (w) => String(w || '').split('"')[0];
export function inComposed(where, map) {
  if (!map || !((map.ids && map.ids.length) || (map.names && map.names.length) || (map.paths && map.paths.length))) return false;
  const w = namesOf(where);
  // an element named by its path (composedProbe's paths: the checkers' four-step selOf), the whole where or its first part
  if (map.paths && map.paths.length) {
    const P = map._paths || (Object.defineProperty(map, '_paths', { value: new Set(map.paths), enumerable: false }), map._paths);
    const t = w.trim(), head = t.split(/\s+\/\s+|\s+\(/)[0].trim();
    if (P.has(t) || P.has(head)) return true;
  }
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // a scope with no id, by its tag and first class: section.height, section.height.band, section.height:nth-of-type(3)
  if ((map.names || []).some((n) => new RegExp('(^|[\\s>(/])' + esc(n) + '(?![\\w-])').test(w))) return true;
  if (!w.includes('#')) return false;
  return (map.ids || []).some((id) => new RegExp('#' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])').test(w));
}

// findings (consistency's { check, sel } or the layout check's { rule, where }) split into the kept and the licensed
export function licence(findings, map) {
  const kept = [], licensed = [];
  for (const f of findings || []) {
    const check = f.check || f.rule;
    if (licensedCheck({ ...f, check }) && inComposed(f.sel || f.where, map)) licensed.push(f);
    else if (OFFSCREEN.has(check) && skipLink(f)) licensed.push(f);
    // a page built of scenes (half its sections or more composed) may draw its own lines with no .wrap: the layout
    // check's page-wide "no .wrap" is then no fault (the 9 Dec exemplars); the scenes' breakage is still read
    else if (check === 'container' && /^page$/.test(String(f.where || f.sel || '')) && map && map.sections && map.scopes * 2 >= map.sections) licensed.push(f);
    else kept.push(f);
  }
  return { kept, licensed };
}
// a skip link parked off the screen until the first Tab (left: -999px, or clipped to 1px) is no block of the layout: the
// edge and overflow checks do not read it (the 9 Dec exemplars: container-edges at 1440, off-viewport at 320); its focus
// state is the focus checks' business
const OFFSCREEN = new Set(['container-edges', 'off-viewport', 'spill', 'edge-left', 'edge-right', 'bleed-one-side', 'collide']);
const skipLink = (f) => /(^|[\s>])a\.skip(-link|-to)?(?![\w-])|\.skip-link\b/i.test(namesOf(f.sel || f.where)) || /^Skip to /i.test(String(f.text || '')) || /"Skip to /i.test(String(f.where || ''));

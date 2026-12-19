// taste-skill craft-checks.mjs - the crude kinds of references/craft.md, measured in the page. All WARNs: a crude
// drawing is not broken, it is unfinished, and the builder's close look (inspect.mjs) decides the rest.
//
//   flat-drawing     an inline drawing (svg over 200x200 css px) in under 8 colours, with no gradient and no filter
//   no-shadow        a drawn object that stands in its frame (its drawing leaves a margin on every side) with no
//                    contact shadow: no blur, no drop-shadow, no box-shadow around it, no soft shape under it
//   one-weight       a drawing with more than 20 stroked shapes, every stroke one rendered width
//   small-in-frame   a drawing whose drawn content covers under FRAME_SHARE of its frame (the same share view-thin
//                    holds a product view to, and inspect.mjs names in its hints)
//   opaque-borders   inside a product view, four or more hairline borders in an opaque grey, none in the ink at an alpha
//   no-scale-contrast  in a hero with no picture or a section built as type (a statement, .close--type,
//                    data-type-led), the largest text under 4 times the smallest
//   use-unstyled     an svg <use> whose part is coloured only by a stylesheet's descendant selector: the copy renders
//                    in black (or without its stroke), since the selector does not reach into the copy
//
// Left alone: icons and drawings under 200x200, logos and marks (in a nav, header, footer, button or link, or marked
// .logo, .brand, [data-mark], [data-logo]), lettering (an svg in an h1 or h2, the type kit's .tt-wordmark), the kit's own diagram cards, charts and maps ([data-diagram], .dg,
// [data-chart], [data-map]), the kit's UI fragments for the drawing checks, and a deliberate line drawing that says
// so: data-style="line" on the svg or around it (flat-drawing and no-shadow; one weight is still a miss there).
//
// consistency.mjs runs measureCraft at 1440 on every section of main (checkCraft); tests/craft.mjs runs it on both
// halves of every pair in assets/craft/pairs, where it must stay quiet on the finished half.
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs

export const FRAME_SHARE = 0.35;
// a phone as a product view (a portrait device, hero or section): its minimum at 1440, the one number compose.md,
// craft.md (Product views) and SKILL.md give and view-thin holds a phone to (r8: the 880 x 480 window rule told a
// phone-only app its phone was thin)
export const PHONE_VIEW = { w: 300, h: 600 };
export const CRAFT = { drawMin: 200, colours: 8, stroked: 20, opaque: 4, scale: 4 };

// Runs inside the page. o: { scopes (css selector of the parts to judge; default the sections of main), frameShare,
// drawMin, colours, stroked, opaque, scale, typeAll (judge the type of every part with no picture: the pairs' stages),
// stats (also return the raw measures) }
export function measureCraft(o = {}) {
  const SHARE = o.frameShare ?? 0.35, MIN = o.drawMin ?? 200, COLOURS = o.colours ?? 8, STROKED = o.stroked ?? 20, OPAQUE = o.opaque ?? 4, SCALE = o.scale ?? 4;
  const scopes = [...document.querySelectorAll(o.scopes || 'main > section, main > div.section, body > section')]
    .filter((s) => !(s.parentElement && s.parentElement.closest(o.scopes || 'main > section')));
  const findings = [], stats = [];
  const shown = (e) => e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true;
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true }), cache = new Map();
  // any CSS colour as [r, g, b, a] (a 0..1), through a 1x1 canvas; null for none, transparent or a url()
  const col = (s) => {
    if (!s || s === 'none' || s === 'transparent' || /^url\(/i.test(s)) return null;
    if (cache.has(s)) return cache.get(s);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data, v = [d[0], d[1], d[2], d[3] / 255];
    cache.set(s, v); return v;
  };
  const key = (v) => v.slice(0, 3).map((x) => Math.round(x / 6)).join(',');
  const selOf = (el) => {
    const parts = [];
    for (let e = el; e && e.nodeType === 1 && e !== document.body && parts.length < 3; e = e.parentElement) {
      const tag = e.tagName.toLowerCase();
      if (e.id && /^[A-Za-z][\w-]*$/.test(e.id)) { parts.unshift(tag + '#' + e.id); break; }
      const cls = [...e.classList].filter((c) => /^[A-Za-z_][\w-]*$/.test(c)).slice(0, 2);
      parts.unshift(tag + cls.map((c) => '.' + c).join(''));
    }
    return parts.join(' > ');
  };
  const MARKS = 'nav, header, footer, button, a, .logo, .brand, [data-mark], [data-logo], [class*="logo" i], h1, h2, .tt-wordmark, [data-wordmark]';
  const CHARTS = '[data-diagram], .dg, [data-chart], [data-map]';
  const VIEWS = '[data-ui], [data-ui-still], [data-example], .app-frame, .hero__window, .ui-win, .ui-panel, .device, .ts-device, .d-win, .dw';
  const LINE = '[data-style="line"]';
  const emit = (scope, i, check, el, msg, fix) => findings.push({ check, sev: 'WARN', id: 0, sel: scope.id ? '#' + scope.id : el ? selOf(el) : 'section', text: '', doc: null, msg, fix, scope: i });
  const groundOf = (e) => { for (let a = e; a; a = a.parentElement) { const b = col(getComputedStyle(a).backgroundColor); if (b && b[3] > 0.5) return b; } return [255, 255, 255, 1]; };
  // the frame of a drawing: its own ground shape, else the nearest box around it with its own ground, border or shadow
  const frameOf = (svg, scope, hasGround) => {
    if (hasGround) return svg.getBoundingClientRect();
    for (let a = svg.parentElement; a && a !== document.body; a = a.parentElement) {
      // a section's own ground is the page's band, never a drawing's frame (a pair's stage is: it is a part, not a section)
      if (a === scope && /^(SECTION|MAIN|BODY|FOOTER)$/.test(a.tagName)) break;
      const c = getComputedStyle(a), bg = col(c.backgroundColor), r = a.getBoundingClientRect();
      const own = (bg && bg[3] > 0.1 && (() => { const u = a.parentElement ? groundOf(a.parentElement) : [255, 255, 255, 1]; return Math.abs(bg[0] - u[0]) + Math.abs(bg[1] - u[1]) + Math.abs(bg[2] - u[2]) > 6; })())
        || /gradient|url\(/.test(c.backgroundImage) || (c.boxShadow && c.boxShadow !== 'none')
        || ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(c['border' + s + 'Width']) >= 1 && (col(c['border' + s + 'Color']) || [0, 0, 0, 0])[3] > 0.1);
      if (own && r.width * r.height >= svg.getBoundingClientRect().width * svg.getBoundingClientRect().height * 0.98) return r;
      if (a === scope) break;
    }
    // no box around it: it sits on the section's ground and is measured inside its own box (as inspect.mjs does)
    return svg.getBoundingClientRect();
  };
  const shadowAround = (el, scope) => {
    for (let a = el; a && a !== scope.parentElement; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (c.boxShadow && c.boxShadow !== 'none') return true;
      if (/drop-shadow|blur/.test(c.filter || '')) return true;
    }
    return false;
  };

  scopes.forEach((scope, i) => {
    if (!shown(scope)) return;
    const S = { scope: i, sel: scope.id ? '#' + scope.id : selOf(scope), drawings: [], views: [], type: null };
    // ---- the drawings
    const svgs = [...scope.querySelectorAll('svg')].filter((s) => !(s.parentElement && s.parentElement.closest('svg')) && shown(s));
    for (const svg of svgs) {
      const box = svg.getBoundingClientRect();
      if (box.width < MIN || box.height < MIN * 0.6 || box.width * box.height < MIN * MIN) continue;
      if (svg.closest(MARKS) || svg.closest(CHARTS) || svg.closest(VIEWS) && !svg.closest('[data-visual], [data-object], [data-subject]')) continue;
      const line = !!svg.closest(LINE);
      const A = Math.max(1, box.width * box.height);
      const shapes = [...svg.querySelectorAll('path, rect, circle, ellipse, line, polyline, polygon, use, text, image')].filter((s) => !s.closest('defs, clipPath, mask, pattern, symbol, marker'));
      const colours = new Set(), widths = new Map();
      let grads = 0, filters = 0, stroked = 0, ground = null, softUnder = 0, texts = 0;
      let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity, vis = 0;
      for (const s of shapes.slice(0, 2500)) {
        const cs = getComputedStyle(s);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const rr = s.getBoundingClientRect();
        if (rr.width < 0.5 && rr.height < 0.5) continue;
        vis++;
        if (s.tagName.toLowerCase() === 'text') texts++;
        const f = cs.fill, st = cs.stroke;
        if (!ground && (rr.width * rr.height) / A >= 0.9 && f && f !== 'none' && /^(rect|path)$/i.test(s.tagName)) { ground = s; if (/^url\(/i.test(f)) grads++; else { const v = col(f); if (v) colours.add(key(v)); } continue; }
        l = Math.min(l, rr.left); t = Math.min(t, rr.top); r = Math.max(r, rr.right); b = Math.max(b, rr.bottom);
        for (const p of [f, st]) {
          if (!p || p === 'none') continue;
          if (/^url\(/i.test(p)) { const id = (p.match(/#([^"')]+)/) || [])[1], ref = id && document.getElementById(id); if (ref && /gradient/i.test(ref.tagName)) grads++; else if (ref && /pattern/i.test(ref.tagName)) grads++; }
          else { const v = col(p); if (v && v[3] > 0.02) colours.add(key(v)); }
        }
        if (cs.filter && cs.filter !== 'none') filters++;
        const sw = parseFloat(cs.strokeWidth);
        if (st && st !== 'none' && sw > 0) { stroked++; const m = s.getScreenCTM && s.getScreenCTM(); const k = m ? Math.hypot(m.a, m.b) : 1; const w = Math.round(sw * k * 4) / 4; widths.set(w, (widths.get(w) || 0) + 1); }
        // a soft shape under the drawing: a dark ellipse or path at low opacity, wider than tall (a drawn contact shadow)
        const fv = col(f), op = parseFloat(cs.opacity) * parseFloat(cs.fillOpacity);
        if (fv && (op < 0.6 || fv[3] < 0.6) && (fv[0] + fv[1] + fv[2]) / 3 < 120 && rr.width > rr.height * 2 && rr.width >= box.width * 0.15) softUnder++;
      }
      for (const st of svg.querySelectorAll('stop')) { const v = col(getComputedStyle(st).stopColor); if (v) colours.add(key(v)); }
      // a part drawn once and placed with <use> (a rig, a sprite): its own paint counts where it sets one
      for (const u of svg.querySelectorAll('use')) {
        const id = (u.getAttribute('href') || u.getAttribute('xlink:href') || '').replace(/^#/, ''), ref = id && document.getElementById(id);
        if (!ref || ref.contains(u)) continue;
        for (const p of [ref, ...ref.querySelectorAll('path, rect, circle, ellipse, line, polyline, polygon, g')]) {
          const cs = getComputedStyle(p);
          for (const [a, v] of [['fill', cs.fill], ['stroke', cs.stroke]]) {
            if (!(p.hasAttribute(a) || (p.style && p.style[a]))) continue;
            if (/^url\(/i.test(v)) { const rid = (v.match(/#([^"')]+)/) || [])[1], r2 = rid && document.getElementById(rid); if (r2 && /gradient|pattern/i.test(r2.tagName)) grads++; }
            else { const c = col(v); if (c && c[3] > 0.02) colours.add(key(c)); }
          }
          if (cs.filter && cs.filter !== 'none') filters++;
        }
      }
      for (const g of svg.querySelectorAll('g, svg')) { const cs = getComputedStyle(g); if (cs.filter && cs.filter !== 'none') filters++; }
      const blur = svg.querySelectorAll('feGaussianBlur, feDropShadow').length;
      // nothing drawn but a ground (a grain or tint layer over a section): not a drawing
      if (!vis || l === Infinity) continue;
      const frame = frameOf(svg, scope, !!ground);
      const content = r > l && b > t ? (Math.min(r, frame.right) - Math.max(l, frame.left)) * (Math.min(b, frame.bottom) - Math.max(t, frame.top)) : 0;
      const share = Math.max(0, content) / Math.max(1, frame.width * frame.height);
      // stands in its frame: a margin on every side of the drawn content (a scene that runs out of its frame does not)
      const m = Math.min(frame.width, frame.height) * 0.03;
      const stands = l > frame.left + m && r < frame.right - m && t > frame.top + m && b < frame.bottom - m;
      const shadow = blur > 0 || filters > 0 || softUnder > 0 || shadowAround(svg, scope);
      const d = { sel: selOf(svg), w: Math.round(box.width), h: Math.round(box.height), colours: colours.size, grads, filters: filters + blur, stroked, widths: [...widths.keys()].sort((x, y) => x - y), share: Math.round(share * 100) / 100, stands, shadow, line, texts };
      S.drawings.push(d);
      if (!line && colours.size < COLOURS && !grads && !filters && !blur)
        emit(scope, i, 'flat-drawing', svg, `a ${d.w}x${d.h} drawing in ${colours.size} colour${colours.size === 1 ? '' : 's'}, no gradient and no filter: one fill a shape reads as a diagram`,
          'give every part one light and three tones (light, base, dark) and a contact shadow (references/craft.md, One light, three tones; the pair of its kind in assets/craft/pairs); a deliberate line drawing says so with data-style="line"');
      if (!line && stands && !shadow)
        emit(scope, i, 'no-shadow', svg, `a ${d.w}x${d.h} drawn object stands inside its frame with no contact shadow (no blur, no drop-shadow, no soft shape under it): it floats`,
          'draw a tight contact shadow and a wide soft one, offset away from the light (references/craft.md, Highlight, core, contact; Grounded shadow)');
      if (stroked > STROKED && widths.size === 1)
        emit(scope, i, 'one-weight', svg, `${stroked} stroked shapes, every stroke ${[...widths.keys()][0]}px`,
          'give lines a weight by role: structure heaviest, parts in the middle, hatching and guides under 1px (references/craft.md, Line weight by role)');
      if (share < SHARE && content > 0)
        emit(scope, i, 'small-in-frame', svg, `the drawn content covers ${Math.round(share * 100)}% of its ${Math.round(frame.width)}x${Math.round(frame.height)} frame (under ${Math.round(SHARE * 100)}%): a thumbnail in an empty box`,
          'make the subject fill most of its frame or leave it by one edge (references/craft.md, Fill the frame; Crop by the frame)');
    }

    // ---- product views: hairlines, not opaque greys
    const views = [...scope.querySelectorAll(VIEWS)].filter((v) => shown(v) && !(v.parentElement && v.parentElement.closest(VIEWS)) && v.getBoundingClientRect().width >= 300);
    for (const v of views) {
      let opaque = 0, alpha = 0, seen = 0;
      for (const e of [v, ...v.querySelectorAll('*')].slice(0, 3000)) {
        if (e instanceof SVGElement) continue;
        const c = getComputedStyle(e);
        for (const s of ['Top', 'Right', 'Bottom', 'Left']) {
          const w = parseFloat(c['border' + s + 'Width']);
          if (!(w > 0 && w <= 1.5) || c['border' + s + 'Style'] === 'none') continue;
          const bc = col(c['border' + s + 'Color']);
          if (!bc || bc[3] < 0.02) continue;
          seen++;
          const grey = Math.max(bc[0], bc[1], bc[2]) - Math.min(bc[0], bc[1], bc[2]) < 24;
          if (bc[3] >= 0.99 && grey) opaque++; else alpha++;
          break;
        }
      }
      S.views.push({ sel: selOf(v), opaque, alpha, seen });
      if (opaque >= OPAQUE && opaque > alpha)
        emit(scope, i, 'opaque-borders', v, `${opaque} hairline borders in the product view are opaque greys (${alpha} in the ink at an alpha): the view reads as a wireframe`,
          'draw borders in the ink at 8 to 16% (color-mix with transparent), and ring a floating window at 12 to 15% (references/craft.md, Few lines)');
    }

    // ---- type: the hero and a section led by type
    // judged: a hero with no picture (a type-only hero), and a section built as a type composition (a statement, the
    // .close--type close, data-type-led); a section of text with a heading is not a type composition
    const hero = scope.matches('.hero, [data-hero], main > section:first-of-type') || !!scope.querySelector('h1');
    const pics = [...scope.querySelectorAll('img, svg, canvas, video, ' + VIEWS)].filter((p) => shown(p) && !p.closest(MARKS) && (() => { const q = p.getBoundingClientRect(); return q.width >= 160 && q.height >= 120; })());
    const typeLed = scope.matches('.statement, [data-family="statement"], [data-type-led], .close--type') || !!scope.querySelector('.close--type, [data-type-led]');
    // a hero whose picture covers 45% of the first screen or more (a photograph, a ground or a canvas behind the words, a
    // CSS background picture too) is a picture hero, and a hero built as a scene (data-scene, data-big) is the builder's
    // composition: neither is a type-only hero (v2.5.5; a quiet headline over a full picture is the dealt look)
    const heroCover = () => {
      // (measured from the hero's top, wherever the page is scrolled: the hero is the first screen)
      const C = 20, cols = Math.ceil(innerWidth / C), rows = Math.ceil(innerHeight / C), grid = new Uint8Array(cols * rows), y0 = scope.getBoundingClientRect().top;
      for (const e of [scope, ...scope.querySelectorAll('*')]) {
        if (!shown(e) || e.closest(MARKS)) continue;
        const bi = getComputedStyle(e).backgroundImage;
        if (!e.matches('img, video, canvas, picture, ' + VIEWS) && !(bi && bi.includes('url('))) continue;
        const q = e.getBoundingClientRect();
        for (let y = Math.max(0, Math.floor((q.top - y0) / C)); y < Math.min(rows, Math.ceil((q.bottom - y0) / C)); y++) for (let x = Math.max(0, Math.floor(q.left / C)); x < Math.min(cols, Math.ceil(q.right / C)); x++) grid[y * cols + x] = 1;
      }
      let on = 0; for (const v of grid) on += v; return on / grid.length;
    };
    const pictureHero = hero && !o.typeAll && (scope.matches('[data-scene], [data-big]') || heroCover() >= 0.45);
    if (!pictureHero && (o.typeAll ? !pics.length : (hero && !pics.length) || typeLed)) {
      const sizes = [];
      const w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const p = n.parentElement;
        if (!n.textContent.trim() || !p || p.closest('script, style, template, svg, nav, [aria-hidden="true"], .sr-only, .visually-hidden, ' + VIEWS) || !shown(p)) continue;
        const rg = document.createRange(); rg.selectNodeContents(n); const rr = rg.getBoundingClientRect();
        if (rr.width < 2 || rr.height < 2) continue;
        sizes.push(parseFloat(getComputedStyle(p).fontSize));
      }
      if (sizes.length >= 2) {
        const big = Math.max(...sizes), small = Math.min(...sizes), k = big / small;
        S.type = { big, small, ratio: Math.round(k * 10) / 10, hero, typeLed };
        if (k < SCALE)
          emit(scope, i, 'no-scale-contrast', scope, `${hero ? 'the hero' : 'a section led by type'}: the largest text is ${big}px, ${Math.round(k * 10) / 10} times the smallest (${small}px), under ${SCALE} times: a caption, not a composition`,
            'make one thing large: the headline six times the smallest text or more, three sizes at most (references/craft.md, Scale contrast; assets/craft/pairs/type-hero.html)');
      }
    }

    // ---- <use> coloured only by a descendant selector
    const rules = [];
    for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (e) { continue; } for (const ru of rs || []) if (ru.selectorText && /[\s>+~]/.test(ru.selectorText.trim()) && (ru.style.fill || ru.style.stroke)) rules.push(ru); }
    let unstyled = 0, first = null;
    for (const u of scope.querySelectorAll('use')) {
      if (!shown(u)) continue;
      const id = (u.getAttribute('href') || u.getAttribute('xlink:href') || '').replace(/^#/, '');
      const ref = id && document.getElementById(id);
      if (!ref) continue;
      const parts = [ref, ...ref.querySelectorAll('*')].filter((e) => /^(path|rect|circle|ellipse|line|polyline|polygon)$/i.test(e.tagName));
      const uc = getComputedStyle(u);
      for (const p of parts) {
        const own = (a) => { for (let e = p; e && e !== ref.parentElement; e = e.parentElement) if (e.hasAttribute(a) || (e.style && e.style[a])) return true; return false; };
        const hit = rules.find((ru) => { try { return p.matches(ru.selectorText); } catch (e) { return false; } });
        if (!hit) continue;
        const pc = getComputedStyle(p);
        const fillLost = hit.style.fill && !own('fill') && pc.fill !== uc.fill;
        const strokeLost = hit.style.stroke && !own('stroke') && pc.stroke !== uc.stroke;
        if (fillLost || strokeLost) { unstyled++; first = first || u; break; }
      }
    }
    if (unstyled) emit(scope, i, 'use-unstyled', first, `${unstyled} svg <use> cop${unstyled === 1 ? 'y takes' : 'ies take'} its colour from a stylesheet's descendant selector, which does not reach into the copy: it renders black or without its stroke`,
      'colour the referenced parts with fill and stroke attributes, currentColor or custom properties, never with descendant selectors (assets/craft/pairs/icons.html)');
    stats.push(S);
  });
  return o.stats ? { findings, stats } : findings;
}

// consistency.mjs: the checks at 1440 (the finish of a drawing does not change with the width)
export async function checkCraft(tab, width) {
  if (width !== 1440) return [];
  const r = await tab.eval('(' + measureCraft.toString() + ')(' + JSON.stringify({ frameShare: FRAME_SHARE, ...CRAFT }) + ')');
  return Array.isArray(r) ? r.map(({ scope, ...f }) => f) : [];
}

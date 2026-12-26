// rule-checks.mjs: the owner's rules as the finish gate measures them in a real browser (references/gate.md, "The
// owner's rules"). No browser of its own and no packages: consistency.mjs registers the two blocks below in its
// MODULES list and runs them in its own headless Chrome, each in tabs it opens itself (phase 'pass', at the first width).
//
//   rules       heading-lines (FAIL: the h1 on at most 2 rendered lines at every width, 390 included; every section h2 on
//               at most 2 at 1440, 1024 and 768 and 3 at 390; lines are counted from the text's line boxes), too-much-text
//               (FAIL: running words a section 40, a paragraph 40, a lead 18, the hero 32, the page 650, 800 on a
//               software page; product UI, forms, tables, menus and price lists ([data-list], dl, table and the kit's
//               list blocks), FAQ answers (details), the footer and legal lines are not running text), cramped (FAIL: a
//               content section's padding read from its boxes, 104px top and bottom at 1440 and 64px at 390, unless it
//               carries .section--compact; the heading block to the first content under it 40px at 1440 and 28px at 390;
//               cards in one row 20px apart; text 16px or more from a picture's or a window's edge), picture-mix (FAIL:
//               a page with photographs shows no drawn illustration: an svg over 120x120 that is no icon, logo, chart,
//               map, diagram or product window, or anything marked data-drawn)
//   motion      motion-missing (FAIL, measured with motion allowed: 3 hero parts or more that change opacity or transform
//               in the first 1.5 s; two content sections or more that reveal or move as the page is scrolled down in steps (WARN
//               motion-same: one entrance on more than 70% of them); two
//               scroll-driven moments or more: a part whose transform follows the scroll position there and back, or a
//               held (sticky or pinned) stage whose content changes while it is held; a hover transition on every button
//               and card (transition-duration over 0 on transform, background, box-shadow or color); and, under
//               prefers-reduced-motion: reduce, every part visible at the end)
// Motion is found by measurement only: computed opacity, transform, translate, scale, rotate and clip-path sampled
// across time and scroll positions, and document.getAnimations(); never by class or attribute names. CSS scroll-driven
// animations and script-driven ones (requestAnimationFrame, GSAP) are read the same way.
// --no-rules and --no-motion skip a block; --rules-widths 1440,1024,768,390 sets the widths heading-lines reads.
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs

// ---------------------------------------------------------------- the in-page library (serialised: nothing from module scope)
export function rulesLib() {
  if (window.__rl) return 1;
  // (the plan's big piece "screen" is the app's own view at full size: its drawing is the product's UI, never an
  // illustration, and its words are the product's: the Contour exemplar)
  const MOCK = '[data-ui], .ui, [class^="ui-"], [class*=" ui-"], .app-frame, [data-app], [data-window], .window, [data-diagram], [data-fx], [data-fx-mounted], [data-product], [data-m-loop], [data-ui-loop], .device, [data-big="screen"], [role="img"]';
  const LIST = '[data-list], dl, table, form, menu, select, details, nav, footer, [class*="legal"], .rows, .menu-card, .menu-col, .hours, .stats, .checks, .logos, .visit__rows, .tile__facts, .hero-facts, .close__facts, .facts--compact, .end-notes, .credits, .price, .terms';
  const NOTEXT = 'h1, h2, h3, h4, h5, h6, button, .btn, [role="button"], label, input, textarea, option, svg, canvas, script, style, noscript, template, [aria-hidden="true"], [hidden], .sr-only, .visually-hidden, .skip-link, .t-label, .badge, .pill, .chip, .step-num, .t-stat, kbd, code';
  const SECTION = 'main > section, main > [role="region"], main > article, main > .section, main > [data-ar-track]:not(section):not(article) > section';
  const DRAWN_NOT = MOCK.replace(', [role="img"]', '');
  const words = (s) => String(s || '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const sel = (el) => {
    if (!el || !el.tagName) return '';
    if (el.id) return '#' + el.id;
    const c = [...el.classList].filter((x) => !/^(is-|has-|js-)/.test(x)).slice(0, 2);
    const own = el.localName + (c.length ? '.' + c.join('.') : '');
    const host = el.parentElement && el.parentElement.closest('[id]');
    return host && host !== el ? '#' + host.id + ' ' + own : own;
  };
  const shown = (el) => {
    if (!el || !el.isConnected) return false;
    if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  };
  const docRect = (r) => ({ left: r.left + scrollX, top: r.top + scrollY, right: r.right + scrollX, bottom: r.bottom + scrollY, width: r.width, height: r.height });
  const sections = () => {
    let s = [...document.querySelectorAll(SECTION)];
    if (!s.length) s = [...document.querySelectorAll('main section')].filter((x) => !x.parentElement.closest('main section'));
    return s.filter((x) => shown(x) && !x.matches('footer, nav'));
  };
  // a heading of the page's own: not one of a card, a list item, a mock or a picture (an article that is a section is one)
  const ownHeading = (h) => { const a = h.closest('article'); return shown(h) && !h.closest(MOCK + ', li, .card, .tile, figure, footer, nav, dialog, details, [aria-hidden="true"]') && !(a && !a.matches(SECTION)); };
  const heroOf = () => { const s = sections(); const h = document.querySelector('main .hero, main [class*="hero"]'); return h && s.includes(h.closest(SECTION)) ? h.closest(SECTION) : s[0] || null; };
  const nameOf = (s) => { const h = s.querySelector('h1, h2'); const t = h ? h.innerText.trim().replace(/\s+/g, ' ').slice(0, 48) : ''; return (s.id ? '#' + s.id : sel(s)) + (t ? ' "' + t + '"' : ''); };
  // the text nodes that are running text: visible, outside headings, buttons, mocks and lists
  function runningTexts(root, { hero = false } = {}) {
    const out = [], tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const skip = hero ? NOTEXT.replace('h1, ', '').replace(', .t-label', '') + ', ' + MOCK + ', nav, footer, details, table, form, dl' : NOTEXT + ', ' + MOCK + ', ' + LIST;
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const p = n.parentElement; if (!p || !/[\p{L}\p{N}]/u.test(n.data)) continue;
      if (p.closest(skip)) continue;
      if (hero && p.closest('a, button, .btn, [role="button"]') && !p.closest('.terms, p')) continue;
      // the captions a pinned big piece shows one at a time (the plan's [data-big] inside the hero, not the hero itself and
      // not around its headline) are the piece's, read with the page's words, not the hero's (the Aster exemplar)
      if (hero) { const big = p.closest('[data-big]'); if (big && big !== root && !big.querySelector('h1')) continue; }
      // and in a hero that is itself the held track (data-big, a scene, a three or architecture track), the later steps
      // (a caption article, [data-cap], [data-step] that does not hold the h1) are the track's, not the first screen's
      if (hero && root.matches('[data-big], [data-scene], [data-three-track], [data-ar-track]')) { const step = p.closest('article, [data-cap], [data-step], figcaption'); if (step && step !== root && root.contains(step) && !step.querySelector('h1') && !step.closest('h1')) continue; }
      if (!shown(p)) continue;
      const cs = getComputedStyle(p);
      if (cs.position === 'absolute' && parseFloat(cs.width) <= 2) continue;
      out.push(n);
    }
    return out;
  }
  // a paragraph-like block of a text node: the closest p, li, blockquote, figcaption or dd, else its parent
  const blockOf = (n) => n.parentElement.closest('p, li, blockquote, figcaption, dd') || n.parentElement;
  // a lead: marked as one, or the line right under a heading set larger than the body text (the contract's lead is never the body size)
  const isLead = (b) => b.matches('.lead, .t-lead, [class*="lead"], .section-head > p') || (b.matches('h1 + p, h2 + p') && parseFloat(getComputedStyle(b).fontSize) >= parseFloat(getComputedStyle(document.body).fontSize) * 1.08);
  function textBudget() {
    const S = sections(), hero = heroOf(), out = { sections: [], hero: null, paras: [], leads: [], total: 0 };
    for (const s of S) {
      const isHero = s === hero;
      const nodes = runningTexts(s, { hero: isHero });
      const blocks = new Map();
      for (const n of nodes) { const b = blockOf(n); blocks.set(b, (blocks.get(b) || 0) + words(n.data)); }
      const count = [...blocks.values()].reduce((a, b) => a + b, 0);
      const list = [...blocks].map(([b, w]) => ({ sel: sel(b), w, text: b.innerText.trim().replace(/\s+/g, ' ').slice(0, 60), lead: isLead(b) })).sort((a, b) => b.w - a.w);
      const body = isHero ? runningTexts(s).reduce((a, n) => a + words(n.data), 0) : count;
      if (isHero) out.hero = { sel: nameOf(s), count, longest: list[0] || null };
      else out.sections.push({ sel: nameOf(s), count, longest: list.find((x) => !x.lead) || list[0] || null, blocks: list.length });
      out.total += body;
      for (const x of list) {
        if (x.lead && x.w > 18) out.leads.push({ ...x, where: nameOf(s) });
        else if (x.w > 40) out.paras.push({ ...x, where: nameOf(s) });
      }
    }
    return out;
  }
  // heading lines from the line boxes of its own text (a hidden copy for screen readers left out)
  function linesOf(h) {
    const cs = getComputedStyle(h), fs = parseFloat(cs.fontSize) || 16;
    let lh = parseFloat(cs.lineHeight); if (!(lh > 0)) lh = fs * 1.2;
    const tops = [], tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), rg = document.createRange();
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const p = n.parentElement; if (!/\S/.test(n.data) || p.closest('[aria-hidden="true"], .sr-only, .visually-hidden') || !shown(p)) continue;
      const pcs = getComputedStyle(p); if (pcs.position === 'absolute' && (parseFloat(pcs.width) <= 2 || /rect\(0/.test(pcs.clip))) continue;
      rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) if (q.width > 1 && q.height > fs * 0.3) tops.push(q.top + q.height / 2);
    }
    tops.sort((a, b) => a - b);
    let n = 0, last = -1e9;
    for (const t of tops) if (t - last > lh * 0.5) { n++; last = t; }
    const r = h.getBoundingClientRect();
    return { lines: n, fs: Math.round(fs), width: Math.round(r.width), maxWidth: cs.maxWidth, words: words(h.innerText) };
  }
  function headingLines() {
    const hs = [...document.querySelectorAll('h1, main h2')].filter(ownHeading);
    return hs.map((h) => ({ tag: h.localName, sel: sel(h), text: h.innerText.trim().replace(/\s+/g, ' ').slice(0, 70), ...linesOf(h) }));
  }
  // what a section shows: text lines, pictures and boxes (a ground or a layer as large as the section is no content)
  // the part of a box its clipping ancestors (inside the section) let show: a parallax picture is laid --depth taller
  // than its frame (motion.css), and its frame's edge is what the visitor sees (r10 Ostra: "padded -48px")
  function clipped(e, r, s) {
    let { left, top, right, bottom } = r;
    for (let a = e.parentElement; a && a !== s.parentElement; a = a.parentElement) {
      const c = getComputedStyle(a), x = c.overflowX !== 'visible', y = c.overflowY !== 'visible';
      if (!x && !y) continue;
      const q = a.getBoundingClientRect();
      if (x) { left = Math.max(left, q.left); right = Math.min(right, q.right); }
      if (y) { top = Math.max(top, q.top); bottom = Math.min(bottom, q.bottom); }
    }
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }
  function contentBoxes(s) {
    const S = s.getBoundingClientRect(), sb = getComputedStyle(s).backgroundColor, out = [];
    const big = (r) => r.width >= S.width * 0.85 && r.height >= S.height * 0.85;
    const tw = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), rg = document.createRange();
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const p = n.parentElement; if (!/\S/.test(n.data) || p.closest('.sr-only, .visually-hidden, [hidden], script, style, template, [data-crossing]') || !shown(p)) continue;
      rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) if (q.width > 1 && q.height > 4) out.push({ el: p, r: q, text: true });
    }
    for (const e of s.querySelectorAll('*')) {
      if (e.closest('svg') && e.localName !== 'svg') continue;
      // crossing art (expressive.css [data-crossing]) sits on the section's edge by design: never content padded inside it
      if (e.closest('[data-crossing]')) continue;
      if (!shown(e)) continue;
      const r = clipped(e, e.getBoundingClientRect(), s); if (r.width <= 1 || r.height <= 1 || big(r)) continue;
      const cs = getComputedStyle(e);
      const media = /^(img|picture|video|canvas|svg|iframe|input|textarea|select|button)$/.test(e.localName);
      const fill = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent' && cs.backgroundColor !== sb;
      const line = ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(cs['border' + k + 'Width']) > 0 && !/rgba\(0, 0, 0, 0\)/.test(cs['border' + k + 'Color']));
      const pic = cs.backgroundImage !== 'none' || cs.boxShadow !== 'none';
      if (!(media || fill || line || pic)) continue;
      if ((cs.position === 'absolute' || cs.position === 'fixed') && !media && e.getAttribute('aria-hidden') === 'true') continue;
      out.push({ el: e, r, text: false });
    }
    return out;
  }
  // each section read with its middle on the screen's middle: a part that follows the scroll (a parallax picture) sits
  // near its own place there, and a reveal there has run
  async function cramped(phone) {
    // the page's dealt density (system.css --density: compact .875, forced to 1 on a phone) scales the padding floor
    const density = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--density')) || 1;
    const S = sections(), hero = heroOf(), out = { pads: [], heads: [], gaps: [], edges: [], density };
    document.documentElement.style.scrollBehavior = 'auto';
    // a section's ground: its own colour or picture, else the page's (two neighbours on one ground share the air between them)
    const groundOf = (s) => { for (let x = s; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.backgroundImage !== 'none') return 'image'; if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent') return c.backgroundColor; } return 'none'; };
    let prev = null;
    for (const s of S) {
      { const q = s.getBoundingClientRect(); scrollTo(0, Math.max(0, scrollY + q.top + q.height / 2 - innerHeight / 2)); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 160))); }
      const R = s.getBoundingClientRect(); if (R.height < 40) { prev = null; continue; }
      const big = (r) => r.width >= R.width * 0.85 && r.height >= R.height * 0.85;
      // a picture that bleeds to a screen edge and runs flush to the section's top or bottom (an .edge-split or
      // .colour-half photograph, a full-bleed picture stacked over the words on a phone) is the section's own edge,
      // not content padded inside it: the air is read from the rest (r10 Ostra and Oriel: edge-split "padded 0px")
      const bleeds = (b) => !b.text && !!b.el.closest('img, picture, video, figure, .edge-photo') && (b.r.left <= 1 || b.r.right >= innerWidth - 1) && (b.r.top <= R.top + 2 || b.r.bottom >= R.bottom - 2);
      const all = contentBoxes(s), inner = all.filter((b) => !bleeds(b) && !(b.el.closest('.edge-photo') && bleeds({ ...b, el: b.el.closest('.edge-photo'), r: b.el.closest('.edge-photo').getBoundingClientRect() })));
      const B = inner.length ? inner : all; if (!B.length) { prev = null; continue; }
      const top = Math.round(Math.min(...B.map((b) => b.r.top)) - R.top), bottom = Math.round(R.bottom - Math.max(...B.map((b) => b.r.bottom))), ground = groundOf(s);
      // on the ground of the section above, the air between their contents is read whole: two paddings' worth
      const shared = prev && prev.ground === ground && ground !== 'image' ? prev.bottom + top : null;
      const was = prev; prev = { bottom, ground, entry: null };
      if (s === hero || s.matches('.section--compact, .hero, .book-after')) continue;   // (.book-after: the booking band under the hero, a strip by design)
      const entry = { sel: nameOf(s), top, bottom, shared, sharedNext: null };
      if (shared != null && was && was.entry) was.entry.sharedNext = shared;
      out.pads.push(entry); prev.entry = entry;
      // the heading block (the h2, its label and its lead) to the first content under it
      const h = [...s.querySelectorAll('h2')].find(ownHeading);
      if (h) {
        let blk = h.parentElement && h.parentElement.matches('.section-head, .section-head > div, hgroup, header, [class*="head"]') && !h.parentElement.querySelector('img, picture, video, canvas, ' + MOCK) ? h.parentElement : h;
        const els = [blk];
        if (blk === h) for (let n = h.nextElementSibling; n && n.matches('p, .lead, .t-lead'); n = n.nextElementSibling) els.push(n);
        const rs = els.filter(shown).map((e) => e.getBoundingClientRect());
        const hb = { left: Math.min(...rs.map((r) => r.left)), right: Math.max(...rs.map((r) => r.right)), bottom: Math.max(...rs.map((r) => r.bottom)) };
        const below = B.filter((b) => !els.some((e) => e.contains(b.el)) && b.r.top >= hb.bottom - 2 && Math.min(b.r.right, hb.right) - Math.max(b.r.left, hb.left) > 0 && !b.el.closest('.t-label'));
        if (below.length) {
          const f = below.reduce((a, b) => (b.r.top < a.r.top ? b : a));
          out.heads.push({ sel: nameOf(s), gap: Math.round(f.r.top - hb.bottom), next: sel(f.el) });
        }
      }
      // cards in one row: boxed or repeated siblings, side by side
      const cards = [...s.querySelectorAll('article, li, .card, .tile, [class*="card"], [class*="tile"]')].filter((c) => shown(c) && !c.closest(MOCK + ', nav, footer, ' + LIST.replace('details, ', '')) && c.getBoundingClientRect().width >= 120 && c.getBoundingClientRect().height >= 80);
      const byParent = new Map(); for (const c of cards) { const p = c.parentElement; if (!byParent.has(p)) byParent.set(p, []); byParent.get(p).push(c); }
      let worst = null;
      for (const [, list] of byParent) {
        if (list.length < 2) continue;
        const rs = list.map((c) => ({ c, r: c.getBoundingClientRect(), cs: getComputedStyle(c) }));
        for (const a of rs) for (const b of rs) {
          if (a === b || Math.abs(a.r.top - b.r.top) > 8 || b.r.left < a.r.right - 1) continue;
          const g = b.r.left - a.r.right;
          if (g > 40) continue;
          if (g <= 2 && parseFloat(a.cs.borderTopLeftRadius) === 0) continue;   // cells of one ruled grid, no cards
          if (!worst || g < worst.gap) worst = { sel: nameOf(s), gap: Math.round(g), a: sel(a.c), b: sel(b.c) };
        }
      }
      if (worst) out.gaps.push(worst);
      // text into a picture's or a window's edge
      const pics = [...s.querySelectorAll('img, picture, video, canvas, svg, .frame, ' + MOCK)].filter((p) => {
        if (!shown(p) || (p.localName === 'svg' && p.closest(MOCK + ', .frame, picture'))) return false;
        if (p.localName === 'img' && p.closest('picture')) return false;
        const r = p.getBoundingClientRect(); return r.width >= 120 && r.height >= 80 && !big(r) && !p.parentElement.closest('.frame, ' + MOCK + ', svg');
      });
      const texts = [...s.querySelectorAll('p, h1, h2, h3, h4, li, blockquote, .btn')].filter((t) => shown(t) && !t.closest(MOCK + ', .fact-line, figcaption, small, .t-small, nav, [aria-hidden="true"]') && !t.querySelector('p, li, h2, h3'));
      let edge = null;
      for (const t of texts) {
        const tr = t.getBoundingClientRect();
        for (const p of pics) {
          if (p.contains(t) && p.matches(MOCK)) continue;
          const pr = p.getBoundingClientRect();
          const inside = tr.left >= pr.left - 1 && tr.right <= pr.right + 1 && tr.top >= pr.top - 1 && tr.bottom <= pr.bottom + 1;
          let d = null;
          if (inside) d = Math.min(tr.left - pr.left, pr.right - tr.right, tr.top - pr.top, pr.bottom - tr.bottom);
          else {
            const ox = Math.min(tr.right, pr.right) - Math.max(tr.left, pr.left), oy = Math.min(tr.bottom, pr.bottom) - Math.max(tr.top, pr.top);
            if (ox > 0 && oy > 0) continue;   // laid partly over it: overlap-text tells that
            if (oy > 4) d = Math.max(pr.left - tr.right, tr.left - pr.right);
            else if (ox > 4) d = Math.max(pr.top - tr.bottom, tr.top - pr.bottom);
          }
          if (d != null && d >= -1 && d < 16 && (!edge || d < edge.d)) edge = { sel: nameOf(s), d: Math.max(0, Math.round(d)), text: sel(t) + ' "' + t.innerText.trim().slice(0, 30) + '"', pic: sel(p), inside };
        }
      }
      if (edge) out.edges.push(edge);
    }
    return out;
  }
  // photographs and drawn illustrations
  function pictures() {
    const PHOTO = /\.(jpe?g|webp|avif)(\?|#|$)/i;
    const photos = [], drawn = [];
    for (const im of document.querySelectorAll('img')) {
      if (!shown(im)) continue;
      const r = im.getBoundingClientRect(), src = im.currentSrc || im.src || '';
      if (r.width <= 120 || r.height <= 120) continue;
      if (PHOTO.test(src) || (/^data:image\/(jpe?g|webp|avif)/i.test(src))) photos.push({ sel: sel(im), what: (src.split('/').pop() || '').split('?')[0].slice(0, 50) });
    }
    for (const e of document.querySelectorAll('main *, header *')) {
      if (e.closest('svg') || !shown(e)) continue;
      const cs = getComputedStyle(e); if (cs.backgroundImage === 'none') continue;
      const m = cs.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/); if (!m || !PHOTO.test(m[1])) continue;
      const r = e.getBoundingClientRect(); if (r.width > 120 && r.height > 120) photos.push({ sel: sel(e), what: m[1].split('/').pop().slice(0, 50) + ' (background)' });
    }
    const NOT = DRAWN_NOT + ', nav, footer, [class*="logo"], [class*="brand"], [class*="chart"], [class*="graph"], [class*="map"], [data-chart], [data-map], [class*="icon"], [data-bg], [data-ground], [class*="pattern"], [class*="grain"], [class*="noise"]';
    const shapes = 'path, circle, ellipse, polygon, polyline, rect, line';
    for (const e of document.querySelectorAll('[data-drawn]')) if (shown(e)) drawn.push({ sel: sel(e), why: 'marked data-drawn' });
    const svgs = [...document.querySelectorAll('main svg, main img, main object, main embed')].filter((e) => {
      if (e.localName === 'img' && !/\.svg(\?|#|$)/i.test(e.currentSrc || e.src || '')) return false;
      if (e.localName === 'svg' && e.parentElement.closest('svg')) return false;
      return shown(e) && !e.closest('[data-drawn]');
    });
    for (const e of svgs) {
      const r = e.getBoundingClientRect(); if (r.width <= 120 || r.height <= 120) continue;
      if (e.closest(NOT)) continue;
      const lab = ((e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('alt') || '') + ' ' + (e.getAttribute('class') || '') + ' ' + (e.getAttribute('src') || '')).toLowerCase();
      if (/\b(logo|icon|chart|graph|map|diagram|axis|plot)\b/.test(lab)) continue;
      if (e.localName !== 'svg') { drawn.push({ sel: sel(e), why: 'an svg picture ' + (e.getAttribute('src') || '').split('/').pop() }); continue; }
      const cs = getComputedStyle(e);
      // a ground: a pattern, a noise or a layer behind the section's content
      if (e.querySelector('pattern, feTurbulence') || ((cs.position === 'absolute' || cs.position === 'fixed') && e.getAttribute('aria-hidden') === 'true' && r.width >= innerWidth * 0.8)) continue;
      const parts = [...e.querySelectorAll(shapes)], texts = [...e.querySelectorAll('text')];
      // a chart or a diagram: labels with figures, axes, or rows of like marks (bars, ticks, a series)
      const figs = texts.filter((t) => /\d/.test(t.textContent)).length;
      const lines = parts.filter((p) => p.localName === 'line' || (p.localName === 'path' && /^M[\d.\s,-]+[HV][\d.\s-]+$/i.test((p.getAttribute('d') || '').trim()))).length;
      const rects = parts.filter((p) => p.localName === 'rect');
      const sameW = rects.length >= 4 && new Set(rects.map((x) => x.getAttribute('width'))).size <= 2;
      if (texts.length >= 3 || figs >= 2 || (lines >= 4 && texts.length >= 1) || sameW || e.querySelector('polyline') && texts.length) continue;
      if (parts.length < 3) continue;   // a frame, a rule, a single blob: no picture
      const fills = new Set(parts.map((p) => getComputedStyle(p).fill).filter((f) => f && f !== 'none'));
      drawn.push({ sel: sel(e), why: parts.length + ' shapes in ' + fills.size + ' fill' + (fills.size === 1 ? '' : 's') + ', ' + texts.length + ' labels' });
    }
    return { photos, drawn };
  }
  window.__rl = { textBudget, headingLines, cramped, pictures, sections, heroOf, nameOf, sel, shown, MOCK, LIST, SECTION };
  return 1;
}

// ---------------------------------------------------------------- the motion probe (serialised)
// installed before the page's own scripts: once the stylesheets are in, what changes in the next 1.5 s in the first
// screen and a half, read every frame (computed opacity, transform, translate, scale, rotate, clip-path, and the
// running animations)
export const LOAD_WATCH = `(() => {
  if (window.__rmLoad) return;
  const W = window.__rmLoad = { changed: new Set(), up: new Map(), t0: 0, first: 0, done: false, frames: 0, hero: null };
  const key = (e) => { const c = getComputedStyle(e); return c.opacity + '|' + c.transform + '|' + c.translate + '|' + c.scale + '|' + c.rotate + '|' + c.clipPath; };
  // a moved part and the boxes it sat in when it moved: the kit's word-by-word headline wraps each word in a span for
  // the entrance and puts the text back after it (motion.js splitLines), so the words are gone when the hero is counted
  // and count as the box they moved in (fix-31 8b, r14 Halde: the words counted nothing, the builder split the foot)
  const add = (e) => { W.changed.add(e); if (!W.up.has(e)) { const a = []; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) a.push(p); W.up.set(e, a); } };
  let els = null, last = null, listed = null;
  const inListed = (e) => { for (let p = e.parentElement; p; p = p.parentElement) if (listed.has(p)) return true; return false; };
  const ready = () => document.readyState !== 'loading' && [...document.querySelectorAll('link[rel~="stylesheet"]')].every((l) => l.sheet || l.disabled || l.media === 'print');
  const pick = () => {
    const main = document.querySelector('main'); if (!main) return null;
    const h = document.querySelector('main .hero, .hero, main [class*="hero"]');
    W.hero = (h && (h.closest('main > *') || h.closest('section, header'))) || main.firstElementChild;
    const lim = innerHeight * 1.6;
    return [...main.querySelectorAll('*')].filter((e) => (!e.closest('svg') || e.localName === 'svg') && !/^(script|style|template|source|br|option)$/.test(e.localName) && e.getBoundingClientRect().top < lim).slice(0, 2500);
  };
  const tick = () => {
    if (!els) { if (ready()) { els = pick(); if (els) { last = els.map(key); listed = new Set(els); W.t0 = performance.now(); } } }
    else {
      W.frames++;
      els.forEach((e, i) => { const k = key(e); if (k !== last[i]) { add(e); last[i] = k; if (!W.first) W.first = performance.now(); } });
      for (const a of document.getAnimations()) {
        const tg = a.effect && a.effect.target; if (!(tg instanceof Element)) continue;
        // a part made after the watch began (a word span of a split headline) is read when it sits in a listed box;
        // the inside of a drawing is still not read
        if (!listed.has(tg) && (tg.closest('svg') && tg.localName !== 'svg' || !inListed(tg))) continue;
        const tm = a.effect.getComputedTiming(); if (tm.iterations === Infinity) continue;
        const kf = a.effect.getKeyframes ? a.effect.getKeyframes() : [];
        if (a.transitionProperty ? /opacity|transform|translate|scale|rotate|clip/.test(a.transitionProperty) : kf.some((f) => f.opacity != null || f.transform != null || f.translate != null || f.scale != null || f.clipPath != null)) { add(tg); if (!W.first) W.first = performance.now(); }
      }
    }
    // the 1.6 s run from the first part that moves, not from the stylesheets: on a busy machine the page's script
    // starts its entrance late, and a window that closed before it counted nothing (a pass and a fail on one file).
    // A page where nothing moves is given 4 s.
    const now = performance.now();
    if (!els || (W.first ? now - W.first < 1600 : now - W.t0 < 4000)) (document.hidden ? setTimeout : requestAnimationFrame)(tick, 16); else W.done = true;
  };
  setTimeout(tick, 0);
  window.__rmHero = () => {
    if (!W.hero) return { n: 0, parts: [], frames: W.frames, done: W.done };
    // a part taken out since it moved counts as the nearest box inside the hero that still holds it, and whatever moved
    // inside the headline is the headline: a headline set word by word is one part, as one that rises whole
    const h1 = W.hero.querySelector('h1');
    const live = (e) => { if (e.isConnected) return e; for (const p of W.up.get(e) || []) { if (p === W.hero) return null; if (p.isConnected) return p; } return null; };
    const list = [...new Set([...W.changed].map(live).filter((e) => e && W.hero.contains(e)).map((e) => (h1 && e !== h1 && h1.contains(e) ? h1 : e)))];
    // a part counts once: the moving parts inside a moving part are its own
    const outer = list.filter((e) => !list.some((o) => o !== e && o.contains(e)));
    const leaf = list.filter((e) => !list.some((o) => o !== e && e.contains(o)));
    const use = leaf.length >= outer.length ? leaf : outer;
    const name = (e) => e.id ? '#' + e.id : e.localName + (e.classList[0] ? '.' + e.classList[0] : '');
    return { n: use.length, parts: use.slice(0, 6).map(name), frames: W.frames, done: W.done };
  };
})();`;

import { bigMoments, holdBeats, bigVerdict, BIG, CHANGE_MIN } from './lib/motion-stage.mjs';

export function motionLib() {
  if (window.__rm) return 1;
  const SECTION = 'main > section, main > [role="region"], main > article, main > .section, main > [data-ar-track]:not(section):not(article) > section';
  const sel = (el) => el.id ? '#' + el.id : el.localName + (el.classList[0] ? '.' + el.classList[0] : '');
  let secs = [...document.querySelectorAll(SECTION)];
  if (!secs.length) secs = [...document.querySelectorAll('main section')].filter((x) => !x.parentElement.closest('main section'));
  secs = secs.filter((s) => s.getBoundingClientRect().height > 40 && !s.matches('footer, nav'));
  const hero = (() => { const h = document.querySelector('main .hero, main [class*="hero"]'); const s = h && (h.closest(SECTION) || h.closest('main section')); return secs.includes(s) ? s : secs[0]; })();
  const nameOf = (s) => { const h = s.querySelector('h1, h2'); return (s.id ? '#' + s.id : sel(s)) + (h ? ' "' + h.innerText.trim().replace(/\s+/g, ' ').slice(0, 40) + '"' : ''); };
  const key = (c) => c.opacity + '|' + c.transform + '|' + c.translate + '|' + c.scale + '|' + c.rotate + '|' + c.clipPath;
  // a transform as numbers: the matrix's scale and shear (x100) and its move, then translate, scale and rotate
  const nums = (k) => {
    const [, t, tr, sc, ro] = k.split('|');
    const m = (t.match(/matrix(3d)?\(([^)]+)\)/) || [])[2];
    let v = [100, 0, 0, 100, 0, 0];
    if (m) { const a = m.split(',').map(Number); v = a.length === 16 ? [a[0] * 100, a[1] * 100, a[4] * 100, a[5] * 100, a[12], a[13]] : [a[0] * 100, a[1] * 100, a[2] * 100, a[3] * 100, a[4], a[5]]; }
    const p = (s) => (s === 'none' ? [0, 0] : s.split(/\s+/).map(parseFloat).concat([0, 0]).slice(0, 2));
    return [...v, ...p(tr), ...(sc === 'none' ? [100] : [parseFloat(sc) * 100]), ro === 'none' ? 0 : parseFloat(ro) || 0];
  };
  // a range a visitor sees between two read transforms: about 80px of travel or .15 of scale over a full pass of the
  // screen, read here at the walk's steps (which catch about four fifths of a pass): 60px, .12, 8 degrees, or half the
  // opacity (2.5.4 motion-1: r10 pages passed on pictures scaling .93 to 1)
  // (full: the two ends of a move's whole range, read from its keyframes, take the whole measure: 80px, .15)
  const seen = (a, b, ka, kb, full = false) => {
    const d = a.map((x, i) => Math.abs(x - b[i]));
    return Math.max(d[0], d[1], d[2], d[3], d[8]) >= (full ? 15 : 12) || Math.max(d[4], d[5], d[6], d[7]) >= (full ? 80 : 60) || d[9] >= 8
      || Math.abs(parseFloat(ka) - parseFloat(kb)) >= 0.5;
  };
  // the whole range of a scroll-timeline animation, whatever part of its pass the walk caught (a part near the end of
  // the page never finishes its pass): its own first and last keyframe set on its target, and what the target and the
  // parts inside it then show. Keyframes of custom properties (the kit's --m-p) are set as properties.
  const fullRange = (a) => {
    const t = a.effect.target, kf = a.effect.getKeyframes ? a.effect.getKeyframes() : [];
    if (kf.length < 2) return false;
    const first = kf[0], last = kf[kf.length - 1];
    const props = Object.keys(first).filter((k) => !/^(offset|easing|composite|computedOffset)$/.test(k) && first[k] !== last[k]);
    if (!props.length) return false;
    const els = [t, ...t.querySelectorAll('*')].slice(0, 80), old = t.getAttribute('style');
    const css = (k) => (k.startsWith('--') ? k : k === 'cssFloat' ? 'float' : k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()));
    const at = (f) => { t.style.setProperty('animation', 'none', 'important'); t.style.setProperty('transition', 'none', 'important'); for (const k of props) t.style.setProperty(css(k), f[k], 'important'); return els.map((e) => key(getComputedStyle(e))); };
    let hit = false;
    try { const A = at(first), B = at(last); hit = els.some((e, i) => seen(nums(A[i]), nums(B[i]), A[i], B[i], true)); } catch { /* a value the property does not take */ }
    if (old == null) t.removeAttribute('style'); else t.setAttribute('style', old);
    return hit;
  };
  const dist = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
  // the tracked parts: everything in the sections but the inside of an svg, four thousand at most
  const track = [];
  const add = (e, s) => {
    if (e.closest('svg') && e.localName !== 'svg') return;
    if (/^(script|style|template|source|br|wbr|option|meta|link)$/.test(e.localName)) return;
    track.push({ e, s });
  };
  for (const s of secs) for (const e of [s, ...s.querySelectorAll('*')]) { add(e, s); if (track.length > 4000) break; }
  // an architecture's track of sections (day-journey, backdrop-statements, chapter-half, snap-chapters: a <div
  // data-ar-track> in <main>) holds its stage beside its sections, a child of the track that is no section: its parts are
  // tracked with the track's first section, so the held stage is that section's move (clean-9d item 3; r25 Kalkhof: the
  // held day went unseen, motion-missing FAILed "no scroll-driven moment", and the builder rebuilt it as one section)
  for (const w of document.querySelectorAll('main > [data-ar-track]:not(section):not(article)')) {
    const first = secs.find((s) => s.parentElement === w);
    if (!first) continue;
    for (const c of w.children) if (!secs.includes(c) && !c.matches('section, article, script, style, template')) for (const e of [c, ...c.querySelectorAll('*')]) { if (track.length > 4400) break; add(e, first); }
  }
  const S = { steps: [], loops: new WeakSet() };
  const loopsNow = () => { for (const a of document.getAnimations()) { const t = a.effect && a.effect.target; if (t instanceof Element && a.effect.getComputedTiming().iterations === Infinity) S.loops.add(t); } };
  const isLoop = (e) => { for (let x = e; x; x = x.parentElement) if (S.loops.has(x)) return true; return false; };
  function read() {
    loopsNow();
    return track.map(({ e }) => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { k: key(c), top: r.top, left: r.left, h: r.height, w: r.width, fixed: c.position === 'fixed' }; });
  }
  // a wait that also sees two frames drawn: a scroll timeline and a sticky part take their place on a frame, and a
  // timer alone can fire before one on a busy machine
  const pause = (ms) => new Promise((r) => { const t = setTimeout(() => r(), ms + 400); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); setTimeout(r, ms); })); });
  // one scroll step: read at once and again after the wait, so a reveal that runs in between is caught
  // the scroll ranges of the held stages: an architecture's track, a kit scene's stage, and the box a sticky part is held
  // in (taller than a screen and a half), from its top a screen below the screen's top to its end
  function heldRanges() {
    const H = innerHeight, out = [];
    const add = (e) => { const r = e.getBoundingClientRect(); if (r.height > H * 1.4) out.push([r.top + scrollY - H, r.bottom + scrollY - H * 0.5]); };
    for (const e of document.querySelectorAll('[data-ar-track], [data-big-scene]')) add(e);
    let n = 0;
    for (const e of document.querySelectorAll('main *')) { if (++n > 6000) break; if (getComputedStyle(e).position === 'sticky' && e.parentElement && !e.closest('header, nav')) add(e.parentElement); }
    return out;
  }
  async function walk(stepPx, wait, fine = stepPx) {
    document.documentElement.style.scrollBehavior = 'auto';
    if (document.body) document.body.style.scrollBehavior = 'auto';
    const max = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
    scrollTo(0, 0); await pause(wait);
    const held = heldRanges(), inHeld = (y) => held.some(([a, b]) => y >= a && y <= b);
    for (let y = 0; S.steps.length < 140; y += inHeld(y) ? Math.min(stepPx, fine) : stepPx) {
      scrollTo(0, Math.min(y, max())); await pause(60);
      const a = read(); await pause(wait); const b = read();
      S.steps.push({ y: scrollY, a, b });
      if (y >= max()) break;
    }
    return S.steps.length;
  }
  async function analyse(wait) {
    const inView = (q) => q.top < innerHeight && q.top + q.h > 0 && q.h > 0;
    const per = new Map(secs.map((s) => [s, { reveal: [], linked: [], held: [], faint: [] }]));
    const wide = new Set();   // the parts whose transform or opacity covers a range a visitor sees on the way down
    // what moved in the first screen and a half as the page loaded (a section on the first screen reveals then)
    const L = window.__rmLoad ? window.__rmLoad.changed : new Set();
    for (const e of L) { const t = track.find((x) => x.e === e); if (t && !isLoop(e)) { const P = per.get(t.s); if (P.reveal.length < 6) P.reveal.push(e); } }
    // reveals: a part that changes while it is entering or on screen (between the two reads of a step, or from one
    // step to the next), never a loop
    for (let i = 0; i < S.steps.length; i++) {
      const st = S.steps[i], prev = i ? S.steps[i - 1] : null;
      track.forEach(({ e, s }, j) => {
        const a = st.a[j], b = st.b[j];
        if (!inView(b) && !inView(a)) return;
        if ((a.k !== b.k || (prev && prev.b[j].k !== a.k)) && !isLoop(e)) { const P = per.get(s); if (P.reveal.length < 6 && !P.reveal.includes(e)) P.reveal.push(e); }
      });
    }
    // the way back, every second step, settled a little longer: a scroll-linked part takes its values again
    const back = [];
    for (let i = S.steps.length - 1; i >= 0; i -= 2) { scrollTo(0, S.steps[i].y); await pause(wait + 250); back.push({ i, b: read() }); }
    const n = S.steps.length;
    track.forEach(({ e, s }, j) => {
      if (isLoop(e)) return;
      const P = per.get(s);
      // scroll-linked: three settled transforms or more on the way down, and the same ones on the way back
      const fw = S.steps.map((st, i) => ({ i, q: st.b[j] })).filter((x) => inView(x.q));
      const vals = fw.map((x) => nums(x.q.k));
let range = 0, visible = false; for (const [i, a] of vals.entries()) for (const [k, b] of vals.entries()) { range = Math.max(range, dist(a, b)); if (!visible && seen(a, b, fw[i].q.k, fw[k].q.k)) visible = true; }
      // opacity that follows the scroll counts as well (words that light up): its range as the transform's
      if (range < 2) { const os = fw.map((x) => parseFloat(x.q.k) * 100); range = os.length ? Math.max(...os) - Math.min(...os) : 0; }
      if (range >= 2 && !visible && new Set(fw.map((x) => x.q.k)).size >= 3 && P.faint.length < 4) P.faint.push(e);
      if (range >= 2 && visible && new Set(fw.map((x) => x.q.k)).size >= 3) {
        wide.add(e);
        let same = 0, diff = 0;
        for (const { i, b } of back) { const f = S.steps[i].b[j]; if (!inView(f)) continue; if (Math.max(dist(nums(b[j].k), nums(f.k)), Math.abs(parseFloat(b[j].k) - parseFloat(f.k)) * 100) <= range * 0.35) same++; else diff++; }
        if (same >= 2 && same > diff && P.linked.length < 4) P.linked.push(e);
      }
      // held: a large part whose top stays put on screen over two steps or more of scroll while the page moves on
      // (sticky, or pinned by a script), but not for the whole page (a fixed layer); its content changes meanwhile
      const big = (q) => q.h >= innerHeight * 0.35 && q.w >= innerWidth * 0.3 && inView(q);
      const heldAt = [];
      for (let i = 1; i < n; i++) { const p = S.steps[i - 1].b[j], q = S.steps[i].b[j]; if (big(q) && big(p) && Math.abs(q.top - p.top) < 2 && S.steps[i].y - S.steps[i - 1].y > 20) heldAt.push(i); }
      if (heldAt.length >= 2 && heldAt.length < n * 0.8 && !e.closest('header, nav')) {
        const inner = track.map((t, k) => (t.e !== e && e.contains(t.e) ? k : -1)).filter((k) => k >= 0).slice(0, 400);
        const states = new Set(heldAt.map((i) => { const st = S.steps[i]; const q = st.b[j]; return inner.map((k) => st.b[k].k + '@' + Math.round(st.b[k].top - q.top) + ',' + Math.round(st.b[k].left - q.left)).join(';'); }));
        if (states.size >= 3 && P.held.length < 2 && !P.held.some((x) => x.contains(e) || e.contains(x))) P.held.push(e);
      }
    });
    // the kind of a section's entrance, read from its first revealing part: the state furthest from where it settled,
    // against the settled one (fade: opacity; rise or slide: a move; scale; clip), so the gate can tell one entrance
    // used on every section (motion-same)
    const at = new Map(track.map((t, j) => [t.e, j]));
    const kindOf = (e) => {
      const j = at.get(e); if (j == null) return '';
      const ks = []; for (const st of S.steps) { if (inView(st.a[j])) ks.push(st.a[j].k); if (inView(st.b[j])) ks.push(st.b[j].k); }
      if (ks.length < 2) return '';
      const end = ks[ks.length - 1], ne = nums(end), op = (k) => parseFloat(k.split('|')[0]), clip = (k) => k.split('|')[5];
      let far = null, fd = 0;
      for (const k of ks) { const n = nums(k); const d = Math.abs(op(k) - op(end)) * 100 + n.reduce((a, v, i) => a + Math.abs(v - ne[i]), 0) + (clip(k) !== clip(end) ? 50 : 0); if (d > fd) { fd = d; far = k; } }
      if (!far || fd < 2) return '';
      const n = nums(far), out = [];
      if (Math.abs(op(far) - op(end)) > 0.05) out.push('fade');
      if (Math.abs(n[5] - ne[5]) + Math.abs(n[7] - ne[7]) > 4) out.push('rise');
      if (Math.abs(n[4] - ne[4]) + Math.abs(n[6] - ne[6]) > 4) out.push('slide');
      if (Math.abs(n[0] - ne[0]) > 2 || Math.abs(n[8] - ne[8]) > 2) out.push('scale');
      if (clip(far) !== clip(end)) out.push('clip');
      return out.join('+');
    };
    const rows = secs.filter((s) => s !== hero).map((s) => { const P = per.get(s); return { sel: nameOf(s), reveal: P.reveal.length > 0 || P.linked.length > 0, kind: P.reveal.length && !P.linked.includes(P.reveal[0]) ? kindOf(P.reveal[0]) : '', parts: P.reveal.slice(0, 3).map(sel), linked: P.linked.slice(0, 3).map(sel), held: P.held.slice(0, 2).map(sel), faint: P.faint.filter((e) => !P.linked.includes(e)).slice(0, 2).map(sel) }; });
    const heroRow = per.get(hero) ? { sel: nameOf(hero), linked: per.get(hero).linked.slice(0, 3).map(sel), held: per.get(hero).held.slice(0, 2).map(sel), faint: [] } : null;
    // a CSS scroll-driven animation (a scroll() or view() timeline) follows the scroll wherever it sits
    const timelines = [];
    for (const a of document.getAnimations()) {
      const t = a.effect && a.effect.target, tl = a.timeline;
      if (!(t instanceof Element) || !tl || tl === document.timeline) continue;
// (it follows the scroll by definition; it counts when it, or a part inside it, covers a visible range)
      const s = secs.find((x) => x.contains(t)); if (s) timelines.push({ s: nameOf(s), el: sel(t), seen: [...wide].some((e) => e === t || t.contains(e)) || fullRange(a) });
    }
    return { rows, hero: heroRow, timelines, steps: n };
  }
  // hover: a button or card with no transition on transform, background, box-shadow or color
  function hover() {
    const PROPS = /^(all|transform|translate|scale|rotate|background|background-color|box-shadow|color|border-color|outline-color|text-decoration-color|filter|opacity)$/;
    const ok = (e) => { const c = getComputedStyle(e); const ps = c.transitionProperty.split(',').map((x) => x.trim()), ds = c.transitionDuration.split(',').map((x) => parseFloat(x) * (/ms/.test(x) ? 1 : 1000)); return ps.some((p, i) => PROPS.test(p) && (ds[i % ds.length] || 0) > 0); };
    const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const MOCK = '[data-ui], .ui, [class^="ui-"], [class*=" ui-"], .app-frame, [data-diagram], [aria-hidden="true"]';
    const buttons = [...document.querySelectorAll('main a.btn, main button, main .btn, main [role="button"], header a.btn, header .btn')].filter((b) => shown(b) && !b.closest(MOCK) && b.localName !== 'summary' && !b.closest('summary'));
    const cards = [...document.querySelectorAll('main .card, main .tile, main [class*="card"]:not([class*="cards"])')].filter((c) => shown(c) && !c.closest(MOCK) && c.getBoundingClientRect().width >= 120 && (c.matches('a') || c.querySelector('a, button')));
    const fine = (e, inner) => ok(e) || (inner && [...e.querySelectorAll('img, picture, figure, .frame, a, h3, [class*="arrow"]')].some(ok)) || [...e.querySelectorAll('span, svg, i')].slice(0, 6).some(ok);
    const B = buttons.filter((e) => !fine(e, false)), C = cards.filter((e) => !fine(e, true));
    return { buttons: buttons.length, cards: cards.length, badButtons: B.slice(0, 4).map(sel), badCards: C.slice(0, 4).map(sel), nb: B.length, nc: C.length };
  }
  // under reduced motion, after a walk down and back: content parts left invisible
  function stillHidden() {
    const out = [];
    for (const s of secs) for (const e of s.querySelectorAll('h1, h2, h3, p, li, img, picture, video, figure, blockquote, .btn, button, .card, .tile')) {
      if (e.closest('[hidden], [aria-hidden="true"], details:not([open]), dialog:not([open]), [inert], [role="tabpanel"], [aria-expanded="false"] + *, [data-ui] [class*="step"]')) continue;
      const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      let op = 1, clip = false;
      for (let x = e; x && x !== document.body; x = x.parentElement) {
        const c = getComputedStyle(x); op *= parseFloat(c.opacity); if (c.visibility === 'hidden') op = 0;
        if (/inset\(\s*(100%|50%\s+50%)|inset\([^)]*\b100%\s*\)|circle\(0|ellipse\(0/.test(c.clipPath)) clip = true;
      }
      if (op < 0.1 || clip) out.push({ sel: sel(e), sec: nameOf(s), why: clip ? 'clipped away' : 'opacity ' + op.toFixed(2) });
    }
    return out.slice(0, 40);
  }
  window.__rm = { walk, analyse, hover, stillHidden, n: () => track.length, sections: () => secs.length };
  return 1;
}

// ---------------------------------------------------------------- the blocks consistency.mjs runs
const WIDTHS = (flags) => String((flags && flags['rules-widths']) || '1440,1024,768,390').split(',').map((v) => parseInt(v, 10)).filter((v) => v >= 280);
const HEIGHT = (w) => (w < 700 ? 844 : w === 768 ? 1024 : w === 1024 ? 768 : 900);
async function settle(ctx, tab) {
  await ctx.waitReady(tab);
  // fonts, then the whole page scrolled once so every reveal has run, then the top; running finite animations finished
  await tab.eval(`(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 4000))]); } catch {}
    document.documentElement.style.scrollBehavior = 'auto';
    const H = () => document.documentElement.scrollHeight;
    for (let y = 0; y < H() && y < 60000; y += Math.round(innerHeight * 0.7)) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 140)); }
    scrollTo(0, H()); await new Promise((r) => setTimeout(r, 400)); scrollTo(0, 0); await new Promise((r) => setTimeout(r, 900));
    for (const a of document.getAnimations()) { try { const t = a.effect && a.effect.getComputedTiming(); if (t && t.iterations !== Infinity && !(a.timeline && a.timeline !== document.timeline)) a.finish(); } catch {} }
    await new Promise((r) => setTimeout(r, 300)); return 1; })()`, 120000);
}
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const andList = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
// one finding a check and place: the widths it showed at named in one message
function joinWidths(list) {
  const by = new Map();
  for (const f of list) {
    const k = f.check + '|' + f.sel + '|' + f.key;
    if (!by.has(k)) by.set(k, { ...f, ws: [f.w], msgs: [f.msg] });
    else { const g = by.get(k); g.ws.push(f.w); if (!g.msgs.includes(f.msg)) g.msgs.push(f.msg); }
  }
  return [...by.values()].map(({ ws, msgs, w, key, ...f }) => ({ ...f, msg: msgs.join('; ') }));
}

export const rulesMod = {
  id: 'rules', phase: 'pass', quick: true,
  checks: [
    { id: 'heading-lines', sev: 'FAIL', what: 'the h1 on more than 2 rendered lines at any width (390 included), or a section h2 on more than 2 at 1440, 1024 or 768, more than 3 at 390' },
    { id: 'too-much-text', sev: 'FAIL', what: 'running words over budget: a section 40 beside its heading, a paragraph 40, a lead 18, the hero 32, the page 650 (800 on a software page)' },
    { id: 'cramped', sev: 'FAIL', what: 'a content section padded under 104px (64 at 390), a heading block under 40px (28) from its content, cards in a row under 20px apart, text under 16px from a picture or window edge' },
    { id: 'picture-mix', sev: 'FAIL', what: 'photographs and drawn illustrations on one page' },
  ],
  fixes: {
    'heading-lines': 'cut the heading to the words named, or widen its box; on a phone scale the h1 down (clamp with a vw term) until it sets in two lines (a dealt width that forces a third line is the kit\'s: say so in the report)',
    'too-much-text': 'cut the paragraph named first; product UI, forms, tables, menus, price lists ([data-list]) and FAQ answers are not counted',
    'cramped': 'give the section the kit padding (128px at 1440, 80px at 390; .section--compact only for a strip), 56px from the heading block to the content, 24px between cards, 16px or more between text and a picture\'s edge',
    'picture-mix': 'choose one picture language: a photographic page keeps its photos, the product UI, charts, icons and logos; a drawn page keeps one drawing style, the product UI and charts',
  },
  summary: [
    '  rules      heading-lines (the h1 2 lines at most at every width, 390 too; section h2s 2 at 1440, 1024, 768 and 3 at 390),',
    '             too-much-text (running words: section 40, paragraph 40, lead 18, hero 32, page 650 or 800 on software),',
    '             cramped (section padding 104px at 1440 and 64 at 390, heading block to content 40 and 28, cards 20px apart,',
    '             text 16px from a picture edge), picture-mix (photographs and drawn illustrations on one page), each FAIL',
  ].join('\n'),
  flags: [{ name: 'rules-widths', kind: 'value', default: '1440,1024,768,390', help: 'the widths heading-lines reads (cramped reads the 1440-like and 390-like ones)' }],
  when: (ctx) => ctx.first,
  async run(ctx) {
    const F = [], widths = WIDTHS(ctx.flags), heads = new Map();
    for (const w of widths) {
      const mobile = w < 700, tab = await ctx.openTab({ width: w, height: HEIGHT(w), mobile });
      try {
        await tab.goto(ctx.url);
        await ctx.safe('rules settle', () => settle(ctx, tab));
        await tab.eval('(' + rulesLib.toString() + ')()');
        // heading-lines: one finding a heading, every width it breaks at
        // the h1 two lines at every width, a phone's included (round 13: three-line heroes at 390); a section h2 three on a phone
        for (const h of (await ctx.safe('heading-lines', () => tab.eval('window.__rl.headingLines()'))) || []) {
          const limit = w <= 600 && h.tag !== 'h1' ? 3 : 2;
          if (h.lines <= limit) continue;
          const k = h.tag + '|' + h.text;
          if (!heads.has(k)) heads.set(k, { h, at: [] });
          heads.get(k).at.push({ w, lines: h.lines, limit, width: h.width, fs: h.fs, maxWidth: h.maxWidth, cut: Math.max(2, Math.floor((h.words * limit) / h.lines)) });
        }
        const desk = w >= 1200, phone = w <= 600;
        if (w === widths[0]) {
          // too-much-text, read once at the first width
          const T = await ctx.safe('too-much-text', () => tab.eval('window.__rl.textBudget()'));
          if (T) {
            const cap = ctx.type === 'software' ? 800 : 650;
            const cutFirst = (x) => x ? `cut "${x.text}${x.text.length >= 60 ? '...' : ''}" (${plural(x.w, 'word')}, ${x.sel}) first` : 'cut its longest paragraph first';
            if (T.hero && T.hero.count > 32) F.push({ check: 'too-much-text', sev: 'FAIL', id: 0, sel: T.hero.sel, text: '', msg: `the hero ${T.hero.sel} holds ${T.hero.count} words (headline, lead and terms: 32 at most)`, fix: `${cutFirst(T.hero.longest)}; the hero says one thing` });
            for (const s of T.sections) if (s.count > 40) F.push({ check: 'too-much-text', sev: 'FAIL', id: 0, sel: s.sel, text: '', msg: `${s.sel} holds ${s.count} running words (40 beside its heading at most)`, fix: cutFirst(s.longest) });
            for (const p of T.paras.slice(0, 4)) F.push({ check: 'too-much-text', sev: 'FAIL', id: 0, sel: p.where + ' ' + p.sel, text: '', msg: `a paragraph of ${p.w} words in ${p.where} (40 at most): "${p.text}..."`, fix: 'cut it to two short sentences, or set what is a list as a list' });
            for (const p of T.leads.slice(0, 3)) F.push({ check: 'too-much-text', sev: 'FAIL', id: 0, sel: p.where + ' ' + p.sel, text: '', msg: `a lead of ${p.w} words in ${p.where} (18 at most): "${p.text}..."`, fix: 'one sentence: what the heading means for the visitor' });
            if (T.total > cap) {
              const worst = [...T.sections].sort((a, b) => b.count - a.count).slice(0, 2).map((s) => `${s.sel} (${s.count})`).join(', ');
              F.push({ check: 'too-much-text', sev: 'FAIL', id: 0, sel: '(the page)', text: '', msg: `the page holds ${T.total} running words (${cap} at most on a ${ctx.type === 'software' ? 'software' : 'place, product or service'} page)`, fix: `cut the longest sections first: ${worst}` });
            }
          }
          // picture-mix, read once
          const P = await ctx.safe('picture-mix', () => tab.eval('window.__rl.pictures()'));
          if (P && P.photos.length && P.drawn.length) {
            const d = P.drawn[0], p = P.photos[0];
            F.push({ check: 'picture-mix', sev: 'FAIL', id: 0, sel: d.sel, text: '', msg: `the page shows photographs (${P.photos.length}, like ${p.sel} ${p.what}) and drawn illustrations (${P.drawn.length}, like ${d.sel}: ${d.why})${P.drawn.length > 1 ? `; also ${P.drawn.slice(1, 3).map((x) => x.sel).join(', ')}` : ''}` });
          }
        }
        if (desk || phone) {
          const C = await ctx.safe('cramped', () => tab.eval(`window.__rl.cramped(${phone})`));
          if (C) {
            // a compact page (data-density="compact": 112px at 1440) keeps the same slack under its own padding as a
            // default one under 128 (r10 Ostra: 112px measured 103 from the heading's glyphs); open never raises it
            const pad = Math.round((phone ? 64 : 104) * Math.min(1, C.density || 1)), head = phone ? 28 : 40, G = [];
            for (const s of C.pads) {
              // on one ground with its neighbour the air between the two contents counts whole: two paddings' worth
              const topLow = s.top < pad && !(s.shared != null && s.shared >= pad * 2), botLow = s.bottom < pad && !(s.sharedNext != null && s.sharedNext >= pad * 2);
              const low = [topLow ? `top ${s.top}px` : '', botLow ? `bottom ${s.bottom}px` : ''].filter(Boolean);
              const air = [topLow && s.shared != null ? `${s.shared}px above` : '', botLow && s.sharedNext != null ? `${s.sharedNext}px below` : ''].filter(Boolean);
              if (low.length) G.push({ check: 'cramped', sev: 'FAIL', id: 0, sel: s.sel, text: '', key: 'pad', w, msg: `${s.sel} is padded ${low.join(' and ')} from its content at ${w}px (${pad} at least${air.length ? `; on one ground with its neighbours: ${air.join(' and ')} between the contents, ${pad * 2} at least` : ''})`, fix: 'keep the kit padding (128px at 1440, 80px at 390); a strip meant to be tight carries .section--compact' });
            }
            for (const s of C.heads) if (s.gap < head) G.push({ check: 'cramped', sev: 'FAIL', id: 0, sel: s.sel, text: '', key: 'head', w, msg: `in ${s.sel} the heading block sits ${s.gap}px above ${s.next} at ${w}px (${head} at least)`, fix: 'put 56px (40 on a phone) between the heading block and the content (--head-gap)' });
            for (const s of C.gaps) if (s.gap < 20) G.push({ check: 'cramped', sev: 'FAIL', id: 0, sel: s.sel, text: '', key: 'gap', w, msg: `cards in one row of ${s.sel} stand ${s.gap}px apart at ${w}px (${s.a} and ${s.b}; 20 at least)`, fix: 'a card gap of 24px or more (--card-gap)' });
            for (const s of C.edges) G.push({ check: 'cramped', sev: 'FAIL', id: 0, sel: s.sel, text: '', key: 'edge', w, msg: `${s.text} sits ${s.d}px from the edge of ${s.pic} at ${w}px (16 at least)`, fix: s.inside ? 'give the words 24px or more inside the picture or window' : 'move the words 24px or more off the picture or window' });
            F.push(...G);
          }
        }
      } finally { await tab.close(); }
    }
    for (const { h, at } of heads.values()) {
      const worst = at.reduce((a, b) => (b.lines - b.limit > a.lines - a.limit ? b : a));
      F.push({ check: 'heading-lines', sev: 'FAIL', id: 0, sel: h.sel, text: h.text,
        msg: `the ${h.tag} "${h.text}" runs to ${andList(at.map((a) => `${a.lines} lines at ${a.w}px (${a.limit} at most)`))}; its box is ${worst.width}px wide${worst.maxWidth !== 'none' ? ` (max-width ${worst.maxWidth})` : ''} at ${worst.fs}px`,
        fix: `cut it to ${Math.min(...at.map((a) => a.cut))} words or fewer (it has ${h.words}), or widen the heading box; a dealt width that forces a third line is the kit's fault: name it in the report` });
    }
    return joinWidths(F.map((f) => ({ key: '', w: 0, ...f })));
  },
};

export const motionRuleMod = {
  id: 'motion', phase: 'pass', quick: true,
  checks: [{ id: 'motion-missing', sev: 'FAIL', what: 'a hero that does not enter as dealt (3 parts in 1.5 s, a headline set word by word or line by line being one; the picture for settle and aperture; nothing for still), fewer than two content sections that reveal or move (an entrance, a scroll detail or the big moment), no scroll-driven moment with a range a visitor sees (about 80px or .15 of scale), a button or card with no hover transition, or content left hidden under reduced motion' },
    { id: 'motion-same', sev: 'WARN', what: 'one entrance (the same fade, rise, slide, scale or clip) on more than 70% of the content sections, four or more' },
    { id: 'motion-big', sev: 'FAIL', what: 'no big moment: no stage held on screen for a screen of scroll or more while at least 40% of the viewport changes inside it, measured on the pixels with motion on at a desktop width' },
    { id: 'motion-hold', sev: 'WARN', what: 'a stage held too long for its beats (a pinned move or the one scene holds 1 to 3; the dealt architecture track or the big piece 2 to 4 with a new beat about every screen, a quarter of the screen changing; a route or a walk through rooms takes what its stops need)' }],
  fixes: { 'motion-big': 'build the big moment the plan dealt, as dealt: a held or scrubbed stage that changes at least half the screen over 1 to 3 screens of scroll (references/motion.md, The peak)', 'motion-missing': 'build the motion the contract asks for (references/motion.md; the sections in assets/sections/ carry it): the dealt hero entrance, two sections or more that reveal or move, one scroll-driven moment, hover transitions, and a reduced-motion rule that shows everything' },
  summary: [
    '  motion     motion-missing (measured with motion allowed: the dealt hero entrance in the first 1.5 s, two content sections',
    '             that reveal or move, one scroll-driven moment at a visible range (a transform that follows the scroll there and back, or a held',
    '             stage whose content changes), a hover transition on every button and card, everything visible under reduced motion),',
    '             motion-big (one stage held for a screen of scroll or more while 40% of the viewport changes inside it), each FAIL;',
    '             motion-hold WARNs a stage held over three screens (the architecture track or the big piece: over 4, or',
    '             1.25 screens without a new beat; a route or a walk through rooms excepted), motion-same one',
    '             entrance on more than 70% of the content sections',
  ].join('\n'),
  flags: [],
  when: (ctx) => ctx.first,
  async run(ctx) {
    const F = [], REF = 'references/motion.md, assets/sections/';
    const miss = (sel, msg, fix) => F.push({ check: 'motion-missing', sev: 'FAIL', id: 0, sel, text: '', msg, fix: `${fix} (${REF})` });
    // motion allowed: a runtime that keeps still for a headless browser (the kit's motion.js reads HeadlessChrome in the
    // user agent as a screenshot) sees the browser it would see in a visitor's hands
    const ua = String((await ctx.cdp.send('Browser.getVersion', {}).catch(() => null))?.userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
    const asVisitor = (t) => (ua ? t.send('Emulation.setUserAgentOverride', { userAgent: ua }).catch(() => {}) : null);
    const w = ctx.width, tab = await ctx.openTab({ width: w, height: HEIGHT(w), mobile: w < 700 });
    await asVisitor(tab);
    try {
      await tab.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] }).catch(() => {});
      await tab.send('Page.addScriptToEvaluateOnNewDocument', { source: LOAD_WATCH });
      await tab.goto(ctx.url);
      await tab.eval('new Promise((r) => { const t0 = performance.now(); const k = () => (window.__rmLoad && window.__rmLoad.done) || performance.now() - t0 > 9000 ? r(1) : setTimeout(k, 100); k(); })', 20000).catch(() => {});
      const H = await ctx.safe('motion load', () => tab.eval('window.__rmHero ? window.__rmHero() : null'));
      // the dealt entrance decides how much of the hero moves (assets/motion/meta.json): a still hero moves nothing (a
      // scene hero, the one place still is dealt), settle and aperture the picture and the headline at least (2.5.4
      // fix-25: the type no longer stands), every other entrance at least three parts. The gate's deal-drift holds
      // data-enter to the plan, so a page cannot write "still" to skip its dealt entrance
      const enter = await ctx.safe('motion enter', () => tab.eval('(document.querySelector(".hero[data-enter]") || { getAttribute: () => null }).getAttribute("data-enter")'));
      const need = ['still', 'off'].includes(enter) ? 0 : ['settle', 'aperture'].includes(enter) ? 2 : 3;
      if (H && H.n < need) miss('the hero entrance', `the hero moves ${H.n === 0 ? 'nothing' : plural(H.n, 'part') + ` (${H.parts.join(', ')})`} in its first 1.5 s (${need === 2 ? 'its picture and its headline at least: data-enter="' + enter + '"' : '3 parts at least'})`, 'build the entrance the plan dealt: write its data-enter on the hero and keep the starter\'s early m-enter mark; the kit moves the parts');
      await ctx.waitReady(tab);
      await tab.eval('(' + motionLib.toString() + ')()');
      // (a third of a screen a step; half a screen on a page over eight screens: a long pinned WebGL track on a CPU Chrome
      // takes seconds a frame, and a reveal or a drift still shows across half a screen. Inside a held stage the step stays
      // a third of a screen on every page: the stage is counted by its own scroll, never by the page's length (clean-6b
      // item 6; r23 Feld's sticky spine passed only while the page ran under eight screens, its r1 copy made 1.4 screens
      // longer FAILed "too small to count: #library"))
      const long = ((await tab.eval('document.documentElement.scrollHeight / innerHeight').catch(() => 0)) || 0) > 8;
      const wait = 380, fine = Math.round(HEIGHT(w) * 0.34), stepPx = long ? Math.round(HEIGHT(w) * 0.5) : fine;
      await ctx.safe('motion walk', () => tab.eval(`window.__rm.walk(${stepPx}, ${wait}, ${fine})`, 300000));
      const A = await ctx.safe('motion analyse', () => tab.eval(`window.__rm.analyse(${wait})`, 300000));
      if (A) {
        const rows = A.rows, none = rows.filter((r) => !r.reveal);
        // the floor (8 Dec): the hero's load and two sections that move as they are scrolled to, by an entrance, a scroll
        // detail or the held big moment. The studied pages reveal about a third of their sections; ours revealed all, and
        // an entrance on every block reads as a template (motion-same below)
        const movers = rows.filter((r) => r.reveal || r.linked.length || r.held.length), floor = Math.min(2, rows.length);
        const still = rows.filter((r) => !movers.includes(r));
        if (rows.length && movers.length < floor) miss('the section reveals', `${movers.length} of ${rows.length} content sections reveal or move as they are scrolled to (two at least: an entrance, a scroll detail or the big moment); still: ${still.slice(0, 4).map((r) => r.sel).join(', ')}${still.length > 4 ? ', ...' : ''}`, 'give two sections or more that carry a beat an entrance (the heading the way the plan dealt, data-reveal="heading", the content by up or stagger), a scroll detail or the dealt big moment; the others may sit still');
        // motion-same: one entrance on more than 70% of the content sections (four or more)
        const kinds = {}; for (const r of rows) if (r.kind) kinds[r.kind] = (kinds[r.kind] || 0) + 1;
        const [sameKind, sameN] = Object.entries(kinds).sort((a, b) => b[1] - a[1])[0] || ['', 0];
        if (rows.length >= 4 && sameN / rows.length > 0.7) F.push({ check: 'motion-same', sev: 'WARN', id: 0, sel: 'the section entrances', text: '', msg: `${sameN} of ${rows.length} content sections enter the same way (${sameKind}); the studied pages reveal about a third of their sections, and one entrance on every block reads as a template`, fix: `keep entrances for the sections that carry a beat (about a third to a half), let the others sit, and give one a scroll detail instead; if every section keeps its entrance, say why in the report (${REF})` });
        // a moment is a part that follows the scroll over a range a visitor sees (read from its transforms on the walk, or
        // a scroll timeline whose part covers such a range), or a held stage whose content changes
        const moments = new Set([...[...rows, ...(A.hero ? [A.hero] : [])].filter((r) => r.linked.length || r.held.length).map((r) => r.sel), ...A.timelines.filter((t) => t.seen).map((t) => t.s)]);
        const faint = [...new Set([...rows.filter((r) => !moments.has(r.sel) && r.faint.length).map((r) => `${r.faint[0]} in ${r.sel}`), ...A.timelines.filter((t) => !t.seen && !moments.has(t.s)).map((t) => `${t.el} in ${t.s}`)])];
        // one at least (2.5.4, 93 studied sites: 28 have a second scroll moment; one done fully is the rule, motion-big asks for it)
        if (moments.size < 1) miss('the scroll moments', `no scroll-driven moment with a range a visitor sees: one at least (a part that follows the scroll by about 80px or .15 of scale, or a held stage whose content changes)${faint.length ? `; too small to count: ${faint.slice(0, 3).join(', ')}` : ''}`, 'build the big moment the plan dealt, or a move that suits the content at the kit range: a pin with steps, a scrub, a horizontal pan, a sticky stack, a 96px parallax marked data-move (a picture moves on scroll only as the dealt move), a media scale from .76 or less, a colour wipe; a picture that scales from .93 does not count');
        // motion-big: the one big moment, on the pixels (lib/motion-stage.mjs): a stage held for a screen of scroll or
        // more while at least 40% of the viewport changes inside it. Read on a desktop width of a whole page (a hero and
        // three sections or more); a page that asks for no motion (data-motion="off") is not read.
        const whole = await tab.eval('document.querySelectorAll("main > section, main > [role=region], main > article, main > [data-ar-track]:not(section):not(article) > section").length >= 4 && document.documentElement.dataset.motion !== "off"').catch(() => false);
        if (w >= 1000 && whole) {
          const B = await ctx.safe('motion big', () => bigMoments({ eval: (x, ms) => tab.eval(x, ms), send: (m, p, ms) => tab.send(m, p, ms) }, { ...BIG, enough: Math.max(CHANGE_MIN, 0.5) }));
          if (B) {
            // motion-hold: a held stage that stops changing reads as a stuck page (references/scenes.md; motion-audit-2:
            // four scenes held 3.25 to 8.6); a route or a walk through rooms takes what its stops need. A pinned move or the
            // page's one scene holds 1 to 3 screens. The dealt architecture's track or the big piece (the experience) holds 2
            // to 4 with a new beat about every screen (clean-4 item 1; r22: Feld's brewhouse held 5 screens for two photos,
            // Osteria 5 of pasta; it was up to 8 with a beat every 1.5): from 2 screens on its beats are read (lib/motion-
            // stage.mjs holdBeats: a quarter of the screen changes since the last beat), and a stretch over 1.25 screens
            // without one WARNs, as does a hold over 4
            for (const s of B.stages) {
              if (s.screens < 1.9) continue;
              const at = await tab.call(selector => {
                const e = document.querySelector(selector);
                const scene = e?.closest('[data-big-scene]');
                const own = e?.closest('[data-ar-track], [data-big]') || e?.querySelector('[data-ar-track], [data-big]');
                return { id: scene?.dataset.bigScene || '', own: own ? (own.matches('[data-ar-track]') ? 'the architecture track' : 'the big piece') : '' };
              }, s.sel).catch(() => ({ id: '', own: '' }));
              if (['route-journey', 'room-walk-track'].includes(at.id)) continue;
              if (at.own && s.screens <= 4.25) {
                const beat = await ctx.safe('motion beats', () => holdBeats({ eval: (x, ms) => tab.eval(x, ms), send: (m, p, ms) => tab.send(m, p, ms) }, s, { vw: B.vw, vh: B.vh }));
                if (!beat || beat.longest <= 1.25 + beat.step) continue;
                F.push({ check: 'motion-hold', sev: 'WARN', id: 0, sel: s.sel, text: '', msg: `${s.sel}, ${at.own}'s stage, is held for ${s.screens} screens of scroll and goes ${beat.longest} screens without a new beat (${beat.beats.length ? 'beats at ' + beat.beats.join(', ') + ' screens' : 'no beat'}: a quarter of the screen changing); the held stage takes a new beat about every screen`, fix: 'give the hold a new state about every screen (the next picture, the step, the lit part), or shorten it to what its beats need: 3 or 4 beats in 2 to 4 screens (references/motion.md, How long a stage holds)' });
                break;
              }
              if (!at.own && s.screens <= 3.25) continue;
              F.push({ check: 'motion-hold', sev: 'WARN', id: 0, sel: s.sel, text: '', msg: at.own ? `${s.sel}, ${at.own}'s stage, is held for ${s.screens} screens of scroll; the held stage holds 2 to 4` : `${s.sel} is held for ${s.screens} screens of scroll; a pinned move or the page's one scene holds 1 to 3`, fix: at.own ? 'shorten the hold to 4 screens at most (a track of 500svh at most), 3 or 4 beats with a new beat about every screen (references/motion.md, How long a stage holds)' : 'set the hold of the scene or move within its meta range, 3 at most, or give it fewer chapters; a longer hold belongs to the dealt architecture track or the big piece (references/motion.md, How long a stage holds)' });
              break;
            }
            // (one judgement with the close look: lib/motion-stage.mjs bigVerdict; a dealt architecture's held stage that
            // changes most of its own area passes as delivered, clean-6b item 6)
            const V = bigVerdict(B.stages), best = V.best;
            const pct = (x) => Math.round(x * 100) + '%';
            if (!V.pass) F.push({ check: 'motion-big', sev: 'FAIL', id: 0, sel: best ? best.sel : '(the page)', text: '',
              msg: best ? `the page has no big moment: its largest held stage, ${best.sel}, stays for ${best.screens} screen${best.screens === 1 ? '' : 's'} of scroll while ${pct(best.share)} of the screen changes inside it (${pct(CHANGE_MIN)} at least${best.area < CHANGE_MIN ? `; the stage itself covers ${pct(best.area)} of the screen` : ''})`
                : 'the page has no big moment: nothing is held on screen for a screen of scroll or more while it changes (reveals, parallax and small scrubs pass by with the page)',
              fix: `build the big moment the plan dealt, as dealt (its big moment line: the scene, or the kit section with its pin, sizes and range kept): a held or scrubbed stage that changes at least half the screen over 1 to 3 screens of scroll${best && best.area < CHANGE_MIN ? '; give the stage the whole screen, or at least half of it' : ''} (references/motion.md, The peak; assets/scenes/, assets/sections/)` });
          }
        }
      }
      await tab.eval('scrollTo(0, 0)');
      const V = await ctx.safe('motion hover', () => tab.eval('window.__rm.hover()'));
      if (V && V.nb) miss('the button hovers', `${plural(V.nb, 'button')} of ${V.buttons} ${V.nb === 1 ? 'has' : 'have'} no hover transition (${V.badButtons.join(', ')})`, 'give every button a transition on its background, colour or transform (150-250ms)');
      if (V && V.nc) miss('the card hovers', `${plural(V.nc, 'card')} of ${V.cards} ${V.nc === 1 ? 'has' : 'have'} no hover transition (${V.badCards.join(', ')})`, 'give every linked card a hover: its picture scales a little, its shadow or ground changes, or its arrow moves');
    } finally { await tab.close(); }
    // reduced motion: everything ends visible
    const r = await ctx.openTab({ width: w, height: HEIGHT(w), mobile: w < 700 });
    try {
      await asVisitor(r);
      await r.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await r.goto(ctx.url);
      await ctx.safe('motion reduced', () => settle(ctx, r));
      await r.eval('(' + motionLib.toString() + ')()');
      const L = await ctx.safe('motion reduced', () => r.eval('window.__rm.stillHidden()'));
      if (L && L.length) miss('reduced motion', `under reduced motion ${plural(L.length, 'part')} stay${L.length === 1 ? 's' : ''} hidden at the end: ${L.slice(0, 3).map((x) => `${x.sel} in ${x.sec} (${x.why})`).join('; ')}`, 'under prefers-reduced-motion: reduce show every part in place: no opacity 0 or clip waiting for a reveal');
    } finally { await r.close(); }
    return F;
  },
};

// rule-checks.mjs: the owner's rules as the finish gate measures them in a real browser (references/gate.md, "The
// owner's rules"). No browser of its own and no packages: consistency.mjs registers the two blocks below in its
// MODULES list and runs them in its own headless Chrome, each in tabs it opens itself (phase 'pass', at the first width).
//
//   rules       heading-lines (FAIL: the h1 and every section h2 on at most 2 rendered lines at 1440, 1024 and 768, at
//               most 3 at 390; lines are counted from the text's line boxes, never from its characters), too-much-text
//               (FAIL: running words a section 60, a paragraph 40, a lead 22, the hero 32, the page 650, 800 on a
//               software page; product UI, forms, tables, menus and price lists ([data-list], dl, table and the kit's
//               list blocks), FAQ answers (details), the footer and legal lines are not running text), cramped (FAIL: a
//               content section's padding read from its boxes, 104px top and bottom at 1440 and 64px at 390, unless it
//               carries .section--compact; the heading block to the first content under it 40px at 1440 and 28px at 390;
//               cards in one row 20px apart; text 16px or more from a picture's or a window's edge), picture-mix (FAIL:
//               a page with photographs shows no drawn illustration: an svg over 120x120 that is no icon, logo, chart,
//               map, diagram or product window, or anything marked data-drawn)
//   motion      motion-missing (FAIL, measured with motion allowed: 3 hero parts or more that change opacity or transform
//               in the first 1.5 s; a reveal in 80% of the content sections as the page is scrolled down in steps; two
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
  const MOCK = '[data-ui], .ui, [class^="ui-"], [class*=" ui-"], .app-frame, [data-app], [data-window], .window, [data-diagram], [data-fx], [data-fx-mounted], [data-product], [data-m-loop], [data-ui-loop], .device, [role="img"]';
  const LIST = '[data-list], dl, table, form, menu, select, details, nav, footer, [class*="legal"], .rows, .menu-card, .menu-col, .hours, .stats, .checks, .logos, .visit__rows, .tile__facts, .hero-facts, .close__facts, .facts--compact, .end-notes, .credits, .price, .terms';
  const NOTEXT = 'h1, h2, h3, h4, h5, h6, button, .btn, [role="button"], label, input, textarea, option, svg, canvas, script, style, noscript, template, [aria-hidden="true"], [hidden], .sr-only, .visually-hidden, .skip-link, .t-label, .badge, .pill, .chip, .step-num, .t-stat, kbd, code';
  const SECTION = 'main > section, main > [role="region"], main > article, main > .section';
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
        if (x.lead && x.w > 22) out.leads.push({ ...x, where: nameOf(s) });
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
  function contentBoxes(s) {
    const S = s.getBoundingClientRect(), sb = getComputedStyle(s).backgroundColor, out = [];
    const big = (r) => r.width >= S.width * 0.85 && r.height >= S.height * 0.85;
    const tw = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), rg = document.createRange();
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const p = n.parentElement; if (!/\S/.test(n.data) || p.closest('.sr-only, .visually-hidden, [hidden], script, style, template') || !shown(p)) continue;
      rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) if (q.width > 1 && q.height > 4) out.push({ el: p, r: q, text: true });
    }
    for (const e of s.querySelectorAll('*')) {
      if (e.closest('svg') && e.localName !== 'svg') continue;
      if (!shown(e)) continue;
      const r = e.getBoundingClientRect(); if (big(r)) continue;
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
    const S = sections(), hero = heroOf(), out = { pads: [], heads: [], gaps: [], edges: [] };
    document.documentElement.style.scrollBehavior = 'auto';
    // a section's ground: its own colour or picture, else the page's (two neighbours on one ground share the air between them)
    const groundOf = (s) => { for (let x = s; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.backgroundImage !== 'none') return 'image'; if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent') return c.backgroundColor; } return 'none'; };
    let prev = null;
    for (const s of S) {
      { const q = s.getBoundingClientRect(); scrollTo(0, Math.max(0, scrollY + q.top + q.height / 2 - innerHeight / 2)); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 160))); }
      const R = s.getBoundingClientRect(); if (R.height < 40) { prev = null; continue; }
      const big = (r) => r.width >= R.width * 0.85 && r.height >= R.height * 0.85;
      const B = contentBoxes(s); if (!B.length) { prev = null; continue; }
      const top = Math.round(Math.min(...B.map((b) => b.r.top)) - R.top), bottom = Math.round(R.bottom - Math.max(...B.map((b) => b.r.bottom))), ground = groundOf(s);
      // on the ground of the section above, the air between their contents is read whole: two paddings' worth
      const shared = prev && prev.ground === ground && ground !== 'image' ? prev.bottom + top : null;
      const was = prev; prev = { bottom, ground, entry: null };
      if (s === hero || s.matches('.section--compact, .hero')) continue;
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
    { id: 'heading-lines', sev: 'FAIL', what: 'the h1 or a section h2 on more than 2 rendered lines at 1440, 1024 or 768, or more than 3 at 390' },
    { id: 'too-much-text', sev: 'FAIL', what: 'running words over budget: a section 60, a paragraph 40, a lead 22, the hero 32, the page 650 (800 on a software page)' },
    { id: 'cramped', sev: 'FAIL', what: 'a content section padded under 104px (64 at 390), a heading block under 40px (28) from its content, cards in a row under 20px apart, text under 16px from a picture or window edge' },
  ],
  fixes: {
    'heading-lines': 'cut the heading to the words named, or widen its box (a dealt width that forces a third line is the kit\'s: say so in the report)',
    'too-much-text': 'cut the paragraph named first; product UI, forms, tables, menus, price lists ([data-list]) and FAQ answers are not counted',
    'cramped': 'give the section the kit padding (128px at 1440, 80px at 390; .section--compact only for a strip), 56px from the heading block to the content, 24px between cards, 16px or more between text and a picture\'s edge',
  },
  summary: [
    '  rules      heading-lines (the h1 and section h2s: 2 lines at most at 1440, 1024 and 768, 3 at 390, counted from line boxes),',
    '             too-much-text (running words: section 60, paragraph 40, lead 22, hero 32, page 650 or 800 on software),',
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
        const limit = w <= 600 ? 3 : 2;
        for (const h of (await ctx.safe('heading-lines', () => tab.eval('window.__rl.headingLines()'))) || []) {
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
            for (const s of T.sections) if (s.count > 60) F.push({ check: 'too-much-text', sev: 'FAIL', id: 0, sel: s.sel, text: '', msg: `${s.sel} holds ${s.count} running words (60 a section at most)`, fix: cutFirst(s.longest) });
            for (const p of T.paras.slice(0, 4)) F.push({ check: 'too-much-text', sev: 'FAIL', id: 0, sel: p.where + ' ' + p.sel, text: '', msg: `a paragraph of ${p.w} words in ${p.where} (40 at most): "${p.text}..."`, fix: 'cut it to two short sentences, or set what is a list as a list' });
            for (const p of T.leads.slice(0, 3)) F.push({ check: 'too-much-text', sev: 'FAIL', id: 0, sel: p.where + ' ' + p.sel, text: '', msg: `a lead of ${p.w} words in ${p.where} (22 at most): "${p.text}..."`, fix: 'one sentence that adds what the heading leaves out' });
            if (T.total > cap) {
              const worst = [...T.sections].sort((a, b) => b.count - a.count).slice(0, 2).map((s) => `${s.sel} (${s.count})`).join(', ');
              F.push({ check: 'too-much-text', sev: 'FAIL', id: 0, sel: '(the page)', text: '', msg: `the page holds ${T.total} running words (${cap} at most on a ${ctx.type === 'software' ? 'software' : 'place, product or service'} page)`, fix: `cut the longest sections first: ${worst}` });
            }
          }
        }
        if (desk || phone) {
          const C = await ctx.safe('cramped', () => tab.eval(`window.__rl.cramped(${phone})`));
          if (C) {
            const pad = phone ? 64 : 104, head = phone ? 28 : 40, G = [];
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
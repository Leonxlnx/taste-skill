// picture-phone-checks.mjs: round 13's art-director faults (7 Dec) that a script can decide, measured in a real browser
// (references/gate.md, "The owner's rules"). No browser of its own and no packages: consistency.mjs registers the two
// blocks below in its MODULES list and runs them in tabs they open themselves (phase 'pass', at the first width).
//
//   pictures2  line-diagram (FAIL: on a page whose pictures are photographs, a second picture language drawn in lines:
//              an svg of 120x80 or more drawn mostly in strokes (4 shapes or more, 60% of them stroked and unfilled:
//              seat circles, a plan in outlines, a dot grid), or a group of 6 or more like empty circles or dots set in
//              CSS (a border, a ring of box-shadow, or a pseudo-element doing it); charts, maps, [data-diagram], icons,
//              logos and the product's own UI are no picture language of their own; WARN: two or more leader lines (a
//              1-2px line 24px or longer, mostly outside the box it hangs from, ending at a small disc) in one section),
//              product-texture (WARN: on a photographic page, a product grid (3 or more items, each with a name and a
//              price or an order control) whose pictures are CSS gradients, svg textures, noise or a canvas instead of
//              photographs of the goods)
//   phone2     bar-covers (FAIL: a fixed or sticky bar other than the page's top bar (a dock, a bottom action bar, a
//              floating pill, a second bar riding under the header) that lies over running text or a product window at
//              390 or 1440, at any of the scroll positions walked (every half screen); the bar must be what paints at
//              two sample points or more; a sticky card of a stack lying on another is not told),
//              phone-cut (FAIL: at 390, a line of text that runs past the screen's right or left edge and shows cut
//              there; a sideways scroller of cards, chips or pictures, a marquee, a product window and fixed bars are not read, and a
//              scroller of plain steps or tabs is a row that must reflow),
//              option-stack (WARN: at 390, a set of two to six options shown as pictures, each with its choice control
//              (a finish, a colour, a model), stacked full width one under another so that fewer than two fit a screen;
//              side by side and small, a swipe row, or one frame the choice changes pass)
// The h1 at two lines on a phone is heading-lines (rule-checks.mjs). --no-pictures2 and --no-phone2 skip a block.
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs

// ---------------------------------------------------------------- the in-page library (serialised: nothing from module scope)
export function ppLib() {
  if (window.__pp) return 1;
  const MOCK = '[data-ui], .ui, [class^="ui-"], [class*=" ui-"], .app-frame, [data-app], [data-window], .window, [data-product], [data-m-loop], [data-ui-loop], .device, [data-device], .d-win, .phone, [class*="phone-"], [class*="-phone"]';
  const SECTION = 'main > section, main > [role="region"], main > article, main > .section';
  const NOT_PIC = 'nav, footer, header, [data-logo], [class*="logo"], [class*="brand"], [class*="icon"], [data-icon], [class*="chart"], [class*="graph"], [data-chart], [data-map], [class*="map"], [data-diagram], [data-scale], form, button, a, label, select, input';
  const CS = (e, p) => getComputedStyle(e, p);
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
    if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  };
  const secOf = (el) => el.closest(SECTION) || el.closest('main section') || null;
  const secName = (el) => { const s = secOf(el); return s ? (s.id ? '#' + s.id : sel(s)) : '(outside the sections)'; };
  const own = (el) => [...el.childNodes].filter((n) => n.nodeType === 3 && /\S/.test(n.data));
  const words = (s) => String(s || '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const PHOTO = /\.(jpe?g|webp|avif)(\?|#|$)/i;
  const isPhoto = (im) => PHOTO.test(im.currentSrc || im.src || '') || /^data:image\/(jpe?g|webp|avif)/i.test(im.currentSrc || im.src || '');
  // the page's photographs: an img or a background picture of 120x120 or more
  function photos() {
    const out = [];
    for (const im of document.querySelectorAll('img')) {
      if (!shown(im) || !isPhoto(im)) continue;
      const r = im.getBoundingClientRect(); if (r.width > 120 && r.height > 120) out.push(sel(im));
    }
    for (const e of document.querySelectorAll('main *, header *')) {
      if (e.closest('svg')) continue;
      const bg = CS(e).backgroundImage; if (bg === 'none' || !/url\(/.test(bg)) continue;
      const m = [...bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((x) => x[1]); if (!m.some((u) => PHOTO.test(u))) continue;
      const r = e.getBoundingClientRect(); if (r.width > 120 && r.height > 120 && shown(e)) out.push(sel(e) + ' (background)');
    }
    return out;
  }
  // a box drawn as a ring: a visible border on every side, or an inset/outset box-shadow ring, on it or on its ::before/::after
  const ringOf = (cs) => {
    const bw = parseFloat(cs.borderTopWidth) || 0;
    if (bw >= 0.5 && cs.borderTopStyle !== 'none' && cs.borderLeftStyle !== 'none' && (parseFloat(cs.borderLeftWidth) || 0) >= 0.5 && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.borderTopColor)) return true;
    return /\b0px 0px 0px [1-9]/.test(cs.boxShadow || '');
  };
  const fillOf = (cs) => !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) || cs.backgroundImage !== 'none';
  const roundOf = (cs, r) => { const rad = parseFloat(cs.borderTopLeftRadius) || 0; return rad >= Math.min(r.width, r.height) * 0.4 || /%/.test(cs.borderTopLeftRadius) && parseFloat(cs.borderTopLeftRadius) >= 40; };
  function lineDiagrams() {
    const found = [], leaders = new Map();
    // (a) svg drawn in strokes
    for (const svg of document.querySelectorAll('main svg')) {
      if (svg.parentElement.closest('svg') || !shown(svg)) continue;
      const r = svg.getBoundingClientRect(); if (r.width < 120 || r.height < 80) continue;
      if (svg.closest(NOT_PIC) || (svg.closest(MOCK) && !svg.closest(MOCK).matches('[role="img"]'))) continue;
      const lab = ((svg.getAttribute('aria-label') || '') + ' ' + (svg.getAttribute('class') || '')).toLowerCase();
      if (/\b(logo|icon|chart|graph|map|axis|plot)\b/.test(lab)) continue;
      if (svg.querySelector('pattern, feTurbulence') && CS(svg).position === 'absolute') continue;   // a ground
      const parts = [...svg.querySelectorAll('path, circle, ellipse, polygon, polyline, rect, line')].filter((p) => p.getBoundingClientRect().width + p.getBoundingClientRect().height > 2);
      const texts = [...svg.querySelectorAll('text')];
      if (texts.filter((t) => /\d/.test(t.textContent)).length >= 2) continue;   // a chart: figures on it
      if (parts.length < 4) continue;
      const stroked = parts.filter((p) => { const c = CS(p); const sw = parseFloat(c.strokeWidth) || 0; return c.stroke !== 'none' && sw > 0 && (c.fill === 'none' || /rgba\(0, 0, 0, 0\)/.test(c.fill) || parseFloat(c.fillOpacity) === 0); });
      const dots = parts.filter((p) => { const q = p.getBoundingClientRect(); return (p.localName === 'circle' || p.localName === 'rect') && q.width <= 8 && q.height <= 8; });
      if (stroked.length >= 4 && stroked.length >= parts.length * 0.6) found.push({ sel: sel(svg), sec: secName(svg), why: `an svg drawn in lines (${stroked.length} of its ${parts.length} shapes stroked, unfilled)` });
      else if (dots.length >= 12 && dots.length >= parts.length * 0.6) found.push({ sel: sel(svg), sec: secName(svg), why: `an svg dot grid (${dots.length} dots)` });
    }
    // (b) a group of like empty circles or dots set in CSS (seat circles, a dot grid)
    for (const box of document.querySelectorAll('main *')) {
      if (box.closest('svg') || box.children.length < 6 || box.closest(NOT_PIC) || !shown(box)) continue;
      const m = box.closest(MOCK); if (m && !m.matches('[role="img"]')) continue;
      const kids = [...box.children].filter((k) => shown(k) && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(k.tagName));
      const marks = kids.filter((k) => {
        if (words(k.innerText) || k.matches('button, a, input, label') || k.querySelector('img, picture, video, svg, canvas, input, button, a')) return false;
        const r = k.getBoundingClientRect(); if (r.width > 80 || r.height > 80 || r.width < 3 || Math.abs(r.width - r.height) > 2) return false;
        const cs = CS(k);
        if (!roundOf(cs, r) || /url\(/.test(cs.backgroundImage)) return false;
        if (r.width >= 16 && ringOf(cs)) return 'ring';
        for (const ps of ['::before', '::after']) { const p = CS(k, ps); if (r.width >= 16 && p.content !== 'none' && p.content !== 'normal' && ringOf(p)) return 'ring'; }
        return r.width <= 12 && fillOf(cs) ? 'dot' : false;
      });
      // six outlined circles or more (a table's seats), twelve dots or more (a dot grid): a step indicator of a few dots is none
      const rings = marks.filter((k) => { const r = k.getBoundingClientRect(); return r.width >= 16; }).length;
      if ((rings >= 6 ? marks.length : marks.length >= 12 ? marks.length : 0) < 6 || marks.length < kids.length * 0.6) continue;
      const r0 = marks[0].getBoundingClientRect();
      if (!marks.every((k) => { const r = k.getBoundingClientRect(); return Math.abs(r.width - r0.width) <= 2; })) continue;
      if (found.some((f) => f.el && (f.el.contains(box) || box.contains(f.el)))) continue;
      found.push({ el: box, sel: sel(box), sec: secName(box), why: `${marks.length} ${r0.width <= 12 ? 'dots' : 'outlined circles'} of ${Math.round(r0.width)}px set in CSS` });
    }
    // (c) leader lines: a 1-2px line 24px or longer, mostly outside the box it hangs from (a pseudo-element), near a disc
    const discs = [...document.querySelectorAll('main *')].filter((e) => { if (e.closest(NOT_PIC)) return false; const r = e.getBoundingClientRect(); if (r.width < 6 || r.width > 32 || Math.abs(r.width - r.height) > 2) return false; return roundOf(CS(e), r) && (fillOf(CS(e)) || ringOf(CS(e))); }).map((e) => e.getBoundingClientRect());
    for (const host of document.querySelectorAll('main *')) {
      if (host.closest('svg') || host.closest(NOT_PIC) || !shown(host)) continue;
      const hr = host.getBoundingClientRect(), hcs = CS(host);
      for (const ps of ['::before', '::after']) {
        const p = CS(host, ps);
        if (p.content === 'none' || p.content === 'normal' || !/absolute|fixed/.test(p.position) || p.display === 'none') continue;
        const w = parseFloat(p.width) || 0, h = parseFloat(p.height) || 0;
        const thin = (h > 0 && h <= 2 && w >= 24) || (w > 0 && w <= 2 && h >= 24); if (!thin) continue;
        if (!fillOf(p) && !ringOf(p) && !(parseFloat(p.borderTopWidth) > 0 || parseFloat(p.borderLeftWidth) > 0)) continue;
        // its box from its offsets in the host's padding box
        const bl = parseFloat(hcs.borderLeftWidth) || 0, bt = parseFloat(hcs.borderTopWidth) || 0;
        const L = p.left !== 'auto' ? hr.left + bl + parseFloat(p.left) : hr.right - (parseFloat(hcs.borderRightWidth) || 0) - parseFloat(p.right) - w;
        const T = p.top !== 'auto' ? hr.top + bt + parseFloat(p.top) : hr.bottom - (parseFloat(hcs.borderBottomWidth) || 0) - parseFloat(p.bottom) - h;
        if (!isFinite(L) || !isFinite(T)) continue;
        const q = { left: L, top: T, right: L + w, bottom: T + h };
        const inX = Math.max(0, Math.min(q.right, hr.right) - Math.max(q.left, hr.left)), inY = Math.max(0, Math.min(q.bottom, hr.bottom) - Math.max(q.top, hr.top));
        const inside = (w >= h ? inX / w : inY / h);
        if (inside > 0.5) continue;
        const ends = w >= h ? [[q.left, T + h / 2], [q.right, T + h / 2]] : [[L + w / 2, q.top], [L + w / 2, q.bottom]];
        const nearDisc = discs.some((d) => ends.some(([x, y]) => x >= d.left - 24 && x <= d.right + 24 && y >= d.top - 24 && y <= d.bottom + 24));
        if (!nearDisc) continue;
        const s = secOf(host); if (!s) continue;
        if (!leaders.has(s)) leaders.set(s, []);
        leaders.get(s).push(sel(host) + ps);
      }
    }
    const lead = [...leaders].filter(([, l]) => l.length >= 2).map(([s, l]) => ({ sel: l[0], sec: s.id ? '#' + s.id : sel(s), n: l.length }));
    return { photos: photos(), found: found.map(({ el, ...f }) => f), leaders: lead };
  }
  // a product grid whose pictures are textures, not photographs of the goods
  const PRICE = /(?:[€$£¥]\s?\d|\d[\d.,]*\s?(?:€|eur\b|usd\b|chf\b|kr\b|£|\$))/i;
  const ORDER = /\b(add|buy|order|cart|basket|bag|in den warenkorb|kaufen|bestellen)\b/i;
  function productTextures() {
    const out = [];
    const seen = new Set();
    for (const grid of document.querySelectorAll('main *')) {
      if (grid.children.length < 3 || seen.has(grid) || grid.closest('nav, footer, ' + MOCK)) continue;
      const items = [...grid.children].filter((k) => shown(k) && k.getBoundingClientRect().width >= 120);
      if (items.length < 3) continue;
      const goods = items.filter((k) => k.querySelector('h3, h4, h5, strong, [class*="name"], [class*="title"]') && (PRICE.test(k.innerText) || [...k.querySelectorAll('button, a, input, select')].some((c) => ORDER.test(c.innerText || c.getAttribute('aria-label') || c.value || '') || c.type === 'number')));
      if (goods.length < 3 || goods.length < items.length * 0.75) continue;
      let tex = 0, pics = 0; const like = [];
      for (const it of goods) {
        // its name: a heading first (a glaze's name chip on the picture is no name of the piece)
        const text = it.querySelector('h3, h4, h5') || it.querySelector('strong, [class*="name"], [class*="title"]');
        // the item's picture: its largest box of 100x100 or more that holds neither its name nor its price
        let best = null, area = 0;
        for (const e of it.querySelectorAll('*')) {
          if (e.contains(text) || (PRICE.test(e.innerText || '') && words(e.innerText) > 3)) continue;
          const r = e.getBoundingClientRect(); if (r.width < 100 || r.height < 100 || !shown(e)) continue;
          if (r.width * r.height > area) { area = r.width * r.height; best = e; }
        }
        if (!best) continue;
        pics++;
        const photo = (best.matches('img') && isPhoto(best)) || [...best.querySelectorAll('img')].some((im) => isPhoto(im) && im.getBoundingClientRect().width >= 80) || /url\(["']?[^"')]+\.(jpe?g|webp|avif)/i.test(CS(best).backgroundImage) || best.querySelector('video, picture');
        if (photo) continue;
        const bg = CS(best).backgroundImage, kind = best.matches('canvas') || best.querySelector('canvas') ? 'a canvas'
          : best.matches('svg') || best.querySelector('svg') ? 'an svg'
          : /url\([^)]*\.svg|data:image\/svg/i.test(bg) ? 'svg textures' : /gradient\(/.test(bg) ? 'CSS gradients' : fillOf(CS(best)) ? 'a flat fill' : '';
        if (!kind) continue;
        tex++; like.push(`${sel(best)} (${kind})`);
      }
      if (pics >= 3 && tex >= Math.max(3, pics * 0.66)) {
        for (let a = grid.parentElement; a; a = a.parentElement) seen.add(a);
        out.push({ sel: sel(grid), sec: secName(grid), items: goods.length, tex, like: like.slice(0, 3) });
      }
    }
    return out;
  }
  window.__pp = { lineDiagrams, productTextures, photos, MOCK, sel, shown };
  return 1;
}

// the bars and the cut lines (serialised)
export function ppPhoneLib() {
  if (window.__pq) return 1;
  const MOCK = '[data-ui], .ui, [class^="ui-"], [class*=" ui-"], .app-frame, [data-app], [data-window], .window, [data-product], [data-m-loop], [data-ui-loop], .device, [data-device], .d-win, .phone, [class*="phone-"], [class*="-phone"]';
  const CS = (e, p) => getComputedStyle(e, p);
  const sel = (el) => {
    if (!el || !el.tagName) return '';
    if (el.id) return '#' + el.id;
    const c = [...el.classList].filter((x) => !/^(is-|has-|js-)/.test(x)).slice(0, 2);
    const own = el.localName + (c.length ? '.' + c.join('.') : '');
    const host = el.parentElement && el.parentElement.closest('[id]');
    return host && host !== el ? '#' + host.id + ' ' + own : own;
  };
  const visible = (el) => !el.checkVisibility || el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const pinned = (el) => /fixed|sticky/.test(CS(el).position);
  const pinnedUp = (el) => { for (let a = el; a && a !== document.body; a = a.parentElement) if (pinned(a)) return a; return null; };
  // the fixed or sticky bars: outermost, 24x12 or more, under 40% of the screen tall, shown
  function bars() {
    const vh = innerHeight, list = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (!pinned(el) || (el.parentElement && pinnedUp(el.parentElement))) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 12 || r.height > vh * 0.4 || !visible(el) || el.closest('[aria-hidden="true"], [inert], dialog:not([open])')) continue;
      list.push(el);
    }
    return list;
  }
  // the text line under a point: an element with its own text whose line box holds the point
  const rg = document.createRange();
  function textAt(el, x, y) {
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !/\S/.test(n.data)) continue;
      rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) if (x >= q.left && x <= q.right && y >= q.top && y <= q.bottom) return true;
    }
    return false;
  }
  // what one bar lies over at this scroll position: running text or a product window, at two sample points or more
  function under(bar, exempt) {
    const r = bar.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    const L = Math.max(0, r.left + 3), R = Math.min(vw - 1, r.right - 3), T = Math.max(0, r.top + 3), B = Math.min(vh - 1, r.bottom - 3);
    if (R - L < 8 || B - T < 4 || exempt) return null;
    // (13 by 5 points: a centred dock in a full-width holder that lets the pointer through is hit only where the dock
    // stands, and 7 by 3 found the text under it by chance of the line positions: at a 17px body, clean-4 kit item 4)
    let hits = 0, what = null;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 4; j++) {
      const x = L + (R - L) * i / 12, y = T + (B - T) * j / 4;
      const stack = document.elementsFromPoint(x, y);
      if (!stack.length || !bar.contains(stack[0])) continue;
      for (const e of stack) {
        if (bar.contains(e) || e.contains(bar)) continue;
        if (e.closest('.skip-link, [class*="skip"], .sr-only, .visually-hidden, [aria-hidden="true"]')) continue;
        const p = pinnedUp(e); if (p) break;   // a sticky card of a stack, another bar: not told here
        const win = e.closest(MOCK);
        if (win && !win.contains(bar)) { hits++; what = what || { kind: 'window', sel: sel(win), text: '' }; break; }
        if (textAt(e, x, y)) { hits++; what = what || { kind: 'text', sel: sel(e), text: String(e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40) }; break; }
      }
    }
    return hits >= 2 ? { ...what, hits } : null;
  }
  // the page's top bar: the highest bar standing in the top 15% of the screen (a full band, a capsule or a centred dock
  // at the top); a second bar riding under it is not the page's own
  function topBar(list) {
    const tops = list.map((b) => [b, b.getBoundingClientRect()]).filter(([, r]) => r.top < innerHeight * 0.15 && r.bottom > 0 && r.width >= 120);
    tops.sort((a, b) => a[1].top - b[1].top || b[1].width - a[1].width);
    return tops.length ? tops[0][0] : null;
  }
  function coverAt() {
    const list = bars(), top = topBar(list), out = [];
    for (const b of list) {
      const u = under(b, b === top); if (!u) continue;
      const r = b.getBoundingClientRect();
      out.push({ bar: sel(b), at: r.top + r.height / 2 < innerHeight / 2 ? 'top' : 'bottom', w: Math.round(r.width), h: Math.round(r.height), pos: CS(b).position, ...u, y: Math.round(scrollY) });
    }
    return out;
  }
  // the item of a scroller that holds a node: a card or chip (a fill, an outline on every side or a shadow) or a picture;
  // a row of plain steps or tabs (seamline's stepper at 390: four steps in a hidden scroller, "Offered" cut) is none
  function cardRow(sc, node) {
    let item = node; while (item && item.parentElement !== sc) item = item.parentElement;
    if (!item) return true;
    for (const e of [item, ...item.querySelectorAll('*')]) {
      if (e.matches('img, picture, video, canvas') || (e.matches('svg') && e.getBoundingClientRect().width >= 40)) return true;
      const c = CS(e);
      if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || c.backgroundImage !== 'none' || c.boxShadow !== 'none') { const r = e.getBoundingClientRect(); if (r.width >= 48 && r.height >= 28) return true; }
      if (['Top', 'Right', 'Bottom', 'Left'].every((k) => parseFloat(c['border' + k + 'Width']) > 0 && c['border' + k + 'Style'] !== 'none')) return true;
    }
    return false;
  }
  // a line of text that runs past the screen's edge and shows cut there (the part inside the screen and its clipping boxes)
  function cutLines() {
    const vw = document.documentElement.clientWidth || innerWidth, out = [], told = new Set();
    const loops = new Set(); try { for (const an of document.getAnimations()) { const t = an.effect && an.effect.target; if (t && an.effect.getComputedTiming().iterations === Infinity) loops.add(t); } } catch {}
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!/\S/.test(n.data)) continue;
      const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(p.tagName)) continue;
      if (p.closest('[aria-hidden="true"], [inert], .sr-only, .visually-hidden, ' + MOCK) || pinnedUp(p) || !visible(p)) continue;
      rg.selectNodeContents(n);
      const rects = [...rg.getClientRects()].filter((q) => q.width > 2 && q.height > 2 && (q.right > vw + 1 || q.left < -1));
      if (!rects.length) continue;
      // a sideways scroller, a marquee or a looping part keeps its words past the edge on purpose; a clipping box cuts
      let skip = false, clip = { left: 0, right: vw };
      for (let a = p; a && a !== document.documentElement; a = a.parentElement) {
        if (loops.has(a) || /marquee|ticker|carousel|slider/i.test(a.className && a.className.baseVal === undefined ? a.className : '')) { skip = true; break; }
        const c = CS(a);
        // a sideways scroller of cards or pictures (a carousel with the next one peeking) keeps them past the edge on
        // purpose; a scroller of plain text items (a stepper's steps, a row of facts) is a row that does not reflow
        if (/auto|scroll/.test(c.overflowX) && a.scrollWidth > a.clientWidth + 2) { if (cardRow(a, p)) { skip = true; break; } }
        else if (/auto|scroll/.test(c.overflowX)) { skip = true; break; }
        if (a !== document.body && (c.overflowX !== 'visible' || c.clipPath !== 'none')) { const q = a.getBoundingClientRect(); clip = { left: Math.max(clip.left, q.left), right: Math.min(clip.right, q.right) }; }
      }
      if (skip) continue;
      for (const q of rects) {
        const showL = Math.max(q.left, clip.left), showR = Math.min(q.right, clip.right);
        if (showR - showL < 4) continue;   // clipped away whole: not seen, not cut at the edge
        const side = q.right > vw + 1 ? 'right' : 'left', by = Math.round(side === 'right' ? q.right - vw : -q.left);
        // cut at the screen's edge: the clip it shows within reaches that edge
        if ((side === 'right' && clip.right < vw - 2) || (side === 'left' && clip.left > 2)) continue;
        const host = p.closest('li, p, h1, h2, h3, h4, h5, h6, a, button, span, div, td, dd, dt, figcaption, label') || p;
        const block = (host.parentElement && host.parentElement.closest('ol, ul, dl, table, [role="tablist"]')) || host.parentElement || host;   // one finding a row
        if (told.has(block)) break;
        told.add(block);
        out.push({ sel: sel(host), text: n.data.trim().replace(/\s+/g, ' ').slice(0, 40), side, by, top: Math.round(q.top + scrollY), sec: (host.closest('main > section, main > *') || {}).id || '' });
        break;
      }
    }
    return out;
  }
  // a set of options shown as pictures (a finish, a colour, a model to choose; clean-6c, the phone sheets: r23 Nordlicht's
  // three finishes stood full width one under another, a screen of grey card each, before the form): 2 to 6 siblings,
  // each holding one picture and one choice control (a radio or checkbox, role radio, data-choice, data-product-swatch).
  // On a phone they stand side by side and small, or ride one swipe row with the chosen one large; the set is told when
  // its pictures stack full width so that fewer than two of its options fit a screen
  const PIC = 'img, picture, video, canvas, svg[role="img"]';
  const CTRL = 'input[type="radio"], input[type="checkbox"], [role="radio"], [data-choice], [data-product-swatch]';
  function optionStack() {
    const vh = innerHeight, vw = document.documentElement.clientWidth || innerWidth, out = [], sets = new Set();
    const rides = (el) => { for (let a = el; a && a !== document.body; a = a.parentElement) { const c = CS(a); if (/auto|scroll/.test(c.overflowX) && a.scrollWidth > a.clientWidth + 2) return true; } return false; };
    for (const ctl of document.querySelectorAll('main ' + CTRL)) {
      for (let item = ctl.parentElement; item && item.parentElement && !item.matches('main, main > section, form'); item = item.parentElement) {
        if (!item.querySelector(PIC)) continue;
        const set = item.parentElement;
        const opts = [...set.children].filter((c) => c.querySelector(PIC) && c.querySelector(CTRL));
        if (opts.length < 2 || opts.length > 6 || sets.has(set)) break;
        sets.add(set);
        const boxes = opts.map((o) => [...o.querySelectorAll(PIC)].map((x) => x.getBoundingClientRect()).sort((a, b) => b.width * b.height - a.width * a.height)[0]).filter((r) => r && r.width > 40 && r.height > 40);
        if (boxes.length < 2 || rides(set)) break;
        const stacked = boxes.every((b, i) => i === 0 || b.top >= boxes[i - 1].bottom - 4);
        const wide = Math.min(...boxes.map((b) => b.width)), tall = Math.max(...boxes.map((b) => b.height));
        const each = (boxes[boxes.length - 1].bottom - boxes[0].top) / boxes.length, perScreen = vh / Math.max(1, each);
        if (stacked && wide > vw * 0.6 && perScreen < 2) out.push({ sel: sel(set), n: boxes.length, w: Math.round(wide), h: Math.round(tall), per: Math.round(perScreen * 10) / 10, sec: (set.closest('main > section, main > *') || {}).id || '' });
        break;
      }
    }
    return out;
  }
  window.__pq = { coverAt, cutLines, bars, optionStack };
  return 1;
}

// ---------------------------------------------------------------- the blocks consistency.mjs runs
const HEIGHT = (w) => (w < 700 ? 844 : w === 768 ? 1024 : w === 1024 ? 768 : 900);
async function settle(ctx, tab) {
  await ctx.waitReady(tab);
  await tab.eval(`(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 4000))]); } catch {}
    document.documentElement.style.scrollBehavior = 'auto';
    const H = () => document.documentElement.scrollHeight;
    for (let y = 0; y < H() && y < 60000; y += Math.round(innerHeight * 0.7)) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 140)); }
    scrollTo(0, H()); await new Promise((r) => setTimeout(r, 400)); scrollTo(0, 0); await new Promise((r) => setTimeout(r, 900));
    for (const a of document.getAnimations()) { try { const t = a.effect && a.effect.getComputedTiming(); if (t && t.iterations !== Infinity && !(a.timeline && a.timeline !== document.timeline)) a.finish(); } catch {} }
    await new Promise((r) => setTimeout(r, 300)); return 1; })()`, 120000);
}
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

export const pictureLangMod = {
  id: 'pictures2', phase: 'pass', quick: true,
  checks: [
    { id: 'line-diagram', sev: 'FAIL', what: 'on a photographic page, a picture drawn in lines: an svg mostly in strokes, a group of outlined circles or dots set in CSS; leader lines WARN' },
    { id: 'product-texture', sev: 'WARN', what: 'on a photographic page, a product grid whose pictures are CSS gradients, svg textures, noise or a canvas instead of photographs of the goods' },
  ],
  fixes: {
    'line-diagram': 'one picture language a page: on a page of photographs show the thing itself photographed (the table laid, the invoice as a product window), or set the fact as type (a large numeral, a short list); line drawings belong to a drawn page',
    'product-texture': 'show the goods photographed: the client\'s own photographs, else stand-in photographs of the same kind of goods from the library or a live search (photos.mjs), credited in the footer line and listed under "Client must supply"; never a texture, noise or drawn square in the goods\' place (references/photos.md, A product without photographs)',
  },
  summary: [
    '  pictures2  line-diagram (on a page of photographs: an svg drawn mostly in strokes, a CSS group of 6+ outlined circles',
    '             or dots, FAIL; two leader lines ending at discs in a section, WARN), product-texture (a product grid whose',
    '             pictures are gradients, svg textures, noise or a canvas on a page of photographs, WARN)',
  ].join('\n'),
  flags: [],
  when: (ctx) => ctx.first,
  async run(ctx) {
    const F = [];
    const tab = await ctx.openTab({ width: 1440, height: 900, mobile: false });
    try {
      await tab.goto(ctx.url);
      await ctx.safe('pictures2 settle', () => settle(ctx, tab));
      await tab.eval('(' + ppLib.toString() + ')()');
      const D = await ctx.safe('line-diagram', () => tab.eval('window.__pp.lineDiagrams()', 60000));
      if (D && D.photos.length) {
        for (const d of D.found.slice(0, 4)) F.push({ check: 'line-diagram', sev: 'FAIL', id: 0, sel: d.sel, text: '', msg: `${d.sec} shows ${d.why}: a line drawing on a page whose pictures are photographs (${plural(D.photos.length, 'photograph')}, like ${D.photos[0]}), two picture languages` });
        for (const l of D.leaders.slice(0, 2)) F.push({ check: 'line-diagram', sev: 'WARN', id: 0, sel: l.sel, text: '', msg: `${l.sec} draws ${l.n} leader lines to discs (a line diagram of callouts) on a page whose pictures are photographs`, fix: 'show the parts in the picture itself, or list them as type beside it; no hairline callouts on a photographic page' });
      }
      const T = await ctx.safe('product-texture', () => tab.eval('window.__pp.productTextures()', 60000));
      const P = D ? D.photos : [];
      if (T && P.length) for (const t of T.slice(0, 2)) F.push({ check: 'product-texture', sev: 'WARN', id: 0, sel: t.sel, text: '', msg: `${t.sec}: ${t.tex} of the ${t.items} goods in ${t.sel} are pictured by ${t.like.join(', ')}, not photographed, on a page of photographs: the shop never shows what it sells` });
    } finally { await tab.close(); }
    return F;
  },
};

export const phoneFitMod = {
  id: 'phone2', phase: 'pass', quick: true,
  checks: [
    { id: 'bar-covers', sev: 'FAIL', what: 'a fixed or sticky bar other than the top bar (a dock, a bottom action bar, a floating pill, a riding bar) over running text or a product window at 390 or 1440, at any scroll position walked' },
    { id: 'phone-cut', sev: 'FAIL', what: 'at 390, a line of text that runs past the screen\'s edge and shows cut there (a stepper or a row that does not reflow)' },
    { id: 'option-stack', sev: 'WARN', what: 'at 390, a set of two to six options shown as pictures (a finish, a colour, a model, each with its choice control) stacked full width, fewer than two of them a screen' },
  ],
  fixes: {
    'bar-covers': 'keep one bar, at the top, that scrolls the page\'s content under it; a bottom bar, dock or pill comes off, or shows only at the page\'s end, or sits beside the content in the margin (1440) with nothing under it',
    'phone-cut': 'reflow the row on a phone: stack the steps, wrap the row, or let it scroll sideways in its own scroller with the next item peeking; never cut its words at the screen\'s edge',
    'option-stack': 'a choice of three or four on a phone: the pictures side by side and small (a row of thumbnails or swatches), or one swipe row with the chosen one large, or one frame the choice changes (assets/own/configurator.html); never a full-width picture an option, one under another (references/compose.md)',
  },
  summary: [
    '  phone2     bar-covers (a fixed or sticky bar other than the top bar over running text or a product window at 390 or',
    '             1440 at any scroll position walked, FAIL), phone-cut (at 390 a line of text cut at the screen\'s edge, FAIL),',
    '             option-stack (at 390 the pictures of an option set stacked full width, under two a screen, WARN)',
  ].join('\n'),
  flags: [],
  when: (ctx) => ctx.first,
  async run(ctx) {
    const F = [], told = new Map();
    for (const w of [390, 1440]) {
      const tab = await ctx.openTab({ width: w, height: HEIGHT(w), mobile: w < 700 });
      try {
        await tab.goto(ctx.url);
        await ctx.safe('phone2 settle', () => settle(ctx, tab));
        await tab.eval('(' + ppPhoneLib.toString() + ')()');
        const H = (await tab.eval('document.documentElement.scrollHeight')) || 0, vh = HEIGHT(w);
        // (half screens; a whole screen a step on a long page, over eight screens: a pinned WebGL track on a CPU Chrome
        // makes every step slow, and a bar that covers text covers it for more than half a screen)
        const stepY = Math.round(H > vh * 8 ? vh : vh / 2);
        for (let y = 0, k = 0; k < 60; y += stepY, k++) {
          const at = Math.min(y, Math.max(0, H - vh));
          await tab.eval(`scrollTo(0, ${at})`); await ctx.sleep(260);
          for (const c of (await ctx.safe('bar-covers', () => tab.eval('window.__pq.coverAt()'))) || []) {
            if (!told.has(c.bar)) told.set(c.bar, { c, ws: new Set(), n: 0 });
            const t = told.get(c.bar); t.ws.add(w); t.n++;
          }
          if (at >= H - vh) break;
        }
        if (w < 700) {
          await tab.eval('scrollTo(0, 0)'); await ctx.sleep(300);
          for (const c of ((await ctx.safe('phone-cut', () => tab.eval('window.__pq.cutLines()', 60000))) || []).slice(0, 4))
            F.push({ check: 'phone-cut', sev: 'FAIL', id: 0, sel: c.sel, text: c.text, msg: `at ${w}px "${c.text}" runs ${c.by}px past the screen's ${c.side} edge and shows cut there${c.sec ? ` (#${c.sec})` : ''}: the row does not reflow on a phone` });
          for (const c of ((await ctx.safe('option-stack', () => tab.eval('window.__pq.optionStack()'))) || []).slice(0, 3))
            F.push({ check: 'option-stack', sev: 'WARN', id: 0, sel: c.sel, text: '', msg: `at ${w}px the ${c.n} options of ${c.sel}${c.sec ? ` (#${c.sec})` : ''} stack full width, a ${c.w}x${c.h}px picture each, ${c.per} of them a screen: a choice of three or four stands side by side and small, or rides one swipe row with the chosen one large` });
        }
      } finally { await tab.close(); }
    }
    for (const { c, ws, n } of told.values()) F.push({ check: 'bar-covers', sev: 'FAIL', id: 0, sel: c.bar, text: c.text,
      msg: `the ${c.pos} bar ${c.bar} (${c.w}x${c.h}px, at the ${c.at} of the screen) lies over ${c.kind === 'window' ? 'the product window ' + c.sel : `the text "${c.text}" (${c.sel})`} at ${[...ws].map((x) => x + 'px').join(' and ')}, at ${plural(n, 'scroll position')} walked (first at ${c.y}px)` });
    return F;
  },
};

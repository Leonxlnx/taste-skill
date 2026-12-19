// screen-checks.mjs: the finish of round 25 (clean-9 Part C), measured in a real browser at 1440 x 900 with the page's
// motion on. No browser of its own and no packages: consistency.mjs registers the block below in its MODULES list and
// runs it in a tab it opens itself (phase 'pass', at the first width when that is a desktop width).
//
//   screens  form-slab (FAIL; r25 Osteria f12-13: the booking form on a flat olive slab, "dim fields, tiny button, half a
//            screen of dead green"): a form of two fields or more standing on a coloured ground (OKLCH chroma .06 or
//            more) that is not the page's own; a booking or close form stands on the page ground.
//            block-empty (FAIL): a section after the hero, or a box in it 40% of the screen wide and 60% of it tall, on a
//            coloured ground that is not the page's own, whose words, fields and pictures fill under 43% of it by the box
//            they span (its width read in the page's text column): a coloured block only where its content fills it (a
//            third of it empty at most as built; the box its content spans is a generous measure, so the gate FAILs past
//            more than half; r25 Osteria's #book 60% empty, r24 Tracewell's rust close 84%, Feld's crimson 66% and 82%).
//            field-contrast (FAIL): on a ground other than the page's own (a slab, a panel, a dark run), a form field
//            or its submit button whose edge (its fill or its border) reads under 2:1 on that ground, or whose words or
//            label read under 4.5:1 on its fill (the kit's --field-line holds 2:1 on any ground).
//            fragment-screen (FAIL; r25 Tracewell f5, Kalkhof f8, Nordlicht f10): a resting step, walked a quarter screen a
//            step, that shows only cut pieces of two sections or more with no heading and no picture whole on it.
//            toggle-pair (FAIL; r25 Kalkhof f8-9): a toggle between photographs that shows two of them at once, or the
//            one it shows dimmed.
//            twin-action (WARN; r25 Nordlicht f2): two buttons that do one thing (the same address or words) on one
//            screen at rest.
//            nav-blank (FAIL; r25 Tracewell f2-5): a header control whose icon or label reads under 2:1 on its own fill.
//            label-reach (FAIL; r25 Nordlicht f8): a parts-named view whose labels stand far from their parts (read from
//            the picture's pixels) with no leader line.
//            heading-slide (WARN; r25 Feld f3-5): a heading that slides across the screen between two resting steps.
// --no-screens skips the block.
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs

// the numbers (calibrated on the round 25 pages: Osteria's #book is 60% empty by its content's box, r24 Tracewell's close
// 84%, Feld's crimson 66% and 82%; the kit's close parts made for the brand ground 52% and 55%)
export const SCREENS = { coloured: 0.06, pageDist: 0.03, emptyMax: 0.57, fieldEdge: 2, text: 4.5, boxW: 0.4, boxH: 0.6, step: 0.25, reach: 72 };

// ---------------------------------------------------------------- shared in-page helpers (copied into each probe: a
// probe is serialised with toString, so nothing from module scope reaches the page)

// form-slab, block-empty and field-contrast (clean-9c item 1). Runs in the page at 1440 x 900, motion on: every form of
// two fields or more and every section of main read at rest with the form or the section scrolled to the middle of the
// screen (scene.js paints the page's ground as it scrolls). Returns the page ground, each form's ground, each coloured
// block with its content's share, and each field and submit button with the colours it reads in.
export async function formGroundProbe(N) {
  const H = innerHeight, W = innerWidth;
  const SECTION = 'main > section, main > [role="region"], main > article, main > .section, main > [data-ar-track]:not(section):not(article) > section, main > div:not([data-ar-track]) > section';
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 90)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  // a CSS colour as [r, g, b, a]; a colour with no alpha reads 0
  const col = (s) => {
    if (!s || s === 'none' || s === 'transparent') return null;
    const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)/.exec(s);
    if (m) { const a = m[4] === undefined ? 1 : m[5] ? +m[4] / 100 : +m[4]; return [+m[1], +m[2], +m[3], a]; }
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
  };
  const over = (top, under) => { const a = top[3]; return [0, 1, 2].map((i) => Math.round(top[i] * a + under[i] * (1 - a))); };
  // the ground an element stands on: the backgrounds from it up to the page, laid over each other (a picture behind it
  // is no flat ground: null)
  const groundOf = (el, self = false) => {
    const layers = [];
    for (let a = self ? el : el.parentElement; a; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (/url\(|gradient\(/.test(c.backgroundImage) && a !== document.documentElement && a !== document.body) return null;
      const b = col(c.backgroundColor);
      if (b && b[3] > 0.02) { layers.push(b); if (b[3] >= 0.98) break; }
    }
    let g = [255, 255, 255];
    for (let i = layers.length - 1; i >= 0; i--) g = over(layers[i], g);
    return g;
  };
  const ownGround = (el) => { const b = col(getComputedStyle(el).backgroundColor); return b && b[3] >= 0.9 ? b.slice(0, 3) : null; };
  const shown = (el) => { if (!el || !el.isConnected) return false; if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  // the page's own ground: --p-bg where the kit's palette sets it, else the body's at the top
  const pageGround = (() => { const t = document.createElement('div'); t.style.cssText = 'position:absolute;width:1px;height:1px;background:var(--p-bg, transparent)'; document.body.appendChild(t); const b = col(getComputedStyle(t).backgroundColor); t.remove(); return b && b[3] > 0.9 ? b.slice(0, 3) : groundOf(document.body, true); })();
  const centre = async (el) => { const r = el.getBoundingClientRect(); scrollTo(0, Math.max(0, Math.round(r.top + scrollY + Math.min(r.height, H) / 2 - H / 2))); await settle(); };
  // the page's text column: the nav's first and last items, else the widest wrap of main
  const column = (() => {
    const nav = document.querySelector('body > header, header.nav, [role="banner"], body > nav, .nav');
    let L = Infinity, R = -Infinity;
    if (nav) for (const e of nav.querySelectorAll('a, button')) { if (!shown(e)) continue; const r = e.getBoundingClientRect(); if (r.right <= 0 || r.left >= W) continue; L = Math.min(L, r.left); R = Math.max(R, r.right); }
    if (!(R - L > W * 0.5)) { L = Infinity; R = -Infinity; for (const e of document.querySelectorAll('main .wrap, main .container, main .grid')) { const r = e.getBoundingClientRect(); if (r.width < W * 0.5 || r.width >= W - 2) continue; L = Math.min(L, r.left); R = Math.max(R, r.right); } }
    return R - L > W * 0.5 ? { L: Math.max(0, L), R: Math.min(W, R) } : { L: W * 0.07, R: W * 0.93 };
  })();
  const FIELD = 'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]):not([type="file"]):not([type="color"]), select, textarea';
  const forms = [...document.querySelectorAll('main form')].filter((f) => shown(f) && [...f.querySelectorAll(FIELD)].filter(shown).length >= 2 && !f.closest('[data-ui], [aria-hidden="true"], dialog, template'));
  const out = { page: pageGround, column, forms: [], blocks: [], fields: [] };
  for (const f of forms) {
    await centre(f);
    // the box the form stands on: the first ancestor that paints a ground of its own
    let box = null; for (let a = f; a && a !== document.documentElement; a = a.parentElement) { if (ownGround(a)) { box = a; break; } }
    const g = groundOf(f, true), s = f.closest(SECTION);
    out.forms.push({ sel: (s ? sel(s) + ' ' : '') + sel(f), ground: g, box: box ? sel(box) : '(the page)', boxIsSection: !!box && (box === s || box.matches('main, body')) });
    // its fields and its submit button, each with the colours it reads in
    for (const x of [...f.querySelectorAll(FIELD)].filter(shown).slice(0, 8)) {
      const c = getComputedStyle(x), under = groundOf(x), fill = col(c.backgroundColor), fillOn = fill && fill[3] > 0.02 ? over(fill, under || [255, 255, 255]) : under;
      const sides = ['Top', 'Right', 'Bottom', 'Left'].map((k) => ({ w: parseFloat(c['border' + k + 'Width']) || 0, c: col(c['border' + k + 'Color']), st: c['border' + k + 'Style'] })).filter((b) => b.w >= 1 && b.c && b.c[3] > 0.02 && b.st !== 'none' && b.st !== 'hidden');
      let border = sides.length ? over(sides.sort((a, b) => b.w - a.w)[0].c, under || [255, 255, 255]) : null;
      // (a field drawn without a border of its own inside a cell of the form that draws it: the cell's edge is its edge)
      if (!border && !(fill && fill[3] > 0.02)) for (let a = x.parentElement, k = 0; a && a !== f && k < 2; a = a.parentElement, k++) {
        const ac = getComputedStyle(a), bs = ['Top', 'Right', 'Bottom', 'Left'].map((q) => ({ w: parseFloat(ac['border' + q + 'Width']) || 0, c: col(ac['border' + q + 'Color']), st: ac['border' + q + 'Style'] })).filter((b) => b.w >= 1 && b.c && b.c[3] > 0.02 && b.st !== 'none' && b.st !== 'hidden');
        if (bs.length && a.getBoundingClientRect().height <= x.getBoundingClientRect().height * 3) { border = over(bs[0].c, under || [255, 255, 255]); break; }
      }
      const ink = col(c.color);
      out.fields.push({ sel: sel(x), form: sel(f), ground: under, fill: fillOn, filled: !!(fill && fill[3] > 0.02), border, ink: ink ? over(ink, fillOn || [255, 255, 255]) : null });
    }
    const btn = [...f.querySelectorAll('button:not([type="button"]):not([type="reset"]), input[type="submit"]')].filter(shown)[0];
    if (btn) {
      const c = getComputedStyle(btn), under = groundOf(btn), fill = col(c.backgroundColor), fillOn = fill && fill[3] > 0.02 ? over(fill, under || [255, 255, 255]) : under;
      const bw = parseFloat(c.borderTopWidth) || 0, bc = col(c.borderTopColor);
      out.fields.push({ sel: sel(btn), form: sel(f), button: true, ground: under, fill: fillOn, filled: !!(fill && fill[3] > 0.02), border: bw >= 1 && bc && bc[3] > 0.02 ? over(bc, under || [255, 255, 255]) : null, ink: col(c.color) ? over(col(c.color), fillOn || [255, 255, 255]) : null });
    }
  }
  // every section of main, and a box in it 40% of the screen wide and 60% of it tall, that paints a ground of its own
  const secs = [...document.querySelectorAll(SECTION)].filter((s) => shown(s) && !s.closest('[data-ar-track]') && !s.matches('[data-ar-track]'));
  const CONTENT = 'h1, h2, h3, h4, h5, h6, p, li, dt, dd, label, blockquote, figcaption, a, button, input, select, textarea, img, video, canvas, picture, svg, [role="img"], [data-ui], table';
  for (const s of secs) {
    await centre(s);
    const boxes = [s];
    for (const b of s.querySelectorAll('div, article, aside, form, figure')) { const r = b.getBoundingClientRect(); if (r.width >= W * N.boxW && r.height >= H * N.boxH && ownGround(b)) boxes.push(b); }
    for (const b of boxes) {
      // (the section's ground as it shows with the section at the screen's middle: its own fill, or the page's ground that
      // scene.js turns to the section's data-ground; a box's own fill)
      const g = b === s ? groundOf(s, true) : ownGround(b); if (!g) continue;
      const r = b.getBoundingClientRect(); if (r.height < 120) continue;
      // what fills it: the boxes of its words (line by line), fields, buttons and pictures, unioned
      let T = Infinity, B = -Infinity, L = Infinity, R = -Infinity, pic = 0;
      for (const e of b.querySelectorAll(CONTENT)) {
        if (!shown(e) || e.closest('[aria-hidden="true"]') && !e.matches('img, video, canvas, picture, svg')) continue;
        let q = e.getBoundingClientRect();
        if (e.matches('h1, h2, h3, h4, h5, h6, p, li, dt, dd, label, blockquote, figcaption, a')) { const rg = document.createRange(); rg.selectNodeContents(e); const rs = [...rg.getClientRects()].filter((x) => x.width > 1 && x.height > 1); if (!rs.length) continue; q = { left: Math.min(...rs.map((x) => x.left)), right: Math.max(...rs.map((x) => x.right)), top: Math.min(...rs.map((x) => x.top)), bottom: Math.max(...rs.map((x) => x.bottom)) }; }
        if (q.right - q.left < 2 || q.bottom - q.top < 2) continue;
        if (e.matches('img, video, canvas, picture, [role="img"]')) pic += Math.max(0, Math.min(q.right, r.right) - Math.max(q.left, r.left)) * Math.max(0, Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top));
        T = Math.min(T, q.top); B = Math.max(B, q.bottom); L = Math.min(L, q.left); R = Math.max(R, q.right);
      }
      const fl = Math.max(r.left, b === s ? column.L : r.left), fr = Math.min(r.right, b === s ? column.R : r.right);
      const fw = Math.max(1, fr - fl), fh = r.height;
      const cw = R > L ? Math.min(R, fr) - Math.max(L, fl) : 0, ch = B > T ? Math.min(B, r.bottom) - Math.max(T, r.top) : 0;
      out.blocks.push({ sel: b === s ? sel(s) : sel(s) + ' ' + sel(b), ground: g, w: Math.round(r.width), h: Math.round(r.height), screens: Math.round(r.height / H * 100) / 100,
        fill: Math.max(0, Math.round(Math.max(0, cw) * Math.max(0, ch) / (fw * fh) * 100) / 100), across: Math.round(Math.max(0, cw) / fw * 100) / 100, down: Math.round(Math.max(0, ch) / fh * 100) / 100,
        covered: Math.round(pic / (r.width * r.height) * 100) / 100, form: !!b.querySelector('form'), held: !!b.closest('[data-ar-track], [data-signature]') && b.getBoundingClientRect().height > H * 1.6 });
    }
  }
  scrollTo(0, 0); await settle();
  return out;
}

// fragment-screen (clean-9c item 3; r25 Tracewell f5: the foot of the network card and the time bar alone between two
// sections; Kalkhof f8: the sauna's last edge over the cut top of the winter and summer pair; Nordlicht f10: the finish
// frame's foot beside the next section's heading cut by the screen). Runs in the page, motion on, at 1440, beside
// wordless-screen's walk: the page walked half a screen a step from half a screen down, each step read once its
// transitions have ended. A unit is a child of main (a held stage's track is one), shown when 40px of it or more is on
// the screen under the nav with something in it (a line of text, a picture 120 x 80 or more), cut when it runs on past
// the screen’s top or foot by 24px or more. A step FAILs when it shows two units or more, every one of them cut, and no
// heading whole (an h1 to h4, a [role="heading"] or a line of 28px or more, all its lines on the screen under the nav,
// at 30% opacity or more, inside every box that clips it) and no picture whole (200 x 120 or more, all of it on the
// screen) or filling half the screen. Returns each step with its units.
export async function fragmentWalk(step = 0.5) {
  const H = innerHeight, W = innerWidth, CUT = 24, SHOWN = 40;
  const NAV = 'body > header, header.nav, [role="banner"], body > nav, .nav';
  const SKIP = '[aria-hidden="true"], svg, .sr-only, .visually-hidden, script, style, noscript, template, title';
  const HEAD = 'h1, h2, h3, h4, [role="heading"]';
  const MEDIA = 'img, video, canvas, picture, [role="img"], [data-ui]';
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 90)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const opacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  const clipped = (el, r) => {
    let L = r.left, T = r.top, R = r.right, B = r.bottom;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (c.overflowX === 'visible' && c.overflowY === 'visible') continue;
      const q = a.getBoundingClientRect();
      if (c.overflowX !== 'visible') { L = Math.max(L, q.left); R = Math.min(R, q.right); }
      if (c.overflowY !== 'visible') { T = Math.max(T, q.top); B = Math.min(B, q.bottom); }
    }
    return { left: L, top: T, right: R, bottom: B };
  };
  const navBottom = () => {
    let top = 0;
    for (const b of document.querySelectorAll(NAV)) { const c = getComputedStyle(b), r = b.getBoundingClientRect(); if ((c.position === 'fixed' || c.position === 'sticky') && r.top <= 1 && r.bottom > 0 && r.bottom < H * 0.3 && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.1) top = Math.max(top, r.bottom); }
    return top;
  };
  const lines = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); return [...rg.getClientRects()].filter((q) => q.width > 2 && q.height > 2); };
  // seen: the thing at a point of it is it or inside it (a section laid over another hides what is under it)
  const seenAt = (el, x, y) => { const h = document.elementFromPoint(Math.min(W - 1, Math.max(0, x)), Math.min(H - 1, Math.max(0, y))); return !!h && (h === el || el.contains(h) || h.contains(el)); };
  // a heading whole on the screen: every line of it under the nav and above the foot, seen at 30% or more
  const whole = (el, top) => {
    if (el.closest(SKIP) || el.closest(NAV) || opacity(el) < 0.3) return false;
    const ls = lines(el); if (!ls.length) return false;
    return ls.every((q) => { const c = clipped(el, q); return q.top >= top - 1 && q.bottom <= H + 1 && c.top <= q.top + 1 && c.bottom >= q.bottom - 1 && q.right > 0 && q.left < W; }) && seenAt(el, (ls[0].left + ls[0].right) / 2, (ls[0].top + ls[0].bottom) / 2);
  };
  // the lines of 28px or more outside the headings (a display line, a large figure), each read as a heading
  const big = (() => { const out = new Set(), tw = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT); for (let n; (n = tw.nextNode());) { const e = n.parentElement; if (!e || !/[\p{L}\p{N}]/u.test(n.nodeValue) || e.closest(SKIP) || e.closest(HEAD)) continue; if ((parseFloat(getComputedStyle(e).fontSize) || 0) >= 28) out.add(e); } return [...out]; })();
  // a picture whole on the screen: 200 x 120 or more, every edge under the nav and inside the screen and its clipping boxes
  // (or one picture that fills half the screen under the nav, cut or not: a picture moment holds the screen by itself)
  const wholePicture = (m, top) => {
    const r = m.getBoundingClientRect(); if (r.width < 200 || r.height < 120 || opacity(m) < 0.3 || m.closest(NAV)) return false;
    const c = clipped(m, r), L = Math.max(c.left, 0), R = Math.min(c.right, W), T = Math.max(c.top, top), B = Math.min(c.bottom, H);
    if (R - L <= 0 || B - T <= 0 || !seenAt(m, (L + R) / 2, (T + B) / 2)) return false;
    if ((R - L) * (B - T) >= W * (H - top) * 0.5) return true;
    return r.top >= top - 1 && r.bottom <= H + 1 && r.left >= -1 && r.right <= W + 1 && c.top <= r.top + 2 && c.bottom >= r.bottom - 2 && c.left <= r.left + 2 && c.right >= r.right - 2;
  };
  const units = [...document.querySelectorAll('main > *')].filter((u) => !u.matches('script, style, template, link, meta') && u.getBoundingClientRect().height > 2);
  const opener = units.find((u) => u.matches('[data-opening]') || u.querySelector('[data-opening]')) || null;
  // what of a unit is on the screen: a line of text or a picture between top and the foot
  const shows = (u, top) => {
    const tw = document.createTreeWalker(u, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!/[\p{L}\p{N}]{2}/u.test(n.nodeValue)) continue;
      const el = n.parentElement; if (!el || el.closest(SKIP)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) { if (q.width < 4 || q.height < 4) continue; const c = clipped(el, q), lo = Math.max(c.top, top), hi = Math.min(c.bottom, H); if (hi - lo >= q.height * 0.5 && c.right > 0 && c.left < W && opacity(el) >= 0.3 && seenAt(u, (Math.max(c.left, 0) + Math.min(c.right, W)) / 2, (lo + hi) / 2)) return true; }
    }
    for (const m of u.querySelectorAll(MEDIA)) { if (m.closest(SKIP + ', ' + NAV) && !m.matches('[role="img"]')) continue; const c = clipped(m, m.getBoundingClientRect()), L = Math.max(c.left, 0), R = Math.min(c.right, W), T = Math.max(c.top, top), B = Math.min(c.bottom, H); if (R - L >= 120 && B - T >= 80 && opacity(m) >= 0.3 && seenAt(u, (L + R) / 2, (T + B) / 2)) return true; }
    return false;
  };
  const max = Math.max(0, document.documentElement.scrollHeight - H), steps = [];
  for (let k = Math.round(0.5 / step); k < 160; k++) {
    const y = Math.min(max, Math.round(k * H * step));
    scrollTo(0, y); await settle();
    const top = navBottom(), seen = [];
    for (const u of units) {
      const r = u.getBoundingClientRect(), lo = Math.max(r.top, top), hi = Math.min(r.bottom, H);
      if (hi - lo < SHOWN || !shows(u, top)) continue;
      // (an opening's hero and the section it lays on, [data-op-next], are one move: one unit)
      const key = u.matches('[data-op-next]') && opener ? opener : u;
      const had = seen.find((x) => x.u === key), cut = r.top < top - CUT || r.bottom > H + CUT;
      if (had) { had.cut = had.cut && cut; continue; }
      seen.push({ u: key, sel: sel(key), cut, above: Math.round(top - r.top), below: Math.round(r.bottom - H) });
    }
    for (const x of seen) delete x.u;
    const heads = [...document.querySelectorAll('main ' + HEAD.split(', ').join(', main '))].filter((h) => whole(h, top));
    const heading = heads[0] || big.find((e) => whole(e, top));
    // (a photograph or a drawing whole on the screen anchors it as a heading does: a row of goods, a map, a figure)
    const pic = heading ? null : [...document.querySelectorAll('main img, main video, main canvas, main svg[role="img"], main [role="img"]')].find((m) => wholePicture(m, top));
    steps.push({ at: Math.round((scrollY / H) * 100) / 100, units: seen, heading: heading ? heading.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) : pic ? '(a picture whole: ' + ((m) => (m.getAttribute('alt') || m.getAttribute('aria-label') || m.localName).slice(0, 30))(pic) + ')' : '' });
    if (y >= max) break;
  }
  scrollTo(0, 0); await settle();
  return { vh: H, step, steps };
}
// a step that shows two units or more, all cut, and no heading whole: a FAIL for each run of such steps (the first three)
export function fragmentFindings(X) {
  const F = [];
  if (!X || !Array.isArray(X.steps)) return F;
  const bad = X.steps.filter((s) => s.units.length >= 2 && s.units.every((u) => u.cut) && !s.heading);
  for (const s of bad.slice(0, 3)) F.push({ check: 'fragment-screen', sev: 'FAIL', id: 0, sel: s.units.map((u) => u.sel).join(', '), text: '', fix: screenMod.fixes['fragment-screen'],
    msg: `at ${s.at} screens of scroll the screen shows only cut pieces of ${s.units.length} sections (${s.units.map((u) => `${u.sel}${u.above > 0 ? ', ' + u.above + 'px above the screen' : ''}${u.below > 0 ? ', ' + u.below + 'px below it' : ''}`).join('; ')}) and no heading or picture whole: a hand-over of fragments (r25 Tracewell f5: a stray card's foot and the time bar; Kalkhof f8; Nordlicht f10), walked ${X.step ? X.step + ' of a screen' : 'a quarter screen'} a step at 1440, motion on` });
  return F;
}

// toggle-pair (clean-9c item 3; r25 Kalkhof f8-9: the January and May toggle laid the two photographs side by side over
// the screen, the season picked at seven tenths, then dimmed under the words, "two unrelated photos butted, then
// dimmed"). Runs in the page at 1440: every toggle (a group of two to four buttons with aria-pressed, aria-selected,
// role tab or radio, data-m-value, or radio inputs) whose section holds two photographs or more in one box; the section
// at the screen's middle, read at rest and after each of its buttons is pressed. Returns per toggle and state the
// photographs on the screen (120 x 80 or more of them seen, at 30% opacity or more) with their share of the box, opacity
// and brightness.
export async function togglePairProbe() {
  const H = innerHeight, W = innerWidth;
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 120)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const opacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  const bright = (el) => { let b = 1; for (let a = el, k = 0; a && k < 4; a = a.parentElement, k++) { for (const m of String(getComputedStyle(a).filter).matchAll(/brightness\(([\d.]+)(%?)\)/g)) b *= m[2] ? +m[1] / 100 : +m[1]; } return b; };
  const clipped = (el) => {
    const r = el.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (c.overflowX !== 'visible') { const q = a.getBoundingClientRect(); L = Math.max(L, q.left); R = Math.min(R, q.right); }
      if (c.overflowY !== 'visible') { const q = a.getBoundingClientRect(); T = Math.max(T, q.top); B = Math.min(B, q.bottom); }
    }
    return { left: Math.max(0, L), top: Math.max(0, T), right: Math.min(W, R), bottom: Math.min(H, B) };
  };
  const OPTION = 'button[aria-pressed], [role="tab"], [role="radio"], button[data-m-value], input[type="radio"]';
  const groups = new Map();
  for (const o of document.querySelectorAll('main ' + OPTION.split(', ').join(', main '))) {
    const g = o.closest('[role="group"], [role="radiogroup"], [role="tablist"], fieldset') || o.parentElement;
    if (!g || g.closest('form') || g.closest('[data-ui]')) continue;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(o);
  }
  const out = [];
  for (const [g, opts] of groups) {
    if (opts.length < 2 || opts.length > 4) continue;
    const sec = g.closest('main > *'); if (!sec) continue;
    const photos = [...sec.querySelectorAll('img, video')].filter((m) => !m.closest('nav, [data-ui], [aria-hidden="true"]:not(img)') && !/\.svg(\?|#|$)|^data:image\/svg/i.test(m.currentSrc || m.src || '') && (m.naturalWidth || m.videoWidth || 0) >= 200);
    // the box that holds two photographs or more: the smallest ancestor of the first that holds a second
    let box = null;
    for (const p of photos) { for (let a = p.parentElement; a && a !== sec.parentElement; a = a.parentElement) { if (photos.some((q) => q !== p && a.contains(q))) { if (!box || box.contains(a)) box = a; break; } } }
    if (!box) continue;
    const pair = photos.filter((p) => box.contains(p));
    const r = sec.getBoundingClientRect(); scrollTo(0, Math.max(0, Math.round(r.top + scrollY + Math.min(r.height, H) / 2 - H / 2))); await settle();
    const read = (label) => {
      const bc = clipped(box), area = Math.max(1, (bc.right - bc.left) * (bc.bottom - bc.top));
      const seen = [];
      for (const p of pair) {
        const c = clipped(p), w = c.right - c.left, h = c.bottom - c.top, o = opacity(p);
        if (w < 120 || h < 80 || o < 0.3) continue;
        seen.push({ src: (p.currentSrc || p.src || '').split(/[?#]/)[0].split('/').pop(), share: Math.round(w * h / area * 100) / 100, op: Math.round(o * 100) / 100, bright: Math.round(bright(p) * 100) / 100 });
      }
      return { state: label, seen };
    };
    const states = [read('at rest')];
    for (const o of opts) { o.click(); await settle(); states.push(read((o.textContent || o.value || o.getAttribute('aria-label') || '').trim().slice(0, 24) || 'an option')); }
    opts[0].click(); await settle();
    out.push({ sel: sel(sec) + ' ' + sel(g), box: sel(box), photos: pair.length, options: opts.map((o) => (o.textContent || o.value || '').trim().slice(0, 24)), states });
  }
  scrollTo(0, 0); await settle();
  return { toggles: out };
}
// two photographs of a toggle on the screen at once (each a tenth of its box or more), or the one it shows dimmed
export function togglePairFindings(X) {
  const F = [];
  for (const t of (X && X.toggles) || []) {
    const both = t.states.find((s) => s.seen.filter((p) => p.share >= 0.1).length >= 2);
    const dim = t.states.map((s) => ({ s, p: s.seen.find((p) => p.op < 0.95 || p.bright < 0.9) })).find((x) => x.p && x.s.seen.length === 1);
    if (both) F.push({ check: 'toggle-pair', sev: 'FAIL', id: 0, sel: t.sel, text: '', fix: screenMod.fixes['toggle-pair'],
      msg: `${t.sel} (${t.options.join(' / ')}) shows ${both.seen.length} of its photographs at once ${both.state === 'at rest' ? 'at rest' : 'with "' + both.state + '" pressed'} (${both.seen.map((p) => `${p.src} ${Math.round(p.share * 100)}% of ${t.box}`).join(', ')}): a toggle between two photographs shows one at a time at full strength (r25 Kalkhof f8-9: January and May butted side by side, then dimmed)` });
    else if (dim) F.push({ check: 'toggle-pair', sev: 'FAIL', id: 0, sel: t.sel, text: '', fix: screenMod.fixes['toggle-pair'],
      msg: `${t.sel} shows ${dim.p.src} ${dim.s.state === 'at rest' ? 'at rest' : 'with "' + dim.s.state + '" pressed'} at ${dim.p.op < 0.95 ? 'opacity ' + dim.p.op : 'brightness ' + dim.p.bright}: the photograph a toggle shows stands at full strength (r25 Kalkhof f9)` });
  }
  return F;
}

// twin-action (clean-9c item 5; r25 Nordlicht f2: "Order the lamp" in the header and at the hero's foot on one screen,
// "two order buttons"; Feld r23: "Start a project" twice). Runs in the page at 1440, motion on: the page walked half a
// screen a step from the top, each step read at rest. An action is a button or a link drawn as one (a .btn, a
// [role="button"], a button element; a menu toggle, a pressed toggle and a form's own field controls aside), seen: half
// of it or more on the screen, at 30% opacity or more, not inert. Two of them that do one thing (the same address, or
// the same words) on one resting screen are a pair; the first screen of each pair is returned.
export async function twinWalk() {
  const H = innerHeight, W = innerWidth;
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 120)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const opacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  const where = (el) => (el.closest('body > header, header.nav, .nav, [role="banner"]') ? 'the header' : (() => { const s = el.closest('main > *, footer, body > nav'); return s ? (s.id ? '#' + s.id : s.localName + (s.classList[0] ? '.' + s.classList[0] : '')) : el.localName; })());
  const words = (el) => (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
  const acts = [...document.querySelectorAll('a.btn, button.btn, a[role="button"], button, input[type="submit"]')].filter((el) => !el.closest('[data-ui], [aria-hidden="true"], template, [data-menu-panel], dialog') && !el.matches('[aria-expanded], [aria-pressed], [role="tab"], [data-menu-button], [aria-controls]') && words(el).length >= 2);
  const key = (el) => ({ href: el.tagName === 'A' && el.getAttribute('href') && el.getAttribute('href') !== '#' ? el.href : '', w: words(el).toLowerCase() });
  const max = Math.max(0, document.documentElement.scrollHeight - H), pairs = new Map();
  for (let k = 0; k < 80; k++) {
    const y = Math.min(max, Math.round(k * H / 2));
    scrollTo(0, y); await settle();
    const on = acts.filter((el) => { if (el.inert || el.closest('[inert]') || opacity(el) < 0.3) return false; const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return false; const v = Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0)) * Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0)); return v >= r.width * r.height * 0.5; });
    for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) {
      const a = key(on[i]), b = key(on[j]);
      if (!((a.href && a.href === b.href) || (a.w && a.w === b.w))) continue;
      if (on[i].contains(on[j]) || on[j].contains(on[i])) continue;
      const id = a.w + '|' + where(on[i]) + '|' + where(on[j]);
      if (!pairs.has(id)) pairs.set(id, { text: words(on[i]).slice(0, 40), other: words(on[j]).slice(0, 40), a: where(on[i]), b: where(on[j]), at: Math.round((scrollY / H) * 100) / 100, same: a.w === b.w ? 'words' : 'address' });
    }
    if (y >= max) break;
  }
  scrollTo(0, 0); await settle();
  return { pairs: [...pairs.values()] };
}
export function twinFindings(X) {
  return ((X && X.pairs) || []).slice(0, 3).map((p) => ({ check: 'twin-action', sev: 'WARN', id: 0, sel: p.a + ', ' + p.b, text: p.text, fix: screenMod.fixes['twin-action'],
    msg: `"${p.text}" in ${p.a} and ${p.same === 'words' ? '"' + p.other + '"' : 'the same address ("' + p.other + '")'} in ${p.b} on one screen at ${p.at} screens of scroll, at rest: one screen shows one action once (r25 Nordlicht f2: "Order the lamp" in the header and at the hero's foot)` }));
}

// nav-blank (clean-9c item 6; r25 Tracewell f2-5: the nav-action-stays part's menu button, filled with the page's light
// --surface while the header took the dark ground and the light ink of the section under it, a white disc with its
// icon gone, "a stray white circle beside the nav button"). Runs in the page at 1440, motion on, walked half a screen a
// step from the top: each control of the header (a button or a link with a fill of its own, 30% opacity or more) whose
// icon (its svg's stroke or fill) or label reads under 2:1 on that fill. Returns the first step of each.
export async function navBlankWalk() {
  const H = innerHeight;
  const NAV = 'body > header, header.nav, body > .nav, [role="banner"]';
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => { await frames(); await new Promise((r) => setTimeout(r, 300)); await frames(); };
  const opacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const col = (s) => { if (!s || s === 'none' || s === 'transparent') return null; const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)/.exec(s); if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[5] ? +m[4] / 100 : +m[4]]; cx.clearRect(0, 0, 1, 1); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (t, u) => [0, 1, 2].map((i) => Math.round(t[i] * t[3] + u[i] * (1 - t[3])));
  const groundOf = (el) => { const layers = []; for (let a = el; a; a = a.parentElement) { const b = col(getComputedStyle(a).backgroundColor); if (b && b[3] > 0.02) { layers.push(b); if (b[3] >= 0.98) break; } } let g = [255, 255, 255]; for (let i = layers.length - 1; i >= 0; i--) g = over(layers[i], g); return g; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const header = document.querySelector(NAV); if (!header) return { blanks: [] };
  const max = Math.max(0, document.documentElement.scrollHeight - H), found = new Map();
  for (let k = 0; k < 80; k++) {
    const y = Math.min(max, Math.round(k * H / 2)); scrollTo(0, y); await settle();
    for (const el of header.querySelectorAll('button, a')) {
      const r = el.getBoundingClientRect(); if (r.width < 16 || r.height < 16 || r.bottom <= 0 || r.top >= H || opacity(el) < 0.3 || el.closest('[data-menu-panel], dialog')) continue;
      const own = col(getComputedStyle(el).backgroundColor); if (!own || own[3] < 0.3) continue;
      const fill = over(own, groundOf(el.parentElement || header));
      const svg = el.querySelector('svg'), label = (el.textContent || '').trim();
      let ink = null;
      if (label) ink = col(getComputedStyle(el).color);
      else if (svg) { const p = svg.querySelector('path, line, circle, rect, polyline') || svg; const c = getComputedStyle(p); const st = c.stroke && c.stroke !== 'none' ? col(c.stroke) : null; ink = st && st[3] > 0 ? st : col(c.fill); }
      if (!ink) continue;
      const rt = ratio(over(ink, fill), fill);
      const key = (el.id ? '#' + el.id : el.localName + [...el.classList].slice(0, 2).map((c) => '.' + c).join(''));
      if (rt < 2 && !found.has(key)) found.set(key, { sel: key, at: Math.round((scrollY / H) * 100) / 100, fill, ink: over(ink, fill).slice(0, 3), ratio: Math.round(rt * 100) / 100, label: label.slice(0, 30), icon: !label && !!svg });
    }
    if (y >= max) break;
  }
  scrollTo(0, 0); await settle();
  return { blanks: [...found.values()] };
}
export function navBlankFindings(X) {
  return ((X && X.blanks) || []).slice(0, 3).map((b) => ({ check: 'nav-blank', sev: 'FAIL', id: 0, sel: 'the header ' + b.sel, text: b.label, fix: screenMod.fixes['nav-blank'],
    msg: `the header's ${b.icon ? 'icon button' : 'control'} ${b.sel}${b.label ? ' "' + b.label + '"' : ''} reads ${b.ratio}:1 on its own fill at ${b.at} screens of scroll (${hex(b.ink)} on ${hex(b.fill)}): a blank disc beside the nav's button (r25 Tracewell f2-5: the menu button filled with the page's light surface under the dark header's light ink)` }));
}

// label-reach (clean-9c item 7; r25 Nordlicht f8: "Shade", "Warm LED, 50,000 hours", "Stem", "Foot, with the dimmer"
// in a column beside the lamp's photograph, 160 to 450px from the parts they name, "the part labels float far from the
// lamp", "leaderless anatomy labels"). Runs in the page at 1440: a parts-named view is a list of three or more short
// labels (six words at most) laid over or beside one picture (absolutely placed, or set with an inline --x or --y)
// in a section that holds it. The object in the picture is read from its pixels (the box of what differs from the
// colour of its edges; the picture's box when it cannot be read). A label within reach stands on the object's box or
// within GAP px of it, or carries a leader (a line drawn from it: an svg line or path, a rule or a border of 16px or
// more, a ::before or ::after of that length). Returns each view with its labels' gaps.
export async function labelReachProbe(GAP = 72) {
  const H = innerHeight;
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => { await frames(); await new Promise((r) => setTimeout(r, 900)); await frames(); };
  const words = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();
  const lists = [...document.querySelectorAll('main ul, main ol')].filter((l) => {
    const items = [...l.children].filter((c) => c.matches('li'));
    if (items.length < 3 || items.length > 12 || l.closest('nav, [data-ui], form') || l.matches('[data-axis]')) return false;
    if (!items.every((i) => { const w = words(i).split(' ').filter(Boolean).length; return w >= 1 && w <= 6; })) return false;
    if (items.filter((i) => getComputedStyle(i).position === 'absolute' || /--[xy]\s*:/.test(i.getAttribute('style') || '')).length < 3) return false;
    // marks laid along one axis (a year axis, a route's stops in a row) name points on a line, not the parts of a picture:
    // their centres share one row (within an item's own height); a column of names beside a picture is still a parts view
    const rs = items.map((i) => i.getBoundingClientRect()), cy = rs.map((r) => r.top + r.height / 2), cx = rs.map((r) => r.left + r.width / 2);
    const span = (a) => Math.max(...a) - Math.min(...a), hMax = Math.max(...rs.map((r) => r.height)), wMax = Math.max(...rs.map((r) => r.width));
    return !(span(cy) <= hMax * 1.5);
  });
  const leader = (li) => {
    if (li.querySelector('svg line, svg path, svg polyline, hr, [class*="leader"], [class*="line"]')) return true;
    for (const el of [li, ...li.querySelectorAll('*')]) for (const pseudo of ['::before', '::after']) {
      const c = getComputedStyle(el, pseudo); if (!c || c.content === 'none' || c.content === 'normal') continue;
      const w = parseFloat(c.width) || 0, h = parseFloat(c.height) || 0, bw = Math.max(parseFloat(c.borderTopWidth) || 0, parseFloat(c.borderLeftWidth) || 0);
      const painted = !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || bw > 0;
      if (painted && Math.max(w, h) >= 16) return true;
    }
    const c = getComputedStyle(li); return ['Top', 'Left', 'Right', 'Bottom'].some((k) => (parseFloat(c['border' + k + 'Width']) || 0) >= 1 && c['border' + k + 'Style'] !== 'none') && li.getBoundingClientRect().width >= 16 && false;
  };
  // the object in a picture: the box of the pixels that differ from the colour of its edges, in page px
  const objectBox = (img) => {
    const r = img.getBoundingClientRect();
    try {
      const nw = img.naturalWidth, nh = img.naturalHeight; if (!nw || !nh) return { ...r.toJSON(), read: false };
      const N = 96, cv = document.createElement('canvas'), w = N, h = Math.max(1, Math.round(N * nh / nw)); cv.width = w; cv.height = h;
      const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, w, h); const d = cx.getImageData(0, 0, w, h).data;
      // (its edges, not its colour: a silver lamp on a grey sweep differs from the sweep by its contours; a soft vignette
      // has none): the pixels whose luminance steps by EDGE or more to a neighbour, the box of the middle 96% of them
      const Y = new Float32Array(w * h); for (let i = 0; i < w * h; i++) Y[i] = d[i * 4 + 3] < 128 ? -1 : 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2];
      const xs = [], ys = [], EDGE = 28;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (Y[i] < 0) continue; const g = Math.abs(Y[i + 1] - Y[i - 1]) + Math.abs(Y[i + w] - Y[i - w]); if (g >= EDGE) { xs.push(x); ys.push(y); } }
      if (xs.length < 12) return { ...r.toJSON(), read: false };
      xs.sort((a, b) => a - b); ys.sort((a, b) => a - b);
      const q = (v, f) => v[Math.min(v.length - 1, Math.max(0, Math.round(f * (v.length - 1))))];
      const x0 = q(xs, 0.02), x1 = q(xs, 0.98), y0 = q(ys, 0.02), y1 = q(ys, 0.98);
      if (x1 < 0) return { ...r.toJSON(), read: false };
      // the file's box laid on the shown one (object-fit cover or contain, its position)
      const c = getComputedStyle(img), fit = c.objectFit, [px, py] = (c.objectPosition || '50% 50%').split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
      const s = fit === 'contain' ? Math.min(r.width / nw, r.height / nh) : fit === 'cover' ? Math.max(r.width / nw, r.height / nh) : null;
      const map = (fx, fy) => s ? [r.left + (r.width - nw * s) * px + fx * nw * s, r.top + (r.height - nh * s) * py + fy * nh * s] : [r.left + fx * r.width, r.top + fy * r.height];
      const [L, T] = map(x0 / w, y0 / h), [R, B] = map((x1 + 1) / w, (y1 + 1) / h);
      return { left: Math.max(r.left, L), top: Math.max(r.top, T), right: Math.min(r.right, R), bottom: Math.min(r.bottom, B), read: true };
    } catch { return { ...r.toJSON(), read: false }; }
  };
  const out = [];
  for (const l of lists) {
    const sec = l.closest('main > *') || l.parentElement;
    const r0 = l.getBoundingClientRect(); scrollTo(0, Math.max(0, Math.round(r0.top + scrollY + r0.height / 2 - H / 2))); await settle();
    const pics = [...sec.querySelectorAll('img')].filter((m) => { const r = m.getBoundingClientRect(); return r.width >= 200 && r.height >= 150; });
    const lr = l.getBoundingClientRect();
    const pic = pics.sort((a, b) => { const d = (m) => { const r = m.getBoundingClientRect(); return Math.max(0, r.top - lr.bottom, lr.top - r.bottom); }; return d(a) - d(b); })[0];
    if (!pic) continue;
    const ob = objectBox(pic);
    const labels = [...l.children].filter((c) => c.matches('li')).map((li) => {
      const r = li.getBoundingClientRect(), dx = Math.max(0, ob.left - r.right, r.left - ob.right), dy = Math.max(0, ob.top - r.bottom, r.top - ob.bottom);
      return { text: words(li).slice(0, 40), gap: Math.round(Math.hypot(dx, dy)), leader: leader(li) };
    });
    out.push({ sel: sel(sec) + ' ' + sel(l), picture: sel(pic.closest('figure') || pic), object: { left: Math.round(ob.left), right: Math.round(ob.right), top: Math.round(ob.top), bottom: Math.round(ob.bottom), read: ob.read }, labels });
  }
  scrollTo(0, 0); await settle();
  return { gap: GAP, views: out };
}
export function labelReachFindings(X) {
  const F = [];
  for (const v of (X && X.views) || []) {
    const far = v.labels.filter((l) => !l.leader && l.gap > X.gap);
    if (far.length) F.push({ check: 'label-reach', sev: 'FAIL', id: 0, sel: v.sel, text: far[0].text, fix: screenMod.fixes['label-reach'],
      msg: `${v.sel} names the parts of ${v.picture} with ${far.length} of its ${v.labels.length} labels out of reach, no leader to their part: ${far.slice(0, 4).map((l) => `"${l.text}" ${l.gap}px from the ${v.object.read ? 'object' : 'picture'}`).join(', ')} (the ${v.object.read ? 'object read from the picture\u2019s pixels' : 'picture'} spans x ${v.object.left} to ${v.object.right}); each label stands on its part or within ${X.gap}px of it, or a leader runs to it (r25 Nordlicht f8: the anatomy labels far from the lamp)` });
  }
  return F;
}

// heading-slide (clean-9c item 8; r25 Feld f3-5: the thumbnail scene's statement "For readers and children" centred over
// the row, then slid flush left over the opened picture, then cut under the nav: the critics read the same words as a
// heading three times). Runs in the page at 1440, motion on, walked half a screen a step from half a screen down: a
// heading (an h1 to h3, a [role="heading"]) seen whole at two resting steps in a row whose first line moved across the
// screen by 48px or more while it stayed within 48px of its height (it slid sideways; it did not scroll).
export async function headingSlideWalk() {
  const H = innerHeight, W = innerWidth;
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 120)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const opacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  const heads = [...document.querySelectorAll('main h1, main h2, main h3, main [role="heading"]')].filter((h) => !h.closest('[aria-hidden="true"], [data-ui]'));
  const firstLine = (h) => { const rg = document.createRange(); rg.selectNodeContents(h); const q = [...rg.getClientRects()].filter((x) => x.width > 2 && x.height > 2); return q.length ? q.reduce((a, b) => (b.top < a.top - 2 || (Math.abs(b.top - a.top) <= 2 && b.left < a.left) ? b : a)) : null; };
  const max = Math.max(0, document.documentElement.scrollHeight - H), last = new Map(), slides = [];
  for (let k = 1; k < 80; k++) {
    const y = Math.min(max, Math.round(k * H / 2)); scrollTo(0, y); await settle();
    const at = Math.round((scrollY / H) * 100) / 100;
    for (const h of heads) {
      const q = firstLine(h), seen = q && opacity(h) >= 0.3 && q.top >= 0 && q.bottom <= H && q.left >= 0 && q.right <= W;
      const prev = last.get(h);
      if (seen && prev && prev.k === k - 1 && Math.abs(q.left - prev.x) >= 48 && Math.abs(q.top - prev.y) <= 48 && !slides.some((s) => s.h === h)) slides.push({ h, text: h.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), from: Math.round(prev.x), to: Math.round(q.left), y: Math.round(q.top), at: prev.at, at2: at });
      if (seen) last.set(h, { k, x: q.left, y: q.top, at }); else last.delete(h);
    }
    if (y >= max) break;
  }
  scrollTo(0, 0); await settle();
  return { slides: slides.map(({ h, ...s }) => ({ ...s, sel: h.id ? '#' + h.id : (h.closest('main > *')?.id ? '#' + h.closest('main > *').id + ' ' : '') + h.localName })) };
}
export function headingSlideFindings(X) {
  return ((X && X.slides) || []).slice(0, 3).map((s) => ({ check: 'heading-slide', sev: 'WARN', id: 0, sel: s.sel, text: s.text, fix: screenMod.fixes['heading-slide'],
    msg: `"${s.text}" slides across the screen from x ${s.from} to ${s.to} at y ${s.y} between ${s.at} and ${s.at2} screens of scroll: the same words read as a second heading (r25 Feld f3-5: "For readers and children" three times); one heading in one place` }));
}

// ---------------------------------------------------------------- colour helpers (node side)
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const relLum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
export const ratio = (a, b) => { const x = relLum(a), y = relLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// sRGB 0..255 as OKLab [L, a, b]
export function oklab([r, g, b]) {
  const R = lin(r), G = lin(g), B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const chroma = (c) => { const q = oklab(c); return Math.hypot(q[1], q[2]); };
const labDist = (a, b) => { const p = oklab(a), q = oklab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
// a ground in a colour that is not the page's own: OKLCH chroma .06 or more, further than .03 from the page ground
export const colouredGround = (g, page, N = SCREENS) => Array.isArray(g) && chroma(g) >= N.coloured && !(Array.isArray(page) && labDist(g, page) < N.pageDist);

// form-slab, block-empty and field-contrast from formGroundProbe
export function formGroundFindings(X, N = SCREENS) {
  const F = [];
  if (!X) return F;
  const fix = (k) => screenMod.fixes[k];
  for (const f of X.forms || []) {
    if (!colouredGround(f.ground, X.page, N)) continue;
    F.push({ check: 'form-slab', sev: 'FAIL', id: 0, sel: f.sel, text: '', fix: fix('form-slab'),
      msg: `${f.sel} stands on ${hex(f.ground)} (${f.box}), a colour that is not the page's ground ${hex(X.page)}: a booking or close form stands on the page ground (r25 Osteria f12-13: the booking form on a flat olive slab, "dim fields, tiny button, half a screen of dead green")` });
  }
  const seen = new Set();
  for (const b of (X.blocks || []).slice(1)) {
    if (b.held || b.covered >= 0.7 || !colouredGround(b.ground, X.page, N) || seen.has(b.sel)) continue;
    seen.add(b.sel);
    if (1 - b.fill > N.emptyMax) F.push({ check: 'block-empty', sev: 'FAIL', id: 0, sel: b.sel, text: '', fix: fix('block-empty'),
      msg: `${b.sel} paints a block of ${hex(b.ground)} ${b.w} x ${b.h}px (${b.screens} screens) and its words, fields and pictures fill ${Math.round(b.fill * 100)}% of it (${Math.round(b.across * 100)}% of its width in the page's text column, ${Math.round(b.down * 100)}% of its height): ${Math.round((1 - b.fill) * 100)}% dead field; a coloured block only where its content fills it (a third of it empty at most; the gate FAILs past ${Math.round(N.emptyMax * 100)}%)` });
  }
  // (a field on the page's own ground is the kit's look, a light fill or a hairline; on any other ground, a slab, a panel,
  // a dark run, its edge and words hold as the kit's do: --field-line in system.css)
  for (const x of X.fields || []) {
    if (!x.ground || !x.fill || (Array.isArray(X.page) && labDist(x.ground, X.page) < N.pageDist)) continue;
    const edge = Math.max(ratio(x.fill, x.ground), x.border ? ratio(x.border, x.ground) : 0, x.border ? ratio(x.border, x.fill) : 0);
    const ink = x.ink ? ratio(x.ink, x.fill) : 99;
    const want = N.fieldEdge;
    const why = [edge < want ? `its edge reads ${edge.toFixed(2)}:1 on ${hex(x.ground)} (${x.filled ? 'fill ' + hex(x.fill) : 'no fill'}${x.border ? ', border ' + hex(x.border) : ', no border'}; ${want}:1 or more)` : '', ink < N.text ? `its ${x.button ? 'label' : 'words'} ${ink.toFixed(2)}:1 on ${hex(x.fill)} (${N.text}:1 or more)` : ''].filter(Boolean);
    if (why.length) F.push({ check: 'field-contrast', sev: 'FAIL', id: 0, sel: x.form + ' ' + x.sel, text: '', fix: fix('field-contrast'),
      msg: `the ${x.button ? 'button' : 'field'} ${x.sel} in ${x.form}: ${why.join('; ')}` });
  }
  // one finding per check and form at most for the fields (the first four named)
  const fc = F.filter((f) => f.check === 'field-contrast');
  if (fc.length > 3) { const keep = new Set(fc.slice(0, 3)); return F.filter((f) => f.check !== 'field-contrast' || keep.has(f)).map((f) => (f === fc[2] ? { ...f, msg: f.msg + ` (and ${fc.length - 3} more fields like it)` } : f)); }
  return F;
}

// hero-repeat (clean-11b item 7; r27 Osteria f2: the caption-bar hero's strip, the last of the hero to leave, stood
// alone at the top of the screen once its photograph had scrolled away and the header had tucked up, right over the
// held clock's bar, "the hero headline repeats as a sticky band over the timeline"). Runs in the page at 1440, motion
// on, walked an eighth of a screen a step from the top to a screen and a half, each step read at rest. The hero is
// main's first child; its headline its h1. A step FAILs when the headline is seen whole (every line on the screen, at
// 30% opacity or more, not covered) from half a screen of scroll on while the hero's picture shows under 15% of the
// screen (a hero with a picture of 40% of the first screen or more): the first screen's words outliving their picture
// as a band; or when its words are seen twice on one screen (a copy of the headline in a header or a sticky bar beside
// the hero's own). Returns the first step of each.
export async function heroRepeatWalk() {
  const H = innerHeight, W = innerWidth;
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 120)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const opacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  const lines = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); return [...rg.getClientRects()].filter((q) => q.width > 2 && q.height > 2); };
  const whole = (el) => {
    if (opacity(el) < 0.3) return null;
    const ls = lines(el); if (!ls.length) return null;
    if (!ls.every((q) => q.top >= -1 && q.bottom <= H + 1 && q.right > 0 && q.left < W)) return null;
    const q = ls[0], h = document.elementFromPoint(Math.min(W - 1, Math.max(0, (q.left + q.right) / 2)), Math.min(H - 1, Math.max(0, (q.top + q.bottom) / 2)));
    if (!h || !(h === el || el.contains(h) || h.contains(el))) return null;
    return { top: Math.round(Math.min(...ls.map((x) => x.top))), bottom: Math.round(Math.max(...ls.map((x) => x.bottom))) };
  };
  const hero = document.querySelector('main > :first-child');
  const h1 = hero && hero.querySelector('h1');
  if (!h1 || !norm(h1.textContent)) return { steps: [] };
  const words = norm(h1.textContent);
  // the hero's picture: what its photographs, films and canvases cover on the screen (their union, read on a grid)
  const media = [...hero.querySelectorAll('img, picture, video, canvas, [role="img"]')].filter((m) => !m.closest('[aria-hidden="true"]:not(img)') || m.matches('img'));
  const cover = () => {
    const G = 36, R = 24, grid = new Uint8Array(G * R);
    for (const m of media) {
      if (opacity(m) < 0.3) continue;
      const r = m.getBoundingClientRect(); if (r.width < 40 || r.height < 40) continue;
      const x0 = Math.max(0, Math.floor(r.left / W * G)), x1 = Math.min(G, Math.ceil(r.right / W * G)), y0 = Math.max(0, Math.floor(r.top / H * R)), y1 = Math.min(R, Math.ceil(r.bottom / H * R));
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) grid[y * G + x] = 1;
    }
    return grid.reduce((a, v) => a + v, 0) / (G * R);
  };
  // copies of the headline's words elsewhere on the page (a header, a sticky bar, a section of its own)
  const copies = [...document.querySelectorAll('body *')].filter((e) => e !== h1 && !hero.contains(e) && !e.closest('script, style, template, noscript, [aria-hidden="true"], .sr-only, .visually-hidden') && norm(e.textContent) === words && ![...e.children].some((c) => norm(c.textContent) === words));
  scrollTo(0, 0); await settle();
  const pictured = cover() >= 0.4;
  const max = Math.max(0, document.documentElement.scrollHeight - H), steps = [];
  let band = null, twice = null;
  for (let k = 0; k <= 12; k++) {
    const y = Math.min(max, Math.round(k * H / 8));
    scrollTo(0, y); await settle();
    const w = whole(h1);
    if (w) {
      const share = cover();
      if (!band && pictured && y >= H * 0.5 - 1 && share < 0.15) band = { at: Math.round((scrollY / H) * 100) / 100, top: w.top, bottom: w.bottom, share: Math.round(share * 100) / 100 };
      const other = copies.find((c) => whole(c));
      if (!twice && other) twice = { at: Math.round((scrollY / H) * 100) / 100, other: sel(other), where: other.closest('header, nav, footer, main > *') ? sel(other.closest('header, nav, footer, main > *')) : sel(other) };
    }
    steps.push({ at: Math.round((scrollY / H) * 100) / 100, whole: !!w });
    if (y >= max) break;
  }
  scrollTo(0, 0); await settle();
  return { hero: sel(hero), text: h1.textContent.replace(/\s+/g, ' ').trim().slice(0, 60), pictured, band, twice, steps };
}
export function heroRepeatFindings(X) {
  const F = [];
  if (!X) return F;
  if (X.band) F.push({ check: 'hero-repeat', sev: 'FAIL', id: 0, sel: X.hero + ' h1', text: X.text, fix: screenMod.fixes['hero-repeat'],
    msg: `the hero's headline "${X.text}" stands whole at ${X.band.top} to ${X.band.bottom}px at ${X.band.at} screens of scroll while its picture shows on ${Math.round(X.band.share * 100)}% of the screen: the first screen's words left as a band once their picture has gone (r27 Osteria f2: the caption strip over the held clock, "the hero headline repeats as a sticky band")` });
  if (X.twice) F.push({ check: 'hero-repeat', sev: 'FAIL', id: 0, sel: X.hero + ' h1, ' + X.twice.other, text: X.text, fix: screenMod.fixes['hero-repeat'],
    msg: `the hero's headline "${X.text}" is seen twice on one screen at ${X.twice.at} screens of scroll (in the hero and in ${X.twice.where}): a headline is said once` });
  return F;
}

// edge-scrap (clean-11b item 9; r27 Osteria f7 and f9: the menu split's photograph entering at the screen's foot and
// leaving under the nav with its words not yet come or already gone, the other half of the screen dark and empty;
// f11 the room's photograph cut in half under the nav over a void; Tracewell f2: the hero window's foot under the nav
// beside an empty half; Kalkhof f10: the orchard's last strip, "photo scraps at section edges", "open on slivers of the
// last panel over voids"). Runs in the page at 1440, motion on, walked an eighth of a screen a step from half a screen
// down, each step read at rest. A scrap is a picture or a window (img, picture, video, canvas, [data-ui]; 200 x 120 or
// more) cut by the screen's top (under the nav) or its foot, of which a strip of 24px or more shows, at most 45% of its
// height and 45% of the screen's, while its own section (the child of main that holds it) shows no line of words on
// the screen and the band beside it and the 120px past its cut edge hold no words of any section: a piece of a
// section whose words have gone, or not come, standing over a void (the hero's own picture leaving is hero-repeat's).
// Returns the first step of each scrap.
export async function edgeScrapWalk(step = 0.125) {
  const H = innerHeight, W = innerWidth, MIN = 24, BAND = 120;
  const NAV = 'body > header, header.nav, [role="banner"], body > nav, .nav';
  const SKIP = '[aria-hidden="true"]:not([data-ui]), .sr-only, .visually-hidden, script, style, noscript, template, title';
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 90)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const opacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  const clipped = (el, r) => {
    let L = r.left, T = r.top, R = r.right, B = r.bottom;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (c.overflowX === 'visible' && c.overflowY === 'visible') continue;
      const q = a.getBoundingClientRect();
      if (c.overflowX !== 'visible') { L = Math.max(L, q.left); R = Math.min(R, q.right); }
      if (c.overflowY !== 'visible') { T = Math.max(T, q.top); B = Math.min(B, q.bottom); }
    }
    return { left: L, top: T, right: R, bottom: B };
  };
  const navBottom = () => {
    let top = 0;
    for (const b of document.querySelectorAll(NAV)) { const c = getComputedStyle(b), r = b.getBoundingClientRect(); if ((c.position === 'fixed' || c.position === 'sticky') && r.top <= 1 && r.bottom > 0 && r.bottom < H * 0.3 && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.1) top = Math.max(top, r.bottom); }
    return top;
  };
  const seenAt = (el, x, y) => { const h = document.elementFromPoint(Math.min(W - 1, Math.max(0, x)), Math.min(H - 1, Math.max(0, y))); return !!h && (h === el || el.contains(h) || h.contains(el)); };
  const units = [...document.querySelectorAll('main > *')].filter((u) => !u.matches('script, style, template, link, meta') && u.getBoundingClientRect().height > 2);
  // (the hero leaving is hero-repeat's: its words go with its picture)
  const hero = units[0] || null;
  // the lines of words on the screen (under the nav, half of the line or more, at 30% opacity, seen), with their unit
  const wordLines = (top) => {
    const out = [];
    for (const u of units) {
      const ur = u.getBoundingClientRect(); if (ur.bottom <= top || ur.top >= H) continue;
      const tw = document.createTreeWalker(u, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) {
        if (!/[\p{L}\p{N}]{2}/u.test(n.nodeValue)) continue;
        const el = n.parentElement; if (!el || el.closest(SKIP) || el.closest('[data-ui]')) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        for (const q of rg.getClientRects()) {
          if (q.width < 4 || q.height < 4) continue;
          const c = clipped(el, q), lo = Math.max(c.top, top), hi = Math.min(c.bottom, H);
          if (hi - lo < q.height * 0.5 || c.right <= 0 || c.left >= W || opacity(el) < 0.3) continue;
          if (!seenAt(el, (Math.max(c.left, 0) + Math.min(c.right, W)) / 2, (lo + hi) / 2)) continue;
          out.push({ u, left: c.left, right: c.right, top: lo, bottom: hi });
        }
      }
    }
    return out;
  };
  const media = [...document.querySelectorAll('main img, main picture, main video, main canvas, main [data-ui]')].filter((m) => !(m.matches('img') && m.parentElement && m.parentElement.matches('picture')) && !m.closest(NAV) && !(m.parentElement && m.parentElement.closest('[data-ui]')));
  const max = Math.max(0, document.documentElement.scrollHeight - H), found = new Map();
  for (let k = Math.round(0.5 / step); k < 400; k++) {
    const y = Math.min(max, Math.round(k * H * step));
    scrollTo(0, y); await settle();
    const top = navBottom(), words = wordLines(top);
    for (const m of media) {
      const r = m.getBoundingClientRect(); if (r.width < 200 || r.height < 120 || opacity(m) < 0.3) continue;
      const c = clipped(m, r), L = Math.max(c.left, 0), R = Math.min(c.right, W), T = Math.max(c.top, top), B = Math.min(c.bottom, H);
      if (R - L < 120 || B - T < MIN) continue;
      const side = c.top < top - 2 ? 'top' : c.bottom > H + 2 ? 'foot' : '';
      if (!side) continue;
      const strip = B - T;
      if (strip > r.height * 0.45 || strip > H * 0.45) continue;
      if (!seenAt(m, (L + R) / 2, (T + B) / 2)) continue;
      const unit = units.find((u) => u.contains(m)); if (!unit || unit === hero) continue;
      // its own section's words on the screen: none; beside it and past its cut edge: none of any section's
      if (words.some((w) => w.u === unit)) continue;
      const zT = side === 'top' ? T : Math.max(top, T - BAND), zB = side === 'top' ? Math.min(H, B + BAND) : B;
      if (words.some((w) => w.bottom > zT && w.top < zB)) continue;
      const key = sel(unit) + ' ' + sel(m) + ' ' + side;
      if (!found.has(key)) found.set(key, { unit: sel(unit), sel: sel(m), side, at: Math.round((scrollY / H) * 100) / 100, strip: Math.round(strip), of: Math.round(r.height), across: Math.round((R - L) / W * 100) / 100 });
    }
    if (y >= max) break;
  }
  scrollTo(0, 0); await settle();
  return { step, scraps: [...found.values()] };
}
export function edgeScrapFindings(X) {
  return ((X && X.scraps) || []).slice(0, 3).map((s) => ({ check: 'edge-scrap', sev: 'WARN', id: 0, sel: s.unit + ' ' + s.sel, text: '', fix: screenMod.fixes['edge-scrap'],
    msg: `at ${s.at} screens of scroll ${s.unit}'s ${s.sel} shows only a strip of ${s.strip}px of its ${s.of} at the screen's ${s.side === 'top' ? 'top, under the nav' : 'foot'} (${Math.round(s.across * 100)}% of the width), with none of its section's words on the screen and nothing beside it: a scrap of a picture over a void (r27 Osteria f7, f9 and f11, Tracewell f2, Kalkhof f10: "photo scraps at section edges")` }));
}

// nav-cut (clean-11b item 8; r27 Nordlicht f8-9: "One price" and "34 years" cut under the nav as the page switched
// from black to white, the toned bar staying black over the white sections; Kalkhof f7: "Rooms from 120 € a night"
// under the nav the step after the race let go). Runs in the page at 1440, motion on, walked a quarter screen a step
// from the top, each step read at rest. A hand-over is a step where a held stage (a sticky or fixed holder stuck at its
// top, half a screen tall or more) was held at the step before and is no more, or where the ground under the nav (the
// section there's own, else the page's) changes; the three steps after it are read. A step FAILs when a heading of
// main outside any held stage (an h1 to h3, a statement, a [role="heading"], 28px or more), at 30% opacity or more,
// runs across the nav's foot: 8px or more of it under the nav and 8px or more below it. Returns the first of each.
export async function navCutWalk(step = 0.25) {
  const H = innerHeight;
  const NAV = 'body > header, header.nav, [role="banner"], body > nav, .nav';
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 90)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const opacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  const nav = () => { for (const b of document.querySelectorAll(NAV)) { const c = getComputedStyle(b), r = b.getBoundingClientRect(); if ((c.position === 'fixed' || c.position === 'sticky') && r.top <= 1 && r.bottom > 0 && r.bottom < H * 0.3 && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.1) return { el: b, bottom: r.bottom }; } return null; };
  const holders = [...document.querySelectorAll('main *')].filter((a) => { const p = getComputedStyle(a).position; return (p === 'sticky' || p === 'fixed') && a.getBoundingClientRect().height >= H * 0.5; }).map((a) => ({ a, fixed: getComputedStyle(a).position === 'fixed', top: parseFloat(getComputedStyle(a).top) || 0 }));
  const held = () => holders.some((h) => { const r = h.a.getBoundingClientRect(); return h.fixed ? r.bottom > 0 && r.top < H : Math.abs(r.top - h.top) <= 2 && r.bottom >= H * 0.5; });
  const groundAt = (y) => {
    const n = nav(); const under = document.elementsFromPoint(Math.round(innerWidth / 2), Math.min(H - 1, Math.round(y))).find((e) => !(n && n.el.contains(e)));
    for (let a = under; a; a = a.parentElement) { const c = getComputedStyle(a).backgroundColor; const m = /rgba?\(([^)]+)\)/.exec(c); if (m) { const v = m[1].split(/[ ,/]+/).map(Number); if ((v[3] ?? 1) > 0.9) return v.slice(0, 3).join(','); } }
    return '';
  };
  const heads = [...document.querySelectorAll('main h1, main h2, main h3, main .h-statement, main .h-display, main [role="heading"]')].filter((h) => !holders.some((x) => x.a.contains(h)) && !h.closest('[aria-hidden="true"], .sr-only, .visually-hidden') && (parseFloat(getComputedStyle(h).fontSize) || 0) >= 28);
  const max = Math.max(0, document.documentElement.scrollHeight - H), found = new Map();
  let wasHeld = false, ground = null, left = 0, why = '';
  for (let k = 0; k < 400; k++) {
    const y = Math.min(max, Math.round(k * H * step));
    scrollTo(0, y); await settle();
    const n = nav(), isHeld = held(), g = n ? groundAt(n.bottom + 4) : '';
    if (wasHeld && !isHeld) { left = 4; why = 'a held stage let go'; }
    else if (ground !== null && g && g !== ground && k > 1) { left = 4; why = 'the ground switched under the nav'; }
    wasHeld = isHeld; if (g) ground = g;
    if (left > 0 && n) {
      for (const h of heads) {
        if (opacity(h) < 0.3) continue;
        const r = h.getBoundingClientRect(); if (r.width < 8) continue;
        if (r.top < n.bottom - 8 && r.bottom > n.bottom + 8) {
          const text = (h.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50);
          if (!found.has(text)) found.set(text, { text, sel: sel(h), at: Math.round((scrollY / H) * 100) / 100, under: Math.round(n.bottom - r.top), of: Math.round(r.height), why });
        }
      }
    }
    left = Math.max(0, left - 1);
    if (y >= max) break;
  }
  scrollTo(0, 0); await settle();
  return { step, cuts: [...found.values()] };
}
export function navCutFindings(X) {
  return ((X && X.cuts) || []).slice(0, 3).map((c) => ({ check: 'nav-cut', sev: 'WARN', id: 0, sel: c.sel, text: c.text, fix: screenMod.fixes['nav-cut'],
    msg: `"${c.text}" rests ${c.under}px of its ${c.of} under the nav at ${c.at} screens of scroll, a step after ${c.why}: a heading cut by the nav at the hand-over (r27 Nordlicht f8-9 "One price", "34 years"; Kalkhof f7)` }));
}

// ---------------------------------------------------------------- the block consistency.mjs runs
export const screenMod = {
  id: 'screens', phase: 'pass', quick: true,
  checks: [
    { id: 'form-slab', sev: 'FAIL', what: 'a form of two fields or more standing on a coloured ground (OKLCH chroma .06 or more) that is not the page\'s own; a booking or close form stands on the page ground' },
    { id: 'block-empty', sev: 'FAIL', what: 'a section after the hero (or a box in it 40% of the screen wide and 60% tall) on a coloured ground that is not the page’s own, its words, fields and pictures filling under 43% of it by the box they span (its width in the page’s text column)' },
    { id: 'fragment-screen', sev: 'FAIL', what: 'at 1440, motion on, walked a quarter screen a step from half a screen down: a resting step that shows two sections or more, every one cut by the screen’s top or foot, with no heading whole on it (an h1 to h4 or a line of 28px or more) and no picture whole' },
    { id: 'toggle-pair', sev: 'FAIL', what: 'a toggle between photographs (two to four buttons over a box of two photographs or more) that shows two of them at once, each a tenth of the box or more, or the one it shows dimmed (opacity under .95, brightness under .9), at rest or with any of its buttons pressed' },
    { id: 'twin-action', sev: 'WARN', what: 'two buttons or button-like links that do one thing (the same address or the same words) on one screen at rest, walked half a screen a step at 1440 from the top (the kit’s header steps its button aside while the hero’s is on the screen)' },
    { id: 'nav-blank', sev: 'FAIL', what: 'a control of the header (a button or link with a fill of its own) whose icon or label reads under 2:1 on that fill at a resting step, walked half a screen a step at 1440' },
    { id: 'label-reach', sev: 'FAIL', what: 'a parts-named view (three or more short labels laid over or beside one picture) whose label stands more than 72px from the object it names (read from the picture’s pixels) with no leader line to it' },
    { id: 'heading-slide', sev: 'WARN', what: 'a heading seen whole at two resting steps in a row (half a screen a step at 1440, motion on) whose first line slid 48px or more across the screen while staying at its height: the same words read as a second heading' },
    { id: 'field-contrast', sev: 'FAIL', what: 'on a ground other than the page’s own, a form field or its submit button whose edge reads under 2:1 on that ground, or its words or label under 4.5:1 on its fill' },
    { id: 'nav-cut', sev: 'WARN', what: 'walked a quarter screen a step at 1440, motion on: in the three steps after a held stage lets go or the ground under the nav switches, a heading of main (28px or more) running across the nav’s foot, 8px or more on each side' },
    { id: 'edge-scrap', sev: 'WARN', what: 'walked an eighth of a screen a step from half a screen down at 1440, motion on: a picture or a window after the hero cut by the screen’s top or foot showing a strip of 24px to 45% of its height (and of the screen), with none of its section’s words on the screen and no words beside it or 120px past its cut edge' },
    { id: 'hero-repeat', sev: 'FAIL', what: 'walked an eighth of a screen a step to a screen and a half at 1440, motion on: the hero’s headline seen whole from half a screen of scroll on while the hero’s picture shows under 15% of the screen (a band of the first screen’s words outliving their picture), or its words seen twice on one screen' },
  ],
  fixes: {
    'form-slab': 'set the form on the page ground (data-ground="--p-bg"), as the plan deals it: the brand colour as a ground goes to a scene whose content fills it (a picture beside the words, the object large), never under a form (references/scene.md, Grounds)',
    'block-empty': 'give the block content that fills it (a picture beside the words in the grid, the object large, a row of three cells) and trim its padding, or set the section on the page ground: a coloured block is never a field of dead colour around a few lines',
    'fragment-screen': 'give every resting screen one whole thing to hold: the next section’s heading comes in as the last one’s content leaves (its words level with its picture’s top, never under it; less padding between the two), a held stage’s first beat’s words come in with its stage, a stub of a card or a picture left under the nav is cut or the section shortened (references/motion.md, Words on every screen)',
    'toggle-pair': 'show one photograph at a time at full strength: the other waits at opacity 0 in the same frame and crosses in on the toggle (300 to 600ms), never two side by side or one dimmed under the other (references/compose.md, season-pair)',
    'twin-action': 'show an action once a screen: the kit’s header steps its button aside while the same action is on the screen in main (system.js, data-twin-on); a header of your own does the same, or the hero’s second copy goes (references/system.md, Nav)',
    'nav-blank': 'fill a header control from the bar’s own ground and ink (a tint of its ink over the bar, color-mix(in oklab, currentColor 10%, transparent), or none), never from a --surface the section under it may not set; the kit’s parts do, and system.js gives the header a surface of its own ground (assets/parts/nav-action-stays.html)',
    'label-reach': 'set each label on its part or beside it, within 72px of the object, or draw a leader from the label to the part (a 1px line ending in a dot on the part: assets/craft pairs/callout.html); never a column of names far from the picture (references/compose.md, parts named)',
    'heading-slide': 'keep a heading in one place: a statement that becomes a picture’s heading stays where it stands while the picture opens behind it (the thumbnail scene does so by default; its settle "left" option slides it), never centred, then flush left, then cut under the nav',
    'field-contrast': 'keep the kit\'s field and button on every ground: the field\'s border var(--field-line) and its words in the ground\'s ink (system.css), the button the ground\'s own pair (filled in the ink, its label in the ground); a field filled with the ground\'s own colour keeps a border that reads 2:1',
    'nav-cut': 'land the hand-over on a whole heading: the section after a held stage or a ground switch starts its heading level with its content\'s top, close under its own top (less padding over it, a picture beside it, never a tall picture over it), so the steps after the release show it whole or not yet; a toned bar takes the page\'s ground past the hero (system.js headerGround, .nav--tone[data-on="page"])',
    'edge-scrap': 'keep a picture’s words beside it while it comes and goes: the kit’s split scene sets its words level with the picture’s top and carries them beside it under the nav to its foot (assets/scene/scene.css); a section that ends on a picture ends on its foot, with the next section’s words close under it; a held stage’s last state leaves with its words (references/motion.md, Words on every screen)',
    'hero-repeat': 'let the hero\'s words leave with its picture: the kit\'s caption-bar strip fades out while the hero\'s middle third leaves (assets/layout/heroes-a.css, caption-leave); a strip or a headline of your own under the picture does the same, or stands on the picture; never a copy of the headline in a header or a sticky bar',
  },
  summary: [
    '  screens    form-slab (a form on a coloured ground that is not the page\'s), block-empty (a coloured block whose content',
    '             fills under 43% of it), field-contrast (a field or its button under 2:1 off the page ground), fragment-screen (a',
    '             resting step of cut pieces with no heading or picture whole), toggle-pair (two photographs of a toggle at once), each FAIL;',
    '             twin-action (one action twice on one screen at rest, WARN), nav-blank (a header control blank on its fill, FAIL),',
    '             label-reach (a part’s label far from its part with no leader, FAIL), heading-slide (a heading that slides',
    '             across between two resting steps, WARN)',
  ].join('\n'),
  flags: [],
  when: (ctx) => ctx.first && ctx.width >= 1200,
  async run(ctx) {
    const F = [];
    const live = await ctx.openTab({ width: ctx.width, height: ctx.height, mobile: false });
    try {
      // the page as a visitor sees it, its motion running (the kit's motion keeps still for a headless browser)
      const ua = ctx.cdp ? String((await ctx.cdp.send('Browser.getVersion', {}).catch(() => null))?.userAgent || '').replace(/HeadlessChrome/g, 'Chrome') : '';
      if (ua && live.send) await live.send('Emulation.setUserAgentOverride', { userAgent: ua }).catch(() => {});
      await live.goto(ctx.url);
      await ctx.safe('screens settle', async () => { if (ctx.waitReady) await ctx.waitReady(live); await live.eval('(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch {} document.documentElement.style.scrollBehavior = "auto"; await new Promise((r) => setTimeout(r, 1200)); return 1; })()', 30000); });
      const FG = await ctx.safe('form-slab', () => live.eval('(' + formGroundProbe.toString() + ')(' + JSON.stringify(SCREENS) + ')', 240000));
      if (FG) F.push(...formGroundFindings(FG));
      // fragment-screen and toggle-pair (clean-9c item 3): a hand-over of cut pieces, a toggle that shows two photographs
      const FW = await ctx.safe('fragment-screen', () => live.eval('(' + fragmentWalk.toString() + ')(' + SCREENS.step + ')', 300000));
      if (FW) F.push(...fragmentFindings(FW));
      const TP = await ctx.safe('toggle-pair', () => live.eval('(' + togglePairProbe.toString() + ')()', 120000));
      if (TP) F.push(...togglePairFindings(TP));
      // nav-blank (clean-9c item 6): a header control whose icon or label vanishes on its own fill
      const NB = await ctx.safe('nav-blank', () => live.eval('(' + navBlankWalk.toString() + ')()', 240000));
      if (NB) F.push(...navBlankFindings(NB));
      // label-reach (clean-9c item 7): a parts-named view whose labels stand far from their parts with no leader
      const LR = await ctx.safe('label-reach', () => live.eval('(' + labelReachProbe.toString() + ')(' + SCREENS.reach + ')', 120000));
      if (LR) F.push(...labelReachFindings(LR));
      // heading-slide (clean-9c item 8): a heading that slides sideways from one resting step to the next
      const HS = await ctx.safe('heading-slide', () => live.eval('(' + headingSlideWalk.toString() + ')()', 240000));
      if (HS) F.push(...headingSlideFindings(HS));
      // twin-action (clean-9c item 5): one action twice on one screen at rest
      const TW = await ctx.safe('twin-action', () => live.eval('(' + twinWalk.toString() + ')()', 240000));
      if (TW) F.push(...twinFindings(TW));
      // nav-cut (clean-11b item 8): a heading under the nav right after a held stage lets go or the ground switches
      const NC = await ctx.safe('nav-cut', () => live.eval('(' + navCutWalk.toString() + ')()', 300000));
      if (NC) F.push(...navCutFindings(NC));
      // edge-scrap (clean-11b item 9): a strip of a picture at a screen edge with its words gone, over a void
      const ES = await ctx.safe('edge-scrap', () => live.eval('(' + edgeScrapWalk.toString() + ')()', 300000));
      if (ES) F.push(...edgeScrapFindings(ES));
      // hero-repeat (clean-11b item 7): the hero's headline left as a band once its picture has gone, or said twice
      const HR = await ctx.safe('hero-repeat', () => live.eval('(' + heroRepeatWalk.toString() + ')()', 120000));
      if (HR) F.push(...heroRepeatFindings(HR));
    } finally { await live.close(); }
    return F;
  },
};

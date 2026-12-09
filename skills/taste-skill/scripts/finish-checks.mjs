// finish-checks.mjs: the owner's 6 Dec rules for lines, icons and product mockups, measured in a real browser at 1440
// (references/gate.md, "The owner's rules"; references/mockups.md). No browser of its own and no
// packages: consistency.mjs registers the block below in its MODULES list and runs it in a tab it opens itself (phase
// 'pass', at the first width when that is a desktop width).
//
//   finish   hairline-heavy (FAIL: rows ruled by 1px lines in more than 2 sections, or more than 7 visible 1px lines on
//            one 1440x900 screen (8 or more); a line is a single border side, an hr or a 1-2px tall or wide filled box, 48px long or
//            more, visibly apart from its ground; a box drawn on all four sides is a frame, not a rule; lines inside a
//            product view, a form control, an inline link or a table of four columns or more are not counted; a fixed
//            header's line is on every screen),
//            icon-rainbow (FAIL: a section or a product view whose small icons (inline svgs and mask icons 10-48px, and
//            the tile behind one) carry 3 hues or more; logos are excepted: an img, or anything inside [data-logo], .logo,
//            .brand, [data-mark], .mark),
//            mockup-glow (FAIL: a coloured box-shadow or drop-shadow with a blur of 24px or more, or a coloured radial glow
//            on, in or behind a product view, a device or a card),
//            device-satellites (FAIL: a card (a filled, shadowed or bordered box 60x32 or more) that overlaps a device frame or
//            hugs it within 32px, outside it),
//            device-bezel (FAIL: a phone frame whose screen sits more than 8px and 2.5% of its width inside the frame),
//            diagram-dense (FAIL: a chart or scale (named so, or mostly figures) with more than 12 labels, or 3 labels or
//            more under 12px, 11px inside a product view; a drawing (an object, a plan) is no chart, and one inside a
//            product view is the product's own), mockup-words (FAIL: a phone screen over 70 words, a product window over 150; real screens hold about 45
//            and 110),
//            hero-empty-column (FAIL: a split hero at 1440 whose text column stands more than 160px blank above or below its
//            words beside its picture; 200px a side when the stack is centred, its two blanks within 48px of each other),
//            words-beside-picture (WARN at 2, FAIL at 3 or more: the sections after the hero whose composition is the
//            model's favourite, the words on one side and one picture or object (a photograph, a product window, a device,
//            a drawing, a card that holds one) on the other, measured at 1440 whatever the section is: dealt, swapped in or
//            own),
//            swap-to-split (FAIL: a swap in .taste-skill/copy.md, "Pattern: <dealt> -> <other>", whose dealt pattern is
//            no words-beside-picture split while the section built as <other> measures as one; the notes and plan.json are
//            read beside the page file)
// --no-finish skips the block.
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { readSwaps } from './lib/pattern-check.mjs';

// the numbers, calibrated on the round 10 pages and the kit (research/dec06/out/fix-17.md)
export const FINISH = { lineMin: 48, lineMax: 2, screenLines: 7, ruledSections: 2, ruledRows: 3, iconMin: 10, iconMax: 48, hues: 3, glowBlur: 24, glowReach: 16,
  hug: 32, cardMinW: 60, cardMinH: 32, bezelPx: 8, bezelShare: 0.025, labels: 12, labelPx: 12, phoneWords: 70, windowWords: 150, smallLabels: 3, emptyColumn: 160, centred: 48, emptyCentred: 200,
  besideWarn: 2, besideFail: 3, besideMinW: 200, besideMinH: 160, besideMinArea: 60000, besideColumn: 0.66, besideText: 0.62, besideOverlap: 0.4 };

// a dealt pattern or kit section of the words-beside-picture family, read from its id (the dealt one is not built, so
// its id is what there is): text, copy or words on one side and a picture, media, window, device, card or form on the
// other, "beside", "side by side", or a split of text and media (swap-to-split)
const SPLIT_ID = /\b(?:text|copy|words|info|heading|title|intro|steps?|quote|list)-(?:left|right)\b.*\b(?:media|photo|picture|image|video|window|device|app|card|form|map|object)\b|\b(?:media|photo|picture|image|video|window|device|app|card|form|map|object)s?-(?:left|right)\b|\bbeside\b|\bside-by-side\b|\bsplit-(?:text|copy|media|photo|line)\b|\b(?:text|copy)-(?:left|right)-(?:media|photo|picture|image|window|device|card|form)/;
export const splitFamily = (id) => SPLIT_ID.test(String(id || '').toLowerCase());

// ---------------------------------------------------------------- the in-page library (serialised: nothing from module scope)
export function finishLib(N) {
  if (window.__fl) return 1;
  const MOCK = '[data-ui], .ui, [class^="ui-"], [class*=" ui-"], .app-frame, [data-app], [data-window], .window, [data-product], [data-m-loop], [data-ui-loop], .device, [data-device], .d-win, .d-card, .phone, [class*="phone-"], [class*="-phone"]';
  const SECTION = 'main > section, main > [role="region"], main > article, main > .section, main > [data-ar-track]:not(section):not(article) > section';
  const LOGO = '[data-logo], .logo, [class*="logo"], .brand, [class*="brand"], [data-mark], .mark, .nav__logo, .footer__mark, img, picture';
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
  const sections = () => {
    let s = [...document.querySelectorAll(SECTION)];
    if (!s.length) s = [...document.querySelectorAll('main section')].filter((x) => !x.parentElement.closest('main section'));
    return s.filter((x) => shown(x) && !x.matches('footer, nav'));
  };
  const heroOf = () => { const s = sections(); const h = document.querySelector('main .hero, main [class*="hero"]'); return h && s.includes(h.closest(SECTION)) ? h.closest(SECTION) : s[0] || null; };
  const nameOf = (s) => { const h = s.querySelector('h1, h2'); const t = h ? h.innerText.trim().replace(/\s+/g, ' ').slice(0, 48) : ''; return (s.id ? '#' + s.id : sel(s)) + (t ? ' "' + t + '"' : ''); };
  // any CSS colour as [r, g, b, a] (a 0..1) through a 1x1 canvas
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true }), cache = new Map();
  const col = (s) => {
    if (!s || s === 'none' || s === 'transparent' || /^url\(/i.test(s)) return null;
    if (cache.has(s)) return cache.get(s);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    // getImageData premultiplies: read the alpha from the string where it is given
    let a = d[3] / 255; const m = String(s).match(/^rgba?\(\s*[\d.]+[,\s]+[\d.]+[,\s]+[\d.]+\s*[,/]\s*([\d.]+%?)\s*\)$/); if (m) a = m[1].endsWith('%') ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
    const v = a > 0 && d[3] > 0 ? [d[0], d[1], d[2], a] : (a > 0 ? parseRgb(s, a) : [0, 0, 0, 0]);
    cache.set(s, v); return v;
  };
  const parseRgb = (s, a) => { const m = String(s).match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/); return m ? [+m[1], +m[2], +m[3], a] : [0, 0, 0, a]; };
  const hsl = ([r, g, b]) => {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (d < 1e-6) return { h: 0, s: 0, l };
    const s = d / (1 - Math.abs(2 * l - 1));
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    return { h, s, l };
  };
  // a colour with a hue of its own: saturated, neither near black nor near white, and not faint
  const chroma = (c, minA = 0.3) => { if (!c || c[3] < minA) return null; const x = hsl(c); return x.s >= 0.28 && x.l >= 0.14 && x.l <= 0.9 ? x : null; };
  // the ground an element stands on: the first opaque-ish background up its ancestors
  const groundOf = (e) => {
    for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const c = col(getComputedStyle(x).backgroundColor); if (c && c[3] >= 0.5) return c; }
    return col(getComputedStyle(document.body).backgroundColor) || [255, 255, 255, 1];
  };
  const over = (c, g) => [0, 1, 2].map((i) => c[i] * c[3] + g[i] * (1 - c[3]));
  const visibleOn = (c, g) => { if (!c || c[3] < 0.04) return false; const m = over(c, g); return Math.max(...[0, 1, 2].map((i) => Math.abs(m[i] - g[i]))) >= 8; };
  const fixedUp = (e) => { for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const p = getComputedStyle(x).position; if (p === 'fixed') return true; if (p === 'sticky' && x.matches('header, nav, .nav, [class*="nav"]')) return true; } return false; };

  // ------------------------------------------------ hairlines
  function lines() {
    const L = [];
    const all = document.body.querySelectorAll('*');
    for (const e of all) {
      if (e.closest('svg, script, style, template, head, input, select, textarea, button, option, [hidden]')) continue;
      if (!shown(e)) continue;
      const cs = getComputedStyle(e);
      if (cs.display === 'inline' || cs.display === 'contents') continue;   // an underlined link, a span
      const r = e.getBoundingClientRect(), fixed = fixedUp(e), y0 = fixed ? 0 : scrollY, x0 = scrollX;
      // a table of four columns or more keeps its rules: they carry the reading across (references/system.md, Tables)
      const tb = e.closest('table');
      if (tb && Math.max(0, ...[...tb.rows].slice(0, 6).map((r) => r.cells.length)) >= 4) continue;
      const inMock = !!e.closest(MOCK);
      const g = groundOf(e.parentElement || e);
      const sides = ['Top', 'Right', 'Bottom', 'Left'].map((k) => {
        const w = parseFloat(cs['border' + k + 'Width']) || 0, st = cs['border' + k + 'Style'], c = col(cs['border' + k + 'Color']);
        // (a dotted border is a leader drawn as dots, the price list's name-to-price line: no hairline)
        return w > 0 && w <= N.lineMax && st !== 'none' && st !== 'hidden' && st !== 'dotted' && visibleOn(c, g) ? w : 0;
      });
      const n = sides.filter(Boolean).length;
      const push = (o) => L.push({ ...o, el: e, sel: sel(e), fixed, inMock, sec: e.closest(SECTION) });
      if (n && n < 4 && !(n === 3)) {
        if (sides[0] && r.width >= N.lineMin) push({ h: true, a: r.left + x0, b: r.right + x0, at: r.top + y0 });
        if (sides[2] && r.width >= N.lineMin) push({ h: true, a: r.left + x0, b: r.right + x0, at: r.bottom + y0 });
        if (sides[1] && r.height >= N.lineMin) push({ h: false, a: r.top + y0, b: r.bottom + y0, at: r.right + x0 });
        if (sides[3] && r.height >= N.lineMin) push({ h: false, a: r.top + y0, b: r.bottom + y0, at: r.left + x0 });
      }
      // a filled box 1-2px thin: an hr, a rule drawn as a div
      const bg = col(cs.backgroundColor);
      if (bg && visibleOn(bg, g) && !e.children.length) {
        if (r.height <= N.lineMax && r.height > 0 && r.width >= N.lineMin) push({ h: true, a: r.left + x0, b: r.right + x0, at: r.top + y0 });
        else if (r.width <= N.lineMax && r.width > 0 && r.height >= N.lineMin) push({ h: false, a: r.top + y0, b: r.bottom + y0, at: r.left + x0 });
      }
    }
    // one line where cells or neighbours draw it together (a table row's cells, two touching borders)
    const out = [];
    for (const l of L.sort((p, q) => p.at - q.at || p.a - q.a)) {
      const m = out.find((o) => o.h === l.h && o.fixed === l.fixed && Math.abs(o.at - l.at) <= 2 && l.a <= o.b + 3 && l.b >= o.a - 3);
      if (m) { m.a = Math.min(m.a, l.a); m.b = Math.max(m.b, l.b); m.n++; if (!l.inMock) m.inMock = false; } else out.push({ ...l, n: 1 });
    }
    return out;
  }
  function hairlines() {
    const all = lines(), page = all.filter((l) => !l.inMock), H = document.documentElement.scrollHeight, vh = innerHeight;
    // the screen with the most lines: every 100px down the page
    let worst = { n: 0, y: 0, list: [] };
    for (let y = 0; y <= Math.max(0, H - vh); y += 100) {
      const list = page.filter((l) => l.fixed ? true : (l.h ? l.at >= y && l.at <= y + vh : l.b >= y && l.a <= y + vh));
      if (list.length > worst.n) worst = { n: list.length, y, list };
    }
    // rows ruled: three or more horizontal lines of one length, one above the other, in one section
    const ruled = [];
    for (const s of sections()) {
      const hs = page.filter((l) => l.h && l.sec === s && !l.fixed);
      const groups = [];
      for (const l of hs) { const g = groups.find((x) => Math.abs(x.a - l.a) <= 6 && Math.abs(x.b - l.b) <= 6); if (g) g.list.push(l); else groups.push({ a: l.a, b: l.b, list: [l] }); }
      const rows = groups.filter((g) => g.list.length >= N.ruledRows).sort((p, q) => q.list.length - p.list.length);
      if (rows.length) ruled.push({ sel: nameOf(s), rows: rows.reduce((a, g) => a + g.list.length, 0), what: rows.slice(0, 2).map((g) => g.list[0].sel) });
    }
    const name = (l) => l.sel + (l.fixed ? ' (fixed)' : '');
    const kinds = new Map(); for (const l of worst.list) kinds.set(name(l), (kinds.get(name(l)) || 0) + 1);
    return { screen: { n: worst.n, y: worst.y, kinds: [...kinds].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => (n > 1 ? n + 'x ' : '') + k) }, ruled, total: page.length, mock: all.length - page.length, nav: page.filter((l) => l.fixed && l.h).map((l) => l.sel) };
  }

  // ------------------------------------------------ icons
  function icons() {
    const cands = [];
    for (const e of document.querySelectorAll('main svg, main [class*="icon"], main i, main span')) {
      if (e.localName === 'svg' ? e.parentElement.closest('svg') : e.closest('svg')) continue;
      if (!shown(e)) continue;
      const r = e.getBoundingClientRect();
      if (r.width < N.iconMin || r.height < N.iconMin || r.width > N.iconMax || r.height > N.iconMax) continue;
      if (e.closest(LOGO)) continue;
      const cs = getComputedStyle(e), hues = [];
      if (e.localName === 'svg') {
        if (e.querySelector('text, image, foreignObject')) continue;   // a tiny chart or picture, no icon
        const parts = [...e.querySelectorAll('path, circle, ellipse, rect, line, polyline, polygon, use')].slice(0, 40);
        if (!parts.length) continue;
        for (const p of parts) {
          const pc = getComputedStyle(p);
          if (pc.fill !== 'none' && parseFloat(pc.fillOpacity) > 0.2) { const c = chroma(col(pc.fill)); if (c) hues.push(c.h); }
          if (pc.stroke !== 'none' && parseFloat(pc.strokeWidth) > 0 && parseFloat(pc.strokeOpacity) > 0.2) { const c = chroma(col(pc.stroke)); if (c) hues.push(c.h); }
        }
      } else {
        const mask = cs.webkitMaskImage || cs.maskImage;
        if (!mask || mask === 'none') continue;
        const c = chroma(col(cs.backgroundColor)); if (c) hues.push(c.h);
      }
      // the tile behind it: a small box around the icon with a ground of its own
      for (let p = e.parentElement, k = 0; p && k < 2; p = p.parentElement, k++) {
        const q = p.getBoundingClientRect(); if (q.width > 72 || q.height > 72) break;
        const c = chroma(col(getComputedStyle(p).backgroundColor), 0.06); if (c) { hues.push(c.h); break; }
      }
      cands.push({ e, hues, sel: sel(e) });
    }
    // one hue a cluster: hues within 25 degrees are one colour
    const cluster = (hs) => { const out = []; for (const h of hs.sort((a, b) => a - b)) if (!out.some((o) => Math.min(Math.abs(o - h), 360 - Math.abs(o - h)) <= 25)) out.push(h); return out; };
    const name = (h) => ['red', 'orange', 'yellow', 'lime', 'green', 'green', 'teal', 'cyan', 'blue', 'blue', 'violet', 'magenta', 'pink'][Math.round(h / 30) % 12];
    const scopes = new Map();
    for (const c of cands) {
      const m = (() => { let top = null; for (let x = c.e.parentElement; x; x = x.parentElement) if (x.matches(MOCK)) top = x; return top; })();
      const s = m || c.e.closest(SECTION); if (!s) continue;
      if (!scopes.has(s)) scopes.set(s, { mock: !!m, list: [] });
      scopes.get(s).list.push(c);
    }
    const out = [];
    for (const [s, v] of scopes) {
      const each = v.list.map((c) => cluster(c.hues)[0]).filter((h) => h != null);   // each icon's own hue
      const hs = cluster(each);
      out.push({ sel: v.mock ? sel(s) + ' (a product view in ' + nameOf(s.closest(SECTION) || s) + ')' : nameOf(s), mock: v.mock, icons: v.list.length, hues: hs.length, names: [...new Set(hs.map(name))], like: v.list.filter((c) => c.hues.length).slice(0, 3).map((c) => c.sel) });
    }
    return out;
  }

  // ------------------------------------------------ glows
  const shadows = (s) => {
    if (!s || s === 'none') return [];
    const out = [];
    for (const part of s.split(/,(?![^(]*\))/)) {
      const cm = part.match(/(rgba?\([^)]*\)|hsla?\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)|color\([^)]*\)|#[0-9a-f]{3,8}\b|\b[a-z]+\b(?=\s*$))/i);
      const nums = part.replace(cm ? cm[0] : '', '').match(/-?[\d.]+px|\b0\b/g) || [];
      const v = nums.map((x) => parseFloat(x));
      out.push({ inset: /\binset\b/.test(part), x: v[0] || 0, y: v[1] || 0, blur: v[2] || 0, spread: v[3] || 0, c: cm ? col(cm[0]) : null });
    }
    return out;
  };
  function glows() {
    const out = [], told = new Set();
    const CARD = MOCK + ', .card, [class*="card"], .plan, [class*="plan"], .tile, figure, .frame, [class*="window"], [class*="device"], [class*="phone"], [class*="mock"], [class*="screen"]';
    for (const e of document.querySelectorAll('main *, header *')) {
      if (e.closest('svg') && e.localName !== 'svg') continue;
      if (!shown(e)) continue;
      const r = e.getBoundingClientRect(); if (r.width < 60 || r.height < 40) continue;
      const cs = getComputedStyle(e);
      const why = [];
      for (const s of shadows(cs.boxShadow)) { const c = chroma(s.c, 0.12); if (!s.inset && c && s.blur >= N.glowBlur && Math.max(Math.abs(s.x), Math.abs(s.y)) + s.blur / 2 + s.spread >= N.glowReach) why.push(`box-shadow blur ${Math.round(s.blur)}px in a ${Math.round(c.h)}° hue at ${Math.round(s.c[3] * 100)}%`); }
      for (const m of String(cs.filter).matchAll(/drop-shadow\(([^()]*(?:\([^)]*\))?[^()]*)\)/g)) { const s = shadows(m[1])[0]; const c = s && chroma(s.c, 0.12); if (c && s.blur >= N.glowBlur / 2) why.push(`drop-shadow blur ${Math.round(s.blur)}px in a ${Math.round(c.h)}° hue`); }
      // a radial glow or a blurred coloured blob on, in or behind a view or a card (a full-bleed ground is the toolbox's)
      const near = e.matches(CARD) || !!e.closest(CARD) || !!e.querySelector(CARD) || [...(e.parentElement ? e.parentElement.children : [])].some((x) => x !== e && x.matches(CARD) && cs.position === 'absolute');
      if (near && r.width < innerWidth * 0.9) {
        // a soft radial: a coloured stop fading to nothing over 8% or more of its radius (a hard edge is a drawn shape,
        // a hill or a disc); the toolbox's dealt gradient ground (.ts-gradient) is a material of its own (tools.md)
        if (/radial-gradient/.test(cs.backgroundImage) && !e.matches('.ts-gradient, [data-gradient]')) {
          for (const g of cs.backgroundImage.split(/,\s*(?=radial-gradient|linear-gradient|conic-gradient|url\()/)) {
            if (!/^radial-gradient/.test(g)) continue;
            const stops = [...g.matchAll(/(rgba?\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)|color\([^)]*\)|transparent)\s*([\d.]+%)?/g)].map((m) => ({ c: m[1] === 'transparent' ? [0, 0, 0, 0] : col(m[1]), at: m[2] ? parseFloat(m[2]) : null }));
            stops.forEach((x, i) => { if (x.at == null) x.at = i === 0 ? 0 : i === stops.length - 1 ? 100 : null; });
            for (let i = 1; i < stops.length; i++) if (stops[i].at == null) stops[i].at = stops[i - 1].at;
            let hit = null;
            for (let i = 0; i < stops.length - 1 && !hit; i++) { const c = chroma(stops[i].c, 0.12); if (c && stops[i + 1].c && stops[i + 1].c[3] < stops[i].c[3] * 0.5 && stops[i + 1].at - stops[i].at >= 8) hit = c; }
            if (hit) { why.push(`a radial glow in a ${Math.round(hit.h)}° hue`); break; }
          }
        }
        const blur = String(cs.filter).match(/(?:^|\s)blur\(([\d.]+)px\)/);
        if (blur && parseFloat(blur[1]) >= 16) { const c = chroma(col(cs.backgroundColor), 0.12) || (/gradient/.test(cs.backgroundImage) && [...cs.backgroundImage.matchAll(/(rgba?\([^)]*\))/g)].map((m) => chroma(col(m[1]), 0.12)).find(Boolean)); if (c) why.push(`a blurred coloured blob (blur ${blur[1]}px)`); }
      }
      if (!why.length) continue;
      const host = e.closest(CARD) || e;
      if (told.has(host)) continue; told.add(host);
      out.push({ sel: sel(e), sec: e.closest(SECTION) ? nameOf(e.closest(SECTION)) : 'the header', why: why[0] });
    }
    return out;
  }

  // ------------------------------------------------ devices: frames, bezels, cards around them
  function devices() {
    const isDevice = (e) => {
      if (e.matches('.device, [data-device], [class*="phone"], [class*="handset"], [class*="device"]')) {
        const r = e.getBoundingClientRect(); return r.width >= 150 && r.height >= r.width * 1.5;
      }
      const r = e.getBoundingClientRect(); if (r.width < 180 || r.width > 480 || r.height < r.width * 1.7 || r.height > r.width * 2.5) return false;
      const cs = getComputedStyle(e), rad = String(cs.borderTopLeftRadius).split(' ')[0]; if ((rad.endsWith('%') ? parseFloat(rad) / 100 * r.width : parseFloat(rad)) < r.width * 0.08) return false;
      return (e.innerText || '').trim().split(/\s+/).length >= 3 && !/^(img|picture|video|canvas|svg)$/.test(e.localName);
    };
    let D = [...document.querySelectorAll('main *')].filter((e) => !e.closest('svg') && shown(e) && isDevice(e));
    D = D.filter((d) => !D.some((o) => o !== d && o.contains(d)));
    const out = [];
    for (const d of D) {
      const R = d.getBoundingClientRect(), cs = getComputedStyle(d);
      // the bezel: the frame's own border, or the inset of the screen (the largest child box) inside it
      let bezel = Math.max(...['Top', 'Right', 'Bottom', 'Left'].map((k) => parseFloat(cs['border' + k + 'Width']) || 0)) + (parseFloat(cs.paddingLeft) || 0);
      const kids = [...d.querySelectorAll(':scope > *, :scope > * > *')].filter(shown).map((k) => ({ k, r: k.getBoundingClientRect() })).filter((x) => x.r.width >= R.width * 0.7 && x.r.height >= R.height * 0.7).sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height);
      const scr = kids.find((x) => x.r.width < R.width - 1 || x.r.height < R.height - 1);
      if (scr) bezel = Math.max(bezel, Math.min(scr.r.left - R.left, R.right - scr.r.right));
      // a frame drawn as a dark band: the device's own background differs from its screen's
      const sats = [];
      const host = (() => { let h = d; for (let p = d.parentElement; p && p !== document.body; p = p.parentElement) { const q = p.getBoundingClientRect(); if (q.width > R.width * 3 || q.height > R.height * 1.6) break; h = p; } return h; })();
      for (const e of document.querySelectorAll('main *')) {
        if (e === d || d.contains(e) || e.contains(d) || e.closest('svg') || !shown(e)) continue;
        if (e.matches('button, .btn, a.btn, [role="button"], .loop-pause, input, label, select')) continue;
        const r = e.getBoundingClientRect(); if (r.width < N.cardMinW || r.height < N.cardMinH || r.width * r.height > R.width * R.height * 0.8) continue;
        const c = getComputedStyle(e);
        const fill = (() => { const b = col(c.backgroundColor); return b && b[3] > 0.5 && visibleOn(b, groundOf(e.parentElement || e)); })();
        const card = fill || (c.boxShadow !== 'none' && shadows(c.boxShadow).some((s) => s.blur >= 4 && !s.inset)) || ['Top', 'Right', 'Bottom', 'Left'].every((k) => parseFloat(c['border' + k + 'Width']) > 0);
        if (!card) continue;
        // a card inside a card around the device is told once, by its outermost box
        const gapX = Math.max(R.left - r.right, r.left - R.right, 0), gapY = Math.max(R.top - r.bottom, r.top - R.bottom, 0);
        const overlap = gapX === 0 && gapY === 0;
        const vOver = Math.min(r.bottom, R.bottom) - Math.max(r.top, R.top);
        const hug = !overlap && gapY === 0 && gapX <= N.hug && vOver >= r.height * 0.3;
        if (!overlap && !hug) continue;
        if (sats.some((s) => s.e.contains(e))) continue;
        for (let i = sats.length - 1; i >= 0; i--) if (e.contains(sats[i].e)) sats.splice(i, 1);
        sats.push({ e, sel: sel(e), how: overlap ? 'laid over it' : Math.round(gapX) + 'px beside it' });
      }
      out.push({ sel: sel(d), sec: d.closest(SECTION) ? nameOf(d.closest(SECTION)) : '', w: Math.round(R.width), h: Math.round(R.height), bezel: Math.round(bezel), sats: sats.slice(0, 4).map(({ sel, how }) => ({ sel, how })), host: sel(host) });
    }
    return out;
  }

  // ------------------------------------------------ charts and scales: labels and their size
  function diagrams() {
    const SEL = 'figure, [data-picture], [role="img"], [data-chart], [data-diagram], [data-scale], .chart, [class*="chart"], [class*="scale"], [class*="axis"], [class*="gauge"], [class*="graph"], [class*="ticks"], [class*="ruler"], .dg, svg';
    const PHOTO = /\.(jpe?g|webp|avif|png)(\?|#|$)/i;
    let C = [...document.querySelectorAll(SEL.split(', ').map((x) => 'main ' + x).join(', '))].filter((e) => {
      if (!shown(e) || (e.localName !== 'svg' && e.closest('svg'))) return false;
      // a drawing inside a product view is the product's own picture; a chart there is named as one
      if (e.closest(MOCK) && (e.localName === 'svg' || e.matches('figure, [data-picture], [role="img"]'))) return false;
      if (e.matches(MOCK) || e.querySelector(MOCK + ', h1, h2, h3, button, input, select, textarea, video, canvas')) return false;
      if ([...e.querySelectorAll('img')].some((i) => PHOTO.test(i.currentSrc || i.src || ''))) return false;
      const r = e.getBoundingClientRect(); if (r.width < 160 || r.height < 60) return false;
      return true;
    });
    const labelsOf = (e) => {
      const L = [], seen = new Set();
      const take = (t, px, q) => { const k = t + '@' + Math.round(q.left / 6) + ',' + Math.round(q.top / 6); if (seen.has(k)) return; seen.add(k); L.push({ t, px, words: t.split(/\s+/).length }); };
      for (const t of e.querySelectorAll('text')) {
        if (!t.textContent.trim() || !shown(t)) continue;
        const ctm = t.getScreenCTM ? t.getScreenCTM() : null, fs = parseFloat(getComputedStyle(t).fontSize) || 16;
        take(t.textContent.trim().replace(/\s+/g, ' '), ctm ? fs * Math.hypot(ctm.a, ctm.b) : fs, t.getBoundingClientRect());
      }
      const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        const p = n.parentElement; if (!p || p.closest('svg') || !/\S/.test(n.data) || !shown(p) || p.closest('.sr-only, .visually-hidden, figcaption')) continue;
        take(n.data.trim().replace(/\s+/g, ' '), parseFloat(getComputedStyle(p).fontSize) || 16, p.getBoundingClientRect());
      }
      return L;
    };
    // a picture with a sentence in it is a card or a figure of text, no diagram
    C = C.map((e) => ({ e, L: labelsOf(e) })).filter((x) => x.L.length >= 3 && x.L.every((l) => l.words <= 12));
    C = C.filter((x) => !C.some((o) => o !== x && o.e.contains(x.e)));
    return C.map(({ e, L }) => {
      const inMock = !!e.closest(MOCK), floor = inMock ? N.labelPx - 1 : N.labelPx, small = L.filter((l) => l.px < floor - 0.25), r = e.getBoundingClientRect();
      const numeric = L.filter((l) => /\d/.test(l.t) && l.t.replace(/[\d\s.,:%°+\-−×/]|[a-z]{1,3}|[A-Z]/gu, '').length <= 2).length / L.length;
      const chart = e.matches('[data-chart], [data-scale], .chart, [class*="chart"], [class*="scale"], [class*="axis"], [class*="gauge"], [class*="graph"], [class*="ticks"], [class*="ruler"]') || numeric > 0.5;
      return { sel: sel(e), sec: e.closest(SECTION) ? nameOf(e.closest(SECTION)) : '', inMock, floor, chart, numeric: Math.round(numeric * 100), labels: L.length, small: small.length, minPx: Math.round(Math.min(...L.map((l) => l.px)) * 10) / 10, area: Math.round(r.width * r.height / 1000), like: L.slice(0, 4).map((l) => l.t.slice(0, 18)) };
    });
  }

  // ------------------------------------------------ words in a product view: a phone screen or an app window
  function mockups() {
    const W = (t) => String(t || '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    let V = [...document.querySelectorAll('main ' + MOCK.split(', ').join(', main '))].filter((e) => shown(e) && !e.closest('[aria-hidden="true"] [aria-hidden="true"]'));
    V = V.filter((v) => !V.some((o) => o !== v && o.contains(v)));
    const out = [];
    for (const v of V) {
      const r = v.getBoundingClientRect(); if (r.width < 200 || r.height < 200) continue;
      let n = 0; const tw = document.createTreeWalker(v, NodeFilter.SHOW_TEXT);
      for (let t = tw.nextNode(); t; t = tw.nextNode()) { const p = t.parentElement; if (p && !p.closest('script, style, .sr-only, .visually-hidden') && shown(p)) n += W(t.data); }
      out.push({ sel: sel(v), sec: v.closest(SECTION) ? nameOf(v.closest(SECTION)) : '', phone: r.height >= r.width * 1.5, w: Math.round(r.width), h: Math.round(r.height), words: n });
    }
    return out;
  }

  // ------------------------------------------------ the hero's text column beside its picture
  function heroColumn() {
    const hero = heroOf(); if (!hero || innerWidth < 1000) return null;
    const h1 = hero.querySelector('h1'); if (!h1 || !shown(h1)) return null;
    const H = hero.getBoundingClientRect();
    const pics = [...hero.querySelectorAll('img, picture, video, canvas, svg, .frame, ' + MOCK)].filter((p) => {
      if (!shown(p) || p.contains(h1) || (p.localName === 'svg' && p.closest('picture, .frame, ' + MOCK))) return false;
      const r = p.getBoundingClientRect(); return r.width >= innerWidth * 0.25 && r.width <= innerWidth * 0.75 && r.height >= 240;
    }).map((p) => ({ p, r: p.getBoundingClientRect() })).sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height);
    const pic = pics[0]; if (!pic) return null;
    // the text column: the highest box over the h1 that holds no part of the picture
    const P = pic.r, side = (q) => Math.min(q.right, P.right) - Math.max(q.left, P.left) <= 12;
    let col = h1; for (let x = h1.parentElement; x && x !== hero; x = x.parentElement) { if (x.contains(pic.p) || pic.p.contains(x) || !side(x.getBoundingClientRect())) break; col = x; }
    const C = col.getBoundingClientRect();
    if (Math.min(C.right, P.right) - Math.max(C.left, P.left) > 12) return null;   // stacked, not side by side
    // what the column shows: text lines, controls and pictures
    const boxes = [], tw = document.createTreeWalker(col, NodeFilter.SHOW_TEXT), rg = document.createRange();
    for (let n = tw.nextNode(); n; n = tw.nextNode()) { const p = n.parentElement; if (!/\S/.test(n.data) || !shown(p) || p.closest('.sr-only, .visually-hidden')) continue; rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 1 && q.height > 4) boxes.push(q); }
    for (const e of col.querySelectorAll('img, picture, video, canvas, svg, input, select, textarea, button, .btn, form, [class*="card"]')) if (shown(e)) boxes.push(e.getBoundingClientRect());
    if (!boxes.length) return null;
    const top = Math.min(...boxes.map((b) => b.top)), bottom = Math.max(...boxes.map((b) => b.bottom));
    const vOver = Math.min(bottom, P.bottom) - Math.max(top, P.top); if (vOver <= 0) return null;
    const below = Math.round(P.bottom - bottom), above = Math.round(top - P.top);
    return { sel: nameOf(hero), col: sel(col), pic: sel(pic.p), picH: Math.round(P.height), textH: Math.round(bottom - top), above, below, blank: Math.max(above, below) };
  }

  // ------------------------------------------------ the model's favourite: words on one side, one picture on the other
  // every content section after the hero: its visuals (a photograph, a film, a canvas or an svg drawing, a product view or
  // a device, a box painted with a picture), the outermost of each, 200 x 160 and 60,000 px² or more; its words (the
  // text outside those visuals). A split when the visuals stand in one column (one visual, or several stacked, no wider
  // than 66% of the section's content), the words in no more than 62% of it, every word on the same side of that column,
  // the two side by side (12px of horizontal overlap at most) and level (they share 40% of the shorter one's height)
  function beside() {
    const hero = heroOf(), out = [];
    const VIS = 'img, picture, video, canvas, svg, ' + MOCK + ', [style*="background-image"]';
    // a composed scene (lib/composed.mjs) is the plan's own composition and is not counted; a split scene still is
    const SCENE = '[data-scene]:not([data-scene="practical"]):not([data-scene="split"]), [data-big], [data-ar-track], [data-signature], [data-big-scene]';
    for (const s of sections()) {
      if (s === hero || s.matches('.hero, [class*="hero"]')) continue;
      if (s.matches(SCENE) || s.closest(SCENE) || s.querySelector(SCENE)) continue;
      const S = s.getBoundingClientRect(); if (S.height < N.besideMinH) continue;
      const vis = [];
      for (const e of s.querySelectorAll(VIS)) {
        if (!shown(e) || e.closest('[data-logo], .logo, .logos, [data-mark], .mark, .nav__logo, .footer__mark, button, a.btn, .btn') && !e.matches(MOCK)) continue;
        if (e.localName === 'svg' && e.closest('img, picture, video, canvas')) continue;
        const r = e.getBoundingClientRect();
        if (r.width < N.besideMinW || r.height < N.besideMinH || r.width * r.height < N.besideMinArea) continue;
        vis.push({ e, r });
      }
      const outer = vis.filter((v) => !vis.some((w) => w !== v && w.e.contains(v.e)));
      if (!outer.length) continue;
      const V = { left: Math.min(...outer.map((v) => v.r.left)), right: Math.max(...outer.map((v) => v.r.right)), top: Math.min(...outer.map((v) => v.r.top)), bottom: Math.max(...outer.map((v) => v.r.bottom)) };
      // the section's content width: its widest child box (the wrap), else the section
      let cw = 0; for (const c of s.querySelectorAll(':scope > *, :scope > * > *')) { const r = c.getBoundingClientRect(); if (r.width > cw && r.width <= S.width + 1) cw = r.width; }
      cw = cw || S.width;
      if (V.right - V.left > cw * N.besideColumn) continue;
      const T = [], tw = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), rg = document.createRange();
      let words = 0;
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        const p = n.parentElement; if (!p || !/[\p{L}\p{N}]/u.test(n.data) || !shown(p) || p.closest('.sr-only, .visually-hidden, svg') || outer.some((v) => v.e.contains(p))) continue;
        rg.selectNodeContents(n);
        for (const q of rg.getClientRects()) if (q.width > 1 && q.height > 4) T.push(q);
        words += n.data.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
      }
      if (!T.length || words < 4) continue;
      const B = { left: Math.min(...T.map((q) => q.left)), right: Math.max(...T.map((q) => q.right)), top: Math.min(...T.map((q) => q.top)), bottom: Math.max(...T.map((q) => q.bottom)) };
      if (B.right - B.left > cw * N.besideText) continue;
      const left = T.every((q) => q.right <= V.left + 12), right = T.every((q) => q.left >= V.right - 12);
      if (!left && !right) continue;
      const vOver = Math.min(B.bottom, V.bottom) - Math.max(B.top, V.top);
      if (vOver < N.besideOverlap * Math.min(B.bottom - B.top, V.bottom - V.top)) continue;
      out.push({ sel: nameOf(s), pattern: s.getAttribute('data-pattern') || (s.querySelector('[data-pattern]') || {}).getAttribute?.('data-pattern') || null, own: s.hasAttribute('data-own'), words: left ? 'left' : 'right', visual: sel(outer[0].e) + (outer.length > 1 ? ' and ' + (outer.length - 1) + ' more' : ''), w: Math.round(V.right - V.left), h: Math.round(V.bottom - V.top) });
    }
    return out;
  }

  window.__fl = { hairlines, icons, glows, devices, diagrams, mockups, heroColumn, beside };
  return 1;
}

// the swaps of the page's build (.taste-skill/copy.md beside the page file), each with the row plan.json dealt it for
export function pageSwaps(file) {
  if (!file) return [];
  const dot = path.join(path.dirname(file), '.taste-skill');
  let plan = null; try { plan = JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')); } catch { /* no plan */ }
  const dealt = Array.isArray(plan?.patterns?.sections) ? plan.patterns.sections : [];
  return [...readSwaps(dot)].map(([from, w]) => ({ dealt: from, to: w.to, row: dealt.find((s) => s.id === from)?.row || null }));
}

// ---------------------------------------------------------------- the block consistency.mjs runs
async function settle(ctx, tab) {
  await ctx.waitReady(tab);
  await tab.eval(`(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 4000))]); } catch {}
    document.documentElement.style.scrollBehavior = 'auto';
    const H = () => document.documentElement.scrollHeight;
    for (let y = 0; y < H() && y < 60000; y += Math.round(innerHeight * 0.7)) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
    scrollTo(0, H()); await new Promise((r) => setTimeout(r, 300)); scrollTo(0, 0); await new Promise((r) => setTimeout(r, 700));
    for (const a of document.getAnimations()) { try { const t = a.effect && a.effect.getComputedTiming(); if (t && t.iterations !== Infinity && !(a.timeline && a.timeline !== document.timeline)) a.finish(); } catch {} }
    await new Promise((r) => setTimeout(r, 300)); return 1; })()`, 120000);
}
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// the measures as findings (also used by tests and the calibration notes)
export function finishFindings(M, N = FINISH) {
  const F = [], add = (check, sel, msg, sev = 'FAIL') => F.push({ check, sev, id: 0, sel, text: '', msg });
  if (M.hairlines) {
    const { screen, ruled } = M.hairlines;
    if (ruled.length > N.ruledSections) add('hairline-heavy', ruled.map((r) => r.sel).slice(0, 3).join(', '), `${ruled.length} sections rule their rows with 1px lines (${N.ruledSections} at most): ${ruled.slice(0, 4).map((r) => `${r.sel} (${r.rows} lines)`).join(', ')}`);
    if (screen.n > N.screenLines) add('hairline-heavy', `the screen at ${screen.y}px`, `${screen.n} visible 1px lines on one 1440x900 screen at ${screen.y}px (${N.screenLines} at most): ${screen.kinds.join(', ')}`);
  }
  for (const s of M.icons || []) if (s.hues >= N.hues) add('icon-rainbow', s.sel, `${plural(s.icons, 'small icon')} in ${s.hues} hues (${s.names.join(', ')}; like ${s.like.join(', ')}): one colour for every icon but a real logo`);
  for (const g of (M.glows || []).slice(0, 4)) add('mockup-glow', g.sel, `${g.sel} in ${g.sec} glows: ${g.why}`);
  for (const d of M.devices || []) {
    if (d.sats.length) add('device-satellites', d.sel, `${plural(d.sats.length, 'card')} around the device ${d.sel} (${d.w}x${d.h}) in ${d.sec}: ${d.sats.map((s) => `${s.sel} ${s.how}`).join(', ')}`);
    if (d.bezel > N.bezelPx && d.bezel > d.w * N.bezelShare) add('device-bezel', d.sel, `the device ${d.sel} in ${d.sec} has a ${d.bezel}px frame around its screen (${d.w}px wide: ${Math.max(N.bezelPx, Math.round(d.w * N.bezelShare))}px at most)`);
  }
  for (const c of M.diagrams || []) {
    if (c.chart && c.labels > N.labels) add('diagram-dense', c.sel, `${c.sel} in ${c.sec} carries ${c.labels} labels (${N.labels} at most: like ${c.like.join(', ')})`);
    else if (c.chart && c.small >= N.smallLabels) add('diagram-dense', c.sel, `${c.sel} in ${c.sec} sets ${c.small} of its ${c.labels} labels under ${c.floor || N.labelPx}px (the smallest ${c.minPx}px)`);
  }
  for (const m of M.mockups || []) {
    const cap = m.phone ? N.phoneWords : N.windowWords;
    if (m.words > cap) add('mockup-words', m.sel, `the ${m.phone ? 'phone screen' : 'product window'} ${m.sel} in ${m.sec} holds ${m.words} words (${cap} at most; real ${m.phone ? 'phone screens hold about 45' : 'app windows about 110'})`);
  }
  const h = M.hero;
  // a stack centred against its picture (its two blanks within 48px of each other) reads as balanced up to 200px a side;
  // one left at the top or the bottom leaves a blank half past 160px (r10 Oriel 278, Lumen 237)
  const centred = h && Math.abs(h.above - h.below) <= N.centred, cap = centred ? N.emptyCentred : N.emptyColumn;
  if (h && h.blank > cap) add('hero-empty-column', h.sel, `the hero's text column ${h.col} stands ${h.blank}px blank ${centred ? 'above and below its words' : h.below >= h.above ? 'under its last line' : 'above its first line'} beside ${h.pic} (${h.picH}px tall picture, ${h.textH}px of text; ${cap} at most${centred ? ' a side when centred' : ''})`);
  // the model's favourite layout, capped: 2 sections of words beside one picture WARN, 3 or more FAIL (2.5.4 deal-2: 15 of
  // the 30 swaps of r10 to r12 went to one, beside the dealt ones)
  const B = M.beside || [];
  if (B.length >= N.besideWarn) add('words-beside-picture', B.map((b) => b.sel.split(' ')[0]).slice(0, 4).join(', '), `${B.length} sections set words on one side and one picture on the other (${N.besideWarn - 1} at most, ${N.besideFail} or more FAIL): ${B.map((b) => `${b.sel}${b.pattern ? ' [' + b.pattern + ']' : b.own ? ' [own]' : ''} (words ${b.words}, ${b.visual} ${b.w}x${b.h})`).join('; ')}`, B.length >= N.besideFail ? 'FAIL' : 'WARN');
  // a swap that turns a dealt layout of another family into that favourite (the swaps read from copy.md, the dealt ids
  // from plan.json: M.swaps [{ dealt, to, row }])
  for (const w of M.swaps || []) {
    if (splitFamily(w.dealt)) continue;
    const b = B.find((x) => x.pattern === w.to);
    if (b) add('swap-to-split', b.sel, `the notes swap ${w.dealt}${w.row ? ' (dealt for ' + w.row + ')' : ''}, which is no words-beside-picture layout, for ${w.to}, and the section built as ${w.to} sets its words ${b.words} of one picture (${b.visual} ${b.w}x${b.h})`);
  }
  return F;
}

export const finishMod = {
  id: 'finish', phase: 'pass', quick: true,
  checks: [
    { id: 'hairline-heavy', sev: 'FAIL', what: 'rows ruled by 1px lines in more than 2 sections, or more than 7 visible 1px lines on one 1440x900 screen' },
    { id: 'icon-rainbow', sev: 'FAIL', what: 'a section or product view whose small icons carry 3 hues or more (real logos excepted)' },
    { id: 'mockup-glow', sev: 'FAIL', what: 'a coloured shadow or glow with a large blur on, in or behind a product view, a device or a card' },
    { id: 'device-satellites', sev: 'FAIL', what: 'a card laid over a device frame or hugging it within 32px' },
    { id: 'device-bezel', sev: 'FAIL', what: 'a phone frame whose screen sits more than 8px and 2.5% of its width inside it' },
    { id: 'diagram-dense', sev: 'FAIL', what: 'a chart or scale with more than 12 labels, or 3 labels or more under 12px (11 inside a product view)' },
    { id: 'mockup-words', sev: 'FAIL', what: 'a phone screen over 70 words or a product window over 150 (real screens: about 45 and 110)' },
    { id: 'hero-empty-column', sev: 'FAIL', what: 'a split hero whose text column stands more than 160px blank beside its picture at 1440' },
    { id: 'words-beside-picture', sev: 'FAIL', what: 'sections after the hero with words on one side and one picture on the other: 2 WARN, 3 or more FAIL' },
    { id: 'swap-to-split', sev: 'FAIL', what: 'a swap from a layout of another family to a section that measures as words beside one picture' },
  ],
  fixes: {
    'hairline-heavy': 'separate rows by space (16-24px) or a quiet fill on every second row, take the rule off the header at rest; keep one rule where it carries meaning (a table of many columns, one divider)',
    'icon-rainbow': 'draw every icon in one colour from one set and one stroke width (the ink or the accent); only a known product\'s real logo keeps its colours (mark it data-logo)',
    'mockup-glow': 'take the coloured glow away: a product view or card stands on a tight neutral shadow (a 1px ring, y 1-2 and y 24-40 blur in black at 8-30%)',
    'device-satellites': 'take the cards off the device: what they said goes on the screen itself, or beside the device as page text at 48px or more',
    'device-bezel': 'a thin frame or none: the screen 3% of the width inside the frame (about 8px on a 300px phone), or the screen alone with its radius',
    'diagram-dense': 'show the one value the sentence is about: six labels at most, each 12px or larger; drop the scale\'s minor ticks',
    'mockup-words': 'cut the view to labels, names, numbers and dates, one sentence at most: about 45 words on a phone screen, 110 in a window',
    'hero-empty-column': 'centre the text stack against the picture (align-items: center), or make the picture as tall as the words',
    'words-beside-picture': 'keep one section of words beside one picture, two at most: build the others as dealt, or in another composition (the picture full width under or over the words, a grid of several, type alone, a list, a band of colour)',
    'swap-to-split': 'build the dealt pattern, or swap it for one of its own family (the same form, another composition): a swap never lands on words beside one picture when the deal gave something else',
  },
  summary: [
    '  finish     hairline-heavy (rows ruled by 1px lines in more than 2 sections, or more than 7 lines on one 1440x900 screen),',
    '             icon-rainbow (small icons of a section or product view in 3 hues or more, real logos aside), mockup-glow',
    '             (a coloured shadow or glow, blur 24px or more), device-satellites (cards over or within 32px of a device),',
    '             device-bezel (a phone frame thicker than 8px and 2.5% of its width), diagram-dense (a chart with more than 12',
    '             labels or 3 under 12px; 11 inside a product view), mockup-words (a phone screen over 70 words, a window',
    '             over 150), hero-empty-column (a split hero\'s text column 160px blank beside its picture), each FAIL;',
    '             words-beside-picture (sections of words beside one picture after the hero: 2 WARN, 3 or more FAIL),',
    '             swap-to-split (a swap from another family to a section that measures as words beside one picture, FAIL)',
  ].join('\n'),
  flags: [],
  when: (ctx) => ctx.first && ctx.width >= 1200,
  async run(ctx) {
    const tab = await ctx.openTab({ width: ctx.width, height: ctx.height, mobile: false });
    try {
      await tab.goto(ctx.url);
      await ctx.safe('finish settle', () => settle(ctx, tab));
      await tab.eval('(' + finishLib.toString() + ')(' + JSON.stringify(FINISH) + ')');
      const M = {};
      for (const k of ['hairlines', 'icons', 'glows', 'devices', 'diagrams', 'mockups']) M[k] = await ctx.safe('finish ' + k, () => tab.eval(`window.__fl.${k}()`));
      await tab.eval('scrollTo(0, 0)');
      M.hero = await ctx.safe('finish hero', () => tab.eval('window.__fl.heroColumn()'));
      M.beside = await ctx.safe('finish beside', () => tab.eval('window.__fl.beside()'));
      M.swaps = pageSwaps(ctx.pageFile);
      return finishFindings(M);
    } finally { await tab.close(); }
  },
};

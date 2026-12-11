// slip-checks.mjs: the finish that slipped in round 26 (clean-10 Part B), measured in a real browser at 1440 x 900 with
// the page's motion on. No browser of its own and no packages: consistency.mjs registers the block below in its MODULES
// list and runs it in a tab it opens itself (phase 'pass', at the first width when that is a desktop width).
//
//   slips    photo-soft (FAIL; r26 Osteria f10-11: "a blurred table photo across the full width", the library's long
//            table m61911937, marked soft since r22): a photograph marked soft (the library's own mark, read from its
//            file name: photo-<id>-<width>.webp) shown 60% of the screen's width or more at a resting step.
//            ui-text (FAIL; r26 Tracewell, both critics: "tiny grey-on-black text"): text inside a product window
//            ([data-ui], .app-frame, [data-app], [data-window], .ui-win, a device's screen) or a held stage's window
//            under 12px at 1440 as drawn (its font size times the scale the window is drawn at), or under 4.5:1
//            against its own panel at a resting step where it is seen and its window stands whole (r26: the trail's
//            rows dimmed to #4e4e4c on #141414, 2.2:1, before their beat): a part waiting for its beat dims to a grey
//            that still reads.
//            picture-overlap, for windows (FAIL; r26 Tracewell f8 "chart over span panel", the held stage's last window
//            12px above the span window): two product windows, or a window and a photograph, over each other at a
//            resting step (walked a quarter screen a step), or of two sections with under 40px of air between them,
//            both seen (20% opacity or more, on top at a tenth of their points): a held stage lets one panel leave
//            before the next arrives. A collage (.ly-collage, data-overlap), a window and the pictures inside it, a
//            window nested in another, a state covered whole by the next one and a popover placed absolutely on its
//            window in one small holder (the kit's ui-cursor on a ui-win) are left alone.
//            hero-busy (FAIL; r25 Feld: "a poster-size headline over a photo with a blue van", its hero "Waldviertel Graz
//            Linz" over the timber facade; r26 Osteria "the centred hero line sits on busy glassware"): the hero's h1, or
//            a heading of 48px or more laid on a photograph, whole on the screen at a resting step (half a screen a step),
//            over a ground that, shot with the words hidden and any scrim in place, spans 25 L* or more (5th to 95th
//            percentile) and changes by 1.5 L* or more from one pixel to the next along its rows. A scrim counts where it
//            calms the ground: the measure is taken through it.
//            named-pictures (FAIL; r26 Feld: "two of the three projects never get a picture", the music school a
//            brick-wall close-up; r25 Feld: "image sizes jump from a stamp to full bleed"): the brief names two to four
//            projects, rooms or buildings in one list (lib/named-items.mjs) and the page names two or more of them, and
//            one has no photograph of its own, or their pictures differ in size by more than 2.25 times the area.
// --no-slips skips the block.
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { namedItems } from './lib/named-items.mjs';

// the numbers: a photograph 60% of the screen's width is a wide picture (r26 Osteria's long table ran 100%); window
// text 12px at 1440 and 4.5:1 on its panel (references/mockups.md, the body text's rule for labels); two panels each
// seen at 20% or more at once collide, 40px of air between two sections' panels at least; a headline's ground is busy
// when it spans 25 L* or more (5th to 95th percentile) and changes by 1.5 L* or more from one pixel to the next (r25 Feld:
// the hero over its timber facade 44 and 2.7, the statement over the blue van 34 and 2.7; the calm grounds of r22 to
// r26's photo heroes and statements under 25 L* or under 1.5 of detail: r22 Osteria 33 and 0.7, r25 Kalkhof 21 and 3.4)
export const SLIPS = { softWide: 0.6, uiPx: 11.75, uiText: 4.5, seen: 0.2, air: 40, step: 0.25, busySpread: 25, busyDetail: 1.5, namedSpan: 2.25 };
export const WINDOW = '[data-ui], .app-frame, [data-app], [data-window], .ui-win, .device, [data-device]';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// the library frames marked soft (assets/photos/photos.json "soft": out of focus at full size), by id
let softIds = null;
export function softLibrary(file = path.join(HERE, '..', 'assets', 'photos', 'photos.json')) {
  if (softIds) return softIds;
  softIds = new Set();
  try { for (const p of JSON.parse(fs.readFileSync(file, 'utf8')).photos || []) if (p && p.soft && p.id) softIds.add(String(p.id)); } catch { /* no library: none known */ }
  return softIds;
}
// a picture file's library id: photo-<id>.webp, photo-<id>-1200.webp, photo-<id>-780x975.webp (photos.mjs fetch names them)
export const photoId = (src) => { const m = /(?:^|\/)photo-([a-z]?\d{3,})(?:-\d{2,4}(?:x\d{2,4})?)?\.(?:webp|jpe?g|png|avif)(?:[?#].*)?$/i.exec(String(src || '')); return m ? m[1] : ''; };

// the brief beside the page (.taste-skill/plan.json brief, in its folder or the one above)
export function planBrief(pageFile) {
  if (!pageFile) return '';
  for (const dir of [path.dirname(pageFile), path.dirname(path.dirname(pageFile))]) {
    try { const p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')); if (p && typeof p.brief === 'string') return p.brief; } catch { /* none here */ }
  }
  return '';
}

// ---------------------------------------------------------------- the walk (runs in the page, serialised with toString)
// From the top to the foot a quarter screen a step at 1440, each step read once its transitions have ended. Returns the
// widest each photograph was shown (its box as its clipping frames show it, over the screen's width), each window's
// text (its size as drawn, its best contrast on its own panel over the steps it showed) and the windows over each other
// or over a photograph at a resting step.
export async function slipWalk(N) {
  const H = innerHeight, W = innerWidth;
  const WIN = N.window;
  const NAV = 'body > header, header.nav, [role="banner"], body > nav, .nav';
  const COLLAGE = '.ly-collage, [data-overlap], [data-collage], .hero--collage, .hero--triptych';
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const where = (el) => { const s = el.closest('main > *, footer, body > section'); return (s && s !== el ? sel(s) + ' ' : '') + sel(el); };
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 90)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const opacity = (el, stop = null) => { let o = 1; for (let a = el; a && a.nodeType === 1 && a !== stop; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  const clipped = (el) => {
    const r = el.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (c.overflowX !== 'visible' || c.clipPath !== 'none') { const q = a.getBoundingClientRect(); L = Math.max(L, q.left); R = Math.min(R, q.right); }
      if (c.overflowY !== 'visible' || c.clipPath !== 'none') { const q = a.getBoundingClientRect(); T = Math.max(T, q.top); B = Math.min(B, q.bottom); }
    }
    return { left: L, top: T, right: R, bottom: B };
  };
  const navBottom = () => {
    let top = 0;
    for (const b of document.querySelectorAll(NAV)) { const c = getComputedStyle(b), r = b.getBoundingClientRect(); if ((c.position === 'fixed' || c.position === 'sticky') && r.top <= 1 && r.bottom > 0 && r.bottom < H * 0.3 && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.1) top = Math.max(top, r.bottom); }
    return top;
  };
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const col = (s) => {
    if (!s || s === 'none' || s === 'transparent') return null;
    const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)/.exec(s);
    if (m) { const a = m[4] === undefined ? 1 : m[5] ? +m[4] / 100 : +m[4]; return [+m[1], +m[2], +m[3], a]; }
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
  };
  const over = (top, under, a = top[3]) => [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a));
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  // the panel a text stands on: the fills from it up to the page laid over each other; a picture or a gradient under
  // it is no flat panel (null: not judged here, the gate's contrast reads text over pictures)
  const panelOf = (el) => {
    const layers = [];
    for (let a = el; a; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (/url\(|gradient\(/.test(c.backgroundImage) && a !== document.documentElement && a !== document.body) return null;
      const b = col(c.backgroundColor);
      if (b && b[3] > 0.02) { layers.push(b); if (b[3] >= 0.98) break; }
    }
    let g = [255, 255, 255];
    for (let i = layers.length - 1; i >= 0; i--) g = over(layers[i], g);
    return g;
  };
  const isPhoto = (e) => {
    if (e.closest(WIN) || e.closest('svg, nav, [role="navigation"], dialog, template')) return false;
    if (/^data:image\/svg|\.svg(\?|#|$)/i.test(e.currentSrc || e.src || '')) return false;
    if (/^(built|drawn|render|illustration)/i.test(e.getAttribute('data-source') || '') || e.matches('.three-poster, .three-still')) return false;
    return true;
  };
  // what is painted on top at a point: the first element there (every element answering the hit test while it is read)
  // that is the target or in it, else one that paints over it (a fill of half its opacity or more, a picture, a
  // canvas); a wrapper that paints nothing, or one seen under 30%, is looked through
  const hitStyle = document.createElement('style');
  hitStyle.textContent = 'main, main *, footer, footer * { pointer-events: auto !important; }';
  const paints = (el) => { if (/^(img|video|canvas|picture)$/.test(el.localName)) return true; const c = getComputedStyle(el), b = col(c.backgroundColor); return !!(b && b[3] >= 0.5) || /url\(|gradient\(/.test(c.backgroundImage); };
  const onTop = (target, x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    for (const el of document.elementsFromPoint(x, y)) {
      if (el === target || target.contains(el)) return true;
      if (el.contains(target) || el === document.body || el === document.documentElement) return false;
      if (opacity(el) < 0.3) continue;
      if (paints(el)) return false;
    }
    return false;
  };
  // the share of a box's points (5 x 5) where the target is seen on top
  const seenShare = (target, b) => { let n = 0, k = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { n++; if (onTop(target, b.left + (b.right - b.left) * (i + 0.5) / 5, b.top + (b.bottom - b.top) * (j + 0.5) / 5)) k++; } return k / n; };
  const sectionOf = (el) => el.closest('main > *, footer, body > section') || document.body;
  const photos = [...document.querySelectorAll('main img, main video, footer img')].filter(isPhoto);
  // the windows: the outermost element of each that matches (a window inside another window is its part)
  const wins = [...document.querySelectorAll(WIN)].filter((w) => !w.parentElement || !w.parentElement.closest(WIN)).filter((w) => !w.closest(NAV));
  // each window's own words: elements with a text node of their own (a letter or a figure in it)
  const textOf = new Map(wins.map((w) => [w, (() => { const out = new Set(), tw = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); for (let n; (n = tw.nextNode());) { if (!/[\p{L}\p{N}]/u.test(n.nodeValue)) continue; const e = n.parentElement; if (!e || e.closest('script, style, template, .sr-only, .visually-hidden, title, desc')) continue; out.add(e); } return [...out]; })()]));
  const wide = new Map(), texts = new Map(), laps = new Map();
  const total = document.documentElement.scrollHeight;
  const max = Math.max(0, total - H);
  for (let k = 0; k < 200; k++) {
    const y = Math.min(max, Math.round(k * H * N.step));
    scrollTo(0, y); await settle();
    const at = Math.round((scrollY / H) * 100) / 100, top = navBottom();
    document.head.append(hitStyle);
    // (1) photographs: the widest each is shown
    const shownPics = [];
    for (const e of photos) {
      const o = opacity(e); if (o < 0.3) continue;
      const b = clipped(e), L = Math.max(b.left, 0), R = Math.min(b.right, W), T = Math.max(b.top, top), B = Math.min(b.bottom, H);
      if (R - L < 120 || B - T < 80) continue;
      const src = e.currentSrc || e.src || (e.querySelector && e.querySelector('source') ? e.querySelector('source').src : '') || '';
      const w = (R - L) / W, had = wide.get(e);
      if (!had || w > had.w) wide.set(e, { sel: where(e.closest('figure, picture') || e), src: src.split(/[?#]/)[0].split('/').pop(), w: Math.round(w * 100) / 100, px: Math.round(R - L), at });
      const bx = { left: L, right: R, top: T, bottom: B };
      shownPics.push({ e, b: bx, lap: e.closest(COLLAGE), o, sec: sectionOf(e), seen: seenShare(e, bx) });
    }
    // (2) windows on the screen: their words, and (3) what they cross
    const shownWins = [];
    for (const w of wins) {
      const o = opacity(w); if (o < N.seen) continue;
      const b = clipped(w), L = Math.max(b.left, 0), R = Math.min(b.right, W), T = Math.max(b.top, top), B = Math.min(b.bottom, H);
      if (R - L < 120 || B - T < 80) continue;
      const bx = { left: L, right: R, top: T, bottom: B }, seen = seenShare(w, bx);
      // (a window under another state of its stage, covered whole, is not on the screen)
      if (seen < 0.1) continue;
      shownWins.push({ e: w, b: bx, lap: w.closest(COLLAGE), o, sec: sectionOf(w), seen });
      const wr = w.getBoundingClientRect(), scale = w.offsetWidth ? wr.width / w.offsetWidth : 1;
      // (a phone's screen shown small is a picture of a phone: its words are read for contrast, not size)
      const phone = wr.height > wr.width * 1.3;
      // (what a running animation moves is caught mid-way at a resting step: a loop's toast fading in, a day's fill
      // turning; it is read at the steps where it rests)
      const moving = new Set(w.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').map((a) => a.effect && a.effect.target).filter(Boolean));
      for (const t of textOf.get(w)) {
        const c = getComputedStyle(t); if (c.visibility === 'hidden' || c.display === 'none') continue;
        const r = t.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom <= top || r.top >= H || r.right <= 0 || r.left >= W) continue;
        const q = clipped(t); if (q.right - q.left < 2 || q.bottom - q.top < 2) continue;
        if (!onTop(t, (Math.max(q.left, 0) + Math.min(q.right, W)) / 2, (Math.max(q.top, 0) + Math.min(q.bottom, H)) / 2)) continue;
        // an svg's words: their fill, at the size the drawing is drawn (its viewBox scaled to its box)
        const svg = t instanceof SVGElement ? t.ownerSVGElement || (t.localName === 'svg' ? t : null) : null;
        // (a drawing, a map of contours and woods, is a picture: its labels are its own; a chart of a few marks is read)
        const drawing = !!svg && svg.querySelectorAll('path, polygon, polyline, circle, ellipse, rect, line').length > 24;
        const vb = svg && svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.getBoundingClientRect().width / svg.viewBox.baseVal.width : 1;
        const fg = col(svg ? c.fill : c.color); if (!fg) continue;
        if (svg) fg[3] *= parseFloat(c.fillOpacity) || 1;
        const own = opacity(t);   // the text's opacity, its window's and every wrapper's
        if (fg[3] * own < 0.1) continue;   // (words painted another way: a gradient clipped to the text)
        if (own < N.seen) continue;   // (words waiting at opacity 0 to appear are not on the screen yet)
        if (moving.size) { let m = false; for (let a = t; a && a !== w.parentElement; a = a.parentElement) if (moving.has(a)) { m = true; break; } if (m) continue; }
        const panel = panelOf(t);
        const px = (parseFloat(c.fontSize) || 16) * (svg ? vb : scale);
        // (an svg's words stand on its own drawn shapes and halos, not on the window's panel: read for size only)
        const k2 = panel && !svg ? ratio(over(fg, panel, fg[3] * own), panel) : null;
        const words = (t.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
        let had = texts.get(t);
        if (!had) { had = { win: where(w), sel: sel(t), text: words, px: 0, best: null, worst: null, fg: '', panel: '', at, phone: phone || drawing }; texts.set(t, had); }
        had.px = Math.max(had.px, Math.round(px * 10) / 10);
        if (k2 === null) continue;
        if (had.best === null || k2 > had.best) had.best = k2;
        // (its worst at a step its window stands whole: a window still fading in is not judged)
        if (o >= 0.95 && (had.worst === null || k2 < had.worst)) { had.worst = k2; had.fg = hex(over(fg, panel, fg[3] * own)); had.panel = hex(panel); had.at = at; }
      }
    }
    hitStyle.remove();
    const pairs = [...shownWins.map((x) => [x, 'window']), ...shownPics.filter((p) => p.o >= N.seen && p.seen >= 0.1).map((x) => [x, 'photograph'])];
    for (let i = 0; i < shownWins.length; i++) for (let j = i + 1; j < pairs.length; j++) {
      const [a] = pairs[i], [c, kind] = pairs[j];
      if (a.e === c.e || a.e.contains(c.e) || c.e.contains(a.e)) continue;
      if (a.lap && a.lap === c.lap) continue;
      // (a popover, a menu or a cursor fragment laid on its window, placed absolutely, both at full strength in one small
      // holder of their own,
      // is one composed piece: the kit's ui-cursor over a ui-win; two states crossing over are not at full strength, and two
      // sections' windows share no holder but the page)
      if (kind === 'window' && a.o >= 0.95 && c.o >= 0.95 && a.sec === c.sec) {
        let ca = a.e.parentElement; while (ca && !ca.contains(c.e)) ca = ca.parentElement;
        const cr = ca && ca !== a.sec && ca !== document.body && ca !== document.documentElement && !ca.matches('main') ? ca.getBoundingClientRect() : null;
        const ra = a.e.getBoundingClientRect(), rc = c.e.getBoundingClientRect();   // (their whole boxes, the screen's edges aside)
        const ua = (Math.max(ra.right, rc.right) - Math.min(ra.left, rc.left)) * (Math.max(ra.bottom, rc.bottom) - Math.min(ra.top, rc.top));
        // (the one laid on the other placed absolutely in that holder, never a held stage's state: a negative margin or a
        // state left on is a collision)
        const laid = (e) => { for (let x = e; x && x !== ca; x = x.parentElement) { if (x.hasAttribute('data-ar-state')) return false; if (getComputedStyle(x).position === 'absolute') return true; } return false; };
        if (cr && cr.width * cr.height <= ua * 1.6 + 1 && (laid(a.e) || laid(c.e))) continue;
      }
      const iw = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), ih = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
      // over each other, or (two sections' panels) with under N.air px of air between them, side by side or one above the other
      let how = '';
      if (iw > 8 && ih > 8) how = `over each other (${Math.round(iw)} x ${Math.round(ih)}px)`;
      else if (a.sec !== c.sec && iw >= 80 && -ih < N.air) how = `${Math.max(0, Math.round(-ih))}px apart, one above the other`;
      else if (a.sec !== c.sec && ih >= 80 && -iw < N.air) how = `${Math.max(0, Math.round(-iw))}px apart, side by side`;
      if (!how) continue;
      const key = where(a.e) + '|' + where(c.e);
      if (!laps.has(key)) laps.set(key, { a: where(a.e), b: where(c.e), kind, how, at, oa: Math.round(a.o * 100) / 100, ob: Math.round(c.o * 100) / 100 });
    }
    if (y >= max) break;
  }
  scrollTo(0, 0); await settle();
  return { vw: W, wide: [...wide.values()], texts: [...texts.values()], laps: [...laps.values()], windows: wins.length };
}

// hero-busy (clean-10b item 5): a headline over a busy part of its picture: the hero's h1, and any heading of 48px or
// more laid on a photograph (a statement over a bleed or a scene). The page is walked half a screen a step (the hero at
// the top); headlinesAt(y) scrolls to y, waits for the step to rest, and for each such heading whole on the screen
// finds what lies under its line boxes (a picture, film, canvas or picture ground) and whether the template lays a
// scrim there (a layer between the picture and the words with a gradient or a fill of 30% or more), then hides those
// headings' words (visibility) so the screen can be shot without them. groundUnder puts them back and reads the shot
// under each heading's lines: the luminance spread (L* from its 5th to its 95th percentile) and the detail (the mean
// |dL*| between neighbouring pixels along the rows).
export async function headlinesAt(y) {
  const H = innerHeight, W = innerWidth;
  const hero = document.querySelector('main .hero') || document.querySelector('main > section');
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  scrollTo(0, y); await frames(); await new Promise((r) => setTimeout(r, 120)); await frames();
  const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
  await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]); await frames();
  const heads = [...new Set(document.querySelectorAll('main h1, main h2, main h3, main .h-statement'))].filter((h) => !h.closest('[data-ui], .app-frame, [aria-hidden="true"], nav, header') && ((hero && hero.contains(h) && h.localName === 'h1') || (parseFloat(getComputedStyle(h).fontSize) || 0) >= 48));
  const st = document.createElement('style'); st.textContent = 'main, main * { pointer-events: auto !important; }'; document.head.append(st);
  const out = [];
  try {
    for (const h1 of heads) {
      let o = 1; for (let a = h1; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') o = 0; o *= parseFloat(c.opacity); }
      if (o < 0.5) continue;
      // (a heading kept for screen readers only, a box of a pixel or clipped away, shows nothing)
      const hb = h1.getBoundingClientRect(), hc = getComputedStyle(h1);
      if (hb.width <= 2 || hb.height <= 2 || h1.closest('.sr-only, .visually-hidden') || /rect\(0(px)?,? 0/.test(hc.clip) || /inset\(50%/.test(hc.clipPath)) continue;
      const rg = document.createRange(); rg.selectNodeContents(h1);
      const seen = new Set(), all = [...rg.getClientRects()].filter((q) => q.width > 8 && q.height > 8);
      // whole on the screen, under the top bar's 72px
      if (!all.length || all.some((q) => q.top < 72 || q.bottom > H || q.left < 0 || q.right > W)) continue;
      const lines = all.map((q) => ({ left: Math.round(q.left), top: Math.round(q.top), width: Math.round(q.width), height: Math.round(q.height) })).filter((q) => { const k = q.left + ',' + q.top + ',' + q.width; if (seen.has(k)) return false; seen.add(k); return true; });
      const host = h1.closest('main > *') || document.body;
      let under = 0, pts = 0, scrim = false;
      for (const q of lines) for (let a = 0; a < 9; a++) for (let b = 0; b < 3; b++) {
        const x = q.left + q.width * (a + 0.5) / 9, yy = q.top + q.height * (b + 0.5) / 3;
        pts++;
        for (const el of document.elementsFromPoint(x, yy)) {
          if (el === h1 || h1.contains(el)) continue;
          const c = getComputedStyle(el);
          // (a photograph: an img, a picture, a film or a picture ground; a canvas is a drawing or an effect, often the
          // heading itself drawn again)
          if (el.localName === 'canvas') break;
          if (/^(img|video|picture)$/.test(el.localName) || (/url\(/.test(c.backgroundImage) && !el.contains(h1))) { if (parseFloat(c.opacity) > 0.3 && !el.closest('[data-ui], .app-frame')) under++; break; }
          const m = /rgba?\(([^)]+)\)/.exec(c.backgroundColor), al = m ? (m[1].split(',').length > 3 ? parseFloat(m[1].split(',')[3]) : 1) : 0;
          // (a layer between the words and the picture: a gradient or a fill of 30% or more, the template's scrim)
          if (/gradient\(/.test(c.backgroundImage) || (al >= 0.3 && al < 0.98)) scrim = true;
          for (const ps of ['::before', '::after']) { const p = getComputedStyle(el, ps); if (p.content !== 'none' && p.content !== 'normal' && (/gradient\(/.test(p.backgroundImage) || /rgba\([^)]*,\s*0?\.[3-9]/.test(p.backgroundColor))) scrim = true; }
          if ((al >= 0.98 && !el.contains(h1)) || el === host) break;   // a flat ground in front of any picture
        }
      }
      // over a picture: half its points or more
      if (under * 2 < pts) continue;
      // (its words hidden, and any copy of them in its section: a scene sets its statement twice, ink outside the
      // picture and paper inside it)
      const words = (h1.textContent || '').trim().replace(/\s+/g, ' ');
      const copies = [...host.querySelectorAll('*')].filter((e) => e !== h1 && !e.contains(h1) && !h1.contains(e) && !e.hasAttribute('data-slip-hidden') && (e.textContent || '').trim().replace(/\s+/g, ' ') === words && ![...e.children].some((c) => (c.textContent || '').trim().replace(/\s+/g, ' ') === words));
      for (const e of [h1, ...copies]) e.setAttribute('data-slip-hidden', '');
      // (hidden with every child, whatever visibility a scene's own lines take)
      if (!document.getElementById('slip-hide')) document.head.append(Object.assign(document.createElement('style'), { id: 'slip-hide', textContent: '[data-slip-hidden], [data-slip-hidden] * { visibility: hidden !important; }' }));
      out.push({ sel: (hero && hero.contains(h1) ? sel(hero) + ' ' : sel(host) + ' ') + sel(h1), hero: !!hero && hero.contains(h1), text: (h1.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60), px: Math.round(parseFloat(getComputedStyle(h1).fontSize)), lines, scrim, at: Math.round(scrollY / H * 100) / 100 });
    }
  } finally { st.remove(); }
  return { y: Math.round(scrollY), max: document.documentElement.scrollHeight - H, heads: out };
}
// (its words back, and the ground under each heading's lines read from the shot taken without them)
export async function groundUnder(shot, heads) {
  for (const h of document.querySelectorAll('[data-slip-hidden]')) h.removeAttribute('data-slip-hidden');
  document.getElementById('slip-hide')?.remove();
  const img = new Image(); img.src = 'data:image/jpeg;base64,' + shot; await img.decode();
  const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const Ls = (r, gg, b) => { const y = 0.2126 * lin(r) + 0.7152 * lin(gg) + 0.0722 * lin(b); return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; };
  return heads.map((hd) => {
    const all = []; let es = 0, en = 0;
    for (const q of hd.lines) {
      const x0 = Math.max(0, Math.floor(q.left)), y0 = Math.max(0, Math.floor(q.top)), w = Math.min(cv.width - x0, Math.ceil(q.width)), h = Math.min(cv.height - y0, Math.ceil(q.height));
      if (w < 4 || h < 4) continue;
      const d = g.getImageData(x0, y0, w, h).data, step = Math.max(1, Math.floor(h / 16));
      for (let j = 0; j < h; j += step) { let prev = null; for (let i = 0; i < w; i++) { const k = (j * w + i) * 4, v = Ls(d[k], d[k + 1], d[k + 2]); all.push(v); if (prev !== null) { es += Math.abs(v - prev); en++; } prev = v; } }
    }
    all.sort((a, b) => a - b);
    return all.length ? { ...hd, lines: undefined, spread: Math.round(all[Math.floor(all.length * 0.95)] - all[Math.floor(all.length * 0.05)]), detail: Math.round((en ? es / en : 0) * 100) / 100 } : null;
  }).filter(Boolean);
}

// named-pictures (clean-10b item 6): every project, room or building the brief names gets a picture, one size for
// all. namedPicturesProbe runs in the page at rest at the top with the brief's items (lib/named-items.mjs: their words):
// which items the page names in its words, and each photograph's item: its own words first (alt, data-subject, title,
// its figure's caption), else the words of the smallest box around it that names an item (up to its section); a
// picture whose words name two items or more belongs to none. Each with its box as drawn (the screen's size at most).
export function namedPicturesProbe(items, WIN) {
  const norm = (t) => ' ' + String(t || '').toLowerCase().replace(/[^\p{L}\p{N}' -]+/gu, ' ').replace(/\s+/g, ' ') + ' ';
  const names = (t) => { const x = norm(t); return items.map((it, i) => (it.keys.some((k) => x.includes(' ' + k + ' ')) ? i : -1)).filter((i) => i >= 0); };
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const main = document.querySelector('main') || document.body;
  const named = names(main.innerText || main.textContent || '');
  const pics = [];
  for (const img of main.querySelectorAll('img, video')) {
    if (img.closest(WIN) || /^(built|drawn|render|illustration)/i.test(img.getAttribute('data-source') || '') || img.matches('.three-poster, .three-still') || /^data:image\/svg|\.svg(\?|#|$)/i.test(img.currentSrc || img.src || '')) continue;
    const r = img.getBoundingClientRect(), w = Math.min(r.width, innerWidth), h = Math.min(r.height, innerHeight);
    if (w < 40 || h < 40) continue;
    const fig = img.closest('figure');
    let got = names([img.getAttribute('alt'), img.getAttribute('data-subject'), img.getAttribute('title'), fig && fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent : ''].join(' '));
    if (!got.length) for (let a = img.parentElement; a && a !== main; a = a.parentElement) { got = names(a.innerText || ''); if (got.length || a.matches('main > *')) break; }
    if (got.length !== 1) continue;
    const s = img.closest('main > *');
    pics.push({ sel: (s && s !== img ? sel(s) + ' ' : '') + sel(fig || img), item: got[0], w: Math.round(w), h: Math.round(h) });
  }
  return { named, pics };
}

// ---------------------------------------------------------------- the findings (in Node)
// photo-soft: a photograph marked soft in the library, shown 60% of the screen wide or more
export function photoSoftFindings(X, soft = softLibrary(), N = SLIPS) {
  const F = [];
  if (!X || !Array.isArray(X.wide)) return F;
  const bad = X.wide.filter((p) => p.w >= N.softWide && soft.has(photoId(p.src)));
  for (const p of bad.slice(0, 3)) F.push({ check: 'photo-soft', sev: 'FAIL', id: 0, sel: p.sel, text: '', fix: slipMod.fixes['photo-soft'],
    msg: `${p.src} (library ${photoId(p.src)}, marked soft: out of focus at full size) is shown ${Math.round(p.w * 100)}% of the screen's width (${p.px}px) at ${p.at} screens of scroll; a soft frame stays under ${Math.round(N.softWide * 100)}% of the width, a row or half-width picture (r26 Osteria f10-11: "a blurred table photo across the full width")` });
  return F;
}
// ui-text: the words of a window too small or too faint on its own panel
export function uiTextFindings(X, N = SLIPS) {
  const F = [];
  if (!X || !Array.isArray(X.texts)) return F;
  const small = X.texts.filter((t) => t.px < N.uiPx && !t.phone), faint = X.texts.filter((t) => t.worst !== null && t.worst < N.uiText);
  const byWin = (list) => { const m = new Map(); for (const t of list) m.set(t.win, [...(m.get(t.win) || []), t]); return [...m]; };
  for (const [win, list] of byWin(small).slice(0, 3)) {
    const sizes = [...new Set(list.map((t) => t.px))].sort((a, b) => a - b);
    F.push({ check: 'ui-text', sev: 'FAIL', id: 0, sel: win, text: '', fix: slipMod.fixes['ui-text'],
      msg: `${list.length} line${list.length > 1 ? 's' : ''} of text in the window ${win} drawn under 12px at ${X.vw || 1440} (${sizes.map((s) => s + 'px').join(', ')}: ${list.slice(0, 4).map((t) => `"${t.text.slice(0, 24)}"`).join(', ')}); a window's words read at 12px or more, as the page's labels do (r26 Tracewell: "tiny grey-on-black text")` });
  }
  for (const [win, list] of byWin(faint).slice(0, 3)) {
    const worst = [...list].sort((a, b) => a.worst - b.worst);
    F.push({ check: 'ui-text', sev: 'FAIL', id: 0, sel: win, text: '', fix: slipMod.fixes['ui-text'],
      msg: `${list.length} line${list.length > 1 ? 's' : ''} of text in the window ${win} read${list.length > 1 ? '' : 's'} under 4.5:1 on ${list.length > 1 ? 'their' : 'its'} own panel at a resting step, the window whole on the screen (${worst.slice(0, 4).map((t) => `"${t.text.slice(0, 24)}" ${t.fg} on ${t.panel} ${t.worst.toFixed(2)}:1 at ${t.at}`).join(', ')}); a window's words read at 4.5:1 or more on its panel (r26 Tracewell: "low-contrast grey with tiny UI text")` });
  }
  return F;
}
// picture-overlap, for windows: two windows, or a window and a photograph, over each other at a resting step
export function windowOverlapFindings(X) {
  const F = [];
  if (!X || !Array.isArray(X.laps)) return F;
  for (const l of X.laps.slice(0, 4)) F.push({ check: 'picture-overlap', sev: 'FAIL', id: 0, sel: l.a + ', ' + l.b, text: '', fix: slipMod.fixes['picture-overlap-window'],
    msg: `the window ${l.a} and the ${l.kind} ${l.b} ${l.how}, seen at ${l.oa} and ${l.ob}, at ${l.at} screens of scroll, a resting step walked a quarter screen a step: two panels colliding in a hand-over (r26 Tracewell f3, f8 "chart over span panel", f9)` });
  return F;
}

// hero-busy: a headline over a busy part of its picture (its worst resting step), measured with the words hidden and
// any scrim in place
export function heroBusyFindings(rows, N = SLIPS) {
  const F = [];
  if (!Array.isArray(rows)) return F;
  const worst = new Map();
  for (const r of rows) { const h = worst.get(r.sel); if (!h || r.spread * Math.max(r.detail, 0.01) > h.spread * Math.max(h.detail, 0.01)) worst.set(r.sel, r); }
  const bad = [...worst.values()].filter((r) => r.spread >= N.busySpread && r.detail >= N.busyDetail);
  for (const r of bad.slice(0, 3)) F.push({ check: 'hero-busy', sev: 'FAIL', id: 0, sel: r.sel, text: r.text, fix: slipMod.fixes['hero-busy'],
    msg: `${r.hero ? 'the headline of the hero' : 'the ' + r.px + 'px headline'} "${r.text.slice(0, 40)}" stands over a busy part of its picture at ${r.at} screens of scroll: the ground under its lines, read with the words hidden${r.scrim ? ' and the scrim under them in place' : ''}, spans ${r.spread} L* from its 5th to its 95th percentile and changes by ${r.detail} L* from one pixel to the next (busy: ${N.busySpread} L* or more and ${N.busyDetail} or more; r25 Feld: the hero over its facade 44 and 2.7, the statement over the blue van 34 and 2.7)` });
  return F;
}

// named-pictures: an item the page names with no picture of its own, or the items' pictures in more than one size
// (all of them: one size, the largest under 2.25 times the area of the smallest, 1.5 times a side)
export function namedPictureFindings(X, items, N = SLIPS) {
  const F = [];
  if (!X || !Array.isArray(items) || items.length < 2 || !Array.isArray(X.named) || X.named.length < 2) return F;
  const best = items.map((it, i) => X.pics.filter((p) => p.item === i).sort((a, b) => b.w * b.h - a.w * a.h)[0] || null);
  const missing = X.named.filter((i) => !best[i]);
  const list = (ix) => ix.map((i) => `"${items[i].name.replace(/^(?:a|an|the|our)\s+/i, '')}"`).join(', ');
  if (missing.length) F.push({ check: 'named-pictures', sev: 'FAIL', id: 0, sel: '(the page)', text: '', fix: slipMod.fixes['named-pictures'],
    msg: `the brief names ${items.length} (${list(items.map((_, i) => i))}) and the page names ${X.named.length} of them, but ${missing.length === 1 ? 'one never gets' : missing.length + ' never get'} a picture of ${missing.length === 1 ? 'its' : 'their'} own: ${list(missing)} (r26 Feld: "two of the three projects never get a picture")` });
  // (every picture of a named item: a stamp in one section and a bleed in another are two sizes)
  const shown = X.pics.filter((p) => X.named.includes(p.item));
  if (shown.length >= 2) {
    const area = (p) => p.w * p.h, big = shown.reduce((a, b) => (area(b) > area(a) ? b : a)), small = shown.reduce((a, b) => (area(b) < area(a) ? b : a));
    if (area(big) > area(small) * N.namedSpan) F.push({ check: 'named-pictures', sev: 'FAIL', id: 0, sel: big.sel + ', ' + small.sel, text: '', fix: slipMod.fixes['named-pictures'],
      msg: `the named projects' pictures are not one size: ${list([big.item])} at ${big.w} x ${big.h}px beside ${list([small.item])} at ${small.w} x ${small.h}px (${(area(big) / area(small)).toFixed(1)} times the area; one size for each, within ${N.namedSpan} times; r25 Feld: "image sizes jump from a stamp to full bleed")` });
  }
  return F;
}

// ---------------------------------------------------------------- the block consistency.mjs runs
export const slipMod = {
  id: 'slips', phase: 'pass', quick: true,
  checks: [
    { id: 'photo-soft', sev: 'FAIL', what: 'a photograph the library marks soft (out of focus at full size; its id read from its file name, photo-<id>-<width>) shown 60% of the screen’s width or more at a resting step, walked a quarter screen a step at 1440' },
    { id: 'ui-text', sev: 'FAIL', what: 'text inside a product window ([data-ui], .app-frame, [data-app], [data-window], .ui-win, a device) drawn under 12px at 1440 (its font size times the window’s scale), or reading under 4.5:1 on its own panel at a resting step where it is seen and its window stands whole' },
    { id: 'hero-busy', sev: 'FAIL', what: 'the hero’s headline, or a heading of 48px or more laid on a photograph, whole on the screen at a resting step (walked half a screen a step at 1440) over a ground that, read with the words hidden and any scrim in place, spans 25 L* or more from its 5th to its 95th percentile and changes by 1.5 L* or more from one pixel to the next' },
    { id: 'named-pictures', sev: 'FAIL', what: 'the brief names two to four projects, rooms or buildings in one list (plan.json brief, lib/named-items.mjs) and the page names two or more of them: one with no photograph of its own (its alt, data-subject or caption, else the smallest box around it, naming it alone), or their pictures in more than one size (the largest over 2.25 times the area of the smallest)' },
    { id: 'picture-overlap', sev: 'FAIL', what: 'for windows: two product windows, or a window and a photograph, over each other at a resting step walked a quarter screen a step at 1440, or of two sections with under 40px of air between them (a collage, a window’s own pictures and a state covered whole by the next aside)' },
  ],
  fixes: {
    'photo-soft': 'keep a frame marked soft to a row or a half-width picture (under 60% of the width), or take a sharp frame of the subject for the wide place: photos.mjs fetch refuses a soft frame with --hero or --big and pick never deals one (references/photos.md, A soft frame stays small)',
    'ui-text': 'set every word of a window at 12px or more at 1440 (13 for its body, 12 for headers and axis labels, as references/mockups.md says) and in an ink that reads 4.5:1 on its panel: the kit’s --u-muted and --u-soft hold it on any ground; a row waiting for its beat is dimmed to a grey that still reads, never faded out',
    'hero-busy': 'set the headline on a calm part of its picture (crop the photograph so a wall, a sky, a shade or a dark field lies under the words: object-position, the data-side of the template), choose a calmer frame, or lay the scrim of the template under the words until the ground under them calms below 25 L* of spread; never a box behind the words (references/photos.md, Words on a photograph)',
    'named-pictures': 'give each project, room or building the brief names a photograph of the whole of it (the building from outside, the room as a room; photos.mjs search "<its kind> building" never a wall or a material) at one size for all, in one row or one held stage, its name in its alt and data-subject; a project with no photograph is left out of the page or shown with the client\'s own (references/photos.md, Named projects)',
    'picture-overlap-window': 'let one panel leave before the next arrives: the kit’s held stages fade the outgoing state out before the incoming one in (architecture.css), a section’s window starts below the held stage’s foot (air between them, never a negative margin), and a window never stands over a photograph outside a dealt collage (references/motion.md, Panels hand over one at a time; architecture.md)',
  },
  summary: [
    '  slips      photo-soft (a frame marked soft shown 60% of the width or more, FAIL), ui-text (a window\'s words under',
    '             12px at 1440 or under 4.5:1 on its own panel, FAIL), picture-overlap for windows (two windows, or a window',
    '             and a photograph, over each other at a resting step, a quarter screen a step: FAIL), hero-busy (the',
    '             headline of the hero or a 48px statement over a busy part of its picture: 25 L* of spread and 1.5 L* of',
    '             detail under its lines, FAIL), named-pictures (a project the brief names with no picture of',
    '             its own, or the named projects\' pictures in more than one size, FAIL)',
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
      await ctx.safe('slips settle', async () => { if (ctx.waitReady) await ctx.waitReady(live); await live.eval('(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch {} document.documentElement.style.scrollBehavior = "auto"; await new Promise((r) => setTimeout(r, 1200)); return 1; })()', 30000); });
      // photo-soft, ui-text and picture-overlap for windows (clean-10b items 1 to 3): one walk, a quarter screen a step
      const X = await ctx.safe('photo-soft', () => live.eval('(' + slipWalk.toString() + ')(' + JSON.stringify({ ...SLIPS, window: WINDOW }) + ')', 360000));
      if (X) F.push(...photoSoftFindings(X), ...uiTextFindings(X), ...windowOverlapFindings(X));
      // hero-busy (clean-10b item 5): the headlines over a picture, walked half a screen a step, each step shot with
      // their words hidden
      const rows = await ctx.safe('hero-busy', async () => {
        const out = [];
        for (let k = 0, y = 0; k < 40; k++) {
          const A = await live.eval('(' + headlinesAt.toString() + ')(' + y + ')', 30000);
          if (A && A.heads.length) {
            const shot = live.shot ? await live.shot(92) : (await live.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data;
            out.push(...((await live.eval('(' + groundUnder.toString() + ')(' + JSON.stringify(shot) + ', ' + JSON.stringify(A.heads) + ')', 30000)) || []));
          }
          if (!A || A.y >= A.max) break;
          y = Math.round((k + 1) * ctx.height * 0.5);
        }
        return out;
      });
      if (rows) F.push(...heroBusyFindings(rows));
      // named-pictures (clean-10b item 6): each project or room the brief names gets a picture, one size for all
      const items = namedItems(planBrief(ctx.pageFile));
      if (items.length >= 2) {
        const NP = await ctx.safe('named-pictures', async () => { await live.eval('(async () => { scrollTo(0, 0); await new Promise((r) => setTimeout(r, 600)); return 1; })()', 10000); return live.eval('(' + namedPicturesProbe.toString() + ')(' + JSON.stringify(items) + ', ' + JSON.stringify(WINDOW) + ')', 30000); });
        if (NP) F.push(...namedPictureFindings(NP, items));
      }
    } finally { await live.close(); }
    return F;
  },
};

// study-checks.mjs: the page against what the study of the strongest sites measured (references/picture-idea.md),
// in a real browser. No browser of its own and no packages: consistency.mjs registers the block below in its MODULES
// list and runs it in a tab it opens itself (phase 'pass', at the first width), at 1440 x 900.
//
//   study   picture-cover (place, product, service and portfolio pages; utility and docs pages not read): the share
//           of the first screen at 1440 under a picture under 45% FAILs (a waiver with its reason, like the others);
//           the share over all screens under 35% WARNs. When plan.json's picture idea is a type idea (family type:
//           the drawn wordmark or a page-wide word), the drawn word's own box counts as picture. A picture is an img, picture,
//           video, canvas, iframe, an svg of 200 x 200 or more (not in the nav, footer or a button), anything with a
//           background-image url that is no repeating tile, a grounds-kit ground of role picture that paints across its box (a
//           surface such as paper or limewash never counts: in a photo-beside hero only the photograph's box does), a Three.js host
//           ([data-three]) and a product window; text boxes, cards and flat colour are not. The study's strongest
//           pages keep a median 81% of the screen under a picture and 100% at the fold; round 14 kept 24%.
//           word-budget (WARN): the words in the page outside the nav, the footer and the site header over the
//           plan's budget by more than 25% (plan.json "words"; without a plan, 40 a screen over the page's sections).
//           (a product window's words are the product's: counted apart and named in the message)
//           scene-flat (WARN): on a page of five sections or more, fewer than two sections after the hero where one thing
//           holds the screen: a picture, film, canvas, product view or painting ground over 35% of 1440 x 900 at some scroll
//           position (a stage that grows or pins is measured as it scrolls), or one display line (5vw or more, half the
//           width). boxed-flood (WARN): more than half the sections after the hero are two or more panels or
//           cards (own fill, border or shadow) holding 30% of the section on a ground with no picture.
//           big-missing (FAIL): plan.json big { id, row, how } and no [data-big="<id>"] covers half the screen at its largest.
//           slab (WARN, kit-37): a section whose own ground, or one wide panel in it, is white or pale and differs from both
//           neighbours' grounds and every ground of the page. ground-flat (FAIL): plan.json colourIdea set and fewer than
//           two sections after the hero whose ground shows stand on a ground that is not white, cream or pale grey.
// Each WARN asks for the reason in the report when the page keeps it. --no-study skips the block. The block runs under
// --quick too (the gate always calls the checker with --quick, so until 8 Dec it never ran in a gate round).
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { wordBudget, planWords } from './lib/study-measure.mjs';
import { outOfBand, bandWords, coldOdd } from './lib/photo-band.mjs';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pictureGrounds = () => { try { return JSON.parse(fs.readFileSync(path.join(SKILL, 'assets', 'grounds', 'index.json'), 'utf8')).grounds.filter((g) => g.role === 'picture').map((g) => g.id); } catch { return []; } };

// ---------------------------------------------------------------- the in-page library (serialised: nothing from module scope)
export function studyLib(grounds, typeIdea = false) {
  if (window.__st) return 1;
  const SECTION = 'main > section, main > [role="region"], main > article, main > .section';
  const WINDOW = '[data-ui], .app-frame, [data-app], [data-window], .device, [data-device]';
  const OUT = 'nav, footer, button, [role="navigation"], [role="contentinfo"]';
  const CELL = 20;
  const shown = (el) => {
    if (!el || !el.isConnected) return false;
    if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2;
  };
  const sel = (el) => (el.id ? '#' + el.id : el.localName + ([...el.classList].slice(0, 2).map((c) => '.' + c).join('')));
  // a background picture: a url that is no repeating tile (a texture laid in squares of a few hundred px, the paper and
  // limewash grain, is flat colour with a tooth, never a picture)
  const tiled = (c) => { if (!/repeat|round|space/.test(c.backgroundRepeat.replace(/no-repeat/g, ''))) return false; const px = (c.backgroundSize.match(/[\d.]+px/g) || []).map(parseFloat); return px.length > 0 && px.every((v) => v < 600); };
  const bgPicture = (el) => { const c = getComputedStyle(el); return !!c.backgroundImage && /url\(/.test(c.backgroundImage) && !tiled(c); };
  const paints = (el) => bgPicture(el) || !!el.querySelector(':scope > canvas, :scope > .gr-canvas, :scope > .gr-layer, .gr-screen');
  // every picture element of the page (outer ones only: a picture inside another picture is not counted twice)
  const pictures = () => {
    const found = new Set();
    const add = (el, min = 6000) => { if (!shown(el) || el.closest(OUT)) return; const r = el.getBoundingClientRect(); if (r.width * r.height >= min) found.add(el); };
    for (const el of document.querySelectorAll('img, video, canvas, iframe')) add(el);
    // (an svg in a heading is lettering, the drawn wordmark: type, not a picture)
    for (const el of document.querySelectorAll('svg')) if ((!el.parentElement || !el.parentElement.closest('svg')) && !el.closest('h1, h2, h3, .tt-wordmark, [data-wordmark]')) add(el, 40000);
    // a grounds-kit ground counts whole only when its role is picture and it paints across its box (an image, a shader
    // canvas, its layers, the product screen); a surface (paper, limewash: role surface) never does, and in a photo-beside
    // hero on paper only the photograph's own box counts. (data-ground on <html> is system.css's page tone)
    for (const el of document.querySelectorAll('[data-ground]')) if (el !== document.documentElement && el !== document.body && grounds.includes(el.getAttribute('data-ground')) && paints(el)) add(el);
    for (const el of document.querySelectorAll('[data-three], ' + WINDOW)) add(el);
    // the dealt type idea's drawn word (the type kit's wordmark svg, the page-wide edge word) is that page's picture
    if (typeIdea) for (const el of document.querySelectorAll('.tt-wordmark svg, svg.tt-wordmark-svg, [data-wordmark] svg, .tt-edge')) add(el);
    let n = 0;
    for (const el of document.body.querySelectorAll('div, section, figure, a, span, header, li, article, main')) {
      if (++n > 8000) break;
      if (el.hasAttribute('data-ground')) continue;   // read above, by its role
      if (bgPicture(el)) add(el);
    }
    return [...found].filter((el) => ![...found].some((o) => o !== el && o.contains(el)));
  };
  // the share of the screen at scroll y under a picture (a 20 px grid, so overlapping pictures count once)
  const coverAt = async (y, els) => {
    scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const W = innerWidth, H = innerHeight, cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL), grid = new Uint8Array(cols * rows);
    for (const el of els) {
      const r = el.getBoundingClientRect();
      const x0 = Math.max(0, Math.floor(r.left / CELL)), x1 = Math.min(cols, Math.ceil(r.right / CELL)), y0 = Math.max(0, Math.floor(r.top / CELL)), y1 = Math.min(rows, Math.ceil(r.bottom / CELL));
      for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) grid[j * cols + i] = 1;
    }
    let on = 0; for (const v of grid) on += v;
    return on / grid.length;
  };
  window.__st = {
    async cover() {
      const els = pictures();
      const H = innerHeight, total = document.documentElement.scrollHeight, screens = Math.max(1, Math.min(30, Math.ceil((total - 2) / H)));
      const per = [];
      for (let k = 0; k < screens; k++) per.push(+(await coverAt(Math.min(k * H, total - H), els)).toFixed(2));
      scrollTo(0, 0);
      return { fold: per[0], mean: +(per.reduce((s, v) => s + v, 0) / per.length).toFixed(2), per, pictures: els.length, screens: +(total / H).toFixed(1) };
    },
    words() {
      const out = { words: 0, ui: 0, sections: document.querySelectorAll(SECTION).length || document.querySelectorAll('main section').length, screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1) };
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        const el = n.parentElement;
        if (!el || el.closest('script, style, template, noscript, nav, footer, [role="navigation"], [role="contentinfo"], .sr-only, .visually-hidden, [hidden]')) continue;
        if (el.closest('body > header, body > .header, body > .site-header')) continue;
        if (!shown(el)) continue;
        const k = String(n.nodeValue).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
        // the words of a product window or a drawn UI are the product's, not the page's copy: counted apart
        if (el.closest(WINDOW + ', .ui, [data-ui-loop], [data-m-loop]')) out.ui += k; else out.words += k;
      }
      return out;
    },
    // the page's sections as scenes: an architecture's wrapper of several sections counts each of them
    sections() {
      let secs = [];
      for (const el of document.querySelectorAll('main > *')) {
        if (!shown(el) || el.matches('script, style, template, link')) continue;
        const kids = [...el.querySelectorAll(':scope > section, :scope > article, :scope > .section')].filter(shown);
        if (!el.matches('section, article, .section, [role="region"]') && kids.length > 1) secs.push(...kids); else secs.push(el);
      }
      if (!secs.length) secs = [...document.querySelectorAll('main section')].filter((x) => !x.parentElement.closest('main section') && shown(x));
      return secs.filter((s) => s.getBoundingClientRect().height > 80);
    },
    // scene-flat and boxed-flood (v2.5.5, scene grammar): per section after the hero, the largest share of the 1440 x 900
    // screen one thing covers at any scroll position (a picture, a canvas, a video, a product view, a ground that paints
    // its box), and whether a display line owns it (one line of 5vw or more over half the screen's width: the plan's
    // display role, 5 to 7vw); then whether the section is a run of boxed panels or cards on a flat ground. A picture
    // holds the screen from 35% of it (a picture in the grid at 8 of 12 columns, about 830 x 560 at 1440): the clean
    // pass (owner on r20: pictures not too large) keeps pictures in the grid, never a poster on every screen
    async scenes() {
      const secs = this.sections();
      const hero = document.querySelector('main .hero, main [class*="hero"]');
      const heroSec = hero ? secs.find((s) => s.contains(hero) || hero.contains(s)) : secs[0];
      const W = innerWidth, H = innerHeight, all = pictures();
      const fill = (c) => { const m = c.backgroundColor.match(/[\d.]+/g); return !!m && (m.length < 4 || +m[3] > 0.05); };
      const rows = [];
      for (const s of secs) {
        if (s === heroSec) continue;
        // an architecture track's stage holds each step's picture beside the steps' sections (day-journey: div[data-ar-track]
        // > .ar-stage, then one section an hour): a picture in the track and in no other section is credited to every
        // section inside the track (fix-39 item 3a, r19 Chasa waived it)
        const trk = s.parentElement && s.parentElement.closest('[data-ar-track]');
        const els = all.filter((e) => s.contains(e) || e.contains(s) || (trk && trk.contains(e) && !secs.some((o) => o !== s && (o.contains(e) || e.contains(o)))));
        // a display line: a heading set at 5vw or more whose one line spans half the screen
        let type = 0, typeSel = '';
        for (const t of s.querySelectorAll('h1, h2, h3, p, span, div, figure, strong, em, b, i')) {
          if (!shown(t) || ![...t.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) continue;
          const fs = parseFloat(getComputedStyle(t).fontSize) || 0;
          if (fs < W * 0.05) continue;
          const r = t.getBoundingClientRect(), share = Math.min(r.width, W) / W;
          if (share >= 0.5 && share > type) { type = share; typeSel = sel(t); }
        }
        for (const svg of s.querySelectorAll('h1 svg, h2 svg, .tt-wordmark svg, svg.tt-wordmark-svg, [data-wordmark] svg')) {
          if (!shown(svg)) continue; const r = svg.getBoundingClientRect(), share = Math.min(r.width, W) / W;
          if (share >= 0.5 && r.height >= W * 0.05 && share > type) { type = share; typeSel = sel(svg); }
        }
        // the largest share of the screen one picture covers, over the section's scroll range (a stage that grows
        // as it is scrolled, a pinned one, a picture in flow)
        const sr = s.getBoundingClientRect(), top = sr.top + scrollY, bottom = sr.bottom + scrollY;
        let best = 0, bestSel = '';
        if (els.length) {
          const from = Math.max(0, top - H * 0.5), to = Math.max(from, Math.min(document.documentElement.scrollHeight - H, bottom - H * 0.5));
          // (eight steps at most a section, and none once one thing owns the screen: a pinned WebGL track on a CPU
          // Chrome draws slowly)
          const steps = Math.min(8, Math.max(1, Math.ceil((to - from) / (H * 0.5))));
          for (let k = 0; k <= steps && best < 0.35; k++) {
            scrollTo(0, from + (to - from) * k / steps);
            // (a scrubbed stage eases toward the scroll position: a few frames for it to arrive)
            await new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 140));
            for (const e of els) {
              const r = e.getBoundingClientRect();
              const a = Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0));
              if (a / (W * H) > best) { best = a / (W * H); bestSel = sel(e); }
            }
          }
        }
        // boxed: two or more panels or cards (a box with its own fill, border or shadow, 120 x 80 or more, under 90% of
        // the width) holding 30% or more of the section, on a ground with no picture
        const boxes = [];
        for (const b of s.querySelectorAll('article, li, div, figure, a, form, details, aside')) {
          if (!shown(b)) continue;
          const r = b.getBoundingClientRect(); if (r.width < 120 || r.height < 80 || r.width > W * 0.9) continue;
          const c = getComputedStyle(b);
          const boxed = fill(c) && c.backgroundColor !== getComputedStyle(s).backgroundColor || parseFloat(c.borderTopWidth) > 0 && parseFloat(c.borderLeftWidth) > 0 || c.boxShadow !== 'none';
          if (boxed && !boxes.some((o) => o.contains(b))) boxes.push(b);
        }
        const boxArea = boxes.reduce((t, b) => { const r = b.getBoundingClientRect(); return t + r.width * r.height; }, 0);
        const boxedFlat = boxes.length >= 2 && boxArea >= 0.3 * sr.width * sr.height && best < 0.35 && !bgPicture(s);
        rows.push({ sel: sel(s), scene: s.getAttribute('data-scene') || '', picture: +best.toFixed(2), pictureSel: bestSel, type: +type.toFixed(2), typeSel, boxes: boxes.length, boxed: boxedFlat, dominant: best >= 0.35 || type >= 0.5 });
      }
      scrollTo(0, 0);
      return { sections: secs.length, rows };
    },
    // fix-40 items 8 to 10, one walk at 1440: the largest text of the page (type-scale), the composed scenes' largest
    // heading, words cut inside a held stage (headings by the top edge or the nav; any text at its side by a clipping box
    // or the screen's edge, clean-4 item 3), void screens (pictures, canvases and text under 15% of the screen and no
    // text at 4.5vw), and the forms and practical scenes
    async fortyPass(kind) {
      const W = innerWidth, H = innerHeight, vw = (px) => +(px / W * 100).toFixed(1);
      const COMPOSED = '[data-scene]:not([data-scene="practical"]), [data-big], [data-ar-track], [data-signature]';
      const GHOST = '[aria-hidden="true"], [data-part="footer-ghost-name"], .sr-only, .visually-hidden';
      const own = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.nodeValue));
      const visible = (el) => !el.checkVisibility || el.checkVisibility({ visibilityProperty: true });
      // the size of each text: its font size, or a drawn word's (an svg with role="img" and a name in a heading or a
      // wordmark: its height over 0.72)
      const texts = [];
      for (const el of document.body.querySelectorAll('*')) {
        if (el.closest(GHOST + ', script, style, template, noscript')) continue;
        if (el instanceof SVGElement) {
          if (el.localName !== 'svg' || el.getAttribute('role') !== 'img' || !el.getAttribute('aria-label') || !el.closest('h1, h2, h3, .tt-wordmark, [data-wordmark], .hero__wm')) continue;
          const r = el.getBoundingClientRect(); if (r.width < 8 || !visible(el)) continue;
          texts.push({ el, size: r.height / 0.72, text: el.getAttribute('aria-label').slice(0, 40) }); continue;
        }
        if (!own(el) || !visible(el)) continue;
        const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
        texts.push({ el, size: parseFloat(getComputedStyle(el).fontSize) || 0, text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40) });
      }
      const top1 = texts.reduce((a, t) => (t.size > (a ? a.size : 0) ? t : a), null);
      const secs = this.sections();
      const hero = document.querySelector('main .hero, main [class*="hero"]');
      const heroSec = hero ? secs.find((s) => s.contains(hero) || hero.contains(s)) : secs[0];
      const after = secs.slice(secs.indexOf(heroSec) + 1);
      const scenes = after.filter((s) => s.matches(COMPOSED) || s.closest(COMPOSED) || s.querySelector('[data-big], [data-signature]')).map((s) => {
        const big = texts.filter((t) => s.contains(t.el) && t.el.closest('h1, h2, h3, .h-display, .h-statement, [class*="display"], [class*="statement"], strong, b, span, p, div, figure') ).reduce((m, t) => Math.max(m, t.size), 0);
        return { sel: sel(s), vw: vw(big) };
      });
      // forms and booking widgets outside the nav; the practical scenes and where they start. A shop's order pad is no
      // form scene (fix-42 item 6, r20 Halde: piece, glaze, how many): a form whose fields are only choice controls
      // (radio, checkbox, select, a count (a number field, or a text field with inputmode numeric), a range, an add or buy
      // button) and no field to type words into (text, email,
      // phone, a date, a textarea) is the shop's buying control; a booking widget (.hero-book, [data-book]) always counts
      const CHOICE = /^(radio|checkbox|number|range|hidden|submit|button|reset|image)$/i;
      const orderPad = (f) => f.matches('form') && !f.matches('.hero-book, [data-book]') && !f.querySelector('textarea, [contenteditable="true"], .hero-book, [data-book]') && [...f.querySelectorAll('input')].every((i) => CHOICE.test(i.getAttribute('type') || 'text') || /^(numeric|decimal)$/i.test(i.getAttribute('inputmode') || '')) && !!f.querySelector('input, select, button');
      const forms = [...document.querySelectorAll('form, .hero-book, [data-book]')].filter((f) => visible(f) && !orderPad(f) && !f.closest('nav, [role="navigation"], body > header, .nav') && !f.parentElement.closest('form, .hero-book, [data-book]') && f.getBoundingClientRect().height > 30)
        .map((f) => ({ sel: sel(f), y: +((f.getBoundingClientRect().top + scrollY) / H).toFixed(1) }));
      const heroEnd = heroSec ? heroSec.getBoundingClientRect().bottom + scrollY : H;
      const practical = after.filter((s) => s.matches('[data-scene="practical"]') || [...s.querySelectorAll('form')].some((f) => !orderPad(f)) || s.querySelector('.hero-book, [data-book], [data-pattern*="pricing"], .pricing, [class*="pricing"]'))
        .map((s) => ({ sel: sel(s), at: +(((s.getBoundingClientRect().top + scrollY) - heroEnd) / H).toFixed(1) }));
      // the walk: half a screen a step, a quarter while a stage is held (so every beat of a pinned or scrubbed stage is read)
      const cuts = new Map(), voids = [];
      const total = document.documentElement.scrollHeight;
      const heads = [...document.querySelectorAll('h1, h2, h3, .h-display, .h-statement')].filter((h) => !h.closest(GHOST));
      const pics = pictures();
      // (c) the held stages and the words in them: a text cut at its side by a box that clips it (overflow hidden or
      // clip) or by the screen's edge, at a resting beat (the same cut at two steps running; a row passing across the
      // screen moves between steps). r22 Tracewell: the slow bar grew past its window and "1.62 s" read "62 s"
      const NAV = 'body > header, header.nav, [role="banner"], body > nav, .nav';
      const holders = [...document.body.querySelectorAll('*')].filter((a) => { const p = getComputedStyle(a).position; return (p === 'sticky' || p === 'fixed') && !a.matches(NAV) && !a.closest(NAV + ', ' + GHOST); })
        .map((a) => ({ a, fixed: getComputedStyle(a).position === 'fixed', top: parseFloat(getComputedStyle(a).top) || 0, words: texts.filter((t) => !(t.el instanceof SVGElement) && a.contains(t.el) && !t.el.closest('[data-marquee], .marquee, [class*="marquee"], [data-ticker], [data-loop]')) }))
        .filter((h) => h.words.length);
      const sideCut = (el) => {
        const rg = document.createRange(); let r = null;
        for (const n of el.childNodes) if (n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.nodeValue)) { rg.selectNodeContents(n); const q = rg.getBoundingClientRect(); if (q.width && q.height) r = r ? { left: Math.min(r.left, q.left), right: Math.max(r.right, q.right), top: Math.min(r.top, q.top), bottom: Math.max(r.bottom, q.bottom) } : { left: q.left, right: q.right, top: q.top, bottom: q.bottom }; }
        if (!r || r.bottom <= 0 || r.top >= H || r.right - r.left < 6) return null;
        if (getComputedStyle(el).textOverflow === 'ellipsis') return null;
        let L = 0, R = W, by = "the screen's edge";
        for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
          const c = getComputedStyle(a);
          if (/auto|scroll/.test(c.overflowX)) return null;           // a row the visitor scrolls sideways
          if (c.textOverflow === 'ellipsis') return null;
          if (/hidden|clip/.test(c.overflowX)) { const b = a.getBoundingClientRect(); if (b.left > L) { L = b.left; by = sel(a); } if (b.right < R) { R = b.right; by = sel(a); } }
        }
        const left = L - r.left, right = r.right - R;
        if (left > 2 && r.right > L + 4) return { side: 'left', by: Math.round(left), under: by };
        if (right > 2 && r.left < R - 4) return { side: 'right', by: Math.round(right), under: by };
        return null;
      };
      const lastCut = new Map();
      for (let y = 0, n = 0; y <= total - H && n < 90; n++) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 140));
        let top = 0;
        for (const b of document.querySelectorAll('body > header, header.nav, [role="banner"], body > nav, .nav')) {
          const c = getComputedStyle(b), r = b.getBoundingClientRect();
          if ((c.position === 'fixed' || c.position === 'sticky') && r.top <= 1 && r.bottom > 0 && r.bottom < H * 0.3 && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.1) top = Math.max(top, r.bottom);
        }
        // (a) a heading inside a held stage (a sticky or fixed holder stuck at the top) cut by the top edge or the nav
        for (const h of heads) {
          if (!visible(h)) continue;
          let holder = null, stuckAt = 0, fixed = false; for (let a = h.parentElement; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if ((c.position === 'sticky' || c.position === 'fixed') && !a.matches('body > header, header.nav, [role="banner"], body > nav, .nav')) { holder = a; fixed = c.position === 'fixed'; stuckAt = parseFloat(c.top) || 0; break; } }
          if (!holder) continue;
          // held: a sticky stage stuck at its own top (not one scrolling in or away at the ends of its track)
          const hr = holder.getBoundingClientRect(); if ((!fixed && Math.abs(hr.top - stuckAt) > 2) || hr.bottom < H * 0.5) continue;
          let op = 1; for (let a = h; a && a !== document.documentElement; a = a.parentElement) op *= +getComputedStyle(a).opacity; if (op < 0.3) continue;
          const r = h.getBoundingClientRect(); if (r.width < 8 || r.right < 0 || r.left > W) continue;
          const edge = Math.max(top, hr.top);
          if (r.top < edge - 2 && r.bottom > edge + 4) { const k = (h.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 50); const by = Math.round(edge - r.top); if (!cuts.has(k) || cuts.get(k).by < by) cuts.set(k, { text: k, sel: sel(h), by, under: top && edge === top ? 'the nav' : 'the top edge', at: +(y / H).toFixed(1) }); }
        }
        // (b) a void screen: a 48 x 30 grid of what pictures, canvases and text boxes cover
        const G = 48, R = 30, grid = new Uint8Array(G * R); let bigText = false;
        const mark = (r) => { const x0 = Math.max(0, Math.floor(r.left / W * G)), x1 = Math.min(G, Math.ceil(r.right / W * G)), y0 = Math.max(0, Math.floor(r.top / H * R)), y1 = Math.min(R, Math.ceil(r.bottom / H * R)); for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) grid[yy * G + xx] = 1; };
        for (const e of pics) { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < H && r.width * r.height > 0) mark(r); }
        for (const t of texts) {
          const r = t.el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= H || r.right <= 0 || r.left >= W) continue;
          if (t.el instanceof SVGElement) mark(r); else { const rg = document.createRange(); rg.selectNodeContents(t.el); for (const q of rg.getClientRects()) mark(q); }
          if (t.size >= W * 0.045) bigText = true;
        }
        const cover = grid.reduce((a, v) => a + v, 0) / (G * R);
        const half = Math.abs(y / (H * 0.5) - Math.round(y / (H * 0.5))) < 0.01;   // voids are read every half screen only
        if (half && cover < 0.15 && !bigText) voids.push({ at: +(y / H).toFixed(1), cover: +cover.toFixed(2) });
        // (c) the words of the stages held at this step, cut at a side
        let holding = false;
        for (const h of holders) {
          const hr = h.a.getBoundingClientRect(); if ((!h.fixed && Math.abs(hr.top - h.top) > 2) || hr.bottom < H * 0.5 || hr.top > H * 0.5) continue;
          holding = true;
          for (const t of h.words) {
            if (!visible(t.el)) continue;
            const c = sideCut(t.el), k = t.el;
            const was = lastCut.get(k); lastCut.set(k, c ? { n, by: c.by } : null);
            if (!c || !was || was.n !== n - 1 || Math.abs(was.by - c.by) > 8) continue;
            let op = 1; for (let a = t.el; a && a !== document.documentElement; a = a.parentElement) op *= +getComputedStyle(a).opacity; if (op < 0.3) continue;
            const txt = (t.el.innerText || t.el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50), key = 'side ' + txt;
            if (!cuts.has(key) || cuts.get(key).by < c.by) cuts.set(key, { text: txt, sel: sel(t.el), by: c.by, side: c.side, under: c.under, at: +(y / H).toFixed(1) });
          }
        }
        y = holding ? y + H * 0.25 : (Math.floor(y / (H * 0.5) + 0.01) + 1) * H * 0.5;
      }
      scrollTo(0, 0);
      return { kind, top: top1 ? { sel: sel(top1.el), vw: vw(top1.size), px: Math.round(top1.size), text: top1.text } : null, scenes, cuts: [...cuts.values()], voids, forms, practical, screens: +(total / H).toFixed(1) };
    },
    // photo-grade (fix-40 item 11): each photograph's mean colour in CIELAB, read from its file through a canvas (64 px
    // wide), photographs only: no built still (data-source="built"), no 3D poster, app screen or drawing
    async grades() {
      const out = [];
      const lab = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; const R = f(r), G = f(g), B = f(b);
        const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
        const k = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); const fx = k(X), fy = k(Y), fz = k(Z); return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)]; };
      const seen = new Set();
      for (const img of document.querySelectorAll('main img')) {
        if (img.closest(WINDOW + ', [role="img"]:not(picture), .three, [data-three], [data-drawn], svg') || /^(built|drawn|render|illustration)/i.test(img.getAttribute('data-source') || '') || img.classList.contains('three-still') || img.classList.contains('three-poster')) continue;
        const src = img.currentSrc || img.src; if (!src || /\.svg(\?|$)|^data:image\/svg/i.test(src) || seen.has(src.replace(/-\d+(x\d+)?(\.\w+)$/, '$2'))) continue;
        // a picture not loaded yet (lazy, or hidden until its turn: an opening's crossing photograph, a slide) is read from its
        // file all the same, through a copy that loads now (2.5 s at most), so the opening's photographs count in the grade
        // and the one light (clean-6a, after motion-1)
        let pic = img;
        if (!img.complete || !img.naturalWidth) pic = await new Promise((res) => { const c = new Image(), t = setTimeout(() => res(null), 2500); c.onload = () => { clearTimeout(t); res(c); }; c.onerror = () => { clearTimeout(t); res(null); }; c.src = src; });
        if (!pic || !pic.naturalWidth) continue;
        const r = img.getBoundingClientRect(); if (r.width * r.height < 200 * 150 && pic.naturalWidth * pic.naturalHeight < 400 * 300) continue;
        seen.add(src.replace(/-\d+(x\d+)?(\.\w+)$/, '$2'));
        const w = 64, h = Math.max(1, Math.round(64 * pic.naturalHeight / pic.naturalWidth)), cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), cx = cv.getContext('2d', { willReadFrequently: true });
        try { cx.drawImage(pic, 0, 0, w, h); const d = cx.getImageData(0, 0, w, h).data; let L = 0, A = 0, Bb = 0, C = 0, n = 0;
          // its light for photo-band (clean-6a item 1, lib/photo-band.mjs lightOf): the opaque pixels' mean L* and b*, the
          // shares near white (L* 88+, chroma under 10) and near black (L* under 25), and the share it leaves transparent
          // (and its cold share, b* under -12, lib/photo-band.mjs COLD: clean-9c item 4)
          let oL = 0, oB = 0, on = 0, white = 0, dark = 0, clear = 0, ring = 0, ringWhite = 0, cold = 0;
          for (let i = 0; i < d.length; i += 4) { const q = lab(d[i], d[i + 1], d[i + 2]); L += q[0]; A += q[1]; Bb += q[2]; C += Math.hypot(q[1], q[2]); n++;
            if (d[i + 3] < 128) { clear++; continue; } oL += q[0]; oB += q[2]; on++; const wh = q[0] >= 88 && Math.hypot(q[1], q[2]) < 10; if (wh) white++; if (q[0] < 25) dark++; if (q[2] < -12) cold++;
            const x = (i / 4) % w, y = Math.floor(i / 4 / w); if (x < 3 || y < 3 || x >= w - 3 || y >= h - 3) { ring++; if (wh) ringWhite++; } }
          const tag = (img.closest('figure, picture') || img), sl = tag.id ? '#' + tag.id : tag.localName + [...tag.classList].slice(0, 2).map((c) => '.' + c).join('');
          out.push({ src: src.split('/').pop().slice(0, 50), sel: sl, L: +(L / n).toFixed(1), a: +(A / n).toFixed(1), b: +(Bb / n).toFixed(1), C: +(C / n).toFixed(1),
            light: on ? { lstar: +(oL / on).toFixed(1), bstar: +(oB / on).toFixed(1), white: +(white / on).toFixed(2), dark: +(dark / on).toFixed(2), edge: +(ringWhite / Math.max(1, ring)).toFixed(2), clear: +(clear / n).toFixed(2), cold: +(cold / on).toFixed(2) } : null });
        } catch { /* a picture from another origin: not read */ }
        if (out.length >= 24) break;
      }
      return { photos: out, grade: document.documentElement.getAttribute('data-grade') || '' };
    },
    // caption-box (fix-39 item 4): a text block whose own background is a solid or near-solid fill (alpha over 0.6)
    // and whose box lies inside a photograph or a film of a composed scene ([data-scene] not practical, [data-big],
    // [data-ar-track], [data-signature]), read at every half screen (a held stage changes its picture). Mocks, forms,
    // buttons and the nav are left out. Returns each such box with the picture it sits on
    // picture-bleed (clean-1 item 3): the sections after the hero that show a picture edge to edge at some scroll position
    // (an img, video or canvas whose visible box, clipped by its frames, covers over 90% of the screen's width and 70% of
    // its height); data-bleed marks the ones the plan granted
    async bleeds() {
      const secs = this.sections();
      const hero = document.querySelector('main .hero, main [class*="hero"]');
      const heroSec = hero ? secs.find((s) => s.contains(hero) || hero.contains(s)) : secs[0];
      const after = secs.filter((s) => s !== heroSec && (!heroSec || !!(heroSec.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)));
      const W = innerWidth, H = innerHeight, found = new Map();
      const seen = (e, stop) => {
        let b = e.getBoundingClientRect(), l = Math.max(b.left, 0), t = Math.max(b.top, 0), r = Math.min(b.right, W), d = Math.min(b.bottom, H);
        for (let a = e.parentElement; a && a !== stop.parentElement; a = a.parentElement) {
          const c = getComputedStyle(a);
          if (c.overflowX === 'visible' && c.overflowY === 'visible' && c.clipPath === 'none') continue;
          const k = a.getBoundingClientRect(); l = Math.max(l, k.left); t = Math.max(t, k.top); r = Math.min(r, k.right); d = Math.min(d, k.bottom);
        }
        return { w: Math.max(0, r - l), h: Math.max(0, d - t) };
      };
      const total = document.documentElement.scrollHeight;
      for (let y = 0, n = 0; y < total && n < 60; y += H * 0.5, n++) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 80));
        for (const s of after) {
          if (found.has(s)) continue;
          const sr = s.getBoundingClientRect();
          if (sr.bottom <= 0 || sr.top >= H) continue;
          for (const e of s.querySelectorAll('img, video, canvas')) {
            if (!shown(e) || e.closest(OUT)) continue;
            const v = seen(e, s);
            if (v.w > W * 0.9 && v.h > H * 0.7) { found.set(s, { sel: sel(s), marked: s.hasAttribute('data-bleed'), w: Math.round(v.w), h: Math.round(v.h) }); break; }
          }
        }
      }
      scrollTo(0, 0);
      return { sections: after.length, bleeds: [...found.values()] };
    },
    async captionBoxes() {
      const W = innerWidth, H = innerHeight, COMPOSED = '[data-scene]:not([data-scene="practical"]), [data-big], [data-ar-track], [data-signature]';
      const alpha = (c) => { const m = String(c).match(/[\d.]+/g); if (!m || /transparent/.test(c)) return 0; return m.length >= 4 ? +m[3] : 1; };
      const out = new Map(), pics = new Set();
      const total = document.documentElement.scrollHeight;
      for (let y = 0, n = 0; y < total && n < 40; y += H * 0.5, n++) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 120));
        const photos = [...document.querySelectorAll('img, video')].filter((e) => {
          if (!shown(e) || e.closest(WINDOW + ', ' + OUT + ', [role="img"]') || !e.closest(COMPOSED)) return false;
          let op = 1; for (let a = e; a && a !== document.documentElement; a = a.parentElement) op *= +getComputedStyle(a).opacity; if (op < 0.5) return false;
          const r = e.getBoundingClientRect(); return r.width >= 400 && r.height >= 260 && r.bottom > 0 && r.top < H;
        }).map((e) => ({ e, r: e.getBoundingClientRect() }));
        if (!photos.length) continue;
        for (const b of document.querySelectorAll('main div, main p, main figcaption, main span, main article, main aside, main header, main h1, main h2, main h3')) {
          if (out.has(b) || !shown(b) || b.closest(WINDOW + ', ' + OUT + ', form, a, [role="img"], .btn') || b.querySelector('img, video, canvas, input, select, textarea, button')) continue;
          const c = getComputedStyle(b);
          if (alpha(c.backgroundColor) <= 0.6 || /gradient/.test(c.backgroundImage)) continue;
          const t = (b.innerText || '').trim(); if (t.length < 12) continue;
          const r = b.getBoundingClientRect(); if (r.width < 120 || r.height < 40 || r.bottom <= 0 || r.top >= H) continue;
          const on = photos.find((p) => { if (b.contains(p.e) || p.e.contains(b)) return false; const iw = Math.max(0, Math.min(r.right, p.r.right) - Math.max(r.left, p.r.left)), ih = Math.max(0, Math.min(r.bottom, p.r.bottom) - Math.max(r.top, p.r.top)); return iw * ih >= 0.9 * r.width * r.height && r.width * r.height < 0.6 * p.r.width * p.r.height; });
          if (!on) continue;
          // (the first screen's picture, the most seen: one panel there is enough to tell)
          out.set(b, { sel: sel(b), pic: sel(on.e) + ' ' + (on.e.currentSrc || on.e.src || '').split('/').pop().slice(0, 40), fill: c.backgroundColor, text: t.slice(0, 40), hero: y === 0 && on.r.top < H * 0.5 });
          pics.add(on.e);
        }
      }
      scrollTo(0, 0);
      // the outer box only: a filled box inside another filled box on the same picture is one caption
      const boxes = [...out.entries()].filter(([b]) => ![...out.keys()].some((o) => o !== b && o.contains(b))).map(([, v]) => v);
      return { boxes, pictures: pics.size };
    },
    // slab and ground-flat (v2.5.5, kit-37): the ground each section stands on, measured as a visitor sees it (scene.js
    // mixes the page's ground as it scrolls): the section's own paint, else a box in it that paints most of it, else the
    // ground behind it; whether pictures hide that ground (70% of its visible part); and the pale panels in it (one box
    // with its own pale fill, 45% of the screen's width or more and 200px tall, outside pictures and product windows).
    // Colours as OKLab through a canvas, so every notation compares
    async grounds() {
      const secs = this.sections();
      const hero = document.querySelector('main .hero, main [class*="hero"]');
      const heroSec = hero ? secs.find((s) => s.contains(hero) || hero.contains(s)) : secs[0];
      const W = innerWidth, H = innerHeight, all = pictures();
      const cx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
      const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = String(c); cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const lab = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
        const [R, G, B] = [f(r), f(g), f(b)];
        const l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), q = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B);
        return [.2104542553 * l + .793617785 * m - .0040720468 * q, 1.9779984951 * l - 2.428592205 * m + .4505937099 * q, .0259040371 * l + .7827717662 * m - .808675766 * q].map((v) => +v.toFixed(4)); };
      // a box's own fill: an opaque background colour, else the mean of a gradient's colours (a url is a picture, not a ground)
      const own = (el) => {
        const c = getComputedStyle(el), bg = rgba(c.backgroundColor);
        if (bg[3] > .9) return bg;
        const im = c.backgroundImage || '';
        if (/gradient\(/.test(im) && !/url\(/.test(im)) {
          const stops = (im.match(/(?:rgba?|oklab|oklch|lab|lch|hsla?|color)\([^()]*\)|#[0-9a-f]{3,8}\b/gi) || []).map(rgba).filter((v) => v[3] > .5);
          if (stops.length) return [0, 1, 2].map((i) => Math.round(stops.reduce((t, v) => t + v[i], 0) / stops.length)).concat(1);
        }
        return null;
      };
      const behind = (el) => { for (let e = el; e; e = e.parentElement) { const o = own(e); if (o) return o; } return [255, 255, 255, 1]; };
      const hex = (v) => '#' + v.slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('');
      const OUTSIDE = 'img, picture, video, canvas, svg, iframe, button, input, select, textarea, nav, footer, [data-three], ' + WINDOW + ', .ui, [data-ui-loop]';
      const rows = [];
      for (const s of secs) {
        const sr0 = s.getBoundingClientRect(), top = sr0.top + scrollY, h = sr0.height;
        scrollTo(0, Math.max(0, h > H ? top - H * 0.15 : top + h / 2 - H / 2));
        await new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 120));
        const sr = s.getBoundingClientRect();
        const vis = Math.max(0, Math.min(sr.bottom, H) - Math.max(sr.top, 0)) * Math.max(0, Math.min(sr.right, W) - Math.max(sr.left, 0));
        // the ground: its own paint, a box that paints 70% of its visible part, else what is behind it
        let g = own(s), from = g ? 'own' : '';
        if (!g) for (const b of s.querySelectorAll(':scope > *, :scope > * > *')) {
          const r = b.getBoundingClientRect(), a = Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0)) * Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0));
          if (vis && a >= vis * .7 && !b.matches(OUTSIDE)) { const o = own(b); if (o) { g = o; from = 'box'; break; } }
        }
        if (!g) { g = behind(s.parentElement); from = 'page'; }
        // the share of its visible part under pictures (a 20 px grid)
        let covered = 0;
        if (vis) {
          const cols = Math.ceil(W / CELL), rws = Math.ceil(H / CELL), grid = new Uint8Array(cols * rws);
          for (const e of all) {
            if (!(s.contains(e) || e.contains(s))) continue;
            const r = e.getBoundingClientRect();
            const x0 = Math.max(0, Math.floor(Math.max(r.left, sr.left) / CELL)), x1 = Math.min(cols, Math.ceil(Math.min(r.right, sr.right) / CELL)), y0 = Math.max(0, Math.floor(Math.max(r.top, sr.top) / CELL)), y1 = Math.min(rws, Math.ceil(Math.min(r.bottom, sr.bottom) / CELL));
            for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) grid[j * cols + i] = 1;
          }
          let on = 0; for (const v of grid) on += v;
          covered = Math.min(1, on * CELL * CELL / vis);
        }
        // pale panels: one box with its own pale fill, wide and tall enough to read as a slab
        const panels = [];
        for (const b of s.querySelectorAll('div, form, article, aside, section, figure, ul, ol, dl, table')) {
          if (b.closest(OUTSIDE) || !shown(b)) continue;
          const r = b.getBoundingClientRect(); if (r.width < W * .45 || r.height < 200 || r.width > W * .98) continue;
          const o = own(b); if (!o) continue;
          const L = lab(o); if (L[0] < .86 || Math.hypot(L[1], L[2]) >= .05) continue;
          if (!panels.some((p) => p.el.contains(b))) panels.push({ el: b, c: o });
        }
        // accent-wide (clean-8a item 1): the coloured fields in it (a box with its own fill in a colour, OKLCH chroma .06 or
        // more, 40% of the screen wide and 60% of its height or more: a held stage's half, a colour panel), and the main
        // buttons on its ground (their fill and label), to read a colour block on a calm page
        const fields = [];
        for (const b of s.querySelectorAll('div, article, aside, figure, section')) {
          if (b === s || b.closest(OUTSIDE) || !shown(b)) continue;
          const r = b.getBoundingClientRect(); if (r.width < W * .4 || r.height < H * .6) continue;
          const o = own(b); if (!o) continue;
          const L = lab(o); if (Math.hypot(L[1], L[2]) < .06) continue;
          if (!fields.some((f) => f.el.contains(b))) fields.push({ el: b, c: o, w: r.width / W });
        }
        const btns = [];
        for (const b of s.querySelectorAll('a.btn, button.btn, .btn--primary, input[type="submit"]')) {
          if (btns.length >= 3 || !shown(b) || b.closest('nav, header, footer, ' + WINDOW)) continue;
          const c = getComputedStyle(b), f = rgba(c.backgroundColor); if (f[3] < .9) continue;
          btns.push({ sel: sel(b), bg: hex(f), lab: lab(f), ink: hex(rgba(c.color)), inkLab: lab(rgba(c.color)) });
        }
        rows.push({ el: s, sel: sel(s), scene: s.getAttribute('data-scene') || '', hero: s === heroSec, ground: hex(g), lab: lab(g), from, covered: +covered.toFixed(2),
          h: +(sr0.height / H).toFixed(2), held: !!(s.matches('[data-ar-track], [data-scroll="steps"]') || s.querySelector('[data-ar-track], [data-scroll="steps"], [data-stage]')),
          fields: fields.slice(0, 2).map((f) => ({ sel: sel(f.el), c: hex(f.c), lab: lab(f.c), w: +f.w.toFixed(2) })), btns,
          panels: panels.slice(0, 3).map((p) => ({ sel: sel(p.el), c: hex(p.c), lab: lab(p.c) })) });
      }
      // the page's grounds: the page's own (--p-bg, the body at the top) and every data-ground scene.js resolved (--sc-g)
      scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const page = [];
      const pb = getComputedStyle(document.documentElement).getPropertyValue('--p-bg').trim(); if (pb) { const v = rgba(pb); if (v[3] > .9) page.push(v); }
      { const v = behind(document.body); page.push(v); }
      for (const el of document.querySelectorAll('[data-ground]')) { if (el === document.documentElement) continue; const v = getComputedStyle(el).getPropertyValue('--sc-g').trim(); if (v) { const c = rgba(v); if (c[3] > .9) page.push(c); } }
      return { rows: rows.map(({ el, ...r }) => r), page: [...new Set(page.map(hex))].map((h) => ({ c: h, lab: lab([1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))) })),
        temper: document.documentElement.getAttribute('data-temper') || '', bg: pb && rgba(pb)[3] > .9 ? lab(rgba(pb)) : null };
    },
    // big-missing: the largest share of the 1440 x 900 screen the plan's big piece ([data-big="<id>"]) covers at any
    // scroll position, in flow or pinned: its pictures, canvas, video or product view, or, for a wordmark, its drawn word.
    // (clean-9d item 1: read from the top of the page down with the page's motion running, the piece and its parts taken
    // again at each position where they show. An opening may hide the hero once it has played (sheet-rises rests the hero
    // under the risen sheet at visibility hidden): r25 Osteria and Kalkhof FAILed "no element carries data-big" because
    // the walks before this one left the page scrolled past the opening, and both painted the hero back with a CSS line.
    // The first position is the top of the page, the opening at rest, so no builder defeats the opening to pass)
    async bigCover(id) {
      const marked = () => [...document.querySelectorAll('[data-big]')].filter((e) => e.getAttribute('data-big') === id);
      if (!marked().length) return { found: false, marked: [...document.querySelectorAll('[data-big]')].map((e) => e.getAttribute('data-big')) };
      const settle = () => new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 140));
      scrollTo(0, 0);
      await settle();
      // (a box is laid out under visibility hidden too: where the piece stands is read whether it shows now or not)
      const laid = marked().filter((e) => { const b = e.getBoundingClientRect(); return b.width > 2 && b.height > 2; });
      if (!laid.length) return { found: true, cover: 0, parts: 0, seen: false };
      const H = innerHeight;
      const partsNow = () => {
        const roots = marked().filter(shown), all = pictures(), parts = [];
        for (const r of roots) {
          const own = all.filter((e) => r.contains(e) || e === r || e.contains(r));
          if (own.length) parts.push(...own.filter((e) => r.contains(e) || e === r));
          if (r.matches('img, picture, video, canvas, svg, iframe, [data-three], [data-ui], .app-frame') || /wordmark/.test(id)) parts.push(r);
          for (const w of r.querySelectorAll('.tt-wordmark svg, svg.tt-wordmark-svg, [data-wordmark] svg, h1 svg, .tt-edge')) parts.push(w);
          if (!parts.length && own.length) parts.push(...own);
        }
        return parts;
      };
      const rs = laid.map((e) => e.getBoundingClientRect());
      const top = Math.min(...rs.map((r) => r.top)) + scrollY, bottom = Math.max(...rs.map((r) => r.bottom)) + scrollY;
      const from = Math.max(0, top - H), to = Math.max(from, Math.min(document.documentElement.scrollHeight - H, bottom));
      const steps = Math.min(20, Math.max(1, Math.ceil((to - from) / (H * 0.25))));
      let best = 0, most = 0;
      for (let k = 0; k <= steps && best < 0.95; k++) {
        scrollTo(0, from + (to - from) * k / steps);
        await settle();
        const parts = partsNow();
        most = Math.max(most, parts.length);
        if (parts.length) best = Math.max(best, await coverAt(scrollY, parts));
      }
      scrollTo(0, 0);
      return { found: true, cover: +best.toFixed(2), parts: most, seen: most > 0 };
    },
  };
  return 1;
}

const FOLD_MIN = 0.45;
// the plan's picture idea (plan.json picture: { id, family }), from the page's folder or the one above
const planPicture = (pageFile) => {
  if (!pageFile) return {};
  for (const dir of [path.dirname(pageFile), path.dirname(path.dirname(pageFile))]) { try { const p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')); if (p && p.picture) return p.picture; } catch { /* none here */ } }
  return {};
};
// the plan's photos line (scene-deal.mjs photoLines: "<n> photographs at most on this page"), read from the plan text
// next to the page; null when the plan names no count (the client's own photographs, an older plan)
export const planPhotos = (pageFile) => {
  if (!pageFile) return null;
  for (const dir of [path.dirname(pageFile), path.dirname(path.dirname(pageFile))]) {
    for (const f of ['plan.txt', 'plan-verbose.txt']) {
      let t = ''; try { t = fs.readFileSync(path.join(dir, '.taste-skill', f), 'utf8'); } catch { continue; }
      const m = /(\d+) photographs at most on this page/.exec(t);
      if (m) return +m[1];
    }
  }
  return null;
};
// the sections after the hero the plan deals a bleed (plan.json scenes[].bleed); null when the plan deals no scenes
export const planBleeds = (pageFile) => {
  if (!pageFile) return null;
  for (const dir of [path.dirname(pageFile), path.dirname(path.dirname(pageFile))]) {
    let p = null; try { p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')); } catch { continue; }
    return Array.isArray(p && p.scenes) && p.scenes.length ? p.scenes.slice(1).filter((s) => s && s.bleed).length : null;
  }
  return null;
};
const SCENES_MIN = 2, BIG_MIN = 0.5;
// the plan's big piece (v2.5.5: plan.json big: { id, row, how }); the older big moment ({ kind, row, hold, beat }) is no
// piece and is skipped, as is a plan without one (an older build)
export const planBig = (pageFile) => {
  if (!pageFile) return null;
  for (const dir of [path.dirname(pageFile), path.dirname(path.dirname(pageFile))]) {
    let p = null; try { p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')); } catch { continue; }
    for (const b of [p && p.bigPiece, p && p.piece, p && p.big]) if (b && typeof b.id === 'string' && b.id && typeof b.how === 'string') return { id: b.id, row: b.row || '', how: b.how };
    return null;
  }
  return null;
};
// the plan's colour idea (start.mjs writes plan.json colour { id, why, grounds, hex }; colourIdea, a name or { id|name, grounds }, colorIdea and
// palette.colourIdea read too); 'none' or an empty value is no idea, and a plan without the line is not held
export const planColour = (pageFile) => {
  if (!pageFile) return '';
  for (const dir of [path.dirname(pageFile), path.dirname(path.dirname(pageFile))]) {
    let p = null; try { p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')); } catch { continue; }
    const v = p && (p.colourIdea ?? p.colorIdea ?? p['colour idea'] ?? (p.colour && typeof p.colour === 'object' ? p.colour : undefined) ?? (p.palette && typeof p.palette === 'object' ? p.palette.colourIdea : undefined));
    const name = typeof v === 'string' ? v : v && typeof v === 'object' ? String(v.id || v.name || v.idea || '') : '';
    return /^\s*(none|no|off)?\s*$/i.test(name) ? '' : name.trim();
  }
  return '';
};
// OKLab: pale is a ground of lightness 0.86 or more and chroma under 0.05 (white, cream, paper, pale grey, a pale tint)
const pale = (lab) => lab[0] >= 0.86 && Math.hypot(lab[1], lab[2]) < 0.05;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const GROUNDS_MIN = 2;   // the colour idea's deal puts two scenes after the hero or more on a ground that is not pale
const SLAB_D = 0.045;   // white on cream is about 0.056; a step a card takes off its ground (item 1) about 0.035
// slab (WARN): a section whose own ground, or a wide pale panel in it, is pale and differs by more than SLAB_D from both
// neighbours' grounds, its own section's ground and every ground of the page. ground-flat (FAIL): the plan has a colour
// idea and fewer than two sections after the hero whose ground shows (pictures hide under 70% of it) stand on a ground
// that is not pale (the colour idea's deal gives two or more; one dark close is no colour idea)
export function groundFindings(G, colour) {
  const F = [];
  if (!G || !Array.isArray(G.rows)) return F;
  const rows = G.rows, page = (G.page || []).map((p) => p.lab);
  const far = (lab, list) => list.every((o) => dist(lab, o) > SLAB_D);
  rows.forEach((r, i) => {
    const near = [rows[i - 1], rows[i + 1]].filter(Boolean).map((n) => n.lab);
    // (a ground another section of the page also takes is one of the page's grounds: a band it repeats is no slab)
    const others = rows.filter((o, j) => Math.abs(j - i) > 1).map((o) => o.lab);
    if (pale(r.lab) && (r.from === 'own' || r.from === 'box') && near.length && far(r.lab, near) && far(r.lab, page) && far(r.lab, others)) {
      F.push({ check: 'slab', sev: 'WARN', id: 0, sel: r.sel, text: '',
        msg: `${r.sel} paints its own pale ground ${r.ground} between ${near.length > 1 ? 'grounds' : 'the ground'} ${[rows[i - 1], rows[i + 1]].filter(Boolean).map((n) => n.ground).join(' and ')}, a colour none of the page's grounds (${(G.page || []).map((p) => p.c).join(', ')}) has: a pale panel dropped into the page`,
        fix: studyMod.fixes.slab });
      return;
    }
    const p = r.panels.find((x) => far(x.lab, [r.lab, ...near]) && far(x.lab, page));
    if (p) F.push({ check: 'slab', sev: 'WARN', id: 0, sel: r.sel, text: '',
      msg: `${r.sel} holds a pale panel ${p.sel} (${p.c}) on its ground ${r.ground}, a colour none of the page's grounds (${(G.page || []).map((x) => x.c).join(', ')}) has: a white or pale slab in a ${pale(r.lab) ? 'pale' : 'coloured or dark'} page`,
      fix: studyMod.fixes.slab });
  });
  if (colour) {
    const after = rows.filter((r, i) => !r.hero && i > rows.findIndex((x) => x.hero));
    const shown = after.filter((r) => r.covered < 0.7);
    const strong = shown.filter((r) => !pale(r.lab));
    // (colour blocks on a calm page are one muted section in the brand colour, clean-8a item 1: one section on a colour
    // holds the idea; a near-black close alone still does not)
    const one = /^colou?r[- ]blocks$/i.test(String(colour)) && G.temper !== 'loud' && shown.some((r) => !pale(r.lab) && Math.hypot(r.lab[1], r.lab[2]) >= BLOCK_READ.coloured);
    if (shown.length >= 2 && strong.length < GROUNDS_MIN && !one) F.push({ check: 'ground-flat', sev: 'FAIL', id: 0, sel: '(the page)', text: '',
      msg: `the plan's colour idea is ${colour} and ${strong.length ? `only ${strong.length} of the ${shown.length} sections after the hero whose ground shows (${strong.map((r) => r.sel + ' ' + r.ground).join(', ')}) stands` : `all ${shown.length} sections after the hero whose ground shows stand on white, cream or pale grey`}${strong.length ? ' on a ground that is not white, cream or pale grey' : ''} (${[...new Set(shown.filter((r) => pale(r.lab)).map((r) => r.ground))].slice(0, 5).join(', ')}${strong.length ? ' on the rest' : ''}): the page holds no colour idea; ${GROUNDS_MIN} at least, as the deal gives them (one in a colour for colour blocks on a calm page)`,
      fix: studyMod.fixes['ground-flat'] });
  }
  return F;
}
// accent-wide (FAIL; clean-8a item 1, lib/calm-colour.mjs; r24 Tracewell: #pricing and #close in safety orange, salmon
// buttons on the rust scene.js deepened it to, "a dead lower half"; Feld: six crimson frames, its held stage's half
// oxblood): on a calm page (no data-temper="loud") a ground in a colour (OKLCH chroma .06 or more, not the page's own) is
// the brand colour as a ground: one section of about 1.2 screens at most (1.3 read), muted (chroma .12 at most read, at
// lightness .26 to .82), never on a held stage or its half; its main button reads 4.5:1 and is no lighter tint of the
// ground's own hue. A coloured box 40% of the screen wide and 60% of it tall in a section is a block of that section.
// The glaze grounds of a thrown piece (the plan's colour idea) are the goods' own colours on its stage, not a block
export const BLOCK_READ = { coloured: 0.06, screens: 1.3, cMax: 0.12, lMin: 0.26, lMax: 0.82 };
const relLumHex = (h) => { const v = [1, 3, 5].map((i) => parseInt(String(h).slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const ratioHex = (a, b) => { const x = relLumHex(a), y = relLumHex(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export function blockFindings(G, colour = '') {
  const F = [];
  if (!G || !Array.isArray(G.rows) || G.temper === 'loud' || /glaze/i.test(String(colour))) return F;
  const main = G.bg || (G.page && G.page[0] && G.page[0].lab) || null;
  const C = (l) => Math.hypot(l[1], l[2]), hue = (l) => (Math.atan2(l[2], l[1]) * 180 / Math.PI + 360) % 360;
  const tinted = (l) => Array.isArray(l) && C(l) >= BLOCK_READ.coloured && !(main && dist(l, main) < 0.03);
  const blocks = [];
  for (const r of G.rows) {
    if (r.covered < 0.7 && tinted(r.lab)) blocks.push({ sel: r.sel, c: r.ground, lab: r.lab, h: r.h || 0, held: !!r.held, btns: r.btns || [] });
    else for (const f of r.fields || []) if (tinted(f.lab)) blocks.push({ sel: r.sel + ' ' + f.sel, c: f.c, lab: f.lab, h: r.h || 0, held: !!r.held, half: true, btns: [] });
  }
  if (!blocks.length) return F;
  const fix = studyMod.fixes['accent-wide'], name = (b) => b.sel + ' ' + b.c;
  const screens = blocks.reduce((t, b) => t + b.h, 0);
  if (blocks.length > 1 || screens > BLOCK_READ.screens) F.push({ check: 'accent-wide', sev: 'FAIL', id: 0, sel: blocks.map((b) => b.sel).slice(0, 4).join(', '), text: '', fix,
    msg: `a calm page stands ${blocks.length > 1 ? blocks.length + ' sections' : 'a section'} on a colour (${blocks.map(name).join(', ')}) over ${screens.toFixed(1)} screens: the brand colour as a ground takes one section of about 1.2 screens at most (never the pricing and the close together)` });
  for (const b of blocks) {
    const c = C(b.lab), L = b.lab[0];
    if (c > BLOCK_READ.cMax || L < BLOCK_READ.lMin || L > BLOCK_READ.lMax) F.push({ check: 'accent-wide', sev: 'FAIL', id: 0, sel: b.sel, text: '', fix,
      msg: `${name(b)} is too strong a colour for a calm page's ground (OKLCH chroma ${c.toFixed(3)}, lightness ${L.toFixed(2)}; a muted ground keeps chroma .11 at most, lightness .28 to .80): the saturated accent stays on the buttons, the links and one figure` });
    if (b.held || b.half || b.h >= 1.8) F.push({ check: 'accent-wide', sev: 'FAIL', id: 0, sel: b.sel, text: '', fix,
      msg: `${name(b)} puts a colour on ${b.half ? 'half of the screen' : 'a section'}${b.held || b.h >= 1.8 ? ' of a held stage (' + b.h.toFixed(1) + ' screens)' : ''}: never the brand colour as a ground on a held stage or its half; its chapters take a photograph or a tone of the page's own ground` });
    for (const t of b.btns) {
      const r = ratioHex(t.bg, t.ink), tint = C(t.lab) >= 0.05 && c >= 0.05 && Math.min(Math.abs(hue(t.lab) - hue(b.lab)), 360 - Math.abs(hue(t.lab) - hue(b.lab))) < 25 && t.lab[0] > L + 0.05;
      if (r < 4.5 || tint) F.push({ check: 'accent-wide', sev: 'FAIL', id: 0, sel: t.sel, text: '', fix,
        msg: `the button ${t.sel} on ${name(b)} ${tint ? 'is a lighter tint of the ground\'s own hue (' + t.bg + ')' : ''}${tint && r < 4.5 ? ' and ' : ''}${r < 4.5 ? 'reads ' + r.toFixed(2) + ':1 (' + t.ink + ' on ' + t.bg + ')' : ''}: on a colour the button fills with the ground's ink and takes the ground for its label, 4.5:1 or more` });
    }
  }
  return F;
}
const UTILITY = /^(privacy( policy| notice)?|datenschutz(erkl(ä|ae)rung)?|terms( of (use|service|sale)| and conditions)?|agb|imprint|impressum|legal( notice)?|credits|cookies?( policy)?|docs?|documentation|changelog|api( reference)?|status|404|not found)$/i;

// photo-grade: three photographs or more whose mean b* (warm to cool) spans 10 or more, or whose mean chroma spans 14
export function gradeFindings(PG) {
  const P = PG.photos || []; if (P.length < 3) return [];
  const span = (k) => { const v = P.map((p) => p[k]); return { lo: Math.min(...v), hi: Math.max(...v), d: +(Math.max(...v) - Math.min(...v)).toFixed(1) }; };
  const b = span('b'), c = span('C');
  if (b.d < 10 && c.d < 14) return [];
  const warm = P.reduce((m, p) => (p.b > m.b ? p : m)), cool = P.reduce((m, p) => (p.b < m.b ? p : m)), grey = P.reduce((m, p) => (p.C < m.C ? p : m)), rich = P.reduce((m, p) => (p.C > m.C ? p : m));
  const parts = [b.d >= 10 ? `warmth b* ${b.lo} to ${b.hi} (spread ${b.d}: ${warm.src} warmest, ${cool.src} coolest)` : '', c.d >= 14 ? `colourfulness chroma ${c.lo} to ${c.hi} (spread ${c.d}: ${rich.src} richest, ${grey.src} greyest)` : ''].filter(Boolean);
  return [{ check: 'photo-grade', sev: 'WARN', id: 0, sel: '(the page)', text: '', msg: `${P.length} photographs in more than one grade, measured in their files: ${parts.join('; ')}${PG.grade ? `; the page's data-grade="${PG.grade}" filter evens them only in part` : ''}`, fix: studyMod.fixes['photo-grade'] }];
}

// photo-band (clean-6a item 1; r23 Osteria: a tagliatelle nest cut out on studio white beside dim evening rooms, "two
// grades" to both critics): each photograph outside the plan's one light (plan.json grade { id, light }; lib/photo-band.mjs):
// a FAIL for one, now that photos.mjs grades every photograph into it (clean-8b item 1; r24 Kalkhof: an orange sauna at
// b* 33 beside cold white eggs at -1, both inside the old band; the grade's window holds a warm page at b* 3 to 16). A
// cut-out on a transparent ground stands in the page's light and is not judged
export function bandFindings(PG, band) {
  if (!PG || !band) return [];
  const P = PG.photos || [], odd = new Map(coldOdd(P.map((p) => p.light), band).map((x) => [x.i, x.why]));
  const off = P.map((p, i) => ({ p, why: [outOfBand(p.light, band, true), odd.get(i) || ''].filter(Boolean).join('; ') })).filter((x) => x.why);
  if (!off.length) return [];
  return [{ check: 'photo-band', sev: 'FAIL', id: 0, sel: off.slice(0, 3).map((x) => x.p.sel || x.p.src).join(', '), text: '',
    msg: `${off.length} photograph${off.length > 1 ? 's' : ''} outside the plan's one light (${bandWords(band)}), measured in their files: ${off.slice(0, 4).map((x) => `${x.p.src}: ${x.why}`).join('; ')}`, fix: studyMod.fixes['photo-band'] }];
}
// photo-band, ungraded (clean-11b item 10; r27 Kalkhof: "snapshots in three grades" although the grade step ran): on a
// page whose photographs were graded (assets/img/original/grade.json, photos.mjs grade), a photograph on the page that
// is not in the graded set (added outside fetch, a stand-in from the kit's library, a frame copied in by hand) stands
// in its own light: a FAIL for it. A page with no grade record is not judged here
export function ungradedFindings(PG, pageFile) {
  if (!PG || !pageFile) return [];
  let rec = null;
  for (const dir of [path.dirname(pageFile), path.dirname(path.dirname(pageFile))]) { try { rec = JSON.parse(fs.readFileSync(path.join(dir, 'assets', 'img', 'original', 'grade.json'), 'utf8')); break; } catch { /* none here */ } }
  if (!rec || !Array.isArray(rec.photos)) return [];
  const graded = new Set(rec.photos.flatMap((p) => (Array.isArray(p.files) ? p.files : [])).map((n) => String(n).toLowerCase()));
  const off = (PG.photos || []).filter((p) => p.src && !graded.has(String(p.src).toLowerCase()));
  if (!off.length) return [];
  return [{ check: 'photo-band', sev: 'FAIL', id: 0, sel: off.slice(0, 3).map((p) => p.sel || p.src).join(', '), text: '',
    msg: `${off.length} photograph${off.length > 1 ? 's' : ''} on the page not through the grade (${off.slice(0, 4).map((p) => p.src + ' b* ' + p.b).join(', ')}; assets/img/original/grade.json grades ${graded.size} files): every photograph passes through photos.mjs grade (fetch runs it), a winter frame too, graded into the page's light`, fix: studyMod.fixes['photo-band'] }];
}
// the plan's one light (start.mjs writes plan.json grade { id, temp, sat, light }); null on a plan without it
export const planBand = (pageFile) => {
  if (!pageFile) return null;
  for (const dir of [path.dirname(pageFile), path.dirname(path.dirname(pageFile))]) {
    let p = null; try { p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')); } catch { continue; }
    const g = p && p.grade;
    return g && (g.light === 'day' || g.light === 'low') ? { light: g.light, temp: g.id === 'warm' ? 'warm' : g.id === 'mono' ? null : 'neutral' } : null;
  }
  return null;
};

// fix-40 items 8 to 10 from the walk above
export function fortyFindings(X) {
  const F = [];
  const top = X.top ? `the largest is ${X.top.sel} "${X.top.text}" at ${X.top.vw}vw (${X.top.px}px at 1440)` : 'no text found';
  // type-scale (clean-1 item 4, replacing fix-40's type-event FAIL at 9vw: the owner wants clean pages, not giant words
  // everywhere): a WARN that keeps the hierarchy. No line on the page reaches 3.5vw (nothing carries it), or two composed
  // scenes or more after the hero set a heading or display line over 7vw (section headings sit at 3.5 to 5vw, the hero
  // headline up to 7vw)
  if (!X.top || X.top.vw < 3.5) F.push({ check: 'type-scale', sev: 'WARN', id: 0, sel: X.top ? X.top.sel : '(the page)', text: '', msg: `no visible text on the page reaches 3.5vw at 1440, so no headline leads (aria-hidden words and the ghost footer not counted): ${top}`, fix: studyMod.fixes['type-scale'] });
  const loud = X.scenes.filter((s) => s.vw > 7);
  if (loud.length >= 2) F.push({ check: 'type-scale', sev: 'WARN', id: 0, sel: loud.slice(0, 4).map((s) => s.sel).join(', '), text: '', msg: `${loud.length} composed scenes after the hero set a heading or display line over 7vw (${loud.slice(0, 6).map((s) => `${s.sel} ${s.vw}vw`).join(', ')}); giant type in scene after scene reads loud, not clean`, fix: studyMod.fixes['type-scale'] });
  for (const c of X.cuts.slice(0, 4)) F.push({ check: 'stage-cut', sev: 'FAIL', id: 0, sel: c.sel, text: c.text, msg: c.side ? `"${c.text}" is cut ${c.by}px at its ${c.side} by ${c.under} inside a held stage at ${c.at} screens of scroll (a resting beat: the same cut two steps running)` : `"${c.text}" is cut ${c.by}px under ${c.under} inside a held stage at ${c.at} screens of scroll`, fix: studyMod.fixes['stage-cut'] });
  if (X.voids.length) F.push({ check: 'void-screen', sev: 'WARN', id: 0, sel: '(the page)', text: '', msg: `${X.voids.length} scroll step${X.voids.length > 1 ? 's' : ''} at 1440 where pictures, canvases and text cover under 15% of the screen and no text reaches 4.5vw: at ${X.voids.slice(0, 6).map((v) => `${v.at} screens (${Math.round(v.cover * 100)}%)`).join(', ')}`, fix: studyMod.fixes['void-screen'] });
  const tool = /\btool\b/i.test(X.kind || '');
  if (X.forms.length > 1) F.push({ check: 'forms-twice', sev: 'WARN', id: 0, sel: X.forms.slice(0, 4).map((f) => f.sel).join(', '), text: '', msg: `${X.forms.length} forms or booking widgets outside the nav: ${X.forms.slice(0, 5).map((f) => `${f.sel} at ${f.y} screens`).join(', ')}; one form scene a page (with the nav action and the close's button)`, fix: studyMod.fixes['forms-twice'] });
  const early = X.practical.filter((p) => p.at < 3);
  if (!tool && early.length) F.push({ check: 'forms-twice', sev: 'WARN', id: 0, sel: early[0].sel, text: '', msg: `a practical scene starts ${early[0].at} screens after the hero (${early.map((p) => p.sel).join(', ')}): forms, booking bars, timetables and prices come after the first three screens of the story`, fix: studyMod.fixes['forms-twice'] });
  return F;
}

// stage-beats (clean-6b items 1 to 3; r23: Tracewell f5 showed the next step's heading at .38 under the one the screen
// was at, Nordlicht's and Feld's held columns the same at .62 and .78, Feld's captions 20px beside a picture that fills
// the stage). Runs in the page, motion on, at 1440: every held stage of the kit's architectures ([data-ar-track]; the
// zoom, whose change is its box, and the growing line left out) and of the motion kit (a data-scroll="steps" part that
// holds its [data-stage]: clean-7 item 2) walked a quarter screen a step while its track covers the screen, each step
// read once its transitions have ended (a resting step). Its beats are its [data-ar-step]s (or [data-step]s) with
// words, or a sideways row's panels. It returns, per track: the resting steps where two beats' words show at 30%
// opacity or more on the screen (under the nav, inside every box that clips them), each beat's largest line, the held
// picture's box at each step (the largest picture of a sticky or fixed holder stuck at its place, as its clipping boxes
// show it) and whether it reaches a side of the screen at every step. An opening move ([data-opening] and the section it lays
// on, [data-op-next]) is left alone: its words and pictures cross by design and rest stacked once it is done.
export async function stageBeatsWalk() {
  const H = innerHeight, W = innerWidth;
  const NAV = 'body > header, header.nav, [role="banner"], body > nav, .nav';
  const SKIP = '[aria-hidden="true"], [data-ui], svg, .sr-only, .visually-hidden, script, style, noscript, template, [data-opening], [data-op-next]';
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was|m)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 90)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const opacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  // the box an element is seen in: its own, cut by every ancestor that clips (overflow other than visible)
  const clipped = (el, r) => {
    let L = r.left, T = r.top, R = r.right, B = r.bottom;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (c.overflowX === 'visible' && c.overflowY === 'visible') continue;
      const q = a.getBoundingClientRect();
      if (c.overflowX !== 'visible') { L = Math.max(L, q.left); R = Math.min(R, q.right); }
      if (c.overflowY !== 'visible') { T = Math.max(T, q.top); B = Math.min(B, q.bottom); }
    }
    return { left: L, top: T, right: R, bottom: B, width: Math.max(0, R - L), height: Math.max(0, B - T) };
  };
  const navBottom = () => {
    let top = 0;
    for (const b of document.querySelectorAll(NAV)) { const c = getComputedStyle(b), r = b.getBoundingClientRect(); if ((c.position === 'fixed' || c.position === 'sticky') && r.top <= 1 && r.bottom > 0 && r.bottom < H * 0.3 && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.1) top = Math.max(top, r.bottom); }
    return top;
  };
  // the words of a beat that a visitor sees at this scroll position: text lines on the screen under the nav, inside the
  // boxes that clip them, at 30% opacity or more
  const seenWords = (beat, top) => {
    const tw = document.createTreeWalker(beat, NodeFilter.SHOW_TEXT), rg = document.createRange();
    let op = 0, text = '';
    for (let n; (n = tw.nextNode());) {
      if (!/[\p{L}\p{N}]/u.test(n.nodeValue)) continue;
      const el = n.parentElement; if (!el || el.closest(SKIP) || el.matches('.ar-plate')) continue;
      rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) {
        if (q.width < 3 || q.height < 3) continue;
        const c = clipped(el, q), lo = Math.max(c.top, top), hi = Math.min(c.bottom, H);
        if (hi - lo < q.height * 0.5 || Math.min(c.right, W) - Math.max(c.left, 0) < 6) continue;
        const o = opacity(el); if (o < 0.3) continue;
        if (o > op) op = o;
        if (text.length < 40) text = (text + ' ' + n.nodeValue.trim().replace(/\s+/g, ' ')).trim();
        break;
      }
    }
    return op ? { op: Math.round(op * 100) / 100, text: text.slice(0, 40) } : null;
  };
  // the largest line of a beat (its words' font size), read once
  const largest = (beat) => { let px = 0, text = ''; const tw = document.createTreeWalker(beat, NodeFilter.SHOW_TEXT); for (let n; (n = tw.nextNode());) { if (!/[\p{L}\p{N}]/u.test(n.nodeValue)) continue; const el = n.parentElement; if (!el || el.closest(SKIP) || el.matches('.ar-plate')) continue; const f = parseFloat(getComputedStyle(el).fontSize) || 0; if (f > px) { px = f; text = n.nodeValue.trim().replace(/\s+/g, ' ').slice(0, 40); } } return { px: Math.round(px * 10) / 10, text }; };
  const PIC = 'img, video, canvas, picture, [data-ui], [role="img"], [data-ar-state], .ar-cam';
  const heldPicture = (track) => {
    let best = null;
    for (const h of track.querySelectorAll('*')) {
      const c = getComputedStyle(h); if (c.position !== 'sticky' && c.position !== 'fixed') continue;
      if (h.matches(NAV) || h.closest(NAV) || h.closest('[data-opening], [data-op-next]')) continue;
      const hr = h.getBoundingClientRect(); if (hr.height < H * 0.35) continue;
      if (c.position === 'sticky' && Math.abs(hr.top - (parseFloat(c.top) || 0)) > 2) continue;   // held: stuck at its place
      for (const p of h.querySelectorAll(PIC)) {
        if (p.closest('[data-opening], [data-op-next]') || opacity(p) < 0.3) continue;
        const b = clipped(p, p.getBoundingClientRect()); const a = b.width * Math.max(0, Math.min(b.bottom, H) - Math.max(b.top, 0));
        if (a < W * H * 0.06) continue;
        if (!best || a > best.a) best = { a, sel: sel(h) + ' ' + sel(p), x: Math.round(b.left), r: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height) };
      }
    }
    return best;
  };
  const out = [];
  const tracks = [...document.querySelectorAll('[data-ar-track]')].filter((t) => !t.parentElement.closest('[data-ar-track]') && !t.matches('.ar-zoom, [data-ar-two], [data-ar-track="line"], [data-opening], [data-op-next]'));
  // the motion kit's held steps (clean-7 item 2): a data-scroll="steps" part that is on (a desktop with motion) and holds
  // its [data-stage] (the stage, or a box round it inside the part, sticky or fixed, a fifth of the screen tall or more);
  // its beats are its [data-step]s. A part whose stage is hidden or not held is a list that marks its row, never a stage
  const heldStage = (p) => {
    const st = p.querySelector('[data-stage]'); if (!st || getComputedStyle(st).display === 'none') return false;
    const r = st.getBoundingClientRect(); if (r.width < 40 || r.height < H * 0.2) return false;
    for (let a = st; a && a !== p.parentElement; a = a.parentElement) if (/^(sticky|fixed)$/.test(getComputedStyle(a).position)) return true;
    return false;
  };
  const stepParts = [...document.querySelectorAll('[data-scroll="steps"].m-steps-on')].filter((p) => !p.closest('[data-ar-track], [data-opening], [data-op-next]') && heldStage(p));
  for (const t of [...tracks, ...stepParts]) {
    const sideways = t.getAttribute('data-ar-track') === 'sideways', steps = t.matches('[data-scroll="steps"]');
    const row = sideways ? (t.querySelector('.ar-sideways__row') || [...t.querySelectorAll('*')].find((e) => /auto|scroll/.test(getComputedStyle(e).overflowX) && e.children.length > 1)) : null;
    const beats = (sideways ? (row ? [...row.children] : []) : [...t.querySelectorAll(steps ? '[data-step]' : '[data-ar-step]')].filter((s) => !s.parentElement.closest(steps ? '[data-step]' : '[data-ar-step]')))
      .filter((b) => !b.closest('[data-opening], [data-op-next]') && largest(b).px > 0);
    const r0 = t.getBoundingClientRect(), y0 = Math.max(0, Math.round(r0.top + scrollY)), y1 = Math.round(r0.bottom + scrollY - H);
    if (y1 - y0 < H * 0.5) continue;   // shorter than a screen and a half: nothing is held
    // (the half panel and the backdrop hold a picture to the screen's edge by design: their edge is not read)
    const T = { sel: sel(t), kind: steps ? 'steps' : t.getAttribute('data-ar-track') || t.getAttribute('data-own') || '', beats: beats.length, steps: 0, two: [], sizes: beats.map((b) => largest(b)), boxes: [], edge: 0, held: 0, flush: t.matches('.ar-half, .ar-backdrop'), shown: [], empty: [], grounds: [] };
    for (let y = y0, k = 0; y <= y1 + 2 && k < 48; y += Math.round(H / 4), k++) {
      scrollTo(0, Math.min(y, y1)); await settle();
      const at = Math.round((scrollY / H) * 100) / 100, top = navBottom();
      T.steps++;
      const seen = beats.map((b, i) => ({ i, w: seenWords(b, top) })).filter((x) => x.w);
      if (seen.length >= 2) T.two.push({ at, beats: seen.map((x) => ({ n: x.i, op: x.w.op, text: x.w.text })) });
      // (clean-8b item 2) the resting steps that show a beat's words, and the ones that show none
      if (seen.length) T.shown.push(k); else T.empty.push({ k, at });
      // (clean-8b item 3) the ground the stage stands on at this step, as sRGB: its own fill or the first under it
      { const st = t.querySelector('.ar-stage, [data-stage]') || t; let g = '';
        for (let a = st; a; a = a.parentElement) { const c = getComputedStyle(a).backgroundColor; if (c && !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c) && !/\/ 0\)$/.test(c)) { g = c; break; } }
        if (g) { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillStyle = g; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; T.grounds.push({ at, rgb: [d[0], d[1], d[2]] }); } }
      if (!sideways) {
        const p = heldPicture(t);
        if (p) { T.held++; T.boxes.push({ at, ...p }); if (p.x <= 1 || p.r >= W - 1) T.edge++; }
      }
    }
    out.push(T);
  }
  scrollTo(0, 0); await settle();
  return { vw: W, vh: H, tracks: out };
}

// sRGB 0..255 as OKLCh { l, c, h } (h in degrees); a warm ground: a hue of 20 to 110 degrees with some colour (a cream,
// a sand, a brown); a grey: chroma under GREY_C (clean-8b item 3)
export function oklchOf([r, g, b]) {
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const R = lin(r), G = lin(g), B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const h = (Math.atan2(Bb, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, Bb), h: h < 0 ? h + 360 : h };
}
export const GREY_C = 0.012;
export const warmGround = (q) => !!q && q.c >= 0.004 && q.h >= 20 && q.h <= 110;
// ground-grey on a dark stage (clean-9c item 2; r25 Tracewell f8-9: a request's 2.31 seconds drifted from near-black
// rgb(38 37 30) to an olive-brown rgb(58 55 44) before the white pricing, "keep one ground"): the dusk path belongs to a
// light place page; a hold that starts on a dark ground (OKLab L under DRIFT.dark) keeps it, and a resting step whose
// ground lies more than DRIFT.far (OKLab) from the first FAILs
export const DRIFT = { dark: 0.5, far: 0.03 };
const okDist = (p, q) => Math.hypot(p.l - q.l, p.c * Math.cos(p.h * Math.PI / 180) - q.c * Math.cos(q.h * Math.PI / 180), p.c * Math.sin(p.h * Math.PI / 180) - q.c * Math.sin(q.h * Math.PI / 180));
export function groundDriftFindings(t) {
  const G = ((t && t.grounds) || []).map((g) => ({ ...g, ...oklchOf(g.rgb) }));
  if (G.length < 2 || G[0].l >= DRIFT.dark) return [];
  const far = G.map((g) => ({ ...g, d: okDist(g, G[0]) })).filter((g) => g.d > DRIFT.far);
  if (!far.length) return [];
  const most = far.reduce((m, g) => (g.d > m.d ? g : m));
  return [{ check: 'ground-grey', sev: 'FAIL', id: 0, sel: t.sel, text: '', fix: studyMod.fixes['ground-drift'],
    msg: `${t.sel}: the held stage starts on a dark ground, rgb(${G[0].rgb.join(' ')}), and drifts to rgb(${most.rgb.join(' ')}) at ${most.at} screens of scroll (OKLab ${most.d.toFixed(3)} from it; ${far.length} of ${G.length} resting steps past ${DRIFT.far}): on a dark page the ground holds through the stage, the dusk path is a light place page's (r25 Tracewell f8-9: near-black to olive-brown)` }];
}
const BEAT_MIN_PX = 22;   // a beat's largest line at 1440: the kit sets it at --ar-beat (24px and up, about 32 at 1440)
const BOX_JUMP = 0.1;     // a held picture's width between two resting steps: a camera scales 1.0 to 1.08 at most
// the findings of stageBeatsWalk: two beats at once (FAIL), a beat whose largest line is under 22px (WARN), a held
// picture whose box jumps (FAIL), a held picture at the screen's side edge at every resting step of its hold (WARN)
export function stageBeatFindings(X) {
  const F = [], fix = (k) => studyMod.fixes[k];
  for (const t of (X && X.tracks) || []) {
    if (t.two.length) {
      const a = t.two[0];
      F.push({ check: 'stage-beats', sev: 'FAIL', id: 0, sel: t.sel, text: a.beats[0].text, fix: fix('stage-beats'),
        msg: `${t.sel}: two beats' words on the screen at once at ${t.two.length} of ${t.steps} resting steps of the held stage, first at ${a.at} screens of scroll: ${a.beats.map((b) => `"${b.text}" (opacity ${b.op})`).join(' and ')}; one beat at a time, the outgoing beat's words gone before the incoming beat's appear (both above 30% at no resting step)` });
    }
    const small = t.sizes.map((s, i) => ({ ...s, i })).filter((s) => s.px > 0 && s.px < BEAT_MIN_PX);
    if (small.length) F.push({ check: 'stage-beats', sev: 'WARN', id: 0, sel: t.sel, text: small[0].text, fix: fix('stage-beats-size'),
      msg: `${t.sel}: ${small.length} of its ${t.beats} beats set their largest line under ${BEAT_MIN_PX}px at 1440 (${small.slice(0, 4).map((s) => `"${s.text}" ${s.px}px`).join(', ')}): a caption beside a picture that holds the stage reads as a label` });
    for (let i = 1; i < t.boxes.length; i++) {
      const a = t.boxes[i - 1], b = t.boxes[i], lo = Math.min(a.w, b.w), hi = Math.max(a.w, b.w);
      if (lo > 0 && hi / lo - 1 > BOX_JUMP) {
        F.push({ check: 'stage-beats', sev: 'FAIL', id: 0, sel: t.sel, text: '', fix: fix('stage-beats-box'),
          msg: `${t.sel}: the held picture's box changes from ${a.w}px wide (${a.x} to ${a.r}) to ${b.w}px (${b.x} to ${b.r}) between the resting steps at ${a.at} and ${b.at} screens (${Math.round((hi / lo - 1) * 100)}%; a camera scales 1.0 to 1.08 inside its frame, the frame keeps its size and place)` });
        break;
      }
    }
    // wordless-screen (clean-8b item 2; r24 Feld f3: chapter-half's panel held a photograph beside an empty crimson half
    // between two chapters): a resting step of the hold, between the first and the last that show a beat, with no
    // beat's words on the screen
    const shown = t.shown || [], gap = (t.empty || []).filter((e) => shown.length && e.k > shown[0] && e.k < shown.at(-1));
    if (gap.length) F.push({ check: 'wordless-screen', sev: 'FAIL', id: 0, sel: t.sel, text: '', fix: fix('wordless-screen'),
      msg: `${t.sel}: no beat's words on the screen at ${gap.length} resting step${gap.length > 1 ? 's' : ''} of the held stage between two beats (at ${gap.slice(0, 4).map((e) => e.at).join(', ')} screens of scroll, walked a quarter screen a step): the next beat's words cross in as the last leave, never a half or a ground left empty (r24 Feld f3)` });
    // ground-grey (clean-8b item 3; r24 Osteria f7: the held evening went from cream to a dark brown through a dead grey,
    // #c9c5c1, the page ground mixed with a fifth of the ink): the hold starts on a warm ground and a resting step stands
    // on a mid-tone grey (OKLab L .35 to .84, chroma under .012)
    const G = (t.grounds || []).map((g) => ({ ...g, ...oklchOf(g.rgb) }));
    if (G.length >= 2 && warmGround(G[0])) {
      const grey = G.filter((g) => g.l >= 0.35 && g.l <= 0.84 && g.c < GREY_C);
      if (grey.length) F.push({ check: 'ground-grey', sev: 'FAIL', id: 0, sel: t.sel, text: '', fix: fix('ground-grey'),
        msg: `${t.sel}: the held stage's ground passes a neutral grey between warm grounds: rgb(${grey[0].rgb.join(' ')}) (OKLCH ${grey[0].l.toFixed(2)} ${grey[0].c.toFixed(3)}) at ${grey.slice(0, 4).map((g) => g.at).join(', ')} screens of scroll, after rgb(${G[0].rgb.join(' ')}); a warm path keeps its hue through a taupe or a sand (r24 Osteria f7)` });
    }
    F.push(...groundDriftFindings(t));
    if (!t.flush && t.held >= 3 && t.edge === t.held) F.push({ check: 'stage-beats', sev: 'WARN', id: 0, sel: t.sel, text: '', fix: fix('stage-beats-edge'),
      msg: `${t.sel}: the held picture runs to the side of the screen at every resting step of its hold (${t.boxes[0].sel}, ${t.boxes[0].x} to ${t.boxes[0].r} of ${X.vw}px): a held picture stands in the grid, never edge to edge for the whole hold` });
  }
  return F;
}

// wordless-screen (clean-8b item 2; r24: the critics counted every frame with no words as dead: Kalkhof f9 a grey stub
// and a hill, Osteria f2 the opening mid-move with the ravioli alone (the intro's words waited for 0.85 of the move), Feld
// f3 an empty crimson half between two beats). Runs in the page, motion on, at 1440: the page walked half a screen a step
// from half a screen down (the hero's first screen is the hero's), each step read once its transitions have ended. A step
// has words when a line of text of 16px or more is on the screen under the nav, at 30% opacity or more, inside every box
// that clips it and under no picture; a held stage's beat ([data-ar-step], [data-step], an opening's [data-op-say]) counts
// its own words at any size. The nav, aria-hidden words and scripts never count. Returns each step: where, whether it has
// words, its first line, and the section at the screen's middle
export async function wordlessWalk() {
  const H = innerHeight, W = innerWidth, MIN = 16;
  const NAV = 'body > header, header.nav, [role="banner"], body > nav, .nav';
  const SKIP = '[aria-hidden="true"], svg, .sr-only, .visually-hidden, script, style, noscript, template, title';
  const BEAT = '[data-ar-step], [data-step], [data-op-say]';
  const MEDIA = 'img, video, canvas, picture';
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
      if (c.clipPath && c.clipPath !== 'none') { const q = a.getBoundingClientRect(); const m = /^inset\(([-\d.]+)px(?: ([-\d.]+)px)?(?: ([-\d.]+)px)?(?: ([-\d.]+)px)?/.exec(c.clipPath); if (m) { const t = +m[1], rr = m[2] === undefined ? t : +m[2], b = m[3] === undefined ? t : +m[3], l = m[4] === undefined ? rr : +m[4]; L = Math.max(L, q.left + l); R = Math.min(R, q.right - rr); T = Math.max(T, q.top + t); B = Math.min(B, q.bottom - b); } }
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
  // a picture over the line's middle (a held picture, a photograph of the next section laid over it): the line is not read
  const under = (el, x, y) => { for (const h of document.elementsFromPoint(x, y)) { if (h === el || h.contains(el) || el.contains(h)) return false; if (h.matches(MEDIA) && opacity(h) > 0.5) return true; } return false; };
  const words = (top) => {
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), rg = document.createRange();
    for (let n; (n = tw.nextNode());) {
      if (!/[\p{L}\p{N}]{2}/u.test(n.nodeValue)) continue;
      const el = n.parentElement; if (!el || el.closest(SKIP) || el.closest(NAV)) continue;
      const px = parseFloat(getComputedStyle(el).fontSize) || 0;
      if (px < MIN && !el.closest(BEAT)) continue;
      rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) {
        if (q.width < 6 || q.height < 6 || q.bottom <= top || q.top >= H || q.right <= 0 || q.left >= W) continue;
        const c = clipped(el, q), lo = Math.max(c.top, top, 0), hi = Math.min(c.bottom, H);
        if (hi - lo < q.height * 0.5 || Math.min(c.right, W) - Math.max(c.left, 0) < 6) continue;
        if (opacity(el) < 0.3) break;
        const x = Math.min(W - 1, Math.max(0, (Math.max(c.left, 0) + Math.min(c.right, W)) / 2)), y = (lo + hi) / 2;
        if (under(el, x, y)) continue;
        return { text: n.nodeValue.trim().replace(/\s+/g, ' ').slice(0, 40), px: Math.round(px) };
      }
    }
    return null;
  };
  const middle = () => { const hit = document.elementsFromPoint(W / 2, H / 2).find((e) => e.closest('main > *, body > section')); const s = hit && (hit.closest('main > *') || hit.closest('body > section')); return s ? sel(s) : ''; };
  const max = Math.max(0, document.documentElement.scrollHeight - H), steps = [];
  for (let k = 1; k < 80; k++) {
    const y = Math.min(max, Math.round(k * H / 2));
    scrollTo(0, y); await settle();
    const w = words(navBottom());
    steps.push({ at: Math.round((scrollY / H) * 100) / 100, words: !!w, text: w ? w.text : '', px: w ? w.px : 0, sec: middle() });
    if (y >= max) break;
  }
  scrollTo(0, 0); await settle();
  return { vh: H, steps };
}
// two steps in a row with no words: a FAIL for each run (the first four), naming the sections and what the screen shows
export function wordlessFindings(X) {
  const F = [];
  if (!X || !Array.isArray(X.steps)) return F;
  const runs = [];
  let cur = null;
  for (const s of X.steps) {
    if (!s.words) { if (!cur) runs.push(cur = []); cur.push(s); } else cur = null;
  }
  for (const r of runs.filter((x) => x.length >= 2).slice(0, 4)) F.push({ check: 'wordless-screen', sev: 'FAIL', id: 0, sel: [...new Set(r.map((s) => s.sec).filter(Boolean))].slice(0, 3).join(', ') || '(the page)', text: '', fix: studyMod.fixes['wordless-screen'],
    msg: `${r.length} steps in a row with no line of text of 16px or more on the screen, from ${r[0].at} to ${r.at(-1).at} screens of scroll (walked half a screen a step at 1440, motion on${r[0].sec ? '; ' + [...new Set(r.map((s) => s.sec).filter(Boolean))].join(', ') + ' at the middle' : ''}): a screen with a picture and no words reads as dead (r24 Kalkhof f9, Osteria f2, Feld f3)` });
  return F;
}

// picture-overlap (clean-6b item 5; r23 Osteria f8: the wine photograph's foot ran onto the room photograph below it, no
// air between them; f2 and Feld f2: a strip of the hero left on the screen). Runs in the page, motion on, at 1440: the
// page walked half a screen a step, each step read once its transitions have ended. At each resting step (a) every two
// photographs or films on the screen (120 x 80 or more as their clipping boxes show them, at 30% opacity or more) that
// overlap, or that touch with no air between them from two sections; a collage (.ly-collage, [data-overlap],
// [data-collage], the collage and triptych heroes), a held stage's own pictures (one [data-ar-track]) and an opening move
// (the hero's [data-opening] and its [data-op-next]) are left alone; (b) a fixed or sticky part of the hero (a strip of thumbnails, a caption bar, a
// booking bar) still on the screen once the hero has left it (the bar dealt to ride under the nav, .book-ride, aside).
export async function pictureOverlapWalk() {
  const H = innerHeight, W = innerWidth;
  const NAV = 'body > header, header.nav, [role="banner"], body > nav, .nav';
  const COLLAGE = '.ly-collage, [data-overlap], [data-collage], .hero--collage, .hero--triptych';
  const OPENING = '[data-opening], [data-op-next]';
  const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].filter((c) => !/^(is|was)-/.test(c)).slice(0, 2).map((c) => '.' + c).join(''));
  const where = (el) => { const s = el.closest('main > *, footer, body > section'); const own = el.closest('figure, picture') || el; return (s && s !== own ? sel(s) + ' ' : '') + sel(own); };
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => {
    await frames(); await new Promise((r) => setTimeout(r, 90)); await frames();
    const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && (!a.timeline || a.timeline === document.timeline));
    await Promise.race([Promise.all(run.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1600))]);
    await frames();
  };
  const opacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= parseFloat(c.opacity); } return o; };
  const clipped = (el) => {
    const r = el.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (c.overflowX !== 'visible') { const q = a.getBoundingClientRect(); L = Math.max(L, q.left); R = Math.min(R, q.right); }
      if (c.overflowY !== 'visible') { const q = a.getBoundingClientRect(); T = Math.max(T, q.top); B = Math.min(B, q.bottom); }
    }
    return { left: L, top: T, right: R, bottom: B };
  };
  const navBottom = () => {
    let top = 0;
    for (const b of document.querySelectorAll(NAV)) { const c = getComputedStyle(b), r = b.getBoundingClientRect(); if ((c.position === 'fixed' || c.position === 'sticky') && r.top <= 1 && r.bottom > 0 && r.bottom < H * 0.3 && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.1) top = Math.max(top, r.bottom); }
    return top;
  };
  const section = (el) => el.closest('main > *, footer, body > section') || document.body;
  const pics = [...document.querySelectorAll('img, video')].filter((e) => !e.closest('[data-ui], svg, nav, [role="navigation"], dialog, template, [aria-hidden="true"]') && !/^data:image\/svg|\.svg(\?|#|$)/i.test(e.currentSrc || e.src || ''));
  const hero = (() => { const h = document.querySelector('main .hero, main [class*="hero"]'); return h ? (h.closest('main > *') || h) : document.querySelector('main > section'); })();
  const heroParts = hero ? [...hero.querySelectorAll('*')].filter((e) => { const p = getComputedStyle(e).position; return (p === 'fixed' || p === 'sticky') && !e.closest('.book-ride, [data-ride], ' + OPENING) && !e.matches(NAV) && !e.closest(NAV); }) : [];
  const laps = new Map(), strips = new Map();
  const total = document.documentElement.scrollHeight;
  for (let y = 0, k = 0; y <= total - H + 2 && k < 60; y += Math.round(H / 2), k++) {
    scrollTo(0, Math.min(y, total - H)); await settle();
    const at = Math.round((scrollY / H) * 100) / 100, top = navBottom();
    const seen = [];
    for (const e of pics) {
      if (e.closest(OPENING)) continue;
      const b = clipped(e), lo = Math.max(b.top, top), hi = Math.min(b.bottom, H);
      if (Math.min(b.right, W) - Math.max(b.left, 0) < 120 || hi - lo < 80) continue;
      if (opacity(e) < 0.3) continue;
      seen.push({ e, b: { left: Math.max(b.left, 0), right: Math.min(b.right, W), top: lo, bottom: hi }, sec: section(e), track: e.closest('[data-ar-track]'), lap: e.closest(COLLAGE) });
    }
    for (let i = 0; i < seen.length; i++) for (let j = i + 1; j < seen.length; j++) {
      const a = seen[i], c = seen[j];
      if (a.e.contains(c.e) || c.e.contains(a.e)) continue;
      if ((a.lap && a.lap === c.lap) || (a.track && a.track === c.track)) continue;
      const w = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), h = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
      let how = '';
      if (w > 4 && h > 4) how = `overlap ${Math.round(w)} x ${Math.round(h)}px`;
      else if (a.sec !== c.sec && ((w >= 80 && h > -3) || (h >= 80 && w > -3))) how = 'touch with no air between them';
      if (!how) continue;
      const key = where(a.e) + '|' + where(c.e);
      if (!laps.has(key)) laps.set(key, { a: where(a.e), b: where(c.e), how, at });
    }
    if (hero && hero.getBoundingClientRect().bottom <= top + 1) {
      for (const p of heroParts) {
        const r = p.getBoundingClientRect(); if (r.width < 40 || r.height < 20 || r.bottom <= top || r.top >= H || opacity(p) < 0.3) continue;
        if (!strips.has(p)) strips.set(p, { sel: sel(hero) + ' ' + sel(p), at, box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] });
      }
    }
  }
  scrollTo(0, 0); await settle();
  return { laps: [...laps.values()], strips: [...strips.values()] };
}
export function pictureOverlapFindings(X) {
  const F = [];
  if (!X) return F;
  for (const l of X.laps.slice(0, 4)) F.push({ check: 'picture-overlap', sev: 'FAIL', id: 0, sel: l.a + ', ' + l.b, text: '', fix: studyMod.fixes['picture-overlap'],
    msg: `two photographs ${l.how} at ${l.at} screens of scroll: ${l.a} and ${l.b}; a picture over another picture reads as a collision (a collage, data-overlap, and a held stage's own pictures aside)` });
  for (const s of X.strips.slice(0, 3)) F.push({ check: 'picture-overlap', sev: 'FAIL', id: 0, sel: s.sel, text: '', fix: studyMod.fixes['picture-overlap-strip'],
    msg: `${s.sel}, a fixed or sticky part of the hero (${s.box[2]} x ${s.box[3]}px at ${s.box[0]}, ${s.box[1]}), is still on the screen at ${s.at} screens of scroll, after the hero has left it` });
  return F;
}

export const studyMod = {
  id: 'study', phase: 'pass',
  checks: [
    { id: 'picture-cover', sev: 'FAIL', what: 'a place, product, service or portfolio page under a picture for less than 45% of the first screen at 1440 (FAIL) or 35% of all screens (WARN); the studied pages: 100% and 81%' },
    { id: 'word-budget', sev: 'WARN', what: 'more words outside the nav and footer than the plan\'s budget plus 25% (about 40 a screen)' },
    { id: 'scene-flat', sev: 'WARN', what: 'a page of five sections or more where fewer than two sections after the hero have one thing that holds the screen (a picture, film, canvas or product view over 35% of 1440 x 900 at some scroll position, or a display line of 5vw over half the width)' },
    { id: 'boxed-flood', sev: 'WARN', what: 'more than half the sections after the hero are boxed panels or cards on a flat ground' },
    { id: 'slab', sev: 'WARN', what: 'a section whose own ground, or a wide panel in it, is white or pale and differs from both neighbours\' grounds and every ground of the page (a pale panel dropped into a coloured or cream page)' },
    { id: 'ground-flat', sev: 'FAIL', what: 'the plan has a colour idea (plan.json colourIdea) and fewer than two sections after the hero whose ground shows stand on a ground that is not white, cream or pale grey (one for colour blocks)' },
    { id: 'accent-wide', sev: 'FAIL', what: 'on a calm page (not loud) a ground in a colour (OKLCH chroma .06 or more, not the page\'s own) on more than one section or 1.3 screens, a saturated one (chroma over .12), one on a held stage or its half, or a button on it under 4.5:1 or a lighter tint of its hue (the pixel share of the accent stays a WARN of the finish check)' },
    { id: 'type-scale', sev: 'WARN', what: 'no visible text on the page reaches 3.5vw at 1440 (no headline leads), or two composed scenes or more after the hero set a heading or display line over 7vw' },
    { id: 'stage-cut', sev: 'FAIL', what: 'words inside a held stage cut at a beat at 1440: a heading or display line by the top edge or the nav, any text at its side by a box that clips it or by the edge of the screen (read every quarter screen of the hold)' },
    { id: 'void-screen', sev: 'WARN', what: 'a scroll step at 1440 where pictures, canvases and text cover under 15% of the screen and no text reaches 4.5vw' },
    { id: 'stage-beats', sev: 'FAIL', what: 'a held stage of the architecture or of the motion kit (data-scroll="steps") walked a quarter screen a step at 1440, motion on: two beats’ words on the screen at 30% opacity or more at one resting step, or the held picture’s box changing width by more than 10% between two resting steps (FAIL); a beat whose largest line is under 22px, or a held picture at the screen’s side edge for the whole hold (WARN)' },
    { id: 'ground-grey', sev: 'FAIL', what: 'a held stage that starts on a warm ground (a cream, a sand, a brown: a hue of 20 to 110 degrees) and stands on a neutral grey mid-tone at a resting step (OKLab L .35 to .84, chroma under .012), or one that starts on a dark ground (OKLab L under .5) and drifts from it by more than .03 at a resting step, walked a quarter screen a step at 1440, motion on' },
    { id: 'wordless-screen', sev: 'FAIL', what: 'at 1440, motion on, walked half a screen a step from half a screen down: two steps in a row with no line of text of 16px or more on the screen (under the nav, 30% opacity or more, under no picture; a held stage’s beat counts its own words at any size)' },
    { id: 'picture-overlap', sev: 'FAIL', what: 'at 1440, motion on, walked half a screen a step: two photographs or films that overlap, or touch with no air between them from two sections, at a resting step (a collage, data-overlap, a held stage’s own pictures and an opening move aside); a fixed or sticky part of the hero still on the screen after the hero has left it' },
    { id: 'forms-twice', sev: 'WARN', what: 'more than one form or booking widget outside the nav, or a practical scene within the first three screens after the hero (not on a tool); the order pad of a shop (choice controls only: radio, select, a count, an add button; no text, email or phone field) is no form scene' },
    { id: 'photo-grade', sev: 'WARN', what: 'three photographs or more whose mean warmth (Lab b*) spans 10 or more, or whose mean chroma spans 14 or more' },
    { id: 'photo-band', sev: 'FAIL', what: 'a photograph outside the plan’s one light (plan.json grade light: daylight or low light; the grade’s warmth: b* 3 to 16 on a warm page, -4 to 9 on a neutral one), or on a warm page one whose cold part (b* under -12, a blue sky) is 15% of it or more in a set whose median holds 5% at most, measured in its file; a cut-out on a transparent ground is not judged' },
    { id: 'photo-count', sev: 'WARN', what: 'more photographs on the page than the plan’s photos line allows' },
    { id: 'photo-radius', sev: 'WARN', what: 'photographs in the grid with more than one corner: square ones beside rounded ones, two radii, or a shaped corner on one picture (an arch, one corner rounded; circles and pictures edge to edge aside)' },
    { id: 'caption-box', sev: 'WARN', what: 'captions in a filled panel (a fill over 0.6 alpha) over the photographs or films of composed scenes, on two pictures or more or on the picture of the first screen' },
    { id: 'picture-bleed', sev: 'WARN', what: 'more than two sections after the hero show a picture edge to edge (over 90% of the width and 70% of the height of the 1440 x 900 screen)' },
    { id: 'big-missing', sev: 'FAIL', what: 'the plan deals a big piece (plan.json big: { id, row, how }) and no [data-big="<id>"] covers half the 1440 x 900 screen at its largest moment' },
  ],
  fixes: {
    'picture-cover': 'let the plan\'s picture idea fill the hero and come back full bleed once or twice (references/picture-idea.md); a framed photo on a pale ground is not a picture moment. The drawn word of a dealt type idea counts as picture; a first screen that stays type-led without one waives the FAIL with its reason; a page that keeps the page-wide WARN says why in the report',
    'word-budget': 'cut sentences before sections until the page sits near the plan\'s words line; a picture says what a paragraph would. A page that keeps it says why in the report',
    'scene-flat': 'build the plan\'s scenes: in two sections after the hero let one thing hold the screen (a photograph in the grid at 8 of 12 columns or wider, the product or the app\'s screen large, or the plan\'s display line), with few words beside it; boxed panels only where the page is practical (a form, prices, questions, hours)',
    'boxed-flood': 'keep panels and cards to the practical scenes (a form, prices, questions, hours): build the other sections as scenes, one picture or line of type owning each',
    slab: 'let the section stand on the page\'s ground or a ground of the colour idea (data-ground with a palette token): a practical scene takes it by itself (scene.css); a panel is a small step off its ground (var(--surface), var(--card)), never white on cream, dark or brand colour. A page that keeps it says why in the report',
    'ground-flat': 'give two scenes after the hero or more the colour idea\'s grounds (data-ground="<palette token>" from the plan\'s colour idea line: a brand-colour block, a dark stage, a passing day, one field, ink and paper), with the ink that reads on them; colour blocks on a calm page take one scene',
    'accent-wide': 'keep the brand colour as a ground to the one scene the plan\'s colour idea deals it (about 1.2 screens, a muted colour), every other section on the page\'s ground or the idea\'s near-neutral one; a saturated accent goes on the buttons, the links and one figure, never under a section; on a colour the button is the kit\'s brand pair (filled with the ink, the ground for its label: system.css does it for a scene on data-ground="--p-accent")',
    'type-scale': 'keep one calm scale: the hero headline the largest line, up to about 7vw; section and scene headings at 3.5 to 5vw (two lines at most); quiet and practical sections smaller still. One display word a page at most, where the story turns on it (references/system.md, Type)',
    'stage-cut': 'keep every word of a held stage whole at every beat: headings below the nav and the top edge (start the stage under the nav, top: var(--nav)); the peak highlights where it sits (the part lit, the rest dimmed, its number beside it) and never grows past its window or the screen (references/motion.md, The peak)',
    'stage-beats-size': 'set each beat’s own line at the kit’s beat size (--ar-beat, 24px and up, about 32px at 1440: an h3 in the step) and the beat that carries the page’s peak at the statement size (.h-statement); a body line sits under it, never alone',
    'stage-beats-box': 'keep the held picture or window one size and place for the whole hold: the states cross in one frame of one size (absolute, inset 0), a camera moves inside its frame (.ar-cam: a photograph scales 1.0 to 1.08, a drawing may go closer, the frame still), never a frame that jumps from inset to the edge',
    'stage-beats-edge': 'stand the held picture in the grid (6 or 7 of the 12 columns, inside the page’s container): no data-bleed and no bleed off a side on a held stage; a picture over 55% of the screen holds 1.5 screens at most (references/architecture.md)',
    'ground-drift': 'hold one ground through a held stage on a dark page: the kit holds day-journey at its first ground there (architecture.js sets data-ar-hold on a dark stage or a page that is no place); never set --ar-day-b and -c to a lighter or warmer tone of a dark ground (references/architecture.md, day-journey)',
    'ground-grey': 'keep the hue on the way from day to dusk: set the hold’s grounds on the stage (day-journey: --ar-day-a, -b and -c, the morning, midday and evening grounds of the palette; the kit holds the hue between them, a taupe or a sand at the middle) and never a grey of the ground mixed with the ink; an hour takes no data-ground of its own over the stage (references/architecture.md, day-journey)',
    'wordless-screen': 'give every screen its line: an opening brings the landing section’s heading in by half its move (openings.js does); a held stage crosses the next beat’s words in as the last leave (never a half or a ground left empty between beats); a full-bleed photograph carries its own line (a statement, a caption at 16px or more); a stub of a picture with nothing beside it is cut, or its section shortened (references/motion.md, Words on every screen)',
    'picture-overlap': 'give each photograph its own place: air between two pictures of two sections (the section’s padding, never a negative margin or a picture bled into its neighbour), one picture over another only in a dealt collage (data-overlap on the piece that crosses)',
    'picture-overlap-strip': 'let the hero’s strip (thumbnails, a caption bar, chips) scroll away with the hero: no position fixed or sticky on a part of the hero; a bar that rides under the nav is the dealt .book-ride after the hero, nothing else',
    'stage-beats': 'show one beat at a time: the kit’s held stages keep the step the screen is at and hide the others (opacity 0, crossing in 300ms; architecture.css, and motion.css for data-scroll="steps": take out a rule that raises the waiting [data-step]s); a stage of your own does the same with .is-on, never a dimmed next step under the current one (references/architecture.md, One beat at a time)',
    'void-screen': 'let something own that screen: the scene\u2019s picture larger or held, the statement at its size, or less scroll there (a shorter hold, less padding)',
    'forms-twice': 'one form scene a page, after the story has started (not in the first three screens after the hero); the nav action and the close\u2019s button lead to it',
    'photo-count': 'keep the plan’s count: drop the weakest frame (a soft, dark or repeated one first), or build that scene as a display line or a colour scene on its ground',
    'photo-radius': 'one corner for every photograph of the page: square (0 to 2px, the default) or the one radius the plan deals (data-pictures on <html>), the same on all four corners (no arch, no data-picture-mask: retired); cards may take one radius of their own',
    'photo-band': 'grade the page’s photographs into the plan’s one light: node <skill>/scripts/photos.mjs grade --out <site folder> (fetch does it by default; name the client’s own files after it); a frame the grade cannot bring in (a dim room on a daylight page, a cut-out on studio white beside low-light photographs, a frame with a blue sky in a warm set) is replaced with one of the same subject in that light, cut out onto the page ground (a transparent WebP or PNG) or left out (references/photos.md, One light)',
    'photo-grade': 'choose photographs in one light (the plan\u2019s grade: warm, neutral, cool or mono), set data-grade on <html> so the kit grades every photograph alike, and replace the one far off',
    'caption-box': 'set the caption as type on the picture: over its own dark area or a scrim from its edge (.sc-caption, the scrim of a bleed scene), or beside the picture on the page ground; no filled box, border or radius behind words on a photograph (references/scene.md)',
    'picture-bleed': 'keep pictures at a sensible size: edge to edge only where the plan grants data-bleed (the hero and at most one more section); every other picture sits in the grid in a frame at a steady ratio (4:5, 3:2 or 16:9, references/photos.md)',
    'big-missing': 'build the plan\'s big piece as its big line says, mark it data-big="<id>" and let it fill half the screen or more at its largest moment (in the hero, or pinned on its row); a page that leaves it out does not pass',
  },
  summary: [
    '  study      picture-cover (a place, product, service or portfolio page under a picture for less than 45% of the',
    '             fold: FAIL; 35% of all screens: WARN; a dealt type idea\'s drawn word counts), word-budget (words over the plan\'s budget by more than 25%, WARN),',
    '             scene-flat (fewer than two sections after the hero where one thing holds the screen: WARN), boxed-flood (WARN),',
    '             big-missing (the plan\'s big piece missing or under half the screen: FAIL), slab (a pale panel off the page\'s',
    '             grounds: WARN), ground-flat (a colour idea in the plan and fewer than two grounds after the hero not pale: FAIL)',
  ].join('\n'),
  flags: [],
  when: (ctx) => ctx.first,
  async run(ctx) {
    const F = [];
    const file = decodeURIComponent(String(ctx.url || '').split('?')[0].split('#')[0].split('/').pop() || '').replace(/\.html?$/i, '').replace(/[-_]+/g, ' ').trim();
    if (UTILITY.test(file)) return F;
    const tab = await ctx.openTab({ width: 1440, height: 900, mobile: false });
    try {
      await tab.goto(ctx.url);
      await ctx.safe('study settle', async () => { if (ctx.waitReady) await ctx.waitReady(tab); await tab.eval('(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch {} document.documentElement.style.scrollBehavior = "auto"; await new Promise((r) => setTimeout(r, 600)); return 1; })()', 30000); });
      await tab.eval('(' + studyLib.toString() + ')(' + JSON.stringify(pictureGrounds()) + ', ' + JSON.stringify(planPicture(ctx.pageFile).family === 'type') + ')');
      const h1 = String((await ctx.safe('study h1', () => tab.eval('(document.querySelector("h1") || {}).textContent || ""'))) || '').trim();
      if (UTILITY.test(h1)) return F;
      if (['place', 'product', 'service', 'portfolio'].includes(ctx.type)) {
        const C = await ctx.safe('picture-cover', () => tab.eval('window.__st.cover()', 90000));
        // the first screen carries the page: under 45% there FAILs (the studied pages' median is 81%: a big name beside
        // a boxed photo does not pass); the share over the page stays a WARN under 35%
        const fold = C && C.fold < FOLD_MIN;
        if (C && (fold || C.mean < 0.35)) F.push({ check: 'picture-cover', sev: fold ? 'FAIL' : 'WARN', id: 0, sel: fold ? '(the first screen)' : '(the page)', text: '',
          msg: `pictures cover ${Math.round(C.fold * 100)}% of the first screen and ${Math.round(C.mean * 100)}% over ${C.per.length} screens (${C.pictures} pictures; ${fold ? 'the first screen wants 45% or more' : 'the page wants 35% or more'}; the studied pages: 100% at the fold, 81% over the page)`,
          // (the fix asks a bleed only where the plan deals one: clean-9d item 5, r25 Nordlicht's plan dealt "data-bleed
          // on no section" and the WARN asked it to come back full bleed)
          fix: planBleeds(ctx.pageFile) === 0 ? studyMod.fixes['picture-cover'].replace('come back full bleed once or twice', 'come back large in the scenes the plan deals (its object and subject scenes at 8 of the 12 columns or more; the plan deals no bleed after the hero, so none is added)') : studyMod.fixes['picture-cover'] });
      }
      const Wd = await ctx.safe('word-budget', () => tab.eval('window.__st.words()'));
      if (Wd) {
        const plan = planWords(ctx.pageFile);
        const b = plan || wordBudget(Wd.sections);
        if (Wd.words > b.warn) F.push({ check: 'word-budget', sev: 'WARN', id: 0, sel: '(the page)', text: '',
          msg: `the page says ${Wd.words} words over ${Wd.screens} screens outside the nav, the footer${Wd.ui ? ` and its product windows (${Wd.ui} more there, the product's own, not counted)` : ''}; ${plan ? 'the plan\'s budget is' : 'a page of ' + Wd.sections + ' sections has a budget of'} about ${b.target} over ${b.screens} screens (warned past ${b.warn}; the studied pages say about 290 over 7.5)`,
          fix: studyMod.fixes['word-budget'] });
      }
    } finally { await tab.close(); }
    // the scenes are measured as a visitor sees them, with the page's motion running: the kit's motion.js keeps still
    // for a headless browser, so this tab is told it is Chrome (as rule-checks.mjs does for motion-big); a held stage
    // that grows a picture to the full screen shows it there, never its still grid
    const live = await ctx.openTab({ width: 1440, height: 900, mobile: false });
    try {
      const ua = ctx.cdp ? String((await ctx.cdp.send('Browser.getVersion', {}).catch(() => null))?.userAgent || '').replace(/HeadlessChrome/g, 'Chrome') : '';
      if (ua && live.send) await live.send('Emulation.setUserAgentOverride', { userAgent: ua }).catch(() => {});
      await live.goto(ctx.url);
      await ctx.safe('scene settle', async () => { if (ctx.waitReady) await ctx.waitReady(live); await live.eval('(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch {} document.documentElement.style.scrollBehavior = "auto"; await new Promise((r) => setTimeout(r, 1200)); return 1; })()', 30000); });
      await live.eval('(' + studyLib.toString() + ')(' + JSON.stringify(pictureGrounds()) + ', ' + JSON.stringify(planPicture(ctx.pageFile).family === 'type') + ')');
      const tab = live;
      // scene-flat (v2.5.5, a WARN since the r22 clean pass): on a page of five sections or more, fewer than two sections
      // after the hero where one thing holds the screen (35% of 1440 x 900 at some scroll position, or a display line); boxed-flood WARNs
      // when more than half the sections after the hero are boxed panels or cards on a flat ground
      const S = await ctx.safe('scene-flat', () => tab.eval('window.__st.scenes()', 180000));
      if (S && S.sections >= 5) {
        const dom = S.rows.filter((r) => r.dominant), boxed = S.rows.filter((r) => r.boxed);
        const list = (rows) => rows.slice(0, 6).map((r) => `${r.sel} ${Math.round(Math.max(r.picture, r.type) * 100)}%`).join(', ');
        if (dom.length < SCENES_MIN) F.push({ check: 'scene-flat', sev: 'WARN', id: 0, sel: '(the page)', text: '',
          msg: `${dom.length} of the ${S.rows.length} sections after the hero ${dom.length === 1 ? 'has' : 'have'} one thing that holds the screen (a picture, film, canvas or product view over 35% of 1440 x 900 at some scroll position, or a display line of 5vw over half the width)${dom.length ? ': ' + list(dom) : ''}; ${SCENES_MIN} at least on a page of five sections or more. The largest in the others: ${list(S.rows.filter((r) => !r.dominant))}`,
          fix: studyMod.fixes['scene-flat'] });
        if (boxed.length * 2 > S.rows.length) F.push({ check: 'boxed-flood', sev: 'WARN', id: 0, sel: boxed.map((r) => r.sel).slice(0, 4).join(', '), text: '',
          msg: `${boxed.length} of the ${S.rows.length} sections after the hero are panels or cards on a flat ground (${boxed.slice(0, 5).map((r) => `${r.sel}: ${r.boxes} boxes`).join(', ')}); boxes belong to the practical scenes (a form, prices, questions, hours)`,
          fix: studyMod.fixes['boxed-flood'] });
      }
      // slab and ground-flat (kit-37): the grounds the sections stand on, with the page's scene.js mixing them
      const G = await ctx.safe('grounds', () => tab.eval('window.__st.grounds()', 180000));
      if (G) { const idea = planColour(ctx.pageFile); F.push(...groundFindings(G, idea), ...blockFindings(G, idea)); }
      // type-scale (WARN: no line at 3.5vw, or two composed scenes or more with a heading over 7vw; clean-1 item 4),
      // stage-cut (FAIL), void-screen (WARN), forms-twice (WARN)
      const X = await ctx.safe('type-scale', () => tab.eval('window.__st.fortyPass(' + JSON.stringify(ctx.type || '') + ')', 240000));
      if (X) F.push(...fortyFindings(X));
      // stage-beats (clean-6b items 1 to 3): one beat at a time on a held stage, its lines at a readable size, its picture
      // one size and place
      const SB = await ctx.safe('stage-beats', () => tab.eval('(' + stageBeatsWalk.toString() + ')()', 240000));
      if (SB) F.push(...stageBeatFindings(SB));
      // wordless-screen (clean-8b item 2): two half-screen steps in a row with no line of 16px or more on the screen
      const WS = await ctx.safe('wordless-screen', () => tab.eval('(' + wordlessWalk.toString() + ')()', 240000));
      if (WS) F.push(...wordlessFindings(WS));
      // picture-overlap (clean-6b item 5): two photographs over each other or touching across sections, a strip of the
      // hero left on the screen
      const PO = await ctx.safe('picture-overlap', () => tab.eval('(' + pictureOverlapWalk.toString() + ')()', 240000));
      if (PO) F.push(...pictureOverlapFindings(PO));
      // photo-grade (fix-40 item 11): the photographs' mean warmth (b*) or colourfulness (chroma) far apart
      const PG = await ctx.safe('photo-grade', () => tab.eval('window.__st.grades()', 120000));
      if (PG) F.push(...gradeFindings(PG), ...bandFindings(PG, planBand(ctx.pageFile)), ...ungradedFindings(PG, ctx.pageFile));
      // photo-count and photo-radius (clean-4 item 4; r22 Osteria: the plan said 6 photographs at most and the page showed
      // 8; rounded photographs stood beside square ones). Photographs: images in main read from a file (no svg, no app
      // screen, no 3D still or poster, no built or drawn picture), 160 x 120 or larger
      const PH = await ctx.safe('photo-count', () => tab.eval(`(() => {
        const sel = (el) => (el.id ? '#' + el.id : el.localName + [...el.classList].slice(0, 2).map((c) => '.' + c).join(''));
        const files = new Set(), corners = [], odd = [];
        for (const im of document.querySelectorAll('main img')) {
          const src = im.currentSrc || im.src || '';
          // (an opening's crossing photographs count though they wait hidden for their turn: motion-1, clean-6a)
          const cross = im.matches('[data-op-cross]');
          if ((!im.naturalWidth && !cross) || /\\.svg(\\?|#|$)|^data:image\\/svg/i.test(src) || im.closest('[data-ui], [data-three], .three, [aria-hidden="true"], svg') || /^(built|drawn|render|illustration)/.test(im.dataset.source || '') || im.matches('.three-still, .three-poster')) continue;
          const r = im.getBoundingClientRect(); if ((r.width < 160 || r.height < 120) && !cross) continue;
          files.add(src.split(/[?#]/)[0].split('/').pop().replace(/-\\d{2,4}(x\\d{2,4})?(?=\\.[a-z0-9]+$)/i, ''));
          if (cross || r.width >= innerWidth * 0.9) continue;   // edge to edge: square by the screen's edge
          // its four corners, each [x, y] in px (a percentage of its box), the picture's own and its clipping frames' at
          // the most: one shaped corner (the retired data-picture-mask, border-start-start-radius 28% 38%) reads as one
          const four = (el) => ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'].map((p) => {
            const v = String(getComputedStyle(el)[p] || '0').split(' '), f = (x, d) => (String(x).endsWith('%') ? parseFloat(x) / 100 * d : parseFloat(x) || 0);
            return [f(v[0], r.width), f(v[1] === undefined ? v[0] : v[1], r.height)];
          });
          let cs = four(im);
          for (let a = im.parentElement, k = 0; a && k < 3; a = a.parentElement, k++) {
            const b = a.getBoundingClientRect(), c = getComputedStyle(a);
            if (Math.abs(b.left - r.left) > 4 || Math.abs(b.top - r.top) > 4 || Math.abs(b.right - r.right) > 4) break;
            if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const o = four(a); cs = cs.map((q, i) => [Math.max(q[0], o[i][0]), Math.max(q[1], o[i][1])]); }
          }
          const flat = cs.flat(), lo = Math.min(...flat), hi = Math.max(...flat), rad = hi;
          if (lo >= Math.min(r.width, r.height) * 0.4) continue;   // a circle or an oval: a shape of its own, all four corners
          const at = sel(im.closest('figure, picture') || im);
          if (hi - lo > 2) { odd.push({ sel: at, corners: cs.map((q) => Math.round(q[0]) + (Math.abs(q[0] - q[1]) > 2 ? 'x' + Math.round(q[1]) : '')) }); continue; }
          corners.push({ sel: at, rad: Math.round(rad) });
        }
        return { n: files.size, corners, odd };
      })()`, 60000));
      const allowed = planPhotos(ctx.pageFile);
      if (PH && allowed && PH.n > allowed) F.push({ check: 'photo-count', sev: 'WARN', id: 0, sel: '(the page)', text: '', msg: `the page shows ${PH.n} photographs; the plan's photos line allows ${allowed} at most`, fix: studyMod.fixes['photo-count'] });
      // (clean-6a item 3: a photograph whose corners differ, one corner rounded or arched against square ones, is an odd
      // shape no calm site uses; r23 Osteria #private and Feld #contact, "random" to both critics)
      if (PH && PH.odd && PH.odd.length) F.push({ check: 'photo-radius', sev: 'WARN', id: 0, sel: PH.odd.slice(0, 3).map((c) => c.sel).join(', '), text: '',
        msg: `${PH.odd.length} photograph${PH.odd.length > 1 ? 's' : ''} with a shaped corner, its four corners unlike (${PH.odd.slice(0, 3).map((c) => c.sel + ' ' + c.corners.map((x) => x + 'px').join(' / ')).join('; ')}): an arch or one rounded corner on one picture`,
        fix: studyMod.fixes['photo-radius'] });
      if (PH && PH.corners.length >= 2) {
        const square = PH.corners.filter((c) => c.rad <= 2), round = PH.corners.filter((c) => c.rad > 2);
        const radii = [...new Set(round.map((c) => c.rad))].sort((a, b) => a - b);
        const mixed = square.length && round.length, many = radii.length > 1 && radii[radii.length - 1] - radii[0] > 2;
        if (mixed || many) F.push({ check: 'photo-radius', sev: 'WARN', id: 0, sel: (mixed ? [square[0], round[0]] : round.slice(0, 2)).map((c) => c.sel).join(', '), text: '',
          msg: mixed ? `${square.length} photograph${square.length > 1 ? 's' : ''} square and ${round.length} rounded (${radii.map((x) => x + 'px').join(', ')}) on one page, like ${square[0].sel} and ${round[0].sel}` : `the photographs take ${radii.length} corner radii (${radii.map((x) => x + 'px').join(', ')})`,
          fix: studyMod.fixes['photo-radius'] });
      }
      // caption-box (fix-39 item 4): filled caption panels over the photographs of composed scenes, on two pictures or more
      const CB = await ctx.safe('caption-box', () => tab.eval('window.__st.captionBoxes()', 180000));
      if (CB && CB.boxes.length && (CB.pictures >= 2 || CB.boxes.some((b) => b.hero))) F.push({ check: 'caption-box', sev: 'WARN', id: 0, sel: CB.boxes.slice(0, 3).map((b) => b.sel).join(', '), text: '',
        msg: `${CB.boxes.length} caption${CB.boxes.length > 1 ? 's' : ''} in a filled panel over ${CB.pictures} photograph${CB.pictures > 1 ? 's' : ''} of composed scenes${CB.boxes.some((b) => b.hero) ? ', the picture of the first screen among them' : ''}: ${CB.boxes.slice(0, 4).map((b) => `${b.sel} (${b.fill}) on ${b.pic}`).join('; ')}`,
        fix: studyMod.fixes['caption-box'] });
      // picture-bleed (clean-1 item 3): more than two sections after the hero with a picture edge to edge
      const PB = await ctx.safe('picture-bleed', () => tab.eval('window.__st.bleeds()', 180000));
      if (PB && PB.bleeds.length > 2) F.push({ check: 'picture-bleed', sev: 'WARN', id: 0, sel: PB.bleeds.slice(0, 4).map((b) => b.sel).join(', '), text: '',
        msg: `${PB.bleeds.length} of the ${PB.sections} sections after the hero show a picture edge to edge (${PB.bleeds.slice(0, 6).map((b) => `${b.sel} ${b.w} x ${b.h}${b.marked ? ', data-bleed' : ''}`).join('; ')}); two at most, the plan's data-bleed sections`,
        fix: studyMod.fixes['picture-bleed'] });
      // big-missing (v2.5.5): the plan's big piece (plan.json big: { id, row, how }) is on the page, marked
      // data-big="<id>", and covers half the 1440 x 900 screen or more at its largest moment (in flow or pinned)
      const big = planBig(ctx.pageFile);
      if (big) {
        const B = await ctx.safe('big-missing', () => tab.eval('window.__st.bigCover(' + JSON.stringify(big.id) + ')', 180000));
        if (B && (!B.found || B.cover < BIG_MIN)) F.push({ check: 'big-missing', sev: 'FAIL', id: 0, sel: B.found ? `[data-big="${big.id}"]` : '(the page)', text: '',
          msg: B.found && B.seen === false
            ? `the big piece [data-big="${big.id}"] is on the page but shows at no scroll position from the top of the page down (hidden, or no picture, canvas, film or product view in it); the plan's big piece (${big.how}) wants half the screen or more at its largest moment`
            : B.found
            ? `the big piece [data-big="${big.id}"] covers ${Math.round(B.cover * 100)}% of the 1440 x 900 screen at its largest; the plan's big piece (${big.how}) wants half the screen or more at its largest moment`
            : `the plan deals the big piece ${big.id}${big.row ? ' on ' + big.row : ''} (${big.how}) and no element carries data-big="${big.id}"${B.marked && B.marked.length ? ` (the page marks ${B.marked.map((x) => `data-big="${x}"`).join(', ')})` : ''}`,
          fix: studyMod.fixes['big-missing'] });
      }
    } finally { await live.close(); }
    return F;
  },
};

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
//           scene-flat (FAIL): on a page of five sections or more, fewer than three sections after the hero where one thing
//           owns the screen: a picture, film, canvas, product view or painting ground over 60% of 1440 x 900 at some scroll
//           position (a stage that grows or pins is measured as it scrolls), or one page-wide line of type (8vw or more,
//           60% of the width). boxed-flood (WARN): more than half the sections after the hero are two or more panels or
//           cards (own fill, border or shadow) holding 30% of the section on a ground with no picture.
//           big-missing (FAIL): plan.json big { id, row, how } and no [data-big="<id>"] covers half the screen at its largest.
//           slab (WARN, kit-37): a section whose own ground, or one wide panel in it, is white or pale and differs from both
//           neighbours' grounds and every ground of the page. ground-flat (FAIL): plan.json colourIdea set and fewer than
//           two sections after the hero whose ground shows stand on a ground that is not white, cream or pale grey.
//           poster-screen (fix-42, every screen a poster): at each one-screen step between the hero and the footer, one
//           picture, film or canvas over 40% of the viewport by its visible part, or one line of type at 8vw; FAIL when
//           more than a third of those screens have neither, WARN for any (void-screen stays its stricter half-screen sibling).
// Each WARN asks for the reason in the report when the page keeps it. --no-study skips the block. The block runs under
// --quick too (the gate always calls the checker with --quick, so until 8 Dec it never ran in a gate round).
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { wordBudget, planWords } from './lib/study-measure.mjs';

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
    // its box), and whether a page-wide line of type owns it (one line of 8vw or more, 60% of the screen's width or
    // more); then whether the section is a run of boxed panels or cards on a flat ground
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
        // a page-wide line of type: a heading or display line set at 8vw or more whose one line spans 60% of the screen
        let type = 0, typeSel = '';
        for (const t of s.querySelectorAll('h1, h2, h3, p, span, div, figure, strong, em, b, i')) {
          if (!shown(t) || ![...t.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) continue;
          const fs = parseFloat(getComputedStyle(t).fontSize) || 0;
          if (fs < W * 0.08) continue;
          const r = t.getBoundingClientRect(), share = Math.min(r.width, W) / W;
          if (share >= 0.6 && share > type) { type = share; typeSel = sel(t); }
        }
        for (const svg of s.querySelectorAll('h1 svg, h2 svg, .tt-wordmark svg, svg.tt-wordmark-svg, [data-wordmark] svg')) {
          if (!shown(svg)) continue; const r = svg.getBoundingClientRect(), share = Math.min(r.width, W) / W;
          if (share >= 0.6 && r.height >= W * 0.08 && share > type) { type = share; typeSel = sel(svg); }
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
          for (let k = 0; k <= steps && best < 0.6; k++) {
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
        const boxedFlat = boxes.length >= 2 && boxArea >= 0.3 * sr.width * sr.height && best < 0.6 && !bgPicture(s);
        rows.push({ sel: sel(s), scene: s.getAttribute('data-scene') || '', picture: +best.toFixed(2), pictureSel: bestSel, type: +type.toFixed(2), typeSel, boxes: boxes.length, boxed: boxedFlat, dominant: best >= 0.6 || type >= 0.6 });
      }
      scrollTo(0, 0);
      return { sections: secs.length, rows };
    },
    // fix-40 items 8 to 10, one walk at 1440: the largest text of the page (type-event), the composed scenes' largest
    // heading, headings cut by the top edge or the nav inside a held stage at every half screen, void screens (pictures,
    // canvases and text under 15% of the screen and no text at 4.5vw), and the forms and practical scenes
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
      // forms and booking widgets outside the nav; the practical scenes and where they start
      const forms = [...document.querySelectorAll('form, .hero-book, [data-book]')].filter((f) => visible(f) && !f.closest('nav, [role="navigation"], body > header, .nav') && !f.parentElement.closest('form, .hero-book, [data-book]') && f.getBoundingClientRect().height > 30)
        .map((f) => ({ sel: sel(f), y: +((f.getBoundingClientRect().top + scrollY) / H).toFixed(1) }));
      const heroEnd = heroSec ? heroSec.getBoundingClientRect().bottom + scrollY : H;
      const practical = after.filter((s) => s.matches('[data-scene="practical"]') || s.querySelector('form, .hero-book, [data-book], [data-pattern*="pricing"], .pricing, [class*="pricing"]'))
        .map((s) => ({ sel: sel(s), at: +(((s.getBoundingClientRect().top + scrollY) - heroEnd) / H).toFixed(1) }));
      // the walk: half a screen a step
      const cuts = new Map(), voids = [];
      const total = document.documentElement.scrollHeight;
      const heads = [...document.querySelectorAll('h1, h2, h3, .h-display, .h-statement')].filter((h) => !h.closest(GHOST));
      const pics = pictures();
      for (let y = 0, n = 0; y <= total - H && n < 60; y += H * 0.5, n++) {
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
        if (cover < 0.15 && !bigText) voids.push({ at: +(y / H).toFixed(1), cover: +cover.toFixed(2) });
      }
      scrollTo(0, 0);
      return { kind, top: top1 ? { sel: sel(top1.el), vw: vw(top1.size), px: Math.round(top1.size), text: top1.text } : null, scenes, cuts: [...cuts.values()], voids, forms, practical, screens: +(total / H).toFixed(1) };
    },
    // poster-screen (fix-42 item 1, every screen a poster): at each one-screen step after the hero and before the footer
    // (the steps of a 900px contact sheet: f1 at 0, f2 at 900 ...; a held stage is read once a screen of its scroll), the
    // largest single picture by its visible part (img, video, canvas, iframe, a drawn svg, a background picture, a painting
    // ground, a Three host; clipped by the boxes that cut it, faded under half opacity not counted; a product window or a
    // drawn UI is no picture, a photograph inside one is) and the largest visible line of type by its font size (a drawn
    // word: its height over 0.72; a scaled heading: times its scale). A screen is a poster when the picture covers 40% of
    // the viewport or the line reaches 8vw. A screen that fails is read again after 700ms (a reveal on its way in)
    async posters() {
      const W = innerWidth, H = innerHeight, PIC = 0.4, TYPE = 0.08;
      const total = document.documentElement.scrollHeight;
      scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const secs = this.sections();
      const hero = document.querySelector('main .hero, main [class*="hero"]');
      const heroSec = hero ? secs.find((s) => s.contains(hero) || hero.contains(s)) : secs[0];
      const heroEnd = heroSec ? heroSec.getBoundingClientRect().bottom + scrollY : 0;
      const feet = [...document.querySelectorAll('footer, [role="contentinfo"]')].filter((f) => shown(f) && !f.closest('main section, main article, figure, blockquote, form'));
      const footTop = feet.length ? Math.min(...feet.map((f) => f.getBoundingClientRect().top + scrollY)) : total;
      // the pictures (outer ones; a product window is left out, so a photograph inside one counts by itself)
      const found = new Set();
      const add = (el, min = 6000) => { if (!shown(el) || el.closest(OUT)) return; const r = el.getBoundingClientRect(); if (r.width * r.height >= min) found.add(el); };
      for (const el of document.querySelectorAll('img, video, canvas, iframe')) add(el);
      for (const el of document.querySelectorAll('svg')) if ((!el.parentElement || !el.parentElement.closest('svg')) && !el.closest('h1, h2, h3, .tt-wordmark, [data-wordmark]')) add(el, 40000);
      for (const el of document.querySelectorAll('[data-ground]')) if (el !== document.documentElement && el !== document.body && grounds.includes(el.getAttribute('data-ground')) && paints(el)) add(el);
      for (const el of document.querySelectorAll('[data-three]')) add(el);
      let n = 0;
      for (const el of document.body.querySelectorAll('div, section, figure, a, span, header, li, article, main')) { if (++n > 8000) break; if (!el.hasAttribute('data-ground') && bgPicture(el)) add(el); }
      const pics = [...found].filter((el) => ![...found].some((o) => o !== el && o.contains(el)));
      const windows = [...document.querySelectorAll(WINDOW)].filter((el) => shown(el) && !el.closest(OUT) && !el.parentElement.closest(WINDOW));
      // the text: every element with its own letters or figures (the ghost footer name and screen-reader text left out),
      // and the drawn words (an svg with role img and a name in a heading or wordmark)
      const texts = [];
      for (const el of document.body.querySelectorAll('*')) {
        if (el.closest('[data-part="footer-ghost-name"], .sr-only, .visually-hidden, script, style, template, noscript, nav, footer, [role="navigation"], [role="contentinfo"], body > header, [role="banner"]')) continue;
        if (el instanceof SVGElement) { if (el.localName === 'svg' && el.getAttribute('role') === 'img' && el.getAttribute('aria-label') && el.closest('h1, h2, h3, .tt-wordmark, [data-wordmark], .hero__wm')) texts.push({ el, svg: true }); continue; }
        if ([...el.childNodes].some((c) => c.nodeType === 3 && /[\p{L}\p{N}]/u.test(c.nodeValue))) texts.push({ el, svg: false });
      }
      // what the boxes around an element let through: the viewport cut by the element's own clip-path inset and by every
      // ancestor that clips its overflow or carries a clip-path (an inset read exactly, another shape as its box)
      const insetOf = (c, q) => {
        const m = /^inset\(([^)]*)\)/.exec(c.clipPath || ''); if (!m) return null;
        const v = m[1].split(/\s+round\s+/)[0].trim().split(/\s+/).map((s, i) => { const x = parseFloat(s) || 0; return /%$/.test(s) ? x / 100 * (i % 2 ? q.width : q.height) : x; });
        const [t, r = t, b = t, l = r] = v; return { L: q.left + l, T: q.top + t, R: q.right - r, B: q.bottom - b };
      };
      const clipped = (el) => {
        const r = el.getBoundingClientRect(); let L = Math.max(0, r.left), T = Math.max(0, r.top), R = Math.min(W, r.right), B = Math.min(H, r.bottom);
        const cut = (q) => { L = Math.max(L, q.L); T = Math.max(T, q.T); R = Math.min(R, q.R); B = Math.min(B, q.B); };
        const own = insetOf(getComputedStyle(el), r); if (own) cut(own);
        for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement && R > L && B > T; a = a.parentElement) {
          const c = getComputedStyle(a);
          const shape = c.clipPath && c.clipPath !== 'none';
          if (c.overflowX !== 'visible' || c.overflowY !== 'visible' || shape) {
            const q = a.getBoundingClientRect();
            const ins = shape ? insetOf(c, q) : null;
            if (ins) cut(ins); else if (shape) cut({ L: q.left, T: q.top, R: q.right, B: q.bottom });
            if (c.overflowX !== 'visible') { L = Math.max(L, q.left); R = Math.min(R, q.right); }
            if (c.overflowY !== 'visible') { T = Math.max(T, q.top); B = Math.min(B, q.bottom); }
          }
          if (c.position === 'fixed') break;
        }
        return { L, T, R, B, w: Math.max(0, R - L), h: Math.max(0, B - T), r };
      };
      const opacity = (el) => { let op = 1; for (let a = el; a && a !== document.documentElement; a = a.parentElement) { const c = getComputedStyle(a); op *= +c.opacity; if (c.visibility === 'hidden' || c.display === 'none') return 0; } return op; };
      const measure = () => {
        let pic = 0, picSel = '';
        for (const e of pics) {
          if (!e.isConnected) continue;
          const v = clipped(e); if (!v.w || !v.h) continue;
          const share = v.w * v.h / (W * H); if (share <= pic) continue;
          if (opacity(e) < 0.5) continue;
          pic = share; picSel = sel(e);
        }
        let size = 0, textSel = '', textSay = '';
        for (const t of texts) {
          const el = t.el; if (!el.isConnected) continue;
          const v = clipped(el); if (!v.w || !v.h) continue;
          let fs;
          if (t.svg) fs = v.r.height / 0.72;
          else {
            fs = parseFloat(getComputedStyle(el).fontSize) || 0;
            // a heading scaled by a transform (a word that grows as it is scrolled) reads at its drawn size
            const ow = el.offsetWidth; if (ow > 0 && v.r.width > 0) { const k = v.r.width / ow; if (k > 0.2 && k < 6) fs *= k; }
          }
          if (fs <= size) continue;
          // the line must be on the screen: half its line or half its box inside what the clips let through
          if (v.h < Math.min(fs * 0.5, v.r.height * 0.5)) continue;
          if (opacity(el) < 0.5) continue;
          size = fs; textSel = sel(el); textSay = (t.svg ? el.getAttribute('aria-label') : (el.innerText || el.textContent || '')).trim().replace(/\s+/g, ' ').slice(0, 32);
        }
        let win = 0, winSel = '';
        for (const e of windows) { const v = clipped(e); const share = v.w * v.h / (W * H); if (share > win && opacity(e) >= 0.5) { win = share; winSel = sel(e); } }
        return { pic: +pic.toFixed(2), picSel, vw: +(size / W * 100).toFixed(1), textSel, text: textSay, win: +win.toFixed(2), winSel, ok: pic >= PIC - 0.005 || size >= W * TYPE - 0.5 };   // (8vw set in CSS is 115.2px; 1440 * 0.08 in floats is a hair more)
      };
      const out = [];
      let prev = -1;
      for (let k = 0; k < 60; k++) {
        const y = Math.max(0, Math.min(k * H, total - H));
        if (y <= prev) break;
        prev = y;
        if (y + H * 0.5 <= heroEnd) continue;   // the hero still owns half the screen or more
        if (y + H * 0.5 >= footTop) break;      // the footer does
        scrollTo(0, y);
        await new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 180));
        let m = measure();
        if (!m.ok) { await new Promise((r) => setTimeout(r, 700)); m = measure(); }
        out.push({ f: k + 1, y: Math.round(y), at: +(y / H).toFixed(1), ...m });
      }
      scrollTo(0, 0);
      return { screens: out, hero: +(heroEnd / H).toFixed(1), footer: +(footTop / H).toFixed(1), total: +(total / H).toFixed(1) };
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
        if (img.closest(WINDOW + ', [role="img"]:not(picture), .three, [data-three], [data-drawn], svg') || /^(built|drawn|render)/i.test(img.getAttribute('data-source') || '') || img.classList.contains('three-still') || img.classList.contains('three-poster')) continue;
        const src = img.currentSrc || img.src; if (!src || /\.svg(\?|$)|^data:image\/svg/i.test(src) || seen.has(src.replace(/-\d+(x\d+)?(\.\w+)$/, '$2'))) continue;
        const r = img.getBoundingClientRect(); if (r.width * r.height < 200 * 150 && img.naturalWidth * img.naturalHeight < 400 * 300) continue;
        try { if (!img.complete) await img.decode(); } catch { continue; }
        if (!img.naturalWidth) continue;
        seen.add(src.replace(/-\d+(x\d+)?(\.\w+)$/, '$2'));
        const w = 64, h = Math.max(1, Math.round(64 * img.naturalHeight / img.naturalWidth)), cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), cx = cv.getContext('2d', { willReadFrequently: true });
        try { cx.drawImage(img, 0, 0, w, h); const d = cx.getImageData(0, 0, w, h).data; let L = 0, A = 0, Bb = 0, C = 0, n = 0;
          for (let i = 0; i < d.length; i += 4) { const q = lab(d[i], d[i + 1], d[i + 2]); L += q[0]; A += q[1]; Bb += q[2]; C += Math.hypot(q[1], q[2]); n++; }
          out.push({ src: src.split('/').pop().slice(0, 50), L: +(L / n).toFixed(1), a: +(A / n).toFixed(1), b: +(Bb / n).toFixed(1), C: +(C / n).toFixed(1) });
        } catch { /* a picture from another origin: not read */ }
        if (out.length >= 24) break;
      }
      return { photos: out, grade: document.documentElement.getAttribute('data-grade') || '' };
    },
    // caption-box (fix-39 item 4): a text block whose own background is a solid or near-solid fill (alpha over 0.6)
    // and whose box lies inside a photograph or a film of a composed scene ([data-scene] not practical, [data-big],
    // [data-ar-track], [data-signature]), read at every half screen (a held stage changes its picture). Mocks, forms,
    // buttons and the nav are left out. Returns each such box with the picture it sits on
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
        rows.push({ el: s, sel: sel(s), scene: s.getAttribute('data-scene') || '', hero: s === heroSec, ground: hex(g), lab: lab(g), from, covered: +covered.toFixed(2),
          panels: panels.slice(0, 3).map((p) => ({ sel: sel(p.el), c: hex(p.c), lab: lab(p.c) })) });
      }
      // the page's grounds: the page's own (--p-bg, the body at the top) and every data-ground scene.js resolved (--sc-g)
      scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const page = [];
      const pb = getComputedStyle(document.documentElement).getPropertyValue('--p-bg').trim(); if (pb) { const v = rgba(pb); if (v[3] > .9) page.push(v); }
      { const v = behind(document.body); page.push(v); }
      for (const el of document.querySelectorAll('[data-ground]')) { if (el === document.documentElement) continue; const v = getComputedStyle(el).getPropertyValue('--sc-g').trim(); if (v) { const c = rgba(v); if (c[3] > .9) page.push(c); } }
      return { rows: rows.map(({ el, ...r }) => r), page: [...new Set(page.map(hex))].map((h) => ({ c: h, lab: lab([1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))) })) };
    },
    // big-missing: the largest share of the 1440 x 900 screen the plan's big piece ([data-big="<id>"]) covers at any
    // scroll position, in flow or pinned: its pictures, canvas, video or product view, or, for a wordmark, its drawn word
    async bigCover(id) {
      const roots = [...document.querySelectorAll('[data-big]')].filter((e) => e.getAttribute('data-big') === id && shown(e));
      if (!roots.length) return { found: false, marked: [...document.querySelectorAll('[data-big]')].map((e) => e.getAttribute('data-big')) };
      const W = innerWidth, H = innerHeight, all = pictures();
      const parts = [];
      for (const r of roots) {
        const own = all.filter((e) => r.contains(e) || e === r || e.contains(r));
        if (own.length) parts.push(...own.filter((e) => r.contains(e) || e === r));
        if (r.matches('img, picture, video, canvas, svg, iframe, [data-three], [data-ui], .app-frame') || /wordmark/.test(id)) parts.push(r);
        for (const w of r.querySelectorAll('.tt-wordmark svg, svg.tt-wordmark-svg, [data-wordmark] svg, h1 svg, .tt-edge')) parts.push(w);
        if (!parts.length && own.length) parts.push(...own);
      }
      const rs = roots.map((e) => e.getBoundingClientRect());
      const top = Math.min(...rs.map((r) => r.top)) + scrollY, bottom = Math.max(...rs.map((r) => r.bottom)) + scrollY;
      const from = Math.max(0, top - H), to = Math.max(from, Math.min(document.documentElement.scrollHeight - H, bottom));
      const steps = Math.min(20, Math.max(1, Math.ceil((to - from) / (H * 0.25))));
      let best = 0;
      for (let k = 0; k <= steps && best < 0.95; k++) {
        scrollTo(0, from + (to - from) * k / steps);
        await new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 140));
        best = Math.max(best, await coverAt(scrollY, parts));
      }
      scrollTo(0, 0);
      return { found: true, cover: +best.toFixed(2), parts: parts.length };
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
const SCENES_MIN = 3, BIG_MIN = 0.5;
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
    if (shown.length >= 2 && strong.length < GROUNDS_MIN) F.push({ check: 'ground-flat', sev: 'FAIL', id: 0, sel: '(the page)', text: '',
      msg: `the plan's colour idea is ${colour} and ${strong.length ? `only ${strong.length} of the ${shown.length} sections after the hero whose ground shows (${strong.map((r) => r.sel + ' ' + r.ground).join(', ')}) stands` : `all ${shown.length} sections after the hero whose ground shows stand on white, cream or pale grey`}${strong.length ? ' on a ground that is not white, cream or pale grey' : ''} (${[...new Set(shown.filter((r) => pale(r.lab)).map((r) => r.ground))].slice(0, 5).join(', ')}${strong.length ? ' on the rest' : ''}): the page holds no colour idea; ${GROUNDS_MIN} at least, as the deal gives them`,
      fix: studyMod.fixes['ground-flat'] });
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

// poster-screen (fix-42 item 1): the screens after the hero and before the footer with no poster, neither a picture over
// 40% of the viewport nor a line of type at 8vw; FAIL when more than a third of them have none, WARN for any
export function posterFindings(P) {
  if (!P || !Array.isArray(P.screens) || !P.screens.length) return [];
  const bad = P.screens.filter((s) => !s.ok);
  if (!bad.length) return [];
  const fail = bad.length * 3 > P.screens.length;
  const say = (s) => `at ${s.at} screens (${s.y}px): ${s.pic ? `the largest picture ${s.picSel} ${Math.round(s.pic * 100)}%` : 'no picture'}, ${s.vw ? `the largest type ${s.textSel} "${s.text}" ${s.vw}vw` : 'no type'}${s.win > s.pic && s.win >= 0.2 ? `, a product window ${s.winSel} ${Math.round(s.win * 100)}% (a drawn UI is no picture)` : ''}`;
  return [{ check: 'poster-screen', sev: fail ? 'FAIL' : 'WARN', id: 0, sel: '(the page)', text: '',
    msg: `${bad.length} of the ${P.screens.length} screens between the hero and the footer at 1440 x 900 ${bad.length === 1 ? 'has' : 'have'} no poster (one picture, film or canvas over 40% of the screen, or a line of type at 8vw, 115px)${fail ? '; more than a third' : ''}: ${bad.slice(0, 8).map(say).join('; ')}${bad.length > 8 ? `; and ${bad.length - 8} more` : ''}`,
    fix: studyMod.fixes['poster-screen'] }];
}

// fix-40 items 8 to 10 from the walk above
export function fortyFindings(X) {
  const F = [];
  const top = X.top ? `the largest is ${X.top.sel} "${X.top.text}" at ${X.top.vw}vw (${X.top.px}px at 1440)` : 'no text found';
  if (!X.top || X.top.vw < 9) F.push({ check: 'type-event', sev: 'FAIL', id: 0, sel: X.top ? X.top.sel : '(the page)', text: '', msg: `no visible text on the page reaches 9vw at 1440 (aria-hidden words and the ghost footer not counted): ${top}`, fix: studyMod.fixes['type-event'] });
  const big = X.scenes.filter((s) => s.vw >= 4.5);
  if (X.scenes.length >= 2 && big.length * 2 < X.scenes.length) F.push({ check: 'type-event', sev: 'WARN', id: 0, sel: X.scenes.filter((s) => s.vw < 4.5).slice(0, 4).map((s) => s.sel).join(', '), text: '', msg: `${big.length} of the ${X.scenes.length} composed scenes after the hero carry a heading or display line at 4.5vw or more (${X.scenes.slice(0, 6).map((s) => `${s.sel} ${s.vw}vw`).join(', ')}); ${top}`, fix: studyMod.fixes['type-event'] });
  for (const c of X.cuts.slice(0, 4)) F.push({ check: 'stage-cut', sev: 'FAIL', id: 0, sel: c.sel, text: c.text, msg: `"${c.text}" is cut ${c.by}px under ${c.under} inside a held stage at ${c.at} screens of scroll`, fix: studyMod.fixes['stage-cut'] });
  if (X.voids.length) F.push({ check: 'void-screen', sev: 'WARN', id: 0, sel: '(the page)', text: '', msg: `${X.voids.length} scroll step${X.voids.length > 1 ? 's' : ''} at 1440 where pictures, canvases and text cover under 15% of the screen and no text reaches 4.5vw: at ${X.voids.slice(0, 6).map((v) => `${v.at} screens (${Math.round(v.cover * 100)}%)`).join(', ')}`, fix: studyMod.fixes['void-screen'] });
  const tool = /\btool\b/i.test(X.kind || '');
  if (X.forms.length > 1) F.push({ check: 'forms-twice', sev: 'WARN', id: 0, sel: X.forms.slice(0, 4).map((f) => f.sel).join(', '), text: '', msg: `${X.forms.length} forms or booking widgets outside the nav: ${X.forms.slice(0, 5).map((f) => `${f.sel} at ${f.y} screens`).join(', ')}; one form scene a page (with the nav action and the close's button)`, fix: studyMod.fixes['forms-twice'] });
  const early = X.practical.filter((p) => p.at < 3);
  if (!tool && early.length) F.push({ check: 'forms-twice', sev: 'WARN', id: 0, sel: early[0].sel, text: '', msg: `a practical scene starts ${early[0].at} screens after the hero (${early.map((p) => p.sel).join(', ')}): forms, booking bars, timetables and prices come after the first three screens of the story`, fix: studyMod.fixes['forms-twice'] });
  return F;
}

export const studyMod = {
  id: 'study', phase: 'pass',
  checks: [
    { id: 'picture-cover', sev: 'FAIL', what: 'a place, product, service or portfolio page under a picture for less than 45% of the first screen at 1440 (FAIL) or 35% of all screens (WARN); the studied pages: 100% and 81%' },
    { id: 'word-budget', sev: 'WARN', what: 'more words outside the nav and footer than the plan\'s budget plus 25% (about 40 a screen)' },
    { id: 'scene-flat', sev: 'FAIL', what: 'a page of five sections or more where fewer than three sections after the hero have one thing that owns the screen (a picture, film, canvas or product view over 60% of 1440 x 900 at some scroll position, or a page-wide line of type)' },
    { id: 'boxed-flood', sev: 'WARN', what: 'more than half the sections after the hero are boxed panels or cards on a flat ground' },
    { id: 'slab', sev: 'WARN', what: 'a section whose own ground, or a wide panel in it, is white or pale and differs from both neighbours\' grounds and every ground of the page (a pale panel dropped into a coloured or cream page)' },
    { id: 'ground-flat', sev: 'FAIL', what: 'the plan has a colour idea (plan.json colourIdea) and fewer than two sections after the hero whose ground shows stand on a ground that is not white, cream or pale grey' },
    { id: 'type-event', sev: 'FAIL', what: 'no visible text on the page reaches 9vw at 1440 (FAIL); fewer than half the composed scenes after the hero carry a heading or display line at 4.5vw (WARN)' },
    { id: 'stage-cut', sev: 'FAIL', what: 'a heading or display line inside a held stage cut by the top edge or the nav at a scroll step at 1440' },
    { id: 'poster-screen', sev: 'FAIL', what: 'more than a third of the one-screen steps between the hero and the footer at 1440 x 900 (FAIL), or any (WARN), where neither one picture, film or canvas covers 40% of the screen nor a line of type reaches 8vw' },
    { id: 'void-screen', sev: 'WARN', what: 'a scroll step at 1440 where pictures, canvases and text cover under 15% of the screen and no text reaches 4.5vw' },
    { id: 'forms-twice', sev: 'WARN', what: 'more than one form or booking widget outside the nav, or a practical scene within the first three screens after the hero (not on a tool)' },
    { id: 'photo-grade', sev: 'WARN', what: 'three photographs or more whose mean warmth (Lab b*) spans 10 or more, or whose mean chroma spans 14 or more' },
    { id: 'caption-box', sev: 'WARN', what: 'captions in a filled panel (a fill over 0.6 alpha) over the photographs or films of composed scenes, on two pictures or more or on the picture of the first screen' },
    { id: 'big-missing', sev: 'FAIL', what: 'the plan deals a big piece (plan.json big: { id, row, how }) and no [data-big="<id>"] covers half the 1440 x 900 screen at its largest moment' },
  ],
  fixes: {
    'picture-cover': 'let the plan\'s picture idea fill the hero and come back full bleed once or twice (references/picture-idea.md); a framed photo on a pale ground is not a picture moment. The drawn word of a dealt type idea counts as picture; a first screen that stays type-led without one waives the FAIL with its reason; a page that keeps the page-wide WARN says why in the report',
    'word-budget': 'cut sentences before sections until the page sits near the plan\'s words line; a picture says what a paragraph would. A page that keeps it says why in the report',
    'scene-flat': 'build the plan\'s scenes: let one thing own the screen in three sections after the hero or more (a full-bleed photograph or film, the product or object large, the app\'s screen at full size, one page-wide line of type), with the words few beside it; boxed panels only where the page is practical (a form, prices, questions, hours)',
    'boxed-flood': 'keep panels and cards to the practical scenes (a form, prices, questions, hours): build the other sections as scenes, one picture or line of type owning each',
    slab: 'let the section stand on the page\'s ground or a ground of the colour idea (data-ground with a palette token): a practical scene takes it by itself (scene.css); a panel is a small step off its ground (var(--surface), var(--card)), never white on cream, dark or brand colour. A page that keeps it says why in the report',
    'ground-flat': 'give two scenes after the hero or more the colour idea\'s grounds (data-ground="<palette token>" from the plan\'s colour idea line: a brand-colour block, a dark stage, a passing day, one field, ink and paper), with the ink that reads on them',
    'type-event': 'give the page its type event: one word, name or figure the story turns on at 12 to 22vw set into a scene, and the statement headings of the composed scenes at 5.5 to 7vw (two lines at most); quiet and practical scenes keep small headings',
    'stage-cut': 'keep every heading of a held stage below the nav and the top edge for the whole hold: start the stage under the nav (top: var(--nav)), or move the words down as the stage holds',
    'poster-screen': 'make every screen a poster: let one picture take the screen edge to edge with its words set on it (no card or box over it), or set the screen’s line at 8vw or more; a screen that has neither is merged into its neighbour (less padding, a shorter hold) or cut; practical blocks come after the story, as one closing scene that holds the rule too (the price or the wordmark at display size) (references/gate.md)',
    'void-screen': 'let something own that screen: the scene\u2019s picture larger or held, the statement at its size, or less scroll there (a shorter hold, less padding)',
    'forms-twice': 'one form scene a page, after the story has started (not in the first three screens after the hero); the nav action and the close\u2019s button lead to it',
    'photo-grade': 'choose photographs in one light (the plan\u2019s grade: warm, neutral, cool or mono), set data-grade on <html> so the kit grades every photograph alike, and replace the one far off',
    'caption-box': 'set the caption as type on the picture: over its own dark area or a scrim from its edge (.sc-caption, the scrim of a bleed scene), or beside the picture on the page ground; no filled box, border or radius behind words on a photograph (references/scene.md)',
    'big-missing': 'build the plan\'s big piece as its big line says, mark it data-big="<id>" and let it fill half the screen or more at its largest moment (in the hero, or pinned on its row); a page that leaves it out does not pass',
  },
  summary: [
    '  study      picture-cover (a place, product, service or portfolio page under a picture for less than 45% of the',
    '             fold: FAIL; 35% of all screens: WARN; a dealt type idea\'s drawn word counts), word-budget (words over the plan\'s budget by more than 25%, WARN),',
    '             scene-flat (fewer than three sections after the hero where one thing owns the screen: FAIL), boxed-flood (WARN),',
    '             big-missing (the plan\'s big piece missing or under half the screen: FAIL), slab (a pale panel off the page\'s',
    '             grounds: WARN), ground-flat (a colour idea in the plan and fewer than two grounds after the hero not pale: FAIL),',
    '             poster-screen (screens after the hero with neither a picture over 40% nor type at 8vw: FAIL past a third, else WARN)',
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
          fix: studyMod.fixes['picture-cover'] });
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
      // scene-flat (v2.5.5): on a page of five sections or more, fewer than three sections after the hero where one thing
      // owns the screen (60% of 1440 x 900 at some scroll position, or a page-wide line of type) FAILs; boxed-flood WARNs
      // when more than half the sections after the hero are boxed panels or cards on a flat ground
      const S = await ctx.safe('scene-flat', () => tab.eval('window.__st.scenes()', 180000));
      if (S && S.sections >= 5) {
        const dom = S.rows.filter((r) => r.dominant), boxed = S.rows.filter((r) => r.boxed);
        const list = (rows) => rows.slice(0, 6).map((r) => `${r.sel} ${Math.round(Math.max(r.picture, r.type) * 100)}%`).join(', ');
        if (dom.length < SCENES_MIN) F.push({ check: 'scene-flat', sev: 'FAIL', id: 0, sel: '(the page)', text: '',
          msg: `${dom.length} of the ${S.rows.length} sections after the hero ${dom.length === 1 ? 'has' : 'have'} one thing that owns the screen (a picture, film, canvas or product view over 60% of 1440 x 900 at some scroll position, or a page-wide line of type)${dom.length ? ': ' + list(dom) : ''}; ${SCENES_MIN} at least on a page of five sections or more. The largest in the others: ${list(S.rows.filter((r) => !r.dominant))}`,
          fix: studyMod.fixes['scene-flat'] });
        if (boxed.length * 2 > S.rows.length) F.push({ check: 'boxed-flood', sev: 'WARN', id: 0, sel: boxed.map((r) => r.sel).slice(0, 4).join(', '), text: '',
          msg: `${boxed.length} of the ${S.rows.length} sections after the hero are panels or cards on a flat ground (${boxed.slice(0, 5).map((r) => `${r.sel}: ${r.boxes} boxes`).join(', ')}); boxes belong to the practical scenes (a form, prices, questions, hours)`,
          fix: studyMod.fixes['boxed-flood'] });
      }
      // slab and ground-flat (kit-37): the grounds the sections stand on, with the page's scene.js mixing them
      const G = await ctx.safe('grounds', () => tab.eval('window.__st.grounds()', 180000));
      if (G) F.push(...groundFindings(G, planColour(ctx.pageFile)));
      // fix-40: type-event (FAIL under 9vw anywhere; WARN when under half the composed scenes after the hero reach 4.5vw),
      // stage-cut (FAIL), void-screen (WARN), forms-twice (WARN)
      const X = await ctx.safe('type-event', () => tab.eval('window.__st.fortyPass(' + JSON.stringify(ctx.type || '') + ')', 240000));
      if (X) F.push(...fortyFindings(X));
      // poster-screen (fix-42 item 1): every screen between the hero and the footer owned by one picture over 40% of it
      // or one line of type at 8vw; FAIL past a third without, WARN for any
      const P = await ctx.safe('poster-screen', () => tab.eval('window.__st.posters()', 240000));
      if (P) F.push(...posterFindings(P));
      // photo-grade (fix-40 item 11): the photographs' mean warmth (b*) or colourfulness (chroma) far apart
      const PG = await ctx.safe('photo-grade', () => tab.eval('window.__st.grades()', 120000));
      if (PG) F.push(...gradeFindings(PG));
      // caption-box (fix-39 item 4): filled caption panels over the photographs of composed scenes, on two pictures or more
      const CB = await ctx.safe('caption-box', () => tab.eval('window.__st.captionBoxes()', 180000));
      if (CB && CB.boxes.length && (CB.pictures >= 2 || CB.boxes.some((b) => b.hero))) F.push({ check: 'caption-box', sev: 'WARN', id: 0, sel: CB.boxes.slice(0, 3).map((b) => b.sel).join(', '), text: '',
        msg: `${CB.boxes.length} caption${CB.boxes.length > 1 ? 's' : ''} in a filled panel over ${CB.pictures} photograph${CB.pictures > 1 ? 's' : ''} of composed scenes${CB.boxes.some((b) => b.hero) ? ', the picture of the first screen among them' : ''}: ${CB.boxes.slice(0, 4).map((b) => `${b.sel} (${b.fill}) on ${b.pic}`).join('; ')}`,
        fix: studyMod.fixes['caption-box'] });
      // big-missing (v2.5.5): the plan's big piece (plan.json big: { id, row, how }) is on the page, marked
      // data-big="<id>", and covers half the 1440 x 900 screen or more at its largest moment (in flow or pinned)
      const big = planBig(ctx.pageFile);
      if (big) {
        const B = await ctx.safe('big-missing', () => tab.eval('window.__st.bigCover(' + JSON.stringify(big.id) + ')', 180000));
        if (B && (!B.found || B.cover < BIG_MIN)) F.push({ check: 'big-missing', sev: 'FAIL', id: 0, sel: B.found ? `[data-big="${big.id}"]` : '(the page)', text: '',
          msg: B.found
            ? `the big piece [data-big="${big.id}"] covers ${Math.round(B.cover * 100)}% of the 1440 x 900 screen at its largest; the plan's big piece (${big.how}) wants half the screen or more at its largest moment`
            : `the plan deals the big piece ${big.id}${big.row ? ' on ' + big.row : ''} (${big.how}) and no element carries data-big="${big.id}"${B.marked && B.marked.length ? ` (the page marks ${B.marked.map((x) => `data-big="${x}"`).join(', ')})` : ''}`,
          fix: studyMod.fixes['big-missing'] });
      }
    } finally { await live.close(); }
    return F;
  },
};

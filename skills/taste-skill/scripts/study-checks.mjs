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
//           scale-flat (WARN): the largest text of every section after the hero within 1.5x of each other, and no
//           section after the hero that is a full-bleed picture: the page never changes scale hard.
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
      const out = { words: 0, sections: document.querySelectorAll(SECTION).length || document.querySelectorAll('main section').length, screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1) };
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        const el = n.parentElement;
        if (!el || el.closest('script, style, template, noscript, nav, footer, [role="navigation"], [role="contentinfo"], .sr-only, .visually-hidden, [hidden]')) continue;
        if (el.closest('body > header, body > .header, body > .site-header')) continue;
        if (!shown(el)) continue;
        out.words += String(n.nodeValue).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
      }
      return out;
    },
    scale() {
      let secs = [...document.querySelectorAll(SECTION)];
      if (!secs.length) secs = [...document.querySelectorAll('main section')].filter((x) => !x.parentElement.closest('main section'));
      secs = secs.filter((s) => shown(s));
      const hero = document.querySelector('main .hero, main [class*="hero"]');
      const heroSec = hero ? secs.find((s) => s.contains(hero)) : secs[0];
      const W = innerWidth, H = innerHeight, els = pictures();
      const rows = [];
      for (const s of secs) {
        if (s === heroSec) continue;
        let max = 0;
        const walker = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = walker.nextNode())) {
          if (!String(n.nodeValue).trim()) continue;
          const el = n.parentElement;
          if (!el || el.closest('.sr-only, .visually-hidden, script, style, template') || !shown(el)) continue;
          max = Math.max(max, parseFloat(getComputedStyle(el).fontSize) || 0);
        }
        // a drawn wordmark (svg outlines in a heading or .tt-wordmark) counts at its drawn height
        for (const svg of s.querySelectorAll('h1 svg, h2 svg, h3 svg, .tt-wordmark svg, svg.tt-wordmark')) if (shown(svg)) max = Math.max(max, svg.getBoundingClientRect().height);
        const sr = s.getBoundingClientRect();
        const bleed = els.some((el) => { if (!s.contains(el) && !el.contains(s)) return false; const r = el.getBoundingClientRect(); return r.width >= W * 0.95 && r.height >= Math.min(H, sr.height) * 0.7; });
        if (max || bleed) rows.push({ sel: sel(s), max: Math.round(max), bleed });
      }
      return rows;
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
const UTILITY = /^(privacy( policy| notice)?|datenschutz(erkl(ä|ae)rung)?|terms( of (use|service|sale)| and conditions)?|agb|imprint|impressum|legal( notice)?|credits|cookies?( policy)?|docs?|documentation|changelog|api( reference)?|status|404|not found)$/i;

export const studyMod = {
  id: 'study', phase: 'pass',
  checks: [
    { id: 'picture-cover', sev: 'FAIL', what: 'a place, product, service or portfolio page under a picture for less than 45% of the first screen at 1440 (FAIL) or 35% of all screens (WARN); the studied pages: 100% and 81%' },
    { id: 'word-budget', sev: 'WARN', what: 'more words outside the nav and footer than the plan\'s budget plus 25% (about 40 a screen)' },
    { id: 'scale-flat', sev: 'WARN', what: 'every section after the hero at one scale: the largest text of each within 1.5x of the others, and no full-bleed picture among them' },
  ],
  fixes: {
    'picture-cover': 'let the plan\'s picture idea fill the hero and come back full bleed once or twice (references/picture-idea.md); a framed photo on a pale ground is not a picture moment. The drawn word of a dealt type idea counts as picture; a first screen that stays type-led without one waives the FAIL with its reason; a page that keeps the page-wide WARN says why in the report',
    'word-budget': 'cut sentences before sections until the page sits near the plan\'s words line; a picture says what a paragraph would. A page that keeps it says why in the report',
    'scale-flat': 'build the plan\'s scale line: one page-wide word or full-bleed picture straight after a small text spread. A page that keeps one scale says why in the report',
  },
  summary: [
    '  study      picture-cover (a place, product, service or portfolio page under a picture for less than 45% of the',
    '             fold: FAIL; 35% of all screens: WARN; a dealt type idea\'s drawn word counts), word-budget (words over the plan\'s budget by more than 25%), scale-flat (every section',
    '             after the hero at one scale), each WARN',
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
          msg: `the page says ${Wd.words} words over ${Wd.screens} screens outside the nav and footer; ${plan ? 'the plan\'s budget is' : 'a page of ' + Wd.sections + ' sections has a budget of'} about ${b.target} over ${b.screens} screens (warned past ${b.warn}; the studied pages say about 290 over 7.5)`,
          fix: studyMod.fixes['word-budget'] });
      }
      const S = await ctx.safe('scale-flat', () => tab.eval('window.__st.scale()'));
      if (S && S.length >= 3 && !S.some((s) => s.bleed)) {
        const sizes = S.map((s) => s.max).filter(Boolean);
        const hi = Math.max(...sizes), lo = Math.min(...sizes);
        if (lo > 0 && hi / lo < 1.5) F.push({ check: 'scale-flat', sev: 'WARN', id: 0, sel: '(the page)', text: '',
          msg: `the ${S.length} sections after the hero set their largest text from ${lo}px to ${hi}px (${(hi / lo).toFixed(2)}x; a hard change wants 1.5x or a full-bleed picture), so the page reads at one scale`,
          fix: studyMod.fixes['scale-flat'] });
      }
    } finally { await tab.close(); }
    return F;
  },
};

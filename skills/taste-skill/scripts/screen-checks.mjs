// screen-checks.mjs: the finish of round 25 (clean-9 Part C), measured in a real browser at 1440 x 900 with the page's
// motion on. No browser of its own and no packages: consistency.mjs registers the block below in its MODULES list and
// runs it in a tab it opens itself (phase 'pass', at the first width when that is a desktop width).
//
//   screens  form-slab (FAIL; r25 Osteria f12-13: the booking form on a flat olive slab, "dim fields, tiny button, half a
//            screen of dead green"): a form of two fields or more standing on a coloured ground (OKLCH chroma .06 or
//            more) that is not the page's own; a booking or close form stands on the page ground.
//            block-empty (FAIL): a section after the hero, or a box in it 40% of the screen wide and 60% of it tall, on a
//            coloured ground that is not the page's own, whose words, fields and pictures fill under 45% of it by the box
//            they span (its width read in the page's text column): a coloured block only where its content fills it (a
//            third of it empty at most as built; the box its content spans is a generous measure, so the gate FAILs past
//            more than half; r25 Osteria's #book 60% empty, r24 Tracewell's rust close 84%, Feld's crimson 66% and 82%).
//            field-contrast (FAIL): on a ground other than the page's own (a slab, a panel, a dark run), a form field
//            or its submit button whose edge (its fill or its border) reads under 2:1 on that ground, or whose words or
//            label read under 4.5:1 on its fill (the kit's --field-line holds 2:1 on any ground).
// --no-screens skips the block.
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs

// the numbers (calibrated on the round 25 pages: Osteria's #book is 60% empty by its content's box, r24 Tracewell's close
// 84%, Feld's crimson 66% and 82%; the kit's close parts made for the brand ground 52% and 55%)
export const SCREENS = { coloured: 0.06, pageDist: 0.03, emptyMax: 0.55, fieldEdge: 2, text: 4.5, boxW: 0.4, boxH: 0.6 };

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

// ---------------------------------------------------------------- the block consistency.mjs runs
export const screenMod = {
  id: 'screens', phase: 'pass', quick: true,
  checks: [
    { id: 'form-slab', sev: 'FAIL', what: 'a form of two fields or more standing on a coloured ground (OKLCH chroma .06 or more) that is not the page\'s own; a booking or close form stands on the page ground' },
    { id: 'block-empty', sev: 'FAIL', what: 'a section after the hero (or a box in it 40% of the screen wide and 60% tall) on a coloured ground that is not the page’s own, its words, fields and pictures filling under 45% of it by the box they span (its width in the page’s text column)' },
    { id: 'field-contrast', sev: 'FAIL', what: 'on a ground other than the page’s own, a form field or its submit button whose edge reads under 2:1 on that ground, or its words or label under 4.5:1 on its fill' },
  ],
  fixes: {
    'form-slab': 'set the form on the page ground (data-ground="--p-bg"), as the plan deals it: the brand colour as a ground goes to a scene whose content fills it (a picture beside the words, the object large), never under a form (references/scene.md, Grounds)',
    'block-empty': 'give the block content that fills it (a picture beside the words in the grid, the object large, a row of three cells) and trim its padding, or set the section on the page ground: a coloured block is never a field of dead colour around a few lines',
    'field-contrast': 'keep the kit\'s field and button on every ground: the field\'s border var(--field-line) and its words in the ground\'s ink (system.css), the button the ground\'s own pair (filled in the ink, its label in the ground); a field filled with the ground\'s own colour keeps a border that reads 2:1',
  },
  summary: [
    '  screens    form-slab (a form on a coloured ground that is not the page\'s), block-empty (a coloured block whose content',
    '             fills under 45% of it), field-contrast (a field or its button under 2:1 off the page ground), each FAIL',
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
    } finally { await live.close(); }
    return F;
  },
};

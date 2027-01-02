/* taste-skill openings.js - the runtime of assets/openings (references/motion.md, The opening).

   The opening is the first move of the page, on the subject itself: the hero's own picture moves in the first one or two
   screens of scroll, then the page goes on as a stack. It is laid on the dealt hero and the section after it; the hero
   keeps its template, its words and its picture, so the first screen reads complete before any scroll. One scroll
   listener reads where the page is and writes one progress, --op-p (0 to 1), on the hero and on the next section; the
   rest is CSS (openings.css) and the few placements below.

     <section class="hero hero--..." data-opening="shrink-into-intro | camera-push | reel-from-words | sheet-rises |
                                                   object-assembles" [data-op-length="1.5"]>
       the dealt hero: its picture (img.hero__bg, picture.hero__bg, or the element marked data-op-picture), its words
     </section>
     <section data-op-next> ... <div class="op-stage"> ... </div> </section>   the section after it, the opening's other half

   It writes:
     html.op-on                  768px and wider, no reduced motion, not a still: openings.css pins and moves only then
     --op-p  on the hero, next   0 to 1 over the opening's length (data-op-length screens of scroll)
     --op-fade on the hero       0 to 1 over the first 0.3 of it: the hero's words leave
     data-op-gone on the hero    once the words have left: they take no pointer and no focus
     data-op-done on the hero    at the end: the held hero scrolls on with the next section (or, under a risen sheet, rests)
     the picture's placement     shrink-into-intro: transform and clip from the full picture to the intro's picture
                                 ([data-op-land]); reel-from-words: from the picture's own frame to the whole screen;
                                 camera-push: the scale about data-op-focus (never past 1.3 screen pixels a file pixel)
     .is-on                      the crossing pictures ([data-op-cross]) and the beats of an assembly ([data-op-say])
     data-op-heading on the next the landing section's heading comes in by half the move, the picture still travelling,
                                 so no screen of the opening is without words (clean-8b item 2; r24 Osteria f2: the
                                 ravioli alone on the screen while the intro's words waited for 0.85)
     data-op-landed on the next  the rest of the intro's or the chapter's words come in once its picture has landed
   Below 768px, with reduced motion, without script and in a still capture nothing
   is held or moved: the hero and the next section stand as a plain stack, each picture in its place.

   Load it with defer at the end of the body, after system.js. */
(() => {
  const d = document.documentElement;
  const hero = document.querySelector('main > [data-opening]');
  if (!hero) return;
  const kind = hero.getAttribute('data-opening');
  const next = hero.parentElement.querySelector(':scope > [data-op-next]') || hero.nextElementSibling;
  const still = /HeadlessChrome/.test(navigator.userAgent) && d.dataset.motion !== 'live' && window[Symbol.for('taste.visit.motion')] !== true;
  const mq = matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (v, a, b) => clamp((v - a) / (b - a));
  const smooth = (t) => t * t * (3 - 2 * t);                       // a scrub: soft at both ends
  const lerp = (a, b, t) => a + (b - a) * t;
  // the length in screens of scroll (data-op-length): the shrink, the push and the reel 1.5; the sheet 1 plus its gap;
  // the assembly 0.7 a beat
  const LEN = { 'shrink-into-intro': 1.5, 'camera-push': 1.5, 'reel-from-words': 1.5, 'sheet-rises': 1, 'object-assembles': 0.7 };
  const holds = kind !== 'object-assembles';
  const stage = next && next.querySelector('.op-stage');
  // the hero's picture: the element marked data-op-picture, else its .hero__bg. A <picture> (the hero as photos.mjs fetch
  // prints it, with its phone crop) moves by its img, laid out in the picture's box; its data-op-* stand on either
  const marked = hero.querySelector('[data-op-picture]') || hero.querySelector(':scope > .hero__bg');
  const picture = marked && marked.tagName === 'PICTURE' ? marked.querySelector(':scope > img') || marked : marked;
  const holder = picture && picture.parentElement.tagName === 'PICTURE' ? picture.parentElement : null;
  const opAttr = (k) => (picture && picture.getAttribute(k)) || (holder && holder.getAttribute(k)) || null;
  const media = (el) => el && (el.matches('img, video') ? el : el.querySelector('img, video'));
  const crosses = [...hero.querySelectorAll('[data-op-cross]')];
  const land = next && next.querySelector('[data-op-land]');
  const reel = kind === 'reel-from-words' ? (hero.querySelector('[data-op-reel]') || picture) : null;
  const reelMedia = reel && media(reel);
  const full = next && next.querySelector('[data-op-full]');
  const fullMedia = media(full);
  const words = [...hero.querySelectorAll('[data-op-word]')];
  const says = next ? [...next.querySelectorAll('[data-op-say]')] : [];
  const parts = next ? [...next.querySelectorAll('[data-op-beat]')] : [];
  const beats = Math.max(1, says.length || (parts.length ? Math.max(...parts.map((p) => +p.getAttribute('data-op-beat'))) + 1 : 1));
  const nav = document.querySelector('body > .nav, body > header.nav');
  // the header over a full-bleed hero is clear (heroes-a.js); it takes the page's bar once the picture under it has gone:
  // the shrink's picture leaves the top of the screen, the push's next chapter arrives, the sheet reaches the bar
  const bleed = !!hero.querySelector(':scope > .hero__bg');
  let on = null, queued = false, m = null, at = -1;
  // the pictures the opening hands over to are on screen at its end: never left to lazy loading
  for (const el of [media(land), fullMedia]) if (el && el.tagName === 'IMG') el.loading = 'eager';

  const pos = (el) => {   // object-position as fractions (a length counts as the middle)
    const v = getComputedStyle(el).objectPosition.split(/\s+/);
    return [0, 1].map((i) => (/%$/.test(v[i] || '') ? parseFloat(v[i]) / 100 : 0.5));
  };
  const size = (el) => el.tagName === 'VIDEO' ? [el.videoWidth, el.videoHeight] : [el.naturalWidth, el.naturalHeight];
  // the file's own pixels (naturalWidth is the srcset candidate's width over its density: a 2400w file chosen for a
  // 1440px slot reports 1440)
  const filePx = (img) => {
    const abs = (u) => { try { return new URL(u, document.baseURI).href; } catch { return u; } };
    const w = (img.getAttribute('srcset') || '').split(',').map((c) => c.trim().split(/\s+/)).find(([u]) => u && abs(u) === img.currentSrc);
    const fw = w && /^\d+w$/.test(w[1] || '') ? parseInt(w[1], 10) : img.naturalWidth;
    return [fw, img.naturalWidth ? fw * img.naturalHeight / img.naturalWidth : img.naturalHeight];
  };
  // a picture laid out over box P (object-fit cover) shown as if laid out over box R: the transform and the clip in its own
  // coordinates (R in the same coordinates as P; o, oR the two object-positions)
  function place(el, P, R, oR, extra = 1) {
    const [iw, ih] = size(el);
    if (!iw || !ih || !P.w || !P.h || !R.w || !R.h) return;
    const o = el.__opPos || pos(el), c = Math.max(P.w / iw, P.h / ih), cR = Math.max(R.w / iw, R.h / ih) * extra, k = cR / c;
    const ox = o[0] * (P.w - c * iw), oy = o[1] * (P.h - c * ih);
    const rx = oR[0] * (R.w - cR * iw), ry = oR[1] * (R.h - cR * ih);
    const tx = R.x + rx - P.x - k * ox, ty = R.y + ry - P.y - k * oy;
    const l = (R.x - P.x - tx) / k, t = (R.y - P.y - ty) / k, r = P.w - (R.x + R.w - P.x - tx) / k, b = P.h - (R.y + R.h - P.y - ty) / k;
    el.style.transformOrigin = '0 0';
    el.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${k.toFixed(5)})`;
    el.style.clipPath = `inset(${t.toFixed(2)}px ${r.toFixed(2)}px ${b.toFixed(2)}px ${l.toFixed(2)}px)`;
  }
  const unplace = (el) => { if (el) for (const k of ['transform', 'transform-origin', 'clip-path', 'inset', 'left', 'top', 'width', 'height', 'max-width', 'max-height']) el.style.removeProperty(k); };
  // a picture that moves is laid out whole: as large as the image, covering box B (in the hero's coordinates) the way
  // its object-position crops it, so a target of another shape finds every row and column of the photograph (an img
  // cropped by object-fit has nothing outside its box). (dx, dy): where its containing block stands in the hero.
  function fit(el, B, dx = 0, dy = 0) {
    const [iw, ih] = size(el);
    if (!iw || !ih) return null;
    const o = pos(el), a = iw / ih, w = Math.max(B.w, B.h * a), h = w / a;
    const P = { x: B.x + o[0] * (B.w - w), y: B.y + o[1] * (B.h - h), w, h };
    Object.assign(el.style, { inset: 'auto', left: (P.x - dx).toFixed(2) + 'px', top: (P.y - dy).toFixed(2) + 'px', width: w.toFixed(2) + 'px', height: h.toFixed(2) + 'px', maxWidth: 'none', maxHeight: 'none' });
    return P;
  }
  // where a moving picture's containing block stands in the hero: the hero itself, or the <picture> whose img it is
  const inHero = (el) => {
    const c = el.offsetParent;
    if (!c || c === hero || !hero.contains(c)) return [0, 0];
    const a = c.getBoundingClientRect(), h = hero.getBoundingClientRect();
    return [a.left - h.left, a.top - h.top];
  };

  /* ---- the stack and the opening ---- */
  function mode() {
    const want = mq.matches && !still && d.dataset.motion !== 'off';
    if (want === on) return;
    on = want;
    d.classList.toggle('op-on', on);
    if (!on) {
      for (const el of [hero, next]) if (el) { el.style.removeProperty('--op-p'); el.style.removeProperty('--op-fade'); }
      hero.removeAttribute('data-op-gone'); hero.removeAttribute('data-op-done'); hero.removeAttribute('data-op-handed');
      if (next) next.removeAttribute('data-op-in');
      if (stage) for (const k of ['opacity', 'clip-path', 'translate']) stage.style.removeProperty(k);
      for (const el of hero.querySelectorAll('.op-leaves')) el.classList.remove('op-leaves');
      for (const el of [picture, ...crosses, reelMedia]) unplace(el);
      for (const w of words) w.style.removeProperty('translate');
      for (const el of [...crosses, ...says]) el.classList.remove('is-on');
      for (const p of parts) p.style.removeProperty('translate');
      if (next) next.removeAttribute('data-op-landed');
      at = -1;
      return;
    }
    measure();
  }

  /* ---- sizes that depend on the layout: read with the opening off, so the hero and the next section stand where the
     stack puts them ---- */
  function measure() {
    if (!on) return;
    d.classList.remove('op-on');
    const vh = innerHeight, y = scrollY;
    const hr = hero.getBoundingClientRect(), nr = next ? next.getBoundingClientRect() : null;
    m = { vh, vw: d.clientWidth, top: hr.top + y, h: hr.height, nextTop: nr ? nr.top + y : 0 };
    d.classList.add('op-on');
    const len = (parseFloat(hero.getAttribute('data-op-length')) || LEN[kind] || 1.5) * (kind === 'object-assembles' ? beats : 1);
    m.travel = Math.round(len * vh);
    // the next section is pulled up under the hero and holds its stage for the travel (shrink, push, reel); the sheet
    // follows after a gap; the assembly holds its own stage after the hero
    m.gap = kind === 'sheet-rises' ? Math.round((parseFloat(hero.getAttribute('data-op-gap')) || 0.3) * vh) : 0;
    const edge = next && next.querySelector(':scope > .op-edge');
    m.edge = edge ? edge.offsetHeight : 0;
    for (const el of [hero, next]) if (el) {
      el.style.setProperty('--op-hero-h', m.h + 'px');
      el.style.setProperty('--op-travel', m.travel + 'px');
      el.style.setProperty('--op-gap', m.gap + 'px');
    }
    // the shrink: where the intro's picture stands in the held stage (the stage's own coordinates are the screen's while
    // it is held, and the hero's too)
    if (land && stage) {
      const s = stage.getBoundingClientRect(), l = land.getBoundingClientRect();
      m.land = { x: l.left - s.left, y: l.top - s.top, w: l.width, h: l.height, o: pos(media(land) || land) };
      // the pictures that shrink, laid out whole over the hero
      for (const el of [picture, ...crosses]) unplace(el);
      m.boxes = new Map([picture, ...crosses].filter(Boolean).map((el) => [el, fit(el, { x: 0, y: 0, w: m.vw, h: m.h }, ...inHero(el))]));
    }
    if (reel) {
      const s = hero.getBoundingClientRect(), f = reel.getBoundingClientRect();
      m.frame = { x: f.left - s.left, y: f.top - s.top, w: f.width, h: f.height };
      // the picture is laid out whole over the whole screen, its frame's offset taken back
      if (reelMedia) { unplace(reelMedia); m.reelBox = fit(reelMedia, { x: 0, y: 0, w: m.vw, h: vh }, m.frame.x, m.frame.y); }
      m.sides = words.map((w) => { const r = w.getBoundingClientRect(); return r.left + r.width / 2 < f.left + f.width / 2 ? -1 : 1; });
    }
    // what leaves as the opening starts: everything in the hero but its picture, the crossing pictures, the frame of the
    // reel and the words that part (they leave at the end)
    for (const el of hero.querySelectorAll('.op-leaves')) el.classList.remove('op-leaves');
    const keep = [picture, reel, ...crosses, ...words].filter(Boolean);
    (function walk(el) {
      for (const c of el.children) {
        if (keep.includes(c) || ['SCRIPT', 'TEMPLATE', 'STYLE', 'SOURCE'].includes(c.tagName)) continue;
        if (keep.some((k) => c.contains(k))) walk(c); else c.classList.add('op-leaves');
      }
    })(hero);
    frame(true);
  }

  /* ---- one read of the scroll position ---- */
  function frame(force) {
    queued = false;
    if (!on || !m) return;
    const s = scrollY - m.top;
    const end = kind === 'sheet-rises' ? m.h + m.gap : kind === 'object-assembles' ? null : m.travel;
    if (kind === 'object-assembles') return build(s, force);
    const p = clamp(s / end);
    hero.style.setProperty('--op-p', p.toFixed(4));
    if (next) next.style.setProperty('--op-p', p.toFixed(4));
    // the hero's words are gone by 0.3 screen of scroll, before the picture or an edge reaches them
    const fade = smooth(span(s, 0, 0.3 * m.vh));
    hero.style.setProperty('--op-fade', fade.toFixed(4));
    hero.toggleAttribute('data-op-gone', fade >= 0.98);
    const done = p >= 1;
    if (done !== hero.hasAttribute('data-op-done')) hero.toggleAttribute('data-op-done', done);
    // the push's next chapter arrives from 0.3 and takes the pointer once it is there
    if (next) next.toggleAttribute('data-op-in', kind === 'camera-push' ? p > 0.45 : true);
    // the landing section's heading comes in by half the move (clean-8b item 2): the intro's beside the travelling
    // picture, the next chapter's once its opening covers the stage (0.5); the intro's other words wait until the
    // picture has landed (0.85)
    if (next) next.toggleAttribute('data-op-heading', kind === 'shrink-into-intro' || kind === 'camera-push' ? p >= 0.5 : true);
    if (next) next.toggleAttribute('data-op-landed', kind === 'shrink-into-intro' ? p >= 0.85 : kind === 'camera-push' ? p >= 0.5 : true);
    if (nav && bleed) {
      const bar = nav.offsetHeight || 72;
      const photoNext = !!(stage && stage.querySelector('[data-chapter="photo"]'));
      const solid = kind === 'shrink-into-intro' ? p > 0.18 : kind === 'camera-push' ? (photoNext ? null : p > 0.5) : kind === 'sheet-rises' ? s >= m.h + m.gap - bar - 0.55 * m.edge : null;
      if (solid !== null && solid !== nav.hasAttribute('data-solid')) nav.toggleAttribute('data-solid', solid);
    }

    if (kind === 'shrink-into-intro' && picture && m.land) {
      // the picture lands by 0.85 and rests there; the crossing pictures come one every 0.3 screen
      const q = smooth(span(p, 0, 0.85));
      const R = { x: lerp(0, m.land.x, q), y: lerp(0, m.land.y, q), w: lerp(m.vw, m.land.w, q), h: lerp(m.h, m.land.h, q) };
      for (const el of [picture, ...crosses]) {
        const P = m.boxes && m.boxes.get(el);
        if (!P) continue;
        const o = el.__opPos || (el.__opPos = pos(el));
        place(el, P, R, [lerp(o[0], m.land.o[0], q), lerp(o[1], m.land.o[1], q)]);
      }
      const n = Math.min(crosses.length, Math.floor((p * (parseFloat(hero.getAttribute('data-op-length')) || 1.5)) / 0.3));
      crosses.forEach((el, i) => el.classList.toggle('is-on', i < n));
    } else if (kind === 'camera-push' && picture) {
      // the camera goes in about the subject; a photograph never past 1.3 screen pixels a file pixel (photo-upscale)
      let zoom = parseFloat(opAttr('data-op-zoom')) || 1.8;
      const img = media(picture);
      if (img && img.tagName === 'IMG' && img.naturalWidth) {
        const [fw, fh] = filePx(img), fill = Math.max(img.offsetWidth / fw, img.offsetHeight / fh);
        zoom = Math.max(1, Math.min(zoom, 1.3 / fill));
      }
      const f = (opAttr('data-op-focus') || '50 50').trim().split(/\s+/).map(parseFloat);
      const fx = isNaN(f[0]) ? 50 : f[0], fy = isNaN(f[1]) ? 50 : f[1];
      const z = 1 + (zoom - 1) * smooth(span(p, 0, 0.5));
      picture.style.transformOrigin = `${fx}% ${fy}%`;
      picture.style.transform = `scale(${z.toFixed(4)})`;
      // the next chapter opens where the subject opens (data-op-window "x y w h" in percent of the hero: the door, the
      // laptop's screen): it shows in that opening from 0.3, carried by the camera, and from 0.35 the opening itself
      // grows about its own middle, its own shape, until it covers the stage at 0.5, the chapter's heading with it
      // (clean-8b item 2: words by half the move); the chapter then holds for the rest: the step through the door
      const win = (opAttr('data-op-window') || '').trim().split(/\s+/).map(parseFloat);
      if (stage && win.length === 4 && win.every((v) => !isNaN(v))) {
        const W0 = { x: win[0] * m.vw / 100, y: win[1] * m.h / 100, w: win[2] * m.vw / 100, h: win[3] * m.h / 100 };
        const Fx = fx * m.vw / 100, Fy = fy * m.h / 100;
        const W = { x: Fx + z * (W0.x - Fx), y: Fy + z * (W0.y - Fy), w: z * W0.w, h: z * W0.h };
        const cx = W.x + W.w / 2, cy = W.y + W.h / 2;
        const cover = Math.max(2 * Math.max(cx, m.vw - cx) / W.w, 2 * Math.max(cy, m.vh - cy) / W.h);
        const g = 1 + (cover - 1) * Math.pow(span(p, 0.35, 0.5), 2.2);
        const R = { x: cx - W.w * g / 2, y: cy - W.h * g / 2, w: W.w * g, h: W.h * g };
        stage.style.opacity = span(p, 0.3, 0.36).toFixed(3);
        stage.style.clipPath = p >= 1 ? '' : `inset(${R.y.toFixed(1)}px ${(m.vw - R.x - R.w).toFixed(1)}px ${(m.vh - R.y - R.h).toFixed(1)}px ${R.x.toFixed(1)}px)`;
        stage.style.translate = '0 0';
      }
    } else if (kind === 'reel-from-words' && reelMedia && m.frame) {
      // the picture opens from its frame to the whole screen as the words part
      const q = smooth(span(p, 0, 0.9));
      const F = m.frame, R = { x: lerp(F.x, 0, q), y: lerp(F.y, 0, q), w: lerp(F.w, m.vw, q), h: lerp(F.h, m.vh, q) };
      if (m.reelBox) place(reelMedia, m.reelBox, R, reelMedia.__opPos || (reelMedia.__opPos = pos(reelMedia)));
      // each word keeps its gap to the picture's edge and goes ahead of it to the screen's edge and out: the picture
      // never runs over a word; they fade as they reach the edge
      const part = (R.w - F.w) / 2;
      words.forEach((w, i) => { w.style.translate = `${((m.sides[i] || 1) * part).toFixed(1)}px 0`; });
      hero.style.setProperty('--op-out', smooth(span(q, 0.45, 0.7)).toFixed(4));
      // at the end the next section's own film takes over at the same place and time
      const handed = p >= 0.97;
      if (handed !== hero.hasAttribute('data-op-handed')) {
        hero.toggleAttribute('data-op-handed', handed);
        if (handed && fullMedia && reelMedia && fullMedia.tagName === 'VIDEO' && reelMedia.tagName === 'VIDEO') { try { fullMedia.currentTime = reelMedia.currentTime; } catch { /* not seekable yet */ } }
      }
    }
  }

  /* ---- the assembly: the product photograph in its parts (the same picture, cut a part by a polygon), apart over the
     stage from the first frame (an exploded view) and brought together a part a beat, 0.7 screen a beat; one word a
     beat. Never a drawing beside the photograph. ---- */
  function build(s, force) {
    // it starts as the section comes up (half a screen before it holds), and the assembled lamp rests for the last
    // half screen of the hold
    const into = scrollY - m.nextTop + 0.5 * m.vh, p = clamp(into / m.travel);
    next.style.setProperty('--op-p', p.toFixed(4));
    const x = p * beats;
    for (const el of parts) {
      const t = smooth(clamp(x - +el.getAttribute('data-op-beat')));
      const dx = parseFloat(el.getAttribute('data-op-dx')) || 0, dy = parseFloat(el.getAttribute('data-op-dy')) || 0;
      el.style.translate = `${(dx * (1 - t)).toFixed(2)}% ${(dy * (1 - t)).toFixed(2)}%`;
    }
    const i = Math.min(beats - 1, Math.floor(x));
    if (i !== at || force) { at = i; says.forEach((el, n) => el.classList.toggle('is-on', n === i)); }
  }

  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => frame(false)); } };
  mq.addEventListener('change', mode);
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { clearTimeout(measure.t); measure.t = setTimeout(measure, 120); });
  addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  for (const el of [picture, ...crosses, reelMedia, media(land)]) if (el && el.tagName === 'IMG' && !el.complete) el.addEventListener('load', measure, { once: true });
  if (reelMedia && reelMedia.tagName === 'VIDEO') reelMedia.addEventListener('loadedmetadata', measure, { once: true });
  mode();
})();

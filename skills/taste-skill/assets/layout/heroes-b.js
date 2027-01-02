/*
  taste-skill heroes-b.js - the hero motion of the group b heroes (heroes-b.json), loaded as a module after
  system.js. Each part starts from the finished hero in the markup: with no script, under reduced motion or in
  a screenshot browser it stays as written. Ease-out curves, 600-1200ms, nothing bounces.
    [data-hb-turn="<before>"]   object-then-words: the icon's number turns once from <before> to its own value
    [data-hb-type="a|b|c"]      prompt-centre: the field's placeholder types each example (55ms a letter), holds 2.2s,
                                clears and types the next; it stops for good once the visitor focuses or types.
                                [data-hb-fill] buttons put their words in the field named by the attribute
    [data-hb-arc]               centred-tile-arc: the tiles start stacked on the centre one and open outwards once
                                (--hb-spread 0 to 1, a CSS transition: 1000ms ease-out, 60ms apart from the centre)
    [data-hb-scatter-field]     centred-scatter: the tiles come in (data-hb-scatter="in": the CSS animation, 900ms
                                ease-out, each after its own --d) and drift with the pointer by depth (--mx, --my
                                eased towards the pointer's place over the hero, -1 to 1); otherwise "still"
    [data-hb-fit="560"]         giant-word-behind: the word's size is set so it spans its box exactly, at most the
                                attribute's px; again when the fonts load and on resize; then the object in front of it is
                                moved (and scaled from its foot where it must) so it covers at most a third of any
                                letter (place(): data-hb-place, --hb-obj-dx, --hb-obj-s), at every width
    [data-hb-note="#id"]        split-form: a select whose options carry data-note writes the chosen option's note
                                into #id (what follows the choice), the new line fading in over 600ms
*/
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const shot = () => document.documentElement.dataset.motion === 'off' || new URLSearchParams(location.search).has('shot') ||
  (/HeadlessChrome/.test(navigator.userAgent) && document.documentElement.dataset.motion !== 'live' &&
   window[Symbol.for('taste.visit.motion')] !== true);
const EASE = 'cubic-bezier(.2, .7, .2, 1)';

function turn(el) {
  const now = el.querySelector('span');
  if (!now || !el.animate) return;
  const before = now.cloneNode(true);
  before.textContent = el.dataset.hbTurn;
  before.setAttribute('aria-hidden', 'true');
  el.prepend(before);
  const o = { duration: 900, easing: EASE, delay: 450, fill: 'both' };
  before.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-70%)', opacity: 0 }], o).finished.then(() => before.remove(), () => before.remove());
  now.animate([{ transform: 'translateY(70%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], o);
}

function type(field) {
  const list = field.dataset.hbType.split('|').map(s => s.trim()).filter(Boolean);
  if (!list.length) return;
  let i = 0, n = 0, dir = 1, timer = 0, stopped = false;
  const stop = () => { stopped = true; clearTimeout(timer); };
  field.addEventListener('focus', stop, { once: true });
  field.addEventListener('input', stop, { once: true });
  const step = () => {
    if (stopped) return;
    const text = list[i];
    n += dir;
    field.placeholder = text.slice(0, n);
    if (dir > 0 && n >= text.length) { dir = -1; timer = setTimeout(step, 2200); return; }
    if (dir < 0 && n <= 0) { dir = 1; i = (i + 1) % list.length; timer = setTimeout(step, 400); return; }
    timer = setTimeout(step, dir > 0 ? 55 : 18);
  };
  n = list[0].length; dir = -1; field.placeholder = list[0];
  timer = setTimeout(step, 2600);
}

function fill() {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-hb-fill]');
    if (!b) return;
    const field = document.querySelector(b.dataset.hbFill);
    if (!field) return;
    field.value = b.textContent.trim();
    field.dispatchEvent(new Event('input'));
    field.focus();
  });
}

function note(select) {
  const out = document.querySelector(select.dataset.hbNote);
  if (!out) return;
  select.addEventListener('change', () => {
    const text = select.selectedOptions[0]?.dataset.note;
    if (!text || text === out.textContent) return;
    out.textContent = text;
    if (!reduced() && out.animate) out.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: EASE });
  });
}

function arc(row) {
  row.dataset.hbArc = 'closed';
  row.getBoundingClientRect();
  requestAnimationFrame(() => requestAnimationFrame(() => { row.dataset.hbArc = 'open'; }));
}

function scatter(field) {
  if (reduced() || shot()) { field.dataset.hbScatter = 'still'; return; }
  field.dataset.hbScatter = 'in';
  const hero = field.closest('.hero') || field.parentElement;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const tick = () => {
    x += (tx - x) * .08; y += (ty - y) * .08;
    field.style.setProperty('--mx', x.toFixed(3)); field.style.setProperty('--my', y.toFixed(3));
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .002 ? requestAnimationFrame(tick) : 0;
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; go();
  });
  hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; go(); });
}

function fit(word) {
  const box = word.parentElement;
  const max = parseFloat(word.dataset.hbFit) || 560;
  const run = () => {
    word.style.fontSize = '100px';
    const w = word.scrollWidth, cs = getComputedStyle(box);
    const room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    word.style.fontSize = w > 0 && room > 0 ? Math.min(max, 100 * room / w).toFixed(2) + 'px' : '';
    place(word);
  };
  run();
  if (document.fonts) document.fonts.ready.then(run);
  let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(run, 100); });
  // again once the object's picture is in and once the entrance has settled (it measures the drawn object)
  for (const img of word.closest('.hb-giant')?.querySelectorAll('.hb-giant__obj img') || []) if (!img.complete) img.addEventListener('load', () => place(word), { once: true });
  setTimeout(() => place(word), 1400);
  // and once a 3D piece in the object goes live (its own canvas then decides)
  for (const three of word.closest('.hb-giant')?.querySelectorAll('.hb-giant__obj .three') || []) {
    new MutationObserver(() => { if (three.dataset.threeState === 'live') place(word); }).observe(three, { attributes: true, attributeFilter: ['data-three-state'] });
  }
}

/* giant-word-behind: the name stays readable (clean-6c item 2; r23 Nordlicht: the lamp's upright stood over the whole d,
   "Norllicht" at 1440, and over the whole r on a phone, "No dlicht"). The object stands in front of the word and may
   cross a letter's edge, never more than a third of any letter's ink. At every width the object is moved along the word
   to the nearest place where every letter keeps two thirds (a gap between letters, or the word's end), and where no
   place is wide enough it is scaled down from its foot until one is (to 40% of its size at most). The drawing's own
   pixels decide (the alpha of its picture: the render, a live 3D piece's own canvas drawn again and read at once, else
   its poster), never its box, and each letter is read on its own ink (the glyph drawn in the word's face, 16 x 20
   points), never its box (clean-10b item 4; r26 Nordlicht: the 8-column box sample read the post over the N's right
   stem as 25% and kept it there at 390, the gate's 6-column one 50%). --hb-obj-dx and --hb-obj-s on .hb-giant__obj move
   and scale what it holds (heroes-b.css); data-hb-place says what was done (kept, moved, scaled, crowded: no place keeps
   every letter, the gate's hero-letter FAILs it). Without script, or with a picture the page cannot read (another
   origin), the object stands where the stylesheet puts it. The object is placed again once its 3D piece goes live. */
const COVER = 0.25;   // (a margin under the gate's third: a 3D piece rocks a few degrees at rest)
const maskCache = new WeakMap();
// a live 3D piece's canvas (assets/three kit.js: el.__three) drawn again and read in the same task (its WebGL drawing
// buffer is not kept), as a mask of its box; null when it cannot be read
function canvasMask(canvas, three) {
  try {
    const k = Math.min(1, 320 / Math.max(canvas.width, canvas.height));
    const w = Math.max(1, Math.round(canvas.width * k)), h = Math.max(1, Math.round(canvas.height * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    three.ctx.renderer.render(three.ctx.scene, three.ctx.camera);
    x.drawImage(canvas, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
    let any = false;
    for (let i = 0; i < a.length; i++) { a[i] = d[i * 4 + 3]; if (a[i]) any = true; }
    return any ? { w, h, a } : null;
  } catch { return null; }
}
function alphaMask(img) {
  const key = img.currentSrc || img.src, hit = maskCache.get(img);
  if (hit && hit.key === key) return hit.mask;
  const k = Math.min(1, 320 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
  let mask = null;
  try {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
    mask = { w, h, a };
  } catch { mask = null; }   // (a picture of another origin cannot be read: the stylesheet's place stands)
  maskCache.set(img, { key, mask });
  return mask;
}
// where the picture is drawn inside its box (object-fit and object-position), in the viewport
function drawnRect(img) {
  // (in its layout box, then mapped onto the box on screen: a wrapper's entrance scale moves both alike)
  const r = img.getBoundingClientRect(), cs = getComputedStyle(img), nw = img.naturalWidth, nh = img.naturalHeight;
  const bw = img.offsetWidth || r.width, bh = img.offsetHeight || r.height, kx = r.width / bw, ky = r.height / bh;
  const fitTo = cs.objectFit;
  let sx, sy;
  if (fitTo === 'fill') { sx = bw / nw; sy = bh / nh; }
  else { let s = fitTo === 'cover' ? Math.max(bw / nw, bh / nh) : fitTo === 'none' ? 1 : Math.min(bw / nw, bh / nh); if (fitTo === 'scale-down') s = Math.min(1, s); sx = sy = s; }
  const dw = nw * sx, dh = nh * sy, p = String(cs.objectPosition || '50% 50%').split(/\s+/);
  const at = (v, free) => /%$/.test(v) ? parseFloat(v) / 100 * free : /px$/.test(v) ? parseFloat(v) : v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? free : free / 2;
  return { l: r.left + at(p[0] || '50%', bw - dw) * kx, t: r.top + at(p[1] || '50%', bh - dh) * ky, w: dw * kx, h: dh * ky };
}
// each letter's ink box: the range's box narrowed to the glyph's own ascent and descent (the face's metrics)
function inkBoxes(el) {
  const cs = getComputedStyle(el), out = [];
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) for (let i = 0; i < n.data.length; i++) {
    const ch = n.data[i];
    if (!/\S/.test(ch)) continue;
    const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
    const q = rg.getBoundingClientRect();
    if (q.width < 1 || q.height < 1) continue;
    const m = ctx.measureText(ch), fa = m.fontBoundingBoxAscent, fd = m.fontBoundingBoxDescent;
    // the range's box is the face's content area: its baseline sits fontBoundingBoxAscent under its top (scaled to the box)
    const k = fa + fd > 0 ? q.height / (fa + fd) : 1, base = q.top + fa * k;
    const t = Number.isFinite(m.actualBoundingBoxAscent) ? base - m.actualBoundingBoxAscent * k : q.top;
    const b = Number.isFinite(m.actualBoundingBoxDescent) ? base + m.actualBoundingBoxDescent * k : q.bottom;
    const T = Math.max(q.top, t), B = Math.min(q.bottom, Math.max(t + 2, b));
    out.push({ ch, l: q.left, r: q.right, t: T, b: B, ink: inkOf(ch, ctx.font, cs, q, base, T, B) });
  }
  return out;
}
// the canvas's font-stretch keyword nearest a computed font-stretch (a percentage)
const STRETCH = [[50, 'ultra-condensed'], [62.5, 'extra-condensed'], [75, 'condensed'], [87.5, 'semi-condensed'], [100, 'normal'], [112.5, 'semi-expanded'], [125, 'expanded'], [150, 'extra-expanded'], [200, 'ultra-expanded']];
const stretchKey = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? STRETCH.reduce((a, b) => (Math.abs(b[0] - n) < Math.abs(a[0] - n) ? b : a))[1] : 'normal'; };
// a letter's inked points: the glyph drawn in the word's face into a canvas the size of its box, read on a 16 x 20 grid
// (the gate's layout-check.js reads them the same way); a glyph the canvas cannot draw keeps its box's 8 x 10 grid
function inkOf(ch, font, cs, q, base, t, b) {
  const GX = 16, GY = 20, pts = [], W = Math.max(1, Math.ceil(q.width)), H = Math.max(1, Math.ceil(q.height));
  try {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.font = font; try { g.fontStretch = stretchKey(cs.fontStretch); } catch { /* an older canvas */ }
    g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
    // drawn at the size and width the word is drawn: its scale from the face's ascent, its width from the letter's advance
    // on the screen (a fitted, stretched or entering word: r26 Nordlicht's Archivo at 125% width)
    const m = g.measureText(ch), ky = (base - q.top) / Math.max(1, m.fontBoundingBoxAscent || (base - q.top));
    const adv = q.width - (parseFloat(cs.letterSpacing) || 0) * ky, kx = m.width > 0 && adv > 0 ? adv / m.width : ky;
    g.setTransform(kx, 0, 0, ky, 0, 0); g.fillText(ch, 0, m.fontBoundingBoxAscent || (base - q.top) / ky);
    const d = g.getImageData(0, 0, W, H).data;
    for (let i = 0; i < GX; i++) for (let j = 0; j < GY; j++) {
      const x = q.left + (q.right - q.left) * (i + .5) / GX, y = t + (b - t) * (j + .5) / GY;
      const px = Math.min(W - 1, Math.floor(x - q.left)), py = Math.min(H - 1, Math.max(0, Math.floor(y - q.top)));
      if (d[(py * W + px) * 4 + 3] >= 128) pts.push([x, y]);
    }
  } catch { /* no canvas */ }
  if (pts.length >= 6) return pts;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) pts.push([q.left + (q.right - q.left) * (i + .5) / 8, t + (b - t) * (j + .5) / 10]);
  return pts;
}
// the share of each letter the object covers when it is moved by dx and scaled by s about its foot (o: the holder's
// bottom centre); the worst letter
function worstCover(letters, mask, D, o, dx, s) {
  let worst = { share: 0, ch: '' };
  for (const L of letters) {
    let hit = 0, n = 0;
    for (const [x, y] of L.ink) {
      // the point in the untransformed picture
      const ux = o.x + (x - dx - o.x) / s, uy = o.y + (y - o.y) / s;
      n++;
      const mx = Math.floor((ux - D.l) / D.w * mask.w), my = Math.floor((uy - D.t) / D.h * mask.h);
      if (mx < 0 || my < 0 || mx >= mask.w || my >= mask.h) continue;
      if (mask.a[my * mask.w + mx] >= 128) hit++;
    }
    const share = n ? hit / n : 0;
    if (share > worst.share) worst = { share, ch: L.ch };
  }
  return worst;
}
function place(word) {
  const stage = word.closest('.hb-giant'), obj = stage?.querySelector('.hb-giant__obj');
  if (!obj) return;
  // what is drawn: a live 3D piece's own canvas, else the picture (the render, or the 3D piece's poster)
  const three = obj.querySelector('.three'), canvas = three && three.__three && three.dataset.threeState === 'live' ? three.querySelector(':scope > canvas') : null;
  const img = [...obj.querySelectorAll('img')].find(i => i.complete && i.naturalWidth > 0 && i.getClientRects().length);
  const drawn = canvas && canvas.getClientRects().length ? canvas : img;
  if (!drawn) return;
  const holder = [...obj.children].find(c => c === drawn || c.contains(drawn));
  if (!holder) return;
  obj.style.setProperty('--hb-obj-dx', '0px'); obj.style.setProperty('--hb-obj-s', '1');
  let mask = drawn === canvas ? canvasMask(canvas, three.__three) : alphaMask(img), D = null;
  if (mask && drawn === canvas) { const r = canvas.getBoundingClientRect(); D = { l: r.left, t: r.top, w: r.width, h: r.height }; }
  else if (drawn === canvas && img) { mask = alphaMask(img); }
  if (!mask) { obj.dataset.hbPlace = 'kept'; return; }
  if (!D) D = drawnRect(img);
  const hb = holder.getBoundingClientRect(), box = stage.getBoundingClientRect();
  const o = { x: hb.left + hb.width / 2, y: hb.bottom };
  const letters = inkBoxes(word);
  if (!letters.length || D.w < 1 || D.h < 1) return;
  // the drawing's own extent (its opaque columns), so a move keeps it inside the container
  let c0 = mask.w, c1 = -1;
  for (let x = 0; x < mask.w; x++) for (let y = 0; y < mask.h; y++) if (mask.a[y * mask.w + x] >= 128) { c0 = Math.min(c0, x); c1 = Math.max(c1, x); break; }
  if (c1 < 0) return;
  const inkL = D.l + c0 / mask.w * D.w, inkR = D.l + (c1 + 1) / mask.w * D.w;
  const now = worstCover(letters, mask, D, o, 0, 1);
  if (now.share <= COVER) { obj.dataset.hbPlace = 'kept'; return; }
  let best = null;
  for (let s = 1; s >= .4 - 1e-6 && !(best && best.share <= COVER); s -= .05) {
    // where the scaled drawing may stand: inside the container's lines
    const l = o.x + (inkL - o.x) * s, r = o.x + (inkR - o.x) * s;
    const lo = box.left - l, hi = box.right - r, step = Math.max(2, (box.right - box.left) / 240);
    for (let dx = lo; dx <= hi + .5; dx += step) {
      const w = worstCover(letters, mask, D, o, dx, s), fits = w.share <= COVER, had = !!best && best.share <= COVER;
      // a place that keeps every letter first; among those (one scale: the largest that has one) the one that hides
      // least, nearer the stylesheet's place on a near tie (a move across the whole word weighs a fifth of a letter);
      // while none does, the one that hides least
      const score = (x) => x.share + 0.2 * Math.abs(x.dx) / Math.max(1, box.right - box.left);
      const better = !best ? true : fits !== had ? fits : fits ? score({ share: w.share, dx }) < score(best) : w.share < best.share - 1e-9;
      if (better) best = { dx, s, share: w.share, ch: w.ch };
    }
  }
  if (!best) return;
  obj.style.setProperty('--hb-obj-dx', best.dx.toFixed(1) + 'px');
  obj.style.setProperty('--hb-obj-s', best.s.toFixed(3));
  obj.dataset.hbPlace = best.share > COVER ? 'crowded' : best.s < 1 ? 'scaled' : 'moved';
}

function init() {
  fill();
  document.querySelectorAll('select[data-hb-note]').forEach(note);
  document.querySelectorAll('[data-hb-fit]').forEach(fit);
  document.querySelectorAll('[data-hb-scatter-field]').forEach(scatter);
  if (reduced() || shot()) return;
  document.querySelectorAll('[data-hb-turn]').forEach(turn);
  document.querySelectorAll('[data-hb-type]').forEach(type);
  document.querySelectorAll('[data-hb-arc]').forEach(arc);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

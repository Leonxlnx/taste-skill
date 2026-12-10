/*
  motion-stage.mjs - the page's big moments, found and filmed with motion on (taste-skill, references/motion.md, The peak).

  A big moment is a stage the page holds on screen for a screen of scroll or more (sticky, or pinned by a script) while
  what it shows changes. This walks the page a quarter screen at a time, finds every stage that stays put while the page
  scrolls on, then films it: frames across the hold, taken small, compared cell by cell. The share of the viewport that
  changes inside the stage is the measure the gate's motion-big check reads (rule-checks.mjs) and the frames are the
  filmstrip of the close look (inspect.mjs).

    stageLib            runs in the page: window.__stage.find() and window.__stage.jump(y, ms)
    findStages(tab)     -> [{ sel, y0, y1, screens, rect: { x, y, w, h }, area }], the longest hold first
    filmStage(tab, st)  -> { frames: [{ y, png }], share, cells, changed }   share: 0..1 of the viewport
    holdBeats(tab, st)  -> { beats: [screens into the hold], longest }   a held stage's beats (motion-hold)
    bigMoments(tab, o)  -> { vw, vh, stages }   every stage held a screen or more, filmed: the gate's motion-big and the
                           close look (inspect.mjs) both call it with BIG, so both measure the same stages the same way
    bigEnough(st), bigVerdict(stages) -> the one judgement both use: a big moment changes CHANGE_MIN of the screen, or is
                           a dealt architecture's held stage ([data-ar-track]) of KIT_AREA of the screen or more that
                           changes KIT_SHARE of its own area (the kit's held column covers 39.6%: it passes as delivered)
    decodePng(buf)      -> { w, h, ch, data }

  tab is anything with eval(expression, ms) and send(method, params): the gate's tab, or the close look's session.
  The page must be open with motion allowed (no reduced motion, a user agent without "Headless": the kit's motion.js
  reads a headless browser as a still).
*/
import { inflateSync } from 'node:zlib';

export const HOLD_MIN = 0.95;     // screens of scroll a stage is held for, at least (a screen, less one walk step's slack)
export const CHANGE_MIN = 0.4;    // the share of the viewport that changes inside it, at least
export const BEAT_MIN = 0.25;     // a beat of a held stage: the share of the viewport that changes since the last beat
export const FRAMES = 6;          // frames across a hold
export const BIG = { max: 5, keep: 6 };   // the stages bigMoments films (the gate's motion-big and the close look alike)
export const KIT_AREA = 0.3, KIT_SHARE = 0.85;   // a dealt architecture's held stage: its share of the screen, the part of it that changes
const COLS = 16, ROWS = 10;       // the cells a frame is compared in

export function stageLib() {
  if (window.__stage) return 1;
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const sel = (el) => (el.id ? '#' + el.id : el.localName + (el.classList[0] ? '.' + el.classList[0] : ''));
  const path = (el) => { const sec = el.closest('main > *, body > section, section'); return sec && sec !== el ? sel(sec) + ' ' + sel(el) : sel(el); };
  async function jump(y, ms) {
    document.documentElement.style.scrollBehavior = 'auto';
    if (document.body) document.body.style.scrollBehavior = 'auto';
    scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await pause(ms);
    return scrollY;
  }
  // every stage held on screen while the page scrolls: a part at least half the viewport high and two fifths wide whose
  // top stays where it is over a screen of scroll or more, but not over the whole page (a fixed layer)
  async function find(wait, keep = 14) {
    const vh = innerHeight, vw = innerWidth;
    const max = () => Math.max(0, document.documentElement.scrollHeight - vh);
    // once down the page and back first, so every script that pins a stage has met its section
    for (let y = 0; y <= max() && y < 80000; y += vh) await jump(y, 40);
    await jump(0, wait + 200);
    const big = (r) => r.height >= vh * 0.5 && r.width >= vw * 0.4;
    const seen = (r) => Math.max(0, Math.min(vh, r.bottom) - Math.max(0, r.top)) * Math.max(0, Math.min(vw, r.right) - Math.max(0, r.left));
    const step = Math.round(vh * (max() > vh * 8 ? 0.5 : 0.25));   // half a screen on a page over eight screens
    const ys = [], tops = new Map();
    for (let y = 0; ys.length < 400; y += step) {
      const at = await jump(Math.min(y, max()), wait);
      const i = ys.length; ys.push(at);
      // read again at every step: a pinning script wraps and moves its stage as the page reaches it
      for (const e of document.querySelectorAll('main *, body > section, body > section *, body > div *')) {
        if (e.closest('svg, header, nav, footer, [data-ui], dialog') || /^(script|style|template|br|option|source)$/.test(e.localName)) continue;
        const r = e.getBoundingClientRect();
        if (!big(r) || r.height > vh * 1.6 || seen(r) < vh * vw * 0.3) continue;
        if (!tops.has(e)) tops.set(e, []);
        tops.get(e).push({ i, top: r.top, x: Math.max(0, r.left), y: Math.max(0, r.top), w: Math.min(vw, r.right) - Math.max(0, r.left), h: Math.min(vh, r.bottom) - Math.max(0, r.top) });
      }
      if (y >= max()) break;
    }
    const runs = [];
    for (const [e, list] of tops) {
      if (!e.isConnected) continue;
      let run = null;
      // a walk step is a quarter screen, so a hold found here may be half a screen short: kept from half a screen on,
      // its two ends are searched below
      const close = () => { if (run && ys[run.b] - ys[run.a] >= vh * 0.45 && ys[run.b] - ys[run.a] < (ys[ys.length - 1] || 1) * 0.85) runs.push(run); run = null; };
      for (let k = 1; k < list.length; k++) {
        const p = list[k - 1], q = list[k];
        const held = q.i === p.i + 1 && Math.abs(q.top - p.top) < 2 && ys[q.i] - ys[p.i] > 20;
        if (held) { if (!run) run = { e, a: p.i, b: q.i, top: q.top, rect: { x: q.x, y: q.y, w: q.w, h: q.h } }; else run.b = q.i; } else close();
      }
      close();
    }
    // the largest first; a part inside a held part that is held over the same steps is the same hold
    runs.sort((a, b) => b.rect.w * b.rect.h - a.rect.w * a.rect.h || (ys[b.b] - ys[b.a]) - (ys[a.b] - ys[a.a]));
    const kept = [];
    for (const r of runs) if (!kept.some((k) => k.a === r.a && k.b === r.b && (k.e.contains(r.e) || r.e.contains(k.e))) && kept.length < keep) kept.push(r);
    // the two ends of each hold, to a sixteenth of a walk step: the first and the last scroll position where the stage
    // stands at its held place
    const out = [];
    for (const r of kept) {
      const at = async (y) => { await jump(y, 50); return r.e.isConnected && Math.abs(r.e.getBoundingClientRect().top - r.top) < 2; };
      let lo = ys[Math.max(0, r.a - 1)], hi = ys[r.a];
      for (let k = 0; k < 4 && hi - lo > 8; k++) { const m = Math.round((lo + hi) / 2); if (await at(m)) hi = m; else lo = m; }
      const y0 = hi;
      lo = ys[r.b]; hi = ys[Math.min(ys.length - 1, r.b + 1)];
      for (let k = 0; k < 4 && hi - lo > 8; k++) { const m = Math.round((lo + hi) / 2); if (await at(m)) lo = m; else hi = m; }
      // one stage a stretch of the page: of the parts held a screen or more over the same scroll, the one that covers the most
      if (lo - y0 >= vh * 0.95 && !out.some((k) => y0 < k.y1 && k.y0 < lo)) out.push({ r, y0, y1: lo });
    }
    out.sort((a, b) => a.y0 - b.y0);
    await jump(0, 60);
    return { vw, vh, height: document.documentElement.scrollHeight, stages: out.map(({ r, y0, y1 }) => ({ sel: path(r.e), y0, y1, screens: Math.round(((y1 - y0) / vh) * 100) / 100, track: !!r.e.closest('[data-ar-track]'),
      rect: { x: Math.round(r.rect.x), y: Math.round(r.rect.y), w: Math.round(r.rect.w), h: Math.round(r.rect.h) }, area: Math.round(((r.rect.w * r.rect.h) / (vw * vh)) * 100) / 100 })) };
  }
  // the cut-outs a stage shows (clean-8b item 4; r24 Nordlicht: the lamp's renders on a transparent ground changed only
  // the lamp's own pixels, 3% of the screen, and motion-big FAILed until the builder put a lit room behind it): each
  // picture inside the stage whose file leaves 15% of its pixels transparent, its box on the screen
  function renders(r) {
    const out = [];
    for (const im of document.querySelectorAll('img')) {
      const q = im.getBoundingClientRect();
      if (q.width < 60 || q.height < 60 || q.right <= r.x || q.left >= r.x + r.w || q.bottom <= r.y || q.top >= r.y + r.h || !im.naturalWidth) continue;
      let clear = 0;
      try { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) clear++; } catch { continue; }
      if (clear / 576 < 0.15) continue;
      const box = { x: Math.max(r.x, q.left), y: Math.max(r.y, q.top), w: Math.min(r.x + r.w, q.right) - Math.max(r.x, q.left), h: Math.min(r.y + r.h, q.bottom) - Math.max(r.y, q.top) };
      if (!out.some((b) => Math.abs(b.x - box.x) < 2 && Math.abs(b.y - box.y) < 2 && Math.abs(b.w - box.w) < 2 && Math.abs(b.h - box.h) < 2)) out.push(box);
    }
    return out;
  }
  window.__stage = { find, jump, renders };
  return 1;
}

export function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a png');
  let p = 8, w = 0, h = 0, bd = 8, ct = 6, il = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bd = data[8]; ct = data[9]; il = data[12]; } else if (type === 'IDAT') idat.push(data); else if (type === 'IEND') break;
    p += 12 + len;
  }
  const ch = { 0: 1, 2: 3, 4: 2, 6: 4 }[ct];
  if (bd !== 8 || il !== 0 || !ch) throw new Error(`unsupported png (depth ${bd}, type ${ct}, interlace ${il})`);
  const raw = inflateSync(Buffer.concat(idat)), stride = w * ch, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], o = y * stride, line = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? out[o + x - ch] : 0, b = y ? out[o - stride + x] : 0, c = x >= ch && y ? out[o - stride + x - ch] : 0;
      let v = raw[line + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[o + x] = v & 255;
    }
  }
  return { w, h, ch, data: out };
}

// the cells of the viewport that differ between two small frames: a cell differs when 6% of its pixels moved by more
// than a ninth of the range in one channel (type that changes counts by the box it stands in, a hairline does not)
export function changedCells(A, B) {
  const out = new Set();
  if (!A || !B || A.w !== B.w || A.h !== B.h) return out;
  const cw = A.w / COLS, chh = A.h / ROWS, n = Math.min(3, A.ch);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x0 = Math.floor(c * cw), x1 = Math.floor((c + 1) * cw), y0 = Math.floor(r * chh), y1 = Math.floor((r + 1) * chh);
    let d = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * A.w + x) * A.ch;
      for (let k = 0; k < n; k++) if (Math.abs(A.data[i + k] - B.data[i + k]) > 28) { d++; break; }
    }
    if (d >= (x1 - x0) * (y1 - y0) * 0.06) out.add(r * COLS + c);
  }
  return out;
}

// a cut-out's own pixels (clean-8b item 4): inside each render box, the pixels that are not the stage's ground in either
// frame; when RENDER_OWN of them changed between the two frames, every cell whose middle lies in its box counts as
// changed (the render is the stage's picture: a lamp lit and dimmed changes the picture, though most of its box is the
// ground behind it). The ground: the colour at the box's corners in the first frame
export const RENDER_OWN = 0.2;
export function renderCells(A, B, boxes, scale, vw, vh) {
  const out = new Set(), info = [];
  if (!A || !B || A.w !== B.w || A.h !== B.h || !boxes || !boxes.length) return { cells: out, info };
  const px = (I, x, y) => { const i = (y * I.w + x) * I.ch; return [I.data[i], I.data[i + 1], I.data[i + 2]]; };
  const far = (p, q) => Math.abs(p[0] - q[0]) > 28 || Math.abs(p[1] - q[1]) > 28 || Math.abs(p[2] - q[2]) > 28;
  for (const b of boxes) {
    const x0 = Math.max(0, Math.floor(b.x * scale)), y0 = Math.max(0, Math.floor(b.y * scale)), x1 = Math.min(A.w, Math.ceil((b.x + b.w) * scale)), y1 = Math.min(A.h, Math.ceil((b.y + b.h) * scale));
    if (x1 - x0 < 4 || y1 - y0 < 4) continue;
    const corners = [px(A, x0, y0), px(A, x1 - 1, y0), px(A, x0, y1 - 1), px(A, x1 - 1, y1 - 1)];
    const ground = [0, 1, 2].map((k) => corners.map((c) => c[k]).sort((m, n) => m - n)[1]);
    let own = 0, changed = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const p = px(A, x, y), q = px(B, x, y);
      if (!far(p, ground) && !far(q, ground)) continue;
      own++; if (far(p, q)) changed++;
    }
    const share = own >= 12 ? changed / own : 0;
    info.push({ own, changed, share: Math.round(share * 100) / 100 });
    if (share < RENDER_OWN) continue;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const cx = ((c + 0.5) / COLS) * vw, cy = ((r + 0.5) / ROWS) * vh;
      if (cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) out.add(r * COLS + c);
    }
  }
  return { cells: out, info };
}

const call = async (tab, method, params) => { const r = await tab.send(method, params, 45000); return r && r.result ? r.result : r; };
async function frame(tab, y, vw, vh, scale) {
  const r = await call(tab, 'Page.captureScreenshot', { format: 'png', clip: { x: 0, y, width: vw, height: vh, scale } });
  return r && r.data ? Buffer.from(r.data, 'base64') : null;
}

// the stage a second after a jump, and what still moves there: two frames 260ms apart once a transition has ended
async function settled(tab, y, at, vw, vh, scale) {
  await tab.eval(`window.__stage.jump(${y}, 1100)`, 20000);
  const a = await frame(tab, at, vw, vh, scale); if (!a) return null;
  await tab.eval(`window.__stage.jump(${y}, 260)`, 20000);
  const b = await frame(tab, at, vw, vh, scale); const A = decodePng(a);
  return { img: A, loop: changedCells(A, b ? decodePng(b) : null) };
}

export async function findStages(tab, { wait = 110, keep = 14 } = {}) {
  await tab.eval('(' + stageLib.toString() + ')()');
  const r = await tab.eval(`window.__stage.find(${wait}, ${keep})`, 300000);
  return r || { vw: 0, vh: 0, stages: [] };
}

// film one stage: FRAMES frames across its hold and one more at its start a moment later (what moves without the scroll
// is a loop and is left out). share: the cells inside the stage that change across the hold, over the whole viewport.
export async function filmStage(tab, st, { vw, vh, frames = FRAMES, wait = 420, scale = 0.125, full = 0 } = {}) {
  const ys = Array.from({ length: frames }, (_, i) => Math.round(st.y0 + ((st.y1 - st.y0) * i) / (frames - 1)));
  const small = [], big = [];
  let loop = new Set();
  for (const [i, y] of ys.entries()) {
    const at = await tab.eval(`window.__stage.jump(${y}, ${wait})`, 20000);
    const png = await frame(tab, at, vw, vh, scale);
    small.push(png ? decodePng(png) : null);
    if (i === 0) {
      await tab.eval(`window.__stage.jump(${y}, 260)`, 20000); const again = await frame(tab, at, vw, vh, scale); loop = changedCells(small[0], again ? decodePng(again) : null);
      // a transition still running after the jump (the camera easing to its step's view, a state fading in) is no loop:
      // a second look a second later keeps only the cells that still move, and the settled frame opens the film
      // (clean-4 item 5, r22 Feld: the spine's timed camera read as a loop, so its change counted 3% of the screen)
      if (loop.size) { const s = await settled(tab, y, at, vw, vh, scale); if (s) { small[0] = s.img; loop = s.loop; } }
    }
    if (full) { const r = await call(tab, 'Page.captureScreenshot', { format: 'jpeg', quality: 70, clip: { x: 0, y: at, width: vw, height: vh, scale: full } }); big.push({ y: at, jpeg: r && r.data ? r.data : null }); }
  }
  const inside = new Set();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const cx = ((c + 0.5) / COLS) * vw, cy = ((r + 0.5) / ROWS) * vh;
    if (cx >= st.rect.x && cx <= st.rect.x + st.rect.w && cy >= st.rect.y && cy <= st.rect.y + st.rect.h) inside.add(r * COLS + c);
  }
  const changed = new Set();
  for (let i = 1; i < small.length; i++) for (const c of changedCells(small[i - 1], small[i])) if (inside.has(c) && !loop.has(c)) changed.add(c);
  for (const c of changedCells(small[0], small[small.length - 1])) if (inside.has(c) && !loop.has(c)) changed.add(c);
  // a cut-out render held on the stage counts by its own pixels (clean-8b item 4)
  let render = null;
  const boxes = await tab.eval(`window.__stage.renders(${JSON.stringify(st.rect)})`, 20000).catch(() => null);
  if (Array.isArray(boxes) && boxes.length) {
    const pairs = [...small.slice(1).map((f, i) => [small[i], f]), [small[0], small[small.length - 1]]];
    let best = 0;
    for (const [a, b] of pairs) { const R = renderCells(a, b, boxes, scale, vw, vh); for (const c of R.cells) if (inside.has(c) && !loop.has(c)) changed.add(c); for (const x of R.info) best = Math.max(best, x.share); }
    render = { boxes: boxes.length, own: best };
  }
  return { ys, frames: big, cells: COLS * ROWS, changed: changed.size, share: Math.round((changed.size / (COLS * ROWS)) * 100) / 100, ...(render ? { render } : {}) };
}

// the beats of a held stage (clean-4 item 1): an experience (a dealt architecture's track, the big piece) holds 2 to 4
// screens with something new about every screen (it was 4 to 8 with a beat every 1.5; r22 Feld's brewhouse held 5
// screens for two photos). Frames every quarter screen across the hold; a beat is a frame where a quarter of the
// viewport has changed inside the stage since the last beat (BEAT_MIN, loops left out: the held picture stands in the
// grid at 6 to 8 of the 12 columns, and a peak lit in place changes less than the motion-big measure). longest: the
// most screens of scroll with no beat, from the hold's start, between beats or to its end.
export async function holdBeats(tab, st, { vw, vh, step = 0.25, wait = 300, scale = 0.125, share: need = BEAT_MIN } = {}) {
  const n = Math.max(2, Math.min(48, Math.round((st.y1 - st.y0) / (vh * step)) + 1));
  const ys = Array.from({ length: n }, (_, i) => Math.round(st.y0 + ((st.y1 - st.y0) * i) / (n - 1)));
  const inside = new Set();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const cx = ((c + 0.5) / COLS) * vw, cy = ((r + 0.5) / ROWS) * vh;
    if (cx >= st.rect.x && cx <= st.rect.x + st.rect.w && cy >= st.rect.y && cy <= st.rect.y + st.rect.h) inside.add(r * COLS + c);
  }
  let ref = null, refY = st.y0, loop = new Set(), longest = 0;
  const beats = [];
  // (a cut-out render counts by its own pixels here too: clean-8b item 4)
  let boxes = null;
  for (const [i, y] of ys.entries()) {
    const at = await tab.eval(`window.__stage.jump(${y}, ${wait})`, 20000);
    const png = await frame(tab, at, vw, vh, scale), img = png ? decodePng(png) : null;
    if (i === 0) {
      boxes = await tab.eval(`window.__stage.renders(${JSON.stringify(st.rect)})`, 20000).catch(() => null);
      ref = img; await tab.eval(`window.__stage.jump(${y}, 260)`, 20000); const again = await frame(tab, at, vw, vh, scale); loop = changedCells(img, again ? decodePng(again) : null);
      if (loop.size) { const s = await settled(tab, y, at, vw, vh, scale); if (s) { ref = s.img; loop = s.loop; } }
      continue;
    }
    const cells = new Set([...changedCells(ref, img)].filter((c) => inside.has(c) && !loop.has(c)));
    if (boxes && boxes.length) for (const c of renderCells(ref, img, boxes, scale, vw, vh).cells) if (inside.has(c) && !loop.has(c)) cells.add(c);
    const share = cells.size / (COLS * ROWS);
    if (share >= need) { longest = Math.max(longest, (y - refY) / vh); beats.push(Math.round(((y - st.y0) / vh) * 100) / 100); ref = img; refY = y; }
  }
  longest = Math.max(longest, (st.y1 - refY) / vh);
  return { beats, longest: Math.round(longest * 100) / 100, step };
}

// the judgement of a filmed stage (clean-6b item 6; r23 Feld r1 and Nordlicht: the kit's sticky spine and held column
// cover 39% and 39.6% of the screen and change all of it, and motion-big FAILed them at 40%: a dealt kit piece passes
// its own gate as delivered). A big moment changes CHANGE_MIN of the screen, or it is the held stage of an architecture
// track that covers KIT_AREA of the screen or more and changes KIT_SHARE of its own area
export function bigEnough(st) {
  if (!st || st.notFilmed) return false;
  return st.share >= CHANGE_MIN || (!!st.track && st.area >= KIT_AREA && st.share >= st.area * KIT_SHARE);
}
// the page's verdict: pass, and the stage it names (the one that passes, else the largest share)
export function bigVerdict(stages = []) {
  const filmed = stages.filter((s) => !s.notFilmed);
  const pass = filmed.find(bigEnough) || null;
  return { pass: !!pass, best: pass || [...filmed].sort((a, b) => b.share - a.share)[0] || null };
}

// the page's biggest moment: every stage held a screen or more, filmed; the best share first. opts.enough (a share):
// filming stops at the first stage that changes that much (motion-big needs one; a pinned WebGL track on a CPU Chrome
// takes seconds a frame); the stages not filmed keep their hold (screens) for motion-hold, with no share
export async function bigMoments(tab, opts = {}) {
  const found = await findStages(tab, opts);
  const out = [];
  let done = false;
  for (const st of found.stages.slice(0, opts.max || 5)) {
    if (done) { out.push({ ...st, share: 0, frames: [], notFilmed: true }); continue; }
    const film = await filmStage(tab, st, { vw: found.vw, vh: found.vh, full: opts.full || 0 });
    out.push({ ...st, share: film.share, frames: film.frames, ...(film.render ? { render: film.render } : {}) });
    if (opts.enough && film.share >= opts.enough) done = true;
  }
  return { vw: found.vw, vh: found.vh, stages: out };
}

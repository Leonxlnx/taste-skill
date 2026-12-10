#!/usr/bin/env node
/*
  type.mjs - text treatments and the drawn wordmark (taste-skill, references/type-elements.md).

    node scripts/type.mjs wordmark --name "Kalkwand" --family "Bricolage Grotesque" --weight 700 [--opsz 96]
                                   [--font file.ttf] [--italic] [--wdth 75]
                                   [--move auto --brief "<words>" --page <kind>]
                                   [--track -0.02] [--pair "Ka:-0.03,nd:0.01"] [--join "lk"] [--alt "K=ss01,a=salt:2"]
                                   [--feat ss01] [--no-liga] [--dlig] [--mark "o=stamp"] [--dot "i=disc"]
                                   [--stack "Haus am|Deich"] [--dip 0.34] [--cut "all@auto"] [--cut-w 0.04]
                                   [--out logo.svg] [--html]
        the client's name set from the page's face and made its own, as SVG outlines (paths, no font needed at run
        time; the viewBox is the ink, so width:100% fills the column edge to edge). Targets are letters of the name,
        the first time they occur ("o", "o#2" the second, "lk" a pair). One move a name:
          --move auto  the move chosen from the name, face, page kind and brief (as `moves` shows)
          --track      tracking in em for the whole name (display sizes want -0.01 to -0.04)
          --pair       spacing of one pair in em, after the font's own kerning
          --join       a pair set so the two letters touch (a drawn ligature); "lk:0.02" overlaps them 0.02 em
          --stack      a lockup: the key word across the width, the rest small above it (--stack-size 0.3)
          --alt        a letter from the face's own alternates (ss01..ss20, salt, swsh, cv01..; ":2" the second
                       alternate); `type.mjs features` lists what the face has
          --dip        the letters below this height (in x-heights) in the second ink, var(--wm-mark)
          --mark       a letter replaced by a drawn form in its own box and stroke weight: disc, ring, stamp, half,
                       drop, leaf, wave
          --dot        the dot of an i or j replaced by a form: disc, ring, drop, leaf, square, half
                       (--dot-scale: its size against the dot; each form has its own default)
          --cut        a band cut out of the name ("all@0.45": 45% of the x-height; "all@auto") or of one letter
                       ("l@0.5"); refused where a letter would be hard to read, with the heights that work
        Forms, dots and the dip take the colour var(--wm-mark) (default the ink); the name is in currentColor.
        A face on the overused list (assets/type/index.json) is refused unless --brief names it or --page-face says it
        is the page's own face (the plan dealt the pairing; clean-8a item 3). --quiet keeps --move auto to the quiet
        moves (tracking, a join, a lockup, an alternate, a cut): a calm page's name.
    node scripts/type.mjs moves --name "<name>" --family "<face>" --weight <w> [--brief "<words>"] [--page <kind>]
        the moves that fit this name in this face, ranked, and the one --move auto takes (and why)
    node scripts/type.mjs features --family "Gloock" [--weight 400] | --font file.ttf
        the face's substitutions and kerning (gsub/gpos feature tags) and its metrics
    node scripts/type.mjs treatments --page place|product|service|software|tech|gaming [--brief "<words>"] [--story <id>] [--json]
        two or three fitting treatments for the page (one counts toward the budget of two, plus the free craft ones)
    node scripts/type.mjs make <id> [--out file.css]
        the CSS block of one treatment (assets/type/type.css) and whether it needs type.js
    node scripts/type.mjs list
        every treatment with its group, budget and the kinds it fits
    node scripts/type.mjs check <page.html> [--root <dir>] [--json <file>] [--port 5760]
        the page in a headless Chrome (served on 127.0.0.1, ports 5760-5769) at 1440, 390 and 320: show treatments
        against the budget of two and each one's max, h1 and h2 in at most two lines at 1440 and 390, small caps the
        face does not have (faked or not shown), a weight or italic the page asks for but never loads (the browser
        fakes it), and anything that makes the page wider than 320. Exit 1 when something is to fix.

  Fonts come from Google Fonts as TrueType (fonts.googleapis.com, fonts.gstatic.com; SECURITY.md) or from --font.
*/
import './lib/help.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFont, toPath, flatten, inkRuns } from './lib/font.mjs';
import { request } from './lib/net.mjs';
import { writeFile } from './lib/files.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KIT = path.join(HERE, '..', 'assets', 'type');

export function parseArgs(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t.startsWith('--')) {
      const k = t.slice(2), v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) a[k] = true; else { a[k] = v; i++; }
    } else a._.push(t);
  }
  return a;
}

// ---------------------------------------------------------------- fonts
export function googleCss(family, { weight = 400, italic = false, opsz, wdth } = {}) {
  const axes = [], vals = [];
  if (italic) { axes.push('ital'); vals.push(1); }
  if (opsz) { axes.push('opsz'); vals.push(opsz); }
  if (wdth) { axes.push('wdth'); vals.push(wdth); }
  axes.push('wght'); vals.push(weight);
  return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}:${axes.join(',')}@${vals.join(',')}`;
}
export async function loadFont(a) {
  if (a.font) return readFont(fs.readFileSync(a.font));
  if (!a.family) throw new Error('give --family "<Google Fonts family>" or --font <file.ttf>');
  const url = googleCss(a.family, { weight: +(a.weight || 400), italic: !!a.italic, opsz: a.opsz && +a.opsz, wdth: a.wdth && +a.wdth });
  const r = await request(url);
  if (!r.ok) throw new Error(`Google Fonts answered ${r.status} for ${a.family} (weight ${a.weight || 400}${a.opsz ? ', opsz ' + a.opsz : ''}${a.italic ? ', italic' : ''}): the face may not have that weight, axis or style`);
  const css = await r.text();
  const m = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.ttf)\)/);
  if (!m) throw new Error('no TrueType file in the Google Fonts answer');
  const f = await request(m[1]);
  if (!f.ok) throw new Error('font file: ' + f.status);
  return readFont(Buffer.from(await f.arrayBuffer()));
}

// ---------------------------------------------------------------- wordmark
const list = (s) => (s && s !== true ? String(s).split(',').map((x) => x.trim()).filter(Boolean) : []);
// "o" first o, "o#2" second, "lk" the pair: the index of its first letter in chars
export function findTarget(chars, t) {
  const [str, nth] = String(t).split('#');
  const want = [...str];
  let seen = 0;
  for (let i = 0; i + want.length <= chars.length; i++) {
    if (want.every((c, k) => chars[i + k] === c) && ++seen === (+nth || 1)) return i;
  }
  throw new Error(`"${t}" is not in the name`);
}
// a form in the box (x0,y0)-(x1,y1), font units y up; stem the face's stem width. SVG path data in output units.
// lw (a replaced letter): the letter's own strokes { side, top }; the form then fills the letter's ink box, so it keeps
// the letter's x-height, width (its sidebearings) and weight. Without lw (a dot) the form is round in a square box.
function form(kind, b, stem, P, lw = null) {
  const w = b.x1 - b.x0, h = b.y1 - b.y0, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  const r = Math.min(w, h) / 2;
  const pt = (x, y) => `${P.x(x)} ${P.y(y)}`;
  const R = (v) => (v * P.k).toFixed(1);
  const oval = (x, y, rx, ry, sweep = 1) => `M${pt(x - rx, y)}A${R(rx)} ${R(ry)} 0 1 ${sweep} ${pt(x + rx, y)}A${R(rx)} ${R(ry)} 0 1 ${sweep} ${pt(x - rx, y)}Z`;
  const circle = (x, y, rr, sweep = 1) => oval(x, y, rr, rr, sweep);
  const rx = lw ? w / 2 : r, ry = lw ? h / 2 : r;
  const side = lw ? lw.side : stem * 0.5, top = lw ? lw.top : stem * 0.5;
  switch (kind) {
    case 'disc': case 'dot': return oval(cx, cy, rx, ry);
    case 'ring': return oval(cx, cy, rx, ry) + oval(cx, cy, Math.max(rx - side, rx * 0.3), Math.max(ry - top, ry * 0.3), 0);
    case 'stamp': { // a rubber stamp's double ring: the letter's weight split in an outer line, a gap and an inner line
      const ring = (o, i) => oval(cx, cy, rx - side * o, ry - top * o) + oval(cx, cy, rx - side * i, ry - top * i, 0);
      return ring(0, 0.4) + ring(0.64, 1);
    }
    case 'square': return `M${pt(cx - rx, cy - ry)}L${pt(cx + rx, cy - ry)}L${pt(cx + rx, cy + ry)}L${pt(cx - rx, cy + ry)}Z`;
    case 'half': { const hr = w / 2, vr = lw ? h : w / 2; return `M${pt(b.x0, b.y0)}A${R(hr)} ${R(vr)} 0 0 1 ${pt(b.x1, b.y0)}Z`; }
    case 'drop': { // point up, round below
      const rr = Math.min(w / 2, h / 3), by = b.y0 + rr;
      return `M${pt(cx, b.y1)}C${pt(cx + rr * 0.15, b.y1 - h * 0.25)} ${pt(cx + rr, by + rr * 0.9)} ${pt(cx + rr, by)}A${R(rr)} ${R(rr)} 0 0 1 ${pt(cx - rr, by)}C${pt(cx - rr, by + rr * 0.9)} ${pt(cx - rr * 0.15, b.y1 - h * 0.25)} ${pt(cx, b.y1)}Z`;
    }
    case 'leaf': { // a leaf leaning right: two arcs from corner to corner (a letter's whole box, or a square)
      const sw = lw ? w : Math.min(w, h), sh = lw ? h : Math.min(w, h), x0 = cx - sw / 2, y0 = cy - sh / 2;
      return `M${pt(x0, y0)}A${R(sw * 0.78)} ${R(sh * 0.78)} 0 0 1 ${pt(x0 + sw, y0 + sh)}A${R(sw * 0.78)} ${R(sh * 0.78)} 0 0 1 ${pt(x0, y0)}Z`;
    }
    case 'wave': { // a band of two waves, as thick as the stem, across the box at half height
      const n = 2, seg = w / (n * 2), t = stem / 2, amp = Math.min(h * 0.18, seg * 0.55);
      let top = `M${pt(b.x0, cy + t)}`, bot = '';
      for (let i = 0; i < n * 2; i++) { const x = b.x0 + seg * i, s = i % 2 ? -1 : 1; top += `C${pt(x + seg * 0.36, cy + t + amp * s)} ${pt(x + seg * 0.64, cy + t + amp * s)} ${pt(x + seg, cy + t)}`; }
      bot += `L${pt(b.x1, cy - t)}`;
      for (let i = n * 2 - 1; i >= 0; i--) { const x = b.x0 + seg * i, s = i % 2 ? -1 : 1; bot += `C${pt(x + seg * 0.64, cy - t + amp * s)} ${pt(x + seg * 0.36, cy - t + amp * s)} ${pt(x, cy - t)}`; }
      return top + bot + 'Z';
    }
    default: throw new Error(`no form "${kind}" (disc, ring, stamp, half, drop, leaf, wave, square)`);
  }
}

// a form in place of a dot is drawn larger than the dot, so it reads as a form (a half disc needs the most)
const DOT_SCALE = { disc: 1.15, square: 1.05, ring: 1.5, drop: 1.4, leaf: 1.15, half: 1.9 };

export function wordmark(font, a) {
  if (a.stack && a.stack !== true) return stacked(font, a);
  return wordmarkLine(font, a);
}
// a name of two or more words as a lockup: the key word (the last, when it has three letters or more) fills the width,
// the rest is set small above it (--stack-size, 0.3 of the key word's size), on the same left edge. The change of
// scale is the move. --stack "Haus am|Deich" names the lines; the line that is set big is the shortest.
export function stackLines(name, spec = 'auto') {
  if (spec && spec !== 'auto' && spec !== true) return String(spec).split('|').map((x) => x.trim()).filter(Boolean);
  const w = String(name).trim().split(/\s+/);
  if (w.length < 2) throw new Error('--stack needs a name of two or more words');
  return w[w.length - 1].length >= 3 ? [w.slice(0, -1).join(' '), w[w.length - 1]] : [w[0], w.slice(1).join(' ')];
}
function stacked(font, a) {
  const lines = stackLines(a.name, a.stack);
  if (lines.join(' ').replace(/\s+/g, ' ') !== String(a.name).trim().replace(/\s+/g, ' ')) throw new Error('--stack "<line>|<line>" must hold the whole name in order');
  const parts = lines.map((l) => wordmarkLine(font, { name: l, track: a.track, pair: a.pair, 'no-liga': a['no-liga'], dlig: a.dlig, feat: a.feat }));
  const key = parts.reduce((p, q) => (q.width < p.width ? q : p)), W = key.width, sKey = 1, size = +(a['stack-size'] || 0.3);
  const sc = parts.map((p) => (p === key ? sKey : Math.min(size, W / p.width)));
  const gap = 1000 * 0.1; // a tenth of the key word's em
  let y = 0, inner = '';
  parts.forEach((p, i) => {
    const w = p.width * sc[i], h = p.height * sc[i];
    inner += `<svg x="0" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="0 0 ${p.width} ${p.height}">${p.inner}</svg>`;
    y += h + (i < parts.length - 1 ? gap * Math.max(sc[i], sc[i + 1]) : 0);
  });
  const H = +y.toFixed(1), esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(String(a.name).trim())}" class="tt-wordmark-svg">${inner}</svg>`;
  return { svg, width: W, height: H, ratio: +(W / H).toFixed(3), stem: key.stem, glyphs: parts.reduce((n, p) => n + p.glyphs, 0), marks: 0, cut: null, lines, scales: sc.map((v) => +v.toFixed(3)) };
}
function wordmarkLine(font, a) {
  const name = String(a.name || '').trim();
  if (!name) throw new Error('give --name "<the client\'s name>"');
  const chars = [...name], upm = font.upm;
  let gs = chars.map((c) => font.glyphOf(c.codePointAt(0)));
  const missing = chars.filter((c, i) => !gs[i] && c !== ' ');
  if (missing.length) throw new Error(`the face has no glyph for ${missing.join(' ')}`);
  for (const f of list(a.feat)) gs = gs.map((g) => font.substitute(g, f) ?? g);
  for (const spec of list(a.alt)) {
    const [t, fv] = spec.split('='); const [f, n] = String(fv || 'salt').split(':');
    const i = findTarget(chars, t), s = font.substitute(gs[i], f, Math.max(0, (+n || 1) - 1));
    if (s == null) throw new Error(`the face has no ${f} alternate for "${chars[i]}" (type.mjs features lists its features)`);
    gs[i] = s;
  }
  // runs: ligatures (liga on by default, dlig on request); each run keeps the index of its first letter
  let runs = gs.map((g, i) => ({ g, from: i, to: i + 1 }));
  const ligFeats = [...(a['no-liga'] ? [] : ['liga']), ...(a.dlig ? ['dlig'] : [])];
  for (const f of ligFeats) {
    const merged = font.ligate(runs.map((r) => r.g), f);
    runs = merged.map((m) => ({ g: m.g, from: runs[m.from].from, to: runs[m.to - 1].to }));
  }
  const em = (v) => +v * upm;
  const track = em(a.track || 0);
  const pairs = new Map();
  for (const spec of list(a.pair)) { const [t, v] = spec.split(':'); pairs.set(findTarget(chars, t) + [...t.split('#')[0]].length - 1, em(v)); }
  const joins = new Map();
  for (const spec of list(a.join)) { const [t, v] = spec.split(':'); const i = findTarget(chars, t); if ([...t.split('#')[0]].length !== 2) throw new Error('--join takes a pair of letters'); joins.set(i, em(v || 0)); }
  // place the runs
  const placed = [];
  let x = 0;
  runs.forEach((r, k) => {
    const cs = font.contours(r.g);
    placed.push({ ...r, x, cs, box: font.bbox(cs), ch: chars.slice(r.from, r.to).join('') });
    const next = runs[k + 1];
    if (!next) return;
    x += font.advance(r.g) + font.kern(r.g, next.g) + (chars[r.from] === ' ' || chars[next.from] === ' ' ? 0 : track) + (pairs.get(r.to - 1) || 0);
  });
  // joins: the second letter's ink starts where the first's ends, less the overlap; later letters move with it
  for (const [i, over] of joins) {
    const k = placed.findIndex((p) => p.from <= i && i < p.to);
    const A = placed[k], B = placed[k + 1];
    if (!A || !B || !A.box || !B.box) continue;
    const shift = (A.x + A.box.x1) - (B.x + B.box.x0) - over;
    for (let m = k + 1; m < placed.length; m++) placed[m].x += shift;
  }
  const xh = font.xHeight || upm * 0.5;
  const stem = stemOf(font);
  // marks: the form takes the letter's ink box and its own stroke weights (sides and top)
  const marks = [];
  for (const spec of list(a.mark)) {
    const [t, kind] = spec.split('='); const i = findTarget(chars, t);
    const p = placed.find((q) => q.from === i);
    if (!p || !p.box) throw new Error(`"${t}" has no ink to replace`);
    marks.push({ kind, box: { x0: p.x + p.box.x0, x1: p.x + p.box.x1, y0: p.box.y0, y1: p.box.y1 }, lw: strokesOf(p.cs, p.box, stem) });
    p.cs = [];
  }
  for (const spec of list(a.dot)) {
    const [t, kind] = spec.split('='); const i = findTarget(chars, t);
    const p = placed.find((q) => q.from === i);
    if (!p || p.cs.length < 2) throw new Error(`"${t}" has no separate dot`);
    // the dot: the contour whose lowest point is highest
    let best = 0;
    p.cs.forEach((c, k) => { if (Math.min(...c.map((q) => q.y)) > Math.min(...p.cs[best].map((q) => q.y))) best = k; });
    const db = font.bbox([p.cs[best]]);
    const s = Math.max(db.x1 - db.x0, db.y1 - db.y0) * +(a['dot-scale'] || DOT_SCALE[kind] || 1.15) / 2, cx = (db.x0 + db.x1) / 2, cy = (db.y0 + db.y1) / 2;
    marks.push({ kind, box: { x0: p.x + cx - s, x1: p.x + cx + s, y0: cy - s, y1: cy + s } });
    p.cs = p.cs.filter((c, k) => k !== best);
  }
  // ink bounds
  let X0 = Infinity, X1 = -Infinity, Y0 = Infinity, Y1 = -Infinity;
  const grow = (x0, y0, x1, y1) => { X0 = Math.min(X0, x0); X1 = Math.max(X1, x1); Y0 = Math.min(Y0, y0); Y1 = Math.max(Y1, y1); };
  for (const p of placed) { const b = font.bbox(p.cs); if (b) grow(p.x + b.x0, b.y0, p.x + b.x1, b.y1); }
  for (const m of marks) grow(m.box.x0, m.box.y0, m.box.x1, m.box.y1);
  if (X0 === Infinity) throw new Error('nothing to draw');
  // output units: 1 font unit = k; the ink's top-left at 0,0
  const k = 1000 / upm;
  const P = { k, x: (v) => +((v - X0) * k).toFixed(1), y: (v) => +((Y1 - v) * k).toFixed(1) };
  const W = +((X1 - X0) * k).toFixed(1), H = +((Y1 - Y0) * k).toFixed(1);
  const d = placed.map((p) => toPath(p.cs, (p.x - X0) * k, Y1 * k, k)).join('');
  const markD = marks.map((m) => form(m.kind, m.box, stem, P, m.lw));
  // the cut: a band (in the ink's own units) masked out, only where every letter it crosses stays legible
  let mask = '', maskAttr = '', cutAt = null;
  if (a.cut && a.cut !== true) {
    const [t, at] = String(a.cut).split('@');
    const cw = em(a['cut-w'] || 0.035);
    const only = t === 'all' ? null : placed.filter((q) => q.from === findTarget(chars, t));
    const bands = cutBands(font, only || placed, cw, stem).filter((r) => only || r[1] <= 0.9);
    let f = at === 'auto' || at == null ? null : +at;
    if (f == null) {
      if (!bands.length) throw new Error(`no height cuts ${t === 'all' ? 'the name' : `"${t}"`} with every letter legible: choose another move`);
      const best = bands.reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p));
      f = +((best[0] + best[1]) / 2).toFixed(2);
    } else {
      const bad = cutTrouble(font, only || placed, f * xh, cw, stem);
      if (!only && f > 0.9) bad.push({ ch: 'the name', why: 'a cut above the x-height only nicks the ascenders and reads as a fault' });
      if (bad.length) throw new Error(`a cut at ${f} x-height makes ${bad.map((b) => `"${b.ch}" (${b.why})`).join(', ')} hard to read; legible heights: ${bands.length ? bands.map((r) => r[0] === r[1] ? r[0] : `${r[0]} to ${r[1]}`).join(', ') : 'none, choose another move'} (or --cut ${t}@auto)`);
    }
    cutAt = f;
    const hgt = f * xh;
    let bx0 = X0, bx1 = X1;
    if (only) { const p = only[0]; const b = font.bbox(p.cs); bx0 = p.x + b.x0 - 1; bx1 = p.x + b.x1 + 1; }
    const id = 'wm-cut-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    mask = `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><rect x="${P.x(bx0)}" y="${P.y(hgt + cw / 2)}" width="${((bx1 - bx0) * k).toFixed(1)}" height="${(cw * k).toFixed(1)}" fill="#000"/></mask>`;
    maskAttr = ` mask="url(#${id})"`;
  }
  // the dip: the letters below a line in the second ink (a glaze over raw clay, a water line); nothing is removed, so
  // every letter stays whole. The upper copy reaches half a unit past the line so no seam shows.
  let ink = `<path fill="currentColor" d="${d}"/>`, dipAt = null;
  if (a.dip && a.dip !== true) {
    dipAt = a.dip === 'auto' ? 0.34 : +a.dip;
    if (!(dipAt > 0.08 && dipAt < 0.92)) throw new Error('--dip takes a height in x-heights between 0.1 and 0.9');
    const id = 'wm-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), ly = P.y(dipAt * xh);
    mask += `<path id="${id}-ink" d="${d}"/><clipPath id="${id}-hi"><rect width="${W}" height="${(ly + 0.5).toFixed(1)}"/></clipPath><clipPath id="${id}-lo"><rect y="${ly}" width="${W}" height="${(H - ly).toFixed(1)}"/></clipPath>`;
    ink = `<use href="#${id}-ink" fill="currentColor" clip-path="url(#${id}-hi)"/><use href="#${id}-ink" clip-path="url(#${id}-lo)" style="fill:var(--wm-mark,currentColor)"/>`;
  }
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const inner = (mask ? `<defs>${mask}</defs>` : '')
    + `<g${maskAttr}>${ink}`
    + markD.map((md) => `<path style="fill:var(--wm-mark,currentColor)" fill-rule="evenodd" d="${md}"/>`).join('')
    + `</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(name)}" class="tt-wordmark-svg">${inner}</svg>`;
  return { svg, inner, width: W, height: H, ratio: +(W / H).toFixed(3), stem: +(stem * k).toFixed(1), glyphs: placed.length, marks: marks.length, cut: cutAt, dip: dipAt };
}

// ---------------------------------------------------------------- measuring the letters
const polysOf = (p) => p.polys || (p.polys = flatten(p.cs));
// the face's stem: the ink width of l (or I) at half the x-height (its serifs left out)
export function stemOf(font) {
  const xh = font.xHeight || font.upm * 0.5;
  for (const cp of [108, 73, 105]) {
    const g = font.glyphOf(cp); if (!g) continue;
    const r = inkRuns(flatten(font.contours(g)), xh * 0.5);
    if (r.length) return r[0][1] - r[0][0];
  }
  return font.upm * 0.09;
}
// a letter's own strokes: the side (its first run across the middle) and the top (the last run down the middle)
function strokesOf(cs, box, stem) {
  const polys = flatten(cs), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
  const across = inkRuns(polys, cy), down = inkRuns(polys, cx, 'x');
  const side = across.length >= 2 ? across[0][1] - across[0][0] : stem * 0.9;
  const top = down.length >= 2 ? down[down.length - 1][1] - down[down.length - 1][0] : side * 0.85;
  return { side, top };
}
// a horizontal band at y (font units, height cw) through the placed letters: the ones it leaves hard to read. A letter
// stays legible when the band and about three quarters of a stem around it cross only upright strokes: the same number
// of strokes all the way through (no bowl closing, no counter ending, no crossbar), none wider than a stem and a half,
// and enough of the letter left above and below.
export function cutTrouble(font, placed, y, cw, stem) {
  // within 0.6 stem of the band no two strokes may meet (a bowl closing, an arch leaving its stem); within 0.35 stem no
  // stroke may end (a sliver of ink left over); within 0.25 stem nothing wider than a stem and a half (a bar)
  const M1 = stem * 0.6, M2 = stem * 0.35, ya = y - cw / 2, yb = y + cw / 2, bad = [];
  const overlaps = (r, rs) => rs.filter(([a, b]) => a < r[1] && b > r[0]).length;
  for (const p of placed) {
    const b = font.bbox(p.cs); if (!b || b.y1 <= ya - M2 || b.y0 >= yb + M2) continue;
    const ch = p.ch;
    if (b.y1 < yb + stem * 0.6) { bad.push({ ch, why: 'the band shaves its top' }); continue; }
    if (b.y0 > ya - stem * 0.6) { bad.push({ ch, why: 'the band shaves its foot' }); continue; }
    const polys = polysOf(p), steps = 24;
    let prev = null, why = '';
    for (let s = 0; s <= steps && !why; s++) {
      const yy = ya - M1 + (yb - ya + 2 * M1) * s / steps, r = inkRuns(polys, yy);
      const near = yy > ya - M2 && yy < yb + M2;
      if (prev) {
        const meet = r.some((q) => overlaps(q, prev) > 1) || prev.some((q) => overlaps(q, r) > 1);
        const ends = r.some((q) => !overlaps(q, prev)) || prev.some((q) => !overlaps(q, r));
        if (meet) why = 'the band meets a bowl or a counter where it closes';
        else if (ends && near) why = 'the band leaves a sliver where a stroke ends';
      }
      if (!why && yy > ya - stem * 0.25 && yy < yb + stem * 0.25 && r.some(([x0, x1]) => x1 - x0 > stem * 1.5)) why = 'the band crosses a bar or the round of a bowl';
      prev = r;
    }
    if (why) bad.push({ ch, why });
  }
  return bad;
}
// one side of a letter between 0.2 and 0.8 of the x-height: 'stem' (upright), 'round' (bulges out in the middle),
// 'open' (no ink there, as the right of c, e, r), 'step' (an arm or a bar: F, E) or 'slant'
export function sideOf(font, cs, side, stem) {
  const xh = font.xHeight || font.upm * 0.5, polys = flatten(cs), xs = [];
  for (let f = 0.2; f <= 0.8001; f += 0.05) {
    const r = inkRuns(polys, f * xh);
    if (!r.length) return 'open';
    xs.push(side === 'right' ? r[r.length - 1][1] : r[0][0]);
  }
  const out = side === 'right' ? xs : xs.map((v) => -v), lo = Math.min(...out), hi = Math.max(...out);
  if (out.some((v, i) => i && Math.abs(v - out[i - 1]) > stem * 0.5)) return 'step'; // an arm or a bar (F, E, a)
  if (hi - lo < stem * 0.12) return 'stem';
  const mid = Math.max(...out.slice(3, 10)), ends = Math.max(out[0], out[out.length - 1]);
  if (mid - ends > xh * 0.025 && mid >= hi - 1) return 'round';
  return 'slant';
}

// ---------------------------------------------------------------- choosing the move
// the forms and the words that give them (the brief, the page's notes, the name itself)
const FORM_CUES = [
  { on: 'dot', form: 'disc', says: 'a lamp', cues: ['lamp', 'light', 'lantern', 'candle', 'osteria', 'trattoria', 'bistro', 'wine bar', 'lume', 'licht'] },
  { on: 'dot', form: 'half', says: 'a sun on the horizon', cues: ['sun', 'sunrise', 'sunset', 'dawn', 'morning', 'sonne'] },
  { on: 'dot', form: 'leaf', says: 'a leaf', cues: ['leaf', 'field', 'garden', 'farm', 'tea', 'herb', 'plant', 'forest', 'botanic', 'orchard'] },
  { on: 'dot', form: 'drop', says: 'a drop', cues: ['water', 'drop', 'oil', 'olive', 'ink', 'dew', 'rain', 'honey', 'spring'] },
  { on: 'mark', form: 'stamp', letters: 'oO0', says: 'a postmark', cues: ['post', 'postal', 'stamp', 'seal', 'mail', 'parcel', 'letterpress'] },
  { on: 'mark', form: 'ring', letters: 'oO0', says: 'a ring', cues: ['wheel', 'bike', 'cycle', 'vinyl', 'record', 'orbit', 'loop', 'plate', 'ceramic', 'tyre'] },
  { on: 'mark', form: 'disc', letters: 'oO0', says: 'a coin, a moon', cues: ['coin', 'moon', 'pearl', 'ball', 'button', 'pill', 'mint'] },
  { on: 'dip', says: 'the line where it was dipped', cues: ['glaze', 'dipped', 'dip-dyed', 'water line', 'flood', 'tide mark', 'dye'] },
  { on: 'cut', says: 'a line through the name', cues: ['horizon', 'fold', 'layer', 'strata', 'slice', 'cut', 'paper', 'print'] },
];
// clients whose name should stay quiet: tracking, one join, an alternate or a cut; never a drawn form or dot
const SERIOUS = ['law', 'legal', 'notary', 'bank', 'finance', 'insurance', 'tax', 'audit', 'accounting', 'clinic', 'medical', 'dental', 'pharma', 'consult', 'advis', 'security', 'compliance', 'engineer', 'architect', 'research', 'institute', 'foundation', 'software', 'platform', 'data', 'analytics', 'infrastructure', 'developer', 'enterprise', 'saas', 'api'];
// the dot of an i as a form is the most common wordmark cliche: at most one name in four may get it when another move
// fits (a fixed draw from the name, so the same name always gets the same answer)
const hash = (s) => { let h = 2166136261; for (const c of String(s).toLowerCase()) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
export const dotTurn = (name) => hash(name) % 4 === 0;

export function pickMove(font, { name, brief = '', page = '', weight = 400, quiet = false } = {}) {
  const chars = [...String(name)], words = `${brief} ${name}`.toLowerCase(), stem = stemOf(font);
  // (a calm page's name stays quiet too: --quiet, clean-8a item 3)
  const serious = !!quiet || ['software', 'tech'].includes(page) || SERIOUS.some((w) => new RegExp(`\\b${w}`).test(words));
  const track = weight >= 700 ? '-0.03' : weight >= 500 ? '-0.02' : '-0.01';
  const cue = (on, extra = () => true) => FORM_CUES.filter((f) => f.on === on && extra(f)).map((f) => ({ f, hit: f.cues.find((c) => words.includes(c)) })).filter((x) => x.hit);
  const cands = [];
  // a join: a round side meeting a stem reads as drawn; two stems fuse into a blot
  const gl = chars.map((c) => font.glyphOf(c.codePointAt(0)));
  let bestJoin = null;
  for (let i = 0; i + 1 < chars.length; i++) {
    if (chars[i] === ' ' || chars[i + 1] === ' ' || !gl[i] || !gl[i + 1]) continue;
    const r = sideOf(font, font.contours(gl[i]), 'right', stem), l = sideOf(font, font.contours(gl[i + 1]), 'left', stem);
    const s = (r === 'round' && l === 'stem') || (r === 'stem' && l === 'round') ? 2 : r === 'round' && l === 'round' ? 1 : 0;
    if (!s) continue;
    const near = -Math.abs(i + 0.5 - (chars.length - 1) / 2) / chars.length; // the middle of the name joins best
    if (!bestJoin || s + near > bestJoin.s) bestJoin = { s: s + near, pair: chars[i] + chars[i + 1], kinds: `${r} meets ${l}` };
  }
  if (bestJoin) cands.push({ move: 'join', args: { join: bestJoin.pair }, score: 2 + (bestJoin.s > 1.5 ? 0.5 : 0), quiet: true, why: `"${bestJoin.pair}" joined: ${bestJoin.kinds}, so the two letters touch at one point` });
  // the face's own alternate for a letter of the name
  const feats = font.features().gsub.filter((f) => /^(ss\d\d|salt|cv\d\d|swsh)$/.test(f));
  const alt = (() => { for (const f of feats) for (let i = 0; i < chars.length; i++) if (gl[i] && font.substitute(gl[i], f) != null) return `${chars[i]}=${f}`; return null; })();
  if (alt) cands.push({ move: 'alt', args: { alt }, score: 2.4, quiet: true, why: `the face's own alternate ${alt}` });
  // a cut where every letter stays legible
  const placedPlain = chars.map((c, i) => ({ ch: c, cs: gl[i] ? font.contours(gl[i]) : [] })).filter((p) => p.cs.length);
  const bands = cutBands(font, placedPlain, font.upm * 0.03, stem).filter((r) => r[1] <= 0.9);
  const dips = cue('dip');
  if (dips.length) cands.push({ move: 'dip', args: { dip: '0.34' }, score: 3.2, quiet: false, why: `the letters below a third of the x-height in the second ink, for "${dips[0].hit}" (${dips[0].f.says})` });
  // a lockup: a name of three words or more, or one with a small joining word (Haus am Deich, House of Tides), sets the
  // key word big and the rest small above it; two equal words (Lime Hill) stay on one line
  const ws = String(name).trim().split(/\s+/);
  if (ws.length >= 3 || (ws.length === 2 && ws.some((w) => w.length <= 3))) {
    const ls = stackLines(name);
    cands.push({ move: 'stack', args: { stack: ls.join('|') }, score: 2.6, quiet: true, why: `a lockup: "${ls[ls.length - 1]}" across the width, "${ls.slice(0, -1).join(' ')}" small above it` });
  }
  if (bands.length) { const c = cue('cut'); cands.push({ move: 'cut', args: { cut: 'all@auto', 'cut-w': '0.03' }, score: 1 + (c.length ? 2.5 : 0), quiet: true, why: c.length ? `a cut, for "${c[0].hit}" (${c[0].f.says})` : 'a cut through the stems' }); }
  // drawn forms: only from a word of the brief or the name, never for a serious client
  if (!serious) {
    for (const { f, hit } of cue('mark', (f) => chars.some((c) => f.letters.includes(c)))) {
      const t = chars.find((c) => f.letters.includes(c));
      cands.push({ move: 'mark', args: { mark: `${t}=${f.form}` }, score: 3, quiet: false, why: `the ${t} drawn as ${f.says}, for "${hit}"` });
    }
    const dotted = chars.find((c) => c === 'i' || c === 'j');
    if (dotted) for (const { f, hit } of cue('dot')) cands.push({ move: 'dot', args: { dot: `${dotted}=${f.form}` }, score: 3, quiet: false, why: `the dot of the ${dotted} drawn as ${f.says}, for "${hit}"` });
  }
  // the dot: when the name itself says the form (Lume, a lamp), on its one-in-four turn, or when nothing else fits
  const others = cands.filter((c) => c.move !== 'dot'), lower = String(name).toLowerCase();
  const nameSays = (c) => FORM_CUES.some((f) => f.on === 'dot' && c.args.dot.endsWith('=' + f.form) && f.cues.some((w) => lower.includes(w)));
  const allowed = cands.filter((c) => (c.move !== 'dot' || nameSays(c) || dotTurn(name) || !others.length) && (!quiet || c.quiet));
  allowed.sort((p, q) => q.score - p.score);
  const pick = allowed[0] || null;
  return {
    serious, track,
    move: pick ? pick.move : 'track',
    args: { track, ...(pick ? pick.args : {}) },
    why: pick ? pick.why : 'tracking alone: no join, alternate, legible cut or fitting form in this name and face',
    ranked: cands.sort((p, q) => q.score - p.score).map((c) => ({ move: c.move, args: c.args, score: c.score, why: c.why, held: !allowed.includes(c) ? 'the dot of an i is kept for one name in four' : undefined })),
  };
}

// faces our test pages repeat until a page looks made by a generator (index.json overused): the wordmark refuses them
// unless the brief names the face
export function overused(family, brief = '') {
  const o = readIndex().overused || {}, f = String(family || '').toLowerCase();
  const hit = (o.faces || []).find((x) => x.toLowerCase() === f);
  if (!hit || String(brief).toLowerCase().includes(f)) return null;
  return `${hit} is on the overused list (assets/type/index.json overused: ${o.why}). Set the name in a face with a reason (${(o.instead || []).join(', ')}), or give a brief that names ${hit}.`;
}

// the heights (in x-heights, 0.01 steps, ranges) where a cut keeps every letter legible
export function cutBands(font, placed, cw, stem) {
  const xh = font.xHeight || font.upm * 0.5, top = Math.max(...placed.map((p) => (font.bbox(p.cs) || { y1: 0 }).y1)) / xh;
  const out = [];
  for (let f = 0.1; f <= top; f += 0.01) {
    const ok = !cutTrouble(font, placed, f * xh, cw, stem).length, v = +f.toFixed(2);
    if (!ok) continue;
    const last = out[out.length - 1];
    if (last && Math.abs(v - last[1] - 0.01) < 0.001) last[1] = v; else out.push([v, v]);
  }
  return out.filter((r) => r[1] - r[0] >= 0.03);
}

// ---------------------------------------------------------------- treatments
const readIndex = () => JSON.parse(fs.readFileSync(path.join(KIT, 'index.json'), 'utf8'));
export function cssBlock(id) {
  const css = fs.readFileSync(path.join(KIT, 'type.css'), 'utf8');
  const i = css.indexOf(`/* @tt ${id} */`);
  if (i < 0) return null;
  const j = css.indexOf('/* @tt-end */', i);
  return css.slice(i, j + '/* @tt-end */'.length);
}
// two or three treatments for a page: the best one show treatment, a second only if it fits as well, then craft ones
export function pick({ page = 'product', brief = '', story = '' } = {}) {
  const idx = readIndex();
  const words = String(brief).toLowerCase();
  const score = (t) => {
    let s = (t.fits && t.fits[page]) || 0;
    if (!s) return -1;
    for (const c of t.cues || []) if (c === '\\d' ? /\d/.test(words) : words.includes(c)) s += 1.5;
    if (story && (t.stories || []).includes(story)) s += 1;
    if (t.weight) s += t.weight;
    return s;
  };
  const shows = idx.treatments.filter((t) => t.counts).map((t) => ({ t, s: score(t) })).filter((x) => x.s > 2).sort((x, y) => y.s - x.s);
  // the drawn wordmark leads wherever it fits: almost every studied page owns one graphic thing no font gives
  const chosen = shows.filter((x) => x.t.id === 'wordmark' && ((x.t.fits && x.t.fits[page]) || 0) >= 2).slice(0, 1);
  for (const x of shows) {
    if (chosen.some((c) => c.t.id === x.t.id)) continue;
    if (chosen.length >= idx.budget) break;
    if (chosen.some((c) => c.t.group === x.t.group || (c.t.moment && c.t.moment === x.t.moment))) continue;
    if (chosen.length && x.s < Math.max(...chosen.map((c) => c.s)) - 1.5) break;
    chosen.push(x);
  }
  const craft = idx.treatments.filter((t) => !t.counts && ((t.fits && t.fits[page]) || 0) >= 2).slice(0, 3);
  return { page, shows: chosen.map(({ t, s }) => ({ id: t.id, name: t.name, score: +s.toFixed(1), where: t.where, says: t.says, when: t.when, never: t.never, js: t.js })), craft: craft.map((t) => ({ id: t.id, name: t.name, when: t.when })) };
}

// ---------------------------------------------------------------- check: the page in a headless Chrome
// runs in the page: the type facts of one width
const PROBE = async (W, shows, budget) => {
  const out = { w: W, issues: [], used: {} };
  const t0 = Date.now();
  while (document.readyState !== 'complete' && Date.now() - t0 < 8000) await new Promise((r) => setTimeout(r, 100));
  try { await document.fonts.ready; } catch { /* none */ }
  await new Promise((r) => setTimeout(r, 300));
  // a line-mask heading waiting below the fold is measured as the plain text it becomes
  for (const el of document.querySelectorAll('.tt-lines.is-split')) { if (el.dataset.ttHtml) { el.innerHTML = el.dataset.ttHtml; el.classList.remove('is-split'); } }
  const vis = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const name = (el) => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '')) + ' "' + (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 48) + '"';
  // lines of a heading: its text boxes grouped by their vertical middles
  const linesOf = (el) => {
    const range = document.createRange(); range.selectNodeContents(el);
    const rs = [...range.getClientRects()].filter((q) => q.width > 1 && q.height > 1).sort((p, q) => p.top - q.top);
    const lines = [];
    for (const q of rs) { const mid = (q.top + q.bottom) / 2; const ln = lines.find((l) => mid >= l.top && mid <= l.bottom); if (ln) { ln.top = Math.min(ln.top, q.top); ln.bottom = Math.max(ln.bottom, q.bottom); } else lines.push({ top: q.top, bottom: q.bottom }); }
    return lines.length;
  };
  if (W !== 320) for (const h of document.querySelectorAll('h1, h2')) {
    if (!vis(h) || h.closest('[aria-hidden="true"]')) continue;
    const n = linesOf(h);
    if (n > 2) out.issues.push({ kind: 'lines', at: W, what: `${name(h)} sets in ${n} lines at ${W} (at most two: fewer words, a wider measure or a smaller size)` });
  }
  // the show treatments on the page and the budget
  for (const s of shows) { const n = document.querySelectorAll(s.sel).length; if (n) out.used[s.id] = n; }
  const ids = Object.keys(out.used);
  if (ids.length > budget) out.issues.push({ kind: 'budget', what: `${ids.length} show treatments (${ids.join(', ')}); a page carries ${budget}, the wordmark included` });
  for (const s of shows) if (out.used[s.id] > s.max) out.issues.push({ kind: 'budget', what: `${s.id} ${out.used[s.id]} times; at most ${s.max} a page` });
  // the faces: what is loaded (web fonts only; a system face is not judged)
  const faces = [...document.fonts].map((f) => ({ fam: f.family.replace(/^["']|["']$/g, '').toLowerCase(), w: String(f.weight).split(/\s+/).map(Number), style: f.style }));
  const famOf = (cs) => cs.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:nowrap;font-size:40px;font-synthesis:none';
  probe.textContent = 'Hamburg Tue';
  const smcpMemo = new Map();
  const hasSmcp = (cs) => {
    const key = cs.fontFamily + '|' + cs.fontWeight + '|' + cs.fontStyle;
    if (smcpMemo.has(key)) return smcpMemo.get(key);
    Object.assign(probe.style, { fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, fontVariantCaps: 'normal' });
    const a = probe.getBoundingClientRect().width;
    probe.style.fontVariantCaps = 'all-small-caps';
    const b = probe.getBoundingClientRect().width;
    const v = Math.abs(a - b) > 0.5; smcpMemo.set(key, v); return v;
  };
  const seen = new Set();
  const els = [...document.body.querySelectorAll('*')].filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).slice(0, 4000);
  document.body.appendChild(probe);
  for (const el of els) {
    if (!vis(el)) continue;
    const cs = getComputedStyle(el), fam = famOf(cs), lf = fam.toLowerCase(), wt = +cs.fontWeight, ital = cs.fontStyle !== 'normal';
    const caps = cs.fontVariantCaps !== 'normal' || /"(smcp|c2sc)"/.test(cs.fontFeatureSettings);
    if (caps && !hasSmcp(cs)) {
      const synth = (cs.fontSynthesisSmallCaps || (cs.fontSynthesis.includes('small-caps') ? 'auto' : 'none')) !== 'none' && cs.fontVariantCaps !== 'normal';
      const k = 'caps|' + fam + (synth ? '1' : '0');
      if (!seen.has(k)) { seen.add(k); out.issues.push({ kind: 'caps', what: synth ? `${name(el)}: small caps faked from shrunken capitals (${fam} has no smcp); set it in plain text` : `${name(el)}: small caps asked of ${fam}, which has none; it shows plain text` }); }
    }
    const mine = faces.filter((f) => f.fam === lf);
    if (!mine.length) continue;
    const okW = (f) => (f.w.length > 1 ? wt >= f.w[0] && wt <= f.w[1] : f.w[0] === wt);
    const okS = (f) => (ital ? f.style !== 'normal' : f.style === 'normal');
    if (!mine.some((f) => okW(f) && okS(f))) {
      const k = 'face|' + lf + '|' + wt + '|' + ital;
      if (seen.has(k)) continue; seen.add(k);
      const ws = [...new Set(mine.filter(okS).flatMap((f) => f.w))].sort((p, q) => p - q);
      const fakeW = wt >= 600 && (!ws.length || Math.max(...ws) < 600) && (cs.fontSynthesisWeight || 'auto') !== 'none';
      const fakeI = ital && !mine.some(okS) && (cs.fontSynthesisStyle || 'auto') !== 'none';
      const what = fakeI ? `italic of ${fam} not loaded: the browser slants the roman` : fakeW ? `${fam} ${wt} not loaded (has ${ws.join(', ') || 'none'}): the browser thickens a lighter weight` : `${fam} ${wt}${ital ? ' italic' : ''} not loaded (has ${ws.join(', ') || 'no such style'}): it shows another weight`;
      out.issues.push({ kind: 'face', what: `${name(el)}: ${what}; load it or ask for a weight the face has` });
    }
  }
  probe.remove();
  // overflow: the page wider than the window, and the outermost things that stick out
  if (W === 320) {
    const sw = document.scrollingElement.scrollWidth;
    if (sw > W + 1) {
      const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== 'visible') return true; } return false; };
      const wide = [...document.body.querySelectorAll('*')].filter((el) => { const r = el.getBoundingClientRect(); return r.right > W + 1 && r.width > 0 && !clipped(el) && (!el.parentElement || el.parentElement.getBoundingClientRect().right <= W + 1); }).slice(0, 4);
      out.issues.push({ kind: 'overflow', at: 320, what: `the page is ${sw}px wide at 320: ${wide.map(name).join('; ') || 'nothing found that sticks out'}` });
    }
  }
  return out;
};

// node scripts/type.mjs check <page.html> [--root <dir>] [--json <file>] [--port 5760]
export async function checkPage(file, { root, port = 5760, widths = [1440, 390, 320] } = {}) {
  const { startChrome, CPU_GL } = await import('./lib/browser.mjs');
  const { serveFolder, pageRoot } = await import('./lib/serve.mjs');
  const page = path.resolve(file);
  if (!fs.existsSync(page)) throw new Error('no page at ' + page);
  const idx = readIndex();
  const shows = idx.treatments.filter((t) => t.counts).map((t) => ({ id: t.id, sel: t.sel, max: t.max }));
  const srv = await serveFolder(pageRoot(page, root), { from: port, to: port + 9, page });
  const b = startChrome({ args: [...CPU_GL, '--hide-scrollbars'] });
  const res = { page, widths: {}, issues: [], used: {} };
  try {
    await b.ready;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p, ms = 60000) => b.call(m, p, sessionId, ms);
    await S('Page.enable'); await S('Runtime.enable');
    for (const w of widths) {
      await S('Emulation.setDeviceMetricsOverride', { width: w, height: w < 600 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 600 });
      await S('Page.navigate', { url: srv.url(page) });
      await new Promise((r) => setTimeout(r, 600));
      const r = await S('Runtime.evaluate', { expression: `(${PROBE.toString()})(${w}, ${JSON.stringify(shows)}, ${idx.budget})`, awaitPromise: true, returnByValue: true }, 90000);
      if (r.exceptionDetails) throw new Error('check: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      const v = r.result.value;
      res.widths[w] = v.issues.length;
      if (w === widths[0]) res.used = v.used;
      for (const i of v.issues) if (!res.issues.some((x) => x.what === i.what)) res.issues.push(i);
    }
  } finally { await b.close(); await srv.close(); }
  return res;
}

// ---------------------------------------------------------------- command line
async function main(argv) {
  const a = parseArgs(argv);
  const cmd = a._[0];
  if (cmd === 'wordmark' || cmd === 'moves') {
    if (a.family && !a.font && !a['page-face']) { const o = overused(a.family, a.brief); if (o) throw new Error(o); }
    const font = await loadFont(a);
    if (cmd === 'moves' || a.move === 'auto') {
      const m = pickMove(font, { name: a.name, brief: a.brief || '', page: a.page || '', weight: +(a.weight || 400), quiet: !!a.quiet });
      if (cmd === 'moves') {
        console.log(`${a.name}: ${m.move} (${m.why})${m.serious ? '; a serious client: quiet moves only' : ''}\n  flags: ${Object.entries(m.args).map(([k, v]) => `--${k} "${v}"`).join(' ')}`);
        for (const c of m.ranked) console.log(`  ${String(c.score).padEnd(4)} ${c.move.padEnd(5)} ${Object.entries(c.args).map(([k, v]) => `--${k} "${v}"`).join(' ')}  ${c.why}${c.held ? ` (held: ${c.held})` : ''}`);
        return;
      }
      for (const k of ['track', 'join', 'stack', 'alt', 'dip', 'mark', 'dot', 'cut', 'cut-w']) if (m.args[k] != null && a[k] == null) a[k] = m.args[k];
      console.error(`move: ${m.move}, ${m.why}`);
    }
    const r = wordmark(font, a);
    if (a.out && a.out !== true) { writeFile(a.out, r.svg + '\n'); console.error(`wrote ${a.out}: ${r.width} x ${r.height} (ratio ${r.ratio}), ${r.glyphs} glyphs, ${r.marks} drawn forms`); }
    else process.stdout.write(r.svg + '\n');
    if (a.html) console.log(`\n<!-- in the page (type.css "wordmark"): -->\n<h1 class="tt-wordmark">${a.out && a.out !== true ? `<!-- the inline SVG of ${path.basename(a.out)} -->` : r.svg}</h1>`);
    return;
  }
  if (cmd === 'features') {
    const font = await loadFont(a);
    console.log(JSON.stringify({ unitsPerEm: font.upm, xHeight: font.xHeight, capHeight: font.capHeight, glyphs: font.numGlyphs, ...font.features() }, null, 1));
    return;
  }
  if (cmd === 'treatments') {
    const r = pick({ page: a.page, brief: a.brief, story: a.story });
    if (a.json) { console.log(JSON.stringify(r, null, 1)); return; }
    console.log(`page: ${r.page}`);
    for (const s of r.shows) console.log(`  ${s.id} (${s.name}) on ${s.where.join(' / ')}\n    says: ${s.says}\n    when: ${s.when}\n    never: ${s.never}`);
    if (!r.shows.length) console.log('  no show treatment fits strongly: set the headings plainly, well');
    console.log('craft (free): ' + r.craft.map((c) => c.id).join(', '));
    return;
  }
  if (cmd === 'make') {
    const id = a._[1];
    const t = readIndex().treatments.find((x) => x.id === id);
    const block = cssBlock(t ? t.css || t.id : id);
    if (!t || !block) throw new Error(`no treatment "${id}" (type.mjs list)`);
    const out = `${block}\n${t.js ? '/* needs assets/type/type.js, deferred */\n' : ''}`;
    if (a.out && a.out !== true) { writeFile(a.out, out); console.error('wrote ' + a.out); } else process.stdout.write(out);
    return;
  }
  if (cmd === 'check') {
    if (!a._[1]) throw new Error('give the page: type.mjs check <page.html>');
    const port = +(a.port || 5760);
    if (!(port >= 5760 && port <= 5769)) throw new Error('--port: 5760 to 5769');
    const r = await checkPage(a._[1], { root: a.root && a.root !== true ? a.root : undefined, port });
    if (a.json && a.json !== true) writeFile(a.json, JSON.stringify(r, null, 1) + '\n');
    const used = Object.entries(r.used).map(([k, v]) => `${k}${v > 1 ? ' x' + v : ''}`).join(', ');
    console.log(`type check: ${path.basename(r.page)}; show treatments: ${used || 'none'}`);
    for (const i of r.issues) console.log(`  ${i.kind.padEnd(8)} ${i.what}`);
    console.log(r.issues.length ? `${r.issues.length} to fix` : 'ok: treatments within the budget, headlines in two lines, faces as loaded, nothing wider than 320');
    if (r.issues.length) process.exitCode = 1;
    return;
  }
  if (cmd === 'list') {
    for (const t of readIndex().treatments) console.log(`${t.id.padEnd(22)} ${t.group.padEnd(9)} ${t.counts ? 'counts' : 'free  '} max ${String(t.max).padEnd(3)} ${Object.entries(t.fits || {}).filter(([, v]) => v >= 2).map(([k]) => k).join(' ')}`);
    return;
  }
  console.log('type.mjs wordmark | moves | features | treatments | make <id> | list | check <page.html>   (--help)');
}

const realOf = (p) => { try { return fs.realpathSync(p); } catch { return p; } };
if (process.argv[1] && realOf(process.argv[1]) === realOf(fileURLToPath(import.meta.url))) {
  main(process.argv.slice(2)).catch((e) => { console.error('type.mjs: ' + e.message); process.exit(1); });
}

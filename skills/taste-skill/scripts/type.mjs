#!/usr/bin/env node
/*
  type.mjs - text treatments and the drawn wordmark (taste-skill, references/type-elements.md).

    node scripts/type.mjs wordmark --name "Kalkwand" --family "Bricolage Grotesque" --weight 700 [--opsz 96]
                                   [--font file.ttf] [--italic] [--wdth 75]
                                   [--track -0.02] [--pair "Ka:-0.03,nd:0.01"] [--join "lk"] [--alt "K=ss01,a=salt:2"]
                                   [--feat ss01] [--no-liga] [--dlig] [--mark "o=disc"] [--dot "i=disc"]
                                   [--cut "all@0.45"] [--cut-w 0.04] [--out logo.svg] [--html]
        the client's name set from the page's face and made its own, as SVG outlines (paths, no font needed at run
        time; the viewBox is the ink, so width:100% fills the column edge to edge). Targets are letters of the name,
        the first time they occur ("o", "o#2" the second, "lk" a pair).
          --track      tracking in em for the whole name (display sizes want -0.01 to -0.04)
          --pair       spacing of one pair in em, after the font's own kerning
          --join       a pair set so the two letters touch (a drawn ligature); "lk:0.02" overlaps them 0.02 em
          --alt        a letter from the face's own alternates (ss01..ss20, salt, swsh, cv01..; ":2" the second
                       alternate); `type.mjs features` lists what the face has
          --mark       a letter replaced by a small drawn form the size of its ink: disc, ring, half, drop, leaf, wave
          --dot        the dot of an i or j replaced by a form: disc, ring, drop, leaf, square, half
                       (--dot-scale: its size against the dot; each form has its own default)
          --cut        a band cut out of the name ("all@0.45": 45% of the x-height) or of one letter ("e@0.5")
        Forms and dots take the colour var(--wm-mark) (default the ink); the name is in currentColor.
    node scripts/type.mjs features --family "Fraunces" [--weight 600] | --font file.ttf
        the face's substitutions and kerning (gsub/gpos feature tags) and its metrics
    node scripts/type.mjs treatments --page place|product|service|software|tech|gaming [--brief "<words>"] [--story <id>] [--json]
        two or three fitting treatments for the page (one counts toward the budget of two, plus the free craft ones)
    node scripts/type.mjs make <id> [--out file.css]
        the CSS block of one treatment (assets/type/type.css) and whether it needs type.js
    node scripts/type.mjs list
        every treatment with its group, budget and the kinds it fits

  Fonts come from Google Fonts as TrueType (fonts.googleapis.com, fonts.gstatic.com; SECURITY.md) or from --font.
*/
import './lib/help.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFont, toPath } from './lib/font.mjs';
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
function form(kind, b, stem, P) {
  const w = b.x1 - b.x0, h = b.y1 - b.y0, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  const r = Math.min(w, h) / 2;
  const pt = (x, y) => `${P.x(x)} ${P.y(y)}`;
  const circle = (x, y, rr, sweep = 1) => `M${pt(x - rr, y)}A${(rr * P.k).toFixed(1)} ${(rr * P.k).toFixed(1)} 0 1 ${sweep} ${pt(x + rr, y)}A${(rr * P.k).toFixed(1)} ${(rr * P.k).toFixed(1)} 0 1 ${sweep} ${pt(x - rr, y)}Z`;
  const R = (v) => (v * P.k).toFixed(1);
  switch (kind) {
    case 'disc': case 'dot': return circle(cx, cy, r);
    case 'ring': return circle(cx, cy, r) + circle(cx, cy, Math.max(r - stem * 0.5, r * 0.55), 0); // a stamp's ring: half the stem
    case 'square': return `M${pt(cx - r, cy - r)}L${pt(cx + r, cy - r)}L${pt(cx + r, cy + r)}L${pt(cx - r, cy + r)}Z`;
    case 'half': { const rr = w / 2; return `M${pt(b.x0, b.y0)}A${R(rr)} ${R(rr)} 0 0 1 ${pt(b.x1, b.y0)}Z`; }
    case 'drop': { // point up, round below
      const rr = Math.min(w / 2, h / 3), by = b.y0 + rr;
      return `M${pt(cx, b.y1)}C${pt(cx + rr * 0.15, b.y1 - h * 0.25)} ${pt(cx + rr, by + rr * 0.9)} ${pt(cx + rr, by)}A${R(rr)} ${R(rr)} 0 0 1 ${pt(cx - rr, by)}C${pt(cx - rr, by + rr * 0.9)} ${pt(cx - rr * 0.15, b.y1 - h * 0.25)} ${pt(cx, b.y1)}Z`;
    }
    case 'leaf': { // a leaf leaning right: two arcs from corner to corner
      const s = Math.min(w, h), x0 = cx - s / 2, y0 = cy - s / 2, rr = s * 0.78;
      return `M${pt(x0, y0)}A${R(rr)} ${R(rr)} 0 0 1 ${pt(x0 + s, y0 + s)}A${R(rr)} ${R(rr)} 0 0 1 ${pt(x0, y0)}Z`;
    }
    case 'wave': { // a band of two waves, as thick as the stem, across the box at half height
      const n = 2, seg = w / (n * 2), t = stem / 2, amp = Math.min(h * 0.18, seg * 0.55);
      let top = `M${pt(b.x0, cy + t)}`, bot = '';
      for (let i = 0; i < n * 2; i++) { const x = b.x0 + seg * i, s = i % 2 ? -1 : 1; top += `C${pt(x + seg * 0.36, cy + t + amp * s)} ${pt(x + seg * 0.64, cy + t + amp * s)} ${pt(x + seg, cy + t)}`; }
      bot += `L${pt(b.x1, cy - t)}`;
      for (let i = n * 2 - 1; i >= 0; i--) { const x = b.x0 + seg * i, s = i % 2 ? -1 : 1; bot += `C${pt(x + seg * 0.64, cy - t + amp * s)} ${pt(x + seg * 0.36, cy - t + amp * s)} ${pt(x, cy - t)}`; }
      return top + bot + 'Z';
    }
    default: throw new Error(`no form "${kind}" (disc, ring, half, drop, leaf, wave, square)`);
  }
}

// a form in place of a dot is drawn larger than the dot, so it reads as a form (a half disc needs the most)
const DOT_SCALE = { disc: 1.15, square: 1.05, ring: 1.5, drop: 1.4, leaf: 1.15, half: 1.9 };

export function wordmark(font, a) {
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
  // the face's stem: the ink width of l (or I)
  const lg = font.glyphOf(108) || font.glyphOf(73), lb = lg && font.bbox(font.contours(lg));
  const stem = lb ? lb.x1 - lb.x0 : upm * 0.09;
  const xh = font.xHeight || upm * 0.5;
  // marks and dots
  const marks = [];
  for (const spec of list(a.mark)) {
    const [t, kind] = spec.split('='); const i = findTarget(chars, t);
    const p = placed.find((q) => q.from === i);
    if (!p || !p.box) throw new Error(`"${t}" has no ink to replace`);
    marks.push({ kind, box: { x0: p.x + p.box.x0, x1: p.x + p.box.x1, y0: p.box.y0, y1: p.box.y1 } });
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
  const markD = marks.map((m) => form(m.kind, m.box, stem, P));
  // the cut: a band (in the ink's own units) masked out
  let mask = '', maskAttr = '';
  if (a.cut && a.cut !== true) {
    const [t, at] = String(a.cut).split('@');
    const hgt = +(at || 0.5) * xh, cw = em(a['cut-w'] || 0.035);
    let bx0 = X0, bx1 = X1;
    if (t !== 'all') { const p = placed.find((q) => q.from === findTarget(chars, t)); const b = font.bbox(p.cs); bx0 = p.x + b.x0 - 1; bx1 = p.x + b.x1 + 1; }
    const id = 'wm-cut-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    mask = `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><rect x="${P.x(bx0)}" y="${P.y(hgt + cw / 2)}" width="${((bx1 - bx0) * k).toFixed(1)}" height="${(cw * k).toFixed(1)}" fill="#000"/></mask>`;
    maskAttr = ` mask="url(#${id})"`;
  }
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(name)}" class="tt-wordmark-svg">`
    + (mask ? `<defs>${mask}</defs>` : '')
    + `<g${maskAttr}><path fill="currentColor" d="${d}"/>`
    + markD.map((md) => `<path style="fill:var(--wm-mark,currentColor)" fill-rule="evenodd" d="${md}"/>`).join('')
    + `</g></svg>`;
  return { svg, width: W, height: H, ratio: +(W / H).toFixed(3), stem: +(stem * k).toFixed(1), glyphs: placed.length, marks: marks.length };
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

// ---------------------------------------------------------------- command line
async function main(argv) {
  const a = parseArgs(argv);
  const cmd = a._[0];
  if (cmd === 'wordmark') {
    const font = await loadFont(a);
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
  if (cmd === 'list') {
    for (const t of readIndex().treatments) console.log(`${t.id.padEnd(22)} ${t.group.padEnd(9)} ${t.counts ? 'counts' : 'free  '} max ${String(t.max).padEnd(3)} ${Object.entries(t.fits || {}).filter(([, v]) => v >= 2).map(([k]) => k).join(' ')}`);
    return;
  }
  console.log('type.mjs wordmark | features | treatments | make <id> | list   (--help)');
}

const realOf = (p) => { try { return fs.realpathSync(p); } catch { return p; } };
if (process.argv[1] && realOf(process.argv[1]) === realOf(fileURLToPath(import.meta.url))) {
  main(process.argv.slice(2)).catch((e) => { console.error('type.mjs: ' + e.message); process.exit(1); });
}

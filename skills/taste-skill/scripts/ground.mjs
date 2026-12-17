#!/usr/bin/env node
/*
  taste-skill ground.mjs - the grounds kit (assets/grounds, references/grounds.md): list, deal, make, demo, check, shoot.

    node scripts/ground.mjs list [--kind place] [--json]
    node scripts/ground.mjs deal --page <kind> --brief "<words>" [--palette <id>] [--photo] [--mark] [--json]
        three grounds that fit this client, from different families when the brief allows, and why each fits
    node scripts/ground.mjs make <id> [--palette <id>] --out <dir> [--quiet left] [--seed 3] [--src photo.webp]
        writes grounds.css, grounds.js, tokens.css (the palette's --p-* tokens) and snippet.html into <dir>
    node scripts/ground.mjs demo <id|all> [--palette <id>] --out <dir> [--quiet left] [--src photo.webp] [--busy]
        a 1440 x 900 hero page per ground (and a calm section below it); --busy puts the copy on the busy side
    node scripts/ground.mjs check <page.html> [--width 1440] [--height 900] [--json out.json] [--profile dir]
        loads the page in one headless Chrome and measures, with the text hidden, the ground under every text line:
        contrast (4.5:1, large text 3:1, at the darkest 5% of the ground under it) and how busy it is (spread of
        lightness); tile seams at the tile's period; banding (long flat steps of one level in a gradient); size of
        the page's own files and the paint time of each ground. Exit 1 on a FAIL.
    node scripts/ground.mjs shoot <page.html> --out <file.jpg> [--width 1440] [--height 900] [--quality 72]

  The pages are served on 127.0.0.1 (a free port) from the page's folder; Chrome runs headless with WebGL on the CPU,
  its profile under --profile, else $TASTE_SKILL_TMP/chrome, and is closed by its own PID.
*/
import './lib/help.mjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { startChrome, findBrowser, CPU_GL } from './lib/browser.mjs';
import { serveFolder } from './lib/serve.mjs';
import { writeFile, ensureDir, copyFile } from './lib/files.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.resolve(HERE, '..');
const KIT = path.join(SKILL, 'assets', 'grounds');
const argv = process.argv.slice(2);
const cmd = argv[0];
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const pos = (n) => (argv[n] && !argv[n].startsWith('--') ? argv[n] : undefined);   // the id or page comes right after the command
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const die = (m) => { console.error('ground: ' + m); process.exit(2); };

const INDEX = JSON.parse(fs.readFileSync(path.join(KIT, 'index.json'), 'utf8'));
const GROUNDS = INDEX.grounds;
const PALETTES = JSON.parse(fs.readFileSync(path.join(SKILL, 'library', 'palettes.json'), 'utf8'));
const KINDS = ['tech', 'software', 'gaming', 'product', 'service', 'place'];
const TECH = new Set(['tech', 'software', 'gaming']);

/* ---------------------------------------------------------------- colour */
const hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
const toHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const relLum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
// an accent is cool or neutral when its OKLCH hue lies from green-teal to violet (140 to 300 degrees) or its chroma is low
function coolAccent(h) {
  const [r, g, b] = hex(h).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B), hue = (Math.atan2(B, A) * 180 / Math.PI + 360) % 360;
  return C < 0.05 || (hue >= 140 && hue <= 300);
}
const mixHex = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
function palette(id) {
  const p = PALETTES.find((x) => x.id === id);
  if (!p) die(`no palette ${id} (library/palettes.json)`);
  const f = (p.fields && p.fields[0]) || { bg: p.ink, ink: p.bg };
  return {
    id: p.id, dark: relLum(hex(p.bg)) < 0.2, cool: coolAccent(p.accent),
    tokens: {
      bg: p.bg, surface: p.surface, ink: p.ink, muted: p.muted, accent: p.accent, 'accent-ink': p.accentInk || '#ffffff',
      'inv-bg': f.bg, 'inv-surface': mixHex(f.bg, f.ink, 0.08), 'inv-ink': f.ink, 'inv-muted': mixHex(f.ink, f.bg, 0.3), 'inv-accent': p.accent, 'inv-accent-ink': p.accentInk || '#ffffff',
    },
  };
}
const tokensCss = (pal) => `:root {\n${Object.entries(pal.tokens).map(([k, v]) => `  --p-${k}: ${v};`).join('\n')}\n  --bg: var(--p-bg); --surface: var(--p-surface); --ink: var(--p-ink); --muted: var(--p-muted); --accent: var(--p-accent); --accent-ink: var(--p-accent-ink);\n}\n.ground-inverse { --bg: var(--p-inv-bg); --surface: var(--p-inv-surface); --ink: var(--p-inv-ink); --muted: var(--p-inv-muted); --accent: var(--p-inv-accent); --accent-ink: var(--p-inv-accent-ink); color: var(--ink); }\n`;

/* ---------------------------------------------------------------- list */
if (cmd === 'list') {
  const kind = opt('kind');
  const rows = GROUNDS.filter((g) => !kind || g.kinds.includes(kind));
  if (opt('json')) { console.log(JSON.stringify({ grounds: rows, changes: INDEX.changes }, null, 1)); process.exit(0); }
  for (const g of rows) console.log(`${g.id.padEnd(11)} ${g.family.padEnd(9)} ${(g.role || '').padEnd(8)} w${g.weight} ${g.webgl ? 'webgl ' : ''}${g.kinds.join(',')} | ${(g.compositions || []).join(', ')}\n            ${g.says}`);
  console.log('\ncompositions: ' + (INDEX.compositions || []).map((c) => c.id).join(', ') + '\nchanges between sections: ' + INDEX.changes.map((c) => c.id).join(', '));
  process.exit(0);
}

/* ---------------------------------------------------------------- deal */
function deal({ page, brief, paletteId, photo, mark }) {
  if (!KINDS.includes(page)) die(`--page must be one of ${KINDS.join(', ')}`);
  const text = ' ' + String(brief || '').toLowerCase().replace(/[^a-z0-9äöüß -]+/g, ' ') + ' ';
  const words = new Set(text.trim().split(/\s+/));
  const has = (w) => (w.includes(' ') ? text.includes(' ' + w + ' ') : words.has(w) || words.has(w + 's') || words.has(w + 'es') || (w.endsWith('s') && words.has(w.slice(0, -1))));
  const pal = paletteId ? palette(paletteId) : null;
  const scored = [];
  for (const g of GROUNDS) {
    const kindOk = g.kinds.includes(page) || (page === 'gaming' && g.kinds.includes('tech'));
    if (!kindOk) continue;
    if (g.webgl && !TECH.has(page)) continue;
    const hits = g.words.filter(has);
    let s = 1 + Math.min(3, hits.length) * 2.5, notes = [];
    if (g.needs === 'photo' && !photo) { s -= 1.5; notes.push('needs a photograph of the client (--photo when there is one)'); }
    if (g.needs === 'mark' && !mark) { s -= 1; notes.push('needs the mark as a path, or the initials'); }
    if (pal && g.palette === 'light' && pal.dark) { s -= 2; notes.push('a light ground: on this dark palette it goes on a light band'); }
    if (pal && g.palette === 'dark' && !pal.dark) { s -= 0.5; notes.push('a dark ground: use it with ground-inverse on this light palette'); }
    if (g.accent === 'cool' && pal && !pal.cool) continue;   // in warm tones it reads as smoke or lava
    if (g.accent === 'cool' && !pal) notes.push('only on a palette with a cool or neutral accent (blue, teal, green, grey); in warm tones it reads as smoke');
    if (!hits.length && TECH.has(page) && g.family === 'shader') s += 0.6;
    if (g.role === 'surface') { s -= 0.5; notes.push('a surface: felt on the text side beside a photograph of the client, never the hero picture alone'); }
    scored.push({ g, s, hits, notes });
  }
  // a stable order for equal scores: the brief's own hash
  let hsh = 0; for (const ch of text) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
  scored.sort((a, b) => b.s - a.s || ((a.g.id.length * 7 + hsh) % 11) - ((b.g.id.length * 7 + hsh) % 11));
  const out = [], fams = new Set();
  for (const pass of [0, 1]) for (const x of scored) {
    if (out.length >= 3) break;
    if (out.includes(x)) continue;
    if (pass === 0 && fams.has(x.g.family) && x.s < scored[0].s) continue;
    if (pass === 0 && out.length && x.s < out[0].s - 4.5) continue;
    out.push(x); fams.add(x.g.family);
  }
  return out.slice(0, 3).map((x) => ({
    id: x.g.id, name: x.g.name, family: x.g.family, role: x.g.role, compositions: x.g.compositions, score: +x.s.toFixed(1), webgl: x.g.webgl, where: x.g.where, weight: x.g.weight,
    why: x.hits.length ? `the brief names ${x.hits.slice(0, 4).map((w) => `"${w}"`).join(', ')}: ${x.g.says}` : `fits a ${page} page: ${x.g.says}`,
    notes: x.notes,
    use: `<section class="ground" data-ground="${x.g.id}" data-quiet="${((INDEX.compositions || []).find((c) => c.id === (x.g.compositions || [])[0]) || {}).quiet || 'left'}">${x.g.needs === 'photo' ? ' (data-src)' : x.g.needs === 'mark' ? ' (data-mark or data-initials)' : ''}`,
  }));
}
if (cmd === 'deal') {
  const res = deal({ page: opt('page', 'product'), brief: opt('brief', ''), paletteId: opt('palette') === true ? null : opt('palette'), photo: !!opt('photo'), mark: !!opt('mark') });
  if (opt('json')) { console.log(JSON.stringify(res, null, 1)); process.exit(0); }
  res.forEach((r, i) => {
    console.log(`${i + 1}. ${r.id} (${r.name}; ${r.family}, ${r.role}, weight ${r.weight}${r.webgl ? ', WebGL' : ''})\n   ${r.why}\n   compositions: ${(r.compositions || []).join(', ')}; where: ${r.where.join(', ')}; ${r.use}`);
    for (const n of r.notes) console.log('   note: ' + n);
  });
  console.log('\nOne ground idea a page: pick one, put it where the story needs it (hero, one band or the close); the sections between stay flat.');
  process.exit(0);
}

/* ---------------------------------------------------------------- make and demo */
const COPY = {
  paper: ['Books bound by hand in Leipzig', 'A bindery and small press: cloth spines, gilt titles, short runs for authors and archives.', 'See the work'],
  limewash: ['Rooms with lime on the walls', 'We plaster and limewash old houses with the materials they were built with.', 'Book a visit'],
  terrazzo: ['Coffee on a terrazzo floor', 'An espresso bar in a 1962 pharmacy, open from seven every morning.', 'Find us'],
  metal: ['Espresso machines in brushed steel', 'One group, a lever and a boiler you can service yourself, made in Turin.', 'See the machines'],
  window: ['Sleep on the dyke', 'A guesthouse near Husum with eleven rooms facing the North Sea or the salt meadows.', 'Book a room'],
  leaves: ['Lunch under the plane trees', 'A garden kitchen in the courtyard of an old printworks, open May to October.', 'Reserve a table'],
  sky: ['The last ferry leaves at nine', 'Crossings to the islands four times a day, and once more on summer evenings.', 'See the timetable'],
  topo: ['Huts above the tree line', 'Seven mountain huts on one trail, booked with one pass.', 'Plan the route'],
  mark: ['Chocolate made in Ghent', 'Bars from five farms, roasted and wrapped in our shop on the Veldstraat.', 'Visit the shop'],
  photo: ['Above the grey sea', 'A walking guide to the steep coast, with huts and ferries on one map.', 'Plan a walk'],
  duotone: ['A festival of new music', 'Three days, forty concerts, in the halls of an old shipyard.', 'Get tickets'],
  halftone: ['The ceramics issue', 'A quarterly about craft: twelve potters, four kilns and one long interview.', 'Read the issue'],
  dither: ['A terminal for the whole team', 'Shared sessions, recorded runs and a history you can search.', 'Download'],
  flow: ['Voice models that answer in real time', 'Speech in, speech out, under 300 milliseconds.', 'Try the API'],
  bars: ['Deploy in the time it takes to read this', 'Builds start in two seconds and go live on every edge.', 'Start deploying'],
  dots: ['Every sensor, every second', 'Telemetry for fleets of machines, kept for a year and searchable at once.', 'See a live fleet'],
};
const DARK = new Set(['photo', 'flow', 'bars', 'dots']);
const PHOTO = { photo: 'm61895696-1200.webp', duotone: 'm62084632-1200.webp', halftone: 'm62084632-1200.webp', dither: 'm61895696-1200.webp' };
// the photograph beside the text in the photo-beside composition (the client's work, room or product)
const SIDE = { paper: 'm162973523-1200.webp', limewash: 'm61754292-1200.webp', metal: 'm99398570-1200.webp', terrazzo: 'm61713347-1200.webp' };
const COMPS = (INDEX.compositions || []).map((c) => c.id);
const compOf = (id, o) => { const g = GROUNDS.find((x) => x.id === id); const c = o.comp && o.comp !== true ? o.comp : (g.compositions || ['full-bleed'])[0]; if (!COMPS.includes(c)) die(`no composition ${c} (${COMPS.join(', ')})`); return c; };
function snippet(id, o) {
  const g = GROUNDS.find((x) => x.id === id);
  const attrs = [`class="ground${DARK.has(id) && !o.darkPalette ? ' ground-inverse' : ''}"`, `data-ground="${id}"`, `data-quiet="${o.quiet}"`, `data-seed="${o.seed}"`];
  if (g.needs === 'photo') attrs.push(`data-src="${o.src || 'photo.webp'}"`);
  if (g.needs === 'mark') attrs.push(o.mark ? `data-mark="${o.mark}"` : 'data-initials="Ve"');
  if (id === 'sky') attrs.push(`data-time="${o.time || 'day'}"`);
  return `<section ${attrs.join(' ')}>`;
}
function demoHtml(id, pal, o) {
  const [h1, p, cta] = COPY[id] || ['A ground', 'A short line.', 'Go'];
  const comp = compOf(id, o);
  const q = o.quietSet ? o.quiet : (INDEX.compositions.find((c) => c.id === comp) || {}).quiet || 'left';
  o = { ...o, quiet: q };
  const copySide = o.busy ? (q === 'right' ? 'left' : 'right') : q;
  const align = copySide === 'right' ? 'end' : copySide === 'center' ? 'center' : 'start';
  const side = comp === 'photo-beside' ? `\n  <figure class="side"><img src="${path.basename(o.side || SIDE[id] || 'm61754292-1200.webp')}" alt=""></figure>` : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ground: ${id}</title>
<link rel="stylesheet" href="tokens.css">
<style>
  * { box-sizing: border-box; } html, body { margin: 0; }
  body { font-family: "Segoe UI", system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--ink); -webkit-font-smoothing: antialiased; }
  .hero { min-height: 900px; height: 900px; display: grid; grid-template-rows: auto 1fr; padding: 0 80px; color: var(--ink); }
  nav { display: flex; align-items: center; gap: 32px; height: 88px; font-size: 15px; }
  nav b { font-size: 19px; margin-right: auto; letter-spacing: -0.01em; }
  .copy { align-self: center; justify-self: ${align}; max-width: 620px; text-align: ${align === 'center' ? 'center' : 'left'}; padding-bottom: 60px; }
  h1 { font-size: ${comp === 'statement' ? 92 : 76}px; line-height: 1.02; letter-spacing: -0.025em; font-weight: 500; margin: 0 0 24px; }
  .copy { max-width: ${comp === 'statement' ? 860 : comp === 'photo-beside' ? 560 : 620}px; position: relative; z-index: 1; }
  /* photo-beside: the photograph bleeds off the top, the free side and the bottom (no margin, no box); the nav sits
     in the text column */
  .side { position: absolute; ${q === 'right' ? 'left' : 'right'}: 0; top: 0; bottom: 0; width: 46%; margin: 0; z-index: 0; }
  .side img { width: 100%; height: 100%; object-fit: cover; display: block; }
  ${comp === 'photo-beside' ? `nav { margin-${q === 'right' ? 'left' : 'right'}: calc(46vw - 16px); position: relative; z-index: 1; }` : ''}
  .hero { --font-display: Georgia, "Times New Roman", serif; }
  .copy p { font-size: 19px; line-height: 1.5; color: var(--muted); margin: 0 0 32px; max-width: 30em; ${align === 'center' ? 'margin-inline: auto;' : ''} }
  .btn { display: inline-block; background: var(--ink); color: var(--bg); padding: 15px 24px; border-radius: 6px; font-size: 16px; text-decoration: none; }
  .calm { padding: 120px 80px; min-height: 420px; }
  .calm h2 { font-size: 40px; font-weight: 500; letter-spacing: -0.015em; margin: 0 0 16px; max-width: 16em; }
  .calm p { font-size: 18px; color: var(--muted); max-width: 34em; line-height: 1.55; }
</style>
<link rel="stylesheet" href="grounds.css">
<script src="grounds.js" defer></script>
</head><body>
${snippet(id, { ...o, darkPalette: pal.dark, src: o.src ? path.basename(o.src) : PHOTO[id] }).replace('class="ground', 'class="hero ground')}
  <nav><b>Verde</b><span>Work</span><span>About</span><span>Visit</span></nav>
  <div class="copy"><h1>${h1}</h1><p>${p}</p><a class="btn" href="#">${cta}</a></div>${side}
</section>
<section class="calm"><h2>The sections between stay calm</h2><p>One ground idea a page, where the story needs it. This section is the page's flat ground.</p></section>
</body></html>
`;
}
function writeKit(dir, pal) {
  ensureDir(dir);
  copyFile(path.join(KIT, 'grounds.js'), path.join(dir, 'grounds.js'));
  copyFile(path.join(KIT, 'grounds.css'), path.join(dir, 'grounds.css'));
  writeFile(path.join(dir, 'tokens.css'), tokensCss(pal));
}
function photoFor(id, o, dir) {
  const g = GROUNDS.find((x) => x.id === id);
  if (compOf(id, o) === 'photo-beside') { const f = path.join(SKILL, 'assets', 'photos', 'img', path.basename(o.side || SIDE[id] || 'm61754292-1200.webp')); if (fs.existsSync(f)) copyFile(f, path.join(dir, path.basename(f))); }
  if (g.needs !== 'photo') return;
  const src = o.src && o.src !== true ? path.resolve(o.src) : path.join(SKILL, 'assets', 'photos', 'img', PHOTO[id]);
  if (!fs.existsSync(src)) die(`no photograph at ${src}`);
  copyFile(src, path.join(dir, path.basename(src)));
}
const commonOpts = () => ({ quiet: String(opt('quiet', 'left')), quietSet: opt('quiet') !== undefined, comp: opt('comp'), side: opt('side') === true ? null : opt('side'), seed: +opt('seed', 3), src: opt('src'), mark: opt('mark') === true ? null : opt('mark'), time: opt('time'), busy: !!opt('busy') });
if (cmd === 'make' || cmd === 'demo') {
  const id = pos(1), out = opt('out');
  if (!id) die(`${cmd} needs a ground id (list shows them)`);
  if (!out || out === true) die(`${cmd} needs --out <dir>`);
  const pal = palette(opt('palette', 'limewash-ochre') === true ? 'limewash-ochre' : opt('palette', 'limewash-ochre'));
  const ids = id === 'all' ? GROUNDS.map((g) => g.id) : [id];
  for (const g of ids) if (!GROUNDS.find((x) => x.id === g)) die(`no ground ${g}`);
  const o = commonOpts();
  writeKit(path.resolve(out), pal);
  for (const g of ids) {
    photoFor(g, o, path.resolve(out));
    if (cmd === 'make') {
      writeFile(path.join(out, 'snippet.html'), `<!-- ${g}: link tokens.css (or the page's own tokens), grounds.css after system.css; grounds.js with defer -->\n${snippet(g, { ...o, src: o.src ? path.basename(o.src) : PHOTO[g] })}\n  ...\n</section>\n`);
      console.log(`made ${g} for ${pal.id} in ${path.resolve(out)}: grounds.css, grounds.js, tokens.css, snippet.html`);
      if (GROUNDS.find((x) => x.id === g).accent === 'cool' && !pal.cool) console.error(`ground: note: ${g} is for palettes with a cool or neutral accent; ${pal.id}'s accent is warm and the ground reads as smoke there (deal gives another)`);
    } else {
      writeFile(path.join(out, `${g}.html`), demoHtml(g, pal, o));
      console.log(path.join(path.resolve(out), `${g}.html`));
    }
  }
  process.exit(0);
}

/* ---------------------------------------------------------------- browser */
function decodePNG(buf) {
  let p = 8, w = 0, h = 0, type = 0; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), name = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (name === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); type = data[9]; } else if (name === 'IDAT') idat.push(data);
    p += 12 + len;
  }
  const bpp = type === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(w * h * 3);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0; let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      line[i] = v & 255;
    }
    for (let x = 0; x < w; x++) { const o = (y * w + x) * 3; px[o] = line[x * bpp]; px[o + 1] = line[x * bpp + 1]; px[o + 2] = line[x * bpp + 2]; }
    prev = line;
  }
  return { w, h, px };
}
const T0 = Date.now(), dbg = (m) => { if (opt('debug')) console.error(`${Date.now() - T0} ms ${m}`); };
// the pages named after the command (every argument up to the first --flag)
const pages = () => { const out = []; for (let i = 1; i < argv.length && !argv[i].startsWith('--'); i++) out.push(argv[i]); return out; };
// one headless Chrome for all the pages; fn(page, { S, ev, logs }) runs on each page after its grounds painted
async function withPages(files, W, H, fn) {
  for (const f of files) if (!fs.existsSync(path.resolve(f))) die(`no page at ${path.resolve(f)}`);
  const profile = opt('profile') && opt('profile') !== true ? path.resolve(opt('profile')) : process.env.TASTE_SKILL_TMP ? path.join(process.env.TASTE_SKILL_TMP, 'chrome') : path.join(os.tmpdir(), 'taste-skill-ground');
  ensureDir(profile);
  const chrome = startChrome({ exe: findBrowser(), base: profile, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, `--window-size=${W},${H}`] });
  const guard = setTimeout(() => { console.error('ground: timed out'); chrome.kill(); process.exit(2); }, 9 * 60 * 1000);
  const results = [];
  try {
    await chrome.ready; dbg('chrome ready');
    const subs = new Set(); chrome.on((m) => subs.forEach((f) => f(m)));
    for (const file of files) {
      const page = path.resolve(file), srv = await serveFolder(path.dirname(page), { from: 0 }), logs = [];
      const { result: { targetId } } = await chrome.send('Target.createTarget', { url: 'about:blank' });
      const { result: { sessionId } } = await chrome.send('Target.attachToTarget', { targetId, flatten: true });
      const S = async (m, p) => { const r = await chrome.send(m, p, sessionId); if (r.error) throw new Error(`${m}: ${r.error.message}`); return r.result; };
      const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
      const sub = (m) => {
        if (m.sessionId !== sessionId) return;
        if (m.method === 'Runtime.exceptionThrown') logs.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
        if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('console.error: ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
        if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon/.test(m.params.entry.url || '')) logs.push('log: ' + m.params.entry.text);
      };
      subs.add(sub);
      try {
        await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable');
        await S('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
        let onLoad; const loaded = new Promise((r) => { onLoad = (m) => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') r(); }; subs.add(onLoad); });
        await S('Page.navigate', { url: srv.url(page) });
        await Promise.race([loaded, sleep(20000)]); subs.delete(onLoad); dbg('loaded ' + path.basename(page));
        await ev(`new Promise(r => { const t0 = Date.now(); (function w() { if (!document.querySelector('[data-ground],[data-edge]') || document.documentElement.dataset.grounds === 'ready' || Date.now() - t0 > 12000) r(); else setTimeout(w, 50); })(); })`);
        await ev('document.fonts ? Promise.race([document.fonts.ready.then(() => 1), new Promise((r) => setTimeout(r, 5000, 0))]) : 1');
        await sleep(400);
        results.push(await fn(page, { S, ev, logs }));
      } finally {
        subs.delete(sub);
        await chrome.send('Target.closeTarget', { targetId });
        srv.server.closeAllConnections?.(); await srv.close();
      }
    }
    return results;
  } finally {
    clearTimeout(guard);
    await chrome.close(); dbg('closed');
  }
}

if (cmd === 'shoot') {
  const files = pages(), out = opt('out'), W = +opt('width', 1440), H = +opt('height', 900);
  if (!files.length || !out || out === true) die('shoot <page.html ...> --out <file.jpg | dir>');
  const toDir = files.length > 1 || !/\.jpe?g$/i.test(out);
  await withPages(files, W, H, async (page, { S, logs }) => {
    const { data } = await S('Page.captureScreenshot', { format: 'jpeg', quality: +opt('quality', 72), clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
    const dest = toDir ? path.join(path.resolve(out), path.basename(page).replace(/\.html?$/i, '') + '.jpg') : path.resolve(out);
    writeFile(dest, Buffer.from(data, 'base64'));
    for (const l of logs) console.error(path.basename(page) + ': ' + l);
    console.log(dest);
  });
  process.exit(0);
}

/* ---------------------------------------------------------------- check */
const L8 = (r, g, b) => relLum([r / 255, g / 255, b / 255]);
const Lstar = (Y) => (Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y);
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
function analyse(img, info, opts = {}) {
  const res = [];
  const add = (level, what, detail) => res.push({ level, what, detail });
  const px = (x, y) => { const o = (y * img.w + x) * 3; return [img.px[o], img.px[o + 1], img.px[o + 2]]; };
  // 1. text over the ground
  for (const t of info.texts) {
    const need = t.large ? 3 : 4.5, Lt = relLum(t.color.map((v) => v / 255)), B = 4;
    const x0 = Math.max(0, Math.floor(t.x + 1)), x1 = Math.min(img.w, Math.floor(t.x + t.w - 1)), y0 = Math.max(0, Math.floor(t.y + 1)), y1 = Math.min(img.h, Math.floor(t.y + t.h - 1));
    const cs = [], ls = [];
    for (let by = y0; by + B <= y1; by += B) for (let bx = x0; bx + B <= x1; bx += B) {
      let r = 0, g = 0, b = 0;
      for (let y = by; y < by + B; y++) for (let x = bx; x < bx + B; x++) { const p = px(x, y); r += p[0]; g += p[1]; b += p[2]; }
      const Y = L8(r / 16, g / 16, b / 16); cs.push(ratio(Lt, Y)); ls.push(Lstar(Y));
    }
    if (!cs.length) continue;
    cs.sort((a, b) => a - b); ls.sort((a, b) => a - b);
    const low = cs[Math.floor(cs.length * 0.05)], spread = ls[Math.floor(ls.length * 0.95)] - ls[Math.floor(ls.length * 0.05)];
    const name = `"${t.text}"`;
    if (low < need) add('FAIL', 'contrast', `${name} ${low.toFixed(2)}:1 at the darkest 5% under it (needs ${need}:1)`);
    else if (spread > 24) add('FAIL', 'busy', `${name} sits on a busy part of the ground (lightness spread ${spread.toFixed(0)}, at most 24)`);
    else if (spread > 14) add('WARN', 'busy', `${name} sits on a lively part of the ground (lightness spread ${spread.toFixed(0)})`);
    t.low = +low.toFixed(2); t.spread = +spread.toFixed(1);
  }
  // 2. seams and 3. banding, per ground box; pictures that sit on the ground (img, video, a canvas of its own) are
  // left out of both scans
  const mask = new Uint8Array(img.w * img.h);
  for (const m of info.media || []) for (let y = Math.max(0, Math.floor(m.y)); y < Math.min(img.h, Math.ceil(m.y + m.h)); y++) mask.fill(1, y * img.w + Math.max(0, Math.floor(m.x)), y * img.w + Math.min(img.w, Math.ceil(m.x + m.w)));
  const free = (x, y) => !mask[y * img.w + x];
  for (const g of info.grounds) {
    const x0 = Math.max(0, Math.round(g.x)), x1 = Math.min(img.w, Math.round(g.x + g.w)), y0 = Math.max(0, Math.round(g.y)), y1 = Math.min(img.h, Math.round(g.y + g.h));
    if (x1 - x0 < 64 || y1 - y0 < 64) continue;
    if (g.tile) {
      const colDiff = (x) => { let s = 0, n = 0; for (let y = y0; y < y1; y += 2) { if (!free(x, y) || !free(x - 1, y)) continue; const a = px(x, y), b = px(x - 1, y); s += Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); n++; } return n ? s / n : 0; };
      const rowDiff = (y) => { let s = 0, n = 0; for (let x = x0; x < x1; x += 2) { if (!free(x, y) || !free(x, y - 1)) continue; const a = px(x, y), b = px(x, y - 1); s += Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); n++; } return n ? s / n : 0; };
      const all = [], seams = [];
      for (let x = x0 + 2; x < x1; x += 3) all.push(colDiff(x));
      all.sort((a, b) => a - b);
      const base = all[Math.floor(all.length / 2)];
      for (let x = Math.round(x0 + g.tile); x < x1 - 1; x += g.tile) seams.push(colDiff(Math.round(x)));
      for (let y = Math.round(y0 + g.tile); y < y1 - 1; y += g.tile) seams.push(rowDiff(Math.round(y)));
      const worst = Math.max(0, ...seams);
      if (seams.length && worst > base * 2.2 + 1.5) add('FAIL', 'seam', `${g.id}: a seam every ${g.tile}px (edge step ${worst.toFixed(1)} against ${base.toFixed(1)} inside the tile)`);
    }
    // banding: long flat runs that step by one to three levels into the next long flat run
    let steps = 0, lines = 0;
    const scan = (get, n) => {
      let run = 1, prevRun = 0, prevVal = get(0), last = prevVal;
      for (let i = 1; i < n; i++) {
        const v = get(i);
        if (v < 0) { run = 1; prevRun = 0; last = -1; continue; }   // a picture on the ground: the run breaks
        if (v === last) { run++; continue; }
        const d = Math.abs(v - last);
        if (prevRun >= 24 && run >= 24 && d >= 1 && d <= 3) steps++;
        if (run >= 24 && d >= 1 && d <= 3) prevRun = run; else prevRun = run >= 24 ? run : 0;
        run = 1; last = v; prevVal = v;
      }
      void prevVal;
    };
    for (let y = y0 + 4; y < y1; y += 16) { lines++; scan((i) => (free(x0 + i, y) ? px(x0 + i, y)[1] : -1), x1 - x0); }
    for (let x = x0 + 4; x < x1; x += 16) { lines++; scan((i) => (free(x, y0 + i) ? px(x, y0 + i)[1] : -1), y1 - y0); }
    if (steps >= 8 && steps / lines > 0.15) add('FAIL', 'banding', `${g.id}: ${steps} flat steps of one to three levels (a gradient without a dither)`);
  }
  for (const l of info.logs || []) add('FAIL', 'console', l);
  const kb = Math.round(info.bytes / 1024);
  if (kb > (opts.maxKb || 400)) add('WARN', 'size', `the page's own files are ${kb} KB`);
  for (const g of info.grounds) if (g.painted && g.painted > 400) add('WARN', 'paint', `${g.id} took ${g.painted} ms to paint`);
  return res;
}
const COLLECT = `(() => {
  const texts = [], grounds = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3]]; };
  let n;
  while ((n = walker.nextNode())) {
    const s = n.textContent.replace(/\\s+/g, ' ').trim(); if (!s) continue;
    const el = n.parentElement, cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || +cs.opacity === 0 || el.closest('[aria-hidden="true"], script, style, noscript, title')) continue;
    const col = rgb(cs.color); if (col[3] < 20) continue;
    const size = parseFloat(cs.fontSize), weight = +cs.fontWeight || 400;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const b of r.getClientRects()) {
      if (b.width < 4 || b.height < 4) continue;
      texts.push({ text: s.slice(0, 40), x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, color: col.slice(0, 3), large: size >= 24 || (size >= 18.66 && weight >= 700) });
    }
  }
  for (const el of document.querySelectorAll('[data-ground]')) {
    const b = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const m = /^(\\d+(?:\\.\\d+)?)px/.exec(cs.backgroundSize || '');
    const tile = m && /repeat/.test(cs.backgroundRepeat) && !/no-repeat/.test(cs.backgroundRepeat) ? +m[1] : 0;
    grounds.push({ id: el.dataset.ground, x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, tile, painted: +el.dataset.painted || 0 });
  }
  const media = [...document.querySelectorAll('img, video, picture, canvas:not(.gr-canvas), iframe')].map((el) => { const b = el.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height }; }).filter((m) => m.w > 8 && m.h > 8);
  return { texts, grounds, media, height: Math.min(6000, document.documentElement.scrollHeight) };
})()`;
const HIDE = `(() => { const s = document.createElement('style'); s.id = 'gr-hide'; s.textContent = '*, *::before, *::after { color: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important; caret-color: transparent !important; } ::placeholder { color: transparent !important; }'; document.head.append(s); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); })()`;
function ownBytes(page) {
  const dir = path.dirname(page), html = fs.readFileSync(page, 'utf8');
  let bytes = Buffer.byteLength(html);
  const seen = new Set();
  for (const m of html.matchAll(/(?:src|href)\s*=\s*["']([^"'#?]+\.(?:css|js|mjs|svg))["']/g)) {
    const f = path.resolve(dir, m[1]);
    if (seen.has(f) || !f.startsWith(dir) || !fs.existsSync(f)) continue;
    seen.add(f); bytes += fs.statSync(f).size;
  }
  return bytes;
}
if (cmd === 'check') {
  const files = pages(), W = +opt('width', 1440), H = +opt('height', 900);
  if (!files.length) die('check <page.html ...>');
  const all = await withPages(files, W, H, async (page, { S, ev, logs }) => {
    const info = await ev(COLLECT);
    await ev(HIDE);
    await sleep(150);
    const { data } = await S('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: W, height: Math.max(H, info.height), scale: 1 } });
    info.logs = logs; info.bytes = ownBytes(page);
    return { page, info, img: decodePNG(Buffer.from(data, 'base64')) };
  });
  let failed = 0; const report = [];
  for (const { page, info, img } of all) {
    const res = analyse(img, info), fails = res.filter((r) => r.level === 'FAIL');
    if (fails.length) failed++;
    for (const r of res) console.log(`${r.level.padEnd(4)} ${r.what.padEnd(8)} ${r.detail}`);
    const t = info.texts.filter((x) => x.low !== undefined);
    console.log(`${fails.length ? 'FAIL' : 'PASS'} ${path.basename(page)}: ${t.length} text lines measured, lowest ${t.length ? Math.min(...t.map((x) => x.low)).toFixed(2) : '-'}:1; grounds ${info.grounds.map((g) => `${g.id}${g.painted ? ` ${g.painted} ms` : ''}`).join(', ') || 'none'}; own files ${Math.round(info.bytes / 1024)} KB`);
    report.push({ page, pass: !fails.length, results: res, texts: t, grounds: info.grounds });
  }
  const jf = opt('json'); if (jf && jf !== true) writeFile(path.resolve(jf), JSON.stringify(report, null, 1));
  process.exit(failed ? 1 : 0);
}

if (!['list', 'deal', 'make', 'demo', 'shoot', 'check'].includes(cmd)) die('commands: list, deal, make, demo, check, shoot (--help)');

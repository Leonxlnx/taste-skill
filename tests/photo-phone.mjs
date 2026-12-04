#!/usr/bin/env node
// Photographs on a phone (#215, PR #220): consistency.mjs renders at deviceScaleFactor 1, so at phone widths it reads
// two things the 1x screenshot hides. photo-crop WARNs when an object-fit: cover frame shows less than 60% of its file's
// area (measured on the fractional content box, so exactly 60% passes); photo-sharp WARNs when the largest file the
// page offers for a picture (its srcset, or the <picture> source the phone gets) gives fewer than 2 file pixels per CSS
// pixel, which a 2x or 3x phone shows soft. Neither is read at 1440. At both widths photo-stretch FAILs a picture
// drawn out of its file's shape and photo-tall WARNs one over 1.5 screens tall (#223). One headless Chrome, about a minute.
//   node tests/photo-phone.mjs        (TASTE_SKILL_CHROME_PROFILE sets the Chrome profile folder)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'photo-phone-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(tmp, 'profile');

// a striped RGB PNG of w x h, written without a package
function png(w, h, seed) {
  const row = Buffer.alloc(1 + w * 3);
  const raw = Buffer.alloc(row.length * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) { const v = ((x >> 4) + (y >> 4) + seed) & 1 ? 200 : 90; row[1 + x * 3] = v; row[2 + x * 3] = 120 + seed * 20; row[3 + x * 3] = 255 - v; }
    row.copy(raw, y * row.length);
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const files = { 'exact-1200.png': [1200, 900], 'exact-2400.png': [2400, 1800], 'half-1200.png': [1200, 900], 'edge-1200.png': [1200, 900], 'edge-2400.png': [2400, 1800], 'soft-600.png': [600, 450], 'sharp-800.png': [800, 600], 'phone-1200.png': [1200, 900], 'phone-780.png': [780, 975], 'stretch-800.png': [800, 600], 'tall-600.png': [600, 2400] };
let seed = 0;
for (const [name, [w, h]] of Object.entries(files)) fs.writeFileSync(path.join(tmp, name), png(w, h, seed++ % 4));

// each picture in its own section, with fixed CSS sizes so the numbers below are exact at 390
const fig = (id, css, img) => `<section id="${id}" class="shot"><h2>${id}</h2><p>Photograph ${id}.</p><div style="${css}">${img}</div></section>`;
const cover = (w, h) => `width:${w}px;height:${h}px;object-fit:cover;display:block`;
const body = [
  // 1200x900 in 390x487.5: exactly 60% of the file shows; a 2400w file is offered, so it is sharp too (no finding)
  fig('exact', '', `<img src="exact-1200.png" srcset="exact-1200.png 1200w, exact-2400.png 2400w" sizes="390px" alt="Bench in the yard" style="${cover(390, 487.5)}">`),
  // 1200x900 in 390x585: 50% shows (photo-crop); 0.65 file px per CSS px is also soft (photo-sharp)
  fig('half', '', `<img src="half-1200.png" alt="Lathe at work" style="${cover(390, 585)}">`),
  // 1200x900 in 390x487.75: just under 60% (photo-crop)
  fig('edge', '', `<img src="edge-1200.png" srcset="edge-1200.png 1200w, edge-2400.png 2400w" sizes="390px" alt="Timber stack" style="${cover(390, 487.75)}">`),
  // 600x450 shown 390 wide, same shape: no crop, 1.54 file px per CSS px (photo-sharp)
  fig('soft', '', `<img src="soft-600.png" alt="Workbench" style="${cover(390, 292.5)}">`),
  // 800x600 shown 390 wide: 2.05 file px per CSS px (no finding)
  fig('sharp', '', `<img src="sharp-800.png" alt="Planed board" style="${cover(390, 292.5)}">`),
  // a <picture> whose phone source is a 780x975 crop for a 390x487.5 frame: the phone's file is whole and 2x (no finding)
  fig('phone', '', `<picture><source media="(max-width: 639px)" srcset="phone-780.png 780w" sizes="100vw"><img src="phone-1200.png" alt="Joiner at the bench" style="${cover(390, 487.5)}"></picture>`),
  // width and height attributes, max-width: 100% and no height: auto: 800x600 at 1440, 390x600 at 390 (photo-stretch)
  fig('stretch', '', `<img src="stretch-800.png" width="800" height="600" alt="Saw bench" style="max-width:100%;display:block">`),
  // a 600x2400 picture at its own shape: 2400px tall at 1440, 1560px at 390, over 1.5 screens either way (photo-tall)
  fig('tall', '', `<img src="tall-600.png" alt="Timber rack" style="width:600px;max-width:100%;height:auto;display:block">`),
].join('\n');
const page = path.join(tmp, 'index.html');
fs.writeFileSync(page, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Workshop photographs</title>
<style>body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#1d1d1b;background:#f6f4ef}.shot{padding:48px 0}.shot h2,.shot p{margin:0 0 16px;padding:0 16px}</style></head>
<body><main>${body}</main></body></html>`);

const r = await runCheck([path.join(root, 'skills', 'taste-skill', 'scripts', 'consistency.mjs'), page, '--quick', '--widths', '1440,390', '--json', '--no-sweep', '--profile', profile, '--out', path.join(tmp, 'out')], tmp, 540000);
let report;
try { report = JSON.parse(r.stdout); } catch { console.error(r.stderr || r.error); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(2); }

const bad = [];
const test = (ok, what) => { if (!ok) bad.push(what); };
const at = (w) => report.widths.find((x) => x.width === w);
const hits = (w, check, name) => (at(w)?.findings || []).filter((f) => f.check === check && (f.msg || '').includes(name));
test(at(390) && at(1440), 'both widths were checked');
for (const w of [390, 1440]) test(!(at(w)?.errors || []).length, `${w}: the checker ran without errors (${(at(w)?.errors || []).join('; ')})`);
const CHECKS = ['photo-crop', 'photo-sharp'];
const expect = { exact: [], half: ['photo-crop', 'photo-sharp'], edge: ['photo-crop'], soft: ['photo-sharp'], sharp: [], phone: [] };
for (const [id, checks] of Object.entries(expect)) {
  const name = Object.keys(files).find((f) => f.startsWith(id + '-') && (id !== 'phone' || f === 'phone-780.png'));
  for (const check of CHECKS) {
    const n = hits(390, check, id + '-').length;
    test(checks.includes(check) ? n === 1 && hits(390, check, id + '-')[0].sev === 'WARN' : n === 0, `390 ${id} (${name}): ${check} ${checks.includes(check) ? 'is one WARN' : 'is clear'}, found ${n}`);
    test(hits(1440, check, id + '-').length === 0, `1440 ${id}: no ${check} on a wide screen`);
  }
}
const sharp = hits(390, 'photo-sharp', 'soft-')[0];
test(sharp && /1\.5 file pixels per CSS pixel/.test(sharp.msg), `390 soft: the message names 1.5 file pixels per CSS pixel (${sharp && sharp.msg})`);
const crop = hits(390, 'photo-crop', 'half-')[0];
test(crop && /50%/.test(crop.msg), `390 half: the message names 50% (${crop && crop.msg})`);
// photo-stretch and photo-tall (#223) at both widths: width and height attributes with max-width: 100% and no
// height: auto pull a picture out of shape once its column is narrower than the attribute; nothing else is stretched
const stretch = hits(390, 'photo-stretch', 'stretch-');
test(stretch.length === 1 && stretch[0].sev === 'FAIL' && /pulled tall 105%/.test(stretch[0].msg), `390 stretch: one photo-stretch FAIL, pulled tall 105% (${stretch.map((f) => f.msg).join('; ')})`);
test(!hits(390, 'photo-upscale', 'stretch-').length, '390 stretch: not told as blown up as well');
test(!hits(1440, 'photo-stretch', 'stretch-').length, '1440 stretch: drawn at its own shape, clear');
for (const w of [390, 1440]) {
  test((at(w)?.findings || []).filter((f) => f.check === 'photo-stretch').length === (w === 390 ? 1 : 0), `${w}: no other picture is told as stretched`);
  const tall = hits(w, 'photo-tall', 'tall-');
  test(tall.length === 1 && tall[0].sev === 'WARN', `${w} tall: a 600x2400 picture is one photo-tall WARN (${tall.length})`);
  test((at(w)?.findings || []).filter((f) => f.check === 'photo-tall').length === 1, `${w}: no other picture is told as tall`);
}

fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
if (bad.length) {
  console.error('not ok - photographs on a phone:');
  for (const b of bad) console.error('  ' + b);
  process.exit(1);
}
console.log('ok - photo-crop and photo-sharp read the phone crop and the sharpest file offered, at phone widths only');

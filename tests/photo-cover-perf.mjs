#!/usr/bin/env node
// fix-31 item 8a (r14 Halde, Osteria Lume): consistency.mjs's photo-upscale and perf.mjs's oversized count read a
// cover-cropped picture the same way. A 3:2 file in a tall object-fit: cover box is drawn wider than the box (its height
// fills the box), so it needs pixels for that axis: a 1200x800 file in a 300x600 box is drawn 900 wide, neither blown up
// nor oversized. The same file in a 300x200 box of its own shape is still oversized (1200 over 2.2 x 300), and a
// 600x400 file in the tall box is blown up 1.5x: photo-upscale FAILs it and perf warns it as upscaled. Before the fix
// perf counted the box's width only: the tall-box 1200 was oversized, the tall-box 600 was not upscaled.
//   node tests/photo-cover-perf.mjs   (two headless Chrome runs one after the other, about a minute; scratch in
//   $TASTE_SKILL_TMP when set)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { runCheck, runCheckSync } from './run-check.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(root, 'skills', 'taste-skill');
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'photo-cover-perf-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(tmp, 'profile');

function png(w, h, seed) {
  const row = Buffer.alloc(1 + w * 3), raw = Buffer.alloc(row.length * h);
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
fs.writeFileSync(path.join(tmp, 'tall-1200.png'), png(1200, 800, 0));
fs.writeFileSync(path.join(tmp, 'flat-1200.png'), png(1200, 800, 1));
fs.writeFileSync(path.join(tmp, 'soft-600.png'), png(600, 400, 2));
const img = (src, w, h, alt) => `<section><h2>${alt}</h2><img src="${src}" width="${w}" height="${h}" alt="${alt}" style="width:${w}px;height:${h}px;object-fit:cover;display:block"></section>`;
const write = (name, body) => {
  const file = path.join(tmp, name + '.html');
  fs.writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Kiln room</title>
<style>body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#1d1d1b;background:#f6f4ef}section{padding:24px 40px}h2{margin:0 0 12px}</style></head><body><main>${body}</main></body></html>`);
  return file;
};
// the tall cover boxes: the 1200 (enough, not too much) and the 600 (blown up)
const tall = write('tall', img('tall-1200.png', 300, 600, 'Kiln shelf') + img('soft-600.png', 300, 600, 'Glaze bucket'));
// the same 1200 in a box of its own shape: oversized as before
const flat = write('flat', img('flat-1200.png', 300, 200, 'Drying rack'));

const bad = [];
const test = (ok, what) => { console.log((ok ? 'ok - ' : 'NOT OK - ') + what); if (!ok) bad.push(what); };
const perf = (file, port) => {
  const out = file.replace(/\.html$/, '.json');
  const r = runCheckSync([path.join(SKILL, 'scripts/perf.mjs'), file, '--w', '1440', '--runs', '1', '--port', String(port), '--profile', profile + '-perf', '--json', out], tmp, 240000);
  if (![0, 1].includes(r.status)) throw new Error('perf.mjs: ' + r.status + ' ' + r.stderr);
  const res = JSON.parse(fs.readFileSync(out, 'utf8')).results;
  const rows = (Array.isArray(res) ? res : Object.values(res)).flatMap((x) => x.rows || x);
  return (re) => rows.find((x) => re.test(x.name));
};
try {
  const t = perf(tall, 5762), f = perf(flat, 5762);
  const over = t(/^oversized images/), soft = t(/^upscaled images/), flatOver = f(/^oversized images/);
  test(over && over.value === 0 && over.verdict === 'PASS', `perf: a 1200x800 file in a 300x600 cover box is not oversized (drawn 900 wide): ${JSON.stringify(over)}`);
  test(soft && soft.value === 1 && soft.verdict === 'WARN' && /soft-600/.test(soft.note) && /drawn 900 wide/.test(soft.note), `perf: a 600x400 file in the same box is upscaled (drawn 900 wide): ${JSON.stringify(soft)}`);
  test(flatOver && flatOver.value === 1 && /flat-1200/.test(flatOver.note), `perf: the 1200 in a 300x200 box of its own shape is still oversized: ${JSON.stringify(flatOver)}`);
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), tall, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', profile, '--out', path.join(tmp, 'out')], tmp, 480000);
  const report = JSON.parse(r.stdout);
  const found = (report.widths.find((x) => x.width === 1440)?.findings || []).filter((x) => x.check === 'photo-upscale');
  test(!found.some((x) => /tall-1200/.test(x.msg)), `photo-upscale: the 1200 in the tall box is clear, as perf reads it (${found.map((x) => x.msg).join('; ')})`);
  test(found.some((x) => /soft-600/.test(x.msg) && x.sev === 'FAIL'), `photo-upscale: the 600 in the tall box FAILs, as perf warns it (${found.map((x) => x.msg).join('; ')})`);
} finally {
  try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 }); } catch { /* Chrome still holds a profile file: cleanup is best effort */ }
}
if (bad.length) { console.log(`\n${bad.length} failed`); process.exit(1); }
console.log('\nphoto-upscale and perf agree on cover-cropped pictures');

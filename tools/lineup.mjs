#!/usr/bin/env node
// Compare several completed looks, including projects in separate folders.
// Keep the browser page independent of the source tree and of the original sites.
import { readFileSync, lstatSync } from 'node:fs';
import { writeFile } from '../skills/taste-skill/scripts/lib/files.mjs';
import { compareLayouts } from '../skills/taste-skill/scripts/lib/look-report.mjs';

const help = [
  'node tools/lineup.mjs first/report.json second/report.json [more reports]',
  'Compare 2 to 26 trusted local look reports. Order sets the letters A to Z.',
  'Use the same viewport sizes. Open .taste-skill/lineup.html offline.',
  'Only layout measurements, comparisons and letters go into the page.'
].join('\n');

const label = i => String.fromCharCode(65 + i);
function read(file, index) {
  const fail = () => { throw Error('Expected a local look report under 2 MB for ' + label(index) + '.'); };
  let report;
  try {
    const stat = lstatSync(file);
    if (!stat.isFile() || stat.size > 2e6 || !file.endsWith('.json')) fail();
    report = JSON.parse(readFileSync(file, 'utf8'));
  } catch { fail(); }
  if (report?.format !== 'taste-look/1' || !Array.isArray(report.views) ||
      !report.views.length || report.views.length > 40) fail();

  // An allowlist matters here. Reports can include form values and instructions
  // from the page. Shape fields can also be malformed, even on a trusted disk.
  const numbers = (a, max, length, min = 0) => Array.isArray(a) && a.length === length &&
    a.every(n => Number.isSafeInteger(n) && n >= min && n <= max);
  const box = a => numbers(a, 100000, 4, -100000) && a[2] > 0 && a[3] > 0 ? a : null;
  const seen = new Set();
  return report.views.map(v => {
    const { width, height, shape: a } = v || {};
    const key = width + 'x' + height;
    if (!numbers([width, height], 1920, 2, 280) || seen.has(key) || !a || typeof a !== 'object' || Array.isArray(a)) fail();
    seen.add(key);
    const shape = { heading: box(a.heading), media: box(a.media), action: box(a.action) };
    for (const k of ['question', 'numbered']) if (a[k] === true) shape[k] = true;
    if (Number.isInteger(a.accent) && a.accent >= 0 && a.accent < 12) shape.accent = a.accent;
    if (numbers(a.tones, 32, 24)) shape.tones = a.tones;
    if (Array.isArray(a.spread) && a.spread.length >= 2 && a.spread.length <= 5 && a.spread.every(box)) shape.spread = a.spread;
    if (Array.isArray(a.rhythm) && a.rhythm.length <= 6 && numbers(a.rhythm, 100000, a.rhythm.length)) shape.rhythm = a.rhythm;
    return { width, height, shape };
  });
}

function run(files) {
  if (files.length === 1 && files[0] === '--help') return console.log(help);
  if (files.length < 2 || files.length > 26) throw Error(help);
  const reports = files.map(read);
  const pairs = [];
  for (let i = 0; i < reports.length; i++) {
    for (let j = i + 1; j < reports.length; j++) {
      const both = reports[i].some(v => reports[j].some(b => b.width === v.width && b.height === v.height));
      if (!both) continue;
      const result = compareLayouts(reports[i], reports[j]);
      pairs.push({ i, j, ...result });
    }
  }
  if (!pairs.length) throw Error('The reports share no viewport sizes. Run look with the same sizes and try again.');
  const used = new Set(pairs.flatMap(p => [p.i, p.j]));
  const missing = reports.map((_, i) => label(i)).filter((_, i) => !used.has(i));
  if (missing.length) throw Error('No matching viewport for ' + missing.join(', ') + '. Run look with the same sizes.');
  pairs.sort((a, b) => b.inspect - a.inspect || Number(!!b.reason) - Number(!!a.reason) || b.matches.length - a.matches.length);
  const data = JSON.stringify({ reports, pairs }).replaceAll('<', '\\u003c');
  const template = readFileSync(new URL('./lineup.html', import.meta.url), 'utf8');
  const out = '.taste-skill/lineup.html';
  writeFile(out, template.replace('<!--measurements-->', () => data));
  const review = pairs.filter(p => p.inspect);
  console.log(reports.length + ' reports, ' + pairs.length + ' comparable pairs. Open ' + out + '.');
  for (const p of review.slice(0, 8))
    console.log('REVIEW ' + label(p.i) + ' and ' + label(p.j) + '  ' +
      (p.reason || p.matches.map(m => m.width + 'px ' + m.features.join(', ')).join(' / ')));
  if (review.length > 8) console.log('Review ' + (review.length - 8) + ' more in the page.');
}
try { run(process.argv.slice(2)); }
catch (error) { console.error(error.message); process.exitCode = 1; }

#!/usr/bin/env node
// The moments demos paint fake product windows (.dw/.dw__main). Their window titles were <h4>, which jumped
// straight from the demo's <h1> (iris-opens and lines-rise failed axe heading-order; the other demos with the same
// pattern were one heading away from it). They are painted UI text, not document headings: now p.dw__title, with
// the shared .dw__main rule moved off h4. No browser.
//   node tests/moments-dw-headings.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOMENTS = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'moments');

const demoFiles = fs.readdirSync(MOMENTS).filter((d) => fs.existsSync(path.join(MOMENTS, d, 'demo.html'))).map((d) => path.join(MOMENTS, d, 'demo.html'));
assert(demoFiles.length > 10, 'moments demos are present');

let titles = 0;
for (const file of demoFiles) {
  const html = fs.readFileSync(file, 'utf8');
  assert.doesNotMatch(html, /<h4\b/, `${path.basename(path.dirname(file))}/demo.html has no h4 mock heading`);
  assert.doesNotMatch(html, /<div class="dw__main"><h[1-6]\b/, `${path.basename(path.dirname(file))}/demo.html: a .dw__main window title is not a heading`);
  titles += (html.match(/<p class="dw__title">/g) || []).length;
}
assert.equal(titles, 12, 'nine demos carry twelve .dw__title window titles');

const css = fs.readFileSync(path.join(MOMENTS, '_demo', 'demo.css'), 'utf8');
// the plain <p> carries the typography the old h4/h3 got from system.css: weight 500, leading 1.3 (h4) or 1.2 (h3)
assert.match(css, /\.dw__main \.dw__title \{ font-size: var\(--t-body\); font-weight: 500; line-height: 1\.3; margin-bottom: var\(--s-3\); \}/, 'the shared window title rule moved to .dw__title with the old h4 weight and leading');
assert.match(css, /#audit-log \.dw__title \{ font-size: var\(--t-h3\); line-height: 1\.2; \}/, 'word-highlight\'s audit log title keeps the old h3 size and leading');
assert.doesNotMatch(css, /\.dw__main h4/, 'no rule left on the mock h4');

// the fixed outline starts h1 then h2, never skipping
for (const id of ['iris-opens', 'lines-rise']) {
  const html = fs.readFileSync(path.join(MOMENTS, id, 'demo.html'), 'utf8');
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  assert.equal(levels[0], 1, `${id}: starts at h1`);
  for (let i = 1; i < levels.length; i++) assert(levels[i] <= levels[i - 1] + 1, `${id}: h${levels[i - 1]} → h${levels[i]} skips a level`);
}

console.log(`moments window titles are plain text (${titles} titles, ${demoFiles.length} demos)`);

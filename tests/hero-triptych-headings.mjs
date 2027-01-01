#!/usr/bin/env node
// layout/hero-triptych.html jumped from h1 to the collage's <h4>Lunch</h4> (a painted menu inside the role="img"
// collage) and from h2 to the footer columns' <h4>Product</h4>/<h4>Company</h4> (axe heading-order, 2 nodes).
// The collage label is decoration text (now p.pc-title), the footer column headings are h3 under the section h2
// (system.css styles .footer :is(h3, h4) identically), so the outline is h1 → h2 → h3 without skips. No browser.
//   node tests/hero-triptych-headings.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'layout', 'hero-triptych.html');
const html = fs.readFileSync(file, 'utf8');

// heading outline never descends by more than one level
const levels = [...html.matchAll(/<h([1-6])\b[^>]*>/g)].map((m) => Number(m[1]));
assert(levels.length >= 8, 'the page has its real headings');
assert.equal(levels[0], 1, 'starts at h1');
for (let i = 1; i < levels.length; i++) {
  assert(levels[i] <= levels[i - 1] + 1, `h${levels[i - 1]} → h${levels[i]} skips a level (heading ${i})`);
}

// the collage's painted menu title is plain text, not a heading
assert.doesNotMatch(html, /<h[1-6][^>]*>\s*Lunch\s*<\/h[1-6]>/, 'Lunch is no longer a heading');
assert.match(html, /<p class="pc-title">Lunch<\/p>/, 'Lunch is a p.pc-title');
assert.match(html, /\.pc-menu \.pc-title \{ font: 400 6\.4cqw\/1 "Young Serif", Georgia, serif;/, 'the title keeps its menu styling');

// footer column titles are h3, styled the same by system.css
assert.doesNotMatch(html, /<h4>/, 'no h4 left on the page');
assert.match(html, /<h3>Product<\/h3>/, 'Product column uses h3');
assert.match(html, /<h3>Company<\/h3>/, 'Company column uses h3');
const css = fs.readFileSync(path.join(ROOT, 'skills', 'taste-skill', 'assets', 'system.css'), 'utf8');
assert.match(css, /\.footer :is\(h3, h4\)/, 'system.css styles footer h3 and h4 the same');

console.log('hero-triptych heading outline has no skipped levels');

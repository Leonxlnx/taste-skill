#!/usr/bin/env node
// craft/pairs/product-window.html wrapped its mock product window in a second <main class="pw-main"> inside the
// page's own <main class="craft-page">; craft/index.html embeds the same markup. Two <main> elements make a nested
// duplicate main landmark (axe landmark-main-is-top-level, landmark-no-duplicate-main, landmark-unique), and every
// other pair uses a plain container there. No browser.
//   node tests/craft-product-window-main.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CRAFT = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'craft');

// no craft page or pair has more than one <main>
const pages = [path.join(CRAFT, 'index.html'), ...fs.readdirSync(path.join(CRAFT, 'pairs')).filter((f) => f.endsWith('.html')).map((f) => path.join(CRAFT, 'pairs', f))];
for (const file of pages) {
  const s = fs.readFileSync(file, 'utf8');
  const opens = (s.match(/<main\b/g) || []).length;
  const closes = (s.match(/<\/main>/g) || []).length;
  assert.equal(opens, 1, `${path.relative(ROOT, file)} has one <main>`);
  assert.equal(closes, 1, `${path.relative(ROOT, file)} closes its <main> once`);
  assert.match(s, /<main class="craft-page">/, `${path.relative(ROOT, file)} keeps the page's main`);
}

// product-window's window is a plain container inside the page, in the pair and in the gallery copy
for (const file of [path.join(CRAFT, 'pairs', 'product-window.html'), path.join(CRAFT, 'index.html')]) {
  const s = fs.readFileSync(file, 'utf8');
  assert.doesNotMatch(s, /<main class="pw-main">/, `${path.basename(file)} has no nested main`);
  assert.match(s, /<div class="pw-main">/, `${path.basename(file)} keeps the .pw-main container`);
  assert.match(s, /  <\/div>\n\n  <!-- 5\. the inspector/, `${path.basename(file)} closes .pw-main before the inspector`);
}

// the pair's own styling still keys on the class
const pair = fs.readFileSync(path.join(CRAFT, 'pairs', 'product-window.html'), 'utf8');
assert.match(pair, /\[data-pair="product-window"\] \.pw-main \{ min-width: 0; display: flex; flex-direction: column; \}/);

console.log(`craft pages have a single main landmark (${pages.length} files)`);

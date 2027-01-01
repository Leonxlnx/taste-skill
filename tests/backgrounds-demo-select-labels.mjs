#!/usr/bin/env node
// backgrounds/demo.html has a fixed toolbar with two selects (palette, ground) labelled only by adjacent
// <span>s. A span is not a label, so axe-core failed select-name on both (select[name=palette],
// select[name=ground]). The words are now <label for> elements tied to the selects by id; the toolbar's
// script still finds the controls by name and the page still shows the same bar.
//   node tests/backgrounds-demo-select-labels.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.join(fileURLToPath(new URL('../skills/taste-skill/assets/backgrounds/', import.meta.url)), 'demo.html');
const s = fs.readFileSync(file, 'utf8');

const bar = s.match(/<div class="demo-bar">([\s\S]*?)<\/div>/);
assert.ok(bar, 'the demo toolbar is present');
const html = bar[1];

// both controls are named by a real label whose for matches the select id
assert.match(html, /<label for="demo-palette">palette<\/label>\s*<select id="demo-palette" name="palette"><\/select>/, 'palette select is labelled by for/id');
assert.match(html, /<label for="demo-lit">lit<\/label>\s*<select id="demo-lit" name="ground">/, 'ground select is labelled by for/id');
assert.equal((html.match(/<label\b/g) || []).length, 2, 'two labels in the toolbar');
assert.equal((html.match(/<select\b/g) || []).length, 2, 'two selects in the toolbar');
assert.doesNotMatch(html, /<span>(palette|lit)<\/span>/, 'no bare span is left pretending to be a label');
// ids referenced by the labels exist exactly once in the page
for (const id of ['demo-palette', 'demo-lit']) {
  assert.equal((s.match(new RegExp(`id="${id}"`, 'g')) || []).length, 1, `one element with id ${id}`);
}
// the toolbar script still drives the selects by name
assert.match(s, /bar\.querySelector\('select\[name=palette\]'\)/, 'palette select is still found by name');
assert.match(s, /bar\.querySelector\('select\[name=ground\]'\)/, 'ground select is still found by name');

console.log('backgrounds demo selects have real labels tied by for/id');

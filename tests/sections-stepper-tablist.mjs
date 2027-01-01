#!/usr/bin/env node
// sec-steps-stepper-over-api-panel puts role="tablist" on an <ol> whose <li> children wrap the tab buttons.
// ARIA requires a tablist's children to be tabs, so the <li> elements are presentational (role="presentation"):
// the tablist then owns the four tabs and no list item sits in a parent that is not a list.
//   node tests/sections-stepper-tablist.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ASSETS = fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url));
const file = path.join(ASSETS, 'sections/sec-steps-stepper-over-api-panel.html');
const html = fs.readFileSync(file, 'utf8');

const list = html.match(/<ol class="stepper" role="tablist" aria-label="Steps">([\s\S]*?)<\/ol>/);
assert(list, 'the stepper is a named tablist on an ordered list');

const items = list[1].match(/<li\b[^>]*>/g) || [];
assert.equal(items.length, 4, 'four steps in the stepper');
for (const li of items) assert.match(li, /^<li role="presentation">$/, `every li is presentational: ${li}`);
assert.doesNotMatch(list[1], /<li>/, 'no bare list item is left inside the tablist');

const tabs = [...html.matchAll(/<button type="button" role="tab" id="(fr-t\d)" aria-selected="(true|false)" aria-controls="(fr-p\d)">/g)];
assert.equal(tabs.length, 4, 'four tab buttons with ids, selected state and controls');
assert.equal(tabs.map((m) => m[1]).join(','), 'fr-t1,fr-t2,fr-t3,fr-t4', 'the step tabs keep their ids');
assert.equal(tabs.map((m) => m[3]).join(','), 'fr-p1,fr-p2,fr-p3,fr-p4', 'each tab controls its panel');
assert.equal(tabs.filter((m) => m[2] === 'true').length, 1, 'exactly one tab starts selected');
assert.equal(tabs.filter((m) => m[2] === 'true')[0][1], 'fr-t2', 'the second step starts selected');

for (let i = 1; i <= 4; i++) {
  assert.match(html, new RegExp(`<div class="call" id="fr-p${i}" role="tabpanel" aria-labelledby="fr-t${i}"`), `panel ${i} is a tabpanel labelled by its tab`);
}
assert.equal((html.match(/role="tabpanel"/g) || []).length, 4, 'four tabpanels');
assert.match(html, /\.stepper li:first-child \[role="tab"\]::before/, 'the stepper CSS still keys on structural li selectors');
assert.match(html, /\.stepper \[role="tab"\]/, 'the stepper CSS still keys on the tab role');

// any ordered-list tablist in assets follows the same rule: its li are presentational, never bare
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  return e.isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
});
for (const p of walk(ASSETS)) {
  const s = fs.readFileSync(p, 'utf8');
  for (const m of s.matchAll(/<(ol)\b[^>]*role="tablist"[^>]*>([\s\S]*?)<\/ol>/g)) {
    const lis = m[2].match(/<li\b[^>]*>/g) || [];
    for (const li of lis) assert.match(li, /role="presentation"/, `${path.relative(ASSETS, p)}: every li inside an ol tablist is presentational`);
    assert(lis.length > 0, `${path.relative(ASSETS, p)}: the tablist owns its tabs through li elements`);
  }
}

console.log('stepper tablist: 4 presentational li, 4 named tabs and panels; no bare li inside an ol tablist');

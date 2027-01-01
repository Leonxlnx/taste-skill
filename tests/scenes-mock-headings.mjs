#!/usr/bin/env node
// The scenes demos paint fake app windows (ux__head, pl__insp, fw__side/insp, ps__panel, ws__detail) and titled
// them with <h4>, jumping from the page <h1>/<h2> straight to h4 (axe heading-order on product-plays-its-story,
// product-assembles-into-its-action, powers-of-ten-pullback and parts-lock-into-the-whole; the other six demos
// used the same pattern). Those are painted UI labels, not document headings: now p.ux__title, and the mock
// window CSS rules key on .ux__title. The plain <p> carries the typography the old h4 got from system.css
// (weight 500, line-height 1.3; the two rules with their own weight keep leading 1.3). No browser.
//   node tests/scenes-mock-headings.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCENES = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'scenes');

// no h4 headings left in any scene demo or scene stylesheet
let titles = 0;
const fixed = [];
for (const entry of fs.readdirSync(SCENES, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  for (const name of ['demo.html', 'scene.css']) {
    const file = path.join(SCENES, entry.name, name);
    if (!fs.existsSync(file)) continue;
    const s = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(s, /<h4\b|<\/h4>|\bh4\b/, `${entry.name}/${name} has no mock h4 left`);
    const n = (s.match(/<p class="ux__title">/g) || []).length;
    if (n) { titles += n; fixed.push(`${entry.name}:${n}`); }
  }
}
assert.equal(titles, 17, `17 painted window titles converted (${fixed.join(', ')})`);

const demoCss = fs.readFileSync(path.join(SCENES, '_demo', 'demo.css'), 'utf8');
assert.match(demoCss, /\.ux__head \.ux__title \{ font-size: var\(--t-body\); font-weight: 500; line-height: 1\.3; \}/, 'shared .ux__head rule keys on .ux__title with the old h4 weight and leading');

const expects = [
  ['parts-lock-into-the-whole/demo.html', /\.hr \.pl__insp \.ux__title \{ font: 500 12px\/1\.4 var\(--font-text\);/],
  ['film-shrinks-into-the-window/scene.css', /\.fw__insp \.ux__title \{ margin: 10px 8px 6px; font-size: 12px; font-weight: 500; line-height: 1\.3; color: var\(--muted\); \}/],
  ['product-plays-its-story/scene.css', /\.ps__panel \.ux__title \{ margin: 0; font-size: 13px; font-weight: 500; line-height: 1\.3; color: var\(--muted\);/],
  ['window-steps-through-states/scene.css', /\.ws__detail \.ux__title > span:first-child \{/],
  ['window-steps-through-states/scene.css', /\.ws__detail \.ux__title \{ margin: 0; font-size: 14px; font-weight: 600; line-height: 1\.3; display: flex;/],
];
for (const [rel, re] of expects) assert.match(fs.readFileSync(path.join(SCENES, rel), 'utf8'), re, `${rel} keeps its title style`);

// the four demos axe flagged now keep their heading outline in order
for (const id of ['parts-lock-into-the-whole', 'powers-of-ten-pullback', 'product-assembles-into-its-action', 'product-plays-its-story']) {
  const html = fs.readFileSync(path.join(SCENES, id, 'demo.html'), 'utf8');
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  assert.equal(levels[0], 1, `${id}: starts at h1`);
  for (let i = 1; i < levels.length; i++) assert(levels[i] <= levels[i - 1] + 1, `${id}: h${levels[i - 1]} → h${levels[i]} skips a level`);
}

console.log(`scenes painted window titles are plain text (${titles} titles in ${fixed.length} files)`);

#!/usr/bin/env node
// components/index.html builds the fx-dither-object card and used to remove the aria-label from its role="img" stage
// while only inserting the markup; init() writes a label back only when the section comes near, so a stage below the
// fold had no accessible name (axe role-img-alt). effects/gallery.html (and the script that writes it,
// scripts/fx-gallery.template.html) had the same removal in its "in use" card. The markup keeps its label until
// init() names the chosen object. No browser.
//   node tests/components-dither-stage-label.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../skills/taste-skill/assets/components/', import.meta.url);
const index = readFileSync(new URL('index.html', dir), 'utf8');
const html = readFileSync(new URL('fx-dither-object/component.html', dir), 'utf8');
const js = readFileSync(new URL('fx-dither-object/component.js', dir), 'utf8');

// the gallery's dither card no longer strips the label from the role="img" stage
assert.doesNotMatch(index, /removeAttribute\('aria-label'\)/, 'components/index.html does not remove the stage label');
const branch = index.slice(index.indexOf("if (e.id === 'fx-dither-object')"), index.indexOf('function start(e)'));
assert.match(branch, /fig\.dataset\.cxObject = object;/, 'the dither card still picks the chosen object');
assert.match(branch, /dataset\.cxRender/, 'the dither card still picks the render mode');
// the stage's name follows the chosen object at markup time, not only once init() runs near the viewport
assert.match(branch, /const label = e\.mod\?\.OBJECTS\?\.\[object\]\?\.label;/, 'markup reads the chosen object\'s label from the component');
assert.match(branch, /stage\.querySelector\('\.cx-obj__stage'\)\?\.setAttribute\('aria-label', label\);/, 'markup writes the chosen object\'s name onto the stage');
assert.match(js, /export \{ OBJECTS \};/, 'the component exports OBJECTS so the gallery can read its labels');

// effects/gallery.html and its template keep the stage label too, and still pick the chosen object first
for (const [name, rel] of [['effects gallery', '../skills/taste-skill/assets/effects/gallery.html'], ['gallery template', '../skills/taste-skill/scripts/fx-gallery.template.html']]) {
  const src = readFileSync(new URL(rel, import.meta.url), 'utf8');
  assert.doesNotMatch(src, /cx-obj__stage'\)\?\.removeAttribute\('aria-label'\)/, `${name} does not remove the stage label`);
  assert.match(src, /fig\.dataset\.cxObject = ditherObject;/, `${name} still picks the chosen object`);
}

// the component markup carries the default label on the picture role, and init() rewrites it for the chosen object
assert.match(html, /<div class="cx-obj__stage" role="img" aria-label="Over-ear headphones, drawn in dots">/);
assert.match(js, /stage\.setAttribute\('aria-label', fig\.dataset\.cxLabel \|\| OBJECTS\[kind\]\.label\);/);
assert.match(js, /const kind = OBJECTS\[fig\.dataset\.cxObject\] \? fig\.dataset\.cxObject : 'headphones';/);

// every object the gallery offers has its own drawn label in the component
const labels = { headphones: 'Over-ear headphones, drawn in dots', chair: 'An office chair on five castors, drawn in dots', camera: 'A camera with a zoom lens, drawn in dots', drone: 'A camera drone with four rotors, drawn in dots' };
for (const [kind, label] of Object.entries(labels)) {
  const at = js.indexOf(`label: '${label}'`);
  assert(at >= 0, `${kind} has the label "${label}" in the component`);
  assert(js.lastIndexOf(`label: '${label}'`, at) === at, 'the label appears once');
  assert.match(index, new RegExp(`\\b${kind}: \\[`), `the gallery offers ${kind}`);
}
assert.match(index, /const OBJECTS = \{/, 'the gallery lists the objects it switches between');

console.log('components dither stage label checks passed');

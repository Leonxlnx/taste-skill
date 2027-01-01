#!/usr/bin/env node
// The bento sections paint small product windows (.ui / .t mocks) with data-ui and an aria-label. In
// sec-bento-heading-cell-in-grid the covers chart (.d > .ui) also hides its painted rows (aria-hidden), so its
// label is the only name the element has: on a generic div axe's aria-prohibited-attr flags it ("aria-label
// attribute cannot be used on div elements with no valid role attribute"). That chart is a drawn picture and takes
// role="img". The text-bearing mocks (prep list, dish with its allergens, supplier orders, fridges, and the four
// sibling pages) stay plain divs whose visible values remain readable text, so nothing is hidden behind a label.
// No browser.
//   node tests/sections-bento-figure-roles.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SECTIONS = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'sections');

// labelled data-ui mocks per page, and how many of them are role="img" (the two pre-existing ones: the lock
// screen in device-frame-of-four and the app in phone-screens)
const expected = {
  'sec-bento-dated-launch-groups.html': { labelled: 6, imgs: 0 },
  'sec-bento-device-frame-of-four.html': { labelled: 4, imgs: 1 },
  'sec-bento-heading-cell-in-grid.html': { labelled: 5, imgs: 1 },
  'sec-bento-phone-screens.html': { labelled: 3, imgs: 1 },
  'sec-bento-wide-lead-over-row.html': { labelled: 4, imgs: 0 },
};

for (const [name, n] of Object.entries(expected)) {
  const html = fs.readFileSync(path.join(SECTIONS, name), 'utf8');
  const tags = [...html.matchAll(/<div\b[^>]*\bdata-ui\b[^>]*\baria-label="[^"]*"[^>]*>/g)].map((m) => m[0]);
  assert.equal(tags.length, n.labelled, `${name}: ${n.labelled} labelled data-ui illustrations`);
  assert.equal(tags.filter((t) => /\brole="img"/.test(t)).length, n.imgs, `${name}: ${n.imgs} of them are role="img"`);
}

// 1. the reported cell: the covers chart is one named image whose painted rows are hidden from the reader
const heading = fs.readFileSync(path.join(SECTIONS, 'sec-bento-heading-cell-in-grid.html'), 'utf8');
assert.match(
  heading,
  /<div class="ui" data-ui role="img" aria-label="Covers forecast for the week, Friday the busiest at 148">\s*<div class="wk" aria-hidden="true">/,
  'the covers chart is one named image with its bar rows aria-hidden',
);

// 2. the text-bearing mocks stay readable text: no role="img" swallowing the dish, its allergens or the other values
for (const label of [
  "Tonight's prep list, part done",
  'A dish and its allergens',
  "Thursday's supplier orders",
  'Fridge temperatures at 14:00, the pastry fridge a little warm',
]) {
  assert(heading.includes(`<div class="ui" data-ui aria-label="${label}">`) || heading.includes(`<div class="ui dish" data-ui aria-label="${label}">`), `${label}: plain labelled mock, no role`);
}
assert.doesNotMatch(heading, /role="img"[^>]*aria-label="A dish and its allergens"|aria-label="A dish and its allergens"[^>]*role="img"/, 'the dish keeps its visible text (Hake, brown butter, capers; Fish, Milk, Sulphites) readable');
for (const text of ['Hake, brown butter, capers', 'Fish', 'Milk', 'Sulphites', 'Shallots, brunoise', 'Hallam Dairy', 'Walk-in', '5.6 °C']) {
  assert(heading.includes(text), `the visible value "${text}" is still in the page`);
}

// 3. the examples the bento pages already shipped keep their role and label
assert.match(
  fs.readFileSync(path.join(SECTIONS, 'sec-bento-device-frame-of-four.html'), 'utf8'),
  /<div class="t lock" data-ui role="img" aria-label="A phone lock screen at 7:30 with two reminders">/,
);
assert.match(
  fs.readFileSync(path.join(SECTIONS, 'sec-bento-phone-screens.html'), 'utf8'),
  /<div class="screen" data-ui role="img" aria-label="The app showing the 08:04 from Leeds to York/,
);

console.log('bento covers chart is a named image; the text-bearing mocks stay readable text');

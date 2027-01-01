#!/usr/bin/env node
// The five bento sections paint small product windows (.ui / .t mocks) with data-ui and an aria-label. The label sat
// on a generic div with no role: axe's aria-prohibited-attr flagged the covers forecast cell
// (sec-bento-heading-cell-in-grid .d > .ui, the one mock with its painted rows aria-hidden) and the rest were one
// text-bearing child away from the same report. A drawn picture with role="img" takes an aria-label, as
// sec-bento-device-frame-of-four's lock screen and sec-bento-phone-screens' app already did; the other twenty
// labelled illustrations take role="img" the same way. No browser.
//   node tests/sections-bento-figure-roles.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SECTIONS = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'sections');

const expected = {
  'sec-bento-dated-launch-groups.html': 6,
  'sec-bento-device-frame-of-four.html': 4,
  'sec-bento-heading-cell-in-grid.html': 5,
  'sec-bento-phone-screens.html': 3,
  'sec-bento-wide-lead-over-row.html': 4,
};

// 1. every painted product mock on the five bento pages is one named img
let total = 0;
for (const [name, n] of Object.entries(expected)) {
  const html = fs.readFileSync(path.join(SECTIONS, name), 'utf8');
  const tags = [...html.matchAll(/<div\b[^>]*\bdata-ui\b[^>]*\baria-label="[^"]*"[^>]*>/g)].map((m) => m[0]);
  assert.equal(tags.length, n, `${name}: ${n} data-ui illustrations with a label`);
  for (const tag of tags) assert.match(tag, /\brole="img"/, `${name}: ${tag.slice(0, 90)} takes role="img"`);
  total += tags.length;
}
assert.equal(total, 22, 'five bento pages carry twenty-two labelled product illustrations');

// 2. across sections no div keeps an aria-label on data-ui without a role
for (const f of fs.readdirSync(SECTIONS).filter((f) => f.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(SECTIONS, f), 'utf8');
  for (const m of html.matchAll(/<div\b[^>]*\bdata-ui\b[^>]*\baria-label="[^"]*"[^>]*>/g)) {
    assert.match(m[0], /\brole="[^"]+"/, `${f}: ${m[0].slice(0, 90)} has aria-label without a role`);
  }
}

// 3. the reported cell: the covers chart is one named image whose painted rows are hidden from the reader
const heading = fs.readFileSync(path.join(SECTIONS, 'sec-bento-heading-cell-in-grid.html'), 'utf8');
assert.match(
  heading,
  /<div class="ui" data-ui role="img" aria-label="Covers forecast for the week, Friday the busiest at 148">\s*<div class="wk" aria-hidden="true">/,
  'the covers chart is one named image with its bar rows aria-hidden',
);

// 4. the examples the bento pages already shipped keep their role and label
assert.match(
  fs.readFileSync(path.join(SECTIONS, 'sec-bento-device-frame-of-four.html'), 'utf8'),
  /<div class="t lock" data-ui role="img" aria-label="A phone lock screen at 7:30 with two reminders">/,
);
assert.match(
  fs.readFileSync(path.join(SECTIONS, 'sec-bento-phone-screens.html'), 'utf8'),
  /<div class="screen" data-ui role="img" aria-label="The app showing the 08:04 from Leeds to York/,
);

console.log(`bento illustrations are named images (${total} illustrations, 5 pages)`);

#!/usr/bin/env node
// parts/close-text-left-quote-stack-right.html gave each carousel slide role="group" on an <article>.
// ARIA in HTML does not allow group on <article>, so axe-core failed aria-allowed-role on the page
// ("ARIA role group is not allowed for given element"). The slides are now <div class="card" role="group">
// like the other carousel slides in the kit; the carousel script only looks at .deck children and .card.
//   node tests/quote-stack-card-role.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.join(fileURLToPath(new URL('../skills/taste-skill/assets/parts/', import.meta.url)), 'close-text-left-quote-stack-right.html');
const s = fs.readFileSync(file, 'utf8');

assert.doesNotMatch(s, /<article\b/, 'no article carries the group role');
const labels = [...s.matchAll(/<div class="card" role="group" aria-roledescription="quote" aria-label="([^"]+)">/g)].map((m) => m[1]);
assert.deepEqual(labels, ['1 of 3', '2 of 3', '3 of 3'], 'three div.card slides keep their own quote group names, in order');
assert.equal((s.match(/<\/figure><\/div>/g) || []).length, 3, 'each slide closes its figure and div');
// the slide styling and the carousel script key on the class and the deck children, not the tag
assert.match(s, /& \.card \{ display: grid;/, 'the card style still targets .card');
assert.match(s, /& \.card figure \{/, 'the figure style still targets .card figure');
assert.match(s, /cards = \[\.\.\.deck\.children\]/, 'the carousel collects deck children regardless of tag');
assert.match(s, /c\.dataset\.pos = pos; c\.inert = pos !== 0; c\.setAttribute\('aria-hidden', pos !== 0 \? 'true' : 'false'\);/, 'slides are still switched with pos, inert and aria-hidden');

console.log('quote stack slides put role=group on div.card hosts, not articles');

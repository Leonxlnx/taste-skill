#!/usr/bin/env node
// The counting-notes footnote links in own/source-ledger.html point back to the figure they came from. Their visible
// text is "[1]/[2]/[3]", so the aria-label has to contain that number or speech-input users cannot name the link
// (axe label-content-name-mismatch). The same labels are inlined into own/gallery-own-a.html by section-index.mjs.
// No browser.
//   node tests/source-ledger-footnotes.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'taste-skill', 'assets', 'own');
const ledger = fs.readFileSync(path.join(ROOT, 'source-ledger.html'), 'utf8');

const figures = [
  ['84 distinct borrowers', 1],
  ['126 completed loans', 2],
  ['18 staffed days', 3],
];

for (const [figure, n] of figures) {
  const back = `aria-label="Return to ${figure} [${n}]"`;
  const link = `<a href="#mere-figure-${n}" ${back}>[${n}]</a>`;
  assert(ledger.includes(link), `source-ledger return link ${n} keeps its visible [${n}] in the label: ${link}`);
  // the forward reference still lands on the note the return link comes from
  const forward = new RegExp(`<a class="ref" id="mere-figure-${n}" href="#mere-source-${n}" aria-label="Source ${n}, [^"]+">\\[${n}\\]</a>`);
  assert.match(ledger, forward, `figure ${n} links to note ${n}`);
  assert.match(ledger, new RegExp(`<li id="mere-source-${n}" tabindex="-1">`), `note ${n} has its anchor`);
}

// every labelled footnote link in this section names its own visible marker
const labelled = [...ledger.matchAll(/<a\b[^>]*aria-label="([^"]+)"[^>]*>\[(\d+)\]<\/a>/g)];
assert.equal(labelled.length, 6, 'six footnote links (three figures, three notes)');
for (const [, label, n] of labelled) {
  assert(label.includes(n), `label "${label}" contains visible marker [${n}]`);
}

// the gallery inlines the same fragment
const gallery = fs.readFileSync(path.join(ROOT, 'gallery-own-a.html'), 'utf8');
for (const [figure, n] of figures) {
  assert(gallery.includes(`aria-label="Return to ${figure} [${n}]"`), `gallery-own-a inlines the labelled note ${n}`);
}

console.log('source-ledger footnote labels passed (6 links)');

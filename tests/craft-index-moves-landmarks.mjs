#!/usr/bin/env node
// craft/index.html embeds 30 pairs; each pair's "The moves that made the difference" block was a labelled <section>
// region with the same aria-label, so the page exposed 30 identically named landmarks (axe landmark-unique on
// #camera > .moves). Each moves region is now named after its pair's own title, in the gallery and in the pair file
// alike ("The moves: A drawn hardware product"), so the 30 names are unique and the gallery copy still matches the
// pair files round-10 compares it with. No browser.
//   node tests/craft-index-moves-landmarks.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CRAFT = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'craft');
const index = fs.readFileSync(path.join(CRAFT, 'index.html'), 'utf8');

assert.doesNotMatch(index, /<section class="moves" aria-label="The moves that made the difference">/, 'no moves region keeps the shared label');
assert.doesNotMatch(index, /aria-labelledby=/, 'the moves regions are named by aria-label, not heading ids');

const article = (html, id) => { const a = html.indexOf(`<article class="craft-pair" data-pair="${id}"`); return html.slice(a, html.indexOf('</article>', a)); };
const ids = [...index.matchAll(/<article class="craft-pair" data-pair="([^"]+)" id="([^"]+)">/g)].map((m) => m[1]);
assert.equal(ids.length, 30, '30 craft pairs in the index');
const labels = new Set();
for (const id of ids) {
  const part = article(index, id);
  const title = /<header class="craft-head">\s*<h2>([^<]+)<\/h2>/.exec(part)?.[1];
  assert(title, `${id}: its title heading is a plain h2`);
  const label = `The moves: ${title}`;
  assert(part.includes(`<section class="moves" aria-label="${label}">`), `${id}: its moves region is named after its title`);
  assert(part.includes('<h3>The moves that made the difference</h3>'), `${id}: its moves heading is a plain h3`);
  assert(!labels.has(label), `${id}: moves label "${label}" is unique`);
  labels.add(label);

  // the pair file carries the same unique label and the same article copy the gallery shows
  const own = fs.readFileSync(path.join(CRAFT, 'pairs', `${id}.html`), 'utf8');
  const ownArticle = article(own, id);
  assert(ownArticle.includes(`<section class="moves" aria-label="${label}">`), `${id}: the pair file uses the same label`);
  assert.equal(
    part.replace(/\s+/g, ' '),
    ownArticle.replaceAll('../../', '../').replace(/\s+/g, ' ').replace('<h1>', '<h2>').replace('</h1>', '</h2>'),
    `${id}: the gallery copy matches the pair file`,
  );
}
assert.equal(labels.size, 30, 'thirty distinct moves region names');

console.log('craft moves regions are uniquely named (30 pairs, gallery and pair files agree)');

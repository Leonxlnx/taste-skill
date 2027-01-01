#!/usr/bin/env node
// craft/index.html embeds 30 pairs; each pair's "The moves that made the difference" block was a labelled <section>
// region with the same aria-label, so the page exposed 30 identically named landmarks (axe landmark-unique on
// #camera > .moves). Each moves region is now named by its pair's own h2 and h3. No browser.
//   node tests/craft-index-moves-landmarks.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const index = fs.readFileSync(path.join(ROOT, 'skills', 'taste-skill', 'assets', 'craft', 'index.html'), 'utf8');

assert.doesNotMatch(index, /<section class="moves" aria-label="The moves that made the difference">/, 'no moves region keeps the shared label');

const articles = index.split(/(?=<article class="craft-pair")/).slice(1);
assert.equal(articles.length, 30, '30 craft pairs in the index');
const seen = new Set();
for (const part of articles) {
  const id = /^<article class="craft-pair" data-pair="[^"]+" id="([^"]+)">/.exec(part)?.[1];
  assert(id, 'pair article has an id');
  assert(!seen.has(id), `pair id ${id} is unique`);
  seen.add(id);

  const heading = new RegExp(`<h2 id="${id}-title">[^<]+</h2>`);
  const movesHead = new RegExp(`<h3 id="${id}-moves">The moves that made the difference</h3>`);
  const region = new RegExp(`<section class="moves" aria-labelledby="${id}-title ${id}-moves">`);
  assert.match(part, heading, `${id}: its title heading has an id`);
  assert.match(part, movesHead, `${id}: its moves heading has an id`);
  assert.match(part, region, `${id}: its moves region is named by both headings`);

  for (const ref of [`${id}-title`, `${id}-moves`]) {
    assert.equal(index.split(`id="${ref}"`).length - 1, 1, `id ${ref} appears once`);
  }
}

// a pair page itself keeps its own single labelled moves region
const pair = fs.readFileSync(path.join(ROOT, 'skills', 'taste-skill', 'assets', 'craft', 'pairs', 'camera.html'), 'utf8');
assert.match(pair, /<section class="moves" aria-label="The moves that made the difference">/);

console.log('craft index moves regions are uniquely named (30 pairs)');

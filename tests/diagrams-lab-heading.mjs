#!/usr/bin/env node
// diagrams/lab.html has one h1 (Diagram lab) and then the preview card's title as an h3 ("A card title"),
// skipping h2 (axe heading-order on #ct). The title is the page's only section heading, so it becomes an h2
// with the card title class that carries the exact same 20px/1.3 500 typography. No browser.
//   node tests/diagrams-lab-heading.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ASSETS = fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url));
const html = fs.readFileSync(path.join(ASSETS, 'diagrams/lab.html'), 'utf8');

const headings = [...html.matchAll(/<h([1-6])\b[^>]*>/g)].map((m) => ({ level: +m[1], tag: m[0] }));
assert.equal(headings.length, 2, 'the lab page has two headings: the page title and the preview card title');
assert.equal(headings[0].level, 1, 'the page title is the h1');
assert.match(html, /<h1>Diagram lab<\/h1>/, 'the h1 is "Diagram lab"');
assert.equal(headings[1].level, 2, 'the preview card title is the next heading, an h2');
assert.match(headings[1].tag, /<h2 class="card__title" id="ct">/, 'the card title keeps id="ct" and takes card__title for its typography');
assert.doesNotMatch(html, /<h3\b/, 'no h3 is left in the lab page');

assert.match(html, /<article class="card card--row" id="card"><h2 class="card__title" id="ct"><\/h2>/, 'the card still opens with the title element');
assert.match(html, /\.side h1 \{/, 'the side column h1 rule is untouched');
assert.match(html, /\$\('ct'\)\.textContent = 'A card title';/, 'the script still paints the preview title by id');
assert.doesNotMatch(html, /\$\('ct'\)\.(?:outerHTML|innerHTML)\s*=/, 'the script does not rewrite the title element');

const cards = fs.readFileSync(path.join(ASSETS, 'ui/cards.css'), 'utf8');
assert.match(cards, /\.card > h3, \.card__title \{[\s\S]*?font-size: var\(--t-card, 20px\); line-height: 1\.3; font-weight: 500;/, 'card__title carries the card-title typography');

console.log('diagram lab: one h1 then the preview card h2#ct.card__title, typography preserved');

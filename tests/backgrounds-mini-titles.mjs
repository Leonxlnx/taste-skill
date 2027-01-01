#!/usr/bin/env node
// backgrounds/demo.html paints eleven small dashboard mocks (.mini) whose titles were <h4> (Week 14, March,
// Rest rules, …). They are captions inside pictures, not document sections; with the page h1 and h2s before
// them they skipped from h1 to h4, and axe reported heading-order eight times. They are now
// <p class="mini__title"> with the same 500 14px/1.3 flex rule the h4 had. No browser.
//   node tests/backgrounds-mini-titles.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ASSETS = fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url));
const html = fs.readFileSync(path.join(ASSETS, 'backgrounds/demo.html'), 'utf8');

assert.doesNotMatch(html, /<h4\b/, 'no h4 mock title is left in the backgrounds demo');
assert.doesNotMatch(html, /<\/h4>/, 'no closing h4 tag left in the backgrounds demo');

const titles = [...html.matchAll(/<p class="mini__title">([\s\S]*?)<\/p>/g)].map((m) => m[1].replace(/<span>[\s\S]*?<\/span>/g, '').trim());
assert.deepEqual(titles, [
  'Week 14', 'March', 'Rest rules', 'Mira', 'This month', 'Shift pattern',
  'This week', 'Today', 'March export', 'Assistant', 'Friday',
], 'eleven painted mini-card titles became plain paragraphs, in order');
assert.equal((html.match(/<p class="mini__title">/g) || []).length, 11, 'eleven mini__title paragraphs');
assert.equal((html.match(/<p class="mini__title">[^<]*<span>[^<]+<\/span><\/p>/g) || []).length, 11, 'each keeps its muted span caption');

assert.match(html, /\.mini \.mini__title \{ font: 500 14px\/1\.3 var\(--font-text\); letter-spacing: 0; margin: 0 0 12px; display: flex; justify-content: space-between; align-items: center; \}/, 'the mini title rule moved to .mini__title with the old h4 typography');
assert.match(html, /\.mini \.mini__title span \{ font-weight: 400; color: var\(--muted\); font-size: 13px; \}/, 'the muted caption span rule follows .mini__title');
assert.doesNotMatch(html, /\.mini h4/, 'no rule left on the removed h4');

// the heading outline of the page no longer skips levels among its mock cards
const outline = [...html.matchAll(/<h([1-6])\b[^>]*>/g)].map((m) => +m[1]);
assert(outline.every((l) => l <= 3), 'only h1-h3 document headings remain');
assert.equal(outline[0], 1, 'the page starts at h1');
for (let i = 1; i < outline.length; i++) assert(outline[i] <= outline[i - 1] + 1, `heading level does not skip: ${outline.slice(0, i + 1).join('>')}`);

console.log('backgrounds demo: 11 mini titles are plain paragraphs, heading outline has no h4 skips');

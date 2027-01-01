#!/usr/bin/env node
// The outline wordmark link in parts/footer-outline-name.html has aria-label "Ember, back to the top" while its
// visible plaque reads "Grill and bar, since 1987" (the EMBER outline is an aria-hidden SVG). The visible text was
// not part of the accessible name (axe label-content-name-mismatch; WCAG 2.5.3 Label in Name). No browser.
//   node tests/parts-footer-outline-name-label.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'parts', 'footer-outline-name.html');
const html = fs.readFileSync(file, 'utf8');

const link = /<a class="on__word"[^>]*aria-label="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(html);
assert(link, 'the outline wordmark link exists');
const [, label, body] = link;
const plaque = /<span class="on__plaque">([^<]+)<\/span>/.exec(body);
assert(plaque, 'the visible plaque text exists');
assert(label.toLowerCase().includes(plaque[1].toLowerCase()), `aria-label "${label}" includes the visible plaque "${plaque[1]}"`);
assert(label.includes('Ember'), 'aria-label still names the brand');
assert(/back to the top/i.test(label), 'aria-label still says where the link goes');
assert.match(body, /<svg[^>]*aria-hidden="true"/, 'the EMBER outline stays hidden from assistive tech');

console.log('footer outline wordmark label includes its visible plaque text');

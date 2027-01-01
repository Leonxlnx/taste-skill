#!/usr/bin/env node
// sections/sec-gallery-full-screen-slideshow-counter.html is a carousel: an outer section (aria-roledescription
// "carousel", named by its h2) holding slides marked role="group" aria-roledescription="slide". The slides were
// <li role="group"> inside <ul role="list"> — group is not allowed on li (axe aria-allowed-role) and a role="list"
// may only own listitems, not groups (axe aria-required-children). Slides are now <div class="slide" role="group">
// inside a plain <div class="slides" id="rooms-slides">; the CSS and the arrows' aria-controls key on the classes/id.
// No browser.
//   node tests/sections-slideshow-roles.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'sections', 'sec-gallery-full-screen-slideshow-counter.html');
const html = fs.readFileSync(file, 'utf8');

assert.match(html, /<section id="rooms"[^>]*aria-roledescription="carousel"[^>]*aria-labelledby="rooms-h"/, 'the carousel has its name');
assert.match(html, /<div class="slides" id="rooms-slides" aria-live="polite">/, 'slides live in a plain container');
assert.doesNotMatch(html, /role="list"/, 'the slide list role is gone');
assert.equal((html.match(/<li\b/g) || []).length, 0, 'no list items in the carousel');
assert.equal((html.match(/<div class="slide(?: is-on)?" role="group" aria-roledescription="slide"/g) || []).length, 6, 'six slide groups');
assert.equal((html.match(/aria-label="[1-6] of 6"/g) || []).length, 6, 'each slide says which of six it is');
assert.match(html, /aria-controls="rooms-slides"/, 'the arrows still point at the slides container');
assert.match(html, /const show = s\.querySelector\('\.show'\), slides = \[\.\.\.s\.querySelectorAll\('\.slide'\)\]/, 'the script still selects .slide');
assert.match(html, /& \.slides \{ position: absolute; inset: 0;/, 'the .slides layout rule is still there');

// no list role owns group slides anywhere else under assets/
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  if (e.isDirectory()) return e.name === 'node_modules' || e.name === '.taste-skill' ? [] : walk(p);
  return e.name.endsWith('.html') ? [p] : [];
});
for (const f of walk(path.join(ROOT, 'skills', 'taste-skill', 'assets'))) {
  const s = fs.readFileSync(f, 'utf8');
  assert.doesNotMatch(s, /<li\b[^>]*\brole="group"/, `${path.relative(ROOT, f)}: a list item is not a group`);
  assert.doesNotMatch(s, /<ul\b[^>]*\brole="list"[^>]*>[\s\S]{0,400}?role="group"[^>]*aria-roledescription="slide"/, `${path.relative(ROOT, f)}: a list role does not own slide groups`);
}

console.log('slideshow carousel roles are valid');

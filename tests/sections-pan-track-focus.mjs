#!/usr/bin/env node
// Five sections lay their cards in a horizontal track: [data-scroll="pan"] [data-pan-track] is overflow-x: auto (and
// motion.css pins it only on a wide screen with motion on; on a phone, with reduced motion, or before the runtime
// starts it is a plain sideways-scrolling row). The tracks are ul lists whose cards hold no links or buttons, so a
// keyboard user had no way to reach or scroll them: axe scrollable-region-focusable on the ul in
// sec-header-arrows-captioned-card-carousel, sec-testimonial-photo-cards-quote-inside-rail and
// sec-wheel-panned-artwork-row-on-flat-ground (the other two are the same markup, scrollable at other widths).
// Each track now takes tabindex="0" and an aria-label naming the row, the way layout/hero-horizontal-reel's pan
// track and layout/compositions' item-row do. No browser.
//   node tests/sections-pan-track-focus.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'skills', 'taste-skill', 'assets');

const labels = {
  'sec-bento-sliding-colour-panels.html': 'One close, three screens, one at a time',
  'sec-feature-list-demo-cards-off-edge.html': 'Try the close before you buy, one card at a time',
  'sec-header-arrows-captioned-card-carousel.html': 'Six walks that start at our door, one card at a time',
  'sec-testimonial-photo-cards-quote-inside-rail.html': 'What guests remember, one card at a time',
  'sec-wheel-panned-artwork-row-on-flat-ground.html': 'Six hulls to start with, one card at a time',
};

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  return e.isDirectory() ? walk(p) : e.name.endsWith('.html') ? [p] : [];
});

// every pan track in the assets is a named, focusable list
let tracks = 0;
const seen = new Map();
for (const file of walk(ASSETS)) {
  const html = fs.readFileSync(file, 'utf8');
  const tags = [...html.matchAll(/<ul\b[^>]*\bdata-pan-track\b[^>]*>/g)].map((m) => m[0]);
  if (!tags.length) continue;
  const base = path.basename(file);
  assert(path.dirname(file) === path.join(ASSETS, 'sections'), `${base}: pan tracks live in sections`);
  assert.match(html, /<div data-scroll="pan">/, `${base}: the track sits in a pan scroller`);
  for (const tag of tags) {
    assert.match(tag, /\btabindex="0"/, `${base}: ${tag} is reachable by keyboard`);
    const label = tag.match(/\baria-label="([^"]+)"/)?.[1];
    assert(label && label.trim().length > 10, `${base}: ${tag} names the row`);
    assert.doesNotMatch(tag, /\brole=/, `${base}: the track stays a list (no role override)`);
    assert.doesNotMatch(tag, /\btabindex="-/, `${base}: no negative tabindex`);
    tracks++;
    seen.set(base, label);
  }
}

assert.equal(tracks, 5, 'five sections scroll their cards sideways');
assert.deepEqual(Object.fromEntries([...seen.entries()].sort()), Object.fromEntries(Object.entries(labels).sort()), 'the five rows keep their names');

// the three pages axe flagged keep their cards as list items and their arrow buttons
for (const name of [
  'sec-header-arrows-captioned-card-carousel.html',
  'sec-testimonial-photo-cards-quote-inside-rail.html',
  'sec-wheel-panned-artwork-row-on-flat-ground.html',
]) {
  const html = fs.readFileSync(path.join(ASSETS, 'sections', name), 'utf8');
  assert.match(html, /<ul data-pan-track tabindex="0" aria-label="[^"]+" data-reveal="stagger">/, `${name}: track keeps its reveal hook`);
  assert.match(html, /<\/ul>/, `${name}: the cards stay a ul list`);
  const items = html.match(/<li class=/g) || [];
  assert(items.length >= 5, `${name}: the cards are still list items`);
}

console.log(`pan tracks are focusable, named lists (${tracks} tracks, 5 sections)`);

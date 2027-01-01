#!/usr/bin/env node
// Scene objects give their mount host role="img" (dither-sequence, product-turntable), and the shared kit put the
// pause disc inside that same host: an interactive button inside role="img" fails axe nested-interactive
// (objects/dither-sequence/demo.html, objects/product-turntable/demo.html). The disc now mounts in the nearest
// ancestor outside the picture and keeps its 12px inset from the controlled host's own corner.
//   node tests/scene-pause-role-img.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pauseHost, placePause } from '../skills/taste-skill/assets/objects/_scenes/kit.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const kitPath = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'objects', '_scenes', 'kit.js');
const src = fs.readFileSync(kitPath, 'utf8');

// --- tiny DOM mock: parent chain, role attr, rects, style
const el = (name, { role = null, rect = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }, parent = null } = {}) => {
  const node = {
    name, parentElement: parent, rect, style: {}, attrs: role ? { role } : {},
    closest(sel) {
      const m = /^\[role="([^"]+)"\]$/.exec(sel);
      for (let n = node; n; n = n.parentElement) if (m && n.attrs.role === m[1]) return n;
      return null;
    },
    getBoundingClientRect() { return node.rect; },
  };
  return node;
};

// a role="img" panel inside its section: the disc climbs to the section
const hero = el('section', { rect: { left: 24, top: 61, right: 1256, bottom: 725, width: 1232, height: 664 } });
const heroPanel = el('div', { role: 'img', parent: hero, rect: { left: 572, top: 109, right: 1256, bottom: 701, width: 684, height: 592 } });
assert.equal(pauseHost(heroPanel), hero, 'the pause host climbs out of the role="img" panel');

// a role="img" panel inside a role="img" wrapper still climbs to the first ancestor that is not a picture
const outer = el('div');
const inner = el('figure', { role: 'img', parent: outer });
const picture = el('div', { role: 'img', parent: inner });
assert.equal(pauseHost(picture), outer, 'every role="img" ancestor is left behind');

// a panel that is not a picture keeps its own host
const plain = el('div', { parent: el('section') });
assert.equal(pauseHost(plain), plain, 'a plain panel hosts its own disc');

// the disc keeps its 12px inset from the panel's corner inside a larger host
const btn = { style: {} };
placePause(btn, hero, heroPanel);
assert.equal(btn.style.right, '12px');
assert.equal(btn.style.bottom, '36px', 'the section reaches 24px below the panel; 24 + 12');

// a card figure with a caption under the panel: the disc stays on the panel, not over the caption
const card = el('figure', { rect: { left: 24, top: 870, right: 630, bottom: 1392, width: 606, height: 522 } });
const cardPanel = el('div', { role: 'img', parent: card, rect: { left: 24, top: 870, right: 630, bottom: 1325, width: 606, height: 455 } });
const btn2 = { style: {} };
placePause(btn2, card, cardPanel);
assert.equal(btn2.style.right, '12px');
assert.equal(btn2.style.bottom, '79px', '67px of caption below the panel + 12');

// when host and panel are the same element the CSS default (12px) is used
const btn3 = { style: { right: '99px', bottom: '99px' } };
placePause(btn3, plain, plain);
assert.equal(btn3.style.right, '');
assert.equal(btn3.style.bottom, '');

// --- the stage wires the helpers into syncPause: keyed by the controlled box, mounted in the host
assert.match(src, /const source = box, host = pauseHost\(source\);/);
assert.match(src, /let p = pauses\.get\(source\);/);
assert.match(src, /pauses\.delete\(source\)/);
assert.match(src, /pauses\.set\(source, p\)/);
assert.match(src, /host\.appendChild\(btn\);/);
assert.doesNotMatch(src, /box\.appendChild\(btn\)/, 'the disc is never appended to a role="img" host');
assert.match(src, /placePause\(btn, host, source\);/);
assert.match(src, /new ResizeObserver\(\(\) => placePause\(btn, host, source\)\)/);

// the two demos still describe their pictures with role="img" + aria-label
for (const [file, re] of [
  ['dither-sequence', /el\.setAttribute\('role', 'img'\); el\.setAttribute\('aria-label', alt\);/],
  ['product-turntable', /el\.setAttribute\('role', 'img'\);\s*\n\s*el\.setAttribute\('aria-label', params\.alt \|\| el\.getAttribute\('aria-label'\) \|\| LABELS\[form\]\);/],
]) {
  const js = fs.readFileSync(path.join(ROOT, 'skills', 'taste-skill', 'assets', 'objects', file, 'object.js'), 'utf8');
  assert.match(js, re, file + ' keeps its role="img" label');
}

console.log('scene pause disc stays outside role="img" hosts');

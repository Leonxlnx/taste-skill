#!/usr/bin/env node
// The pause disc of a looping scene must not land inside a role="img" picture (#250 item 2, #281 img-control).
// product-turntable sets role="img" + aria-label on the element stage() was given; when that element is also its
// own pause box (no .panel/.frame/[data-ui-pause-host] around it, as on objects/index.html) the disc used to be
// appended inside the image: axe nested-interactive, and Chrome's tree gives an image no children, so a screen
// reader never reaches the button. pauseHost(el) climbs out of a role="img" box to its parent.
//   node tests/scene-pause-host.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pauseHost, PAUSE_BOX } from '../skills/taste-skill/assets/objects/_scenes/kit.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const kitPath = path.join(here, '..', 'skills', 'taste-skill', 'assets', 'objects', '_scenes', 'kit.js');
const src = fs.readFileSync(kitPath, 'utf8');

// --- minimal element mock: only classList, attributes, parentElement and closest() are needed
function node({ classes = [], attrs = {}, parent = null } = {}) {
  const el = {
    cls: new Set(classes), attrs: { ...attrs }, parentElement: parent, children: [],
    matches(sel) {
      return sel.split(',').some((s) => {
        s = s.trim();
        if (s.startsWith('.')) return el.cls.has(s.slice(1));
        const m = s.match(/^\[([a-z-]+)(?:="([^"]*)")?\]$/);
        if (m) return m[2] === undefined ? m[1] in el.attrs : el.attrs[m[1]] === m[2];
        return false;
      });
    },
    closest(sel) { for (let n = el; n; n = n.parentElement) if (n.matches(sel)) return n; return null; },
  };
  if (parent) parent.children.push(el);
  return el;
}

// 1. a scene inside a .panel / .panel__screen / .frame / [data-ui-pause-host] keeps that box
for (const [kind, opts] of [
  ['panel', { classes: ['panel'] }], ['panel__screen', { classes: ['panel__screen'] }],
  ['frame', { classes: ['frame'] }], ['data-ui-pause-host', { attrs: { 'data-ui-pause-host': '' } }],
]) {
  const box = node(opts);
  const el = node({ attrs: { role: 'img', 'aria-label': 'A camera' }, parent: box });
  assert.equal(pauseHost(el), box, `the disc stays in the ${kind} that wraps a role="img" scene`);
}

// 2. a bare stage element with no role: its own box (unchanged behaviour)
{
  const holder = node({});
  const el = node({ parent: holder });
  assert.equal(pauseHost(el), el, 'a scene with no box and no role keeps the disc on itself');
}

// 3. a bare stage element that is its own picture (objects/index.html scene slot): the disc moves to the slot
{
  const slot = node({ classes: ['slot'] });
  const host = node({ classes: ['host'], attrs: { role: 'img', 'aria-label': 'A camera on a turntable' }, parent: slot });
  assert.equal(pauseHost(host), slot, 'role="img" on the stage element moves the disc to its parent');
  assert.equal(pauseHost(host).closest('[role="img"]'), null, 'the chosen box is not inside the picture');
}

// 4. a panel that is itself role="img": the disc leaves the panel for its parent
{
  const article = node({ classes: ['card'] });
  const panel = node({ classes: ['panel'], attrs: { role: 'img', 'aria-label': 'A picture' }, parent: article });
  const el = node({ parent: panel });
  assert.equal(pauseHost(el), article, 'a role="img" panel is not used as the pause box');
}

// 5. an element that is both [data-ui-pause-host] and role="img" is still a picture: climb out
{
  const section = node({});
  const el = node({ attrs: { 'data-ui-pause-host': '', role: 'img' }, parent: section });
  assert.equal(pauseHost(el), section, 'a pause host marked role="img" climbs to its parent');
}

// 6. nested role="img" ancestors all the way out
{
  const outside = node({ classes: ['slot'] });
  const inner = node({ attrs: { role: 'img' }, parent: outside });
  const el = node({ attrs: { role: 'img' }, parent: inner });
  assert.equal(pauseHost(el), outside, 'nested role="img" ancestors are climbed out of');
}

// 7. the source keeps the helper wired into syncPause, and PAUSE_BOX still lists the four box kinds
assert.equal(PAUSE_BOX, '[data-ui-pause-host], .panel__screen, .panel, .frame', 'PAUSE_BOX keeps the four box selectors');
assert.match(src, /function syncPause\(\) \{\s*const box = pauseHost\(el\);/, 'syncPause resolves its box through pauseHost(el)');
assert.doesNotMatch(src, /const box = el\.closest\('\[data-ui-pause-host\]/, 'no other code path appends the disc to the raw box');

console.log('scene pause host: disc stays in the panel/frame and climbs out of every role="img" picture');

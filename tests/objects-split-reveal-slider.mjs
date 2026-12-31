#!/usr/bin/env node
// split-reveal's handle is a role="slider". It only wrote aria-valuenow inside place(st), which runs from
// the stage frame loop or a keyboard move, so before the first frame (offscreen, image still loading,
// WebGL fallback) the slider sat in the DOM without its required aria-valuenow and axe failed
// aria-required-attr on objects/split-reveal/demo.html. The handle now starts with the rest value.
//   node tests/objects-split-reveal-slider.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const src = fs.readFileSync(path.join(fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url)), 'objects', 'split-reveal', 'object.js'), 'utf8');

const roleAt = src.indexOf("handle.setAttribute('role', 'slider')");
const nowInit = src.indexOf("handle.setAttribute('aria-valuenow', String(Math.round(rest * 100)))");
const appendAt = src.indexOf('el.append(handle, ...chips)');
assert.ok(roleAt > -1, 'the handle is a slider');
assert.ok(nowInit > roleAt, 'aria-valuenow is set when the slider is created');
assert.ok(nowInit < appendAt, 'aria-valuenow is present before the slider enters the DOM');
assert.match(src, /handle\.setAttribute\('aria-valuemin', '0'\);/, 'aria-valuemin is set');
assert.match(src, /handle\.setAttribute\('aria-valuemax', '100'\);/, 'aria-valuemax is set');
assert.match(src, /handle\.setAttribute\('aria-valuenow', String\(Math\.round\(split \* 100\)\)\);/, 'place() keeps updating aria-valuenow as the split moves');
assert.match(src, /const rest = clamp\(params\.split \?\? meta\.split \?\? 0\.5, 0\.1, 0\.9\);/, 'the initial value is the same clamped rest position the stage uses');
// the keyboard handler still moves the slider and re-places it
assert.match(src, /split = clamp\(v, 0\.02, 0\.98\);\s*place\(s\);/, 'keyboard moves call place()');

console.log('split-reveal slider carries aria-valuenow from the start and keeps it updated');

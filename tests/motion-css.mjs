#!/usr/bin/env node
// node tests/motion-css.mjs: the kit's motion rules that a reading of the stylesheet can hold (no browser).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/taste-skill');
const css = fs.readFileSync(path.join(SKILL, 'assets/motion/motion.css'), 'utf8');
const rule = sel => { const i = css.indexOf(sel + ' {'); assert.ok(i >= 0, 'no rule for ' + sel); return css.slice(i, css.indexOf('}', i) + 1); };

// motion-fix item 15: a line mask clips only the block axis, so an italic or a swash is not cut mid-rise
// (overflow: clip on both axes cut the overhang of the last letter of every masked line)
{
  const r = rule('.m-split .m-w');
  assert.match(r, /overflow-x:\s*visible/, 'the line mask clips its italic overhang: ' + r);
  assert.match(r, /overflow-y:\s*clip/, 'the line mask no longer clips the rise: ' + r);
  assert.doesNotMatch(r, /[^-]overflow:\s*clip/, r);
  console.log('ok - a line mask clips the rise only, never an italic overhang');
}

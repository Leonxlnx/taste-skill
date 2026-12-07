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

// motion-fix item 12: the plan's colour-turn line names data-wipe="up" (a rising edge), so the kit draws it; and the
// turn's 900ms colour transition waits for the section's first state (m-turn-ready), so arming it at load starts none
{
  assert.match(css, /\[data-scroll="wipe"\]\[data-wipe="up"\]\s*\{\s*clip-path:\s*inset\(calc\(\(1 - var\(--m-p\)\) \* 100%\) 0 0 0\)/, 'no rising edge for data-wipe="up"');
  const lib = fs.readFileSync(path.join(SKILL, 'scripts/library.mjs'), 'utf8');
  assert.match(lib, /data-wipe="up" as a rising edge/, 'the colour-turn line no longer names the rising edge it is checked for');
  const at = css.indexOf('transition: background-color 900ms');
  assert.ok(at > 0);
  const head = css.slice(css.lastIndexOf('\n', css.lastIndexOf('{', at)), at);
  assert.match(head, /m-turn-ready/, 'the turn transitions while it is armed at load: ' + head);
  assert.doesNotMatch(head, /m-turn-on/, head);
  const js = fs.readFileSync(path.join(SKILL, 'assets/motion/motion.js'), 'utf8');
  assert.match(js, /classList\.add\('m-turn-ready'\)/, 'motion.js never marks the turn ready');
  console.log('ok - data-wipe="up" draws a rising edge; the colour turn eases only after its first state');
}

// motion-fix item 16: a hero demo's steps (layout.js, [data-ly-steps]) play once when they come on screen and only
// their last step arrives; they never empty the box (it emptied and refilled itself every few seconds, forever)
{
  const js = fs.readFileSync(path.join(SKILL, 'assets/layout/layout.js'), 'utf8');
  const fn = js.slice(js.indexOf('function steps(box)'), js.indexOf('/* ----', js.indexOf('function steps(box)')));
  assert.ok(fn.length > 100, 'no steps() in layout.js');
  assert.doesNotMatch(fn, /set\(0\)/, 'the steps empty their box again');
  assert.match(fn, /cycles:\s*1\b/, 'the steps loop forever');
  console.log('ok - a hero demo\'s steps play once, the last step only, and never empty their box');
}

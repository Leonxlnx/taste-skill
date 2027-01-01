#!/usr/bin/env node
// through-the-openings hides its headline lines with gsap autoAlpha: 0 before the opening lands. autoAlpha also sets
// visibility: hidden, so the h2 (named by the section's aria-labelledby) has no text in the accessibility tree and
// axe-core reports empty-heading on scenes/through-the-openings/demo.html. The lines animate with opacity instead:
// still invisible at rest, still readable. No browser.
//   node tests/tto-title-aria.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const assets = new URL('../skills/taste-skill/assets/scenes/through-the-openings/', import.meta.url);
const js = readFileSync(new URL('classic.js', assets), 'utf8');
const html = readFileSync(new URL('demo.html', assets), 'utf8');

// the title lines are set and tweened with opacity, never autoAlpha
const set = js.match(/gsap\.set\(lines,\s*\{[^}]*\}\)/);
const tween = js.match(/gsap\.to\(lines,\s*\{[^}]*\}/);
assert(set, 'classic.js sets the title lines before the timeline');
assert(tween, 'classic.js tweens the title lines in on arrival');
for (const [label, block] of [['set', set[0]], ['tween', tween[0]]]) {
  assert.match(block, /\bopacity:\s*[01]\b/, `the title lines ${label} uses opacity`);
  assert.doesNotMatch(block, /autoAlpha/, `the title lines ${label} does not use autoAlpha (it hides the heading text from the accessibility tree)`);
}
const block = js.slice(js.indexOf('if (lines.length) {', js.indexOf('gsap.context')), js.indexOf('if (line) lineTw', js.indexOf('gsap.context')));
assert.match(block, /gsap\.set\(lines, \{ yPercent: 110, opacity: 0 \}\);/, 'the title starts hidden with opacity only');
assert.doesNotMatch(block.replace(/\/\/[^\n]*/g, ''), /autoAlpha/, 'no title-line tween falls back to autoAlpha');

// the demo's heading carries real words and names its section
const id = html.match(/<h2[^>]*class="tto-title[^"]*"[^>]*id="([^"]+)"/);
assert(id, 'the demo has the tto-title heading');
const heading = html.slice(html.indexOf(`id="${id[1]}"`)).split('</h2>')[0];
assert((heading.match(/<span class="tto-title-line"><span>[^<]+<\/span><\/span>/g) || []).length >= 2, 'the heading holds its title-line spans with text');
assert(html.includes(`aria-labelledby="${id[1]}"`), 'the scene section is named by the title heading');

console.log('tto title heading checks passed');

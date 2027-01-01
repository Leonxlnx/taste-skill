#!/usr/bin/env node
// craft/pairs/pricing.html put the progress bar and seat dots as bare <div> siblings between <dt> and <dd> inside the
// plan stats <dl>, which is invalid definition-list content (axe definition-list, 2 nodes) — craft/index.html inlines
// the same pair. Each row is now a <dt> + <dd class="pr-val"> holding the bar/dots and the value; the dd is a grid
// with grid-template-columns: subgrid spanning the dl's bar and value columns, so the three-column grid
// (dt | bar | value) stays exactly where it was while the dd itself stays a real box in the accessibility tree
// (display: contents can drop the dd and its dt/dd pairing for some screen readers). No browser.
//   node tests/craft-pricing-dl.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CRAFT = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'craft');
const files = [path.join(CRAFT, 'index.html'), ...fs.readdirSync(path.join(CRAFT, 'pairs')).map((f) => path.join(CRAFT, 'pairs', f))];

let dls = 0;
for (const file of files) {
  const s = fs.readFileSync(file, 'utf8');
  for (const m of s.matchAll(/<dl>([\s\S]*?)<\/dl>/g)) {
    dls++;
    const inner = m[1];
    const dts = (inner.match(/<dt>/g) || []).length;
    const dds = (inner.match(/<dd[\s>]/g) || []).length;
    assert.doesNotMatch(inner, /<div\b/, `${path.relative(ROOT, file)}: <dl> has no bare div children`);
    assert.equal(dts, dds, `${path.relative(ROOT, file)}: each dt has its dd`);
    assert.equal(inner.replace(/<dt>[\s\S]*?<\/dd>/g, '').trim(), '', `${path.relative(ROOT, file)}: only dt/dd pairs in the dl`);
  }
}
assert.equal(dls, 12, '12 definition lists across the craft pages');

for (const file of [path.join(CRAFT, 'pairs', 'pricing.html'), path.join(CRAFT, 'index.html')]) {
  const s = fs.readFileSync(file, 'utf8');
  // both plans: three rows of dt + dd.pr-val (bar or seats, then the value)
  assert.equal((s.match(/<dt>(?:Plays|History|Seats)<\/dt><dd class="pr-val">/g) || []).length, 6, `${path.basename(file)}: 6 priced rows`);
  assert.equal((s.match(/<span class="pr-bar">/g) || []).length, 4, `${path.basename(file)}: four bars inside dd`);
  assert.equal((s.match(/<span class="pr-seats">/g) || []).length, 2, `${path.basename(file)}: two seat rows inside dd`);
  assert.match(s, /\[data-pair="pricing"\] \.pr-plan dd\.pr-val \{ display: grid; grid-template-columns: subgrid; grid-column: 2 \/ -1; align-items: center; \}/, 'the dd spans the bar and value tracks as its own grid box');
  assert.doesNotMatch(s, /dd\.pr-val \{ display: contents/, 'the dd is not display: contents (kept in the accessibility tree)');
  assert.match(s, /\[data-pair="pricing"\] \.pr-plan dl \{ margin: 18px 10px 0; display: grid; grid-template-columns: 92px 1fr auto;/, 'the three-column grid is unchanged');
}

console.log(`craft definition lists are well formed (${dls} lists)`);

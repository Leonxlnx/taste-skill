#!/usr/bin/env node
// icons/demo/obsidian.svg (and its inline copy in icons/demo.html) was exported with comma decimals in its
// eight radialGradient transforms: translate(0,7282, 0,9693), scale(1, 0,534), rotate(-104,5452)… The
// browser rejects each transform (four-number translate, three-number scale, two-number rotate) and logs
// eight SVG parse errors, leaving the icon's gradient fills unresolved. Every transform in the shipped SVGs
// and inline SVGs must keep a legal argument count. No browser.
//   node tests/icons-svg-transforms.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ASSETS = fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url));
const NUM = /[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g;
const LIMITS = { translate: [1, 2], scale: [1, 2], rotate: [1, 1], rotate3d: [0, 0], skewX: [1, 1], skewY: [1, 1], matrix: [6, 6] };

function badTransforms(html) {
  const bad = [];
  for (const m of html.matchAll(/\b(?:transform|gradientTransform|patternTransform)\s*=\s*"([^"]*)"/gi)) {
    const val = m[1];
    for (const fn of val.matchAll(/([a-zA-Z]+)\s*\(([^)]*)\)/g)) {
      const name = fn[1];
      if (!(name in LIMITS)) continue;
      const nums = fn[2].match(NUM) || [];
      let ok;
      if (name === 'rotate') ok = nums.length === 1 || nums.length === 3;
      else { const [lo, hi] = LIMITS[name]; ok = nums.length >= lo && nums.length <= hi; }
      if (!ok) bad.push(`${name}(${fn[2]})`);
    }
  }
  return bad;
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  return e.isDirectory() ? walk(p) : [p];
});

let svgs = 0;
for (const p of walk(ASSETS).filter((f) => f.endsWith('.svg'))) {
  svgs++;
  const bad = badTransforms(fs.readFileSync(p, 'utf8'));
  assert.deepEqual(bad, [], `${path.relative(ASSETS, p)} has an invalid transform: ${bad[0]}`);
}

let inline = 0;
for (const p of walk(ASSETS).filter((f) => f.endsWith('.html'))) {
  const s = fs.readFileSync(p, 'utf8');
  if (!/\b(?:transform|gradientTransform|patternTransform)\s*=/i.test(s)) continue;
  for (const m of s.matchAll(/<svg\b[\s\S]*?<\/svg>/g)) {
    inline++;
    const bad = badTransforms(m[0]);
    assert.deepEqual(bad, [], `${path.relative(ASSETS, p)} inline svg has an invalid transform: ${bad[0]}`);
  }
}
assert(svgs > 500, `checked every shipped svg (${svgs})`);
assert(inline > 50, `checked inline svgs (${inline})`);

const obsidian = fs.readFileSync(path.join(ASSETS, 'icons/demo/obsidian.svg'), 'utf8');
const grads = [...obsidian.matchAll(/<radialGradient\b[^>]*gradientTransform="([^"]*)"/g)].map((m) => m[1]);
assert.equal(grads.length, 8, 'obsidian.svg keeps its eight radial gradients');
assert.deepEqual(grads, [
  'translate(0.7282, 0.9693), scale(1, 0.534), rotate(-104.5452), translate(-0.7282, -0.9693)',
  'translate(0.5292, 0.9063), scale(1, 0.5013), rotate(-82.4659), translate(-0.5292, -0.9063)',
  'translate(0.3117, 0.9714), scale(1, 0.5782), rotate(-77.6806), translate(-0.3117, -0.9714)',
  'translate(0.7181, 0.9999), scale(0.8704, 1), rotate(-120.7097), translate(-0.7181, -0.9999)',
  'translate(1.1701, 0.3477), scale(1, 0.1938), rotate(102.0372), translate(-1.1701, -0.3477)',
  'translate(-0.0943, 0.0871), scale(1, 0.8196), rotate(45.3951), translate(0.0943, -0.0871)',
  'translate(1.039, -0.2217), scale(1, 0.2302), rotate(80.3803), translate(-1.039, 0.2217)',
  'translate(0.9935, 0.8919), scale(0.5317, 1), rotate(-152.3144), translate(-0.9935, -0.8919)',
], 'each obsidian gradient uses dot decimals and legal argument counts');

const demo = fs.readFileSync(path.join(ASSETS, 'icons/demo.html'), 'utf8');
const inlineObsidian = demo.match(/<svg[^>]*aria-label="Obsidian"[\s\S]*?<\/svg>/);
assert(inlineObsidian, 'demo.html inlines the Obsidian icon');
assert.equal((inlineObsidian[0].match(/gradientTransform="/g) || []).length, 8, 'the inline copy keeps its eight transforms');
assert.doesNotMatch(inlineObsidian[0], /gradientTransform="[^"]*\d,\d/, 'no comma decimals remain in the inline obsidian transforms');
assert.doesNotMatch(obsidian, /gradientTransform="[^"]*\d,\d/, 'no comma decimals remain in obsidian.svg');

console.log(`svg transforms: ${svgs} files and ${inline} inline svgs have legal argument counts; obsidian gradients fixed`);

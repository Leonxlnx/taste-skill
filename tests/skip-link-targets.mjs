#!/usr/bin/env node
// Every skip link (<a class="skip" href="#...">) must point at an id on its own page, or the first Tab stop does
// nothing. exemplars/okan/credits.html linked to #work, which only exists on the studio's index page (axe skip-link).
// No browser.
//   node tests/skip-link-targets.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'taste-skill');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  if (e.isDirectory()) return e.name === 'node_modules' || e.name === '.taste-skill' ? [] : walk(p);
  return e.name.endsWith('.html') ? [p] : [];
});

let links = 0;
const bad = [];
for (const file of walk(path.join(ROOT, 'assets'))) {
  const s = fs.readFileSync(file, 'utf8');
  for (const m of s.matchAll(/<a\b[^>]*\bclass="[^"]*\bskip\b[^"]*"[^>]*>/gi)) {
    const href = /href="#([^"]+)"/.exec(m[0]);
    links++;
    if (!href || !s.includes(`id="${href[1]}"`)) bad.push(`${path.relative(ROOT, file)}: ${m[0].slice(0, 90)}`);
  }
}
assert.equal(bad.length, 0, 'skip links with no target on their page:\n' + bad.join('\n'));
assert(links > 0, 'skip links were found in the assets');

// the okan credits page skips into its own main landmark
const okan = fs.readFileSync(path.join(ROOT, 'assets', 'exemplars', 'okan', 'credits.html'), 'utf8');
assert.match(okan, /<a class="skip" href="#main">Skip to content<\/a>\s*<main id="main">/);

console.log(`skip-link targets passed (${links} links)`);

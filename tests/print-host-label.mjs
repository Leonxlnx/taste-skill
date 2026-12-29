// 3D print hosts are empty divs: aria-label on them is prohibited by ARIA 1.2 (#316).
// A page names the object with data-print-label; print3d moves that name onto the real
// .print3d__hit button/picture and never writes aria-label back onto the bare div.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  return e.isDirectory() ? walk(p) : [p];
});

const core = read('skills/taste-skill/assets/objects/_print-core/print3d.js');
assert.match(core, /const customLabel = el\.getAttribute\('data-print-label'\);/, 'print3d reads data-print-label');
assert.match(core, /const legacyLabel = el\.getAttribute\('aria-label'\);/, 'print3d still accepts a legacy aria-label');
assert.match(core, /const label = customLabel \|\| legacyLabel \|\| def\.label \|\| def\.name;/, 'data-print-label wins, then legacy aria-label, then the object meta');
assert.match(core, /el\.removeAttribute\('data-print-label'\);\s*el\.removeAttribute\('aria-label'\);/, 'mount clears both host attributes');
const destroy = core.slice(core.indexOf('destroy() {'));
assert(!/\bel\.setAttribute\(\s*['"]aria-label['"]/.test(destroy), 'destroy never writes a prohibited aria-label back onto the bare div');
assert.match(destroy, /if \(restoreLabel\) el\.setAttribute\('data-print-label', restoreLabel\);/, 'destroy restores the custom or migrated legacy label as a data attribute');

assert.match(read('skills/taste-skill/assets/objects/_print-core/auto.js'), /data-print-label/, 'auto.js documents data-print-label');
assert.match(read('skills/taste-skill/assets/objects/_print-core/README.md'), /data-print-label/, 'the print README documents data-print-label');
assert.match(read('skills/taste-skill/assets/scenes/object-through-giant-type/scene.js'), /data-print-label/, 'the scene template names its host with data-print-label');
const scan = read('skills/taste-skill/scripts/consistency.mjs');
assert(scan.includes('[data-print-label]') && scan.includes("e.getAttribute('data-print-label')"), 'consistency picLabels reads data-print-label');

const bad = [];
for (const f of [...walk('skills'), ...walk('examples')]) {
  if (!/\.html$/i.test(f)) continue;
  const src = read(f);
  for (const m of src.matchAll(/<div\b([^>]*)>/gi)) {
    const attrs = m[1];
    if (/\b(?:data-print|ott__host)\b/.test(attrs) && /\baria-label\s*=/.test(attrs)) bad.push(f + ': ' + m[0].slice(0, 140));
  }
}
assert.deepEqual(bad, [], 'no checked-in 3D print host uses aria-label:\n' + bad.join('\n'));
console.log('3D print hosts name their objects without a prohibited aria-label');

#!/usr/bin/env node
// A [data-slot] host on objects/index.html must not carry aria-label on a bare div (#336).
// aria-label is prohibited on the generic role, so axe-core fails aria-prohibited-attr for every
// labelled slot. The name belongs in data-slot-label and is copied to the object's own host when it
// mounts (the scene marks it role="img", the print core moves it onto its button).
//   node tests/objects-slot-label.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'skills', 'taste-skill', 'assets');
const pagePath = path.join(assets, 'objects', 'index.html');
const src = fs.readFileSync(pagePath, 'utf8');

let failed = false;
const check = (ok, msg) => { if (!ok) { failed = true; console.error('FAIL: ' + msg); } };

const slotTags = [...src.matchAll(/<div\b[^>]*\bdata-slot=[^>]*>/g)].map((m) => m[0]);
check(slotTags.length > 0, 'no [data-slot] hosts found on objects/index.html');
const labelled = slotTags.filter((t) => /\baria-label\s*=/.test(t));
check(labelled.length === 0, `objects/index.html: ${labelled.length} bare [data-slot] div(s) still carry aria-label (use data-slot-label)`);

const named = slotTags.filter((t) => /\bdata-slot-label\s*=/.test(t));
check(named.length >= 3, `objects/index.html: expected at least 3 labelled slots, found ${named.length}`);
for (const t of named) {
  const m = t.match(/\bdata-slot-label="([^"]+)"/);
  check(!!m && m[1].trim().length > 0, 'data-slot-label must have a non-empty value');
}

// mount() reads data-slot-label first and keeps a legacy aria-label as fallback
check(/const label = el\.dataset\.slotLabel \|\| el\.getAttribute\('aria-label'\);/.test(src),
  'mount() must read el.dataset.slotLabel with the legacy aria-label as fallback');
check(/if \(label\) host\.setAttribute\('aria-label', label\);/.test(src),
  'mount() must pass the slot label to the mounted host');

// no checked-in page may label a bare [data-slot] element with aria-label
const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.html?$/i.test(e.name)) out.push(p);
  }
  return out;
};
for (const file of walk(assets)) {
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/<div\b[^>]*\bdata-slot=[^>]*>/g)) {
    if (/\baria-label\s*=/.test(m[0])) {
      check(false, `${path.relative(root, file)}: a [data-slot] div carries aria-label`);
    }
  }
}

if (failed) process.exit(1);
console.log(`objects slot labels: ${named.length} labelled slots, none on a bare div`);

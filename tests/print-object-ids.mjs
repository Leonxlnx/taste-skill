#!/usr/bin/env node
// Every [data-print] host in the checked-in pages must name an object that exists under assets/objects/.
// The lab page ui/_lab/object-card.html once pointed its second card at print-phone, which was removed
// long ago, so the card rendered an empty panel with no error. Each host's id has to resolve to a
// folder with object.js and meta.json, and the lab's two hosts must be two different objects.
//   node tests/print-object-ids.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'skills', 'taste-skill', 'assets');
const objects = path.join(assets, 'objects');

let failed = false;
const check = (ok, msg) => { if (!ok) { failed = true; console.error('FAIL: ' + msg); } };

const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(html|js|mjs)$/i.test(e.name)) out.push(p);
  }
  return out;
};

const hosts = [];
for (const file of walk(assets)) {
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(/data-print\s*=\s*["']([^"']+)["']/g)) {
    // the gallery builds its hosts from a template literal at runtime; those ids are checked by the objects index
    if (m[1].includes('${')) continue;
    hosts.push({ file: path.relative(root, file), id: m[1] });
  }
}
check(hosts.length > 0, 'no [data-print] hosts found under assets/');

const seen = new Set();
for (const h of hosts) {
  check(/^print-[a-z]+$/.test(h.id), `${h.file}: data-print="${h.id}" does not look like a print object id`);
  if (seen.has(h.file + '|' + h.id)) continue;
  seen.add(h.file + '|' + h.id);
  const dir = path.join(objects, h.id);
  check(fs.existsSync(path.join(dir, 'object.js')), `${h.file}: data-print="${h.id}" has no objects/${h.id}/object.js`);
  check(fs.existsSync(path.join(dir, 'meta.json')), `${h.file}: data-print="${h.id}" has no objects/${h.id}/meta.json`);
  if (fs.existsSync(path.join(dir, 'meta.json'))) {
    const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
    check(meta.id === h.id, `${h.file}: objects/${h.id}/meta.json declares id "${meta.id}"`);
  }
}

const lab = path.join(assets, 'ui', '_lab', 'object-card.html');
const labSrc = fs.readFileSync(lab, 'utf8');
const labIds = [...labSrc.matchAll(/data-print\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]);
check(labIds.length === 2, `ui/_lab/object-card.html: expected 2 [data-print] hosts, found ${labIds.length}`);
check(new Set(labIds).size === labIds.length, `ui/_lab/object-card.html: both cards use the same object (${labIds.join(', ')})`);

if (failed) process.exit(1);
console.log(`print object ids: ${hosts.length} hosts, ${new Set(hosts.map((h) => h.id)).size} objects, all resolve`);

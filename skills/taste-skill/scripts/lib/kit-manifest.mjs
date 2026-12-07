// The kit's finished sections as one list: assets/sections/manifest.json and every manifest-<builder>.json beside it (a
// JSON array of entries of the same shape, written by a section builder before the fold-in). manifest.json comes first,
// then the fragments in name order; an id already listed is skipped, so folding a fragment into manifest.json changes
// nothing. library.mjs, start.mjs, lib/pattern-check.mjs, lib/scene-stage.mjs, blocks-index.mjs and the tests read it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SKILL_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const list = j => Array.isArray(j) ? j : Array.isArray(j?.sections) ? j.sections : [];
export function kitManifestFiles(skill = SKILL_DIR) {
  const dir = path.join(skill, 'assets', 'sections');
  let names = [];
  try { names = fs.readdirSync(dir).filter(f => /^manifest-[\w.-]+\.json$/i.test(f)).sort(); } catch { /* no folder */ }
  return [path.join(dir, 'manifest.json'), ...names.map(f => path.join(dir, f))];
}
export function kitManifest(skill = SKILL_DIR) {
  const out = [], seen = new Set();
  for (const file of kitManifestFiles(skill)) {
    let entries = [];
    try { entries = list(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch { /* a missing or broken fragment adds nothing */ }
    for (const e of entries) if (e && typeof e.id === 'string' && !seen.has(e.id)) { seen.add(e.id); out.push(e); }
  }
  return out;
}

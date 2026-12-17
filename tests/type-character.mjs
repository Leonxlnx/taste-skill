#!/usr/bin/env node
// type-character: every page is set in sans unless the client asks for a serif (start.mjs --serif): no serif or
// slab face is dealt by default, on software, tech, product, service or place pages; with --serif the first pairing
// is a serif. The mono stays for code, and the plan prints the minimum sizes. (9 Dec, the owner on round 20: "why is
// everything serif ... serif is not used that often"; fix-38 item 6 had dealt a display face with character, a
// serif among them, first on every software page and on 70% of the others.)
//   TASTE_SKILL_TMP=<dir> node tests/type-character.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const start = path.join(skill, 'scripts', 'start.mjs');
const types = JSON.parse(fs.readFileSync(path.join(skill, 'library', 'type.json'), 'utf8'));
const SERIF = ['serif', 'slab'];
const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmp, { recursive: true });
assert(types.filter((t) => t.place && !SERIF.includes(t.class)).length >= 10, 'ten sans faces fit a place page');
const seen = new Set();
const plan = (page, seed, brief, extra = []) => {
  const dir = fs.mkdtempSync(path.join(tmp, 'type-character-'));
  const out = execFileSync(process.execPath, [start, 'plan', '--page', page, '--brief', brief, '--sections', '7', '--seed', seed, '--no-record', '--no-recent', ...extra], { cwd: dir, encoding: 'utf8', timeout: 180000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
  const p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8'));
  fs.rmSync(dir, { recursive: true, force: true });
  return { out, p, t: types.find((x) => x.id === p.type) };
};
const cases = [
  ['software', '2cd7', 'Website for Tracewell, a trace viewer for distributed systems. Developers should see a slow request and fix it.'],
  ['software', 'tc3', 'Website for Ledgerly, invoicing for freelancers.'],
  ['tech', 'tc4', 'Website for Relay, an API gateway for small teams.'],
  ['place', 'tc5', 'Website for Osteria Lume, a wine bar and pasta kitchen in Leipzig. Guests should book a table.', ['--trade', 'restaurant']],
  ['place', 'tc6', 'Website for Chasa Lunga, a hotel with 16 rooms in an 1890s post house. Guests should book direct.', ['--trade', 'hotel']],
  ['product', 'tc7', 'Website for Halde, handmade stoneware from Lisbon. Customers should buy from the collection.'],
  ['service', 'tc8', 'Website for Atelier Feld, an architecture studio in Vienna. Councils should get in touch.'],
];
for (const [page, seed, brief, extra] of cases) {
  const { out, p, t } = plan(page, seed, brief, extra);
  assert(t && !SERIF.includes(t.class), page + ' ' + seed + ': a sans pairing by default, not ' + p.type + ' (' + t?.class + ')');
  assert(!/mono/i.test(p.typeUse) || /code only/.test(p.typeUse), page + ': the mono is for code only: ' + p.typeUse);
  assert(/sizes at 1440: body and leads 17px or more.*13px or more/.test(out), page + ': the plan prints the minimum sizes');
  seen.add(p.type);
  console.log('ok - ' + page + ' ' + seed + ': ' + p.type + ' (' + t.class + ')');
}
{
  const { p, t } = plan('place', 'tc9', 'Website for Osteria Lume, a wine bar in Leipzig. Our logo is set in a classic serif.', ['--trade', 'restaurant', '--serif']);
  assert(t && t.class === 'serif', 'with --serif the first pairing is a serif, not ' + p.type + ' (' + t?.class + ')');
  console.log('ok - --serif: ' + p.type);
}
console.log('type-character: all passed (' + [...seen].join(', ') + ')');

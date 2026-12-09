#!/usr/bin/env node
// type-character: a software or tech page's first pairing has a display face with character (wide, condensed, slab
// or serif display), the mono stays for code, and the plan prints the minimum sizes (fix-38 item 6; r17 and r18
// Tracewell: IBM Plex and Funnel, neutral grotesks; labels and body too small on every r18 page).
//   TASTE_SKILL_TMP=<dir> node tests/type-character.mjs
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
const CHARACTER = ['serif', 'slab', 'wide', 'condensed'];
const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmp, { recursive: true });
assert(types.filter((t) => CHARACTER.includes(t.class) && (t.kinds || {}).software > 0 && !t.expressive).length >= 3, 'three faces with character fit software');
const seen = new Set();
for (const [page, seed, brief] of [['software', '2cd7', 'Website for Tracewell, a trace viewer for distributed systems. Developers should see a slow request and fix it.'], ['software', '1010', 'Website for Tracewell, a trace viewer for distributed systems.'], ['software', 'tc3', 'Website for Ledgerly, invoicing for freelancers.'], ['tech', 'tc4', 'Website for Relay, an API gateway for small teams.']]) {
  const dir = fs.mkdtempSync(path.join(tmp, 'type-character-'));
  const out = execFileSync(process.execPath, [start, 'plan', '--page', page, '--brief', brief, '--sections', '7', '--seed', seed, '--no-record', '--no-recent'], { cwd: dir, encoding: 'utf8', timeout: 180000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
  const p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8'));
  fs.rmSync(dir, { recursive: true, force: true });
  const t = types.find((x) => x.id === p.type);
  assert(t && CHARACTER.includes(t.class), page + ' ' + seed + ': a display face with character, not ' + p.type + ' (' + t?.class + ')');
  assert(!/mono/i.test(p.typeUse) || /code only/.test(p.typeUse), page + ': the mono is for code only: ' + p.typeUse);
  assert(/sizes at 1440: body and leads 17px or more.*13px or more/.test(out), page + ': the plan prints the minimum sizes');
  seen.add(p.type);
  console.log('ok - ' + page + ' ' + seed + ': ' + p.type + ' (' + t.class + ')');
}
console.log('type-character: all passed (' + [...seen].join(', ') + ')');

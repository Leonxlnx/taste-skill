#!/usr/bin/env node
// plan-flags: the picture idea's cues read the trade's sense (r15 Kalkwand: "new routes every week" and "day pass" dealt
// a terrain flyover to a bouldering hall), --trade gym is a gym, and a plan flag changes only its own line (--architecture
// and --picture keep the rest of the deal, like --story). fix-32a U and V.
//   TASTE_SKILL_TMP=<dir> node tests/plan-flags.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const pi = await import(pathToFileURL(path.join(skill, 'scripts', 'picture-idea.mjs')).href);
const ok = (m) => console.log('ok - ' + m);
const env = { ...process.env, TASTE_SKILL_RECENT: 'off' };
const start = (dir, args) => execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), ...args], { cwd: dir, encoding: 'utf8', timeout: 240000, env });

// U: cues by sense
const kalkwand = 'Website for Kalkwand, a bouldering hall in Bremen-Neustadt. 1,200 square metres of walls, new routes every week, a kids area, courses for beginners, and a small cafe with a terrace. Day pass 14 euros, 10-visit card 120, monthly membership 59. Open daily 10 to 23. People should see the walls, know the prices and opening hours, and book a beginner course.';
const ids = (o) => pi.pictureCandidates(o).map((c) => c.id);
for (const has of ['photo', '']) {
  const got = ids({ page: 'place', brief: kalkwand, has });
  assert(!got.includes('three terrain-flyover') && !got.includes('drawn scene valley'), 'a bouldering hall gets no terrain flyover or drawn valley (has ' + (has || 'nothing') + '): ' + got);
}
// (fix-39 deal item 1: the flyover is never the hero of a place or a trip; it fits as the arrival or route scene)
for (const [page, brief] of [['place', 'a mountain hut on the trail above the valley, rooms and breakfast'], ['service', 'guided hiking tours across the alps, six stages from hut to hut']]) {
  assert(!ids({ page, brief }).includes('three terrain-flyover') && ids({ page, brief }).includes('photo'), 'a place or a trip opens on a photograph, the flyover never the hero: ' + brief + ': ' + ids({ page, brief }));
  assert(pi.terrainFits({ page, brief }), 'the flyover still fits as the route scene: ' + brief);
}
assert(!pi.terrainFits({ page: 'place', brief: kalkwand }), 'a bouldering hall\'s routes fit no flyover');
assert(!ids({ page: 'place', brief: 'a ski rental shop, season pass and day pass sold here' }).includes('three terrain-flyover'), 'a pass sold over the counter is no mountain pass');
ok('cues by sense: a bouldering hall\'s routes and day pass deal no terrain or valley; a trail or a hiking tour still does');

const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmp, { recursive: true });
const base = fs.mkdtempSync(path.join(tmp, 'plan-flags-'));
try {
  // --trade gym is its own trade
  const deal = start(base, ['deal', '--page', 'place', '--trade', 'gym', '--no-record']);
  assert.match(deal, /PALETTES for a gym or climbing hall/, '--trade gym deals for a gym, not wellness');
  ok('--trade gym names a gym or climbing hall');

  // V: a flag changes only its own line
  const dir = fs.mkdtempSync(path.join(base, 'v-'));
  const args = ['plan', '--page', 'place', '--trade', 'gym', '--has', 'photo,pictures:7', '--carry', 'photos,figures,list', '--sections', '7', '--brief', kalkwand, '--seed', 'flag-keep-1', '--no-record', '--no-recent'];
  start(dir, args);
  const first = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8'));
  const out = start(dir, [...args, '--architecture', 'classic-stack']);
  const second = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8'));
  assert.match(out, /it is kept and printed again/, '--architecture keeps the deal');
  for (const k of ['palette', 'type', 'hero', 'nav', 'footer', 'close', 'seed', 'story']) assert.deepEqual(second[k], first[k], '--architecture changed ' + k);
  assert.equal(second.architecture, 'classic-stack', 'the flag took its own line');
  assert.deepEqual(second.picture, first.picture, '--architecture changed the picture idea');
  const again = start(dir, [...args, '--architecture', 'classic-stack']);
  assert.match(again, /^  architecture classic-stack/m, 'the kept plan prints the architecture the flag chose');
  ok('--architecture classic-stack keeps the palette, type, hero, nav, footer, close, story and picture idea (' + first.hero + ', ' + first.picture.id + ') and takes its own line');
} finally { fs.rmSync(base, { recursive: true, force: true }); }
console.log('plan-flags: all checks passed');

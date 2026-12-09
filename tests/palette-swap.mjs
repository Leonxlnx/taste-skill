#!/usr/bin/env node
// palette-swap: start.mjs swap-palette rewrites plan.json palette and colour.hex (the grounds keep their tokens), records
// the swap in history.json and prints the new tokens; css then accepts the swapped palette with the plan's materials,
// and the palette the gate reads from plan.json is the new one (fix-38 item 3; r18 Halde: the builder wanted the next
// palette, the gate failed any other).
//   TASTE_SKILL_TMP=<dir> node tests/palette-swap.mjs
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
const palettes = JSON.parse(fs.readFileSync(path.join(skill, 'library', 'palettes.json'), 'utf8'));
const ok = (m) => console.log('ok - ' + m);
const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmp, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmp, 'palette-swap-'));
const run = (args) => execFileSync(process.execPath, [start, ...args], { cwd: dir, encoding: 'utf8', timeout: 120000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', f), 'utf8'));
try {
  run(['plan', '--page', 'product', '--trade', 'studio', '--brief', 'Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups thrown on the wheel and glazed in four colours.', '--sections', '6', '--seed', 'swap1', '--no-record', '--no-recent']);
  const before = read('plan.json');
  const first = palettes.find((p) => p.id === before.palette);
  assert(first && first.fits.includes('handmade'), 'the plan deals a handmade palette: ' + before.palette);

  // no id: the next palette that fits the same kind, trade and colour idea
  const out = run(['swap-palette', '--why', 'the client logo is red']);
  const after = read('plan.json'), h = read('history.json');
  assert.notEqual(after.palette, before.palette, 'the palette changed');
  const to = palettes.find((p) => p.id === after.palette);
  assert(to.fits.includes('handmade'), after.palette + ' fits handmade goods');
  assert.deepEqual(after.colour.grounds, before.colour.grounds, 'the grounds keep their tokens');
  assert.equal(after.colour.id, before.colour.id, 'the colour idea is kept');
  assert.equal(after.colour.hex['--p-accent'].toLowerCase(), to.accent.toLowerCase(), 'colour.hex carries the new accent');
  assert.notDeepEqual(after.colour.hex, before.colour.hex, 'colour.hex changed');
  for (const k of ['hero', 'type', 'scenes', 'big', 'seed']) assert.deepEqual(after[k], before[k], k + ' is kept');
  assert.deepEqual(h.paletteSwaps.map((s) => [s.from, s.to, s.why]), [[before.palette, after.palette, 'the client logo is red']], 'history.json records the swap');
  assert.equal(h.palettes.at(-1), after.palette, 'history.json palettes ends with the new one');
  assert.match(out, new RegExp('SWAPPED palette ' + before.palette + ' -> ' + after.palette));
  assert.match(out, /accent #[0-9a-f]{6} accent-ink #[0-9a-f]{6}/, 'the new tokens are printed');
  ok('swap-palette ' + before.palette + ' -> ' + after.palette + ': plan.json palette and colour.hex rewritten, grounds and the rest kept, history.json records it');

  // css takes the swapped palette as the plan's (the plan's materials come with it, as for the dealt one)
  const css = run(['css', '--page', 'product', '--palette', after.palette, '--type', after.type]);
  assert.match(css, new RegExp('--p-accent:\\s*' + to.accent, 'i'), 'css prints the new accent');
  if (typeof after.hero === 'string' && /heroes-/.test(run(['css', '--page', 'product', '--palette', before.palette, '--type', after.type]) + css)) {
    assert.match(css, /heroes-/, 'the plan\'s hero stylesheet travels with the swapped palette');
  }
  ok('css --palette ' + after.palette + ' prints its tokens with the plan\'s materials');

  // the gate's palette check reads plan.json: it compares the page's colours with the swapped palette now
  const gateSrc = fs.readFileSync(path.join(skill, 'scripts', 'gate.mjs'), 'utf8');
  assert.match(gateSrc, /machine\.palette && library\('palettes'\)\.find\(p => p\.id === machine\.palette\)/, 'the gate reads the palette id from plan.json');
  ok('the gate compares the page with plan.json\'s palette, so the swapped palette passes');

  // a second swap without an id never goes back to the one swapped away; a named id is taken with a note when it does not fit
  run(['swap-palette']);
  const third = read('plan.json').palette;
  assert(![before.palette, after.palette].includes(third), 'the second swap takes a third palette: ' + third);
  const named = run(['swap-palette', 'cool-grey-cobalt']);
  assert.equal(read('plan.json').palette, 'cool-grey-cobalt');
  assert.match(named, /note: cool-grey-cobalt does not fit handmade/, 'a named palette outside the family is taken with a note');
  assert.equal(read('history.json').paletteSwaps.length, 3);
  ok('a second swap takes a third palette (' + third + '); a named one outside the family is taken with a note');

  // no plan: a clear error
  const empty = fs.mkdtempSync(path.join(tmp, 'palette-swap-none-'));
  let err = '';
  try { execFileSync(process.execPath, [start, 'swap-palette'], { cwd: empty, encoding: 'utf8', stdio: 'pipe' }); } catch (e) { err = String(e.stderr); }
  fs.rmSync(empty, { recursive: true, force: true });
  assert.match(err, /swap-palette needs a plan/);
  ok('without a plan it says so');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
console.log('palette-swap: all checks passed');

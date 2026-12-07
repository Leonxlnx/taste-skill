#!/usr/bin/env node
// node tests/perf-lazy.mjs: perf.mjs's "below-fold images not lazy" (scripts/lib/perf-lazy.mjs) and its one rule with
// references/photos.md. fix-24: r13 halde's dealt scene (scatter-and-lock) cut its lazy poster into 12 cells that reuse
// the file and FAILed perf; photos.md told a builder to drop lazy in panels while perf FAILed an eager picture there.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { notLazyBelow } from '../skills/taste-skill/scripts/lib/perf-lazy.mjs';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/taste-skill');
const vh = 900;
const img = (src, top, lazy) => ({ src, top, lazy });
{
  // a scene's poster (lazy in the source) and its twelve cells (no loading attribute, the same file): nothing counts
  const cells = Array.from({ length: 12 }, () => img('photo-f62213759-920x1150.webp', 3200, false));
  assert.deepEqual(notLazyBelow([img('hero.webp', 0, false), img('photo-f62213759-920x1150.webp', 3200, true), ...cells], vh), []);
  // a cell still waiting for its file fetches nothing
  assert.deepEqual(notLazyBelow([img('', 3200, false)], vh), []);
  console.log('ok - copies of one file count once, at the first <img> that shows it; an <img> with no file counts never');
}
{
  // an eager picture under the first screen counts, in a sideways row or a panel alike; one shown twice counts once
  const row = [img('a.webp', 2400, false), img('b.webp', 2400, false), img('a.webp', 2600, false)];
  assert.deepEqual(notLazyBelow(row, vh).map((i) => i.src), ['a.webp', 'b.webp']);
  // the first screen is never counted, lazy or not
  assert.deepEqual(notLazyBelow([img('hero.webp', 120, false), img('c.webp', 950, false)], vh), []);
  console.log('ok - an eager picture under the first screen still counts, in a row or a panel');
}
{
  // the one rule in words: photos.md keeps lazy in panels and sideways rows, as perf.mjs counts them
  const photos = fs.readFileSync(path.join(SKILL, 'references/photos.md'), 'utf8');
  assert.doesNotMatch(photos, /drops `loading="lazy"`/, 'photos.md tells a builder to drop lazy loading again');
  assert.match(photos, /sideways, keeps `loading="lazy"`/, 'photos.md no longer names the sideways row');
  const perf = fs.readFileSync(path.join(SKILL, 'scripts/perf.mjs'), 'utf8');
  assert.match(perf, /notLazyBelow\(tags, m\.vh\)/, 'perf.mjs no longer counts through lib/perf-lazy.mjs');
  console.log('ok - photos.md and perf.mjs hold one lazy rule');
}

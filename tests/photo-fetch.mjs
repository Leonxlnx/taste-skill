#!/usr/bin/env node
// photos.mjs fetch must not make a site folder look fetched when it saved nothing (#228). A fetch whose ids are
// all bad used to create assets/img/, write an empty credits.json and print the "wrote to" banner before the
// not-saved list, so a later credits --out read the empty file instead of saying "fetch first". This check runs
// the CLI in scratch folders with library frames copied from the kit (no network, no Chrome) and asserts both
// sides: a nothing-saved fetch leaves no folder, credits.json or banner, and a real fetch still writes all of them.
//   node tests/photo-fetch.mjs
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = join(ROOT, 'skills/taste-skill/scripts/photos.mjs');
const PHOTO_DIR = join(ROOT, 'skills/taste-skill/assets/photos');
// library frames with their files on disk: no download, so the check works offline on any machine
const photos = JSON.parse(readFileSync(join(PHOTO_DIR, 'photos.json'), 'utf8'));
const list = Array.isArray(photos) ? photos : (photos.photos || Object.values(photos)[0]);
const frame = list.find((p) => p.files && p.files.length && p.files.every((f) => existsSync(join(PHOTO_DIR, f.file))));
if (!frame) { console.error('photo-fetch: no library frame with files on disk; cannot check fetch'); process.exit(2); }

const bad = [], scratch = [];
const check = (name, ok) => { if (!ok) bad.push(name); };
const fresh = () => { const d = mkdtempSync(join(tmpdir(), 'ts-photo-fetch-')); scratch.push(d); return d; };
const fetch = (out, ids, extra = []) => {
  const r = spawnSync(process.execPath, [SCRIPT, 'fetch', ...ids, '--out', out, ...extra], { encoding: 'utf8' });
  return { status: r.status, text: (r.stdout || '') + (r.stderr || '') };
};
const files = (dir) => existsSync(dir) ? readdirSync(dir) : [];
const creditsOf = (dir) => JSON.parse(readFileSync(join(dir, 'credits.json'), 'utf8'));

// 1. every id bad: no folder, no credits.json, no success banner -- only the failures, exit 1
{
  const out = fresh(), r = fetch(out, ['zzz', 'qqq']);
  check('all-bad: exit 1', r.status === 1);
  check('all-bad: no assets/img', !existsSync(join(out, 'assets/img')));
  check('all-bad: no credits.json', !existsSync(join(out, 'assets/img/credits.json')));
  check('all-bad: no wrote-to banner', !r.text.includes('wrote to'));
  check('all-bad: no saved line', !/^saved /m.test(r.text));
  check('all-bad: no img tags', !r.text.includes('<img'));
  check('all-bad: both ids named', r.text.includes('zzz: not in the library') && r.text.includes('qqq: not in the library'));
}

// 2. a library frame: the normal path still copies the file, writes credits, prints the banner and tags, exit 0
{
  const out = fresh(), r = fetch(out, [frame.id]);
  const dir = join(out, 'assets/img');
  check('saved: exit 0', r.status === 0);
  check('saved: wrote-to banner', r.text.includes('wrote to'));
  check('saved: a saved line', /^saved /m.test(r.text));
  check('saved: img tag', r.text.includes('<img'));
  check('saved: file copied', files(dir).some((f) => f.startsWith('photo-' + frame.id + '-')));
  check('saved: credits.json names the frame', existsSync(join(dir, 'credits.json')) && creditsOf(dir).photos.some((p) => p.id === frame.id));
}

// 3. some ids good, some bad: files and banner for the good one, the bad one listed, exit 1
{
  const out = fresh(), r = fetch(out, [frame.id, 'zzz']);
  const dir = join(out, 'assets/img');
  check('mixed: exit 1', r.status === 1);
  check('mixed: wrote-to banner', r.text.includes('wrote to'));
  check('mixed: bad id listed', r.text.includes('zzz: not in the library'));
  check('mixed: file copied', files(dir).some((f) => f.startsWith('photo-' + frame.id + '-')));
  check('mixed: credits.json names the good frame', existsSync(join(dir, 'credits.json')) && creditsOf(dir).photos.some((p) => p.id === frame.id));
}

// 4. all-bad re-run on a folder that already holds photographs: leave the existing credits.json byte-identical
{
  const out = fresh();
  fetch(out, [frame.id]);
  const dir = join(out, 'assets/img'), before = readFileSync(join(dir, 'credits.json'), 'utf8');
  const r = fetch(out, ['zzz']);
  check('rerun: exit 1', r.status === 1);
  check('rerun: credits.json untouched', readFileSync(join(dir, 'credits.json'), 'utf8') === before);
  check('rerun: no wrote-to banner', !r.text.includes('wrote to'));
  check('rerun: earlier file still there', files(dir).some((f) => f.startsWith('photo-' + frame.id + '-')));
}

// 5. custom --dir follows the same rule on a total failure: no stray folder under the site
{
  const out = fresh(), r = fetch(out, ['zzz'], ['--dir', 'assets/pics']);
  check('custom dir: exit 1', r.status === 1);
  check('custom dir: no assets/pics', !existsSync(join(out, 'assets/pics')));
  check('custom dir: no assets', !existsSync(join(out, 'assets')));
  check('custom dir: no wrote-to banner', !r.text.includes('wrote to'));
}

// 6. a hero with a frame that has a 2400 file: the largest file is copied and the hero tag is printed
{
  const heroFrame = list.find((p) => p.files && p.files.some((f) => f.w >= 2400) && p.files.every((f) => existsSync(join(PHOTO_DIR, f.file))));
  if (heroFrame) {
    const out = fresh(), r = fetch(out, [heroFrame.id], ['--hero', heroFrame.id]);
    const dir = join(out, 'assets/img');
    check('hero: exit 0', r.status === 0);
    check('hero: largest file copied', files(dir).some((f) => f === 'photo-' + heroFrame.id + '-2400.webp'));
    check('hero: fetchpriority in the tag', r.text.includes('fetchpriority'));
  }
}

for (const d of scratch) rmSync(d, { recursive: true, force: true });
if (bad.length) {
  console.error(`not ok - ${bad.length} photo-fetch check(s) failed:`);
  for (const b of bad) console.error('  ' + b);
  process.exit(1);
}
console.log(`ok - photos.mjs fetch: nothing saved leaves no folder, credits or banner; real fetches still write them (frame ${frame.id})`);

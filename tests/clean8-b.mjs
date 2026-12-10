#!/usr/bin/env node
// clean8-b (clean-8 Part B, 10 Dec, from round 24): one grade, words on every screen.
//   item 1  one grade, made by the skill: photos.mjs fetch grades the folder it writes into the plan's one light (a
//           warm daylight plan beside --out): a golden frame (b* 30) and a cold one (b* under 0) come into the warm
//           window with the two inside it, the originals kept byte for byte in assets/img/original with grade.json,
//           every width of a photograph graded alike; grading twice is grading once; --undo puts the originals back;
//           --no-grade leaves the files as they come; photos.mjs grade takes the client's own file; a cut-out on studio
//           white keeps its white on a low-light page (and stays outside it); the gate's photo-band FAILs one
//           photograph outside the graded window (the r24 Kalkhof sauna and eggs passed the old band); the plan's
//           one light line names the grade
//   TASTE_SKILL_TMP=<dir> node tests/clean8-b.mjs [--only 1,2,3,4]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const assets = path.join(skill, 'assets');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean8b-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const env = { ...process.env, TASTE_SKILL_RECENT: 'off' };
const node = (script, args, opts = {}) => spawnSync(process.execPath, [path.join(skill, 'scripts', script), ...args], { cwd: work, encoding: 'utf8', env, ...opts });
const hasFfmpeg = (() => { try { return spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0; } catch { return false; } })();

let failed = null;
try {
  // ---------------------------------------------------------------- item 1: one grade, made by the skill
  if (want(1)) {
    if (!hasFfmpeg) { console.log('skip - item 1: ffmpeg is not on the path'); }
    else {
      const band = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'photo-band.mjs')).href);
      const photos = await import(pathToFileURL(path.join(skill, 'scripts', 'photos.mjs')).href);
      const study = await import(pathToFileURL(path.join(skill, 'scripts', 'study-checks.mjs')).href);
      const LIB = JSON.parse(fs.readFileSync(path.join(assets, 'photos', 'photos.json'), 'utf8'));
      const byId = new Map(LIB.photos.map((p) => [p.id, p]));
      const warmDay = { light: 'day', temp: 'warm' };
      // two out of the warm window (a golden kitchen drawer, a cold rye loaf) and two inside it, all daylight frames
      const OUT = ['m62119968', 'm61664789'], IN = ['m162973523', 'm61845603'];
      for (const id of [...OUT, ...IN]) assert(byId.get(id)?.files, id + ' is a library frame on disk');
      const site = path.join(work, 'grade-site');
      fs.mkdirSync(path.join(site, '.taste-skill'), { recursive: true });
      fs.writeFileSync(path.join(site, '.taste-skill', 'plan.json'), JSON.stringify({ grade: { id: 'warm', temp: 6, sat: 1, light: 'day' } }));
      const r = node('photos.mjs', ['fetch', [...OUT, ...IN].join(','), '--out', site, '--hero', IN[1]]);
      assert.equal(r.status, 0, 'fetch: ' + r.stdout + r.stderr);
      assert(/graded into the page's one light \(daylight, warm\)/.test(r.stdout), 'fetch grades what it writes:\n' + r.stdout);
      const img = path.join(site, 'assets', 'img'), orig = path.join(img, 'original');
      const cred = JSON.parse(fs.readFileSync(path.join(img, 'credits.json'), 'utf8'));
      const mainOf = (id) => cred.photos.find((c) => c.id === id).file;
      const before = {}, after = {};
      for (const id of [...OUT, ...IN]) { before[id] = photos.fileLight(path.join(orig, mainOf(id))) || photos.fileLight(path.join(img, mainOf(id))); after[id] = photos.fileLight(path.join(img, mainOf(id))); }
      for (const id of OUT) assert(band.outOfBand(before[id], warmDay, true), `${id} was outside the warm window before (b* ${before[id].bstar})`);
      for (const id of [...OUT, ...IN]) assert.equal(band.outOfBand(after[id], warmDay, true), '', `${id} is inside the band after the grade (b* ${after[id].bstar}, L* ${after[id].lstar})`);
      const bs = [...OUT, ...IN].map((id) => after[id].bstar);
      assert(Math.max(...bs) - Math.min(...bs) < 10, 'the graded set spans under photo-grade\'s 10 b*: ' + bs.join(', '));
      // the originals, byte for byte the library's files (the hero's phone crop is fetch's own: kept as written)
      for (const id of [...OUT, ...IN]) for (const n of cred.photos.find((c) => c.id === id).files) assert(fs.existsSync(path.join(orig, n)), 'the original of ' + n + ' is kept');
      const libFile = (id, w) => path.join(assets, 'photos', byId.get(id).files.find((f) => f.w === w).file);
      assert(fs.readFileSync(path.join(orig, 'photo-' + OUT[0] + '-1200.webp')).equals(fs.readFileSync(libFile(OUT[0], 1200))), 'the original is the library file');
      assert(!fs.readFileSync(path.join(img, 'photo-' + OUT[0] + '-1200.webp')).equals(fs.readFileSync(libFile(OUT[0], 1200))), 'the page\'s file is graded');
      const gj = JSON.parse(fs.readFileSync(path.join(orig, 'grade.json'), 'utf8'));
      assert.equal(gj.band, 'day,warm'); assert.equal(gj.photos.length, 4);
      // every width of one photograph graded alike: the 300 and the 1200 of the golden drawer read within 1.5 b*
      const w300 = photos.fileLight(path.join(img, 'photo-' + OUT[0] + '-300.webp'));
      assert(Math.abs(w300.bstar - after[OUT[0]].bstar) < 1.5, `the 300 is graded as the 1200 (${w300.bstar} against ${after[OUT[0]].bstar})`);
      ok(`fetch grades the folder into the warm daylight band: ${OUT.map((id) => `${id} b* ${before[id].bstar} -> ${after[id].bstar}`).join(', ')}; ${IN.map((id) => `${id} ${before[id].bstar} -> ${after[id].bstar}`).join(', ')}; the originals kept byte for byte with grade.json`);

      // grading twice is grading once (from the originals); --undo puts them back; --no-grade leaves them as they come
      const g2 = node('photos.mjs', ['grade', '--out', site]);
      assert.equal(g2.status, 0, g2.stdout + g2.stderr);
      for (const id of OUT) { const m = photos.fileLight(path.join(img, mainOf(id))); assert(Math.abs(m.bstar - after[id].bstar) < 0.4 && Math.abs(m.lstar - after[id].lstar) < 0.4, `a second grade starts from the original: ${id} ${m.bstar} against ${after[id].bstar}`); }
      const u = node('photos.mjs', ['grade', '--out', site, '--undo']);
      assert.equal(u.status, 0, u.stdout + u.stderr);
      assert(fs.readFileSync(path.join(img, 'photo-' + OUT[0] + '-1200.webp')).equals(fs.readFileSync(libFile(OUT[0], 1200))), '--undo puts the original back');
      assert(!fs.existsSync(orig), '--undo leaves no original folder');
      const plain = path.join(work, 'plain-site');
      fs.mkdirSync(path.join(plain, '.taste-skill'), { recursive: true });
      fs.writeFileSync(path.join(plain, '.taste-skill', 'plan.json'), JSON.stringify({ grade: { id: 'warm', temp: 6, sat: 1, light: 'day' } }));
      const n = node('photos.mjs', ['fetch', OUT[0], '--out', plain, '--no-grade']);
      assert.equal(n.status, 0, n.stdout + n.stderr);
      assert(!/graded into/.test(n.stdout) && fs.readFileSync(path.join(plain, 'assets', 'img', 'photo-' + OUT[0] + '-1200.webp')).equals(fs.readFileSync(libFile(OUT[0], 1200))), '--no-grade leaves the file as it came');
      ok('grading twice is grading once (from the originals); --undo puts the originals back; --no-grade leaves the files as they come');

      // the client's own file (no credits.json): named after grade, with --band
      const own = path.join(work, 'own-site'), ownImg = path.join(own, 'assets', 'img');
      fs.mkdirSync(ownImg, { recursive: true });
      fs.copyFileSync(libFile(OUT[1], 1200), path.join(ownImg, 'loaves-1200.webp'));
      fs.copyFileSync(libFile(OUT[1], 1200), path.join(ownImg, 'other.webp'));
      const c = node('photos.mjs', ['grade', '--out', own, '--band', 'day,warm', path.join(ownImg, 'loaves-1200.webp')]);
      assert.equal(c.status, 0, c.stdout + c.stderr);
      assert.equal(band.outOfBand(photos.fileLight(path.join(ownImg, 'loaves-1200.webp')), warmDay, true), '', 'the client\'s own file is graded into the band');
      assert(fs.readFileSync(path.join(ownImg, 'other.webp')).equals(fs.readFileSync(libFile(OUT[1], 1200))), 'a file not named is left alone');
      assert.notEqual(node('photos.mjs', ['grade', '--out', own]).status, 0, 'grade with no band and nothing to grade says so');
      ok('photos.mjs grade takes the client\'s own file by name (with --band) and leaves the rest alone');

      // a cut-out on studio white keeps its white on a low-light page, and stays outside the band (swap or cut out)
      const white = LIB.photos.find((p) => p.files && band.onWhite(p) && !p.weak && p.files.some((f) => f.w === 1200));
      const low = path.join(work, 'low-site'), lowImg = path.join(low, 'assets', 'img');
      fs.mkdirSync(lowImg, { recursive: true });
      fs.copyFileSync(path.join(assets, 'photos', white.files.find((f) => f.w === 1200).file), path.join(lowImg, 'nest-1200.webp'));
      const w0 = photos.fileLight(path.join(lowImg, 'nest-1200.webp'));
      const lw = node('photos.mjs', ['grade', '--out', low, '--band', 'low,warm', path.join(lowImg, 'nest-1200.webp')]);
      const w1 = photos.fileLight(path.join(lowImg, 'nest-1200.webp'));
      assert(Math.abs(w1.lstar - w0.lstar) < 2 && band.onWhite(w1), `the studio white is kept (L* ${w0.lstar} -> ${w1.lstar}, white ${w1.white})`);
      assert(lw.status !== 0 && /still outside the page's one light/.test(lw.stdout), 'grade names the cut-out it cannot bring into low light:\n' + lw.stdout);
      ok(`a cut-out on studio white (${white.id}) keeps its white on a low-light page and is named as still outside the band`);

      // the gate: photo-band FAILs one photograph outside the graded window (r24 Kalkhof: the sauna at b* 33 and the
      // eggs at -1 both passed the old band); a graded set passes; the old rule (pick's) still lets the sauna through
      const ph = (src, light) => ({ src, sel: 'figure', L: light.lstar, a: 0, b: light.bstar, C: 10, light });
      const sauna = ph('sauna.webp', { lstar: 53.9, bstar: 33.3, white: 0, dark: 0.05, edge: 0, clear: 0 });
      const eggs = ph('eggs.webp', { lstar: 51.1, bstar: -1.1, white: 0.02, dark: 0.21, edge: 0.02, clear: 0 });
      const room = ph('room.webp', { lstar: 57, bstar: 7, white: 0.1, dark: 0.1, edge: 0.1, clear: 0 });
      assert.equal(band.outOfBand(sauna.light, warmDay), '', 'pick\'s rule lets the sauna through (the grade brings it in)');
      const one = study.bandFindings({ photos: [room, room, sauna] }, warmDay);
      assert(one.length === 1 && one[0].sev === 'FAIL' && /sauna\.webp: too golden \(b\* 33\.3/.test(one[0].msg), 'one photograph outside the graded band FAILs: ' + JSON.stringify(one));
      const cold = study.bandFindings({ photos: [room, eggs] }, warmDay);
      assert(cold.length === 1 && cold[0].sev === 'FAIL' && /eggs\.webp: cold/.test(cold[0].msg) && /photos\.mjs grade/.test(cold[0].fix), 'a cold frame on a warm page FAILs, and the fix names the grade: ' + JSON.stringify(cold));
      assert.deepEqual(study.bandFindings({ photos: [room, ph('g.webp', { ...sauna.light, bstar: 14.4 }), ph('e.webp', { ...eggs.light, bstar: 5.7 })] }, warmDay), [], 'the graded set passes');
      ok('photo-band FAILs one photograph outside the graded window (the r24 sauna at b* 33, the eggs at -1), the fix names photos.mjs grade; the graded set passes');

      // the plan's one light line names the grade
      assert(/fetch grades each into it, photos\.mjs grade --out \. for the client/.test(band.bandLine(warmDay)), band.bandLine(warmDay));
      ok('the plan\'s one light line names the grade step');
    }
  }
} catch (e) { failed = e; }
if (failed) { console.error(failed); process.exitCode = 1; }
else console.log('clean8-b: all passed');

#!/usr/bin/env node
// photo-callback (fix-39 item 1, turned by clean-6a item 4): the plan's callback close for a photo-bleed big piece
// (big.callback) answers the hero in words or with the object, never with the hero's photograph again. consistency.mjs's
// photo-repeat FAILs the hero's file shown again in the close, marked data-callback or not, in another crop or the same
// (r23 Osteria: the nest in the hero, the close and at the page's foot; Feld: the timber hero in the close); a second
// frame of the same subject, another file the client supplied, passes.
//   TASTE_SKILL_TMP=<dir> node tests/photo-callback.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
const dir = fs.mkdtempSync(path.join(tmpBase, 'photo-callback-'));
fs.copyFileSync(path.join(SKILL, 'assets', 'exemplars', 'aster', 'img', 'bench-1800.webp'), path.join(dir, 'room.webp'));
// the client's second frame of the room: another file
const other = fs.readdirSync(path.join(SKILL, 'assets', 'photos', 'img')).find((x) => /-1200\.webp$/.test(x));
fs.copyFileSync(path.join(SKILL, 'assets', 'photos', 'img', other), path.join(dir, 'room-late.webp'));
const ok = (m) => console.log('ok - ' + m);

const page = (close) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Osteria: dinner from six</title><style>
  body{margin:0;font:18px/1.5 system-ui;color:#1d1a17;background:#f3efe8} .wrap{max-width:1200px;margin:0 auto;padding:0 64px}
  main>section{padding:120px 0;min-height:80vh;box-sizing:border-box} h1{font-size:72px;margin:0 0 24px} h2{font-size:48px;margin:0 0 24px}
  .hero{position:relative;min-height:100vh;padding:0} .hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .hero .wrap{position:relative;padding-top:50vh;color:#fff}
</style></head><body><main>
<section class="hero"><img src="room.webp" alt="The dining room in the evening"><div class="wrap"><h1>Dinner from six</h1></div></section>
<section><div class="wrap"><h2>Pasta every afternoon</h2><p>Made by hand from flour and eggs, rolled and cut before the doors open.</p></div></section>
<section><div class="wrap"><h2>A short menu</h2><p>Four plates and a sweet, changed every week.</p></div></section>
<section><div class="wrap"><h2>Natural wines</h2><p>About a hundred and twenty bottles, opened by the glass.</p></div></section>
${close}
</main></body></html>`;
const pages = {
  // the hero's picture again in a narrow crop, its right side, beside the last line, marked data-callback: a repeat now
  callback: `<section data-callback><div class="wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center"><h2>Your table is next</h2>
<img src="room.webp" alt="The dining room, late" style="width:100%;height:520px;object-fit:cover;object-position:85% 50%"></div></section>`,
  // the same picture at the end without the mark: a repeat
  unmarked: `<section><div class="wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center"><h2>Your table is next</h2>
<img src="room.webp" alt="The dining room, late" style="width:100%;height:520px;object-fit:cover;object-position:85% 50%"></div></section>`,
  // marked, and the same frame as the hero (full width, same aspect, same position): a repeat
  sameframe: `<section data-callback style="position:relative;min-height:100vh;padding:0"><img src="room.webp" alt="The dining room, late" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><div class="wrap" style="position:relative;padding-top:50vh;color:#fff"><h2>Your table is next</h2></div></section>`,
  // the client's second frame of the room in the close: another photograph
  second: `<section data-callback><div class="wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center"><h2>Your table is next</h2>
<img src="room-late.webp" alt="The dining room, late" style="width:100%;height:520px;object-fit:cover"></div></section>`,
};
for (const [k, close] of Object.entries(pages)) fs.writeFileSync(path.join(dir, k + '.html'), page(close));

const OTHERS = ['--no-address', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-rules', '--no-study', '--no-phone2'];
const repeats = async (name) => {
  const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, name + '.html'), '--quick', '--type', 'place', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(dir, 'profile'), '--out', path.join(dir, name), ...OTHERS], dir, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr).toString().slice(0, 600));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  return rep.widths.flatMap((w) => w.findings).filter((f) => f.check === 'photo-repeat');
};
let failed = null;
try {
  const cb = await repeats('callback'), un = await repeats('unmarked'), same = await repeats('sameframe'), second = await repeats('second');
  for (const [k, F] of Object.entries({ callback: cb, unmarked: un, sameframe: same })) assert(F.length === 1 && F[0].sev === 'FAIL', k + ': the hero picture again at the end is a photo-repeat FAIL, marked or not, in any crop: ' + JSON.stringify(F));
  assert.equal(second.length, 0, 'another frame of the room (another file) in the close passes: ' + JSON.stringify(second));
  ok('photo-repeat: the hero picture again in the close FAILs in another crop, marked data-callback or not, and in the same frame; a second frame of the subject passes');
} catch (e) { failed = e; }
try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('photo-callback: all passed');

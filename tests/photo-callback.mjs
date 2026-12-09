#!/usr/bin/env node
// photo-callback (fix-39 item 1): the plan's callback close for a photo-bleed big piece (big.callback) shows the hero's
// picture again in its last light. consistency.mjs's photo-repeat lets that one return through when it sits inside a
// [data-callback] element in the page's last screens, in another crop; the same picture without the mark, or in the
// same crop, is still a repeat (r19 Osteria: the deal asked for the return, the gate failed it as photo-repeat).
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
  // the callback: the hero's picture in a narrow crop, its right side, beside the last line
  callback: `<section data-callback><div class="wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center"><h2>Your table is next</h2>
<img src="room.webp" alt="The dining room, late" style="width:100%;height:520px;object-fit:cover;object-position:85% 50%"></div></section>`,
  // the same picture at the end without the mark: a repeat
  unmarked: `<section><div class="wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center"><h2>Your table is next</h2>
<img src="room.webp" alt="The dining room, late" style="width:100%;height:520px;object-fit:cover;object-position:85% 50%"></div></section>`,
  // marked, but the same frame as the hero (full width, same aspect, same position): a repeat
  sameframe: `<section data-callback style="position:relative;min-height:100vh;padding:0"><img src="room.webp" alt="The dining room, late" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><div class="wrap" style="position:relative;padding-top:50vh;color:#fff"><h2>Your table is next</h2></div></section>`,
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
  const cb = await repeats('callback'), un = await repeats('unmarked'), same = await repeats('sameframe');
  assert.equal(un.length, 1, 'the hero picture again at the end without data-callback is a photo-repeat: ' + JSON.stringify(un));
  assert.equal(cb.length, 0, 'the hero picture again in another crop inside [data-callback] at the end passes: ' + JSON.stringify(cb));
  assert.equal(same.length, 1, 'the same frame again inside [data-callback] is still a photo-repeat: ' + JSON.stringify(same));
  ok('photo-repeat: a marked callback in another crop passes once; unmarked or the same frame is still a repeat');
} catch (e) { failed = e; }
try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('photo-callback: all passed');

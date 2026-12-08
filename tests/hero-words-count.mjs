#!/usr/bin/env node
// fix-31 item 8b (r14 Halde): motion-missing counts a headline that arrives word by word. The kit's words entrance
// (motion.js splitLines) wraps each word in a span for the entrance and puts the text back after it, so the gate's
// load watch found the words gone and counted the headline as nothing: a headline-only hero with its lead and actions
// moved "2 parts" against the 3 the dealt entrance asks for, and the builder split the hero's foot into three blocks.
// Now the words count as the headline, one part, the same as a headline that rises whole:
//   words, h1 + lead + actions      3 parts, no FAIL (before: 2, FAIL)
//   rise, the same hero             3 parts, no FAIL (the control: the same count either way)
//   words, h1 + one foot block      2 parts, still a FAIL that names the h1: the words are one part, never one a word
//   node tests/hero-words-count.mjs   (three consistency.mjs runs at 1440, one headless Chrome at a time; scratch in
//   $TASTE_SKILL_TMP when set)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'hero-words-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
const ok = (m) => console.log('ok - ' + m);
const OTHERS = ['--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-rules'];

async function heroFindings(name, html) {
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, html);
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', profile, '--out', path.join(TMP, name), ...OTHERS], TMP, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  return rep.widths.flatMap((w) => w.findings).filter((x) => x.check === 'motion-missing' && /the hero moves/.test(x.msg || ''));
}
// the starter's head (its early m-enter mark), the kit's motion.css and motion.js, a headline-only hero
const page = (enter, copy) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Halde</title>
<script>(d=>{d.classList.add('m-enter');const done=()=>d.classList.add('m-enter-done'),t=setTimeout(done,1200);addEventListener('DOMContentLoaded',()=>{clearTimeout(t);setTimeout(done,100)},{once:true})})(document.documentElement)</script>
<link rel="stylesheet" href="assets/motion/motion.css"><style>
*{box-sizing:border-box}body{margin:0;font:18px/1.5 Georgia,serif;color:#222;background:#fbfaf7}.wrap{max-width:1200px;margin:0 auto;padding:0 48px}main>section{padding:128px 0}
h1{font:400 84px/1.02 Georgia,serif;margin:0 0 28px;max-width:14ch}h2{font:400 48px/1.1 Georgia,serif;margin:0 0 32px}.btn{display:inline-block;padding:14px 22px;background:#222;color:#fff;border-radius:999px;text-decoration:none}
.hero p{margin:0 0 28px;max-width:40ch}
</style></head><body><main>
<section class="hero" data-enter="${enter}"><div class="wrap"><h1>Stoneware glazed by hand in small runs</h1>${copy}</div></section>
<section id="glazes"><div class="wrap"><h2 data-reveal="heading">Four glazes this spring</h2><p data-reveal="up">Each one fired twice in the same kiln.</p></div></section>
<section id="visit"><div class="wrap"><h2 data-reveal="heading">The studio is open on Fridays</h2><p data-reveal="up">Ring the bell at the yard gate.</p></div></section>
</main><script type="module" src="assets/motion/motion.js"></script></body></html>`;
const apart = '<p class="hero__lead">Mugs, bowls and vases from one studio, fired twice.</p><div class="hero__actions"><a class="btn" href="#glazes">See the glazes</a></div>';
const foot = '<div class="hero__foot"><p class="hero__lead">Mugs, bowls and vases from one studio, fired twice.</p><a class="btn" href="#glazes">See the glazes</a></div>';
const show = (f) => JSON.stringify(f.map((x) => x.msg));

const words = await heroFindings('words-apart', page('words', apart));
assert.deepEqual(words, [], 'a words entrance moving the headline, the lead and the actions is three parts: ' + show(words));
const rise = await heroFindings('rise-apart', page('rise', apart));
assert.deepEqual(rise, [], 'the same hero rising whole is three parts: ' + show(rise));
ok('a headline that arrives word by word counts as the headline: h1, lead and actions are 3 parts under words as under rise');
const one = await heroFindings('words-foot', page('words', foot));
assert.equal(one.length, 1, 'a words headline and one foot block are two parts: ' + show(one));
assert.match(one[0].msg, /the hero moves 2 parts \((h1, div\.hero__foot|div\.hero__foot, h1)\) in its first 1\.5 s \(3 parts at least\)/, one[0].msg);
ok('the words are one part, never one a word: a six-word headline and one foot block are 2 parts, still a FAIL naming the h1');

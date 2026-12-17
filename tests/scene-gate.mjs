#!/usr/bin/env node
// scene-gate (v2.5.5, gate-35 items 3 and 4): the gate fails a page that leaves out what the plan made it for.
//   - experience-missing (unit, lib/scene-checks.mjs): a dealt architecture other than classic-stack and no track of it
//     on the page FAILs (no waiver); its own track, or a Swap: line naming another built architecture whose track is on
//     the page, passes; a swap to classic-stack does not; a classic-stack plan or a plan without the field is not read
//   - big-missing's plan reading (unit, study-checks.mjs planBig): plan.json big { id, row, how } is the piece; the older
//     big moment ({ kind, row, hold }) is none
//   - scene-flat, boxed-flood and big-missing in a browser (consistency.mjs --quick at 1440, the study block alone): a
//     page of boxed sections on a flat ground FAILs scene-flat and WARNs boxed-flood, and its small big piece FAILs
//     big-missing; the same page built as scenes (a full-bleed photograph, a page-wide line, a screen-sized picture)
//     passes all three
//   TASTE_SKILL_TMP=<dir> node tests/scene-gate.mjs [--unit]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { experienceChecks, architectureMarks } from '../skills/taste-skill/scripts/lib/scene-checks.mjs';
import { planBig, studyLib } from '../skills/taste-skill/scripts/study-checks.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'scene-gate-'));
const dot = path.join(tmp, 'u', '.taste-skill'); fs.mkdirSync(dot, { recursive: true });
const plan = (p) => fs.writeFileSync(path.join(dot, 'plan.json'), JSON.stringify(p));
const notes = (t) => fs.writeFileSync(path.join(dot, 'copy.md'), t);

// ---- experience-missing
{
  const marks = architectureMarks(SKILL);
  assert(Object.keys(marks).length >= 9, 'the nine built architectures: ' + Object.keys(marks));
  const sideways = '<main><section class="hero"></section><section class="ar-sideways" id="work" data-ar-track="sideways"><h2>Work</h2></section></main>';
  const pinned = '<main><section class="ar-pinned" id="turn" data-ar-track data-ar-steps><h2>Turn</h2></section></main>';
  const stack = '<main><section class="hero"></section><section id="work"><h2>Work</h2></section></main>';
  plan({ architecture: 'sideways-chapter' }); notes('');
  const f = experienceChecks(stack, dot, SKILL);
  assert(f.length === 1 && f[0].check === 'experience-missing' && f[0].hard, 'a dealt sideways chapter built as a stack FAILs, no waiver: ' + JSON.stringify(f));
  assert.equal(experienceChecks(sideways, dot, SKILL).length, 0, 'its own track passes');
  assert.equal(experienceChecks(pinned, dot, SKILL).length, 1, 'another architecture without a Swap line FAILs');
  notes('Swap: pinned-chapter | the rooms read better held than sideways\n');
  assert.equal(experienceChecks(pinned, dot, SKILL).length, 0, 'a Swap line naming the built one, on the page, passes');
  assert.equal(experienceChecks(stack, dot, SKILL).length, 1, 'a Swap line naming one that is not on the page FAILs');
  notes('Swap: sideways-chapter to pinned-chapter | the rooms read better held\n');
  assert.equal(experienceChecks(pinned, dot, SKILL).length, 0, 'deal-35\'s form, Swap: <dealt> to <built> | <why>');
  notes('Swap: classic-stack | calmer\n');
  assert(/classic-stack is no swap/.test(experienceChecks(stack, dot, SKILL)[0].msg), 'a swap to classic-stack is no way out');
  plan({ architecture: 'classic-stack' }); assert.equal(experienceChecks(stack, dot, SKILL).length, 0, 'a classic-stack plan is not read');
  plan({ hero: 'word' }); assert.equal(experienceChecks(stack, dot, SKILL).length, 0, 'an older plan without the field is not read');
  ok('experience-missing: the dealt architecture\'s track, or a written swap to another built one on the page; never a stack');
}

// ---- planBig
{
  const page = path.join(tmp, 'u', 'index.html');
  plan({ big: { kind: 'own', row: '#pasta', hold: 2, beat: 'stage', shows: 'change' } });
  assert.equal(planBig(page), null, 'the older big moment is no piece');
  plan({ big: { id: 'photo-bleed', row: '#room', how: 'opens from a window to the full screen' } });
  assert.deepEqual(planBig(page), { id: 'photo-bleed', row: '#room', how: 'opens from a window to the full screen' });
  plan({ big: { kind: 'own', row: '#x' }, bigPiece: { id: 'screen', row: '#app', how: 'steps through its states' } });
  assert.equal(planBig(page).id, 'screen', 'a separate bigPiece field is read too');
  ok('planBig: plan.json big { id, row, how } (or bigPiece) is the piece; the older big moment is skipped');
}

// ---- word-budget (fix-33b item 4): a product window's words are the product's, counted apart
{
  const lib = studyLib.toString();
  assert(/out\.ui \+= k/.test(lib) && /WINDOW \+ ', \.ui/.test(lib), 'word-budget counts product windows apart');
  ok('word-budget counts a product window\'s words apart');
}

// ---- the browser: a flat boxed page against the same page as scenes
if (!process.argv.includes('--unit')) {
  const photo = fs.readdirSync(path.join(SKILL, 'assets', 'photos', 'img')).find((f) => /-1800\.webp$/.test(f));
  const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="page-type" content="place"><title>Osteria Lume: fresh pasta restaurant in Leipzig</title><style>
  body{margin:0;font:18px/1.5 system-ui;color:#1d1b18;background:#f3f1ec} .wrap{max-width:1280px;margin:0 auto;padding:0 80px;box-sizing:border-box}
  main>section{padding:128px 0} h1{font-size:72px;line-height:1;margin:0 0 24px} h2{font-size:56px;line-height:1.05;margin:0 0 24px} p{max-width:60ch}
  .hero{min-height:100vh;position:relative;color:#fff} .hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1} .hero .wrap{padding-top:300px}
  .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:24px} .card{background:#fff;border-radius:12px;padding:32px;box-shadow:0 1px 2px rgba(0,0,0,.08)} .card img{width:100%;height:180px;object-fit:cover}
  .bleed{padding:0!important} .bleed img{display:block;width:100%;height:100vh;object-fit:cover} .line h2{font-size:160px;line-height:.95;white-space:nowrap;letter-spacing:-.03em}
  .big img{display:block;width:100%;height:86vh;object-fit:cover}
</style></head><body><main>
<section class="hero" id="hero"><img src="photo.webp" alt="The long table at night"><div class="wrap"><h1>Fresh pasta, rolled after lunch</h1><p>An osteria in Plagwitz, Leipzig.</p></div></section>`;
  const card = (t) => `<div class="card"><img src="photo.webp" alt="${t}"><h3>${t}</h3><p>Two sauces each, from six.</p></div>`;
  const boxed = (id) => `<section id="${id}"><div class="wrap"><h2>Six shapes a week</h2><div class="cards">${card('Tagliatelle')}${card('Ravioli')}${card('Pici')}</div></div></section>`;
  const flat = head + ['menu', 'wine', 'room', 'private', 'visit'].map(boxed).join('\n') + `\n<section id="room2"><div class="wrap"><figure data-big="photo-bleed" style="margin:0;width:420px"><img src="photo.webp" alt="The room" style="width:420px;height:280px;object-fit:cover"></figure></div></section></main></body></html>`;
  const scenes = head + `<section id="table" class="bleed" data-scene="bleed"><img src="photo.webp" alt="The long table"></section>
<section id="say" class="line" data-scene="display"><div class="wrap"><h2>Rolled at two</h2></div></section>
<section id="room2" class="big" data-scene="bleed"><figure data-big="photo-bleed" style="margin:0"><img src="photo.webp" alt="The room"></figure></section>
${boxed('menu')}
<section id="visit"><div class="wrap"><h2>Book a table</h2><p>Tuesday to Saturday from six.</p></div></section></main></body></html>`;
  const run = async (name, html) => {
    const dir = path.join(tmp, name); fs.mkdirSync(path.join(dir, '.taste-skill'), { recursive: true });
    fs.copyFileSync(path.join(SKILL, 'assets', 'photos', 'img', photo), path.join(dir, 'photo.webp'));
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    fs.writeFileSync(path.join(dir, '.taste-skill', 'plan.json'), JSON.stringify({ big: { id: 'photo-bleed', row: '#room2', how: 'the room opens to the full screen' } }));
    const OFF = ['--no-address', '--no-motion-hooks', '--no-area', '--no-story', '--no-choices', '--no-pictures2', '--no-phone2', '--no-visuals', '--no-rhythm', '--no-basics', '--no-rules', '--no-motion-rules', '--no-finish'];
    const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, 'index.html'), '--quick', '--type', 'place', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(dir, 'prof'), '--out', path.join(dir, 'out'), ...OFF], dir, 480000);
    if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + String(r.error || r.stderr).slice(0, 600));
    const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
    return rep.widths.flatMap((w) => w.findings).filter((f) => ['scene-flat', 'boxed-flood', 'big-missing'].includes(f.check));
  };
  const F = await run('flat', flat), S = await run('scenes', scenes);
  const show = (L) => JSON.stringify(L.map((f) => `${f.sev} ${f.check} ${f.msg.slice(0, 160)}`), null, 1);
  assert(F.some((f) => f.check === 'scene-flat' && f.sev === 'WARN'), 'the boxed page WARNs scene-flat (a WARN since the r22 clean pass): ' + show(F));
  assert(F.some((f) => f.check === 'boxed-flood' && f.sev === 'WARN'), 'and WARNs boxed-flood: ' + show(F));
  assert(F.some((f) => f.check === 'big-missing' && f.sev === 'FAIL' && /covers \d+%/.test(f.msg)), 'its small big piece FAILs big-missing: ' + show(F));
  assert.deepEqual(S.map((f) => f.check), [], 'the page built as scenes passes: ' + show(S));
  ok('scene-flat WARNs a boxed page and boxed-flood WARNs it, big-missing FAILs a big piece under half the screen; the page built as scenes passes');
}
fs.rmSync(tmp, { recursive: true, force: true });

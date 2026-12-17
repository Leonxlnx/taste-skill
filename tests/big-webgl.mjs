#!/usr/bin/env node
// big-webgl (v2.5.5, gate-35 item 5): WebGL is fine on any kind when it is the plan's big piece ([data-big]: the three
// kit's product turn, a drawn scene); a shader ground ([data-fx]) stays tech only. consistency.mjs --quick at 1440 on two
// place pages that each draw one WebGL canvas: inside [data-big] no effects-fit or effect-kind finding; the same canvas
// as a [data-fx] ground still FAILs. fix-42 item 4 (r20 Chasa waived it): the plan's second piece, marked data-also="<id>"
// as plan.json big.also names it, is the page's picture too; the same data-also with no plan naming it still FAILs.
//   TASTE_SKILL_TMP=<dir> node tests/big-webgl.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'big-webgl-'));
const page = (host, heroBg = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="page-type" content="place"><title>Halde: a pottery studio in Leipzig</title><style>
  body{margin:0;font:18px/1.5 system-ui;color:#1d1b18;background:#f3f1ec} .wrap{max-width:1280px;margin:0 auto;padding:0 80px;box-sizing:border-box}
  main>section{padding:128px 0} h1{font-size:56px;margin:0 0 24px} h2{font-size:56px;margin:0 0 24px} .stage{height:80vh;position:relative} .stage canvas{width:100%;height:100%;display:block}
</style></head><body><main>
<section class="hero" id="hero"${heroBg ? ` style="min-height:100vh;background:url(photo.webp) center/cover no-repeat;color:#fff"` : ''}><div class="wrap"><h1>Bowls thrown in Leipzig</h1><p>A pottery studio in Plagwitz, open Saturdays from ten.</p><p><a href="#visit">Visit the studio</a></p></div></section>
<section id="bowl"><div class="wrap"><h2>One bowl, turned</h2><div class="stage" ${host}></div></div></section>
<section id="visit"><div class="wrap"><h2>Visit the studio</h2><p>Saturdays from ten, Karl-Heine-Strasse 40.</p></div></section>
</main><footer><div class="wrap"><p>Halde, Karl-Heine-Strasse 40, Leipzig</p></div></footer>
<script>
  const host = document.querySelector('.stage'), c = document.createElement('canvas'); c.width = 800; c.height = 600; host.appendChild(c);
  const gl = c.getContext('webgl'); if (gl) { gl.clearColor(0.8, 0.75, 0.7, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
</script></body></html>`;
const photo = fs.readdirSync(path.join(SKILL, 'assets', 'photos', 'img')).find((f) => /-1800\.webp$/.test(f));
const run = async (name, host, heroBg, plan) => {
  const dir = path.join(tmp, name); fs.mkdirSync(dir);
  if (plan) { fs.mkdirSync(path.join(dir, '.taste-skill')); fs.writeFileSync(path.join(dir, '.taste-skill', 'plan.json'), JSON.stringify(plan)); }
  fs.copyFileSync(path.join(SKILL, 'assets', 'photos', 'img', photo), path.join(dir, 'photo.webp'));
  fs.writeFileSync(path.join(dir, 'index.html'), page(host, heroBg));
  const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, 'index.html'), '--quick', '--type', 'place', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(dir, 'prof'), '--out', path.join(dir, 'out'), '--no-study', '--no-rules', '--no-motion', '--no-finish'], dir, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + String(r.error || r.stderr).slice(0, 600));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  const all = rep.widths.flatMap((w) => w.findings);
  return Object.assign(all.filter((f) => ['effects-fit', 'effect-kind'].includes(f.check) && f.sev === 'FAIL'), { scale: all.filter((f) => f.check === 'no-scale-contrast' && /hero/.test(f.sel + ' ' + f.msg)) });
};
const show = (L) => JSON.stringify(L.map((f) => `${f.check} ${String(f.msg).slice(0, 140)}`));
const big = await run('big', 'data-big="product-turn"', true);
assert.deepEqual(big.map((f) => f.check), [], 'the big piece\'s WebGL on a place page: ' + show(big));
const fx = await run('fx', 'data-fx="grain"');
assert(fx.length, 'the same canvas as a shader ground still FAILs: ' + show(fx));
assert.equal(big.scale.length, 0, 'a hero whose photograph covers the first screen is no type-only hero: ' + show(big.scale));
assert(fx.scale.length, 'the same quiet hero with no picture still WARNs no-scale-contrast: ' + show(fx.scale));
ok('no-scale-contrast: a quiet headline over a full photograph passes, the same hero with no picture WARNs');
ok(`WebGL in the big piece passes on a place page; as a [data-fx] ground it FAILs (${[...new Set(fx.map((f) => f.check))].join(', ')})`);
const planAlso = { big: { id: 'photo-bleed', row: '#hero', how: 'the photograph full bleed', also: { id: 'terrain-flyover', row: '#bowl', how: 'the valley flown over', role: 'split' } } };
const also = await run('also', 'data-also="terrain-flyover"', true, planAlso);
assert.deepEqual(also.map((f) => f.check), [], 'the plan\'s second piece (data-also, named in plan.json big.also) on a place page: ' + show(also));
const stray = await run('stray', 'data-also="terrain-flyover"', true, { big: { id: 'photo-bleed', row: '#hero', how: 'the photograph full bleed' } });
assert(stray.some((f) => f.check === 'effects-fit'), 'a data-also the plan does not name still FAILs effects-fit: ' + show(stray));
ok('the plan\'s data-also piece passes effects-fit and effect-kind; a data-also the plan does not name still FAILs');
fs.rmSync(tmp, { recursive: true, force: true });

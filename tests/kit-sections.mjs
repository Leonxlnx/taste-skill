#!/usr/bin/env node
// The kit sections' own marks (assets/sections): what a dealt section says about itself, each read both ways by
// consistency.mjs in a real browser on fixture pages.
//   data-figure="giant"   a section[data-pattern] whose one picture is a figure set nearly as wide as the page
//                         (sec-figures-one-giant-counted-figure): no-visual takes the number as the picture, as a
//                         statement's sentence; a sentence, a small figure, a second giant or no pattern still FAIL
//   data-cards="goods"    a section[data-pattern] of a shop's goods (the product-grid sections): tiles that each show
//                         their own photograph and a price are no copies of one card (card-layout); a photograph used
//                         twice, a tile with no price or a section without the mark still FAIL
//   node tests/kit-sections.mjs [--no-browser]   (scratch in $TASTE_SKILL_TMP when set, else the OS temp folder; one
//   headless Chrome at a time)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);
if (process.argv.includes('--no-browser')) { console.log('kit-sections: browser checks skipped (--no-browser)'); process.exit(0); }
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'kit-sections-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');

const page = (body) => `<!doctype html><html lang="en" data-type="product"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Halde: coffee roasted in Leipzig</title><link rel="stylesheet" href="assets/system.css">
<style>.giant{font:900 400px/.8 Georgia,serif;white-space:nowrap;margin-top:56px}.small{font:400 60px/1 Georgia,serif;margin-top:56px}
.goods{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;list-style:none;padding:0;margin:0}.tile img{display:block;width:100%;height:280px;object-fit:cover}</style></head><body><main>
<section class="hero section"><div class="wrap"><h1>Coffee roasted in Leipzig every Tuesday</h1><img src="assets/layout/img/photo-1068.jpg" alt="The roastery" style="display:block;width:100%;height:420px;object-fit:cover;margin-top:40px"></div></section>
${body}
<section class="section" id="visit"><div class="wrap"><h2>Visit the bar</h2><p>Open from eight, Tuesday to Sunday.</p><img src="assets/layout/img/photo-465.jpg" alt="The bar" style="display:block;width:100%;height:360px;object-fit:cover"></div></section></main></body></html>`;
async function check(name, body) {
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, page(body));
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--no-rules', '--no-motion', '--profile', profile, '--out', path.join(TMP, name)], TMP, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
  return JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))).widths.flatMap((w) => w.findings);
}
const show = (f) => JSON.stringify(f.map((x) => `${x.check} ${x.sev} ${x.sel}: ${x.msg}`), null, 1);
const at = (f, check, id) => f.filter((x) => x.check === check && x.sev === 'FAIL' && (x.sel || '').includes('#' + id));

// ---------------------------------------------------------------- data-figure="giant"
const giant = (id, attrs, fig, cls = 'giant') => `<section class="section" id="${id}"${attrs}><div class="wrap"><h2>Sunday was our busiest night</h2><div class="${cls}"${fig}>64,112</div><p>Commanders in orbit at once, without a queue.</p></div></section>`;
{
  const PAT = ' data-pattern="sec-figures-one-giant-counted-figure"';
  const f = await check('giant', giant('g1', PAT, ' data-figure="giant"') + giant('g2', PAT, ' data-figure="giant"'));
  assert.deepEqual(at(f, 'no-visual', 'g1').map((x) => x.msg), [], 'the first giant figure in its pattern is the picture: ' + show(at(f, 'no-visual', 'g1')));
  assert.ok(at(f, 'no-visual', 'g2').length === 1, 'a second giant figure on the page: ' + show(f.filter((x) => x.check === 'no-visual')));
  const g = await check('giant-not', giant('g1', '', ' data-figure="giant"') + giant('g2', PAT, '')
    + `<section class="section" id="g3"${PAT}><div class="wrap"><h2>Sunday was our busiest night</h2><div class="giant" data-figure="giant" style="font-size:120px">Busy night</div><p>Commanders in orbit at once.</p></div></section>`
    + giant('g4', PAT, ' data-figure="giant"', 'small'));
  for (const [id, why] of [['g1', 'no data-pattern'], ['g2', 'no data-figure'], ['g3', 'words, not a figure'], ['g4', 'a figure under twice the h2']])
    assert.ok(at(g, 'no-visual', id).length === 1, `${why}: ` + show(g.filter((x) => x.check === 'no-visual')));
  ok('no-visual: a data-figure="giant" figure in a section[data-pattern] is its picture; a second one, no pattern, no mark, words or a small figure still FAIL');
}

// ---------------------------------------------------------------- data-cards="goods"
const tile = (img, name, price) => `<li class="tile"><img src="assets/layout/img/photo-${img}.jpg" alt="${name}"><h3>${name}</h3>${price ? `<p>${price}</p>` : '<p>Roasted on Tuesday</p>'}</li>`;
const goods = (id, attrs, imgs, priced = true) => `<section class="section" id="${id}"${attrs}><div class="wrap"><h2>Roasted this week</h2><ul class="goods">${imgs.map((n, i) => tile(n, ['Kenya Kiambu', 'Peru Cajamarca', 'Brazil Mogiana', 'Ethiopia Guji'][i], priced ? `€${14 + i}` : '')).join('')}</ul></div></section>`;
{
  const PAT = ' data-pattern="sec-product-grid-mood-photo-break" data-cards="goods"';
  const f = await check('goods', goods('c1', PAT, [1068, 1081, 559, 509]) + goods('c2', ' data-pattern="sec-product-grid-mood-photo-break"', [650, 855, 887, 923])
    + goods('c3', PAT, [949, 954, 949, 954]) + goods('c4', PAT, [1068, 1081, 559, 509], false));
  const copies = (id) => at(f, 'card-layout', id).filter((x) => /copies of one card/.test(x.msg));
  assert.deepEqual(copies('c1').map((x) => x.msg), [], 'four goods, each its own photograph and price: ' + show(copies('c1')));
  for (const [id, why] of [['c2', 'no data-cards'], ['c3', 'a photograph used twice'], ['c4', 'no prices']])
    assert.ok(copies(id).length === 1, `${why}: ` + show(f.filter((x) => x.check === 'card-layout')));
  ok('card-layout: goods in a section[data-pattern][data-cards="goods"] with their own photographs and prices are no copies; without the mark, a photograph twice or no prices still FAIL');
}
fs.rmSync(TMP, { recursive: true, force: true });
console.log('kit-sections: all checks passed');

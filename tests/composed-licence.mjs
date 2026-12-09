#!/usr/bin/env node
// composed-licence (v2.5.5, gate-35 item 1): inside a composed scene ([data-scene] other than practical, [data-big],
// [data-ar-track], [data-signature]) the checks that read composition do not judge; the checks that read breakage do.
//   - unit: lib/composed.mjs licence() splits findings by check and by the section ids the probe found; cramped's
//     text-against-an-edge part stays; a non-composed section keeps every finding
//   - unit: hero-match on a composed hero judges only a dealt picture built as none
//   - browser (consistency.mjs --quick at 1440 and 390 with the 320 pass, and check.mjs at 1440): a bold scene (a
//     full-bleed photograph past the wrap with a caption off the line, an uneven split) passes; the same layout in a
//     plain section still FAILs; breakage inside a scene (a display line that runs off a phone's screen) still FAILs
//   TASTE_SKILL_TMP=<dir> node tests/composed-licence.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { licence, COMPOSED, LICENSED } from '../skills/taste-skill/scripts/lib/composed.mjs';
import { heroMatch } from '../skills/taste-skill/scripts/lib/hero-sig.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);

// ---- unit: the licence
{
  const map = { ids: ['band', 'band-cap', 'story'], hero: false };
  const F = [
    { check: 'container-edges', sev: 'FAIL', sel: 'section#band > img.band-pic' },
    { check: 'row-lines', sev: 'FAIL', sel: 'p#band-cap', text: 'The long table' },
    { check: 'section-height', sev: 'FAIL', sel: 'section#band' },
    { check: 'empty-band', sev: 'FAIL', sel: 'section#menu / section#band' },
    { check: 'cramped', sev: 'FAIL', sel: '#band', key: 'pad' },
    { check: 'cramped', sev: 'FAIL', sel: '#band', key: 'edge' },
    { check: 'contrast', sev: 'FAIL', sel: 'section#band > div.wrap > h2' },
    { check: 'cut-text', sev: 'FAIL', sel: 'section#band h2' },
    { check: 'container-edges', sev: 'FAIL', sel: 'section#bandit > p' },
    { check: 'container-edges', sev: 'FAIL', sel: 'section#menu > p', text: 'see #band' },
    { rule: 'one-sided', where: '#story figure.x "A photo"' },
    { rule: 'console-error', where: '#story' },
  ];
  const { kept, licensed } = licence(F, map);
  const ids = (L) => L.map((f) => (f.check || f.rule) + ' ' + (f.sel || f.where) + (f.key ? ' ' + f.key : ''));
  assert.deepEqual(ids(licensed), ['container-edges section#band > img.band-pic', 'row-lines p#band-cap', 'section-height section#band', 'empty-band section#menu / section#band', 'cramped #band pad', 'one-sided #story figure.x "A photo"'], 'licensed: ' + JSON.stringify(ids(licensed)));
  assert.deepEqual(ids(kept), ['cramped #band edge', 'contrast section#band > div.wrap > h2', 'cut-text section#band h2', 'container-edges section#bandit > p', 'container-edges section#menu > p', 'console-error #story'], 'kept: ' + JSON.stringify(ids(kept)));
  assert(licence(F, null).kept.length === F.length && licence(F, { ids: [] }).kept.length === F.length, 'no composed scene: everything kept');
  // a scene with no id, found by its tag and first class (the probe gives one only when no other section shares it)
  const byName = licence([{ check: 'section-height', sev: 'FAIL', sel: 'main > section.height:nth-of-type(3)' }, { rule: 'one-sided', where: 'section.height (section 3)' }, { check: 'section-height', sev: 'FAIL', sel: 'main > section.heights' }], { ids: [], names: ['section.height'] });
  assert.equal(byName.licensed.length, 2, 'by name: ' + JSON.stringify(byName));
  for (const c of ['contrast', 'cut-text', 'off-viewport', 'collide', 'photo-upscale', 'console-error', 'reduced-motion', 'hidden-content', 'too-much-text', 'heading-lines', 'hairline-heavy', 'mockup-glow', 'picture-mix', 'busy-ground']) assert(!LICENSED.has(c), c + ' is breakage or a house rule: never licensed');
  assert(/\[data-scene\]:not\(\[data-scene="practical"\]\)/.test(COMPOSED) && /\[data-big\]/.test(COMPOSED) && /\[data-ar-track\]/.test(COMPOSED) && /\[data-signature\]/.test(COMPOSED), 'the composed selector: ' + COMPOSED);
  ok('licence(): composition checks inside a composed section are licensed (by id, the text part ignored), breakage and other sections kept');
}

// ---- unit (gate-36 item 3): by the marks alone. A finding deep in a scene names no id of its scope (selOf stops after four
// steps); the probe lists the paths of every element inside a composed scope that find nothing outside it
{
  const map = { ids: ['tagging'], names: [], paths: ['div.ar-sideways__pin > div.ar-sideways__row > article.ar-panel:nth-of-type(2) > figure.ar-plate', 'div.ar-sideways__row > article.ar-panel:nth-of-type(2)'] };
  const F = [
    { check: 'row-lines', sev: 'FAIL', sel: 'div.ar-sideways__pin > div.ar-sideways__row > article.ar-panel:nth-of-type(2) > figure.ar-plate', text: 'x' },
    { rule: 'one-sided', where: 'div.ar-sideways__row > article.ar-panel:nth-of-type(2) "Panel two"' },
    { check: 'cut-text', sev: 'FAIL', sel: 'div.ar-sideways__row > article.ar-panel:nth-of-type(2)' },
    { check: 'row-lines', sev: 'FAIL', sel: 'div.grid > article.card:nth-of-type(2)' },
  ];
  const L = licence(F, map);
  assert.deepEqual(L.licensed.map((f) => f.check || f.rule), ['row-lines', 'one-sided'], 'by path: ' + JSON.stringify(L.licensed));
  assert.deepEqual(L.kept.map((f) => f.check), ['cut-text', 'row-lines'], 'by path, kept: ' + JSON.stringify(L.kept));
  ok('licence(): an element named by its four-step path inside a scene is licensed with no id on it; breakage and paths outside kept');
}

// ---- unit: hero-match on a composed hero, and the dealt type-led hero over its dealt ground (fix-33b item 2)
{
  const heroes = [{ id: 'word', demo: 'hero-word.html', sig: { text: 'centre', align: 'centre', media: 'none', h1: 'display' } }, { id: 'side-spine', demo: 'hero-side-spine.html', sig: { text: 'over', align: 'left', media: 'behind', h1: 'display' } }];
  const word = { version: '2.5.4', hero: 'word', heroScale: 'display', picture: { id: 'ground bars', family: 'ground' } };
  assert.equal(heroMatch(word, { text: 'over', align: 'centre', media: 'behind', h1: 'display' }, heroes).length, 0, 'a dealt word hero over its dealt ground passes');
  assert.equal(heroMatch({ ...word, picture: { id: 'type wordmark', family: 'type' } }, { text: 'over', align: 'centre', media: 'behind', h1: 'display' }, heroes).length, 1, 'with a type picture idea (no ground dealt) a picture behind is still another composition');
  assert.equal(heroMatch(word, { text: 'left', align: 'left', media: 'right', h1: 'display' }, heroes).length, 1, 'a word hero built as a split still FAILs');
  const spine = { version: '2.5.4', hero: 'side-spine', heroScale: 'display', picture: { id: 'photo', family: 'photo' } };
  assert.equal(heroMatch(spine, { text: 'left', align: 'left', media: 'none', h1: 'display' }, heroes).length, 1, 'Brisa r16: side-spine dealt with the words over the picture, built words left and no picture: FAIL');
  assert.equal(heroMatch(spine, { text: 'left', align: 'left', media: 'right', h1: 'large' }, heroes, { composed: true }).length, 0, 'a composed hero with its picture: its own composition');
  assert.equal(heroMatch(spine, { text: 'left', align: 'left', media: 'none', h1: 'display' }, heroes, { composed: true }).length, 1, 'a composed hero dealt a picture and built with none still FAILs');
  ok('hero-match: a dealt type-led hero over its dealt ground passes, a real mismatch FAILs; a composed hero is judged only on a dealt picture built as none');
}

// ---- browser: a bold scene passes, the same in a plain section FAILs, breakage in a scene FAILs
if (!process.argv.includes('--unit')) {
  const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
  const dir = fs.mkdtempSync(path.join(tmpBase, 'composed-licence-'));
  const photo = fs.readdirSync(path.join(SKILL, 'assets', 'photos', 'img')).find((f) => /-1800\.webp$/.test(f));
  fs.copyFileSync(path.join(SKILL, 'assets', 'photos', 'img', photo), path.join(dir, 'photo.webp'));
  // one full-bleed photograph past the wrap, its caption 40px off the left line, then an uneven split: as a scene, and as a plain section
  const bold = (id, attrs) => `<section id="${id}"${attrs}><img class="pic" src="photo.webp" width="1800" height="1200" alt="A long table set for dinner in a dark room">
<p class="off">The long table on a Friday, set for twelve at seven.</p>
<div class="wrap split"><div><h2>Twelve at one table</h2><p>Friday is the long table: one menu, passed from hand to hand, from seven until the candles are out.</p></div><img class="tall" src="photo.webp" width="1800" height="1200" alt="The table seen from the kitchen door"></div></section>`;
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="page-type" content="place"><title>Osteria Lume: fresh pasta restaurant in Leipzig</title><style>
  :root{--bg:#f3f1ec;--ink:#1d1b18;--muted:#5d5850}
  body{margin:0;font:18px/1.5 system-ui;color:var(--ink);background:var(--bg)} .wrap{max-width:1280px;margin:0 auto;padding:0 80px;box-sizing:border-box}
  main>section{padding:128px 0} h1{font-size:72px;line-height:1;margin:0 0 24px} h2{font-size:44px;line-height:1.1;margin:0 0 24px} p{max-width:60ch;margin:0 0 24px}
  .hero{min-height:100vh;box-sizing:border-box;display:flex;align-items:center} .hero>.wrap{width:100%}
  .pic{display:block;width:100%;height:80vh;object-fit:cover;margin:0 0 32px}
  .off{margin-left:40px;color:var(--muted)} main>section.band{padding:0 0 128px} .band .pic{margin:0} .cap{margin:24px 0 0;color:var(--muted);font-size:15px}
  .split{display:grid;grid-template-columns:4fr 7fr;gap:48px;align-items:start} .tall{width:100%;height:760px;object-fit:cover}
  .display h2{font-size:140px;line-height:.95;white-space:nowrap;letter-spacing:-.02em}
  footer{padding:48px 0}
</style></head><body><header class="nav"><div class="wrap"><a href="#">Osteria Lume</a></div></header><main>
<section class="hero" id="hero"><div class="wrap"><h1>Fresh pasta, rolled after lunch</h1><p>An osteria in Plagwitz, Leipzig. Tuesday to Saturday from six.</p><p><a href="#visit">Book a table</a></p></div></section>
${bold('scene', ' data-scene="bleed"')}
<section id="menu"><div class="wrap"><h2>Six shapes a week</h2><p>Two sauces each, written on the board at five.</p></div></section>
${bold('plain', '')}
<section id="band" class="band"><img class="pic" src="photo.webp" width="1800" height="1200" alt="The table from the street at night"><div class="wrap"><p class="cap">The long table on a Friday, set for twelve at seven.</p></div></section>
<section id="line" class="display" data-scene="display"><div class="wrap"><h2>Rolled at two, eaten at seven</h2></div></section>
<section id="visit"><div class="wrap"><h2>Book a table</h2><p>Karl-Heine-Strasse 12. Call or write and we keep the table for twenty minutes.</p><p><a href="#visit">Book a table</a></p></div></section>
</main><footer><div class="wrap"><p>Osteria Lume, Karl-Heine-Strasse 12, Leipzig</p></div></footer></body></html>`;
  fs.writeFileSync(path.join(dir, 'index.html'), page);
  const OTHERS = ['--no-address', '--no-motion-hooks', '--no-area', '--no-story', '--no-choices', '--no-study', '--no-pictures2', '--no-phone2'];
  const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, 'index.html'), '--quick', '--type', 'place', '--widths', '1440,390', '--json', '--no-sweep', '--profile', path.join(dir, 'profile'), '--out', path.join(dir, 'out'), ...OTHERS], dir, 540000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error('consistency: ' + String(r.error || r.stderr).slice(0, 600));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  const F = [...rep.widths.flatMap((w) => w.findings.map((f) => ({ ...f, width: w.width }))), ...((rep.narrow && rep.narrow.findings) || [])];
  const L = rep.licensed || [];
  const show = (list, re) => JSON.stringify(list.filter((f) => re.test(f.sel || f.where || '')).map((f) => `${f.sev || ''} ${f.check || f.rule} ${f.sel || f.where} @${f.width || ''} ${String(f.msg || f.detail || '').slice(0, 90)}`), null, 1);
  assert(rep.composed && rep.composed.ids.includes('scene') && rep.composed.ids.includes('line') && !rep.composed.ids.includes('plain'), 'the probe finds the two scenes: ' + JSON.stringify(rep.composed));
  const COMP = (f) => LICENSED.has(f.check) && f.sev === 'FAIL';
  assert(!F.some((f) => COMP(f) && /#scene\b/.test(f.sel)), 'the bold scene keeps no composition FAIL: ' + show(F, /#scene\b/));
  assert(F.some((f) => COMP(f) && /#plain\b/.test(f.sel)), 'the same layout in a plain section FAILs: ' + show(F, /#plain\b/));
  assert(L.some((f) => /#scene\b/.test(f.sel)), 'what the scene would have failed is kept in report.licensed: ' + show(L, /./));
  // fix-33b item 1: a plain photo band (one full-bleed picture in the flow, a caption on the wrap's line) passes without a scene mark
  assert(!F.some((f) => f.sev === 'FAIL' && /#band\b/.test(f.sel) && ['section-height', 'container-edges', 'row-lines', 'empty-band', 'section-air', 'cramped'].includes(f.check)), 'a plain photo band passes: ' + show(F, /#band\b/));
  const broke = F.filter((f) => /#line\b/.test(f.sel) && f.sev === 'FAIL' && !LICENSED.has(f.check));
  assert(broke.length, 'the display line that runs off the phone still FAILs inside its scene: ' + show(F, /#line\b/));
  ok(`consistency: the scene passes (${L.filter((f) => /#scene\b/.test(f.sel)).map((f) => f.check).filter((c, i, a) => a.indexOf(c) === i).join(', ')} licensed), the plain twin FAILs (${[...new Set(F.filter((f) => COMP(f) && /#plain\b/.test(f.sel)).map((f) => f.check))].join(', ')}), the broken scene FAILs (${[...new Set(broke.map((f) => f.check))].join(', ')})`);
  // the layout check, licensed by the gate with the probe's ids
  const c = await runCheck([path.join(SKILL, 'assets', 'layout', 'check.mjs'), '--url', path.join(dir, 'index.html'), '--profile', path.join(dir, 'profile-l'), '--sizes', '1440x900', '--json', '--no-stress'], dir, 300000);
  const lay = JSON.parse(c.stdout.slice(c.stdout.indexOf('[')));
  const LF = lay.flatMap((s) => s.findings || []).filter((f) => f.sev !== 'WARN');
  const lk = licence(LF, rep.composed);
  assert(!lk.kept.some((f) => /#scene\b/.test(f.where) && LICENSED.has(f.rule)), 'layout: the scene keeps no composition FAIL: ' + show(lk.kept, /#scene\b/));
  assert(lk.kept.some((f) => /#plain\b/.test(f.where)), 'layout: the plain twin FAILs: ' + show(LF, /#plain\b/));
  assert(!lk.kept.some((f) => /#band\b/.test(f.where) && ['section-height', 'empty-band', 'edge-left', 'edge-right', 'bleed-one-side', 'spill', 'one-sided'].includes(f.rule)), 'layout: a plain photo band passes: ' + show(lk.kept, /#band\b/));
  ok(`check.mjs: the scene passes after the licence (${[...new Set(lk.licensed.map((f) => f.rule))].join(', ') || 'nothing to licence'}), the plain twin FAILs (${[...new Set(lk.kept.filter((f) => /#plain\b/.test(f.where)).map((f) => f.rule))].join(', ')})`);
  fs.rmSync(dir, { recursive: true, force: true });
}

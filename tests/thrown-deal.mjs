#!/usr/bin/env node
// thrown-deal: lathe-shaped handmade goods (pottery, stoneware, turned wood, blown glass) without the client's own
// photographs are dealt the three kit's thrown piece (plan.json big { id: 'thrown-piece', role: 'object', form, glazes,
// beats }), the glazes as the colour idea (glaze-grounds), and the build lines point to assets/three/thrown-piece/;
// other handmade goods keep the photograph rule, and the client's own photographs keep photo-bleed (fix-38b; r18 Halde:
// the only CC0 stoneware at size was museum antiques).
//   TASTE_SKILL_TMP=<dir> node tests/thrown-deal.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const start = path.join(skill, 'scripts', 'start.mjs');
const pi = await import(pathToFileURL(path.join(skill, 'scripts', 'picture-idea.mjs')).href);
const sd = await import(pathToFileURL(path.join(skill, 'scripts', 'scene-deal.mjs')).href);
const ok = (m) => console.log('ok - ' + m);

const HALDE = 'Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups thrown on the wheel and glazed in four colours from local clay and ash. We sell online across Europe and supply restaurants with custom sets.';
for (const b of [HALDE, 'A wood turner in Wales: turned bowls and platters from fallen oak', 'Hand-blown glass vases and tumblers from a studio in Murano', 'Porcelain cups and teapots, thrown on the wheel'])
  assert(pi.latheGoods(b), 'lathe goods: ' + b.slice(0, 50));
for (const b of ['Hand-dyed wool and woven blankets from a weaving studio', 'A sourdough bakery in Leeds', 'Handmade soaps and candles', 'Ceramic tiles for kitchens and bathrooms'])
  assert(!pi.latheGoods(b), 'not lathe goods: ' + b.slice(0, 50));
assert.equal(pi.latheShape(HALDE), 'bowl', 'a bowl when the brief names bowls');
assert.equal(pi.latheShape('tall vases and jugs'), 'vase');
ok('latheGoods and latheShape');

assert.deepEqual(sd.glazesOf(HALDE).map((g) => g.name), ['white', 'celadon', 'amber', 'black'], 'no glaze named: the kit presets, four as the brief counts');
assert.deepEqual(sd.glazesOf('Bowls glazed in celadon, tenmoku and white.').map((g) => g.name), ['white', 'celadon', 'tenmoku'], 'the glazes the brief names');
assert.equal(sd.glazesOf('Cups in three glazes.').length, 3, 'as many as the brief counts');
assert(sd.glazesOf(HALDE).every((g) => /^#[0-9a-f]{6}$/.test(g.hex)), 'each glaze has a hex');
ok('glazesOf');

const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmp, { recursive: true });
const plan = (label, args) => {
  const dir = fs.mkdtempSync(path.join(tmp, 'thrown-' + label + '-'));
  const out = execFileSync(process.execPath, [start, 'plan', '--sections', '6', '--no-record', '--no-recent', ...args], { cwd: dir, encoding: 'utf8', timeout: 180000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
  const p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8'));
  fs.rmSync(dir, { recursive: true, force: true });
  return { out, p };
};
try {
  // Halde as r18 planned it: stand-ins counted, no photographs of the client's own
  for (const seed of ['bec7', 'thrown2', 'thrown3']) {
    const { out, p } = plan('halde', ['--page', 'product', '--trade', 'ceramics', '--brief', HALDE, '--has', 'photo,pictures:8,form', '--seed', seed]);
    assert.equal(p.big.id, 'thrown-piece', seed + ': big thrown-piece, not ' + p.big.id);
    assert.equal(p.big.role, 'object', 'the thrown piece is an object scene');
    assert.equal(p.picture.id, 'three thrown-piece', 'the picture idea is the thrown piece');
    assert.equal(p.colour.id, 'glaze-grounds', 'the glazes are the colour idea');
    assert.equal(p.big.glazes.length, 4, 'four glazes');
    assert.deepEqual(p.big.beats.slice(1, 3), ['throw', 'dip'], 'the beats: the finished piece, throw, dip, then the glazes'); assert.match(p.big.beats[0], /^finished /);
    assert(/assets\/three\/thrown-piece\//.test(out) && /vessel\(\)/.test(out), 'the build lines point to the thrown-piece section and vessel()');
    assert(/opens on the finished/.test(p.big.how) && /wet clay is pulled up/.test(p.big.how) && /dip line climbs/.test(p.big.how), 'how names the beats');
    assert(p.scenes.filter((s, i) => i > 0 && s.ground !== '--p-bg').length >= 2, 'two scenes after the hero off the page ground');
  }
  ok('Halde without photographs of its own: thrown-piece, glaze grounds');

  // the client's own photographs: the photograph carries the goods
  const own = plan('own', ['--page', 'product', '--trade', 'ceramics', '--brief', HALDE + ' We supply our own photographs of every piece.', '--has', 'photo,pictures:12', '--seed', 'bec7']);
  assert.notEqual(own.p.big.id, 'thrown-piece', 'the client\'s photographs: no thrown piece');
  ok('the client\'s own photographs keep photo-bleed (' + own.p.big.id + ')');

  // other handmade goods keep the photograph rule (deal-35: a woven blanket in WebGL reads as CG)
  const weave = plan('weave', ['--page', 'product', '--trade', 'studio', '--brief', 'Website for Loom, hand-woven wool blankets and throws from a small weaving studio.', '--has', 'photo,pictures:6', '--seed', 'w1']);
  assert.notEqual(weave.p.big.id, 'thrown-piece', 'weaving is no thrown piece');
  assert.notEqual(weave.p.colour.id, 'glaze-grounds', 'no glaze grounds without a thrown piece');
  ok('other handmade goods keep their photographs (' + weave.p.big.id + ')');
} finally { /* each plan folder is removed after it is read */ }
console.log('thrown-deal: all passed');

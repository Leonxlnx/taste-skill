#!/usr/bin/env node
// photo-off-subject (9 Dec, gate-36 item 7; r17 Halde): a photograph whose source words (credits.json: the frame's alt,
// the stand-in's title) show another subject than the page's WARNs, and FAILs in the hero or the big piece. A bowl of
// honey on a stoneware page is a picture of honey; a ceramic mug is the subject; a word of the same family counts.
//   TASTE_SKILL_TMP=<dir> node tests/photo-subject.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { photoSubjectChecks } from '../skills/taste-skill/scripts/lib/photo-subject.mjs';

const dir = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'photo-subject-'));
fs.mkdirSync(path.join(dir, 'assets', 'img'), { recursive: true });
const ph = (id, alt, page) => ({ file: `photo-${id}.webp`, files: [`photo-${id}-960.webp`, `photo-${id}.webp`], id, alt, by: 'x', licence: 'CC0', page });
fs.writeFileSync(path.join(dir, 'assets', 'img', 'credits.json'), JSON.stringify({ photos: [
  ph('a', 'Dinnerware setup (Unsplash)', 'https://commons.example/wiki/File:Dinnerware_setup_(Unsplash).jpg'),
  ph('b', 'Honey dipper dripping into a white ceramic bowl of dark honey', 'https://img.example/photos/RQHzRELE2Ss'),
  ph('c', 'Ceramic mug on a wooden tray', 'https://commons.example/wiki/File:Focus_1_(Unsplash).jpg'),
  ph('d', 'Mud games (Unsplash)', 'https://commons.example/wiki/File:Mud_games_(Unsplash).jpg'),
  ph('e', 'Black coffee cup (Unsplash)', 'https://commons.example/wiki/File:Black_coffee_cup_(Unsplash).jpg'),
] }));
const img = (id, alt) => `<img src="assets/img/photo-${id}.webp" srcset="assets/img/photo-${id}-960.webp 960w" alt="${alt}">`;
const html = (heroPic, bigPic) => `<!doctype html><html><body><header class="nav"></header><main>
<section class="hero" id="hero">${img(heroPic, 'Plates in the studio')}</section>
<section id="glazes" data-scene="bleed"><div data-big="photo-bleed">${img(bigPic, 'Our ash glaze')}</div></section>
<section id="cups">${img('c', 'A cup')}${img('d', 'Clay')}${img('e', 'A slate cup')}</section></main></body></html>`;
const opt = { category: 'handmade stoneware tableware', notes: 'Products: plates, bowls, cups\nWhat it is: a stoneware studio that makes plates, bowls and cups\n', brief: '' };

const F = photoSubjectChecks(html('a', 'b'), dir, opt);
const by = (id) => F.find((f) => f.where.includes(`photo-${id}.webp`));
assert.ok(!by('a'), 'dinnerware is plates: ' + JSON.stringify(F));
assert.ok(!by('c'), 'a ceramic mug is the subject: ' + JSON.stringify(F));
assert.equal(by('b')?.sev, 'FAIL', 'honey in the big piece FAILs: ' + JSON.stringify(F));
assert.match(by('b').msg, /a picture of honey/);
assert.match(by('b').where, /the big piece \(photo-bleed\)/);
assert.equal(by('d')?.sev, 'WARN', 'mud games share nothing: ' + JSON.stringify(F));
assert.equal(by('e')?.sev, 'WARN', 'a coffee cup is a picture of coffee: ' + JSON.stringify(F));
const H = photoSubjectChecks(html('e', 'a'), dir, opt);
assert.equal(H.find((f) => f.where.includes('photo-e.webp'))?.sev, 'FAIL', 'the coffee in the hero FAILs: ' + JSON.stringify(H));
// a cafe sells coffee: the coffee cup is its subject
assert.ok(!photoSubjectChecks(html('a', 'a'), dir, { category: 'coffee bar and roastery', notes: '', brief: '' }).some((f) => f.where.includes('photo-e.webp')), 'a cafe shows coffee');
// no credits.json: nothing to read
assert.deepEqual(photoSubjectChecks(html('a', 'b'), path.join(dir, 'nowhere'), opt), []);
// museum-photo (gate-38 item 6): two museum catalogue frames on a living maker's page WARN; one does not; a museum's
// own page does not; a pasta kitchen knows "Making Ravioli-001" as pasta (item 5)
{
  const d2 = path.join(dir, 'm'); fs.mkdirSync(path.join(d2, 'assets', 'img'), { recursive: true });
  fs.writeFileSync(path.join(d2, 'assets', 'img', 'credits.json'), JSON.stringify({ photos: [
    ph('m1', 'Song dynasty bowl, stoneware with celadon glaze, Honolulu Museum of Art 3752.1', 'https://commons.example/wiki/File:Song_bowl.jpg'),
    ph('m2', 'Chris Makrenos, Stoneware Bowl, c. 1941, NGA 19225', 'https://commons.example/wiki/File:Chris_Makrenos,_Stoneware_Bowl,_c._1941,_NGA_19225.jpg'),
    ph('m3', 'Stoneware bowls drying on a shelf in a pottery studio', 'https://img.example/photos/abc'),
    ph('r', 'Making Ravioli-001', 'https://commons.example/wiki/File:Making_Ravioli-001.jpg'),
  ] }));
  const page = (ids) => `<!doctype html><html><body><main><section class="hero"><h1>Stoneware</h1></section><section>${ids.map((i) => img(i, 'A bowl')).join('')}</section></main></body></html>`;
  const M = photoSubjectChecks(page(['m1', 'm2', 'm3']), d2, opt).filter((f) => f.check === 'museum-photo');
  assert.equal(M.length, 1, 'two museum frames on a studio page WARN: ' + JSON.stringify(M));
  assert.equal(M[0].sev, 'WARN'); assert.match(M[0].msg, /^2 photographs come from museum catalogues/); assert.match(M[0].msg, /dynasty|museum/i); assert.match(M[0].msg, /NGA|c\. 1941/);
  assert.ok(!/photo-m3/.test(M[0].where), 'the studio shelf is not a museum frame');
  assert.equal(photoSubjectChecks(page(['m1', 'm3']), d2, opt).filter((f) => f.check === 'museum-photo').length, 0, 'one museum frame is no WARN');
  assert.equal(photoSubjectChecks(page(['m1', 'm2']), d2, { category: 'museum of East Asian ceramics', notes: 'What it is: a museum of stoneware and porcelain', brief: '' }).filter((f) => f.check === 'museum-photo').length, 0, 'a museum shows its collection');
  const R = photoSubjectChecks(page(['r']), d2, { category: 'wine bar and pasta kitchen', notes: 'Products: fresh pasta, the weekly menu, natural wine', brief: '' });
  assert.ok(!R.some((f) => f.check === 'photo-off-subject'), 'ravioli is pasta: ' + JSON.stringify(R));
  console.log('ok - museum-photo: two catalogue frames on a studio page WARN, one does not, a museum passes; "Making Ravioli-001" is pasta');
}
fs.rmSync(dir, { recursive: true, force: true });
console.log('ok - photo-off-subject: honey in the big piece FAILs, coffee in the hero FAILs, mud games and a coffee cup further down WARN; dinnerware, a ceramic mug and a cafe\'s coffee pass');

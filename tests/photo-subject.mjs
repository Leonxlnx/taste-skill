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
fs.rmSync(dir, { recursive: true, force: true });
console.log('ok - photo-off-subject: honey in the big piece FAILs, coffee in the hero FAILs, mud games and a coffee cup further down WARN; dinnerware, a ceramic mug and a cafe\'s coffee pass');

#!/usr/bin/env node
// scene-roles (v2.5.5): data-scene is two things. With one of the seven scene roles (bleed, display, object, screen,
// split, quiet, practical) it is a section's role in the page's film (RULES' contract, lib/composed.mjs); with any other
// value it is the objects kit's mount (product-turntable, exploded-layers, ...), which the effect checks count. A page
// of role sections is no page of shader scenes (ex-b's Valsbu: effect-kind FAILed its eight role sections).
//   - unit: SCENE_ROLES and SCENE_MOUNT; lib/idea.mjs reads a role section's form and skips a mount's
//   - browser (consistency.mjs --quick at 1440 on a place page of role sections): no effect-kind, effects-fit, parts or
//     scenes finding names them; the objects kit's auto mount leaves them alone
//   TASTE_SKILL_TMP=<dir> node tests/scene-roles.mjs [--unit]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { SCENE_ROLES, SCENE_MOUNT } from '../skills/taste-skill/scripts/lib/composed.mjs';
import { builtForms } from '../skills/taste-skill/scripts/lib/idea.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);

assert.deepEqual(SCENE_ROLES, ['bleed', 'display', 'object', 'screen', 'split', 'quiet', 'practical']);
for (const r of SCENE_ROLES) assert(SCENE_MOUNT.includes('[data-scene=' + r + ']'), r);
const card = '<div class="c"><h3>Room</h3><p>Two beds by the window.</p></div>';
const forms = builtForms(`<main><section id="a" data-scene="split"><div>${card}${card}${card}</div></section><section id="b" data-scene="product-turntable"><div>${card}${card}${card}</div></section></main>`);
assert.equal(forms.get('a'), 'three-card-row', 'a role section\'s form is read');
assert(!forms.has('b'), 'an objects-kit mount\'s parts are its own');
const auto = fs.readFileSync(path.join(SKILL, 'assets', 'objects', '_scenes', 'auto.js'), 'utf8');
assert(/ROLES\.includes\(el\.dataset\.scene\)/.test(auto), 'the objects kit\'s auto mount skips role sections');
ok('SCENE_ROLES and SCENE_MOUNT; idea reads a role section\'s form and skips a mount\'s; auto.js leaves roles alone');

if (!process.argv.includes('--unit')) {
  const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'scene-roles-'));
  const photo = fs.readdirSync(path.join(SKILL, 'assets', 'photos', 'img')).find((f) => /-1800\.webp$/.test(f));
  fs.copyFileSync(path.join(SKILL, 'assets', 'photos', 'img', photo), path.join(tmp, 'photo.webp'));
  const sec = (role, id, body) => `<section id="${id}" data-scene="${role}"><div class="wrap">${body}</div></section>`;
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="page-type" content="place"><title>Valsbu: a guesthouse on the fjord in Norway</title><style>
  body{margin:0;font:18px/1.5 system-ui;color:#1d1b18;background:#f3f1ec} .wrap{max-width:1280px;margin:0 auto;padding:0 80px;box-sizing:border-box}
  main>section{padding:128px 0} h1{font-size:72px;margin:0 0 24px} h2{font-size:56px;line-height:1.05;margin:0 0 24px} img{display:block;width:100%;height:auto}
</style></head><body><main>
<section class="hero" id="hero" data-scene="bleed"><div class="wrap"><h1>A guesthouse on the fjord</h1><p>Eight rooms in Valsbu, Norway, from 1,100 NOK a night.</p><p><a href="#book">Book a room</a></p></div></section>
${sec('quiet', 'morning', '<h2>Mornings start slow</h2><p>Coffee on the jetty at seven.</p>')}
${sec('bleed', 'rooms', '<img src="photo.webp" width="1800" height="1200" alt="A room over the water">')}
${sec('display', 'height', '<h2>1,100 metres up</h2>')}
${sec('object', 'kettle', '<img src="photo.webp" width="1800" height="1200" alt="The kettle on the stove">')}
${sec('screen', 'app', '<h2>Your stay on your phone</h2>')}
${sec('split', 'sauna', '<h2>The sauna</h2><p>Wood fired, by the water.</p>')}
${sec('practical', 'book', '<h2>Book a room</h2><p>Write and we answer within a day.</p><p><a href="#book">Book a room</a></p>')}
</main><footer><div class="wrap"><p>Valsbu Gjestehus, Valsbu, Norway</p></div></footer></body></html>`;
  fs.writeFileSync(path.join(tmp, 'index.html'), page);
  const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(tmp, 'index.html'), '--quick', '--type', 'place', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(tmp, 'prof'), '--out', path.join(tmp, 'out'), '--no-study', '--no-rules', '--no-motion', '--no-finish'], tmp, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(String(r.error || r.stderr).slice(0, 600));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  const F = rep.widths.flatMap((w) => w.findings).filter((f) => ['effect-kind', 'effects-fit', 'parts', 'scenes', 'webgl'].includes(f.check) || /data-scene/.test(f.msg || ''));
  assert.deepEqual(F.map((f) => `${f.sev} ${f.check} ${String(f.msg).slice(0, 140)}`), [], 'no effect finding on role sections');
  ok('a place page of eight role sections draws no effect-kind, effects-fit, parts or scenes finding');
  fs.rmSync(tmp, { recursive: true, force: true });
}

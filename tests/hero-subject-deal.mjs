#!/usr/bin/env node
// hero-subject-deal: the hero shows the subject (fix-38 item 5). A place, product or service page with photographs in
// hand or to find is dealt no made ground (light and shadow, plaster) as its hero idea (r18 Osteria: window light on
// grey, no food, no room); a software hero's screen is dealt one of four treatments on the dark or the brand ground,
// never the pale headline over a screenshot (r17 and r18 Tracewell).
//   node tests/hero-subject-deal.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const pi = await import(pathToFileURL(path.join(skill, 'scripts', 'picture-idea.mjs')).href);
const sd = await import(pathToFileURL(path.join(skill, 'scripts', 'scene-deal.mjs')).href);
const ok = (m) => console.log('ok - ' + m);

const OSTERIA = 'Website for Osteria Lume, our wine bar and pasta kitchen in Leipzig-Plagwitz. Fresh pasta made every afternoon, a short menu that changes weekly, about 120 natural wines, 40 seats. Open Tuesday to Saturday from 18:00, afternoon light through the windows.';
for (const page of ['place', 'product', 'service']) {
  const c = pi.pictureCandidates({ page, brief: OSTERIA, has: ['photo'], photoPage: true });
  assert(!c.some((x) => x.family === 'ground'), page + ': a made ground dealt as the hero idea beside photographs: ' + c.map((x) => x.id).join(', '));
  assert(c.some((x) => x.family === 'photo'), page + ': the photograph is dealt');
}
// (no photograph can open the page: the grounds stay possible)
const none = pi.pictureCandidates({ page: 'place', brief: OSTERIA, has: ['photo'], photoPage: true, noPhotoHero: true });
assert(none.some((x) => x.family === 'ground' || x.family === 'type'), 'no photograph can open it: a ground or type idea stays');
ok('a place, product or service page with photographs opens on them, never on a made ground');

const seen = new Set();
for (let s = 0; s < 40; s++) {
  const big = sd.dealBig({ page: 'software', brief: 'Website for Tracewell, a trace viewer', picture: { id: 'screen', family: 'screen' }, heroRow: 'hero', seed: 'sw' + s, brandOk: s % 2 === 0 });
  assert.equal(big.id, 'screen'); assert(big.inHero);
  assert(/; in the hero: .*never a pale headline over a screenshot/.test(big.how), 'the treatment is in big.how: ' + big.how);
  assert(['--p-inv-bg', '--p-accent'].includes(big.heroGround), 'the hero ground is dark or brand: ' + big.heroGround);
  if (big.heroGround === '--p-accent') assert(s % 2 === 0, 'the brand ground only where the accent can carry it');
  seen.add(big.how.split('; in the hero: ')[1].split(' ').slice(0, 4).join(' '));
  const scenes = [{ id: 'hero', role: 'screen' }, { id: 'a', role: 'split' }, { id: 'b', role: 'screen' }, { id: 'c', role: 'quiet' }, { id: 'd', role: 'practical' }];
  const light = sd.sceneGrounds(scenes, big, { idea: 'colour-blocks', dark: false });
  assert.equal(light[0], big.heroGround, 'a light palette: the hero on the dealt ground');
  const dark = sd.sceneGrounds(scenes, big, { idea: 'dark-stage', dark: true });
  if (big.heroGround === '--p-inv-bg') assert.equal(dark[0], '--p-bg', 'a dark palette is the dark ground already');
}
assert(seen.size >= 3, 'the treatments rotate: ' + [...seen].join(' | '));
// a screen later on the page keeps its own how (no hero treatment)
const later = sd.dealBig({ page: 'software', brief: 'x', picture: { id: 'type wordmark', family: 'type' }, turnRow: 'demo', seed: 1 });
assert(!later.heroGround && !/in the hero:/.test(later.how), 'a screen off the hero takes no hero treatment');
ok('software screen heroes rotate over ' + seen.size + ' treatments on the dark or brand ground');
// fix-38 item 7: the back half changes once more and the close calls back to the big piece
{
  const scenes = [{ id: '#top', role: 'screen' }, { id: '#read', role: 'split' }, { id: '#found', role: 'quiet' }, { id: '#otel', role: 'screen' }, { id: '#pricing', role: 'practical' }, { id: '#faq', role: 'practical' }, { id: '#close', role: 'quiet' }];
  const rows = [{ family: 'hero' }, { family: 'split' }, { family: 'editorial-statement' }, { family: 'wide-product-view' }, { family: 'pricing' }, { family: 'faq' }, { family: 'closing-action' }];
  const b = sd.backHalf(scenes, rows, { id: 'screen', row: '#top' }, { page: 'software', brief: 'a trace viewer, 9 dollars per seat a month' });
  assert.equal(b.second.row, '#pricing'); assert(/price follows a slider of seats \(the brief bills by the seat\)/.test(b.second.how), b.second.how);
  // clean-4 item 5 (r22 Tracewell, "a hosted version from 20 dollars a month"): no billing unit in the brief, no price slider
  for (const brief of ['a trace viewer', 'free for teams; a hosted version from 20 dollars a month']) {
    const nb = sd.backHalf(scenes, rows, { id: 'screen', row: '#top' }, { page: 'software', brief });
    assert(!/price follows/.test(nb.second?.how || ''), brief + ': ' + JSON.stringify(nb.second));
  }
  assert.deepEqual([sd.billingUnit('from $12/user'), sd.billingUnit('25 euros a guest'), sd.billingUnit('$0.20 per GB'), sd.billingUnit('20 dollars a month'), sd.billingUnit('a private room for up to 14')],
    [{ one: 'user', many: 'users' }, { one: 'guest', many: 'guests' }, { one: 'GB', many: 'GB' }, null, null]);
  assert.equal(b.callback.row, '#close'); assert(/calls back to screen: the screen’s last state/.test(b.callback.how), b.callback.how);
  const halde = sd.backHalf([{ id: '#hero', role: 'object' }, { id: '#glazes', role: 'bleed' }, { id: '#collection', role: 'object' }, { id: '#clay', role: 'quiet' }, { id: '#restaurants', role: 'practical' }, { id: '#close', role: 'quiet' }],
    [{ family: 'hero' }, { family: 'photo-gallery' }, { family: 'product-shelf' }, { family: 'editorial-statement' }, { family: 'booking', shows: 'the quote form for a restaurant set' }, { family: 'closing-action' }],
    { id: 'thrown-piece', row: '#hero', glazes: [{ name: 'white' }, { name: 'black' }] }, { page: 'product', brief: 'plates, bowls and cups' });
  assert.equal(halde.second.row, '#restaurants'); assert(/set sheet assembles in the chosen glaze/.test(halde.second.how), halde.second.how);
  assert(/last glaze \(black\)/.test(halde.callback.how), halde.callback.how);
  const short = sd.backHalf([{ id: 'a', role: 'bleed' }, { id: 'b', role: 'quiet' }, { id: 'c', role: 'split' }, { id: 'd', role: 'object' }, { id: 'e', role: 'quiet' }], [], { id: 'photo-bleed', row: 'a' }, { page: 'place' });
  assert(short.second && /smaller held beat/.test(short.second.how) && short.callback.row === 'e', JSON.stringify(short));
  ok('the back half: a transforming practical scene (a price slider only where the brief bills by a unit) or a smaller held beat, and a close that calls back');
}
console.log('hero-subject-deal: all passed');

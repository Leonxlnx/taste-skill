#!/usr/bin/env node
// picture-deal: the plan's picture idea, word budget, scale change and wordmark (scripts/picture-idea.mjs), and the spread
// of picture ideas, architectures and grounds over seeded deals. Pure deals, plus one start.mjs plan run.
//   TASTE_SKILL_TMP=<dir> node tests/picture-deal.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const pi = await import(pathToFileURL(path.join(skill, 'scripts', 'picture-idea.mjs')).href);
const ar = await import(pathToFileURL(path.join(skill, 'scripts', 'architecture.mjs')).href);
const ok = (m) => console.log('ok - ' + m);
const hx = (x) => createHash('sha1').update(String(x)).digest('hex').slice(0, 16);   // seeds as start.mjs makes them (16 hex)
const ids = (o) => pi.pictureCandidates(o).map((c) => c.id);

// ---------------------------------------------------------------- the rules of the deal
{
  const shore = { page: 'place', brief: 'guesthouse on the dyke by the tidal flats', sections: 7 };
  assert(ids(shore).some((id) => id.startsWith('drawn ')), 'a shore brief without photographs can be drawn');
  assert(!ids({ ...shore, has: 'photo' }).some((id) => id.startsWith('drawn ')), 'never a drawing on a page with photographs');
  assert(!ids({ ...shore, photoPage: true }).some((id) => id.startsWith('drawn ')), 'never a drawing beside stand-in photographs');
  assert(!ids({ ...shore, has: 'art' }).some((id) => id.startsWith('drawn ')), 'one hand: supplied art keeps the drawing out');
  assert(!ids({ page: 'service', brief: 'brand design studio', has: 'photo' }).includes('ground mark'), 'the mark crop (a drawn svg) never beside photographs');
  assert(ids({ page: 'service', brief: 'brand design studio' }).includes('ground mark'), 'the mark crop on a page without photographs');
  const bottle = { page: 'product', brief: 'olive oil from one grove in a glass bottle' };
  assert(ids(bottle).includes('three product-turn'), 'a bottle can turn in 3D');
  assert(!ids({ ...bottle, has: 'photo' }).includes('three product-turn'), 'never a 3D product beside photographs of it');
  assert(!ids({ page: 'service', brief: 'architecture studio for houses' }).some((id) => id.startsWith('three ')), 'three only for the briefs its index names');
  const all = pi.pictureCandidates({ page: 'place', brief: 'paper limewash plaster bookbinder letterpress hotel', has: 'photo' });
  assert(!all.some((c) => c.id === 'ground paper' || c.id === 'ground limewash'), 'a surface never carries a hero alone');
  assert(all.some((c) => c.id === 'photo beside limewash' || c.id === 'photo beside paper'), 'a surface stands beside the photograph');
  assert(!ids({ page: 'place', brief: 'cafe with glaze and perforated metal' }).some((id) => /glaze|perforated/.test(id)), 'cut grounds are never dealt');
  assert(!ids({ page: 'software', brief: 'api client', accent: '#e8562a' }).includes('ground flow'), 'flow never on a warm accent');
  assert(ids({ page: 'software', brief: 'api client', accent: '#2f6fd6' }).includes('ground flow'), 'flow on a cool accent');
  assert(!ids({ page: 'software', brief: 'api client for teams' }).includes('ground dots'), 'dots only when the brief counts or monitors');
  assert(ids({ page: 'software', brief: 'monitoring that counts failed jobs' }).includes('ground dots'), 'dots when the brief monitors');
  assert(!ids({ page: 'place', brief: 'night bar' }).some((id) => /ground (flow|bars|dots)/.test(id)), 'WebGL grounds only on tech pages');
  assert(!ids({ page: 'place', brief: 'garden terrace cafe', dark: true }).includes('ground leaves'), 'a light-only ground never on a dark hero');
  const field = ids({ page: 'software', brief: 'cli that deploys preview builds', has: 'ui', heroField: true });
  assert(!field.some((id) => /^(ground|three|drawn) /.test(id)) && field.includes('screen'), 'a gradient, effect or scene on the hero keeps grounds, 3D and drawings out: ' + field);
  assert(!pi.dealPicture({ page: 'place', brief: 'bakery', sections: 9, seed: 'c', closeField: true }).returns.includes('the close'), 'a gradient on the close keeps the return off the close');
  ok('rules: no drawing beside photographs or art, 3D only where its index names the subject and no photographs of it, surfaces beside a photograph only, cut grounds never, flow on cool accents, dots when counting, WebGL on tech, light grounds on light pages');
}
{
  const small = pi.dealPicture({ page: 'place', brief: 'bakery on the corner', sections: 5, seed: 'a' });
  assert.deepEqual(small.returns, ['the close'], 'a page of five sections keeps one moment');
  const big = pi.dealPicture({ page: 'place', brief: 'bakery on the corner', sections: 9, seed: 'a' });
  assert.equal(big.returns.length, 2, 'a page of nine comes back twice');
  assert.equal(pi.dealPicture({ page: 'place', brief: 'bakery', sections: 7, seed: 'x' }).pick.id, pi.dealPicture({ page: 'place', brief: 'bakery', sections: 7, seed: 'x' }).pick.id, 'the same seed, the same idea');
  const b = pi.wordBudget(7);
  assert.equal(b.screens, 7); assert.equal(b.target, 280); assert.equal(b.lo, 260); assert.equal(b.hi, 340); assert.equal(b.warn, 350);
  assert.equal(pi.wordBudget(10).screens, 8, 'eight screens at most (the studied pages: 7.5)');
  assert.equal(pi.wordBudget(4).target, 160, 'four sections, 160 words');
  const wm = pi.dealWordmark({ page: 'place', brief: 'osteria', face: 'Fraunces', seed: 1 });
  assert(wm.over && wm.face !== 'Fraunces', 'an overused display face is swapped for the wordmark');
  assert.equal(pi.dealWordmark({ page: 'place', brief: 'set in Fraunces', face: 'Fraunces', seed: 1 }).face, 'Fraunces', 'a face the brief names stays');
  assert(pi.dealWordmark({ page: 'software', face: 'Geist', seed: 1 }).quiet, 'software takes a quiet wordmark move');
  const cs = pi.capShares([10, 1, 1, 1, 1]);
  assert(cs[0] / cs.reduce((s, w) => s + w, 0) <= 0.3 + 1e-9, 'capShares holds the cap');
  assert.deepEqual(pi.capShares([5, 1]), [5, 1], 'a pool of two is left as it is');
  ok('moments by page size, seeded, word budget 280 (260 to 340, WARN past 350) for seven screens, the wordmark avoids overused faces, the cap holds');
}

// ---------------------------------------------------------------- the spread: 40 seeded deals in each of eight kinds
const CASES = [
  { k: 'restaurant', page: 'place', has: 'photo', story: 'day-with-it', briefs: ['osteria with fresh pasta and natural wine on a harbour street', 'neighbourhood bistro, seasonal menu, wine bar, open kitchen', 'ramen bar with twelve seats on a market corner', 'seafood restaurant at the harbour with oysters and a terrace'] },
  { k: 'guesthouse', page: 'place', has: '', story: 'day-with-it', briefs: ['guesthouse on the dyke by the tidal flats, eleven rooms', 'mountain hut on the trail with rooms and breakfast', 'small hotel in the old town with a garden courtyard', 'summer house to rent by the lake with a sauna'] },
  { k: 'ceramics', page: 'product', has: '', story: 'chapters', briefs: ['stoneware ceramics studio, glazed bowls and vases', 'handmade pottery, plates and cups in four glazes', 'porcelain tableware made in a small studio', 'ceramic vases thrown on the wheel, ash glaze'] },
  { k: 'drinks', page: 'product', has: '', story: 'claim-proofs', briefs: ['olive oil from one grove in a glass bottle', 'craft soda in cans, ginger and lemon', 'small batch gin distilled by the coast', 'honey in jars from mountain meadows'] },
  { k: 'devtool', page: 'software', has: 'ui', story: 'problem-turn', briefs: ['devtool for code review that shows what changed before you merge', 'cli that deploys preview builds for every commit', 'monitoring for background jobs, counts failures and retries', 'api client for teams, requests and environments in one place'] },
  { k: 'hardware', page: 'tech', has: '', story: 'claim-proofs', briefs: ['repairable bluetooth speaker with modular parts inside', 'air quality sensor for classrooms that counts particles', 'a field recorder device with replaceable battery', 'smart lamp hardware with open firmware'] },
  { k: 'studio', page: 'service', has: '', story: 'work-path', briefs: ['architecture studio for houses and interiors', 'brand design studio, identities and editorial work', 'landscape architects for gardens and courtyards', 'photography studio for food and interiors'] },
  { k: 'game', page: 'gaming', has: '', story: 'chapters', briefs: ['cozy island farming game with a seasons map', 'pixel roguelike in a sunken city', 'puzzle game about a lighthouse keeper', 'racing game on mountain passes'] },
];
const N = 40, LIMIT = 0.35, seen = new Set(), report = [];
for (const c of CASES) {
  const pic = {}, arch = {}, archOpen = {}, gr = {};
  let open = 0;
  const rp = [], ra = [];
  for (let s = 1; s <= N; s++) {
    const brief = c.briefs[s % c.briefs.length], sections = 6 + (s % 4), seed = hx(c.k + s);
    const d = pi.dealPicture({ page: c.page, brief, has: c.has, sections, seed, accent: '#2f6fd6', recent: rp });
    rp.push(d.pick.id);
    const a = ar.dealArchitecture({ page: c.page, story: c.story, sections, brief, seed, recent: ra });
    ra.push(a.pick.id);
    pic[d.pick.id] = (pic[d.pick.id] || 0) + 1;
    arch[a.pick.id] = (arch[a.pick.id] || 0) + 1;
    if (a.pool.length >= 3) { open++; archOpen[a.pick.id] = (archOpen[a.pick.id] || 0) + 1; }
    if (d.pick.ground) gr[d.pick.ground] = (gr[d.pick.ground] || 0) + 1;
    seen.add(d.pick.family); seen.add(d.pick.id); if (a.pick.id !== 'classic-stack') seen.add('architecture ' + a.pick.id);
  }
  const top = (o) => Object.entries(o).sort((x, y) => y[1] - x[1]);
  const [pTop, pN] = top(pic)[0], [gTop, gN] = top(gr)[0] || ['none', 0];
  assert(pN / N <= LIMIT, `${c.k}: the picture idea ${pTop} takes ${pN} of ${N} deals (35% at most): ${JSON.stringify(pic)}`);
  assert(gN / N <= LIMIT, `${c.k}: the ground ${gTop} takes ${gN} of ${N} deals (35% at most): ${JSON.stringify(gr)}`);
  if (open >= 10) { const [aTop, aN] = top(archOpen)[0]; assert(aN / open <= 0.5, `${c.k}: the architecture ${aTop} takes ${aN} of the ${open} deals where three or more fit: ${JSON.stringify(archOpen)}`); }
  assert(Object.keys(pic).length >= 4, `${c.k}: only ${Object.keys(pic).length} picture ideas over ${N} deals`);
  report.push(`${c.k} ${pTop} ${pN}/${N}, ground ${gTop} ${gN}, architecture ${top(arch).map(([k, v]) => k + ' ' + v).join(' ')}`);
}
for (const must of ['photo', 'ground', 'three', 'drawn', 'type', 'screen', 'photo duotone', 'three product-turn', 'three terrain-flyover', 'three exploded-assembly', 'type wordmark', 'type page-word'])
  assert(seen.has(must), 'never dealt over the eight kinds: ' + must);
assert([...seen].some((x) => x.startsWith('architecture ')), 'no architecture other than the classic stack was dealt');
ok('spread over 8 kinds x 40 seeded deals (with the machine\'s recent deals): no picture idea or ground above 35% in a kind, at least four ideas in each, every kit dealt where it fits\n    ' + report.join('\n    '));

// ---------------------------------------------------------------- the plan prints the lines and keeps the keys
{
  const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
  const dir = fs.mkdtempSync(path.join(tmp, 'picture-deal-'));
  try {
    const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', '--page', 'product', '--sections', '7', '--brief', 'stoneware ceramics studio, glazed bowls and vases', '--seed', 'pd1', '--no-record', '--no-recent', '--name', 'Halde'], { cwd: dir, encoding: 'utf8', timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    for (const k of ['picture', 'words', 'scale', 'wordmark']) assert(new RegExp('^  ' + k + ' +\\S', 'm').test(out), 'the plan prints its ' + k + ' line');
    assert(/^ +make: /m.test(out) && /^ +returns: /m.test(out), 'the picture line says how it is made and where it returns');
    assert(/type\.mjs wordmark --name "Halde"/.test(out), 'the wordmark command carries the name');
    assert(/type\.mjs check index\.html/.test(out), 'the then line names the type check');
    const plan = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8'));
    assert(plan.picture?.id && plan.words?.warn && plan.scale && plan.wordmark?.face, 'plan.json keeps picture, words, scale and wordmark');
    ok('start.mjs plan prints picture, words, scale and wordmark (' + plan.picture.id + ', ' + plan.words.target + ' words, ' + plan.scale + ', ' + plan.wordmark.face + ') and keeps them in plan.json');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
console.log('picture-deal: all checks passed');

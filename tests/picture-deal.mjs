#!/usr/bin/env node
// picture-deal: the plan's picture idea, word budget, scale change and wordmark (scripts/picture-idea.mjs), and the spread
// of picture ideas, architectures and grounds over seeded deals. Pure deals, plus one start.mjs plan run.
//   TASTE_SKILL_TMP=<dir> node tests/picture-deal.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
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
  const shore = { page: 'place', brief: 'mountain hut on the trail above the valley', sections: 7 };
  // (fix-39 deal item 1: a place opens on a photograph of the place, never a drawn valley or a map; the drawn ideas stay
  // for service and product pages without photographs)
  assert(!ids(shore).some((id) => id.startsWith('drawn ')) && ids(shore).includes('photo'), 'a place without photographs opens on stand-in photographs of the place, never a drawing: ' + ids(shore));
  assert(ids({ page: 'service', brief: 'a farm that delivers vegetables from the valley', sections: 7 }).some((id) => id.startsWith('drawn ')), 'a service brief without photographs can still be drawn');
  assert(!ids({ page: 'place', brief: 'guesthouse on the dyke by the tidal flats, a bakery on the street corner' }).some((id) => /drawn scene (shore|street)/.test(id)), 'shore and street are never a hero idea (they read as stock)');
  assert(!ids({ page: 'software', brief: 'api client', has: 'ui' }).includes('ground screen'), 'the screen ground is the screen idea, not a second ground');
  assert.deepEqual(ids({ page: 'place', brief: 'bakery', sceneHero: true }), ['scene'], 'a scene hero is its own picture');
  assert(!ids({ page: 'place', brief: 'bakery', slotHero: true }).some((id) => id.startsWith('type ')), 'a hero with a picture slot takes no type idea');
  assert.deepEqual(ids({ page: 'place', brief: '', slotHero: true }), ['photo'], 'nothing in hand or in the brief: stand-in photographs, never an empty deal');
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
  assert(!ids({ page: 'software', brief: 'api client that streams realtime data', accent: '#e8562a' }).includes('ground flow'), 'flow never on a warm accent');
  assert(ids({ page: 'software', brief: 'api client that streams realtime data', accent: '#2f6fd6' }).includes('ground flow'), 'flow on a cool accent');
  assert(!ids({ page: 'software', brief: 'api client for teams' }).includes('ground dots'), 'dots only when the brief counts or monitors');
  // (fix-33a, r16 Fieldnote: every cued idea only on its cue; bars only for speed, launches or deploys)
  const fieldnote = 'Website for Fieldnote, a notes app for UX researchers. You record or upload interviews, it transcribes them, you tag moments, and it shows which tags come up across all your sessions. Mac app and web, 12 euros a month, teams 10 euros per seat.';
  assert(!ids({ page: 'software', brief: fieldnote, has: 'ui' }).some((id) => /ground (bars|flow|dots)/.test(id)), 'a notes app names no speed, stream or count: no shader ground: ' + ids({ page: 'software', brief: fieldnote, has: 'ui' }));
  assert(ids({ page: 'software', brief: 'cli that deploys preview builds for every commit' }).includes('ground bars'), 'bars on deploys');
  assert(!ids({ page: 'product', brief: 'a quiet desk fan in three colours, aluminium body', has: 'photo' }).includes('photo duotone'), 'duotone only on its cue (two tones hide the colours a product is sold in)');
  assert(!ids({ page: 'product', brief: 'handmade stoneware, glazed in four colours', has: 'photo' }).includes('photo duotone'), 'no duotone on a pottery: two tones hide its glazes (9 Dec, r17 Halde)');
  assert(!ids({ page: 'service', brief: 'a theatre festival with a printed programme and a museum night', has: 'photo' }).includes('photo duotone'), 'no duotone on culture words: photographs keep their own colour (clean-6a item 2, r23 Feld)');
  assert(ids({ page: 'service', brief: 'a theatre festival whose posters are printed in duotone', has: 'photo' }).includes('photo duotone'), 'duotone when the brief asks for it by name');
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
  const big = pi.dealPicture({ page: 'place', brief: 'bakery on the corner', has: 'photo', sections: 9, seed: 'a', force: 'photo' });
  assert.equal(pi.dealPicture({ page: 'service', brief: 'an independent type foundry', has: '', sections: 9, seed: 'a', force: 'type wordmark' }).returns.length, 1, 'a type idea comes back once');
  assert.equal(big.returns.length, 2, 'a page of nine comes back twice');
  assert.equal(pi.dealPicture({ page: 'place', brief: 'bakery', sections: 7, seed: 'x' }).pick.id, pi.dealPicture({ page: 'place', brief: 'bakery', sections: 7, seed: 'x' }).pick.id, 'the same seed, the same idea');
  const b = pi.wordBudget(7);
  // (clean-5 item 4: a section runs 0.85 to 1.4 screens, about 1.1; the held stage 2 to 4, about 3)
  assert.equal(b.screens, 7.5); assert.equal(b.target, 280); assert.equal(b.lo, 260); assert.equal(b.hi, 340); assert.equal(b.warn, 350);
  assert.equal(pi.wordBudget(7, { held: true }).screens, 9.5, 'six sections and a held stage of three screens');
  assert.equal(pi.wordBudget(7, { held: true }).target, 280, 'the held stage adds scroll, not words');
  assert.equal(pi.wordBudget(10).screens, 11, 'ten sections of about 1.1 screens');
  assert.equal(pi.wordBudget(10).target, 320, 'eight sections\' words at most (the studied pages: about 290)');
  assert.equal(pi.wordBudget(4).target, 160, 'four sections, 160 words');
  // (clean-8a item 3: the name in the page's own face, a serif display face's sans sibling where the page does not call
  // for a serif; no swap to another face because the page's is overused)
  const wm = pi.dealWordmark({ page: 'place', brief: 'osteria', face: 'Fraunces', seed: 1 });
  assert(wm.sibling && wm.face === 'Figtree', 'a serif display face on a page that does not call for one draws the name in its sans sibling: ' + JSON.stringify(wm));
  assert.equal(pi.dealWordmark({ page: 'place', brief: 'set in Fraunces', face: 'Fraunces', seed: 1 }).face, 'Fraunces', 'a face the brief names stays');
  assert.equal(pi.dealWordmark({ page: 'software', brief: 'a trace tool', face: 'Onest', seed: 1 }).face, 'Onest', 'an overused face is still the page\'s own');
  assert(pi.dealWordmark({ page: 'software', face: 'Geist', seed: 1 }).quiet, 'software takes a quiet wordmark move');
  const cs = pi.capShares([10, 1, 1, 1, 1]);
  assert(cs[0] / cs.reduce((s, w) => s + w, 0) <= 0.3 + 1e-9, 'capShares holds the cap');
  assert.deepEqual(pi.capShares([5, 1]), [5, 1], 'a pool of two is left as it is');
  ok('moments by page size, seeded, word budget 280 (260 to 340, WARN past 350) for seven screens, the wordmark in the page’s own face, the cap holds');
}

// ---------------------------------------------------------------- the spread: 40 seeded deals in each of nine kinds
const CASES = [
  { k: 'restaurant', page: 'place', has: 'photo', story: 'day-with-it', minIdeas: 1, limit: 1, briefs: ['osteria with fresh pasta and natural wine on a harbour street', 'neighbourhood bistro, seasonal menu, wine bar, open kitchen', 'ramen bar with twelve seats on a market corner', 'seafood restaurant at the harbour with oysters and a terrace'] },
  { k: 'guesthouse', page: 'place', has: '', story: 'day-with-it', limit: 0.45, briefs: ['guesthouse on the dyke by the tidal flats, eleven rooms', 'mountain hut on the trail with rooms and breakfast', 'small hotel in the old town with a garden courtyard', 'summer house to rent by the lake with a sauna'] },
  { k: 'ceramics', page: 'product', has: '', story: 'chapters', limit: 0.6, minIdeas: 3, briefs: ['stoneware ceramics studio, glazed bowls and vases', 'handmade pottery, plates and cups in four glazes', 'porcelain tableware made in a small studio', 'ceramic vases thrown on the wheel, ash glaze'] },
  { k: 'drinks', page: 'product', has: '', story: 'claim-proofs', limit: 0.55, briefs: ['olive oil from one grove in a glass bottle', 'craft soda in cans, ginger and lemon', 'small batch gin distilled by the coast', 'honey in jars from mountain meadows'] },
  { k: 'devtool', page: 'software', has: 'ui', story: 'problem-turn', screen: true, briefs: ['devtool for code review that shows what changed before you merge', 'cli that deploys preview builds for every commit', 'monitoring for background jobs, counts failures and retries', 'api client for teams, requests and environments in one place'] },
  { k: 'hardware', page: 'tech', has: '', story: 'claim-proofs', briefs: ['repairable bluetooth speaker with modular parts inside', 'air quality sensor for classrooms that counts particles', 'a field recorder device with replaceable battery', 'smart lamp hardware with open firmware'] },
  { k: 'studio', page: 'service', has: '', story: 'work-path', limit: 0.5, minIdeas: 3, briefs: ['architecture studio for houses and interiors', 'brand design studio, identities and editorial work', 'landscape architects for gardens and courtyards', 'photography studio for food and interiors'] },
  // (a page with photographs takes its treatments on their cue; a game no longer takes the flow shader on no word, so
  // its own drawn world leads at up to 45%: fix-33a)
  { k: 'culture', page: 'service', has: 'photo', story: 'chapters', minIdeas: 3, limit: 0.6 /* clean-1 item 3: the terrain flyover left this pool; clean-6a item 2: so did the duotone, the plain photograph takes its share */, briefs: ['a music festival by the river with three stages', 'a record label and print shop for zines', 'a small theatre with a museum of its posters', 'a foundation that publishes a yearly report on schools'] },
  { k: 'letters', page: 'service', has: '', story: 'catalogue-argued', typeBrand: true, limit: 0.6, minIdeas: 2, briefs: ['an independent type foundry with six typefaces', 'a writer and essayist with three books and a newsletter', 'a lettering studio that draws wordmarks', 'a small press that publishes poetry'] },
  { k: 'game', page: 'gaming', has: '', story: 'chapters', limit: 0.45, briefs: ['cozy island farming game with a seasons map', 'pixel roguelike in a sunken city', 'puzzle game about a lighthouse keeper', 'racing game on mountain passes'] },
];
const N = 40, LIMIT = 0.35, SHOW = process.env.SHOW_SPREAD, seen = new Set(), report = [];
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
  // (software with its product UI: the screen every time, the variety is in the window heroes; fix-33a, r16 Fieldnote)
  // (a place, product, service or portfolio: never a type idea, a type brand apart; what is left may be the photograph
  // alone, and the variety is then in the hero templates and the big piece: fix-33a item 7)
  if (['place', 'product', 'service'].includes(c.page) && !c.typeBrand) assert(!Object.keys(pic).some((id) => id.startsWith('type ')), `${c.k}: a type idea on a page that shows its subject: ${JSON.stringify(pic)}`);
  if (c.screen) { assert.deepEqual(Object.keys(pic), ['screen'], `${c.k}: software with its UI in hand deals the screen every time: ${JSON.stringify(pic)}`); report.push(`${c.k} screen ${pN}/${N} (the UI in hand), architecture ${top(arch).map(([k, v]) => k + ' ' + v).join(' ')}`); continue; }
  if (SHOW) { console.log(c.k, JSON.stringify(pic)); continue; }
  assert(pN / N <= (c.limit || LIMIT), `${c.k}: the picture idea ${pTop} takes ${pN} of ${N} deals (35% at most): ${JSON.stringify(pic)}`);
  assert(gN / N <= (c.limit || LIMIT), `${c.k}: the ground ${gTop} takes ${gN} of ${N} deals (35% at most): ${JSON.stringify(gr)}`);
  if (open >= 10) { const [aTop, aN] = top(archOpen)[0]; assert(aN / open <= 0.5, `${c.k}: the architecture ${aTop} takes ${aN} of the ${open} deals where three or more fit: ${JSON.stringify(archOpen)}`); }
  assert(Object.keys(pic).length >= (c.minIdeas || 4), `${c.k}: only ${Object.keys(pic).length} picture ideas over ${N} deals`);
  report.push(`${c.k} ${pTop} ${pN}/${N}, ground ${gTop} ${gN}, architecture ${top(arch).map(([k, v]) => k + ' ' + v).join(' ')}`);
}
// (clean-1 item 3: no 3D piece on a place or a service, so the terrain flyover, whose kinds are those two, is never dealt)
// (photo duotone is dealt only when a brief names it: clean-6a item 2)
for (const must of ['photo', 'ground', 'three', 'drawn', 'type', 'screen', 'drawn scene valley', 'three product-turn', 'three exploded-assembly', 'type wordmark', 'type page-word'])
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
    // (clean-1 item 2: the plan deals no picture returns, so no returns line; picture-idea.mjs still names where one would go)
    assert(/^ +make: /m.test(out) && !/^ +returns: /m.test(out), 'the picture line says how it is made, and no return');
    assert(/type\.mjs wordmark --name "Halde"/.test(out), 'the wordmark command carries the name');
    assert(/type\.mjs check index\.html/.test(out), 'the then line names the type check');
    const plan = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8'));
    assert(plan.picture?.id && plan.words?.warn && plan.scale && plan.wordmark?.face, 'plan.json keeps picture, words, scale and wordmark');
    ok('start.mjs plan prints picture, words, scale and wordmark (' + plan.picture.id + ', ' + plan.words.target + ' words, ' + plan.scale + ', ' + plan.wordmark.face + ') and keeps them in plan.json');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

// ---------------------------------------------------------------- one hero, one story: 40 plans whose hero lines agree
{
  const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
  const root2 = fs.mkdtempSync(path.join(tmp, 'picture-hero-'));
  const CONF = [['software', 'ui', 'a code review tool that shows what changed between builds'], ['software', '', 'scheduling for physiotherapy practices'], ['tech', 'ui', 'monitoring that counts failed background jobs'], ['tech', '', 'a repairable speaker with modular parts inside'],
    ['product', '', 'stoneware bowls and vases in four ash glazes'], ['product', 'photo', 'olive oil from one grove in a glass bottle'], ['place', 'photo', 'an osteria with fresh pasta on a harbour street'], ['place', '', 'a mountain hut on the trail above the valley'],
    ['service', 'photo', 'an architecture studio for houses and interiors'], ['service', '', 'a brand design studio for identities']];
  const bad = [], fam = {};
  try {
    for (let i = 0; i < 40; i++) {
      const [page, has, brief] = CONF[i % CONF.length];
      const dir = fs.mkdtempSync(path.join(root2, 'p-'));
      const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', '--page', page, ...(has ? ['--has', has] : []), '--sections', String(6 + (i % 4)), '--brief', brief, '--seed', hx('hero' + i), '--no-record', '--no-recent', '--name', 'Halde'], { cwd: dir, encoding: 'utf8', timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
      const p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8'));
      const heroLine = (out.match(/^  hero  .*$/m) || [''])[0], f = p.picture.family, why = (m) => bad.push(page + '/' + (has || '-') + ' seed ' + i + ' (' + p.hero + ', ' + p.picture.id + '): ' + m);
      fam[f] = (fam[f] || 0) + 1;
      if (f !== 'screen' && (/product-window|dark-hero|data-work-window|hero--peek/.test(heroLine) || ['product-window', 'dark-hero'].includes(p.pairs?.hero))) why('a window on a hero whose picture is not the screen');
      if (f === 'type' && p.pairs?.hero && p.pairs.hero !== 'type-hero') why('nothing boxed beside the name, yet the hero pairs ' + p.pairs.hero);
      if (p.gradient && p.gradient.slot !== 'close' && f !== 'effect') why('a gradient on the hero beside the picture idea');
      if (p.effect && page !== 'gaming' && f !== 'effect') why('an effect on the hero beside the picture idea');
      if (/^  (gradient|moving field) /m.test(out) && !(p.gradient && p.gradient.slot === 'close')) why('a printed hero gradient');
      // (close-word's name line is the large one with the footer's data-wordmark="large" on a quiet page: fix-32a item 3)
      if (p.footerWordmark && !(p.wordmark.big === 'footer' || p.close === 'close-word' && p.wordmark.big === 'close')) why('two large wordmarks (footer ' + p.footerWordmark + ', wordmark ' + p.wordmark.big + ')');
      if (p.picture.id === 'type wordmark' && p.wordmark.big !== 'hero') why('the name is the hero picture but large on the ' + p.wordmark.big);
      if (/wordmark|masthead|title-page/.test(p.hero) && p.wordmark.big !== 'hero') why('a wordmark hero and the name large again on the ' + p.wordmark.big);
      if ((out.match(/^  picture /mg) || []).length !== 1 || (out.match(/^  wordmark /mg) || []).length !== 1) why('the hero block prints picture and wordmark once each');
      const block = out.slice(out.indexOf('\n  hero  '), out.indexOf('\n  wordmark '));
      if (!(block.includes('\n  picture ')) ) why('picture is not in the hero block');
    }
  } finally { fs.rmSync(root2, { recursive: true, force: true }); }
  assert.deepEqual(bad, [], 'hero lines that disagree:\n' + bad.join('\n'));
  ok('one hero, one story: 40 plans over ten kinds and materials, no window beside a non-screen picture, no hero gradient or effect beside the picture idea, the name large once, picture and wordmark in the hero block (' + JSON.stringify(fam) + ')');
}
console.log('picture-deal: all checks passed');

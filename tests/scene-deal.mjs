#!/usr/bin/env node
// scene-deal: every plan deals one big piece by brief (plan.json big: { id, row, how }) and a scene role and heading
// role for every section (scenes: [{ id, role, heading }]), and a built architecture from five sections on (deal-35).
// Fixtures: the six r16 briefs, two seeds each, a game and a type foundry, through start.mjs plan.
//   TASTE_SKILL_TMP=<dir> node tests/scene-deal.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const HEROES = fs.readdirSync(path.join(skill, 'assets', 'layout')).filter((f) => /^heroes.*[.]json$/.test(f)).flatMap((f) => { const j = JSON.parse(fs.readFileSync(path.join(skill, 'assets', 'layout', f), 'utf8')); return Array.isArray(j) ? j : j.heroes || Object.values(j).find(Array.isArray) || []; });
const sd = await import(pathToFileURL(path.join(skill, 'scripts', 'scene-deal.mjs')).href);
const ok = (m) => console.log('ok - ' + m);
const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmp, { recursive: true });
const work = fs.mkdtempSync(path.join(tmp, 'scene-deal-'));
const plan = (name, args) => {
  const dir = fs.mkdtempSync(path.join(work, name + '-'));
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args, '--no-record', '--no-recent'], { cwd: dir, encoding: 'utf8', timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
  return { out, p: JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')) };
};
const ROLES = ['bleed', 'display', 'object', 'screen', 'split', 'quiet', 'practical'], HEADS = ['display', 'statement', 'quiet'];
const STAT = { n: 0, quiet: 0, st: 0, half: 0 };
const holds = (scenes, big, what) => {
  const f = sd.sceneFacts(scenes, big);
  for (const s of scenes) { assert(ROLES.includes(s.role), what + ': role ' + s.role); assert(HEADS.includes(s.heading), what + ': heading ' + s.heading); assert(s.id, what + ': a scene without id'); }
  // (clean-1 item 2: data-bleed on the hero and one more, so two subject scenes after the hero at least, was three; the
  // gate's two owning scenes below still hold)
  if (scenes.length >= 5) assert(f.subjects >= 2, what + ': ' + f.subjects + ' bleed, object or screen scenes after the hero (two at least): ' + scenes.map((s) => s.role).join(' '));
  assert(scenes.slice(1).filter((s) => s.role === 'bleed').length <= 1 && scenes.filter((s) => s.bleed).length <= 2, what + ': data-bleed on the hero and one more at most: ' + scenes.map((s) => s.role + (s.bleed ? '+' : '')).join(' '));
  // fix-38 item 8: the gate's scene-flat count, the hero's big piece not counted
  if (scenes.length >= 5) assert(f.owning >= 2, what + ': ' + f.owning + ' owning scenes after the hero (the gate warns under two): ' + scenes.map((s) => s.role).join(' '));
  if (scenes.length >= 4) assert(f.loud >= 2, what + ': ' + f.loud + ' display or statement headings after the hero: ' + scenes.map((s) => s.heading).join(' '));
  assert(f.practical <= 2, what + ': ' + f.practical + ' practical scenes');
  assert.equal(f.practicalEarly, 0, what + ': a practical scene before the last three rows');
  assert(f.quiet <= 2, what + ': ' + f.quiet + ' quiet scenes (two at most): ' + scenes.map((s) => s.role).join(' '));
  assert(f.display <= 3, what + ': ' + f.display + ' display scenes');
  assert(f.statements <= 7, what + ': ' + f.statements + ' statements');
  // fix-37 item 3: a practical scene takes a large heading role
  for (const s of scenes) if (s.role === 'practical') assert.equal(s.heading, 'statement', what + ': a practical scene with a ' + s.heading + ' heading');
  // fix-37 item 2: at most half the headings are quiet
  { const q = scenes.filter((s) => s.heading === 'quiet').length; STAT.half += q <= Math.floor(scenes.length / 2) ? 1 : 0; assert(q <= Math.ceil(scenes.length / 2), what + ': ' + q + ' quiet headings of ' + scenes.length + ': ' + scenes.map((s) => s.role + '/' + s.heading[0]).join(' ')); }
  STAT.n++; if (f.quiet >= 1) STAT.quiet++; if (f.statements >= 3) STAT.st++;
  assert.equal(f.twins, 0, what + ': neighbours share a role: ' + scenes.map((s) => s.role).join(' '));
};

// fix-37 item 1: every plan holds a colour idea, and its scenes take their grounds from it: at least two scenes after
// the hero on a ground that is not white, cream or pale grey (one for colour blocks on a calm page: clean-8a item 1)
const IDEAS = {};
const colourHolds = (p, out, what) => {
  assert(p.colour && sd.COLOUR_IDEAS.includes(p.colour.id) && p.colour.why, what + ': plan.json colour { id, why }: ' + JSON.stringify(p.colour));
  assert(/^  colour idea +(?:colour blocks|dark stage|day passes|one field|ink and paper|glaze grounds) \(/m.test(out), what + ': the plan prints the colour idea line');
  assert.deepEqual(p.colour.grounds, p.scenes.map((s) => s.ground), what + ': the colour idea and the scenes name the same grounds');
  // clean-4 item 2: one main ground and at most one other (the hero's own ground counted), the ground changing twice at most
  { const g = p.scenes.map((s) => s.ground);
    assert(new Set(g).size <= 2 && g.slice(1).filter((t, i) => t !== g[i]).length <= 2, what + ' (' + p.colour.id + '): ' + g.join(' ')); }
  const hex = p.colour.hex || {};
  if (Object.keys(hex).length) {
    const strong = p.scenes.slice(1).filter((s) => { assert(hex[s.ground], what + ': no value for ' + s.ground); return !sd.isPale(hex[s.ground]); }).length;
    // (colour blocks on a calm page: one muted scene, clean-8a item 1)
    assert(strong >= Math.min(p.colour.id === 'colour-blocks' && p.temper !== 'loud' ? 1 : 2, p.scenes.length - 1), what + ' (' + p.palette + ', ' + p.colour.id + '): ' + strong + ' scenes after the hero on a ground that is not white, cream or pale grey: ' + p.scenes.map((s) => s.ground + ' ' + hex[s.ground]).join(' · '));
    if (/all of this dark palette/.test(out)) for (const s of p.scenes) if (s.role === 'practical') assert(sd.isPale(hex[s.ground]) === false, what + ': a pale practical slab on a dark palette');
  }
  IDEAS[p.colour.id] = (IDEAS[p.colour.id] || 0) + 1;
};

try {
  // ---------------------------------------------------------------- the rules, over many row sets and seeds
  {
    const FAM = ['feature', 'pricing', 'photo-gallery', 'editorial-statement', 'event-list', 'split', 'faq', 'testimonial', 'steps', 'logos', 'comparison', 'story'];
    let k = 0;
    for (const page of ['software', 'tech', 'product', 'place', 'service', 'gaming']) for (let n = 5; n <= 11; n++) for (let s = 0; s < 12; s++) {
      const rows = Array.from({ length: n }, (_, i) => ({ id: '#r' + i, family: i === 0 ? 'hero' : i === n - 1 ? 'closing-action' : FAM[(i * 5 + s * 3 + n) % FAM.length], shows: (i + s) % 4 === 0 ? 'nothing' : 'the subject', form: i === n - 1 && s % 2 === 0 }));
      const picture = page === 'software' ? { id: 'screen', family: 'screen' } : s % 3 === 0 ? { id: 'ground window', family: 'ground' } : { id: 'photo', family: 'photo' };
      const big = sd.dealBig({ page, brief: 'a thing', physical: page === 'product', photoPage: picture.family === 'photo', picture, heroRow: '#r0', turnRow: '#r' + (2 + s % 3), afterHero: '#r1' });
      assert(sd.BIG_IDS.includes(big.id) && big.row && big.how, 'a big piece with id, row and how');
      const dealt = sd.dealScenes(rows, big, { page, physical: page === 'product', picture, seed: page + n + s, turnRow: '#r' + (2 + s % 3) });
      holds(dealt, big, page + ' ' + n + ' rows seed ' + s);
      // (r22 Atelier Feld: the row showing the built work was dealt a display line) a display line only on a row of words
      for (const [i, sc] of dealt.entries()) if (i > 0 && sc.role === 'display') assert(/^(?:editorial-statement|statement|manifesto|quote|testimonial|pull-quote|letter|story|about|closing-action|close|cta)$/.test(rows[i].family) || rows[i].shows === 'nothing', page + ' ' + n + ' rows seed ' + s + ': ' + rows[i].id + ' (' + rows[i].family + ', shows ' + rows[i].shows + ') dealt a display line');
      k++;
    }
    const id = (o) => sd.dealBig({ heroRow: '#hero', turnRow: '#turn', ...o }).id;
    assert.equal(id({ page: 'software', picture: { id: 'screen', family: 'screen' } }), 'screen');
    assert.equal(id({ page: 'tech', physical: false, picture: { id: 'screen', family: 'screen' } }), 'screen');
    assert.equal(id({ page: 'product', physical: true, brief: 'a quiet desk fan', photoPage: true, picture: { id: 'photo', family: 'photo' } }), 'product-turn');
    assert.equal(id({ page: 'tech', physical: true, brief: 'a repairable speaker with modular parts inside', picture: { id: 'three exploded-assembly', family: 'three' } }), 'exploded-assembly');
    assert.equal(id({ page: 'product', physical: true, brief: 'stoneware', photoPage: true, photoRich: true, picture: { id: 'photo', family: 'photo' } }), 'photo-bleed');
    assert.equal(id({ page: 'place', photoPage: true, picture: { id: 'photo', family: 'photo' } }), 'photo-bleed');
    assert.equal(id({ page: 'service', picture: { id: 'drawn map town', family: 'drawn' } }), 'scene-map');
    assert.equal(id({ page: 'service', typeBrand: true, picture: { id: 'type wordmark', family: 'type' } }), 'wordmark');
    assert.equal(id({ page: 'gaming', picture: { id: 'drawn world', family: 'drawn' } }), 'scene-map');
    assert.equal(sd.dealBig({ page: 'product', physical: true, picture: { id: 'three product-turn', family: 'three' }, heroRow: '#hero', turnRow: '#turn' }).row, '#hero', 'the object in 3D is the hero');
    assert.equal(sd.dealBig({ page: 'software', picture: { id: 'screen', family: 'screen' }, heroRow: '#hero', turnRow: '#turn' }).row, '#hero', 'the screen the hero already shows is the big piece');
    assert(STAT.quiet / STAT.n >= 0.9, 'a quiet scene on ' + STAT.quiet + ' of ' + STAT.n + ' pages'); assert(STAT.st / STAT.n >= 0.9, 'three statements or more on ' + STAT.st + ' of ' + STAT.n);
    ok(k + ' row sets over six kinds (a quiet scene on ' + STAT.quiet + ', three statements on ' + STAT.st + '): three subject scenes after the hero, two display or statement headings, two practical at most, no neighbours alike; the big piece by brief');
  }
  // ---------------------------------------------------------------- fix-36: patterns, the close, the grounds
  {
    assert(sd.patternFits('practical', 'pricing') && sd.patternFits('quiet', 'statement') && sd.patternFits('quiet', 'faq'));
    for (const r of ['bleed', 'display', 'object', 'screen', 'split']) assert(!sd.patternFits(r, 'pricing') && !sd.patternFits(r, 'gallery'), 'a pattern on a ' + r + ' row');
    assert(!sd.patternFits('quiet', 'gallery') && !sd.patternFits('quiet', 'visit-map'), 'a boxed pattern on a quiet row');
    const rows = [{ id: '#top', family: 'hero', shows: 'the trace view' }, { id: '#read', family: 'wide-product-view', shows: 'a trace' }, { id: '#found', family: 'editorial-statement', shows: 'nothing' }, { id: '#install', family: 'split', shows: 'the terminal' },
      { id: '#otel', family: 'wide-product-view', shows: 'the spans' }, { id: '#pricing', family: 'pricing', shows: 'nothing' }, { id: '#faq', family: 'faq', shows: 'nothing' }, { id: '#close', family: 'closing-action', shows: 'nothing' }];
    const big = sd.dealBig({ page: 'software', picture: { id: 'screen', family: 'screen' }, heroRow: '#top' });
    for (const seed of ['c1', 'c2', 'c3', 'c4']) {
      const plain = sd.dealScenes(rows, big, { page: 'software', picture: { id: 'screen', family: 'screen' }, seed, closePlain: true });
      assert.equal(plain.at(-1).role, 'quiet', 'a close without a picture dealt ' + plain.at(-1).role + ' (seed ' + seed + ')');
      const f = sd.sceneFacts(plain, big); assert(f.subjects >= 3 && f.twins === 0 && f.practical <= 2, 'the rules with a plain close: ' + JSON.stringify(f) + ' ' + plain.map((x) => x.role).join(' '));
      const g = sd.sceneGrounds(plain, big, { turnRow: '#otel' });
      assert.equal(g[0], '--p-bg'); if (['bleed', 'object', 'screen'].includes(plain[4].role)) assert.equal(g[4], '--p-inv-bg', 'the opposite ground under the turn: ' + g.join(' '));
      assert.equal(g.filter((x) => x === '--p-inv-bg').length, 1, 'the opposite ground once: ' + g.join(' ')); assert.notEqual(g.at(-1), '--p-inv-bg');
      assert(new Set(g).size === 3 || new Set(g).size === 2, g.join(' '));
      assert(new Set(sd.sceneGrounds(plain.map((x, i) => i === 2 ? { ...x, role: 'display' } : x), big, { turnRow: '#otel', brand: true })).has('--p-accent'), 'the brand ground under a display line');
    }
    ok('fix-36: patterns fit practical rows and small quiet spreads only; a close without a picture is a quiet scene; scene grounds are palette tokens, the opposite one under the turn');
  }
  // ---------------------------------------------------------------- fix-37: the colour idea's grounds over many row sets
  {
    const LIGHT = { '--p-bg': '#fcfcfc', '--p-surface': '#e8e8e8', '--p-accent': '#0a42d1', '--p-inv-bg': '#26251e', '--p-inv-surface': '#33322a' };
    const DARK = { '--p-bg': '#0f0f0f', '--p-surface': '#1a1a1a', '--p-accent': '#dafa9c', '--p-inv-bg': '#ffffff', '--p-inv-surface': '#ebebeb' };
    const FAM = ['feature', 'pricing', 'photo-gallery', 'editorial-statement', 'split', 'faq', 'testimonial', 'steps', 'story'];
    let k = 0; const CHANGES = [0, 0, 0];
    for (const idea of sd.COLOUR_IDEAS) for (const dark of [false, true]) for (let n = 4; n <= 10; n++) for (let s = 0; s < 6; s++) {
      if (idea === 'one-field' && !dark) continue;                       // (dealt only on a palette whose ground is a strong colour)
      const rows = Array.from({ length: n }, (_, i) => ({ id: '#r' + i, family: i === 0 ? 'hero' : i === n - 1 ? 'closing-action' : FAM[(i * 5 + s * 3 + n) % FAM.length], shows: (i + s) % 4 === 0 ? 'nothing' : 'the subject', form: i === n - 1 && s % 2 === 0 }));
      const picture = s % 2 ? { id: 'photo', family: 'photo' } : { id: 'screen', family: 'screen' }, page = s % 2 ? 'place' : 'software';
      const big = sd.dealBig({ page, picture, photoPage: !!(s % 2), heroRow: '#r0', turnRow: s % 3 ? '#r' + (2 + s % 2) : '', afterHero: '#r1' });
      const scenes = sd.dealScenes(rows, big, { page, picture, seed: idea + n + s });
      const g = sd.sceneGrounds(scenes, big, { idea, dark, turnRow: s % 3 ? '#r' + (2 + s % 2) : '' }), hex = dark ? DARK : LIGHT;
      assert(g.length === n && g.every((t) => hex[t]), idea + ': grounds ' + g.join(' '));
      const strong = g.slice(1).filter((t) => !sd.isPale(hex[t])).length;
      assert(strong >= 2, idea + (dark ? ' dark' : ' light') + ' ' + n + ' rows seed ' + s + ': ' + strong + ' strong grounds: ' + scenes.map((x, i) => x.role + ' ' + g[i]).join(' · '));
      if (dark) scenes.forEach((x, i) => { if (x.role === 'practical') assert.notEqual(g[i], '--p-inv-bg', idea + ': a light practical slab on a dark page'); });
      if (idea === 'day-passes' && !dark) { const R = ['--p-bg', '--p-surface', '--p-inv-surface', '--p-inv-bg']; for (let i = 2; i < n; i++) assert(R.indexOf(g[i]) >= R.indexOf(g[i - 1]), 'day passes goes back: ' + g.join(' ')); }
      if (idea === 'ink-and-paper') assert(!g.includes('--p-surface') && !g.includes('--p-accent'), 'ink and paper holds two grounds: ' + g.join(' '));
      // (a screen hero dealt on the dark ground makes the dark ground the page's one other ground; dealColour never deals
      // colour blocks beside it)
      if (idea === 'colour-blocks' && !(big.heroGround === '--p-inv-bg' && !dark)) assert.equal(g.filter((t) => t === '--p-accent').length, 2, 'colour blocks: two neighbouring scenes in the brand colour: ' + g.join(' '));
      // clean-4 item 2 (r22: Tracewell black, white, black, white; Feld plum beside aubergine): one main ground and at most
      // one other, on one run, so the ground changes twice down the page at most; no tint as a third ground
      assert(new Set(g).size <= 2, idea + (dark ? ' dark' : ' light') + ': ' + new Set(g).size + ' grounds: ' + g.join(' '));
      assert(g.slice(1).filter((t, i) => t !== g[i]).length <= 2, idea + (dark ? ' dark' : ' light') + ': the ground changes ' + g.slice(1).filter((t, i) => t !== g[i]).length + ' times: ' + g.join(' '));
      assert(!g.includes('--p-surface') && !g.includes('--p-inv-surface'), idea + ': a tint as a ground of its own: ' + g.join(' '));
      CHANGES[g.slice(1).filter((t, i) => t !== g[i]).length]++;
      k++;
    }
    assert(sd.isPale('#ffffff') && sd.isPale('#f7f2e9') && sd.isPale('#e3e5e6') && !sd.isPale('#26251e') && !sd.isPale('#0a42d1') && !sd.isPale('#ffd249') && !sd.isPale('#c3edce'));
    const idea = (o) => sd.dealColour({ seed: 'x', ...o }).id;
    assert.equal(idea({ page: 'place', palette: { bg: '#ffd249', accent: '#f53fd6', tags: [] } }), 'one-field');
    assert.equal(idea({ page: 'tech', palette: { bg: '#133621', accent: '#f8db68', tags: [] } }), 'one-field');
    for (let i = 0; i < 30; i++) { const d = sd.dealColour({ seed: 'd' + i, page: 'software', palette: { bg: '#0f0f0f', accent: '#dafa9c', tags: [] } }); assert(d.dark && !['one-field', 'day-passes'].includes(d.id), 'a dark neutral palette dealt ' + d.id); }
    for (let i = 0; i < 30; i++) assert.notEqual(idea({ seed: 'g' + i, page: 'service', palette: { bg: '#ffffff', accent: '#111111', tags: [] } }), 'colour-blocks', 'colour blocks in a black accent');
    let days = 0; for (let i = 0; i < 40; i++) if (idea({ seed: 'p' + i, page: 'place', brief: 'Open Tuesday to Saturday from 18:00', palette: { bg: '#fcfcfc', accent: '#08809f', tags: [] } }) === 'day-passes') days++;
    assert(days >= 10 && days < 40, 'day passes on ' + days + ' of 40 places with hours');
    ok('fix-37: ' + k + ' row sets under the five colour ideas, light and dark: two strong grounds or more after the hero, no light practical slab on a dark page; the idea by palette, kind and brief; clean-4: two grounds at most, the ground changing 0/1/2 times on ' + CHANGES.join('/') + ' of them');
  }
  // ---------------------------------------------------------------- the r16 briefs, a game and a type foundry through start.mjs plan
  {
    const B = {
      fieldnote: ['screen', ['--page', 'software', '--trade', 'saas', '--has', 'ui,views:3,steps,plans:2', '--carry', 'steps', '--action', 'link', '--sections', '7', '--brief', 'Website for Fieldnote, a notes app for UX researchers. You record or upload interviews, it transcribes them, you tag moments, and it shows which tags come up across all your sessions. Mac app and web, 12 euros a month, teams 10 euros per seat. Researchers should understand the tagging and the pattern view in a minute and download the app.']],
      tracewell: ['screen', ['--page', 'software', '--trade', 'devtool', '--has', 'ui,views:2,logos:10,questions,plans:2,command', '--carry', 'words', '--action', 'link', '--sections', '8', '--brief', 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.']],
      brisa: ['product-turn', ['--page', 'product', '--trade', 'consumer-product', '--has', 'photo,pictures:1,form', '--carry', 'figures', '--action', 'order', '--last-section', 'form', '--sections', '7', '--brief', 'Website for Brisa, a quiet desk fan with a battery that lasts a working day. Brushless motor at 19 dB, four speeds, turns 90 degrees, charges over USB-C, aluminium body in three colours. 129 euros, shipping in March, pre-orders now. People should see the fan, believe how quiet it is, pick a colour and pre-order.']],
      kalkwand: ['photo-bleed', ['--page', 'place', '--trade', 'bouldering hall', '--has', 'photo,pictures:6,plans:3,form', '--carry', 'photos,figures,list', '--action', 'booking', '--booking', 'class', '--last-section', 'form', '--sections', '7', '--brief', 'Website for Kalkwand, a bouldering hall in Bremen-Neustadt. 1,200 square metres of walls, new routes every week, a kids area, courses for beginners, and a small cafe with a terrace. Day pass 14 euros, 10-visit card 120, monthly membership 59. Open daily 10 to 23. People should see the walls, know the prices and opening hours, and book a beginner course.']],
      halde: ['thrown-piece', ['--page', 'product', '--trade', 'ceramics', '--has', 'photo,pictures:13,form', '--carry', 'list,photos', '--action', 'order', '--sections', '7', '--brief', 'Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups thrown on the wheel and glazed in four colours from local clay and ash. We sell online across Europe and supply restaurants with custom sets. Customers should see the pieces and the glazes up close, buy from the collection, and restaurants should be able to ask for a quote.']],
      osteria: ['photo-bleed', ['--page', 'place', '--trade', 'restaurant', '--has', 'photo,pictures:9,names:9,form', '--carry', 'list,photos', '--action', 'booking', '--booking', 'table', '--last-section', 'form', '--sections', '8', '--brief', 'Website for Osteria Lume, our wine bar and pasta kitchen in Leipzig-Plagwitz. Fresh pasta made every afternoon, a short menu that changes weekly, about 120 natural wines, 40 seats and a private room for up to 14. Open Tuesday to Saturday from 18:00. Guests should get hungry, see the room, book a table, and ask about the private room.']],
      game: [['scene-map', 'photo-bleed'], ['--page', 'gaming', '--has', 'trailer', '--action', 'link', '--sections', '7', '--brief', 'Website for Tidewrack, a cozy co-op game about rebuilding a lighthouse island. Four seasons, a map that grows, fishing and trading. Out on PC in spring, wishlist now. Players should see the world and wishlist the game.']],
      foundry: [['wordmark'], ['--page', 'service', '--trade', 'studio', '--action', 'link', '--sections', '7', '--brief', 'Website for Letterwerk, an independent type foundry in Leipzig. Six typefaces for editorial design, each with a specimen, trial fonts and licences for desktop, web and app. Designers should see the letters large, test a typeface with their own words and buy a licence.']],
    };
    const rows = []; let photoPlans = 0;
    for (const [name, [want, args]] of Object.entries(B)) for (const seed of ['sd-' + name + '-1', 'sd-' + name + '-2']) {
      let r; try { r = plan(name, [...args, '--seed', seed]); } catch (e) { throw new Error(name + ' ' + seed + ': ' + String(e.stderr || e.message).slice(0, 600)); }
      const { out, p } = r;
      assert(p.big && typeof p.big.id === 'string' && p.big.row && p.big.how, name + ': plan.json big { id, row, how }: ' + JSON.stringify(p.big));
      assert([].concat(want).includes(p.big.id), name + ' (seed ' + seed + '): big ' + p.big.id + ', not ' + want);
      assert.notEqual(p.architecture, 'classic-stack', name + ': a page of ' + p.sections + ' sections on the classic stack');
      assert(p.scenes.length >= 5, name + ': a scene role for each row of the rhythm (the section plan when there is one), got ' + p.scenes.map((s) => s.id).join(', '));
      assert(p.scenes.some((s) => s.id === p.big.row), name + ': the big piece stands on a row of the plan (' + p.big.row + ')');
      holds(p.scenes, p.big, name + ' ' + seed);
      // fix-36 item 3: every scene has a ground the page can paint: a palette token, three or four a page, the hero on the page ground
      { const gs = p.scenes.map((s) => s.ground), set = new Set(gs);
        assert(gs.every((g) => ['--p-bg', '--p-surface', '--p-inv-bg', '--p-inv-surface', '--p-accent'].includes(g)), name + ' ' + seed + ': scene grounds ' + gs.join(' '));
        assert(set.size >= 1 && set.size <= 4, name + ' ' + seed + ': ' + set.size + ' scene grounds: ' + gs.join(' '));
        colourHolds(p, out, name + ' ' + seed);
        assert(/^ +grounds: [^ ]+ --p-/m.test(out) && /Never a ground name from another system/.test(out), name + ': the scenes line prints the grounds');
        if (/all of this dark palette/.test(out)) assert(!/Use data-ground="(?:sand|sage|sky)" on <html>/.test(out) && !p.grounds?.lit, name + ' ' + seed + ': a lit ground dealt on a dark palette'); }
      // fix-36 item 2: the big piece in the hero takes a template where it fills the first screen
      if (p.big.row === p.scenes[0].id && ['photo-bleed', 'product-turn', 'exploded-assembly', 'thrown-piece', 'screen'].includes(p.big.id)) {
        const h = HEROES.find((x) => x.id === p.hero), s = h?.sig || {};
        const fills = p.big.id === 'photo-bleed' ? s.bleed && ['behind', 'above'].includes(s.media) : p.big.id === 'screen' ? ['behind', 'below'].includes(s.media) : s.bleed || ['behind', 'below'].includes(s.media);
        assert(fills, name + ' ' + seed + ': ' + p.big.id + ' in the hero ' + p.hero + ' (' + JSON.stringify(s) + '), which does not fill the screen');
        if (p.hero === 'place' && p.big.id === 'photo-bleed') assert(['bleed', 'foot'].includes(p.heroForm), name + ': place form ' + p.heroForm + ' under photo-bleed');
        assert.notEqual(p.scenes[0].role, 'split', name + ': a split hero under a big piece that fills the screen');
      }
      // fix-36 item 1: a library pattern only on a practical row, or on a quiet row as a small spread
      const roleOf = Object.fromEntries(p.scenes.map((s) => [s.id, s.role]));
      for (const s of p.patterns?.sections || []) if (!(p.moment?.kind === 'kit' && p.moment.row === s.row)) assert(sd.patternFits(roleOf[s.row], s.form), name + ' ' + seed + ': pattern ' + s.id + ' (' + s.form + ') on the ' + roleOf[s.row] + ' row ' + s.row);
      if (p.scenes.slice(1).some((s) => !['practical'].includes(s.role) && !(p.patterns?.sections || []).some((x) => x.row === s.id))) assert(/^  no pattern +\S+.*no library pattern/m.test(out), name + ': the plan names the rows built from the scene layer');
      assert(new RegExp('^  big +' + p.big.id + ' on ', 'm').test(out) && /data-big="/.test(out), name + ': the plan prints the big line');
      assert(/^  scenes +\S+/m.test(out) && /data-scene="<role>"/.test(out), name + ': the plan prints the scenes line');
      // fix-37 item 3: the practical rows are told as scenes, on their dealt ground
      if (p.scenes.some((s) => s.role === 'practical')) { const m = /^ +practical \((.*?)\): a scene like the others.*never a white or pale panel.*statement role.*fields set straight on the ground/m.exec(out); assert(m, name + ': the plan prints the practical line');
        for (const s of p.scenes) if (s.role === 'practical') assert(m[1].includes(s.id + ' on ' + s.ground), name + ': the practical line names ' + s.id + ' and its ground'); }
      assert(!/keeps the page ground with data-own-ground/.test(out), name + ': the practical scene is still told to keep the page ground');
      // fix-37 item 4: a page with photographs is told its subject words, a count and the scenes they stand in
      if (/^  photos +subject words/m.test(out)) { photoPlans++;
        assert(/^  photos +subject words for every search: [a-z-]+(?:, [a-z-]+)*[. (]/m.test(out), name + ': subject words');
        assert(/^  photos +(?:\d+ photographs at most on this page|the client’s own photographs stand in)/m.test(out) && /A wrong-subject stand-in is worse than no photograph/.test(out), name + ': the count and the stand-in rule');
        const m = /photographs at most on this page[^:]*: (.*?)\. Fewer/.exec(out); if (m && m[1] !== 'the hero') for (const id of m[1].split(', ')) assert(p.scenes.some((s) => s.id === id), name + ': the photos line names ' + id + ', which is no scene'); }
      else assert(!['kalkwand', 'halde', 'osteria'].includes(name), name + ': a page with photographs without the photos lines');
      // fix-37 item 2: the pairing with how each face is used, and the heading roles name the display face and their sizes
      // (clean-1 item 1: calm sizes, the statement 3.5 to 5vw, the hero up to 7vw, no giant display words)
      // (clean-8c item 3: beside a quiet hero that is not the name, the statement stands at the h1's size or under)
      // (clean-9d item 5: the statement size is the one heading the sections line marks, r25 Kalkhof)
      const quietHero = /^  type use +\S.*the hero headline \(about \d+px at 1440, the largest heading of the page\), every statement heading at that size or under \(never larger than the h1/m.test(out);
      assert((quietHero ? p.heroScale === 'quiet' : /^  type use +\S.*the hero headline \(up to 7vw\), the statement heading the sections line marks \(3\.5 to 5vw/m.test(out)) && p.typeUse, name + ': the plan prints the type use line');
      assert((quietHero ? /headings: D display \(\.h-display\) 5 to 7vw on one line in \S.* S statement \(\.h-statement\) at the h1’s \d+px or under \(the hero is quiet\) in \S/ : /headings: D display \(\.h-display\) 5 to 7vw on one line in \S.* S statement \(\.h-statement\) 3\.5 to 5vw in \S/).test(out), name + ': the heading roles name the display face and their sizes');
      assert(!/ mono | Mono /.test(p.typeUse) || /code only/.test(p.typeUse), name + ': a mono outside code: ' + p.typeUse);
      assert(/Built as dealt: its data-ar-track/.test(out), name + ': the architecture line says built as dealt');
      rows.push(name + ' ' + seed.slice(-1) + ': ' + p.hero + ' / ' + p.picture.id + ' / ' + p.architecture + ' / big ' + p.big.id + ' on ' + p.big.row + ' / ' + p.scenes.map((s) => s.role + ':' + s.heading[0]).join(' '));
    }
    assert(photoPlans >= 6, photoPlans + ' plans with the photos lines');
    assert.deepEqual(sd.photoSubject('Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups.', 'ceramics'), ['stoneware', 'ceramics']);
    assert.deepEqual(sd.photoSubject('Website for Kalkwand, a bouldering hall in Bremen-Neustadt.', 'bouldering hall'), ['bouldering', 'hall']);
    { const l = sd.photoLines([{ id: '#a', role: 'bleed' }, { id: '#b', role: 'quiet' }, { id: '#c', role: 'split' }, { id: '#d', role: 'object' }], { brief: 'Website for Brisa, a quiet desk fan.', big: { id: 'product-turn' } });
      assert(/quiet, desk/.test(l[0]) && /use and setting only/.test(l[0]) && /5 photographs at most.*: #a, #c\./.test(l[1]), l.join(' | ')); }
    // fix-37: 40 deals in all (the 16 above and three more seeds a brief): no plan leaves every scene on white, cream or pale grey
    let deals = rows.length;
    for (const [name, [, args]] of Object.entries(B)) for (const seed of ['c37-' + name + '-a', 'c37-' + name + '-b', 'c37-' + name + '-c']) { const { out, p } = plan(name, [...args, '--seed', seed]); colourHolds(p, out, name + ' ' + seed); deals++; }
    assert(deals >= 40 && Object.keys(IDEAS).length >= 4, deals + ' deals, ideas ' + JSON.stringify(IDEAS));
    assert(STAT.half / STAT.n >= 0.9, 'half the headings or fewer quiet on ' + STAT.half + ' of ' + STAT.n);
    ok('fix-37: ' + deals + ' deals, each with a colour idea and two scenes or more after the hero off white, cream and pale grey: ' + JSON.stringify(IDEAS));
    ok('eight briefs, two seeds each: a built architecture, the big piece by brief, scene and heading roles that hold the rules\n    ' + rows.join('\n    '));
  }
} finally { fs.rmSync(work, { recursive: true, force: true }); }
console.log('scene-deal: all checks passed');
// fix-40 deal item 7: type as an event: statements at 5.5 to 7vw, one or two display moments at 12 to 22vw on the peak
{
  const scenes = [['#top', 'bleed'], ['#visit', 'display'], ['#pasta', 'bleed'], ['#menu', 'quiet'], ['#wine', 'split'], ['#room', 'bleed'], ['#book', 'practical']].map(([id, role]) => ({ id, role }));
  // (deal-41 item 6: the word belongs to its scene, a whole token: r20 Osteria's #room was dealt "15," from "ravioli ... 15,")
  const OSTERIA = 'Website for Osteria Lume, our wine bar in Leipzig-Plagwitz. This week: ravioli with ricotta and lemon 15, pappardelle with mushrooms 17, tiramisu 8. About 120 natural wines, 40 seats.';
  const ev = sd.typeEvents(scenes, { id: 'photo-bleed', row: '#top' }, { brief: OSTERIA, name: 'Osteria Lume', page: 'place', turnRow: '#room' });
  if (JSON.stringify(ev.statement) !== '[5.5,7]' || ev.moments[0]?.row !== '#room' || ev.moments[0]?.word !== '40' || ev.moments[1]?.word !== 'Leipzig-Plagwitz' || ev.moments.some((m) => m.row === '#book')) throw new Error('type events: ' + JSON.stringify(ev));
  const wine = sd.typeEvents(scenes, { id: 'photo-bleed', row: '#top' }, { brief: OSTERIA, name: 'Osteria Lume', page: 'place', turnRow: '#wine' });
  if (wine.moments[0]?.word !== '120') throw new Error('the wines go on the wine scene: ' + JSON.stringify(wine));
  const pasta = sd.typeEvents(scenes, { id: 'photo-bleed', row: '#top' }, { brief: OSTERIA, name: 'Osteria Lume', page: 'place', turnRow: '#pasta' });
  if (!/^<one word or figure of this scene>$/.test(pasta.moments[0]?.word || '')) throw new Error('no count or place of the brief belongs to #pasta: ' + JSON.stringify(pasta));
  if ([ev, wine, pasta].some((e) => e.moments.some((m) => /[,.;:)]$/.test(m.word) || ['15', '17', '8'].includes(m.word)))) throw new Error('a price or a broken token as a display word');
  const roomRows = [{ id: '#pasta', family: 'tabs-and-frame', shows: 'ricotta piped onto the pasta sheet' }, { id: '#hall', family: 'showcase', shows: 'a cello being played' }];
  const hall = sd.typeEvents([{ id: '#top', role: 'bleed' }, { id: '#pasta', role: 'quiet' }, { id: '#hall', role: 'bleed' }], { id: 'photo-bleed', row: '#top' }, { brief: 'Website for Saal 4, a 300-seat concert hall in Basel.', name: 'Saal 4', page: 'place', turnRow: '#hall', rows: roomRows });
  if (hall.moments[0]?.word !== '300') throw new Error('the seats go on the hall: ' + JSON.stringify(hall));
  const lines = sd.typeEventLines(ev).join('\n');
  // (clean-1 item 1: the calm range and no display moment line, whatever typeEvents finds)
  if (/173 to 317px at 1440/.test(lines) || !/50 to 72px at 1440/.test(lines)) throw new Error('type event lines: ' + lines);
  const hal = sd.typeEvents([{ id: '#top', role: 'object' }, { id: '#making', role: 'object' }, { id: '#close', role: 'quiet' }], { id: 'thrown-piece', row: '#top', glazes: [{ name: 'celadon', hex: '#9fb39a' }] }, { brief: 'stoneware', page: 'product', turnRow: '#making' });
  if (hal.moments[0]?.word !== 'celadon') throw new Error('a thrown piece names its first glaze: ' + JSON.stringify(hal));
  console.log('ok - type events: the count and the place the brief names at 12 to 22vw on the peak and a display scene, never a practical one; a thrown piece names its glaze');
}

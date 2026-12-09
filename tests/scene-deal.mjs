#!/usr/bin/env node
// scene-deal: every plan deals one big piece by brief (plan.json big: { id, row, how }) and a scene role and heading
// role for every section (scenes: [{ id, role, heading }]), and a built architecture from five sections on (deal-35).
// Fixtures: the six r16 briefs, two seeds each, a game and a type foundry, through start.mjs plan.
//   TASTE_SKILL_TMP=<dir> node tests/scene-deal.mjs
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
const STAT = { n: 0, quiet: 0, st: 0 };
const holds = (scenes, big, what) => {
  const f = sd.sceneFacts(scenes, big);
  for (const s of scenes) { assert(ROLES.includes(s.role), what + ': role ' + s.role); assert(HEADS.includes(s.heading), what + ': heading ' + s.heading); assert(s.id, what + ': a scene without id'); }
  if (scenes.length >= 5) assert(f.subjects >= 3, what + ': ' + f.subjects + ' bleed, object or screen scenes after the hero (three at least): ' + scenes.map((s) => s.role).join(' '));
  if (scenes.length >= 4) assert(f.loud >= 2, what + ': ' + f.loud + ' display or statement headings after the hero: ' + scenes.map((s) => s.heading).join(' '));
  assert(f.practical <= 2, what + ': ' + f.practical + ' practical scenes');
  assert.equal(f.practicalEarly, 0, what + ': a practical scene before the last three rows');
  assert(f.quiet <= 2, what + ': ' + f.quiet + ' quiet scenes (two at most): ' + scenes.map((s) => s.role).join(' '));
  assert(f.display <= 3, what + ': ' + f.display + ' display scenes');
  assert(f.statements <= 6, what + ': ' + f.statements + ' statements');
  STAT.n++; if (f.quiet >= 1) STAT.quiet++; if (f.statements >= 3) STAT.st++;
  assert.equal(f.twins, 0, what + ': neighbours share a role: ' + scenes.map((s) => s.role).join(' '));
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
      holds(sd.dealScenes(rows, big, { page, physical: page === 'product', picture, seed: page + n + s, turnRow: '#r' + (2 + s % 3) }), big, page + ' ' + n + ' rows seed ' + s);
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
  // ---------------------------------------------------------------- the r16 briefs, a game and a type foundry through start.mjs plan
  {
    const B = {
      fieldnote: ['screen', ['--page', 'software', '--trade', 'saas', '--has', 'ui,views:3,steps,plans:2', '--carry', 'steps', '--action', 'link', '--sections', '7', '--brief', 'Website for Fieldnote, a notes app for UX researchers. You record or upload interviews, it transcribes them, you tag moments, and it shows which tags come up across all your sessions. Mac app and web, 12 euros a month, teams 10 euros per seat. Researchers should understand the tagging and the pattern view in a minute and download the app.']],
      tracewell: ['screen', ['--page', 'software', '--trade', 'devtool', '--has', 'ui,views:2,logos:10,questions,plans:2,command', '--carry', 'words', '--action', 'link', '--sections', '8', '--brief', 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.']],
      brisa: ['product-turn', ['--page', 'product', '--trade', 'consumer-product', '--has', 'photo,pictures:1,form', '--carry', 'figures', '--action', 'order', '--last-section', 'form', '--sections', '7', '--brief', 'Website for Brisa, a quiet desk fan with a battery that lasts a working day. Brushless motor at 19 dB, four speeds, turns 90 degrees, charges over USB-C, aluminium body in three colours. 129 euros, shipping in March, pre-orders now. People should see the fan, believe how quiet it is, pick a colour and pre-order.']],
      kalkwand: ['photo-bleed', ['--page', 'place', '--trade', 'bouldering hall', '--has', 'photo,pictures:6,plans:3,form', '--carry', 'photos,figures,list', '--action', 'booking', '--booking', 'class', '--last-section', 'form', '--sections', '7', '--brief', 'Website for Kalkwand, a bouldering hall in Bremen-Neustadt. 1,200 square metres of walls, new routes every week, a kids area, courses for beginners, and a small cafe with a terrace. Day pass 14 euros, 10-visit card 120, monthly membership 59. Open daily 10 to 23. People should see the walls, know the prices and opening hours, and book a beginner course.']],
      halde: ['photo-bleed', ['--page', 'product', '--trade', 'ceramics', '--has', 'photo,pictures:13,form', '--carry', 'list,photos', '--action', 'order', '--sections', '7', '--brief', 'Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups thrown on the wheel and glazed in four colours from local clay and ash. We sell online across Europe and supply restaurants with custom sets. Customers should see the pieces and the glazes up close, buy from the collection, and restaurants should be able to ask for a quote.']],
      osteria: ['photo-bleed', ['--page', 'place', '--trade', 'restaurant', '--has', 'photo,pictures:9,names:9,form', '--carry', 'list,photos', '--action', 'booking', '--booking', 'table', '--last-section', 'form', '--sections', '8', '--brief', 'Website for Osteria Lume, our wine bar and pasta kitchen in Leipzig-Plagwitz. Fresh pasta made every afternoon, a short menu that changes weekly, about 120 natural wines, 40 seats and a private room for up to 14. Open Tuesday to Saturday from 18:00. Guests should get hungry, see the room, book a table, and ask about the private room.']],
      game: [['scene-map', 'photo-bleed'], ['--page', 'gaming', '--has', 'trailer', '--action', 'link', '--sections', '7', '--brief', 'Website for Tidewrack, a cozy co-op game about rebuilding a lighthouse island. Four seasons, a map that grows, fishing and trading. Out on PC in spring, wishlist now. Players should see the world and wishlist the game.']],
      foundry: [['wordmark'], ['--page', 'service', '--trade', 'studio', '--action', 'link', '--sections', '7', '--brief', 'Website for Letterwerk, an independent type foundry in Leipzig. Six typefaces for editorial design, each with a specimen, trial fonts and licences for desktop, web and app. Designers should see the letters large, test a typeface with their own words and buy a licence.']],
    };
    const rows = [];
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
        assert(gs.every((g) => ['--p-bg', '--p-surface', '--p-inv-bg', '--p-accent'].includes(g)), name + ' ' + seed + ': scene grounds ' + gs.join(' '));
        assert(set.size >= 2 && set.size <= 4 && gs[0] === '--p-bg', name + ' ' + seed + ': ' + set.size + ' scene grounds: ' + gs.join(' '));
        assert(gs.filter((g) => g === '--p-inv-bg').length <= 1, name + ': the opposite ground more than once');
        assert(/^ +grounds: [^ ]+ --p-bg/m.test(out) && /Never a ground name from another system/.test(out), name + ': the scenes line prints the grounds');
        if (/all of this dark palette/.test(out)) assert(!/Use data-ground="(?:sand|sage|sky)" on <html>/.test(out) && !p.grounds?.lit, name + ' ' + seed + ': a lit ground dealt on a dark palette'); }
      // fix-36 item 2: the big piece in the hero takes a template where it fills the first screen
      if (p.big.row === p.scenes[0].id && ['photo-bleed', 'product-turn', 'exploded-assembly', 'screen'].includes(p.big.id)) {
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
      assert(/Built as dealt: its data-ar-track/.test(out), name + ': the architecture line says built as dealt');
      rows.push(name + ' ' + seed.slice(-1) + ': ' + p.hero + ' / ' + p.picture.id + ' / ' + p.architecture + ' / big ' + p.big.id + ' on ' + p.big.row + ' / ' + p.scenes.map((s) => s.role + ':' + s.heading[0]).join(' '));
    }
    // a second run keeps the deal: the same big piece and scenes
    ok('eight briefs, two seeds each: a built architecture, the big piece by brief, scene and heading roles that hold the rules\n    ' + rows.join('\n    '));
  }
} finally { fs.rmSync(work, { recursive: true, force: true }); }
console.log('scene-deal: all checks passed');

#!/usr/bin/env node
// picture-fit: the picture idea fits the brief (fix-33a, r16). Every cued idea only on its cue (bars only for speed,
// launches or deploys); software, and tech with its product UI, deals the screen and a window hero (r16 Fieldnote: a notes
// app dealt bars behind a word, its own mapped hero "the transcript window with tagged moments"; r16 Tracewell: flow
// behind giant type); a product that is no software (r16 Brisa) keeps its photograph. Fixtures: the r16 briefs, two
// seeds each, through start.mjs plan.
//   TASTE_SKILL_TMP=<dir> node tests/picture-fit.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const pi = await import(pathToFileURL(path.join(skill, 'scripts', 'picture-idea.mjs')).href);
const hc = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'hero-carry.mjs')).href);
const ARCH = JSON.parse(fs.readFileSync(path.join(skill, 'assets', 'architecture', 'index.json'), 'utf8'));
const ok = (m) => console.log('ok - ' + m);
const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmp, { recursive: true });
const env = { ...process.env, TASTE_SKILL_RECENT: 'off' };
const work = fs.mkdtempSync(path.join(tmp, 'picture-fit-'));
const plan = (name, args, sections) => {
  const dir = fs.mkdtempSync(path.join(work, name + '-'));
  const extra = [];
  if (sections) { fs.mkdirSync(path.join(dir, '.taste-skill'), { recursive: true }); fs.writeFileSync(path.join(dir, '.taste-skill', 'sections.txt'), sections.join('\n') + '\n'); extra.push('--section-plan', '.taste-skill/sections.txt', '--sections', String(sections.length)); }
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args, ...extra, '--no-record', '--no-recent'], { cwd: dir, encoding: 'utf8', timeout: 240000, env });
  return { out, p: JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')) };
};
const ids = (o) => pi.pictureCandidates(o).map((c) => c.id);

const BRIEF = {
  fieldnote: 'Website for Fieldnote, a notes app for UX researchers. You record or upload interviews, it transcribes them, you tag moments, and it shows which tags come up across all your sessions. Mac app and web, 12 euros a month, teams 10 euros per seat. Researchers should understand the tagging and the pattern view in a minute and download the app.',
  tracewell: 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.',
  kalkwand: 'Website for Kalkwand, a bouldering hall in Bremen-Neustadt. 1,200 square metres of walls, new routes every week, a kids area, courses for beginners, and a small cafe with a terrace. Day pass 14 euros, 10-visit card 120, monthly membership 59. Open daily 10 to 23. People should see the walls, know the prices and opening hours, and book a beginner course.',
  halde: 'Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups thrown on the wheel and glazed in four colours from local clay and ash. We sell online across Europe and supply restaurants with custom sets. Customers should see the pieces and the glazes up close, buy from the collection, and restaurants should be able to ask for a quote.',
  osteria: 'Website for Osteria Lume, our wine bar and pasta kitchen in Leipzig-Plagwitz. Fresh pasta made every afternoon, a short menu that changes weekly, about 120 natural wines, 40 seats and a private room for up to 14. Open Tuesday to Saturday from 18:00. Guests should get hungry, see the room, book a table, and ask about the private room.',
  foundry: 'Website for Letterwerk, an independent type foundry in Leipzig. Six typefaces for editorial design, each with a specimen, trial fonts and licences for desktop, web and app. Designers should see the letters large, test a typeface with their own words and buy a licence.',
  writer: 'Website for Mara Lind, a writer and essayist. Three books, a monthly newsletter, readings and commissions. Readers should find the books and subscribe; editors should be able to write to her.',
  brisa: 'Website for Brisa, a quiet desk fan with a battery that lasts a working day. Brushless motor at 19 dB, four speeds, turns 90 degrees, charges over USB-C, aluminium body in three colours. 129 euros, shipping in March, pre-orders now. People should see the fan, believe how quiet it is, pick a colour and pre-order.',
};
// r16 Fieldnote's section plan as the plan read it (its hero row: the transcript window)
const FIELDNOTE_ROWS = (hero) => [
  '#hero | beat central-view | what is this and is it for me | the headline over the app | ground page | family hero | width wide | shows ' + hero + ' | built product UI',
  '#record | beat first-step | how does an interview get in | three short steps beside one app window | ground page | family steps | width content | shows the session list with session 4 turning into a transcript | built product UI',
  '#tagging | beat next-step | how do I tag a moment | the app window whose side bar is the tag list | ground page | family split | width content | shows the transcript with the tag picker open on one sentence | built product UI',
  '#patterns | beat result | what do the tags add up to | the pattern view | ground page | family wide-product-view | width wide | shows the pattern view grid of tags across eight sessions | built product UI',
  '#apps | beat price | where does it run | the same moment in a Mac window and a browser tab | ground page | family comparison | width content | shows one tagged moment in the Mac app and in the browser | built product UI',
  '#prices | beat price | what does it cost | the two prices | ground page | family pricing | width reading | shows the two prices of the brief | client brief',
  '#start | beat close | what do I do now | the heading and the download button | ground page | family closing-action | width content | shows the tagged moments of workaround as a stack of cards | built product UI',
];

try {
  // ---------------------------------------------------------------- cues: every cued idea only on its cue
  {
    const fn = ids({ page: 'software', brief: BRIEF.fieldnote, has: 'ui' });
    assert(!fn.some((id) => /^ground (bars|flow|dots)$/.test(id)), 'a notes app names no speed, stream or count, so no shader ground: ' + fn);
    assert(ids({ page: 'software', brief: 'cli that deploys preview builds for every commit' }).includes('ground bars'), 'bars on deploys');
    assert(!ids({ page: 'software', brief: 'a calendar for physiotherapy practices' }).some((id) => /^ground (bars|flow|dots)$/.test(id)), 'a calendar takes no shader');
    assert(!ids({ page: 'product', brief: BRIEF.brisa, has: 'photo' }).includes('photo duotone'), 'a fan sold in three colours takes no duotone on no word');
    ok('every cued idea on its cue: no shader for a notes app or a calendar, bars on deploys, no duotone without its words');
  }
  // ---------------------------------------------------------------- screen first, unless the brief says otherwise
  {
    for (const seed of ['a', 'b', 'c', 'd']) {
      assert.equal(pi.dealPicture({ page: 'software', brief: BRIEF.fieldnote, has: 'ui', sections: 7, seed }).pick.id, 'screen', 'software with its UI deals the screen (seed ' + seed + ')');
      assert.equal(pi.dealPicture({ page: 'software', brief: 'cli that deploys preview builds for every commit', has: 'ui', sections: 7, seed }).pick.id, 'screen', 'a deploy tool with its UI: the screen before bars');
    }
    assert(pi.screenFirst({ page: 'tech', has: '', mappedView: true }), 'a tech hero row that shows a product view');
    assert(!pi.screenFirst({ page: 'tech', has: 'ui', physical: true }), 'a device keeps its own picture, its app no screen hero');
    assert(!pi.screenFirst({ page: 'software', has: 'ui', brief: 'a sync tool for photographers; no screenshots on the site' }), 'the brief says no screenshots');
    assert(!pi.screenFirst({ page: 'software', has: 'command', brief: BRIEF.tracewell }), 'no UI in hand and no product view in the hero row');
    assert.equal(pi.dealPicture({ page: 'software', brief: BRIEF.fieldnote, has: 'ui', sections: 7, seed: 'a', force: 'type wordmark' }).pick.id, 'type wordmark', '--picture still chooses');
    ok('software and tech with the product UI deal the screen; a device, "no screenshots" and --picture deal otherwise');
  }
  // ---------------------------------------------------------------- the r16 briefs through start.mjs plan, two seeds each
  {
    const rows = [];
    for (const seed of ['b74effa138a296fe', 'fit-fieldnote-2']) {
      const { p } = plan('fieldnote', ['--page', 'software', '--trade', 'saas', '--has', 'ui,views:3,steps,plans:2', '--carry', 'steps', '--action', 'link', '--brief', BRIEF.fieldnote, '--seed', seed], FIELDNOTE_ROWS('the transcript window with tagged moments'));
      assert.equal(p.picture.id, 'screen', 'Fieldnote (seed ' + seed + '): the screen, not ' + p.picture.id);
      assert(hc.WINDOW.includes(p.hero), 'Fieldnote (seed ' + seed + '): a window hero, not ' + p.hero);
      rows.push('fieldnote ' + seed.slice(0, 6) + ' ' + p.hero + ' / ' + p.picture.id);
    }
    // (no ui in --has, but the hero row shows the product window: the screen and a window hero all the same)
    {
      const { out, p } = plan('fieldnote-view', ['--page', 'software', '--trade', 'saas', '--has', 'views:3,steps,plans:2', '--carry', 'steps', '--action', 'link', '--brief', BRIEF.fieldnote, '--seed', 'fit-view'], FIELDNOTE_ROWS('the transcript window with tagged moments'));
      assert.equal(p.picture.id, 'screen', 'a hero row that shows the transcript window: the screen, not ' + p.picture.id);
      assert(hc.WINDOW.includes(p.hero), 'a hero row that shows the transcript window: a window hero, not ' + p.hero);
      assert(/^  mapped +the transcript window with tagged moments \(hero/m.test(out), 'the mapped line names the hero row');
      rows.push('fieldnote (hero row only) ' + p.hero + ' / ' + p.picture.id);
    }
    for (const seed of ['e803dd15c332d6e0', 'fit-tracewell-2']) {
      const { p } = plan('tracewell', ['--page', 'software', '--trade', 'devtool', '--has', 'ui,views:2,logos:10,questions,plans:2,command', '--carry', 'words', '--action', 'link', '--sections', '8', '--brief', BRIEF.tracewell, '--seed', seed]);
      assert.equal(p.picture.id, 'screen', 'Tracewell (seed ' + seed + '): the screen, not ' + p.picture.id);
      assert(hc.WINDOW.includes(p.hero), 'Tracewell (seed ' + seed + '): a window hero, not ' + p.hero);
      rows.push('tracewell ' + seed.slice(0, 6) + ' ' + p.hero + ' / ' + p.picture.id);
    }
    for (const seed of ['a32879258fa51fb9', 'fit-brisa-2']) {
      const { p, out } = plan('brisa', ['--page', 'product', '--trade', 'consumer-product', '--has', 'photo,pictures:1,form', '--carry', 'figures', '--action', 'order', '--brief', BRIEF.brisa, '--seed', seed]);
      // (deal-35 a: no photographs of the client's own, so the hero is the object in 3D, the big piece, held by an
      // architecture made for one object; never a stand-in of the same kind of goods)
      assert.equal(p.picture.id, 'three product-turn', 'Brisa (seed ' + seed + '): the object in 3D opens the page, not ' + p.picture.id);
      assert.equal(p.big.id, 'product-turn'); assert.equal(p.big.row, p.scenes[0].id, 'Brisa: the big piece is the hero');
      // (the architectures made to hold one object, read from the index: clean-5 took pinned-chapter out of the pool)
      assert(ARCH.some((a) => a.id === p.architecture && (a.has || []).includes('object')), 'Brisa (seed ' + seed + '): ' + p.architecture + ' holds no object');
      assert(/^  photos +left out: .*the brief names no photographs of the client.s own, so the product itself is modelled in code/m.test(out), 'Brisa: the photos line says use and setting only');
      assert(!hc.WINDOW.includes(p.hero) || p.hero === 'short-rise', 'Brisa (seed ' + seed + '): no window hero, ' + p.hero);
      rows.push('brisa ' + seed.slice(0, 6) + ' ' + p.hero + ' / ' + p.picture.id);
    }
    // with the client's own product photographs: the photograph, and photo-bleed
    for (const seed of ['fit-brisa-own-1', 'fit-brisa-own-2']) {
      const { p } = plan('brisa-own', ['--page', 'product', '--trade', 'consumer-product', '--has', 'photo,pictures:8,form', '--carry', 'figures', '--action', 'order', '--sections', '7', '--brief', BRIEF.brisa + ' The client supplies eight product photographs.', '--seed', seed]);
      assert.equal(p.picture.family, 'photo', 'Brisa with its own photographs (seed ' + seed + '): ' + p.picture.id);
      assert.equal(p.big.id, 'photo-bleed', 'Brisa with its own photographs: big ' + p.big.id);
      rows.push('brisa, own photographs ' + seed.slice(-1) + ' ' + p.hero + ' / ' + p.picture.id + ' / ' + p.architecture);
    }
    ok('r16 briefs, two seeds each: Fieldnote and Tracewell deal the screen in a window hero (also from the hero row alone), Brisa opens on the object in 3D (the photograph with its own)\n    ' + rows.join('\n    '));
  }
  // ---------------------------------------------------------------- handmade goods keep the photograph, engineered objects open in 3D
  {
    assert(pi.handmadeGoods(BRIEF.halde), 'stoneware thrown on the wheel is handmade');
    assert(!pi.handmadeGoods(BRIEF.brisa), 'a desk fan is engineered');
    assert(!pi.handmadeGoods('A ceramic speaker with a brushless motor and a battery, in a glazed body.'), 'both lists and a mechanism: engineered');
    assert(pi.handmadeGoods('Handmade leather bags with a steel buckle.'), 'both lists, no mechanism: handmade');
    const rows = [];
    // (fix-38b, tests/thrown-deal.mjs: lathe goods such as Halde's stoneware without photographs of the client's own are
    // dealt the three kit's thrown piece; the photograph rule holds for the other handmade goods, here hand-woven blankets)
    const LOOM = 'Website for Loom, hand-woven wool blankets and throws from a small weaving studio in the Scottish Borders. Each piece is woven on a wooden loom from local wool and dyed with plants. We sell online across Europe and weave custom pieces for hotels. Customers should see the weave and the colours up close, buy from the collection, and hotels should be able to ask for a quote.';
    for (const seed of ['56ff1a0be0a4f7c1', 'fit-halde-3']) {
      const { p } = plan('loom-photo', ['--page', 'product', '--trade', 'studio', '--has', 'photo,pictures:13,form', '--carry', 'list,photos', '--action', 'order', '--sections', '7', '--brief', LOOM, '--seed', seed]);
      assert.equal(p.picture.family, 'photo', 'Loom (seed ' + seed + '): handmade goods with stand-in photographs keep the photograph, not ' + p.picture.id);
      assert.equal(p.big.id, 'photo-bleed', 'Loom (seed ' + seed + '): big ' + p.big.id);
      rows.push('loom ' + seed.slice(0, 6) + ' ' + p.hero + ' / ' + p.picture.id + ' / big ' + p.big.id);
      const halde = plan('halde-photo', ['--page', 'product', '--trade', 'ceramics', '--has', 'photo,pictures:13,form', '--carry', 'list,photos', '--action', 'order', '--sections', '7', '--brief', BRIEF.halde, '--seed', seed]).p;
      assert.equal(halde.big.id, 'thrown-piece', 'Halde (seed ' + seed + '): lathe goods without photographs of their own take the thrown piece, not ' + halde.big.id);
      rows.push('halde ' + seed.slice(0, 6) + ' ' + halde.hero + ' / ' + halde.picture.id + ' / big ' + halde.big.id);
    }
    ok('handmade and organic goods with stand-in photographs keep the photograph and photo-bleed (lathe goods take the thrown piece); a mechanism in the brief makes it engineered\n    ' + rows.join('\n    '));
  }
  // ---------------------------------------------------------------- a place, product, service or portfolio never opens on type alone
  {
    const noType = (o, what) => assert(!ids(o).some((id) => id.startsWith('type ')), what + ': no type idea, got ' + ids(o).join(', '));
    noType({ page: 'place', brief: BRIEF.kalkwand, has: 'photo,pictures:6', photoPage: true }, 'a hall with photographs');
    noType({ page: 'product', brief: BRIEF.halde, has: 'photo' }, 'stoneware with photographs');
    noType({ page: 'place', brief: BRIEF.osteria, has: 'photo' }, 'a wine bar with photographs');
    noType({ page: 'service', brief: 'architecture studio for houses and interiors, twelve projects', has: '' }, 'a portfolio that will find stand-ins');
    noType({ page: 'place', brief: 'a guesthouse by the lake with eleven rooms', has: '' }, 'a place without photographs yet');
    assert(ids({ page: 'service', brief: BRIEF.foundry, has: '' }).includes('type wordmark'), 'a type foundry may open on its name');
    assert(ids({ page: 'service', brief: BRIEF.writer, has: 'photo' }).includes('type wordmark'), 'a writer may open on the name, photographs or not');
    assert(ids({ page: 'place', brief: BRIEF.kalkwand, has: 'photo', noPhotoHero: true }).some((id) => id.startsWith('type ')), 'a page no photograph can open keeps the type ideas');
    assert(ids({ page: 'software', brief: 'a notes app', has: '' }).includes('type wordmark'), 'software keeps the wordmark idea (the screen leads where the UI is in hand)');
    const rows = [];
    const cases = [
      ['kalkwand', BRIEF.kalkwand, ['--page', 'place', '--trade', 'bouldering hall', '--has', 'photo,pictures:6,plans:3,form', '--carry', 'photos,figures,list', '--action', 'booking', '--booking', 'class', '--last-section', 'form', '--sections', '7'], ['58927fa2b5f2ac6e', 'fit-kalkwand-2']],
      ['halde', BRIEF.halde, ['--page', 'product', '--trade', 'ceramics', '--has', 'photo,pictures:13,form', '--carry', 'list,photos', '--action', 'order', '--sections', '7'], ['56ff1a0be0a4f7c1', 'fit-halde-2']],
      ['osteria', BRIEF.osteria, ['--page', 'place', '--trade', 'restaurant', '--has', 'photo,pictures:9,names:9,form', '--carry', 'list,photos', '--action', 'booking', '--booking', 'table', '--last-section', 'form', '--sections', '8'], ['dc2f6f2b9d1a77e3', 'fit-osteria-2']],
    ];
    for (const [name, brief, args, seeds] of cases) for (const seed of seeds) {
      const { p } = plan(name, [...args, '--brief', brief, '--seed', seed]);
      assert.notEqual(p.picture.family, 'type', name + ' (seed ' + seed + '): a picture, not ' + p.picture.id);
      assert(!['title-page', 'wordmark-poster', 'word', 'statement', 'centred-statement', 'giant-left-type'].includes(p.hero) || p.picture.family !== 'type', name + ': hero ' + p.hero);
      assert(hc.carries(p.hero, p.picture.id), name + ' (seed ' + seed + '): the hero ' + p.hero + ' carries ' + p.picture.id);
      rows.push(name + ' ' + seed.slice(0, 6) + ' ' + p.hero + ' / ' + p.picture.id);
    }
    for (const seed of ['fit-foundry-1', 'fit-foundry-2', 'fit-foundry-3', 'fit-foundry-4']) {
      const d = pi.dealPicture({ page: 'service', brief: BRIEF.foundry, has: '', sections: 7, seed });
      rows.push('foundry ' + seed.slice(-1) + ' ' + d.pick.id);
      assert(d.pool.some((c) => c.family === 'type'), 'the foundry pool holds a type idea');
    }
    ok('a place, product, service or portfolio never opens on type alone (Kalkwand, Halde, Osteria, two seeds each); a type foundry and a writer may\n    ' + rows.join('\n    '));
  }
} finally { fs.rmSync(work, { recursive: true, force: true }); }
console.log('picture-fit: all checks passed');

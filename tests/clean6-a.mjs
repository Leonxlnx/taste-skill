#!/usr/bin/env node
// clean6-a (clean-6 Part A, 10 Dec; round 23 at efe5f6dc): one grade, no repeats, no odd shapes. The critics of r23 marked
// photographs in two grades (Osteria's tagliatelle nest cut out on studio white beside dim evening rooms), a cobalt
// duotone that turned Feld's timber and brick into blueprints, an arched corner on one picture (Osteria #private, Feld
// #contact), the hero's photograph again in the close and the footer (Osteria's nest three times, Feld's timber), and
// Tracewell's ground going dark, white, dark. Headless Chrome for the gate's probes (grades(), the study module,
// consistency.mjs's photo-repeat).
//   item 1  the band kept on three plans (plan.json grade light, the one light line), pick --band deals nothing outside
//           it, fetch names a frame outside the plan's band, the gate's photo-band FAILs one (clean-8b) and two, an opening's
//           hidden crossing photograph is read from its file
//   item 2  no duotone dealt on 30 plans with the old cue words; a brief that names it gets it; r23 Feld plain, graded
//           by its subject
//   item 3  no mask dealt on 40 plans, a kept plan with it prints soft, no mask rule in system.css; photo-radius WARNs an
//           arched corner (and the study module FAILs photo-band on a fixture with the plan beside it)
//   item 4  the photo-bleed callback in words; photo-repeat FAILs the hero's file in the footer and a crossing photograph
//           shown again, the landing passes
//   item 5  the r23 Tracewell plan's #install on the hero's ground, 36 plans with no short section flipped, the runs named
//   TASTE_SKILL_TMP=<dir> node tests/clean6-a.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean6-a-'));
const ok = (m) => console.log('ok - ' + m);
const env = { ...process.env, TASTE_SKILL_RECENT: 'off' };
const band = await import(pathToFileURL(path.join(SKILL, 'scripts', 'lib', 'photo-band.mjs')).href);
const study = await import(pathToFileURL(path.join(SKILL, 'scripts', 'study-checks.mjs')).href);
const LIB = JSON.parse(fs.readFileSync(path.join(SKILL, 'assets', 'photos', 'photos.json'), 'utf8'));
const byId = new Map(LIB.photos.map((p) => [p.id, p]));

// a plan through start.mjs in its own folder (the r23 inputs where named, a section plan copied beside it)
const plan = (name, args, rows) => {
  const dir = path.join(work, name), dot = path.join(dir, '.taste-skill');
  fs.mkdirSync(dot, { recursive: true });
  if (rows) { fs.writeFileSync(path.join(dot, 'sections.txt'), rows); args = [...args, '--section-plan', '.taste-skill/sections.txt']; }
  const out = execFileSync(process.execPath, [path.join(SKILL, 'scripts', 'start.mjs'), 'plan', ...args, '--no-record', '--no-recent'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env });
  return { dir, out: out.replace(/\r\n/g, '\n'), p: JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')) };
};
const pick = (args) => {
  const r = spawnSync(process.execPath, [path.join(SKILL, 'scripts', 'photos.mjs'), 'pick', ...args, '--json', '--no-recent'], { cwd: work, encoding: 'utf8', env, windowsHide: true, timeout: 60000 });
  assert.equal(r.status, 0, 'pick ' + args.join(' ') + ': ' + r.stderr);
  return JSON.parse(r.stdout);
};

// the r23 briefs (plan.json deal.inputs of E:\tasteskill-test-255\r23-*), their seeds and section plans
const R23 = {
  osteria: { seed: '5dcd0a9b957766e9', inputs: { action: 'booking', booking: 'table', brief: 'Website for Osteria Lume, our wine bar and pasta kitchen in Leipzig-Plagwitz. Fresh pasta made every afternoon, a short menu that changes weekly (this week: tagliatelle with ragù 16 euros, ravioli with ricotta and lemon 15, pappardelle with mushrooms 17, tiramisu 8), about 120 natural wines (by the glass from 6 euros, bottles from 32), 40 seats and a private room for up to 14. Open Tuesday to Saturday from 18:00. Guests should get hungry, see the room, book a table, and ask about the private room.', carry: 'words,list,photos', has: 'photo,pictures:10,names:4,form', 'last-section': 'form', page: 'place', trade: 'restaurant' },
    rows: [
      "#top | beat arrival | what is this and when is it open | this afternoon's pasta, tonight; wine bar and pasta kitchen in Leipzig-Plagwitz; book a table | thread: tonight's pasta named | ground page | family hero | width bleed | shows a plate of pasta with a glass of red wine | stand-in photograph",
      "#afternoon | beat stage | why is the pasta different here | the afternoon in three moments: dough, cut and filled pasta, the plate at 18:00 | thread: the pasta from dough to plate | ground page | family steps | width wide | shows hands in dough, ravioli being filled, the pasta on the plate | stand-in photographs",
      "#menu | beat stage | what can I eat and what does it cost | this week's four dishes with prices | thread: the tagliatelle at 16 euros | ground page | family menu | width content | shows the pasta shapes of this week | client brief, stand-in photographs",
      "#wine | beat stage | what is there to drink | about 120 natural wines, glass from 6, bottles from 32 | thread: the glass beside the plate | ground page | family figure-statement | width content | shows wine glasses on a laid table | stand-in photograph",
      "#room | beat practical | where do I sit and when can I come | 40 seats, Tuesday to Saturday from 18:00, Leipzig-Plagwitz | thread: the table the plate lands on | ground page | family visit-hours | width wide | shows the whole dining room | stand-in photograph",
      "#private | beat stage | can we come as a group | the private room for up to 14 and its enquiry form | thread: the same pasta for fourteen | ground page | family enquiry-form | width content | shows a long laid table | stand-in photograph",
      "#book | beat close | how do I get a table | the booking form, the hours | thread: 18:00, the plate arrives | ground page | family closing-action | width reading | shows nothing | client brief",
    ].join('\n') + '\n' },
  feld: { seed: '50f4300b18c8d6f9', inputs: { action: 'contact', brief: 'Website for Atelier Feld, a four-person architecture studio in Vienna. We design and convert small public buildings in timber and reused brick: a village library in the Waldviertel, a timber kindergarten in Graz, a former brewery turned music school in Linz. Eleven competition wins since 2011. Councils and foundations should see the built work, understand how we work with the people who will use a building from the first sketch, and get in touch about a new project.', carry: 'words,list,photos', has: 'photo,pictures:6,names:3', 'last-section': 'form', page: 'service', trade: 'architecture' },
    rows: [
      "#top | beat range | what does this studio build, and for whom | the h1, the lead and an index of the three buildings by town | thread: the users named in the h1 | ground page | family hero | width content | shows a timber room | stand-in",
      "#library | beat example | how do they work with the people who will use a building | the village library in three states: first sketch with the readers, timber frame, reading room | thread: the first sketch, drawn with the readers | ground page | family steps | width wide | shows the library at each state | stand-in",
      "#kindergarten | beat remainder | what else have they built in timber | the timber kindergarten in Graz with one fact line | thread: planned with teachers and parents from the first sketch | ground page | family case-studies | width wide | shows a timber kindergarten room | stand-in",
      "#music-school | beat remainder | can they convert an old building | the former brewery in Linz turned music school, its brick kept and reused | thread: the users from the first sketch | ground page | family split | width content | shows the brick brewery building | stand-in",
      "#studio | beat buying | why trust a studio of four with a public building | eleven competition wins since 2011, how councils and foundations reach them, small buildings only | thread: one architect from sketch to opening | ground alt | family editorial-statement | width reading | shows nothing | client brief",
      "#contact | beat close | how do we start a project | the enquiry form: name, council or foundation, email, the place and the building | thread: bring the people who will use it | ground page | family closing-action | width content | shows the enquiry form | client brief",
    ].join('\n') + '\n' },
  tracewell: { seed: 'f48a44789bcd3738', inputs: { action: 'link', brief: 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.', carry: 'words,steps', has: 'ui,plans:2', page: 'software', trade: 'devtool' },
    rows: [
      "#top | beat central-view | what is this and can I see a real trace | the trace of one slow checkout request across five services, a queue and a database, as a waterfall | thread: POST /checkout at 2.84 s, whole | ground page | family hero | width wide | shows the trace waterfall of POST /checkout | client brief",
      "#install | beat first-step | how do I start and does it take my OpenTelemetry data | the one install line and the two exporter settings that point OpenTelemetry at it | thread: POST /checkout arriving as its first spans | ground page | family code-panel | width content | shows the terminal with the install line and the first spans arriving | client brief",
      "#trace | beat next-step | what does the trace tell me in a minute | the same trace read in four steps: the whole request, the services, the database, the 1.9 s gap | thread: POST /checkout read top to bottom | ground page | family wide-product-view | width wide | shows the trace window in four states | client brief",
      "#span | beat result | what was the slow part | the gap opened as one span record: the orders queue, its wait, its consumer and attributes | thread: the one span of POST /checkout that waited 1.9 s | ground page | family split | width content | shows the span detail panel beside its row of the waterfall | client brief",
      "#pricing | beat price | what does it cost and who runs it | two ways to run it: self-hosted free for teams, hosted from 20 dollars a month | thread: none | ground band | family pricing | width content | shows the two plans with their prices | client brief",
      "#close | beat close | how do I try it now | the install line again beside the request's name | thread: POST /checkout, now the reader's own | ground page | family closing-action | width reading | shows nothing | client brief",
    ].join('\n') + '\n' },
};
const argsOf = (c) => [...Object.entries(c.inputs).flatMap(([k, v]) => ['--' + k, v]), '--seed', c.seed];
const r23 = {};
for (const [k, c] of Object.entries(R23)) r23[k] = plan('r23-' + k, argsOf(c), c.rows);

// ---------------------------------------------------------------- item 1: one light a page
{
  // the band on three plans: Osteria (an evening wine bar) low light and warm, Feld and a daylight hotel in daylight
  const chasa = plan('chasa', ['--brief', 'Website for Chasa Lunga, a hotel with 16 rooms in a restored 1890s post house at the foot of the Albula pass in Graubünden. Pine-panelled rooms, a sauna that looks down the valley, half board from the valley\'s farms. Rooms from 190 francs a night.', '--page', 'place', '--trade', 'hotel', '--has', 'photo', '--action', 'booking', '--seed', 'clean6a-chasa']);
  const want = { osteria: ['low', r23.osteria], feld: ['day', r23.feld], chasa: ['day', chasa] };
  for (const [k, [light, r]] of Object.entries(want)) {
    assert(r.p.grade && r.p.grade.light === light, `${k}: plan.json grade light ${light}: ${JSON.stringify(r.p.grade)}`);
    const temp = r.p.grade.id === 'warm' ? 'warm' : r.p.grade.id === 'mono' ? null : 'neutral';
    const words = band.bandWords({ light, temp });
    assert(new RegExp('^  one light +' + words.replace(/[,]/g, '\\$&')).test(r.out.split('\n').find((l) => /^  one light /.test(l)) || ''), `${k}: the short plan's one light line names ${words}:\n` + r.out);
    assert(r.out.includes('--band ' + light + (temp ? ',' + temp : '')), `${k}: the line names the pick option`);
    assert(Buffer.byteLength(r.out) <= 8192, `${k}: the plan stays under 8 KB (${Buffer.byteLength(r.out)})`);
  }
  assert(/cut-out on studio white/.test(r23.osteria.out), 'the low-light line keeps a cut-out on studio white out');
  ok(`the band on three plans: Osteria ${band.bandWords({ light: r23.osteria.p.grade.light, temp: r23.osteria.p.grade.id === 'warm' ? 'warm' : 'neutral' })}, Feld and Chasa daylight; the short plan's one light line names it and pick --band (plans ${['osteria', 'feld'].map((k) => Buffer.byteLength(want[k][1].out)).join(', ')}, ${Buffer.byteLength(chasa.out)} bytes)`);

  // pick --band: every measured frame dealt is inside the band (the cafe's dark espresso frames on a daylight page, the
  // florist's stems on studio white on a low-light one)
  let judged = 0;
  for (const [args, b] of [[['--trade', 'cafe', '--draft-lead', '--pictures', '8', '--sections', 'hero,bar,coffee,roastery,bar,coffee'], 'day,neutral'], [['--trade', 'florist', '--draft-lead', '--pictures', '8', '--sections', 'hero,flowers,stems,workshop,flowers'], 'low,warm'], [['--trade', 'bar', '--draft-lead', '--pictures', '6', '--sections', 'hero,bar,drinks,room'], 'low,warm']]) {
    for (const seed of ['a', 'b', 'c']) {
      const j = pick([...args, '--seed', 'clean6a-' + seed, '--band', b]);
      assert.equal(j.band, b, 'the deal names its band');
      for (const ph of j.photos.filter((x) => !x.empty)) { const p = byId.get(ph.id); if (typeof p.lstar !== 'number') continue; judged++; assert.equal(band.outOfBand(p, band.parseBand(b)), '', `${args[1]} ${b} seed ${seed}: ${p.id} (L* ${p.lstar}, white ${p.white}, b* ${p.bstar}) is outside the band`); }
    }
  }
  assert(judged >= 12, 'measured frames were dealt: ' + judged);
  // without the band the cafe's deals hold a low-light frame now and then: the band is what keeps them out
  const loose = ['a', 'b', 'c', 'd'].flatMap((s) => pick(['--trade', 'cafe', '--draft-lead', '--pictures', '8', '--sections', 'hero,bar,coffee,roastery,bar,coffee', '--seed', 'clean6a-' + s]).photos.filter((x) => !x.empty).map((x) => byId.get(x.id)));
  assert(loose.some((p) => band.lightClass(p) === 'low'), 'a cafe deal without --band holds a low-light frame');
  ok(`pick --band: ${judged} measured frames dealt over three trades and three seeds, none outside the band (the cafe's dark espresso frames out of a daylight page, which a deal without --band takes)`);

  // the gate's photo-band: measured as grades() returns them
  const ph = (src, light) => ({ src, sel: 'figure', L: light.lstar, a: 0, b: light.bstar, C: 10, light });
  const room = (i) => ph(`room-${i}.webp`, { lstar: 33.9, bstar: 6, white: 0.01, dark: 0.5, edge: 0.01, clear: 0 });
  const nest = ph('nest.webp', { lstar: 90.4, bstar: 9.8, white: 0.8, dark: 0, edge: 1, clear: 0 });
  const nest2 = ph('pappardelle.webp', { lstar: 92.5, bstar: 9.1, white: 0.78, dark: 0, edge: 1, clear: 0 });
  const cut = ph('nest-cut.webp', { lstar: 74, bstar: 30, white: 0.05, dark: 0, edge: 0, clear: 0.55 });
  const ricotta = ph('ricotta.webp', { lstar: 65.7, bstar: 35.2, white: 0, dark: 0.08, edge: 0, clear: 0 });
  const low = { light: 'low', temp: 'warm' }, day = { light: 'day', temp: 'neutral' };
  // (clean-8b item 1: one photograph outside the band FAILs now that photos.mjs grades the page into it, and the warmth
  // is held to the grade's window: the r23 ricotta at b* 35.2 is too golden as it came, at 14 as graded it passes)
  const graded = ph('ricotta-graded.webp', { ...ricotta.light, bstar: 14.1 });
  const one = study.bandFindings({ photos: [room(1), room(2), graded, nest] }, low);
  assert(one.length === 1 && one[0].check === 'photo-band' && one[0].sev === 'FAIL' && /1 photograph outside/.test(one[0].msg) && /nest\.webp: a cut-out on studio white/.test(one[0].msg), 'one photograph outside the band FAILs: ' + JSON.stringify(one));
  const two = study.bandFindings({ photos: [room(1), room(2), nest, nest2] }, low);
  assert(two.length === 1 && two[0].sev === 'FAIL' && /2 photographs/.test(two[0].msg), 'two outside FAIL: ' + JSON.stringify(two));
  assert.deepEqual(study.bandFindings({ photos: [room(1), room(2), graded, cut] }, low), [], 'a cut-out on a transparent ground and a mid frame pass');
  const gold = study.bandFindings({ photos: [room(1), room(2), ricotta] }, low);
  assert(gold.length === 1 && gold[0].sev === 'FAIL' && /ricotta\.webp: too golden/.test(gold[0].msg), 'the ungraded ricotta at b* 35 FAILs: ' + JSON.stringify(gold));
  const dark = study.bandFindings({ photos: [room(1), room(2), ph('bench.webp', { lstar: 61, bstar: 4, white: 0.02, dark: 0.05, edge: 0.02, clear: 0 })] }, day);
  assert(dark.length === 1 && dark[0].sev === 'FAIL' && /low light/.test(dark[0].msg), 'two dim rooms on a daylight page FAIL: ' + JSON.stringify(dark));
  assert.deepEqual(study.bandFindings({ photos: [room(1), nest] }, null), [], 'a plan without a band is not judged');
  // the plan's band as the gate reads it, beside the page
  const page = path.join(r23.osteria.dir, 'index.html'); fs.writeFileSync(page, '<!doctype html>');
  assert.deepEqual(study.planBand(page), { light: 'low', temp: r23.osteria.p.grade.id === 'warm' ? 'warm' : 'neutral' }, 'planBand reads plan.json grade');
  ok('photo-band: a cut-out on studio white beside low-light rooms FAILs (clean-8b: one is enough), two FAIL, dim rooms on a daylight page FAIL, an ungraded golden frame FAILs; a transparent cut-out and a graded mid frame pass; the band read from plan.json');

  // fetch names a frame outside the plan's band (a library frame on studio white into the low-light Osteria folder)
  const white = LIB.photos.find((p) => p.files && band.onWhite(p) && !p.weak);
  const r = spawnSync(process.execPath, [path.join(SKILL, 'scripts', 'photos.mjs'), 'fetch', white.id, '--out', r23.osteria.dir, '--no-recent'], { cwd: work, encoding: 'utf8', env, windowsHide: true, timeout: 120000 });
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert(/OUTSIDE the page's one light \(low light/.test(r.stdout) && /cut-out on studio white/.test(r.stdout), 'fetch names the frame outside the band:\n' + r.stdout);
  ok(`fetch: ${white.id} (on studio white) fetched into the low-light plan's folder is named outside its one light`);

  // the opening's photographs count (motion-1's shrink-into-intro crosses photographs that wait hidden, lazy, until their
  // turn): the gate's grades() reads them from their files, so a crossing frame on studio white is outside the low band
  const dir = path.join(work, 'opening-band'); fs.mkdirSync(dir, { recursive: true });
  const lowFrames = LIB.photos.filter((p) => p.files && !p.weak && band.lightClass(p) === 'low').slice(0, 2);
  for (const [i, p] of [...lowFrames, white].entries()) fs.copyFileSync(path.join(SKILL, 'assets', 'photos', p.files[0].file), path.join(dir, 'p' + i + '.webp'));
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Opening</title><style>body{margin:0} [data-op-cross]{display:none} section{min-height:100vh} img{display:block;width:720px;height:480px;object-fit:cover}</style></head><body><main>
<section class="hero" data-opening="shrink-into-intro"><img class="hero__bg" src="p0.webp" alt="The room"><img data-op-cross src="p2.webp" alt="" loading="lazy"><img data-op-cross src="p1.webp" alt="" loading="lazy"></section>
<section data-op-next><figure data-op-land><img src="p1.webp" alt="The bar" loading="lazy"></figure></section></main></body></html>`);
  const { startChrome, CPU_GL } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'lib', 'browser.mjs')).href);
  const { createStaticServer, listenLocal } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'lib', 'serve.mjs')).href);
  const server = createStaticServer(dir, { page: path.join(dir, 'index.html') });
  const port = await listenLocal(server, 5541, 5542);
  const chrome = startChrome({ base: path.join(dir, 'chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
  let PG = null;
  try {
    await chrome.ready;
    const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p) => chrome.call(m, p, sessionId, 60000);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    for (let i = 0; i < 50; i++) { const r = await S('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }); if (r.result.value === 'complete') break; await new Promise((x) => setTimeout(x, 100)); }
    await S('Runtime.evaluate', { expression: '(' + study.studyLib.toString() + ')([], false)', returnByValue: true });
    PG = (await S('Runtime.evaluate', { expression: 'window.__st.grades()', awaitPromise: true, returnByValue: true })).result.value;
  } finally { try { await chrome.close(); } catch { /* gone */ } server.close(); }
  assert.equal(PG.photos.length, 3, 'the hero, the crossing frame on white and the landing picture are read: ' + JSON.stringify(PG.photos));
  const crossing = study.bandFindings(PG, { light: 'low', temp: null });
  assert(crossing.length === 1 && crossing[0].sev === 'FAIL' && /p2\.webp/.test(crossing[0].msg), 'the hidden crossing frame on studio white is outside the low band: ' + JSON.stringify(crossing));
  ok('the opening counts: a crossing photograph that waits hidden and lazy is read from its file, and one on studio white is outside the low band');
}

// ---------------------------------------------------------------- item 2: no duotone on photographs
{
  // 30 plans whose briefs carry the old cue words (studio, foundation, school, festival, museum, theatre, agency,
  // magazine, label, conference, culture) and photographs: none is dealt a duotone, and the grade follows the subject
  const CUE = [
    ['service', 'agency', 'Website for Atelier Nord, a three-person architecture studio in Basel: schools and a foundation\'s library in timber.'],
    ['service', 'studio', 'Website for Halle 7, a design studio and agency for museums and theatres in Leipzig.'],
    ['place', '', 'Website for Kulturhaus Mühle, a theatre and festival venue in an old mill: concerts, a museum night, a summer festival.'],
    ['service', '', 'Website for the Grünwald Foundation, a nonprofit that funds music schools in rural Austria; its annual report and a conference.'],
    ['place', '', 'Website for Kino Lux, a small cinema and culture bar with a film festival every spring.'],
    ['product', '', 'Website for Pressed, a record label and magazine from Hamburg: vinyl, posters and a quarterly print magazine.'],
  ];
  let n = 0; const grades = {};
  for (let i = 0; i < 30; i++) {
    const [page, trade, brief] = CUE[i % CUE.length];
    const r = plan('duo-' + i, ['--brief', brief, '--page', page, ...(trade ? ['--trade', trade] : []), '--has', i % 2 ? 'photo' : 'photo,pictures:6', '--action', page === 'product' ? 'order' : 'contact', '--seed', 'clean6a-duo-' + i, '--verbose']);
    assert.notEqual(r.p.picture?.id, 'photo duotone', `${i}: ${brief.slice(0, 50)} dealt a duotone`);
    assert(!/make duotone/.test(r.out), `${i}: the plan makes a duotone ground`);
    if (r.p.grade) grades[r.p.grade.id] = (grades[r.p.grade.id] || 0) + 1;
    n++;
  }
  // the picture deal takes it only for a brief that asks for it by name
  const pi = await import(pathToFileURL(path.join(SKILL, 'scripts', 'picture-idea.mjs')).href);
  const ids = (o) => pi.pictureCandidates(o).map((c) => c.id);
  assert(!ids({ page: 'service', brief: CUE[0][2], has: ['photo'] }).includes('photo duotone'), 'no duotone for an architecture studio');
  assert(ids({ page: 'service', brief: 'a theatre festival whose posters are printed in duotone', has: ['photo'] }).includes('photo duotone'), 'a brief that names it gets it');
  // the r23 Feld plan: a photograph plain, and a grade from its subject, never from the cobalt accent
  assert.equal(r23.feld.p.picture.id, 'photo', 'r23 Feld: the photograph plain: ' + r23.feld.p.picture.id);
  assert.notEqual(r23.feld.p.grade.id, 'cool', 'r23 Feld: no cool grade from the accent');
  ok(`no duotone dealt on ${n} plans with the old cue words (grades ${JSON.stringify(grades)}); a brief that names it gets it; r23 Feld plain, grade ${r23.feld.p.grade.id}`);
}

// ---------------------------------------------------------------- item 3: the picture mask retired
{
  const pics = {};
  for (let i = 0; i < 40; i++) {
    const [page, brief] = [['place', 'Website for Osteria Lume, a pasta kitchen and wine bar in Leipzig, open from 18:00.'], ['service', 'Website for Atelier Nord, an architecture studio in Basel.'], ['product', 'Website for Halde, handmade stoneware bowls and cups from Lisbon.'], ['place', 'Website for Chasa Lunga, a hotel with 16 rooms in the Albula valley.']][i % 4];
    const r = plan('mask-' + i, ['--brief', brief, '--page', page, '--has', 'photo', '--action', page === 'product' ? 'order' : 'contact', '--seed', 'clean6a-mask-' + i, '--verbose']);
    assert(['square', 'soft'].includes(r.p.pictures), `${i}: pictures ${r.p.pictures}`);
    assert(!/data-picture-mask|shaped mask/.test(r.out), `${i}: the plan names the mask`);
    pics[r.p.pictures] = (pics[r.p.pictures] || 0) + 1;
  }
  // a kept plan from before (r23 Osteria and Feld: "soft with one shaped mask") prints soft
  const kept = r23.feld.dir, pj = path.join(kept, '.taste-skill', 'plan.json'), p = JSON.parse(fs.readFileSync(pj, 'utf8'));
  fs.writeFileSync(pj, JSON.stringify({ ...p, pictures: 'soft with one shaped mask' }, null, 1));
  const again = execFileSync(process.execPath, [path.join(SKILL, 'scripts', 'start.mjs'), 'plan', ...argsOf(R23.feld), '--section-plan', '.taste-skill/sections.txt', '--no-record', '--no-recent', '--verbose'], { cwd: kept, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env });
  assert(/is kept and printed again/.test(again) && !/data-picture-mask|shaped mask/.test(again) && /pictures +soft: set data-pictures="soft"/.test(again), 'a kept plan with the mask prints soft:\n' + again.split('\n').filter((l) => /pictures/.test(l)).join('\n'));
  assert.equal(JSON.parse(fs.readFileSync(pj, 'utf8')).pictures, 'soft', 'the kept plan.json is written soft');
  const css = fs.readFileSync(path.join(SKILL, 'assets', 'system.css'), 'utf8');
  assert(!/\[data-picture-mask\]/.test(css), 'system.css holds no picture mask');
  ok(`no mask dealt on 40 plans (${JSON.stringify(pics)}); a kept plan with the mask prints soft; system.css holds no [data-picture-mask]`);
}

// ---------------------------------------------------------------- the study gate on two pages: photo-band and photo-radius
{
  const { startChrome, CPU_GL } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'lib', 'browser.mjs')).href);
  const { createStaticServer, listenLocal } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'lib', 'serve.mjs')).href);
  const dir = path.join(work, 'study'); fs.mkdirSync(path.join(dir, 'band', '.taste-skill'), { recursive: true });
  const lows = LIB.photos.filter((p) => p.files && !p.weak && band.lightClass(p) === 'low').slice(0, 3);
  const whites = LIB.photos.filter((p) => p.files && !p.weak && band.onWhite(p)).slice(0, 2);
  [...lows, ...whites].forEach((p, i) => { fs.copyFileSync(path.join(SKILL, 'assets', 'photos', p.files[0].file), path.join(dir, 'p' + i + '.webp')); fs.copyFileSync(path.join(SKILL, 'assets', 'photos', p.files[0].file), path.join(dir, 'band', 'p' + i + '.webp')); });
  const pageOf = (figs) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Osteria: dinner from six</title><style>body{margin:0;font:18px/1.5 system-ui;background:#f3efe8} main>section{min-height:100vh;padding:120px 64px;box-sizing:border-box} h1{font-size:72px} figure{margin:0 0 48px;width:640px;height:420px;overflow:clip} figure img{width:100%;height:100%;object-fit:cover;display:block}</style></head><body><main>
<section class="hero"><h1>Dinner from six</h1><figure><img src="p0.webp" alt="The room"></figure></section>
<section><h2>The kitchen</h2>${figs}</section></main></body></html>`;
  fs.writeFileSync(path.join(dir, 'arch.html'), pageOf('<figure><img src="p1.webp" alt="The bar"></figure><figure style="border-start-start-radius:28% 38%"><img src="p2.webp" alt="A long table"></figure>'));
  fs.writeFileSync(path.join(dir, 'band', 'index.html'), pageOf('<figure><img src="p1.webp" alt="The bar"></figure><figure><img src="p3.webp" alt="Pasta on white"></figure><figure><img src="p4.webp" alt="A bowl on white"></figure>'));
  fs.writeFileSync(path.join(dir, 'band', '.taste-skill', 'plan.json'), JSON.stringify({ grade: { id: 'warm', temp: 6, sat: 1, light: 'low' } }));
  const server = createStaticServer(dir, { page: path.join(dir, 'arch.html') });
  const port = await listenLocal(server, 5543, 5549);
  const chrome = startChrome({ base: path.join(dir, 'chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
  const errors = [];
  let A, Bd;
  try {
    await chrome.ready;
    const openTab = async ({ width = 1440, height = 900, mobile = false } = {}) => {
      const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
      const S = (m, p, t = 90000) => chrome.call(m, p, sessionId, t);
      await S('Page.enable'); await S('Runtime.enable');
      await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
      return {
        async goto(url) { await S('Page.navigate', { url }); for (let i = 0; i < 100; i++) { const r = await S('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }); if (r.result.value === 'complete') break; await new Promise((x) => setTimeout(x, 100)); } },
        async eval(expression, t = 90000) { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, t); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
        async close() { await chrome.call('Target.closeTarget', { targetId }); },
      };
    };
    const run = (file) => study.studyMod.run({ url: `http://127.0.0.1:${port}/${file}`, pageFile: path.join(dir, file), type: 'place', first: true, openTab, waitReady: async () => {}, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } });
    A = await run('arch.html');
    Bd = await run('band/index.html');
  } finally { try { await chrome.close(); } catch { /* gone */ } server.close(); }
  assert(!errors.some((e) => /photo-count|photo-grade/.test(e)), 'the photo probes ran: ' + errors.join('; '));
  const arch = A.filter((f) => f.check === 'photo-radius');
  assert(arch.some((f) => /shaped corner/.test(f.msg)), 'an arched corner on one picture WARNs photo-radius: ' + JSON.stringify(arch));
  const bandF = Bd.filter((f) => f.check === 'photo-band');
  // (clean-8b item 1: the library's low frames as they come are cooler than the warm grade's window, so they count too;
  // the two cut-outs are named as such)
  assert(bandF.length === 1 && bandF[0].sev === 'FAIL' && /photographs outside the plan's one light \(low light, warm\)/.test(bandF[0].msg) && /p3\.webp: a cut-out on studio white/.test(bandF[0].msg) && /p4\.webp: [^;]*;? ?a cut-out on studio white/.test(bandF[0].msg), 'two cut-outs on studio white beside low-light rooms FAIL photo-band: ' + JSON.stringify(bandF));
  assert(!A.some((f) => f.check === 'photo-band'), 'a page whose plan has no band is not judged');
  ok('the study gate: an arched corner on one picture WARNs photo-radius (a shaped corner); two cut-outs on studio white beside low-light rooms FAIL photo-band, read with the plan beside the page');
}

// ---------------------------------------------------------------- item 4: one photograph once
{
  // the deal: a photo-bleed close answers the hero in words, never its photograph again
  const sd = await import(pathToFileURL(path.join(SKILL, 'scripts', 'scene-deal.mjs')).href);
  const scenes = ['#top', '#a', '#b', '#c', '#d', '#close'].map((id, i) => ({ id, role: i === 0 ? 'bleed' : i === 5 ? 'practical' : ['object', 'quiet', 'split', 'bleed'][i - 1] }));
  const cb = sd.backHalf(scenes, scenes.map((s) => ({ family: '' })), { id: 'photo-bleed', row: '#top' }, { page: 'place', brief: 'a wine bar' }).callback;
  assert(cb && /in words/.test(cb.how) && /never the hero’s photograph again/.test(cb.how) && !/data-callback|last light|another crop/.test(cb.how), 'the photo-bleed callback is in words: ' + JSON.stringify(cb));
  let bleeds = 0;
  for (const r of [r23.osteria, r23.feld]) {
    if (r.p.big?.id !== 'photo-bleed') continue;
    bleeds++;
    assert(/never the hero’s photograph again/.test(r.p.big.callback.how), 'plan.json big.callback: ' + r.p.big.callback.how);
    assert(/the close, answering the hero in words, never its photograph again/.test(r.out), 'the short plan\'s close row says it');
  }
  assert(bleeds >= 1, 'an r23 plan deals photo-bleed');

  // the gate: photo-repeat FAILs the same file in the footer, and in an opening's crossing photographs (the one that lands
  // on the next section's picture is that picture arriving)
  const { runCheck } = await import(pathToFileURL(path.join(ROOT, 'tests', 'run-check.mjs')).href);
  const dir = path.join(work, 'repeat'); fs.mkdirSync(dir, { recursive: true });
  const files = LIB.photos.filter((p) => p.files && !p.weak).slice(0, 4);
  files.forEach((p, i) => fs.copyFileSync(path.join(SKILL, 'assets', 'photos', p.files[0].file), path.join(dir, 'p' + i + '.webp')));
  const page = (top, body, foot = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Osteria: dinner from six</title><style>
  body{margin:0;font:18px/1.5 system-ui;color:#1d1a17;background:#f3efe8} .wrap{max-width:1200px;margin:0 auto;padding:0 64px}
  main>section{padding:120px 0;min-height:90vh;box-sizing:border-box} h1{font-size:72px;margin:0 0 24px} h2{font-size:48px;margin:0 0 24px}
  .hero{position:relative;min-height:100vh;padding:0} .hero__bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover} .hero .wrap{position:relative;padding-top:50vh;color:#fff}
  [data-op-cross]{display:none} figure{margin:0} figure img{width:560px;height:380px;object-fit:cover;display:block} footer{padding:64px} footer img{width:240px;height:160px;object-fit:cover}
</style></head><body><main>
<section class="hero"${top}><img class="hero__bg" src="p0.webp" alt="The dining room in the evening"></section>
${body}
<section><div class="wrap"><h2>A short menu</h2><p>Four plates and a sweet, changed every week.</p></div></section>
<section><div class="wrap"><h2>Natural wines</h2><p>About a hundred and twenty bottles, opened by the glass.</p></div></section>
</main><footer><p>Osteria, Leipzig</p>${foot}</footer></body></html>`;
  const intro = `<section data-op-next><div class="wrap"><h2>Pasta every afternoon</h2><figure data-op-land><img src="p1.webp" alt="Hands in dough"></figure></div></section>
<section><div class="wrap"><h2>The bar</h2><figure><img src="p2.webp" alt="The bar"></figure></div></section>`;
  const pages = {
    footer: page('', intro.replace(' data-op-next', '').replace(' data-op-land', ''), '<img src="p0.webp" alt="The room again">'),
    landing: page(' data-opening="shrink-into-intro"', intro.replace('<section data-op-next>', '<section data-op-next>'), '').replace('alt="The dining room in the evening">', 'alt="The dining room in the evening"><img data-op-cross src="p3.webp" alt="" loading="lazy"><img data-op-cross src="p1.webp" alt="" loading="lazy">'),
    crossing: page(' data-opening="shrink-into-intro"', intro, '').replace('alt="The dining room in the evening">', 'alt="The dining room in the evening"><img data-op-cross src="p2.webp" alt="" loading="lazy"><img data-op-cross src="p1.webp" alt="" loading="lazy">'),
  };
  for (const [k, html] of Object.entries(pages)) fs.writeFileSync(path.join(dir, k + '.html'), html);
  const OTHERS = ['--no-address', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-rules', '--no-study', '--no-phone2'];
  const repeats = async (name) => {
    const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, name + '.html'), '--quick', '--type', 'place', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(dir, 'profile'), '--out', path.join(dir, name), ...OTHERS], dir, 480000);
    if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr).toString().slice(0, 600));
    const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
    return rep.widths.flatMap((w) => w.findings).filter((f) => f.check === 'photo-repeat');
  };
  const foot = await repeats('footer'), land = await repeats('landing'), cross = await repeats('crossing');
  assert(foot.length === 1 && foot[0].sev === 'FAIL' && /p0/.test(foot[0].text || foot[0].msg), 'the hero\'s file again in the footer FAILs photo-repeat: ' + JSON.stringify(foot));
  assert.equal(land.length, 0, 'an opening whose last crossing photograph lands on the intro\'s picture passes: ' + JSON.stringify(land));
  assert(cross.length === 1 && cross[0].sev === 'FAIL' && /p2/.test(cross[0].text || cross[0].msg), 'a crossing photograph shown again in a later section FAILs: ' + JSON.stringify(cross));
  ok('one photograph once: the photo-bleed close answers the hero in words (scene-deal, the r23 plans, the short plan\'s close row); photo-repeat FAILs the hero\'s file in the footer and a crossing photograph shown again later, the landing passes');
}

// ---------------------------------------------------------------- item 5: the ground once
{
  // a short section between two of one ground on another ground (dark, white, dark), the held stage's own ground aside
  const flips = (p) => {
    const g = p.scenes.map((s) => s.ground), held = p.moment && ['architecture', 'scene', 'kit', 'own'].includes(p.moment.kind) ? p.moment.row : '';
    return p.scenes.filter((s, i) => i > 0 && i < g.length - 1 && g[i - 1] === g[i + 1] && g[i] !== g[i - 1] && s.id !== held).map((s) => s.id);
  };
  // r23 Tracewell: the hero and the trace dark, the install strip between them dark too, and the grounds line says so
  const tw = r23.tracewell;
  assert.deepEqual(flips(tw.p), [], 'r23 Tracewell: ' + tw.p.scenes.map((s) => s.id + ' ' + s.ground).join(' · '));
  const install = tw.p.scenes.find((s) => s.id === '#install');
  assert(install && install.ground === tw.p.scenes[0].ground, '#install takes the hero\'s ground: ' + JSON.stringify(install));
  const gl = tw.out.split('\n').find((l) => /^  grounds /.test(l)) || '';
  const used = new Set(tw.p.scenes.map((s) => s.ground));
  assert(used.size === 1 ? /^  grounds +1 ground: --p-inv-bg .*every section on it/.test(gl) : / to /.test(gl), 'the grounds line names the run: ' + gl);
  // the deal over 36 plans of the six kinds: no short section flips, and a page of two grounds names its runs
  const B = [
    ['software', 'devtool', 'ui', 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time. One line to install. Free for teams; hosted from 20 dollars a month.'],
    ['software', 'saas', 'ui,views:4', 'Website for Ledgerly, bookkeeping software for small shops: connect the bank, sort each receipt in three steps. 12 euros a month.'],
    ['place', 'restaurant', 'photo', 'Website for Osteria Lume, a pasta kitchen and wine bar in Leipzig, open from 18:00, 40 seats and a private room.'],
    ['service', 'studio', 'photo', 'Website for Atelier Feld, an architecture studio in Vienna: libraries and schools in timber and reused brick.'],
    ['product', '', '', 'Website for Nordlicht, a reading lamp machined from one block of aluminium, 290 euros, three finishes.'],
    ['tech', 'hardware', '', 'Website for Kelvo, a battery-powered air-quality sensor for classrooms. 149 euros.'],
  ];
  let n = 0, two = 0;
  for (let i = 0; i < 36; i++) {
    const [page, trade, has, brief] = B[i % B.length];
    const r = plan('ground-' + i, ['--brief', brief, '--page', page, ...(trade ? ['--trade', trade] : []), ...(has ? ['--has', has] : []), '--action', page === 'product' || page === 'tech' ? 'order' : page === 'software' ? 'link' : 'contact', '--seed', 'clean6a-ground-' + i]);
    assert.deepEqual(flips(r.p), [], `${i} ${page}: a short section between two of one ground on another: ` + r.p.scenes.map((s) => s.id + ' ' + s.ground).join(' · '));
    const line = r.out.split('\n').find((l) => /^  grounds /.test(l)) || '';
    if (new Set(r.p.scenes.map((s) => s.ground)).size > 1) { two++; assert(/, in runs, never back and forth: .+ on --p-[a-z-]+, .+ on --p-/.test(line), `${i}: the grounds line names the runs: ` + line); }
    assert(Buffer.byteLength(r.out) <= 8192, `${i}: the plan stays under 8 KB (${Buffer.byteLength(r.out)})`);
    n++;
  }
  // the held stage keeps its own ground between two page-ground sections
  const sd = await import(pathToFileURL(path.join(SKILL, 'scripts', 'scene-deal.mjs')).href);
  const sc = ['#top', '#a', '#stage', '#b', '#close'].map((id) => ({ id, role: 'quiet' }));
  assert.deepEqual(sd.groundOnce(['--p-bg', '--p-bg', '--p-inv-bg', '--p-bg', '--p-bg'], sc, '#stage'), ['--p-bg', '--p-bg', '--p-inv-bg', '--p-bg', '--p-bg'], 'the held stage on its own inverse stays');
  assert.deepEqual(sd.groundOnce(['--p-inv-bg', '--p-bg', '--p-inv-bg', '--p-inv-bg', '--p-inv-bg'], sc, '#stage'), Array(5).fill('--p-inv-bg'), 'the white strip between two dark sections goes dark');
  ok(`the ground once: r23 Tracewell's #install on the hero's ground (${install.ground}), the grounds line names it; ${n} plans over six kinds with no short section flipped, ${two} of two grounds naming their runs; the held stage keeps its own ground`);
}

console.log('clean6-a: all passed');

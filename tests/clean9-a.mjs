#!/usr/bin/env node
// clean9-a (clean-9 Part A, 10 Dec): the page's one move, taken from a fact of the brief. Round 25's study
// (research dec10 story-moves.md): the best pages walk one axis from the brief with a readout on screen, and the deal
// never turned a brief fact into that move.
//   item 1  library/moves.json: the 13 moves (the shared ids), each with its fact kind, the extractors of that kind, the
//           readout, the beat template, the axis and its fit to the page kinds; every extractor compiles
//   item 2  scripts/move-deal.mjs: factsOf types the brief's facts with verbatim quotes; the five r25 briefs deal the
//           study's section-4 moves (Tracewell trail with the culprit line, Feld sketch-to-building or before-after on the
//           brewery, Osteria clock on "every afternoon" and "from 18:00", Nordlicht dial then converter, Kalkhof clock
//           opened by the race); 40 briefs of the test fixtures spread over 9 moves or more, range-opened under 15%;
//           start.mjs plan prints the move line with the quotes, the axis and the beats (short and long form) and
//           plan.json keeps it
//   TASTE_SKILL_TMP=<dir> node tests/clean9-a.mjs [--only 1,2,...]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean9-a-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));

// the five r25 briefs with the inputs and seeds of their own plan.json (E:\tasteskill-test-255\r25-*), no section plan
const R25 = [
  { name: 'tracewell', seed: '3c7691a0fc5f74da', inputs: {"action":"link","brief":"Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.","carry":"words,steps","has":"ui,command,plans:2","page":"software","trade":"devtool"} },
  { name: 'feld', seed: '9300a1ba7c800957', inputs: {"action":"contact","brief":"Website for Atelier Feld, a four-person architecture studio in Vienna. We design and convert small public buildings in timber and reused brick: a village library in the Waldviertel, a timber kindergarten in Graz, a former brewery turned music school in Linz. Eleven competition wins since 2011. Councils and foundations should see the built work, understand how we work with the people who will use a building from the first sketch, and get in touch about a new project.","carry":"words,list,photos","has":"photo,pictures:5","last-section":"form","page":"service","trade":"architecture"} },
  { name: 'osteria-lume', seed: 'f6c1cce57532594e', inputs: {"action":"booking","booking":"table","brief":"Website for Osteria Lume, our wine bar and pasta kitchen in Leipzig-Plagwitz. Fresh pasta made every afternoon, a short menu that changes weekly (this week: tagliatelle with ragù 16 euros, ravioli with ricotta and lemon 15, pappardelle with mushrooms 17, tiramisu 8), about 120 natural wines (by the glass from 6 euros, bottles from 32), 40 seats and a private room for up to 14. Open Tuesday to Saturday from 18:00. Guests should get hungry, see the room, book a table, and ask about the private room.","carry":"words,list,photos","has":"photo,pictures:8,names:4,form,setting","hero":"place","last-section":"form","page":"place","trade":"restaurant"} },
  { name: 'nordlicht', seed: '43dfd6582ba41dfe', inputs: {"action":"order","brief":"Website for Nordlicht, a small Hamburg company that makes one product: a reading lamp machined from a single block of aluminium, with a warm dimmable LED that lasts 50,000 hours. 290 euros, in three finishes (raw, black, brass); ships within three days across the EU, five-year warranty. Readers should see the lamp, understand its light, and order one.","carry":"words,figures","last-section":"form","page":"product","trade":"lamp"} },
  { name: 'kalkhof', seed: 'b6c085497e9fe18d', inputs: {"action":"booking","booking":"stay","brief":"Website for Kalkhof, a farm guesthouse with eight rooms in the Swabian Jura, an hour south of Stuttgart. Breakfast comes from our own farm, the sauna is in the old barn, and we are open all year. Rooms from 120 euros a night for two, breakfast included; a family room sleeps five. Guests should see the place, choose a room and book a stay.","carry":"words,list,photos","has":"photo,pictures:8,names:3,form","last-section":"form","page":"place","trade":"guesthouse"} },
];
// forty briefs of the test fixtures (tests/*.mjs), one a client or a variation, with their page kind
const BRIEFS40 = [
  ['tracewell', 'software', R25[0].inputs.brief], ['feld', 'service', R25[1].inputs.brief], ['osteria', 'place', R25[2].inputs.brief], ['nordlicht', 'product', R25[3].inputs.brief], ['kalkhof', 'place', R25[4].inputs.brief],
  ['halde', 'product', 'Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups thrown on the wheel and glazed in four colours (white, celadon, amber, black) from local clay and ash. Plates 38 euros, bowls 32, cups 24. We sell online across Europe and supply restaurants with custom sets. Customers should see the pieces and the glazes up close, buy from the collection, and restaurants should be able to ask for a quote.'],
  ['chasa', 'place', 'Website for Chasa Lunga, a hotel with 16 rooms in a restored 1890s post house at the foot of the Albula pass in Graubünden. Pine-panelled rooms, a sauna that looks down the valley, half board with food from the valley, ski touring and hiking from the door. Rooms from 190 francs a night with breakfast. Guests should feel the valley and the house, see the rooms, and book direct.'],
  ['saal', 'place', 'Website for Saal 4, a 300-seat concert hall in a former tram depot in Basel. Jazz, contemporary and chamber music five nights a week, a bar in the old repair pit under the stage, tickets from 18 francs, students 10. This month: the Lea Brun Trio, a night of Steve Reich, a Schubert quintet and a late jazz session every Friday. Visitors should see what is on, feel the room and its sound, and buy tickets.'],
  ['steinbock', 'service', 'Website for Steinbock Guides, a mountain guide service in Pontresina: guided hikes on the ridge trails and the pass routes of the valley.'],
  ['drei-hoefe', 'place', 'Website for Drei Höfe, a family group of three guesthouses in the Bregenzerwald: Hof Egg in Egg, Hof Bezau in Bezau and Hof Mellau in Mellau. Twenty-four rooms in all, breakfast from the valley, rooms from 140 euros. Guests should see the three houses, choose one and book direct.'],
  ['brisa', 'product', 'Website for Brisa, a quiet desk fan with a battery that lasts a working day. Brushless motor at 19 dB, four speeds, turns 90 degrees, charges over USB-C, aluminium body in three colours. 129 euros, shipping in March, pre-orders now. People should see the fan, believe how quiet it is, pick a colour and pre-order.'],
  ['brume', 'product', 'Website for Brume, a refillable steel water bottle that keeps drinks cold for 24 hours. 39 euros.'],
  ['feuerstelle', 'product', 'Website for Feuerstelle, a Swiss maker of a cast-iron wood-burning stove for small flats: warm in ten minutes, 1,900 francs.'],
  ['fieldnote', 'software', 'Website for Fieldnote, a notes app for UX researchers. You record or upload interviews, it transcribes them, you tag moments, and it shows which tags come up across all your sessions. Mac app and web, 12 euros a month, teams 10 euros per seat. Researchers should understand the tagging and the pattern view in a minute and download the app.'],
  ['ledgerly', 'software', 'Website for Ledgerly, bookkeeping software for small shops: connect the bank, sort each receipt in three steps, close the month in an afternoon. 12 euros a month.'],
  ['rotaro', 'software', 'Website for Rotaro, shift planning software for small care homes: plan next week\'s rota in ten minutes. From 49 euros a month.'],
  ['tally', 'software', 'Website for Tally, a time tracker for freelancers: start a timer, tag the client, and send the invoice. 9 euros a month.'],
  ['kelvo', 'tech', 'Website for Kelvo, a battery-powered air-quality sensor for classrooms that reports CO2 and opens a window reminder on the teacher\'s phone. 149 euros.'],
  ['velo-nord', 'product', 'Website for Velo Nord, a small Copenhagen maker of steel city bikes: one frame in three sizes, built to order, 1,200 euros.'],
  ['loom', 'product', 'Website for Loom, hand-woven wool blankets and throws from a small weaving studio in the Scottish Borders. Each piece is woven on a wooden loom from local wool and dyed with plants. We sell online across Europe and weave custom pieces for hotels. Customers should see the weave and the colours up close, buy from the collection, and hotels should be able to ask for a quote.'],
  ['letterwerk', 'product', 'Website for Letterwerk, an independent type foundry in Leipzig. Six typefaces for editorial design, each with a specimen, trial fonts and licences for desktop, web and app. Designers should see the letters large, test a typeface with their own words and buy a licence.'],
  ['kalkwand', 'place', 'Website for Kalkwand, a bouldering hall in Bremen-Neustadt. 1,200 square metres of walls, new routes every week, a kids area, courses for beginners, and a small cafe with a terrace. Day pass 14 euros, 10-visit card 120, monthly membership 59. Open daily 10 to 23. People should see the walls, know the prices and opening hours, and book a beginner course.'],
  ['kornhaus', 'place', 'Website for Kornhaus, a sourdough bakery in Bern: three breads a day from a wood-fired oven, open from seven.'],
  ['badehaus', 'place', 'Website for Badehaus Ost, a small bath house in Rostock with a sauna, a cold pool and a tea room, open daily from ten.'],
  ['haus-am-deich', 'place', 'Website for Haus am Deich, a guesthouse on the dyke by the tidal flats with eleven rooms and breakfast. Guests should see the rooms and book a stay.'],
  ['haus-alma', 'place', 'Website for Haus Alma, our 12-room guesthouse in Val Gardena. Rooms from 140 euro a night. We want guests to book direct.'],
  ['tidewrack', 'gaming', 'Website for Tidewrack, a cozy co-op game about rebuilding a lighthouse island. Four seasons, a map that grows, fishing and trading. Out on PC in spring, wishlist now. Players should see the world and wishlist the game.'],
  ['muehle', 'place', 'Website for Kulturhaus Mühle, a theatre and festival venue in an old mill: concerts, a museum night, a summer festival.'],
  ['ronne', 'service', 'Website for Atelier Ronne, a small architecture practice in Aarhus. Timber houses, small apartment buildings, farmhouse renovations. Clients should see the work and get in touch.'],
  ['feldweg', 'service', 'Website for Feldweg, a landscape architecture studio in Zurich: gardens, courtyards and public squares, from the first walk on site to planting.'],
  ['grove', 'product', 'Website for Grove Oil, olive oil from one grove in a glass bottle. Buy a bottle or a case.'],
  ['kino-lux', 'place', 'Website for Kino Lux, a small cinema and culture bar with a film festival every spring.'],
  ['mara-lind', 'service', 'Website for Mara Lind, a writer and essayist. Three books, a monthly newsletter, readings and commissions. Readers should find the books and subscribe; editors should be able to write to her.'],
  ['lanternfall', 'gaming', 'Website for Lanternfall, a cosy puzzle game about a lighthouse keeper, out on Steam this spring.'],
  ['brandt', 'service', 'Website for Brandt & Okafor, a two-partner employment law firm in Hamburg for employees and works councils.'],
  ['nordlicht-short', 'product', 'Website for Nordlicht, a small Hamburg company that makes one product: a reading lamp machined from a single block of aluminium. 290 euros.'],
  ['osteria-short', 'place', 'Website for Osteria Lume, a pasta kitchen and wine bar in Leipzig, open from 18:00, 40 seats and a private room.'],
  ['saal-short', 'place', 'Website for Saal 4, a 300-seat concert hall in a former tram depot in Basel. Jazz and chamber music five nights a week, tickets from 18 francs.'],
  ['halde-short', 'product', 'Website for Halde, a small stoneware studio in Basel: hand-thrown bowls, plates and cups in four glazes, sold from the studio and online.'],
  ['feld-short', 'service', 'Website for Atelier Feld, a four-person architecture studio in Vienna: small public buildings in timber and reused brick, a village library, a timber kindergarten, a brewery turned music school.'],
];
const clientOf = (brief) => (/Website for ([^,]+),/.exec(brief) || [])[1] || '';
const plan = (name, inputs, seed, { verbose = false, recent = null, rows = null, notes = null, record = false } = {}) => {
  const dir = path.join(work, name), dot = path.join(dir, '.taste-skill');
  fs.mkdirSync(dot, { recursive: true });
  if (rows) fs.writeFileSync(path.join(dot, 'sections.txt'), rows.join('\n') + '\n');
  if (notes) fs.writeFileSync(path.join(dot, 'copy.md'), notes);
  const args = [...Object.entries(inputs).flatMap(([k, v]) => ['--' + k, String(v)]), '--seed', seed, ...(rows ? ['--section-plan', '.taste-skill/sections.txt'] : []), ...(record ? [] : ['--no-record']), ...(recent ? ['--recent', recent] : ['--no-recent']), ...(verbose ? ['--verbose'] : [])];
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, ...(recent ? { TASTE_SKILL_RECENT: recent } : { TASTE_SKILL_RECENT: 'off' }) } });
  return { out: out.replace(/\r\n/g, '\n'), p: JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')), dir };
};
const lineOf = (out, label) => (out.split('\n').find((l) => l.startsWith('  ' + label.padEnd(13))) || '').slice(15);

const IDS = ['clock', 'dial', 'converter', 'trail', 'before-after', 'sketch-to-building', 'build', 'choice', 'race', 'route', 'push-inside', 'years', 'range-opened'];
const KINDS = ['time', 'level', 'quantity', 'cause', 'conversion', 'process', 'choice', 'comparison', 'place', 'count'];

try {
  // ---------------------------------------------------------------- item 1: the moves
  if (want(1)) {
    const lib = JSON.parse(fs.readFileSync(path.join(skill, 'library', 'moves.json'), 'utf8'));
    assert.deepEqual(lib.moves.map((m) => m.id), IDS, 'moves.json holds the 13 shared move ids in order');
    assert.deepEqual(Object.keys(lib.facts).sort(), [...KINDS].sort(), 'moves.json has the extractors of the ten fact kinds');
    for (const [kind, list] of Object.entries(lib.facts)) for (const e of list) {
      assert.ok(e.sub && e.w > 0 && typeof e.re === 'string', kind + ': an extractor without its sub-type, weight or pattern');
      new RegExp(e.re, 'gi');
    }
    for (const m of lib.moves) {
      for (const k of ['line', 'readout', 'beats', 'axis', 'example', 'reference', 'kit']) assert.ok(m[k], m.id + ': no ' + k);
      if (m.id === 'range-opened') { assert.equal(m.fact, null, 'range-opened needs no fact'); continue; }
      assert.ok(KINDS.includes(m.fact), m.id + ': its fact kind ' + m.fact + ' is none of the ten');
      const subs = new Set(lib.facts[m.fact].map((e) => e.sub));
      if (m.id === 'route') subs.add('places');   // (named places: move-deal.mjs counts them in code)
      for (const s of m.uses) assert.ok(subs.has(s), m.id + ': uses ' + s + ', which no ' + m.fact + ' extractor finds');
      for (const p of ['place', 'service', 'product', 'software', 'tech', 'gaming']) assert.ok(m.kinds[p] > 0, m.id + ': no fit for ' + p);
    }
    ok('item 1: library/moves.json holds the 13 moves, each with its fact kind, extractors, readout, beats and axis');
  }
  // ---------------------------------------------------------------- item 2: the move deal
  if (want(2)) {
    const md = await import(pathToFileURL(path.join(skill, 'scripts', 'move-deal.mjs')).href);
    const deal = (r) => md.dealMove({ brief: r.inputs.brief, page: r.inputs.page, client: clientOf(r.inputs.brief) });
    const by = Object.fromEntries(R25.map((r) => [r.name, deal(r)]));
    for (const r of R25) {
      const m = by[r.name];
      for (const q of m.quotes) assert.ok(r.inputs.brief.includes(q), r.name + ': the quote "' + q + '" is not the brief\'s own words');
      for (const f of md.factsOf(r.inputs.brief)) assert.ok(r.inputs.brief.includes(f.quote) && f.quote.length >= 4, r.name + ': the ' + f.kind + ' fact "' + f.quote + '" is not verbatim');
      assert.ok(m.axis.text && (m.id === 'range-opened' || / → /.test(m.axis.text)) && m.beats.length >= 2 && m.readout, r.name + ': no axis, beats or readout: ' + JSON.stringify(m.axis));
    }
    const tw = by.tracewell;
    assert.equal(tw.id, 'trail', 'Tracewell deals trail: ' + tw.id);
    assert.ok(tw.quotes.some((q) => /slow web request spends its time/.test(q)) && tw.axis.unit === 'ms' && tw.beats.some((b) => /^the culprit line: the time went to the queue/.test(b)) && !/hour/.test(tw.axis.text), 'Tracewell: the trail on its ms axis with the culprit line: ' + JSON.stringify(tw.beats));
    assert.ok(['sketch-to-building', 'before-after'].includes(by.feld.id) && by.feld.quotes.some((q) => /former brewery turned music school/.test(q)) && /brewery|music school/.test(by.feld.axis.text), 'Feld: sketch-to-building or before-after on the brewery: ' + by.feld.id + ' ' + by.feld.axis.text);
    if (by.feld.id === 'sketch-to-building') assert.ok(by.feld.quotes.some((q) => /from the first sketch/.test(q)), 'Feld: the sketch quoted');
    const os_ = by['osteria-lume'];
    assert.equal(os_.id, 'clock', 'Osteria deals the clock: ' + os_.id);
    assert.ok(os_.quotes.some((q) => /every afternoon/.test(q)) && os_.quotes.some((q) => /from 18:00/.test(q)), 'Osteria: the clock on "every afternoon" and "from 18:00": ' + os_.quotes.join(' | '));
    assert.match(os_.axis.text, /^14:00 \(Assumed\) → 18:00 → 21:00 \(Assumed\)$/, 'Osteria: the axis 14:00 → 18:00 → 21:00 with the assumed hours marked');
    assert.equal(by.nordlicht.id, 'dial', 'Nordlicht deals the dial: ' + by.nordlicht.id);
    assert.ok(by.nordlicht.quotes.some((q) => /dimmable/.test(q)) && by.nordlicht.next?.id === 'converter' && /50,000 hours/.test(by.nordlicht.next.quote), 'Nordlicht: the dial, then the converter on "50,000 hours": ' + JSON.stringify(by.nordlicht.next));
    const kh = by.kalkhof;
    assert.equal(kh.id, 'clock', 'Kalkhof deals the clock of a stay: ' + kh.id);
    assert.ok(kh.opens?.id === 'race' && /an hour south of Stuttgart/.test(kh.opens.quote) && /^the way there: "an hour south of Stuttgart"/.test(kh.beats[0]) && kh.next?.id === 'race', 'Kalkhof: the clock opened by the race: ' + JSON.stringify(kh.beats));
    assert.ok(kh.quotes.some((q) => /sauna is in the old barn/.test(q)) && kh.quotes.some((q) => /Breakfast comes from our own farm/.test(q)), 'Kalkhof: the stay\'s beats from the brief: ' + kh.quotes.join(' | '));
    ok('item 2: the r25 briefs deal the study\'s moves: ' + R25.map((r) => r.name + ' ' + by[r.name].id + ' (' + by[r.name].axis.text + ')').join('; '));
    // forty briefs: nine moves or more, range-opened under 15%
    const tally = {};
    for (const [name, page, brief] of BRIEFS40) {
      const m = md.dealMove({ brief, page, client: clientOf(brief) });
      tally[m.id] = (tally[m.id] || 0) + 1;
      for (const q of m.quotes) assert.ok(brief.includes(q), name + ': "' + q + '" is not verbatim');
    }
    assert.equal(BRIEFS40.length, 40);
    assert.ok(Object.keys(tally).length >= 9 && (tally['range-opened'] || 0) / 40 < 0.15, '40 briefs spread over ' + Object.keys(tally).length + ' moves, range-opened ' + (tally['range-opened'] || 0) + ': ' + JSON.stringify(tally));
    ok('item 2: 40 briefs spread over ' + Object.keys(tally).length + ' moves, range-opened ' + (tally['range-opened'] || 0) + ' of 40: ' + JSON.stringify(tally));
    // the plan: the move line with the quotes, the axis and the beats; plan.json keeps it
    for (const r of R25) {
      const short = plan('r25-' + r.name, r.inputs, r.seed);
      const m = short.p.move;
      assert.ok(m && m.id === by[r.name].id || r.name === 'kalkhof', r.name + ': plan.json keeps the move: ' + JSON.stringify(m)?.slice(0, 200));
      const ml = lineOf(short.out, 'move');
      assert.ok(ml.startsWith(m.id + ' on ') && m.quotes.every((q) => ml.includes('"' + q + '"')) && ml.includes('axis ' + m.axis.text) && ml.includes('data-readout') && ml.includes('beats: ' + m.beats[0]), r.name + ': the short plan\'s move line: ' + ml);
      const long = plan('r25-' + r.name, r.inputs, r.seed, { verbose: true });
      assert.ok(/^ {15}Turn line in copy\.md: Turn: #<row> \| \w+ \| <what changes> \| axis: /m.test(long.out) && lineOf(long.out, 'move').startsWith(m.id + ' on '), r.name + ': the long form\'s move lines');
      assert.ok(Buffer.byteLength(short.out) / 1024 < 7.5, r.name + ': the short plan ' + (Buffer.byteLength(short.out) / 1024).toFixed(2) + ' KB (under 7.5)');
    }
    ok('item 2: start.mjs plan prints the move line with its quotes, axis, readout and beats, the long form the Turn line; plan.json keeps the move');
  }
  // ---------------------------------------------------------------- item 3: the carriers
  if (want(3)) {
    const md = await import(pathToFileURL(path.join(skill, 'scripts', 'move-deal.mjs')).href);
    const { dealArchitecture, readArchitectures } = await import(pathToFileURL(path.join(skill, 'scripts', 'architecture.mjs')).href);
    const { FACT_KINDS } = await import(pathToFileURL(path.join(skill, 'scripts', 'moments.mjs')).href);
    const archs = readArchitectures(), byId = Object.fromEntries(archs.map((a) => [a.id, a]));
    for (const a of archs) assert.ok(Array.isArray(a.carries) && a.carries.every((m) => IDS.includes(m)), a.id + ': carries lists move ids only: ' + JSON.stringify(a.carries));
    assert.deepEqual([byId['day-journey'].carries, byId['sticky-spine'].carries.includes('trail'), byId['held-column'].carries.includes('dial'), byId['indexed-build'].carries, byId['zoom-through'].carries], [['clock'], true, true, ['build'], ['push-inside']], 'the study\'s catalogue: day-journey the clock, sticky-spine the trail, held-column the dial, indexed-build the build, zoom-through the push inside');
    // the deal: carriers only, no recency on them, a held one with no cue out of the pool, none left the classic stack
    const A = (o) => dealArchitecture({ sections: 7, seed: 's', ...o });
    for (let i = 0; i < 12; i++) {
      const clock = A({ page: 'place', story: 'day-with-it', brief: R25[2].inputs.brief, has: 'photo', move: { id: 'clock', fact: 'time' }, seed: 'c' + i, recent: ['day-journey', 'day-journey', 'day-journey'] });
      assert.equal(clock.pick.id, 'day-journey', 'the clock is carried by day-journey whatever the recent deals: ' + clock.pick.id);
      const trail = A({ page: 'software', story: 'work-path', brief: R25[0].inputs.brief, has: 'ui', move: { id: 'trail', fact: 'cause' }, seed: 't' + i });
      assert.ok(trail.pick.carries.includes('trail'), 'the trail on a carrier: ' + trail.pick.id);
      const conv = A({ page: 'product', story: 'chapters', brief: R25[3].inputs.brief, move: { id: 'converter', fact: 'quantity' }, seed: 'v' + i });
      assert.ok(conv.pick.id === 'classic-stack' && /no built architecture carries the converter move/.test(conv.why), 'no architecture carries the converter: the classic stack, the move built as own: ' + conv.pick.id + ' ' + conv.why);
    }
    // (a range opened on a tech page with nothing the held column needs: it leaves the pool, no x0.3; none left: the classic stack)
    const bare = A({ page: 'tech', story: 'chapters', brief: 'Website for Relay, an API gateway for small teams.', has: '', move: { id: 'range-opened', fact: null }, seed: 'r' });
    assert.ok(bare.pick.id === 'classic-stack' && !bare.pool.some((p) => byId[p.id].holds), 'no held architecture stays in the pool at x0.3: ' + JSON.stringify(bare.pool));
    const before = dealArchitecture({ sections: 7, seed: 'r', page: 'tech', story: 'chapters', brief: 'Website for Relay, an API gateway for small teams.', has: '' });
    assert.ok(before.pool.some((p) => byId[p.id].holds), 'without a move the deal keeps its old pool (a held one at x0.3): ' + JSON.stringify(before.pool));
    // a piece of Part B's kit carries the move once merged (assets/moves/index.json); a missing folder is no error
    assert.deepEqual(md.readPieces(path.join(work, 'nowhere', 'index.json')), [], 'no assets/moves folder: no pieces, no error');
    const fake = [{ id: 'level-stage', file: 'level-stage.html', demo: 'level-stage.html', carries: ['dial'] }, { id: 'race', file: 'race.html', carries: ['race'] }];
    assert.deepEqual(md.carriersOf('race', { pieces: fake }).pieces.map((p) => p.id), ['race'], 'a piece whose carries names the move carries it');
    assert.deepEqual(md.carriersOf('clock', { pieces: fake }).architectures, ['day-journey'], 'the clock\'s architectures from the index');
    // the plans: no carrier that does not carry its move (40 briefs; the r25 five with their own inputs)
    const seen = {};
    const check = (tag, p) => {
      const m = p.move; if (!m) return;
      const a = byId[p.architecture];
      assert.ok(a.carries.includes(m.id) || p.architecture === 'classic-stack', tag + ': the architecture ' + p.architecture + ' does not carry ' + m.id);
      if (a.holds) assert.equal(m.carrier.kind, 'architecture', tag + ': the held architecture carries the move');
      if (p.moment?.kind === 'scene' && m.fact) assert.ok(FACT_KINDS[m.fact].scenes.includes(p.moment.id), tag + ': the scene ' + p.moment.id + ' does not carry a ' + m.fact + ' move');
      if (p.moment?.kind === 'kit' && m.fact) assert.fail(tag + ': a kit section ' + p.moment.id + ' holds the stage of the ' + m.id + ' move');
      if (p.architecture === 'classic-stack' && m.fact) assert.ok(['own', 'piece', 'scene'].includes(m.carrier.kind) && ['own', 'scene'].includes(p.moment?.kind), tag + ': the classic stack builds the move as own, a piece or its scene: ' + JSON.stringify(m.carrier));
      seen[p.architecture] = (seen[p.architecture] || 0) + 1;
    };
    for (const [name, page, brief] of BRIEFS40) check(name, plan('b40-' + name, { brief, page }, 'b40-' + name).p);
    const r = Object.fromEntries(R25.map((x) => [x.name, plan('r25c-' + x.name, x.inputs, x.seed).p]));
    for (const [k, p] of Object.entries(r)) check('r25 ' + k, p);
    assert.equal(r.tracewell.architecture === 'day-journey', false, 'Tracewell is never dealt a held day again');
    assert.ok(['day-journey'].includes(r['osteria-lume'].architecture) && r['osteria-lume'].move.carrier.kind === 'architecture', 'Osteria\'s clock in day-journey: ' + r['osteria-lume'].architecture);
    assert.ok(r.feld.architecture === 'classic-stack' && r.feld.moment.kind === 'own', 'Feld\'s sketch to building is its own held stage: ' + r.feld.architecture + ' ' + JSON.stringify(r.feld.moment));
    ok('item 3: carries in the index; the carriers only, no recency on them, a held one with no cue out; no plan of 45 deals a carrier that does not carry its move: ' + JSON.stringify(seen));
  }
  // ---------------------------------------------------------------- item 4: the fact kinds, the shapes, the turn
  if (want(4)) {
    const { FACT_KINDS, TURN_KINDS, readScenes } = await import(pathToFileURL(path.join(skill, 'scripts', 'moments.mjs')).href);
    const live = new Set(readScenes().filter((s) => !s.retired && (s.weight ?? 1) > 0).map((s) => s.id));
    assert.deepEqual(Object.keys(FACT_KINDS).filter((k) => k !== 'none').sort(), [...KINDS].sort(), 'FACT_KINDS names the ten fact kinds (and none)');
    const lib = JSON.parse(fs.readFileSync(path.join(skill, 'library', 'moves.json'), 'utf8'));
    for (const [k, v] of Object.entries(FACT_KINDS)) {
      assert.ok(v.turn.length && v.turn.every((t) => TURN_KINDS.includes(t)), k + ': the turn kinds it shows');
      assert.ok(v.scenes.length && v.scenes.every((s) => live.has(s)), k + ': its scenes are live scenes: ' + v.scenes.filter((s) => !live.has(s)).join(', '));
      assert.deepEqual(v.moves, lib.moves.filter((m) => (m.fact || 'none') === k).map((m) => m.id), k + ': its moves are the moves of that fact kind');
    }
    const stories = JSON.parse(fs.readFileSync(path.join(skill, 'library', 'stories.json'), 'utf8'));
    for (const s of stories) assert.ok(s.turn.facts?.length && s.turn.facts.every((f) => KINDS.includes(f)), s.id + ': its turn names the fact kinds it carries');
    assert.equal(stories.find((s) => s.id === 'day-with-it').turn.needs, 'time', 'day-with-it needs hours in the brief');
    const story = fs.readFileSync(path.join(skill, 'references', 'story.md'), 'utf8');
    for (const k of KINDS) assert.ok(new RegExp('^\\| `' + k + '` \\|', 'm').test(story), 'story.md, The turn: the fact kind ' + k + ' and its scenes');
    // day-with-it only with hours: the Shape line asks for it on the lamp (r25 Nordlicht's notes) and on the osteria
    const notes = (shape, turnLine) => `# Copy notes\n\n## Story\nShape: ${shape}\nThread: the lamp at dusk\nTurn: ${turnLine}\nBookend: the lamp off\nSpine:\n- H1: Light to read by | beat: arrival | section: #top\n`;
    const lamp = plan('day-lamp', R25[3].inputs, R25[3].seed, { notes: notes('day-with-it, an evening with the lamp', '#light | level | the light from full to low | axis: Full (Assumed) → Low (Assumed)'), verbose: true });
    assert.notEqual(lamp.p.story, 'day-with-it', 'the lamp is dealt no day: ' + lamp.p.story);
    assert.match(lamp.out, /^start: the Shape line of copy\.md names day-with-it, whose turn walks hours, and the brief names none/m, 'the plan says why the notes\' day was not taken');
    assert.equal(lamp.p.turn.kinds[0], 'change', 'a level in the Turn line is a change: ' + JSON.stringify(lamp.p.turn));
    const ost = plan('day-osteria', R25[2].inputs, R25[2].seed, { notes: notes('day-with-it, the afternoon to the last table', '#pasta | time | the dough at 14:00 to the room at 18:00 | axis: 14:00 (Assumed) → 21:00 (Assumed)') });
    assert.equal(ost.p.story, 'day-with-it', 'the osteria, whose brief has its hours, keeps its day');
    for (let i = 0; i < 16; i++) {
      const p = plan('nohours-' + i, { brief: 'Website for Kelvo, a battery-powered air-quality sensor for classrooms that reports CO2 and opens a window reminder on the teacher\'s phone. 149 euros.', page: 'tech', action: 'order' }, 'nh-' + i).p;
      assert.notEqual(p.story, 'day-with-it', 'a brief without hours is dealt no day (seed nh-' + i + ')');
    }
    // the scene deal: with a fact move only the scenes of its fact kind
    for (const [name, page, brief] of BRIEFS40.slice(5, 25)) {
      const p = plan('sc-' + name, { brief, page }, 'sc-' + name).p;
      if (p.scene && p.move?.fact) assert.ok(FACT_KINDS[p.move.fact].scenes.includes(p.scene), name + ': the scene ' + p.scene + ' carries no ' + p.move.fact + ' move');
    }
    ok('item 4: FACT_KINDS (ten kinds, their turn kinds, moves and live scenes), the shapes\' fact kinds, story.md\'s table; day-with-it only with hours (the lamp\'s notes asked for it: ' + lamp.p.story + '); the scene deal keeps to the move\'s scenes');
  }
  // ---------------------------------------------------------------- item 5: two briefs, two moves
  if (want(5)) {
    const recent = path.join(work, 'recent-round.json');
    const os1 = plan('round-osteria', R25[2].inputs, R25[2].seed, { recent, record: true }).p;
    assert.equal(os1.move.id, 'clock', 'Osteria first: its clock');
    const kh = plan('round-kalkhof', R25[4].inputs, R25[4].seed, { recent, record: true });
    assert.equal(kh.p.move.id, 'race', 'Kalkhof after Osteria\'s clock takes its next fact, the drive: ' + kh.p.move.id);
    assert.ok(kh.p.move.quotes.includes('an hour south of Stuttgart') && /next fact: clock was dealt to the last page of another client/.test(kh.p.move.why) && /^race on "an hour south of Stuttgart"/.test(lineOf(kh.out, 'move')), 'Kalkhof: the race on "an hour south of Stuttgart", and why');
    const state = JSON.parse(fs.readFileSync(recent, 'utf8'));
    assert.equal(state.moves.length, 2, 'the recent deals keep each page\'s move: ' + JSON.stringify(state.moves));
    for (const e of state.moves) assert.match(e, /^[a-z-]+\|[0-9a-f]{8}\|[\w:.,>]*$/, 'a recent move entry holds ids and figures only: ' + e);
    assert.ok(!JSON.stringify(state).includes('Kalkhof') && !JSON.stringify(state).includes('Stuttgart') && !JSON.stringify(state).includes('Osteria'), 'no client word in the recent deals');
    // the client's own page last: no other client took its move, so Kalkhof planned again keeps its clock
    const kh2 = plan('round-kalkhof-again', R25[4].inputs, 'kalkhof-again', { recent, record: true }).p;
    assert.equal(kh2.move.id, 'clock', 'Kalkhof planned again after its own page keeps its strongest fact');
    // and a plan without the recent deals is never moved
    assert.equal(plan('round-kalkhof-off', R25[4].inputs, R25[4].seed).p.move.id, 'clock', 'with --no-recent the strongest fact');
    ok('item 5: recent.mjs keeps the move (' + state.moves.join(', ') + '); Kalkhof after Osteria\'s clock takes the race on "an hour south of Stuttgart", after its own page the clock again');
  }
  // ---------------------------------------------------------------- item 6: the signature that names the move's fact keeps the held slot
  if (want(6)) {
    const notes = (turn, sig) => `# Copy notes\n\n## Story\nShape: catalogue-argued\nThread: the users\nTurn: ${turn}\nBookend: the users\nSpine:\n- H1: x | beat: range | section: #top\n\n${sig ? 'Signature: ' + sig + '\n' : ''}`;
    // r25 Feld's section plan; the turn on the range, the signature on the brewery
    const FELD = ['#top | beat range | what is this studio and what has it built | the three built buildings named as an index under the lead | thread: the users of each building | ground page | family hero | width wide | shows a timber-clad public building | stand-in photograph',
      '#music-school | beat example | what does one of their conversions look like | the former brewery in Linz opened: what stood there, the brick halls kept, a music school inside | thread: the pupils and teachers | ground page | family steps | width wide | shows the brick brewery building | stand-in photograph',
      '#buildings | beat remainder | what else have they built | the village library in the Waldviertel and the timber kindergarten in Graz, one fact each | thread: the readers and the children | ground page | family case-studies | width content | shows a library reading room and a timber-clad building | stand-in photographs',
      '#first-sketch | beat buying | how do they work with the people who will use the building | who sits at the first sketch for each kind of building | thread: the users at the table | ground page | family about | width content | shows an old brick building as found | stand-in photograph',
      '#contact | beat close | how do we start a project | a short enquiry form | thread: bring the users | ground page | family closing-action | width content | shows nothing | client brief'];
    for (const s of ['a', 'b', 'c', 'd']) {
      const r = plan('sig-feld-' + s, R25[1].inputs, 'sig-feld-' + s, { rows: FELD, verbose: true, notes: notes('#buildings | range | the library and the kindergarten opened', '#music-school | the Linz brewery opened: its brick gable grows into the music school it became | a held frame in the grid') });
      assert.equal(r.p.moment.row, '#music-school', 'Feld ' + s + ': the signature on the brewery keeps the held slot: ' + JSON.stringify(r.p.moment));
      assert.ok(r.p.moment.kind === 'own' && !r.p.scene && r.p.opening?.row !== '#music-school', 'Feld ' + s + ': its own stage of the move, no scene, no opening on its row');
      assert.match(lineOf(r.out, 'signature'), /It names the move's fact: it is the page's one held stage, the (?:sketch-to-building|before-after) move \(the move line\) on #music-school\./, 'Feld ' + s + ': the signature line says so');
      assert.ok(!/stands off the turn/.test(lineOf(r.out, 'signature')), 'Feld ' + s + ': no "keep this one small"');
    }
    // a scene dealt by the turn's kind on another row gives its place; a signature that names something else leaves it
    const ST = { brief: 'Website for Steinbock Guides, a mountain guide service in Pontresina: guided hikes on the ridge trails and the pass routes of the valley.', page: 'service', has: 'photo,pictures:6', carry: 'words,photos', action: 'contact' };
    const STROWS = ['#top | beat arrival | who guides | the guides | family hero | width wide | shows a guide on a ridge | stand-in',
      '#ridge | beat stage | which hikes | the ridge trails, one a day | family photo-gallery | width wide | shows the ridge trail at dawn | stand-in',
      '#valley | beat stage | what is the valley like | the valley floor and its villages | family split | width content | shows the valley | stand-in',
      '#pass | beat stage | where do the pass routes go | the pass routes over the valley | family wide-product-view | width wide | shows a pass route | stand-in',
      '#book | beat close | how do I book | the enquiry form | family closing-action | width content | shows the form | brief'];
    const off = plan('sig-st-off', ST, 's6a', { rows: STROWS, notes: notes('#ridge | journey | the ridge trails walked', '#valley | the valley floor in winter, the villages under snow | a quiet band') }).p;
    // (with a piece of assets/moves that carries the move, the move holds the stage on its own: clean-9b's pieces merged;
    // without one, the scene dealt by the turn's kind keeps it)
    assert.ok(off.moment.kind === 'scene' || (off.moment.kind === 'own' && off.moment.piece), 'a signature that names no fact of the move leaves the scene, or the move’s own piece: ' + JSON.stringify(off.moment));
    const on = plan('sig-st-on', ST, 's6a', { rows: STROWS, notes: notes('#ridge | journey | the ridge trails walked', '#pass | the pass routes walked over the valley, stop by stop | a held route') }).p;
    assert.ok(on.moment.kind === 'own' && on.moment.row === '#pass' && !on.scene, 'the signature on the pass routes keeps the held slot against the scene: ' + JSON.stringify(on.moment));
    ok('item 6: a Signature line naming the move\'s fact keeps the held slot (Feld\'s brewery on #music-school in 4 seeds, Steinbock\'s pass routes against ' + off.moment.id + '); one naming something else leaves the dealt scene');
  }
  // ---------------------------------------------------------------- item 7: the axis on the Turn line, the readout on the stage
  if (want(7)) {
    // copy-lint copy-story: with a move dealt, the Turn line carries axis: <from> → <to>, each end the brief's or Assumed
    const { dir } = plan('lint-osteria', R25[2].inputs, R25[2].seed);
    const notesFile = path.join(dir, '.taste-skill', 'copy.md');
    const lint = (turnLine) => {
      fs.writeFileSync(notesFile, '# Copy notes\n\n## Story\nShape: day-with-it\nThread: the afternoon\nTurn: ' + turnLine + '\nBookend: the door\nSpine:\n- H1: x | beat: arrival | section: #top\n');
      let out = ''; try { out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'copy-lint.mjs'), notesFile, '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { out = e.stdout; }
      return JSON.parse(out).files[0].findings.filter((f) => f.id === 'copy-story' && /axis/.test(f.msg));
    };
    const none = lint('#pasta | time | the dough to the door');
    assert.ok(none.length === 1 && none[0].sev === 'FAIL' && /carries no axis: the plan deals the clock move/.test(none[0].msg) && /axis: 14:00 \(Assumed\) → 21:00 \(Assumed\)/.test(none[0].fix), 'no axis: FAIL with the move line\'s axis to copy: ' + JSON.stringify(none));
    assert.deepEqual(lint('#pasta | time | the dough to the door | axis: 14:00 (Assumed) → 21:00 (Assumed)'), [], 'the move line\'s axis passes');
    assert.deepEqual(lint('#pasta | time | the dough | axis: the afternoon → 18:00'), [], 'the brief\'s own words and figures pass');
    const late = lint('#pasta | time | the dough | axis: 18:00 → 23:00');
    assert.ok(late.length === 1 && late[0].sev === 'FAIL' && /"23:00" is neither in the brief nor marked Assumed/.test(late[0].msg), 'an end the brief never gave, unmarked, FAILs: ' + JSON.stringify(late));
    fs.rmSync(path.join(dir, '.taste-skill', 'plan.json'));
    assert.deepEqual(lint('#pasta | time | the dough to the door'), [], 'no plan, no move: no axis asked');
    // story-check: held-readout and axis-hours on the move's held stage (Tracewell r25's "hour one of a held day")
    const { storyFindings, storyProbe } = await import(pathToFileURL(path.join(skill, 'scripts', 'story-check.mjs')).href);
    const trail = { id: 'trail', fact: 'cause', axis: { unit: 'ms', text: '0 ms (Assumed) → 2.01 s (Assumed)' }, readout: 'the suspect\'s figure (ms, queries)' };
    const clock = { id: 'clock', fact: 'time', axis: { unit: 'hours', text: '14:00 (Assumed) → 18:00 → 21:00 (Assumed)' }, readout: 'the hour' };
    const page = (text, readout) => ({ h1: 'Find the slow span', sections: [{ id: 'top', sel: 'main > section#top', hero: true, h2: '', text: 'Find the slow span' }, { id: 'trace', sel: 'main > section#trace', h2: 'Where the 2.31 seconds went', text, readout, stageText: '' }] });
    const ids = (P, plan) => storyFindings(P, { plan }).filter((f) => ['held-readout', 'axis-hours'].includes(f.check)).map((f) => f.check + ':' + f.sev);
    const r25 = page('Hour one of a held day of 2.31 seconds: the request arrives', false);
    assert.deepEqual(ids(r25, { story: 'work-path', move: trail, moment: { kind: 'architecture', row: '#trace' } }).sort(), ['axis-hours:WARN', 'held-readout:WARN'], 'r25 Tracewell\'s stage: no readout, hour words on a ms axis');
    assert.deepEqual(ids(page('Services 180 ms, then the queue: 1.42 s', true), { story: 'work-path', move: trail, moment: { kind: 'own', row: '#trace' } }), [], 'a readout and the axis\'s own units pass');
    assert.deepEqual(ids(page('In the evening, 18:00: the door opens', true), { story: 'day-with-it', move: clock, moment: { kind: 'architecture', row: '#trace' } }), [], 'hours on a clock pass');
    assert.deepEqual(ids(r25, { story: 'work-path', moment: { kind: 'architecture', row: '#trace' } }), [], 'a plan without a move is not asked');
    // the probe reads the readout and the words of the track a section stands in (headless Chrome)
    const { startChrome, CPU_GL } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'browser.mjs')).href);
    const b = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1280,800'] });
    try {
      await b.ready;
      const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
      const S = (m, p = {}) => b.call(m, p, sessionId);
      await S('Runtime.enable');
      const html = '<main><section id="top" class="hero"><h1>Find the slow span</h1></section><div data-ar-track><div class="stage"><span data-readout>1.42 s</span> hour one</div><section id="trace"><h2>Where it went</h2><p>Services</p></section></div><section id="plain"><h2>Plain</h2><p>text</p></section></main>';
      await S('Runtime.evaluate', { expression: 'document.open(); document.write(' + JSON.stringify(html) + '); document.close(); 1', returnByValue: true });
      const P = (await S('Runtime.evaluate', { expression: '(' + storyProbe.toString() + ')()', returnByValue: true })).result.value;
      const tr = P.sections.find((s) => s.id === 'trace'), pl = P.sections.find((s) => s.id === 'plain');
      assert.ok(tr && tr.readout === true && /hour one/.test(tr.stageText) && pl && pl.readout === false && pl.stageText === '', 'the probe: the track\'s readout and words for its section: ' + JSON.stringify([tr, pl]));
    } finally { try { await b.close(); } catch { b.kill(); } }
    ok('item 7: copy-lint FAILs a Turn line without the move\'s axis or with an end neither the brief\'s nor Assumed; story-check WARNs held-readout and axis-hours (r25 Tracewell\'s "hour one of a held day"), the probe reads the track\'s readout');
  }
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}

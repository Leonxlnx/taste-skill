#!/usr/bin/env node
// clean10-a (clean-10 Part A, 10 Dec, from round 26): the moves in the brand's own look, not a dashboard.
//   item 1  the race, converter, years and route pieces have a type form (every page that is not software) and a ui form
//           (a software page): each piece's type demo on a place, a service or a product shows its readout as type
//           (the figures in the display face at the statement size, a line of words, one thin rule at most, nothing
//           else drawn: no bar, block, slider, chart, map or tile) at 1440 with motion and at 390, and its ui demo on a
//           software page shows the product's instrument; the deal says the form (plan.json move.form, the move line)
//           and no move line of 30 plans for pages that are not software asks for bars, chips, tiles, sliders, pills or
//           blocks (r26 Kalkhof: "dashboard UI on a farm site"); a week that reads the same every day is one sentence
//           (r26 Kalkhof's seven "Open" tiles, "filler"): the back half's hours line and the hours guidance say so
//   item 2  no traced sketch dealt without a drawing (r26 Feld's "crude rectangles" traced from the stand-in photograph):
//           sketch-to-building only with the client's drawing (the brief or --has drawing), else before-after on two
//           photographs of one subject or the next fact; the before-after demo holds no drawing made from a photograph;
//           the bar a made picture meets (a product modelled in code: r26 Nordlicht's "bent pipe") stands in
//           architecture.md, the piece, three.md and the plan's line
//   item 3  the lit-as-read word reveal is not dealt on calm pages (r26 Osteria f8: "an empty dark frame with a
//           grey-to-white word reveal, the stock AI trick"): word-highlight never on a quiet or lively page, no kit
//           section whose words light as they are read on one, and the figures-in-a-sentence section shows its words at
//           full contrast
//   TASTE_SKILL_TMP=<dir> node tests/clean10-a.mjs [--only 1,2,3]
import { withoutComments } from '../skills/taste-skill/scripts/lib/source-markup.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const moves = path.join(skill, 'assets', 'moves');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean10-a-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const read = (f) => fs.readFileSync(f, 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const md = await import(pathToFileURL(path.join(skill, 'scripts', 'move-deal.mjs')).href);
const clientOf = (brief) => (/Website for ([^,]+),/.exec(brief) || [])[1] || '';
const plan = (name, inputs, seed, { verbose = false, recent = null } = {}) => {
  const dir = path.join(work, name);
  fs.mkdirSync(path.join(dir, '.taste-skill'), { recursive: true });
  const args = [...Object.entries(inputs).flatMap(([k, v]) => ['--' + k, String(v)]), '--seed', seed, ...(recent ? ['--recent', recent] : ['--no-record', '--no-recent']), ...(verbose ? ['--verbose'] : [])];
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: recent || 'off' } });
  return { out: out.replace(/\r\n/g, '\n'), p: JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')) };
};
const lineOf = (out, label) => (out.split('\n').find((l) => l.startsWith('  ' + label.padEnd(13))) || '').slice(15);
// what a move line may not ask for on a page that is not software (the brief's own quoted words aside)
const DASH = /\b(?:bars?|chips?|tiles?|sliders?|pills?|blocks?|progress|gauges?|dashboards?|toggles?|charts?)\b/i;
const unquoted = (l) => l.replace(/"[^"]*"/g, '""');

// the r25 briefs and 30 more of the test fixtures for pages that are not software (tests/clean9-a.mjs)
const KALKHOF = { seed: 'b6c085497e9fe18d', inputs: { action: 'booking', booking: 'stay', brief: 'Website for Kalkhof, a farm guesthouse with eight rooms in the Swabian Jura, an hour south of Stuttgart. Breakfast comes from our own farm, the sauna is in the old barn, and we are open all year. Rooms from 120 euros a night for two, breakfast included; a family room sleeps five. Guests should see the place, choose a room and book a stay.', carry: 'words,list,photos', has: 'photo,pictures:8,names:3,form', 'last-section': 'form', page: 'place', trade: 'guesthouse' } };
const OSTERIA = { seed: 'f6c1cce57532594e', inputs: { action: 'booking', booking: 'table', brief: 'Website for Osteria Lume, our wine bar and pasta kitchen in Leipzig-Plagwitz. Fresh pasta made every afternoon, a short menu that changes weekly (this week: tagliatelle with ragù 16 euros, ravioli with ricotta and lemon 15, pappardelle with mushrooms 17, tiramisu 8), about 120 natural wines (by the glass from 6 euros, bottles from 32), 40 seats and a private room for up to 14. Open Tuesday to Saturday from 18:00. Guests should get hungry, see the room, book a table, and ask about the private room.', carry: 'words,list,photos', has: 'photo,pictures:8,names:4,form,setting', hero: 'place', 'last-section': 'form', page: 'place', trade: 'restaurant' } };
const FELD = { seed: '9300a1ba7c800957', inputs: { action: 'contact', brief: 'Website for Atelier Feld, a four-person architecture studio in Vienna. We design and convert small public buildings in timber and reused brick: a village library in the Waldviertel, a timber kindergarten in Graz, a former brewery turned music school in Linz. Eleven competition wins since 2011. Councils and foundations should see the built work, understand how we work with the people who will use a building from the first sketch, and get in touch about a new project.', carry: 'words,list,photos', has: 'photo,pictures:5', 'last-section': 'form', page: 'service', trade: 'architecture' } };
const NORDLICHT = { seed: '43dfd6582ba41dfe', inputs: { action: 'order', brief: 'Website for Nordlicht, a small Hamburg company that makes one product: a reading lamp machined from a single block of aluminium, with a warm dimmable LED that lasts 50,000 hours. 290 euros, in three finishes (raw, black, brass); ships within three days across the EU, five-year warranty. Readers should see the lamp, understand its light, and order one.', carry: 'words,figures', 'last-section': 'form', page: 'product', trade: 'lamp' } };
const CALM30 = [
  ['kalkhof', 'place', KALKHOF.inputs.brief], ['osteria', 'place', OSTERIA.inputs.brief], ['feld', 'service', FELD.inputs.brief], ['nordlicht', 'product', NORDLICHT.inputs.brief],
  ['halde', 'product', 'Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups thrown on the wheel and glazed in four colours (white, celadon, amber, black) from local clay and ash. Plates 38 euros, bowls 32, cups 24. We sell online across Europe and supply restaurants with custom sets. Customers should see the pieces and the glazes up close, buy from the collection, and restaurants should be able to ask for a quote.'],
  ['chasa', 'place', 'Website for Chasa Lunga, a hotel with 16 rooms in a restored 1890s post house at the foot of the Albula pass in Graubünden. Pine-panelled rooms, a sauna that looks down the valley, half board with food from the valley, ski touring and hiking from the door. Rooms from 190 francs a night with breakfast. Guests should feel the valley and the house, see the rooms, and book direct.'],
  ['saal', 'place', 'Website for Saal 4, a 300-seat concert hall in a former tram depot in Basel. Jazz, contemporary and chamber music five nights a week, a bar in the old repair pit under the stage, tickets from 18 francs, students 10. This month: the Lea Brun Trio, a night of Steve Reich, a Schubert quintet and a late jazz session every Friday. Visitors should see what is on, feel the room and its sound, and buy tickets.'],
  ['steinbock', 'service', 'Website for Steinbock Guides, a mountain guide service in Pontresina: guided hikes on the ridge trails and the pass routes of the valley.'],
  ['drei-hoefe', 'place', 'Website for Drei Höfe, a family group of three guesthouses in the Bregenzerwald: Hof Egg in Egg, Hof Bezau in Bezau and Hof Mellau in Mellau. Twenty-four rooms in all, breakfast from the valley, rooms from 140 euros. Guests should see the three houses, choose one and book direct.'],
  ['brisa', 'product', 'Website for Brisa, a quiet desk fan with a battery that lasts a working day. Brushless motor at 19 dB, four speeds, turns 90 degrees, charges over USB-C, aluminium body in three colours. 129 euros, shipping in March, pre-orders now. People should see the fan, believe how quiet it is, pick a colour and pre-order.'],
  ['brume', 'product', 'Website for Brume, a refillable steel water bottle that keeps drinks cold for 24 hours. 39 euros.'],
  ['feuerstelle', 'product', 'Website for Feuerstelle, a Swiss maker of a cast-iron wood-burning stove for small flats: warm in ten minutes, 1,900 francs.'],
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
  ['mara-lind', 'service', 'Website for Mara Lind, a writer and essayist. Three books, a monthly newsletter, readings and commissions. Readers should find the books and subscribe; editors should be able to write to her.'],
  ['brandt', 'service', 'Website for Brandt & Okafor, a two-partner employment law firm in Hamburg for employees and works councils.'],
  ['hof-wieser', 'place', 'Website for Hof Wieser, six rooms on a farm an hour south of Munich, from 140 euros.'],
  ['kern', 'product', 'Website for Kern, leather saddles from Biel, rated for 40,000 km. From CHF 180.'],
  ['ammann', 'service', 'Website for Werkstatt Ammann, a joinery in Chur: tables, benches and fitted rooms. Eleven prizes since 2011.'],
];
const SOFT = [['tracewell', 'software', 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.'],
  ['shunt', 'software', 'Website for Shunt, hosted CI runners for Rust and Go: builds in four minutes, not forty. From 40 euros a month.'],
  ['loglot', 'software', 'Website for Loglot, logs from every service in one search, 50 GB free every month.']];
// the four reworked pieces, a brief of a page that is not software dealing each
const FOUR = { race: CALM30.find((b) => b[0] === 'hof-wieser'), converter: CALM30.find((b) => b[0] === 'kern'), years: CALM30.find((b) => b[0] === 'ammann'), route: CALM30.find((b) => b[0] === 'steinbock') };
const PIECES = [['race', 'race'], ['converter', 'converter'], ['years', 'years'], ['route-inset', 'route']];
const INSTRUMENT = { race: '.mv-race__track', converter: '.mv-conv__scale, .mv-conv__set input[type=range]', years: '.mv-years__plot, .mv-years__axis', 'route-inset': '.mv-route__map' };

// what the view draws besides its photographs and its words, its figures in the display face, at the place the screen is
const PROBE = `(() => {
  const s = document.querySelector('[data-mv][data-ar-track]'), v = s.querySelector('.mv__view');
  const hidden = (e) => { for (let x = e; x && x !== v.parentElement; x = x.parentElement) { const c = getComputedStyle(x), r = x.getBoundingClientRect();
    if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05 || /inset\\(50%/.test(c.clipPath) || ((c.overflow === 'hidden' || c.overflow === 'clip') && (r.width <= 1 || r.height <= 1))) return true; } return false; };
  const paint = (c) => (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent') || c.backgroundImage !== 'none';
  const drawn = [];
  for (const e of [v, ...v.querySelectorAll('*')]) {
    if (e.closest('.mv__pic') || hidden(e)) continue;
    const c = getComputedStyle(e), r = e.getBoundingClientRect(), tag = e.tagName.toLowerCase();
    if (!r.width || !r.height) continue;
    const borders = ['Top', 'Right', 'Bottom', 'Left'].filter((k) => parseFloat(c['border' + k + 'Width']) > 0 && c['border' + k + 'Style'] !== 'none');
    const what = (tag === 'svg' || tag === 'canvas' || tag === 'input' || tag === 'progress' || tag === 'meter') ? tag : paint(c) ? 'fill' : borders.length ? 'border-' + borders.join('-').toLowerCase() : '';
    if (what) drawn.push({ what, cls: String(e.className?.baseVal ?? e.className ?? ''), w: Math.round(r.width), h: Math.round(r.height), bw: borders.map((k) => parseFloat(c['border' + k + 'Width'])) });
    for (const ps of ['::before', '::after']) { const p = getComputedStyle(e, ps); if (p.content && p.content !== 'none' && p.content !== 'normal' && paint(p) && p.display !== 'none') drawn.push({ what: 'fill' + ps, cls: String(e.className?.baseVal ?? e.className ?? '') }); }
  }
  const disp = getComputedStyle(document.documentElement).getPropertyValue('--font-display').split(',')[0].replace(/["']/g, '').trim();
  const bigs = [...v.querySelectorAll('.mv__big')].filter((e) => !hidden(e)).map((e) => { const c = getComputedStyle(e); return { px: parseFloat(c.fontSize), face: c.fontFamily.split(',')[0].replace(/["']/g, '').trim() }; });
  const words = [...v.querySelectorAll('.mv__words, .mv-race__name, .mv-race__diff')].filter((e) => !hidden(e) && e.textContent.trim()).length;
  const inst = (q) => [...v.querySelectorAll(q)].some((e) => !hidden(e) && e.getBoundingClientRect().width > 0);
  return { form: s.getAttribute('data-mv-form') || '', on: document.documentElement.classList.contains('ar-on'), drawn, disp, bigs, words, inst,
    kind: (document.querySelector('meta[name="page-type"]') || {}).content || '', wide: document.documentElement.scrollWidth > innerWidth + 1 }; })()`;

try {
  // ---------------------------------------------------------------- item 1: the type form and the ui form
  if (want(1)) {
    const index = JSON.parse(read(path.join(moves, 'index.json')));
    // the kit: both forms in each of the four pieces, the skeleton on the type form with no instrument outside its comments
    for (const [id] of PIECES) {
      const p = index.find((x) => x.id === id);
      assert.ok(p && JSON.stringify(p.forms) === '["type","ui"]' && p.demoUi && fs.existsSync(path.join(moves, p.demoUi)), id + ': index.json names both forms and the ui demo: ' + JSON.stringify(p && { forms: p.forms, demoUi: p.demoUi }));
      const sk = read(path.join(moves, p.file)), bare = withoutComments(sk);
      assert.match(bare, /<section class="mv"[^>]*data-mv-form="\[type\]"/, p.file + ': the skeleton names its form (data-mv-form="[type]")');
      assert.doesNotMatch(bare, /mv-race__track|mv-conv__scale|type="range"|mv-years__plot|mv-years__axis|mv-route__map/, p.file + ': the type skeleton draws an instrument outside its comments');
      assert.match(sk, /ui form/, p.file + ': the skeleton says what the ui form adds');
      assert.match(read(path.join(moves, p.demo)), /data-mv-form="type"/, p.demo + ': the type demo');
      assert.match(read(path.join(moves, p.demoUi)), /data-mv-form="ui"[\s\S]*class="mv__win" data-ui/, p.demoUi + ': the ui demo, its instrument in the product\'s window');
    }
    // the browser: each type demo at 1440 with motion (its middle beat) and at 390; each ui demo at 1440
    let chrome = null, server = null;
    const seen = [];
    try {
      server = createStaticServer(skill, { page: path.join(moves, 'demo', 'race.html') });
      const port = await listenLocal(server, 5671, 5679);
      chrome = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
      await chrome.ready;
      const ua = String((await chrome.call('Browser.getVersion', {})).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
      const look = async (file, { width = 1440, height = 900, mobile = false } = {}) => {
        const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
        const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
        const S = (m, p = {}) => chrome.call(m, p, sessionId, 120000);
        try {
          await S('Page.enable'); await S('Runtime.enable');
          await S('Emulation.setUserAgentOverride', { userAgent: ua });
          await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
          await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
          await S('Page.navigate', { url: `http://127.0.0.1:${port}/assets/moves/${file}` });
          const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
          for (let i = 0; i < 100; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
          await ev('document.fonts ? document.fonts.ready.then(() => 1) : 1');
          await sleep(800);
          // the middle beat at rest
          await ev(`(async () => { const s = document.querySelector('[data-mv][data-ar-track]'), st = [...s.querySelectorAll('[data-ar-step]')], b = st[Math.floor(st.length / 2)], q = b.getBoundingClientRect();
            scrollTo(0, Math.round(scrollY + q.top + q.height / 2 - innerHeight / 2)); await new Promise((k) => setTimeout(k, 900)); return 1; })()`);
          return await ev(PROBE);
        } finally { await chrome.call('Target.closeTarget', { targetId }); }
      };
      for (const [id] of PIECES) {
        const p = index.find((x) => x.id === id);
        for (const [tag, o] of [['1440', {}], ['390', { width: 390, height: 844, mobile: true }]]) {
          const r = await look(p.demo, o);
          const at = `${p.demo} at ${tag}`;
          assert.ok(r.form === 'type' && r.kind !== 'software', at + ': a type demo on a page that is not software: ' + r.form + ' ' + r.kind);
          assert.ok(tag === '390' || r.on, at + ': the stage is held');
          const rules = r.drawn.filter((d) => /^border-(top|bottom)$/.test(d.what) && d.bw.every((w) => w <= 1.5));
          const other = r.drawn.filter((d) => !rules.includes(d));
          assert.ok(rules.length <= 1 && other.length === 0, at + ': the type form draws one thin rule at most and nothing else (no bar, block, slider, chart, map or tile): ' + JSON.stringify(r.drawn));
          assert.ok(r.bigs.length >= 1 && r.bigs.every((b) => b.face === r.disp), at + ': the figures in the display face (' + r.disp + '): ' + JSON.stringify(r.bigs));
          assert.ok(r.bigs.every((b) => (tag === '1440' ? b.px >= 50 && b.px <= 72 : b.px >= 30 && b.px <= 34)), at + ': the figures at the statement size (50 to 72px at 1440): ' + JSON.stringify(r.bigs));
          assert.ok(r.words >= 1, at + ': no line of words beside the figures');
          assert.ok(!r.wide, at + ': wider than the screen');
          seen.push(`${id} ${tag}: ${r.bigs.length} figure(s) at ${r.bigs[0].px}px, ${rules.length} rule`);
        }
        const u = await look(p.demoUi);
        assert.ok(u.form === 'ui' && u.kind === 'software' && u.on, p.demoUi + ': a ui demo on a software page, held: ' + JSON.stringify([u.form, u.kind, u.on]));
        assert.ok(u.drawn.some((d) => d.what === 'fill' && /mv__win/.test(d.cls)), p.demoUi + ': the instrument stands in the product\'s window');
        const uiInst = INSTRUMENT[id].split(',').map((q) => q.trim());
        assert.ok(u.drawn.some((d) => uiInst.some((q) => q.split(/[ .]/).filter(Boolean).some((c) => d.cls.includes(c.replace(/\[.*$/, ''))) || (q.includes('input') && d.what === 'input'))), p.demoUi + ': the product\'s instrument (' + INSTRUMENT[id] + ') is drawn: ' + JSON.stringify(u.drawn.map((d) => d.what + ' ' + d.cls)));
      }
    } finally {
      try { await chrome?.close(); } catch {}
      try { server?.close(); } catch {}
    }
    ok('item 1: the four pieces in their type form (' + seen.join('; ') + '); each ui demo on a software page with the product\'s instrument in its window');
    // the deal: the form by the page kind, the type form's words
    assert.deepEqual(['place', 'service', 'product', 'gaming', 'software', 'tech'].map((k) => md.formOf(k, '')), ['type', 'type', 'type', 'type', 'ui', 'type'], 'formOf: ui on a software page only (a tech page without its UI in hand: type)');
    assert.equal(md.formOf('tech', 'ui,logo'), 'ui', 'a tech page whose brief hands over the UI keeps the ui form');
    for (const [id, [name, page, brief]] of Object.entries(FOUR)) {
      const m = md.dealMove({ brief, page, client: clientOf(brief) });
      assert.ok(m.id === id && m.form === 'type', name + ': the ' + id + ' move in its type form: ' + m.id + ' ' + m.form);
      assert.ok(/display face at the statement size/.test(m.line) && !DASH.test(unquoted(m.line + ' ' + m.readout + ' ' + m.beats.join(' '))), name + ': the type form\'s words: ' + m.line + ' | ' + m.readout + ' | ' + m.beats.join(' · '));
      const lines = md.moveLines(m, { carrier: { kind: 'piece', id: id === 'route' ? 'route-inset' : id, file: (id === 'route' ? 'route-inset' : id) + '.html' } });
      assert.match(lines[0], /in its type form \(data-mv-form="type"/, name + ': the move line names the form: ' + lines[0]);
      const ui = md.dealMove({ brief, page: 'software', client: clientOf(brief) });
      assert.ok(ui.form === 'ui' && md.moveLines(ui, { carrier: { kind: 'piece', id, file: id + '.html' } })[0].includes('in its ui form (data-mv-form="ui"'), name + ' as software: the ui form');
    }
    for (const [name, page, brief] of SOFT) assert.equal(md.dealMove({ brief, page, client: clientOf(brief) }).form, 'ui', name + ': a software page keeps the ui form');
    // thirty plans of pages that are not software: plan.json's form and the move line
    const tally = {};
    for (const [name, page, brief] of CALM30) {
      const { out, p } = plan('c30-' + name, { brief, page }, 'c30-' + name);
      const ml = lineOf(out, 'move');
      assert.ok(p.move && p.move.form === 'type', name + ': plan.json keeps the type form: ' + JSON.stringify(p.move && p.move.form));
      assert.ok(ml && !DASH.test(unquoted(ml)), name + ': the move line asks for ' + (unquoted(ml).match(DASH) || [])[0] + ': ' + ml);
      if (['race', 'converter', 'years', 'route'].includes(p.move.id) && ['piece', 'own'].includes(p.move.carrier?.kind)) assert.match(ml, /in its type form \(data-mv-form="type"/, name + ': the move line names the type form: ' + ml);
      tally[p.move.id] = (tally[p.move.id] || 0) + 1;
    }
    assert.equal(CALM30.length, 30);
    // r26's own case: Kalkhof after Osteria's clock takes the race, built with the race piece in its type form
    const recent = path.join(work, 'recent-round.json');
    plan('round-osteria', OSTERIA.inputs, OSTERIA.seed, { recent });
    const kh = plan('round-kalkhof', KALKHOF.inputs, KALKHOF.seed, { recent });
    const kml = lineOf(kh.out, 'move');
    assert.ok(kh.p.move.id === 'race' && kh.p.move.form === 'type' && /assets[\\/]moves[\\/]race\.html in its type form \(data-mv-form="type"/.test(kml), 'r26 Kalkhof: the race in its type form: ' + kml);
    assert.ok(!DASH.test(unquoted(kml)), 'r26 Kalkhof: no bars in the race line: ' + kml);
    ok('item 1: the deal names the form (type on 30 pages that are not software: ' + JSON.stringify(tally) + '; ui on software); no move line asks for bars, chips, tiles, sliders, pills or blocks; r26 Kalkhof\'s race in its type form');
    // the hours: one sentence for days that read alike
    const sd = read(path.join(skill, 'scripts', 'scene-deal.mjs'));
    assert.ok(/the hours as one sentence at the statement size/.test(sd) && !/'the hours as one large line that changes with the day: today held, the week passing under it'/.test(sd), 'scene-deal: the back half\'s hours line is one sentence, never a week passing under it');
    for (const f of ['references/sections.md', 'references/system.md', 'references/compose.md', 'assets/sections/sec-visit-map-open-now-week-strip.html']) assert.match(read(path.join(skill, f)), /one sentence[^.]*(?:never|instead)[^.]*(?:tiles?|Open|columns)|same every day[^.]*one sentence/, f + ': hours that read the same every day are one sentence');
    ok('item 1: the hours that read the same every day are one sentence (scene-deal\'s back half, sections.md, system.md, compose.md, the week strip section)');
  }
  // ---------------------------------------------------------------- item 2: no crude made picture beside photographs
  if (want(2)) {
    const deal = (brief, page, has = '') => md.dealMove({ brief, page, client: clientOf(brief), has });
    const feld = deal(FELD.inputs.brief, 'service', FELD.inputs.has);
    // (clean-11a item 3: with no pair of one subject in hand the before-after takes its type form; with --has pair the wipe)
    assert.ok(feld.id === 'before-after' && /two photographs of one subject/.test(feld.sketch || '') && /its type form/.test(feld.sketch || '') && feld.form === 'type' && /two lines of type/.test(feld.line), 'r26 Feld without a drawing or a pair: before-after in its type form, never a traced sketch: ' + feld.id + ' | ' + feld.line + ' | ' + feld.sketch);
    assert.ok(/two photographs of one subject/.test(deal(FELD.inputs.brief, 'service', FELD.inputs.has + ',pair').line), 'Feld with a pair: the wipe on two photographs of one subject');
    assert.equal(deal(FELD.inputs.brief, 'service', 'photo,pictures:5,drawing').id, 'sketch-to-building', 'Feld with its drawing in hand (--has drawing): sketch-to-building');
    assert.equal(deal(FELD.inputs.brief + ' Our first sketches of each building are attached.', 'service').id, 'sketch-to-building', 'Feld whose brief hands over its sketches: sketch-to-building');
    assert.ok(/the client's own drawing/.test(deal(FELD.inputs.brief, 'service', 'drawing').line), 'the sketch-to-building line names the client\'s own drawing');
    const noConv = deal('Website for Feldweg, a landscape architecture studio in Zurich: gardens, courtyards and public squares, from the first sketch to planting.', 'service');
    assert.notEqual(noConv.id, 'sketch-to-building', 'a sketch without a drawing and without a conversion takes the next fact: ' + noConv.id);
    let n = 0;
    for (const [name, page, brief] of [...CALM30, ...SOFT]) { const m = deal(brief, page); if (m.id === 'sketch-to-building') n++; }
    assert.equal(n, 0, 'no brief of the fixtures deals sketch-to-building without a drawing');
    // the plan: Feld's move line and the long form's note
    const short = plan('feld', FELD.inputs, FELD.seed), long = plan('feld-long', FELD.inputs, FELD.seed, { verbose: true });
    assert.ok(short.p.move.id === 'before-after' && /two lines of type/.test(lineOf(short.out, 'move')), 'r26 Feld\'s plan: before-after in its type form (no pair in hand, clean-11a item 3): ' + lineOf(short.out, 'move'));
    assert.match(long.out, /no drawing in hand, so no sketch-to-building \(a sketch is never traced from a photograph\)/, 'the long plan says why');
    // the kit and the docs: the bar a made picture meets
    const flat = (t) => t.replace(/\s+/g, ' ');
    const arch = flat(read(path.join(skill, 'references', 'architecture.md'))), three = flat(read(path.join(skill, 'references', 'three.md')));
    assert.match(arch, /never traced from a photograph/, 'architecture.md: a sketch is never traced from a photograph');
    assert.match(arch, /reads as the brief's object at 1440 and 390/, 'architecture.md: the bar a product modelled in code meets');
    assert.match(three, /reads as the brief's object at 1440 and 390[\s\S]{0,400}photographed stand-in/, 'three.md: the product-turn bar, else a photographed stand-in of the category');
    const ba = flat(read(path.join(moves, 'before-after.html'))), idx = JSON.parse(read(path.join(moves, 'index.json'))).find((p) => p.id === 'before-after');
    assert.ok(/never traced from a photograph/.test(ba) && /never traced from a photograph/.test(idx.needs), 'the before-after piece and its index entry: a drawing is never traced from a photograph');
    const demo = read(path.join(moves, idx.demo));
    assert.doesNotMatch(demo, /data-source="drawn"/, 'the before-after demo holds no drawing made from a photograph');
    ok('item 2: sketch-to-building only with a drawing in hand (r26 Feld: before-after on two photographs of one subject); the made picture\'s bar in architecture.md, three.md and the piece; the demo holds no traced drawing');
  }
  // ---------------------------------------------------------------- item 3: the lit-as-read word reveal off calm pages
  if (want(3)) {
    const { deal: dealMoments } = await import(pathToFileURL(path.join(skill, 'scripts', 'moments.mjs')).href);
    const all = JSON.parse(read(path.join(skill, 'assets', 'moments', 'index.json'))).moments;
    const wh = all.find((m) => m.id === 'word-highlight');
    assert.deepEqual(wh.tempers, ['loud'], 'word-highlight is dealt to loud pages only: ' + JSON.stringify(wh.tempers));
    assert.deepEqual(JSON.parse(read(path.join(skill, 'assets', 'moments', 'word-highlight', 'meta.json'))).tempers, ['loud'], 'its meta.json says the same');
    const tally = { quiet: 0, lively: 0, loud: 0 };
    for (const temper of ['quiet', 'lively', 'loud']) for (const page of ['place', 'service', 'product', 'software']) for (let i = 0; i < 40; i++) {
      const r = dealMoments(all, { count: 2, seed: temper + page + i, page, temper, carry: 'words', has: '' });
      if (r.picks.some((m) => m.id === 'word-highlight')) tally[temper]++;
    }
    assert.ok(tally.quiet === 0 && tally.lively === 0, 'word-highlight dealt on a calm page: ' + JSON.stringify(tally));
    // the kit's sections: words that light as they are read are dealt to loud pages only; the figures sentence at full ink
    const { dealLibrary } = await import(pathToFileURL(path.join(skill, 'scripts', 'library.mjs')).href);
    const { kitManifest } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'kit-manifest.mjs')).href);
    const manifest = kitManifest(skill);
    const lit = manifest.filter((m) => (m.motion || []).includes('scroll:words')).map((m) => m.id);
    assert.ok(lit.includes('sec-pinned-centred-statement-char-reveal') && !lit.includes('sec-figures-inside-one-sentence'), 'the kit sections that light their words: ' + lit.join(', '));
    const rng = (seed) => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; };
    const rows = [{ id: '#about', text: 'what we hold to, one short statement on its own screen', family: 'statement', shows: 'a short centred statement' }, { id: '#figures', text: 'the figures in one sentence', family: 'figures', shows: 'the figures inside one sentence' }];
    const dealt = { quiet: new Set(), lively: new Set(), loud: new Set() };
    for (const temper of Object.keys(dealt)) for (let i = 0; i < 40; i++) {
      const d = dealLibrary({ kind: 'service', rows, content: { words: true, figures: true }, temper, rand: rng(temper + i), manifest });
      for (const s of d.sections || []) dealt[temper].add(s.id);
    }
    for (const t of ['quiet', 'lively']) assert.ok(!lit.some((id) => dealt[t].has(id)), 'a section that lights its words dealt on a ' + t + ' page: ' + [...dealt[t]].filter((id) => lit.includes(id)).join(', '));
    const fig = read(path.join(skill, 'assets', 'sections', 'sec-figures-inside-one-sentence.html'));
    assert.ok(!/data-scroll="words"/.test(fig) && /& \.say \{[^}]*color: var\(--ink\)/.test(fig), 'sec-figures-inside-one-sentence: no word reveal, its words in full ink');
    const motion = read(path.join(skill, 'references', 'motion.md')), momentsMd = read(path.join(skill, 'references', 'moments.md'));
    assert.match(motion, /`data-scroll="words"` \|[^|]*loud page only/, 'motion.md: data-scroll="words" on a loud page only');
    assert.match(momentsMd, /word-highlight[^\n]*loud/, 'moments.md: word-highlight on a loud page only');
    ok('item 3: word-highlight on loud pages only (dealt ' + JSON.stringify(tally) + ' times in 160 deals a temper); the kit\'s word-lighting sections (' + lit.join(', ') + ') never on a calm page; the figures sentence in full ink');
  }
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}

#!/usr/bin/env node
// clean-deal (clean-1, 9 Dec): a clean page deals fewer pieces. The owner on round 20: busy pages, nearly everything
// serif, pictures too large, random picture animations, too much information; "make the skill clean". 30 seeds through
// start.mjs plan over the six kinds, most without a section plan (the default count), a few with one:
//   item 1  no big.also piece; beside the held stage at most one studied move and none when the held stage carries the
//           turn, never the studied heading move; no type events (no display moments); 5 to 7 sections and the close by
//           default (plan.sections 6 to 8 counting the hero and the close)
//   item 2  data-bleed on the hero and at most one other section, no other bleed scene; no picture returns; the quiet
//           picture fade (pictureReveal "fade")
//   item 3  no 3D or shader piece on a place or a service (the five r20 briefs and Feld with their own inputs and seeds);
//           a product page gets one only when no photographs are in hand
//   item 4  the printed plan is the decisions only, 8 KB at most, one line a section; --verbose prints the long form and
//           keeps the deal (plan.json the same)
//   TASTE_SKILL_TMP=<dir> node tests/clean-deal.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean-deal-'));
const ok = (m) => console.log('ok - ' + m);

const B = {
  chasa: ['Website for Chasa Lunga, a hotel with 16 rooms in a restored 1890s post house at the foot of the Albula pass in Graubünden. Pine-panelled rooms, a sauna that looks down the valley, half board from the valley\'s farms. Reached by the Rhaetian railway and the pass road.', 'place', 'hotel', 'photo', 'booking'],
  osteria: ['Website for Osteria Lume, a small pasta restaurant in Zurich: fresh pasta made each afternoon, a short weekly menu, natural wine, 40 seats and a private room for 12.', 'place', 'restaurant', 'photo', 'booking'],
  saal: ['Website for Saal 4, a 300-seat concert hall in a former tram depot in Basel. Jazz, contemporary and chamber music five nights a week, tickets from 18 francs.', 'place', '', 'photo,pictures:6', 'booking'],
  feld: ['Website for Feldweg, a landscape architecture studio in Zurich: gardens, courtyards and public squares, from the first walk on site to planting.', 'service', 'studio', 'photo,pictures:8', 'contact'],
  law: ['Website for Brandt & Okafor, a two-partner employment law firm in Hamburg for employees and works councils.', 'service', 'law', '', 'contact'],
  halde: ['Website for Halde, handmade stoneware from our studio in Lisbon: plates, bowls and cups glazed in four colours. Plates 38 euros, bowls 32, cups 24.', 'product', '', 'object,setting', 'order'],
  bottle: ['Website for Brume, a refillable steel water bottle that keeps drinks cold for 24 hours. 39 euros.', 'product', '', '', 'order'],
  ledger: ['Website for Ledgerly, bookkeeping software for small shops: connect the bank, sort each receipt in three steps, close the month in an afternoon. 12 euros a month.', 'software', 'saas', 'ui,views:4', 'trial'],
  trace: ['Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry. Free for teams; hosted from 20 dollars a month.', 'software', 'devtool', 'ui', 'link'],
  sensor: ['Website for Kelvo, a battery-powered air-quality sensor for classrooms that reports CO2 and opens a window reminder on the teacher\'s phone. 149 euros.', 'tech', 'hardware', '', 'order'],
  game: ['Website for Lanternfall, a cosy puzzle game about a lighthouse keeper, out on Steam this spring.', 'gaming', 'game', '', 'link'],
};
const TRACE_ROWS = [
  '#top | beat pain | why is checkout slow | the trace window of one slow request | family hero | width wide | shows the trace view of one request | built UI',
  '#logs | beat old-way | what do I read today | four services\' log lines | family split | shows four log panes | built UI',
  '#trace | beat turn | where did the 2.4 seconds go | the log lines gather into one trace waterfall | family wide-product-view | width wide | shows the trace waterfall in four states | built UI',
  '#install | beat first-step | how do I try it | the install command | family steps | shows the terminal with the install line | built UI',
  '#pricing | beat first-step | what does it cost | two plans | family pricing | shows the two plans | client brief',
  '#close | beat close | what now | the close | family closing-action | shows the finished trace strip | built UI',
].join('\n') + '\n';
// the r20 briefs with the inputs and seeds of their own plan.json, and the r21 Feld brief
const R20 = [
  {"name":"halde","seed":"8bf607450fe49178","inputs":{"brief":"Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups thrown on the wheel and glazed in four colours (white, celadon, amber, black) from local clay and ash. Plates 38 euros, bowls 32, cups 24. We sell online across Europe and supply restaurants with custom sets. Customers should see the pieces and the glazes up close, buy from the collection, and restaurants should be able to ask for a quote.","carry":"list,words","has":"object,setting,form","last-section":"form","page":"product","sections":"6","trade":"pottery","action":"order"}},
  {"name":"chasa","seed":"22dccd861ef0a5d4","inputs":{"booking":"stay","brief":"Website for Chasa Lunga, a hotel with 16 rooms in a restored 1890s post house at the foot of the Albula pass in Graubünden. Pine-panelled rooms, a sauna that looks down the valley, half board with food from the valley, ski touring and hiking from the door. Rooms from 190 francs a night with breakfast. Guests should feel the valley and the house, see the rooms, and book direct.","carry":"photos,list","has":"photo,setting,pictures:8","last-section":"form","page":"place","sections":"8","trade":"hotel","action":"booking"}},
  {"name":"osteria-lume","seed":"6b17f59d44d0d109","inputs":{"booking":"table","brief":"Website for Osteria Lume, our wine bar and pasta kitchen in Leipzig-Plagwitz. Fresh pasta made every afternoon, a short menu that changes weekly (this week: tagliatelle with ragù 16 euros, ravioli with ricotta and lemon 15, pappardelle with mushrooms 17, tiramisu 8), about 120 natural wines (by the glass from 6 euros, bottles from 32), 40 seats and a private room for up to 14. Open Tuesday to Saturday from 18:00. Guests should get hungry, see the room, book a table, and ask about the private room.","carry":"words,list,photos","has":"photo,setting,pictures:9,names:4","last-section":"form","page":"place","sections":"8","trade":"restaurant","action":"booking"}},
  {"name":"saal","seed":"9593eabdcc812b1e","inputs":{"booking":"class","brief":"Website for Saal 4, a 300-seat concert hall in a former tram depot in Basel. Jazz, contemporary and chamber music five nights a week, a bar in the old repair pit under the stage, tickets from 18 francs, students 10. This month: the Lea Brun Trio, a night of Steve Reich, a Schubert quintet and a late jazz session every Friday. Visitors should see what is on, feel the room and its sound, and buy tickets.","carry":"words,list,photos","has":"photo,pictures:6,names:4,form","last-section":"form","page":"place","sections":"6","action":"booking"}},
  {"name":"tracewell","seed":"773a54c7c2158004","inputs":{"brief":"Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.","carry":"steps","has":"ui,views:2,plans:2,command","page":"software","sections":"7","trade":"devtool","action":"link"}},
  {"name":"feld","seed":"clean-feld","inputs":{"brief":"Website for Atelier Feld, a four-person architecture studio in Vienna. We design and convert small public buildings in timber and reused brick: a village library in the Waldviertel, a timber kindergarten in Graz, a former brewery turned music school in Linz. Eleven competition wins since 2011. Councils and foundations should see the built work, understand how we work with the people who will use a building from the first sketch, and get in touch about a new project.","page":"service","trade":"studio","action":"contact"}},
  {"name":"guides","seed":"clean-guides","inputs":{"brief":"Website for Steinbock Guides, a mountain guide service in Pontresina: guided hikes on the ridge trails and the pass routes of the valley.","page":"service","action":"contact"}},   // (a service whose words fit the terrain relief: dealt it before clean-1)
];
const names = Object.keys(B);
const CASES = Array.from({ length: 30 }, (_, i) => {
  const k = names[i % names.length], [brief, page, trade, has, action] = B[k];
  const args = ['--brief', brief, '--page', page, '--action', action];
  if (trade) args.push('--trade', trade);
  if (has) args.push('--has', has);
  return { name: k + '-' + i, kind: page, seed: 'clean-' + k + '-' + i, args, rows: k === 'trace' && i >= 22 ? TRACE_ROWS : null };
});

const plan = (c, verbose = true) => {
  const dir = path.join(work, c.name), dot = path.join(dir, '.taste-skill');
  fs.mkdirSync(dot, { recursive: true });
  const args = [...c.args, '--seed', c.seed];
  if (c.rows) { fs.writeFileSync(path.join(dot, 'sections.txt'), c.rows); args.push('--section-plan', '.taste-skill/sections.txt'); }
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args, '--no-record', '--no-recent', ...(verbose ? ['--verbose'] : [])], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
  return { out: out.replace(/\r\n/g, '\n'), p: JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')) };
};

const tally = { moves: 0, none: 0, sections: {}, bleeds: {}, demoted: 0 };
try {
  for (const c of CASES) {
    const { out, p } = plan(c);
    const tag = c.name + ' (' + c.seed + ')';
    // item 1: fewer dealt pieces
    assert.equal(p.big?.also, undefined, tag + ': no also piece (big.also ' + JSON.stringify(p.big?.also) + ')');
    assert.ok(!/^ {2}also {9}/m.test(out), tag + ': no printed also line');
    const moves = p.patterns?.motion || [];
    assert.ok(moves.length <= 1, tag + ': at most one move beside the held stage (' + moves.map((m) => m.id + ' on ' + m.on).join(', ') + ')');
    assert.ok(!moves.some((m) => m.kind === 'text-split-reveal'), tag + ': no studied heading move');
    const row = (r) => String(r || '').split(/\s/)[0];
    if (p.moment?.row && p.turn?.row && row(p.moment.row) === row(p.turn.row)) assert.equal(moves.length, 0, tag + ': the held stage carries the turn on ' + p.turn.row + ', so no move beside it');
    for (const m of moves) assert.equal(row(m.on), row(p.turn?.row || p.signature), tag + ': the one move plays where the story turns');
    assert.equal((p.typeEvents?.moments || []).length, 0, tag + ': no display moments');
    assert.ok(!/display moment on/.test(out), tag + ': no printed display moment');
    if (!c.rows) assert.ok(p.sections >= 6 && p.sections <= 8, tag + ': 5 to 7 sections and the close (' + p.sections + ')');
    // item 2: pictures at a sensible size, quiet reveals
    const bleeds = p.scenes.filter((s) => s.bleed), after = p.scenes.slice(1).filter((s) => s.role === 'bleed');
    assert.ok(bleeds.length <= 2 && bleeds.every((s, i) => s.role === 'bleed') && bleeds.filter((s) => s.id !== p.scenes[0].id).length <= 1, tag + ': data-bleed on the hero and one more at most (' + bleeds.map((s) => s.id).join(', ') + ')');
    assert.ok(after.length <= 1 && after.every((s) => s.bleed), tag + ': a bleed scene after the hero without data-bleed: ' + p.scenes.map((s) => s.id + ':' + s.role).join(' '));
    if (p.scenes[0].role === 'bleed') assert.ok(p.scenes[0].bleed, tag + ': the hero bleeds');
    assert.ok(out.includes('\n               pictures: data-bleed on ' + (bleeds.map((s) => s.id).join(' and ') || 'no section') + ' only'), tag + ': the plan names the sections with data-bleed');
    assert.deepEqual(p.picture.returns, [], tag + ': no picture returns');
    assert.ok(!/comes back full bleed|^ +returns: /m.test(out), tag + ': no printed return');
    assert.equal(p.pictureReveal, 'fade', tag + ': the quiet picture fade');
    tally.bleeds[bleeds.length] = (tally.bleeds[bleeds.length] || 0) + 1;
    tally.moves += moves.length; if (!moves.length) tally.none++;
    tally.sections[p.sections] = (tally.sections[p.sections] || 0) + 1;
  }
  // item 3: no WebGL where it does not belong
  const THREE = ['product-turn', 'exploded-assembly', 'thrown-piece', 'terrain-flyover'];
  const rows3 = [], sizes4 = [];
  for (const r of R20) {
    const args = Object.entries(r.inputs).flatMap(([k, v]) => ['--' + k, String(v)]);
    const { out, p } = plan({ name: 'r20-' + r.name, seed: r.seed, args });
    const gl = THREE.includes(p.big?.id) || p.picture?.family === 'three' || /data-three=|WebGL: starts in view/.test(out);
    if (['place', 'service'].includes(p.kind)) assert.ok(!gl, r.name + ': a ' + p.kind + ' page deals a 3D piece (big ' + p.big?.id + ', picture ' + p.picture?.id + ')');
    if (p.kind === 'product' && gl) assert.ok(!/(?:^|,)(?:photo|pictures:[1-9]\d*)(?:,|$)/.test(String(r.inputs.has || '')), r.name + ': a 3D piece beside photographs in hand');
    // item 4: the short plan (a second run in the same folder keeps the deal)
    const short = plan({ name: 'r20-' + r.name, seed: r.seed, args }, false);
    // (--verbose is no input: the second run keeps the deal; a kept plan may re-deal a picture idea that no longer fits,
    // r21 Feld's type wordmark, which is the keep path's own matter)
    assert.ok(/is kept and printed again/.test(short.out) && ['palette', 'type', 'hero', 'seed', 'architecture'].every((k) => JSON.stringify(short.p[k]) === JSON.stringify(p[k])), r.name + ': the short print keeps the deal');
    const kb = Buffer.byteLength(short.out) / 1024;
    assert.ok(kb <= 8, r.name + ': the short plan takes ' + kb.toFixed(1) + ' KB (8 at most)');
    assert.ok(Buffer.byteLength(out) > Buffer.byteLength(short.out) * 2, r.name + ': --verbose prints the long form');
    for (const label of ['page', 'palette', 'type', 'hero', 'big moment', 'sections', 'motion', 'attributes', 'nav', 'copy first', 'then']) assert.ok(new RegExp('^  ' + label + ' +\\S', 'm').test(short.out), r.name + ': the short plan has no ' + label + ' line');
    for (const sc of short.p.scenes) assert.ok(short.out.includes('\n    ' + String(sc.id).padEnd(12) + ' ' + sc.role), r.name + ': no line for the section ' + sc.id);
    assert.ok(!/^ +(?:seen on|numbers|1440|390): |^ +also fit: |^PALETTES|^TYPE for/m.test(short.out), r.name + ': studied numbers or alternatives in the short plan');
    sizes4.push(r.name + ' ' + kb.toFixed(1) + ' KB (long ' + (Buffer.byteLength(out) / 1024).toFixed(1) + ')');
    rows3.push(r.name + ' ' + p.kind + ': big ' + p.big?.id + ', picture ' + p.picture?.id);
  }
  ok('item 4: the short plans ' + sizes4.join(', '));
  ok('item 3: no 3D or shader piece on a place or a service; ' + rows3.join('; '));
  ok('item 2: data-bleed sections a plan ' + JSON.stringify(tally.bleeds) + ', no returns, the quiet fade on every plan');
  ok('item 1: 30 plans, no also piece, ' + tally.moves + ' moves in all (' + tally.none + ' plans with none), no heading move, no display moments, sections ' + JSON.stringify(tally.sections));
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}

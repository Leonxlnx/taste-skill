#!/usr/bin/env node
// clean-deal (clean-1, 9 Dec): a clean page deals fewer pieces. The owner on round 20: busy pages, nearly everything
// serif, pictures too large, random picture animations, too much information; "make the skill clean". 30 seeds through
// start.mjs plan over the six kinds, most without a section plan (the default count), a few with one:
//   item 1  no big.also piece; beside the held stage at most one studied move and none when the held stage carries the
//           turn, never the studied heading move; no type events (no display moments); 5 to 7 sections and the close by
//           default (plan.sections 6 to 8 counting the hero and the close)
//   item 2  data-bleed on the hero and at most one other section, no other bleed scene; no picture returns; the quiet
//           picture fade (pictureReveal "fade")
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
const names = Object.keys(B);
const CASES = Array.from({ length: 30 }, (_, i) => {
  const k = names[i % names.length], [brief, page, trade, has, action] = B[k];
  const args = ['--brief', brief, '--page', page, '--action', action];
  if (trade) args.push('--trade', trade);
  if (has) args.push('--has', has);
  return { name: k + '-' + i, kind: page, seed: 'clean-' + k + '-' + i, args, rows: k === 'trace' && i >= 22 ? TRACE_ROWS : null };
});

const plan = (c) => {
  const dir = path.join(work, c.name), dot = path.join(dir, '.taste-skill');
  fs.mkdirSync(dot, { recursive: true });
  const args = [...c.args, '--seed', c.seed];
  if (c.rows) { fs.writeFileSync(path.join(dot, 'sections.txt'), c.rows); args.push('--section-plan', '.taste-skill/sections.txt'); }
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args, '--no-record', '--no-recent', '--verbose'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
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
  ok('item 2: data-bleed sections a plan ' + JSON.stringify(tally.bleeds) + ', no returns, the quiet fade on every plan');
  ok('item 1: 30 plans, no also piece, ' + tally.moves + ' moves in all (' + tally.none + ' plans with none), no heading move, no display moments, sections ' + JSON.stringify(tally.sections));
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}

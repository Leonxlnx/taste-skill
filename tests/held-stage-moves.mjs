#!/usr/bin/env node
// held-stage-moves (deal-41): the moves a plan deals beside the page's one held stage.
// Item 1, one pin a page: r20 Tracewell's plan dealt the pinned-chapter architecture ("the other sections hold nothing ...
// none pinned") and a pin sequence on #install, "pinned, over 900px of scroll", beside a colour turn "pinned, scrubbed" on
// #pricing; the builder dropped the pin. A page with a held stage (plan.json moment: a held architecture, the scene, a kit
// section that holds, the builder's own held turn) is dealt no move that pins elsewhere: a pin sequence or a sideways pan
// is dealt again as a move that does not pin (its was names the pin), else built in place (inPlace, the build line
// without data-scroll="sequence", "steps" or "pan"), and no move's 1440 line keeps a studied pin.
// Item 2, the page's own colours: the same plan's colour turn printed "from fill #000000, to fill #d60001" (a studied
// site's red) beside "the dealt tint ground, never a colour of its own". A move's studied colours print as the page's
// tokens (library.mjs ownColours): a colour turn from the ground of the scene before its row to its row's dealt ground.
// 30 seeds through start.mjs plan: the Tracewell brief with its section plan, a software page with steps and a product
// window, and a place, a product and a service page.
//   TASTE_SKILL_TMP=<dir> node tests/held-stage-moves.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const { PIN_MOVES, RAW_COLOUR, ownColours, loadLibrary } = await import(pathToFileURL(path.join(skill, 'scripts', 'library.mjs')).href);
const byId = loadLibrary().byId;
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'held-stage-moves-'));
const ok = (m) => console.log('ok - ' + m);

const TRACEWELL = 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.';
const TRACEWELL_ROWS = [
  '#top | beat pain | why is checkout slow when every service looks fine | the h1, the lead and the trace window of one slow request | ground page | family hero | width wide | shows the trace view of one request | built UI',
  '#logs | beat old-way | what do I read today | the same request as four services\' log lines | ground inverse | family split | width content | shows four log panes | built UI',
  '#trace | beat turn | where did the 2.4 seconds go | the same log lines gather into one trace waterfall | ground page | family wide-product-view | width wide | shows the trace waterfall in four states | built UI',
  '#otel | beat outcome | do I have to instrument again | the one exporter setting that points at Tracewell | ground surface | family editorial-statement | width reading | shows the exporter setting and the OpenTelemetry logo | built UI',
  '#install | beat first-step | how do I try it | the one-line install command in a terminal | ground inverse | family steps | width content | shows the terminal with the install line | built UI',
  '#pricing | beat first-step | what does it cost | two plans | ground page | family pricing | width content | shows the two plans | client brief',
  '#close | beat close | what now | the close bookends the hero | ground page | family closing-action | width reading | shows the finished trace strip | built UI',
].join('\n') + '\n';
const TRACEWELL_COPY = '# Copy notes: Tracewell\n\nTurn: #trace | change | the same request goes from four separate logs to one timeline where the queue wait shows\n';
const CASES = [
  ...Array.from({ length: 10 }, (_, i) => ({ name: 'tracewell-' + i, seed: 'held-tw-' + i, rows: TRACEWELL_ROWS, copy: TRACEWELL_COPY,
    args: ['--brief', TRACEWELL, '--page', 'software', '--trade', 'devtool', '--sections', '7', '--has', 'ui,views:2,plans:2,command', '--carry', 'steps', '--action', 'link'] })),
  ...Array.from({ length: 8 }, (_, i) => ({ name: 'steps-' + i, seed: 'held-st-' + i,
    args: ['--brief', 'Website for Ledgerly, bookkeeping software for small shops: connect the bank, sort each receipt in three steps, close the month in an afternoon. 12 euros a month.', '--page', 'software', '--sections', '7', '--has', 'ui,views:4', '--carry', 'steps,figures', '--action', 'trial'] })),
  ...Array.from({ length: 4 }, (_, i) => ({ name: 'place-' + i, seed: 'held-pl-' + i,
    args: ['--brief', 'Website for Saal 4, a 300-seat concert hall in a former tram depot in Basel. Jazz, contemporary and chamber music five nights a week, tickets from 18 francs.', '--page', 'place', '--sections', '6', '--has', 'photo,pictures:6', '--carry', 'words,list,photos', '--action', 'booking', '--booking', 'class'] })),
  ...Array.from({ length: 4 }, (_, i) => ({ name: 'product-' + i, seed: 'held-pr-' + i,
    args: ['--brief', 'Website for Halde, handmade stoneware from our studio in Lisbon: plates, bowls and cups glazed in four colours. Plates 38 euros, bowls 32, cups 24.', '--page', 'product', '--sections', '6', '--has', 'object,setting', '--carry', 'list,words,steps', '--action', 'order'] })),
  ...Array.from({ length: 4 }, (_, i) => ({ name: 'service-' + i, seed: 'held-sv-' + i,
    args: ['--brief', 'Website for Feldweg, a landscape architecture studio in Zurich: gardens, courtyards and public squares, from the first walk on site to planting.', '--page', 'service', '--sections', '7', '--has', 'photo,pictures:8', '--carry', 'photos,steps', '--action', 'contact'] })),
];
assert.equal(CASES.length, 30);

const plan = (c) => {
  const dir = path.join(work, c.name), dot = path.join(dir, '.taste-skill');
  fs.mkdirSync(dot, { recursive: true });
  const args = [...c.args, '--seed', c.seed];
  if (c.rows) { fs.writeFileSync(path.join(dot, 'sections.txt'), c.rows); args.push('--section-plan', '.taste-skill/sections.txt'); }
  if (c.copy) fs.writeFileSync(path.join(dot, 'copy.md'), c.copy);
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args, '--no-record', '--no-recent'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
  return { out: out.replace(/\r\n/g, '\n'), p: JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')) };
};
// the printed block of each dealt move: its first line and the indented lines under it
const moveBlocks = (out) => {
  const lines = out.split('\n'), blocks = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/^ {2}move \d+ /.test(lines[i])) continue;
    const b = [lines[i]];
    for (let j = i + 1; j < lines.length && /^ {15}\S/.test(lines[j]); j++) b.push(lines[j]);
    blocks.push(b);
  }
  return blocks;
};
const HELD = ['architecture', 'scene', 'kit', 'own'];
let held = 0, swapped = 0, inPlace = 0, unpinned = 0, colours = 0, turns = 0;
try {
  // item 2, the words: a studied colour becomes the page's own
  const own = { from: '--p-bg #0f1f10 (the page ground)', to: '--p-accent #c6fa94 (the brand ground)', ink: '--p-ink #ffffff (the page\'s ink)' };
  assert.equal(ownColours('colour-turn on scroll-scrub, from fill #000000, to fill #d60001, scrubbed to the scroll', { ...own, turn: true }), 'colour-turn on scroll-scrub, from fill ' + own.from + ', to fill ' + own.to + ', scrubbed to the scroll');
  assert.equal(ownColours('text-split-reveal on scroll, from color #abff02, to color #052424, 400ms', own), 'text-split-reveal on scroll, from color ' + own.ink + ' at 20%, to color ' + own.ink + ', 400ms');
  assert.equal(ownColours('hover on hover, from borderColor rgba(220,80,0,0), to borderColor #dc5000, 150ms', own), 'hover on hover, from borderColor ' + own.ink + ' at 15%, to borderColor ' + own.ink + ' at 15%, 150ms');
  assert.equal(ownColours('colour-turn on scroll, from backgroundColor #252423, to backgroundColor #dad5d0, 390ms', { ...own, turn: true }), 'colour-turn on scroll, from backgroundColor ' + own.from + ', to backgroundColor ' + own.to + ', 390ms');
  for (const c of CASES) {
    const { out, p } = plan(c);
    const what = c.name + ' (seed ' + c.seed + ')';
    const moves = p.patterns?.motion || [];
    const blocks = moveBlocks(out);
    assert.equal(blocks.length, moves.length, what + ': one printed block a dealt move');
    // item 2: no studied colour in a move's numbers; every colour printed is one of the page's tokens, and a colour turn
    // names the ground of the scene before its row and its row's own dealt ground
    for (const [i, m] of moves.entries()) {
      for (const l of blocks[i].filter((x) => /^\s+(?:1440|390): /.test(x))) {
        const bare = l.replace(/--p-[\w-]+ #[0-9a-f]{3,8}\b/gi, '');
        assert(!RAW_COLOUR.test(bare), what + ': a studied colour printed for ' + m.id + ': ' + l.trim());
        if (RAW_COLOUR.test(byId.get(m.id)?.blueprint?.at1440 || '') && /^\s+1440: /.test(l)) colours++;
      }
      if (m.kind !== 'colour-turn') continue;
      const on = String(m.on), at = p.scenes.findIndex((s) => on === s.id || on.startsWith(s.id + ' '));
      if (at > 0 && p.scenes[at - 1].ground !== p.scenes[at].ground) {
        turns++;
        assert(blocks[i][0].includes('from ' + p.scenes[at - 1].ground + ' ') && blocks[i][0].includes('to its own dealt ground ' + p.scenes[at].ground + ' '), what + ': the colour turn on ' + p.scenes[at].id + ' does not name its grounds (' + p.scenes[at - 1].ground + ' to ' + p.scenes[at].ground + '): ' + blocks[i][0]);
        assert(!/the dealt (?:tint|dark|brand) ground \(put that ground there\)/.test(blocks[i][0]), what + ': the old ground line beside the scene grounds');
      }
    }
    if (!HELD.includes(p.moment?.kind)) continue;
    held++;
    for (const [i, m] of moves.entries()) {
      const b = blocks[i].join('\n');
      assert(!PIN_MOVES.includes(m.kind) || m.inPlace, what + ': the move ' + m.id + ' (' + m.kind + ') pins on ' + m.on + ' beside the held stage (' + p.moment.kind + ' ' + (p.moment.id || '') + ' on ' + p.moment.row + ')');
      const l1440 = blocks[i].find((l) => /^\s+1440: /.test(l)) || '';
      assert(!/\bpinned\b(?!-)/.test(l1440.replace(/; here in place, never pinned:.*$/, '')), what + ': a studied pin printed beside the held stage: ' + l1440.trim());
      const build = blocks[i].find((l) => /^\s+build: /.test(l)) || '';
      if (m.kind !== 'text-split-reveal') assert(!/data-scroll="(?:sequence|steps|pan|stack)"(?![^;]*never)/.test(build.replace(/never data-scroll=[^;]*/g, '')), what + ': a pinning build line for ' + m.id + ': ' + build.trim());
      assert(!/hold the pin one screen/.test(b), what + ': the pin house rule printed beside the held stage for ' + m.id);
      if (m.was) { swapped++; assert(/dealt in place of /.test(b), what + ': the swapped move ' + m.id + ' does not say which pin it replaced'); }
      if (m.inPlace) inPlace++;
      if (/never pinned/.test(l1440)) unpinned++;
    }
  }
  assert(held >= 25, 'a held stage on ' + held + ' of 30 plans');
  // (clean-1 item 1: beside the held stage at most one move and none when it carries the turn, so the 30 seeds no longer
  // reach the swap of a pin; a dealt move still never pins, as above)
  ok('a move\'s colours are the page\'s own: ' + colours + ' studied colour lines printed with the page\'s tokens, ' + turns + ' colour turns named from the ground before their row to their own dealt ground');
  ok('one pin a page: ' + held + ' of 30 plans hold a stage; beside it no move pins (' + swapped + ' pins dealt again as moves that do not pin, ' + inPlace + ' built in place, ' + unpinned + ' studied pins printed without the pin)');
} finally { fs.rmSync(work, { recursive: true, force: true }); }
console.log('held-stage-moves: all passed');

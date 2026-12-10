#!/usr/bin/env node
// clean9-a (clean-9 Part A, 10 Dec): the page's one move, taken from a fact of the brief. Round 25's study
// (research dec10 story-moves.md): the best pages walk one axis from the brief with a readout on screen, and the deal
// never turned a brief fact into that move.
//   item 1  library/moves.json: the 13 moves (the shared ids), each with its fact kind, the extractors of that kind, the
//           readout, the beat template, the axis and its fit to the page kinds; every extractor compiles
//   TASTE_SKILL_TMP=<dir> node tests/clean9-a.mjs [--only 1,2,...]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean9-a-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));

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
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}

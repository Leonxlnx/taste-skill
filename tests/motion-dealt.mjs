#!/usr/bin/env node
// motion-dealt (fix-39 gate item 6): a move the plan deals (plan.json patterns.motion[], the page-wide heading move of
// kind text-split-reveal aside) with no element marked data-move="<id>" WARNs, unless .taste-skill/report.md (or
// copy.md, or a waiver) names it as left out with a reason. r19 Tracewell's plan: the scrub on #install and the ground
// retone on #pricing, neither built.
//   TASTE_SKILL_TMP=<dir> node tests/motion-dealt.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { motionDealtChecks } = await import(pathToFileURL(path.join(ROOT, 'skills', 'taste-skill', 'scripts', 'lib', 'scene-checks.mjs')).href);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmpBase, 'motion-dealt-'));
const ok = (m) => console.log('ok - ' + m);
const plan = { patterns: { motion: [
  { id: 'mo-text-pinned-ink-fill', kind: 'text-split-reveal', on: 'every section heading' },
  { id: 'mo-scrub-shape-rise-over', kind: 'scroll-scrub', on: '#install (the install line)' },
  { id: 'mo-colour-ground-retone-on-enter', kind: 'colour-turn', on: '#pricing (the two ways to run it)' }] } };
const site = (name, files) => { const dot = path.join(dir, name, '.taste-skill'); fs.mkdirSync(dot, { recursive: true }); fs.writeFileSync(path.join(dot, 'plan.json'), JSON.stringify(plan)); for (const [f, t] of Object.entries(files || {})) fs.writeFileSync(path.join(dot, f), t); return dot; };
const page = (a, b) => `<main><section id="install"${a}><h2>One line installs it</h2></section><section id="pricing"${b}><h2>Two editions</h2></section></main>`;
try {
  const none = motionDealtChecks(page('', ''), site('none'));
  assert.deepEqual(none.map((f) => f.where).sort(), ['[data-move="mo-colour-ground-retone-on-enter"]', '[data-move="mo-scrub-shape-rise-over"]'], 'both unbuilt moves WARN, the heading move does not: ' + JSON.stringify(none));
  assert(none.every((f) => f.check === 'motion-dealt' && !f.hard && /data-move=/.test(f.fix)), 'a WARN that names the mark');
  assert.deepEqual(motionDealtChecks(page(' data-move="mo-scrub-shape-rise-over"', ' class="x" data-move="mo-colour-ground-retone-on-enter"'), site('both')), [], 'both marked: nothing');
  const rep = site('report', { 'report.md': '- mo-colour-ground-retone-on-enter: left out, #pricing keeps the brand field the hero set, no second ground change there.\n' });
  assert.deepEqual(motionDealtChecks(page(' data-move="mo-scrub-shape-rise-over"', ''), rep), [], 'a move the report names as left out with a reason: nothing');
  const bare = site('bare', { 'report.md': '- mo-colour-ground-retone-on-enter: left out.\n' });
  assert.equal(motionDealtChecks(page(' data-move="mo-scrub-shape-rise-over"', ''), bare).length, 1, 'left out with no reason still WARNs');
  const commented = motionDealtChecks('<!-- <section data-move="mo-scrub-shape-rise-over"></section> -->' + page('', ' data-move="mo-colour-ground-retone-on-enter"'), site('commented'));
  assert.equal(commented.length, 1, 'a mark inside a comment is no mark');
  assert.deepEqual(motionDealtChecks(page('', ''), path.join(dir, 'missing')), [], 'no plan: nothing');
  ok('motion-dealt: unbuilt dealt moves WARN (not the heading move); a data-move mark, or the report naming the move as left out with a reason, clears it');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
console.log('motion-dealt: all passed');

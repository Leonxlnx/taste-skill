#!/usr/bin/env node
// readable-size (gate-38 item 3) and hero-subject end to end (item 2), through scripts/consistency.mjs on a made place
// page at 1440 and 390 (--quick, about a minute on a CPU Chrome):
//   - readable-size WARNs once, at 1440: a paragraph of running text at 14px, a caption at 10px and table text at 11px
//     are named; the footer's 10px legal line is not;
//   - hero-subject FAILs at both widths: the hero is type on a plain ground;
//   - no ground-mix on a page without scene grounds.
//   node tests/readable-size.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'readable-size-'));
const page = `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lume: wine bar in Leipzig</title>
<style>body{margin:0;font:18px/1.5 Georgia,serif;color:#1a1814;background:#f4f1ea} section{min-height:90vh;padding:120px 10vw} h1{font-size:72px;margin:0} h2{font-size:48px} .small{font-size:14px} .cap{font-size:10px} table{font-size:11px}</style></head>
<body><main><section class="hero"><h1>Pasta made this afternoon</h1><p>Wine bar and pasta kitchen in Leipzig. Tuesday to Saturday from 18:00.</p></section>
<section><h2>The menu</h2><p class="small">Every afternoon the kitchen rolls the dough by hand, folds the ravioli and lets them rest under linen until the first guests sit down at six.</p>
<p class="cap">Served Tuesday to Saturday</p><table><tr><th>Dish</th><td>Ravioli with butter and sage</td><td>14</td></tr></table></section></main>
<footer><p style="font-size:10px">&copy; 2026 Lume. Imprint and privacy.</p></footer></body></html>`;
const file = path.join(TMP, 'index.html');
fs.writeFileSync(file, page);
let failed = null;
try {
  const r = spawnSync(process.execPath, [path.join(skill, 'scripts', 'consistency.mjs'), file, '--widths', '1440,390', '--page', 'place', '--quick', '--json', '--no-sweep', '--no-slow', '--no-reduced', '--no-hidden', '--no-gl-fallback', '--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--profile', path.join(TMP, 'chrome'), '--out', path.join(TMP, 'out')], { encoding: 'utf8', timeout: 480000, maxBuffer: 1 << 26 });
  assert.ok(r.stdout && r.stdout.trim().startsWith('{'), 'consistency.mjs gave no JSON: ' + String(r.stderr).slice(-400));
  const all = JSON.stringify(JSON.parse(r.stdout));
  const of = (k) => (all.match(new RegExp('\\{[^{}]*"check":"' + k + '"[^{}]*\\}', 'g')) || []).map((s) => JSON.parse(s));
  const rs = of('readable-size');
  assert.equal(rs.length, 1, 'readable-size: ' + JSON.stringify(rs));
  assert.equal(rs[0].sev, 'WARN');
  assert.match(rs[0].msg, /1 line of running text under 16px \(14px\)/);
  assert.match(rs[0].msg, /under 12px \(10, 11px\) at 1440px/);
  assert.ok(!/footer/.test(rs[0].msg), 'the footer legal line is named: ' + rs[0].msg);
  ok('readable-size: ' + rs[0].msg);
  const hs = of('hero-subject');
  assert.ok(hs.length >= 2 && hs.every((f) => f.sev === 'FAIL'), 'hero-subject: ' + JSON.stringify(hs));
  assert.ok(hs.some((f) => /at 1440px/.test(f.msg)) && hs.some((f) => /at 390px/.test(f.msg)), 'hero-subject not at both widths: ' + hs.map((f) => f.msg).join(' | '));
  ok('hero-subject FAILs at 1440 and 390 on a type-only place hero');
  assert.equal(of('ground-mix').length, 0, 'ground-mix on a page without scene grounds');
  ok('no ground-mix without scene grounds');
} catch (e) { failed = e; }
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('readable-size: all passed');

#!/usr/bin/env node
// perf.mjs's scroll smoothness and WebGL-library budget (clean-1 item 5; the owner on round 20: "websites fast and
// smooth, never laggy"). Three small pages, each run through perf.mjs at 1440 with one timing load:
//   calm:   six plain sections: the steady scroll has no frame over 50 ms worth a FAIL, no WebGL library row
//   janky:  a section whose scroll handler blocks 90 ms on every scroll while it is on the screen: FAIL, the section named
//   nolib:  a plan.json that deals no 3D piece, and a script named three.module.min.js: FAIL "WebGL library without a
//           dealt 3D piece"
//   TASTE_SKILL_TMP=<dir> node tests/perf-scroll.mjs     (perf.mjs serves on 127.0.0.1:5551 and up)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PERF = path.join(ROOT, 'skills', 'taste-skill', 'scripts', 'perf.mjs');
const ok = (m) => console.log('ok - ' + m);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmpBase, 'perf-scroll-'));
const css = 'body{margin:0;font:18px/1.5 system-ui;color:#222;background:#f4f1ec} section{min-height:100vh;padding:144px 100px;box-sizing:border-box} h2{font-size:56px;margin:0}';
const sections = (n) => Array.from({ length: n }, (_, i) => `<section id="s${i + 1}"><h2>Section ${i + 1}</h2><p>A short line of text.</p></section>`).join('\n');
const page = (body, head = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Lume</title><style>${css}</style>${head}</head><body><main>${body}</main></body></html>`;
const write = (name, html, plan) => {
  const d = path.join(dir, name);
  fs.mkdirSync(path.join(d, '.taste-skill'), { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), html);
  if (plan) fs.writeFileSync(path.join(d, '.taste-skill', 'plan.json'), JSON.stringify(plan));
  return d;
};
write('calm', page(sections(6)));
// the janky section: while #slow is on the screen, every scroll event blocks the main thread for 90 ms
write('janky', page(sections(2) + '<section id="slow"><h2>Heavy</h2></section>' + sections(3).replace(/id="s(\d)"/g, 'id="t$1"'),
  `<script>addEventListener('scroll', () => { const r = document.getElementById('slow')?.getBoundingClientRect(); if (r && r.top < innerHeight && r.bottom > 0) { const t = performance.now(); while (performance.now() - t < 90) {} } }, { passive: true });</script>`));
const lib = write('nolib', page(sections(3), '<script type="module" src="vendor/three.module.min.js"></script>'), { big: { id: 'photo-bleed', row: '#top' } });
fs.mkdirSync(path.join(lib, 'vendor'), { recursive: true });
fs.writeFileSync(path.join(lib, 'vendor', 'three.module.min.js'), 'export const REVISION = "0";\n');

const run = async (name) => {
  const json = path.join(dir, name + '.json');
  const r = await runCheck([PERF, path.join(dir, name, 'index.html'), '--w', '1440', '--runs', '1', '--port', '5551', '--json', json], dir, 300000);
  assert.ok(fs.existsSync(json), `${name}: perf.mjs wrote no json (${r.status}): ${r.stderr.slice(-400)}`);
  const rows = JSON.parse(fs.readFileSync(json, 'utf8')).results[0].rows;
  return { rows, find: (re) => rows.find((x) => re.test(x.name)), busy: rows[0].verdict === 'WARN' };
};
let failed = null;
try {
  const C = await run('calm');
  const cs = C.find(/^scroll: frames over 50 ms/);
  assert.ok(cs, 'calm: no scroll row: ' + JSON.stringify(C.rows.map((x) => x.name)));
  assert.notEqual(cs.verdict, 'FAIL', 'calm: the plain page FAILs the scroll: ' + JSON.stringify(cs));
  assert.ok(!C.find(/WebGL library/), 'calm: a WebGL library row on a page without one');
  ok(`calm: ${cs.verdict} ${cs.value} (${cs.note})`);

  const J = await run('janky');
  const js = J.find(/^scroll: frames over 50 ms/);
  assert.ok(js, 'janky: no scroll row');
  // a busy host caps the timing verdicts at WARN; the measure and the section it names stay
  assert.equal(js.verdict, J.busy ? 'WARN' : 'FAIL', 'janky: the blocking section does not FAIL the scroll: ' + JSON.stringify(js));
  assert.ok(parseFloat(js.value) > 5, 'janky: under 5% long frames: ' + JSON.stringify(js));
  assert.match(js.note, /most long frames at #slow/, 'janky: the worst section is not named: ' + js.note);
  ok(`janky: ${js.verdict} ${js.value} (${js.note})${J.busy ? ' [busy host: capped at WARN]' : ''}`);

  const N = await run('nolib');
  const nl = N.find(/WebGL library without a dealt 3D piece/);
  assert.ok(nl && nl.verdict === 'FAIL' && /three\.module\.min\.js/.test(nl.note), 'nolib: three.js without a dealt 3D piece does not FAIL: ' + JSON.stringify(N.rows.map((x) => x.name)));
  ok('nolib: FAIL ' + nl.note);
} catch (e) { failed = e; }
finally { fs.rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('perf-scroll: all passed');

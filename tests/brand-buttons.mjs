#!/usr/bin/env node
// brand-buttons (fix-39 gate item 1, widened to dark grounds after r19 Halde): on the kit's brand field (.ground-brand, a data-ground naming the accent, or a
// ground in the accent's hue) the primary inverts to a fill in the field's ink and the secondary to an outline in it.
// consistency.mjs reads that pair as the page's pair: the nav's accent "Install Tracewell" and the hero's white one are
// one action (no same-action), and the screen holds two looks (no button-styles). A real third look on that screen (a
// dark fill beside the pair) still FAILs button-styles (r19 Tracewell gate round 1).
//   TASTE_SKILL_TMP=<dir> node tests/brand-buttons.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
const dir = fs.mkdtempSync(path.join(tmpBase, 'brand-buttons-'));
const ok = (m) => console.log('ok - ' + m);

const page = (field, extra) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tracewell: one slow request</title><style>
  :root{--p-bg:#fff;--p-ink:#000;--p-accent:#d10a6d;--p-accent-ink:#fff}
  body{margin:0;font:18px/1.5 system-ui;color:#000;background:#fff} .wrap{max-width:1200px;margin:0 auto;padding:0 64px}
  header{position:fixed;top:0;left:0;right:0;z-index:5;background:#fff} header .wrap{display:flex;align-items:center;justify-content:space-between;height:72px}
  header nav{display:flex;gap:28px;align-items:center} header nav a{color:#000;text-decoration:none}
  main>section{padding:160px 0 120px;min-height:640px;box-sizing:border-box} h1{font-size:72px;line-height:1.05;margin:0 0 24px;max-width:14ch} h2{font-size:52px;margin:0 0 24px}
  .field{background:var(--p-accent);color:var(--p-accent-ink)}
  .btn{display:inline-flex;align-items:center;height:48px;padding:0 24px;border-radius:24px;font:600 16px/1 system-ui;text-decoration:none;box-sizing:border-box;border:1.5px solid transparent}
  .btn--primary{background:var(--p-accent);color:#fff} .btn--secondary{background:transparent;color:#000;border-color:#000}
  .field .btn--primary{background:var(--p-accent-ink);color:var(--p-accent)} .field .btn--secondary{color:#fff;border-color:#fff}
  .night{background:#0f1012;color:#f4f2ee} .night .btn--primary{background:#f4f2ee;color:#0f1012} .night .btn--secondary{color:#f4f2ee;border-color:#f4f2ee}
  .btn--dark{background:#111;color:#fff} .cta{display:flex;gap:16px;margin-top:32px}
  header .btn{height:40px;font-size:15px}
</style></head><body>
<header><div class="wrap"><a href="#top" style="font-weight:700;color:#000;text-decoration:none">Tracewell</a><nav><a href="#how">How it works</a><a href="#docs">Docs</a><a class="btn btn--primary" href="#install">Install Tracewell</a></nav></div></header>
<main>
<section id="top" ${field}><div class="wrap"><h1>Find the slow span in one request</h1><p>Every request as one line of spans on one clock, on your own servers.</p>
<div class="cta"><a class="btn btn--primary" href="#install">Install Tracewell</a><a class="btn btn--secondary" href="#docs">Read the docs</a>${extra}</div></div></section>
<section id="how"><div class="wrap"><h2>One line installs it</h2><p>Point your services' exporters at it and read the first trace in a minute.</p>
<div class="cta"><a class="btn btn--primary" href="#install">Install Tracewell</a><a class="btn btn--secondary" href="#docs">Read the docs</a></div></div></section>
<section id="docs"><div class="wrap"><h2>Read every span</h2><p>Each span keeps its attributes, its logs and the line of code that opened it.</p></div></section>
</main></body></html>`;
// the kit's class, a data-ground naming the accent, and a field told by its hue alone
fs.writeFileSync(path.join(dir, 'class.html'), page('class="field ground-brand"', ''));
fs.writeFileSync(path.join(dir, 'ground.html'), page('class="field" data-ground="--p-accent"', ''));
fs.writeFileSync(path.join(dir, 'hue.html'), page('class="field"', ''));
// a dark hero (r19 Halde): the primary in the ground's ink, the outline in it, by the kit's class and by its colour alone
fs.writeFileSync(path.join(dir, 'inverse.html'), page('class="night ground-inverse"', ''));
fs.writeFileSync(path.join(dir, 'dark.html'), page('class="night"', ''));
fs.writeFileSync(path.join(dir, 'third.html'), page('class="field ground-brand"', '<a class="btn btn--dark" href="#call">Book a call</a>'));

const OTHERS = ['--no-address', '--no-motion-hooks', '--no-area', '--no-story', '--no-choices', '--no-rules', '--no-study', '--no-phone2'];
const findings = async (name) => {
  const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, name + '.html'), '--quick', '--type', 'software', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(dir, 'profile'), '--out', path.join(dir, name), ...OTHERS], dir, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr).toString().slice(0, 600));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  return rep.widths.flatMap((w) => w.findings).filter((f) => ['button-styles', 'same-action'].includes(f.check) && f.sev === 'FAIL');
};
let failed = null;
try {
  for (const name of ['class', 'ground', 'hue', 'inverse', 'dark']) {
    const f = await findings(name);
    assert.deepEqual(f.map((x) => `${x.check}: ${x.msg}`), [], `${name}: the inverted pair on the brand field is the page's pair`);
    ok(`${name}: the primary and outline in the ground's ink on the ${/inverse|dark/.test(name) ? 'dark hero' : 'magenta field'} read as the page's pair (no button-styles, no same-action)`);
  }
  const t = await findings('third');
  assert.ok(t.some((x) => x.check === 'button-styles' && /Book a call/.test(x.msg)), 'a dark fill beside the inverted pair is a third look: ' + JSON.stringify(t.map((x) => x.msg)));
  assert.ok(!t.some((x) => x.check === 'same-action'), 'the inverted primary is still the same action: ' + JSON.stringify(t.map((x) => x.msg)));
  ok('a real third style on the brand screen still FAILs button-styles ("Book a call")');
} catch (err) { failed = err; }
try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('brand-buttons: all passed');

#!/usr/bin/env node
// screen-ground: the grounds kit's product screen (data-ground="screen", references/grounds.md) is the app set large and
// cut by the box's edge by design. consistency.mjs passes its cut and edge checks over the app inside .gr-screen (cut-text,
// container-edges, spill, off-viewport and the other edge lines) and still tells the same app cut by the screen's edge
// anywhere else on a page. Both ways, through consistency.mjs --quick at 1440 with the visuals and rhythm blocks.
//   TASTE_SKILL_TMP=<dir> node tests/screen-ground.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
const dir = fs.mkdtempSync(path.join(tmpBase, 'screen-ground-'));
for (const f of ['grounds.css', 'grounds.js']) fs.copyFileSync(path.join(SKILL, 'assets', 'grounds', f), path.join(dir, f));
const ok = (m) => console.log('ok - ' + m);

// the app: a trace view at its own desktop width (1500px), rows with long span names that run past any screen
const rows = ['orders.reserve', 'auth.verify_session', 'pricing.total', 'publish orders.reserve', 'SELECT carts', 'INSERT reservations'];
const app = `<div class="app" inert aria-hidden="true" style="width:1500px;background:#15171b;color:#e8e8ea;font:14px/1.4 system-ui;padding:24px">
  <div class="bar" style="display:flex;gap:24px"><span>Traces / POST /checkout / orders.reserve</span><span>1,284 traces</span></div>
  <div data-screen-focus>${rows.map((r, i) => `<div class="row" style="display:grid;grid-template-columns:260px 1fr;gap:16px;padding:8px 0"><b>${r}</b><span style="display:block;height:12px;margin-left:${i * 90}px;width:${420 - i * 30}px;background:#3a7bd5"></span></div>`).join('')}</div>
</div>`;
const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="page-type" content="software"><title>Tracewell: traces for one slow request</title><link rel="stylesheet" href="grounds.css"><style>
  body{margin:0;font:18px/1.5 system-ui;color:#e8e8ea;background:#0f1013} .wrap{max-width:1280px;margin:0 auto;padding:0 80px;box-sizing:content-box}
  main>section{padding:128px 0;position:relative} h1{font-size:64px;line-height:1.05;margin:0 0 24px} h2{font-size:44px;margin:0 0 24px} p{max-width:60ch;margin:0 0 24px}
  .hero{min-height:100vh;box-sizing:border-box} .copy{position:relative;z-index:1;padding:0 80px} a.btn{display:inline-block;padding:14px 22px;background:#e8e8ea;color:#0f1013;border-radius:8px;text-decoration:none}
  .shot{overflow:visible;margin-left:80px}
</style></head><body><header class="nav"><div class="wrap"><a href="#">Tracewell</a></div></header><main>${body}
<section id="end"><div class="wrap"><h2>Start with one service</h2><p>Install the agent on one server and read the first trace in a minute.</p><a class="btn" href="#">Install the agent</a></div></section>
</main><footer><div class="wrap"><a href="#">Privacy</a></div></footer><script src="grounds.js"></script></body></html>`;
const hero = `<section class="hero"><div class="wrap"><h1>Find the one slow span</h1><p>Every request as one line of spans on one clock.</p><a class="btn" href="#">Install the agent</a></div></section>`;
// the kit's markup: the screen behind the copy, cut by the box
// (gate-36 item 6: the cut is read as one picture only when the screen ground is the dealt big piece, data-big)
fs.writeFileSync(path.join(dir, 'screen.html'), page(`<section class="ground hero" data-ground="screen" data-big="screen" data-quiet="top"><div class="copy"><h1>Find the one slow span</h1><p>Every request as one line of spans on one clock.</p><a class="btn" href="#">Install the agent</a></div>
<div class="gr-screen" role="img" aria-label="A trace of one checkout request with its spans on one clock">${app}</div></section>`));
// a .gr-screen class alone on a page's own app, with no screen ground and no big piece (r17 Tracewell): judged
fs.writeFileSync(path.join(dir, 'classonly.html'), page(`<section class="hero"><div class="copy"><h1>Find the one slow span</h1><p>Every request as one line of spans on one clock.</p><a class="btn" href="#">Install the agent</a></div>
<div class="gr-screen" role="img" aria-label="A trace of one checkout request with its spans on one clock">${app}</div></section>`));
// the same app as a plain block in a section of its own: it runs off the screen's right edge, and that is still told
fs.writeFileSync(path.join(dir, 'plain.html'), page(hero + `<section id="trace"><div class="wrap"><h2>One request, every span</h2></div><div class="shot">${app.replace(' inert aria-hidden="true"', '')}</div></section>`));

const CROP = new Set(['cut-text', 'container-edges', 'spill', 'off-viewport', 'row-lines', 'col-edge', 'right-edge', 'off-grid', 'centre-axis', 'overlap-text']);
const OTHERS = ['--no-address', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-rules', '--no-study', '--no-pictures2', '--no-phone2'];
const findings = async (name) => {
  const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, name + '.html'), '--quick', '--type', 'software', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(dir, 'profile'), '--out', path.join(dir, name), ...OTHERS], dir, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr).toString().slice(0, 600));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  return rep.widths.flatMap((w) => w.findings);
};
const ofApp = (f) => CROP.has(f.check) && (rows.some((w) => `${f.text} ${f.msg}`.includes(w.slice(0, 12))) || /gr-screen|div\.app|\.row|Traces \//.test(`${f.sel} ${f.text} ${f.msg}`));
const show = (F) => JSON.stringify(F.filter((f) => CROP.has(f.check)).map((f) => `${f.sev} ${f.check} ${f.sel} "${f.text}" ${f.msg.slice(0, 80)}`), null, 1);
try {
  const S = await findings('screen');
  assert.deepEqual(S.filter(ofApp), [], 'the screen ground\'s app, cut by the box on purpose, is no cut text and no edge fault: ' + show(S));
  ok('the screen ground: no cut-text or edge finding on the app inside .gr-screen');
  const C = await findings('classonly');
  assert(C.some((f) => ofApp(f)), 'a .gr-screen class alone is judged like any part: ' + show(C));
  ok('a .gr-screen class on a page own app, outside a screen ground that is the big piece: judged (' + [...new Set(C.filter(ofApp).map((f) => f.check))].join(', ') + ')');
  const P = await findings('plain');
  assert(P.some((f) => ofApp(f) && f.sev === 'FAIL'), 'the same app run off the screen in a plain section is still told: ' + show(P));
  ok('the same app in a plain section, run off the screen: still FAILs (' + [...new Set(P.filter(ofApp).map((f) => f.check))].join(', ') + ')');
  console.log('screen-ground: all checks passed');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

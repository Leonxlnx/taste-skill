#!/usr/bin/env node
// img-control (#250 part 2): a button, link or field inside a role="img" picture FAILs img-control (consistency.mjs,
// basics): axe's nested-interactive, and in Chrome's tree the picture has no children, so a screen reader never reaches
// the pause button the kit puts in the box. The same box with role="img" on the drawing inside and the button beside
// it passes, and so does a picture whose button is still hidden (the motion parts ship theirs with hidden), inert, or
// visibility:hidden (the diff-review part's held Apply button). Six photos with bare-word alts come first, so the
// img-alt WARNs cannot use up the six findings img-control's FAIL is reported in. Runs
// consistency.mjs on one page at 1440 in headless Chrome; --no-browser skips it (CI has no page run for basics).
//   TASTE_SKILL_TMP=<dir> node tests/img-control.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (process.argv.includes('--no-browser')) { console.log('img-control: skipped (--no-browser)'); process.exit(0); }
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmpBase, 'img-control-'));
const box = (id, inner) => `<div class="frame" id="${id}"${inner}</div>`;
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Loops: a picture and its pause button</title>
<style>body{font:16px/1.5 system-ui;margin:0;padding:24px} .frame{position:relative;width:320px;height:180px;background:#ddd;margin:24px 0} .loop-pause{position:absolute;right:12px;bottom:12px;width:32px;height:32px}</style></head>
<body><main><h1>Loops</h1>
${[1, 2, 3, 4, 5, 6].map((n) => `<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'/%3E" width="40" height="40" alt="photo${n}">`).join('')}
${box('bad', ` role="img" aria-label="A loop of the editor"><button class="loop-pause" type="button" aria-label="Pause animation">II</button>`)}
${box('good', `><div role="img" aria-label="A loop of the editor" style="height:100%"></div><button class="loop-pause" type="button" aria-label="Pause animation">II</button>`)}
${box('quiet', ` role="img" aria-label="A still of the editor"><button class="loop-pause" type="button" aria-label="Pause playback" hidden>II</button>`)}
${box('inert', ` role="img" aria-label="A mock of the editor"><div inert><button type="button">Apply</button></div>`)}
${box('held', ` role="img" aria-label="A mock of the review"><button type="button" style="visibility:hidden">Apply</button>`)}
</main></body></html>`);
try {
  const off = ['visuals', 'address', 'rhythm', 'sweep', 'slow', 'reduced', 'hidden', 'gl-fallback', 'motion-hooks'].map((b) => '--no-' + b);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'skills', 'taste-skill', 'scripts', 'consistency.mjs'), path.join(dir, 'index.html'),
    '--widths', '1440', '--quick', '--json', '--profile', path.join(dir, 'chrome'), '--out', path.join(dir, 'out'), ...off], { encoding: 'utf8', timeout: 600000, maxBuffer: 64 << 20 });
  assert(r.stdout, 'consistency.mjs printed a report: ' + (r.stderr || '').slice(-400));
  const all = [];
  const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o.check && o.sev) all.push(o); Object.values(o).forEach(walk); } };
  walk(JSON.parse(r.stdout));
  const found = all.filter((f) => f.check === 'img-control');
  assert(found.length === 1 && found[0].sev === 'FAIL' && /#bad/.test(found[0].sel) && /"Pause animation"/.test(found[0].msg),
    'only the pause button inside the role="img" box FAILs img-control: ' + JSON.stringify(found));
  console.log('ok - ' + found[0].sel + ': ' + found[0].msg);
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
console.log('img-control: all passed');

#!/usr/bin/env node
// copy-fact knows device platforms by name (#257 item 3, #260 item 2): a software page whose first screen says
// "Runs on iPhone." or "Runs on Mac." holds a platform fact and does not FAIL copy-fact, while bare "Mac" stays limited
// to tech pages so a place page like "Mac's Coffee" is still asked for a hard fact. One headless Chrome at a time,
// three runs at 1440, about two and a half minutes.
//   node tests/copy-fact-platforms.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'copy-fact-platforms-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(tmp, 'profile');
const page = (title, h1, lead) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
  *{box-sizing:border-box}body{margin:0;font:18px/1.6 system-ui,sans-serif;color:#1d1d1b;background:#f6f4ef}
  .wrap{max-width:1120px;margin:0 auto;padding:0 40px}section{padding:96px 0;min-height:640px}
  h1{font-size:64px;line-height:1.02;margin:0 0 24px;max-width:14ch}p{font-size:22px;max-width:62ch;margin:0}
</style></head>
<body><main><section class="hero"><div class="wrap"><h1>${h1}</h1><p>${lead}</p></div></section></main></body></html>
`;
const FLAGS = ['--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--no-reduced', '--no-hidden', '--no-slow', '--no-gl-fallback', '--no-rules', '--no-motion', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-visuals', '--no-address', '--no-rhythm', '--no-rhythm-expand', '--no-motion-hooks'];
let failed = 0;
async function check(name, html, kind, expectFail) {
  const file = path.join(tmp, name + '.html');
  fs.writeFileSync(file, html);
  const r = await runCheck([path.join(root, 'skills', 'taste-skill', 'scripts', 'consistency.mjs'), file, '--page', kind, ...FLAGS, '--profile', profile, '--out', path.join(tmp, 'out-' + name)], tmp, 360000);
  let rep = null; try { rep = JSON.parse(r.stdout); } catch { /* below */ }
  if (!rep) { failed++; console.error(`not ok - ${name}: no report (${(r.stderr || String(r.error)).trim().split('\n').pop()})`); return; }
  const hits = rep.widths.flatMap((w) => w.findings).filter((f) => f.check === 'copy-fact');
  const ok = expectFail ? hits.length > 0 && hits.every((f) => f.sev === 'FAIL') : hits.length === 0;
  if (ok) console.log(`ok - ${name}: ${expectFail ? 'copy-fact still FAILs' : 'the platform counts as the hard fact, no copy-fact finding'}`);
  else { failed++; console.error(`not ok - ${name}: ${hits.map((f) => `${f.sev} ${f.sel}: ${f.msg}`).join(' | ') || 'no copy-fact finding'}`); }
}
try {
  await check('iphone', page('Fieldnote: notes for iPhone', 'Your notes, kept on iPhone', 'Fieldnote keeps every list on iPhone and syncs when you open the app.'), 'software', false);
  await check('mac', page('Fieldnote: notes on your desktop', 'Runs on Mac.', 'Fieldnote keeps every list on Mac and syncs when you open the app.'), 'software', false);
  await check('mac-place', page("Mac's Coffee: coffee roasted each morning", "Mac's Coffee", 'Coffee roasted each morning in the back room and poured by the cup.'), 'service', true);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
}
if (failed) { console.error(`${failed} case(s) failed`); process.exit(1); }
console.log('copy-fact reads device platforms by name and keeps bare Mac to tech pages');

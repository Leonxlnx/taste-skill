#!/usr/bin/env node
// A footer.closing holds the closing call (#257 item 2, #260 item 1): the last section of main is then judged like any
// other section, never as the close. A price list that ends main before a footer.closing is a lone text-only section
// (WARN, "the section is only text"); the same price list with no footer.closing is the closing call (FAIL). One
// headless Chrome at a time, two runs at 1440, about two minutes.
//   node tests/closing-footer-text-only.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'closing-footer-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(tmp, 'profile');
const page = (footer) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Harbour Rooms: rooms by the harbour</title>
<meta name="description" content="Six quiet rooms above the quay in Harbour Rooms, booked directly with the people who keep them.">
<style>
  *{box-sizing:border-box}body{margin:0;font:18px/1.6 system-ui,sans-serif;color:#1d1d1b;background:#f6f4ef}
  .wrap{max-width:1120px;margin:0 auto;padding:0 40px}section{padding:96px 0;min-height:640px}
  h1{font-size:64px;line-height:1.02;margin:0 0 24px;max-width:14ch}h2{font-size:40px;line-height:1.08;margin:0 0 24px}
  p{max-width:62ch;margin:0 0 16px}.hero p{font-size:22px}.pic{display:block;width:100%;max-width:720px;height:auto;margin-top:32px}
  .rate{display:flex;justify-content:space-between;gap:24px;border-top:1px solid #d9d5cc;padding:18px 0}.rate b{font-weight:600}
  footer.closing{padding:96px 0 120px;background:#1d1d1b;color:#f6f4ef}footer.closing .closing__cta{max-width:1120px;margin:0 auto;padding:0 40px}
  footer.closing h2{font-size:48px;margin:0 0 16px}footer.closing p{font-size:20px}
  .btn{display:inline-block;margin-top:16px;padding:16px 26px;background:#f6f4ef;color:#1d1d1b;font-weight:600;text-decoration:none;min-height:56px}
</style></head>
<body><main>
  <section class="hero"><div class="wrap"><h1>Rooms above the quay</h1>
    <p>Six quiet rooms in Harbour Rooms, a two-minute walk from the ferry and a flat white at the corner.</p>
    <svg class="pic" viewBox="0 0 720 300" role="img" aria-label="The harbour and its two piers"><rect width="720" height="300" fill="#d9e4e8"/><rect y="190" width="720" height="110" fill="#7aa3b5"/><rect x="70" y="120" width="180" height="90" fill="#b45a3c"/><rect x="290" y="150" width="130" height="60" fill="#e8d9bd"/><path d="M420 220H660" stroke="#f6f4ef" stroke-width="6"/></svg>
  </div></section>
  <section><div class="wrap"><h2>What the rooms keep</h2>
    <p>Each room faces the water and keeps its own kettle, a desk by the window and a bathroom with a walk-in shower. Linen is washed on site and the radiators work in winter.</p>
    <p>Breakfast is served in the ground-floor kitchen from seven, and the key stays in your pocket for the rest of the day.</p>
  </div></section>
  <section id="prices" class="pricing"><div class="wrap"><h2>Rooms and rates</h2>
    <p>Rates include breakfast and the ferry landing is two minutes away on foot.</p>
    <div class="rate"><b>Harbour double</b><span>From 148 a night</span></div>
    <div class="rate"><b>Quay twin</b><span>From 162 a night</span></div>
    <div class="rate"><b>Loft room</b><span>From 184 a night</span></div>
  </div></section>
</main>${footer}</body></html>
`;
const footer = `<footer class="closing" data-family="closing-action"><div class="closing__cta">
  <h2>Stay above the harbour</h2><p>Book directly with the people who keep the rooms.</p><a class="btn" href="#book">Book a room</a>
</div></footer>`;
const FLAGS = ['--quick', '--widths', '1440', '--page', 'service', '--json', '--no-sweep', '--no-narrow', '--no-reduced', '--no-hidden', '--no-slow', '--no-gl-fallback', '--no-rules', '--no-motion', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-visuals', '--no-address', '--no-rhythm', '--no-rhythm-expand', '--no-motion-hooks'];
let failed = 0;
async function check(name, html, want) {
  const file = path.join(tmp, name + '.html');
  fs.writeFileSync(file, html);
  const r = await runCheck([path.join(root, 'skills', 'taste-skill', 'scripts', 'consistency.mjs'), file, ...FLAGS, '--profile', profile, '--out', path.join(tmp, 'out-' + name)], tmp, 360000);
  let rep = null; try { rep = JSON.parse(r.stdout); } catch { /* below */ }
  if (!rep) { failed++; console.error(`not ok - ${name}: no report (${(r.stderr || String(r.error)).trim().split('\n').pop()})`); return; }
  const hit = rep.widths.flatMap((w) => w.findings).find((f) => f.check === 'text-only' && /#prices/.test(f.sel || ''));
  if (!hit) { failed++; console.error(`not ok - ${name}: no text-only finding on section#prices`); return; }
  const ok = hit.sev === want.sev && want.msg.test(hit.msg);
  if (ok) console.log(`ok - ${name}: text-only ${hit.sev} "${hit.msg.slice(0, 80)}"`);
  else { failed++; console.error(`not ok - ${name}: text-only ${hit.sev} "${hit.msg}", expected ${want.sev} matching ${want.msg}`); }
}
try {
  await check('with-footer-closing', page(footer), { sev: 'WARN', msg: /^the section is only text:/ });
  await check('without-footer-closing', page(''), { sev: 'FAIL', msg: /^the closing section is only text:/ });
} finally {
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
}
if (failed) { console.error(`${failed} case(s) failed`); process.exit(1); }
console.log('footer.closing holds the close and the last section of main is judged like any other');

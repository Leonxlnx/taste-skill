#!/usr/bin/env node
// A privacy policy, terms or an imprint is text by its nature (#223, point 8c): consistency.mjs holds no such page to
// the picture count (no-visual, text-only), while the same text sections on a feature page are still told. One
// headless Chrome at a time, two runs at 1440, about two minutes.
//   node tests/utility-pages.mjs        (TASTE_SKILL_CHROME_PROFILE sets the Chrome profile folder)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'utility-pages-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(tmp, 'profile');
const para = 'We keep the name, email address and booking dates you send us for as long as the booking needs them, and we delete them within thirty days after your stay unless the law asks us to keep an invoice for longer.';
const section = (id, h2) => `<section id="${id}" class="section"><div class="wrap"><h2>${h2}</h2><p>${para}</p><p>${para}</p><p>${para}</p></div></section>`;
const page = (title, h1, lang = 'en') => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<style>body{margin:0;font:18px/1.6 system-ui,sans-serif;color:#1d1d1b;background:#f6f4ef}.section{padding:96px 0;min-height:520px}.wrap{max-width:720px;margin:0 auto;padding:0 24px}h1{font-size:56px;margin:0}</style></head>
<body><main><section class="section hero"><div class="wrap"><h1>${h1}</h1><p>${para}</p></div></section>
${section('collect', 'What we collect')}${section('keep', 'How long we keep it')}${section('rights', 'Your rights')}</main></body></html>`;
const files = {
  'privacy.html': page('Privacy policy: Harbour Rooms', 'Privacy policy'),
  'impressum.html': page('Impressum: Harbour Rooms', 'Impressum', 'de'),
  'features.html': page('Harbour Rooms: rooms by the harbour', 'Rooms by the harbour'),
};
let failed = 0;
for (const [name, html] of Object.entries(files)) {
  const file = path.join(tmp, name);
  fs.writeFileSync(file, html);
  const r = await runCheck([path.join(root, 'skills', 'taste-skill', 'scripts', 'consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', profile, '--out', path.join(tmp, 'out-' + name)], tmp, 300000);
  let rep = null; try { rep = JSON.parse(r.stdout); } catch { /* below */ }
  if (!rep) { failed++; console.error(`not ok - ${name}: no report (${(r.stderr || String(r.error)).trim().split('\n').pop()})`); continue; }
  const hits = rep.widths.flatMap((w) => w.findings).filter((f) => ['no-visual', 'text-only'].includes(f.check) && f.sev === 'FAIL');
  const utility = name !== 'features.html';
  const ok = utility ? !hits.length : hits.length > 0;
  if (ok) console.log(`ok - ${name}: ${utility ? 'not held to the picture count' : `still told (${hits.length} FAIL)`}`);
  else { failed++; console.error(`not ok - ${name}: ${utility ? hits.map((f) => f.check + ' ' + f.sel).join('; ') : 'no no-visual or text-only FAIL on a feature page of text'}`); }
}
fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
if (failed) { console.error(`${failed} page(s) failed`); process.exit(1); }
console.log('utility pages are text by their nature');

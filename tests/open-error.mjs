#!/usr/bin/env node
// A page Chrome cannot open (no server on that port) is one clear line and exit 2 from both checkers (#223, point 2):
// assets/layout/check.mjs says "could not open <url>: net::..." instead of measuring Chrome's error page and ending in
// a raw stack, and consistency.mjs names the reason instead of "run it again on a quieter machine", and still writes
// its report. One headless Chrome at a time, about half a minute.
//   node tests/open-error.mjs        (TASTE_SKILL_CHROME_PROFILE sets the Chrome profile folder)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { serveFolder } from '../skills/taste-skill/scripts/lib/serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'open-error-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(tmp, 'profile');
// a port nothing listens on: taken from the system, then let go
// (the skill's own server, scripts/lib/serve.mjs, on any free port; closed before the checkers run)
const port = await (async () => { const s = await serveFolder(tmp, { from: 0 }); await s.close(); return s.port; })();
const url = `http://127.0.0.1:${port}/`;
let failed = 0;
const check = (ok, msg, extra) => { if (ok) console.log('ok - ' + msg); else { failed++; console.error('not ok - ' + msg + (extra ? '\n    ' + String(extra).trim().split('\n').slice(-6).join('\n    ') : '')); } };
const stack = (text) => /^\s+at .+:\d+:\d+\)?$/m.test(text);

{
  const r = await runCheck([path.join(skill, 'assets', 'layout', 'check.mjs'), '--url', url, '--sizes', '390x844', '--profile', profile, '--no-stress', '--no-finish', '--json'], tmp, 240000);
  const out = r.stdout + r.stderr;
  check(r.status === 2 && /could not open http:\/\/127\.0\.0\.1:\d+\/: net::ERR_CONNECTION_REFUSED/.test(r.stderr) && !stack(out), `check.mjs: exit 2 and one "could not open" line (exit ${r.status})`, out);
}
{
  const out = path.join(tmp, 'consistency');
  const r = await runCheck([path.join(skill, 'scripts', 'consistency.mjs'), url, '--quick', '--widths', '390', '--no-sweep', '--profile', profile, '--out', out], tmp, 300000);
  const text = r.stdout + r.stderr;
  check(r.status === 2 && /NOT CHECKED at 390px: the browser could not open the page \(net::ERR_CONNECTION_REFUSED\); check the address/.test(r.stdout) && !/quieter machine/.test(r.stdout) && !stack(text), `consistency.mjs: exit 2 and the reason, not a busy machine (exit ${r.status})`, text);
  let rep = null; try { rep = JSON.parse(fs.readFileSync(path.join(out, 'report.json'), 'utf8')); } catch { /* below */ }
  check(rep && (rep.notCheckedAt || []).includes(390), '  and its report.json says 390 was not checked');
}
fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1); }
console.log('a page that cannot be opened is said so');

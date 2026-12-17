#!/usr/bin/env node
// ghost-footer (fix-39 item 6): the dealt footer part footer-ghost-name sets the brand's word across the content width
// at a few percent over the ground, aria-hidden, its feet cropped by the footer's edge. consistency.mjs reads that word
// as the band's content (no section-height FAIL) and as type, not an empty picture (no empty-visual); the same footer
// with an empty band where the word was still FAILs section-height (r19 Tracewell waived both).
//   TASTE_SKILL_TMP=<dir> node tests/ghost-footer.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
const dir = fs.mkdtempSync(path.join(tmpBase, 'ghost-footer-'));
const ok = (m) => console.log('ok - ' + m);

// an outlined word (the type tool draws the name as paths): four blocky letters
const word = `<svg viewBox="0 0 1600 300" preserveAspectRatio="xMinYMin meet" style="display:block;width:100%;height:auto">${[0, 1, 2, 3].map((i) => `<path d="M${i * 400 + 20} 20h320v80h-120v260h-80v-260h-120z" fill="#121212"/>`).join('')}</svg>`;
const page = (inner) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tracewell: one slow request</title><style>
  body{margin:0;font:18px/1.5 system-ui;color:#e8e8ea;background:#000} .wrap{max-width:1200px;margin:0 auto;padding:0 64px}
  main>section{padding:120px 0} h1{font-size:72px;margin:0 0 24px} h2{font-size:48px;margin:0 0 24px} a{color:#e8e8ea}
  footer{padding-top:112px;overflow:clip;background:#000} .gn__say{font-size:28px;max-width:20ch;margin:0} .gn__legal{margin-top:104px;font-size:14px;color:#9a9a9a}
  .gn__word{margin-top:48px;display:block;margin-bottom:-6%}
</style></head><body><main>
<section><div class="wrap"><h1>Find the slow span</h1><p>Every request as one line of spans on one clock, on your own servers.</p><a href="#">Install Tracewell</a></div></section>
<section><div class="wrap"><h2>One line installs it</h2><p>Point your services' OpenTelemetry exporters at it and read the first trace in a minute.</p></div></section>
</main><footer data-part="footer-ghost-name" aria-label="Footer"><div class="wrap gn"><p class="gn__say">Open-source request tracing for your own servers.</p>
<p class="gn__legal">© 2026 Tracewell</p>${inner}</div></footer></body></html>`;
fs.writeFileSync(path.join(dir, 'ghost.html'), page(`<div class="gn__word" aria-hidden="true">${word}</div>`));
fs.writeFileSync(path.join(dir, 'empty.html'), page(`<div class="gn__word" aria-hidden="true" style="height:300px"></div>`));

const OTHERS = ['--no-address', '--no-motion-hooks', '--no-area', '--no-story', '--no-choices', '--no-rules', '--no-study', '--no-phone2'];
const findings = async (name) => {
  const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(dir, name + '.html'), '--quick', '--type', 'software', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(dir, 'profile'), '--out', path.join(dir, name), ...OTHERS], dir, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr).toString().slice(0, 600));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  return rep.widths.flatMap((w) => w.findings).filter((f) => /footer|gn__/.test(f.sel || '') && ['section-height', 'empty-visual'].includes(f.check));
};
let failed = null;
try {
  const g = await findings('ghost'), e = await findings('empty');
  assert.deepEqual(g.map((f) => `${f.sev} ${f.check}`), [], 'the ghost word is the footer band\'s content and type, not an empty picture: ' + JSON.stringify(g.map((f) => f.msg)));
  assert.ok(e.some((f) => f.check === 'section-height' && f.sev === 'FAIL'), 'the same footer with an empty band where the word was still FAILs section-height: ' + JSON.stringify(e.map((f) => `${f.sev} ${f.check} ${f.msg.slice(0, 80)}`)));
  ok('footer-ghost-name: the outlined word is content (no section-height) and type (no empty-visual); an empty band still FAILs');
} catch (err) { failed = err; }
try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('ghost-footer: all passed');

#!/usr/bin/env node
// copy-lint.mjs reads a .md or .txt draft as copy, but inline code in it is a note, as <code> on a page is (PR #240):
// a template token in backticks passes, the same token outside them still FAILs copy-residue, and an escaped
// backtick (\`) is a literal one, so the words between two of them stay copy. No browser.
//   node tests/copy-lint-inline.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LINT = path.join(ROOT, 'skills', 'taste-skill', 'scripts', 'copy-lint.mjs');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'copy-lint-inline-'));
const page = (body) => `<!doctype html><html lang="en"><head><title>Translation notes</title></head><body><main><section><h1>Translation notes</h1>${body}</section></main></body></html>\n`;
const LINE = 'match the source file in every unit of the translation.';
// [name, file, text, copy-residue FAILs expected]
const cases = [
  ['a token in inline code', 'code.md', `Placeholders such as \`{{name}}\` ${LINE}\n`, 0],
  ['the token outside code', 'bare.md', `Placeholders such as {{name}} ${LINE}\n`, 1],
  ['the token in a fenced block', 'fence.md', `Placeholders ${LINE}\n\n\`\`\`\n{{name}}\n\`\`\`\n`, 0],
  ['a heading that is only inline code', 'heading.md', `## \`{{name}}\`\n\nPlaceholders ${LINE}\n`, 0],
  ['a page with <code>', 'code.html', page(`<p>Placeholders such as <code>{{name}}</code> ${LINE}</p>`), 0],
  ['the token in double backticks', 'double.txt', `Placeholders such as \`\`{{name}}\`\` ${LINE}\n`, 0],
  ['the token between escaped backticks', 'escaped.md', `Placeholders such as \\\`{{name}}\\\` ${LINE}\n`, 1],
];
let failed = 0;
for (const [name, file, text, want] of cases) {
  const f = path.join(TMP, file);
  fs.writeFileSync(f, text);
  const r = spawnSync(process.execPath, [LINT, f, '--json'], { encoding: 'utf8' });
  let got = null;
  try { got = JSON.parse(r.stdout).files[0].findings.filter((x) => x.id === 'copy-residue' && x.sev === 'FAIL').reduce((n, x) => n + (x.count || 1), 0); } catch { /* no report */ }
  if (got === want) console.log(`ok - ${name}: ${want} copy-residue FAIL`);
  else { failed++; console.error(`not ok - ${name}: ${got === null ? 'no report: ' + (r.stderr || '').trim().split('\n').pop() : got + ' copy-residue FAIL'}, expected ${want}`); }
}
fs.rmSync(TMP, { recursive: true, force: true });
if (failed) { console.error(`${failed} case(s) failed`); process.exit(1); }
console.log('copy-lint inline code checks passed');

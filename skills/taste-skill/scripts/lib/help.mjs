// --help (or -h) on any script of the skill: print its usage, the comment at its top, and exit 0 before it reads,
// writes, serves or launches anything. Every script imports this module first, so its check never runs on --help
// (r9: --help ran a check, and two indexers rewrote their files). The script is the one node was started with.
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  const file = process.argv[1] || '';
  let src = '';
  try { src = fs.readFileSync(file, 'utf8'); } catch { /* unreadable: the plain line below */ }
  console.log(usage(src, path.basename(file)));
  process.exit(0);
}

// the comment at the top of a script, without its comment marks; a module with none says what it is
export function usage(src, name) {
  const text = String(src || '').replace(/^﻿/, '').replace(/^#!.*\r?\n/, '');
  const block = text.match(/^\s*\/\*([\s\S]*?)\*\//);
  let out = '';
  if (block) out = block[1].split(/\r?\n/).map((l) => l.replace(/^\s?\*\s?/, '')).join('\n');
  else {
    const lines = [];
    for (const l of text.split(/\r?\n/)) { if (/^\s*\/\//.test(l)) lines.push(l.replace(/^\s*\/\/ ?/, '')); else if (lines.length || l.trim()) break; }
    out = lines.join('\n');
  }
  out = out.replace(/^\s*\n+/, '').replace(/\s+$/, '');
  if (out) return out;
  const exports = [...text.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([\w$]+)/gm)].map((m) => m[1]);
  return `${name}: a module the skill's other scripts import; it has no command line of its own.${exports.length ? ' It exports ' + exports.join(', ') + '.' : ''}`;
}

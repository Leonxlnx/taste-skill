// taste-skill lib/watchdog.mjs - started by gate.mjs beside each check it runs (node lib/watchdog.mjs <pid>@<started>
// <profile folders...>; started: when the gate started it, ms, so a PID given out again is never taken for it). It holds a pipe from the gate; when the gate says "ok" it exits. When the gate dies without saying it (a
// host killed the hook), it stops that check's process tree by its PID (Windows does not take a killed process's
// children with it) and removes the check's own Chrome profile folders.
import fs from 'node:fs';
import { killTree } from './proc.mjs';

const [who, ...dirs] = process.argv.slice(2);
const [pid, born] = String(who || '').split('@');
let ok = false;
const fin = () => {
  if (ok) process.exit(0);
  if (/^\d+$/.test(pid || '')) killTree(Number(pid), { group: process.platform !== 'win32', born: Number(born) || 0 });
  setTimeout(() => {
    for (const d of dirs) { try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* held */ } }
    process.exit(0);
  }, 1500);
};
process.stdin.on('data', (d) => { if (String(d).includes('ok')) ok = true; });
process.stdin.on('end', fin);
process.stdin.on('error', fin);
process.stdin.resume();

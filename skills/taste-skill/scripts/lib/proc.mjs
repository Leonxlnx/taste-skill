// taste-skill lib/proc.mjs - every child process the skill starts goes through this file (SECURITY.md lists them).
//
//   runNode / startNode   node (the running node, process.execPath) on one of this skill's own scripts, from this skill's
//                         own folder: the gate runs its checkers and linters, start.mjs plan runs layout/deal.mjs,
//                         moments.mjs and effects.mjs, assets/backgrounds/check.mjs runs start.mjs. A path outside
//                         the skill's folder is refused, so a project file can never name code for the skill to run.
//   startBrowser          a headless Chrome, Edge or Chromium (lib/browser.mjs finds it and passes its flags)
//   killTree              stops a process tree the skill started itself, by its PID: on Windows one process snapshot
//                         (processTable, one fixed PowerShell line), the tree walked with creation times (treeOf), then
//                         taskkill /F on each of those PIDs, never /T; a signal elsewhere
//   ffmpeg / hasFfmpeg    ffmpeg from the PATH, only when it is there (photos.mjs: a photograph as WebP, the phone crop)
//
// No command line is built from a page's or a file's text: each function starts one fixed program with an argument
// list (the snapshot's PowerShell line is a constant of this file).
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const real = (p) => { try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } };
export const SKILL = real(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const under = (f, dir) => { const r = path.relative(dir, f); return !!r && r !== '..' && !r.startsWith('..' + path.sep) && !path.isAbsolute(r); };
// only the skill's own scripts are run with node: a path from anywhere else is refused
function ownScript(script) {
  const f = real(script);
  if (!under(f, SKILL) || !/\.(mjs|cjs|js)$/.test(f)) throw new Error(`proc: not one of the skill's own scripts: ${script}`);
  return f;
}

// node <script> <args>: waits for it (spawnSync's options: cwd, input, timeout, encoding, env, maxBuffer, stdio)
export function runNode(script, args = [], options = {}) {
  return spawnSync(process.execPath, [ownScript(script), ...args], { windowsHide: true, ...options });
}
// node <script> <args>, running beside the caller (spawn's options)
export function startNode(script, args = [], options = {}) {
  return spawn(process.execPath, [ownScript(script), ...args], { windowsHide: true, ...options });
}
// the browser: its path comes from lib/browser.mjs findBrowser (CHROME_PATH or the usual install places)
export function startBrowser(exe, args, options = {}) {
  return spawn(exe, args, { windowsHide: true, ...options });
}
// the process table on Windows, one snapshot: pid -> { ppid, created (ms since 1970, 0 when the system gives none) }, or
// null when it cannot be read. One fixed PowerShell line (Win32_Process), nothing from a page or a file in it.
const SNAPSHOT = 'Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,CreationDate | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) $(if ($_.CreationDate) { $_.CreationDate.ToFileTimeUtc() } else { 0 })" }';
export function processTable() {
  if (process.platform !== 'win32') return null;
  const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', SNAPSHOT], { encoding: 'utf8', windowsHide: true, timeout: 15000, maxBuffer: 1 << 24 });
  if (r.error || r.status !== 0 || !r.stdout) return null;
  const table = new Map();
  for (const l of r.stdout.split(/\r?\n/)) {
    const m = /^\s*(\d+)\s+(\d+)\s+(\d+)\s*$/.exec(l);
    if (m) table.set(Number(m[1]), { ppid: Number(m[2]), created: m[3] === '0' ? 0 : Number(BigInt(m[3]) / 10000n - 11644473600000n) });
  }
  return table.size ? table : null;
}
// the processes of root's tree, deepest first ([{ pid, depth }], root last at depth 0), walked in one snapshot. Windows
// keeps a dead parent's PID in its children's ParentProcessId and gives that PID out again, so a "child" is taken only
// when it was created at or after its parent: an older process that names our PID as its parent is someone else's
// orphan. born: when the caller started root (ms, taken right after the spawn); a root created later than that is
// another process that got the PID, and nothing is taken. A root not in the table has gone: nothing is taken either.
export function treeOf(root, table, born = 0) {
  const me = table.get(root);
  if (!me || !me.created || (born && me.created > born + 2000)) return [];
  const kids = new Map();
  for (const [p, x] of table) { if (p === x.ppid) continue; if (!kids.has(x.ppid)) kids.set(x.ppid, []); kids.get(x.ppid).push(p); }
  const out = [{ pid: root, depth: 0 }], seen = new Set([root]);
  for (let i = 0; i < out.length; i++) {
    const { pid, depth } = out[i], at = table.get(pid).created;
    for (const k of kids.get(pid) || []) {
      const c = table.get(k).created;
      if (seen.has(k) || !c || c < at) continue;
      seen.add(k); out.push({ pid: k, depth: depth + 1 });
    }
  }
  return out.sort((a, b) => b.depth - a.depth);
}
// a process the skill started, with everything it started in turn (Chrome's helpers); a no-op for one that has exited.
// Windows: the verified walk above (one snapshot), then taskkill /F on those PIDs alone, deepest first, never /T (its tree
// follows the same ParentProcessId links and would take another session's orphan whose dead parent had our PID); when
// the snapshot cannot be read, root alone, and only when the caller holds it (no born given). 15 s for the snapshot and
// 15 s for the kills. Elsewhere a signal: group, the process leads its own group (spawned detached), so the whole group
// is signalled. table: a snapshot to use instead of a fresh one (tests/gate-hang.mjs)
export function killTree(pid, { group = false, born = 0, table: given = null } = {}) {
  if (!pid) return;
  if (process.platform === 'win32') {
    const table = given || processTable();
    const list = table ? treeOf(pid, table, born) : born ? [] : [{ pid, depth: 0 }];
    const t0 = Date.now();
    for (const depth of [...new Set(list.map((x) => x.depth))]) {
      const left = 15000 - (Date.now() - t0);
      if (left < 500) break;
      const pids = list.filter((x) => x.depth === depth).flatMap((x) => ['/PID', String(x.pid)]);
      spawnSync('taskkill', ['/F', ...pids], { stdio: 'ignore', windowsHide: true, timeout: left });
    }
    return;
  }
  try { process.kill(group ? -pid : pid, 'SIGKILL'); } catch { try { process.kill(pid, 'SIGKILL'); } catch { /* gone */ } }
}
let ff = null;
export function hasFfmpeg() {
  if (ff === null) { try { ff = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore', windowsHide: true }).status === 0; } catch { ff = false; } }
  return ff;
}
export function ffmpeg(args, options = {}) {
  return spawnSync('ffmpeg', args, { windowsHide: true, ...options });
}

// taste-skill lib/proc.mjs - every child process the skill starts goes through this file (SECURITY.md lists them).
//
//   runNode / startNode   node (the running node, process.execPath) on one of this skill's own scripts, from this skill's
//                         own folder: the gate runs its checkers and linters, start.mjs plan runs layout/deal.mjs,
//                         moments.mjs and effects.mjs, assets/backgrounds/check.mjs runs start.mjs. A path outside
//                         the skill's folder is refused, so a project file can never name code for the skill to run.
//   startBrowser          a headless Chrome, Edge or Chromium (lib/browser.mjs finds it and passes its flags)
//   killTree              stops a process tree the skill started itself, by its PID: taskkill on Windows, a signal elsewhere
//   ffmpeg / hasFfmpeg    ffmpeg from the PATH, only when it is there (photos.mjs: a photograph as WebP, the phone crop)
//
// Nothing here runs a shell, and no command line is built from a page's or a file's text: each function starts one fixed
// program with an argument list.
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
// a process the skill started, with everything it started in turn (Chrome's helpers); a no-op for one that has exited.
// group: the process leads its own group (spawned detached on POSIX), so the whole group is signalled
export function killTree(pid, { group = false } = {}) {
  if (!pid) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 15000 });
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

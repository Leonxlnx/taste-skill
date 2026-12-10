// Limit a checker and stop only the process tree it starts.
//
//   await runCheck(args, cwd, limit, { env, input, stdio })   node <args>; past limit ms its whole tree is stopped (the
//                                                              skill's lib/proc.mjs killTree: on Windows a verified walk
//                                                              of one snapshot and taskkill /F each PID, never /T; its
//                                                              process group elsewhere)
//   runCheckSync(args, cwd, limit, { env, input, stdio, encoding, maxBuffer })
//                                                              the same for a synchronous test: spawnSync of run-tree.mjs,
//                                                              which runs runCheck and passes the output and status on
// Both answer { status, signal, stdout, stderr, timedOut, error }. error says what went wrong in words: the limit ("stopped
// after 480 s with its process tree"), or an exit no checker gives on its own (a code past 2, or a signal: the check was
// stopped from outside, as a lane's own timeout does), so a test names its case and the cause, never an empty reason.
// spawnSync's own timeout ends node alone on Windows, leaving its Chrome running; and after the child is gone 'close'
// waits for every handle to its pipes, so when it has not come 15 s after the kill the streams are let go.
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { killTree as killVerified } from '../skills/taste-skill/scripts/lib/proc.mjs';

const RUNNER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'run-tree.mjs');
const secs = (ms) => `${Math.round(ms / 1000)} s`;

// the whole tree of a process this test started, by its PID: never by name, never one it did not start. born: when it
// was started (ms); its tree is walked with creation times (lib/proc.mjs), so another session's orphan whose dead
// parent had the same PID is left alone
export function killTree(pid, born = 0) {
  killVerified(pid, { group: process.platform !== 'win32', born });
}

// what an exit says when the checker did not say it: a code past 2 or a signal is an end from outside
const exitWords = (status, signal, script) => {
  if (signal) return `${script} was stopped by ${signal} from outside`;
  if (status === 143 || status === 137 || status === 130) return `${script} was stopped from outside (exit ${status}: a lane timeout or a kill)`;
  if (status !== null && status > 2) return `${script} ended with exit ${status} and said nothing`;
  return null;
};

export function runCheck(args, cwd, limit, { env, input, stdio = 'pipe' } = {}) {
  return new Promise(resolve => {
    const script = path.basename(String(args[0] || 'node'));
    const child = spawn(process.execPath, args, {
      cwd, env, windowsHide: true, detached: process.platform !== 'win32',
      stdio: [input != null ? 'pipe' : 'ignore', stdio, stdio]
    });
    let stdout = '', stderr = '', error = null, timedOut = false, done = false, letGo = null;
    if (child.stdout) child.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk; });
    if (child.stderr) child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
    if (input != null) { child.stdin.on('error', () => {}); child.stdin.end(input); }
    const born = Date.now();
    child.on('error', cause => { error = cause; });
    const finish = (status, signal) => {
      if (done) return;
      done = true;
      clearTimeout(timer); clearTimeout(letGo);
      if (timedOut && !error) error = new Error(`${script} was stopped after ${secs(limit)} with its process tree`);
      if (!error && !timedOut) { const w = exitWords(status, signal, script); if (w && !stderr.trim()) error = new Error(w); }
      resolve({ status, signal, stdout, stderr, timedOut, error });
    };
    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child.pid, born);
      // the child is gone; a handle to its pipes still held somewhere must not hold the test
      letGo = setTimeout(() => { try { child.stdout?.destroy(); child.stderr?.destroy(); } catch { /* gone */ } finish(child.exitCode, child.signalCode); }, 15000);
    }, limit);
    child.on('close', (status, signal) => finish(status, signal));
  });
}

// the same for a synchronous test (spawnSync's call shape): the runner stops the tree at the limit and exits 124
export function runCheckSync(args, cwd, limit, { env, input, stdio = 'pipe', encoding = 'utf8', maxBuffer = 1 << 26 } = {}) {
  const mode = stdio === 'inherit' ? 'inherit' : input != null ? 'input' : 'pipe';
  const r = spawnSync(process.execPath, [RUNNER, String(limit), mode, ...args], { cwd, env, input: input ?? undefined, encoding, maxBuffer, windowsHide: true, stdio: mode === 'inherit' ? 'inherit' : undefined, timeout: limit + 60000 });
  const script = path.basename(String(args[0] || 'node'));
  const timedOut = r.status === 124 && (mode === 'inherit' || /run-tree: stopped/.test(String(r.stderr || '')));
  let error = r.error || null;
  if (!error && timedOut) error = new Error(`${script} was stopped after ${secs(limit)} with its process tree`);
  if (!error && !String(r.stderr || '').trim()) { const w = exitWords(r.status, r.signal, script); if (w) error = new Error(w); }
  return { status: r.status, signal: r.signal, stdout: r.stdout, stderr: r.stderr, timedOut, error };
}

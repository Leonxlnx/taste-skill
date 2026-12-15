// taste-skill lib/browser.mjs - the one way the skill's scripts start and drive a headless Chrome (SECURITY.md,
// "The browser").
//
// Chrome is started with --remote-debugging-pipe: the DevTools protocol runs over two pipes between this process and
// the Chrome it started (file descriptors 3 and 4, one JSON message per NUL byte). No TCP debugging port is opened, so
// no other program on the machine can attach to it, open file:// pages in it or read what it shows.
// Each start gets a fresh profile folder (run-<pid>-<n>-<time> under the folder the script names) that is removed when
// the browser is closed; the browser is closed in the script's finally, and stopped by its own PID (lib/proc.mjs
// killTree) when it does not exit, or when the script dies.
//
//   const b = startChrome({ base: profileFolder, args: ['--window-size=1440,900'] });
//   try { await b.ready; const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' }); ... }
//   finally { await b.close(); }
//
//   b.send(method, params, sessionId, ms)   the raw answer { id, result } or { id, error }; no answer in ms (default
//                                           CALL_MS, 3 minutes) is { error: { timeout } }: no call ever waits for ever
//   b.call(method, params, sessionId, ms)   the result; an error answer or no answer in ms (default 30 s) rejects
// Every error names the method. When the pipe closes or Chrome exits (it crashed, or something killed it), every call
// still waiting gets its error at once ("Runtime.evaluate: the browser exited"), and every later call too; the same for
// one tab whose renderer crashed or that was closed (a crashed tab's calls are otherwise never answered).
//   b.on(fn)                                every event ({ method, params, sessionId }); returns a function that stops it
//   b.kill()                                stops it now (sync), for a guard timer or an exit handler
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startBrowser, killTree } from './proc.mjs';
import { ensureDir } from './files.mjs';

// Chrome, Edge or Chromium: CHROME_PATH (or CHROME), else the usual install places
export function findBrowser() {
  const env = [process.env.CHROME_PATH, process.env.CHROME].find((p) => p && fs.existsSync(p));
  if (env) return env;
  const pf = process.env.PROGRAMFILES || 'C:\\Program Files', pf86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
  const local = process.env.LOCALAPPDATA || '', home = process.env.HOME || process.env.USERPROFILE || '';
  const list = [
    path.join(pf, 'Google/Chrome/Application/chrome.exe'), path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    local && path.join(local, 'Google/Chrome/Application/chrome.exe'),
    path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'), path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    home && path.join(home, 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome'),
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
  ];
  return list.find((p) => p && fs.existsSync(p)) || null;
}

// the flags every start has (headless, no first-run screens); a script adds its own. CPU_GL: WebGL on the CPU (a GPU
// shared by several browsers crashed an integrated GPU)
export const HEADLESS = ['--headless=new', '--no-first-run', '--no-default-browser-check'];
export const CPU_GL = ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

// the longest any one call may wait for its answer when the caller names no time: no call of any script takes that long,
// and one that does has lost its answer (a hung tab, a renderer that died without saying so, a lost reply)
export const CALL_MS = 180000;

let runs = 0;
const secs = (ms) => (ms >= 60000 && ms % 60000 === 0 ? `${ms / 60000} min` : `${Math.round(ms / 1000)} s`);
function removeDir(dir) {
  for (let i = 0; i < 40; i++) {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* still held */ }
    if (!fs.existsSync(dir)) return true;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250);
  }
  return false;
}

// start a headless Chrome. options:
//   base     the folder its profile goes under (default: $TASTE_SKILL_TMP/chrome, else the OS temp folder)
//   runName  the profile folder's name (default run-<pid>-<n>-<time>); it is made fresh and removed at close
//   args     the script's own flags (CPU_GL, a window size, --hide-scrollbars, ...); flags that open a debugging port
//            or name another profile are refused
//   exe      the browser (default findBrowser())
//   startMs  how long Chrome may take to answer its first message (default 60 s: a busy machine is slow to start it)
export function startChrome(options = {}) {
  const exe = options.exe || findBrowser();
  if (!exe) throw new Error('no Chrome, Edge or Chromium found (set CHROME_PATH)');
  const extra = (options.args || []).map(String);
  if (extra.some((a) => /^--(remote-debugging-(port|address)|user-data-dir|remote-allow-origins)\b/.test(a))) throw new Error('browser: a debugging port or another profile is not allowed');
  const base = path.resolve(options.base || (process.env.TASTE_SKILL_TMP ? path.join(process.env.TASTE_SKILL_TMP, 'chrome') : os.tmpdir()));
  ensureDir(base);
  const profile = path.join(base, options.runName || `run-${process.pid}-${++runs}-${Date.now().toString(36)}`);
  if (fs.existsSync(profile)) removeDir(profile);
  ensureDir(profile);
  const flags = [...HEADLESS, ...extra, `--user-data-dir=${profile}`, '--remote-debugging-pipe', 'about:blank'];
  const child = startBrowser(exe, flags, { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const born = Date.now();   // its tree is checked against this when it is stopped (lib/proc.mjs killTree)
  const toChrome = child.stdio[3], fromChrome = child.stdio[4];
  const pending = new Map(), listeners = new Set();
  let id = 0, buf = '', closed = false, closedWhy = '', removed = false, exitCode = null;
  // the pipe closed or Chrome exited: every call still waiting is answered with the reason now, never left to its timer
  const fail = (why) => {
    if (closed) return;
    closed = true; closedWhy = why;
    for (const p of pending.values()) { clearTimeout(p.t); p.resolve({ id: p.id, error: { message: `${p.method}: ${why}`, closed: true } }); }
    pending.clear();
  };
  // a tab whose renderer crashed never answers again (Chrome sends Inspector.targetCrashed and leaves its calls
  // unanswered), and a closed tab's session is gone: their calls are answered with the reason now, and every later one
  const gone = new Map();
  const lose = (sid, why) => {
    if (gone.has(sid)) return;
    gone.set(sid, why);
    for (const p of [...pending.values()]) if (p.sid === sid) { pending.delete(p.id); clearTimeout(p.t); p.resolve({ id: p.id, error: { message: `${p.method}: ${why}`, closed: true } }); }
  };
  fromChrome.setEncoding('utf8');
  fromChrome.on('data', (chunk) => {
    const parts = (buf + chunk).split('\0');
    buf = parts.pop();
    for (const raw of parts) {
      if (!raw) continue;
      let m; try { m = JSON.parse(raw); } catch { continue; }
      if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); clearTimeout(p.t); p.resolve(m); continue; }
      if (m.method === 'Inspector.targetCrashed' && m.sessionId) lose(m.sessionId, 'the tab crashed (its renderer died)');
      else if (m.method === 'Target.detachedFromTarget' && m.params && m.params.sessionId) lose(m.params.sessionId, 'the tab was closed');
      if (m.method) for (const fn of [...listeners]) { try { fn(m); } catch { /* a listener's own fault */ } }
    }
  });
  fromChrome.on('error', () => fail('the browser pipe failed'));
  fromChrome.on('end', () => fail('the browser closed its pipe'));
  toChrome.on('error', () => fail('the browser pipe failed'));
  child.on('error', (e) => fail('the browser did not start: ' + e.message));
  const exited = new Promise((r) => child.once('exit', (c) => { exitCode = c ?? -1; fail('the browser exited'); r(); }));

  // the raw answer; never rejects (an error answer, a closed pipe or ms without an answer is { error }). ms 0 or none is
  // CALL_MS: every call has a time
  const send = (method, params = {}, sessionId, ms = CALL_MS) => new Promise((resolve) => {
    if (closed) return resolve({ id: 0, error: { message: `${method}: ${closedWhy || 'the browser is closed'}`, closed: true } });
    if (sessionId && gone.has(sessionId)) return resolve({ id: 0, error: { message: `${method}: ${gone.get(sessionId)}`, closed: true } });
    const i = ++id, lim = ms > 0 ? ms : CALL_MS;
    const t = setTimeout(() => { pending.delete(i); resolve({ id: i, error: { message: `CDP timeout: ${method} had no answer in ${secs(lim)}`, timeout: true } }); }, lim);
    pending.set(i, { id: i, method, sid: sessionId, resolve, t });
    try { toChrome.write(JSON.stringify(sessionId ? { id: i, method, params, sessionId } : { id: i, method, params }) + '\0'); }
    catch (e) { pending.delete(i); clearTimeout(t); resolve({ id: i, error: { message: `${method}: ${e.message}`, closed: true } }); }
  });
  // an error message that already names its method (a timeout, a closed browser) is kept as it is
  const named = (method, err) => (err.timeout || err.closed ? err.message : `${method}: ${err.message}`);
  const call = async (method, params = {}, sessionId, ms = 30000) => {
    const m = await send(method, params, sessionId, ms);
    if (m.error) { const e = new Error(named(method, m.error)); e.cdp = m.error; throw e; }
    return m.result;
  };
  const on = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  const cleanup = () => { if (!removed) removed = removeDir(profile); };
  // quick: one try at the profile folder, not up to 10 s of them (a deadline that must exit now)
  const kill = (quick = false) => {
    if (exitCode === null && child.pid) killTree(child.pid, { born });
    fail('the browser was stopped');
    if (!quick) cleanup();
    else { try { fs.rmSync(profile, { recursive: true, force: true }); removed = true; } catch { /* still held: left in the profile folder's base */ } }
  };
  const onExit = () => kill();
  process.once('exit', onExit);
  // A losing timeout in Promise.race still holds Node open. Clear it on exit so a
  // completed inspection can return immediately, including when many checks run in series.
  const waitForExit = async (ms) => {
    if (exitCode !== null) return;
    let timer;
    try { await Promise.race([exited, new Promise(resolve => { timer = setTimeout(resolve, ms); })]); }
    finally { clearTimeout(timer); }
  };
  // the normal end: Browser.close, up to 5 s for Chrome to exit, then its PID; then its profile folder
  const close = async () => {
    if (!closed) await send('Browser.close', {}, undefined, 3000);
    await waitForExit(5000);
    if (exitCode === null && child.pid) killTree(child.pid, { born });
    await waitForExit(3000);
    fail('the browser is closed');
    try { toChrome.destroy(); fromChrome.destroy(); } catch { /* gone */ }
    cleanup();
    process.off('exit', onExit);
  };
  const startMs = options.startMs || 60000;
  const ready = (async () => {
    const m = await send('Browser.getVersion', {}, undefined, startMs);
    if (m.error) { kill(); throw new Error(m.error.timeout ? `Chrome did not start within ${Math.round(startMs / 1000)}s` : `Chrome did not start (${m.error.message})`); }
    return m.result;
  })();
  ready.catch(() => { /* the caller awaits it */ });
  return { pid: child.pid, child, profile, exe, ready, send, call, named, on, close, kill, get closed() { return closed; }, get pending() { return pending.size; } };
}

// Blank tab for isolated measurements. Only evaluate the caller’s own functions.
export async function openTab(browser, browserContextId) {
  const { targetId } = await browser.call('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await browser.call('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params = {}) => browser.call(method, params, sessionId);
  const evaluate = async (fn, arg, contextId) => {
    const { result, exceptionDetails } = await call('Runtime.evaluate', {
      expression: '(' + fn.toString() + ')(' + (JSON.stringify(arg) ?? '') + ')',
      awaitPromise: true, returnByValue: true, contextId
    });
    if (exceptionDetails) throw Error('Measurement failed in ' + fn.name + ' (' + exceptionDetails.text + ').');
    return result.value;
  };
  const close = () => browser.call('Target.closeTarget', { targetId });
  return { call, evaluate, close, sessionId };
}

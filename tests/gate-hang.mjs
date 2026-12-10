#!/usr/bin/env node
// gate-hang (v2.5.5): the page checker never waits for ever. Each case ends within its deadline with a message that
// names the page and the step, and leaves no process behind (every process the case started, and every one they started
// in turn, is looked up by PID while it runs and must be gone at the end):
//   - a page whose script hands the checker promises that never settle (document.fonts.ready, and the page's own timers
//     switched off, so the checker's in-page waits never fire): consistency.mjs --deadline 45 exits 2 within the
//     deadline, saying where it was and the browser call it was waiting for;
//   - the checker's Chrome killed mid-check: consistency.mjs ends within seconds, exit 2, naming the browser call;
//   - a tab whose renderer crashed (lib/browser.mjs): its waiting and later calls are answered at once, never left to
//     their timeout;
//   - the gate on a page that hangs its tab, with a 90 s budget: its checker's own deadline (passed by the gate) ends
//     the check, and the gate lists it as not checked with the checker's line (step and call included);
//   - a check whose parent has gone while its stdout is a pipe: it stops itself and its Chrome within seconds;
//   - an older process that names our PID as its parent (a PID given out again) is left running: the tree is walked with
//     creation times and each PID stopped alone (lib/proc.mjs), never taskkill /T;
//   - tests/run-check.mjs: a check past its limit is stopped with its whole tree (a grandchild too), sync and async.
//   node tests/gate-hang.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runCheck, runCheckSync, killTree } from './run-check.mjs';
import { processTable, treeOf, killTree as killVerified } from '../skills/taste-skill/scripts/lib/proc.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const CHECK = path.join(SKILL, 'scripts', 'consistency.mjs'), GATE = path.join(SKILL, 'scripts', 'gate.mjs');
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'gate-hang-'));
const ok = (m) => console.log('ok - ' + m);
let failed = 0;
const only = process.argv.includes('--only') ? Number(process.argv[process.argv.indexOf('--only') + 1]) : 0;
let cases = 0;
const step = async (name, fn) => { if (only && ++cases !== only) return; try { await fn(); } catch (e) { failed++; console.error('not ok - ' + name + '\n    ' + String(e && e.stack || e).split('\n').slice(0, 8).join('\n    ')); } };

// ---------------------------------------------------------------- the processes a case started, by PID
// the process table: pid -> { ppid, created (ms) }. On Windows the skill's own snapshot (lib/proc.mjs processTable): a
// dead parent's PID stays in its children's ParentProcessId and is given out again, so the tree is the skill's verified
// walk (lib/proc.mjs treeOf: a child older than its parent is another process's). Elsewhere ps, where an orphan goes to
// init and no such link exists
function procs() {
  if (process.platform === 'win32') return processTable() || new Map();
  const table = new Map(), now = Date.now();
  const r = spawnSync('ps', ['-A', '-o', 'pid=,ppid=,etimes='], { encoding: 'utf8', timeout: 30000 });
  for (const l of String(r.stdout || '').trim().split('\n')) { const [p, pp, e] = l.trim().split(/\s+/).map(Number); if (p) table.set(p, { ppid: pp, created: now - (e || 0) * 1000 }); }
  return table;
}
// every process under root (its children, theirs, ...): pid -> created; direct: its children only
function tree(root, direct = false) {
  const table = procs(), out = new Map();
  if (process.platform === 'win32') {
    for (const { pid, depth } of treeOf(root, table)) if (pid !== root && (!direct || depth === 1)) out.set(pid, table.get(pid).created);
    return out;
  }
  const kids = new Map();
  for (const [p, x] of table) { if (!kids.has(x.ppid)) kids.set(x.ppid, []); kids.get(x.ppid).push(p); }
  const todo = [root];
  while (todo.length) { const p = todo.pop(); for (const k of kids.get(p) || []) if (!out.has(k)) { out.set(k, table.get(k).created); if (!direct) todo.push(k); } }
  return out;
}
// a process's name and the start of its command line, for the message
function name(pid, full = false) {
  const r = process.platform === 'win32'
    ? spawnSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "ProcessId=${pid}" | ForEach-Object { "$($_.Name) $($_.CommandLine)" }`], { encoding: 'utf8', windowsHide: true, timeout: 30000 })
    : spawnSync('ps', ['-o', 'comm=,args=', '-p', String(pid)], { encoding: 'utf8', timeout: 30000 });
  const t = String(r.stdout || '').trim();
  return full ? t : t.slice(0, 140);
}
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
// watch a child: the processes under it (pid -> created), read every 3 s while it runs
function watch(child) {
  const seen = new Map([[child.pid, procs().get(child.pid)?.created ?? 0]]);
  const look = () => { for (const [p, c] of tree(child.pid)) if (!seen.has(p)) seen.set(p, c); };
  const t = setInterval(look, 3000);
  return { seen, look, stop: () => clearInterval(t) };
}
// what is still running of what a case started (the same PID with the same start time), a few seconds after it ended;
// those are stopped here (only those: they are this case's own) and told
async function leftOver(seen) {
  const still = () => { const table = procs(); return [...seen].filter(([p, c]) => table.has(p) && table.get(p).created === c).map(([p]) => p); };
  let left = [];
  for (let i = 0; i < 6; i++) {
    left = still();
    if (!left.length) return [];
    await new Promise((r) => setTimeout(r, 2000));
  }
  const named = left.map((p) => `${p} ${name(p)}`);
  for (const p of still()) killTree(p, seen.get(p));
  return named;
}
// node <args> beside this test, its output collected; resolves { code, out, err, secs }
function run(args, { env = {}, cwd = TMP, onStart } = {}) {
  const t0 = Date.now();
  const child = spawn(process.execPath, args, { cwd, env: { ...process.env, TASTE_SKILL_TMP: TMP, ...env }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  const w = watch(child);
  let out = '', err = '';
  child.stdout.setEncoding('utf8').on('data', (d) => { out += d; });
  child.stderr.setEncoding('utf8').on('data', (d) => { err += d; });
  onStart && onStart(child, w);
  // a case that runs past 10 minutes is stopped here, with its tree, and fails
  const guard = setTimeout(() => killTree(child.pid), 600000);
  return new Promise((resolve) => child.on('close', async (code) => {
    clearTimeout(guard); w.stop();
    resolve({ code, out, err, secs: (Date.now() - t0) / 1000, seen: w.seen });
  }));
}

const page = (title, script) => `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>${script}
<style>body{margin:0;font:18px/1.5 Georgia,serif;color:#1a1814;background:#f4f1ea}section{padding:96px 8vw}h1{font-size:64px;margin:0}</style></head>
<body><main><section class="hero"><h1>Bread baked at six</h1><p>A bakery on Rosengatan, open from seven.</p></section>
<section><h2>What we bake</h2><p>Rye loaves, cardamom buns and a cake on Fridays.</p></section></main></body></html>`;

// ---------------------------------------------------------------- 1. promises that never settle
await step('a page whose promises never settle', async () => {
  const file = path.join(TMP, 'never.html');
  // the page's own script: fonts.ready never settles, and the timers and frames the checker's in-page waits race are off
  fs.writeFileSync(file, page('Never: a bakery whose promises never settle', `<script>
const never = new Promise(() => {});
Object.defineProperty(document.fonts, 'ready', { get: () => never });
document.fonts.load = () => never;
window.setTimeout = () => 0; window.setInterval = () => 0; window.requestAnimationFrame = () => 0;
</script>`));
  const r = await run([CHECK, file, '--quick', '--widths', '1440,390', '--json', '--deadline', '45', '--profile', path.join(TMP, 'chrome-never'), '--out', path.join(TMP, 'out-never')]);
  const left = await leftOver(r.seen);
  assert.equal(r.code, 2, `exit ${r.code}: ${r.err.slice(-600)}`);
  assert.ok(r.secs < 45 + 30, `ended after ${r.secs} s (deadline 45 s)`);
  assert.match(r.err, /consistency: timed out after 45 s at \d+px[^\n]*, on .*never\.html\./, r.err.slice(-600));
  assert.match(r.err, /Its Chrome was stopped and the page was not checked/);
  assert.equal(r.out.trim(), '', 'no report on stdout');
  assert.deepEqual(left, [], 'processes left behind: ' + left.join(', '));
  assert.ok(r.seen.size > 1, 'its Chrome was seen running (' + r.seen.size + ' processes)');
  ok(`a page whose promises never settle: consistency.mjs --deadline 45 ended after ${Math.round(r.secs)} s, exit 2, "${(r.err.match(/timed out after 45 s at (.+?)(?: \(the browser|, on )/) || [])[1]}", no process left (${r.seen.size} seen)`);
});

// ---------------------------------------------------------------- 2. Chrome killed mid-check
await step('the checker\'s Chrome killed mid-check', async () => {
  const file = path.join(TMP, 'plain.html');
  fs.writeFileSync(file, page('Plain: a bakery on Rosengatan', ''));
  let killed = null, at = 0;
  const r = await run([CHECK, file, '--quick', '--widths', '1440,390', '--json', '--deadline', '300', '--profile', path.join(TMP, 'chrome-plain'), '--out', path.join(TMP, 'out-plain')], {
    onStart: (child, w) => {
      // the moment its Chrome runs (a child of the checker, found by PID), plus 8 s: killed with its tree
      const poll = setInterval(() => {
        if (killed || child.exitCode !== null) return clearInterval(poll);
        w.look();
        // the checker's own child, started after it, that runs the DevTools pipe: the Chrome it started
        const chrome = [...tree(child.pid, true).keys()].find((p) => /--remote-debugging-pipe/.test(name(p, true)));
        if (!chrome) return;
        clearInterval(poll);
        setTimeout(() => { killed = chrome; at = Date.now(); w.look(); killTree(chrome, w.seen.get(chrome)); }, 8000);
      }, 2000);
    },
  });
  const left = await leftOver(r.seen);
  assert.ok(killed, 'its Chrome was never seen: ' + r.err.slice(-400));
  const after = (Date.now() - at) / 1000;
  assert.equal(r.code, 2, `exit ${r.code}: ${r.err.slice(-600)}`);
  assert.ok(after < 90, `ended ${after} s after Chrome was killed`);
  assert.match(r.err, /consistency: .*(the browser (exited|closed its pipe|was stopped)|browser is closed)/, r.err.slice(-600));
  assert.deepEqual(left, [], 'processes left behind: ' + left.join(', '));
  ok(`its Chrome killed mid-check: consistency.mjs ended ${Math.round(after)} s later, exit 2 ("${r.err.trim().split('\n').pop().slice(0, 90)}"), no process left`);
});

// ---------------------------------------------------------------- 3. a crashed tab answers at once
await step('a crashed tab', async () => {
  const { startChrome, CPU_GL } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'lib', 'browser.mjs')).href);
  const b = startChrome({ base: path.join(TMP, 'chrome-crash'), args: [...CPU_GL] });
  const pid = b.pid;
  try {
    await b.ready;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    assert.equal((await b.call('Runtime.evaluate', { expression: '1 + 1', returnByValue: true }, sessionId)).result.value, 2);
    const t0 = Date.now();
    const waiting = b.send('Runtime.evaluate', { expression: 'new Promise(() => {})', awaitPromise: true }, sessionId, 60000);
    b.send('Page.crash', {}, sessionId, 60000);
    const w = await waiting, later = await b.send('Runtime.evaluate', { expression: '2 + 2' }, sessionId, 60000);
    const secs = (Date.now() - t0) / 1000;
    assert.match(w.error && w.error.message || '', /^Runtime\.evaluate: the tab crashed/, JSON.stringify(w));
    assert.match(later.error && later.error.message || '', /^Runtime\.evaluate: the tab crashed/, JSON.stringify(later));
    assert.ok(secs < 15, `answered after ${secs} s`);
    await assert.rejects(b.call('Page.captureScreenshot', {}, sessionId), /Page\.captureScreenshot: the tab crashed/);
    ok(`a crashed tab: the waiting call and the next ones are answered in ${secs.toFixed(1)} s ("${w.error.message}"), never left to their 60 s`);
  } finally { await b.close(); }
  assert.ok(!alive(pid), 'its Chrome is still running: ' + pid);
});

// ---------------------------------------------------------------- 4. the gate gives its checker a deadline
await step('the gate on a page that hangs its tab', async () => {
  const dir = path.join(TMP, 'site');
  fs.mkdirSync(dir, { recursive: true });
  // the tab hangs 4 s after load: a loop that never yields
  fs.writeFileSync(path.join(dir, 'index.html'), page('Spin: a bakery whose script never yields', '<script>addEventListener("load", () => setTimeout(() => { for (;;) {} }, 4000));</script>'));
  const env = { TASTE_SKILL_GATE_HANDOFF: '', TASTE_SKILL_GATE_BUDGET: '90' };
  const s = spawnSync(process.execPath, [GATE, '--start', 'index.html'], { cwd: dir, encoding: 'utf8', windowsHide: true, timeout: 60000, env: { ...process.env, TASTE_SKILL_TMP: TMP, ...env } });
  assert.equal(s.status, 0, 'gate --start: ' + s.stdout + s.stderr);
  const r = await run([GATE], { cwd: dir, env });
  const left = await leftOver(r.seen);
  const all = r.out + r.err;
  assert.ok(r.secs < 90 + 30, `the gate took ${r.secs} s with a 90 s budget`);
  // the checker's own deadline ended it: the gate lists it as not checked and names the step (or its budget ran out)
  assert.match(all, /GATE: (ERROR|FAIL)/, all.slice(-800));
  assert.match(all, /not checked: consistency\.mjs gave no report \(exit 2: consistency: timed out after \d+ s at 1440px|the checks ran past/, all.slice(-800));
  assert.deepEqual(left, [], 'processes left behind: ' + left.join(', '));
  const line = (all.match(/consistency: timed out[^\n)]*/) || all.match(/the checks ran past[^\n]*/) || [''])[0].trim();
  ok(`the gate with a 90 s budget on a page that hangs its tab: ${Math.round(r.secs)} s, ${(all.match(/GATE: [A-Z]+/) || [""])[0]} with the checker's own line ("${line.slice(0, 110)}"), no process left (${r.seen.size} seen)`);
});

// ---------------------------------------------------------------- 6. a check whose parent has gone
// (as when a lane's timeout stops a test and misses its children): nobody reads the report, so it stops itself
await step('a check whose parent has gone', async () => {
  const file = path.join(TMP, 'orphan.html');
  fs.writeFileSync(file, page('Orphan: a bakery on Rosengatan', ''));
  const parentJs = path.join(TMP, 'parent.mjs');
  fs.writeFileSync(parentJs, `import { spawn } from 'node:child_process';
const c = spawn(process.execPath, ${JSON.stringify([CHECK, file, '--quick', '--widths', '1440,390', '--json', '--deadline', '300', '--profile', path.join(TMP, 'chrome-orphan'), '--out', path.join(TMP, 'out-orphan')])}, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
console.log(c.pid);
setInterval(() => {}, 1000);
`);
  const parent = spawn(process.execPath, [parentJs], { cwd: TMP, env: { ...process.env, TASTE_SKILL_TMP: TMP }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
  const pid = await new Promise((resolve) => { let s = ''; parent.stdout.setEncoding('utf8').on('data', (d) => { s += d; const m = s.match(/^(\d+)\s/); if (m) resolve(Number(m[1])); }); setTimeout(() => resolve(0), 30000); });
  assert.ok(pid, 'the parent started no checker');
  const t = procs(), seen = new Map([[parent.pid, t.get(parent.pid)?.created ?? 0], [pid, t.get(pid)?.created ?? 0]]);
  // its Chrome runs: then the parent alone is stopped (its PID: the checker and its Chrome are left as orphans)
  let chrome = 0;
  for (let i = 0; i < 40 && !chrome; i++) {
    await new Promise((r) => setTimeout(r, 1500));
    for (const [p, c] of tree(pid)) if (!seen.has(p)) seen.set(p, c);
    chrome = [...tree(pid, true).keys()].find((p) => /--remote-debugging-pipe/.test(name(p, true))) || 0;
  }
  assert.ok(chrome, 'its Chrome was never seen');
  for (const [p, c] of tree(pid)) if (!seen.has(p)) seen.set(p, c);
  process.kill(parent.pid);
  const t0 = Date.now();
  while (alive(pid) && Date.now() - t0 < 60000) await new Promise((r) => setTimeout(r, 500));
  const secs = (Date.now() - t0) / 1000;
  const left = await leftOver(seen);
  assert.ok(secs < 30, `the orphaned checker ran ${secs} s after its parent had gone`);
  assert.deepEqual(left, [], 'processes left behind: ' + left.join(', '));
  ok(`a check whose parent has gone (stdout a pipe nobody reads): it stopped itself and its Chrome ${secs.toFixed(1)} s later, no process left (${seen.size} seen)`);
});

// ---------------------------------------------------------------- 7. an older process naming our PID as its parent
// Windows keeps a dead parent's PID in its children's ParentProcessId and gives that PID out again: taskkill /T on our
// Chrome or node would then take another session's orphan too. The skill's walk (lib/proc.mjs treeOf) takes a child only
// when it was created at or after its parent, and killTree stops those PIDs alone (taskkill /F, never /T). Shown with
// processes this test starts: an older sleeper is made to name our root as its parent in the snapshot, as the system
// would show it after a PID was given out again
await step('an older process naming our PID as its parent', async () => {
  if (process.platform !== 'win32') { ok('an older process naming our PID as its parent: an orphan goes to init here, so no such link exists (Windows only)'); return; }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const older = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore', windowsHide: true });
  await wait(2500);
  const rootJs = path.join(TMP, 'root.mjs');
  fs.writeFileSync(rootJs, "import { spawn } from 'node:child_process';\nconst c = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });\nconsole.log(c.pid);\nsetInterval(() => {}, 1000);\n");
  const root = spawn(process.execPath, [rootJs], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
  const born = Date.now();
  const child = await new Promise((resolve) => { let s = ''; root.stdout.setEncoding('utf8').on('data', (d) => { s += d; const m = s.match(/^(\d+)\s/); if (m) resolve(Number(m[1])); }); setTimeout(() => resolve(0), 30000); });
  try {
    assert.ok(child, 'the root started no child');
    const table = processTable();
    assert.ok(table && table.has(older.pid) && table.has(root.pid) && table.has(child), 'the snapshot holds the three processes');
    assert.ok(table.get(older.pid).created < table.get(root.pid).created, 'the sleeper is older than the root');
    // the snapshot as it reads once the older one's parent has died and its PID has gone to our root
    table.get(older.pid).ppid = root.pid;
    const walked = treeOf(root.pid, table, born).map((x) => x.pid);
    // (its child's console host, conhost.exe, is a child of its own too)
    assert.ok(walked.includes(child) && !walked.includes(older.pid), 'the walk takes the root and its own child, never the older one: ' + JSON.stringify(walked));
    assert.equal(walked[walked.length - 1], root.pid, 'deepest first, the root last');
    // a root created after the time it was started is another process that got the PID: nothing is taken
    assert.deepEqual(treeOf(older.pid, table, table.get(older.pid).created - 10000), [], 'a PID given out again is not ours');
    killVerified(root.pid, { born, table });
    await wait(2000);
    assert.ok(!alive(root.pid) && !alive(child), `the root and its child are stopped (${alive(root.pid)}, ${alive(child)})`);
    assert.ok(alive(older.pid), 'the older process that named our PID as its parent was stopped');
    ok(`an older process naming our root's PID as its parent is left running; the root and its own child are stopped (taskkill /F on each, deepest first, never /T)`);
  } finally {
    older.kill();
    if (alive(root.pid)) root.kill();
    if (child && alive(child)) killTree(child);
  }
});

// ---------------------------------------------------------------- 5. run-check stops the whole tree
await step('run-check stops a check with its tree', async () => {
  const sleepy = path.join(TMP, 'sleepy.mjs');
  fs.writeFileSync(sleepy, "import { spawn } from 'node:child_process';\nconst c = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });\nconsole.log('grandchild ' + c.pid);\nsetInterval(() => {}, 1000);\n");
  const a = await runCheck([sleepy], TMP, 4000);
  const ga = Number((a.stdout.match(/grandchild (\d+)/) || [])[1]);
  const s = runCheckSync([sleepy], TMP, 4000);
  const gs = Number(((s.stdout || '').match(/grandchild (\d+)/) || [])[1]);
  await new Promise((r) => setTimeout(r, 1500));
  assert.ok(a.timedOut && /stopped after 4 s with its process tree/.test(a.error && a.error.message), JSON.stringify(a));
  assert.ok(s.timedOut && s.status === 124 && /stopped after 4 s/.test(s.error && s.error.message), JSON.stringify(s));
  assert.ok(ga && !alive(ga), 'the async grandchild is still running: ' + ga);
  assert.ok(gs && !alive(gs), 'the sync grandchild is still running: ' + gs);
  const odd = runCheckSync(['-e', 'process.exit(143)'], TMP, 10000);
  assert.match(odd.error && odd.error.message || '', /stopped from outside \(exit 143/, 'an exit from outside is named');
  ok('run-check: past its limit a check is stopped with its whole tree (its grandchild too), async and sync; an exit 143 with nothing said is named as a stop from outside');
});

if (failed) { console.error(`\n${failed} case(s) failed`); process.exit(1); }
console.log('\nall gate-hang cases pass');

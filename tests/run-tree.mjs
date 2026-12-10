// node tests/run-tree.mjs <limit ms> <pipe|input|inherit> <script> [args...]: runs node <script> with its own process
// tree (run-check.mjs runCheck), passes its stdout, stderr and exit status on, and past the limit stops the whole tree by
// its PID and exits 124 with one line on stderr. For tests that call a checker synchronously (run-check.mjs
// runCheckSync): spawnSync's own timeout would end node alone, leaving its Chrome running.
//   pipe     the output is collected and passed on at the end; input: the same, and stdin is read to its end first and
//            handed to the script; inherit: the script writes to this process's own stdout and stderr as it goes
import { runCheck } from './run-check.mjs';

const [limit, mode, ...args] = process.argv.slice(2);
const input = mode !== 'input' ? null : await new Promise((resolve) => {
  let s = '';
  process.stdin.setEncoding('utf8').on('data', (d) => { s += d; }).on('end', () => resolve(s)).on('error', () => resolve(s));
});
const r = await runCheck(args, process.cwd(), Number(limit), { input, env: process.env, stdio: mode === 'inherit' ? 'inherit' : 'pipe' });
process.stdout.write(r.stdout || '');
process.stderr.write(r.stderr || '');
if (r.timedOut) { process.stderr.write(`\nrun-tree: stopped ${args[0]} after ${Math.round(Number(limit) / 1000)} s with its process tree\n`); process.exitCode = 124; }
else if (r.status === null) { process.stderr.write(`run-tree: ${r.error ? r.error.message : 'no exit status'}\n`); process.exitCode = 125; }
else process.exitCode = r.status;

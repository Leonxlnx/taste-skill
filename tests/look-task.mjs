// Optional task runner, trusted static fixtures only. No account, external request or installation.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readTask } from '../skills/taste-skill/scripts/lib/look-task.mjs';
import { runCheck } from './run-check.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-task-'));
const script = fileURLToPath(new URL('../skills/taste-skill/scripts/look.mjs', import.meta.url));
const file = path.join(root, 'task.json');
const write = steps => fs.writeFileSync(file, JSON.stringify(steps));
const test = async (args, code) => {
  const result = await runCheck([script, ...args], root, 165000);
  assert.equal(result.status, code, [args[0], result.stderr, result.stdout, result.error].join('\n'));
  return result;
};
const prompt = 'task value "single" <one> \u00fc';
const valid = [
  ['tap', '#filter'], ['type', prompt], ['see', '#count', prompt],
  ['tap', '#open'], ['see', 'dialog[open]', 'Oak panel'],
  ['key', 'Escape'], ['see', '#open:focus'], ['key', 'Enter'], ['see', 'dialog[open]']
];
try {
  assert.throws(() => readTask('missing.txt'));
  for (const bad of [false, null, {}, [], [null], [['tap']], [['key', 'constructor']], [['tap', ' ']],
    [['click', 'h1']], [['see', '#title', false]], [['see', 'x'.repeat(241)]],
    [['type', 'word'], ['tap', '#end']], [['see', 'h1'], ['key', 'Enter']],
    Array(9).fill(['see', '#thing']), Array(25).fill(['key', 'Tab'])]) {
    write(bad);
    assert.throws(() => readTask(file), /step|checkpoint/i);
  }
  write([['see', 'x'.repeat(18000)]]);
  assert.throws(() => readTask(file), /16 KiB/);
  fs.writeFileSync(file, '{');
  assert.throws(() => readTask(file), /Invalid task JSON/);
  write(valid);
  assert.deepEqual(readTask(file), valid);
  for (const args of [['http://127.0.0.1:5532'], ['index.html', '--strip']]) {
    const result = await test([...args, '--task', file], 2);
    assert.match(result.stderr, /local HTML file/);
  }
  console.log('ok - bounded step format and checkpoints, URL and scroll option rejected');
  if (!process.argv.includes('--no-browser')) {
    const page = '<!doctype html><html lang="en"><title>Materials</title>' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<style>body{margin:0;padding:20px;font:18px Arial}button,input{padding:10px}#cut{height:2px;overflow:hidden}' +
      '#hidden{display:block;margin-top:100px}#off{position:absolute;top:200vh}</style>' +
      '<label>Filter <input type="search" id="filter"></label><p id="count"></p>' +
      '<button id="open">Show material</button><dialog><p>Oak panel</p><button>Close</button></dialog>' +
      '<p id="queue">Waiting</p><div id="cut"><span id="hidden">lost detail</span></div>' +
      '<button id="start">Start</button><form><button id="order">Order</button></form><p id="off">lost detail</p>' +
      '<script>const q=s=>document.querySelector(s);' +
      'if (localStorage.getItem("arrived")) throw Error("stored state leaked between widths");' +
      'localStorage.setItem("arrived","true");' +
      'q("#filter").oninput=e=>q("#count").textContent=e.target.value;' +
      'q("#open").onclick=()=>q("dialog").showModal();' +
      'q("#start").onclick=()=>{ q("#queue").textContent="Transient";setTimeout(()=>q("#queue").textContent="Done",190) };' +
      '</script></html>';
    fs.writeFileSync(path.join(root, 'index.html'), page);
    const task = async (steps, expected) => {
      write(steps);
      const result = await test(['index.html', '--task', 'task.json', '--quick', '--json'], expected);
      assert(!result.stdout.includes(prompt) && !result.stdout.includes('lost detail'), 'no task content in reports');
      return JSON.parse(result.stdout).views;
    };
    const views = await task(valid, 0);
    for (const view of views) {
      assert.deepEqual(view.task, { steps: 9, completed: 9, checkpoints: [3, 5, 7, 9] });
      assert(!view.findings.some(f => f.level === 'fix'));
    }
    const contact = fs.readFileSync(path.join(root, '.taste-skill', 'look', 'story.jpg'));
    assert.equal(contact.readUInt16BE(), 0xffd8);
    assert(contact.length > 3000);
    console.log('ok - desktop and touch in separate contexts, typing, Escape, return focus and Enter');
    for (const [steps, n] of [
      [[['tap', '#order'], ['see', '#order']], 0],
      [[['tap', '#start'], ['see', '#queue', 'Transient']], 1],
      [[['see', 'body', 'lost detail']], 0],
      [[['tap', '#open'], ['see', '#start']], 1]
    ]) {
      const bad = await task(steps, 1);
      for (const view of bad) {
        assert.equal(view.task.completed, n);
        assert.equal(view.findings.filter(f => f.code === 'task' && f.level === 'fix').length, 1);
      }
    }
    console.log('ok - reject submit, transient confirmation, clipped content and a control behind a modal');

    // Sentinel receiving zero requests matters as much as the client's blocked-request notice.
    let hits = 0;
    const other = createStaticServer(root);
    other.on('request', () => { hits++; });
    const port = await listenLocal(other, 5521, 5529);
    try {
      const probe = 'sentinel.json';
      fs.writeFileSync(path.join(root, probe), JSON.stringify({ ok: true }));
      const src = 'http://127.0.0.1:' + port + '/sentinel.json';
      const blocked = page.replace('</html>', '<button id="probe">Check</button><script>' +
        'q("#probe").onclick=async()=>{const replies=await Promise.allSettled([' +
        'fetch('+ JSON.stringify(src) +'),fetch("./sentinel.json",{method:"POST"})]);' +
        'q("#queue").textContent=replies.every(r=>r.status==="rejected")?"Blocked":"Allowed"}' +
        '</script></html>');
      fs.writeFileSync(path.join(root, 'index.html'), blocked);
      const offline = await task([['tap','#probe'],['see','#queue','Blocked']], 0);
      assert(offline.every(view => view.findings.some(f => f.code === 'offline')));
      assert.equal(hits, 0);
    } finally { await new Promise(resolve => other.close(resolve)); }
    console.log('ok - request guard blocks writes and a second local origin');
  }
} finally {
  await fs.promises.rm(root, { recursive: true, force: true, maxRetries: 6, retryDelay: 200 });
}

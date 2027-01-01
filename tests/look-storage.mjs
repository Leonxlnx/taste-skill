// Trusted browser fixtures only. No account, web requests or payment flow.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readTask } from '../skills/taste-skill/scripts/lib/look-task.mjs';
import { runCheck } from './run-check.mjs';

const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-storage-'));
const script = fileURLToPath(new URL('../skills/taste-skill/scripts/look.mjs', import.meta.url));
const file = (name, steps) => {
  const target = path.join(root, name + '.json');
  fs.writeFileSync(target, JSON.stringify(steps));
  return target;
};

try {
  for (const bad of [['storage'], ['storage','clear'], ['storage','blocked','x'], ['storage','constructor'],
    ['storage',true], ['storage',''], ['storage',['full']], ['storage','Full']]) {
    assert.throws(() => readTask(file('bad', [bad, ['see','body']])), /Invalid task step 1/);
  }
  const startup = [
    ['storage','blocked'], ['see','#read','SecurityError'], ['see','#tab','available'],
    ['tap','#write'], ['see','#out','Retry'], ['reopen'], ['see','#read','SecurityError'],
    ['storage','restore'], ['tap','#write'], ['see','#out','Saved'], ['tap','#load'], ['see','#read','new']
  ];
  const retry = [
    ['see','#read','empty'], ['tap','#old'], ['storage','full'], ['tap','#write'], ['see','#out','Retry'],
    ['tap','#load'], ['see','#read','old'], ['tap','#direct'], ['see','#out','QuotaExceededError'],
    ['storage','restore'], ['tap','#write'], ['see','#out','Saved'], ['reopen'], ['see','#read','new']
  ];
  const plain = [['see','#read','empty'], ['see','#native','yes'], ['tap','#direct'], ['see','#out','OK'],
    ['reopen'], ['see','#read','new']];
  const plans = [startup,retry,plain].map((steps,i) => {
    const target = file('sequence'+i,steps);
    assert.deepEqual(readTask(target),steps);
    return target;
  });
  const task = plans.flatMap(name => ['--task',name]);
  const remote = await runCheck([script, 'http://127.0.0.1:8022', ...task],root);
  assert.equal(remote.status,2);
  assert.match(remote.stderr,/local HTML file/);
  if (!process.argv.includes('--no-browser')) {
    fs.writeFileSync(path.join(root,'labels.html'), `<!doctype html><html lang="en"><title>Parcel labels</title>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>body{font:18px Arial;padding:12px}button{padding:10px;font:inherit}</style>
      <p id="tab"></p><p id="read"></p><p id="native"></p>
      <button id="old">First</button><button id="write">Save</button>
      <button id="load">Read</button><button id="direct">Other</button>
      <p id="out"></p>
      <script>
      const q = id => document.getElementById(id);
      const report = text => { q('out').textContent = text };
      sessionStorage.setItem('test','available');
      q('tab').textContent = sessionStorage.getItem('test');
      let cached;
      try { cached = window.localStorage } catch {}
      q('native').textContent = Object.getOwnPropertyDescriptor(window,'localStorage').get.rehearse ? 'no' : 'yes';
      const load = () => {
        try { q('read').textContent = localStorage.getItem('label') || 'empty' }
        catch(e) { q('read').textContent = e.name }
      };
      load();
      q('load').onclick = load;
      q('old').onclick = () => localStorage.setItem('label','old');
      q('write').onclick = () => {
        try { (cached || localStorage).setItem('label','new'); report('Saved') }
        catch(e) { report('Retry') }
      };
      q('direct').onclick = () => {
        try { localStorage.label = 'new'; report('OK') }
        catch(e) { report(e.name) }
      };
      </script>`);
    const run = await runCheck([script,'labels.html','--json','--quick',...task],root,160000);
    assert.equal(run.status,0,run.stderr+'\n'+run.stdout);
    const report = JSON.parse(run.stdout);
    assert.deepEqual(report.views.map(v=>v.width),[1440,390]);
    for (const { tasks } of report.views) {
      assert.deepEqual(tasks.map(t=>t.completed),[startup.length,retry.length,plain.length]);
      assert.deepEqual(tasks[0].storage,[{step:1,mode:'blocked'},{step:8,mode:'restore'}]);
      assert.deepEqual(tasks[1].storage,[{step:3,mode:'full'},{step:10,mode:'restore'}]);
      assert(!Object.hasOwn(tasks[2],'storage'));
    }
    assert(!run.stdout.includes('QuotaExceededError'));
    assert(!run.stdout.includes('#direct'));
    console.log('Verified denied startup, a stale draft, failed property and cached writes, retry, reopen and an untouched control at two widths.');
  }
  console.log('Storage tasks stay local and accept only fixed simulation modes.');
} finally {
  await fs.promises.rm(root, {recursive:true,force:true,maxRetries:6,retryDelay:200});
}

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
    [['reopen'], ['see','body']], [['see','body'], ['reopen', 'x'], ['see','body']],
    [['tap','#start'], ['reopen'], ['reopen'], ['see','body']],
    [['scroll',' '],['see','body']], [['scroll','#copy','x'],['see','#copy']],
    [['click', 'h1']], [['see', '#title', false]], [['see', 'x'.repeat(241)]],
    [['type', 'word'], ['tap', '#end']], [['see', 'h1'], ['key', 'Enter']],
    ...[['tap', '#target', 10], ['tap', '#target', 0, '10'], ['drag', 'x', 30, 40, 30, 40],
      ['drag', 'x', -1, 0, 40, 22], ['drag', 'x', 101, 80, 20, 15], ['drag', 'x', 0, 0, 10.1, 99],
      ['drag', 'x', 10, 20], ['drag', 'x', null, 50, 20, 70], ['type', 10]].map(op => [op, ['see', '#ok']]),
    Array(9).fill(['see', '#thing']), Array(25).fill(['key', 'Tab'])]) {
    write(bad);
    assert.throws(() => readTask(file), /step|checkpoint/i);
  }
  write([['see', 'x'.repeat(18000)]]);
  assert.throws(() => readTask(file), /16 KiB/);
  fs.writeFileSync(file, '{');
  assert.throws(() => readTask(file), /Invalid task JSON/);
  const restart = [['see','body'],['reopen'],['see','body']];
  write(restart);
  assert.deepEqual(readTask(file), restart);
  write([['scroll','#copy'],['see','#copy:disabled']]);
  assert.deepEqual(readTask(file), [['scroll','#copy'],['see','#copy:disabled']]);
  write(valid);
  assert.deepEqual(readTask(file), valid);
  for (const extra of [[], ['--strip', '--task', file]]) {
    const result = await test(['http://127.0.0.1:5532', '--task', file, ...extra], 2);
    assert.match(result.stderr, /local HTML file/);
  }
  const plan = ['--task', file];
  const missing = await test(['index.html','--deny-copy'],2);
  assert.match(missing.stderr,/with --task/);
  const live = await test(['http://127.0.0.1:5532','--deny-copy',...plan],2);
  assert.match(live.stderr,/local HTML file/);
  const tooMany = await test(['index.html', ...plan, ...plan, ...plan, ...plan], 2);
  assert.match(tooMany.stderr, /at most three/);
  const later = await test(['index.html', ...plan, '--task', 'bad.txt'], 2);
  assert.match(later.stderr, /JSON file/);
  console.log('ok - bounded tasks and checkpoints, offline files only, validate the full batch before launch');
  if (!process.argv.includes('--no-browser')) {
    // The total is correct at the beginning and again at the end.
    fs.writeFileSync(path.join(root,'totals.html'), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Book a seat</title>
<style>
  body { margin: 16px; font: 18px/1.5 Arial, sans-serif; color: #141414; background: white }
  button { font: inherit; padding: 10px 12px; color: inherit; background: white; border: 1px solid }
</style>
<h1>Book a seat</h1>
<button type="button" class="one">One</button>
<button type="button" class="two">Two</button>
<button type="button" class="three">Three</button>
<p>Quote <span class="quote" data-wb-bind="private-seat-total">$0</span></p>
<p>Confirmation <span class="receipt" data-wb-bind="private-seat-total">$0</span></p>
<script>
  const quote = document.querySelector('.quote');
  const receipt = document.querySelector('.receipt');
  document.querySelectorAll('button').forEach((button, index) => {
    button.onclick = () => {
      quote.textContent = '$' + 137 * (index + 1);
      if (index === 0) receipt.textContent = quote.textContent;
    };
  });
</script>
</html>`);
    fs.writeFileSync(path.join(root,'choose.json'), `[
  ["see", ".quote", "$0"],
  ["tap", ".one"],   ["see", ".quote", "$137"],
  ["tap", ".two"],   ["see", ".quote", "$274"],
  ["tap", ".three"], ["see", ".quote", "$411"],
  ["tap", ".one"],   ["see", ".quote", "$137"]
]`);
    const changed = await test(['totals.html', '--full', '--quick', '--task', 'choose.json', '--json'], 0);
    const selection = JSON.parse(changed.stdout);
    assert.deepEqual(selection.views.map(v => v.width), [1440,390]);
    for (const v of selection.views) {
      assert.deepEqual(v.task, {steps:9,completed:9,checkpoints:[1,3,5,7,9]});
      const wrong = v.findings.filter(f => f.code==='state-mismatch');
      assert.deepEqual(wrong.map(f => f.where.split(' ')[1]), ['5','7']);
      assert(wrong.every(f => f.level==='review'));
    }
    assert.doesNotMatch(changed.stdout, /private-seat-total|\$(137|274|411)|\.quote|\.receipt/);
    // Never call a native clipboard in this test, even if the setup is missing.
    // The branch under test must be present in a fresh document after reopen.
    fs.writeFileSync(path.join(root,'copy.html'), [
      '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">',
      '<title>Pick a day</title><style>body{font:18px Arial}button{padding:10px;font:inherit}</style>',
      '<h1>Visit</h1><button id="copy">Copy date</button><button id="other">Next day</button>',
      '<p id="date">April 25</p><p id="help" hidden>Select the date to copy it</p>',
      '<script>',
      'const q = s => document.querySelector(s);',
      'if (!Object.hasOwn(navigator,"clipboard") || !Object.hasOwn(document,"execCommand")) throw Error("No rehearsal");',
      'q("#copy").onclick = async () => {',
      '  try { await navigator.clipboard.writeText(q("#date").textContent) }',
      '  catch (e) { if (e.name==="NotAllowedError" && !document.execCommand("Copy")) q("#help").hidden=false }',
      '};',
      'q("#other").onclick = () => { q("#date").textContent="April 26"; q("#help").hidden=true };',
      '</script>'
    ].join('\n'));
    write([['tap','#copy'],['see','#help','Select the date'],['tap','#other'],
      ['see','body:has(#help[hidden]) #date','April 26'],['reopen'],['tap','#copy'],['see','#help']]);
    const denied = await test(['copy.html','--deny-copy','--at','390','--json',...plan],0);
    const copyReport = JSON.parse(denied.stdout);
    assert.equal(copyReport.clipboard,'simulated denial');
    assert.equal(copyReport.views[0].task.completed,7);
    console.log('ok - rehearse blocked clipboard after a change and in a new tab');
    write(valid);
    const page = '<!doctype html><html lang="en"><title>Materials</title>' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<style>body{margin:0;padding:20px;font:18px Arial}button,input{padding:10px}#cut{height:2px;overflow:hidden}' +
      '#hidden{display:block;margin-top:100px}#off{position:absolute;top:200vh}</style>' +
      '<label>Filter <input type="search" id="filter"></label><p id="count"></p>' +
      '<button id="open">Show material</button><dialog><p>Oak panel</p><button>Close</button></dialog>' +
      '<label><input id="choice" type="radio" hidden>Warm finish</label><span id="picked"></span>' +
      '<p id="queue">Waiting</p><div id="cut"><span id="hidden">lost detail</span></div>' +
      '<button id="start">Start</button><form><button id="order">Order</button></form><p id="off">lost detail</p>' +
      '<script>const q=s=>document.querySelector(s);' +
      'if (localStorage.getItem("arrived")) throw Error("stored state leaked between widths");' +
      'localStorage.setItem("arrived","true");' +
      'q("#filter").oninput=e=>q("#count").textContent=e.target.value;' +
      'q("#open").onclick=()=>q("dialog").showModal();' +
      'q("#choice").onchange=()=>q("#picked").textContent="Warm";' +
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
    // Request interception can defeat image reuse. The weight hint should see
    // both distinct sources even when they have equal sizes and many uses.
    const picture = (color, size = 32) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '">' +
      '<rect width="100%" height="100%" fill="' + color + '"/><!--' + 'x'.repeat(1050000 * size / 32) + '--></svg>';
    fs.writeFileSync(path.join(root, 'sun.svg'), picture('#af5103'));
    fs.writeFileSync(path.join(root, 'sky.svg'), picture('#002997'));
    fs.writeFileSync(path.join(root, 'sun-big.svg'), picture('#af5103', 64));
    fs.writeFileSync(path.join(root, 'sky-big.svg'), picture('#002997', 64));
    const repeat = ['sun', 'sky'].map(name =>
      '<img alt="' + name + '" sizes="(min-width:800px) 64px, 32px" srcset="' +
      name + '.svg 32w, ' + name + '-big.svg 64w" src="' + name + '.svg">').join('');
    fs.writeFileSync(path.join(root, 'weight.html'), page.replace('</html>', repeat.repeat(3) + '</html>'));
    const measured = await test(['weight.html', '--task', 'task.json', '--quick', '--json'], 0);
    for (const view of JSON.parse(measured.stdout).views) {
      const wide = view.width === 1440;
      const expected = wide ? 4200000 : 2100000;
      assert(view.assetBytes >= expected && view.assetBytes < expected + 10000);
      assert(view.firstBytes >= view.assetBytes);
      const hints = view.findings.filter(f => f.code === 'weight');
      assert.equal(hints.length, wide ? 1 : 0);
      if (wide) assert.match(hints[0].what, /srcset/);
    }
    assert(!measured.stdout.includes('sun.svg'));
    console.log('ok - responsive image choices, unique static asset bytes and raw request bytes');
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

    const another = (name, steps) => {
      const fixture = path.join(root, name + '.json');
      fs.writeFileSync(fixture, JSON.stringify(steps));
      return ['--task', fixture];
    };
    // The old lead keeps its box during the exit animation. Only its crop
    // snaps. At phone size the source happens to fit the box exactly.
    fs.writeFileSync(path.join(root, 'private-subject.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><circle cx="150" cy="155" r="95"/></svg>');
    fs.writeFileSync(path.join(root, 'crop.html'), `<!doctype html>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        img{display:block;width:300px;height:200px;object-fit:cover;object-position:50% 40%}
        img[data-current],img.hold{object-position:50% 55%}
        @media(max-width:600px){img{height:300px}}
      </style>
      <button id="swap">Next photo</button><button id="hold">Keep crop</button><button id="pan">Pan</button>
      <img src="private-subject.svg" alt="" data-current>
      <script>
        document.addEventListener('click', e => {
          const img = document.querySelector('img');
          img.className = e.target.id;
          if (e.target.id === 'pan') img.style.transition = 'object-position 250ms';
          img.getBoundingClientRect();
          img.removeAttribute('data-current');
          if (e.target.id !== 'pan') img.setAttribute('aria-hidden', 'true');
          img.animate([{opacity:1},{opacity:0}], 360).onfinish = () => img.remove();
        });
      </script>`);
    const crop = await test(['crop.html', '--quick', '--json',
      ...another('lost', [['key','Tab'],['key','Enter'],['see','#swap']]),
      ...another('held', [['tap','#hold'],['see','#hold']]),
      ...another('panned', [['tap','#pan'],['see','#pan']])
    ], 0);
    for (const v of JSON.parse(crop.stdout).views) {
      const hints = v.findings.filter(f => f.code === 'crop-jump');
      assert.equal(hints.length, v.width === 1440 ? 1 : 0);
      if (hints.length) {
        assert.equal(hints[0].level, 'review');
        assert.equal(hints[0].where, 'task 1 step 2');
        assert.match(hints[0].what, /15px/);
      }
    }
    assert(!crop.stdout.includes('private-subject'));
    console.log('ok - outgoing picture snap, stable exit crop, intentional pan and uncropped phone view');
    // At rest every size fits. A price switch appears only after choosing
    // a seat. The second flow in the same run wraps that switch instead.
    fs.writeFileSync(path.join(root, 'seats.html'), `<!doctype html>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>body{margin:0}output{width:13rem}output:not([hidden]){display:block}
        output.wrap{max-width:100%}button{padding:10px}</style>
      <button id="fixed">Select</button><button id="wrap">Select and wrap</button>
      <output hidden>Regular or reduced</output>
      <script>
        document.addEventListener('click',e=>{
          const label=document.querySelector('output');
          label.className=e.target.id;
          label.hidden=false;
        });
      </script>`);
    const seats = await test(['seats.html','--at','320','--json',
      ...another('fixed', [['tap','#fixed'],['see','output','reduced']]),
      ...another('wrap', [['tap','#wrap'],['see','output','reduced']])
    ],0);
    const final = JSON.parse(seats.stdout).views[0];
    assert.deepEqual(final.tasks.map(t => [t.completed,t.reflow.map(c=>c.extra)]), [[2,[0,0,96]],[2,[0,0,0]]]);
    const resize = final.findings.filter(f => f.code==='reflow');
    assert.equal(resize.length,1);
    assert.match(resize[0].where,/^task 1 step 2 /);
    assert.match(resize[0].what,/task-1-reflow-32\.jpg/);
    assert(fs.statSync(path.join(root,'.taste-skill','look','task-1-reflow-32.jpg')).size>500);
    assert(!seats.stdout.includes('Regular or reduced'));
    console.log('ok - larger text on the final task state, isolated from other flows and their captures');
    // A sticky selection only appears after a tap. At 2x, the focused
    // slot is behind its lower bar. A normal summary and a menu are fine.
    fs.writeFileSync(path.join(root, 'times.html'), `<!doctype html>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>body{margin:0}main{padding-top:26rem;padding-bottom:1020px}
        aside{position:sticky;bottom:0;height:14rem;background:#fff}
        aside.flow{position:static}button{padding:10px}
        @media(min-width:15em){aside.hold{height:6rem}}</style>
      <main><button id="hold">Reserve</button><button id="flow">Show</button><button id="menu">Menu</button><button id="early">Pay</button></main>
      <aside hidden><button>private-booking-details</button></aside>
      <script>
        document.addEventListener('click',e=>{
          const panel=document.querySelector('aside');
          panel.className=e.target.id;
          if(e.target.id==='menu')panel.setAttribute('role','navigation');
          panel.hidden=false;
        });
      </script>`);
    const times = await test(['times.html','--at','320','--json',
      ...another('hold', [['tap','#hold'],['see','#hold']]),
      ...another('flow', [['tap','#flow'],['see','#flow']]),
      ...another('menu', [['tap','#menu'],['see','#menu']])
    ],0);
    const results = JSON.parse(times.stdout).views[0];
    assert.deepEqual(results.tasks.map(t=>t.reflow.map(c=>!!c.dock)), [[false,false,true],[false,false,false],[false,false,false]]);
    const [bar] = results.findings.filter(f=>f.code==='covered-action');
    assert.equal(bar.level,'review');
    assert.equal(bar.where,'task 1 step 2');
    assert.match(bar.what,/bottom bar takes 448 of 720px.*focused control.*task-1-dock-32\.jpg/);
    const cover = results.tasks[0].reflow[2].dock;
    assert.deepEqual(cover,{edge:'bottom',depth:448,screen:720,focus:true,image:'task-1-dock-32.jpg'});
    assert(fs.statSync(path.join(root,'.taste-skill','look',cover.image)).size>500);
    assert(!times.stdout.includes('private-booking-details'));
    // With no compact layout at 20px, report that first obstruction once.
    const early = await test(['times.html','--at','320','--json',
      ...another('early', [['tap','#early'],['see','#early']])
    ],0);
    const middle = JSON.parse(early.stdout).views[0];
    assert.deepEqual(middle.task.reflow.map(c=>!!c.dock), [false,true,false]);
    assert.deepEqual(middle.task.reflow[1].dock,{edge:'bottom',depth:280,screen:720,focus:true,image:'task-1-dock-20.jpg'});
    assert.equal(middle.findings.filter(f=>f.code==='covered-action').length,1);
    console.log('ok - sticky summary covers an action only after selection with larger text');
    // The total bar can be short and never enlarge the page while
    // both a label in it and the active control below it are cut off.
    fs.writeFileSync(path.join(root, 'short.html'), `<!doctype html>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>body{margin:0}main{padding-top:18rem;min-height:1100px}button{padding:10px}
       aside{position:fixed;inset:auto 0 0;height:6rem;background:white}
       aside a{display:block;width:max-content;margin-left:6rem;font:1rem Arial;white-space:nowrap}
       .scroll{overflow-x:auto;height:2rem}.closed{transform:translateX(100%)}</style>
      <main><button id="open">Select</button><button id="scroll">List</button><button id="closed">Other</button></main>
      <aside hidden><a href="#open">Review private seats</a></aside>
      <script>
        document.addEventListener('click',e=>{
          const panel=document.querySelector('aside');
          panel.className=e.target.id;
          panel.hidden=false;
        });
      </script>`);
    const brief = await test(['short.html','--at','320','--json',
      ...another('short-open', [['tap','#open'],['see','#open']]),
      ...another('short-scroll', [['tap','#scroll'],['see','#scroll']]),
      ...another('short-closed', [['tap','#closed'],['see','#closed']])
    ],0);
    const detail = JSON.parse(brief.stdout).views[0];
    const check = detail.tasks.map(t=>t.reflow.map(c=>[c.extra,c.dock?.depth,c.clipped?.where]));
    const fine = [0,undefined,undefined];
    assert.deepEqual(check,[[fine,fine,[0,192,'fixed control']],[fine,fine,fine],[fine,fine,fine]]);
    assert.equal(detail.tasks[0].reflow[2].dock.focus,true);
    assert(!brief.stdout.includes('Review private seats'));
    console.log('ok - fixed control and keyboard obstruction at 2x, including a bar below one third of the screen');
    // Shop dialogs can fill the phone or sit away from its edges. A
    // summary can cover a selected option while the page itself still fits.
    fs.writeFileSync(path.join(root, 'basket.html'), `<!doctype html>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>body{margin:0}button{padding:9px}
        dialog{width:280px;height:560px;border:0;padding:0}
        header{position:sticky;top:0;height:4rem;background:white;z-index:2}
        #size{position:absolute;left:40px;top:92px;height:34px;width:175px}
        article{height:1050px}.deep #size{top:220px}
      </style>
      <button id="buy">Add</button><button id="keep">Leave focus</button><button id="deep">See details</button>
      <dialog><header><button autofocus>Close</button></header><article>
      <button id="size">Private format</button></article></dialog>
      <script>
        document.addEventListener('click',e=>{
          const dlg=document.querySelector('dialog');
          dlg.className=e.target.id;
          dlg.showModal();
          if(e.target.id!=='keep')document.querySelector('#size').focus();
        });
      </script>`);
    const basket=await test(['basket.html','--at','320','--json',
      ...another('basket-buy',[['tap','#buy'],['see','#size:focus']]),
      ...another('basket-keep',[['tap','#keep'],['see','header button:focus']]),
      ...another('basket-room',[['tap','#deep'],['see','#size:focus']])
    ],0);
    const baskets=JSON.parse(basket.stdout).views[0].tasks;
    assert.deepEqual(baskets.map(t=>t.reflow.map(c=>!!c.dock)),[[false,false,true],[false,false,false],[false,false,false]]);
    const onTop=baskets[0].reflow[2].dock;
    assert.equal(onTop.edge,'top');
    assert.equal(onTop.depth,128);
    assert.equal(onTop.focus,true);
    assert(!basket.stdout.includes('Private format'));
    console.log('ok - a dialog only reports an action under its own sticky bar when that action has focus');
    const layered = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<div style="position:relative;width:240px;height:80px">' +
      '<button id="picture" style="position:absolute;inset:0"></button>' +
      '<div style="position:absolute;inset:0;pointer-events:none"><span id="caption">Train arriving</span></div></div>' +
      '<output id="during"></output>' +
      '<div style="position:relative"><span id="behind" style="pointer-events:none">Gone</span>' +
      '<div style="position:absolute;inset:0;background:#222"></div></div>' +
      '<script>picture.onclick=()=>during.textContent=getComputedStyle(caption).pointerEvents</script>';
    fs.writeFileSync(path.join(root, 'captions.html'), layered);
    const overlay = another('overlay', [['see','#caption','Train arriving'],['tap','#picture',12,10],['see','#during','none']]);
    const covered = another('covered', [['see','#behind','Gone']]);
    const passive = another('passive', [['tap','#caption'],['see','#caption']]);
    const frames = await test(['captions.html','--quick', ...overlay, ...covered, ...passive, '--json'], 1);
    for (const v of JSON.parse(frames.stdout).views) {
      assert.deepEqual(v.tasks.map(t=>t.completed), [3,0,0]);
    }
    console.log('ok - see pass-through captions, reject covered ones and leave real hit testing intact');

    const swatches = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<style>label{display:block;position:relative;font-size:20px;padding:12px;width:210px}' +
      'input,b{position:absolute;inset:0;width:100%;height:100%;margin:0}input{opacity:0}b{background:blue}</style>' +
      '<label id="warm"><span>Ivory</span><input type="radio"></label>' +
      '<label id="dot"><span>Dots</span><input type="checkbox"></label>' +
      '<label id="cold"><span>Hidden</span><b></b><input type="radio"></label>' +
      '<label id="other"><span>Other</span><input type="radio" hidden><input type="radio"></label>';
    fs.writeFileSync(path.join(root, 'swatches.html'), swatches);
    const choose = another('choose', [['tap','#warm'],['see','#warm:has(:checked)','Ivory'],
      ['tap','#dot'],['see','#dot:has(:checked)','Dots']]);
    const hiddenText = another('hidden-text', [['see','#cold','Hidden']]);
    const foreign = another('foreign', [['see','#other','Other']]);
    const swatchTest = await test(['swatches.html','--quick', ...choose, ...hiddenText, ...foreign, '--json'], 1);
    for (const v of JSON.parse(swatchTest.stdout).views) {
      assert.deepEqual(v.tasks.map(t=>t.completed), [4,0,0]);
    }
    console.log('ok - see transparent native swatch labels, reject unrelated controls and intervening covers');

    const rings = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<style>div{position:relative;width:180px;height:180px}button,i{position:absolute;inset:0;border-radius:50%}' +
      'i{background:black}#month{inset:19%}</style>' +
      '<div><button id="day">Day</button><button id="month">Month</button></div>' +
      '<div><button id="buried">Hidden</button><i></i></div>';
    fs.writeFileSync(path.join(root, 'rings.html'), rings);
    const edge = another('ring', [['key','Tab'],['see','#day:focus'],['tap','#day'],['see','#day']]);
    const obscured = another('centre', [['key','Tab'],['see','#day:focus-visible','Day']]);
    const buried = another('buried', [['key','Tab'],['key','Tab'],['key','Tab'],['see','#buried:focus']]);
    const ringReport = await test(['rings.html','--quick', ...edge, ...obscured, ...buried, '--json'], 1);
    for (const v of JSON.parse(ringReport.stdout).views) {
      assert.deepEqual(v.tasks.map(t=>t.completed), [2,1,3]);
      assert(v.findings.some(f => f.code === 'task' && /point is covered/.test(f.what)));
    }
    console.log('ok - focus on an exposed ring without allowing covered taps, text or controls');

    const quiet = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<button id="advance">Next</button><p id="one" style="line-height:24px;white-space:pre;height:24px;overflow:hidden">First row\nHidden row</p>' +
      '<div id="item" style="height:270px;overflow:auto"><div style="padding:196px 0 640px">In transit</div></div>' +
      '<script>document.getElementById("advance").onclick=()=>{' +
      'const box=document.getElementById("item"); const id=setInterval(()=>{' +
      'box.scrollTop+=12;if(box.scrollTop>=300)clearInterval(id)},22)}</script>';
    fs.writeFileSync(path.join(root, 'settle.html'), quiet);
    const clipped = another('clipped', [['see','#one','First row'],['see','#one','Hidden row']]);
    const moving = another('moving', [['tap','#advance'],['see','#item','In transit']]);
    const uncertain = await test(['settle.html','--quick', ...clipped, ...moving, '--json'], 1);
    for (const v of JSON.parse(uncertain.stdout).views) {
      assert.deepEqual(v.tasks.map(t=>t.completed), [1,1]);
      assert.equal(v.findings.filter(f => f.code === 'task' && f.level === 'fix').length, 2);
    }
    console.log('ok - hidden second line and a label that scrolls out of a panel before it settles');

    // A control can pass on entry and reveal a low-contrast label or an
    // oversize result. Keep transient text and element IDs out of the report.
    const tint = '<!doctype html><html lang="en"><title>Colours</title>' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<style>body{background:white;color:#111}button{padding:10px}' +
      '.green{background:#385f00;color:white}a{color:#465258}p{margin:0}</style>' +
      '<button id="theme" onclick="document.body.classList.toggle(\'green\')">Preview</button>' +
      '<p><a id="secretExample" href="#theme">Unpublished author</a></p>' +
      '<button id="more" onclick="document.querySelector(\'p\').style.width=\'680px\'">Widen</button>' +
      '<footer style="margin-top:110vh"><p style="color:#385f00">Offscreen</p></footer>';
    fs.writeFileSync(path.join(root, 'tint.html'), tint);
    const color = another('color', [['tap','#theme'],['see','#theme'],['see','p a']]);
    const wider = another('wide', [['tap','#more'],['see','#more']]);
    const themeResult = await test(['tint.html','--at','320',...color,...wider,'--json'], 1);
    const tinted = JSON.parse(themeResult.stdout).views[0];
    assert.deepEqual(tinted.tasks.map(t => t.completed), [3, 2]);
    assert.deepEqual(tinted.findings.filter(f => f.code === 'contrast').map(f => f.where),
      ['task 1 step 2 p:nth-of-type(1) > a:nth-of-type(1)']);
    assert(tinted.findings.some(f => f.code === 'overflow' && f.where.startsWith('task 2 step 2 ')));
    assert.doesNotMatch(themeResult.stdout, /secretExample|Unpublished author/);
    // A choice above the fold can also recolor copy in a distant section.
    // Keep the regular quick check scoped to the current viewport.
    const allColors = await test(['tint.html','--at','320','--full',...color,'--json'], 0);
    const allIssues = JSON.parse(allColors.stdout).views[0].findings;
    assert.deepEqual(allIssues.filter(f => f.code === 'contrast').map(f => f.where),
      ['step 2 p:nth-of-type(1) > a:nth-of-type(1)', 'step 2 footer:nth-of-type(1) > p:nth-of-type(1)']);
    assert.doesNotMatch(allColors.stdout, /secretExample|Unpublished author|Offscreen/);
    console.log('ok - checkpoints catch changed colors, including lower sections with --full, and new overflow');

    const later = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<button id="first">Start</button><div style="height:130vh"></div>' +
      '<section style="height:180px;overflow:auto"><div style="height:115vh"></div>' +
      '<button disabled id="pay">Ready to copy</button><div style="height:72vh"></div></section>' +
      '<div style="height:115vh"></div><a id="letter" href="mailto:hello@studio.example">Draft</a>' +
      '<div style="height:118vh"></div><button id="end">Return</button>' +
      '<script>document.getElementById("end").onclick=e=>{e.target.textContent="Changed"}</script>';
    fs.writeFileSync(path.join(root, 'later.html'), later);
    const readBelow = another('read', [['scroll','#pay'],['see','#pay:disabled','Ready to copy'],
      ['scroll','#letter'],['see','#letter[href^="mailto:"]','Draft'],
      ['scroll','#end'],['see','#end','Return'],['tap','#end'],['see','#end','Changed']]);
    const noMove = another('no-move', [['see','#pay:disabled']]);
    const multiple = another('multiple', [['scroll','button'],['see','#first']]);
    const scrolled = await test(['later.html','--quick', ...readBelow, ...noMove, ...multiple, '--json'], 1);
    for (const v of JSON.parse(scrolled.stdout).views) {
      assert.deepEqual(v.tasks.map(t=>t.completed), [8,0,0]);
      assert(v.findings.some(f => f.code === 'task' && /outside the view/.test(f.what)));
      assert.deepEqual(v.tasks[0].checkpoints, [2,4,6,8]);
      assert.equal(v.findings.filter(f => f.code === 'task' && f.level === 'fix').length, 2);
    }
    const activate = another('activate', [['scroll','#letter'], ['tap','#letter'], ['see','#first']]);
    const links = await test(['later.html','--quick', ...activate, '--json'], 1);
    for (const v of JSON.parse(links.stdout).views) {
      assert.equal(v.task.completed, 1);
      assert(v.findings.some(f => f.code === 'task' && /Use a local control/.test(f.what)));
    }
    console.log('ok - scroll nested content, inspect a mail link without activating it and reject ambiguous targets');

    const sheets = files => {
      for (const name of files) {
        const image = fs.readFileSync(path.join(root, '.taste-skill', 'look', name));
        assert.equal(image.readUInt16BE(), 0xffd8);
        assert(image.length > 3000);
      }
    };
    fs.writeFileSync(path.join(root, 'route.html'), page.replace('Waiting', 'Pair').replace('</script>',
      'if(location.hash==="#pair/a/b") q("#queue").textContent="Reopened";</script>'));
    const deepLink = another('pair', [['see','#queue','Reopened'],['tap','#open'],['see','dialog[open]']]);
    const opened = await test(['route.html#pair/a/b', '--quick', ...deepLink, '--json'], 0);
    assert.deepEqual(JSON.parse(opened.stdout).views.map(v=>v.task.completed), [3,3]);
    assert(!opened.stdout.includes('pair/a/b'));
    const kept = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<button id="keep">Save</button><p id="state"></p><input id="note"><script>' +
      'const q=s=>document.querySelector(s);' +
      'if(location.hash!=="#draft" || sessionStorage.getItem("tab"))throw Error("wrong tab");' +
      'sessionStorage.setItem("tab","1");' +
      'q("#state").textContent=localStorage.getItem("note")||"No note";' +
      'q("#keep").onclick=()=>{localStorage.setItem("note",q("#note").value);' +
      'q("#state").textContent="Saved";location.hash="different"}</script>';
    fs.writeFileSync(path.join(root, 'saved.html'), kept);
    const visit = another('revisit', [['see','#state','No note'],['tap','#note'],['type',prompt],
      ['tap','#keep'],['see','#state','Saved'],['reopen'],['see','#state',prompt],
      ['tap','#note'],['type','New'],['tap','#keep'],['see','#state','Saved']]);
    const again = await test(['saved.html#draft', '--quick', ...visit, ...visit, '--json'], 0);
    for (const v of JSON.parse(again.stdout).views) {
      assert.deepEqual(v.tasks.map(t=>t.completed), [11,11]);
      for (const task of v.tasks) assert.deepEqual(task.checkpoints,[1,5,7,11]);
    }
    assert(!again.stdout.includes(prompt) && !again.stdout.includes('#draft'));
    sheets(['story.jpg', 'task-2.jpg']);
    console.log('ok - reopen the original entry in a new tab, storage shared within a task only');
    // Tab can pan a phone inside the layout. Coordinates for dispatch and
    // elementFromPoint then have different origins. Preview starts off screen.
    const zoom = `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=2">
<title>Listening guide</title>
<style>body{margin:0;height:400vh}
      button{position:absolute;top:170vh;right:4vw;width:120px;height:60px;touch-action:none}
      p{position:absolute;right:4vw;top:50px;margin:0}</style>
<p>Preview</p><button id="play">Play</button>
<script>const b=document.querySelector('button')
b.onclick=()=>b.textContent='Playing'
b.ontouchmove=()=>b.textContent='Moved'</script>`;
    fs.writeFileSync(path.join(root, 'pan.html'), zoom);
    const pan = another('pan', [['key','Tab'], ['see','#play:focus'], ['tap','#play'],
      ['see','#play','Playing'], ['drag','#play',10,50,90,50], ['see','#play','Moved']]);
    const outside = another('outside', [['see','p','Preview']]);
    const zoomed = await test(['pan.html','--at','390', ...pan, ...outside, '--json'], 1);
    assert.deepEqual(JSON.parse(zoomed.stdout).views[0].tasks.map(t => t.completed), [6,0]);
    console.log('ok - tap and drag after focus pans a scaled viewport, reject text outside it');

    // The positions refer to the full surface at each responsive size. Use actual
    // pointer input. A touch task dispatched with mouse events won't pass.
    const board = page.replace('</html>',
      '<style>#art,#wall{display:block;position:relative;touch-action:none;width:80vw;height:160px;background:#eda}' +
      '#wall button{position:absolute;inset:30% 40%}</style>' +
      '<div style="height:140vh"></div><div id="art"></div><p id="mark">Empty</p>' +
      '<form id="wall"><button>Send</button></form><script>' +
      'const art=q("#art"), mark=q("#mark");let moved=0;let start;' +
      'art.onpointerdown=e=>{start=e; moved=0; art.setPointerCapture(e.pointerId)};' +
      'art.onpointermove=e=>{if(e.buttons===1)moved++};' +
      'art.onpointerup=e=>{const box=art.getBoundingClientRect();' +
      'if(e.pointerType!==(innerWidth<600?"touch":"mouse"))return;' +
      'if(moved>1 && (start.x-e.x)/box.width>.59 && (start.y-e.y)/box.height>.49)mark.textContent="Turned";' +
      'if(!moved&&(e.x-box.left)/box.width<.12&&(e.y-box.top)/box.height>.88)mark.textContent="Near corner"};' +
      '</script></html>');
    fs.writeFileSync(path.join(root, 'art.html'), board);
    const gesture = another('turn', [['tap','#art',10,90],['see','#mark','Near corner'],
      ['drag','#art',85,80,20,20],['see','#mark','Turned']]);
    const throughSubmit = another('submit', [['drag','#wall',10,50,90,50],['see','#mark']]);
    const moved = await test(['art.html', '--quick', ...gesture, ...throughSubmit, '--json'], 1);
    for (const view of JSON.parse(moved.stdout).views) {
      assert.deepEqual(view.tasks.map(t => t.completed), [4,0]);
      const failed = view.findings.filter(f => f.level === 'fix');
      assert.equal(failed.length, 1);
      assert.match(failed[0].what, /submissions/);
    }
    assert(!moved.stdout.includes('Near corner'));
    const tiny = await test(['art.html', '--at', '320', '--strip', ...gesture, '--json'], 0);
    const focused = JSON.parse(tiny.stdout);
    assert.equal(focused.views.length, 1);
    const [narrow] = focused.views;
    assert.deepEqual([narrow.width,narrow.height,narrow.reduced,narrow.task.completed], [320,720,true,4]);
    assert.equal(narrow.image, '320x720.jpg');
    assert(narrow.frames.length > 1);
    assert.deepEqual(focused.taskSheets, ['task-1.jpg']);
    sheets([narrow.image, 'story.jpg', ...focused.taskSheets]);
    console.log('ok - relative taps and diagonal drags on desktop and phone, blocked path through submit');
    const quote = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<label>Length <input id="cm" type="number" step="0.5"></label><output></output>' +
      '<label>Fixed <input id="fixed" type="number" readonly></label>' +
      '<script>document.oninput=e=>document.querySelector("output").value=e.target.value+" cm"</script>';
    fs.writeFileSync(path.join(root, 'quote.html'), quote);
    const length = another('length', [['tap','#cm'],['type','245.5'],['see','output','245.5 cm']]);
    const units = another('units', [['tap','#cm'],['type','245 cm'],['see','output']]);
    const fixed = another('fixed', [['tap','#fixed'],['type','12'],['see','output']]);
    const input = await test(['quote.html', '--quick', ...length, ...units, ...fixed, '--json'], 1);
    for (const v of JSON.parse(input.stdout).views) {
      assert.deepEqual(v.tasks.map(t => t.completed), [3, 1, 1]);
      const failed = v.findings.filter(f => f.code === 'task');
      assert.equal(failed.length, 2);
      assert.match(failed[0].what, /decimal/);
      assert.match(failed[1].what, /editable/);
    }
    console.log('ok - type a decimal in a native number input, reject units and read-only fields');

    const range = '<!doctype html><html lang="en"><title>Time</title>' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<label>Time <input type="range" id="delay"></label><output>50</output>' +
      '<script>const s=document.querySelector("input");s.oninput=()=>document.querySelector("output").value=s.value;' +
      'if(innerWidth<600)s.onpointerdown=()=>setTimeout(()=>s.blur(),40)</script></html>';
    fs.writeFileSync(path.join(root, 'range.html'), range);
    const home = another('home', [['tap','#delay'],['key','Home'],['see','output','0 ms']]);
    const tab = another('tab', [['key','Tab'],['see','#delay:focus'],['key','End'],['see','output','100']]);
    const slider = await test(['range.html', '--quick', ...home, ...tab, '--json'], 1);
    for (const v of JSON.parse(slider.stdout).views) {
      assert.deepEqual(v.tasks.map(t => t.completed), [2, 4]);
      const failed = v.findings.filter(f => f.code === 'task');
      assert.equal(failed.length, 1);
      assert.equal(failed[0].what.includes('slider'), v.width === 390);
    }
    // A real Home key on touch with no focused slider scrolls back to the top.
    // The value then exists but the entire result is beyond the visual viewport.
    fs.writeFileSync(path.join(root, 'range-scroll.html'), range.replace('<label>', '<div style="height:230vh"></div><label>'));
    const away = another('away', [['scroll','#delay'], ['tap','#delay'], ['key','Home'], ['see','output','0']]);
    const pannedRange = await test(['range-scroll.html', '--quick', ...away, '--json'], 1);
    for (const v of JSON.parse(pannedRange.stdout).views) {
      const failed = v.findings.filter(f => f.code === 'task');
      if (v.width === 390) {
        assert.equal(v.task.completed, 3);
        assert.match(failed[0].what, /outside the view.*slider/);
      } else {
        assert.equal(v.task.completed, 4);
        assert.equal(failed.length, 0);
      }
    }
    console.log('ok - explain a missed slider key on touch even after Home scrolls away');

    const pick = another('pick', [['tap','label:has(#choice)'],['see','#picked','Warm']]);
    const hidden = another('hidden', [['tap','#choice'],['see','#picked','Warm']]);
    write(valid);
    const batch = await test(['index.html', '--quick', ...plan, ...hidden, ...pick, '--json'], 1);
    const report = JSON.parse(batch.stdout);
    assert.deepEqual(report.taskSheets, ['story.jpg', 'task-2.jpg', 'task-3.jpg']);
    sheets(report.taskSheets);
    assert(!batch.stdout.includes(prompt) && !batch.stdout.includes('Warm finish'));
    for (const view of report.views) {
      assert(!view.task);
      assert.deepEqual(view.tasks.map(t => t.completed), [9,0,2]);
      assert.deepEqual(view.tasks[2].checkpoints, [2]);
      const broken = view.findings.filter(f => f.level === 'fix');
      assert.equal(broken.length, 1);
      assert.match(broken[0].where, /task 2 step 1/);
      assert.match(broken[0].what, /visible label/);
    }
    const combo = await test(['index.html', '--strip', ...pick, '--json'], 0);
    const proof = JSON.parse(combo.stdout);
    assert.deepEqual(proof.taskSheets, ['task-1.jpg']);
    sheets(['story.jpg', ...proof.taskSheets]);
    assert.deepEqual(proof.views.map(v => v.task?.completed), [2,2,undefined,undefined,undefined]);
    assert(proof.views.slice(0,2).every(v => v.frames.length > 1));
    assert(proof.views.every(v => !v.findings.some(f => f.level === 'fix')));
    console.log('ok - fresh state per workflow, numbered sheets, failure isolation and preserved scroll views');

    // Each run uses keyboard input and comes back to the same origin. Losing
    // foreground focus or sharing a storage area would change the result.
    fs.writeFileSync(path.join(root, 'shortlist.html'), '<!doctype html><html lang="en">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Shortlist</title>' +
      '<label>Item <input id="item"></label><button id="keep">Keep</button><p id="saved"></p>' +
      '<script>const item=document.getElementById("item"), saved=document.getElementById("saved");' +
      'saved.textContent=localStorage.getItem("value") || "Empty";' +
      'document.getElementById("keep").onclick=()=>{' +
      'if(!document.hasFocus()||document.hidden)return;' +
      'localStorage.setItem("value",item.value);saved.textContent=item.value}</script></html>');
    const separate = ['Pine','Silk','Blue'].flatMap((value, i) => another('keep-' + i, [
      ['see','#saved','Empty'], ['tap','#item'], ['type', value], ['key','Tab'],
      ['see','#keep:focus'], ['key','Space'], ['see','#saved',value], ['reopen'], ['see','#saved',value]
    ]));
    const items = await test(['shortlist.html','--quick', ...separate,'--json'], 0);
    const saved = JSON.parse(items.stdout);
    for (const v of saved.views) {
      assert.deepEqual(v.tasks.map(t => t.completed), [9,9,9]);
      assert(v.elapsedMs >= v.inspectMs);
    }
    assert(saved.views.reduce((n, v) => n + v.elapsedMs, 0) <= saved.sampledMs);
    console.log('ok - independent input, keyboard focus and persisted choice per workflow and width');

    // Sentinel receiving zero requests matters as much as the client's blocked-request notice.
    let hits = 0;
    const other = createStaticServer(root);
    other.on('request', req => {
      // Some IDEs fetch only the favicon as soon as any loopback port opens.
      // Count all fixture traffic, including any page-originated icon request.
      if (req.method === 'GET' && req.url === '/favicon.ico' && !req.headers.origin && !req.headers.referer) return;
      hits++;
    });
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
      const together = await test(['index.html', '--strip', '--quick', ...pick, ...plan], 0);
      assert.match(together.stdout, /Task 1 .*task-1\.jpg/);
      assert.match(together.stdout, /Task 2 .*task-2\.jpg/);
      assert.match(together.stdout, /REVIEW offline/);
      fs.writeFileSync(path.join(root, 'index.html'), blocked.replace(
        'if (localStorage.getItem("arrived")) throw Error("stored state leaked between widths");',''));
      const repeated = await task([['see','#probe'],['reopen'],['tap','#probe'],['see','#queue','Blocked']], 0);
      assert(repeated.every(view => view.findings.some(f => f.code === 'offline')));
      assert.equal(hits, 0);
    } finally {
      // The sentinel has seen no request. A browser or local preview may still
      // have a speculative TCP connection open. Match serveFolder's shutdown.
      await new Promise(resolve => {
        other.close(resolve);
        other.closeAllConnections();
      });
    }
    console.log('ok - request guard blocks writes and a second local origin');
  }
} finally {
  await fs.promises.rm(root, { recursive: true, force: true, maxRetries: 6, retryDelay: 200 });
}

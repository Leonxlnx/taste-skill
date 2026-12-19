// node tests/look-motion.mjs [--no-browser]. A trusted local page with two color fields.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Script } from 'node:vm';
import { setTimeout as pause } from 'node:timers/promises';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { serveFolder } from '../skills/taste-skill/scripts/lib/serve.mjs';
import { samples } from '../skills/taste-skill/scripts/lib/look-motion.mjs';
import { runCheck } from './run-check.mjs';

const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-motion-'));
const script = fileURLToPath(new URL('../skills/taste-skill/scripts/look.mjs', import.meta.url));
const run = async (args, code) => {
  const r = await runCheck([script, ...args], root, 165000);
  assert.equal(r.status, code, [args.join(' '), r.stderr, r.error, r.stdout].join('\n'));
  return r.stdout;
};
const folder = name => path.join(root, '.taste-skill', 'look', name);
const read = name => JSON.parse(fs.readFileSync(path.join(folder(name), 'report.json')));
const write = (file, content) => fs.writeFileSync(path.join(root, file), content);
const html = '<!doctype html><html lang="en"><title>Scroll trial</title><meta name="viewport" content="width=device-width, initial-scale=1">';
const test = html + `
  <style>body{margin:0;height:3600px;color:white;background:linear-gradient(#163d6d 810px,#f9ac6b 811px)}
  h1{margin:0;padding:24px}button{padding:18px}</style>
  <h1>Two colors</h1><button id="check" onclick="this.textContent='Ready'">Test</button>
  <button style="position:fixed;inset:72% 0 auto;width:100%;height:9vh;padding:0"
    ontouchstart="throw Error('Swipe started on a control')">Open full print</button>
  <script>
    addEventListener('scroll', () => { if (scrollY) localStorage.setItem('test', 'recorded') });
    if (localStorage.getItem('test')) throw Error('New workflow had old storage');
  </script>`;

// Decode the entire animation in the browser. Inspect the first and last actual
// pixels and their timing. No judgment about performance from a headless capture.
async function decode(data) {
  const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
  const decoder = new ImageDecoder({ type: 'image/webp', data: bytes });
  await decoder.tracks.ready;
  await decoder.completed;
  const { frameCount, animated } = decoder.tracks.selectedTrack;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const result = [];
  for (let frameIndex = 0; frameIndex < frameCount; frameIndex++) {
    const { image } = await decoder.decode({ frameIndex });
    g.drawImage(image, 0, 0, 1, 1);
    const [r, , b] = g.getImageData(0, 0, 1, 1).data;
    result.push([image.timestamp / 1000, image.duration / 1000, image.displayWidth, image.displayHeight, r - b]);
    image.close();
  }
  decoder.close();
  return { animated, result };
}

// Exercise the offline viewer with the actual recordings, including file
// selection, timing, frame isolation and an invalid replacement.
async function review(call, inputs) {
  const view = path.join(root, 'replay.html');
  const files = inputs.map(([name, v]) => path.join(folder(name), v.motion.file));
  const readPage = async (fn) => {
    const r = await call('Runtime.evaluate', {
      expression: '(' + fn.toString() + ')()', returnByValue: true, awaitPromise: true
    });
    assert(!r.exceptionDetails, r.exceptionDetails?.exception?.description);
    return r.result.value;
  };
  const waitFor = async (fn) => {
    const end = Date.now() + 8000;
    while (Date.now() < end) {
      if (await readPage(fn)) return;
      await pause(40);
    }
    assert.fail('Viewer did not reach ' + fn);
  };
  await call('Page.navigate', { url: pathToFileURL(view).href });
  await waitFor(() => document.readyState === 'complete' && !!document.querySelector('#files'));
  const { root: doc } = await call('DOM.getDocument', {});
  const { nodeId } = await call('DOM.querySelector', { nodeId: doc.nodeId, selector: '#files' });
  await call('DOM.setFileInputFiles', { nodeId, files });
  await waitFor(() => !document.getElementById('player').hidden);
  assert.deepEqual(await readPage(() => clips.map(c => [c.frames.length, c.frames.at(-1).time])),
    inputs.map(([, v]) => [v.motion.frames, v.motion.elapsedMs]));
  // Sample the composited viewer. A pinned copy of the exact frame should
  // cancel to black. The final field has a different color in every fixture.
  const difference = async end => {
    const ready = await readPage(end ? async () => {
      move(times.length - 1);
      await clips[0].image.decode();
      return true;
    } : async () => {
      move(0);
      document.getElementById('pin').click();
      document.getElementById('diff').click();
      await Promise.all([clips[0].image.decode(), clips[0].ref.decode()]);
      return true;
    });
    assert(ready);
    const clip = await readPage(() => {
      const { image } = clips[0];
      const r = image.getBoundingClientRect();
      const f = Math.min(r.width / image.naturalWidth, r.height / image.naturalHeight);
      return { x: Math.floor(r.x + r.width / 2 - image.naturalWidth * f * .2),
        y: Math.floor(r.y + r.height / 2 + image.naturalHeight * f * .1), width: 8, height: 8, scale: 1 };
    });
    const { data } = await call('Page.captureScreenshot', { format: 'png', clip });
    const rgb = await call('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression:
      "(async()=>{const bytes=Uint8Array.from(atob('" + data + "'),c=>c.charCodeAt(0));" +
      "const img=await createImageBitmap(new Blob([bytes],{type:'image/png'}));" +
      "const g=document.createElement('canvas').getContext('2d');g.drawImage(img,0,0,1,1);img.close();" +
      "return Array.from(g.getImageData(0,0,1,1).data).slice(0,3)})()" });
    assert(!rgb.exceptionDetails, rgb.exceptionDetails?.exception?.description);
    return Math.max(...rgb.result.value);
  };
  assert(await difference(false) < 4, 'identical frames should be black');
  assert(await difference(true) > 40, 'the field changed color');
  assert(await readPage(() => {
    document.getElementById('pin').click();
    move(0);
    return document.getElementById('diff').disabled && !document.getElementById('stage').classList.contains('changes');
  }));
  assert(await readPage(async () => {
    const hit = id => document.getElementById(id).click();
    hit('pin');
    const before = clips.map(c => c.image.src);
    hit('next');
    if (!clips.some((c, i) => c.image.src !== before[i]) || clips.some((c, i) => c.ref.src !== before[i])) return false;
    hit('prev');
    if (clips.some((c, i) => c.image.src !== before[i])) return false;
    hit('pin');
    const seek = document.getElementById('seek');
    seek.value = seek.max;
    seek.dispatchEvent(new Event('input'));
    await Promise.all(clips.map(c => c.image.decode()));
    return clips.every(c => c.ref.hidden && c.image.src === c.frames.at(-1).url &&
      c.image.naturalWidth === c.width && c.image.naturalHeight === c.height);
  }));
  await call('DOM.setFileInputFiles', { nodeId, files: [path.join(root, 'blank.html')] });
  await waitFor(() => !document.getElementById('error').hidden);
  assert.equal(await readPage(() => document.querySelectorAll('#stage figure').length), inputs.length);
}

async function verify(inputs) {
  const blank = path.join(root, 'blank.html');
  write('blank.html', html);
  const local = await serveFolder(root, { from: 5460, to: 5479 });
  let b;
  try {
    b = startChrome({ args: [...CPU_GL, '--disable-background-networking'] });
    await b.ready;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => b.call(method, params, sessionId);
    await call('Page.enable', {});
    let loaded = false;
    const off = b.on(e => { if (e.sessionId === sessionId && e.method === 'Page.loadEventFired') loaded = true; });
    await call('Page.navigate', { url: local.url(blank) });
    const end = Date.now() + 12000;
    while (!loaded && Date.now() < end) await pause(40);
    off();
    assert(loaded);
    for (const [name, { motion: m, width, height }] of inputs) {
      const file = fs.readFileSync(path.join(folder(name), m.file));
      assert.equal(file.toString('ascii', 0, 4), 'RIFF');
      assert.equal(file.readUInt32LE(4) + 8, file.length);
      const expression = '(' + decode.toString() + ')("' + file.toString('base64') + '")';
      const answer = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      assert(!answer.exceptionDetails, answer.exceptionDetails?.exception?.description);
      const { animated, result } = answer.result.value;
      assert(animated && result.length === m.frames && result.length >= 2 && result.length <= 100);
      assert(Math.abs(result[0][2] / result[0][3] - width / height) < .02);
      assert(result[0][2] <= 816 && result[0][3] <= 888);
      assert.equal(result[0][0], 0);
      assert.equal(result.at(-1)[0], m.elapsedMs);
      assert.equal(result.at(-1)[1], 700);
      assert(result.every(([ms, length], i) => length > 0 && (!i || ms === result[i - 1][0] + result[i - 1][1])));
      const sign = m.range === 'task' ? 1 : Math.sign(m.end - m.start);
      assert(result[0][4] * sign < -20 && result.at(-1)[4] * sign > 20, 'wrong color order in ' + m.file);
    }
    await review(call, inputs.slice(0, 2));
    await review(call, inputs.slice(-1));
  } finally {
    try { if (b) await b.close(); } finally { await local.close(); }
  }
}

try {
  const viewer = fs.readFileSync(new URL('../tools/replay.html', import.meta.url), 'utf8');
  assert.match(viewer, /default-src 'none'; img-src blob:/);
  assert.doesNotMatch(viewer, /<script[^>]+\bsrc=|\bfetch\(|\bXMLHttpRequest\b/);
  new Script(viewer.split('<script>')[1].split('</script>')[0]);
  write('replay.html', viewer);
  const track = [0, 42, 87, 152, 401, 453, 507, 640, 690, 798, 832, 1100].map(ms => ({ ms }));
  assert.deepEqual(samples(track, 5).map(f => f.ms), [0, 152, 507, 832, 1100]);
  assert.deepEqual(samples(track.slice(0, 4), 6), track.slice(0, 4));
  assert.deepEqual(samples([{ ms: 0 }, { ms: 22 }, { ms: 26 }, { ms: 1100 }], 3).map(f => f.ms), [0, 26, 1100]);
  write('index.html', test);
  for (const range of ['0:31', '50:50', '300:-40', '0:1e2', '0:1000000', '20:200:400', '0', '../']) {
    await run(['index.html', '--motion', range], 2);
  }
  await run(['http://127.0.0.1:5460/', '--motion', '0:1000'], 2);
  await run(['--assets', 'here', '--motion', '0:1000'], 2);
  write('storage.json', JSON.stringify([['see','#check'],['reopen'],['see','#check']]));
  for (const args of [[], ['--task','storage.json'], ['--task','storage.json','--task','storage.json']]) {
    await run(['index.html', '--motion', 'task', ...args], 2);
  }
  assert(!fs.existsSync(folder('')));
  console.log('ok - timed sampling, direction, range and local input checks');

  if (!process.argv.includes('--no-browser')) {
    write('task.json', JSON.stringify([['tap', '#check'], ['see', '#check', 'Ready']]));
    const out = await run(['index.html', '--quick', '--motion', '0:950', '--task', 'task.json', '--name', 'forward'], 0);
    const f = read('forward');
    assert.equal(f.motionSheet, 'story.jpg');
    assert.deepEqual(f.taskSheets, ['task-1.jpg']);
    assert(!JSON.stringify(f).includes('recorded'));
    assert.equal(f.views.length, 2);
    for (const v of f.views) {
      const m = v.motion;
      assert.equal(m.file, v.width < 600 ? 'phone.webp' : 'desktop.webp');
      assert(m.start === 0 && Math.abs(m.end - 950) <= 24, JSON.stringify(m));
      assert(m.samples.length >= 2 && m.samples.length <= (v.width < 600 ? 6 : 9));
      assert(out.includes('Watch ' + m.file));
      assert.equal(v.task.completed, 2);
    }
    await run(['index.html', '--at', '377x755', '--strip', '--motion', '950:0', '--name', 'back'], 0);
    const r = read('back');
    assert.equal(r.motionSheet, 'motion.jpg');
    assert(fs.statSync(path.join(folder('back'), 'motion.jpg')).size > 2000);
    const [v] = r.views;
    assert.equal(v.motion.file, '377x755.webp');
    assert(v.frames.length > 4 && v.motion.start === 950 && v.motion.end < 24, JSON.stringify(v.motion));
    await run(['index.html', '--at', '812x405', '--motion', '0:999999', '--name', 'limit'], 0);
    const [cap] = read('limit').views;
    assert(cap.motion.file && cap.motion.end <= 3 * cap.height + 1 && cap.motion.end >= 3 * cap.height - 6, JSON.stringify(cap.motion));
    assert(cap.findings.some(f => f.code === 'motion'));
    await verify([...f.views.map(u => ['forward', u]), ['back', v], ['limit', cap]]);
    console.log('ok - forward and reverse, touch, wheel, real pixels and timestamps, tasks in separate storage');
    write('change.html', html + '<style>body{margin:0}button{width:100%;height:100vh;background:#153a64;color:white;transition:background .46s linear}</style>' +
      '<button id="check" onclick="this.style.backgroundColor=\'#bb4718\';this.textContent=\'Ready\'">Change</button>');
    const acted = await run(['change.html', '--quick', '--strip', '--motion', 'task', '--task', 'task.json', '--name', 'acted'], 0);
    const input = read('acted');
    assert.equal(input.motionSheet, 'motion.jpg');
    assert.deepEqual(input.taskSheets, ['task-1.jpg']);
    for (const p of input.views) {
      assert.equal(p.task.completed, 2);
      assert.equal(p.motion.range, 'task');
      assert.equal(p.motion.start, 0);
      assert.equal(p.motion.end, 0);
      assert(p.motion.samples.length >= 2 && acted.includes('Watch ' + p.motion.file));
    }
    write('wrong.json', JSON.stringify([['tap','#check'],['see','#check','Not there']]));
    await run(['change.html','--at','320','--motion','task','--task','wrong.json','--name','missed'], 1);
    const missed = read('missed');
    assert.deepEqual(missed.taskSheets, ['story.jpg']);
    assert.equal(missed.views[0].task.completed, 1);
    assert.equal(missed.views[0].motion.file, '320x720.webp');
    await verify([...input.views.map(p => ['acted', p]), ['missed', missed.views[0]]]);
    console.log('ok - record a mouse and touch task on a stationary page, inspect delivered WebP pixels');
    write('flat.html', html + '<h1>Stationary</h1>');
    const missing = await run(['flat.html', '--at', '320', '--motion', '0:800', '--name', 'short'], 0);
    assert(missing.includes('REVIEW motion') && !missing.includes('Watch '));
    assert(!read('short').views[0].motion.file && !fs.existsSync(path.join(folder('short'), '320x720.webp')));
    write('blocked.html', html + '<main style="touch-action:none;height:1900px"><h1>Control</h1></main>');
    await run(['blocked.html', '--at', '390', '--motion', '0:800', '--name', 'blocked'], 0);
    const [blocked] = read('blocked').views;
    assert(!blocked.motion.file && blocked.findings.some(f => f.code === 'motion'));
    console.log('ok - no invented playback for static pages or swallowed swipes');
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}

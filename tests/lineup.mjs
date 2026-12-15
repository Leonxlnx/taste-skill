// node tests/lineup.mjs [--no-browser]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Script } from 'node:vm';
import { CPU_GL, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';

const tool = fileURLToPath(new URL('../tools/lineup.mjs', import.meta.url));
const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-lineup-'));
const out = path.join(root, '.taste-skill/lineup.html');
const run = (args, status = 0) => {
  const r = spawnSync(process.execPath, [tool, ...args], { cwd: root, windowsHide: true, encoding: 'utf8', timeout: 10000 });
  assert.equal(r.status, status, r.stderr);
  return r.stdout + r.stderr;
};
const sentinel = '</script><img src="private-input" onerror="badIdea()">';
const save = (file, views) => fs.writeFileSync(path.join(root, file), JSON.stringify({
  format: 'taste-look/1', views, private: sentinel
}));
const shape = {
  heading: [3, 5, 64, 12], media: [12, 24, 80, 60], action: [3, 86, 20, 6],
  menu: [[4, 1, 8, 3], [68, 1, 12, 3], [84, 1, 12, 3]],
  tones: Array(24).fill(17), untrusted: sentinel, question: sentinel, accent: 2
};
const view = (width, height, shape) => ({ width, height, shape, image: sentinel });
const sample = [view(1440, 900, shape), view(390, 844, { ...shape, tones: undefined })];

async function browserTest() {
  const b = startChrome({ base: root, args: [...CPU_GL, '--disable-background-networking'] });
  try {
    await b.ready;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => b.call(method, params, sessionId);
    const get = async expression => {
      const r = await call('Runtime.evaluate', { expression, returnByValue: true });
      assert(!r.exceptionDetails, r.exceptionDetails?.exception?.description);
      return r.result.value;
    };
    await call('Page.navigate', { url: pathToFileURL(out).href });
    const limit = Date.now() + 5000;
    while (!(await get('!!document.querySelector("#grid button")'))) {
      if (Date.now() > limit) assert.fail('Missing comparison');
      await pause(40);
    }
    const test = () => {
      const el = id => document.getElementById(id);
      const click = q => document.querySelector(q).click();
      const p = el('drawing');
      const read = () => Array.from(p.getContext('2d').getImageData(130, 102, 1, 1).data);
      click('#showA');
      const blue = read();
      click('#showB');
      const red = read();
      click('#both');
      const both = read();
      if (blue[0] >= red[0] || blue[2] <= red[2] || both[0] >= red[0] || both[2] >= blue[2]) return false;
      click('#format button:nth-child(2)');
      if (p.width !== 390 || p.height !== 844 || !el('light').disabled) return false;
      if (el('menu').disabled || el('recurring').textContent) return false;
      for (const id of ['words', 'target', 'art', 'menu']) el(id).click();
      if (el('blank').hidden) return false;
      click('#art');
      if (!el('blank').hidden) return false;
      click('#grid button:nth-child(3)');
      if (el('b').value !== '2' || p.width !== 1440 || el('pairs').value !== '') return false;
      el('a').value = '2';
      el('a').dispatchEvent(new Event('change'));
      if (el('a').value === el('b').value) return false;
      click('#flip');
      return el('flip').textContent === 'Alternate' && +el('mix').value === 0;
    };
    await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await pause(90);
    assert(await get('(' + test.toString() + ')()'), 'overlay, viewport, role toggles, reduced motion and third page');
    for (const width of [1440, 1024, 768, 390, 320]) {
      await call('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: width < 600 });
      assert(await get('document.documentElement.scrollWidth <= innerWidth && innerWidth === ' + width));
    }
    console.log('ok - drawn overlap, size switch, inputs, reduced motion and narrow screens');
  } finally { await b.close(); }
}

try {
  assert.match(run(['--help']), /report\.json/);
  const two = ['private-a.json', 'private-b.json'];
  const three = [...two, 'private-c.json'];
  for (const file of two) save(file, sample);
  save(three[2], [view(1440, 900, { heading: [sentinel], action: {}, media: [4, 8, 24, 36], menu: [[sentinel]], spread: [sentinel] })]);
  assert.match(run(three), /3 comparable pairs[\s\S]*REVIEW A and B/);
  const html = fs.readFileSync(out, 'utf8');
  assert(!html.includes('private-') && !html.includes(root));
  assert(html.includes("default-src 'none'") && !html.includes('<!--measurements-->'));
  const page = JSON.parse(html.match(/id="measurements">(.+)<\/script>/)[1]);
  assert.equal(page.reports.length, 3);
  assert.deepEqual(page.patterns, []);
  assert.deepEqual(page.reports[0][0].shape.menu, shape.menu);
  assert.equal(page.pairs.filter(p => p.inspect).length, 1);
  assert.deepEqual(page.reports[2][0].shape, { heading: null, action: null, media: [4, 8, 24, 36] });
  new Script(html.match(/<script>([\s\S]+?)<\/script>/)[1]);
  save('one-size.json', [view(740, 670, {})]);
  save('bad.json', [sample[0], sample[0]]);
  fs.writeFileSync(path.join(root, 'too-big.json'), ' '.repeat(2000001));
  assert.match(run([two[0], 'one-size.json'], 1), /share no viewport/);
  assert.match(run([...two, 'one-size.json'], 1), /No matching viewport for C/);
  for (const name of ['bad.json', 'missing.json', 'too-big.json', '.']) assert.match(run([two[0], name], 1), /report under/);
  assert.match(run(Array(27).fill(two[0]), 1), /2 to 26/);
  assert.equal(fs.readFileSync(out, 'utf8'), html, 'reject incomplete sets before replacing a review');
  console.log('ok - offline comparison, excluded content, malformed and incompatible reports');
  if (!process.argv.includes('--no-browser')) await browserTest();
  const fourth = 'private-d.json';
  save(fourth, [view(1440, 900, { menu: shape.menu, heading: null, action: null, media: null })]);
  const summary = run([...three, fourth]);
  assert.match(summary, /REPEATED 1440×900 A, B, D +A single link/);
  assert(!summary.includes('REPEATED 390'));
  const detail = fs.readFileSync(out, 'utf8');
  assert(!detail.includes(sentinel));
  const result = JSON.parse(detail.match(/id="measurements">(.+)<\/script>/)[1]);
  assert.deepEqual(result.patterns.map(p => p.pages), [[0, 1, 3]]);
  assert.equal(result.pairs.filter(p => p.inspect).length, 1, 'a common menu alone never implies a duplicate');
  save(fourth, [view(1440, 900, { menu: [[4, 2, 8, 3], [4, 7, 11, 3], [4, 12, 9, 3]] })]);
  assert(!run([...three, fourth]).includes('REPEATED'), 'a column changes the reading order');
  console.log('ok - shared navigation at one size is visible without flagging unrelated layouts');
} finally {
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}

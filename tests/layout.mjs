// node tests/layout.mjs [--no-browser]. Use an original small test pattern.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { crc32, deflateSync } from 'node:zlib';
import { runCheck } from './run-check.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { board } from '../skills/taste-skill/scripts/lib/layout-board.mjs';
import { makeStudy } from '../skills/taste-skill/scripts/lib/layout-engine.mjs';
import { positions } from '../skills/taste-skill/scripts/lib/style-catalogue.mjs';

const cli = fileURLToPath(new URL('../skills/taste-skill/scripts/layout.mjs', import.meta.url));
const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-layout-'));
const local = (...parts) => path.join(root, ...parts);
const base = local('.taste-skill', 'layout');
const run = async (args, status = 0) => {
  const r = await runCheck([cli, ...args], root, 120000);
  assert.equal(r.status, status, [args.join(' '), r.stderr, r.error].join('\n'));
  return r.stdout + r.stderr;
};
const pathName = 'slope.png';
const sentinel = 'not-part-of-the-picture';
function picture(w, h) {
  function int(n) {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(n);
    return b;
  }
  function chunk(name, body) {
    const data = Buffer.concat([Buffer.from(name), body]);
    return Buffer.concat([int(body.length), data, int(crc32(data))]);
  }
  const bytes = Buffer.alloc(h * (w * 3 + 1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const start = y * (w * 3 + 1) + 1 + x * 3;
    const field = x > .46 * w && x < .55 * w ? 0xf07642 : y > h * .44 ? 0x223845 : 0xe7f0f3;
    bytes.writeUIntBE(field, start, 3);
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([int(w), int(h), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('tEXt', Buffer.from('Source\0' + sentinel)), chunk('IDAT', deflateSync(bytes)), chunk('IEND', Buffer.alloc(0))
  ]);
}
const malicious = '</script><img src=x onerror=alert(1)>';
function safe(html) {
  assert(!html.includes(malicious) && !html.includes(sentinel) && !html.includes(root));
  assert.equal(html.split('</script>').length, 2);
  const source = html.match(/<script>([\s\S]+?)<\/script>/)[1];
  new Script(source);
  const hash = createHash('sha256').update(source).digest('base64');
  assert(html.includes("default-src 'none'; script-src 'sha256-" + hash + "'"));
  assert(html.includes("form-action 'none'"));
}
function validate(report, whole = false) {
  const { studies, input } = report;
  assert.deepEqual(studies.map(a => a.id), input.at);
  for (const { id, views } of studies) {
    assert(Object.hasOwn(positions, id));
    assert.deepEqual(views.map(v => v.width), [1440, 390, 768, 320]);
    for (const { crop, width, height, groups, mode } of views) {
      const [x, y, w, h] = crop.frame;
      assert(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width + .01 && y + h <= height + .01);
      if (whole) assert.equal(mode, 'margin');
      assert.equal(crop.boxes.length, input.keep.length);
      const outside = (a, b) => a[0] >= b[2] || a[2] <= b[0] || a[1] >= b[3] || a[3] <= b[1];
      for (let j = 0; j < input.keep.length; j++) {
        const b = crop.boxes[j];
        const [l, t, r, d] = b;
        const [left, top, fw, fh] = crop.image;
        const area = input.keep[j].map((n, k) => k % 2 ? top + fh * n / 100 : left + fw * n / 100);
        assert(area.every((n, k) => Math.abs(n - b[k]) < .02));
        assert(l >= x - .01 && t >= y - .01 && r <= x + w + .01 && d <= y + h + .01);
        assert(groups.every(g => outside(g.box, b)));
      }
      for (const [i, g] of groups.entries()) {
        assert(g.minRatio >= 3 && !g.weakSamples);
        assert(groups.slice(i + 1).every(other => outside(other.box, g.box)));
        assert(g.box[0] >= 0 && g.box[1] >= 0 && g.box[2] <= width && g.box[3] <= height);
        assert(g.rows.every(row => row.size >= (row.role === 'title' ? 29 : 15)));
      }
      for (const key of ['title', 'line', 'action', 'menu']) {
        const merged = groups.flatMap(g => g.rows).filter(row => row.role === key).map(row => row.text).join(' ');
        assert.equal(merged.replace(/\s+/g, ' '), key === 'menu' ? input.menu.join(' ') : input[key]);
      }
    }
  }
}

async function interact(html) {
  const browser = startChrome({ args: ['--disable-gpu', '--disable-extensions', '--disable-background-networking'] });
  try {
    await browser.ready;
    const tab = await openTab(browser);
    const errors = [];
    browser.on(({ method, params }) => {
      if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.text);
      if (method === 'Network.requestWillBeSent' && /^https?:/.test(params.request.url)) errors.push('remote request');
    });
    await tab.call('Runtime.enable');
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions', {
      offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
    });
    const resize = width => tab.call('Emulation.setDeviceMetricsOverride', {
      width, height: 900, deviceScaleFactor: 1, mobile: width < 600
    });
    await resize(1280);
    const { frameTree } = await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent', { frameId: frameTree.frame.id, html });
    const response = await tab.evaluate(async () => {
      const byId = id => document.getElementById(id);
      const wait = async fn => {
        for (let i = 0; i < 250; i++) {
          if (fn()) return true;
          await new Promise(resolve => setTimeout(resolve, 40));
        }
      };
      if (!await wait(() => byId('strip').children.length)) return 'no thumbnails';
      byId('strip').querySelector('[value="mid-left"]').click();
      byId('mark').click();
      byId('size').value = '1';
      byId('size').dispatchEvent(new Event('change'));
      byId('tall').parentElement.click();
      const width = byId('large').width;
      const expanded = byId('enlarge').open;
      byId('dismiss').click();
      const css = byId('css').value;
      byId('edit').click();
      const title = byId('words').elements.namedItem('title');
      title.value = 'Tomorrow';
      title.dispatchEvent(new Event('input', { bubbles: true }));
      const guarded = byId('save').disabled;
      byId('fit').click();
      if (!await wait(() => !byId('fit').disabled)) return 'no update';
      return { width, expanded, css, guarded, done: !byId('save').disabled,
        selected: JSON.parse(byId('spec').value), fresh: byId('status').textContent };
    });
    assert.equal(response.width, 320, String(response));
    assert(response.expanded && response.guarded && response.done, response.fresh);
    assert.match(response.css, /object-position:/);
    assert.equal(response.selected.id, 'mid-left');
    assert.equal(response.selected.input.title, 'Tomorrow');
    assert.equal(response.selected.views[0].groups[0].rows[0].text, 'Tomorrow');
    for (const w of [1200, 900, 750, 390, 320]) {
      await resize(w);
      assert(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'editor overflow at ' + w);
    }
    await tab.evaluate(() => document.getElementById('close').click());
    assert(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
}

try {
  assert.match(await run(['--help']), /--keep/);
  const png = picture(540, 360);
  fs.writeFileSync(local(pathName), png);
  const sample = [pathName, '--title', 'Fjord', '--keep', '44,28,56,86'];
  const bare = [pathName, '--title', 'Fjord'];
  for (const args of [
    [], bare, [pathName, '--keep', '0,0,100,100'], [...bare, '--keep', '0,0,110,100'],
    [...bare, '--keep', '50,0,50,100'], [...bare, '--keep', '0,,,2'], [...sample, '--at', '__proto__'],
    [...sample, '--at', 'low-left,low-left'], [...sample, '--weight', '250'], [...sample, '--scale', 'NaN'],
    [...sample, '--font', '../test'], [...sample, '--font', 'instrument-sans', '--weight', '800'],
    [...sample, '--name', '../secret'], [...sample, '--menu', 'one,two,three,four']
  ]) assert.match(await run(args, 1), /layout:/);
  safe(board(makeStudy, { input: { title: malicious } }, malicious));
  assert(!fs.existsSync(base));
  const other = local('other');
  fs.mkdirSync(other);
  fs.symlinkSync(other, local('.taste-skill'), process.platform === 'win32' ? 'junction' : 'dir');
  await run(sample, 1);
  assert.deepEqual(fs.readdirSync(other), []);
  fs.unlinkSync(local('.taste-skill'));
  console.log('ok - validated layout inputs, protected output, escaped labels and pinned offline script');
  if (!process.argv.includes('--no-browser')) {
    const report = JSON.parse(await run([...sample, '--font', 'figtree', '--line', 'A photo study',
      '--action', 'View series', '--menu', 'Work,Info', '--json']));
    validate(report);
    assert.equal(report.studies.length, 8);
    assert(report.studies.filter(s => s.views[0].mode === 'overlay').length >= 5);
    const file = (name, f) => path.join(base, name, f);
    assert(fs.statSync(file('study', 'pairs.jpg')).size > 5000);
    const html = fs.readFileSync(file('study', 'index.html'), 'utf8');
    assert(html.includes('SIL OPEN FONT LICENSE'));
    safe(html);
    await interact(html);
    const another = JSON.parse(await run([...sample, '--keep', '0,1,13,16', '--scale', '.65',
      '--at', 'mid-left,low-right,high-center', '--name', 'second', '--json']));
    validate(another);
    fs.writeFileSync(local('portrait.png'), picture(250, 430));
    const full = JSON.parse(await run(['portrait.png', '--title', 'Licht', '--keep', '0,0,100,100',
      '--line', 'Fotoausstellung', '--name', 'portrait', '--json']));
    validate(full, true);
    assert.deepEqual(fs.readFileSync(local(pathName)), png);
    console.log('ok - eight placements, four widths, protected subjects, live type edit, margins and original files');
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}

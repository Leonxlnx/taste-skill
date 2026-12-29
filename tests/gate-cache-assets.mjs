#!/usr/bin/env node
// The gate's cached verdict follows the assets its checks read (gate-38 item 5a; r18 Osteria: a refreshed share.jpg
// kept the old result until the page itself changed). gate.mjs --fingerprint on a made page changes when the share
// picture named in og:image (also by its live address), the favicon, or the credits.json beside a picture changes,
// and stays when nothing changes. No browser.
//   node tests/gate-cache-assets.mjs     (TASTE_SKILL_TMP sets the scratch folder)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const gate = path.join(root, 'skills', 'taste-skill', 'scripts', 'gate.mjs');
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const dir = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'gate-cache-assets-'));
const w = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
w('index.html', '<!doctype html><html><head><meta property="og:image" content="https://example.com/share.jpg"><link rel="icon" href="favicon.svg"></head><body><main><img src="img/a.jpg" alt="a"></main></body></html>');
w('share.jpg', 'x'); w('favicon.svg', '<svg/>'); w('img/a.jpg', 'j'); w('img/credits.json', '{"photos":[]}');
const fp = () => { const r = spawnSync(process.execPath, [gate, '--fingerprint', 'index.html'], { cwd: dir, encoding: 'utf8' }); return JSON.parse(r.stdout.trim().split('\n').pop()).fp; };
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
try {
  const a = fp();
  assert.equal(fp(), a, 'the fingerprint moves with nothing changed');
  sleep(20); w('share.jpg', 'xy'); const b = fp();
  assert.notEqual(b, a, 'a new share.jpg keeps the old fingerprint');
  sleep(20); w('img/credits.json', '{"photos":[1]}'); const c = fp();
  assert.notEqual(c, b, 'a new credits.json keeps the old fingerprint');
  sleep(20); w('favicon.svg', '<svg></svg>'); const d = fp();
  assert.notEqual(d, c, 'a new favicon keeps the old fingerprint');
  w('index.html', `<main data-style="url(unused.png)" style="background: url('Café hero.png') center/cover"></main>`);
  w('Café hero.png', 'png');
  const hero = fp();
  w('unused.png', 'unused');
  assert.equal(fp(), hero, 'a data-style attribute affects the fingerprint');
  w('Café hero.png', 'replacement');
  assert.notEqual(fp(), hero, 'a new inline background keeps the old fingerprint');
  for (const quote of ['&quot;', '&#34;', '&#x22;', '&#39;', '&#x27;']) {
    w('index.html', `<main style="background-image:url(${quote}rendered.png${quote})"></main>`);
    w('rendered.png', 'png');
    const rendered = fp();
    w('rendered.png', 'replacement');
    assert.notEqual(fp(), rendered, `a background quoted with ${quote} keeps the old fingerprint`);
  }
  console.log('ok - the fingerprint follows a background in a style attribute');
  console.log('ok - the fingerprint follows share.jpg (og:image by its live address), credits.json and the favicon, and holds when nothing changes');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
console.log('gate-cache-assets: all passed');

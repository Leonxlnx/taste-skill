#!/usr/bin/env node
// The grounds kit (assets/grounds, scripts/ground.mjs): the index is whole, deal fits the page kind and the brief, make
// writes the files with the palette's tokens, and check passes the demos and fails text on a busy part of a ground and
// a gradient without a dither (banding). One headless Chrome for all the pages.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/taste-skill');
const temp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(temp, { recursive: true });
const dir = fs.mkdtempSync(path.join(temp, 'grounds-'));
const run = (...args) => spawnSync(process.execPath, [path.join(root, 'scripts', 'ground.mjs'), ...args], { cwd: dir, encoding: 'utf8', windowsHide: true, env: process.env });
const ok = (...args) => { const r = run(...args); assert.equal(r.status, 0, `ground ${args.join(' ')}\n${r.stdout}\n${r.stderr}`); return r.stdout; };

try {
  // 1. the index
  const index = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'grounds', 'index.json'), 'utf8'));
  const comps = new Set(index.compositions.map((c) => c.id));
  assert.ok(index.grounds.length >= 16 && index.grounds.length <= 24, `${index.grounds.length} grounds`);
  for (const cut of ['linen', 'stone', 'sweep', 'field', 'glaze', 'perforated']) assert.ok(!index.grounds.some((g) => g.id === cut), `${cut} was cut`);
  const js = fs.readFileSync(path.join(root, 'assets', 'grounds', 'grounds.js'), 'utf8');
  for (const g of index.grounds) {
    assert.ok(['picture', 'surface'].includes(g.role), `${g.id} role`);
    assert.ok(g.compositions?.length && g.compositions.every((c) => comps.has(c)), `${g.id} compositions`);
    if (g.role === 'surface') assert.ok(g.compositions.includes('photo-beside'), `${g.id}: a surface stands beside a photograph`);
    if (g.webgl) assert.ok(g.kinds.every((k) => ['tech', 'software', 'gaming'].includes(k)), `${g.id}: WebGL only for tech`);
    assert.ok(new RegExp(`(?:[FT]\\.${g.id}\\s*=|${g.id}:\\s*HEAD)`).test(js), `${g.id} is painted by grounds.js`);
    assert.ok(!/https?:\/\//.test(JSON.stringify(g)), `${g.id}: no URL`);
  }
  assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(js), 'grounds.js loads nothing from the network');
  const listed = JSON.parse(ok('list', '--json'));
  assert.equal(listed.grounds.length, index.grounds.length);

  // 2. deal: three grounds a kind, no WebGL off tech, the brief's material first
  for (const page of ['tech', 'software', 'gaming', 'product', 'service', 'place']) {
    const res = JSON.parse(ok('deal', '--page', page, '--brief', 'a small studio', '--json'));
    assert.equal(res.length, 3, page);
    if (!['tech', 'software', 'gaming'].includes(page)) assert.ok(res.every((r) => !r.webgl), `${page}: no shader`);
    for (const r of res) assert.ok(r.compositions?.length && r.why, `${page}: ${r.id} says why and how`);
  }
  const first = (page, brief, ...more) => JSON.parse(ok('deal', '--page', page, '--brief', brief, '--json', ...more))[0].id;
  assert.notEqual(first('product', 'wheel-thrown stoneware and porcelain from a pottery with a kiln, glazed in four colours'), 'duotone');   // (9 Dec: two tones hide the glazes a pottery sells: its own pots stay in colour)
  assert.notEqual(first('service', 'a theatre festival with a printed programme and a museum night'), 'duotone');   // (clean-6a item 2: photographs keep their own colour)
  assert.equal(first('service', 'a theatre festival whose posters are printed in duotone'), 'duotone');   // a brief that asks for it by name
  assert.equal(first('place', 'a guesthouse with rooms full of morning sun'), 'window');
  assert.equal(first('place', 'mountain huts on one hiking trail'), 'topo');
  assert.equal(first('software', 'realtime voice ai models streaming audio'), 'flow');
  assert.equal(first('software', 'realtime voice ai models streaming audio', '--palette', 'white-link-blue'), 'flow');
  for (const warm of ['flour-terracotta', 'graphite-safety-orange']) assert.ok(!JSON.parse(ok('deal', '--page', 'software', '--brief', 'realtime voice ai models streaming audio', '--palette', warm, '--json')).some((r) => r.id === 'flow'), `flow is not dealt on ${warm} (a warm accent: it reads as smoke)`);
  assert.equal(first('service', 'a café on a terrazzo floor in an old pharmacy'), 'terrazzo');
  const paper = JSON.parse(ok('deal', '--page', 'product', '--brief', 'a bindery and letterpress publisher of books', '--json')).find((r) => r.id === 'paper');
  assert.ok(paper && paper.notes.some((n) => /surface/.test(n)), 'paper is dealt as a surface beside a photograph');
  assert.notEqual(run('deal', '--page', 'blog').status, 0, 'an unknown kind is refused');

  // 3. make: the files and the palette's tokens
  const made = path.join(dir, 'made');
  ok('make', 'window', '--palette', 'flour-terracotta', '--out', made);
  for (const f of ['grounds.css', 'grounds.js', 'tokens.css', 'snippet.html']) assert.ok(fs.existsSync(path.join(made, f)), f);
  assert.match(fs.readFileSync(path.join(made, 'tokens.css'), 'utf8'), /--p-accent: #a3472b;/);
  assert.match(fs.readFileSync(path.join(made, 'snippet.html'), 'utf8'), /data-ground="window"/);
  assert.notEqual(run('make', 'nope', '--out', made).status, 0, 'an unknown ground is refused');

  // 4. check: demos pass on a warm, a saturated and a dark palette; text on the busy side and a plain gradient fail
  const pages = [];
  const demo = (id, pal, ...more) => { const out = path.join(dir, `${pal}${more.includes('--busy') ? '-busy' : ''}`); ok('demo', id, '--palette', pal, '--out', out, ...more); return path.join(out, `${id}.html`); };
  const pass = [demo('window', 'flour-terracotta'), demo('terrazzo', 'white-link-blue'), demo('mark', 'white-link-blue'), demo('sky', 'flour-terracotta'), demo('topo', 'graphite-safety-orange'), demo('photo', 'graphite-safety-orange'), demo('paper', 'flour-terracotta')];
  pages.push(...pass);
  const busy = demo('terrazzo', 'flour-terracotta', '--busy', '--comp', 'full-bleed');
  pages.push(busy);
  // a gradient as an 8-bit canvas drawn small and scaled up looks: flat runs of 30 px stepping one level at a time
  const steps = 'linear-gradient(' + Array.from({ length: 30 }, (_, i) => `rgb(${244 - i},${244 - i},${244 - i}) ${i * 30}px ${i * 30 + 30}px`).join(', ') + ')';
  const plain = path.join(dir, 'plain', 'gradient.html');
  fs.mkdirSync(path.dirname(plain), { recursive: true });
  fs.writeFileSync(plain, `<!doctype html><html data-grounds="ready"><head><meta charset="utf-8"><style>html,body{margin:0}</style></head><body><section data-ground="plain" style="height:900px;background:${steps}"><h1 style="margin:0;padding:80px;font:500 60px system-ui;color:#111">A plain gradient</h1></section></body></html>`);
  pages.push(plain);
  const profile = path.join(temp, 'chrome-grounds');
  const res = run('check', ...pages, '--profile', profile);
  // the check prints its findings, then one PASS or FAIL line a page, in the order given
  const lines = res.stdout.split('\n'), verdicts = lines.filter((l) => /^(PASS|FAIL) \S+\.html:/.test(l));
  assert.equal(verdicts.length, pages.length, res.stdout + res.stderr);
  pass.forEach((p, i) => assert.match(verdicts[i], /^PASS/, `${path.basename(path.dirname(p))}/${path.basename(p)} passes\n${res.stdout}`));
  assert.match(verdicts[pass.length], /^FAIL/, 'text on the busy side of terrazzo fails');
  assert.match(verdicts[pass.length + 1], /^FAIL/, 'a gradient without a dither fails');
  assert.match(res.stdout, /FAIL (contrast|busy) /, 'the busy side fails on contrast or busy');
  assert.match(res.stdout, /FAIL banding\s+plain/, 'the gradient fails on banding');
  assert.equal(res.status, 1);
  console.log(`grounds: ${index.grounds.length} grounds, deal on six kinds, make, check on ${pages.length} pages: ok`);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

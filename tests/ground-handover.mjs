#!/usr/bin/env node
// Ground hand-overs that keep their words readable (gate-38 item 1, assets/scene/scene.js and scene.css).
// One headless Chrome at 1440x900 on a page of light, dark, light and cobalt scenes (no data-tone: ink follows the
// live ground) and one scene with a fixed data-tone. Scrolling in 18px steps through every hand-over:
//   - the words of every scene on screen read at 3:1 or more at every step (the worst point of a mix);
//   - on a settled ground (html without data-ground-mix) they read at 7:1 or the pair's own contrast;
//   - html[data-ground-mix] is set somewhere in each hand-over and gone on settled grounds;
//   - tasteScene.handovers() names each hand-over with its worst point at 3:1 or more, and drops under 3:1 when the
//     two inks are close (the gate's ground-mix FAIL);
//   - a scene with a fixed data-tone paints its own ground (a cut), so its fixed ink never sits on a mixing ground.
//   fix-42 item 2: the six grounds here are each over 30 apart in L* from their neighbours, so every hand-over is a cut
//   (no data-ground-mix, every scene paints its own ground with its own ink); the close inks page adds a close pair
//   (stone to slate, which still mixes) for the ground-mix FAIL. tests/ground-cut.mjs samples the screen itself.
//   node tests/ground-handover.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scene = path.join(root, 'skills', 'taste-skill', 'assets', 'scene');
const ok = (m) => console.log('ok - ' + m);
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'ground-handover-'));

const para = 'The trace keeps every call of the request on one clock, so the slow one stands out at a glance and the team can act on it.';
const sec = (id, ground, extra = '') => `<section id="${id}" data-scene="quiet" data-ground="${ground}"${extra} style="min-height:130vh;padding:30vh 10vw"><div class="sc-words"><h2>${id}</h2><p class="t">${para}</p><p class="t" style="margin-top:40vh">${para}</p></div></section>`;
const page = (inks = '', more = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>hand-over</title>
<link rel="stylesheet" href="${pathToFileURL(path.join(scene, 'scene.css')).href}">
<style>:root{--bg:#f4f1ea;--p-ink:#151412;${inks}} body{margin:0;font:18px/1.5 system-ui,sans-serif} h2{font-size:48px;margin:0 0 24px}</style></head>
<body><main>${sec('paper', '#f4f1ea')}${sec('night', '#121212')}${sec('linen', '#f2efe8')}${sec('cobalt', '#1b34b0')}${sec('fixed', '#f4f1ea', ' data-tone="light"')}${sec('end', '#121212')}${more}</main>
<script src="${pathToFileURL(path.join(scene, 'scene.js')).href}"></script></body></html>`;
const fileA = path.join(TMP, 'a.html'), fileB = path.join(TMP, 'b.html');
fs.writeFileSync(fileA, page());
fs.writeFileSync(fileB, page('--sc-on-light:#6a6a6a;--sc-on-dark:#9a9a9a;', sec('stone', '#9c9c9c') + sec('slate', '#7a7a7a')));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = startChrome({ base: path.join(TMP, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', '--allow-file-access-from-files', ...CPU_GL, '--window-size=1440,900'] });
let failed = null;
try {
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const open = async (file) => {
    await S('Page.navigate', { url: pathToFileURL(file).href });
    for (let i = 0; i < 60; i++) { await sleep(100); if (await ev('document.readyState === "complete" && !!window.tasteScene').catch(() => false)) break; }
    await sleep(300);
  };
  const frames = (n) => ev(`new Promise((r) => { let i = ${n}; const f = () => (--i > 0 ? requestAnimationFrame(f) : r(1)); requestAnimationFrame(f); })`);
  // the contrast of every paragraph line on screen against the ground under it (the body's live ground, or the
  // section's own background where it paints one)
  const probe = `(() => {
    const rgb = (s) => (s.match(/[\\d.]+/g) || []).slice(0, 4).map(Number);
    const lin = (c) => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
    const L = (c) => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
    const body = rgb(getComputedStyle(document.body).backgroundColor), out = [];
    for (const p of document.querySelectorAll('p.t')) {
      const r = p.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) continue;
      const sec = p.closest('section'), sb = rgb(getComputedStyle(sec).backgroundColor);
      const g = sb.length === 4 && sb[3] === 0 || sb.length < 3 ? body : sb.slice(0, 3);
      const f = rgb(getComputedStyle(p).color), a = L(f), c = L(g);
      out.push({ id: sec.id, k: (Math.max(a, c) + .05) / (Math.min(a, c) + .05), pair: null });
    }
    return { y: scrollY, mix: document.documentElement.hasAttribute('data-ground-mix'), tone: document.documentElement.getAttribute('data-ground-tone'), out };
  })()`;

  await open(fileA);
  const H = await ev('document.documentElement.scrollHeight - innerHeight');
  let worst = 99, worstAt = null, settledWorst = 99, mixSeen = 0, settledSeen = 0;
  for (let y = 0; y <= H; y += 18) {
    await ev(`scrollTo(0, ${y})`); await frames(2);
    const m = await ev(probe);
    if (m.mix) mixSeen++; else settledSeen++;
    for (const x of m.out) {
      if (x.k < worst) { worst = x.k; worstAt = { y, id: x.id, mix: m.mix, tone: m.tone }; }
      // the cobalt pair reads at its own contrast (near-white ink on #1b34b0 is about 8:1)
      if (!m.mix && x.k < settledWorst) settledWorst = x.k;
    }
  }
  assert.ok(worst >= 3, `the words read at ${worst.toFixed(2)}:1 mid hand-over (${JSON.stringify(worstAt)})`);
  assert.ok(settledWorst >= 7, `the words read at ${settledWorst.toFixed(2)}:1 on a settled ground`);
  assert.ok(mixSeen === 0 && settledSeen >= 20, `far grounds cut: data-ground-mix seen at ${mixSeen} steps (none), settled at ${settledSeen}`);
  ok(`light-dark-light-cobalt hand-overs, all cuts: the words read at ${worst.toFixed(2)}:1 at the worst step, ${settledWorst.toFixed(2)}:1 or more on settled grounds; no data-ground-mix`);

  const hs = await ev('window.tasteScene.handovers()');
  const pairs = hs.map((h) => h.from + '>' + h.to);
  for (const p of ['paper>night', 'night>linen', 'linen>cobalt']) assert.ok(pairs.includes(p), 'handovers() does not name ' + p + ': ' + pairs.join(', '));
  for (const h of hs) assert.ok(h.worst >= 3, `handovers(): ${h.from} to ${h.to} worst ${h.worst}`);
  ok('handovers(): ' + hs.map((h) => `${h.from}>${h.to} ${h.worst}`).join(', '));

  // the gate's backdrop() (consistency.mjs, lifted): a part of a live-ground scene sits on the scene's settled ground,
  // not on the body's colour of the moment (item 5b: a white button on an olive scene was missed by cta)
  {
    const cc = fs.readFileSync(path.join(root, 'skills', 'taste-skill', 'scripts', 'consistency.mjs'), 'utf8').replace(/\r\n/g, '\n');
    const a = cc.indexOf('  const liveGround = '), z = cc.indexOf('\n  }\n', cc.indexOf('  function backdrop(el) {', a));
    assert.ok(a > 0 && z > a, 'consistency.mjs has no liveGround/backdrop');
    await ev('scrollTo(0, 0)'); await frames(3);
    const bd = await ev(`(() => { const CS = (e) => getComputedStyle(e); const rgba = (s) => { const m = String(s).match(/^rgba?\\(\\s*([\\d.]+)[,\\s]+([\\d.]+)[,\\s]+([\\d.]+)(?:\\s*[,/]\\s*([\\d.]+))?\\s*\\)$/); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : { r: 0, g: 0, b: 0, a: 0 }; };
      ${cc.slice(a, z + 4)}
      const t = document.querySelector('#cobalt p.t'); return { bd: backdrop(t), body: getComputedStyle(document.body).backgroundColor }; })()`);
    assert.deepEqual([bd.bd.r, bd.bd.g, bd.bd.b], [27, 52, 176], 'backdrop() of a part of the cobalt scene at the top of the page: ' + JSON.stringify(bd));
    ok(`backdrop(): a part of the cobalt scene sits on rgb(27 52 176) while the body shows ${bd.body}`);
  }

  // the fixed-tone scene paints its own ground
  const own = await ev(`getComputedStyle(document.getElementById('fixed')).backgroundColor`);
  assert.match(own, /rgb\(244, 241, 234\)/, 'the fixed-tone scene does not paint its own ground: ' + own);
  const free = await ev(`getComputedStyle(document.getElementById('night')).backgroundColor`);
  assert.match(free, /rgb\(18, 18, 18\)/, 'a scene between far grounds paints its own ground (a cut): ' + free);
  ok('a fixed data-tone keeps its own ground; a free scene between far grounds paints its own (a cut)');

  // close inks: the hand-over drops under 3:1 (the gate's ground-mix FAIL)
  await open(fileB);
  const weak = await ev('window.tasteScene.handovers()');
  assert.ok(weak.some((h) => h.worst < 3), 'close inks do not drop under 3:1: ' + JSON.stringify(weak));
  ok('close inks: handovers() reports ' + weak.filter((h) => h.worst < 3).map((h) => `${h.from}>${h.to} ${h.worst}`).join(', '));

  // the gate's in-page check is wired
  const cc = fs.readFileSync(path.join(root, 'skills', 'taste-skill', 'scripts', 'consistency.mjs'), 'utf8');
  assert.ok(/run\('ground-mix'/.test(cc) && /data-ground-mix/.test(cc), 'consistency.mjs does not read the hand-over');
  ok('consistency.mjs: ground-mix check and settled-ground ink reading');
} catch (e) { failed = e; }
finally { try { await b.close(); } catch {} }
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('ground-handover: all passed');

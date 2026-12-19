#!/usr/bin/env node
// ground-cut (fix-42 gate item 2, r20 Osteria f6 and f10: its dark brown and white crossfaded into a flat mid-grey).
// assets/scene/scene.js and scene.css in one headless Chrome at 1440 x 900: a light-to-dark hand-over (far grounds,
// over 30 apart in L*) is scrolled so the border stands at three quarters, half and a quarter of the screen, and the
// screen is sampled from a screenshot: no step where a low-chroma mid-grey (L* 35 to 70, chroma under 10, none of the
// page's own grounds) covers more than half the screen; the dark ground wipes in from the bottom edge (the screen's
// top light, its foot dark) and the dark scene's words take the light ink. The scene.js of 9fc38c9d (read from git)
// fails the same sampling. A close pair (paper to sand) still blends (html[data-ground-mix]); handovers() names the
// far pairs as cuts.
//   TASTE_SKILL_TMP=<dir> node tests/ground-cut.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCENE = path.join(ROOT, 'skills', 'taste-skill', 'assets', 'scene');
const ok = (m) => console.log('ok - ' + m);
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'ground-cut-'));

// a PNG (8-bit RGB or RGBA, as Chrome writes it) to pixels
function png(buf) {
  let i = 8, w = 0, h = 0, type = 0; const idat = [];
  while (i < buf.length) {
    const len = buf.readUInt32BE(i), kind = buf.toString('ascii', i + 4, i + 8), data = buf.subarray(i + 8, i + 8 + len);
    if (kind === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); type = data[9]; assert.equal(data[8], 8, 'an 8-bit PNG'); }
    else if (kind === 'IDAT') idat.push(data); else if (kind === 'IEND') break;
    i += 12 + len;
  }
  const bpp = type === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(w * h * 3);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? line[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      line[x] = (line[x] + (f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0)) & 255;
    }
    for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) out[(y * w + x) * 3 + k] = line[x * bpp + k];
    prev = line;
  }
  return { w, h, px: out };
}
const lab = (r, g, b) => {
  const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; const R = f(r), G = f(g), B = f(b);
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const k = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); const fx = k(X), fy = k(Y), fz = k(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const GROUNDS = ['#f4f1ea', '#2a1d17', '#e6dccb', '#ffffff'];
const own = GROUNDS.map((g) => lab(...hex(g)));
// the share of the screen in mud, and the mean L* of its top and bottom fifths
function read(img) {
  let mud = 0, top = 0, nt = 0, foot = 0, nf = 0;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const o = (y * img.w + x) * 3, L = lab(img.px[o], img.px[o + 1], img.px[o + 2]), C = Math.hypot(L[1], L[2]);
    if (L[0] >= 35 && L[0] <= 70 && C < 10 && !own.some((g) => Math.hypot(g[0] - L[0], g[1] - L[1], g[2] - L[2]) < 6)) mud++;
    if (y < img.h * 0.2) { top += L[0]; nt++; } else if (y >= img.h * 0.8) { foot += L[0]; nf++; }
  }
  return { mud: +(mud / (img.w * img.h)).toFixed(2), top: Math.round(top / nt), foot: Math.round(foot / nf) };
}

const sec = (id, ground, scene = 'quiet') => `<section id="${id}" data-scene="${scene}" data-ground="${ground}" style="min-height:120vh;padding:30vh 10vw;box-sizing:border-box"><div class="sc-words"><h2>${id}</h2></div></section>`;
const page = (js) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>cut</title>
<link rel="stylesheet" href="${pathToFileURL(path.join(SCENE, 'scene.css')).href}">
<style>:root{--bg:#f4f1ea;--p-ink:#151412} body{margin:0;font:18px/1.5 system-ui,sans-serif} h2{font-size:48px;margin:0}</style></head>
<body><main>${sec('paper', '#f4f1ea')}${sec('sand', '#e6dccb')}${sec('room', '#2a1d17')}${sec('white', '#ffffff')}</main>
<script src="${pathToFileURL(js).href}"></script></body></html>`;
fs.writeFileSync(path.join(TMP, 'now.html'), page(path.join(SCENE, 'scene.js')));
let old = null;
try { old = execFileSync('git', ['show', '9fc38c9d:skills/taste-skill/assets/scene/scene.js'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { /* not in this repo's history */ }
if (old) { fs.writeFileSync(path.join(TMP, 'scene-old.js'), old); fs.writeFileSync(path.join(TMP, 'old.html'), page(path.join(TMP, 'scene-old.js'))); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = startChrome({ base: path.join(TMP, 'chrome'), args: ['--hide-scrollbars', '--allow-file-access-from-files', ...CPU_GL, '--window-size=1440,900'] });
let failed = null;
try {
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId, 60000);
  await S('Page.enable'); await S('Runtime.enable');
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const open = async (file) => { await S('Page.navigate', { url: pathToFileURL(file).href }); for (let i = 0; i < 60; i++) { await sleep(100); if (await ev('document.readyState === "complete" && !!window.tasteScene').catch(() => false)) break; } await sleep(300); };
  // the border between sand and room at a share of the screen's height, then the screen as pixels (a tenth of its size)
  const at = async (share, id = 'room') => {
    const y = await ev(`(async () => { const r = document.getElementById('${id}'); const y = r.getBoundingClientRect().top + scrollY - innerHeight * ${share}; scrollTo(0, y); for (let i = 0; i < 4; i++) await new Promise((q) => requestAnimationFrame(q)); return scrollY; })()`);
    const { data } = await S('Page.captureScreenshot', { format: 'png', clip: { x: 0, y, width: 1440, height: 900, scale: 0.1 } });
    const ink = await ev(`getComputedStyle(document.querySelector('#room h2')).color`);
    return { ...read(png(Buffer.from(data, 'base64'))), ink, mix: await ev('document.documentElement.hasAttribute("data-ground-mix")') };
  };
  await open(path.join(TMP, 'now.html'));
  const steps = { 'three quarters': await at(0.75), half: await at(0.5), 'a quarter': await at(0.25) };
  for (const [k, v] of Object.entries(steps)) {
    assert(v.mud <= 0.5, `the border at ${k} of the screen: ${Math.round(v.mud * 100)}% of the screen in mid-grey: ` + JSON.stringify(v));
    assert(v.top > 85 && v.foot < 25, `the border at ${k}: the light ground above, the dark one wiping in below: ` + JSON.stringify(v));
  }
  assert.match(steps.half.ink, /rgb\(245, 242, 234\)/, 'the dark scene\'s words take the light ink while it wipes in: ' + steps.half.ink);
  ok('light to dark: ' + Object.entries(steps).map(([k, v]) => `${k} ${Math.round(v.mud * 100)}% mud, top L* ${v.top}, foot ${v.foot}`).join('; '));
  const cut = await ev(`[...document.querySelectorAll('[data-sc-cut]')].map((e) => e.id + ':' + e.getAttribute('data-sc-tone')).join(' ')`);
  assert.equal(cut, 'sand:light room:dark white:light', 'the scenes on both sides of the far borders paint their own ground (paper, before a close border, does not)');
  const hs = await ev('window.tasteScene.handovers()');
  assert.deepEqual(hs.map((h) => `${h.from}>${h.to} ${h.cut}`), ['paper>sand false', 'sand>room true', 'room>white true'], 'handovers() names the far pairs as cuts: ' + JSON.stringify(hs));
  assert(hs.every((h) => h.worst >= 7), 'each cut reads its own ink at 7:1 or more: ' + JSON.stringify(hs));
  // the close pair still blends
  let mixed = 0;
  for (let k = 0; k <= 20; k++) { await ev(`(async () => { const r = document.getElementById('sand'); scrollTo(0, r.getBoundingClientRect().top + scrollY - innerHeight * (0.9 - ${k} * 0.04)); for (let i = 0; i < 3; i++) await new Promise((q) => requestAnimationFrame(q)); return 1; })()`); if (await ev('document.documentElement.hasAttribute("data-ground-mix")')) mixed++; }
  assert(mixed >= 3, 'the close pair paper to sand still blends (data-ground-mix at ' + mixed + ' steps)');
  ok(`the far pairs cut (${cut}); the close pair blends (data-ground-mix at ${mixed} of 21 steps)`);
  if (old) {
    await open(path.join(TMP, 'old.html'));
    const seen = [];
    for (const id of ['room', 'white']) for (const share of [0.5, 0.55, 0.6, 0.65, 0.7]) seen.push({ id, share, ...(await at(share, id)) });
    const worst = seen.reduce((m, v) => (v.mud > m.mud ? v : m));
    assert(worst.mud > 0.5, 'the scene.js of 9fc38c9d crossfades through mid-grey: ' + JSON.stringify(seen.map((v) => [v.id, v.share, v.mud, v.top])));
    ok(`the scene.js of 9fc38c9d: ${Math.round(worst.mud * 100)}% of the screen in mid-grey with the ${worst.id} border at ${worst.share} of the screen (the test catches it)`);
  }
} catch (e) { failed = e; }
finally { try { await b.close(); } catch {} }
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('ground-cut: all passed');

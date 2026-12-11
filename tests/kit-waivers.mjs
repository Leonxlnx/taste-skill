#!/usr/bin/env node
// kit-waivers (fix-39 gate item 3): three kit parts the gate failed in r19 Chasa, each waived there.
//   a. scene-flat credits an architecture stage's picture to the sections inside its track (day-journey: div[data-ar-track]
//      > .ar-stage holds each hour's picture, the hours are sections of their own): four hour sections over a held stage
//      picture own the screen; the same hours with the stage's picture boxed small still FAIL.
//   b. shader-lint skips three.js "#include <chunk>" directives (the kit's terrain-flyover/piece.js names <common>) and
//      still tells a reserved word used as a name.
//   c. perf: a dealt 3D big piece that loads three.js lazily counts three.js, kit.js and its piece on its own line;
//      eager three.js, or no three kit dealt, counts every byte on the JS line.
//   TASTE_SKILL_TMP=<dir> node tests/kit-waivers.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmpBase, 'kit-waivers-'));

// ---------------------------------------------------------------- b. shader-lint, read out of consistency.mjs
{
  const src = fs.readFileSync(path.join(SKILL, 'scripts', 'consistency.mjs'), 'utf8').replace(/\r\n/g, '\n');
  const from = src.indexOf('const GLSL_RESERVED = '), to = src.indexOf('async function shaderLint(');
  assert(from > 0 && to > from, 'the shader lint is where it was in consistency.mjs');
  const { glslIn, lintGLSL } = new Function(src.slice(from, to) + '\nreturn { glslIn, lintGLSL };')();
  const piece = fs.readFileSync(path.join(SKILL, 'assets', 'three', 'terrain-flyover', 'piece.js'), 'utf8');
  const shaders = glslIn(piece);
  assert(shaders.some((s) => /#include <common>/.test(s)), 'the piece\'s shader strings are read (they hold #include <common>)');
  const hits = shaders.flatMap((s) => lintGLSL(s));
  assert.deepEqual(hits.map((h) => h.word), [], 'the kit\'s terrain-flyover/piece.js names no reserved word: ' + JSON.stringify(hits));
  const bad = lintGLSL('#include <common>\nvarying vec3 vP;\nfloat common = 1.0;\nfloat sample(vec2 p) { return p.x; }\nvoid main() { gl_FragColor = vec4(sample(vec2(common))); }');
  assert.deepEqual(bad.map((h) => h.word).sort(), ['common', 'sample'], 'a reserved word used as a name is still told beside an #include: ' + JSON.stringify(bad));
  ok('shader-lint: three.js #include <chunk> directives are skipped (terrain-flyover/piece.js clean); "common" and "sample" as names still FAIL');
}

// ---------------------------------------------------------------- c. perf: the 3D big piece's own budget
{
  const { bigPieceJs, planBigThree, threeKits, BIG3_KB } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'lib', 'perf-big.mjs')).href);
  assert(threeKits().includes('terrain-flyover') && threeKits().includes('product-turn'), 'the kit\'s three pieces are found: ' + threeKits().join(', '));
  const site = path.join(dir, 'site'); fs.mkdirSync(path.join(site, '.taste-skill'), { recursive: true });
  fs.writeFileSync(path.join(site, '.taste-skill', 'plan.json'), JSON.stringify({ big: { id: 'terrain-flyover', row: '#top', how: 'the camera rides the route' } }));
  assert.equal(planBigThree(path.join(site, 'index.html')), 'terrain-flyover', 'the plan\'s three big piece is read');
  fs.writeFileSync(path.join(site, '.taste-skill', 'plan.json'), JSON.stringify({ big: { id: 'photo-bleed' } }));
  assert.equal(planBigThree(path.join(site, 'index.html')), null, 'a photograph big piece is no three kit');
  fs.writeFileSync(path.join(site, '.taste-skill', 'plan.json'), JSON.stringify({ big: { id: 'photo-bleed', also: { id: 'terrain-flyover', row: '#arrive' } } }));
  assert.equal(planBigThree(path.join(site, 'index.html')), 'terrain-flyover', 'a route piece of a place (big.also) is a three kit too');
  const KB = 1024, js = [
    { url: 'http://127.0.0.1:5531/assets/system.js', bytes: 70 * KB }, { url: 'http://127.0.0.1:5531/assets/motion/motion.js', bytes: 60 * KB },
    { url: 'http://127.0.0.1:5531/assets/three/kit.js', bytes: 79 * KB }, { url: 'http://127.0.0.1:5531/assets/three/vendor/three.module.min.js', bytes: 675 * KB },
    { url: 'http://127.0.0.1:5531/assets/three/terrain-flyover/piece.js', bytes: 16 * KB }, { url: 'http://127.0.0.1:5531/own.js', bytes: 13 * KB }];
  const lazy = bigPieceJs(js, { bigId: 'terrain-flyover', html: '<script type="module">import { mountAll } from "./assets/three/kit.js"; mountAll();</script>' });
  assert(lazy.lazy && lazy.files.length === 3 && Math.round(lazy.bytes / KB) === 770, 'three.js, kit.js and the piece are the big piece\'s: ' + JSON.stringify(lazy));
  assert(lazy.bytes / KB <= BIG3_KB[0], 'the kit\'s own three files sit inside the big piece\'s budget');
  const eager = bigPieceJs(js, { bigId: 'terrain-flyover', html: '<script type="module" src="assets/three/vendor/three.module.min.js"></script>' });
  assert(!eager.lazy, 'a script tag that loads three.js is eager');
  const eager2 = bigPieceJs(js, { bigId: 'terrain-flyover', html: '<script type="module">import * as THREE from "./assets/three/vendor/three.module.min.js";</script>' });
  assert(!eager2.lazy, 'a static import of three.js in the page is eager');
  const other = bigPieceJs(js, { bigId: 'product-turn', html: '' });
  assert.equal(other.files.length, 2, 'another piece\'s piece.js is not the dealt piece\'s');
  assert.equal(bigPieceJs(js, { bigId: null }), null, 'no three kit dealt, no budget');
  ok(`perf: a lazy three big piece counts ${Math.round(lazy.bytes / KB)} KiB on its own line (budget ${BIG3_KB.join('/')} KiB), the page's other ${Math.round((js.reduce((a, r) => a + r.bytes, 0) - lazy.bytes) / KB)} KiB on the JS line; eager three.js and other pieces do not take it`);
}

// ---------------------------------------------------------------- a. scene-flat and an architecture stage
{
  const { studyMod } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'study-checks.mjs')).href);
  const words = (n) => Array.from({ length: n }, (_, i) => ['snow', 'pass', 'sauna', 'pine', 'valley', 'room', 'table', 'stove'][i % 8]).join(' ');
  const pic = (w, h, style = '') => `<img alt="" width="${w}" height="${h}" style="display:block;${style}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'%3E%3Crect width='100%25' height='100%25' fill='%23506070'/%3E%3C/svg%3E">`;
  const page = (stagePic) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Chasa: a day</title><style>
    body{margin:0;font:18px/1.5 system-ui;color:#222;background:#f4f1ec} section{min-height:100vh;padding:120px 80px;box-sizing:border-box} h1{font-size:64px;margin:0} h2{font-size:40px;margin:0 0 16px}
    .ar-day{position:relative} .ar-stage{position:sticky;top:0;height:100vh;overflow:hidden} .ar-day > section{position:relative;min-height:100vh;background:transparent}
    .ar-hour__text{position:absolute;left:80px;bottom:96px;max-width:30em;color:#fff} nav,footer{padding:24px 80px}
  </style></head><body><nav><a href="#">Chasa</a></nav><main>
  <section class="hero"><h1>The pass shuts in winter</h1><p>${words(20)}</p></section>
  <div class="ar-day" id="day" data-ar-track data-ar-steps><div class="ar-stage">${stagePic}</div>
  ${['door', 'sauna', 'table', 'rooms'].map((id, i) => `<section class="ar-hour ar-step" id="${id}" data-ar-step="${i}" ><div class="ar-hour__text"><h2>${id}</h2><p>${words(16)}</p></div></section>`).join('')}
  </div>
  <section id="book"><h2>Book a room</h2><p>${words(24)}</p></section></main><footer><p>${words(12)}</p></footer></body></html>`;
  // (the hours scroll over the held stage: each hour section is a screen tall and stands in the track after the stage)
  fs.writeFileSync(path.join(dir, 'day.html'), page(pic(1440, 900, 'width:100%;height:100vh;object-fit:cover')));
  fs.writeFileSync(path.join(dir, 'small.html'), page(pic(360, 240, 'margin:120px 80px')));
  const server = createStaticServer(dir, { page: path.join(dir, 'day.html') });
  const port = await listenLocal(server, 5531, 5532);
  const chrome = startChrome({ base: path.join(dir, 'chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
  let failed = null;
  try {
    await chrome.ready;
    const openTab = async ({ width = 1440, height = 900, mobile = false } = {}) => {
      const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
      const S = (m, p, t = 90000) => chrome.call(m, p, sessionId, t);
      await S('Page.enable'); await S('Runtime.enable');
      await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
      return {
        async goto(url) { await S('Page.navigate', { url }); for (let i = 0; i < 100; i++) { const r = await S('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }); if (r.result.value === 'complete') break; await new Promise((x) => setTimeout(x, 100)); } },
        async eval(expression, t = 90000) { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, t); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
        async close() { await chrome.call('Target.closeTarget', { targetId }); },
      };
    };
    const errors = [];
    const run = (file) => studyMod.run({ url: `http://127.0.0.1:${port}/${file}`, pageFile: path.join(dir, file), type: 'place', first: true, openTab, waitReady: async () => {}, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } });
    const F = await run('day.html');
    assert.deepEqual(errors, [], 'the study block ran: ' + errors.join(' | '));
    assert(!F.some((f) => f.check === 'scene-flat'), 'the four hours over the held stage picture own the screen: ' + JSON.stringify(F.filter((f) => f.check === 'scene-flat').map((f) => f.msg)));
    const G = await run('small.html');
    assert(G.some((f) => f.check === 'scene-flat' && f.sev === 'WARN'), 'the same hours over a small stage picture still WARN: ' + JSON.stringify(G.map((f) => f.check)));
    ok('scene-flat: the day-journey stage\'s picture is credited to the four hour sections in its track; a small stage picture still WARNs');
  } catch (e) { failed = e; }
  finally { try { await chrome.close(); } catch {} server.close(); }
  if (failed) { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 }); } catch { /* best effort */ } console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
}
try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 }); } catch { /* Chrome still holds a profile file (DIPS): cleanup is best effort */ }
console.log('kit-waivers: all passed');

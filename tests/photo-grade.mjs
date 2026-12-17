#!/usr/bin/env node
// photo-grade (fix-40 gate item 11, agreed with deal-39: the deal writes plan.json grade and prints data-grade; the kit
// applies it). (1) system.css: <html data-grade="warm|neutral|cool|mono"> sets a filter on photographs only, never on a
// built still, a 3D poster, an app screen, an svg or a drawing (one headless Chrome, server on 5531-5532). (2) the WARN:
// study-checks.mjs gradeFindings tells three photographs or more whose mean b* spans 10 or chroma spans 14.
//   TASTE_SKILL_TMP=<dir> node tests/photo-grade.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const { gradeFindings } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'study-checks.mjs')).href);
const ok = (m) => console.log('ok - ' + m);

// (2) the WARN, without a browser
{
  const P = (b, C) => ({ src: `p${b}.webp`, L: 60, a: 2, b, C });
  const three = gradeFindings({ photos: [P(-5, 12), P(6, 20), P(24, 30)], grade: '' });
  assert(three.length === 1 && three[0].check === 'photo-grade' && /b\* -5 to 24/.test(three[0].msg), 'three grades WARN: ' + JSON.stringify(three));
  assert.deepEqual(gradeFindings({ photos: [P(8, 20), P(11, 24), P(14, 22)], grade: 'warm' }), [], 'one warm grade passes');
  assert.deepEqual(gradeFindings({ photos: [P(-20, 10), P(20, 30)], grade: '' }), [], 'two photographs are not judged');
  assert(/chroma/.test(gradeFindings({ photos: [P(5, 4), P(6, 30), P(7, 12)], grade: '' })[0].msg), 'colourfulness far apart WARNs');
  ok('photo-grade: warmth spread 29 WARNs, one warm grade passes, two photographs are not judged, chroma spread 26 WARNs');
}

// (1) the kit's filter
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmpBase, 'photo-grade-'));
const css = pathToFileURL(path.join(SKILL, 'assets', 'system.css')).href;
fs.copyFileSync(path.join(SKILL, 'assets', 'system.css'), path.join(dir, 'system.css'));
const img = (attrs) => `<img ${attrs} alt="" width="40" height="30" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='30'/%3E">`;
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><html lang="en" data-grade="warm"><head><meta charset="utf-8"><title>Grade</title><link rel="stylesheet" href="system.css"></head><body><main>
  <figure><img id="photo" class="photo" alt="" width="40" height="30" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="></figure>
  <picture class="hero__bg"><img id="hero" alt="" width="40" height="30" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="></picture>
  <figure><img id="built" data-source="built" alt="" width="40" height="30" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="></figure>
  <div data-ui><figure><img id="ui" alt="" width="40" height="30" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="></figure></div>
  <div class="three" data-three="product-turn"><img id="still" class="three-still" alt="" width="40" height="30" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="></div>
  <figure>${img('id="svg" src-is="svg"')}</figure><canvas id="cv" width="40" height="30"></canvas>
</main></body></html>`);
const server = createStaticServer(dir, { page: path.join(dir, 'index.html') });
const port = await listenLocal(server, 5531, 5532);
const chrome = startChrome({ base: path.join(dir, 'chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=800,600'] });
let failed = null;
try {
  await chrome.ready;
  const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => chrome.call(m, p, sessionId, 60000);
  await S('Page.enable'); await S('Runtime.enable');
  await S('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
  for (let i = 0; i < 50; i++) { const r = await S('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }); if (r.result.value === 'complete') break; await new Promise((x) => setTimeout(x, 100)); }
  const f = (await S('Runtime.evaluate', { expression: `(() => { const o = {}; for (const id of ['photo', 'hero', 'built', 'ui', 'still', 'svg', 'cv']) o[id] = getComputedStyle(document.getElementById(id)).filter; document.documentElement.dataset.grade = 'mono'; o.mono = getComputedStyle(document.getElementById('photo')).filter; delete document.documentElement.dataset.grade; o.none = getComputedStyle(document.getElementById('photo')).filter; return o; })()`, returnByValue: true })).result.value;
  assert(/sepia/.test(f.photo) && /sepia/.test(f.hero), 'the photographs take the warm grade: ' + JSON.stringify(f));
  for (const k of ['built', 'ui', 'still', 'svg', 'cv']) assert.equal(f[k], 'none', `${k} takes no grade: ` + JSON.stringify(f));
  assert(/grayscale/.test(f.mono) && f.none === 'none', 'mono greys, no data-grade leaves the photograph alone: ' + JSON.stringify(f));
  ok('system.css: data-grade filters the photographs (figure, hero picture) and nothing built, drawn, on a screen, a 3D still or a canvas');
} catch (e) { failed = e; }
finally { try { await chrome.close(); } catch {} server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('photo-grade: all passed');

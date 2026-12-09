#!/usr/bin/env node
// hero-subject (gate-38 item 2, scripts/consistency.mjs heroSubject): a place's or goods' first screen at 1440 and at
// 390 shows a picture, a film or a 3D piece of the subject. The in-page function is lifted from consistency.mjs and run
// in one headless Chrome with small stand-ins for the checker's helpers:
//   - made pages: a ground with a light patch and type finds nothing; a hero photo, a canvas piece and a drawn svg
//     (role="img") are found; a logo, a nav picture and a picture below the fold are not;
//   - the round 17/18 pages when they are on this machine (E:\tasteskill-test-255, read only): r18 Osteria finds
//     nothing at 1440 (its hero is a window shadow on grey), r18 Halde and r17 Osteria find their hero photographs;
//   - the gate wiring: TYPE place or product, FAIL, the check named in gate.md.
//   node tests/hero-subject.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);
const cc = fs.readFileSync(path.join(skill, 'scripts', 'consistency.mjs'), 'utf8').replace(/\r\n/g, '\n');
const start = cc.indexOf('  function heroSubject() {');
assert.ok(start > 0, 'consistency.mjs has no heroSubject');
const end = cc.indexOf('\n  }\n', start);
const fnSrc = cc.slice(start, end + 4);
const helpers = `const CS = (el) => getComputedStyle(el);
  const sel = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].join('.') : '');
  const idOf = () => 0; const label = (el) => (el.textContent || '').trim().slice(0, 60);
  const effOpacity = (el) => { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity) || 0; return o; };`;
const expr = `(() => { ${helpers}\n${fnSrc}\n return heroSubject(); })()`;

// the wiring
assert.ok(/k === 0 && \/\^\(place\|product\)\$\/\.test\(TYPE\)/.test(cc) && /check: 'hero-subject', sev: 'FAIL'/.test(cc), 'the walk does not FAIL hero-subject on a place or product page');
assert.ok(fs.readFileSync(path.join(skill, 'references', 'gate.md'), 'utf8').includes('hero-subject'), 'gate.md does not name hero-subject');
ok('wiring: stop 0 of each width, place and product pages, FAIL; gate.md names it');

if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'hero-subject-'));
// a 1x1 grey PNG scaled up stands in for a photograph (the check reads size and load, not the pixels)
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkaGj4DwAEhgGAj3BZ1AAAAABJRU5ErkJggg==', 'base64');
fs.writeFileSync(path.join(TMP, 'p.png'), png);
const shell = (hero, rest = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title><style>body{margin:0;font:18px system-ui} .hero{height:100vh;position:relative;background:#ddd} h1{font-size:64px;margin:0;padding:20vh 8vw 0}</style></head><body>
<header><nav><a href="#"><img class="logo" src="p.png" width="160" height="160" alt="Logo"></a></nav></header><main>${hero}${rest}</main></body></html>`;
const made = {
  ground: [shell('<section class="hero"><div class="ground" style="position:absolute;inset:0;background:radial-gradient(circle at 70% 40%,#f7e7c8,#bbb 60%)"></div><h1>Tonight\'s pasta</h1></section>', '<section><img src="p.png" style="width:900px;height:600px" alt="Ravioli"></section>'), 0],
  photo: [shell('<section class="hero"><h1>Stoneware</h1><img src="p.png" alt="Bowl" style="position:absolute;right:0;top:0;width:50%;height:100%;object-fit:cover"></section>'), 1],
  bg: [shell('<section class="hero" style="background:url(p.png) center/cover no-repeat"><h1>The room</h1></section>'), 1],
  canvas: [shell('<section class="hero" data-big="product-turn"><h1>The kettle</h1><canvas width="600" height="600" style="position:absolute;right:5vw;top:10vh;width:40vw;height:70vh"></canvas></section>'), 1],
  drawn: [shell('<section class="hero"><h1>The kettle</h1><svg role="img" viewBox="0 0 10 10" style="position:absolute;right:5vw;top:10vh;width:40vw;height:70vh"><title>Kettle</title><circle cx="5" cy="5" r="4"/></svg></section>'), 1],
  fx: [shell('<section class="hero"><div data-fx="silk" style="position:absolute;inset:0"><canvas width="10" height="10" style="width:100%;height:100%"></canvas></div><h1>Pasta</h1></section>'), 0],
};
for (const [k, [html]] of Object.entries(made)) fs.writeFileSync(path.join(TMP, k + '.html'), html);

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
  const look = async (file, w, wait = 300) => {
    await S('Emulation.setDeviceMetricsOverride', { width: w, height: w < 600 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 600 });
    await S('Page.navigate', { url: 'about:blank' });
    await S('Page.navigate', { url: pathToFileURL(file).href });
    for (let i = 0; i < 100; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await sleep(wait);
    return ev(expr);
  };
  for (const [k, [, want]] of Object.entries(made)) for (const w of [1440, 390]) {
    const r = await look(path.join(TMP, k + '.html'), w);
    assert.equal(r.found.length > 0, !!want, `${k} at ${w}: ${JSON.stringify(r.found)}`);
  }
  ok('made pages: a light patch, an effect canvas, a logo and a picture below the fold count as no subject; a photo, a cover background, a 3D canvas and a drawn svg count, at 1440 and 390');

  const E = 'E:/tasteskill-test-255';
  const real = [['r18-fable-osteria-lume', 1440, false], ['r18-opus-halde', 1440, true], ['r18-opus-halde', 390, true], ['r17-fable-osteria-lume', 1440, true], ['r17-fable-osteria-lume', 390, true]];
  const seen = [];
  for (const [dir, w, want] of real) {
    const f = path.join(E, dir, 'index.html');
    if (!fs.existsSync(f)) continue;
    const r = await look(f, w, 2500);
    seen.push(`${dir} ${w}: ${r.found.length ? r.found.map((x) => `${x.kind} ${x.share}%`).join(', ') : 'nothing'}`);
    assert.equal(r.found.length > 0, want, `${dir} at ${w}: ${JSON.stringify(r.found)}`);
  }
  if (seen.length) ok('round pages: ' + seen.join('; '));
  else console.log('# the round 17/18 pages are not on this machine: skipped');
} catch (e) { failed = e; }
finally { try { await b.close(); } catch {} }
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('hero-subject: all passed');

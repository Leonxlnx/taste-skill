#!/usr/bin/env node
// practical-ground (v2.5.5, kit-37): a practical scene (a form, prices, questions, hours) stands on the page's ground.
// One headless Chrome at 1440 on a cream page with scene.css and scene.js: a practical scene on a dark ground, one on
// a brand-colour ground and one on the page's own cream, each with the kit's .ground-surface class, a .form of
// .field inputs and two cards on var(--surface). At each scene's middle: no box of 120 x 80 or more is a white or
// pale slab off the ground (its colour within 0.12 of the ground in OKLab, never L 0.8+ on a dark ground), the cards
// are a step off the ground (not the ground itself, not white), and the heading, the lead, the labels and the fields'
// text reach 4.5:1 on what they stand on.
//   TASTE_SKILL_TMP=<dir> node tests/practical-ground.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'skills', 'taste-skill', 'assets');
const ok = (m) => console.log('ok - ' + m);
const href = (f) => pathToFileURL(path.join(assets, f)).href;
const practical = (id, ground, title) => `<section class="section ground-surface" id="${id}" data-scene="practical" data-ground="${ground}" aria-labelledby="${id}-h">
  <div class="wrap"><div class="section-head"><h2 id="${id}-h">${title}</h2><p class="lead">Write and we answer within a day.</p></div>
    <div class="cards"><div class="pcard"><h3>Two nights</h3><p>Breakfast on the terrace, 240 a night.</p></div><div class="pcard"><h3>A week</h3><p>The seventh night is ours, 1,440 in all.</p></div></div>
    <form class="form"><label class="field">Name<input name="n" value="Ada Moe"></label><label class="field">Date<input name="d" placeholder="12 March"></label>
      <label class="field field--full">A note<textarea name="t">A quiet room, please.</textarea></label></form></div></section>`;
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Practical grounds</title>
<link rel="stylesheet" href="${href('system.css')}"><link rel="stylesheet" href="${href('scene/scene.css')}">
<style>:root { --paper: #f2ece1; --night: #17130f; --clay: #a14a26; --p-bg: var(--paper); --p-surface: #ffffff; --p-ink: #1c1712; --p-muted: #5d5246;
  --p-accent: #b4532a; --p-accent-ink: #fff; --p-inv-bg: #17130f; --p-inv-ink: #f3eee6; --ground: var(--paper); }
  .cards { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-block: 40px; } .pcard { background: var(--surface); padding: 28px; border-radius: 16px; min-height: 140px; }
  .gap { height: 120vh; }</style></head><body><main>
<section id="hero" data-scene="quiet" data-ground="--paper"><div class="sc-words"><h1 class="h-statement">A guesthouse on the fjord</h1></div></section>
${practical('dark', '--night', 'Book a room')}<div class="gap"></div>
${practical('brand', '--clay', 'Two ways to stay')}<div class="gap"></div>
${practical('page', '--paper', 'Questions')}<div class="gap"></div>
</main><script src="${href('scene/scene.js')}"></script></body></html>`;

if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'practical-ground-'));
fs.writeFileSync(path.join(TMP, 'index.html'), page);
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
  await S('Page.navigate', { url: pathToFileURL(path.join(TMP, 'index.html')).href });
  for (let i = 0; i < 60; i++) { await sleep(100); if (await ev('document.readyState === "complete" && !!window.tasteScene').catch(() => false)) break; }
  await sleep(300);
  // in the page: colours as OKLab, the opaque colour behind an element, the contrast of two colours
  await ev(`(() => { window.__pg = {
    rgb(c) { const x = this.x || (this.x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }));
      x.clearRect(0, 0, 1, 1); x.fillStyle = '#000'; x.fillStyle = String(c); x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; },
    lab(c) { const { r, g, b } = this.rgb(c); const f = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
      const [R, G, B] = [f(r), f(g), f(b)];
      const l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), s = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B);
      return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; },
    dist(a, b) { const x = this.lab(a), y = this.lab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); },
    lum(c) { const { r, g, b } = this.rgb(c); const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); },
    contrast(a, b) { const x = this.lum(a), y = this.lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); },
    under(el) { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (this.rgb(c).a > .95) return c; } return getComputedStyle(document.body).backgroundColor; },
  }; return 1; })()`);
  for (const id of ['dark', 'brand', 'page']) {
    await ev(`(() => { const s = document.getElementById('${id}'); scrollTo({ top: s.offsetTop + s.offsetHeight / 2 - innerHeight / 2, behavior: 'instant' }); return 1; })()`);
    await sleep(400);
    const m = await ev(`(() => { const P = window.__pg, s = document.getElementById('${id}'), ground = P.under(s);
      const slabs = [], cards = [];
      for (const el of s.querySelectorAll('*')) { const r = el.getBoundingClientRect(); if (r.width < 120 || r.height < 80) continue;
        const c = getComputedStyle(el).backgroundColor; if (P.rgb(c).a < .95) continue;
        const d = P.dist(c, ground), L = P.lab(c)[0];
        if (el.classList.contains('pcard')) cards.push({ d: +d.toFixed(3), c });
        if (d > .12 || (P.lab(ground)[0] < .5 && L >= .8)) slabs.push(el.localName + '.' + el.className + ' ' + c + ' on ' + ground); }
      const low = [];
      for (const t of s.querySelectorAll('h2, .lead, h3, .pcard p, label, input, textarea')) { const c = getComputedStyle(t).color, bg = P.under(t), k = P.contrast(c, bg); if (k < 4.5) low.push(t.localName + ' ' + c + ' on ' + bg + ' ' + k.toFixed(2)); }
      return { ground, L: +P.lab(ground)[0].toFixed(3), slabs, cards, low }; })()`);
    assert.deepEqual(m.slabs, [], id + ': a slab off the ground ' + JSON.stringify(m));
    assert.deepEqual(m.low, [], id + ': text under 4.5:1 ' + JSON.stringify(m));
    assert.equal(m.cards.length, 2, id + ': the cards ' + JSON.stringify(m));
    for (const c of m.cards) assert.ok(c.d > .01, id + ': a card is the ground itself ' + JSON.stringify(m));
    if (id === 'dark') assert.ok(m.L < .35, 'the dark scene does not stand on its dark ground ' + JSON.stringify(m));
    if (id === 'page') for (const c of m.cards) assert.notEqual(c.c, 'rgb(255, 255, 255)', 'a white card on the cream page');
    ok(`${id}: on ${m.ground}, no slab, cards a step off the ground (${m.cards.map((c) => c.d).join(', ')}), text 4.5:1 or more`);
  }
} catch (e) { failed = e; }
finally { await b.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
if (failed) { console.error(failed); process.exit(1); }
console.log('practical-ground: all passed');

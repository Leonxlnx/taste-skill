#!/usr/bin/env node
// brand-field (fix-39 gate item 2): a brand or accent field that carries body text reaches the gate's body ratio
// (7:1) by itself, its hue kept (r19 Tracewell: white body text on #d10a6d read 5.28:1, the builder darkened it by
// hand). One headless Chrome at 1440 with the kit's system.css, system.js, scene.css and scene.js, three loud accents
// (magenta, cobalt, orange). Each page holds a .ground-brand section with no data-ground (system.js deepens it), a
// .ground-brand practical scene on data-ground="--p-accent" (scene.js, the field's own ink), a quiet scene on
// data-ground="brand" (scene.js, the scene ink its tone takes) and a display scene with one large line and no body
// text. Body text reads 7:1 or more on what it stands on, the deepened ground keeps the accent's hue (OKLCH within 12
// degrees) and stays a colour (chroma 0.04 or more), and the page has one brand ground: the display field takes the
// same deep tone as the others (clean-4 item 2; r22 Osteria: a bright red field beside a deeper red one; it kept the
// bright accent).
//   TASTE_SKILL_TMP=<dir> node tests/brand-field.mjs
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
const body = 'Every request drawn as one line of spans on one clock, kept on your own servers for as long as you want it.';
const page = (accent, ink) => `<!doctype html><html lang="en" data-temper="lively"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Brand fields</title>
<link rel="stylesheet" href="${href('system.css')}"><link rel="stylesheet" href="${href('scene/scene.css')}">
<style>:root { --p-bg: #ffffff; --p-surface: #f1f1ef; --p-ink: #111111; --p-muted: #4a4a4a; --p-accent: ${accent}; --p-accent-ink: ${ink};
  --p-inv-bg: #0d0d0d; --p-inv-ink: #ffffff; --sc-on-dark: #ffffff; --sc-on-light: #111111; --ground: #ffffff; }
  section { min-height: 100vh; } p { font-size: 19px; max-width: 34em; } .gap { height: 110vh; }</style></head><body><main>
<section id="top" data-scene="quiet" data-ground="--p-bg"><div class="sc-words"><h1>Find the slow span</h1></div></section>
<section class="section ground-brand" id="plain"><div class="wrap"><h2>Read every span</h2><p>${body}</p></div></section><div class="gap"></div>
<section class="section ground-brand" id="own" data-scene="practical" data-ground="--p-accent"><div class="wrap"><h2>Two editions</h2><p>${body}</p></div></section><div class="gap"></div>
<section id="tone" data-scene="quiet" data-ground="brand"><div class="sc-words"><h2>One line installs it</h2><p>${body}</p></div></section><div class="gap"></div>
<section id="display" data-scene="display" data-ground="--p-accent"><div class="sc-words"><h2 style="font-size:9vw;line-height:1">Tracewell</h2></div></section><div class="gap"></div>
</main><script src="${href('scene/scene.js')}"></script><script type="module" src="${href('system.js')}"></script></body></html>`;

if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'brand-field-'));
const ACCENTS = [['magenta', '#d10a6d', '#ffffff'], ['cobalt', '#1f5bff', '#ffffff'], ['orange', '#f26a1b', '#ffffff']];
for (const [n, a, i] of ACCENTS) fs.writeFileSync(path.join(TMP, n + '.html'), page(a, i));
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
  for (const [name, accent] of ACCENTS) {
    await S('Page.navigate', { url: pathToFileURL(path.join(TMP, name + '.html')).href });
    for (let k = 0; k < 60; k++) { await sleep(100); if (await ev('document.readyState === "complete" && !!window.tasteScene').catch(() => false)) break; }
    await sleep(400);
    await ev(`(() => { window.__bf = {
      rgb(c) { const x = this.x || (this.x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }));
        x.clearRect(0, 0, 1, 1); x.fillStyle = '#000'; x.fillStyle = String(c); x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; },
      lch(c) { const { r, g, b } = this.rgb(c); const f = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
        const [R, G, B] = [f(r), f(g), f(b)];
        const l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), s = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B);
        const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, Bb = .0259040371 * l + .7827717662 * m - .808675766 * s;
        return { L, C: Math.hypot(A, Bb), h: (Math.atan2(Bb, A) * 180 / Math.PI + 360) % 360 }; },
      lum(c) { const { r, g, b } = this.rgb(c); const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); },
      contrast(a, b) { const x = this.lum(a), y = this.lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); },
      under(el) { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (this.rgb(c).a > .95) return c; } return getComputedStyle(document.documentElement).backgroundColor; },
    }; return 1; })()`);
    const acc = await ev(`window.__bf.lch(${JSON.stringify(accent)})`);
    const before = await ev(`window.__bf.contrast('#ffffff', ${JSON.stringify(accent)})`);
    const seen = {};
    for (const id of ['plain', 'own', 'tone', 'display']) {
      await ev(`(() => { const s = document.getElementById('${id}'); scrollTo({ top: s.offsetTop + s.offsetHeight / 2 - innerHeight / 2, behavior: 'instant' }); return 1; })()`);
      await sleep(700);
      const m = await ev(`(() => { const P = window.__bf, s = document.getElementById('${id}'), t = s.querySelector('p') || s.querySelector('h2');
        const g = P.under(t), c = getComputedStyle(t).color; return { g, c, k: +P.contrast(c, g).toFixed(2), lch: P.lch(g) }; })()`);
      const dh = Math.abs(((m.lch.h - acc.h) + 540) % 360 - 180);
      seen[id] = m;
      if (id === 'display') {
        const tones = Object.values(seen).map((x) => x.lch.L);
        assert.ok(Math.max(...tones) - Math.min(...tones) < 0.02 && dh <= 12, `${name} display: one brand ground a page, the display field takes the others' tone ${JSON.stringify(seen)}`);
        ok(`${name} display: the large line stands on the page's one brand tone ${m.g} (the accent ${accent})`);
        continue;
      }
      assert.ok(m.k >= 7, `${name} ${id}: body text ${m.c} on ${m.g} reads ${m.k}:1, needs 7:1`);
      assert.ok(dh <= 12, `${name} ${id}: the field kept its hue (${m.lch.h.toFixed(1)} against ${acc.h.toFixed(1)}) ${JSON.stringify(m)}`);
      assert.ok(m.lch.C >= 0.04, `${name} ${id}: the field stays a colour ${JSON.stringify(m)}`);
      ok(`${name} ${id}: body text on ${m.g} reads ${m.k}:1 (white on ${accent} read ${before.toFixed(2)}:1), hue ${m.lch.h.toFixed(0)} for ${acc.h.toFixed(0)}`);
    }
  }
} catch (e) { failed = e; }
finally { await b.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
if (failed) { console.error(failed); process.exit(1); }
console.log('brand-field: all passed');

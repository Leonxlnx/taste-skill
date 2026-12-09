#!/usr/bin/env node
// gate-38 items 5c and 5d, in one headless Chrome at 1440x900:
//   - a brand band (.ground-brand) on a quiet page (data-action set, no lively or loud temper) keeps the brand's hue,
//     deepened, with light ink at 4.5:1 or more; it never turns the palette's near-black inverse (r18 Halde);
//   - the nav-corners part stands on a solid band once the page has moved (nav-covers), bare at the top, and bare with
//     data-band="none".
//   node tests/quiet-brand-nav.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'skills', 'taste-skill', 'assets');
const ok = (m) => console.log('ok - ' + m);
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'quiet-brand-nav-'));
const sys = pathToFileURL(path.join(assets, 'system.css')).href;
const brand = path.join(TMP, 'brand.html');
fs.writeFileSync(brand, `<!doctype html><html lang="en" data-action="accent"><head><meta charset="utf-8"><link rel="stylesheet" href="${sys}">
<style>:root{--p-bg:#f3efe6;--p-ink:#1d1b17;--p-accent:#3f7a4a;--p-accent-ink:#ffffff;--p-inv-bg:#121110;--p-inv-ink:#f4f1ea;--p-inv-muted:#bdb8ad;--p-inv-surface:#1d1c1a}</style></head>
<body><main><section class="ground-brand" id="b" style="padding:80px"><h2>No two pieces alike</h2><p id="t">Every bowl is thrown by hand in the studio.</p></section></main></body></html>`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = startChrome({ base: path.join(TMP, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', '--allow-file-access-from-files', ...CPU_GL, '--window-size=1440,900'] });
let failed = null;
try {
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const open = async (url) => { await S('Page.navigate', { url }); for (let i = 0; i < 80; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; } await sleep(400); };
  const lumOf = `const px = (s) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = s; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)]; };
    const lin = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; const L = (c) => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);`;

  await open(pathToFileURL(brand).href);
  const m = await ev(`(() => { ${lumOf} const s = document.getElementById('b'), t = document.getElementById('t'); const bg = px(getComputedStyle(s).backgroundColor), ink = px(getComputedStyle(t).color);
    return { bg, ink, k: (Math.max(L(bg), L(ink)) + .05) / (Math.min(L(bg), L(ink)) + .05) }; })()`);
  const [r, g, bl] = m.bg;
  assert.ok(g > r && g > bl && g - Math.min(r, bl) >= 20, 'the quiet brand band lost the brand hue: ' + JSON.stringify(m));
  assert.ok(m.k >= 4.5, 'the quiet brand band reads at ' + m.k.toFixed(2) + ':1');
  ok(`quiet brand band: rgb(${m.bg.join(' ')}) (a deep green, not the inverse #121110), ink ${m.k.toFixed(1)}:1`);

  const part = pathToFileURL(path.join(assets, 'parts', 'nav-corners.html')).href;
  await open(part);
  const band = () => ev(`(() => { const c = getComputedStyle(document.querySelector('[data-part="nav-corners"] .cn')); return { bg: c.backgroundColor, scrolled: document.querySelector('[data-part="nav-corners"]').hasAttribute('data-scrolled') }; })()`);
  const top = await band();
  assert.ok(!top.scrolled && /rgba\(0, 0, 0, 0\)|transparent/.test(top.bg), 'nav-corners at the top is not bare: ' + JSON.stringify(top));
  await ev('scrollTo(0, 1200)'); await sleep(500);
  const down = await band();
  assert.ok(down.scrolled && !/rgba\(0, 0, 0, 0\)|transparent/.test(down.bg) && !/rgba\([^)]*, 0(\.\d+)?\)/.test(down.bg), 'nav-corners once scrolled has no solid band: ' + JSON.stringify(down));
  await ev(`document.querySelector('[data-part="nav-corners"]').setAttribute('data-band', 'none')`); await sleep(400);
  const bare = await band();
  assert.ok(/rgba\(0, 0, 0, 0\)|transparent/.test(bare.bg), 'data-band="none" keeps a band: ' + JSON.stringify(bare));
  ok(`nav-corners: bare at the top, ${down.bg} once scrolled, bare with data-band="none"`);
} catch (e) { failed = e; }
finally { try { await b.close(); } catch {} }
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('quiet-brand-nav: all passed');

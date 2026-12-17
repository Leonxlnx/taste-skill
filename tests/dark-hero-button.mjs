#!/usr/bin/env node
// A primary button on a dark hero or a dark ground keeps its label readable on its fill and its fill readable on the
// ground (gate-41 item 2, assets/system.css; r20 Saal 4: data-action="ink" on a dark photograph hero, the primary
// came out white on white and the builder overrode it).
// One headless Chrome renders kit pages (system.css + layout.css) with a dark stand-in for the photograph and measures
// every primary button: label on fill 4.5:1 or more, fill on the ground under it 3:1 or more.
//   cases: the place hero's foot form (ink action, a light page: Saal 4), the same with a deep accent action, the same
//   on a dark page (its inverse action is dark), the bleed form at 1440, the photo hero with data-box="none"
//   data-tone="dark" at 1440 and at 390 (the words leave the photograph there), a dark scene without scene.js (ink
//   action), and a plain light section, whose ink button keeps the ground for its label (unchanged).
//   node tests/dark-hero-button.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = path.join(root, 'skills', 'taste-skill', 'assets');
const ok = (m) => console.log('ok - ' + m);
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'dark-hero-button-'));

const LIGHT = '--p-bg:#fdfdfd;--p-surface:#e3e3e3;--p-ink:#1e2621;--p-muted:#454545;--p-accent:#d3bf08;--p-accent-ink:#000000;--p-action:#1e2621;--p-action-ink:#ffffff;--p-inv-bg:#1e2621;--p-inv-surface:#2b332e;--p-inv-ink:#fdfdfd;--p-inv-muted:#c8c8c8;--p-inv-accent:#d3bf08;--p-inv-accent-ink:#000000;--p-inv-action:#fdfdfd;--p-inv-action-ink:#111111;';
const DEEP = LIGHT.replace('--p-action:#1e2621;--p-action-ink:#ffffff;', '--p-action:#1b34b0;--p-action-ink:#ffffff;');
const DARK = '--p-bg:#0f1f10;--p-surface:#162a17;--p-ink:#ffffff;--p-muted:#b7b7b7;--p-accent:#c6fa94;--p-accent-ink:#000000;--p-action:#ffffff;--p-action-ink:#111111;--p-inv-bg:#ffffff;--p-inv-surface:#ecedec;--p-inv-ink:#171c17;--p-inv-muted:#484848;--p-inv-accent:#171c17;--p-inv-accent-ink:#ffffff;--p-inv-action:#171c17;--p-inv-action-ink:#ffffff;';
const PHOTO = '#16191f';   // the dark photograph's colour behind the words (a stand-in: a flat dark fill)
const words = '<h1>Take your seat in the old tram depot</h1><p class="hero__lead">Jazz and chamber music, five nights a week.</p><div class="btn-row"><a class="btn btn--primary" href="#t">Buy tickets</a></div>';
const hero = (cls, attrs) => `<section class="hero ${cls}" ${attrs} data-ground-probe="${PHOTO}"><div class="hero__bg" style="background:${PHOTO}"></div><div class="wrap"><div class="hero-text"><div class="hero__text">${words}</div></div></div></section>`;
const doc = (htmlAttrs, tokens, body) => `<!doctype html><html lang="en" ${htmlAttrs}><head><meta charset="utf-8"><title>dark hero button</title>
<link rel="stylesheet" href="${pathToFileURL(path.join(A, 'system.css')).href}"><link rel="stylesheet" href="${pathToFileURL(path.join(A, 'layout', 'layout.css')).href}">
<style>:root{${tokens}} .hero{min-height:100vh;position:relative} .hero__bg{position:absolute;inset:0}</style></head><body><main>${body}</main></body></html>`;

const cases = [
  { name: 'foot form, ink action, light page (Saal 4)', w: 1440, html: doc('data-type="place" data-action="ink" data-buttons="solid"', LIGHT, hero('hero--place', 'data-form="foot" data-tone="dark"')) },
  { name: 'foot form, deep accent action', w: 1440, html: doc('data-type="place" data-action="accent" data-buttons="solid"', DEEP, hero('hero--place', 'data-form="foot" data-tone="dark"')) },
  { name: 'foot form, dark page (dark inverse action)', w: 1440, html: doc('data-type="place" data-tone="dark" data-action="accent" data-buttons="solid"', DARK, hero('hero--place', 'data-form="foot"')) },
  { name: 'bleed form, ink action, 1440', w: 1440, html: doc('data-type="place" data-action="ink" data-buttons="pill"', LIGHT, hero('hero--place', 'data-form="bleed"')) },
  { name: 'photo hero data-box none, dark tone, ink action, 1440', w: 1440, html: doc('data-type="software" data-action="ink" data-buttons="tonal"', LIGHT, hero('hero--photo', 'data-box="none" data-tone="dark"')) },
  { name: 'photo hero data-box none, dark tone, deep accent, 1440', w: 1440, html: doc('data-type="software" data-action="accent" data-buttons="solid"', DEEP, hero('hero--photo', 'data-box="none" data-tone="dark"')) },
  { name: 'photo hero data-box none, dark tone, ink action, 390 (words on the page ground)', w: 390, ground: '#fdfdfd', html: doc('data-type="software" data-action="ink" data-buttons="solid"', LIGHT, hero('hero--photo', 'data-box="none" data-tone="dark"').replace(` data-ground-probe="${PHOTO}"`, ' data-ground-probe="#fdfdfd"')) },
  { name: 'dark scene without scene.js, ink action', w: 1440, html: doc('data-type="software" data-action="ink" data-buttons="solid"', LIGHT + '--sc-on-dark:#f5f2ea;', `<section class="section" data-scene="quiet" data-tone="dark" data-ground="#121212" data-ground-probe="#121212" style="background:#121212;min-height:80vh"><div class="wrap"><h2>Late shows</h2><p>Doors at eleven.</p><a class="btn btn--primary" href="#t">Book late</a></div></section>`).replace('</head>', `<link rel="stylesheet" href="${pathToFileURL(path.join(A, 'scene', 'scene.css')).href}"></head>`) },
  { name: 'plain light section, ink action (label stays the ground)', w: 1440, keep: true, html: doc('data-type="software" data-action="ink" data-buttons="solid"', LIGHT, `<section class="section" data-ground-probe="#fdfdfd"><div class="wrap"><h2>Plain</h2><a class="btn btn--primary" href="#t">Go</a></div></section>`) },
];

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
  const probe = `(() => {
    const cx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const rgb = (v) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = v; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data.slice(0, 3)]; };
    const lin = (c) => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
    const L = (c) => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
    const k = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    return [...document.querySelectorAll('.btn--primary')].map((btn) => { const cs = getComputedStyle(btn), fill = rgb(cs.backgroundColor), label = rgb(cs.color), ground = rgb(btn.closest('[data-ground-probe]').getAttribute('data-ground-probe'));
      return { raw: cs.backgroundColor + " / " + cs.color, fill: fill.join(' '), label: label.join(' '), ground: ground.join(' '), labelOnFill: Math.round(k(fill, label) * 100) / 100, fillOnGround: Math.round(k(fill, ground) * 100) / 100, visible: btn.getBoundingClientRect().width > 0 }; });
  })()`;
  const lines = [];
  for (const [i, c] of cases.entries()) {
    const file = path.join(TMP, `c${i}.html`); fs.writeFileSync(file, c.html);
    await S('Emulation.setDeviceMetricsOverride', { width: c.w, height: 900, deviceScaleFactor: 1, mobile: c.w < 640 });
    await S('Page.navigate', { url: pathToFileURL(file).href });
    for (let j = 0; j < 40; j++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await sleep(150);
    const m = await ev(probe);
    assert.ok(m.length && m.every((x) => x.visible), c.name + ': no visible primary button');
    for (const x of m) {
      assert.ok(x.labelOnFill >= 4.5, `${c.name}: label ${x.label} on fill ${x.fill} reads ${x.labelOnFill}:1`);
      assert.ok(x.fillOnGround >= 3, `${c.name}: fill ${x.fill} on ground ${x.ground} stands ${x.fillOnGround}:1`);
      if (c.keep) assert.equal(x.label, '253 253 253', `${c.name}: the ink button's label is no longer the page ground: ${x.label}`);
    }
    lines.push(`${c.name}: ${m.map((x) => `fill ${x.fill} label ${x.label} ${x.labelOnFill}:1, on ground ${x.fillOnGround}:1`).join('; ')}`);
  }
  lines.forEach((l) => ok(l));
} catch (e) { failed = e; }
finally { try { await b.close(); } catch {} }
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('dark-hero-button: all passed');

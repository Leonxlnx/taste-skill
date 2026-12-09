#!/usr/bin/env node
// A parallax picture in a kit frame keeps its oversize, so the frame shows no gap at either end of the travel (gate-41
// item 7, assets/motion/motion.css; r20 Osteria: a photograph in a .frame with the dealt parallax move was held at
// 100% by .frame__img (inset: 0, height: 100%, a stronger selector than the parallax rule), so the 96px travel showed
// the frame's edge; the builder overrode it).
// One headless Chrome at 1440x900 with motion live: three 420px frames with data-scroll="parallax" (a kit frame with
// .frame__img, a plain figure with an img, a figure with a picture); each is measured where its travel starts (its top
// at the bottom of the screen) and where it ends (its bottom at the top): the picture covers the frame both times, and
// it really travels (its offset differs by about the depth). The frames carry data-move: since clean-1 item 1 a picture
// travels only as the plan's dealt move (tests/picture-quiet.mjs checks that an unmarked one stands still).
//   node tests/parallax-frame.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser; serves on
//   127.0.0.1:5531-5532)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { serveFolder } from '../skills/taste-skill/scripts/lib/serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(root, 'skills', 'taste-skill', 'assets');
const ok = (m) => console.log('ok - ' + m);
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'parallax-frame-'));
fs.symlinkSync(ASSETS, path.join(TMP, 'assets'), 'junction');
const photo = 'assets/photos/img/' + fs.readdirSync(path.join(ASSETS, 'photos', 'img')).find((f) => /-1200\.webp$/.test(f));

fs.writeFileSync(path.join(TMP, 'a.html'), `<!doctype html><html lang="en" data-type="place" data-motion="live" data-pictures="soft"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>parallax in a frame</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/motion/motion.css">
<style>body{margin:0} .gap{height:130vh} .f{height:420px;width:min(900px,80vw);margin:0 auto}</style></head><body><main>
<div class="gap"></div><figure class="frame frame--photo f" id="kit" data-scroll="parallax" data-move="photo-depth"><img class="frame__img" src="${photo}" alt="A room" width="1200" height="800"></figure>
<div class="gap"></div><figure class="f" id="plain" data-scroll="parallax" data-move="photo-depth"><img src="${photo}" alt="A room" width="1200" height="800"></figure>
<div class="gap"></div><figure class="f" id="pic" data-scroll="parallax" data-move="photo-depth"><picture><img src="${photo}" alt="A room" width="1200" height="800"></picture></figure>
<div class="gap"></div></main><script type="module" src="assets/motion/motion.js"></script></body></html>`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = startChrome({ base: path.join(TMP, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
const srv = await serveFolder(TMP, { from: 5531, to: 5532 });
let failed = null;
try {
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await S('Page.navigate', { url: srv.url(path.join(TMP, 'a.html')) });
  for (let i = 0; i < 60; i++) { await sleep(100); if (await ev('document.readyState === "complete" && document.documentElement.classList.contains("m-live") && [...document.images].every((i) => i.complete)').catch(() => false)) break; }
  await sleep(300);
  // the frame at a given place: 'start' its top 1px above the screen's bottom, 'end' its bottom 1px below the top
  const at = async (id, where) => {
    const y = await ev(`(() => { const r = document.getElementById('${id}').getBoundingClientRect(); return r.top + scrollY - ${where === 'start' ? 'innerHeight + 1' : '(-r.height + 1)'}; })()`);
    await ev(`scrollTo(0, ${y})`); await sleep(250);
    return ev(`(() => { const f = document.getElementById('${id}'), p = f.querySelector('img, video'), a = f.getBoundingClientRect(), c = p.getBoundingClientRect();
      return { p: parseFloat(getComputedStyle(f).getPropertyValue('--m-p')), gapTop: Math.round((c.top - a.top) * 10) / 10, gapBottom: Math.round((a.bottom - c.bottom) * 10) / 10, off: Math.round((c.top - a.top) * 10) / 10, h: Math.round(c.height), fh: Math.round(a.height) }; })()`);
  };
  for (const [id, label] of [['kit', 'a kit frame with .frame__img'], ['plain', 'a plain figure with an img'], ['pic', 'a figure with a picture']]) {
    const s = await at(id, 'start'), e = await at(id, 'end');
    for (const [m, w] of [[s, 'start'], [e, 'end']]) assert.ok(m.gapTop <= 0.5 && m.gapBottom <= 0.5, `${label}: at the ${w} of the travel (--m-p ${m.p}) the frame shows a gap (top ${m.gapTop}px, bottom ${m.gapBottom}px; picture ${m.h}px in a ${m.fh}px frame)`);
    assert.ok(Math.abs(e.off - s.off) >= 80, `${label}: the picture does not travel (offset ${s.off} then ${e.off})`);
    ok(`${label}: picture ${s.h}px in a ${s.fh}px frame, no gap at the start (--m-p ${s.p.toFixed(2)}, offset ${s.off}) or the end (--m-p ${e.p.toFixed(2)}, offset ${e.off})`);
  }
} catch (e) { failed = e; }
finally { try { await b.close(); } catch {} try { await srv.close(); } catch {} }
try { fs.unlinkSync(path.join(TMP, 'assets')); } catch {}
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('parallax-frame: all passed');

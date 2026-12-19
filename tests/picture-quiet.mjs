#!/usr/bin/env node
// Every picture appears quietly (clean-1 item 1, assets/motion/motion.js and motion.css; r20: clip wipes, scale-ins,
// 40px rises and parallax dealt for variety read as random). A picture that reveals fades in with a short rise
// (opacity 0 to 1, 12 to 16px, 500 to 700ms, once, an ease-out curve), and nothing moves it on scroll. The clip and
// scale reveals and the parallax travel stay, by name only: on an element marked data-move (the plan's one motion
// idea) or inside one.
// One headless Chrome at 1440x900 with motion live, every animate() call recorded: a plain picture (data-reveal="up"),
// a kit frame that still says data-reveal="clip", one that says "scale", a grid of pictures (data-reveal="stagger"), a
// parallax frame and a drift frame, all unmarked; then a clip frame and a parallax frame marked data-move. Run twice:
// <html> without data-picture-reveal and with data-picture-reveal="fade".
//   node tests/picture-quiet.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser; serves on
//   127.0.0.1:5551-5552)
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
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'picture-quiet-'));
fs.symlinkSync(ASSETS, path.join(TMP, 'assets'), 'junction');
const photo = 'assets/photos/img/' + fs.readdirSync(path.join(ASSETS, 'photos', 'img')).find((f) => /-1200\.webp$/.test(f));
const img = (alt) => `<img src="${photo}" alt="${alt}" width="1200" height="800">`;

const page = (attr) => `<!doctype html><html lang="en" data-motion="live"${attr}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>quiet pictures</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/motion/motion.css">
<style>body{margin:0} .gap{height:120vh} .f{height:420px;width:min(900px,80vw);margin:0 auto;display:block} .f img{width:100%;height:100%;object-fit:cover;display:block}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;width:min(1100px,90vw);margin:0 auto} .grid figure{margin:0;aspect-ratio:4/5} .grid img{width:100%;height:100%;object-fit:cover;display:block}</style></head><body><main>
<section class="hero"><h1>Quiet pictures</h1></section>
<div class="gap"></div><figure class="f" id="plain" data-reveal="up">${img('A room')}</figure>
<div class="gap"></div><figure class="frame frame--photo f" id="clip" data-reveal="clip">${img('A hall')}</figure>
<div class="gap"></div><figure class="f" id="scale" data-reveal="scale">${img('A table')}</figure>
<div class="gap"></div><div class="grid" id="grid" data-reveal="stagger"><figure>${img('One')}</figure><figure>${img('Two')}</figure><figure>${img('Three')}</figure></div>
<div class="gap"></div><figure class="f" id="para" data-scroll="parallax">${img('A valley')}</figure>
<div class="gap"></div><figure class="f" id="drift" data-scroll="drift">${img('A lake')}</figure>
<div class="gap"></div><figure class="f" id="named-clip" data-reveal="clip" data-move="clip-open">${img('A door')}</figure>
<div class="gap"></div><figure class="f" id="named-para" data-scroll="parallax" data-move="photo-depth">${img('A ridge')}</figure>
<div class="gap"></div></main><script type="module" src="assets/motion/motion.js"></script></body></html>`;
fs.writeFileSync(path.join(TMP, 'a.html'), page(''));
fs.writeFileSync(path.join(TMP, 'b.html'), page(' data-picture-reveal="fade"'));

// every animate() call, with the element it ran on (its own id, or the id of the nearest block that has one)
const RECORD = `(() => { window.__anims = []; const own = Element.prototype.animate;
  Element.prototype.animate = function (frames, opts) {
    const a = own.call(this, frames, opts), o = typeof opts === 'number' ? { duration: opts } : (opts || {});
    const host = this.id || this.closest('[id]')?.id || '';
    window.__anims.push({ host, self: this.id === host, tag: this.localName, frames: JSON.parse(JSON.stringify(Array.isArray(frames) ? frames : [])), duration: o.duration, iterations: o.iterations ?? 1, easing: o.easing || 'linear', pseudo: o.pseudoElement || '' });
    return a;
  }; })();`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = startChrome({ base: path.join(TMP, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
const srv = await serveFolder(TMP, { from: 5551, to: 5552 });
let failed = null;
try {
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  const errors = [];
  b.on((e) => { if (e.method === 'Runtime.exceptionThrown') errors.push(e.params?.exceptionDetails?.exception?.description || e.params?.exceptionDetails?.text || 'exception'); });
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await S('Page.addScriptToEvaluateOnNewDocument', { source: RECORD });
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  for (const [file, label] of [['a.html', 'no data-picture-reveal'], ['b.html', 'data-picture-reveal="fade"']]) {
    await S('Page.navigate', { url: srv.url(path.join(TMP, file)) });
    for (let i = 0; i < 60; i++) { await sleep(100); if (await ev('document.readyState === "complete" && document.documentElement.classList.contains("m-live") && [...document.images].every((i) => i.complete)').catch(() => false)) break; }
    await sleep(300);
    // bring a block to the middle of the screen and let its reveal finish
    const visit = async (id) => { await ev(`(() => { const r = document.getElementById('${id}').getBoundingClientRect(); scrollTo(0, r.top + scrollY - (innerHeight - r.height) / 2); })()`); await sleep(900); };
    // where the picture sits in its frame, and whether the frame itself is moved, at three places on the screen
    const still = async (id) => {
      const out = [];
      for (const k of [0.15, 0.5, 0.85]) {
        await ev(`(() => { const r = document.getElementById('${id}').getBoundingClientRect(); scrollTo(0, r.top + scrollY - innerHeight * ${k}); })()`); await sleep(200);
        out.push(await ev(`(() => { const f = document.getElementById('${id}'), p = f.querySelector('img'), a = f.getBoundingClientRect(), c = p.getBoundingClientRect(), cs = getComputedStyle(f), ps = getComputedStyle(p);
          return { off: Math.round((c.top - a.top) * 10) / 10, frame: [cs.translate, cs.scale, cs.transform].join(' '), pic: [ps.translate, ps.scale, ps.transform].join(' ') }; })()`));
      }
      return out;
    };
    const quiet = (a, where) => {
      const keys = new Set(a.frames.flatMap((f) => Object.keys(f).filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k))));
      assert.deepEqual([...keys].sort(), ['opacity', 'translate'], `${where}: the picture reveal moves ${[...keys].join(', ')} (only opacity and a short rise)`);
      assert.equal(Number(a.frames[0].opacity), 0, `${where}: the reveal does not start from opacity 0`);
      assert.equal(Number(a.frames.at(-1).opacity), 1, `${where}: the reveal does not end at opacity 1`);
      const rise = parseFloat(String(a.frames[0].translate).match(/([\d.]+)px\)?\s*$/)?.[1]);
      assert.ok(rise >= 12 && rise <= 16, `${where}: the picture rises ${rise}px (12 to 16px)`);
      assert.ok(a.duration >= 500 && a.duration <= 700, `${where}: the reveal takes ${a.duration}ms (500 to 700ms)`);
      assert.equal(a.iterations, 1, `${where}: the reveal repeats`);
      assert.ok(/cubic-bezier|ease-out/.test(a.easing) && a.easing !== 'linear', `${where}: the reveal runs on ${a.easing}, not an ease-out`);
      return rise;
    };

    for (const id of ['plain', 'clip', 'scale']) {
      await visit(id);
      const mine = await ev(`__anims.filter((a) => a.host === '${id}')`);
      assert.equal(mine.length, 1, `${label}: #${id} takes ${mine.length} animations (${mine.map((a) => a.tag + (a.pseudo || '') + ' ' + Object.keys(a.frames[0] || {}).join('+')).join(', ')}); one quiet fade expected`);
      assert.ok(mine[0].self && !mine[0].pseudo, `${label}: #${id}: the fade runs on ${mine[0].tag}${mine[0].pseudo}, not on the frame`);
      const rise = quiet(mine[0], `${label}: #${id}`);
      const s = await still(id);
      assert.ok(s.every((m) => m.off === s[0].off && m.frame === s[0].frame && m.pic === s[0].pic), `${label}: #${id} moves on scroll after its reveal: ${JSON.stringify(s)}`);
      ok(`${label}: #${id} (data-reveal="${id === 'plain' ? 'up' : id}") fades in with a ${rise}px rise over ${mine[0].duration}ms, once, and stands still on scroll`);
    }
    await visit('grid');
    const grid = await ev(`__anims.filter((a) => a.host === 'grid')`);
    assert.equal(grid.length, 3, `${label}: the grid of three pictures takes ${grid.length} animations`);
    grid.forEach((a, i) => quiet(a, `${label}: grid picture ${i + 1}`));
    ok(`${label}: a staggered grid of three pictures: each fades in quietly`);

    for (const id of ['para', 'drift']) {
      const s = await still(id);
      assert.ok(s.every((m) => Math.abs(m.off - s[0].off) < 0.5 && m.pic === s[0].pic), `${label}: unmarked #${id} (data-scroll="${id === 'para' ? 'parallax' : 'drift'}") moves its picture on scroll: ${JSON.stringify(s)}`);
      assert.ok(s.every((m) => !/scale|1\.06/.test(m.pic) || /none/.test(m.pic)), `${label}: unmarked #${id} scales its picture: ${s[0].pic}`);
      ok(`${label}: unmarked data-scroll="${id === 'para' ? 'parallax' : 'drift'}": the picture stands still in its frame (offset ${s[0].off}px at three places)`);
    }

    await visit('named-clip');
    const nc = await ev(`__anims.filter((a) => a.host === 'named-clip')`);
    assert.ok(nc.some((a) => a.pseudo === '::after'), `${label}: the clip marked data-move does not play its cover (${nc.length} animations)`);
    ok(`${label}: data-reveal="clip" marked data-move plays its clip, by name`);
    const np = await still('named-para');
    assert.ok(Math.abs(np[2].off - np[0].off) >= 30, `${label}: the parallax marked data-move does not travel: ${JSON.stringify(np)}`);
    ok(`${label}: data-scroll="parallax" marked data-move travels (offset ${np[0].off} to ${np[2].off}px), by name`);
  }
  assert.deepEqual(errors, [], 'the page threw: ' + errors.join('; '));
} catch (e) { failed = e; }
finally { try { await b.close(); } catch {} try { await srv.close(); } catch {} }
try { fs.unlinkSync(path.join(TMP, 'assets')); } catch {}
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('picture-quiet: all passed');

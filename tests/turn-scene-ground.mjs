#!/usr/bin/env node
// One owner per section: a colour turn (data-scroll="turn", motion.js) on a scene with its own ground (data-scene +
// data-ground, scene.js) steps aside, so the scene layer alone changes the ground and its ink (gate-41 item 1, r20
// Tracewell: the close kept the kit section's turn, the turn held the page's white ink while the scene ground had
// mixed to lime, and the heading read white on lime).
// One headless Chrome at 1440x900 with motion live, a dark page (white ink, lime accent) ending in a close that carries
// both: data-scene="quiet" data-ground="--p-accent" data-scroll="turn".
//   - the turn does not arm on that section (no m-turn-on), and a turn on a section without a scene ground still does;
//   - scrolling through the close's arrival at a reader's pace (24px every 60ms, 400px a second), the heading reads at
//     3:1 or more against the ground under it at every step (the worst point of a hand-over between near-black and
//     near-white inks is about 3.9:1): the turn's 900ms ink transition ran on the clock while the ground mixed with the
//     scroll, so the heading was still white when the ground was already lime;
//   - at the end state (the page's end) the heading reads at 7:1 or more on the lime ground;
//   - the CSS alone keeps the turn's held ink and its clock-timed transition off a scene ground (the same page with the
//     turn armed by hand, as a motion.js older than this fix or one run before the attributes were set would leave it).
//   node tests/turn-scene-ground.mjs     (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser; serves on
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
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'turn-scene-'));
fs.symlinkSync(ASSETS, path.join(TMP, 'assets'), 'junction');

const para = 'Open source and free for teams. Hosted from twenty dollars a month, with every span kept for thirty days.';
const page = ({ armed = false } = {}) => `<!doctype html><html lang="en" data-motion="live"><head><meta charset="utf-8"><title>turn and scene ground</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/motion/motion.css"><link rel="stylesheet" href="assets/scene/scene.css">
<style>:root{--p-bg:#0f1f10;--p-surface:#162a17;--p-ink:#ffffff;--p-muted:#b7b7b7;--p-accent:#c6fa94;--p-accent-ink:#000000;--p-action:#ffffff;--p-action-ink:#111111;--sc-on-light:var(--p-accent-ink)}
body{margin:0;font:18px/1.5 system-ui,sans-serif} h2{font-size:56px;margin:0 0 24px} section{min-height:110vh}</style></head>
<body><main>
<section id="one" data-scene="quiet" data-ground="--p-bg"><div class="sc-words"><h2>One</h2><p>${para}</p></div></section>
<section id="plain" class="section ground-brand" data-scroll="turn"><div class="wrap"><h2>A turn without a scene ground</h2><p>${para}</p></div></section>
<section id="two" data-scene="quiet" data-ground="--p-bg"><div class="sc-words"><h2>Two</h2><p>${para}</p></div></section>
<section id="close" class="section" data-scene="quiet" data-ground="--p-accent" data-scroll="turn" data-pattern="sec-close-cta-centred-heading-band-turns-colour"><div class="wrap"><div class="in">
<h2 id="close-h">Every span says how long it took.</h2><p>${para}</p><a class="btn btn--primary" href="#one">Try it</a></div></div></section>
</main><footer style="padding:40px">Footer</footer>
<script src="assets/scene/scene.js"></script>
<script type="module" src="assets/motion/motion.js"></script>
${armed ? `<script type="module">const c = document.getElementById('close'); new IntersectionObserver((es) => es.forEach((e) => c.classList.toggle('is-turned', e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -45% 0px' }).observe(c); c.classList.add('m-turn-on', 'm-turn-ready');</script>` : ''}
</body></html>`;
fs.writeFileSync(path.join(TMP, 'a.html'), page());
fs.writeFileSync(path.join(TMP, 'b.html'), page({ armed: true }));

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
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  const open = async (file) => {
    await S('Page.navigate', { url: srv.url(path.join(TMP, file)) });
    for (let i = 0; i < 80; i++) { await sleep(100); if (await ev('document.readyState === "complete" && !!window.tasteScene && document.documentElement.classList.contains("m-live")').catch(() => false)) break; }
    await sleep(400);
  };
  // the heading's contrast against the ground under it: the section's own background where it paints one, else the
  // body's live ground
  const probe = `(() => {
    const rgb = (s) => (s.match(/[\\d.]+/g) || []).slice(0, 4).map(Number);
    const lin = (c) => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
    const L = (c) => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
    const h = document.getElementById('close-h'), sec = h.closest('section');
    const sb = rgb(getComputedStyle(sec).backgroundColor), body = rgb(getComputedStyle(document.body).backgroundColor);
    const g = sb.length === 4 && sb[3] === 0 || sb.length < 3 ? body : sb.slice(0, 3);
    const f = rgb(getComputedStyle(h).color), a = L(f), c = L(g), r = h.getBoundingClientRect();
    return { top: Math.round(sec.getBoundingClientRect().top), inView: r.top >= 0 && r.bottom <= innerHeight, k: (Math.max(a, c) + .05) / (Math.min(a, c) + .05), ink: f.join(' '), ground: g.join(' '),
      armed: sec.classList.contains('m-turn-on'), turned: sec.classList.contains('is-turned'), plainArmed: document.getElementById('plain').classList.contains('m-turn-on') };
  })()`;

  for (const [file, label] of [['a.html', 'scene.js before motion.js'], ['b.html', 'the turn armed by hand (the CSS alone)']]) {
    await open(file);
    const first = await ev(probe);
    if (file === 'a.html') {
      assert.equal(first.armed, false, 'the turn armed on a section with a scene ground');
      assert.equal(first.plainArmed, true, 'the turn did not arm on a section without a scene ground');
      ok('the turn steps aside on a scene with its own ground (no m-turn-on) and still arms on a plain section');
    }
    const closeTop = await ev(`document.getElementById('close').getBoundingClientRect().top + scrollY`);
    const H = await ev('document.documentElement.scrollHeight - innerHeight');
    let worst = 99, worstAt = null, steps = 0;
    for (let y = Math.max(0, closeTop - 900); y <= Math.min(H, closeTop + 200); y += 24) {
      await ev(`scrollTo(0, ${y})`); await sleep(60);
      const m = await ev(probe);
      if (!m.inView) continue;
      steps++;
      if (m.k < worst) { worst = m.k; worstAt = m; }
    }
    assert.ok(steps >= 10, 'the heading was in view at ' + steps + ' steps');
    assert.ok(worst >= 3, `${label}: the close's heading reads at ${worst.toFixed(2)}:1 on its way in (${JSON.stringify(worstAt)})`);
    await ev(`scrollTo(0, ${H})`); await sleep(1500);
    const end = await ev(probe);
    assert.ok(end.k >= 7, `${label}: at the end state the heading reads at ${end.k.toFixed(2)}:1 (${JSON.stringify(end)})`);
    ok(`${label}: the heading reads at ${worst.toFixed(2)}:1 or more over ${steps} steps of the arrival and ${end.k.toFixed(2)}:1 at the end (ink ${end.ink} on ${end.ground})`);
  }
} catch (e) { failed = e; }
finally { try { await b.close(); } catch {} try { await srv.close(); } catch {} }
try { fs.unlinkSync(path.join(TMP, 'assets')); } catch {}
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('turn-scene-ground: all passed');

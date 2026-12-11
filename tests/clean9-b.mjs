#!/usr/bin/env node
// clean9-b (clean-9 Part B, 10 Dec, from the study of story moves): the kit for the moves, assets/moves.
//   the index    assets/moves/index.json is a list; each entry has an id, its skeleton (file) and demo, `carries` (move
//                ids of the study: clock, dial, converter, trail, before-after, sketch-to-building, build, choice, race,
//                route, push-inside, years, range-opened), what it needs and its marks; the skeleton is a held track
//                (data-mv, data-ar-track) loading moves.js after architecture.js; the demo's pictures are the kit's own
//                files; references/architecture.md names each piece; moves.js never listens to the scroll or the wheel
//                (it reads architecture.js's --ar-x) and every rule that hides a beat stands under .ar-on
//   each demo    at 1440 with motion: the stage is on, a beat at each resting step (--ar-x at the beat), one beat's words
//                at a time, and the readout moves with the scroll (its words or numbers, or for the wipe the two labels,
//                differ between the first beat and the last; the piece's --mv-v too); at 390 (a phone) and with reduced
//                motion it rests on its end state (the readout as at the last beat, every beat's words shown, nothing
//                wider than the screen); without script the markup is that end (its readout the same words, a number's
//                data-final its own)
//   the gate     tests/kit-clean.mjs (consistency.mjs --quick and the layout check at 1440 and 390) passes every demo
//   two forms    (clean-10a) a piece with a type form and a ui form names its software demo in demoUi; both demos are
//                walked the same way, the type demo gated
//   TASTE_SKILL_TMP=<dir> node tests/clean9-b.mjs [--only level-stage,trail] [--no-kit]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const dir = path.join(skill, 'assets', 'moves');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean9b-'));
const ok = (m) => console.log('ok - ' + m);
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1] || ''; };
const only = arg('only') ? new Set(arg('only').split(',')) : null;
const MOVES = ['clock', 'dial', 'converter', 'trail', 'before-after', 'sketch-to-building', 'build', 'choice', 'race', 'route', 'push-inside', 'years', 'range-opened'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = (f) => fs.readFileSync(f, 'utf8');

// ---------------------------------------------------------------- the index, the skeletons, the runtime
const index = JSON.parse(read(path.join(dir, 'index.json')));
assert.ok(Array.isArray(index) && index.length >= 7, 'index.json is a list of the pieces');
const ref = read(path.join(skill, 'references', 'architecture.md'));
for (const p of index) {
  for (const k of ['id', 'file', 'demo', 'carries', 'needs', 'marks']) assert.ok(p[k] && (!Array.isArray(p[k]) || p[k].length), p.id + ' lacks ' + k);
  for (const m of p.carries) assert.ok(MOVES.includes(m), `${p.id} carries "${m}", no move of the study`);
  const s = read(path.join(dir, p.file)), d = read(path.join(dir, p.demo)), du = p.demoUi ? read(path.join(dir, p.demoUi)) : null;
  for (const [name, src] of [[p.file, s], [p.demo, d], ...(du ? [[p.demoUi, du]] : [])]) {
    assert.match(src, /<section class="mv"[^>]*data-mv="[a-z-]+"[^>]*data-ar-track/, name + ': no held track of a move');
    assert.ok(p.carries.includes(src.match(/data-mv="([a-z-]+)"/)[1]), `${name}: its data-mv is not a move ${p.id} carries`);
    assert.match(src, /architecture\.js"><\/script>\s*<script defer src="[./]*moves\.js">/, name + ': moves.js after architecture.js');
    assert.match(src, /data-readout/, name + ': no readout');
  }
  for (const [name, src] of [[p.demo, d], ...(du ? [[p.demoUi, du]] : [])]) for (const m of src.matchAll(/\s(?:src|srcset)="([^"]+)"/g)) for (const u of m[1].split(',').map((c) => c.trim().split(/\s+/)[0]).filter((u) => /\.(webp|jpg|png)$/.test(u))) assert.ok(fs.existsSync(path.join(dir, 'demo', u)), name + ': ' + u + ' is missing');
  assert.ok(ref.includes('`' + p.id + '`'), 'architecture.md does not name ' + p.id);
}
const covered = new Set(index.flatMap((p) => p.carries));
for (const m of ['dial', 'converter', 'race', 'years', 'before-after', 'sketch-to-building', 'trail', 'route']) assert.ok(covered.has(m), 'no piece carries ' + m);
const js = read(path.join(dir, 'moves.js')), css = read(path.join(dir, 'moves.css'));
assert.doesNotMatch(js, /addEventListener\(\s*['"](scroll|wheel|touchmove|keydown)/, 'moves.js listens to the scroll, the wheel or the keys');
assert.match(js, /MutationObserver/, 'moves.js reads architecture.js\'s numbers as they are written');
for (const m of css.matchAll(/([^{}]*)\{[^}]*opacity:\s*0\s*;[^}]*\}/g)) if (/mv__card|mv__beat/.test(m[1])) assert.match(m[1], /\.ar-on/, 'a beat hidden outside the held stage: ' + m[1].trim());
ok(`index.json: ${index.length} pieces carrying ${[...covered].join(', ')}; skeletons and demos on the track, moves.js on architecture.js's numbers`);

// ---------------------------------------------------------------- the demos in a browser
let chrome = null, server = null, failed = null;
// (each demo of a piece: the type form's, and the ui form's where it has one)
const todo = index.filter((p) => !only || only.has(p.id)).flatMap((p) => [p, ...(p.demoUi ? [{ ...p, demo: p.demoUi, ui: true }] : [])]);
try {
  server = createStaticServer(skill, { page: path.join(dir, 'demo', 'level-stage.html') });
  const port = await listenLocal(server, 5661, 5669);
  chrome = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  await chrome.ready;
  const ua = String((await chrome.call('Browser.getVersion', {})).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
  const open = async (file, { width = 1440, height = 900, mobile = false, reduced = false, noscript = false } = {}) => {
    const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p = {}) => chrome.call(m, p, sessionId, 120000);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setUserAgentOverride', { userAgent: ua });
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    if (mobile) await S('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (reduced) await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    if (noscript) await S('Emulation.setScriptExecutionDisabled', { value: true });
    const errors = [];
    const stop = chrome.on((m) => { if (m.method === 'Runtime.exceptionThrown' && m.sessionId === sessionId) errors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text); });
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/assets/moves/${file}` });
    const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; i < 100; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await sleep(noscript ? 400 : 1200);
    return { ev, errors, close: () => { stop(); return chrome.call('Target.closeTarget', { targetId }); } };
  };
  // the readout's words (the readout [data-readout] with its numbers), white space folded
  const READ = `(() => { const s = document.querySelector('[data-mv][data-ar-track]'), r = s.querySelector('[data-readout]');
    const finals = [...s.querySelectorAll('[data-final]')].map((e) => [e.getAttribute('data-final'), e.textContent.trim()]);
    return { on: document.documentElement.classList.contains('ar-on'), read: r.textContent.replace(/\\s+/g, ' ').trim(), finals,
      cards: [...s.querySelectorAll('[data-ar-step] .mv__card')].map((c) => +getComputedStyle(c).opacity),
      wide: document.documentElement.scrollWidth > innerWidth + 1 }; })()`;
  for (const p of todo) {
    // 1440 with motion: each beat at rest
    const t = await open(p.demo);
    let walk;
    try {
      walk = await t.ev(`(async () => {
        const s = document.querySelector('[data-mv][data-ar-track]'), st = s.querySelector('.mv__stage'), r = s.querySelector('[data-readout]');
        const frames = () => new Promise((k) => requestAnimationFrame(() => requestAnimationFrame(k)));
        const steps = [...s.querySelectorAll('[data-ar-step]')], out = { on: document.documentElement.classList.contains('ar-on'), beats: [] };
        for (const step of steps) {
          const q = step.getBoundingClientRect();
          scrollTo(0, Math.round(scrollY + q.top + q.height / 2 - innerHeight / 2));
          await frames(); await new Promise((k) => setTimeout(k, 700)); await frames();
          const seen = steps.filter((b) => { const c = b.querySelector('.mv__card'), cq = c.getBoundingClientRect(); return +getComputedStyle(c).opacity > 0.3 && cq.bottom > 0 && cq.top < innerHeight; }).length;
          const labels = [...s.querySelectorAll('.mv-ba__labels > span')].map((e) => +getComputedStyle(e).opacity);
          out.beats.push({ x: parseFloat(s.style.getPropertyValue('--ar-x')), v: st.style.getPropertyValue('--mv-v'), read: r.textContent.replace(/\\s+/g, ' ').trim(), seen, labels });
        }
        return out; })()`);
      assert.deepEqual(t.errors, [], p.demo + ': a script error');
    } finally { await t.close(); }
    assert.ok(walk.on, p.demo + ': the stage is not on at 1440');
    walk.beats.forEach((b, i) => {
      assert.ok(Math.abs(b.x - i) < 0.15, `${p.demo}: at beat ${i} --ar-x is ${b.x}`);
      assert.equal(b.seen, 1, `${p.demo}: ${b.seen} beats' words on the screen at beat ${i} (one at a time)`);
    });
    const first = walk.beats[0], last = walk.beats.at(-1);
    assert.notEqual(first.v, last.v, `${p.demo}: --mv-v stands still (${first.v})`);
    if (p.id === 'before-after') assert.ok(first.labels[0] > 0.5 && first.labels[1] < 0.3 && last.labels[0] < 0.3 && last.labels[1] > 0.5, p.demo + ': the labels do not follow the wipe: ' + JSON.stringify([first.labels, last.labels]));
    else assert.notEqual(first.read, last.read, `${p.demo}: the readout stands still ("${first.read}")`);
    // the phone, reduced motion and no script rest on the end
    const ends = {};
    for (const [k, o] of [['phone', { width: 390, height: 844, mobile: true }], ['reduced', { reduced: true }], ['noscript', { noscript: true }]]) {
      const e = await open(p.demo, o);
      try { ends[k] = await e.ev(READ); if (k !== 'noscript') assert.deepEqual(e.errors, [], `${p.demo} (${k}): a script error`); } finally { await e.close(); }
      const E = ends[k];
      assert.ok(!E.on, `${p.demo} (${k}): the stage is on`);
      assert.equal(E.read, last.read, `${p.demo} (${k}): the readout rests on "${E.read}", the last beat's is "${last.read}"`);
      assert.ok(E.cards.every((c) => c === 1), `${p.demo} (${k}): a beat's words hidden: ${E.cards}`);
      assert.ok(!E.wide, `${p.demo} (${k}): wider than the screen`);
      for (const [f, txt] of E.finals) assert.equal(parseFloat(String(txt).replace(/[^\d.]/g, '')), parseFloat(f.replace(/[^\d.]/g, '')), `${p.demo} (${k}): data-final ${f} against "${txt}"`);
    }
    ok(`${p.id}${p.ui ? ' (ui)' : ''}: ${walk.beats.length} beats at rest, one beat's words at a time, the readout from "${first.read || first.labels}" to "${last.read || last.labels}"; the phone, reduced motion and no script on the end`);
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.close(); } catch {}
  try { server?.close(); } catch {}
}

// ---------------------------------------------------------------- the gate on every demo
// (the type form's demos and the pieces' only demos; a ui demo is walked above and gated as a software page builds it,
// with the product's screens: its window alone changes a third of the screen, under motion-big's 40%)
if (!failed && !process.argv.includes('--no-kit')) {
  try {
    for (const p of todo.filter((x) => !x.ui)) {
      const out = path.join(work, 'kit-' + p.id + (p.ui ? '-ui' : ''));
      const r = await runCheck([path.join(ROOT, 'tests', 'kit-clean.mjs'), '--page', path.join(dir, p.demo), '--profile', path.join(out, 'profile'), '--out', path.join(out, 'out')], ROOT, 12 * 60000);
      const said = (r.stdout + r.stderr).trim().split('\n').filter((l) => /FAIL|clean|not checked|layout /.test(l)).slice(-4).join('\n');
      assert.ok(r.status === 0 && /1 clean, 0 with a FAIL/.test(r.stdout + r.stderr), `${p.demo} does not pass kit-clean:\n${said || r.error}`);
      ok(`${p.id}${p.ui ? ' (ui)' : ''}: kit-clean passes the demo (consistency.mjs --quick and the layout check, 1440 and 390)`);
    }
  } catch (e) { failed = e; }
}
try { fs.rmSync(work, { recursive: true, force: true }); } catch {}
if (failed) { console.error(failed); process.exitCode = 1; }
else console.log('clean9-b: all passed');

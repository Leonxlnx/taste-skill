#!/usr/bin/env node
// The page architectures (references/architecture.md, assets/architecture). Without a browser: the index, the
// skeletons' fillers and the deal. With one headless Chrome (about 60 s): every skeleton opens without a console
// error, the keyboard scrolls it, the architecture is on at 1440px, reduced motion and 390px give the plain stack
// with no sideways overflow and no text under the body size, the stage's camera moves, the script path writes the
// progress where CSS scroll timelines are switched off, and the opt-in smooth wheel moves the page.
//   node tests/architecture.mjs        (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { readArchitectures, dealArchitecture, architectureLines } from '../skills/taste-skill/scripts/architecture.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const dir = path.join(skill, 'assets', 'architecture');
const ok = (m) => console.log('ok - ' + m);
const all = readArchitectures();
const files = all.filter((a) => a.file);

// ---- the index and the skeletons
{
  assert.equal(all[0].id, 'classic-stack');
  for (const a of all) {
    for (const k of ['id', 'line', 'kinds', 'stories', 'sections', 'pinned', 'moves', 'sees']) assert.ok(a[k] && (!Array.isArray(a[k]) || a[k].length), a.id + ' lacks ' + k);
    for (const c of a.cues || []) new RegExp(c, 'i');
    if (a.file) assert.ok(a.needs && a.cues.length, a.id + ' lacks needs or cues');
  }
  const onDisk = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).sort();
  assert.deepEqual(onDisk, files.map((a) => a.file).sort(), 'index.json and the skeleton files differ');
  for (const a of files) {
    const s = fs.readFileSync(path.join(dir, a.file), 'utf8');
    assert.ok(s.includes(`data-architecture="${a.id}"`), a.file + ': data-architecture');
    assert.ok(/data-ar-track/.test(s), a.file + ': no track of its own');
    assert.ok(s.includes('<script defer src="architecture.js">'), a.file + ': the runtime');
    assert.ok(!/https?:\/\//.test(s), a.file + ': a URL in a skeleton');
    // everything that is not the architecture is marked as filler
    for (const m of s.matchAll(/<section class="(section|hero[^"]*)"[^>]*>/g)) assert.ok(/ data-ar-filler/.test(m[0]), a.file + ': a stand-in section without data-ar-filler: ' + m[0]);
    assert.ok(!/class="ar-fact">\[Fact\]<\/p><p>\[What the fact means/.test(s), a.file + ': the bare facts row is back');
  }
  const ref = fs.readFileSync(path.join(skill, 'references', 'architecture.md'), 'utf8');
  for (const a of all) assert.ok(ref.includes('`' + a.id + '`'), 'architecture.md does not name ' + a.id);
  assert.ok(ref.includes('data-ar-filler') && ref.includes('data-ar-view') && ref.includes('data-ar-smooth'));
  assert.ok(!/https?:\/\//.test(ref), 'a URL in architecture.md');
  assert.ok(fs.readFileSync(path.join(skill, 'references/kit.md'), 'utf8').includes('architecture.md'), 'references/kit.md does not point to architecture.md');
  ok(`index.json: ${all.length} architectures, ${files.length} skeletons on disk, fillers marked, the reference names each`);
}

// ---- the deal
{
  const brief = 'A small drone that counts warehouse inventory at night, step by step, and reports by morning. First it flies, then it reads every label.';
  const base = { page: 'product', story: 'work-path', sections: 8, brief };
  const a = dealArchitecture({ ...base, seed: 7 }), b = dealArchitecture({ ...base, seed: 7 });
  assert.equal(a.pick.id, b.pick.id, 'the same seed gives another build');
  const picks = new Set(); for (let i = 0; i < 60; i++) picks.add(dealArchitecture({ ...base, seed: i }).pick.id);
  assert.ok(picks.size >= 3, 'sixty seeds give only ' + [...picks].join(', '));
  for (let i = 0; i < 40; i++) {
    // (deal-35: every page of five sections or more gets a built architecture; the classic stack only under five or with calm)
    for (const n of [5, 6, 8, 11]) assert.notEqual(dealArchitecture({ ...base, sections: n, seed: i }).pick.id, 'classic-stack', 'a page of ' + n + ' sections got the classic stack');
    assert.notEqual(dealArchitecture({ page: 'place', story: 'claim-proofs', sections: 8, brief: 'We sell good things to nice people.', seed: i }).pick.id, 'classic-stack', 'a brief that names nothing still gets a built architecture');
    assert.equal(dealArchitecture({ ...base, sections: 4, seed: i }).pick.id, 'classic-stack', 'a page of four sections stays on the stack');
    assert.equal(dealArchitecture({ ...base, calm: true, seed: i }).pick.id, 'classic-stack', '--architecture calm is the classic stack');
    for (const page of ['software', 'tech', 'product', 'place', 'service', 'gaming']) assert.notEqual(dealArchitecture({ page, story: 'claim-proofs', sections: 7, brief: '', seed: i }).pick.id, 'classic-stack', page + ' without a brief got the classic stack');
    assert.notEqual(dealArchitecture({ page: 'product', story: 'chapters', sections: 7, has: 'photo,pictures:9', brief: 'stoneware made of local clay in layers', seed: i }).pick.id, 'built-in-steps', 'a drawing built in steps beside photographs');
  }
  {
    // by fit: what the brief has in hand speaks for the architecture made for it
    const share = (o, id) => { let k = 0; for (let i = 0; i < 200; i++) if (dealArchitecture({ ...o, seed: 'f' + i }).pick.id === id) k++; return k / 200; };
    const hours = { page: 'place', story: 'day-with-it', sections: 7, has: 'photo', brief: 'A bouldering hall, open daily 10 to 23, new routes every week.' };
    assert.ok(share(hours, 'day-journey') >= 0.25, 'hours in the brief: day-journey at ' + share(hours, 'day-journey'));
    const steps = { page: 'software', story: 'work-path', sections: 7, has: 'ui,steps', brief: 'You record interviews, then tag moments, then see the patterns.' };
    assert.ok(share(steps, 'sticky-spine') >= 0.25, 'steps and the UI: sticky-spine at ' + share(steps, 'sticky-spine'));
    const range = { page: 'service', story: 'catalogue-argued', sections: 8, has: 'photo,list', brief: 'An architecture studio with twelve projects.' };
    assert.ok(share(range, 'sideways-chapter') + share(range, 'index-first') >= 0.5, 'a range with photographs: the sideways chapter or the index');
    for (const o of [hours, steps, range]) for (const id of new Set(Array.from({ length: 200 }, (_, i) => dealArchitecture({ ...o, seed: 'f' + i }).pick.id))) assert.ok(share(o, id) <= 0.45, id + ' takes ' + share(o, id) + ' of one brief');
    // spread by the recent deals: the last two dealt stand behind
    const recent = []; const seen = new Set(); let twice = 0;
    for (let i = 0; i < 24; i++) { const d = dealArchitecture({ ...hours, seed: 'r' + i, recent }); if (recent.slice(-1).includes(d.pick.id)) twice++; recent.push(d.pick.id); seen.add(d.pick.id); }
    assert.ok(twice <= 3, 'the same architecture twice in a row ' + twice + ' times in 24 deals');
    assert.ok(seen.size >= 3, 'twenty-four deals of one brief gave only ' + [...seen].join(', '));
  }
  assert.equal(dealArchitecture({ ...base, force: 'zoom-through' }).pick.id, 'zoom-through');
  assert.throws(() => dealArchitecture({ ...base, force: 'nope' }));
  const held = dealArchitecture({ ...base, force: 'sticky-spine' });
  const lines = architectureLines(held).join('\n');
  assert.match(lines, /pinned: /); assert.match(lines, /data-ar-filler/); assert.match(lines, /a different picture at each step/);
  assert.match(lines, /Built as dealt: its data-ar-track/); assert.match(lines, /Swap: <dealt id> to <built id>/);
  ok('the deal: seeded, varied over seeds, a built architecture from five sections on (by fit, spread by the recent deals), the classic stack under five or with calm, the Swap line');
}

// ---- in the browser
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'architecture-test-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = startChrome({ base: path.join(TMP, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', '--allow-file-access-from-files', ...CPU_GL, '--window-size=1440,900'] });
let failed = null;
try {
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId);
  let logs = [];
  b.on((e) => {
    if (e.sessionId !== sessionId) return;
    if (e.method === 'Runtime.exceptionThrown') logs.push('exception: ' + (e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text));
    if (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') logs.push('console.error: ' + e.params.args.map((a) => a.value || a.description).join(' '));
    if (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') logs.push('log: ' + e.params.entry.text + ' ' + (e.params.entry.url || ''));
  });
  await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable');
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const open = async (url, { w = 1440, h = 900, reduced = false } = {}) => {
    logs = [];
    await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
    await S('Emulation.setTouchEmulationEnabled', { enabled: w < 600 });
    await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
    await S('Page.navigate', { url });
    for (let i = 0; i < 50; i++) { await sleep(100); if (await ev('document.readyState === "complete" && !!document.querySelector("[data-ar-track]")').catch(() => false)) break; }
    await sleep(350);
  };
  const scrollTo = (y) => ev(`scrollTo({top:${y},behavior:'instant'}); new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(scrollY))))`);
  const key = async (k, code, vk) => { for (const type of ['rawKeyDown', 'keyUp']) await S('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); };
  // text under the body size, and what sticks out sideways
  const measure = `(() => { const d = document.documentElement, small = [];
    for (const el of document.querySelectorAll('main p, main li, main h2, main h3, main figcaption, main a, [data-ar-track] span, [data-ar-track] div')) {
      if (el.closest('svg, .nav, .skip-link, .btn') || !el.offsetParent) continue;
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const f = parseFloat(getComputedStyle(el).fontSize); if (f < 16) small.push(el.tagName + '.' + el.className + ' ' + f);
    }
    return { on: d.classList.contains('ar-on'), over: d.scrollWidth - innerWidth, small: [...new Set(small)], h: d.scrollHeight, at: (document.querySelector('[data-ar-steps]') || d).getAttribute('data-ar-at') }; })()`;

  const holds = [];
  for (const a of files) {
    const url = pathToFileURL(path.join(dir, a.file)).href;
    // 1440: the architecture is on, no error on the way down, the keyboard scrolls
    await open(url);
    let m = await ev(measure);
    assert.ok(m.on, a.id + ': html.ar-on is missing at 1440px');
    assert.ok(m.over <= 1, a.id + ': ' + m.over + 'px sideways overflow at 1440px');
    assert.deepEqual(m.small, [], a.id + ': text under 16px at 1440px');
    assert.ok(m.h > 1800, a.id + ': the page is only ' + m.h + 'px tall');
    // the held stage holds 2 to 4 screens, about a screen a beat (clean-4 item 1; r22: 5 screens for two photos): the
    // distance the stage stays stuck in its track; the zoom is one gesture (1 to 3), snap chapters pin nothing
    const held = await ev(`(() => { const t = document.querySelector('[data-ar-track]'); const s = [...t.querySelectorAll('*')].find((el) => getComputedStyle(el).position === 'sticky' && !el.matches('.ar-index__preview')); if (!s) return null;
      return { screens: +((s.parentElement.getBoundingClientRect().height - s.getBoundingClientRect().height) / innerHeight).toFixed(2), beats: t.querySelectorAll('[data-ar-step], .ar-panel').length }; })()`);
    if (a.holds && held) {
      const [lo, hi] = a.id === 'zoom-through' ? [1, 3] : [2, 4];
      assert.ok(held.screens >= lo - 0.1 && held.screens <= hi, a.id + ': the stage holds ' + held.screens + ' screens (' + lo + ' to ' + hi + ')');
      // (clean-5: the indexed build lists its four or five steps on screen, so it may carry five)
      const most = a.id === 'indexed-build' ? 5 : 4;
      if (a.id !== 'zoom-through') assert.ok(held.beats >= 3 && held.beats <= most, a.id + ': ' + held.beats + ' beats in the skeleton (3 to ' + most + ')');
      holds.push(a.id + ' ' + held.screens);
    }
    // the held picture stands in the grid, never edge to edge (clean-4 item 1; r22 Osteria: near-full-width pasta held
    // five screens): a state of pinned-chapter or day-journey, a screen into its hold, is 56% of the width and 82% of the
    // height at most, inside the page's side margins
    if (['pinned-chapter', 'day-journey'].includes(a.id)) {
      const pic = await ev(`(async () => { const t = document.querySelector('[data-ar-track]'); scrollTo({ top: t.getBoundingClientRect().top + scrollY + innerHeight, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 800));
        const s = t.querySelector('[data-ar-state].is-on') || t.querySelector('[data-ar-state]'), r = s.getBoundingClientRect(); return { w: +(r.width / innerWidth).toFixed(2), h: +(r.height / innerHeight).toFixed(2), left: Math.round(r.left), right: Math.round(innerWidth - r.right) }; })()`);
      assert.ok(pic.w <= 0.56 && pic.h <= 0.82 && pic.left >= 24 && pic.right >= 24, a.id + ': the held picture is not in the grid: ' + JSON.stringify(pic));
      holds.push(a.id + ' picture ' + Math.round(pic.w * 100) + '% x ' + Math.round(pic.h * 100) + '%');
    }
    if (a.id === 'snap-chapters') assert.ok(await ev('document.querySelectorAll(".ar-chapter").length') <= 4, 'snap-chapters: more than four chapters');
    for (let i = 1; i <= 8; i++) await scrollTo(Math.round((m.h - 900) * i / 8));
    await scrollTo(0);
    await key('PageDown', 'PageDown', 34); await sleep(500);
    const y1 = await ev('scrollY');
    assert.ok(y1 > 300, a.id + ': Page Down moved the page ' + y1 + 'px');
    await key('End', 'End', 35); await sleep(700);
    const y2 = await ev('scrollY');
    assert.ok(y2 >= m.h - 900 - 2, a.id + ': End stops at ' + y2 + ' of ' + (m.h - 900) + ' (the page holds the scroll)');
    await key('Home', 'Home', 36);
    for (let i = 0; i < 25 && await ev('scrollY') >= 2; i++) await sleep(100);
    assert.ok(await ev('scrollY') < 2, a.id + ': Home does not come back to the top');
    assert.deepEqual(logs, [], a.id + ': errors at 1440px');
    // reduced motion: the stack
    await open(url, { reduced: true });
    m = await ev(measure);
    assert.ok(!m.on, a.id + ': reduced motion still gets the architecture');
    assert.ok(m.over <= 1, a.id + ': sideways overflow with reduced motion');
    if (await ev('!!document.querySelector("[data-ar-steps]")')) assert.equal(m.at, 'all', a.id + ': the stack does not show every part');
    assert.equal(await ev(`[...document.querySelectorAll('[data-ar-track] *')].filter((el) => getComputedStyle(el).position === 'sticky' && !el.matches('.ar-index__preview')).length`), 0, a.id + ': something still sticks with reduced motion');
    assert.deepEqual(logs, [], a.id + ': errors with reduced motion');
    // a phone: the stack, readable
    await open(url, { w: 390, h: 800 });
    m = await ev(measure);
    assert.ok(!m.on, a.id + ': 390px still gets the architecture');
    assert.ok(m.over <= 1, a.id + ': ' + m.over + 'px sideways overflow at 390px');
    assert.deepEqual(m.small, [], a.id + ': text under 16px at 390px');
    assert.deepEqual(logs, [], a.id + ': errors at 390px');
    ok(a.id + ': no error, keys scroll, on at 1440px, a stack with reduced motion and at 390px, no text under 16px');
  }
  ok('the held stages hold 2 to 4 screens at 1440x900 (the zoom 1 to 3), 3 or 4 beats: ' + holds.join(', '));

  // the camera and the second state of the spine's stage
  {
    await open(pathToFileURL(path.join(dir, 'sticky-spine.html')).href);
    const at = async (n) => { await ev(`document.querySelector('[data-ar-step="${n}"]').scrollIntoView({block:'center',behavior:'instant'})`); await sleep(1100); return ev(`(() => { const t = document.querySelector('.ar-spine'), c = t.querySelector('.ar-cam'), f = t.querySelector('.ar-stage__frame').getBoundingClientRect(), r = c.getBoundingClientRect(), s = t.querySelector('[data-ar-state]'); return { at: t.getAttribute('data-ar-at'), zoom: r.width / f.width, inside: r.left <= f.left + 1 && r.right >= f.right - 1 && r.top <= f.top + 1 && r.bottom >= f.bottom - 1, state: +getComputedStyle(s).opacity }; })()`); };
    const s0 = await at(0), s2 = await at(2), s3 = await at(3);
    assert.equal(s0.at, '0'); assert.ok(Math.abs(s0.zoom - 1) < .02, 'the first step is not the whole drawing');
    assert.equal(s2.at, '2'); assert.ok(s2.zoom > 2.5 && s2.inside, 'the camera does not go close at step 2: ' + JSON.stringify(s2));
    assert.ok(s0.state < .05 && s3.state > .95, 'the second state does not take the drawing\'s place at its step');
    ok('sticky-spine: the camera goes from the whole drawing to a close view and never shows an empty edge; the second state swaps in');
  }

  // the script path (no CSS scroll timeline): the same number
  for (const id of ['zoom-through', 'day-journey', 'long-read']) {
    const copy = path.join(TMP, id + '-js.html');
    const kit = pathToFileURL(path.join(skill, 'assets')).href;
    fs.writeFileSync(copy, fs.readFileSync(path.join(dir, id + '.html'), 'utf8').replace('<html ', '<html data-ar-js ').replace(/(href|src)="\.\.\//g, `$1="${kit}/`).replace(/(href|src)="architecture\./g, `$1="${kit}/architecture/architecture.`));
    await open(pathToFileURL(copy).href);
    const r = await ev(`(async () => { const t = document.querySelector('[data-ar-track=""]'), top = t.getBoundingClientRect().top + scrollY, len = t.offsetHeight - innerHeight; const out = [];
      for (const f of [0, .5, 1]) { scrollTo({ top: top + len * f, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 200)); out.push(parseFloat(t.style.getPropertyValue('--ar-p'))); } return out; })()`);
    assert.ok(r[0] < .05 && Math.abs(r[1] - .5) < .08 && r[2] > .95, id + ': the script path writes --ar-p ' + r.join(', '));
    assert.deepEqual(logs, [], id + ': errors on the script path');
  }
  ok('html[data-ar-js]: the script writes --ar-p from 0 to 1 along the track');

  // the smooth wheel: opt-in, moves the page by the wheel's own distance, and a key ends it
  {
    await open(pathToFileURL(path.join(dir, 'zoom-through.html')).href);
    assert.ok(await ev('document.documentElement.hasAttribute("data-ar-smooth")'));
    await S('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 450, deltaX: 0, deltaY: 600 });
    await sleep(120);
    const mid = await ev('scrollY');
    await sleep(1200);
    const end = await ev('scrollY');
    assert.ok(Math.abs(end - 600) <= 2, 'the wheel moved the page ' + end + 'px, not 600');
    if (await ev('matchMedia("(hover: hover) and (pointer: fine)").matches')) assert.ok(mid > 0 && mid < 600, 'the wheel is not eased (' + mid + 'px after 120ms)');
    await open(pathToFileURL(path.join(dir, 'zoom-through.html')).href, { reduced: true });
    await S('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 450, deltaX: 0, deltaY: 600 });
    await sleep(700);
    assert.ok(Math.abs(await ev('scrollY') - 600) <= 2, 'with reduced motion the wheel is not the browser\'s own');
    ok('data-ar-smooth: the wheel is eased over the same distance; with reduced motion it is the browser\'s');
  }
} catch (e) { failed = e; } finally {
  await b.close();
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
}
if (failed) { console.error(failed); process.exit(1); }
console.log('architecture: all checks passed');

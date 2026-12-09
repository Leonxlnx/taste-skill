#!/usr/bin/env node
// The scene layer (references/scene.md, assets/scene). Without a browser: the files, the starter's two lines, no URL.
// With one headless Chrome (about 40 s) on assets/scene/demo.html: html.scn-on at 1440px, every scrubbed scene's --p
// moves with the scroll, is eased (a frame after a jump it is between the ends) and reaches 1; the ground changes
// between scenes and the ink follows it; the filling sentence fills; reduced motion and a phone pin nothing and show
// every scene finished (--p 1, every word and line in); no sideways overflow at 1440, 1024, 768, 390 and 320; no
// console error anywhere.
//   node tests/scene-layer.mjs        (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const dir = path.join(skill, 'assets', 'scene');
const ok = (m) => console.log('ok - ' + m);
const ROLES = ['bleed', 'display', 'object', 'screen', 'split', 'quiet', 'practical'];
const HELPERS = ['sc-open', 'sc-travel', 'sc-rise', 'sc-depth', 'sc-fill', 'sc-over', 'sc-at', 'sc-out'];

// ---- the files
{
  const css = fs.readFileSync(path.join(dir, 'scene.css'), 'utf8'), js = fs.readFileSync(path.join(dir, 'scene.js'), 'utf8');
  const demo = fs.readFileSync(path.join(dir, 'demo.html'), 'utf8');
  for (const [name, s] of [['scene.css', css], ['scene.js', js], ['demo.html', demo]]) assert.ok(!/https?:\/\//.test(s), name + ': a URL');
  for (const r of ROLES) assert.ok(demo.includes(`data-scene="${r}"`), 'the demo has no ' + r + ' scene');
  for (const h of HELPERS) { assert.ok(css.includes('.' + h), 'scene.css has no .' + h); assert.ok(new RegExp('class="[^"]*\\b' + h + '\\b').test(demo), 'the demo does not use .' + h); }
  for (const r of ['pin', 'cover', 'leave']) assert.ok(demo.includes(`data-scrub="${r}"`), 'the demo has no ' + r + ' range');
  for (const c of ['h-display', 'h-statement', 'h-quiet']) assert.ok(css.includes('.' + c) && demo.includes(c), c);
  // the frame loop writes custom properties and attributes only
  assert.ok(!/\.style\.(transform|opacity|clipPath|top|left|width|height)\b/.test(js), 'scene.js writes a layout or paint property directly');
  assert.equal((js.match(/requestAnimationFrame\(/g) || []).length, 1, 'scene.js asks for more than one frame loop');
  const starter = fs.readFileSync(path.join(skill, 'assets', 'starter.html'), 'utf8');
  assert.ok(starter.includes('<link rel="stylesheet" href="assets/scene/scene.css">'), 'starter.html does not link scene.css');
  assert.ok(starter.includes('<script src="assets/scene/scene.js"></script>'), 'starter.html does not load scene.js');
  assert.ok(starter.indexOf('assets/scene/scene.css') > starter.indexOf('assets/system.css') && starter.indexOf('assets/scene/scene.js') > starter.indexOf('assets/motion/motion.js'), 'the scene layer loads before the kit');
  const ref = fs.readFileSync(path.join(skill, 'references', 'scene.md'), 'utf8');
  assert.ok(!/https?:\/\//.test(ref), 'a URL in scene.md');
  for (const w of [...ROLES, ...HELPERS, 'data-scrub', 'data-pin', 'data-ground', 'data-tone', 'data-big', 'data-ar-track', 'h-display', 'h-statement', 'h-quiet']) assert.ok(ref.includes(w), 'scene.md does not name ' + w);
  ok('files: roles, helpers and ranges in the sheet, the demo and the reference; no URL; the starter loads the layer after the kit');
}

// ---- in the browser
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'scene-layer-test-'));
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
  const url = pathToFileURL(path.join(dir, 'demo.html')).href;
  const open = async ({ w = 1440, h = 900, reduced = false } = {}) => {
    logs = [];
    await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
    await S('Emulation.setTouchEmulationEnabled', { enabled: w < 600 });
    await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
    await S('Page.navigate', { url: 'about:blank' });
    await S('Page.navigate', { url });
    for (let i = 0; i < 60; i++) { await sleep(100); if (await ev('document.readyState === "complete" && !!window.tasteScene').catch(() => false)) break; }
    await sleep(400);
  };
  const frames = (n) => ev(`new Promise((r) => { let i = ${n}; const f = () => (--i > 0 ? requestAnimationFrame(f) : r(1)); requestAnimationFrame(f); })`);
  const scrollTo = async (y, settle = 700) => { await ev(`scrollTo({ top: ${Math.round(y)}, behavior: 'instant' })`); await frames(2); if (settle) await sleep(settle); };
  const P = (sel) => ev(`parseFloat(getComputedStyle(document.querySelector(${JSON.stringify(sel)})).getPropertyValue('--p'))`);
  const page = `(() => { const d = document.documentElement; return { on: d.classList.contains('scn-on'), over: d.scrollWidth - innerWidth, h: d.scrollHeight, ground: getComputedStyle(d).getPropertyValue('--ground').trim(), tone: d.getAttribute('data-ground-tone'),
    sticky: [...document.querySelectorAll('main *')].filter((el) => getComputedStyle(el).position === 'sticky').length }; })()`;
  const top = (sel) => ev(`Math.round(document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top + scrollY)`);

  // 1440: on, pinned, the progress follows the scroll and is eased
  await open();
  let m = await ev(page);
  assert.ok(m.on, 'html.scn-on is missing at 1440px');
  assert.ok(m.over <= 1, m.over + 'px sideways overflow at 1440px');
  assert.ok(m.sticky >= 2, 'nothing is pinned at 1440px');
  assert.equal(m.tone, 'dark', 'the first ground is not read as dark');
  const ground0 = m.ground;
  for (const sel of ['[data-scene="bleed"][data-scrub="pin"]', '[data-scene="display"][data-scrub="pin"]']) {
    const y = await top(sel), len = await ev(`document.querySelector(${JSON.stringify(sel)}).offsetHeight - innerHeight`);
    assert.ok(len > 600, sel + ': the pin is only ' + len + 'px long');
    await scrollTo(y);
    assert.ok(await P(sel) < .02, sel + ': --p is ' + await P(sel) + ' at the start of the pin');
    assert.ok(await ev(`Math.abs(document.querySelector(${JSON.stringify(sel + ' > .sc-stage')}).getBoundingClientRect().top) < 2`), sel + ': the stage is not at the top of the screen');
    // eased: two frames after a jump of half the pin the value is on its way, not there
    await scrollTo(y + len * .5, 0);
    const early = await P(sel);
    assert.ok(early > 0 && early < .49, sel + ': --p is ' + early + ' two frames after a jump to the middle (not eased)');
    await sleep(900);
    const mid = await P(sel);
    assert.ok(Math.abs(mid - .5) < .02, sel + ': --p settles at ' + mid + ' in the middle of the pin');
    assert.ok(await ev(`Math.abs(document.querySelector(${JSON.stringify(sel + ' > .sc-stage')}).getBoundingClientRect().top) < 2`), sel + ': the stage left the screen in the middle of the pin');
    await scrollTo(y + len + 40, 1100);
    assert.equal(await P(sel), 1, sel + ': --p does not reach 1');
  }
  // the opening picture is a window at the start and the whole screen at the end
  await scrollTo(0);
  const clip0 = await ev(`getComputedStyle(document.querySelector('.sc-open')).clipPath`);
  await scrollTo(await ev(`document.querySelector('.sc-open').closest('[data-scrub]').offsetHeight - innerHeight`), 1100);
  const clip1 = await ev(`getComputedStyle(document.querySelector('.sc-open')).clipPath`);
  assert.notEqual(clip0, clip1, 'the opening picture does not open');
  assert.match(clip1, /^inset\(0(px)?( 0(px)?)*( round 0px)?\)$/, 'the picture is not fully open at the end of the pin: ' + clip1);
  // cover and leave
  {
    const sel = '[data-scene="object"] [data-scrub="cover"]', y = await top('[data-scene="object"]');
    const fy = await top(sel);
    await scrollTo(fy - 450);
    const half = await P(sel);
    assert.ok(half > .2 && half < .8, 'cover: --p is ' + half + ' with the picture half in');
    await scrollTo(fy, 1100);
    assert.equal(await P(sel), 1, 'cover: --p does not reach 1 when the top reaches the top');
    const held = '[data-scene="object"][data-scrub="leave"]';
    await scrollTo(y, 600);
    assert.ok(await P(held) < .05, 'leave: --p is not 0 before the next scene comes');
    await scrollTo(y + 450);
    const lp = await P(held);
    assert.ok(lp > .3 && lp < .7, 'leave: --p is ' + lp + ' with the next scene half over');
    assert.ok(await ev(`Math.abs(document.querySelector(${JSON.stringify(held)}).getBoundingClientRect().top) < 2`), 'leave: the scene is not held');
    await scrollTo(y + 960, 1100);
    assert.equal(await P(held), 1, 'leave: --p does not reach 1');
    assert.ok(await ev(`document.querySelector(${JSON.stringify(held)}).hasAttribute('data-sc-past')`), 'leave: the covered scene is not put away');
  }
  // the ground and its ink, the filling sentence, the rising lines
  m = await ev(page);
  assert.notEqual(m.ground, ground0, 'the ground did not change down the page');
  assert.equal(m.tone, 'light', 'the ink did not follow the ground');
  {
    const y = await top('.sc-fill');
    await scrollTo(y - 880);
    const first = await ev(`[...document.querySelectorAll('.sc-fill .sc-word')].map((w) => +getComputedStyle(w).opacity)`);
    assert.ok(first.length > 10 && first.at(-1) <= .26, 'the sentence is full before it arrives');
    await scrollTo(y - 100, 1000);
    const last = await ev(`[...document.querySelectorAll('.sc-fill .sc-word')].map((w) => +getComputedStyle(w).opacity)`);
    assert.ok(last.every((o) => o === 1), 'the sentence is not full once it has crossed the screen');
    assert.equal(await ev(`document.querySelector('.sc-fill').textContent.includes('We burn birch from the valley')`), true, 'the split lost the words or their spaces');
  }
  for (let i = 0; i <= 10; i++) await scrollTo(m.h * i / 10, 250);
  assert.equal(await ev(`[...document.querySelectorAll('.sc-rise')].filter((el) => !el.classList.contains('is-in')).length`), 0, 'a heading never rose');
  assert.deepEqual(logs, [], 'errors at 1440px');
  ok('1440: pins hold, --p is eased and reaches 1 (pin, cover, leave), the window opens, the ground and ink change, words fill, lines rise');

  // finished states: reduced motion on a wide screen, a phone
  const finished = `(() => { const out = [];
    for (const el of document.querySelectorAll('[data-scrub]')) if (parseFloat(getComputedStyle(el).getPropertyValue('--p')) !== 1) out.push('--p ' + (el.className || el.tagName));
    for (const el of document.querySelectorAll('.sc-open')) if (getComputedStyle(el).clipPath !== 'none') out.push('clipped ' + el.className);
    for (const el of document.querySelectorAll('.sc-at, .sc-out, .sc-travel')) { const cs = getComputedStyle(el); if (+cs.opacity !== 1 || cs.transform !== 'none' || cs.visibility !== 'visible') out.push('not finished ' + el.className); }
    return out; })()`;
  await open({ reduced: true });
  m = await ev(page);
  assert.ok(!m.on, 'reduced motion still gets scn-on');
  assert.equal(m.sticky, 0, 'something sticks with reduced motion');
  assert.ok(m.over <= 1, 'sideways overflow with reduced motion');
  assert.deepEqual(await ev(finished), [], 'reduced motion: a scene is not in its finished state');
  assert.ok(await ev(`[...document.querySelectorAll('.sc-fill .sc-word')].every((w) => +getComputedStyle(w).opacity === 1)`), 'reduced motion: the sentence is not full');
  assert.ok(await ev(`[...document.querySelectorAll('.sc-rise > *')].every((l) => getComputedStyle(l).transform === 'none')`), 'reduced motion: a heading waits to rise');
  assert.ok(await ev(`(() => { const l = document.querySelector('.sc-travel'), r = l.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; })()`), 'reduced motion: the travelling line is cut');
  await scrollTo(m.h, 300);
  assert.equal((await ev(page)).tone, 'light', 'reduced motion: the ground does not follow');
  assert.deepEqual(logs, [], 'errors with reduced motion');
  ok('reduced motion: nothing pinned, every scene finished, the ground still follows');

  for (const [w, h] of [[1024, 768], [768, 1024], [390, 844], [320, 640]]) {
    await open({ w, h });
    m = await ev(page);
    assert.ok(m.over <= 1, m.over + 'px sideways overflow at ' + w + 'px');
    if (w < 600) {
      assert.ok(!m.on, 'a phone gets scn-on');
      assert.equal(m.sticky, 0, 'something sticks on a phone');
      assert.deepEqual(await ev(finished), [], w + 'px: a scene is not in its finished state');
    }
    for (let i = 1; i <= 6; i++) await scrollTo((m.h - h) * i / 6, 200);
    assert.ok((await ev(page)).over <= 1, 'sideways overflow down the page at ' + w + 'px');
    // every word on the page is inside the screen's width
    const cut = await ev(`[...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main a, main button')].filter((el) => { if (!el.offsetParent || el.closest('.sc-travel') || el.matches('.sc-travel')) return false; const r = el.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1); }).map((el) => el.tagName + ' ' + el.textContent.trim().slice(0, 30))`);
    assert.deepEqual(cut, [], w + 'px: text outside the screen');
    assert.deepEqual(logs, [], 'errors at ' + w + 'px');
  }
  ok('no sideways overflow or cut text at 1024, 768, 390 and 320; a phone pins nothing');

  // the grounds a page can paint (gate-36 item 4, r17 Osteria and Fieldnote): a hex, a --token, a palette role or tone
  // by name, a grounds-kit surface name (its flat base) and an unknown name (the page's own ground), never black
  {
    const css = pathToFileURL(path.join(dir, 'scene.css')).href, js = pathToFileURL(path.join(dir, 'scene.js')).href;
    const sec = (id, g) => `<section id="${id}" data-scene="quiet" data-ground="${g}" style="min-height:100vh"><h2>${id}</h2></section>`;
    fs.writeFileSync(path.join(TMP, 'grounds.html'), `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${css}"><style>:root{--p-bg:#f4f1ea;--p-surface:#e2dccf;--p-inv-bg:#1d2321;--sage:#9caf88;--bg:var(--p-bg)}</style></head><body><main>`
      + sec('hex', '#123456') + sec('token', '--p-inv-bg') + sec('role', 'surface') + sec('tone', 'sage') + sec('kit', 'limewash') + sec('unknown', 'moss-velvet') + sec('broken', 'rgb(nope)')
      + `</main><script src="${js}"></script></body></html>`);
    await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await S('Page.navigate', { url: pathToFileURL(path.join(TMP, 'grounds.html')).href });
    for (let i = 0; i < 60; i++) { await sleep(100); if (await ev('document.readyState === "complete" && !!window.tasteScene').catch(() => false)) break; }
    const g = await ev(`Object.fromEntries([...document.querySelectorAll('section')].map((s) => [s.id, s.style.getPropertyValue('--sc-g')]))`);
    assert.deepEqual(g, { hex: 'rgb(18 52 86)', token: 'rgb(29 35 33)', role: 'rgb(226 220 207)', tone: 'rgb(156 175 136)', kit: 'rgb(244 241 234)', unknown: 'rgb(244 241 234)', broken: 'rgb(244 241 234)' }, 'grounds: ' + JSON.stringify(g));
    ok('grounds: a hex, a --token, a role (surface), a tone by name (sage) paint; a kit surface name and an unknown name take the page ground, never black');
  }

  // scene type wins (gate-36 item 5, r17 Tracewell and Osteria): a hero archetype's sheet keeps plain section h2s under
  // its h1, never a scene's headings or the heading roles; a block inside .sc-words takes the whole width
  {
    const href = (f) => pathToFileURL(path.join(skill, 'assets', ...f.split('/'))).href;
    fs.writeFileSync(path.join(TMP, 'type.html'), `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${href('layout/heroes-d.css')}"><link rel="stylesheet" href="${href('scene/scene.css')}"><style>:root{--t-h2:56px;--hd-h1-demo:40px} h2{font-size:var(--t-h2)}</style></head><body><main>`
      + `<section class="hero hero--live-demo"><h1>A</h1></section><section id="plain"><h2>Plain</h2></section><section id="scene" data-scene="quiet"><h2>Scene</h2></section><section id="role"><h2 class="h-statement" style="--h-size:68px">Role</h2></section>`
      + `<section id="words" data-scene="quiet"><div class="sc-words" style="width:900px"><h2>W</h2><div class="grid" style="display:grid;grid-template-columns:1fr 1fr"><p>a</p><p>b</p></div></div></section>`
      // kit-37 item 4: the plain h2 of a kit section in a split or practical scene reads as a statement (its own 56px rule
      // loses), a statement under 4.5vw is lifted, .h-quiet stays small, a card's h2 is left alone
      + `<style>:root{--font-display:Georgia,serif} .kit-sec .kit-head h2{font-size:var(--t-h2);font-family:Arial}</style>`
      + `<section id="kit" class="kit-sec" data-scene="split"><div class="kit-head"><h2>Kit</h2></div><div class="card"><h2>Card</h2></div></section>`
      + `<section id="prac" class="kit-sec" data-scene="practical"><div class="kit-head"><h2>Book</h2></div></section>`
      + `<section id="low" data-scene="split"><h2 class="h-statement" style="--h-size:3vw">Low</h2><h2 class="h-statement" id="loud" style="--h-size:9vw">Loud</h2><h2 class="h-quiet">Q</h2></section>`
      + `</main></body></html>`);
    await S('Page.navigate', { url: pathToFileURL(path.join(TMP, 'type.html')).href });
    for (let i = 0; i < 40; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    const t = await ev(`(() => { const f = (s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize); return { plain: f('#plain h2'), scene: f('#scene h2'), role: f('#role h2'), grid: Math.round(document.querySelector('#words .grid').getBoundingClientRect().width) }; })()`);
    assert.equal(t.plain, 34.4, 'the archetype still keeps a plain section h2 under its h1: ' + JSON.stringify(t));
    assert.equal(t.scene, 56, 'a scene heading shrunk by the hero archetype: ' + JSON.stringify(t));
    assert.equal(t.role, 68, 'a heading role shrunk by the hero archetype: ' + JSON.stringify(t));
    assert.equal(t.grid, 900, '.sc-words shrink-wraps its grid: ' + JSON.stringify(t));
    const k = await ev(`(() => { const g = (s) => { const c = getComputedStyle(document.querySelector(s)); return [Math.round(parseFloat(c.fontSize) * 10) / 10, c.fontFamily.split(',')[0], Math.round(parseFloat(c.lineHeight) / parseFloat(c.fontSize) * 100) / 100]; };
      return { kit: g('#kit .kit-head h2'), card: g('#kit .card h2'), prac: g('#prac h2'), low: g('#low .h-statement'), loud: g('#loud'), quiet: g('#low .h-quiet') }; })()`);
    assert.deepEqual(k.kit, [66.2, 'Georgia', 1], "a kit section's plain h2 in a split scene: " + JSON.stringify(k));
    assert.deepEqual(k.prac, [66.2, 'Georgia', 1], "a kit section's plain h2 in a practical scene: " + JSON.stringify(k));
    assert.equal(k.card[0], 56, "a card's h2 is left alone: " + JSON.stringify(k));
    // clean-1 item 4: a statement sits at a calm 3.5 to 5vw (default 4.6vw): one under 3.5vw is lifted, one over 5vw held
    assert.equal(k.low[0], 50.4, 'a statement under 3.5vw is lifted to it: ' + JSON.stringify(k));
    assert.equal(k.loud[0], 72, 'a statement over 5vw is held to it: ' + JSON.stringify(k));
    assert.ok(k.quiet[0] < 40, '.h-quiet stays small: ' + JSON.stringify(k));
    ok('type: a scene\'s headings and the heading roles keep their size under a hero archetype\'s sheet; a grid in .sc-words takes the whole width; the plain h2 of a kit section in a split or practical scene reads as a statement (66.2px, 4.6vw, the display face, leading 1), a statement under 3.5vw is lifted and one over 5vw held, the h2 of a card and .h-quiet stay small');
  }
} catch (e) { failed = e; }
finally { await b.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
if (failed) { console.error(failed); process.exit(1); }
console.log('scene-layer: all passed');

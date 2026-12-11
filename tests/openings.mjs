#!/usr/bin/env node
// The opening moves (references/motion.md, The opening; assets/openings). Without a browser: the index, the skeletons
// and the demos name what they should. With one headless Chrome (about 60 s), each demo with a visitor's user agent:
// no console error; at 1440x900 the opening is on, the hero holds at the top of the screen while its picture moves
// (the shrink lands on the intro's picture, the push scales, the reel opens to the whole screen, the sheet covers the
// held picture, the assembly draws its first part) and the page scrolls on after it; at 390x844 and with reduced
// motion nothing is held or moved and nothing runs sideways; a still (HeadlessChrome) is the plain stack too.
//   node tests/openings.mjs        (TASTE_SKILL_TMP sets the scratch folder, CHROME_PATH the browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const dir = path.join(skill, 'assets', 'openings');
const ok = (m) => console.log('ok - ' + m);
const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
const IDS = ['shrink-into-intro', 'camera-push', 'reel-from-words', 'sheet-rises', 'object-assembles'];

// ---- the index, the skeletons, the demos
{
  assert.deepEqual(index.openings.map((o) => o.id), IDS);
  for (const o of index.openings) {
    for (const k of ['file', 'demo', 'from', 'line', 'numbers', 'kinds', 'needs', 'hero']) assert.ok(o[k] && (!Array.isArray(o[k]) || o[k].length), o.id + ' lacks ' + k);
    const s = fs.readFileSync(path.join(dir, o.file), 'utf8'), d = fs.readFileSync(path.join(dir, o.demo), 'utf8');
    for (const [name, src] of [[o.file, s], [o.demo, d]]) {
      assert.ok(src.includes(`data-opening="${o.id}"`), name + ': data-opening');
      assert.ok(/data-op-next/.test(src), name + ': no next section');
      assert.ok(/<script defer src="(\.\.\/)?openings\.js">/.test(src), name + ': the runtime');
    }
    assert.ok(!/https?:\/\//.test(s), o.file + ': a URL in a skeleton');
    // a demo's pictures are the kit's own files
    for (const m of d.matchAll(/\ssrc="([^"]+\.(?:webp|jpg|png))"/g)) assert.ok(fs.existsSync(path.join(dir, 'demo', m[1])), o.demo + ': ' + m[1] + ' is missing');
  }
  const ref = fs.readFileSync(path.join(skill, 'references', 'motion.md'), 'utf8');
  for (const id of IDS) assert.ok(ref.includes('`' + id + '`'), 'motion.md does not name ' + id);
  ok(`index.json: ${IDS.length} openings, a skeleton and a demo each with the kit's own pictures, motion.md names each`);
}

// ---- the deal (scripts/openings.mjs): about half the pages, by the kind, what the client has and the dealt hero
{
  const { dealOpening, openingCandidates, openingLines } = await import('../skills/taste-skill/scripts/openings.mjs');
  const ids = (o) => openingCandidates(o).map((c) => c.id).sort();
  assert.deepEqual(ids({ page: 'place', hero: 'bleed-foot-left', has: ['photo'] }), ['sheet-rises', 'shrink-into-intro']);
  assert.deepEqual(ids({ page: 'place', hero: 'split-halves', has: ['photo'] }), [], 'a split hero takes no shrink or sheet');
  assert.deepEqual(ids({ page: 'service', hero: 'masthead', has: ['photo'], trade: 'studio' }), ['reel-from-words']);
  assert.deepEqual(ids({ page: 'software', hero: 'centred', has: ['ui'] }), ['camera-push']);
  assert.deepEqual(ids({ page: 'software', hero: 'centred-statement', has: ['ui'] }), [], 'a hero with no picture is not pushed into');
  assert.ok(ids({ page: 'product', hero: 'object-flank', has: ['product'], brief: 'a lamp machined from a single block of aluminium' }).includes('object-assembles'));
  assert.ok(!ids({ page: 'product', hero: 'object-flank', has: ['product'], brief: 'a warm reading lamp' }).includes('object-assembles'), 'the assembly only when the brief names the parts');
  assert.deepEqual(ids({ page: 'place', hero: 'bleed-centre', has: ['photo'], sceneHero: true }), [], 'beside a scene in the hero');
  assert.deepEqual(ids({ page: 'place', hero: 'bleed-centre', has: ['photo'], architecture: 'zoom-through' }), [], 'beside zoom-through');
  const o = { page: 'place', hero: 'bleed-centre', has: ['photo'], seed: 'x1' };
  assert.equal(dealOpening(o).pick?.id, dealOpening(o).pick?.id, 'the same seed gives another opening');
  let dealt = 0, n = 0;
  for (const [page, hero, has, brief] of [['place', 'bleed-centre', ['photo'], ''], ['place', 'split-halves', ['photo'], ''], ['service', 'masthead', ['photo'], ''], ['software', 'centred', ['ui'], ''], ['software', 'prompt-centre', ['ui'], ''], ['product', 'object-flank', ['product'], 'made of oak and steel'], ['product', 'masthead', ['photo'], '']])
    for (let i = 0; i < 80; i++) { n++; if (dealOpening({ page, hero, has, brief, trade: page === 'service' ? 'studio' : '', seed: page + hero + i }).pick) dealt++; }
  assert.ok(dealt / n > 0.35 && dealt / n < 0.7, 'about half the pages take an opening: ' + Math.round(dealt * 100 / n) + '%');
  assert.match(openingLines({ pick: null })[0], /^none/);
  assert.match(openingLines(dealOpening({ force: 'camera-push' }), { hero: 'centred' }).join(' '), /data-opening="camera-push".*openings\/camera-push\.html/);
  const ref = fs.readFileSync(path.join(skill, 'references', 'motion.md'), 'utf8');
  assert.ok(/about half the pages/.test(ref) && /at most one held stage after it/.test(ref), 'motion.md says the deal and the one held stage');
  ok(`the deal: seeded, ${Math.round(dealt * 100 / n)}% of a mixed set of pages, by kind, material and hero; none beside a scene in the hero or an architecture that opens it`);
}
if (process.argv.includes('--no-browser')) process.exit(0);

// ---- in the browser
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'openings-'));
const b = startChrome({ base: tmp, args: ['--hide-scrollbars', '--mute-audio', '--allow-file-access-from-files', ...CPU_GL] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await b.ready;
  const ua = (await b.call('Browser.getVersion')).userAgent;
  async function open(file, { w = 1440, h = 900, reduced = false, still = false } = {}) {
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p = {}) => b.call(m, p, sessionId, 60000);
    const errors = [];
    const off = b.on((e) => {
      if (e.sessionId !== sessionId) return;
      if (e.method === 'Runtime.exceptionThrown') errors.push(e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text);
      if (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') errors.push(e.params.args.map((a) => a.value || a.description).join(' '));
    });
    await S('Page.enable'); await S('Runtime.enable');
    if (!still) await S('Emulation.setUserAgentOverride', { userAgent: ua.replace('HeadlessChrome', 'Chrome') });
    await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
    await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
    await S('Page.navigate', { url: pathToFileURL(path.join(dir, file)).href });
    const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; i < 100; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await ev('document.fonts ? document.fonts.ready.then(() => 1) : 1'); await sleep(500);
    const to = (screens) => ev(`(async () => { const y = Math.round(${screens} * innerHeight), from = scrollY; for (let i = 1; i <= 8; i++) { scrollTo(0, from + (y - from) * i / 8); await new Promise(r => requestAnimationFrame(() => r())); } await new Promise(r => setTimeout(r, 400)); })()`);
    return { ev, to, errors, close: async () => { off(); await b.call('Target.closeTarget', { targetId }); } };
  }
  const STATE = `(() => { const h = document.querySelector('main > [data-opening]'), n = document.querySelector('[data-op-next]'), pic = h.querySelector('[data-op-picture], :scope > .hero__bg, [data-op-reel] img');
    const r = (e) => { if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)]; };
    const sticky = [...document.querySelectorAll('main *')].filter((e) => getComputedStyle(e).position === 'sticky').length;
    return { on: document.documentElement.classList.contains('op-on'), p: +getComputedStyle(h).getPropertyValue('--op-p') || 0, hero: r(h), next: r(n), pic: r(pic), transform: pic ? getComputedStyle(pic).transform : '', clip: pic ? getComputedStyle(pic).clipPath : '',
      land: r(n.querySelector('[data-op-land]')), stage: r(n.querySelector('.op-stage')), sticky, over: document.documentElement.scrollWidth - innerWidth, done: h.hasAttribute('data-op-done'), gone: h.hasAttribute('data-op-gone'),
      apart: [...n.querySelectorAll('[data-op-part]')].map((g) => Math.abs(parseFloat((getComputedStyle(g).translate || '0').split(' ')[1] || getComputedStyle(g).translate) || 0)), drawing: n.querySelectorAll('svg path, svg ellipse').length, say: [...n.querySelectorAll('[data-op-say].is-on')].length }; })()`;

  for (const id of IDS) {
    const t = await open('demo/' + id + '.html');
    const a = await t.ev(STATE);
    assert.ok(a.on, id + ': the opening is not on at 1440');
    assert.equal(a.hero[1], 0, id + ': the hero does not start at the top');
    if (id === 'object-assembles') {
      await t.to(1.3);
      const m = await t.ev(STATE);
      assert.ok(m.stage[1] === 0 && m.say === 1 && a.drawing === 0 && m.apart.length >= 3 && m.apart.some((v) => v > 1), id + ': the stage is not held with the photograph in its parts, apart, and one word: ' + JSON.stringify(m));
      await t.to(5);
      const e = await t.ev(STATE);
      assert.ok(e.stage[1] < 0, id + ': the page does not scroll on after the assembly');
    } else {
      await t.to(0.32);
      const early = await t.ev(`(() => { const h = document.querySelector('main > [data-opening]'), w = h.querySelector('.op-leaves'), it = document.querySelector('[data-op-next] :is(.op-intro__text, .op-chapter__text)'); return { gone: h.hasAttribute('data-op-gone'), leaves: w ? +getComputedStyle(w).opacity : 0, waiting: it ? getComputedStyle(it).visibility : 'none' }; })()`);
      assert.ok(id === 'reel-from-words' ? early.leaves < 0.05 : early.gone, id + ': the hero words are not gone by 0.3 screen: ' + JSON.stringify(early));
      if (id === 'shrink-into-intro' || id === 'camera-push') assert.equal(early.waiting, 'hidden', id + ': the next words show before the picture has landed');
      await t.to(0.6);
      const m = await t.ev(STATE);
      assert.ok(m.hero[1] === 0 && m.p > 0.2 && m.p < 0.9, id + ': the hero is not held at 0.6 screen: ' + JSON.stringify(m));
      assert.ok(m.gone || m.p < 0.3 || id === 'reel-from-words', id + ': the words have not left by 0.6 screen');
      if (id === 'camera-push') assert.ok(/matrix\(1\.[2-9]/.test(m.transform), id + ': the picture does not go in: ' + m.transform);
      if (id === 'shrink-into-intro' || id === 'reel-from-words') assert.ok(m.clip && m.clip !== 'none', id + ': the picture is not clipped as it moves');
      if (id === 'sheet-rises') assert.ok(m.next[1] < 900 && m.next[1] > 0, id + ': the sheet does not rise over the held picture: ' + JSON.stringify(m.next));
      await t.to(1.4);
      const n = await t.ev(STATE);
      if (id === 'shrink-into-intro') {
        assert.ok(/^inset\(/.test(n.clip) && Math.abs(n.land[2] / 1440 - 0.5) < 0.1, id + ': the picture has not landed on an intro picture about half the width: ' + JSON.stringify(n.land) + ' ' + n.clip);
      }
      if (id === 'reel-from-words') assert.ok(n.p > 0.9, id + ': the reel has not opened by 1.4 screens');
      await t.to(3);
      const e = await t.ev(STATE);
      assert.ok(e.done, id + ': the opening has not ended by 3 screens');
      assert.ok(e.hero[1] < 0 || id === 'sheet-rises', id + ': the hero does not scroll on after the opening');
    }
    assert.ok(a.over <= 0, id + ': sideways overflow at 1440');
    assert.deepEqual(t.errors, [], id + ': console errors at 1440');
    await t.close();
    for (const [label, o] of [['390px', { w: 390, h: 844 }], ['reduced motion', { reduced: true }], ['a still', { still: true }]]) {
      const s = await open('demo/' + id + '.html', o);
      await s.to(1);
      const q = await s.ev(STATE);
      assert.ok(!q.on && q.sticky === 0 && q.over <= 0, id + ': ' + label + ' is not the plain stack: ' + JSON.stringify(q));
      assert.ok(!q.transform || q.transform === 'none', id + ': ' + label + ': the picture is moved');
      assert.deepEqual(s.errors, [], id + ': console errors at ' + label);
      await s.close();
    }
    ok(id + ': held and moved at 1440, scrolls on after; the plain stack at 390px, with reduced motion and in a still');
  }
} finally { await b.close(); try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 }); } catch { /* Chrome still holds a profile file: cleanup is best effort */ } }

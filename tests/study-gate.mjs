#!/usr/bin/env node
// study-gate: the gate's study measures both ways (references/picture-idea.md): picture-cover, word-budget and scale-flat
// (scripts/study-checks.mjs, run here with a small stand-in for consistency.mjs's tab context in one headless Chrome),
// and scroll-many (scripts/lib/study-measure.mjs, static).
//   TASTE_SKILL_TMP=<dir> node tests/study-gate.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const { studyMod } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'study-checks.mjs')).href);
const { studyStaticChecks, scrollExperiences, wordBudget } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'lib', 'study-measure.mjs')).href);
const ok = (m) => console.log('ok - ' + m);

// ---------------------------------------------------------------- scroll-many, static
{
  const scene = '<section data-big-scene="sheets-tip-in-and-away"></section>';
  const many = studyStaticChecks('<main>' + scene + '<section data-architecture="pinned-chapter"></section></main>');
  assert.equal(many.length, 1, 'a scene and a held architecture: scroll-many');
  assert.equal(many[0].check, 'scroll-many');
  assert(/say why in the report/.test(many[0].fix), 'the WARN asks for the reason in the report');
  assert.equal(studyStaticChecks('<main>' + scene + '<section data-three-track><div data-three="product-turn"></div></section></main>').length, 1, 'a scene and a pinned three piece: scroll-many');
  assert.equal(studyStaticChecks('<main>' + scene + '<section data-architecture="index-first"></section></main>').length, 0, 'an architecture that holds nothing beside a scene is fine');
  assert.equal(studyStaticChecks('<main><section data-architecture="sticky-spine"></section></main>').length, 0, 'one held architecture alone is fine');
  assert.equal(studyStaticChecks('<main>' + scene + '<section data-big-scene="through-the-openings"></section></main>').length, 0, 'two scenes are big-many\'s, not scroll-many\'s');
  assert.equal(studyStaticChecks('<main><!-- <section data-architecture="pinned-chapter"></section> -->' + scene + '</main>').length, 0, 'a comment is not a stage');
  assert.equal(scrollExperiences('<section data-three-track><div data-three="terrain-flyover"></div></section>')[0].id, 'terrain-flyover');
  ok('scroll-many: a scene beside a held architecture or a pinned three piece WARNs; a calm architecture, one stage alone, two scenes (big-many) and comments do not');
}

// ---------------------------------------------------------------- the browser measures
const words = (n) => Array.from({ length: n }, (_, i) => ['clay', 'kiln', 'glaze', 'bowl', 'wheel', 'ash', 'plate', 'cup'][i % 8]).join(' ');
const pic = (w, h, style = '') => `<img alt="" width="${w}" height="${h}" style="display:block;${style}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'%3E%3Crect width='100%25' height='100%25' fill='%23887766'/%3E%3C/svg%3E">`;
const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Halde: stoneware</title><style>
  body{margin:0;font:18px/1.5 system-ui;color:#222;background:#f6f3ee} section{min-height:100vh;padding:120px 80px;box-sizing:border-box} h1{font-size:64px;margin:0} h2{font-size:40px;margin:0 0 24px} p{max-width:60ch}
  .bleed{padding:0} .bleed img{width:100%;height:100vh;object-fit:cover} .short{min-height:0} .ground{background:#53614f;color:#fff} .word{font-size:20vw;line-height:1;margin:0} nav,footer{padding:24px 80px}
</style></head><body><nav><a href="#">Halde</a> <a href="#">Shop</a></nav><main>${body}</main><footer><p>${words(40)}</p></footer></body></html>`;
// flat: a boxed photo on a pale ground, four sections of one scale, too many words
const flat = page(`<section class="hero"><h1>Glazed in clay</h1><p>${words(30)}</p>${pic(320, 220)}</section>`
  + [1, 2, 3, 4, 5].map((i) => `<section><h2>Section ${i}</h2><p>${words(60)}</p><p>${words(55)}</p>${i === 2 ? pic(300, 200) : ''}</section>`).join(''));
// picture-led: the hero is a picture, a full-bleed band and a grounds-kit ground return, a page-wide word, few words
const full = page(`<section class="hero bleed" style="position:relative">${pic(1440, 900, 'width:100%;height:100vh;object-fit:cover')}<h1 style="position:absolute;left:80px;bottom:120px;color:#fff">Glazed in clay</h1></section>`
  + `<section class="short"><h2>Four glazes</h2><p>${words(30)}</p></section>`
  + `<section class="bleed">${pic(1440, 900)}</section>`
  + `<section class="ground" data-ground="topo"><h2>Made in Lisbon</h2><p>${words(25)}</p></section>`
  + `<section class="short"><p class="word">Ash</p></section>`
  + `<section class="short"><h2>Order a set</h2><p>${words(20)}</p></section>`);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
const dir = fs.mkdtempSync(path.join(tmpBase, 'study-gate-'));
fs.writeFileSync(path.join(dir, 'flat.html'), flat);
fs.writeFileSync(path.join(dir, 'full.html'), full);
fs.writeFileSync(path.join(dir, 'privacy.html'), flat.replace('Glazed in clay', 'Privacy'));
fs.mkdirSync(path.join(dir, 'planned', '.taste-skill'), { recursive: true });
fs.writeFileSync(path.join(dir, 'planned', 'index.html'), full);
fs.writeFileSync(path.join(dir, 'planned', '.taste-skill', 'plan.json'), JSON.stringify({ words: { screens: 4, target: 60, lo: 50, hi: 80, warn: 75 } }));

const server = createStaticServer(dir, { page: path.join(dir, 'flat.html') });
const port = await listenLocal(server, 5790, 5799);
const chrome = startChrome({ base: path.join(tmpBase, 'study-gate-chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
try {
  await chrome.ready;
  // a stand-in for consistency.mjs's per-module context: openTab, goto, eval, close, safe, waitReady
  const openTab = async ({ width = 1440, height = 900, mobile = false } = {}) => {
    const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p, t = 90000) => chrome.call(m, p, sessionId, t);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    return {
      async goto(url) { await S('Page.navigate', { url }); for (let i = 0; i < 100; i++) { const r = await S('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }); if (r.result.value === 'complete') break; await new Promise((x) => setTimeout(x, 100)); } },
      async eval(expression, t = 90000) { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, t); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
      async close() { await chrome.call('Target.closeTarget', { targetId }); },
    };
  };
  const errors = [];
  const run = (file, type = 'place') => studyMod.run({ url: `http://127.0.0.1:${port}/${file}`, pageFile: path.join(dir, file), type, first: true, openTab, waitReady: async () => {}, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } });
  const checks = (F) => F.map((f) => f.check).sort();

  const F1 = await run('flat.html');
  assert.deepEqual(errors, [], 'the module ran without a thrown check: ' + errors.join(' | '));
  assert.deepEqual(checks(F1), ['picture-cover', 'scale-flat', 'word-budget'], 'the flat page WARNs all three: ' + JSON.stringify(F1.map((f) => f.msg)));
  assert(F1.every((f) => f.sev === 'WARN' && /say[s]? why in the report/.test(f.fix)), 'each is a WARN that asks for the reason in the report');
  const cover = F1.find((f) => f.check === 'picture-cover').msg;
  ok('the flat boxed page: ' + F1.map((f) => f.check + ' (' + f.msg.slice(0, 90) + ')').join('; '));

  const F2 = await run('full.html');
  assert.deepEqual(checks(F2), [], 'the picture-led page WARNs nothing: ' + JSON.stringify(F2.map((f) => f.msg)));
  ok('the picture-led page (full-bleed hero, a full-bleed band, a page-wide word, few words) WARNs nothing');

  const F3 = await run('flat.html', 'software');
  assert(!checks(F3).includes('picture-cover'), 'picture-cover reads place, product and service pages only');
  const F4 = await run('privacy.html');
  assert.deepEqual(checks(F4), [], 'a utility page is not read');
  const F5 = await run('planned/index.html');
  assert.deepEqual(checks(F5), ['word-budget'], 'the plan\'s own budget (plan.json words) is the one held: ' + JSON.stringify(F5.map((f) => f.msg)));
  assert(/the plan's budget/.test(F5[0].msg), 'it names the plan\'s budget');
  assert.equal(wordBudget(7).warn, 350);
  ok('picture-cover skips software pages, a utility page is not read, the plan.json budget wins over the section count');
  void cover;
} finally {
  await chrome.close(); server.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log('study-gate: all checks passed');

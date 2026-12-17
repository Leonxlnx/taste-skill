#!/usr/bin/env node
// ground-checks (v2.5.5, kit-37): slab (WARN) and ground-flat (FAIL) in scripts/study-checks.mjs, run with a small
// stand-in for consistency.mjs's tab context in one headless Chrome (as study-gate does).
//   unit     planColour reads plan.json colourIdea (a name or { id, grounds }; colorIdea, palette.colourIdea; 'none' is
//            no idea); groundFindings on measured rows
//   browser  a cream page whose plan has a colour idea and whose sections all stand on cream, one of them a white
//            section: ground-flat FAILs and slab names the white one; the same page with no plan: slab only; a page of
//            colour blocks and a dark scene holding a wide white panel: slab names the panel, no ground-flat; a page on
//            the scene layer (system.css, scene.css, scene.js) with a dark and a brand-colour practical scene of the
//            kit's .ground-surface class: neither
//   TASTE_SKILL_TMP=<dir> node tests/ground-checks.mjs [--unit]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const { studyMod, planColour, groundFindings } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'study-checks.mjs')).href);
const ok = (m) => console.log('ok - ' + m);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmpBase, 'ground-checks-'));
const plan = (d, p) => { fs.mkdirSync(path.join(dir, d, '.taste-skill'), { recursive: true }); fs.writeFileSync(path.join(dir, d, '.taste-skill', 'plan.json'), JSON.stringify(p)); return path.join(dir, d, 'index.html'); };

// ---------------------------------------------------------------- unit
{
  assert.equal(planColour(plan('u1', { colourIdea: 'colour blocks' })), 'colour blocks');
  assert.equal(planColour(plan('u2', { colourIdea: { id: 'dark stage', grounds: ['--p-inv-bg'] } })), 'dark stage');
  assert.equal(planColour(plan('u3', { palette: { colourIdea: 'one field' } })), 'one field');
  assert.equal(planColour(plan('u4', { colorIdea: 'ink and paper' })), 'ink and paper');
  assert.equal(planColour(plan('u5', { colourIdea: 'none' })), '');
  assert.equal(planColour(plan('u6', { palette: 'warm' })), '');
  assert.equal(planColour(path.join(dir, 'nowhere', 'index.html')), '');
  const row = (sel, lab, extra = {}) => ({ sel, ground: sel, lab, from: 'page', covered: 0, panels: [], hero: false, ...extra });
  const cream = [0.945, 0.003, 0.012], white = [1, 0, 0], night = [0.19, 0.003, 0.008], clay = [0.51, 0.1, 0.09];
  const pageG = [{ c: '#f2ece1', lab: cream }];
  const flat = { rows: [row('#hero', cream, { hero: true }), row('#a', cream), row('#b', white, { from: 'own' }), row('#c', cream)], page: pageG };
  assert.deepEqual(groundFindings(flat, 'colour blocks').map((f) => f.check + ' ' + f.sel).sort(), ['ground-flat (the page)', 'slab #b']);
  assert.deepEqual(groundFindings(flat, '').map((f) => f.check), ['slab'], 'no colour idea: no ground-flat');
  const blocks = { rows: [row('#hero', cream, { hero: true }), row('#a', clay, { from: 'own' }), row('#b', night, { from: 'own', panels: [{ sel: 'div.price', c: '#ffffff', lab: white }] }), row('#c', cream)], page: pageG };
  assert.deepEqual(groundFindings(blocks, 'colour blocks').map((f) => f.check + ' ' + f.sel), ['slab #b']);
  const step = { rows: [row('#hero', cream, { hero: true }), row('#a', night, { from: 'own' }), row('#b', cream, { panels: [{ sel: 'div.card', c: '#e7e1d6', lab: [0.91, 0.003, 0.012] }] }), row('#c', night, { from: 'own' })], page: pageG };
  assert.deepEqual(groundFindings(step, 'dark stage'), [], 'a card a step off the cream is no slab');
  // one dark close is no colour idea; a pale band the page repeats is one of its grounds (r17 Tracewell)
  const grey = [0.94, 0, 0];
  const close = { rows: [row('#hero', white, { hero: true, from: 'own' }), row('#found', grey, { from: 'own' }), row('#install', grey, { from: 'own' }), row('#otel', white), row('#pricing', white, { from: 'own' }), row('#faq', grey, { from: 'own' }), row('#close', night, { from: 'own' })], page: [{ c: '#ffffff', lab: white }] };
  assert.deepEqual(groundFindings(close, 'colour blocks').map((f) => f.check + ' ' + f.sel), ['ground-flat (the page)'], 'one dark close: ground-flat; a repeated grey band: no slab');
  assert(/only 1 of the 6/.test(groundFindings(close, 'colour blocks')[0].msg));
  const covered = { rows: [row('#hero', cream, { hero: true }), row('#a', cream, { covered: 0.9 }), row('#b', cream, { covered: 0.95 })], page: pageG };
  assert.deepEqual(groundFindings(covered, 'one field'), [], 'grounds hidden under pictures are not judged');
  assert(studyMod.checks.some((c) => c.id === 'slab' && c.sev === 'WARN') && studyMod.checks.some((c) => c.id === 'ground-flat' && c.sev === 'FAIL'));
  assert(studyMod.fixes.slab && studyMod.fixes['ground-flat'] && /slab/.test(studyMod.summary) && /ground-flat/.test(studyMod.summary));
  ok('unit: planColour reads colourIdea and its variants; slab and ground-flat on measured rows; one dark close FAILs, a repeated band is no slab; covered grounds and a card\'s step are left alone');
}

if (!process.argv.includes('--unit')) {
  const words = 'Clay from the river, fired twice, glazed by hand in the yard behind the shop.';
  const page = (body, head = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Halde: stoneware</title>${head}<style>
    body{margin:0;font:18px/1.5 system-ui;color:#222;background:#f2ece1} main>section{min-height:80vh;padding:120px 80px;box-sizing:border-box} h1{font-size:64px;margin:0} h2{font-size:40px;margin:0 0 24px}
    .white{background:#fff} .clay{background:#a14a26;color:#fff} .night{background:#17130f;color:#f3eee6} .panel{background:#fff;color:#222;width:62%;min-height:320px;padding:40px;box-sizing:border-box}
  </style></head><body><main>${body}</main></body></html>`;
  const creamPage = page(`<section class="hero"><h1>Glazed in clay</h1><p>${words}</p></section><section id="glazes"><h2>Four glazes</h2><p>${words}</p></section>`
    + `<section id="order" class="white"><h2>Order a set</h2><p>${words}</p></section><section id="visit"><h2>Visit the yard</h2><p>${words}</p></section>`);
  fs.writeFileSync(plan('flat', { colourIdea: 'colour blocks' }), creamPage);
  fs.mkdirSync(path.join(dir, 'noplan'), { recursive: true }); fs.writeFileSync(path.join(dir, 'noplan', 'index.html'), creamPage);
  fs.writeFileSync(plan('blocks', { colourIdea: 'colour blocks' }), page(`<section class="hero"><h1>Glazed in clay</h1><p>${words}</p></section><section id="glazes" class="clay"><h2>Four glazes</h2><p>${words}</p></section>`
    + `<section id="prices" class="night"><h2>Two sets</h2><div class="panel"><p>Four bowls, 180. Four plates, 220.</p></div></section><section id="visit"><h2>Visit the yard</h2><p>${words}</p></section>`));
  // the scene layer: grounds as palette tokens, the practical scenes of the kit's class on a dark and a brand ground
  fs.mkdirSync(path.join(dir, 'kit', 'scene'), { recursive: true });
  fs.copyFileSync(path.join(SKILL, 'assets', 'system.css'), path.join(dir, 'kit', 'system.css'));
  for (const f of ['scene.css', 'scene.js']) fs.copyFileSync(path.join(SKILL, 'assets', 'scene', f), path.join(dir, 'kit', 'scene', f));
  const prac = (id, g) => `<section class="section ground-surface" id="${id}" data-scene="practical" data-ground="${g}"><div class="wrap"><h2>Book a table</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px"><div style="background:var(--surface);padding:40px;min-height:260px">Two nights, 240</div><div style="background:var(--surface);padding:40px;min-height:260px">A week, 1,440</div></div>
    <form class="form" style="background:var(--card);padding:32px;width:70%"><label class="field">Name<input></label><label class="field">Date<input></label></form></div></section>`;
  fs.writeFileSync(plan('layer', { colourIdea: 'dark stage' }), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Halde</title><link rel="stylesheet" href="../kit/system.css"><link rel="stylesheet" href="../kit/scene/scene.css">
    <style>:root{--paper:#f2ece1;--night:#17130f;--clay:#a14a26;--p-bg:var(--paper);--p-surface:#fff;--p-ink:#1c1712;--p-muted:#5d5246;--ground:var(--paper)} main>section{min-height:90vh}</style></head><body><main>
    <section class="hero" id="hero" data-scene="quiet" data-ground="--paper"><div class="sc-words"><h1 class="h-statement">Glazed in clay</h1></div></section>
    ${prac('book', '--night')}${prac('prices', '--clay')}
    <section id="visit" data-scene="quiet" data-ground="--paper"><div class="sc-words"><h2 class="h-quiet">Visit the yard</h2></div></section></main><script src="../kit/scene/scene.js"></script></body></html>`);

  const server = createStaticServer(dir, { page: path.join(dir, 'flat', 'index.html') });
  const port = await listenLocal(server, 5790, 5799);
  const chrome = startChrome({ base: path.join(tmpBase, 'ground-checks-chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
  try {
    await chrome.ready;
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
    const run = (d) => studyMod.run({ url: `http://127.0.0.1:${port}/${d}/index.html`, pageFile: path.join(dir, d, 'index.html'), type: 'utility', first: true, openTab, waitReady: async () => {}, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } });
    const pick = (F) => F.filter((f) => ['slab', 'ground-flat'].includes(f.check)).map((f) => `${f.sev} ${f.check} ${f.sel}`).sort();
    const F1 = await run('flat');
    assert.deepEqual(errors, [], errors.join(' | '));
    assert.deepEqual(pick(F1), ['FAIL ground-flat (the page)', 'WARN slab #order'], JSON.stringify(F1.map((f) => f.msg)));
    ok('a cream page with a colour idea: ' + F1.filter((f) => /slab|ground-flat/.test(f.check)).map((f) => f.check + ' (' + f.msg.slice(0, 110) + ')').join('; '));
    assert.deepEqual(pick(await run('noplan')), ['WARN slab #order'], 'no plan: slab only');
    ok('the same page with no plan: slab only');
    const F3 = await run('blocks');
    assert.deepEqual(pick(F3), ['WARN slab #prices'], JSON.stringify(F3.map((f) => f.msg)));
    ok('colour blocks with a white panel on the dark scene: ' + F3.find((f) => f.check === 'slab').msg.slice(0, 140));
    const F4 = await run('layer');
    assert.deepEqual(pick(F4), [], JSON.stringify(F4.map((f) => f.msg)));
    assert.deepEqual(errors, [], errors.join(' | '));
    ok('the scene layer: practical scenes of .ground-surface on a dark and a brand ground draw no slab and no ground-flat');
  } finally { await chrome.close(); server.close(); }
}
fs.rmSync(dir, { recursive: true, force: true });
console.log('ground-checks: all passed');

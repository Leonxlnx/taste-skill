#!/usr/bin/env node
// clean8-a (clean-8 Part A, 10 Dec): calm colour, one face, no cards, from round 24's two blind critics.
//   item 1  colour blocks only small and muted: 30 calm plans (quiet and lively, over every kind) put the brand colour
//           under one section at most, only a muted one (lib/calm-colour.mjs: OKLCH chroma .04 to .11, lightness .28 to
//           .80), never on the held stage's row, and no two sections on a colour (the opposite ground a near-neutral);
//           the r24 Tracewell and Feld inputs deal no safety-orange #pricing and #close and no crimson field; the colour
//           idea on a muted palette lays one scene (two on a loud page); the gate's accent-wide FAILs two orange
//           sections, a saturated ground, a held stage's half and a salmon tint button on rust, passes one muted block
//           and a loud page; in the browser a scene on data-ground="--p-accent" fills its primary with the ink and the
//           ground for its label (4.5:1, no tint of the ground's hue), and the study run FAILs accent-wide on a page of
//           two orange sections and passes a page with one moss block
//   item 2  no neon accent, and the palette sits with the pictures: the 30 calm plans take no neon accent (a mint, lime or
//           cyan past chroma .17 at lightness .6 or .12 at .8, a magenta past .17), and a page whose light is warm (its
//           grade warm, or a brief naming warm light) takes a warm or neutral accent; r24 Nordlicht's white-mint-tiles
//           (#00db62) is neon, its own inputs over 12 seeds deal neither a neon nor a cool accent; 30 product and place
//           plans the same (the commit shows them before and after); swap-palette passes the neon palettes by
//   item 3  the wordmark in the page's face: the 30 calm plans draw the name in the pairing's display face (its sans
//           sibling where a serif display face meets a page that does not call for one), with a quiet move, the
//           command carrying --page-face and --quiet, and never large on the hero unless the hero is the name; the r24
//           Tracewell and Kalkhof inputs (Newsreader, Gloock before) take their page's sans; dealWordmark keeps a serif
//           for a winery or a law firm; type.mjs takes an overused face with --page-face, refuses it without, and keeps
//           --quiet to quiet moves; hero-match FAILs a drawn name at 0.8 of the headline or taller, a composed hero too
//   item 4  a hero headline you can read: every hero template that takes the quiet scale sets its headline at 40px or
//           more at 1440 there (live-demo 44, index-first, list-hero, badge-on-field, plain-document 40; the kit's
//           tokens agree with the manifests), the plan's hero size line for live-demo says 44px, the demos set the
//           headline at that size on two lines at most; hero-match FAILs a headline under 36px at 1440 (a composed hero
//           too, a drawn one not)
//   item 5  no card in the close, and the page ends once: the close deck of a calm page holds no card close (the creed
//           card, the quote-card stack and the letter card are held, the drifting-photos card and the game dialog dealt
//           on a loud page only); the 30 calm plans deal none; r24 Nordlicht's section plan (the order form, then a close
//           row) ends on #order with no close part and the close row folded into it, while Tracewell's (pricing, then
//           the close) keeps its close and Feld's (the form is the last row) is the form close as before
//   About 75 s (about 100 plans dealt, headless Chrome for the kit's pair, the study run and the hero demos).
//   TASTE_SKILL_TMP=<dir> node tests/clean8-a.mjs [--only 1,2,3,4,5]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const assets = path.join(skill, 'assets');
const imp = (f) => import(pathToFileURL(path.join(skill, f)).href);
const { color } = await imp('assets/effects/fx.js');
const cc = await imp('scripts/lib/calm-colour.mjs');
const sd = await imp('scripts/scene-deal.mjs');
const { studyMod, blockFindings } = await imp('scripts/study-checks.mjs');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean8-a-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));

// a plan in its own folder (start.mjs plan, no history); out: the printed plan, p: plan.json
const plan = (name, args, { rows = null, verbose = true } = {}) => {
  const dir = path.join(work, name), dot = path.join(dir, '.taste-skill');
  fs.mkdirSync(dot, { recursive: true });
  const a = [...args];
  if (rows) { fs.writeFileSync(path.join(dot, 'sections.txt'), rows); a.push('--section-plan', '.taste-skill/sections.txt'); }
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...a, '--no-record', '--no-recent', ...(verbose ? ['--verbose'] : [])], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
  return { out: out.replace(/\r\n/g, '\n'), p: JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')) };
};
const line = (out, label) => (out.split('\n').find((l) => l.startsWith('  ' + label.padEnd(13))) || '').slice(15);

// calm briefs over every kind (a place and a service are quiet by kind; the software ones by trade; two lively ones)
const CALM = {
  trace: ['Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month.', 'software', 'devtool', 'ui,command,plans:2', 'link'],
  lamp: ['Website for Nordlicht, a small Hamburg company that makes one product: a reading lamp machined from a single block of aluminium, with a warm dimmable LED that lasts 50,000 hours. 290 euros, in three finishes.', 'product', 'reading lamp', 'form', 'order'],
  feld: ['Website for Atelier Feld, a four-person architecture studio in Vienna: small public buildings in timber and reused brick, a village library, a timber kindergarten, a brewery turned music school.', 'service', 'architecture', 'photo,pictures:6', 'contact'],
  kalkhof: ['Website for Kalkhof, a farm guesthouse with eight rooms in the Swabian Jura. Breakfast from our own farm, the sauna in the old barn, open all year. Rooms from 120 euros a night for two.', 'place', 'guesthouse', 'photo,pictures:10', 'booking'],
  osteria: ['Website for Osteria Lume, a wine bar and pasta kitchen in Leipzig: fresh pasta every afternoon, a short weekly menu, natural wines, 40 seats and a private room. Open Tuesday to Saturday from 18:00.', 'place', 'restaurant', 'photo,pictures:8', 'booking'],
  law: ['Website for Brandt & Okafor, a two-partner employment law firm in Hamburg for employees and works councils.', 'service', 'law', '', 'contact'],
  halde: ['Website for Halde, a small stoneware studio in Basel: hand-thrown bowls, plates and cups in four glazes, sold from the studio and online.', 'product', 'studio', 'photo,pictures:6', 'order'],
  rota: ['Website for Rotaro, shift planning software for small care homes: plan next week\'s rota in ten minutes. From 49 euros a month.', 'software', 'saas', 'ui', 'trial'],
  tally: ['Website for Tally, a time tracker for freelancers: start a timer, tag the client, and send the invoice. 9 euros a month.', 'software', 'saas', 'ui', 'trial', 'lively'],
  bike: ['Website for Velo Nord, a small Copenhagen maker of steel city bikes: one frame in three sizes, built to order, 1,200 euros.', 'product', 'bike', 'photo,pictures:6', 'order', 'lively'],
};
const calmArgs = (k, i) => { const [brief, page, trade, has, action, temper] = CALM[k]; return ['--brief', brief, '--page', page, '--action', action, '--seed', 'c8a-' + k + '-' + i, ...(trade ? ['--trade', trade] : []), ...(has ? ['--has', has] : []), ...(temper ? ['--temper', temper] : [])]; };
let calmCache = null;
const calmPlans = () => {
  if (calmCache) return calmCache;
  const keys = Object.keys(CALM);
  calmCache = Array.from({ length: 30 }, (_, i) => { const k = keys[i % keys.length]; return { k, i, ...plan('calm-' + k + '-' + i, calmArgs(k, i)) }; });
  return calmCache;
};
// the r24 pages' own inputs, seeds and section plans (E:\tasteskill-test-255\r24-*\.taste-skill)
const R24 = {
  tracewell: { seed: '0e0635371c64b6cc', inputs: { action: 'link', brief: 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.', carry: 'words', has: 'ui,command,plans:2', page: 'software', trade: 'devtool' },
    rows: ['#top | beat central-view | what is this and does it fit my stack | the Tracewell trace window: recent slow requests with POST /checkout selected and its span waterfall | thread: POST /checkout at 2.31 s, selected | ground page | family hero | width wide | shows the Tracewell trace window with POST /checkout selected | client brief',
      '#install | beat first-step | how do I start, and does it read what my services already send | the one install line, the OpenTelemetry endpoint it listens on, the first trace arriving | thread: POST /checkout arrives as the first trace | ground page | family code-panel | width reading | shows the install line beside its terminal output | client brief',
      '#trace | beat next-step | where did the 2.31 seconds go | the request\'s spans across four services, the queue and the database, in three beats | thread: POST /checkout split into its spans | ground page | family wide-product-view | width wide | shows the trace waterfall of POST /checkout sorted into services, queue and database | client brief',
      '#span | beat result | which part do I fix | the slow database span opened: its statement, the service that sent it, rows and duration | thread: the database span of POST /checkout | ground page | family split | width content | shows the span detail panel with the SQL statement | client brief',
      '#pricing | beat price | what does it cost, and where does it run | two plans: self-hosted free for teams on your servers, hosted from $20 a month | thread: none | ground page | family pricing | width content | shows the two plans, each with where its traces are stored | client brief',
      '#close | beat close | what do I do now | the main action and its terms | thread: the next slow request, already traced | ground page | family closing-action | width reading | shows nothing | client brief'] },
  feld: { seed: '972d23a7aa2a07bc', inputs: { action: 'contact', brief: 'Website for Atelier Feld, a four-person architecture studio in Vienna. We design and convert small public buildings in timber and reused brick: a village library in the Waldviertel, a timber kindergarten in Graz, a former brewery turned music school in Linz. Eleven competition wins since 2011. Councils and foundations should see the built work, understand how we work with the people who will use a building from the first sketch, and get in touch about a new project.', carry: 'words,list,photos', has: 'photo,pictures:6', 'last-section': 'form', page: 'service', trade: 'architecture' },
    rows: ['#top | beat range | what is this studio and what has it built | headline, lead naming four architects in Vienna and the three kinds of building, one fact: eleven competition wins since 2011 | thread: the three buildings named | ground page | family hero | width bleed | shows a small public building in timber | stand-in',
      '#linz | beat example | what does a conversion by this studio look like | the former brewery in Linz opened out of the three buildings: brick halls kept, timber rooms inside, the music school open | thread: the third building opened | ground page | family case-studies | width wide | shows the brewery\'s brick hall converted into a music school | stand-in',
      '#work | beat remainder | what else have they built | the village library in the Waldviertel and the timber kindergarten in Graz, one fact line each | thread: the other two buildings | ground page | family photo-gallery | width content | shows the timber library and the timber kindergarten | stand-in',
      '#first-sketch | beat buying | how do they work with the people who will use the building | who sat at the first sketch of each of the three buildings: readers and librarian, teachers and children, music teachers and pupils | thread: all three buildings again, with their users | ground alt | family team | width content | shows the first sketch on the table with its users | brief',
      '#studio | beat buying | are four people enough for a public building | four architects in one Vienna studio, eleven competition wins since 2011, small buildings only | thread: none | ground page | family about | width reading | shows the studio\'s drawing table | stand-in',
      '#contact | beat close | how does a project start | the enquiry form: who you are, the building, the town, who will use it | thread: the visitor\'s own first sketch | ground page | family closing-action | width content | shows the enquiry form | brief'] },
};
const r24 = (name) => { const r = R24[name]; return plan('r24-' + name, [...Object.entries(r.inputs).flatMap(([k, v]) => ['--' + k, String(v)]), '--seed', r.seed], { rows: r.rows.join('\n') + '\n' }); };
const heldRow = (p) => (p.moment && ['architecture', 'scene', 'kit', 'own'].includes(p.moment.kind) ? p.moment.row : '') || '';

let chrome = null, server = null, failed = null;
const browser = async () => {
  if (chrome) return chrome;
  const site = path.join(work, 'site');
  fs.mkdirSync(site, { recursive: true });
  fs.symlinkSync(assets, path.join(site, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
  server = createStaticServer(site, { page: path.join(site, 'index.html') });
  const port = await listenLocal(server, 5631, 5639);
  const b = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  await b.ready;
  const openTab = async ({ width = 1440, height = 900, mobile = false } = {}) => {
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p = {}, t = 90000) => b.call(m, p, sessionId, t);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    const ev = async (expression, t = 90000) => { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, t); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    return {
      async goto(url) { await S('Page.navigate', { url }); for (let i = 0; i < 100; i++) { if (await ev('document.readyState').catch(() => '') === 'complete') break; await new Promise((x) => setTimeout(x, 100)); } },
      eval: ev, S,
      async close() { await b.call('Target.closeTarget', { targetId }); },
    };
  };
  chrome = { b, site, port, openTab, url: (f) => 'http://127.0.0.1:' + port + '/' + f };
  return chrome;
};
// a page of the kit on a palette (the css the palette command writes, in short) with its scenes
const kitPage = (title, vars, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/scene/scene.css">
<style>:root { ${vars} } main > section { min-height: 100vh; padding: 120px 80px; box-sizing: border-box; } p { font-size: 19px; max-width: 34em; }</style></head><body><main>${body}</main>
<script src="assets/system.js"></script><script src="assets/scene/scene.js"></script></body></html>`;

try {
  // ---------------------------------------------------------------- item 1: colour blocks only small and muted
  if (want(1)) {
    const tally = {}, blocks = [];
    for (const { k, i, p } of calmPlans()) {
      const who = k + ' ' + i;
      assert.notEqual(p.temper, 'loud', who + ': a calm plan');
      const hex = p.colour?.hex || {}, g = p.scenes.map((s) => s.ground || '--p-bg');
      const acc = p.scenes.filter((s) => s.ground === '--p-accent');
      assert.ok(acc.length <= 1, who + ': the brand colour under ' + acc.length + ' sections (' + g.join(' ') + ')');
      if (acc.length) {
        assert.ok(cc.mutedBlock(hex['--p-accent']), who + ': a block in ' + hex['--p-accent'] + ', which is not muted');
        assert.notEqual(acc[0].id, heldRow(p), who + ': the block on the held stage ' + heldRow(p));
        assert.notEqual(acc[0].role, 'bleed', who + ': the block under a bleed');
        blocks.push(who + ' ' + acc[0].id + ' ' + hex['--p-accent']);
      }
      // (no two sections on a colour, in a row or apart: the opposite ground of a calm page is a near-neutral)
      const tinted = p.scenes.filter((s) => s.ground !== '--p-bg' && hex[s.ground] && cc.coloured(hex[s.ground]));
      assert.ok(tinted.length <= 1, who + ': ' + tinted.length + ' sections on a colour: ' + tinted.map((s) => s.id + ' ' + hex[s.ground]).join(', '));
      assert.ok(!cc.coloured(hex['--p-inv-bg'] || '#000000'), who + ': the opposite ground ' + hex['--p-inv-bg'] + ' is a colour');
      tally[p.colour.id] = (tally[p.colour.id] || 0) + 1;
    }
    ok('item 1: 30 calm plans, the brand colour under one muted section at most, never the held stage, no second colour: ' + Object.entries(tally).map(([n, c]) => n + ' ' + c).join(', ') + (blocks.length ? '; blocks: ' + blocks.join(', ') : ''));

    // the r24 inputs: Tracewell's safety orange stays off the grounds, Feld's crimson field is gone
    const tw = r24('tracewell');
    assert.ok(!tw.p.scenes.some((s) => s.ground === '--p-accent'), 'r24 Tracewell: the brand colour on ' + tw.p.scenes.filter((s) => s.ground === '--p-accent').map((s) => s.id).join(', '));
    assert.doesNotMatch(line(tw.out, 'colour idea'), /#pricing, #close in the brand colour/, 'r24 Tracewell: the colour idea line');
    const fe = r24('feld'), inv = fe.p.colour.hex['--p-inv-bg'];
    assert.ok(!cc.coloured(inv), 'r24 Feld: the opposite ground ' + inv + ' is a colour');
    assert.notEqual(inv.toLowerCase(), '#7d0c14');
    ok('item 1: the r24 inputs: Tracewell ' + tw.p.colour.id + ' (' + tw.p.scenes.map((s) => s.ground).join(' ') + '; was colour blocks, #pricing and #close in #ff6742), Feld ' + fe.p.colour.id + ' on ' + inv + ' (was #7d0c14 under three sections)');

    // the colour idea on a muted palette: one scene on a calm page, two on a loud one (the page ends on a split: clean-9c
    // item 1 lays a calm page's one block only on a last scene its content fills, never a quiet close or a form)
    const scenes = ['hero', 'a', 'b', 'c', 'd', 'e'].map((id, i) => ({ id: '#' + id, role: ['screen', 'quiet', 'screen', 'split', 'practical', 'split'][i] }));
    const moss = { bg: '#f5f2ee', accent: '#4f6238', tags: [] };
    for (const [temper, n] of [['quiet', 1], ['lively', 1], ['loud', 2]]) {
      let seen = 0;
      for (let s = 0; s < 40; s++) {
        const idea = sd.dealColour({ page: 'software', seed: 's' + s, palette: moss, temper });
        if (idea.id !== 'colour-blocks') continue;
        seen++;
        const gr = sd.sceneGrounds(scenes, {}, { idea: idea.id, calm: !!idea.calm, held: '#b' });
        assert.equal(gr.filter((x) => x === '--p-accent').length, n, temper + ': ' + gr.join(' '));
        if (n === 1) assert.notEqual(gr[2], '--p-accent', 'the held stage takes no block');
      }
      assert.ok(seen > 0, temper + ': colour blocks dealt on a muted palette');
    }
    const orange = { bg: '#18191b', accent: '#ff6742', tags: ['mono-accent'] };
    for (let s = 0; s < 40; s++) assert.notEqual(sd.dealColour({ page: 'software', seed: 's' + s, palette: orange, temper: 'quiet' }).id, 'colour-blocks', 'a calm page with #ff6742 takes no colour blocks');
    ok('item 1: on a muted palette the colour idea lays one scene on a calm page (never the held stage), two on a loud one; #ff6742 takes none on a calm page');

    // the gate's accent-wide on measured rows
    const row = (sel, lab, extra = {}) => ({ sel, ground: extra.c || sel, lab, from: 'own', covered: 0, panels: [], hero: false, h: 1, held: false, fields: [], btns: [], ...extra });
    const ink = [0.17, 0, 0], rust = [0.45, 0.13, 0.09], moss2 = [0.47, -0.03, 0.06];
    const salmon = { sel: 'a.btn', bg: '#ff8a6a', lab: [0.76, 0.13, 0.08], ink: '#000000', inkLab: [0, 0, 0] };
    const tracewell = { rows: [row('#top', ink, { hero: true }), row('#trace', ink, { h: 3, held: true }), row('#pricing', rust, { c: '#a5341a', h: 1.2, btns: [salmon] }), row('#close', rust, { c: '#a5341a', h: 1 })], page: [{ c: '#18191b', lab: ink }], bg: ink, temper: '' };
    const F = blockFindings(tracewell), msgs = F.map((f) => f.msg).join(' | ');
    assert.ok(F.length >= 3 && F.every((f) => f.check === 'accent-wide' && f.sev === 'FAIL'), msgs);
    assert.match(msgs, /2 sections on a colour/); assert.match(msgs, /too strong a colour/); assert.match(msgs, /lighter tint of the ground's own hue/);
    const calmOne = { rows: [row('#top', [0.96, 0, 0.01], { hero: true }), row('#visit', moss2, { c: '#4f6238', h: 1.1, btns: [{ sel: 'a.btn', bg: '#f5f2ea', lab: [0.96, 0, 0.01], ink: '#4f6238', inkLab: moss2 }] }), row('#close', [0.96, 0, 0.01])], page: [{ c: '#f5f2ee', lab: [0.96, 0, 0.01] }], bg: [0.96, 0, 0.01], temper: '' };
    assert.deepEqual(blockFindings(calmOne), [], 'one muted block with the ink button passes');
    assert.deepEqual(blockFindings({ ...tracewell, temper: 'loud' }), [], 'a loud page keeps its colour fields');
    assert.deepEqual(blockFindings(tracewell, 'glaze-grounds'), [], "a thrown piece's glaze grounds are the goods' colours");
    const half = { rows: [row('#top', [0.99, 0, 0], { hero: true }), row('#linz', [0.99, 0, 0], { h: 3, held: true, fields: [{ sel: 'div.ar-half', c: '#7d0c14', lab: [0.38, 0.13, 0.06], w: 0.5 }] }), row('#contact', [0.99, 0, 0])], page: [{ c: '#fcfcfc', lab: [0.99, 0, 0] }], bg: [0.99, 0, 0], temper: '' };
    assert.match(blockFindings(half).map((f) => f.msg).join(' | '), /half of the screen of a held stage/);
    assert.ok(studyMod.checks.some((c) => c.id === 'accent-wide' && c.sev === 'FAIL') && studyMod.fixes['accent-wide']);
    ok('item 1: accent-wide FAILs r24 Tracewell\'s rows (' + F.length + ': two sections, the saturated rust, the salmon tint), a crimson half on a held stage; passes one moss block, a loud page and a thrown piece’s glazes');

    // the kit and the study run in the browser
    const C = await browser();
    const dark = '--p-bg: #18191b; --p-surface: #303133; --p-ink: #eff0f1; --p-muted: #b5b5b5; --p-accent: #ff6742; --p-accent-ink: #000000; --p-action: #ff6742; --p-action-ink: #000000; --p-inv-bg: #eff0f1; --p-inv-ink: #18191b; --bg: var(--p-bg); --ink: var(--p-ink); --sc-on-dark: #f5f2ea; --sc-on-light: #111111; --ground: #18191b;';
    const body = 'Self-hosted free for teams on your own servers, or hosted from twenty dollars a month with your traces kept for thirty days.';
    const sec = (id, g, words) => `<section id="${id}" data-scene="quiet" data-ground="${g}"><div class="sc-words"><h2 class="h-quiet">${words}</h2><p>${body}</p><p><a class="btn btn--primary" href="#top">Install Tracewell</a> <a class="btn btn--secondary" href="#top">Read the docs</a></p></div></section>`;
    fs.writeFileSync(path.join(C.site, 'orange.html'), kitPage('Tracewell: pricing', dark, sec('top', '--p-bg', 'Find the slow span') + sec('install', '--p-bg', 'One line to install') + sec('pricing', '--p-accent', 'Free for teams') + sec('close', '--p-accent', 'Your next slow request')));
    const tab = await C.openTab();
    await tab.goto(C.url('orange.html'));
    await new Promise((r) => setTimeout(r, 700));
    const btn = await tab.eval(`(async () => {
      const s = document.querySelector('#pricing'); scrollTo(0, s.offsetTop); await new Promise((r) => setTimeout(r, 600));
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
      const hex = (v) => '#' + v.slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('');
      const b = s.querySelector('.btn--primary'), cs = getComputedStyle(b), own = rgba(getComputedStyle(s).backgroundColor);
      return { bg: hex(rgba(cs.backgroundColor)), ink: hex(rgba(cs.color)), ground: hex(own[3] > 200 ? own : rgba(getComputedStyle(document.body).backgroundColor)) }; })()`);
    await tab.close();
    const ratio = color.contrast(btn.bg, btn.ink), tint = color.chroma(btn.bg) >= 0.05 && color.hueDistance(btn.bg, btn.ground) < 25 && color.lab(btn.bg)[0] > color.lab(btn.ground)[0];
    assert.ok(ratio >= 4.5 && !tint, 'the primary on the brand-ground scene: ' + JSON.stringify(btn) + ' ' + ratio.toFixed(2));
    ok('item 1: the kit fills the primary on a data-ground="--p-accent" scene with its ink: ' + btn.bg + ' with the label ' + btn.ink + ' on ' + btn.ground + ' (' + ratio.toFixed(1) + ':1, no tint of the ground)');
    // the study run on two pages: two orange sections FAIL accent-wide; one moss block with the kit's pair passes
    const light = '--p-bg: #f5f2ee; --p-surface: #e1deda; --p-ink: #1d1d1b; --p-muted: #4a4a4a; --p-accent: #4f6238; --p-accent-ink: #ffffff; --p-action: #4f6238; --p-action-ink: #ffffff; --p-inv-bg: #2a2a26; --p-inv-ink: #f5f2ee; --bg: var(--p-bg); --ink: var(--p-ink); --sc-on-dark: #f5f2ea; --sc-on-light: #1d1d1b; --ground: #f5f2ee;';
    fs.writeFileSync(path.join(C.site, 'moss.html'), kitPage('Kalkhof: rooms', light, sec('top', '--p-bg', 'Rooms on the farm') + sec('rooms', '--p-bg', 'Eight rooms') + sec('visit', '--p-accent', 'Breakfast from the farm') + sec('book', '--p-bg', 'Book a stay')));
    const errors = [];
    const run = (f) => studyMod.run({ url: C.url(f), pageFile: path.join(C.site, f), type: 'utility', first: true, openTab: C.openTab, waitReady: async () => {}, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } });
    const aw = (F2) => F2.filter((f) => f.check === 'accent-wide');
    const F1 = aw(await run('orange.html')), F2 = aw(await run('moss.html'));
    assert.deepEqual(errors, [], errors.join(' | '));
    assert.ok(F1.length >= 2 && F1.every((f) => f.sev === 'FAIL'), 'two orange sections: ' + JSON.stringify(F1.map((f) => f.msg)));
    assert.deepEqual(F2, [], 'one moss block: ' + JSON.stringify(F2.map((f) => f.msg)));
    ok('item 1: the study run FAILs accent-wide on two orange sections (' + F1.map((f) => f.msg.slice(0, 90)).join('; ') + ') and passes one moss block');
  }

  // ---------------------------------------------------------------- item 2: no neon accent, the palette sits with the pictures
  if (want(2)) {
    const WARM_FIT = ['restaurant', 'bakery', 'cafe', 'guesthouse', 'hotel', 'wellness'];
    const warmPage = (brief, trade, p) => p.grade?.id === 'warm' || cc.WARM_LIGHT.test(brief) || WARM_FIT.includes(trade) || /stoneware|hand-thrown|handmade/i.test(brief);
    const check = (who, brief, trade, p) => {
      const acc = p.colour?.hex?.['--p-accent'];
      assert.ok(acc, who + ': the accent');
      assert.ok(!cc.neonAccent(acc), who + ': a neon accent ' + acc + ' (' + p.palette + ')');
      const warm = warmPage(brief, trade, p);
      if (warm) assert.notEqual(cc.accentTemp(acc), 'cool', who + ': a cool accent ' + acc + ' (' + p.palette + ') on a page in warm light');
      return { warm, acc, palette: p.palette, temp: cc.accentTemp(acc) };
    };
    const seen = [];
    for (const { k, i, p } of calmPlans()) seen.push(check(k + ' ' + i, CALM[k][0], CALM[k][2], p));
    ok('item 2: 30 calm plans, no neon accent; ' + seen.filter((x) => x.warm).length + ' in warm light take ' + [...new Set(seen.filter((x) => x.warm).map((x) => x.temp))].join(' or ') + ' accents (' + [...new Set(seen.filter((x) => x.warm).map((x) => x.palette))].join(', ') + ')');
    assert.ok(cc.neonAccent('#00db62') && cc.accentTemp('#00db62') === 'cool', 'white-mint-tiles\' #00db62 is a neon, cool accent');
    for (const [hex, neon] of [['#6ef8c4', true], ['#dafa9c', true], ['#d10a6d', true], ['#068645', false], ['#ff6742', false], ['#4f6238', false], ['#0a3bd1', false]]) assert.equal(cc.neonAccent(hex), neon, hex);
    // the r24 Nordlicht inputs (a warm dimmable LED, a lamp lit in amber) over 12 seeds, and 30 product and place plans
    const nord = 'Website for Nordlicht, a small Hamburg company that makes one product: a reading lamp machined from a single block of aluminium, with a warm dimmable LED that lasts 50,000 hours. 290 euros, in three finishes (raw, black, brass); ships within three days across the EU, five-year warranty. Readers should see the lamp, understand its light, and order one.';
    const nl = [];
    for (let i = 0; i < 12; i++) { const { p } = plan('nord-' + i, ['--brief', nord, '--page', 'product', '--trade', 'reading lamp', '--has', 'form', '--carry', 'words,figures', '--action', 'order', '--seed', 'c8a-nord-' + i], { verbose: false }); const c = check('nordlicht ' + i, nord, 'reading lamp', p); assert.ok(c.warm, 'the lamp\'s warm LED is warm light'); nl.push(c.palette + ' ' + c.acc); }
    ok('item 2: the r24 Nordlicht inputs over 12 seeds: ' + [...new Set(nl)].join(', ') + ' (r24 dealt white-mint-tiles #00db62)');
    const PP = [
      ['Website for Halde, a small stoneware studio in Basel: hand-thrown bowls, plates and cups in four glazes, sold from the studio and online.', 'product', 'studio', 'photo,pictures:6', 'order'],
      ['Website for Velo Nord, a small Copenhagen maker of steel city bikes: one frame in three sizes, built to order, 1,200 euros.', 'product', 'bike', 'photo,pictures:6', 'order'],
      ['Website for Feuerstelle, a Swiss maker of a cast-iron wood-burning stove for small flats: warm in ten minutes, 1,900 francs.', 'product', 'consumer-product', 'object', 'order'],
      ['Website for Kornhaus, a sourdough bakery in Bern: three breads a day from a wood-fired oven, open from seven.', 'place', 'bakery', 'photo,pictures:6', 'visit'],
      ['Website for Badehaus Ost, a small bath house in Rostock with a sauna, a cold pool and a tea room, open daily from ten.', 'place', 'wellness', 'photo,pictures:6', 'booking'],
      ['Website for Saal 4, a 300-seat concert hall in a former tram depot in Basel. Jazz and chamber music five nights a week, tickets from 18 francs.', 'place', '', 'photo,pictures:6', 'booking'],
    ];
    const pp = { neon: 0, warm: 0, cool: 0 };
    for (let i = 0; i < 30; i++) {
      const [brief, page, trade, has, action] = PP[i % PP.length];
      const { p } = plan('pp-' + i, ['--brief', brief, '--page', page, ...(trade ? ['--trade', trade] : []), '--has', has, '--action', action, '--seed', 'c8a-pp-' + i], { verbose: false });
      const c = check('product/place ' + i, brief, trade, p);
      if (c.warm) pp.warm++;
    }
    ok('item 2: 30 product and place plans, no neon accent, ' + pp.warm + ' in warm light with a warm or neutral accent');
    // swap-palette on a calm plan passes the neon palettes by
    const sw = plan('swap', ['--brief', nord, '--page', 'product', '--trade', 'reading lamp', '--has', 'form', '--action', 'order', '--seed', 'c8a-swap'], { verbose: false });
    const dir = path.join(work, 'swap'), took = [];
    for (let n = 0; n < 6; n++) {
      let r; try { r = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'swap-palette', '--history', '.taste-skill/history.json'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch { break; }
      const q = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8'));
      assert.ok(!cc.neonAccent(q.colour.hex['--p-accent']), 'swap-palette took ' + q.palette + ' ' + q.colour.hex['--p-accent']);
      took.push(q.palette);
    }
    assert.ok(took.length >= 2, 'swap-palette swapped ' + took.length + ' times');
    ok('item 2: swap-palette on a calm plan (' + sw.p.palette + ' first, then ' + took.join(', ') + ') passes the neon palettes by');
  }

  // ---------------------------------------------------------------- item 3: the wordmark in the page's face
  if (want(3)) {
    const pi = await imp('scripts/picture-idea.mjs');
    const types = JSON.parse(fs.readFileSync(path.join(skill, 'library', 'type.json'), 'utf8'));
    const SERIF = ['serif', 'slab', 'didone', 'blackletter'];
    const NAME_HEROES = /wordmark|masthead|title-page|marquee-name|side-spine|giant-left-type/;
    const faces = {};
    for (const { k, i, p, out } of calmPlans()) {
      const who = k + ' ' + i, t = types.find((x) => x.id === p.type), wm = p.wordmark || {};
      assert.ok(t, who + ': the type ' + p.type);
      if (!SERIF.includes(t.class)) assert.equal(wm.face, t.display.family, who + ': a sans page (' + p.type + ') draws its name in ' + wm.face);
      else assert.ok([t.display.family, t.text.family].includes(wm.face), who + ': a serif pairing draws the name in ' + wm.face);
      const l = line(out, 'wordmark');
      assert.match(l, /--page-face/, who + ': the wordmark command names the page\'s face: ' + l);
      assert.match(l, /^a quiet move/, who + ': a quiet move on a calm page');
      assert.match(l, / --quiet /, who + ': --quiet');
      if (wm.big === 'hero') assert.ok(NAME_HEROES.test(p.hero) || p.picture?.id === 'type wordmark', who + ': the name large on the hero ' + p.hero + ', which has a headline');
      else assert.match(l, /in the hero never larger than the headline|the headline is the hero/, who + ': ' + l);
      faces[t.class] = (faces[t.class] || 0) + 1;
    }
    ok('item 3: 30 calm plans draw the name in the page\'s own face (' + Object.entries(faces).map(([c, n]) => c + ' ' + n).join(', ') + '), a quiet move, never large on a hero with a headline');
    const tw = r24('tracewell'), kh = plan('r24-kalkhof', ['--action', 'booking', '--booking', 'stay', '--brief', 'Website for Kalkhof, a farm guesthouse with eight rooms in the Swabian Jura, an hour south of Stuttgart. Breakfast comes from our own farm, the sauna is in the old barn, and we are open all year. Rooms from 120 euros a night for two, breakfast included; a family room sleeps five. Guests should see the place, choose a room and book a stay.', '--carry', 'words,list,photos', '--has', 'photo,pictures:10', '--last-section', 'form', '--page', 'place', '--trade', 'guesthouse', '--seed', 'a09ffbb3de09fd43']);
    for (const [n, r] of [['Tracewell', tw], ['Kalkhof', kh]]) {
      const t = types.find((x) => x.id === r.p.type);
      assert.ok(!['Newsreader', 'Gloock', 'Libre Caslon Display', 'Instrument Serif', 'Young Serif', 'Bodoni Moda'].includes(r.p.wordmark.face) || SERIF.includes(t.class), n + ': a serif mark ' + r.p.wordmark.face + ' on ' + r.p.type);
      assert.notEqual(r.p.wordmark.big, 'hero', n + ': the name large on the hero');
    }
    ok('item 3: the r24 inputs: Tracewell ' + tw.p.wordmark.face + ' (' + tw.p.type + '; r24 Newsreader 600, large on the hero), Kalkhof ' + kh.p.wordmark.face + ' (' + kh.p.type + '; Gloock before)');
    const dw = (o) => pi.dealWordmark({ seed: 1, temper: 'quiet', ...o });
    assert.equal(dw({ page: 'place', brief: 'a wine bar', face: 'Fraunces', trade: 'restaurant' }).face, 'Figtree', 'a restaurant\'s serif pairing: its sans sibling');
    assert.equal(dw({ page: 'place', brief: 'a family winery on the Mosel', face: 'Fraunces' }).face, 'Fraunces', 'a winery keeps a serif');
    assert.equal(dw({ page: 'service', brief: 'a two-partner employment law firm', face: 'Newsreader', trade: 'law' }).face, 'Newsreader', 'a law firm keeps a serif');
    assert.equal(dw({ page: 'software', brief: 'a trace tool', face: 'Onest' }).big, 'none', 'a calm page without a name hero: nowhere large');
    assert.equal(dw({ page: 'software', brief: 'a trace tool', face: 'Onest', temper: 'loud' }).big, 'close', 'a loud page: the close');
    assert.equal(dw({ page: 'service', brief: 'x', face: 'Onest', heroWordmark: true }).big, 'hero', 'a name hero: the hero');
    ok('item 3: dealWordmark: a serif only for a winery or a law firm (a restaurant takes Figtree), large nowhere on a calm page without a name hero, the close on a loud one');
    // type.mjs: --page-face takes the page's own (overused) face; --quiet keeps the move quiet
    const T = await imp('scripts/type.mjs');
    let refused = '';
    try { execFileSync(process.execPath, [path.join(skill, 'scripts', 'type.mjs'), 'wordmark', '--name', 'Tracewell', '--family', 'Onest', '--weight', '600'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 }); } catch (e) { refused = String(e.stderr || e.message); }
    assert.match(refused, /Onest is on the overused list/, 'without --page-face the overused face is refused');
    const sys = ['C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', '/Library/Fonts/Arial.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf'].find((f) => fs.existsSync(f));
    if (sys) {
      const { readFont } = await imp('scripts/lib/font.mjs');
      const font = readFont(fs.readFileSync(sys));
      const loud = T.pickMove(font, { name: 'Osteria Lume', brief: 'pasta', page: 'place', weight: 700 }), quiet = T.pickMove(font, { name: 'Osteria Lume', brief: 'pasta', page: 'place', weight: 700, quiet: true });
      assert.equal(loud.move, 'dot'); assert.ok(!['dot', 'mark', 'dip'].includes(quiet.move), '--quiet: ' + quiet.move);
      assert.ok(!['dot', 'mark', 'dip'].includes(T.pickMove(font, { name: 'Kiln Glaze', brief: 'pots glazed and dipped', page: 'product', weight: 700, quiet: true }).move), '--quiet keeps the dip out');
      ok('item 3: type.mjs refuses Onest without --page-face; --quiet gives Osteria Lume ' + quiet.move + ' (the dot without it)');
    } else ok('item 3: type.mjs refuses Onest without --page-face (no system face for the move part)');
    // hero-match: a drawn name beside the headline
    const hs = await imp('scripts/lib/hero-sig.mjs');
    const tracewellHero = { text: 'left', align: 'left', media: 'behind', h1: 'quiet', px: 26, words: 7, second: 16, mark: 61 };
    // (its 26px headline is item 4's FAIL too)
    assert.ok(hs.heroRule(tracewellHero, { composed: true }).some((f) => f.where === 'hero wordmark'), 'r24 Tracewell\'s hero: the name drawn 61px over a 26px headline');
    assert.deepEqual(hs.heroRule({ ...tracewellHero, px: 48 }, { composed: true }).map((f) => f.where), ['hero wordmark'], 'the name drawn 61px over a 48px headline');
    assert.deepEqual(hs.heroRule({ ...tracewellHero, px: 56, mark: 24 }), [], 'a nav-size mark beside a 56px headline passes');
    // the layout check measures the mark in the browser
    const C = await browser();
    const vars = '--p-bg: #18191b; --p-ink: #eff0f1; --bg: var(--p-bg); --ink: var(--p-ink);';
    const wmSvg = '<svg viewBox="0 0 400 72" role="img" aria-label="Tracewell" class="tw-wm" style="display:block;width:340px;height:auto"><text x="0" y="60" font-size="64" fill="currentColor">Tracewell</text></svg>';
    fs.writeFileSync(path.join(C.site, 'wm-hero.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Tracewell</title><link rel="stylesheet" href="assets/system.css"><style>:root{${vars}}</style></head><body>
      <header class="nav"><div class="wrap"><a class="nav__logo" href="#top" aria-label="Tracewell, to the top">Tracewell</a></div></header>
      <main><section class="hero" id="top"><div class="wrap"><div class="hero-text"><p class="tw-name">${wmSvg}</p><h1 style="font-size:26px">Find the span that made it slow</h1><p class="hero__lead">Open-source tracing across services, queues and databases.</p></div></div></section></main></body></html>`);
    const tab = await C.openTab();
    await tab.goto(C.url('wm-hero.html'));
    const sig = await tab.eval(`(async () => { const s = document.createElement('script'); s.src = 'assets/layout/layout-check.js'; document.head.append(s); await new Promise((r) => { s.onload = r; s.onerror = r; }); return window.__ly && window.__ly.heroSig ? window.__ly.heroSig(document.querySelector('.hero')) : (window.lyRules && window.lyRules.heroSig ? window.lyRules.heroSig(document.querySelector('.hero')) : null); })()`);
    await tab.close();
    if (sig) {
      assert.ok(sig.mark >= 60 && sig.px === 26, 'the layout check reads the drawn name: ' + JSON.stringify(sig));
      assert.ok(hs.heroRule(sig).some((f) => f.where === 'hero wordmark'));
      ok('item 3: the layout check reads the hero\'s drawn name (' + sig.mark + 'px beside a ' + sig.px + 'px headline) and hero-match FAILs it');
    } else ok('item 3: hero-match FAILs the drawn name over the headline (the layout check\'s heroSig is not exposed to a page: measured by check.mjs)');
  }

  // ---------------------------------------------------------------- item 4: a hero headline you can read
  if (want(4)) {
    const hs = await imp('scripts/lib/hero-sig.mjs');
    const { heroes } = hs.loadHeroes(path.join(assets, 'layout'));
    const KIT_QUIET = 64, low = [], seen = [];
    for (const h of heroes) {
      const scales = hs.scalesOf(h);
      if (!scales.includes('quiet')) continue;
      // (deal.mjs: a group template with one scale and a size of its own keeps it; else the kit's quiet size)
      const own = h.file !== 'heroes.json' && scales.length === 1 && Array.isArray(h.h1?.size) && Math.abs(h.h1.size[0] - KIT_QUIET) > 8;
      const px = own ? h.h1.size[0] : KIT_QUIET;
      if (px < 40) low.push(h.id + ' ' + px);
      seen.push(h.id);
    }
    assert.deepEqual(low, [], 'hero templates under 40px at the quiet scale: ' + low.join(', '));
    // the kit's tokens agree with the manifest (heroes-d.css: the clamp's top is the 1440 size)
    const css = fs.readFileSync(path.join(assets, 'layout', 'heroes-d.css'), 'utf8');
    for (const [id, tok, px] of [['live-demo', '--hd-h1-demo', 64], ['index-first', '--hd-h1-index', 40], ['list-hero', '--hd-h1-list', 40], ['badge-on-field', '--hd-h1-badge', 40], ['plain-document', '--hd-h1-doc', 40]]) {
      const decl = css.split(/\r?\n/).find((l) => l.trim().startsWith(tok + ':')) || '', nums = (decl.split('clamp(')[1] || '').split(')')[0].match(/[0-9.]+/g) || [];
      const m = nums.length === 4 ? [decl, nums[0], nums[3]] : null;
      assert.ok(m && +m[2] === px, id + ': ' + tok + ' tops at ' + (m && m[2]) + 'px');
      assert.deepEqual(heroes.find((h) => h.id === id).h1.size, [px, +m[1]], id + ': the manifest names the token\'s sizes');
    }
    ok('item 4: ' + seen.length + ' hero templates take the quiet scale, every one at 40px or more at 1440 (live-demo 64 since clean-11a item 4, index-first, list-hero, badge-on-field, plain-document 40; were 26, 26, 32, 30, 32)');
    // the plan's hero size line
    const { out } = plan('live-demo', ['--brief', CALM.trace[0], '--page', 'software', '--trade', 'devtool', '--has', 'ui,command', '--action', 'link', '--hero', 'live-demo', '--seed', 'c8a-ld'], { verbose: false });
    assert.match(line(out, 'hero size'), /64px at 1440/, 'the hero size line (clean-11a item 4: live-demo at the kit\'s 64px): ' + line(out, 'hero size'));
    // hero-match on measured heroes
    const tw = { text: 'left', align: 'left', media: 'behind', h1: 'quiet', px: 26, words: 7, second: 16 };
    assert.deepEqual(hs.heroRule(tw, { composed: true }).map((f) => f.where), ['hero headline small'], 'r24 Tracewell\'s 26px note, a composed hero');
    assert.deepEqual(hs.heroRule({ ...tw, px: 44 }), [], 'live-demo at 44px passes');
    assert.deepEqual(hs.heroRule({ ...tw, px: 16, drawn: true }), [], 'a drawn headline is measured by its drawing');
    // the demos in Chrome at 1440: the headline at its size, two lines at most, no hero-match rule
    const C = await browser(), tab = await C.openTab(), got = [];
    for (const id of ['live-demo', 'index-first', 'list-hero', 'badge-on-field', 'plain-document']) {
      await tab.goto(C.url('assets/layout/hero-' + id + '.html'));
      await new Promise((r) => setTimeout(r, 400));
      const sig = await tab.eval(`(async () => { await (document.fonts ? document.fonts.ready : 0); if (!window.lyRules) { const s = document.createElement('script'); s.src = '/assets/layout/layout-check.js'; document.head.append(s); await new Promise((r) => { s.onload = r; s.onerror = r; }); }
        const h = document.querySelector('.hero'), h1 = h.querySelector('h1'), rs = [...h1.getClientRects()]; const sig = window.lyRules.heroSig(h);
        const r = document.createRange(); r.selectNodeContents(h1); const tops = new Set([...r.getClientRects()].filter((q) => q.width > 2).map((q) => Math.round(q.top))); return { ...sig, lines: tops.size }; })()`);
      assert.ok(sig.px >= 40, id + ': the headline at ' + sig.px + 'px');
      assert.ok(sig.lines <= 2, id + ': ' + sig.lines + ' lines');
      assert.deepEqual(hs.heroRule(sig).filter((f) => /small|wordmark/.test(f.where)), [], id);
      got.push(id + ' ' + sig.px + 'px/' + sig.lines);
    }
    await tab.close();
    ok('item 4: the plan says "64px at 1440" for live-demo; hero-match FAILs r24 Tracewell\'s 26px headline (composed), passes a drawn one; the demos at 1440: ' + got.join(', '));
  }

  // ---------------------------------------------------------------- item 5: no card in the close, the page ends once
  if (want(5)) {
    const { partsDeck } = await imp('scripts/lib/parts.mjs');
    const deck = partsDeck(skill), CARDS = ['close-creed-card', 'close-text-left-quote-stack-right', 'sec-close-cta-two-paths-with-letter-card', 'sec-close-cta-drifting-photos-card', 'sec-close-cta-game-dialog-window'];
    for (const temper of ['quiet', 'lively']) {
      const calm = deck.filter((e) => e.part === 'close' && (!e.tempers || e.tempers.includes(temper))).map((e) => e.id);
      for (const id of CARDS) assert.ok(!calm.includes(id), temper + ': the close deck deals ' + id);
    }
    const loud = deck.filter((e) => e.part === 'close' && (!e.tempers || e.tempers.includes('loud'))).map((e) => e.id);
    assert.ok(loud.includes('sec-close-cta-drifting-photos-card') && !loud.includes('close-creed-card'), 'a loud page keeps the drifting-photos card, never the creed card');
    for (const id of ['close-creed-card', 'close-text-left-quote-stack-right', 'sec-close-cta-two-paths-with-letter-card']) assert.ok((deck.skipped.held || []).includes(id), id + ' is held');
    const closes = {};
    for (const { k, i, p } of calmPlans()) { assert.ok(!CARDS.includes(p.close), k + ' ' + i + ': a card close ' + p.close); closes[p.close || 'none'] = (closes[p.close || 'none'] || 0) + 1; }
    ok('item 5: the calm close deck holds no card (held: creed card, quote stack, letter card; loud only: drifting photos card, game dialog); 30 calm plans close on ' + Object.entries(closes).map(([c, n]) => c + ' ' + n).join(', '));
    // the r24 Nordlicht section plan: the order form, then a close row
    const NROWS = ['#top | beat promise | what is this and what does it cost | the lamp lit, the two-part promise, the price and the order button | thread: the lamp, lit, in raw aluminium | ground page | family hero | width wide | shows the lamp drawn whole and lit | client brief',
      '#block | beat first-half | what is it made of and how does it look | the lamp turned to its three finishes, raw, black and brass, one frame the choice changes | thread: the same lamp in the chosen finish | ground page | family annotated-plate | width content | shows the lamp in each finish | client brief',
      '#light | beat hinge | what is its light like | the lamp on a desk dimming from full reading light to a low glow over an evening, with a dial | thread: the lamp\'s light from full to low | ground dark | family object-in-use | width wide | shows the lamp lighting a book as it dims | client brief',
      '#hours | beat second-half | how long does it last | 50,000 hours drawn as 45 years of evenings with the five-year warranty marked on it | thread: the lamp\'s light across 45 years | ground page | family specifications | width content | shows a scale of 45 years with the warranty\'s five | client brief',
      '#order | beat meeting | how do I get one | the price, the finish choice carried over, delivery and warranty terms, the order form | thread: the lamp in the finish picked | ground page | family price-and-delivery | width content | shows the chosen finish beside the form | client brief',
      '#close | beat close | what do I do now | the promise back with three days and 50,000 hours, the order button | thread: the lamp, dimmed low | ground page | family closing-action | width reading | shows nothing | client brief'];
    const nord = 'Website for Nordlicht, a small Hamburg company that makes one product: a reading lamp machined from a single block of aluminium, with a warm dimmable LED that lasts 50,000 hours. 290 euros, in three finishes (raw, black, brass); ships within three days across the EU, five-year warranty. Readers should see the lamp, understand its light, and order one.';
    const nl = plan('r24-nordlicht', ['--action', 'order', '--brief', nord, '--carry', 'words,figures', '--has', 'form', '--page', 'product', '--trade', 'reading lamp', '--seed', '52c213a0e0a5c0e9'], { rows: NROWS.join('\n') + '\n' });
    assert.equal(nl.p.close, null, 'r24 Nordlicht: no close part after the form (' + nl.p.close + ')');
    assert.deepEqual(nl.p.foldedClose, { close: '#close', form: '#order' });
    assert.equal(nl.p.scenes[nl.p.scenes.length - 1].id, '#order', 'the page ends on the form');
    assert.match(line(nl.out, 'close'), /a form at the close is the end, nothing with words after it but the footer/);
    const tw = r24('tracewell');
    assert.ok(!tw.p.foldedClose && tw.p.close && tw.p.scenes.some((s) => s.id === '#close'), 'r24 Tracewell keeps its close row (pricing is no form): ' + tw.p.close);
    assert.ok(!CARDS.includes(tw.p.close), 'r24 Tracewell: ' + tw.p.close);
    const fe = r24('feld');
    assert.ok(!fe.p.foldedClose && fe.p.close === null && fe.p.scenes[fe.p.scenes.length - 1].id === '#contact', 'r24 Feld: the form is the close, as before');
    ok('item 5: r24 Nordlicht ends on #order (the #close row folded into it, no creed card after the form); Tracewell keeps its close (' + tw.p.close + ', was the letter card), Feld its form close');
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
  try { fs.rmSync(work, { recursive: true, force: true }); } catch {}
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean8-a: all passed');

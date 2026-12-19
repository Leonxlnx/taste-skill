#!/usr/bin/env node
// clean6-c (clean-6 Part C, 10 Dec): calm parts, from round 23's two blind critics and the builders' notes.
//   item 1  calm navs: 30 quiet plans (and the four r23 pages' own inputs and seeds) deal only plain navs (no colour
//           bands, pills, dock or display words: tempers ["loud"], look "expressive"); every nav part's behaviour runs
//           from the starter as delivered (assets/parts/nav.js, no <script data-part> left to copy): its menu opens and
//           closes at 390, its scroll state turns on at 1440
//   item 2  the name stays readable: a lamp (an upright, an arm, a foot) put over the d at 1440 and the r at 390 of a
//           giant-word-behind "Nordlicht": without heroes-b.js the layout check FAILs (WARNed until clean-10b) hero-letter with the letter and its
//           share; with it the kit moves or scales the lamp until no letter is more than a third hidden, and the check
//           is quiet (CLEAN6C_SHOTS=<dir> keeps the two placed screens)
//   item 3  the kit's contradictions: sticky-spine and built-in-steps carry one h2 and h3 step lines; no hero tilt or
//           demo loop beside a held stage or an opening (dealBig on five heroes, 12 software plans, the r23 Tracewell
//           inputs); the pricing kit section on its own ground (no card, no tag, the display weight, no lift);
//           caption-bar's lead is one rule; the hero size line says one line at 1440 and two at most; the scale jump
//           is a statement or a picture, never a page-wide word; no photo-bleeding kit section on a quiet row; the
//           r23 Osteria #room is not dealt the menu line; the close back line floats nothing beside the headline, and
//           the layout check's close-chip WARNs a card beside the close's headline while every close part passes
//   item 4  contrast on dark software pages: on the 28 software and tech palettes the palette command's panels on a dark
//           ground (--p-surface of a dark palette, --p-inv-surface) stand 1.3:1 or more off it, the ink and the muted
//           text AA on the ground and the panel (Tracewell's slate #262f33 among them); the scene layer's practical
//           panel takes the same step on a dark scene and keeps its ground's hue (slate stays blue-grey, cream warm)
//   phone   an option set shown as pictures (three finishes, a radio each): stacked full width at 390 the phone check's
//           option-stack tells it; side by side and a swipe row pass
//   TASTE_SKILL_TMP=<dir> node tests/clean6-c.mjs [--only 1,2,3,4,phone]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { partsDeck } from '../skills/taste-skill/scripts/lib/parts.mjs';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const assets = path.join(skill, 'assets');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean6-c-'));
const ok = (m) => console.log('ok - ' + m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

// a plan in its own folder (start.mjs plan, no history); out: the printed plan, p: plan.json
const plan = (name, args, { verbose = true, rows = null, copy = null } = {}) => {
  const dir = path.join(work, name), dot = path.join(dir, '.taste-skill');
  fs.mkdirSync(dot, { recursive: true });
  const a = [...args];
  if (rows) { fs.writeFileSync(path.join(dot, 'sections.txt'), rows); a.push('--section-plan', '.taste-skill/sections.txt'); }
  if (copy) fs.writeFileSync(path.join(dot, 'copy.md'), copy);
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...a, '--no-record', '--no-recent', ...(verbose ? ['--verbose'] : [])], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
  return { out: out.replace(/\r\n/g, '\n'), p: JSON.parse(fs.readFileSync(path.join(dot, 'plan.json'), 'utf8')) };
};
const argsOf = (inputs) => Object.entries(inputs).filter(([k]) => k !== 'section-plan').flatMap(([k, v]) => ['--' + k, String(v)]);

// quiet briefs over the kinds a nav part is dealt to (a place and a service are quiet by kind; the product and software
// briefs carry a quiet word or a developer trade)
const QUIET = {
  osteria: ['Website for Osteria Lume, a small pasta restaurant in Zurich: fresh pasta made each afternoon, a short weekly menu, natural wine, 40 seats and a private room for 12.', 'place', 'restaurant', 'photo', 'booking'],
  saal: ['Website for Saal 4, a 300-seat concert hall in a former tram depot in Basel. Jazz, contemporary and chamber music five nights a week, tickets from 18 francs.', 'place', '', 'photo,pictures:6', 'booking'],
  feld: ['Website for Atelier Feld, a four-person architecture studio in Vienna: small public buildings in timber and reused brick, a village library, a timber kindergarten, a brewery turned music school.', 'service', 'architecture', 'photo,pictures:6', 'contact'],
  law: ['Website for Brandt & Okafor, a two-partner employment law firm in Hamburg for employees and works councils.', 'service', 'law', '', 'contact'],
  lamp: ['Website for Nordlicht, a small Hamburg company that makes one product: a calm, minimal reading lamp machined from a single block of aluminium. 290 euros, in three finishes.', 'product', 'lamp maker', 'object', 'order'],
  trace: ['Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install. Free for teams; hosted from 20 dollars a month.', 'software', 'devtool', 'ui', 'link'],
};
// the r23 pages' own inputs and seeds (E:\tasteskill-test-255\r23-*\.taste-skill\plan.json), without their section plans
const R23 = {
  nordlicht: { seed: '0116c40ab9b4ff38', inputs: { action: 'order', brief: 'Website for Nordlicht, a small Hamburg company that makes one product: a reading lamp machined from a single block of aluminium, with a warm dimmable LED that lasts 50,000 hours. 290 euros, in three finishes (raw, black, brass); ships within three days across the EU, five-year warranty. Readers should see the lamp, understand its light, and order one.', carry: 'words,figures', has: 'object,form,names:3', page: 'product', trade: 'lamp maker' } },
  feld: { seed: '50f4300b18c8d6f9', inputs: { action: 'contact', brief: 'Website for Atelier Feld, a four-person architecture studio in Vienna. We design and convert small public buildings in timber and reused brick: a village library in the Waldviertel, a timber kindergarten in Graz, a former brewery turned music school in Linz. Eleven competition wins since 2011. Councils and foundations should see the built work, understand how we work with the people who will use a building from the first sketch, and get in touch about a new project.', carry: 'words,list,photos', has: 'photo,pictures:6,names:3', page: 'service', trade: 'architecture' } },
  osteria: { seed: '5dcd0a9b957766e9', inputs: { action: 'booking', booking: 'table', brief: 'Website for Osteria Lume, our wine bar and pasta kitchen in Leipzig-Plagwitz. Fresh pasta made every afternoon, a short menu that changes weekly (this week: tagliatelle with ragù 16 euros, ravioli with ricotta and lemon 15, pappardelle with mushrooms 17, tiramisu 8), about 120 natural wines (by the glass from 6 euros, bottles from 32), 40 seats and a private room for up to 14. Open Tuesday to Saturday from 18:00. Guests should get hungry, see the room, book a table, and ask about the private room.', carry: 'words,list,photos', has: 'photo,pictures:10,names:4,form', page: 'place', trade: 'restaurant' } },
  tracewell: { seed: 'f48a44789bcd3738', inputs: { action: 'link', brief: 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install, works with OpenTelemetry, runs on your own servers. Free for teams; a hosted version from 20 dollars a month. Developers should see a real trace, understand it in a minute, and try it.', carry: 'words,steps', has: 'ui,plans:2', page: 'software', trade: 'devtool' } },
};

// the r23 builders' own section plans (Osteria, Tracewell)
const R23_ROWS = {
  osteria: [
    "#top | beat arrival | what is this and when is it open | this afternoon's pasta, tonight; wine bar and pasta kitchen in Leipzig-Plagwitz; book a table | thread: tonight's pasta named | ground page | family hero | width bleed | shows a plate of pasta with a glass of red wine | stand-in photograph",
    '#afternoon | beat stage | why is the pasta different here | the afternoon in three moments: dough, cut and filled pasta, the plate at 18:00 | thread: the pasta from dough to plate | ground page | family steps | width wide | shows hands in dough, ravioli being filled, the pasta on the plate | stand-in photographs',
    "#menu | beat stage | what can I eat and what does it cost | this week's four dishes with prices | thread: the tagliatelle at 16 euros | ground page | family menu | width content | shows the pasta shapes of this week | client brief, stand-in photographs",
    '#wine | beat stage | what is there to drink | about 120 natural wines, glass from 6, bottles from 32 | thread: the glass beside the plate | ground page | family figure-statement | width content | shows wine glasses on a laid table | stand-in photograph',
    '#room | beat practical | where do I sit and when can I come | 40 seats, Tuesday to Saturday from 18:00, Leipzig-Plagwitz | thread: the table the plate lands on | ground page | family visit-hours | width wide | shows the whole dining room | stand-in photograph',
    '#private | beat stage | can we come as a group | the private room for up to 14 and its enquiry form | thread: the same pasta for fourteen | ground page | family enquiry-form | width content | shows a long laid table | stand-in photograph',
    '#book | beat close | how do I get a table | the booking form, the hours | thread: 18:00, the plate arrives | ground page | family closing-action | width reading | shows nothing | client brief',
  ].join('\n') + '\n',
  tracewell: [
    '#top | beat central-view | what is this and can I see a real trace | the trace of one slow checkout request across five services, a queue and a database, as a waterfall | thread: POST /checkout at 2.84 s, whole | ground page | family hero | width wide | shows the trace waterfall of POST /checkout | client brief',
    '#install | beat first-step | how do I start and does it take my OpenTelemetry data | the one install line and the two exporter settings that point OpenTelemetry at it | thread: POST /checkout arriving as its first spans | ground page | family code-panel | width content | shows the terminal with the install line and the first spans arriving | client brief',
    '#trace | beat next-step | what does the trace tell me in a minute | the same trace read in four steps: the whole request, the services, the database, the 1.9 s gap | thread: POST /checkout read top to bottom | ground page | family wide-product-view | width wide | shows the trace window in four states | client brief',
    '#span | beat result | what was the slow part | the gap opened as one span record: the orders queue, its wait, its consumer and attributes | thread: the one span of POST /checkout that waited 1.9 s | ground page | family split | width content | shows the span detail panel beside its row of the waterfall | client brief',
    '#pricing | beat price | what does it cost and who runs it | two ways to run it: self-hosted free for teams, hosted from 20 dollars a month | thread: none | ground band | family pricing | width content | shows the two plans with their prices | client brief',
    "#close | beat close | how do I try it now | the install line again beside the request's name | thread: POST /checkout, now the reader's own | ground page | family closing-action | width reading | shows nothing | client brief",
  ].join('\n') + '\n',
};
const deck = partsDeck(skill);
const navs = deck.filter((e) => e.part === 'nav');
const EXPRESSIVE = navs.filter((e) => e.look === 'expressive').map((e) => e.id);

let chrome = null, server = null, failed = null;
const browser = async () => {
  if (chrome) return chrome;
  const site = path.join(work, 'site');
  fs.mkdirSync(site, { recursive: true });
  fs.symlinkSync(assets, path.join(site, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
  server = createStaticServer(site, { page: path.join(site, 'index.html') });
  const port = await listenLocal(server, 5591, 5599);
  const b = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const size = (w, h) => S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
  const open = async (file, html) => {
    fs.writeFileSync(path.join(site, file), html);
    await S('Page.navigate', { url: 'http://127.0.0.1:' + port + '/' + file });
    for (let i = 0; i < 100; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await ev('document.fonts ? document.fonts.ready.then(() => 1) : 1');
    await sleep(600);
  };
  chrome = { b, S, ev, size, open, site, port };
  return chrome;
};

try {
  // ---------------------------------------------------------------- item 1: calm navs
  if (want(1)) {
    for (const id of ['nav-colour-bands', 'nav-pills-row']) assert.ok(EXPRESSIVE.includes(id), id + ' is an expressive nav');
    for (const e of navs) if (e.look === 'expressive') assert.deepEqual(e.tempers, ['loud'], e.id + ': an expressive nav is dealt on a loud page only');
    const names = Object.keys(QUIET), tally = {};
    for (let i = 0; i < 30; i++) {
      const k = names[i % names.length], [brief, page, trade, has, action] = QUIET[k];
      const args = ['--brief', brief, '--page', page, '--action', action, '--seed', 'c6c-nav-' + k + '-' + i, ...(trade ? ['--trade', trade] : []), ...(has ? ['--has', has] : [])];
      const { out, p } = plan('nav-' + k + '-' + i, args, { verbose: false });
      assert.equal(p.temper, 'quiet', k + ' ' + i + ': a quiet plan (' + p.temper + ')');
      assert.ok(!EXPRESSIVE.includes(p.nav), k + ' ' + i + ': a quiet page dealt the expressive ' + p.nav);
      assert.match(out, /^ {2}nav {10}\S/m, k + ' ' + i + ': the plan names its nav');
      tally[p.nav] = (tally[p.nav] || 0) + 1;
    }
    ok('item 1: 30 quiet plans, plain navs only: ' + Object.entries(tally).map(([n, c]) => n + ' ' + c).join(', '));
    const r23 = {};
    for (const [name, r] of Object.entries(R23)) {
      const { out, p } = plan('r23-' + name, [...argsOf(r.inputs), '--seed', r.seed]);
      assert.ok(!EXPRESSIVE.includes(p.nav), name + ': the r23 inputs deal ' + p.nav);
      const line = out.split('\n').find((l) => l.startsWith('  nav ')) || '';
      assert.match(line, /six at most and one action/, name + ': the nav line says the calm bar');
      if (/assets\/parts\/nav-/.test(line)) assert.match(line, /run from the starter \(assets\/parts\/nav\.js\), nothing to copy/, name + ': a nav part line says its script comes with the starter');
      r23[name] = p.nav;
    }
    assert.notEqual(r23.nordlicht, 'nav-colour-bands'); assert.notEqual(r23.feld, 'nav-pills-row');
    ok('item 1: the r23 inputs now deal ' + Object.entries(r23).map(([n, v]) => n + ' ' + v).join(', ') + ' (were colour bands, pills, two rows, mega)');

    // every nav part runs from the starter as delivered: its markup and <style data-part> in the starter, nothing else
    const starter = read(path.join(assets, 'starter.html'));
    assert.match(starter, /<script src="assets\/parts\/nav\.js" defer><\/script>/, 'the starter loads the nav parts\' script');
    const files = [...new Set(navs.filter((e) => !e.starter).map((e) => e.file))];
    const { ev, size, open } = await browser();
    const done = [];
    for (const file of files) {
      const id = path.basename(file, '.html'), html = read(path.join(skill, file));
      assert.ok(!/<script data-part>/.test(html), id + ': a part script left to copy');
      assert.match(html, /<script src="\.\.\/parts\/nav\.js"><\/script>/, id + ': the demo loads assets/parts/nav.js');
      const header = (html.match(/<header[^>]*data-part="nav-[\s\S]*?<\/header>/) || [''])[0];
      const style = (html.match(/<style data-part>[\s\S]*?<\/style>/) || [''])[0];
      assert.ok(header && style, id + ': its header and its <style data-part>');
      // the stand-in page around it: the starter with the part in place of its own nav, sections for the links to land on
      const ids = [...new Set([...header.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]))].filter((x) => x !== 'top');
      const page = starter.replace(/<header class="nav" data-part="menu-sheet">[\s\S]*?<\/header>/, header)
        .replace('</head>', style + '\n</head>')
        .replace('<main id="top">', '<main id="top">' + ids.map((x) => `<section class="section" id="${x}" style="min-height:900px"><div class="wrap"><h2>${x}</h2></div></section>`).join(''));
      await size(390, 844);
      await open(id + '.html', page);
      const at390 = await ev(`(async () => {
        const root = document.querySelector('header[data-part="${id}"]'), btn = root && root.querySelector('[data-menu-button]'), panel = root && root.querySelector('[data-menu-panel]');
        const res = { ready: !!root && root.hasAttribute('data-nav-ready'), menu: !!(btn && btn.offsetWidth) };
        if (res.menu) {
          btn.click(); await new Promise(r => setTimeout(r, 400));
          res.opened = btn.getAttribute('aria-expanded') === 'true' && !!panel && panel.hasAttribute('data-open');
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await new Promise(r => setTimeout(r, 400));
          res.closed = btn.getAttribute('aria-expanded') === 'false' && !panel.hasAttribute('data-open');
        }
        return res; })()`);
      assert.ok(at390.ready, id + ': nav.js did not mount the part from the starter');
      if (at390.menu) assert.ok(at390.opened && at390.closed, id + ': the menu at 390 ' + JSON.stringify(at390));
      await size(1440, 900);
      await open(id + '.html', page);
      const scrolled = await ev(`(async () => { scrollTo(0, 1600); await new Promise(r => setTimeout(r, 300)); return document.querySelector('header[data-part="${id}"]').hasAttribute('data-scrolled'); })()`);
      assert.ok(scrolled, id + ': no scroll state at 1440');
      done.push(id + (at390.menu ? ' (menu)' : ''));
    }
    ok('item 1: every nav part runs from the starter: ' + done.join(', '));
  }

  // ---------------------------------------------------------------- item 2: the name stays readable
  if (want(2)) {
    const { ev, size, open, site } = await browser();
    // a lamp drawn as r23 Nordlicht's: an upright, an arm over the word, a foot (transparent around it)
    fs.writeFileSync(path.join(site, 'lamp.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800"><rect x="60" y="60" width="500" height="44" fill="#9aa0a6"/><rect x="60" y="60" width="90" height="700" fill="#b6bbc0"/><rect x="40" y="740" width="280" height="50" fill="#8d9399"/></svg>');
    const page = (script) => `<!doctype html><html lang="en" data-type="product"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/layout/layout.css"><link rel="stylesheet" href="assets/layout/heroes-b.css">
<style>:root{--font-display:Arial,Helvetica,sans-serif;--font-text:Arial,Helvetica,sans-serif}</style></head>
<body><header class="nav"><div class="wrap nav__bar"><a class="nav__logo" href="#top">Nordlicht</a></div></header>
<main id="top"><section class="hero hero--giant-word-behind" aria-labelledby="hero-h" data-hero-scale="display"><div class="wrap"><div class="hero-text hb-giant">
<h1 id="hero-h" class="hb-giant__word" data-hb-fit="560">Nordlicht</h1>
<div class="hb-giant__obj"><img src="lamp.svg" width="600" height="800" alt="The lamp from the side"></div>
<p class="hero__lead hb-giant__lead">A reading lamp machined from one block of aluminium.</p>
<div class="hb-giant__buy"><p class="hb-giant__price">290 €</p><a class="btn btn--primary" href="#next">Order the lamp</a></div></div></div></section>
<section class="section" id="next"><div class="wrap"><h2>One block, one light</h2></div></section></main>
${script ? '<script type="module" src="assets/layout/heroes-b.js"></script>' : ''}</body></html>`;
    // the lamp's upright stood on the d (r23 at 1440), on the r (r23 on a phone)
    const onLetter = (ch) => `(() => { const h1 = document.querySelector('h1'), n = h1.firstChild, i = n.data.indexOf('${ch}');
      const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); const q = rg.getBoundingClientRect();
      const img = document.querySelector('.hb-giant__obj img'), r = img.getBoundingClientRect(), s = Math.min(r.width / 600, r.height / 800);
      img.style.objectPosition = ((q.left + q.right) / 2 - 105 * s - r.left).toFixed(1) + 'px 100%'; return true; })()`;
    const check = fs.readFileSync(path.join(assets, 'layout', 'layout-check.js'), 'utf8');
    const letterWarn = async () => (await ev(check + '\n;window.lyCheck()')).findings.filter((f) => f.rule === 'hero-letter');
    const seen = [];
    for (const [w, h, ch] of [[1440, 900, 'd'], [390, 844, 'r']]) {
      await size(w, h);
      // without the kit's script: the check WARNs the hidden letter
      await open('word-' + w + '.html', page(false));
      await ev(onLetter(ch)); await sleep(200);
      const warned = await letterWarn();
      assert.equal(warned.length, 1, w + ': the lamp over the ' + ch + ' is not WARNed: ' + JSON.stringify(warned));
      assert.equal(warned[0].sev, undefined, 'hero-letter FAILs (a WARN until clean-10b item 4)');
      assert.match(warned[0].detail, new RegExp('of the "' + ch + '" in "Nordlicht" at ' + w + 'px'), w + ': ' + warned[0].detail);
      // with it: the lamp is moved or scaled off every letter's two thirds, and the check is quiet
      await open('word-kit-' + w + '.html', page(true));
      await ev(onLetter(ch)); await ev('dispatchEvent(new Event("resize"))'); await sleep(900);
      const placed = await ev(`({ place: document.querySelector('.hb-giant__obj').dataset.hbPlace, dx: getComputedStyle(document.querySelector('.hb-giant__obj')).getPropertyValue('--hb-obj-dx'), s: getComputedStyle(document.querySelector('.hb-giant__obj')).getPropertyValue('--hb-obj-s'), cover: window.lyRules ? null : null })`);
      assert.ok(['moved', 'scaled'].includes(placed.place), w + ': the kit did not place the lamp: ' + JSON.stringify(placed));
      if (process.env.CLEAN6C_SHOTS) { const { data } = await chrome.S('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(path.join(process.env.CLEAN6C_SHOTS, 'word-' + w + '.jpg'), Buffer.from(data, 'base64')); }
      const after = await letterWarn();
      assert.deepEqual(after, [], w + ': still WARNed after the kit placed it ' + JSON.stringify(placed) + ': ' + JSON.stringify(after));
      const sig = await ev('window.lyRules.heroSig(document.querySelector("main > section"))');
      assert.ok(!(sig.cover > 1 / 3), w + ': the hero signature still reads ' + sig.cover);
      seen.push(w + ': FAIL "' + warned[0].detail.slice(0, 70) + '...", then ' + placed.place + ' (dx ' + String(placed.dx).trim() + ', scale ' + String(placed.s).trim() + ', cover ' + (sig.cover ?? 0) + ')');
    }
    ok('item 2: the third-of-a-letter check and the kit\'s placement; ' + seen.join('; '));
  }

  // ---------------------------------------------------------------- item 3: the kit's contradictions
  if (want(3)) {
    // (a) one heading: the held step sections carry the section's h2 on their first step, h3 lines after it
    for (const f of ['sticky-spine', 'built-in-steps']) {
      const html = read(path.join(assets, 'architecture', f + '.html'));
      const track = (html.match(/<section[^>]*data-ar-track[\s\S]*?<\/section>/) || [''])[0];
      const h2 = track.match(/<h2\b/g) || [], steps = [...track.matchAll(/<article class="ar-step" data-ar-step="(\d)"[^>]*>(<h[23])/g)];
      assert.equal(h2.length, 1, f + ': ' + h2.length + ' h2 in its held section (one heading)');
      assert.ok(steps.length >= 3 && steps.every(([, k, h]) => (k === '0') === (h === '<h2')), f + ': the first step carries the h2, the others an h3: ' + steps.map((s) => s[1] + s[2]).join(' '));
      assert.match(track, /aria-labelledby="[\w-]+-h"/, f + ': the section is labelled by its one heading');
    }
    assert.match(read(path.join(skill, 'references', 'architecture.md')), /every later step an h3 line/, 'architecture.md says the steps carry h3 lines');
    ok('item 3a: sticky-spine and built-in-steps carry one h2 (the first step) and h3 lines, as architecture.md says');

    // (b) one motion idea: beside a held stage or an opening no hero tilt and no demo loop
    const sd = await import('../skills/taste-skill/scripts/scene-deal.mjs');
    for (const heroId of ['collage', 'centred', 'short-rise', 'live-demo', 'split']) for (let i = 0; i < 6; i++) {
      const held = sd.dealBig({ page: 'software', seed: 'c6c-' + heroId + i, heroId, brandOk: true, picture: { id: 'screen window', family: 'screen' }, heroRow: '#top', turnRow: '#trace', architecture: { id: 'sticky-spine', holds: true }, held: true });
      assert.ok(held.inHero && held.still && !/tilted|laid flat/.test(held.how), heroId + ' ' + i + ': a tilt beside the held stage: ' + held.how);
      const free = sd.dealBig({ page: 'software', seed: 'c6c-' + heroId + i, heroId, brandOk: true, picture: { id: 'screen window', family: 'screen' }, heroRow: '#top', architecture: { id: 'long-read', holds: false } });
      assert.ok(!free.still, heroId + ' ' + i + ': still with no held stage');
    }
    const loops = { plans: 0, held: 0 };
    const SOFT = ['Website for Tracewell, an open-source tool that shows where a slow web request spends its time across your services, queues and databases. One line to install. Free for teams; hosted from 20 dollars a month.', 'Website for Tally, a time tracker for freelancers: start a timer, tag the client, and send the invoice. 9 euros a month.', 'Website for Rotaro, shift planning software for small care homes: plan next week\'s rota in ten minutes. From 49 euros a month.'];
    for (let i = 0; i < 12; i++) {
      const { out, p } = plan('loop-' + i, ['--brief', SOFT[i % 3], '--page', 'software', '--action', i % 3 ? 'trial' : 'link', '--has', 'ui,views:3', '--seed', 'c6c-loop-' + i, ...(i % 3 ? [] : ['--trade', 'devtool'])]);
      loops.plans++;
      const heldHere = !!p.moment || !!p.opening;
      if (heldHere) {
        loops.held++;
        assert.equal(p.demo, null, 'loop ' + i + ': a demo loop beside ' + (p.moment ? 'the held stage ' + (p.moment.id || p.moment.kind) : 'the opening ' + p.opening.id));
        assert.ok(!p.parts.some((x) => x.id === 'demo-loop'), 'loop ' + i + ': the demo-loop part beside the held stage');
        assert.ok(!/^ {2}demo {9}loop/m.test(out), 'loop ' + i + ': the demo line loops');
      }
      const bigLine = out.split('\n').find((l) => l.startsWith('  big ')) || '';
      if (heldHere && p.big?.row && p.scenes?.[0] && p.big.row === p.scenes[0].id && ['screen', 'product-turn', 'exploded-assembly'].includes(p.big.id)) {
        assert.ok(!/tilted|laid flat/.test(bigLine), 'loop ' + i + ': a hero tilt beside the held stage: ' + bigLine.slice(0, 300));
        assert.equal(p.big.still, true, 'loop ' + i + ': the hero piece is not marked still');
      }
    }
    assert.ok(loops.held >= 6, 'too few held plans to judge: ' + JSON.stringify(loops));
    {
      const r = R23.tracewell;
      const { out, p } = plan('r23-tracewell-rows', [...argsOf(r.inputs), '--seed', r.seed], { rows: R23_ROWS.tracewell });
      assert.equal(p.demo, null, 'Tracewell r23: a demo loop beside its held stage');
      const bigLine = out.split('\n').find((l) => l.startsWith('  big ')) || '';
      assert.ok(!/tilted|laid flat/.test(bigLine), 'Tracewell r23: a hero tilt: ' + bigLine.slice(0, 300));
      assert.match(bigLine, /stands on its complete result in the hero|stands still in the hero/, 'Tracewell r23: the hero piece still');
      ok('item 3b: no hero tilt or demo loop beside a held stage or an opening (' + loops.held + ' of ' + loops.plans + ' software plans held one; the r23 Tracewell inputs: "' + bigLine.slice(15, 140) + '...")');
    }

    // (c) the pricing kit section on the page's own ground: no card ground, no tag, the kit's weights, no lift
    {
      const html = read(path.join(assets, 'sections', 'sec-pricing-two-editions-colour-field.html'));
      const style = (html.match(/<style data-section>[\s\S]*?<\/style>/) || [''])[0], body = html.slice(html.indexOf('<body'));
      assert.ok(!/class="tag"|Picked by/.test(body), 'pricing: a tag');
      assert.ok(!/font-weight:\s*9\d\d/.test(style) && /font-weight: var\(--display-weight\)/.test(style), 'pricing: the price not at the kit\'s display weight');
      assert.ok(!/ground-inverse|ground-surface|ground-brand/.test(body), 'pricing: the demo section on a ground of its own');
      assert.ok(!/\.ed[^{]*\{[^}]*background/.test(style) && !/--p-bg/.test(style), 'pricing: an edition card with its own ground');
      assert.ok(!/data-hover="lift"/.test(body), 'pricing: a card that lifts');
      const entry = (await import('../skills/taste-skill/scripts/lib/kit-manifest.mjs')).kitManifest(skill).find((m) => m.id === 'sec-pricing-two-editions-colour-field');
      assert.ok(!entry.motion.includes('hover:lift') && /section's own ground, no cards and no tag/.test(entry.summary), 'pricing: the manifest entry still promises cards or a lift');
      ok('item 3c: the pricing kit section stands on the section\'s own ground, no card, no tag, the display weight, no lift');
    }

    // (d) caption-bar: the one-line lead is the strip's, not a mistake; (f) the hero size line says one line and two at most
    {
      const a = JSON.parse(read(path.join(assets, 'layout', 'heroes-a.json'))).heroes.find((h) => h.id === 'caption-bar');
      assert.match(a.job, /the lead under it in one line/);
      assert.ok(!a.mistakes.some((m) => /^a lead or small print/.test(m)) && a.mistakes.some((m) => /a lead of more than one line/.test(m)), 'caption-bar: its mistakes still forbid the lead its job asks for');
      const out = execFileSync(process.execPath, [path.join(assets, 'layout', 'deal.mjs'), '--type', 'service', '--has', 'photo', '--hero', 'caption-bar'], { cwd: work, encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
      assert.match(out, /at most 30 characters: one line at 1440 at this size \(the template sets it on one line\), and two lines at most at every narrower width/, 'the hero size line of a one-line template');
      assert.match(read(path.join(skill, 'references/kit.md')), /the h1 two lines at most at every width \(a one-line hero template keeps it on one line at 1440/, 'references/kit.md house rule 1 says both');
      ok('item 3d, 3f: caption-bar keeps its one-line lead; the hero size line and house rule 1 say one line at 1440 and two at most');
    }

    // (e) one rule for the scale jump: no page-wide word or figure beside "no display moments"; (g) no photo-bleeding kit
    // section on a quiet row; (h) a second line only where the row can show it; (i) no chip in the close
    const { floatsInClose } = await import('../skills/taste-skill/scripts/lib/close-callback.mjs');
    const { kitManifest } = await import('../skills/taste-skill/scripts/lib/kit-manifest.mjs');
    const kits = kitManifest(skill);
    const pi = await import('../skills/taste-skill/scripts/picture-idea.mjs');
    for (const page of ['product', 'service', 'software', 'place', 'tech', 'gaming']) for (let i = 0; i < 8; i++) {
      const s = pi.dealScale({ page, brief: 'Website for Kelvo, 149 euros, 3 sensors in 40 classrooms.', seed: 'c6c-scale-' + page + i, picture: { returns: [] } });
      assert.ok(!['edge-word', 'figure-unit'].includes(s.id) && !/page-wide|page scale|across the width/.test(s.line), page + ' ' + i + ': the scale jump ' + s.id + ': ' + s.line);
    }
    assert.ok(!sd.patternFits('quiet', 'menu-offer', kits.find((m) => m.id === 'sec-menu-offer-folding-cards-over-photo')), 'a menu over a full-bleed photograph fits a quiet row');
    assert.ok(sd.patternFits('quiet', 'menu-offer', kits.find((m) => m.id === 'sec-menu-offer-heading-left-table-right-photo-between')) && sd.patternFits('quiet', 'menu-offer'), 'a quiet menu no longer fits');
    const quietBleeds = [], closes = [];
    const osteria = plan('r23-osteria-rows', [...argsOf(R23.osteria.inputs), '--last-section', 'form', '--seed', R23.osteria.seed], { rows: R23_ROWS.osteria, copy: '## Story\nTurn: #afternoon | change | the afternoon\'s dough becomes tonight\'s plate\n' });
    for (const { out, p } of [osteria, ...Object.keys(QUIET).slice(0, 4).map((k, i) => { const [brief, page, trade, has, action] = QUIET[k]; return plan('c6c-quiet-' + k, ['--brief', brief, '--page', page, '--action', action, '--seed', 'c6c-quiet-' + i, ...(trade ? ['--trade', trade] : []), ...(has ? ['--has', has] : [])]); })]) {
      const role = Object.fromEntries(p.scenes.map((s) => [s.id, s.role]));
      for (const s of p.patterns?.sections || []) if (role[s.row] === 'quiet' && sd.bleedsPhoto(kits.find((m) => m.id === s.id))) quietBleeds.push(s.id + ' on ' + s.row);
      assert.match(out, /No display moments: no word or figure set at page width \(the scale line’s one jump is a statement at the statement size or a picture\)/, 'the type scale line names the one jump');
      assert.ok(!/page-wide word|edge-word/.test(out.split('\n').find((l) => l.startsWith('  scale ')) || ''), 'the scale line deals a page-wide word');
      if (p.big?.callback) { closes.push(p.big.callback.how); assert.ok(!floatsInClose(p.big.callback.how), 'a close back line floats something beside the headline: ' + p.big.callback.how); }
    }
    assert.deepEqual(quietBleeds, [], 'a photo-bleeding kit section on a quiet row');
    const room = osteria.p.big?.second;
    assert.ok(!room || !(room.row === '#room' && /menu fills/.test(room.how)), 'Osteria r23: #room (the dining room and its hours) dealt the menu line: ' + JSON.stringify(room));
    ok('item 3e, 3g, 3h: the scale jump is a statement or a picture (48 deals), no photo-bleeding kit on a quiet row, Osteria\'s #room second: ' + (room ? room.row + ' "' + room.how.slice(0, 60) + '..."' : 'none'));
    {
      const r = R23.tracewell;
      const { out, p } = plan('r23-tracewell-close', [...argsOf(r.inputs), '--seed', r.seed], { rows: R23_ROWS.tracewell });
      const line = out.split('\n').find((l) => l.startsWith('  close back ')) || '';
      assert.ok(line && !floatsInClose(line) && !/small beside the button/.test(line), 'Tracewell r23: the close back line still floats the screen: ' + line);
      assert.ok(!floatsInClose(p.big.callback.how));
    }
    // the gate: close-chip WARNs a chip beside the close's headline and passes the same close without it; every close part
    // and kit close-cta section as delivered passes it
    const { ev, size, open, port } = await browser();
    await size(1440, 900);
    const check = fs.readFileSync(path.join(assets, 'layout', 'layout-check.js'), 'utf8');
    const closePage = (chip) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="assets/system.css"></head><body>
<main><section class="section" id="a"><div class="wrap"><h2>One request, read top to bottom</h2><p>Five services, a queue and a database.</p></div></section>
<section class="section" id="close"><div class="wrap grid"><div class="span-6"><h2>Your slowest request is next</h2><p>Run the install line and read its trace.</p><a class="btn btn--primary" href="#a">Install Tracewell</a></div>
${chip ? '<div class="span-5 start-8" style="align-self:center"><div style="background:#fff;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.3);padding:16px;width:420px"><b>POST /checkout</b> 2.84 s<br>wait in orders 1.92 s</div></div>' : ''}</div></section></main></body></html>`;
    await open('close-chip.html', closePage(true));
    const withChip = (await ev(check + '\n;window.lyCheck()')).findings.filter((f) => f.rule === 'close-chip');
    assert.equal(withChip.length, 1, 'a chip beside the close\'s headline is not WARNed: ' + JSON.stringify(withChip));
    assert.equal(withChip[0].sev, 'WARN');
    await open('close-plain.html', closePage(false));
    assert.deepEqual((await ev(check + '\n;window.lyCheck()')).findings.filter((f) => f.rule === 'close-chip'), [], 'a plain close WARNed');
    const parts = [...new Set(deck.filter((e) => e.part === 'close' && !e.starter).map((e) => e.file))];
    const { S } = chrome;
    for (const f of parts) {
      await S('Page.navigate', { url: 'http://127.0.0.1:' + port + '/assets/' + f.replace(/^assets\//, '') });
      for (let i = 0; i < 60; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
      await sleep(600);
      const w = (await ev(check + '\n;window.lyCheck()')).findings.filter((x) => x.rule === 'close-chip');
      assert.deepEqual(w, [], f + ': the close as delivered floats a box beside its headline');
    }
    ok('item 3i: no chip in the close: the plan\'s close back lines (' + closes.length + ' plans and Tracewell r23) ask for none, close-chip WARNs a 420px card beside the headline and passes the plain close and all ' + parts.length + ' close parts');
  }

  // ---------------------------------------------------------------- item 4: contrast on dark software pages
  if (want(4)) {
    const { color } = await import('../skills/taste-skill/assets/effects/fx.js');
    const k = (a, b) => color.contrast(a, b);
    const palettes = JSON.parse(read(path.join(skill, 'library', 'palettes.json')));
    const list = (Array.isArray(palettes) ? palettes : palettes.palettes).filter((p) => (p.fits || []).some((f) => ['software', 'tech'].includes(f)));
    const rows = [];
    for (const p of list) {
      const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'css', '--page', 'software', '--palette', p.id, '--type', 'chivo', '--radius', 'soft'], { cwd: work, encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
      const t = Object.fromEntries([...out.matchAll(/--p-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
      const at = p.id + ' ' + JSON.stringify(t);
      for (const [g, s, ink, muted] of [['bg', 'surface', 'ink', 'muted'], ['inv-bg', 'inv-surface', 'inv-ink', 'inv-muted']]) {
        if (!t[g] || !t[s]) continue;
        // the body and muted text at AA or better on the ground and on its panel
        for (const ground of [t[g], t[s]]) for (const text of [t[ink], t[muted]]) assert.ok(k(text, ground) >= 4.5, at + ': ' + text + ' on ' + ground + ' at ' + k(text, ground).toFixed(2));
        // a panel on a dark ground a clear step off it
        if (color.isDark(t[g]) && color.chroma(t[g]) < 0.08) { assert.ok(k(t[s], t[g]) >= 1.3, at + ': the panel ' + t[s] + ' on ' + t[g] + ' at ' + k(t[s], t[g]).toFixed(2) + ' (1.3 at least)'); rows.push(p.id + (g === 'bg' ? '' : ' inv') + ' ' + k(t[s], t[g]).toFixed(2)); }
      }
      if (p.id === 'cool-white-slate') assert.ok(k(t['inv-surface'], t['inv-bg']) >= 1.3 && t['inv-bg'] === '#262f33', 'Tracewell\'s slate: ' + at);
    }
    // the scene layer's practical panel on a dark ground: a clear step, its own hue (a grey kept grey, not pinkish)
    const { ev, size, open } = await browser();
    await size(1440, 900);
    const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/scene/scene.css"></head><body><main>
${['#262f33', '#0a0a0a', '#18191b', '#f3efe6'].map((g, i) => `<section data-scene="practical" data-tone="${i < 3 ? 'dark' : 'light'}" style="--sc-g:${g}" id="s${i}"><div class="wrap"><div class="panel" style="background:var(--surface);height:80px"></div></div></section>`).join('')}</main></body></html>`;
    await open('panels.html', page);
    const got = await ev(`[...document.querySelectorAll('section')].map(s => { const c = document.createElement('canvas').getContext('2d'); const px = (v) => { c.fillStyle = '#000'; c.fillRect(0,0,1,1); c.fillStyle = v; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)]; };
      return { bg: px(getComputedStyle(s).backgroundColor), panel: px(getComputedStyle(s.querySelector('.panel')).backgroundColor) }; })`);
    const hex = (a) => '#' + a.map((x) => x.toString(16).padStart(2, '0')).join('');
    got.forEach((g, i) => {
      const bg = hex(g.bg), panel = hex(g.panel), step = k(bg, panel);
      if (i < 3) assert.ok(step >= 1.3, 'the dark practical panel ' + panel + ' on ' + bg + ' at ' + step.toFixed(2));
      else assert.ok(step >= 1.05, 'the light practical panel ' + panel + ' on ' + bg + ' at ' + step.toFixed(2));
      // a grey keeps its own hue: blue-grey slate stays blue (b >= r), a cream stays warm (r >= b)
      if (i === 0) assert.ok(g.panel[2] >= g.panel[0], 'the slate panel turned warm: ' + panel);
      if (i === 3) assert.ok(g.panel[0] >= g.panel[2], 'the cream panel lost its warmth: ' + panel);
      rows.push('scene ' + bg + ' -> ' + panel + ' ' + step.toFixed(2));
    });
    ok('item 4: dark panels a clear step off their ground, text AA on both (' + list.length + ' software and tech palettes): ' + rows.join(', '));
  }

  // ---------------------------------------------------------------- phone: an option set shown as pictures
  if (want('phone')) {
    const { ppPhoneLib } = await import('../skills/taste-skill/scripts/picture-phone-checks.mjs');
    const { ev, size, open, site } = await browser();
    await size(390, 844);
    // a grey stand-in picture, 960x1200 like r23 Nordlicht's finishes
    fs.writeFileSync(path.join(site, 'finish.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1200" viewBox="0 0 960 1200"><rect width="960" height="1200" fill="#cfd6d4"/><rect x="380" y="200" width="80" height="800" fill="#8a9096"/></svg>');
    const card = (n, i) => `<div class="opt"><figure style="margin:0"><img src="finish.svg" width="960" height="1200" alt="The lamp in ${n}" style="display:block;width:100%;height:auto"></figure><label><input type="radio" name="finish" value="${n}" data-choice="finish"${i ? '' : ' checked'}> ${n}</label></div>`;
    const set = (css) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="assets/system.css"><style>${css}</style></head><body>
<main><section class="section" id="finishes"><div class="wrap"><h2>Raw, black or brass</h2><fieldset class="row" style="border:0;padding:0;margin:0;min-width:0">${['Raw', 'Black', 'Brass'].map(card).join('')}</fieldset></div></section></main></body></html>`;
    const cases = [
      ['stacked', '.row{display:grid;grid-template-columns:1fr;gap:24px}', 1],
      ['side by side', '.row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}', 0],
      ['a swipe row', '.row{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory}.opt{flex:0 0 72%;scroll-snap-align:start}', 0],
    ];
    const seen = [];
    for (const [name, css, want] of cases) {
      await open('options-' + name.replace(/\s/g, '-') + '.html', set(css));
      const got = await ev('(' + ppPhoneLib.toString() + ')(), window.__pq.optionStack()');
      assert.equal(got.length, want, name + ': ' + JSON.stringify(got));
      if (got.length) assert.ok(got[0].n === 3 && got[0].per < 2, name + ': ' + JSON.stringify(got[0]));
      seen.push(name + (got.length ? ' WARNs (' + got[0].n + ' options, ' + got[0].w + 'x' + got[0].h + 'px each, ' + got[0].per + ' a screen)' : ' passes'));
    }
    assert.match(read(path.join(skill, 'references', 'compose.md')), /A choice of three or four shown as pictures/, 'compose.md says the option rule');
    ok('phone: option-stack at 390: ' + seen.join('; '));
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
  try { fs.rmSync(work, { recursive: true, force: true }); } catch {}
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean6-c: all passed');

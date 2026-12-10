#!/usr/bin/env node
// clean6-c (clean-6 Part C, 10 Dec): calm parts, from round 23's two blind critics and the builders' notes.
//   item 1  calm navs: 30 quiet plans (and the four r23 pages' own inputs and seeds) deal only plain navs (no colour
//           bands, pills, dock or display words: tempers ["loud"], look "expressive"); every nav part's behaviour runs
//           from the starter as delivered (assets/parts/nav.js, no <script data-part> left to copy): its menu opens and
//           closes at 390, its scroll state turns on at 1440
//   item 2  the name stays readable: a lamp (an upright, an arm, a foot) put over the d at 1440 and the r at 390 of a
//           giant-word-behind "Nordlicht": without heroes-b.js the layout check WARNs hero-letter with the letter and its
//           share; with it the kit moves or scales the lamp until no letter is more than a third hidden, and the check
//           is quiet (CLEAN6C_SHOTS=<dir> keeps the two placed screens)
//   TASTE_SKILL_TMP=<dir> node tests/clean6-c.mjs [--only 1,2]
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
const plan = (name, args, { verbose = true, rows = null } = {}) => {
  const dir = path.join(work, name), dot = path.join(dir, '.taste-skill');
  fs.mkdirSync(dot, { recursive: true });
  const a = [...args];
  if (rows) { fs.writeFileSync(path.join(dot, 'sections.txt'), rows); a.push('--section-plan', '.taste-skill/sections.txt'); }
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
      assert.equal(warned[0].sev, 'WARN');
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
      seen.push(w + ': WARN "' + warned[0].detail.slice(0, 70) + '...", then ' + placed.place + ' (dx ' + String(placed.dx).trim() + ', scale ' + String(placed.s).trim() + ', cover ' + (sig.cover ?? 0) + ')');
    }
    ok('item 2: the third-of-a-letter check and the kit\'s placement; ' + seen.join('; '));
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
  try { fs.rmSync(work, { recursive: true, force: true }); } catch {}
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean6-c: all passed');

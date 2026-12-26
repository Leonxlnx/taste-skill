#!/usr/bin/env node
/*
  taste-skill layout sig - measures each hero's composition on its demo at 1440x900 (layout-check.js lyRules.heroSig)
  and writes it into heroes.json (or the fragment beside it the hero comes from, heroes-<group>.json) as the hero's "sig", and as "sigForms" for a hero with forms: the place hero's five
  data-form values, a split, collage or triptych with data-headline="across", the word hero centred. The gate's
  hero-match measures the built page's hero the same way and FAILs a composition that differs from the dealt hero's.

    node <skill>/assets/layout/sig.mjs [--profile <chrome dir>] [--check] [--only <id,id>]

  --check measures and compares without writing: exit 1 when a stored sig differs from its demo (a demo changed and
  sig.mjs was not run again). Run it after adding a hero-<id>.html with its heroes.json entry, so the deal and the gate
  know it at once. One headless Chrome (WebGL on the CPU), closed by its own handle. Node 18+, no packages.
*/
import '../../scripts/lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import { callPage } from '../../scripts/lib/page-call.mjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { startChrome, findBrowser, CPU_GL } from '../../scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../../scripts/lib/serve.mjs';
import { writeFile } from '../../scripts/lib/files.mjs';
import { SIG_KEYS, sigForms, loadHeroes } from '../../scripts/lib/hero-sig.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
// heroes.json and every fragment beside it (heroes-<group>.json): each hero's signature goes back into its own file
const { files, heroes: all } = loadHeroes(here);
const touched = new Set();
const only = typeof opt('only') === 'string' ? String(opt('only')).split(',') : null;
const check = !!opt('check');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const chrome = findBrowser();
if (!chrome) { console.error('sig: no Chrome found (set CHROME_PATH)'); process.exit(2); }
const src = fs.readFileSync(path.join(here, 'layout-check.js'), 'utf8');
const base = typeof opt('profile') === 'string' ? path.resolve(opt('profile')) : process.env.TASTE_SKILL_CHROME_PROFILE ? path.resolve(process.env.TASTE_SKILL_CHROME_PROFILE)
  : path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'chrome');

// the kit's assets folder: the demos load ../system.css and the other kit files from it, whatever folder this runs in
const root = path.resolve(here, '..');
const server = createStaticServer(root, { page: path.join(here, 'hero-split.html') });
const port = await listenLocal(server, 5780, 5789).catch(() => 0);
if (!port) { console.error('sig: no free port in 5780-5789'); process.exit(2); }
const urlOf = demo => `http://127.0.0.1:${port}/${path.relative(root, path.join(here, demo)).split(path.sep).map(encodeURIComponent).join('/')}`;

const browser = startChrome({ exe: chrome, base, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
const guard = setTimeout(() => { console.error('sig: timed out'); browser.kill(); process.exit(2); }, 300000);
let changed = 0, differs = 0;
try {
  await browser.ready;
  const subs = [];
  browser.on(m => subs.forEach(f => f(m)));
  const { result: { targetId } } = await browser.send('Target.createTarget', { url: 'about:blank' });
  const { result: { sessionId } } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const S = async (m, p) => { const r = await browser.send(m, p, sessionId); if (r.error) throw new Error(`${m}: ${r.error.message}`); return r.result; };
  const ev = async x => { const r = await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await S('Page.enable'); await S('Runtime.enable');
  // the entrance and the loops at rest: the composition is what stands once the hero has entered
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const measure = async (demo, attrs) => {
    const loaded = new Promise(r => subs.push(m => { if (m.method === 'Page.loadEventFired') r(); }));
    await S('Page.navigate', { url: urlOf(demo) });
    await Promise.race([loaded, sleep(20000)]);
    await ev(`new Promise(r => { const t = performance.now(); (function w() { if (document.documentElement.dataset.ready || performance.now() - t > 5000) r(); else setTimeout(w, 50); })(); })`);
    await ev('document.fonts ? document.fonts.ready.then(() => 1) : 1');
    await callPage(S, attributes => {
      const hero = document.querySelector('main > section');
      for (const [key, value] of Object.entries(attributes)) {
        if (value === null) hero.removeAttribute(key);
        else hero.setAttribute(key, value);
      }
    }, attrs || {});
    await sleep(900);
    const sig = await ev(src + `\n;window.lyRules.heroSig(document.querySelector('main > section'))`);
    return sig && Object.fromEntries(SIG_KEYS.filter(k => k in sig).map(k => [k, sig[k]]));
  };
  for (const h of all) {
    if (only && !only.includes(h.id)) continue;
    const sig = await measure(h.demo, {});
    const forms = {};
    for (const [form, attrs] of Object.entries(sigForms(h))) forms[form] = await measure(h.demo, attrs);
    const same = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null);
    const formsOut = Object.keys(forms).length ? forms : undefined;
    const ok = same(h.sig, sig) && same(h.sigForms, formsOut);
    const show = s => s ? `text ${s.text}, align ${s.align}, media ${s.media}${s.bleed ? ' (edge to edge)' : ''}, h1 ${s.h1}, ${s.height}` : 'none';
    console.log(`${h.id.padEnd(10)} ${show(sig)}${ok ? '' : check ? '   DIFFERS from heroes.json' : '   written'}`);
    for (const [f, s] of Object.entries(forms)) console.log(`${''.padEnd(10)}   ${f}: ${show(s)}`);
    if (!ok) { if (check) differs++; else { h.sig = sig; if (formsOut) h.sigForms = formsOut; else delete h.sigForms; changed++; touched.add(h.file); } }
  }
} catch (e) {
  console.error('sig: ' + e.message);
  process.exitCode = 2;
} finally {
  clearTimeout(guard);
  await browser.close();
  server.close();
}
if (!check && changed && process.exitCode !== 2) {
  // a new file beside it, renamed over it (lib/files.mjs); key order kept, sig and sigForms after the hero's numbers
  for (const f of files) if (touched.has(f.file)) writeFile(path.join(here, f.file), JSON.stringify(f.data, null, 1) + '\n');
  console.log(`sig: ${changed} hero${changed > 1 ? 'es' : ''} written to ${[...touched].join(', ')}`);
}
if (check && differs) { console.error(`sig: ${differs} hero${differs > 1 ? 'es differ' : ' differs'} from heroes.json: run node <skill>/assets/layout/sig.mjs`); process.exitCode = 1; }

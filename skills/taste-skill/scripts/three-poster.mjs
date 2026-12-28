#!/usr/bin/env node
/*
  taste-skill three-poster.mjs - the still picture of a page's Three.js piece, for its poster (the picture a visitor
  sees before the piece starts, under prefers-reduced-motion and when WebGL fails).

    node <skill>/scripts/three-poster.mjs <page.html> --out <poster.png|.jpg|.webp> [--w 1440] [--h 900] [--dpr 1.5]
      [--at 0.32] [--quality 0.82] [--port 5760] [--root <dir>] [--profile <own chrome dir>]
      [--beats 0,0.2,0.38,0.55] [--portrait 390x844] [--opts '{"shift":0}'] [--portrait-opts '{"fill":0.7}']

  Stills for a pinned piece's stack (what touch, reduced motion and no script see instead of the pinned stage):
  --beats writes one still per progress, <out>-1, <out>-2 ... in the order given (one per caption);
  --portrait WxH writes the same set once more at a phone's size, <out>-portrait-1 ...; --w and --h are the size of
  the wide set (a pinned host fills the screen, so the screen's size is the still's size); --opts lays options over
  the host's data-three-opts for another framing (any option of the piece), --portrait-opts only for the phone set.

  The page is served over http on 127.0.0.1 (ports 5760-5769, or --port and the 9 after it; module scripts do not run
  from file://) and opened in ONE headless Chrome on the CPU (--headless=new --disable-gpu --use-angle=swiftshader
  --enable-unsafe-swiftshader) at --w x --h with ?three=still, so assets/three/kit.js draws each piece once at its
  posterAt progress (or --at) and starts no loop. The picture is read straight from the piece's canvas at the
  host's size times --dpr (default 1.5, the kit's pixel ratio cap, so the poster is as sharp as the live piece): no HTML over it, no page around it. A page with several pieces
  writes <out>-1, <out>-2 and so on. The format follows the extension (webp keeps a poster small: 30-90 KB).
  Chrome is closed by its own PID; its profile (--profile, default $TASTE_SKILL_TMP/chrome or the OS temp folder) is
  removed after the run. Exit 1 when a piece fell back (no WebGL, an error) or the page logged an error.
*/
import './lib/help.mjs';
import { callPage } from './lib/page-call.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { startChrome, CPU_GL } from './lib/browser.mjs';
import { createStaticServer, listenLocal, pageRoot } from './lib/serve.mjs';
import { writeFile } from './lib/files.mjs';

const args = process.argv.slice(2);
const pos = [];
const o = { w: 1440, h: 900, dpr: 1.5, at: null, quality: 0.82, port: 5760, root: null, profile: null, out: null, beats: null, portrait: null, opts: null, 'portrait-opts': null };
const die = (m, code = 1) => { console.error('three-poster: ' + m); process.exit(code); };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a.startsWith('--')) {
    const k = a.slice(2), v = args[++i];
    if (!(k in o)) die('unknown option ' + a);
    if (v == null) die(a + ' needs a value');
    o[k] = ['w', 'h', 'dpr', 'port', 'at', 'quality'].includes(k) ? Number(v) : v;
  } else pos.push(a);
}
if (!pos.length || !o.out) die('usage: three-poster.mjs <page.html> --out <poster.png|.jpg|.webp>');
const file = path.resolve(pos[0]);
if (!fs.existsSync(file)) die('no such file: ' + file);
const ext = path.extname(o.out).toLowerCase();
const type = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }[ext];
if (!type) die('--out must end in .png, .jpg or .webp');
const json = (k) => { if (!o[k]) return null; try { return JSON.parse(o[k]); } catch { die('--' + k + ' is not JSON'); } };
const beats = o.beats ? String(o.beats).split(',').map(Number) : null;
if (beats && beats.some((b) => !(b >= 0 && b <= 1))) die('--beats takes numbers from 0 to 1, comma separated');
const sets = [{ w: o.w, h: o.h, tag: '', opts: json('opts') }];
if (o.portrait) {
  const m = /^(\d+)x(\d+)$/.exec(o.portrait);
  if (!m) die('--portrait takes WxH, for example 390x844');
  sets.push({ w: +m[1], h: +m[2], tag: '-portrait', opts: { ...(json('opts') || {}), ...(json('portrait-opts') || {}) } });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const root = o.root ? path.resolve(o.root) : pageRoot(file);
const server = createStaticServer(root, { page: file });
const port = await listenLocal(server, o.port, o.port + 9).catch((e) => die(e.message));
const url = `http://127.0.0.1:${port}/${path.relative(root, file).split(path.sep).map(encodeURIComponent).join('/')}?three=still`;

let chrome;
try { chrome = startChrome({ base: o.profile || undefined, args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, `--window-size=${o.w},${o.h}`] }); }
catch (e) { server.close(); die(e.message); }
const guard = setTimeout(() => { console.error('three-poster: timed out'); chrome.kill(); process.exit(2); }, 180000);
let code = 0;
try {
  await chrome.ready;
  const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => chrome.call(m, p, sessionId, 60000);
  const ev = async (x) => (await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result.value;
  const errors = [];
  chrome.on((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((x) => x.value ?? x.description).join(' '));
  });
  await S('Page.enable'); await S('Runtime.enable');
  let injected = null;
  for (const set of sets) {
  await S('Emulation.setDeviceMetricsOverride', { width: set.w, height: set.h, deviceScaleFactor: o.dpr, mobile: set.w < 600 });
  if (injected) await S('Page.removeScriptToEvaluateOnNewDocument', { identifier: injected });
  injected = (await S('Page.addScriptToEvaluateOnNewDocument', { source: `window.TASTE_THREE = Object.assign(window.TASTE_THREE || {}, { still: true, opts: ${JSON.stringify(set.opts && Object.keys(set.opts).length ? set.opts : null)} });` })).identifier;
  await S('Page.navigate', { url: 'about:blank' });
  await S('Page.navigate', { url });
  // every host scrolled into view in turn, so each lazy piece starts; then wait for still or fallback
  const n = await ev(`new Promise(async (r) => {
    const t = performance.now();
    while (!document.querySelector('[data-three]') && performance.now() - t < 8000) await new Promise((q) => setTimeout(q, 50));
    await (document.fonts ? document.fonts.ready : 0);
    const hosts = [...document.querySelectorAll('[data-three]')];
    for (const h of hosts) {
      h.scrollIntoView({ block: 'center' });
      const t1 = performance.now();
      while (!['still', 'fallback'].includes(h.dataset.threeState) && performance.now() - t1 < 60000) await new Promise((q) => setTimeout(q, 100));
    }
    r(hosts.length);
  })`);
  if (!n) throw new Error('no [data-three] piece on the page');
  for (let i = 0; i < n; i++) for (const [bi, at] of (beats || [o.at]).entries()) {
    const res = await callPage(S, (index, format, quality, progress) => {
      const h = document.querySelectorAll('[data-three]')[index];
      if (!h.__three) return { state: h.dataset.threeState, error: (window.__threeKit || []).find(r => r.el === h)?.error || null };
      const url = h.__three.snapshot(format, quality, progress ?? undefined);
      return { state: h.dataset.threeState, url, w: h.clientWidth, h: h.clientHeight };
    }, i, type, o.quality, at ?? null);
    const out = o.out.replace(/(\.[a-z]+)$/i, `${set.tag}${n > 1 ? '-p' + (i + 1) : ''}${beats ? '-' + (bi + 1) : ''}$1`).replace(/-p(\d+)(\.[a-z]+)$/i, '-$1$2');
    if (!res.url) { console.error(`three-poster: piece ${i + 1} has no canvas (${res.state}${res.error ? ': ' + res.error : ''})`); code = 1; continue; }
    const buf = Buffer.from(res.url.split(',')[1], 'base64');
    writeFile(path.resolve(out), buf);
    console.log(`${out}  ${res.w}x${res.h} css px${at == null ? '' : ', at ' + at}, ${Math.round(buf.length / 1024)} KB`);
  }
  }
  await sleep(100);
  if (errors.length) { console.error('three-poster: the page logged errors:\n  ' + errors.slice(0, 8).join('\n  ')); code = 1; }
} catch (e) { console.error('three-poster: ' + e.message); code = 1; }
finally { clearTimeout(guard); await chrome.close(); server.close(); }
process.exit(code);

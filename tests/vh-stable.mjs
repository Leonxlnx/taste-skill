#!/usr/bin/env node
// The first screen holds still while a phone's toolbar hides (#245). Chrome and Brave on iOS resize the page itself
// when their bottom toolbar hides or comes back on scroll, so vh, svh, lvh and dvh all change mid-scroll there, and a
// height media query switches. The starter's head script writes the screen height once (--vh100, the vh-* classes)
// and holds it on a touch screen after the first scroll. This opens the starter at 430x718 with touch on, measures
// the hero, its h1 and buttons and the header, scrolls 200px, grows the viewport to 430x818 (the toolbar hiding),
// scrolls back and measures again: nothing may move by more than 1px. Then it turns the phone (a width change reads
// the height again), and a desktop window without touch still follows a resize. One headless Chrome, about 20 s.
//   node tests/vh-stable.mjs        (TASTE_SKILL_CHROME_PROFILE sets the Chrome profile folder, CHROME_PATH the browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'skills', 'taste-skill', 'assets');

// the CSS rule, read without a browser: in system.css and layout.css every svh term is the fallback of --vh100, and
// every height query applies only without the head script and has a vh-N class twin the starter's script sets
{
  const starterHead = fs.readFileSync(path.join(ASSETS, 'starter.html'), 'utf8');
  const sets = (starterHead.match(/for\(const n of \[([\d,]+)\]\)d\.classList\.toggle\('vh-'\+n/) || [, ''])[1].split(',').filter(Boolean);
  assert(/d\.style\.setProperty\('--vh100'/.test(starterHead) && /classList\.add\('vh-js'\)/.test(starterHead), 'starter.html: the head script that sets --vh100 and vh-js is missing');
  for (const rel of ['system.css', 'layout/layout.css']) {
    const css = fs.readFileSync(path.join(ASSETS, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const bare = css.replace(/var\(--vh100, 100svh\)/g, '').match(/[\d.]+(svh|lvh|dvh)\b/g);
    assert(!bare, `${rel}: ${bare && bare.join(', ')} change while an iOS toolbar hides; write calc(var(--vh100, 100svh) * f)`);
    for (const m of css.matchAll(/@media ([^{]*)\(max-height: (\d+)px\) \{([^@]*?)\n\}/g)) {
      const sels = [...m[3].matchAll(/^\s*([^{\n]+?)\s*\{/gm)].map((x) => x[1]);
      assert(sels.length && sels.every((s) => s.split(/,(?![^(]*\))/).every((p) => /^\s*(:where\(:root:not\(\.vh-js\)\)|:root:where\(:not\(\.vh-js\)\))/.test(p))), `${rel}: @media ${m[1]}(max-height: ${m[2]}px) has a rule not scoped to :root:not(.vh-js)`);
      assert(css.includes(`.vh-${m[2]})`), `${rel}: (max-height: ${m[2]}px) has no html.vh-${m[2]} twin`);
      assert(sets.includes(m[2]), `${rel}: (max-height: ${m[2]}px) needs the starter's head script to set vh-${m[2]} (it sets ${sets.join(', ')})`);
    }
  }
  console.log('ok - system.css and layout.css read --vh100 and the vh-N classes, never a bare svh or an unscoped height query');
}
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'vh-stable-'));
const PROFILE = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && fs.existsSync(p));
assert(chrome, 'Chrome is required (set CHROME_PATH)');

// the starter as a builder's index.html, its assets/ served from the kit (nothing is written into the kit)
const page = fs.readFileSync(path.join(ASSETS, 'starter.html'), 'utf8');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (url === '/' || url === '/index.html') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(page); }
  const file = path.resolve(ASSETS, '.' + url.replace(/^\/assets(?=\/)/, ''));
  if (!url.startsWith('/assets/') || !file.startsWith(ASSETS + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const URL_ = `http://127.0.0.1:${server.address().port}/index.html`;

const child = spawn(chrome, ['--headless=new', '--user-data-dir=' + PROFILE, '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-background-networking', 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
const pending = new Map();
let seq = 0, rest = '', sessionId;
child.stdio[4].setEncoding('utf8');
child.stdio[4].on('data', (chunk) => {
  const parts = (rest + chunk).split('\0'); rest = parts.pop();
  for (const raw of parts) { const m = JSON.parse(raw); if (m.id) pending.get(m.id)?.(m); }
});
const send = (method, params = {}, session = sessionId) => new Promise((resolve, reject) => {
  const id = ++seq, timer = setTimeout(() => { pending.delete(id); reject(Error(method + ' timed out')); }, 45000);
  pending.set(id, (m) => { clearTimeout(timer); pending.delete(id); m.error ? reject(Error(m.error.message)) : resolve(m.result); });
  child.stdio[3].write(JSON.stringify({ id, method, params, sessionId: session }) + '\0');
});
const evaluate = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); assert(!r.exceptionDetails, r.exceptionDetails?.exception?.description); return r.result.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stop = () => {
  if (child.exitCode !== null || !child.pid) return;
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 15000 });
  else child.kill('SIGKILL');
};
const guard = setTimeout(stop, 4 * 60 * 1000);

// the first screen: the hero's box, the h1's size and box, the hero's buttons and picture, the header
const MEASURE = `(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [b.left, b.top + scrollY, b.width, b.height].map((v) => Math.round(v * 10) / 10); };
  const hero = document.querySelector('main > .hero'), h1 = hero && hero.querySelector('h1');
  return {
    hero: r(hero), h1: r(h1), h1Size: h1 ? parseFloat(getComputedStyle(h1).fontSize) : null,
    buttons: [...(hero ? hero.querySelectorAll('.btn, .btn-row > a, .btn-row > button') : [])].map(r),
    visual: r(hero && hero.querySelector('.hero-visual, .hero__media, .hero__bg')), header: r(document.querySelector('header.nav')),
    vh100: getComputedStyle(document.documentElement).getPropertyValue('--vh100').trim(), cls: document.documentElement.className,
  };
})()`;
const metrics = (width, height, touch) => Promise.all([
  send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: touch }),
  send('Emulation.setTouchEmulationEnabled', { enabled: touch }),
]);
const settle = () => evaluate('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150))))');
async function open(width, height, touch) {
  await metrics(width, height, touch);
  await send('Page.navigate', { url: URL_ });
  for (let i = 0; i < 100 && (await evaluate('document.readyState').catch(() => '')) !== 'complete'; i++) await sleep(100);
  await evaluate('document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]) : 1');
  await sleep(900); // the entrance guard and the module scripts
  await settle();
}
// every number of two measures within 1px
function moved(a, b, at = '') {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) > 1 ? [`${at}: ${a} -> ${b}`] : [];
  if (Array.isArray(a) && Array.isArray(b)) return a.length !== b.length ? [`${at}: ${a.length} -> ${b.length} items`] : a.flatMap((x, i) => moved(x, b[i], `${at}[${i}]`));
  if (a && b && typeof a === 'object') return Object.keys(a).filter((k) => !['vh100', 'cls'].includes(k)).flatMap((k) => moved(a[k], b[k], at ? at + '.' + k : k));
  return a === b ? [] : [`${at}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`];
}

let failed = 0;
const check = (ok, msg, extra) => { if (ok) console.log('ok - ' + msg); else { failed++; console.error('not ok - ' + msg + (extra ? '\n    ' + extra : '')); } };
try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' }, undefined);
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }, undefined));
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setScrollbarsHidden', { hidden: true });

  // 1. a phone: the toolbar hides after a scroll and the page grows 100px; the first screen holds
  await open(430, 718, true);
  const a = await evaluate(MEASURE);
  check(a.hero && a.h1 && a.buttons.length, `the starter's first screen is measured (hero ${a.hero}, h1 ${a.h1Size}px, ${a.buttons.length} buttons)`);
  await evaluate('scrollTo(0, 200)'); await settle();
  await metrics(430, 818, true); await settle();
  await evaluate('scrollTo(0, 0)'); await settle();
  const b = await evaluate(MEASURE);
  const diff = moved(a, b);
  check(!diff.length, 'phone 430x718 -> 818 after a scroll: the hero, h1, buttons, picture and header hold still', diff.slice(0, 8).join('\n    '));
  check(/\bvh-720\b/.test(b.cls) && /\bvh-js\b/.test(b.cls), `  and the short-phone layout stays on (held at ${b.vh100 || 'no --vh100'})`, b.cls);

  // 2. the phone turned: a width change reads the height again
  await metrics(818, 430, true); await settle();
  const c = await evaluate(MEASURE);
  check(c.vh100 === '430px' && /\bvh-720\b/.test(c.cls), `a width change reads the height again (--vh100 ${c.vh100})`, c.cls);

  // 3. a desktop window without touch follows every resize
  await open(1440, 900, false);
  const d = await evaluate(MEASURE);
  await evaluate('scrollTo(0, 200)'); await settle();
  await metrics(1440, 700, false); await settle();
  await evaluate('scrollTo(0, 0)'); await settle();
  const e = await evaluate(MEASURE);
  check(d.hero && e.hero && Math.abs(d.hero[3] - 900) <= 1 && Math.abs(e.hero[3] - 700) <= 1, `a desktop window follows a resize (hero ${d.hero && d.hero[3]} -> ${e.hero && e.hero[3]}px tall)`);
} finally {
  clearTimeout(guard);
  await send('Browser.close', {}, undefined).catch(() => {});
  await Promise.race([new Promise((r) => child.once('exit', r)), sleep(5000)]);
  stop();
  server.close();
  fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 3 });
}
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1); }
console.log('the first screen holds while a phone toolbar hides');

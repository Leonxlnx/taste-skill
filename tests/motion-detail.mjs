// Run with Node 22 or newer. CHROME_PATH may point to a Chromium installation.
// The small motion of a page (references/motion.md, Small details): the scroll details (drift, settle, draw), the hover
// details (m-roll, m-fill, m-nudge, m-rows), the marquee speed, the hero entrance kept small and under a second, and
// motion-lint's detail rules. The browser half films assets/motion/detail.html served over http.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { startChrome, findBrowser, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const SKILL = fileURLToPath(new URL('../skills/taste-skill/', import.meta.url));
const css = readFileSync(join(SKILL, 'assets/motion/motion.css'), 'utf8');
const js = readFileSync(join(SKILL, 'assets/motion/motion.js'), 'utf8');
const LINT = join(SKILL, 'scripts/motion-lint.mjs');

// ---------------------------------------------------------------- the kit's text
assert.match(css, /\[data-scroll="drift"\], \[data-scroll="settle"\], \[data-scroll="draw"\]\) \{\s*animation: m-p linear both; animation-timeline: view\(\);/, 'drift, settle and draw ride the one view-timeline runtime');
assert.match(css, /html\.m-live \[data-scroll="drift"\] > :is\(img, video, picture\) \{ scale: 1\.06; translate: 0 calc\(\(\.5 - var\(--m-p\)\) \* 5%\)/, 'drift: 5% of the picture inside a 1.06 scale');
assert.match(css, /html\.m-live \[data-scroll="settle"\] \{ translate: 0 calc\(\(1 - var\(--m-p\)\) \* 32px\)/, 'settle: the last 32px, no fade');
assert.ok(!/\[data-scroll="settle"\][^}]*opacity/.test(css), 'settle never fades a heading in with the scroll');
assert.match(css, /--m-close: 120ms;/, 'menus close faster than they open');
assert.match(js, /slideFrames\(media, 40\)/, 'a product window rises 40px, inside the measured 10 to 50px');
assert.ok(!/settleFrames\([^)]*, 1\.0[789]\)/.test(js), 'the hero picture settles from 1.05 or 1.06');
assert.match(js, /delay: Math\.min\(start \+ i \* 60, 300\)/, 'the last hero block starts by 300ms');

// ---------------------------------------------------------------- motion-lint
const tmp = mkdtempSync(join(process.env.TASTE_SKILL_TMP || tmpdir(), 'motion-detail-'));
const lint = (html, name = 'page.html') => {
  const f = join(tmp, name);
  writeFileSync(f, `<!doctype html><html><head><style>@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style></head><body>${html}</body></html>`);
  const r = spawnSync(process.execPath, [LINT, f, '--json'], { encoding: 'utf8' });
  return JSON.parse(r.stdout).files[0].findings.map((x) => x.id);
};
const kit = spawnSync(process.execPath, [LINT, join(SKILL, 'assets/motion/motion.css'), join(SKILL, 'assets/motion/motion.js'), '--json'], { encoding: 'utf8' });
for (const f of JSON.parse(kit.stdout).files) assert.deepEqual(f.findings.map((x) => x.id), [], 'the kit lints clean: ' + f.file);
assert.ok(lint('<style>.reveal{opacity:0;transform:translateY(80px);transition:opacity .6s ease-out,transform .6s ease-out}.reveal.is-visible{opacity:1;transform:none}</style><p class="reveal">x</p>').includes('motion-entrance-far'), 'an entrance from 80px is told');
assert.ok(!lint('<style>.reveal{opacity:0;transform:translateY(24px);transition:opacity .6s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1)}.reveal.is-visible{opacity:1;transform:none}</style><p class="reveal">x</p>').includes('motion-entrance-far'), 'a 24px entrance passes');
assert.ok(lint('<style>.fade-in{opacity:0;transition:opacity .8s linear}.fade-in.in-view{opacity:1}</style><p class="fade-in">x</p>').includes('motion-entrance-curve'), 'a linear entrance is told');
assert.ok(lint('<style>.reveal{opacity:0;transition:opacity .8s}.reveal.is-visible{opacity:1}</style><p class="reveal">x</p>').includes('motion-entrance-curve'), 'an entrance on the default ease is told');
assert.ok(lint('<style>h2.reveal{animation:up .6s cubic-bezier(.16,1,.3,1) 900ms both}@keyframes up{from{opacity:0}}</style><h2 class="reveal">x</h2>').includes('motion-late-text'), 'a heading held back 900ms is told');
assert.ok(lint('<style>.stay{background:#eee}.stay:hover{background:#ddd}</style><a class="stay" href="#">x</a>').includes('motion-hover-snap'), 'a hover with no transition is told');
assert.ok(!lint('<style>.stay{background:#eee;transition:background-color .2s ease-out}.stay:hover{background:#ddd}</style><a class="stay" href="#">x</a>').includes('motion-hover-snap'), 'a hover with its transition passes');
const crowd = '<section>' + Array.from({ length: 10 }, (_, i) => `<p data-reveal="up">${i}</p>`).join('') + '</section>';
assert.ok(lint(crowd).includes('motion-crowd'), 'ten parts with their own reveal in one section are told');
assert.ok(!lint('<section><h2 data-reveal="heading">x</h2><div data-reveal="stagger"><p>a</p><p>b</p><p>c</p><p>d</p><p>e</p><p>f</p></div></section>').includes('motion-crowd'), 'one stagger over many parts passes');
const every = Array.from({ length: 6 }, () => '<section><h2 data-reveal="heading">x</h2><p data-reveal="up">a</p><p data-reveal="up">b</p></section>').join('');
assert.ok(lint(every).includes('motion-every-block'), 'a page where every text block reveals on its own is told');

// ---------------------------------------------------------------- the demo, filmed
assert(findBrowser(), 'Set CHROME_PATH to a Chromium executable');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = join(SKILL, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(SKILL) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(p).toLowerCase()] || 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/assets/motion/detail.html`;
const browser = startChrome({ base: process.env.TASTE_SKILL_TMP || tmpdir(), args: [...CPU_GL, '--disable-background-networking', '--hide-scrollbars'] });
try {
  await browser.ready;
  const { targetId } = await browser.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.call('Target.attachToTarget', { targetId, flatten: true });
  const errors = [];
  let loads = 0;
  browser.on((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Page.loadEventFired') loads++;
    if (m.method === 'Runtime.exceptionThrown' || (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')) errors.push(JSON.stringify(m.params).slice(0, 300));
  });
  const send = (method, params = {}) => browser.call(method, params, sessionId, 30000);
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const open = async (reduced) => {
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
    const before = loads;
    await send('Page.navigate', { url: base + '?live' });
    for (let i = 0; i < 200 && loads === before; i++) await sleep(50);
    assert(loads > before, 'the demo loads');
  };

  // motion on
  await open(false);
  await sleep(150);
  const hero = await ev(`Math.max(0, ...document.getAnimations().filter(a => a.id === 'kit-hero-entrance').map(a => { const t = a.effect.getComputedTiming(); return t.delay + t.duration; }))`);
  assert.ok(hero > 0 && hero <= 1000, `the hero entrance is over within a second (${hero}ms)`);
  await sleep(1200);
  assert.ok(await ev(`document.documentElement.classList.contains('m-live')`), 'motion runs');
  const roll = await ev(`(() => { const a = document.querySelector('.m-roll'), i = a.querySelector('.m-roll__in'); return { text: a.textContent.trim(), copy: i && i.dataset.text, after: i && getComputedStyle(i, '::after').content }; })()`);
  assert.equal(roll.text, 'Book a bed', 'the rolled label reads once');
  assert.equal(roll.copy, 'Book a bed', 'the copy under the label');
  assert.match(roll.after, /Book a bed/, 'the copy is drawn under the label');
  // the scroll details: read at two places
  const at = (sel, frac) => ev(`(async () => { const el = document.querySelector('${sel}'); const r = el.getBoundingClientRect(); scrollTo(0, scrollY + r.top - innerHeight * ${frac}); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await new Promise(r => setTimeout(r, 120)); return getComputedStyle(el).getPropertyValue('--m-p'); })()`);
  const driftT = async () => ev(`(() => { const img = document.querySelector('[data-scroll="drift"] img'); return { t: getComputedStyle(img).translate, s: getComputedStyle(img).scale, h: img.offsetHeight }; })()`);
  await at('[data-scroll="drift"]', 0.95); const d1 = await driftT();
  await at('[data-scroll="drift"]', -0.2); const d2 = await driftT();
  const ty = (v) => parseFloat(String(v.t).split(' ')[1] || 0);
  assert.equal(d1.s, '1.06', 'the drifting picture is scaled 1.06');
  assert.notEqual(ty(d1), ty(d2), 'the picture drifts with the scroll');
  assert.ok(Math.abs(ty(d1)) <= d1.h * 0.026 && Math.abs(ty(d2)) <= d1.h * 0.026, `it stays within 2.5% of its height (${ty(d1)}, ${ty(d2)} of ${d1.h})`);
  await at('[data-scroll="settle"]', 0.98);
  const s1 = await ev(`parseFloat(getComputedStyle(document.querySelector('[data-scroll="settle"]')).translate.split(' ')[1] || 0)`);
  await at('[data-scroll="settle"]', 0.3);
  const s2 = await ev(`parseFloat(getComputedStyle(document.querySelector('[data-scroll="settle"]')).translate.split(' ')[1] || 0)`);
  assert.ok(s1 > 10 && s1 <= 32, `the heading starts up to 32px low (${s1})`);
  assert.ok(s2 < 1, `and stands at the middle (${s2})`);
  await at('[data-scroll="draw"]', 1.0);
  const dash = `(() => { const v = getComputedStyle(document.querySelector('[data-scroll="draw"] [pathLength]')).strokeDashoffset; return { v, n: parseFloat((v.match(/-?[0-9.]+/) || ['NaN'])[0]) }; })()`;
  const { v: v1, n: w1 } = await ev(dash);
  await at('[data-scroll="draw"]', 0.1);
  const { v: v2, n: w2 } = await ev(dash);
  assert.ok(w1 > 0.8, `the route is undrawn as it enters (${w1})`);
  assert.ok(w2 < 0.05, `and drawn by the middle (${w2})`);
  // marquee: a band of display type, one screen in about 40s
  const mq = await ev(`(() => { const t = document.querySelector('[data-marquee-track]'); return { d: parseFloat(getComputedStyle(t).getPropertyValue('--m-marquee')), w: t.scrollWidth / 2 }; })()`);
  const speed = mq.w / mq.d;
  assert.ok(speed >= 24 && speed <= 80, `the marquee moves ${speed.toFixed(0)}px a second (24 to 80)`);
  // hovers
  const box = await ev(`(async () => { const a = document.querySelectorAll('.stages a')[1]; a.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 100)); const r = a.getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 }; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y });
  await sleep(450);
  const rows = await ev(`[...document.querySelectorAll('.stages > li')].map(li => +getComputedStyle(li).opacity)`);
  assert.deepEqual(rows.map((o) => Math.round(o * 100) / 100), [0.45, 1, 0.45], 'the row pointed at keeps its ink, the others drop to 45%');
  const nudge = await ev(`getComputedStyle(document.querySelectorAll('.stages a')[1].querySelector('.m-arrow')).translate`);
  assert.equal(nudge, '4px', 'its arrow moves 4px');
  const fbox = await ev(`(async () => { scrollTo(0, 0); await new Promise(r => setTimeout(r, 100)); const r = document.querySelector('.m-fill').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: fbox.x, y: fbox.y });
  await sleep(450);
  assert.equal(await ev(`getComputedStyle(document.querySelector('.m-fill'), '::before').transform`), 'matrix(1, 0, 0, 1, 0, 0)', 'the fill has wiped up');
  // the cursor label: over its frame it shows and follows the pointer; it is hidden from screen readers
  const cbox = await ev(`(async () => { const a = document.querySelector('[data-cursor]'); a.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise(r => setTimeout(r, 1400)); const r = a.getBoundingClientRect(); const x = r.left + 60, y = r.top + 80; return { x, y, under: a.contains(document.elementFromPoint(x, y)) }; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cbox.x, y: cbox.y });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cbox.x + 40, y: cbox.y + 20 });
  await sleep(400);
  const tag = await ev(`(() => { const t = document.querySelector('[data-cursor] > .m-cursor'); return t && { o: +getComputedStyle(t).opacity, hidden: t.getAttribute('aria-hidden'), text: t.textContent, x: parseFloat(t.style.getPropertyValue('--cx')) }; })()`);
  assert.ok(cbox.under, 'the frame is under the pointer');
  assert.ok(tag && tag.o > 0.9 && tag.hidden === 'true' && tag.text === 'Open', 'the cursor label shows over its frame, hidden from screen readers');
  assert.ok(Math.abs(tag.x - 114) < 4, `and follows the pointer (${tag.x})`);
  assert.deepEqual(errors, [], 'no console error with motion');

  // reduced motion: every part in its finished place
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 890 });
  await open(true);
  await sleep(600);
  const still = await ev(`(() => ({ live: document.documentElement.classList.contains('m-live'), drift: getComputedStyle(document.querySelector('[data-scroll="drift"] img')).translate, settle: getComputedStyle(document.querySelector('[data-scroll="settle"]')).translate, dash: getComputedStyle(document.querySelector('[data-scroll="draw"] [pathLength]')).strokeDashoffset, hidden: [...document.querySelectorAll('main h1, main h2, main p, main li, main img')].filter(e => +getComputedStyle(e).opacity < 1).length, after: getComputedStyle(document.querySelector('.m-roll__in') || document.body, '::after').content }))()`);
  assert.equal(still.live, false, 'no motion under reduced motion');
  assert.equal(still.drift, 'none', 'the picture stands');
  assert.equal(still.settle, 'none', 'the heading stands');
  assert.ok(['0px', '0'].includes(still.dash), 'the route is drawn whole');
  assert.equal(still.hidden, 0, 'nothing is left hidden');
  assert.equal(still.after, 'none', 'no rolled copy is drawn');
  assert.deepEqual(errors, [], 'no console error under reduced motion');
} finally {
  await browser.close();
  server.close();
  rmSync(tmp, { recursive: true, force: true });
}
console.log('motion-detail: all checks passed');

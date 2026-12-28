#!/usr/bin/env node
// The big moment (6 Dec: "where are our big animations"), each part both ways.
//   the measure   scripts/lib/motion-stage.mjs: the cells of two frames that differ
//   the deal      a page with no material is dealt a kit section that holds its stage; a scene marked big: false is
//                 never dealt; the plan prints the big moment line and the kit attribute of every move
//   the check     motion-big (rule-checks.mjs, through consistency.mjs): a page of reveals and a parallax FAILs, a page
//                 whose held stage changes a small corner FAILs, a page with a full held stage passes, a page that asks
//                 for no motion is not read; motion-missing no longer counts a move too small to see
//   the kit       the kit sections marked big in assets/sections/manifest.json and a scene demo measure as big; a
//                 pinned section that is not marked does not. --scenes measures every scene the deal can reach.
//   node tests/motion-big.mjs [--no-browser] [--scenes] [--r10 <folder of r10 pages>]
//   (scratch in $TASTE_SKILL_TMP when set; one headless Chrome at a time, WebGL on the CPU)
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import { callPage } from '../skills/taste-skill/scripts/lib/page-call.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { kitManifest as kitManifestAll } from '../skills/taste-skill/scripts/lib/kit-manifest.mjs';   // manifest.json and its manifest-*.json fragments
// the machine's recent deals (assets/layout/recent.mjs, on by default) stay out of this test's draws unless it names a file
process.env.TASTE_SKILL_RECENT ||= 'off';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'motion-big-'));
const browser = !process.argv.includes('--no-browser');
const flag = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] || true : null);
const ok = (m) => console.log('ok - ' + m);
const lib = (f) => import(new URL('../skills/taste-skill/scripts/' + f, import.meta.url).href);
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
const { changedCells, CHANGE_MIN, HOLD_MIN, bigMoments } = await lib('lib/motion-stage.mjs');
const { dealScene, readScenes } = await lib('moments.mjs');
const { dealBig, MOVE_ATTRS } = await lib('library.mjs');

// ---------------------------------------------------------------- the measure
{
  const W = 160, H = 100, frame = (fn) => { const d = Buffer.alloc(W * H * 4, 255); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fn(x, y)) d.fill(0, (y * W + x) * 4, (y * W + x) * 4 + 3); return { w: W, h: H, ch: 4, data: d }; };
  const white = frame(() => false);
  assert.equal(changedCells(white, frame(() => false)).size, 0, 'two equal frames differ');
  assert.equal(changedCells(white, frame((x) => x < W / 2)).size, 80, 'half the frame changed: 80 of 160 cells');
  assert.equal(changedCells(white, frame((x, y) => x % 10 === 0 && y % 10 === 0)).size, 0, 'a speck in every cell counts as a change');
  assert.equal(changedCells(white, frame(() => true)).size, 160);
  assert.ok(CHANGE_MIN === 0.4 && HOLD_MIN >= 0.9 && HOLD_MIN <= 1);
  ok('the measure: equal frames differ in no cell, half a frame in half the cells, a speck in none');
}

// ---------------------------------------------------------------- the deal
{
  const manifest = kitManifestAll();
  const bigKits = manifest.filter((m) => m.big).map((m) => m.id);
  assert.ok(bigKits.length >= 3, 'three kit sections hold their stage: ' + bigKits);
  let n = 0; const rand = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
  const rows = [{ id: '#a', family: 'split', shows: 'the workshop bench', text: '' }, { id: '#prices', family: 'pricing', shows: 'three plans', text: '' }, { id: '#b', family: 'statement', shows: 'nothing', text: '' }];
  for (const kind of ['place', 'service', 'product', 'tech', 'software', 'gaming']) {
    // no pictures, no UI: a kit section that needs none, on a row that is not the price list
    const k = dealBig({ kind, rows, content: {}, sections: [], manifest, rand });
    assert.ok(k && bigKits.includes(k.id) && k.kit && k.row !== '#prices', kind + ': no big kit section without material: ' + JSON.stringify(k));
    assert.ok(!manifest.find((m) => m.id === k.id).needs.photos, kind + ': dealt ' + k.id + ', which needs photographs, to a page without any');
    // one already among the dealt patterns stands
    const had = dealBig({ kind, rows, content: {}, sections: [{ id: k.id, row: '#b', kit: k.kit }], manifest, rand });
    assert.deepEqual([had.id, had.row, had.already], [k.id, '#b', true]);
  }
  assert.equal(dealBig({ kind: 'place', rows, content: {}, sections: [], manifest: manifest.map((m) => ({ ...m, big: false })), rand }), null, 'no section marked big, and one was dealt');
  // a scene that does not hold a changing stage (meta big: false) is never the page's big moment
  const scenes = readScenes();
  const small = scenes.filter((s) => s.big === false).map((s) => s.id);
  assert.ok(small.length >= 2, 'the scenes that measure too small are marked: ' + small);
  for (const kind of ['place', 'service', 'product', 'tech', 'software', 'gaming']) for (let i = 0; i < 60; i++) {
    const { scene } = dealScene(scenes, { page: kind, temper: i % 2 ? 'lively' : 'quiet', seed: kind + i, has: 'photo,ui,film,product,object,archive,route,site,logo,pictures:14,names:16,series:4', carry: 'words,list,photos,steps,figures' });
    assert.ok(scene && scene.big !== false, kind + '/' + i + ': dealt ' + (scene ? scene.id : 'no scene'));
  }
  // the plan: a big moment line, a build line under every move, no timing line that cuts a move to a reveal
  const dir = path.join(TMP, 'plan'); fs.mkdirSync(dir, { recursive: true });
  const plan = (...args) => { const r = spawnSync(process.execPath, [path.join(SKILL, 'scripts/start.mjs'), 'plan', '--no-recent', ...args], { cwd: dir, encoding: 'utf8', windowsHide: true, timeout: 120000 }); assert.equal(r.status, 0, r.stderr); return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill/plan.json'), 'utf8')) }; };
  // (a second print in the same folder keeps the deal, the big moment with it)
  const twice = (...args) => { const a = plan(...args), b = plan(...args); assert.deepEqual(b.p.moment, a.p.moment, 'a second print dealt another big moment'); return a; };
  const bare = twice('--page', 'gaming', '--has', '', '--carry', '', '--sections', '6', '--seed', 'bare');
  // a page with no material is dealt a type scene on its own claim (motion-fix item 5); the kit section that holds its
  // stage comes only where not even a type scene fits (dealBig, above)
  assert.deepEqual([bare.p.moment.kind, bare.p.moment.id, bare.p.moment.words], ['scene', bare.p.scene, 'claim'], 'a page with no material: ' + JSON.stringify(bare.p.moment));
  assert.match(bare.out, /^  big moment   the scene /m);
  assert.match(bare.out, /carries the page's own main claim/);
  const quiet = twice('--page', 'place', '--has', 'photo', '--carry', 'words,photos', '--sections', '6', '--seed', 'quiet-place');
  assert.equal(quiet.p.temper, 'quiet');
  // (clean-5 item 2: a place with its own photographs may be dealt one of the calm held architectures instead, its one held stage)
  assert.ok((quiet.p.moment.kind === 'scene' && quiet.p.moment.id === quiet.p.scene) || quiet.p.moment.kind === 'architecture', 'a quiet place page is dealt a scene or a held architecture: ' + JSON.stringify(quiet.p.moment));
  assert.match(quiet.out, /^  big moment   the (scene|architecture) /m);
  if (quiet.p.moment.fetch) assert.match(quiet.out, new RegExp('Fetch ' + quiet.p.moment.fetch + ' photographs for this scene'));
  for (const { out } of [bare, quiet]) {
    const lines = out.split('\n');
    for (const [i, l] of lines.entries()) if (/^  move \d/.test(l)) { const kind = (l.match(/\(([\w-]+)\) on /) || [])[1]; assert.ok(!MOVE_ATTRS[kind] || /^\s+build: .*data-(scroll|reveal)=/.test(lines[i + 1]), 'no build line under: ' + l); }
    assert.ok(!/build every reveal and move/.test(out), 'the timing line still overrides dealt moves');
    // (clean-1 item 1: a page may deal no move; the move half of the timing line stands only beside a dealt move)
    if (/^  move \d/m.test(out)) assert.match(out, /^  timing       reveals take the kit timing .* A dealt move keeps its own range/m);
  }
  ok('the deal: every kind gets a type scene on its own claim, or a kit section that holds its stage, when no scene fits its material, a scene marked big: false is never dealt, the plan names the big moment and the attribute of every move');
}

// ---------------------------------------------------------------- fix-21 item 3: the hold rule and the scenes agree
// r11 and r12 builders (Kestrel, Pebble) were dealt a scene whose meta says hold 1 while the rule asked 1.5 to 3. The
// rule now follows the scenes: one to three screens, one for a scene of one gesture, 1.5 to 3 for steps or chapters; a
// route or a walk through rooms takes what its stops need. Every scene the deal can hand out as the big moment says so
{
  const holdOk = (s) => s.hold >= 1 && (s.hold <= 3 || ['route-journey', 'room-walk-track'].includes(s.id));
  const dealt = readScenes().filter((s) => !s.retired && (s.weight ?? 1) > 0 && s.big !== false);
  const off = dealt.filter((s) => !holdOk(s)).map((s) => s.id + ' ' + s.hold);
  assert.deepEqual(off, [], 'dealt scenes whose hold is outside the rule: ' + off.join(', '));
  assert.ok(!holdOk({ id: 'x', hold: 0.8 }) && !holdOk({ id: 'x', hold: 4 }) && holdOk({ id: 'x', hold: 1 }));
  for (const f of ['references/kit.md', 'references/motion.md', 'scripts/rule-checks.mjs', 'scripts/start.mjs']) {
    const t = fs.readFileSync(path.join(SKILL, f), 'utf8');
    assert.ok(/over 1 to 3 screens of scroll/.test(t) && !/over 1\.5 to 3 screens/.test(t), f + ' states another hold than 1 to 3 screens');
  }
  assert.match(fs.readFileSync(path.join(SKILL, 'references/scenes.md'), 'utf8'), /one scene holds 1 to 3 screens of scroll in all/);
  ok(dealt.length + ' dealt scenes hold 1 to 3 screens (a route or a room walk longer), and references/kit.md, motion.md, scenes.md, the gate and the plan state that rule');
}

if (!browser) { console.log('motion-big: the browser part was left out (--no-browser)'); process.exit(0); }

// ---------------------------------------------------------------- the check, through consistency.mjs
const OTHERS = ['--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-rules'];
async function gate(name, html) {
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, html);
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', profile, '--out', path.join(TMP, name), ...OTHERS], TMP, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  return rep.widths.flatMap((w) => w.findings).filter((x) => /^motion-(big|missing|hold)$/.test(x.check) || /^partly measured/.test(x.msg || ''));
}
const of = (f, check) => f.filter((x) => x.check === check);
const show = (f) => JSON.stringify(f.map((x) => `${x.check} ${x.sel}: ${x.msg}`), null, 1);
// a page of five sections with the floor: an entrance, reveals, a parallax picture, hovers. o.stage adds a held stage.
function page(o = {}) {
  const panels = (n) => Array.from({ length: n }, (_, k) => `<div class="panel p${(k % 3) + 1}"><h2>${['Measure', 'Draw', 'Cut', 'Join', 'Oil', 'Fit'][k]}</h2></div>`).join('');
  const stage = o.stage === 'full' ? `<section id="story" class="pin"><div class="stage"><div class="panel p1"><h2>Measure</h2></div><div class="panel p2"><h2>Draw</h2></div><div class="panel p3"><h2>Build</h2></div></div></section>`
    : o.stage === 'long' ? `<section id="story" class="pin long"${o.track ? ' data-ar-track' : ''}><div class="stage">${panels(o.panels || 6)}</div></section>`
    : o.stage === 'corner' ? `<section id="story" class="pin"><div class="stage"><div class="wrap"><h2>How it goes</h2><div class="dot"></div></div></div></section>`
    : o.stage === 'side' ? `<section id="story"><div class="wrap cols"><div class="side"><div class="swap"></div></div><div><p style="height:260vh">Steps scroll past a small sticky picture.</p></div></div></section>` : '';
  return `<!doctype html><html lang="en"${o.off ? ' data-motion="off"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Oak and Iron</title><style>
*{box-sizing:border-box}body{margin:0;font:18px/1.5 Georgia,serif;color:#222;background:#fbfaf7}.wrap{max-width:1200px;margin:0 auto;padding:0 48px}main>section{padding:128px 0}
h1{font:400 84px/1.02 Georgia,serif;margin:0}h2{font:400 56px/1.06 Georgia,serif;margin:0 0 56px}.btn{display:inline-block;margin-top:28px;padding:14px 22px;background:#222;color:#fff;border-radius:999px;text-decoration:none;transition:background-color .2s}
.box{height:420px;border-radius:12px;background:#c9b79c;overflow:clip}.box i{display:block;height:140%;background:linear-gradient(#7a5c3a,#c9b79c);animation:drift linear both;animation-timeline:view()}
@keyframes drift{from{transform:translateY(${o.faint ? -8 : -60}px)}to{transform:translateY(${o.faint ? 8 : 60}px)}}
@keyframes up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}.hero .e{animation:up .8s cubic-bezier(.16,1,.3,1) both}.hero .e:nth-child(2){animation-delay:.08s}.hero .e:nth-child(3){animation-delay:.16s}
.rv{opacity:0;transform:translateY(24px);transition:opacity .7s,transform .7s}.rv.in{opacity:1;transform:none}
.pin{height:320vh;padding:0 !important}.pin.long{height:${(o.hold || 6) * 100 + 100}vh}.stage{position:sticky;top:0;height:100vh;overflow:hidden;display:grid;place-items:center}
.panel{position:absolute;inset:0;display:grid;place-items:center;clip-path:inset(100% 0 0 0);transition:clip-path .5s}.panel h2{font-size:220px;margin:0}.panel.on{clip-path:inset(0)}.p1{background:#fbfaf7}.p2{background:#222;color:#fbfaf7}.p3{background:#7a5c3a;color:#fff}
.dot{width:160px;height:160px;border-radius:50%;background:#7a5c3a;transition:background .3s}.dot.s1{background:#222}.dot.s2{background:#c9b79c}
.cols{display:grid;grid-template-columns:260px 1fr;gap:64px;align-items:start}.side{position:sticky;top:120px;height:300px}.swap{height:300px;border-radius:12px;background:#7a5c3a}.swap.s1{background:#222}
@media (prefers-reduced-motion:reduce){.rv{opacity:1;transform:none}.hero .e{animation:none}}
</style></head><body><main>
<section class="hero"><div class="wrap"><h1 class="e">Tables that stay</h1><p class="e">Solid oak, built to order in Leeds.</p><a class="btn e" href="#story">See how</a></div></section>
<section id="work"><div class="wrap"><h2 class="rv">Three tables from this year</h2><div class="box rv"><i></i></div></div></section>
${stage}
<section id="wood"><div class="wrap"><h2 class="rv">The wood we use</h2><div class="box rv"><i></i></div></div></section>
<section id="visit"><div class="wrap"><h2 class="rv">Come and sit at one</h2><p class="rv">The workshop is open on Saturdays.</p><a class="btn" href="#visit">Plan a visit</a></div></section>
</main><script>
new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { rootMargin: '0px 0px -10% 0px' }).observe ? document.querySelectorAll('.rv').forEach((el) => new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }), { rootMargin: '0px 0px -10% 0px' }).observe(el)) : 0;
const pin = document.querySelector('.pin, .cols');
if (pin) addEventListener('scroll', () => { const r = pin.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))), n = document.querySelectorAll('.panel').length || 3, i = Math.min(n - 1, Math.floor(p * n));
  document.querySelectorAll('.panel').forEach((x, k) => x.classList.toggle('on', k <= i));
  const d = document.querySelector('.dot, .swap'); if (d) { d.classList.toggle('s1', i === 1); d.classList.toggle('s2', i === 2); } }, { passive: true });
document.querySelector('.panel')?.classList.add('on');
</script></body></html>`;
}
{
  const floor = await gate('floor', page());
  const B = of(floor, 'motion-big');
  assert.equal(B.length, 1, 'a page of reveals and a parallax: ' + show(floor));
  assert.match(B[0].msg, /no big moment: nothing is held on screen for a screen of scroll or more/);
  assert.match(B[0].fix, /a held or scrubbed stage that changes at least half the screen over 1 to 3 screens of scroll.*references\/motion\.md, The peak/);
  const corner = await gate('corner', page({ stage: 'corner' }));
  assert.equal(of(corner, 'motion-big').length, 1, 'a held screen where one dot changes: ' + show(corner));
  assert.match(of(corner, 'motion-big')[0].msg, /largest held stage, #story .*stays for 2(\.\d+)? screens of scroll while \d+% of the screen changes inside it \(40% at least\)/);
  const side = await gate('side', page({ stage: 'side' }));
  assert.equal(of(side, 'motion-big').length, 1, 'a small sticky picture beside scrolling steps: ' + show(side));
  const full = await gate('full', page({ stage: 'full' }));
  assert.deepEqual(of(full, 'motion-big'), [], 'a held screen whose whole ground and word change three times: ' + show(full));
  const off = await gate('off', page({ off: true }));
  assert.deepEqual(of(off, 'motion-big'), [], 'a page that asks for no motion is not read: ' + show(off));
  ok('motion-big: reveals and a parallax FAIL, a held stage with one changing dot FAILs with its share, a small sticky picture FAILs, a full held stage passes, data-motion="off" is not read');
  // motion-missing: a move too small to see is no scroll moment (the parallax of 120px and the held stage are two)
  assert.ok(!of(full, 'motion-missing').some((x) => /scroll-driven moment/.test(x.msg)), 'a 120px parallax and a held stage: ' + show(full));
  assert.ok(!of(floor, 'motion-missing').some((x) => /scroll-driven moment/.test(x.msg)), 'a 120px parallax alone is one moment, and one is enough: ' + show(floor));
  const faint = await gate('faint', page({ faint: true }));
  assert.ok(of(faint, 'motion-missing').some((x) => /no scroll-driven moment with a range a visitor sees: one at least/.test(x.msg) && /too small to count: /.test(x.msg)), 'a 16px parallax still counts: ' + show(faint));
  ok('motion-missing: a 16px drift on a scroll timeline is told as too small to count; 120px counts');
  // motion-hold (clean-4 item 1; it was 4 to 8 screens with a beat every 1.5): an architecture's track holds 2 to 4
  // screens with a new beat about every screen; a longer track WARNs, so does a track whose beats are too far apart,
  // and a hold over 3 outside a track or the big piece
  const beats = await gate('track-beats', page({ stage: 'long', track: true, hold: 3.5, panels: 4 }));
  assert.deepEqual(of(beats, 'motion-hold'), [], 'a 3.5-screen track with a beat about every screen: ' + show(beats));
  const sparse = await gate('track-sparse', page({ stage: 'long', track: true, hold: 3.5, panels: 2 }));
  assert.equal(of(sparse, 'motion-hold').length, 1, 'a 3.5-screen track with one change in the middle: ' + show(sparse));
  assert.match(of(sparse, 'motion-hold')[0].msg, /the architecture track's stage, is held for \d.* screens of scroll and goes \d.* screens without a new beat/);
  const long = await gate('track-long', page({ stage: 'long', track: true, hold: 5, panels: 5 }));
  assert.equal(of(long, 'motion-hold').length, 1, 'a 5-screen track with a beat every screen: ' + show(long));
  assert.match(of(long, 'motion-hold')[0].msg, /the architecture track's stage, is held for \d.* screens of scroll; the held stage holds 2 to 4/);
  const plain = await gate('plain-long', page({ stage: 'long', hold: 3.5, panels: 4 }));
  assert.equal(of(plain, 'motion-hold').length, 1, 'a 3.5-screen hold outside a track: ' + show(plain));
  assert.match(of(plain, 'motion-hold')[0].msg, /the page's one scene holds 1 to 3/);
  ok('motion-hold: a 3.5-screen track with a beat about every screen passes; the same track with one change, a 5-screen track and the same hold outside a track WARN');
}

// ---------------------------------------------------------------- the kit, measured as a visitor sees it
async function measure(files) {
  const { startChrome, CPU_GL } = await lib('lib/browser.mjs');
  const { serveFolder } = await lib('lib/serve.mjs');
  const out = new Map();
  const b = startChrome({ base: profile, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  const srv = await serveFolder(SKILL, { from: 5530, to: 5549 });
  try {
    await b.ready;
    const ua = String((await b.call('Browser.getVersion')).userAgent).replace(/HeadlessChrome/g, 'Chrome');
    for (const entry of files) {
      const file = entry.file || entry, key = entry.key || file;
      const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
      const S = (m, p) => b.call(m, p, sessionId, 60000);
      const tab = { send: S, eval: async (expression) => { const r = await S('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; } };
      await S('Page.enable'); await S('Runtime.enable');
      await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
      await S('Emulation.setUserAgentOverride', { userAgent: ua });
      await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
      await S('Page.navigate', { url: srv.url(path.join(SKILL, file)) });
      for (let i = 0; i < 50; i++) { await new Promise((r) => setTimeout(r, 200)); if (await tab.eval('document.readyState === "complete"')) break; }
      if (entry.css) await callPage(S, css => {
        const s = document.createElement('style');
        s.textContent = css;
        document.head.appendChild(s);
      }, entry.css);
      await new Promise((r) => setTimeout(r, 1500));
      const m = await bigMoments(tab, { max: 4 });
      out.set(key, [...m.stages].sort((x, y) => y.share - x.share)[0] || null);
      await b.call('Target.closeTarget', { targetId });
    }
  } finally { await b.close(); await srv.close(); }
  return out;
}
{
  const manifest = kitManifestAll();
  const big = manifest.filter((m) => m.big).map((m) => m.file);
  const not = ['assets/sections/sec-pinned-centred-statement-char-reveal.html', 'assets/sections/sec-wordless-full-bleed-parallax-photo.html'];
  const scene = ['assets/scenes/letter-bar-floods-the-ground/demo.html', 'assets/motion/moves.html'];
  const M = await measure([...big, ...not, ...scene]);
  const isBig = (f) => { const s = M.get(f); return !!s && s.screens >= HOLD_MIN && s.share >= CHANGE_MIN; };
  for (const f of big) assert.ok(isBig(f), f + ' is marked big and measures ' + JSON.stringify(M.get(f)));
  for (const f of not) assert.ok(!isBig(f), f + ' is not marked big and measures ' + JSON.stringify(M.get(f)));
  for (const f of scene) assert.ok(isBig(f), f + ' measures ' + JSON.stringify(M.get(f)));
  ok('the kit: ' + big.length + ' sections marked big, a scene demo and the pinned picture sequence hold a changing stage (' + big.map((f) => path.basename(f, '.html') + ' ' + Math.round(M.get(f).share * 100) + '% over ' + M.get(f).screens).join(', ') + '); a pinned 30px statement and a parallax photograph do not');
}
if (flag('--scenes')) {
  const scenes = readScenes().filter((s) => !s.retired && (s.weight ?? 1) > 0 && s.big !== false && !s.webgl);
  const M = await measure(scenes.map((s) => 'assets/scenes/' + s.id + '/demo.html'));
  const bad = [...M].filter(([, s]) => !s || s.screens < HOLD_MIN || s.share < CHANGE_MIN).map(([f, s]) => f.split('/')[2] + ' ' + JSON.stringify(s && { screens: s.screens, share: s.share }));
  assert.deepEqual(bad, [], 'scenes the deal can reach that do not measure as a big moment');
  ok(scenes.length + ' scenes the deal can reach each hold a stage for a screen or more while 40% of it changes');
  // fix-21 item 1: the window that steps through states measured 37% on a page whose states change little inside the window
  // (r12 Harborline: no panel sliding over the list). The scene's own travel (the window rises and grows over the run) must
  // carry the measure: the demo with its sliding panel taken out still measures 40%; with the window held still as well, it does not
  const ws = 'assets/scenes/window-steps-through-states/demo.html';
  const W = await measure([{ file: ws, key: 'quiet', css: '.ws__detail { display: none !important; }' }, { file: ws, key: 'still', css: '.ws__detail { display: none !important; } .ws__win { transform: none !important; }' }]);
  assert.ok(W.get('quiet') && W.get('quiet').share >= CHANGE_MIN + 0.04, 'the window scene with quiet states: ' + JSON.stringify(W.get('quiet')));
  assert.ok(!W.get('still') || W.get('still').share < CHANGE_MIN, 'the window scene held still should measure too small: ' + JSON.stringify(W.get('still')));
  ok(`the window scene measures ${W.get('quiet').share} with states that change little inside it (${W.get('still') ? W.get('still').share : 0} with the window held still)`);
}
if (typeof flag('--r10') === 'string') {
  const dirs = fs.readdirSync(flag('--r10')).filter((d) => /^r10-/.test(d) && fs.existsSync(path.join(flag('--r10'), d, 'index.html')));
  let fails = 0;
  for (const d of dirs) {
    const f = path.join(flag('--r10'), d, 'index.html');
    const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), f, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', profile, '--out', path.join(TMP, d), ...OTHERS], TMP, 480000);
    const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
    const B = rep.widths.flatMap((w) => w.findings).filter((x) => x.check === 'motion-big');
    if (B.length) fails++;
    console.log('  ' + d + ': ' + (B.length ? B[0].msg : 'has a big moment'));
  }
  assert.ok(fails >= dirs.length * 0.6, 'motion-big FAILs ' + fails + ' of ' + dirs.length + ' round-10 pages');
  ok('motion-big FAILs ' + fails + ' of ' + dirs.length + ' round-10 pages');
}
console.log('motion-big: all passed');

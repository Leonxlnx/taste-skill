#!/usr/bin/env node
// clean11-b (clean-11 Part B, 11 Dec, from round 27): the finish of round 27. Each item's fault on its r27 page (read
// from E:\tasteskill-test-255 when it is there) or a fixture FAILs, the fixed case passes.
//   item 7   hero-repeat FAILs r27 Osteria's caption-bar strip left as a band at 0.75 screens (its photograph on 13% of
//            the screen); the same page with the kit's heroes-a.css (the strip fades out as the hero leaves) passes
//   item 8   nav-cut FAILs r27 Nordlicht ("Three finishes, one price" at 5.25 screens, after the ground switch) and
//            r27 Kalkhof ("Rooms from 120 € a night" at 4.5); a fixture with the heading clear of the nav at the
//            hand-over passes; the kit's toned bar takes the page's ground past the hero (data-on="page")
//   item 9   edge-scrap FAILs r27 Osteria's #menu photograph left under the nav without its words (5.88 screens);
//            the same page with the kit's scene.css (the split's words beside the picture) loses that scrap
//   item 10  gradeSet brings r27 Kalkhof's five originals to one b* (spread 9.9 before, under 4 now); photo-band
//            FAILs a photograph missing from the page's grade record and passes a page whose photographs are in it
// Companion runs (as the brief says): clean10-b, clean9-c, clean8-b, clean6-b, photo-grade, study-gate, forty-pass.
//   TASTE_SKILL_TMP=<dir> node tests/clean11-b.mjs [--only 7,8,...]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const assets = path.join(skill, 'assets');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean11b-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const R27 = process.env.R27_PAGES || 'E:/tasteskill-test-255';
const r27 = (name) => { const d = path.join(R27, name); return fs.existsSync(path.join(d, 'index.html')) ? d : null; };
const sc = await import(pathToFileURL(path.join(skill, 'scripts', 'screen-checks.mjs')).href);
const st = await import(pathToFileURL(path.join(skill, 'scripts', 'study-checks.mjs')).href);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// one Chrome told it is Chrome (the kit's motion runs, as in the gate's live tab); pages served read-only
let chrome = null;
const servers = [];
const serve = async (dir) => { const s = createStaticServer(dir, { page: path.join(dir, 'index.html') }); const port = await listenLocal(s, 5770 + servers.length * 3, 5772 + servers.length * 3); servers.push(s); return port; };
const browser = async () => {
  if (chrome) return chrome;
  const b = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  await b.ready;
  const ua = String((await b.call('Browser.getVersion', {})).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
  const page = async (dir, file = 'index.html') => {
    const port = await serve(dir);
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p = {}) => b.call(m, p, sessionId, 600000);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setUserAgentOverride', { userAgent: ua });
    await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await S('Page.navigate', { url: 'http://127.0.0.1:' + port + '/' + file });
    const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; i < 150; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await ev('(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch {} document.documentElement.style.scrollBehavior = "auto"; await new Promise((r) => setTimeout(r, 1500)); return 1; })()');
    return { ev, close: () => b.call('Target.closeTarget', { targetId }) };
  };
  chrome = { b, page };
  return chrome;
};
const run = async (dir, fn, file) => { const t = await (await browser()).page(dir, file); try { return await t.ev('(' + fn.toString() + ')()'); } finally { await t.close(); } };
// a copy of an r27 page with some of the kit's files laid over its own
const withKit = (dir, files) => {
  const to = path.join(work, path.basename(dir) + '-' + files.map((f) => path.basename(f, path.extname(f))).join('-'));
  fs.cpSync(path.join(dir, 'index.html'), path.join(to, 'index.html'));
  fs.cpSync(path.join(dir, 'assets'), path.join(to, 'assets'), { recursive: true });
  for (const f of files) fs.copyFileSync(path.join(assets, f), path.join(to, 'assets', f));
  return to;
};
// a fixture site: the kit's assets (a junction) and one page
const site = path.join(work, 'site');
const fixture = (name, html) => { if (!fs.existsSync(path.join(site, 'assets'))) { fs.mkdirSync(site, { recursive: true }); fs.symlinkSync(assets, path.join(site, 'assets'), process.platform === 'win32' ? 'junction' : 'dir'); } fs.writeFileSync(path.join(site, name), html); return name; };
const kitPage = (body, o = {}) => `<!doctype html><html lang="en" data-type="${o.type || 'product'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>fixture</title>
<style>:root { --p-bg: #fdfdfd; --p-surface: #ebebeb; --p-ink: #0a0a0a; --p-muted: #4b4b4b; --p-accent: #c8102e; --p-accent-ink: #fff; --p-action: #c8102e; --p-action-ink: #fff;
  --p-inv-bg: #000; --p-inv-surface: #212121; --p-inv-ink: #fdfdfd; --p-inv-muted: #afafaf; --p-inv-accent: #fdfdfd; --p-inv-accent-ink: #000; --p-inv-action: #c8102e; --p-inv-action-ink: #fff;
  --font-display: system-ui, sans-serif; --font-text: system-ui, sans-serif; } ${o.css || ''}</style>
<link rel="stylesheet" href="assets/system.css"></head><body>
<header class="nav ${o.navClass || ''}"><div class="wrap nav__bar"><a class="nav__logo" href="#top">Nordlicht</a><div class="nav__actions"><a class="btn btn--primary" href="#order">Order the lamp</a></div></div></header>
<main id="top">${body}</main><footer class="footer"><div class="wrap"><p>Hamburg</p></div></footer><script type="module" src="assets/system.js"></script></body></html>`;

let failed = null;
try {
  // ---------------------------------------------------------------- item 7: the hero's headline left as a band
  if (want(7)) {
    const dir = r27('r27-fable-osteria-lume');
    if (dir) {
      const X = await run(dir, sc.heroRepeatWalk);
      const F = sc.heroRepeatFindings(X);
      assert.equal(F.length, 1, JSON.stringify(X.band));
      assert.match(F[0].msg, /"Rolled today, eaten tonight" stands whole .* at 0\.75 screens of scroll while its picture shows on 1\d% of the screen/);
      ok('item 7: r27 Osteria: ' + F[0].msg.slice(0, 150));
      const fixed = await run(withKit(dir, ['layout/heroes-a.css']), sc.heroRepeatWalk);
      assert.deepEqual(sc.heroRepeatFindings(fixed).map((f) => f.msg), [], 'the same page with the kit\'s heroes-a.css');
      ok('item 7: the same page with the kit\'s heroes-a.css (the strip fades out while the hero leaves) passes');
    } else console.log('skip - item 7: the r27 Osteria page is not on this machine');
    // the kit's own caption-bar demo passes, and a copy of the headline in a bar FAILs
    const demo = await run(assets, sc.heroRepeatWalk, 'layout/hero-caption-bar.html');
    assert.deepEqual(sc.heroRepeatFindings(demo).map((f) => f.msg), [], 'the kit\'s hero-caption-bar demo');
    const twice = await run(site, sc.heroRepeatWalk, fixture('i7-twice.html', kitPage(`<section class="hero" style="min-height:900px"><div class="wrap"><h1>The only lamp we make</h1></div></section><div style="position:fixed;top:0;left:0;right:0;z-index:99;background:#fff;padding:24px"><p style="font-size:24px;margin:0">The only lamp we make</p></div><section class="section" style="min-height:1800px"><div class="wrap"><h2>One price</h2></div></section>`)));
    assert.match(sc.heroRepeatFindings(twice).map((f) => f.msg).join(' | '), /seen twice on one screen/);
    ok('item 7: the kit\'s caption-bar demo passes; a copy of the headline in a fixed bar FAILs (twice on one screen)');
  }
  // ---------------------------------------------------------------- item 8: a heading under the nav at the hand-over
  if (want(8)) {
    for (const [name, re] of [['r27-fable-nordlicht', /"Three finishes, one price" rests \d+px of its \d+ under the nav at 5\.25 screens/], ['r27-opus-kalkhof', /"Rooms from 120 € a night" rests \d+px of its \d+ under the nav at 4\.5 screens/]]) {
      const dir = r27(name);
      if (!dir) { console.log('skip - item 8: ' + name + ' is not on this machine'); continue; }
      const F = sc.navCutFindings(await run(dir, sc.navCutWalk));
      assert.match(F.map((f) => f.msg).join(' | '), re);
      ok('item 8: ' + name + ': ' + F.find((f) => re.test(f.msg)).msg.slice(0, 140));
    }
    // a dark run to 4 screens, then white sections: the heading 245px into the first (20px from the top at the step after
    // the switch, cut by the nav), and
    // the same with the heading clear of the nav at every step after it
    const sections = (pad) => `<section class="section ground-inverse" data-ground="--p-inv-bg" style="min-height:2700px;background:#000"><div class="wrap"><h2 style="color:#fff">Dim it to a glow</h2></div></section>`
      + `<section class="section" id="finishes" style="padding:${pad}px 0 0;min-height:900px;background:#fdfdfd"><div class="wrap"><h2 style="font-size:56px;line-height:1.05;margin:0">Three finishes, <br>one price</h2><p>Raw, black or brass, the same 290 €.</p></div></section>`
      + `<section class="section" style="min-height:1400px;background:#fdfdfd"><div class="wrap"><h2>Our only lamp ships within three days</h2></div></section>`;
    const cut = sc.navCutFindings(await run(site, sc.navCutWalk, fixture('i8-cut.html', kitPage(`<section class="hero" style="min-height:900px;background:#000"><div class="wrap"><h1 style="color:#fff">The only lamp we make</h1></div></section>` + sections(245)))));
    assert.match(cut.map((f) => f.msg).join(' | '), /"Three finishes, one price" rests \d+px .* after the ground switched under the nav/);
    const clear = sc.navCutFindings(await run(site, sc.navCutWalk, fixture('i8-clear.html', kitPage(`<section class="hero" style="min-height:900px;background:#000"><div class="wrap"><h1 style="color:#fff">The only lamp we make</h1></div></section>` + sections(96)))));
    assert.deepEqual(clear.map((f) => f.msg), [], 'the heading clear of the nav at the hand-over');
    ok('item 8: a fixture\'s heading under the nav the step after the black-to-white switch FAILs; the same heading clear of it passes');
    // the toned bar past the hero over a white section takes the page's bar
    const tone = await run(site, () => (async () => { const n = document.querySelector('body > header'); const read = () => ({ on: n.getAttribute('data-on'), bg: getComputedStyle(n).backgroundColor }); const a = read(); scrollTo(0, 3800); await new Promise((r) => setTimeout(r, 500)); return { top: a, past: read() }; })(), fixture('i8-tone.html', kitPage(`<section class="hero" style="min-height:900px;background:#000"><div class="wrap"><h1 style="color:#fff">The only lamp we make</h1></div></section>` + sections(96), { navClass: 'nav--tone' })));
    assert.equal(tone.past.on, 'page', JSON.stringify(tone));
    assert.notEqual(tone.top.on, 'page');
    ok('item 8: the kit\'s toned bar keeps its band over the hero and takes the page\'s bar over a white section past it (' + tone.past.bg + ')');
  }
  // ---------------------------------------------------------------- item 9: a scrap of a picture over a void
  if (want(9)) {
    const dir = r27('r27-fable-osteria-lume');
    if (dir) {
      const X = await run(dir, sc.edgeScrapWalk);
      const F = sc.edgeScrapFindings(X);
      assert.ok(X.scraps.some((s) => s.unit === '#menu' && s.side === 'top'), JSON.stringify(X.scraps));
      assert.ok(F.length >= 1 && F.every((f) => f.check === 'edge-scrap' && f.sev === 'WARN'));
      ok('item 9: r27 Osteria: ' + X.scraps.map((s) => `${s.unit} ${s.side} at ${s.at} (${s.strip}px of ${s.of})`).join(', '));
      const fixed = await run(withKit(dir, ['scene/scene.css']), sc.edgeScrapWalk);
      assert.ok(!fixed.scraps.some((s) => s.unit === '#menu' && s.side === 'top'), JSON.stringify(fixed.scraps));
      ok('item 9: the same page with the kit\'s scene.css: the split\'s words leave with its picture (no #menu scrap under the nav)');
    } else console.log('skip - item 9: the r27 Osteria page is not on this machine');
    const tw = r27('r27-opus-kalkhof');
    if (tw) { const X = await run(tw, sc.edgeScrapWalk); assert.ok(X.scraps.some((s) => s.unit === '#year'), JSON.stringify(X.scraps)); ok('item 9: r27 Kalkhof: the orchard\'s last strip (#year) FAILs'); }
  }
  // ---------------------------------------------------------------- item 10: one grade, and every photograph through it
  if (want(10)) {
    const { gradeSet } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'photo-grade.mjs')).href);
    const orig = r27('r27-opus-kalkhof') && path.join(r27('r27-opus-kalkhof'), 'assets', 'img', 'original');
    const ff = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
    if (orig && ff.status === 0) {
      const read = (f) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', 'scale=64:-2:flags=area', '-frames:v', '1', '-pix_fmt', 'rgba', '-f', 'image2pipe', '-c:v', 'pam', 'pipe:1'], { maxBuffer: 1 << 26 }); const b = r.stdout, e = b.indexOf('ENDHDR\n'), h = b.subarray(0, e).toString('latin1'); const W = +/WIDTH (\d+)/.exec(h)[1], H = +/HEIGHT (\d+)/.exec(h)[1]; return { px: b.subarray(e + 7, e + 7 + W * H * 4), channels: 4, w: W }; };
      const files = ['photo-f61869230-1280.webp', 'photo-m169646709-1200.webp', 'photo-f147648251-960.webp', 'photo-m62122014-1800.webp', 'photo-f192408838-1280.webp'];
      const out = gradeSet(files.map((f) => read(path.join(orig, f))), { light: 'day', temp: 'warm' });
      const bs = out.map((o) => o.after.b), spread = Math.max(...bs) - Math.min(...bs);
      assert.ok(spread < 4, 'spread ' + spread.toFixed(1) + ': ' + bs.map((b) => b.toFixed(1)).join(', '));
      ok(`item 10: r27 Kalkhof's five originals graded to one b*: ${bs.map((b) => b.toFixed(1)).join(', ')} (spread ${spread.toFixed(1)}; 9.9 with the old window pull)`);
    } else console.log('skip - item 10: r27 Kalkhof\'s originals or ffmpeg are not on this machine');
    // a photograph missing from the grade record FAILs photo-band; the set in it passes
    const pg = path.join(work, 'graded');
    fs.mkdirSync(path.join(pg, 'assets', 'img', 'original'), { recursive: true });
    fs.writeFileSync(path.join(pg, 'index.html'), '<!doctype html>');
    fs.writeFileSync(path.join(pg, 'assets', 'img', 'original', 'grade.json'), JSON.stringify({ band: 'day,warm', photos: [{ id: 'f1', files: ['photo-f1-960.webp', 'photo-f1-500.webp'] }, { id: 'f2', files: ['photo-f2-1280.webp'] }] }));
    const PG = (srcs) => ({ photos: srcs.map((src) => ({ src, sel: 'img', b: 4.2, L: 60, C: 10 })) });
    const bad = st.ungradedFindings(PG(['photo-f1-960.webp', 'photo-f2-1280.webp', 'photo-f9-1280.webp']), path.join(pg, 'index.html'));
    assert.equal(bad.length, 1); assert.equal(bad[0].check, 'photo-band'); assert.equal(bad[0].sev, 'FAIL');
    assert.match(bad[0].msg, /1 photograph on the page not through the grade \(photo-f9-1280\.webp/);
    assert.deepEqual(st.ungradedFindings(PG(['photo-f1-960.webp', 'photo-f2-1280.webp']), path.join(pg, 'index.html')), []);
    assert.deepEqual(st.ungradedFindings(PG(['photo-f9-1280.webp']), path.join(work, 'nowhere', 'index.html')), [], 'a page with no grade record is not judged');
    ok('item 10: photo-band FAILs a photograph missing from the grade record, passes the graded set, leaves a page with no record alone');
  }
} catch (e) { failed = e; }
finally {
  if (chrome) await chrome.b.close();
  for (const s of servers) s.close();
  try { fs.rmSync(work, { recursive: true, force: true }); } catch { /* held */ }
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean11-b: all passed');

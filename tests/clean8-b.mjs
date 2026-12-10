#!/usr/bin/env node
// clean8-b (clean-8 Part B, 10 Dec, from round 24): one grade, words on every screen.
//   item 1  one grade, made by the skill: photos.mjs fetch grades the folder it writes into the plan's one light (a
//           warm daylight plan beside --out): a golden frame (b* 30) and a cold one (b* under 0) come into the warm
//           window with the two inside it, the originals kept byte for byte in assets/img/original with grade.json,
//           every width of a photograph graded alike; grading twice is grading once; --undo puts the originals back;
//           --no-grade leaves the files as they come; photos.mjs grade takes the client's own file; a cut-out on studio
//           white keeps its white on a low-light page (and stays outside it); the gate's photo-band FAILs one
//           photograph outside the graded window (the r24 Kalkhof sauna and eggs passed the old band); the plan's
//           one light line names the grade
//   item 2  words on every screen: wordless-screen (walked half a screen a step at 1440, motion on) FAILs a stub-and-hill
//           fixture (a stub of a picture, then a hill photograph whose line stands only at its foot) and the kit's
//           shrink opening with its heading held back until the picture lands (r24 Osteria f2), and passes a clean page
//           and the kit's openings as they ship (the landing heading by half the move); a held stage whose words leave
//           before the next beat's arrive FAILs (r24 Feld f3), the kit's chapter-half and backdrop-statements pass;
//           the opening's heading is in by half the move and its other words wait for the landing
//   item 3  the fade through grey: the kit's day-journey ground path between two warm grounds (r24 Osteria's cream, its
//           surface and its dark brown; a sand and an espresso; a cream and a terracotta brown) keeps chroma .02 or
//           more and a hue of 55 to 100 degrees at every mid-tone, its ends as set; a grey page stays grey; ground-grey
//           FAILs the old OKLab path (r24 f7's grey) and passes the kit's; the clock's hand clears the hour labels
//   item 4  the gate's mismeasures: motion-big counts a cut-out render's own pixels (a held column of transparent lamp
//           renders lit, dimmed and low passes, the same render held still does not; r24 Nordlicht); the subject check
//           reads German and French titles (r24 Kalkhof's hero "Bauernhaus Riedern 3" on a farm guesthouse passes) and
//           WARNs, never FAILs, a hero title in another language it cannot read, an English off-subject hero still
//           FAILs; a console's "$" prompt is no price placeholder (r24 Tracewell) while a "$" alone in a price still is;
//           one rule lifts the primary on a dark page, in the nav and the dark sections alike (r24 Tracewell's #ff6742
//           kept everywhere, a deep accent lifted everywhere): no button-styles FAIL
//   TASTE_SKILL_TMP=<dir> node tests/clean8-b.mjs [--only 1,2,3,4]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const assets = path.join(skill, 'assets');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean8b-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const env = { ...process.env, TASTE_SKILL_RECENT: 'off' };
const node = (script, args, opts = {}) => spawnSync(process.execPath, [path.join(skill, 'scripts', script), ...args], { cwd: work, encoding: 'utf8', env, ...opts });
const hasFfmpeg = (() => { try { return spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0; } catch { return false; } })();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// one Chrome told it is Chrome (the kit's motion keeps still for a headless browser, as the gate's live tab), on a site
// folder whose assets are the skill's own (a junction)
let chrome = null, server = null;
const browser = async () => {
  if (chrome) return chrome;
  const site = path.join(work, 'site');
  fs.mkdirSync(site, { recursive: true });
  fs.symlinkSync(assets, path.join(site, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
  server = createStaticServer(site, { page: path.join(site, 'index.html') });
  const port = await listenLocal(server, 5621, 5629);
  const b = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  await b.ready;
  const ua = String((await b.call('Browser.getVersion', {})).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
  const open = async (file, html) => {
    if (html) fs.writeFileSync(path.join(site, file), html);
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p = {}) => b.call(m, p, sessionId, 300000);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setUserAgentOverride', { userAgent: ua });
    await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await S('Page.navigate', { url: 'http://127.0.0.1:' + port + '/' + file });
    const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; i < 100; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await ev('(async () => { try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch {} document.documentElement.style.scrollBehavior = "auto"; await new Promise((r) => setTimeout(r, 1200)); return 1; })()');
    return { ev, send: S, close: () => b.call('Target.closeTarget', { targetId }) };
  };
  chrome = { b, open, site };
  return chrome;
};

let failed = null;
try {
  // ---------------------------------------------------------------- item 1: one grade, made by the skill
  if (want(1)) {
    if (!hasFfmpeg) { console.log('skip - item 1: ffmpeg is not on the path'); }
    else {
      const band = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'photo-band.mjs')).href);
      const photos = await import(pathToFileURL(path.join(skill, 'scripts', 'photos.mjs')).href);
      const study = await import(pathToFileURL(path.join(skill, 'scripts', 'study-checks.mjs')).href);
      const LIB = JSON.parse(fs.readFileSync(path.join(assets, 'photos', 'photos.json'), 'utf8'));
      const byId = new Map(LIB.photos.map((p) => [p.id, p]));
      const warmDay = { light: 'day', temp: 'warm' };
      // two out of the warm window (a golden kitchen drawer, a cold rye loaf) and two inside it, all daylight frames
      const OUT = ['m62119968', 'm61664789'], IN = ['m162973523', 'm61845603'];
      for (const id of [...OUT, ...IN]) assert(byId.get(id)?.files, id + ' is a library frame on disk');
      const site = path.join(work, 'grade-site');
      fs.mkdirSync(path.join(site, '.taste-skill'), { recursive: true });
      fs.writeFileSync(path.join(site, '.taste-skill', 'plan.json'), JSON.stringify({ grade: { id: 'warm', temp: 6, sat: 1, light: 'day' } }));
      const r = node('photos.mjs', ['fetch', [...OUT, ...IN].join(','), '--out', site, '--hero', IN[1]]);
      assert.equal(r.status, 0, 'fetch: ' + r.stdout + r.stderr);
      assert(/graded into the page's one light \(daylight, warm\)/.test(r.stdout), 'fetch grades what it writes:\n' + r.stdout);
      const img = path.join(site, 'assets', 'img'), orig = path.join(img, 'original');
      const cred = JSON.parse(fs.readFileSync(path.join(img, 'credits.json'), 'utf8'));
      const mainOf = (id) => cred.photos.find((c) => c.id === id).file;
      const before = {}, after = {};
      for (const id of [...OUT, ...IN]) { before[id] = photos.fileLight(path.join(orig, mainOf(id))) || photos.fileLight(path.join(img, mainOf(id))); after[id] = photos.fileLight(path.join(img, mainOf(id))); }
      for (const id of OUT) assert(band.outOfBand(before[id], warmDay, true), `${id} was outside the warm window before (b* ${before[id].bstar})`);
      for (const id of [...OUT, ...IN]) assert.equal(band.outOfBand(after[id], warmDay, true), '', `${id} is inside the band after the grade (b* ${after[id].bstar}, L* ${after[id].lstar})`);
      const bs = [...OUT, ...IN].map((id) => after[id].bstar);
      assert(Math.max(...bs) - Math.min(...bs) < 10, 'the graded set spans under photo-grade\'s 10 b*: ' + bs.join(', '));
      // the originals, byte for byte the library's files (the hero's phone crop is fetch's own: kept as written)
      for (const id of [...OUT, ...IN]) for (const n of cred.photos.find((c) => c.id === id).files) assert(fs.existsSync(path.join(orig, n)), 'the original of ' + n + ' is kept');
      const libFile = (id, w) => path.join(assets, 'photos', byId.get(id).files.find((f) => f.w === w).file);
      assert(fs.readFileSync(path.join(orig, 'photo-' + OUT[0] + '-1200.webp')).equals(fs.readFileSync(libFile(OUT[0], 1200))), 'the original is the library file');
      assert(!fs.readFileSync(path.join(img, 'photo-' + OUT[0] + '-1200.webp')).equals(fs.readFileSync(libFile(OUT[0], 1200))), 'the page\'s file is graded');
      const gj = JSON.parse(fs.readFileSync(path.join(orig, 'grade.json'), 'utf8'));
      assert.equal(gj.band, 'day,warm'); assert.equal(gj.photos.length, 4);
      // every width of one photograph graded alike: the 300 and the 1200 of the golden drawer read within 1.5 b*
      const w300 = photos.fileLight(path.join(img, 'photo-' + OUT[0] + '-300.webp'));
      assert(Math.abs(w300.bstar - after[OUT[0]].bstar) < 1.5, `the 300 is graded as the 1200 (${w300.bstar} against ${after[OUT[0]].bstar})`);
      ok(`fetch grades the folder into the warm daylight band: ${OUT.map((id) => `${id} b* ${before[id].bstar} -> ${after[id].bstar}`).join(', ')}; ${IN.map((id) => `${id} ${before[id].bstar} -> ${after[id].bstar}`).join(', ')}; the originals kept byte for byte with grade.json`);

      // grading twice is grading once (from the originals); --undo puts them back; --no-grade leaves them as they come
      const g2 = node('photos.mjs', ['grade', '--out', site]);
      assert.equal(g2.status, 0, g2.stdout + g2.stderr);
      for (const id of OUT) { const m = photos.fileLight(path.join(img, mainOf(id))); assert(Math.abs(m.bstar - after[id].bstar) < 0.4 && Math.abs(m.lstar - after[id].lstar) < 0.4, `a second grade starts from the original: ${id} ${m.bstar} against ${after[id].bstar}`); }
      const u = node('photos.mjs', ['grade', '--out', site, '--undo']);
      assert.equal(u.status, 0, u.stdout + u.stderr);
      assert(fs.readFileSync(path.join(img, 'photo-' + OUT[0] + '-1200.webp')).equals(fs.readFileSync(libFile(OUT[0], 1200))), '--undo puts the original back');
      assert(!fs.existsSync(orig), '--undo leaves no original folder');
      const plain = path.join(work, 'plain-site');
      fs.mkdirSync(path.join(plain, '.taste-skill'), { recursive: true });
      fs.writeFileSync(path.join(plain, '.taste-skill', 'plan.json'), JSON.stringify({ grade: { id: 'warm', temp: 6, sat: 1, light: 'day' } }));
      const n = node('photos.mjs', ['fetch', OUT[0], '--out', plain, '--no-grade']);
      assert.equal(n.status, 0, n.stdout + n.stderr);
      assert(!/graded into/.test(n.stdout) && fs.readFileSync(path.join(plain, 'assets', 'img', 'photo-' + OUT[0] + '-1200.webp')).equals(fs.readFileSync(libFile(OUT[0], 1200))), '--no-grade leaves the file as it came');
      ok('grading twice is grading once (from the originals); --undo puts the originals back; --no-grade leaves the files as they come');

      // the client's own file (no credits.json): named after grade, with --band
      const own = path.join(work, 'own-site'), ownImg = path.join(own, 'assets', 'img');
      fs.mkdirSync(ownImg, { recursive: true });
      fs.copyFileSync(libFile(OUT[1], 1200), path.join(ownImg, 'loaves-1200.webp'));
      fs.copyFileSync(libFile(OUT[1], 1200), path.join(ownImg, 'other.webp'));
      const c = node('photos.mjs', ['grade', '--out', own, '--band', 'day,warm', path.join(ownImg, 'loaves-1200.webp')]);
      assert.equal(c.status, 0, c.stdout + c.stderr);
      assert.equal(band.outOfBand(photos.fileLight(path.join(ownImg, 'loaves-1200.webp')), warmDay, true), '', 'the client\'s own file is graded into the band');
      assert(fs.readFileSync(path.join(ownImg, 'other.webp')).equals(fs.readFileSync(libFile(OUT[1], 1200))), 'a file not named is left alone');
      assert.notEqual(node('photos.mjs', ['grade', '--out', own]).status, 0, 'grade with no band and nothing to grade says so');
      ok('photos.mjs grade takes the client\'s own file by name (with --band) and leaves the rest alone');

      // a cut-out on studio white keeps its white on a low-light page, and stays outside the band (swap or cut out)
      const white = LIB.photos.find((p) => p.files && band.onWhite(p) && !p.weak && p.files.some((f) => f.w === 1200));
      const low = path.join(work, 'low-site'), lowImg = path.join(low, 'assets', 'img');
      fs.mkdirSync(lowImg, { recursive: true });
      fs.copyFileSync(path.join(assets, 'photos', white.files.find((f) => f.w === 1200).file), path.join(lowImg, 'nest-1200.webp'));
      const w0 = photos.fileLight(path.join(lowImg, 'nest-1200.webp'));
      const lw = node('photos.mjs', ['grade', '--out', low, '--band', 'low,warm', path.join(lowImg, 'nest-1200.webp')]);
      const w1 = photos.fileLight(path.join(lowImg, 'nest-1200.webp'));
      assert(Math.abs(w1.lstar - w0.lstar) < 2 && band.onWhite(w1), `the studio white is kept (L* ${w0.lstar} -> ${w1.lstar}, white ${w1.white})`);
      assert(lw.status !== 0 && /still outside the page's one light/.test(lw.stdout), 'grade names the cut-out it cannot bring into low light:\n' + lw.stdout);
      ok(`a cut-out on studio white (${white.id}) keeps its white on a low-light page and is named as still outside the band`);

      // the gate: photo-band FAILs one photograph outside the graded window (r24 Kalkhof: the sauna at b* 33 and the
      // eggs at -1 both passed the old band); a graded set passes; the old rule (pick's) still lets the sauna through
      const ph = (src, light) => ({ src, sel: 'figure', L: light.lstar, a: 0, b: light.bstar, C: 10, light });
      const sauna = ph('sauna.webp', { lstar: 53.9, bstar: 33.3, white: 0, dark: 0.05, edge: 0, clear: 0 });
      const eggs = ph('eggs.webp', { lstar: 51.1, bstar: -1.1, white: 0.02, dark: 0.21, edge: 0.02, clear: 0 });
      const room = ph('room.webp', { lstar: 57, bstar: 7, white: 0.1, dark: 0.1, edge: 0.1, clear: 0 });
      assert.equal(band.outOfBand(sauna.light, warmDay), '', 'pick\'s rule lets the sauna through (the grade brings it in)');
      const one = study.bandFindings({ photos: [room, room, sauna] }, warmDay);
      assert(one.length === 1 && one[0].sev === 'FAIL' && /sauna\.webp: too golden \(b\* 33\.3/.test(one[0].msg), 'one photograph outside the graded band FAILs: ' + JSON.stringify(one));
      const cold = study.bandFindings({ photos: [room, eggs] }, warmDay);
      assert(cold.length === 1 && cold[0].sev === 'FAIL' && /eggs\.webp: cold/.test(cold[0].msg) && /photos\.mjs grade/.test(cold[0].fix), 'a cold frame on a warm page FAILs, and the fix names the grade: ' + JSON.stringify(cold));
      assert.deepEqual(study.bandFindings({ photos: [room, ph('g.webp', { ...sauna.light, bstar: 14.4 }), ph('e.webp', { ...eggs.light, bstar: 5.7 })] }, warmDay), [], 'the graded set passes');
      ok('photo-band FAILs one photograph outside the graded window (the r24 sauna at b* 33, the eggs at -1), the fix names photos.mjs grade; the graded set passes');

      // the plan's one light line names the grade
      assert(/fetch grades each into it, photos\.mjs grade --out \. for the client/.test(band.bandLine(warmDay)), band.bandLine(warmDay));
      ok('the plan\'s one light line names the grade step');
    }
  }
  // ---------------------------------------------------------------- item 2: words on every screen
  if (want(2)) {
    const study = await import(pathToFileURL(path.join(skill, 'scripts', 'study-checks.mjs')).href);
    const { open } = await browser();
    const run = async (file, html, fn = 'wordless') => {
      const t = await open(file, html);
      try {
        if (fn === 'wordless') { const X = await t.ev('(' + study.wordlessWalk.toString() + ')()'); return { X, F: study.wordlessFindings(X) }; }
        const X = await t.ev('(' + study.stageBeatsWalk.toString() + ')()'); return { X, F: study.stageBeatFindings(X) };
      } finally { await t.close(); }
    };
    const say = (F) => F.map((f) => `${f.sev} ${f.check}: ${f.msg}`).join(' | ');
    const steps = (X) => X.steps.map((s) => s.at + (s.words ? '+' : '-')).join(' ');
    const shell = (body, css = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Kalkhof: farm rooms in the Swabian Jura</title><style>body{margin:0;font:18px/1.5 system-ui;background:#f4efe6;color:#1d1c1a} .nav{position:fixed;top:0;left:0;right:0;height:64px;display:flex;gap:24px;align-items:center;padding:0 48px;background:#f4efe6;z-index:5;font-size:14px} main>section{box-sizing:border-box;position:relative} h1{font-size:64px;margin:0} h2{font-size:44px;margin:0} img{display:block}${css}</style></head><body><header class="nav"><a href="#top">Kalkhof</a><a href="#rooms">Rooms</a><a href="#book">Book a stay</a></header><main id="top">${body}</main></body></html>`;
    const pic = (id) => 'assets/photos/img/' + id + '-1200.webp';
    // a clean page: every section's words on the screen with its picture
    const clean = shell(`<section style="min-height:100vh;padding:160px 64px"><h1>Wake up where breakfast grows</h1><p>Eight farm rooms in the Swabian Jura.</p></section>
${['Rooms from 120 a night', 'Eggs at 7:30, the sauna at 16:00', 'Open when the Jura is white', 'An hour south of Stuttgart'].map((h, i) => `<section style="min-height:100vh;padding:120px 64px;display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center"><div><h2>${h}</h2><p>One line of what happens there, at reading size.</p></div><img src="${pic('m62122014')}" alt="" style="width:100%;height:520px;object-fit:cover"></section>`).join('\n')}`);
    const C = await run('clean.html', clean);
    assert.deepEqual(C.F, [], 'a clean page passes: ' + steps(C.X) + ' ' + say(C.F));
    // the stub and the hill (r24 Kalkhof f9): a stub of a picture over a dark ground, then a hill photograph a screen and
    // a half tall whose line stands only at its foot
    const stub = shell(`<section style="min-height:100vh;padding:160px 64px"><h1>Wake up where breakfast grows</h1><p>Eight farm rooms in the Swabian Jura.</p></section>
<section style="min-height:100vh;padding:120px 64px;display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center;background:#2b2c27;color:#fff"><img src="${pic('m62047006')}" alt="" style="width:100%;height:600px;object-fit:cover"><div><h2>Open when the Jura is white</h2><p>We are open every week of the year.</p></div></section>
<section style="height:60vh;background:#2b2c27"><img src="${pic('m62122014')}" alt="" style="width:40%;height:30vh;object-fit:cover"></section>
<section style="height:150vh"><img src="${pic('m61908700')}" alt="" style="width:100%;height:100%;object-fit:cover"><div style="position:absolute;left:64px;bottom:48px;color:#fff"><h2>An hour south of Stuttgart</h2></div></section>
<section style="min-height:100vh;padding:120px 64px"><h2>Pick the morning you wake up here</h2><p>From 120 a night for two with breakfast.</p></section>`);
    const St = await run('stub.html', stub);
    const sf = St.F.filter((f) => f.check === 'wordless-screen');
    assert(sf.length === 1 && sf[0].sev === 'FAIL' && /steps in a row with no line of text of 16px or more/.test(sf[0].msg), 'the stub and the hill FAIL wordless-screen: ' + steps(St.X) + ' ' + say(St.F));
    ok(`wordless-screen: a clean page passes (${steps(C.X)}); the stub and the hill FAIL (${steps(St.X)}): ${sf[0].msg.slice(0, 110)}`);

    // the openings: the kit as it ships brings the landing heading in by half the move; held back to the landing (the
    // r24 timing, 0.85) the shrink FAILs
    const demo = (id) => fs.readFileSync(path.join(assets, 'openings', 'demo', id + '.html'), 'utf8').replace(/(href|src|srcset)="([^"]*)"/g, (m, a, v) => a + '="' + v.split(', ').map((u) => u.replace(/^\.\.\/\.\.\//, 'assets/').replace(/^\.\.\//, 'assets/openings/').replace(/^demo\.css/, 'assets/openings/demo/demo.css')).join(', ') + '"');
    const late = demo('shrink-into-intro').replace('</head>', '<style>html.op-on [data-op-next]:not([data-op-landed]) :is(.op-intro__text, .op-chapter__text) > * { visibility: hidden !important; opacity: 0 !important; }</style></head>');
    const L = await run('late.html', late);
    assert(L.F.some((f) => f.check === 'wordless-screen' && f.sev === 'FAIL'), 'the shrink with its words held to the landing FAILs: ' + steps(L.X) + ' ' + say(L.F));
    const shown = {};
    for (const id of ['shrink-into-intro', 'camera-push', 'reel-from-words', 'sheet-rises', 'object-assembles']) {
      const R = await run(id + '.html', demo(id));
      assert.deepEqual(R.F, [], `the ${id} demo passes wordless-screen: ${steps(R.X)} ${say(R.F)}`);
      shown[id] = steps(R.X);
    }
    // the heading in by half the move, its other words only once the picture has landed (and none by 0.32 screen)
    const t = await open('shrink-into-intro.html');
    try {
      const at = (screens) => t.ev(`(async () => { scrollTo(0, Math.round(${screens} * innerHeight)); await new Promise((r) => setTimeout(r, 1300)); const n = document.querySelector('[data-op-next]'), h = n.querySelector('.op-intro__text > h2'), p = n.querySelector('.op-intro__text > p'), v = (e) => getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > 0.9; return { p: +getComputedStyle(n).getPropertyValue('--op-p'), heading: v(h), text: v(p), box: getComputedStyle(n.querySelector('.op-intro__text')).visibility }; })()`);
      const a = await at(0.32), b = await at(0.8), c = await at(1.35);
      assert(!a.heading && !a.text && a.box === 'hidden', 'nothing of the intro by 0.32 screen: ' + JSON.stringify(a));
      assert(b.p >= 0.5 && b.p < 0.85 && b.heading && !b.text, 'the heading by half the move, the picture still travelling, the rest waiting: ' + JSON.stringify(b));
      assert(c.p >= 0.85 && c.heading && c.text, 'the other words once the picture has landed: ' + JSON.stringify(c));
    } finally { await t.close(); }
    ok(`the openings: the shrink held to its landing (r24) FAILs (${steps(L.X)}); as shipped every opening passes (${Object.entries(shown).map(([k, v]) => k + ' ' + v).join('; ')}); the intro's heading by half the move, its other words once landed`);

    // held stages: a hold whose words leave before the next beat's arrive (sections taller than the screen, words at
    // their middle) FAILs in stage-beats' walk; the kit's chapter-half and backdrop-statements pass
    const gap = shell(`<section style="min-height:100vh;padding:160px 64px"><h1>Four architects in Vienna</h1><p>Small public buildings in timber and reused brick.</p></section>
<div data-ar-track data-ar-steps id="chapters" style="position:relative">
  <div style="position:sticky;top:0;height:100vh;width:50%;overflow:clip"><img src="${pic('m62122014')}" alt="" style="width:100%;height:100%;object-fit:cover"></div>
  ${['Linz kept its old brewery', 'Timber cut to the old walls', 'A room for every instrument'].map((h, i) => `<section data-ar-step="${i}" class="gapstep" style="min-height:170vh;display:grid;align-items:center;margin-left:50%;padding:0 64px${i === 0 ? ';margin-top:-100vh' : ''}"><div class="wrap"><h2>${h}</h2><p>One line of what the chapter says.</p></div></section>`).join('')}
</div>
<section style="min-height:100vh;padding:120px 64px"><h2>Bring the people who will use it</h2></section>
<script type="module" src="assets/system.js"></script><script defer src="assets/architecture/architecture.js"></script>`, ' .ar-on .gapstep:not(.is-on) > .wrap{opacity:0} .gapstep > .wrap{transition:opacity 300ms}');
    const G = await run('gap.html', gap, 'beats');
    const gf = G.F.filter((f) => f.check === 'wordless-screen');
    assert(gf.length === 1 && gf[0].sev === 'FAIL' && /no beat's words on the screen at \d+ resting step/.test(gf[0].msg), 'a hold with an empty step between beats FAILs: ' + say(G.F) + ' ' + JSON.stringify(G.X.tracks.map((x) => [x.shown, x.empty])));
    const kitDemo = (id) => fs.readFileSync(path.join(assets, 'architecture', 'demo', id + '.html'), 'utf8').replace(/(href|src|srcset)="([^"]*)"/g, (m, a, v) => a + '="' + v.split(', ').map((u) => u.replace(/^\.\.\/\.\.\//, 'assets/').replace(/^\.\.\//, 'assets/architecture/').replace(/^demo\.css/, 'assets/architecture/demo/demo.css')).join(', ') + '"');
    const held = {};
    for (const id of ['chapter-half', 'backdrop-statements', 'held-column']) {
      const K = await run('ar-' + id + '.html', kitDemo(id), 'beats');
      const T = K.X.tracks[0];
      assert(T && T.empty.filter((e) => e.k > T.shown[0] && e.k < T.shown.at(-1)).length === 0 && !K.F.some((f) => f.sev === 'FAIL'), `the kit's ${id} shows a beat's words at every resting step of its hold: ${say(K.F)} ${JSON.stringify(T)}`);
      held[id] = T.shown.length + ' of ' + T.steps;
    }
    ok(`held stages: words that leave before the next beat's arrive FAIL (${gf[0].msg.slice(0, 90)}); the kit's ${Object.entries(held).map(([k, v]) => k + ' ' + v).join(', ')} resting steps with a beat's words`);
  }
  // ---------------------------------------------------------------- item 3: the fade through grey
  if (want(3)) {
    const study = await import(pathToFileURL(path.join(skill, 'scripts', 'study-checks.mjs')).href);
    const { open } = await browser();
    const PATHS = [['r24 Osteria', '#f4f2ee', '#e0deda', '#261e1b'], ['sand to espresso', '#f3ece0', '#e6dccb', '#2a1f17'], ['cream to terracotta brown', '#faf5ee', '#efe4d4', '#3a2418'], ['grey', '#f2f2f2', '#cccccc', '#141414']];
    const N = 21;
    // (each swatch is an .ar-day of its own at its own --ar-p: the path's custom properties are computed where they are set)
    const rows = PATHS.map(([n, a, b, c]) => `<p class="row" data-n="${n}">${Array.from({ length: N }, (_, i) => `<span class="ar-day" style="--ar-p:${(i / (N - 1)).toFixed(3)};--ar-day-a:${a};--ar-day-b:${b};--ar-day-c:${c}"></span>`).join('')}</p>`).join('');
    const sw = `<!doctype html><html lang="en" class="ar-on"><head><meta charset="utf-8"><title>day path</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/architecture/architecture.css"><style>.row{display:flex;margin:0} .row>.ar-day{display:block!important;width:40px;height:40px;padding:0!important}</style></head><body>${rows}</body></html>`;
    const t = await open('day-path.html', sw);
    let P;
    try {
      // each swatch's ground as sRGB (a 1px canvas reads any colour the browser computes)
      P = await t.ev(`[...document.querySelectorAll('.row')].map((r) => ({ n: r.dataset.n, g: [...r.children].map((e) => { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d'); x.fillStyle = getComputedStyle(e).backgroundColor; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); }) }))`);
    } finally { await t.close(); }
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const out = [];
    for (const [k, [n, a, , c]] of PATHS.entries()) {
      const g = P[k].g.map((rgb) => ({ rgb, ...study.oklchOf(rgb) }));
      const near = (x, y) => x.every((v, i) => Math.abs(v - y[i]) <= 2);
      assert(near(g[0].rgb, hex(a)) && near(g.at(-1).rgb, hex(c)), `${n}: the path keeps its ends (${g[0].rgb} ${g.at(-1).rgb})`);
      const mid = g.filter((q) => q.l >= 0.35 && q.l <= 0.82);
      if (n === 'grey') { assert(g.every((q) => q.c < 0.004), 'a grey path stays grey: ' + g.map((q) => q.c.toFixed(4)).join(' ')); continue; }
      assert(mid.length >= 4, n + ': the path has mid-tones');
      const low = mid.filter((q) => q.c < 0.02 || q.h < 55 || q.h > 100);
      assert.equal(low.length, 0, `${n}: a mid-tone under the chroma floor or off the warm hue: ${low.map((q) => `L ${q.l.toFixed(2)} C ${q.c.toFixed(3)} h ${q.h.toFixed(0)}`).join('; ')}`);
      out.push(`${n} C ${Math.min(...mid.map((q) => q.c)).toFixed(3)} to ${Math.max(...mid.map((q) => q.c)).toFixed(3)} at L .35 to .82`);
    }
    ok('the day-journey path holds the hue between two warm grounds: ' + out.join('; ') + '; a grey path stays grey');

    // ground-grey and the clock's hand on a held evening (r24 Osteria's palette and hours): the kit's path passes, the
    // old OKLab mix FAILs; the hand never sits on a label it leaves visible
    const pal = '--p-bg:#f4f2ee;--p-surface:#e0deda;--p-ink:#261e1b;--p-muted:#454545;--p-accent:#456f3a;--p-accent-ink:#fff;--p-action:#261e1b;--p-action-ink:#fff;--p-inv-bg:#261e1b;--p-inv-surface:#3d3532;--p-inv-ink:#f4f2ee;--p-inv-muted:#c8c8c8;--p-inv-action:#f4f2ee;--p-inv-action-ink:#261e1b';
    const pics = ['m61755721', 'm61732695', 'm61911937', 'm62125591'], hours = [['18:00', 'A short menu, new every week'], ['19:00', 'About 120 natural wines'], ['20:00', 'The whole room seats forty'], ['21:00', 'Bring fourteen and shut the door']];
    const evening = (extra) => `<!doctype html><html lang="en" data-architecture="day-journey"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Osteria Lume: an evening</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/layout/layout.css"><link rel="stylesheet" href="assets/architecture/architecture.css"><style>:root{${pal};--font-display:system-ui;--font-text:system-ui} .ar-day{--ar-day-a:var(--p-bg);--ar-day-b:var(--p-surface);--ar-day-c:var(--p-inv-bg)} ${extra}</style></head><body>
<header class="nav"><div class="wrap nav__bar"><a class="nav__logo" href="#top">Osteria Lume</a></div></header><main id="top"><section class="hero" style="min-height:100vh;padding:160px 64px"><h1>Come hungry at six</h1><p>Pasta kitchen and wine bar in Leipzig.</p></section>
<div class="ar-day" id="evening" data-ar-track data-ar-steps data-ar-from="18" data-ar-to="21"><div class="ar-stage ar-day__stage">${pics.map((p, i) => `<figure class="ar-plate" data-ar-state="${i}"><img src="assets/photos/img/${p}-1200.webp" alt=""></figure>`).join('')}<div class="ar-day__bar" aria-hidden="true"><div>${hours.map(([h]) => `<span>${h}</span>`).join('')}<span class="ar-day__hand" data-ar-clock></span></div></div></div>${hours.map(([h, w], i) => `<section class="ar-hour ar-step" id="h${i}" data-ar-step="${i}"><div class="ar-hour__text"><h2><span class="ar-hour__time">${h}</span> ${w}</h2><p>One or two sentences with a fact.</p></div></section>`).join('')}</div>
<section style="min-height:100vh;padding:120px 64px;background:#261e1b;color:#f4f2ee"><h2>Pick an evening</h2></section></main><script type="module" src="assets/system.js"></script><script defer src="assets/architecture/architecture.js"></script></body></html>`;
    const walk = async (file, html) => { const w = await open(file, html); try { const X = await w.ev('(' + study.stageBeatsWalk.toString() + ')()'); return { X, F: study.stageBeatFindings(X) }; } finally { await w.close(); } };
    const K = await walk('evening.html', evening(''));
    assert(!K.F.some((f) => f.sev === 'FAIL'), 'the kit\'s held evening passes stage-beats, wordless-screen and ground-grey: ' + K.F.map((f) => f.check + ': ' + f.msg).join(' | '));
    const O = await walk('evening-old.html', evening('.ar-on .ar-day{--ar-day-now:var(--ar-day-mix)}'));
    const gg = O.F.filter((f) => f.check === 'ground-grey');
    assert(gg.length === 1 && gg[0].sev === 'FAIL' && /neutral grey between warm grounds/.test(gg[0].msg), 'the old OKLab path FAILs ground-grey: ' + O.F.map((f) => f.check + ': ' + f.msg).join(' | '));
    // the hand: at every quarter screen of the hold no label it covers (8px of air) is visible
    const h = await open('evening-hand.html', evening(''));
    let hits;
    try {
      hits = await h.ev(`(async () => { const tr = document.querySelector('#evening'), y0 = tr.getBoundingClientRect().top + scrollY, y1 = y0 + tr.offsetHeight - innerHeight, out = [];
        for (let y = y0; y <= y1; y += innerHeight / 4) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 450));
          const hand = document.querySelector('[data-ar-clock]').getBoundingClientRect(), at = +(scrollY / innerHeight).toFixed(2);
          for (const s of document.querySelectorAll('.ar-day__bar span:not(.ar-day__hand)')) { const q = s.getBoundingClientRect(), op = +getComputedStyle(s).opacity; if (op > 0.3 && q.right > hand.left - 2 && q.left < hand.right + 2) out.push(at + ' ' + s.textContent); }
          out.push(at + ':ok'); }
        return out; })()`);
    } finally { await h.close(); }
    const clash = hits.filter((x) => !/:ok$/.test(x));
    assert(clash.length === 0 && hits.length >= 8, 'the hand clears the hour labels: ' + JSON.stringify(hits));
    ok(`the held evening: the kit's path passes ground-grey (${K.X.tracks[0].grounds.length} resting steps), the old OKLab mix FAILs it (${gg[0].msg.slice(0, 90)}); the hand clears the labels at ${hits.length} resting steps`);
  }
  // ---------------------------------------------------------------- item 4: the gate's mismeasures
  if (want(4)) {
    const M = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'motion-stage.mjs')).href);
    const subj = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'photo-subject.mjs')).href);
    const { open, site } = await browser();
    // (a) a held column of transparent lamp renders (a cut-out: the lamp's shade, stem and foot on no ground), only the
    // lamp's own pixels change: lit, half, low. Drawn here as PNGs (zlib), 600 x 600
    const zlib = await import('node:zlib');
    const png = (w, h, px) => { const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
      const crc = (buf) => { let c = -1; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
      const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
      const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
      const raw = Buffer.alloc(h * (w * 4 + 1)); for (let y = 0; y < h; y++) px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
      return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]); };
    const lamp = (lvl) => { const W = 600, px = Buffer.alloc(W * W * 4);
      const put = (x0, y0, x1, y1, c, ell) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (ell && ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2 + ((y - (y0 + y1) / 2) / ((y1 - y0) / 2)) ** 2 > 1) continue; const i = (y * W + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; } };
      const glow = [Math.round(255 * (0.35 + 0.65 * lvl)), Math.round(214 * (0.3 + 0.7 * lvl)), Math.round(150 * (0.25 + 0.75 * lvl))];
      put(292, 190, 308, 530, [168, 170, 172]); put(220, 520, 380, 555, [150, 152, 154], true); put(190, 150, 410, 210, [185, 187, 189]);
      put(220, 200, 380, 220, glow); put(235, 522, 365, 550, glow, true); return png(W, W, px); };
    [1, 0.55, 0.2].forEach((l, i) => fs.writeFileSync(path.join(site, `lamp-${i}.png`), lamp(l)));
    const held = (still) => fs.readFileSync(path.join(assets, 'architecture', 'demo', 'held-column.html'), 'utf8')
      .replace(/(href|src|srcset)="([^"]*)"/g, (m, a, v) => a + '="' + v.split(', ').map((u) => u.replace(/^\.\.\/\.\.\//, 'assets/').replace(/^\.\.\//, 'assets/architecture/').replace(/^demo\.css/, 'assets/architecture/demo/demo.css')).join(', ') + '"')
      .replace(/(<figure class="ar-plate" data-ar-state="(\d)">)<img [^>]*>/g, (m, f, n) => `${f}<img src="lamp-${still ? 0 : n}.png" alt="The lamp at one light level" width="600" height="600" data-source="render" style="object-fit:contain">`)
      .replace('<section class="ar-hold" id="rooms"', '<section class="ar-hold ground-inverse" id="rooms"');
    const big = async (file, html) => { const t = await open(file, html); try { const X = await M.bigMoments({ eval: t.ev, send: t.send }, { max: 3 }); return X.stages; } finally { await t.close(); } };
    const lit = await big('lamp.html', held(false)), still = await big('lamp-still.html', held(true));
    const L = lit.find((s) => s.track), S = still.find((s) => s.track);
    assert(L && L.render && L.render.boxes >= 1 && M.bigEnough(L), 'the lamp renders lit, half and low make the big moment by their own pixels: ' + JSON.stringify(lit.map((s) => ({ sel: s.sel, area: s.area, share: s.share, render: s.render }))));
    assert(S && !M.bigEnough(S) && S.share < 0.1, 'the same render held still is no big moment: ' + JSON.stringify(still.map((s) => ({ sel: s.sel, share: s.share, render: s.render }))));
    ok(`motion-big: the transparent lamp renders count by their own pixels (${Math.round(L.render.own * 100)}% of them change: share ${L.share} of a stage of ${L.area}); held still, ${S.share}`);

    // (b) the subject check reads German and French titles (r24 Kalkhof's hero)
    const sdir = path.join(work, 'subject'); fs.mkdirSync(path.join(sdir, 'assets', 'img'), { recursive: true });
    const cred = (id, title) => ({ id, file: `photo-${id}.webp`, files: [`photo-${id}.webp`], alt: title.replace(/_/g, ' '), page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title)}.jpg`, source: 'Wikimedia Commons' });
    const subjPage = (id) => `<!doctype html><html lang="en"><head><title>Kalkhof: farm rooms in the Swabian Jura</title></head><body><main><section class="hero"><img src="assets/img/photo-${id}.webp" alt="The farmhouse"><h1>Wake up where breakfast grows</h1></section></main></body></html>`;
    fs.writeFileSync(path.join(sdir, 'assets', 'img', 'credits.json'), JSON.stringify({ photos: [cred('f91058092', 'Bauernhaus_Riedern_3'), cred('f1', 'Fahrrad_am_Bahnhof_Ulm'), cred('f2', 'A_red_bicycle_by_the_station')] }));
    const notes = 'What it is: A farm guesthouse with eight rooms in the Swabian Jura, an hour south of Stuttgart.\nProducts: the farmhouse and its rooms with their beds, breakfast at the table (eggs, bread), the sauna in the old barn, the orchard.';
    const sev = (id) => subj.photoSubjectChecks(subjPage(id), sdir, { category: 'farm guesthouse stays', notes }).filter((f) => f.check === 'photo-off-subject').map((f) => f.sev);
    assert.deepEqual(sev('f91058092'), [], 'Bauernhaus (a farmhouse) is the farm guesthouse\'s subject');
    assert.deepEqual(sev('f1'), ['WARN'], 'a German title it cannot match WARNs in the hero, never FAILs');
    assert.deepEqual(sev('f2'), ['FAIL'], 'an English title of another subject in the hero still FAILs');
    ok(`photo-off-subject: "${subj.translated('Bauernhaus Riedern 3')}" read from "Bauernhaus Riedern 3" (no finding), a German title of another subject WARNs, an English one FAILs`);

    // (c) and (d) through consistency.mjs at 1440: a dark page with a console's "$" prompt, a price stub "$", the nav's
    // primary and a dark scene's primary: the prompt is no placeholder, the stub is; one primary look in the nav and the
    // scene (the orange kept, a deep accent lifted in both)
    const cdir = path.join(work, 'cons'); fs.mkdirSync(cdir, { recursive: true });
    fs.symlinkSync(assets, path.join(cdir, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
    const darkPage = (accent) => `<!doctype html><html lang="en" data-type="software" data-tone="dark" data-buttons="solid"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tracewell: request tracing for small teams</title>
<link rel="stylesheet" href="assets/system.css"><style>:root{--p-bg:#18191b;--p-surface:#303133;--p-ink:#eff0f1;--p-muted:#c1c1c1;--p-accent:${accent};--p-accent-ink:#000;--p-action:${accent};--p-action-ink:#000;--p-inv-bg:#eff0f1;--p-inv-surface:#dedfe0;--p-inv-ink:#18191b;--p-inv-muted:#3f3f3f;--p-inv-accent:#18191b;--p-inv-accent-ink:#fff;--p-inv-action:#18191b;--p-inv-action-ink:#fff;--font-display:system-ui;--font-text:system-ui;--font-mono:ui-monospace,Consolas,monospace}
body{background:var(--p-bg);color:var(--p-ink)} main>section{min-height:70vh;padding:120px 0} .con{display:flex;gap:16px;align-items:center;padding:20px;background:var(--p-surface)} .con__sig{font:500 20px/1 var(--font-mono)} .con code{font:500 22px/1.2 var(--font-mono)}</style></head><body>
<header class="nav"><div class="wrap nav__bar"><a class="nav__logo" href="#top">Tracewell</a><nav class="nav__links" aria-label="Main"><div class="nav__item"><a class="nav__link" href="#install">Install</a></div></nav><div class="nav__actions"><a class="btn btn--primary" href="#install">Install Tracewell</a></div></div></header>
<main id="top"><section class="hero" data-scene="quiet" data-tone="dark"><div class="wrap"><h1>Find the span that made it slow</h1><p>Open-source request tracing for teams of two to twenty.</p><a class="btn btn--primary" href="#install">Install Tracewell</a></div></section>
<section id="install" data-scene="quiet" data-tone="dark"><div class="wrap"><h2>One line installs it</h2><div class="tw-console con"><span class="con__sig" aria-hidden="true">$</span><code>npx tracewell init</code></div><p class="price-stub">$</p></div></section></main></body></html>`;
    const cons = async (name, html) => {
      fs.writeFileSync(path.join(cdir, name + '.html'), html);
      const r = await runCheck([path.join(skill, 'scripts', 'consistency.mjs'), path.join(cdir, name + '.html'), '--quick', '--type', 'software', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(cdir, 'profile-' + name), '--out', path.join(cdir, 'out-' + name), '--no-address', '--no-motion-hooks', '--no-area', '--no-story', '--no-choices', '--no-rules', '--no-study', '--no-phone2'], cdir, 480000);
      if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + String(r.error || r.stderr).slice(0, 600));
      const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
      return rep.widths.flatMap((w) => w.findings);
    };
    const t = await open('btn.html', darkPage('#1b34b0').replace(/assets\//g, 'assets/'));
    let fills;
    try { fills = await t.ev(`[...document.querySelectorAll('.btn--primary')].map((b) => getComputedStyle(b).backgroundColor)`); } finally { await t.close(); }
    assert(fills.length === 2 && new Set(fills).size === 1 && fills[0].startsWith('oklab(0.87'), 'a deep accent on a dark page is lifted in the nav and the scenes alike: ' + JSON.stringify(fills));
    const F1 = await cons('orange', darkPage('#ff6742'));
    const ph = F1.filter((f) => f.check === 'placeholder');
    assert(ph.length >= 1 && ph.every((f) => !/con__sig|tw-console/.test(f.sel || '')) && ph.some((f) => /price-stub/.test(f.sel || '')), 'the console\'s "$" is no placeholder, the price stub is: ' + JSON.stringify(ph.map((f) => [f.sel, f.msg])));
    const bs1 = F1.filter((f) => ['button-styles', 'same-action'].includes(f.check) && f.sev === 'FAIL');
    assert.deepEqual(bs1.map((f) => f.msg), [], 'the orange primary keeps one look in the nav and the dark scenes');
    const F2 = await cons('deep', darkPage('#1b34b0').replace('<p class="price-stub">$</p>', ''));
    const bs2 = F2.filter((f) => ['button-styles', 'same-action'].includes(f.check) && f.sev === 'FAIL');
    assert.deepEqual(bs2.map((f) => f.msg), [], 'a deep accent lifted in the nav and the dark scenes alike keeps one look');
    ok(`placeholder: the console's "$" passes, a "$" alone in a price FAILs; button-styles: the orange kept and a deep accent lifted (${fills[0]}) in the nav and the dark scenes alike, no FAIL`);
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
}
if (failed) { console.error(failed); process.exitCode = 1; }
else console.log('clean8-b: all passed');

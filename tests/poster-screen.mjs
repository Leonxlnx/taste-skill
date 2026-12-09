#!/usr/bin/env node
// poster-screen (fix-42 gate item 1, every screen a poster): study-checks.mjs's one-screen walk at 1440 x 900 between
// the hero and the footer, with a stand-in for consistency.mjs's tab context in one headless Chrome (server on 5541-5542).
//   bad:  small photographs floating in a dark held track (three screens of its scroll), a dark product window at full
//         size with small type, a menu list: more than a third of the screens have no poster: FAIL, each listed.
//   warn: one menu screen among five posters: WARN.
//   good: a full-bleed photograph with its words on it, a 16vw figure, a held stage whose picture fills the stage for
//         each screen of its scroll, a 40% picture beside its words, a photograph clipped to its frame: no finding.
//   TASTE_SKILL_TMP=<dir> node tests/poster-screen.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const { studyMod, posterFindings } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'study-checks.mjs')).href);
const ok = (m) => console.log('ok - ' + m);

// the verdict alone, without a browser
assert.deepEqual(posterFindings({ screens: [] }), [], 'no screens: nothing');
assert.deepEqual(posterFindings({ screens: [{ ok: true }, { ok: true }] }), [], 'all posters: nothing');
const one = posterFindings({ screens: [{ ok: true }, { ok: true }, { ok: false, f: 3, y: 1800, at: 2, pic: 0.2, picSel: 'img', vw: 3, textSel: 'h2', text: 'Menu' }, { ok: true }] });
assert(one.length === 1 && one[0].sev === 'WARN' && /at 2 screens \(1800px\): the largest picture img 20%, the largest type h2 "Menu" 3vw/.test(one[0].msg), 'one screen of four: WARN, named: ' + JSON.stringify(one));
const two = posterFindings({ screens: [{ ok: true }, { ok: false, f: 2, y: 900, at: 1, pic: 0, vw: 2, textSel: 'p', text: 'x', win: 0.6, winSel: '.app' }, { ok: false, f: 3, y: 1800, at: 2, pic: 0.1, picSel: 'img', vw: 0 }] });
assert(two[0].sev === 'FAIL' && /a product window \.app 60% \(a drawn UI is no picture\)/.test(two[0].msg), 'two of three: FAIL, the window named: ' + JSON.stringify(two));
ok('the verdict: a third or less WARNs, more FAILs, each screen named with its largest picture and type');

const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmpBase, 'poster-screen-'));
const svg = (c, w = 1440, h = 900) => `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'%3E%3Crect width='100%25' height='100%25' fill='%23${c}'/%3E%3C/svg%3E`;
const css = `body{margin:0;font:18px/1.5 system-ui;color:#222;background:#f4f1ec} header{position:fixed;top:0;left:0;right:0;height:64px;z-index:9;display:flex;align-items:center;padding:0 64px}
  section{position:relative;height:100vh;box-sizing:border-box;overflow:hidden} .pad{padding:120px 80px} h1,h2{margin:0} img{display:block}
  .bleed img{width:100%;height:100%;object-fit:cover} .bleed h2{position:absolute;left:80px;bottom:80px;color:#fff;font-size:6vw}
  .track{height:300vh;position:relative} .stage{position:sticky;top:0;height:100vh;overflow:hidden;background:#111;color:#eee}
  .app{margin:0 auto;width:80%;height:70vh;background:#0e1a14;border-radius:8px;color:#9c9;font-size:13px;padding:24px;box-sizing:border-box}
  footer{padding:60px 80px;background:#222;color:#ddd}`;
const hero = `<section class="hero bleed"><img alt="" width="1440" height="900" src="${svg('405060')}"><h1 style="position:absolute;left:80px;bottom:80px;color:#fff;font-size:10vw">Halde</h1></section>`;
const menu = `<section class="pad" id="menu"><h2 style="font-size:40px">The menu</h2><ul><li>Tagliatelle 16 €</li><li>Ravioli 18 €</li></ul></section>`;
const bad = `${hero}
  <div class="track" id="sauna"><div class="stage">${[0, 1, 2].map((i) => `<img alt="" width="300" height="200" style="position:absolute;left:${200 + i * 360}px;top:340px" src="${svg('8899aa', 300, 200)}">`).join('')}<p style="position:absolute;left:80px;bottom:60px;font-size:14px">The sauna at dusk</p></div></div>
  <section class="pad" id="ui" style="background:#08110c"><div class="app" data-ui><p>trace 7f3a  1.9 s  queue</p></div></section>
  ${menu}
  <section class="bleed" id="room"><img alt="" width="1440" height="900" src="${svg('604030')}"><h2>The room seats forty</h2></section>`;
const warn = `${hero}
  <section class="bleed" id="a"><img alt="" width="1440" height="900" src="${svg('506070')}"><h2>Rolled at four</h2></section>
  <section class="pad" id="fig"><p style="font-size:16vw;line-height:1;margin:0">18:00</p></section>
  ${menu}
  <section class="bleed" id="b"><img alt="" width="1440" height="900" src="${svg('302010')}"><h2>The room</h2></section>
  <section class="bleed" id="c"><img alt="" width="1440" height="900" src="${svg('203040')}"><h2>Wine</h2></section>`;
const good = `${hero}
  <section class="bleed" id="a"><img alt="" width="1440" height="900" src="${svg('506070')}"><h2>Rolled at four</h2></section>
  <section class="pad" id="fig"><p style="font-size:16vw;line-height:1;margin:0">18:00</p></section>
  <div class="track" id="hold"><div class="stage"><img alt="" width="1440" height="900" style="width:100%;height:100%;object-fit:cover" src="${svg('223344')}"><p style="position:absolute;left:80px;bottom:80px;font-size:6vw;margin:0">One stage, three screens</p></div></div>
  <section id="split" style="display:flex"><img alt="" width="720" height="900" style="width:50%;height:100%;object-fit:cover" src="${svg('445566', 720, 900)}"><div class="pad"><h2 style="font-size:4vw">Beside its words</h2></div></section>
  <section id="frame"><div style="position:absolute;inset:0;overflow:hidden"><img alt="" width="1440" height="1400" style="width:100%;height:155%;transform:translateY(-20%)" src="${svg('112233', 1440, 1400)}"></div></section>`;
const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Halde</title><style>${css}</style></head><body><header><a href="#">Halde</a></header><main>${body}</main><footer><p>Halde, Lisbon</p></footer></body></html>`;
fs.writeFileSync(path.join(dir, 'bad.html'), page(bad));
fs.writeFileSync(path.join(dir, 'warn.html'), page(warn));
fs.writeFileSync(path.join(dir, 'good.html'), page(good));
const server = createStaticServer(dir, { page: path.join(dir, 'bad.html') });
const port = await listenLocal(server, 5541, 5542);
const chrome = startChrome({ base: path.join(dir, 'chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
let failed = null;
try {
  await chrome.ready;
  const openTab = async ({ width = 1440, height = 900, mobile = false } = {}) => {
    const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p, t = 90000) => chrome.call(m, p, sessionId, t);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    return {
      async goto(url) { await S('Page.navigate', { url }); for (let i = 0; i < 100; i++) { const r = await S('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }); if (r.result.value === 'complete') break; await new Promise((x) => setTimeout(x, 100)); } },
      async eval(expression, t = 90000) { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, t); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
      async close() { await chrome.call('Target.closeTarget', { targetId }); },
    };
  };
  const errors = [];
  const run = async (file) => (await studyMod.run({ url: `http://127.0.0.1:${port}/${file}`, pageFile: path.join(dir, file), type: 'place', first: true, openTab, waitReady: async () => {}, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } })).filter((f) => f.check === 'poster-screen');
  const B = await run('bad.html');
  assert.deepEqual(errors, [], 'the study block ran: ' + errors.join(' | '));
  assert(B.length === 1 && B[0].sev === 'FAIL', 'the floating photographs, the product window and the menu FAIL: ' + JSON.stringify(B));
  for (const at of ['at 1 screens', 'at 2 screens', 'at 3 screens', 'at 4 screens', 'at 5 screens']) assert(B[0].msg.includes(at), `screen ${at} listed: ` + B[0].msg);
  assert(/^5 of the [67] screens/.test(B[0].msg) && !B[0].msg.includes('at 6 screens'), 'the room in full bleed is a poster: ' + B[0].msg);
  assert(/a product window div\.app \d+% \(a drawn UI is no picture\)/.test(B[0].msg), 'the window is named as no picture: ' + B[0].msg);
  ok('bad: ' + B[0].msg.slice(0, 260));
  const Wn = await run('warn.html');
  assert(Wn.length === 1 && Wn[0].sev === 'WARN' && /^1 of the [56] screens/.test(Wn[0].msg) && /#menu|"The menu"/.test(Wn[0].msg), 'one menu screen among posters WARNs: ' + JSON.stringify(Wn));
  ok('warn: ' + Wn[0].msg.slice(0, 200));
  const G = await run('good.html');
  assert.deepEqual(G.map((f) => `${f.sev}: ${f.msg}`), [], 'the poster skeleton passes');
  ok('good: a bleed, a 16vw figure, a held stage filled for three screens, a half-screen picture, a clipped frame: nothing told');
} catch (e) { failed = e; }
finally { try { await chrome.close(); } catch {} server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('poster-screen: all passed');

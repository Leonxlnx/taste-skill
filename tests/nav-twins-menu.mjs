#!/usr/bin/env node
// Phone menu + navTwins (#407): while an open full-screen menu covers a hero twin, the header's primary action must
// appear and work (not stay hidden and inert with data-twin-on), then step aside again when the menu closes.
// Partial-overlay menus (nav-action-stays, nav-dock-bottom) whose hero twin remains visible and menus that carry their
// own twin button inside the panel (nav-booking-bar) keep the bar button stepped aside so one screen never shows the
// same action twice. Tapping a header action link while a parts/nav.js menu is open closes the menu and unlocks scroll.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(ROOT, 'skills', 'taste-skill', 'assets');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'nav-twins-menu-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (m) => console.log('ok - ' + m);

const site = path.join(work, 'site');
fs.mkdirSync(site, { recursive: true });
fs.symlinkSync(assets, path.join(site, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
const server = createStaticServer(site, { page: path.join(site, 'index.html') });
const port = await listenLocal(server, 5710, 5750);

// Build a part fixture from the shipped assets/parts/nav-*.html with system.js loaded and a matching hero twin button.
function partFixture(partName, heroBtn) {
  let html = fs.readFileSync(path.join(assets, 'parts', `${partName}.html`), 'utf8');
  html = html.replace(/href="\.\.\//g, 'href="assets/').replace(/src="\.\.\//g, 'src="assets/');
  if (heroBtn) {
    html = html.replace(/(<section class="demo-hero[\s\S]*?<\/p>)([\s\S]*?)(<\/div><\/section>)/, (_, a, b, c) =>
      `${a}${b.includes('class="btn') ? b : heroBtn}${c}`);
  }
  html = html.replace('</head>', '<style>.demo-next { min-height: 900px; }</style>\n</head>');
  html = html.replace('</body>', '<script type="module" src="assets/system.js"></script>\n</body>');
  return html;
}

const chrome = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=390,844'] });
let failed = null;
try {
  await chrome.ready;
  const ua = String((await chrome.call('Browser.getVersion', {})).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
  const open = async (file, html) => {
    if (html) fs.writeFileSync(path.join(site, file), html);
    const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p = {}) => chrome.call(m, p, sessionId, 60000);
    await S('Page.enable');
    await S('Runtime.enable');
    await S('Emulation.setUserAgentOverride', { userAgent: ua });
    await S('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await S('Page.navigate', { url: `http://127.0.0.1:${port}/${file}` });
    const ev = async (x) => {
      const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    for (let i = 0; i < 150; i++) {
      await sleep(50);
      if (await ev('document.readyState === "complete"').catch(() => false)) break;
    }
    await sleep(450);
    const tap = async (sel) => {
      const pt = await ev(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await S('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      await S('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      await sleep(120);
    };
    const key = async (k, shift = false) => {
      const def = { key: k, code: k, modifiers: shift ? 8 : 0, windowsVirtualKeyCode: ({ Tab: 9, Escape: 27 })[k] || 0 };
      await S('Input.dispatchKeyEvent', { type: 'keyDown', ...def });
      await S('Input.dispatchKeyEvent', { type: 'keyUp', ...def });
      await sleep(40);
    };
    return { ev, tap, key, close: () => chrome.call('Target.closeTarget', { targetId }) };
  };

  const stateOf = (t, btnSel) => t.ev(`(() => {
    const h = document.querySelector('header.nav, header[data-part]');
    const b = document.querySelector(${JSON.stringify(btnSel)});
    const c = getComputedStyle(b);
    return {
      open: h.classList.contains('is-open') || h.hasAttribute('data-menu-open'),
      overflow: document.documentElement.style.overflow,
      twin: b.hasAttribute('data-twin-on'),
      inert: b.inert,
      vis: c.visibility,
      op: +c.opacity,
      w: Math.round(b.getBoundingClientRect().width),
      h: Math.round(b.getBoundingClientRect().height),
    };
  })()`);

  // 1. Starter page (.nav.is-open)
  {
    const t = await open('starter.html', fs.readFileSync(path.join(assets, 'starter.html'), 'utf8'));
    try {
      const closed = await stateOf(t, '.nav__actions .btn');
      assert.ok(!closed.open && closed.twin && closed.inert && closed.vis === 'hidden', 'starter closed at top: ' + JSON.stringify(closed));
      await t.tap('.nav__toggle');
      const opened = await stateOf(t, '.nav__actions .btn');
      assert.ok(opened.open && !opened.twin && !opened.inert && opened.vis === 'visible' && opened.op > 0.9 && opened.w > 0, 'starter open menu shows button: ' + JSON.stringify(opened));
      await t.tap('.nav__toggle');
      const reclosed = await stateOf(t, '.nav__actions .btn');
      assert.ok(!reclosed.open && reclosed.twin && reclosed.inert && reclosed.vis === 'hidden', 'starter closed again hides button: ' + JSON.stringify(reclosed));
      ok('starter.html: .nav__actions .btn shows and is interactive in open menu, steps aside again when closed');
    } finally { await t.close(); }
  }

  // 2. Full-screen nav parts: nav-action-block, nav-pills-row, nav-words-collapse
  const fullScreenCases = [
    ['nav-action-block', '.ab__act', '<a class="btn btn--primary" href="#find">Find a cabin</a>'],
    ['nav-pills-row', '.pr__act', '<a class="btn btn--primary" href="#order">Order for Saturday</a>'],
    ['nav-words-collapse', '.wc__line .btn', null],
  ];
  for (const [part, btnSel, heroBtn] of fullScreenCases) {
    const t = await open(`${part}.html`, partFixture(part, heroBtn));
    try {
      const closed = await stateOf(t, btnSel);
      assert.ok(!closed.open && closed.twin && closed.inert && closed.vis === 'hidden', `${part} closed at top: ` + JSON.stringify(closed));
      await t.tap('[data-menu-button]');
      const opened = await stateOf(t, btnSel);
      assert.ok(opened.open && !opened.twin && !opened.inert && opened.vis === 'visible' && opened.op > 0.9, `${part} open menu shows button: ` + JSON.stringify(opened));
      // Keyboard Tab stays inside menu + header button and reaches the visible header button.
      let reachedBtn = false;
      for (let i = 0; i < 16; i++) {
        await t.key('Tab');
        const inside = await t.ev(`(() => { const h = document.querySelector('header[data-part]'); const b = document.querySelector(${JSON.stringify(btnSel)}); return { inHeader: h.contains(document.activeElement), isBtn: document.activeElement === b }; })()`);
        assert.ok(inside.inHeader, `${part} Tab stayed inside header`);
        if (inside.isBtn) reachedBtn = true;
      }
      assert.ok(reachedBtn, `${part} keyboard Tab reaches visible header action while menu is open`);
      // Tapping the header action button closes the menu, unlocks page scroll, and returns to twin-on if still over hero.
      await t.tap(btnSel);
      const afterTap = await stateOf(t, btnSel);
      assert.ok(!afterTap.open && afterTap.overflow === '', `${part} tapping header button closes menu and unlocks scroll: ` + JSON.stringify(afterTap));
      assert.ok(afterTap.twin && afterTap.inert, `${part} tapped header button does not stay stuck visible over hero: ` + JSON.stringify(afterTap));
      ok(`${part}: button shows in open menu, is reachable by Tab, and tapping it closes menu & unlocks scroll`);
    } finally { await t.close(); }
  }

  // 3. nav-booking-bar: menu panel already has its own "Book" submit button; bar button stays hidden when menu opens at top,
  //    and clicking [data-open-booking] when scrolled down opens the booking sheet without immediately closing it.
  {
    const t = await open('nav-booking-bar.html', partFixture('nav-booking-bar', '<a class="btn btn--primary" href="#book">Book</a>'));
    try {
      await t.tap('[data-menu-button]');
      const opened = await stateOf(t, '.bb__open');
      assert.ok(opened.open && opened.twin && opened.inert, 'nav-booking-bar keeps .bb__open hidden while panel shows Book: ' + JSON.stringify(opened));
      await t.tap('[data-menu-button]');
      await t.ev('scrollTo(0, 1200)');
      await sleep(250);
      await t.tap('.bb__open');
      const openedByBtn = await stateOf(t, '.bb__open');
      assert.ok(openedByBtn.open, 'nav-booking-bar [data-open-booking] still opens booking sheet: ' + JSON.stringify(openedByBtn));
      ok('nav-booking-bar: avoids duplicate Book button in open menu and preserves [data-open-booking]');
    } finally { await t.close(); }
  }

  // 4. nav-action-stays & nav-dock-bottom: partial-overlay menu leaves hero twin visible -> bar button stays hidden at top;
  //    when scrolled down, tapping the visible bar button while menu is open closes the menu and unlocks scroll.
  for (const [part, btnSel, heroBtn] of [
    ['nav-action-stays', '.as__stay .btn', '<a class="btn btn--primary" href="#reserve">Reserve a table</a>'],
    ['nav-dock-bottom', '.dock__act', null],
  ]) {
    const t = await open(`${part}.html`, partFixture(part, heroBtn));
    try {
      await t.tap('[data-menu-button]');
      const openedTop = await stateOf(t, btnSel);
      assert.ok(openedTop.open && openedTop.twin && openedTop.inert, `${part} keeps bar button hidden while hero twin is uncovered: ` + JSON.stringify(openedTop));
      await t.tap('[data-menu-button]');
      await t.ev('scrollTo(0, 1200)');
      await sleep(250);
      await t.tap('[data-menu-button]');
      const openedDown = await stateOf(t, btnSel);
      assert.ok(openedDown.open && !openedDown.twin && !openedDown.inert, `${part} scrolled down open menu: ` + JSON.stringify(openedDown));
      await t.tap(btnSel);
      const afterTap = await stateOf(t, btnSel);
      assert.ok(!afterTap.open && afterTap.overflow === '', `${part} tapping bar button closes menu & unlocks scroll: ` + JSON.stringify(afterTap));
      ok(`${part}: avoids duplicate over uncovered hero twin, and tapping bar button closes open menu`);
    } finally { await t.close(); }
  }
} catch (e) {
  failed = e;
} finally {
  try { await chrome.b?.close(); } catch {}
  try { await chrome.close?.(); } catch {}
  try { server.close(); } catch {}
  try { fs.unlinkSync(path.join(site, 'assets')); } catch {}
  try { fs.rmSync(work, { recursive: true, force: true }); } catch {}
}
if (failed) { console.error(failed); process.exitCode = 1; }
else console.log('nav-twins-menu: all passed');

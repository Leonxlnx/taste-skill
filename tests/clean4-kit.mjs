#!/usr/bin/env node
// clean4-kit (clean-4 kit items 2, 4 and 5 with the clean-refs numbers), in one headless Chrome at 1440x900 with the
// kit's system.css, system.js, layout.css and heroes-a.css/js:
//   - the header over a full-bleed hero is clear at the top, steps aside (data-aside) once the hero's words reach it,
//     and past the hero stands in the ground of the section under it: the inverse ground over an inverse section, the
//     page's ground over the page's (r22 Osteria f2: links on the headline; r22: white strips over plum, black over white);
//   - the bleed-foot-left claim keeps columns 1-7 at display scale (the foot holds 8-12) and never runs under the foot (r22 Osteria);
//   - a duotone .hero__bg keeps the palette's ink on the hero, never white (r22 Feld);
//   - body text 17px at 1440, photographs square by default and 16px with data-pictures="soft" (clean-refs 9, 11);
//   - the brand band is the brand colour itself on a quiet page with data-action (r22 Osteria: maroon), its button the
//     band's ink with the brand colour as its label;
//   - a .footer--statement with a dealt data-ground is no sand slab (r22 Tracewell).
//   TASTE_SKILL_TMP=<dir> node tests/clean4-kit.mjs
import { callPage } from '../skills/taste-skill/scripts/lib/page-call.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'skills', 'taste-skill', 'assets');
const href = (f) => pathToFileURL(path.join(assets, f)).href;
const ok = (m) => console.log('ok - ' + m);
if (process.env.TASTE_SKILL_TMP) fs.mkdirSync(process.env.TASTE_SKILL_TMP, { recursive: true });
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'clean4-kit-'));
const photo = href('photos/img/m106905779-1200.webp');
const head = (extra = '') => `<!doctype html><html lang="en" data-type="place" data-action="accent"${extra}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Kit</title>
<link rel="stylesheet" href="${href('system.css')}"><link rel="stylesheet" href="${href('layout/layout.css')}"><link rel="stylesheet" href="${href('layout/heroes-a.css')}">
<style>:root{--p-bg:#fbfaf7;--p-surface:#f1eee7;--p-ink:#1d1b17;--p-muted:#55514a;--p-accent:#cc0a2b;--p-accent-ink:#ffffff;--p-action:#cc0a2b;--p-action-ink:#ffffff;
  --p-inv-bg:#1f1a1b;--p-inv-surface:#2a2425;--p-inv-ink:#f4f1ea;--p-inv-muted:#c9c2b8;--p-inv-accent:#ff8a9a;--p-inv-accent-ink:#1f1a1b;--p-inv-action:#f4f1ea;--p-inv-action-ink:#1f1a1b}
  main > section:not(.hero){min-height:100vh;padding:120px 0}</style></head>`;
const nav = `<header class="nav"><div class="wrap nav__bar"><a class="nav__logo" href="#top">Lume</a><nav class="nav__links" aria-label="Main"><div class="nav__item"><a class="nav__link" href="#menu">Menu</a></div><div class="nav__item"><a class="nav__link" href="#visit">Visit</a></div></nav><div class="nav__actions"><a class="btn btn--primary" href="#book">Book a table</a></div></div></header>`;
const scripts = `<script type="module" src="${href('system.js')}"></script><script type="module" src="${href('layout/heroes-a.js')}"></script>`;
fs.writeFileSync(path.join(TMP, 'bleed.html'), head() + `<body>${nav}<main id="top">
<section class="hero hero--bleed-foot-left" data-hero-scale="display" data-enter="still"><img class="hero__bg" src="${photo}" alt="A table"><div class="wrap"><div class="hero-text"><div class="hero__text">
<h1>Come hungry at six tonight</h1><div class="hero__foot"><p class="hero__lead">Pasta rolled this afternoon, wine by the glass, forty seats in Plagwitz.</p><div class="btn-row"><a class="btn btn--primary" href="#book">Book a table</a></div></div></div></div></div></section>
<section class="ground-inverse" id="pasta"><div class="wrap"><h2>Rolled at four</h2><figure><img src="${photo}" alt="Pasta" width="600" height="400"></figure></div></section>
<section id="menu"><div class="wrap"><h2>This week's card</h2><p id="body">Four pastas, two starters and a cheese from the hills, the card changes on Tuesdays when the market has spoken.</p></div></section>
<section class="ground-brand" id="wine"><div class="wrap"><h2>About 120 natural wines</h2><a class="btn btn--primary" href="#book">Book a table</a></div></section>
<section class="footer--statement" data-ground="--p-inv-bg" id="close"><div class="wrap"><h2>Which evening?</h2></div></section>
</main>${scripts}</body></html>`);
fs.writeFileSync(path.join(TMP, 'panel.html'), head().replace('</head>', `<link rel="stylesheet" href="${href('layout/heroes-c.css')}"></head>`) +
  `<body><main><section class="hero hero--type-over-panel" style="--hc-n:11;--hc-em:.41;--font-display:system-ui">
    <div class="wrap"><div class="hero-text hero__in"><h1>Lamps made<br>in Denmark.</h1>
    <figure class="hero__media"><img src="${photo}" alt="Example" width="600" height="400"></figure></div></div>
  </section></main></body></html>`);
fs.writeFileSync(path.join(TMP, 'duo.html'), head(' data-pictures="soft"') + `<body>${nav}<main id="top">
<section class="hero hero--wordmark-foot" data-calm="top" data-enter="still"><div class="hero__bg" data-ground="duotone" data-quiet="top" data-src="${photo}" role="img" aria-label="A gable"></div><div class="wrap"><div class="hero-text"><div class="hero__text"><h1>The users hold the first pencil</h1></div><p class="hero__wordmark" aria-hidden="true" style="--wm-chars: 4">Feld</p></div></div></section>
<section id="work"><div class="wrap"><h2>In use every day</h2><figure><img src="${photo}" alt="A school" width="600" height="400"></figure></div></section>
</main>${scripts}</body></html>`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = startChrome({ base: path.join(TMP, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', '--allow-file-access-from-files', ...CPU_GL, '--window-size=1440,900'] });
let failed = null;
try {
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const open = async (f) => { await S('Page.navigate', { url: pathToFileURL(path.join(TMP, f)).href }); for (let i = 0; i < 80; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; } await sleep(700); };
  const at = async (y) => { await ev(`scrollTo({ top: ${y}, behavior: 'instant' }); 1`); await sleep(450); };
  const navState = () => ev(`(() => { const n = document.querySelector('.nav'), c = getComputedStyle(n); return { bg: c.backgroundColor, color: c.color, aside: n.hasAttribute('data-aside'), solid: n.hasAttribute('data-solid'), hidden: c.visibility === 'hidden' }; })()`);
  const rgb = color => callPage(S, value => {
    const c = document.createElement('canvas').getContext('2d');
    c.fillStyle = value;
    c.fillRect(0, 0, 1, 1);
    return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].join();
  }, color);

  await open('bleed.html');
  // the header over the hero
  let n = await navState();
  assert.ok(/rgba\(0, 0, 0, 0\)|transparent/.test(n.bg) && !n.aside, 'the header is clear over the top of the hero: ' + JSON.stringify(n));
  const words = await ev(`document.querySelector('.hero h1').getBoundingClientRect().top + scrollY`);
  await at(Math.round(words - 40));
  n = await navState();
  assert.ok(n.aside && n.hidden, 'the hero\'s words reached the header and it did not step aside: ' + JSON.stringify(n));
  ok('the header is clear over the hero and steps aside when the hero\'s words reach it');
  // past the hero: the inverse section's ground, then the page's
  await at(await ev(`document.getElementById('pasta').offsetTop + 200`));
  n = await navState();
  assert.ok(n.solid && !n.hidden, 'the header comes back past the hero: ' + JSON.stringify(n));
  assert.equal(await rgb(n.bg), await rgb('#1f1a1b'), 'over the inverse section the header takes its ground: ' + JSON.stringify(n));
  await at(await ev(`document.getElementById('menu').offsetTop + 200`));
  n = await navState();
  assert.equal(await rgb(n.bg), await rgb('#fbfaf7'), 'over the page\'s ground the header is the page\'s bar: ' + JSON.stringify(n));
  ok('past the hero the header stands in the ground of the section under it (inverse, then the page\'s)');
  // the display claim keeps its columns, clear of the foot
  const claim = await ev(`(() => { const h = document.querySelector('.hero h1').getBoundingClientRect(), f = document.querySelector('.hero__foot').getBoundingClientRect(); return { right: Math.round(h.right), foot: Math.round(f.left), size: parseFloat(getComputedStyle(document.querySelector('.hero h1')).fontSize) }; })()`);
  assert.ok(claim.size >= 90 && claim.right <= claim.foot, 'the display claim runs under the foot: ' + JSON.stringify(claim));
  ok(`the bleed-foot-left claim at ${claim.size}px ends at x ${claim.right}, the foot starts at ${claim.foot}`);
  // body, photographs
  const base = await ev(`(() => { const p = document.getElementById('body'), f = document.querySelector('#pasta figure'); return { fs: parseFloat(getComputedStyle(p).fontSize), lh: parseFloat(getComputedStyle(p).lineHeight) / parseFloat(getComputedStyle(p).fontSize), rad: parseFloat(getComputedStyle(f).borderTopLeftRadius) }; })()`);
  assert.ok(base.fs === 17 && base.lh >= 1.3 && base.lh <= 1.6, 'body text 17px, leading 1.3 to 1.6: ' + JSON.stringify(base));
  assert.equal(base.rad, 0, 'a photograph is square by default');
  ok(`body text ${base.fs}px at ${base.lh.toFixed(2)}, photographs square by default`);
  // the brand band
  const band = await ev(`(() => { const s = document.getElementById('wine'), b = s.querySelector('.btn'); return { bg: getComputedStyle(s).backgroundColor, btn: getComputedStyle(b).backgroundColor, label: getComputedStyle(b).color }; })()`);
  assert.equal(await rgb(band.bg), await rgb('#cc0a2b'), 'the brand band is the brand colour itself on a quiet page: ' + JSON.stringify(band));
  assert.equal(await rgb(band.btn), await rgb('#ffffff'), 'the button on the brand band is its ink: ' + JSON.stringify(band));
  assert.equal(await rgb(band.label), await rgb('#cc0a2b'), 'the label of that button is the brand colour: ' + JSON.stringify(band));
  ok('the brand band is the brand colour itself, its button the band\'s ink with a brand label');
  const close = await ev(`getComputedStyle(document.getElementById('close')).backgroundColor`);
  assert.notEqual(await rgb(close), await rgb('#d9ccb7'), 'a .footer--statement with a dealt ground painted the sand slab');
  ok('a .footer--statement with a dealt data-ground is no sand slab: ' + close);


  // A decorative backing can inherit ink intended for a different ground.
  // Actual type is inside the caption, but the fixed bar only sees the parent.
  const behind = async (bg, color) => {
    await ev(`(() => {
      const s = document.getElementById('pasta');
      s.style.background = '${bg}';
      s.style.color = '${color}';
      window.dispatchEvent(new Event('resize'));
    })()`);
    await sleep(450);
    const bar = await navState();
    assert.equal(await rgb(bar.bg), await rgb(bg));
    return rgb(bar.color);
  };
  await at(await ev(`document.getElementById('pasta').offsetTop + 200`));
  assert.equal(await behind('#1b2530', '#16202a'), await rgb('#f4f1ea'));
  assert.equal(await behind('#f1eee7', '#fff'), await rgb('#1d1b17'));
  assert.equal(await behind('#1b2530', '#ffe4ad'), await rgb('#ffe4ad'));
  assert.equal(await behind('#1b2530', 'rgb(255 255 255 / .15)'), await rgb('#f4f1ea'));
  ok('the bar keeps readable section ink and falls back to the palette on a picture backing');

  await open('duo.html');
  const duo = await ev(`(() => { const h = document.querySelector('.hero h1'), f = document.querySelector('#work figure'); return { ink: getComputedStyle(h).color, rad: parseFloat(getComputedStyle(f).borderTopLeftRadius), made: document.querySelector('.hero').dataset.heroGround, nav: getComputedStyle(document.querySelector('.nav__link')).color }; })()`);
  assert.equal(await rgb(duo.ink), await rgb('#1d1b17'), 'the duotone hero keeps the palette\'s ink: ' + JSON.stringify(duo));
  assert.equal(duo.made, 'made', 'heroes-a.js marks the made ground');
  assert.equal(await rgb(duo.nav), await rgb('#1d1b17'), 'the header over the duotone keeps the page\'s ink: ' + JSON.stringify(duo));
  assert.equal(duo.rad, 16, 'data-pictures="soft" gives every photograph 16px');
  ok('a duotone hero and its header keep the palette\'s ink; data-pictures="soft" gives photographs one 16px radius');

  await open('panel.html');
  for (const width of [390, 320, 600]) {
    await S('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false });
    const panel = await ev(`(() => {
      const area = document.querySelector('.hero .wrap').getBoundingClientRect();
      const bounds = document.createRange();
      bounds.selectNodeContents(document.querySelector('h1'));
      const lines = [...bounds.getClientRects()].filter(r => r.width > 0);
      return { overflow: document.documentElement.scrollWidth > innerWidth, visible: lines.length > 0 &&
        lines.every(r => r.right < area.right + 1 && r.left > area.left - 1) };
    })()`);
    assert.ok(!panel.overflow && panel.visible, 'panel fallback type at ' + width + 'px: ' + JSON.stringify(panel));
  }
  ok('the panel heading stays inside both gutters without the narrow display font');
} catch (e) { failed = e; }
finally { await b.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean4-kit: all passed');

#!/usr/bin/env node
// The owner's 6 Dec rules (grey hairlines everywhere, rainbow icon tiles, cheap mockups: glow, cards stuck on a phone, a
// thick bezel, a scale nobody can read, a blank half beside the hero's picture), each check both ways: a fixture page that
// keeps every rule and passes, and one that breaks each rule in its own section and FAILs each.
//   hairline-heavy, icon-rainbow, mockup-glow, device-satellites, device-bezel, diagram-dense, mockup-words, hero-empty-column
//   (consistency.mjs, scripts/finish-checks.mjs), and the measures alone on the kit's split heroes and the starter.
//   node tests/finish-rules.mjs   (scratch in $TASTE_SKILL_TMP when set, else the OS temp folder; one headless Chrome at a
//   time; $TASTE_SKILL_CHROME_PROFILE names the profile folder)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { FINISH, finishFindings } from '../skills/taste-skill/scripts/finish-checks.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'finish-rules-'));
const ok = (m) => console.log('ok - ' + m);
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
const IDS = /^(hairline-heavy|icon-rainbow|mockup-glow|device-satellites|device-bezel|diagram-dense|mockup-words|hero-empty-column)$/;
const OTHERS = ['--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-rules', '--no-motion'];
async function finish(name, html) {
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, html);
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', profile, '--out', path.join(TMP, name), ...OTHERS], TMP, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  assert.ok(!(rep.notChecked || []).some((x) => IDS.test(String(x).split(' ')[0])), name + ': not checked ' + JSON.stringify(rep.notChecked));
  const f = rep.widths.flatMap((w) => w.findings).filter((x) => IDS.test(x.check));
  fs.writeFileSync(file + '.json', JSON.stringify(f, null, 1));
  return Object.assign(f, { all: rep.widths.flatMap((w) => w.findings), frame: rep.widths.find((w) => w.frame)?.frame || null });
}
const of = (f, check) => f.filter((x) => x.check === check);
const show = (f) => JSON.stringify(f.map((x) => `${x.check} ${x.sel}: ${x.msg}`), null, 1);

// ---------------------------------------------------------------- the fixture pages
const svg = (stroke, tile) => `<span class="ic"${tile ? ` style="background:${tile}"` : ''}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${stroke}" stroke-width="1.75" stroke-linecap="round"><path d="M4 12h16M12 4v16"/><circle cx="12" cy="12" r="8"/></svg></span>`;
const rows = (n, rule) => `<ul class="rows${rule ? ' ruled' : ''}">${Array.from({ length: n }, (_, i) => `<li><span>Row ${i + 1}</span><span>${(i + 1) * 4} kg</span></li>`).join('')}</ul>`;
function page(o = {}) {
  const css = `*{box-sizing:border-box}body{margin:0;font:17px/1.5 Arial,sans-serif;color:#1d1d1b;background:#fbfaf7}
.nav{position:fixed;inset:0 0 auto 0;height:64px;background:#fbfaf7;z-index:5;${o.navRule ? 'border-bottom:1px solid rgb(0 0 0 / .14);' : ''}}
.nav .wrap{display:flex;align-items:center;height:100%}
.wrap{max-width:1200px;margin:0 auto;padding:0 48px}main>section{padding:128px 0}main>section.hero{padding-top:160px}
h1{font-size:64px;line-height:1.05;margin:0}h2{font-size:44px;line-height:1.1;margin:0 0 56px}p{margin:16px 0 0}
.split{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:${o.heroTop ? 'start' : 'center'}}
.split img{display:block;width:100%;height:${o.heroTop ? 640 : 520}px;object-fit:cover;border-radius:12px}
.rows{list-style:none;margin:0;padding:0;display:grid;gap:${o.rowRules ? 0 : 8}px}.rows li{display:flex;justify-content:space-between;padding:14px 16px;border-radius:8px}
.rows:not(.ruled) li:nth-child(odd){background:rgb(0 0 0 / .035)}.rows.ruled li{border-bottom:1px solid rgb(0 0 0 / .16);border-radius:0}
table{border-collapse:collapse;width:100%}td,th{padding:10px 12px;text-align:left;border-bottom:1px solid rgb(0 0 0 / .14)}
.icons{display:flex;gap:48px}.ic{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:10px}.logo img{width:32px;height:32px}
.stage{display:grid;grid-template-columns:auto 1fr;gap:96px;align-items:center;position:relative}
.device{position:relative;width:320px;height:660px;border-radius:52px;background:#111;padding:${o.bezel ? 16 : 4}px}
.device .screen{height:100%;border-radius:${o.bezel ? 38 : 48}px;background:#fff;padding:48px 20px;font-size:14px}
.float{position:absolute;width:200px;padding:16px;background:#fff;border-radius:14px;box-shadow:0 12px 30px rgb(0 0 0 / .18);font-size:14px}
.window{border-radius:14px;background:#fff;padding:24px;box-shadow:${o.glow ? '0 30px 80px rgb(214 0 110 / .45)' : '0 0 0 1px rgb(0 0 0 / .08),0 24px 48px -24px rgb(0 0 0 / .3)'};font-size:14px;min-height:300px}
.scale{position:relative;height:120px;margin-top:24px}.scale span{position:absolute;top:0;font-size:${o.dense ? 10 : 13}px}`;
  const n = o.dense ? 16 : 6;
  const scale = `<div class="scale" data-scale aria-label="A range">${Array.from({ length: n }, (_, i) => `<span style="left:${(i * 96) / (n - 1)}%">${i * 20}</span>`).join('')}</div>`;
  const rowSec = (id, h) => `<section id="${id}"><div class="wrap"><h2>${h}</h2>${o.rowRules ? rows(5, true) : rows(5, false)}</div></section>`;
  return `<!doctype html><html lang="en" data-type="product"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Larch: a field scale for growers</title><style>${css}</style></head><body>
<header class="nav"><div class="wrap"><a class="logo" href="#">Larch</a></div></header>
<main>
<section class="hero" id="hero"><div class="wrap split"><div class="hero__text"><h1>A field scale that weighs the crate</h1><p>Hang it on the cart and read the weight from your phone.</p><p><a class="btn" href="#buy">Order a scale</a></p></div><img src="assets/layout/img/photo-1068.jpg" alt="The scale on a cart"></div></section>
${rowSec('specs', 'What the scale holds')}
${rowSec('sizes', 'Three sizes of hook')}
${rowSec('plans', 'Two ways to pay')}
<section id="cols"><div class="wrap"><h2>Every model side by side</h2><table><tr><th>Model</th><th>Hook</th><th>Load</th><th>Battery</th><th>Price</th></tr>${[1, 2, 3, 4].map((i) => `<tr><td>Larch ${i}</td><td>${i * 10} mm</td><td>${i * 50} kg</td><td>${i * 2} weeks</td><td>${i * 90} EUR</td></tr>`).join('')}</table></div></section>
<section id="tools"><div class="wrap"><h2>It works with your tools</h2><div class="icons">${o.rainbow ? svg('#1f8a4c', 'rgb(31 138 76 / .14)') + svg('#d9661f', 'rgb(217 102 31 / .14)') + svg('#2266cc', 'rgb(34 102 204 / .14)') : svg('#1f6f5c') + svg('#1f6f5c') + svg('#1f6f5c')}<span class="logo" data-logo><svg viewBox="0 0 24 24" width="32" height="32"><rect width="12" height="24" fill="#e33"/><rect x="12" width="12" height="24" fill="#33e"/><circle cx="12" cy="12" r="5" fill="#fc0"/></svg></span></div></div></section>
<section id="app"><div class="wrap stage"><div class="device" data-device><div class="screen"><p>Crate 14</p><p>18.4 kg</p><p>Saved at 9:12</p></div></div>
${o.sats ? '<div class="float" style="left:250px;top:120px">18.4 kg, saved</div><div class="float" style="left:345px;top:420px">Battery 3 weeks</div>' : ''}<div><p>Every weight lands on the phone in the cart.</p></div></div></section>
<section id="view"><div class="wrap"><h2>The season on one screen</h2><div class="window" data-ui><p>Example</p><p>Crates today 42</p>${o.wordy ? `<p>${Array.from({ length: 16 }, (_, i) => `Crate ${i + 1} from the north field weighed in at eighteen kilos today.`).join(' ')}</p>` : ''}${scale}</div></div></section>
<section id="buy"><div class="wrap"><h2>Order a scale</h2><p>Ships in a week.</p></div></section>
</main></body></html>`;
}

// ---------------------------------------------------------------- the numbers alone (no browser)
{
  const M = { hairlines: { screen: { n: 8, y: 0, kinds: [] }, ruled: [{ sel: 'a', rows: 3 }, { sel: 'b', rows: 3 }] }, icons: [{ sel: 's', icons: 3, hues: 2, names: [], like: [] }], glows: [], devices: [{ sel: 'd', sec: '', w: 320, h: 660, bezel: 8, sats: [] }], diagrams: [{ sel: 'c', sec: '', chart: true, labels: 12, small: 2, minPx: 11, like: [] }], hero: { blank: 160, above: 0, below: 160 } };
  assert.deepEqual(finishFindings(M).map((f) => f.check), ['hairline-heavy'], 'the limits themselves pass: 2 ruled sections, 2 hues, 8px bezel, 12 labels, 2 small, 160px blank; 8 lines on a screen FAIL');
  M.hairlines.screen.n = FINISH.screenLines; M.icons[0].hues = 3; M.devices[0].bezel = 9; M.diagrams[0].labels = 13; M.hero.blank = 161;
  assert.deepEqual(finishFindings(M).map((f) => f.check).sort(), ['device-bezel', 'diagram-dense', 'hero-empty-column', 'icon-rainbow'], 'one past each limit FAILs');
  M.hero = { blank: 200, above: 170, below: 200 };
  assert.ok(!finishFindings(M).some((f) => f.check === 'hero-empty-column'), 'a centred stack: 200px a side');
  M.hero = { blank: 201, above: 190, below: 201 };
  assert.match(finishFindings(M).find((f) => f.check === 'hero-empty-column').msg, /above and below its words .*200 at most a side/, 'past 200 a side when centred');
  M.diagrams[0].chart = false; M.diagrams[0].small = 3;
  assert.ok(!finishFindings(M).some((f) => f.check === 'diagram-dense'), 'a drawing that is no chart (an object, a plan) is not held to the chart limits');
  M.diagrams[0].chart = true; M.diagrams[0].labels = 9;
  assert.match(finishFindings(M).find((f) => f.check === 'diagram-dense').msg, /3 of its 9 labels under 12px/, 'a chart with three small labels');
  ok('the limits: 7 lines a screen, 2 ruled sections, 3 hues, 8px and 2.5% of bezel, 12 labels, 3 small labels, 160px blank');
}

// ---------------------------------------------------------------- both ways in the browser
const pass = await finish('keeps', page());
assert.equal(pass.length, 0, 'a page that keeps every rule: ' + show(pass));
ok('a page with spaced rows, one icon colour, a logo in its own colours, a ruled five-column table, a thin phone, a neutral window shadow, a six-label scale and a centred hero passes all eight');

const fail = await finish('breaks', page({ navRule: true, heroTop: true, rowRules: true, rainbow: true, bezel: true, sats: true, glow: true, dense: true, wordy: true }));
const H = of(fail, 'hairline-heavy');
assert.ok(H.some((f) => /3 sections rule their rows/.test(f.msg)), 'three sections of ruled rows: ' + show(fail));
assert.ok(H.some((f) => /visible 1px lines on one 1440x900 screen/.test(f.msg) && /header\.nav \(fixed\)/.test(f.msg)), 'a screen of rules, the header\'s among them: ' + show(H));
assert.ok(!H.some((f) => /#cols/.test(f.msg)), 'the five-column table keeps its rules: ' + show(H));
const I = of(fail, 'icon-rainbow');
assert.equal(I.length, 1, 'one rainbow: ' + show(fail));
assert.match(I[0].msg, /3 small icons in 3 hues/, 'the logo is no icon: ' + I[0].msg);
assert.equal(of(fail, 'mockup-glow').length, 1, 'the window\'s coloured shadow: ' + show(fail));
const S = of(fail, 'device-satellites');
assert.equal(S.length, 1, 'cards on the phone: ' + show(fail));
assert.match(S[0].msg, /2 cards around the device/, S[0].msg);
assert.match(of(fail, 'device-bezel')[0]?.msg || '', /16px frame/, 'a 16px bezel: ' + show(fail));
const D = of(fail, 'diagram-dense');
assert.equal(D.length, 1, 'the dense scale: ' + show(fail));
assert.match(D[0].msg, /16 labels/, D[0].msg);
assert.match(of(fail, 'hero-empty-column')[0]?.msg || '', /blank under its last line/, 'the top-aligned hero: ' + show(fail));
assert.match(of(fail, 'mockup-words')[0]?.msg || '', /product window .* holds \d{3} words \(150 at most/, 'a window of 200 words: ' + show(fail));
ok('a page that rules three lists and its header, tints three icons three hues, glows its window and fills it with 200 words, sticks two cards on a thick phone, sets a 16-label scale and top-aligns its hero FAILs each of the eight');

// ---------------------------------------------------------------- deal-2 items 5, 6 (and 3): the model's favourite capped
// words-beside-picture: the sections after the hero that set words on one side and one picture on the other, measured at
// 1440 (dealt, swapped or own): two WARN, three FAIL. swap-to-split: a swap from a layout of another family (read from
// .taste-skill/copy.md and plan.json beside the page) to a section that measures as one FAILs; a swap within the family
// does not. The frame reads a kit close-cta section dealt as the close by its data-pattern (assets/parts deck).
{
  const PIC = 'assets/layout/img/photo-1068.jpg';
  const split = (id, pattern, h, flip) => `<section id="${id}"${pattern ? ` data-pattern="${pattern}"` : ''}><div class="wrap two">${flip ? `<img src="${PIC}" alt="The crate on the scale">` : ''}<div><h2>${h}</h2><p>Hang it on the cart and read the weight on your phone while you pick.</p></div>${flip ? '' : `<img src="${PIC}" alt="The crate on the scale">`}</div></section>`;
  const wide = (id, pattern) => `<section id="${id}"${pattern ? ` data-pattern="${pattern}"` : ''}><div class="wrap"><h2>One field, every crate</h2><p>The season's weights, row by row, as the pickers bring them in.</p><img class="full" src="${PIC}" alt="The north field"></div></section>`;
  const grid = (id, pattern) => `<section id="${id}"${pattern ? ` data-pattern="${pattern}"` : ''}><div class="wrap"><h2>Three hooks</h2><div class="three">${[1, 2, 3].map((i) => `<figure><img src="${PIC}" alt="Hook ${i}"><figcaption>Hook ${i}, ${i * 10} mm</figcaption></figure>`).join('')}</div></div></section>`;
  const fav = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Larch: a field scale</title><style>
*{box-sizing:border-box}body{margin:0;font:17px/1.5 Arial,sans-serif;color:#1d1d1b;background:#fbfaf7}.wrap{max-width:1200px;margin:0 auto;padding:0 48px}
main>section{padding:128px 0}h1{font-size:64px;line-height:1.05;margin:0}h2{font-size:44px;line-height:1.1;margin:0 0 24px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:center}.two img{display:block;width:100%;height:420px;object-fit:cover;border-radius:12px}
.full{display:block;width:100%;height:480px;object-fit:cover;margin-top:48px;border-radius:12px}.three{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.three img{display:block;width:100%;height:280px;object-fit:cover}
figure{margin:0}</style></head><body><header><a href="#">Larch</a></header><main>
<section class="hero" id="hero"><div class="wrap two"><div><h1>A field scale that weighs the crate</h1><p>Read the weight from your phone.</p></div><img src="${PIC}" alt="The scale on a cart"></div></section>
${body}
<section id="close" data-pattern="sec-close-cta-photo-grows-from-inset"><div class="wrap"><h2>Order a scale</h2><p>Ships in a week.</p></div></section>
</main></body></html>`;
  const dot = path.join(TMP, '.taste-skill');
  fs.mkdirSync(dot, { recursive: true });
  // the deal dealt a pinned statement on #story and a dark form card on #order; the notes swap the statement for the colour
  // panel (text left, media right: the favourite) and the form card for a split of its own family
  fs.writeFileSync(path.join(dot, 'plan.json'), JSON.stringify({ version: '2.5.4', patterns: { sections: [{ id: 'sec-pinned-centred-statement-char-reveal', row: '#story', form: 'statement' }, { id: 'sec-copy-left-dark-form-card-right', row: '#order', form: 'booking' }, { id: 'sec-gallery-staggered-two-columns', row: '#hooks', form: 'gallery' }] } }));
  fs.writeFileSync(path.join(dot, 'copy.md'), 'Pattern: sec-pinned-centred-statement-char-reveal -> sec-colour-panel-text-left-media-right | the story has a photograph\nPattern: sec-copy-left-dark-form-card-right -> sec-booking-waitlist-beside-photo-grid | the waitlist suits it\nPattern: sec-gallery-staggered-two-columns -> sec-gallery-giant-count-dense-grid | more hooks\n');
  const three = await finish('favourite-3', fav(split('story', 'sec-colour-panel-text-left-media-right', 'Grown on the north slope') + split('order', 'sec-booking-waitlist-beside-photo-grid', 'Join the spring list', true) + wide('field') + split('own', null, 'Weighed at the gate') + grid('hooks', 'sec-gallery-giant-count-dense-grid')));
  const W = three.all.filter((f) => f.check === 'words-beside-picture'), S = three.all.filter((f) => f.check === 'swap-to-split');
  assert.equal(W.length, 1, 'three splits: ' + show(three.all.filter((f) => /beside|swap/.test(f.check))));
  assert.equal(W[0].sev, 'FAIL', 'three splits FAIL: ' + show(W));
  assert.match(W[0].msg, /^3 sections set words on one side and one picture/, W[0].msg);
  assert.ok(!/#hero|#field|#hooks/.test(W[0].msg), 'the hero, a picture under its words or a grid of three counted: ' + W[0].msg);
  assert.equal(S.length, 1, 'one swap to the favourite from another family: ' + show(S));
  assert.match(S[0].msg, /sec-pinned-centred-statement-char-reveal .*for sec-colour-panel-text-left-media-right/, S[0].msg);
  assert.equal(three.frame?.close, 'sec-close-cta-photo-grows-from-inset', 'the frame did not read the kit close-cta section dealt as the close: ' + JSON.stringify(three.frame));
  const two = await finish('favourite-2', fav(split('story', null, 'Grown on the north slope') + wide('field') + split('order', null, 'Join the spring list', true) + grid('hooks', 'sec-gallery-giant-count-dense-grid')));
  const W2 = two.all.filter((f) => f.check === 'words-beside-picture');
  assert.equal(W2.length, 1, 'two splits: ' + show(two.all.filter((f) => /beside|swap/.test(f.check))));
  assert.equal(W2[0].sev, 'WARN', 'two splits WARN: ' + show(W2));
  assert.ok(!two.all.some((f) => f.check === 'swap-to-split'), 'a swap whose section is no split, or a swap within the family, FAILed: ' + show(two.all.filter((f) => f.check === 'swap-to-split')));
  assert.ok(!pass.all.some((f) => /^(words-beside-picture|swap-to-split)$/.test(f.check)), 'the page with one section of words beside a phone: ' + show(pass.all.filter((f) => /beside|swap/.test(f.check))));
  fs.rmSync(dot, { recursive: true, force: true });
  ok('words-beside-picture: three sections of words beside one picture FAIL (a dealt, a swapped and an own one), two WARN, a picture under its words or a grid of three is none; swap-to-split FAILs a swap from a statement to the favourite, never one within the family; the frame reads a kit close-cta close by its data-pattern');
}

fs.rmSync(TMP, { recursive: true, force: true });

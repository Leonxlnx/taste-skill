#!/usr/bin/env node
// Round 13's pictures and phone (7 Dec), each check both ways in a real browser: a page that keeps the rules passes, one
// that breaks each in its own section FAILs (or WARNs) each.
//   line-diagram (seat circles set in CSS, an svg drawn in strokes, leader lines to discs, on a page of photographs),
//   product-texture (a shop grid pictured by gradients), bar-covers (a bottom dock and a bottom booking bar over text at
//   390 and 1440; the top bar is the page's own), phone-cut (a stepper cut at the phone's edge), heading-lines (the h1
//   on three lines at 390). consistency.mjs, scripts/picture-phone-checks.mjs and scripts/rule-checks.mjs.
//   node tests/picture-phone.mjs   (scratch in $TASTE_SKILL_TMP when set, else the OS temp folder; one headless Chrome
//   at a time; $TASTE_SKILL_CHROME_PROFILE names the profile folder)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'picture-phone-'));
const ok = (m) => console.log('ok - ' + m);
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
const IDS = /^(line-diagram|product-texture|bar-covers|phone-cut|heading-lines)$/;
const OTHERS = ['--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-motion', '--no-finish'];
async function gate(name, html, args = []) {
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, html);
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', profile, '--out', path.join(TMP, name), '--rules-widths', '1440,390', ...OTHERS, ...args], TMP, 600000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  assert.ok(!(rep.notChecked || []).some((x) => IDS.test(String(x).split(' ')[0]) && !/--no-/.test(x)), name + ': not checked ' + JSON.stringify(rep.notChecked));
  const f = rep.widths.flatMap((w) => w.findings).filter((x) => IDS.test(x.check));
  fs.writeFileSync(file + '.json', JSON.stringify(f, null, 1));
  return f;
}
const of = (f, check) => f.filter((x) => x.check === check);
const show = (f) => JSON.stringify(f.map((x) => `${x.sev} ${x.check} ${x.sel}: ${x.msg}`), null, 1);

// ---------------------------------------------------------------- the fixture page
const PIC = 'assets/layout/img/photo-1068.jpg', PIC2 = 'assets/layout/img/photo-1081.jpg';
const para = 'We cook pasta by hand every morning and serve it from six in the evening, five nights a week, in one room on the canal.';
function page(o = {}) {
  const css = `*{box-sizing:border-box}html{overflow-x:clip}body{margin:0;font:17px/1.5 Arial,sans-serif;color:#1d1d1b;background:#fbfaf7}
.top{position:fixed;inset:0 0 auto 0;height:64px;background:#fbfaf7;z-index:5;display:flex;align-items:center;padding:0 24px}
.wrap{max-width:1200px;margin:0 auto;padding:0 48px}main>section{padding:128px 0;overflow:clip}
h1{font-size:${o.bigH1 ? 72 : 56}px;line-height:1.05;margin:0;max-width:${o.bigH1 ? '100%' : '14ch'}}h2{font-size:40px;line-height:1.1;margin:0 0 48px}p{margin:16px 0 0;max-width:60ch}
img.pic{display:block;width:100%;height:440px;object-fit:cover;border-radius:12px;margin-top:40px}
.seats{display:grid;grid-template-columns:repeat(7,48px);gap:16px;margin-top:40px}.seats li{list-style:none;width:44px;height:44px;border-radius:999px;border:1.5px dashed #888}
.dots{display:flex;gap:8px;margin-top:24px}.dots i{width:8px;height:8px;border-radius:50%;background:#333;display:block}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;list-style:none;padding:0;margin:0}.grid li{display:grid;gap:8px}
.sw{aspect-ratio:1;border-radius:12px;background:radial-gradient(circle at 30% 30%,#d9a77c,#6b3a22 70%),linear-gradient(#000,#fff)}
.grid img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px}
.notes{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:96px;margin-top:40px}.doc{height:320px;background:#fff;border-radius:12px;position:relative;box-shadow:0 0 0 1px #ddd}
.mk{position:absolute;right:-11px;width:22px;height:22px;border-radius:50%;background:#2f7d4f}.note{position:relative;margin:0 0 40px}
.note::before{content:"";position:absolute;right:calc(100% + 12px);top:12px;width:80px;height:1px;background:#888}
.steps{display:flex;gap:24px;margin-top:40px}.steps li{list-style:none;flex:0 0 220px;padding:16px;background:#f0ede6;border-radius:12px}
.scroller{display:flex;gap:24px;overflow-x:auto;margin-top:40px}.tabs{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;list-style:none;padding:0;margin:40px 0 0}.tabs li{flex:none;width:46%;scroll-snap-align:start}.tabs button{font:inherit;background:none;border:0;padding:8px 0;white-space:nowrap}.scroller div{flex:0 0 260px;padding:16px;background:#f0ede6;border-radius:12px}
.dock{position:fixed;left:50%;bottom:16px;translate:-50% 0;width:300px;height:56px;border-radius:999px;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;gap:16px;z-index:6}
.dock a{color:#fff}.bookbar{position:fixed;left:0;right:0;bottom:0;height:64px;background:#7a1e1e;color:#fff;display:flex;align-items:center;justify-content:center;z-index:6}
.stack{display:grid;gap:24px}.stack .card{position:sticky;top:96px;height:200px;padding:24px;background:#fff;border-radius:16px;box-shadow:0 0 0 1px #ddd}
.lt{max-width:60ch}
@media (max-width:640px){.wrap{padding:0 20px}h1{font-size:${o.bigH1 ? 44 : 40}px}h2{font-size:30px}.grid{grid-template-columns:1fr 1fr}.seats{grid-template-columns:repeat(4,44px)}.notes{grid-template-columns:1fr}
${o.stepperCut ? '' : '.steps{flex-direction:column}.steps li{flex:auto}'}.tabs{margin-inline:-20px;padding-inline:20px}}`;
  const seats = `<ol class="seats" role="img" aria-label="A table of fourteen places">${'<li></li>'.repeat(14)}</ol>`;
  const svgLines = `<svg viewBox="0 0 400 240" width="400" height="240" style="display:block;margin-top:40px">${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${50 + i * 60}" cy="60" r="22" fill="none" stroke="#666" stroke-width="1.5"/>`).join('')}<rect x="30" y="100" width="340" height="40" rx="8" fill="none" stroke="#666"/><line x1="40" y1="200" x2="360" y2="200" stroke="#666"/></svg>`;
  const chart = `<svg viewBox="0 0 400 260" width="400" height="260" style="display:block;margin-top:40px"><line x1="40" y1="220" x2="380" y2="220" stroke="#222"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${60 + i * 60}" y="${200 - i * 30}" width="40" height="${20 + i * 30}" fill="#7a5c3a"/><text x="${70 + i * 60}" y="240" font-size="12">${2020 + i}</text>`).join('')}</svg>`;
  const goods = (tex) => `<ul class="grid">${['Dinner plate', 'Side plate', 'Bowl', 'Cup'].map((n, i) => `<li>${tex ? `<div class="sw" role="img" aria-label="${n}"><span class="sw__name">Iron</span></div>` : `<img src="${i % 2 ? PIC2 : PIC}" alt="${n}">`}<h3>${n}</h3><p>${26 + i * 4} €</p><button type="button">Add to order</button></li>`).join('')}</ul>`;
  const leaders = `<div class="notes"><div class="doc"><span class="mk" style="top:60px"></span><span class="mk" style="top:160px"></span><span class="mk" style="top:240px"></span></div><div><p class="note">Your name and tax number</p><p class="note">The work and the dates</p><p class="note">The total and the VAT</p></div></div>`;
  const steps = `<ol class="steps">${['Booked', 'Cancelled', 'Offered to three', 'Taken'].map((s) => `<li><h3>${s}</h3><p>The slot moves on by itself.</p></li>`).join('')}</ol>`;
  const scroller = `<div class="scroller">${['Booked', 'Cancelled', 'Offered to three', 'Taken'].map((s) => `<div><h3>${s}</h3><p>The slot moves on.</p></div>`).join('')}</div>`;
  const stack = `<div class="stack">${[1, 2, 3].map((i) => `<div class="card"><h3>Course ${i}</h3><p>${para}</p></div>`).join('')}</div>`;
  return `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Lume: a pasta kitchen in Leipzig</title><style>${css}</style></head><body>
<header class="top"><a href="#">Lume</a></header>
<main>
<section class="hero" id="hero"><div class="wrap"><h1>${o.bigH1 ? 'Fresh pasta on the canal every single night' : 'Pasta made by hand'}</h1><p>Five nights a week in Leipzig-Plagwitz.</p><img class="pic" src="${PIC}" alt="The room at night"></div></section>
<section id="private"><div class="wrap lt"><h2>A table for fourteen</h2><p>${para}</p>${o.seats ? seats : `<p>Up to fourteen guests at one long table.</p><div class="dots"><i></i><i></i><i></i></div>`}</div></section>
<section id="plan"><div class="wrap"><h2>The year in figures</h2>${o.svgLines ? svgLines : chart}</div></section>
<section id="shop"><div class="wrap"><h2>Plates to take home</h2>${goods(!!o.texture)}</div></section>
<section id="invoice"><div class="wrap"><h2>What the bill says</h2>${o.leaders ? leaders : `<p>${para}</p>`}</div></section>
<section id="steps"><div class="wrap"><h2>How a slot moves on</h2>${o.stepperCut ? steps : steps + scroller}${o.tabsCut ? `<ol class="tabs" role="tablist">${['Waitlisted on Monday', 'Reminded by text', 'Offered to the next', 'Taken by Thursday'].map((t) => `<li><button type="button" role="tab">${t}</button></li>`).join('')}</ol>` : ''}</div></section>
<section id="menu"><div class="wrap"><h2>Three courses</h2>${stack}</div></section>
<section id="visit"><div class="wrap"><h2>Find us</h2><p>${para}</p><p>${para}</p><img class="pic" src="${PIC2}" alt="The canal"></div></section>
</main>
<footer class="wrap" style="padding:64px 48px"><p>Lume, Leipzig. Photographs via Wikimedia Commons.</p></footer>
${o.dock ? '<nav class="dock" aria-label="Main"><a href="#menu">Menu</a><a href="#visit">Visit</a><a href="#private">Private</a></nav>' : ''}${o.bookbar ? '<div class="bookbar"><a href="#visit" style="color:#fff">Book a table</a></div>' : ''}
</body></html>`;
}

// ---------------------------------------------------------------- both ways
const keep = await gate('keeps', page());
assert.deepEqual(keep.map((f) => `${f.check} ${f.sel}`), [], 'a page that keeps the rules: ' + show(keep));
ok('a page of photographs with a chart, three step dots, a shop of photographed plates, a top bar, a sticky stack, a stepper that stacks on a phone, a sideways scroller and a two-line h1 passes all five');

const brk = await gate('breaks', page({ seats: true, svgLines: true, texture: true, leaders: true, stepperCut: true, tabsCut: true, dock: true, bigH1: true }));
const L = of(brk, 'line-diagram');
assert.ok(L.some((f) => f.sev === 'FAIL' && /#private shows 14 outlined circles of 44px set in CSS/.test(f.msg) && /two picture languages/.test(f.msg)), 'the seat circles: ' + show(L));
assert.ok(L.some((f) => f.sev === 'FAIL' && /#plan shows an svg drawn in lines \(\d+ of its \d+ shapes stroked, unfilled\)/.test(f.msg)), 'the svg in strokes: ' + show(L));
assert.ok(L.some((f) => f.sev === 'WARN' && /#invoice draws [23] leader lines to discs/.test(f.msg)), 'the leader lines: ' + show(L));
const T = of(brk, 'product-texture');
assert.equal(T.length, 1, 'the shop of gradient squares: ' + show(brk));
assert.equal(T[0].sev, 'WARN');
assert.match(T[0].msg, /#shop: 4 of the 4 goods in .* are pictured by .*CSS gradients.*not photographed/, T[0].msg);
const B = of(brk, 'bar-covers');
assert.equal(B.length, 1, 'the dock, and only the dock (the top bar and the sticky stack are no fault): ' + show(brk));
assert.match(B[0].msg, /the fixed bar nav\.dock \(300x56px, at the bottom of the screen\) lies over .* at 390px and 1440px/, B[0].msg);
const C = of(brk, 'phone-cut');
assert.ok(C.length >= 1 && C.some((f) => /at 390px ".*" runs \d+px past the screen's right edge and shows cut there \(#steps\)/.test(f.msg)), 'the stepper at 390: ' + show(C));
assert.ok(!C.some((f) => /scroller/.test(f.sel)), 'a sideways scroller of cards is no cut: ' + show(C));
assert.ok(C.some((f) => /"(Reminded by text|Offered to the next|Taken by Thursday)"/.test(f.msg)), 'a hidden sideways scroller of plain steps (round 13 Seamline) is a cut row: ' + show(C));
const H = of(brk, 'heading-lines');
assert.ok(H.some((f) => /the h1 "Fresh pasta on the canal every single night" runs to 3 lines at 390px \(2 at most\)/.test(f.msg)), 'the h1 on three lines at 390: ' + show(H));
ok('seat circles and an svg in strokes on a page of photographs FAIL line-diagram, leader lines to discs WARN; a shop of gradient squares WARNs product-texture; a bottom dock FAILs bar-covers at 390 and 1440; a stepper cut at 390, in a clipped row or a hidden scroller of plain steps, FAILs phone-cut; an h1 on three lines at 390 FAILs heading-lines');

const bar = await gate('bookbar', page({ bookbar: true }), ['--no-pictures2', '--no-rules']);
const BB = of(bar, 'bar-covers');
assert.equal(BB.length, 1, 'the bottom booking bar: ' + show(bar));
assert.match(BB[0].msg, /div\.bookbar \(\d+x64px, at the bottom of the screen\) lies over/, BB[0].msg);
ok('a full-width bottom "Book a table" bar FAILs bar-covers');

// a drawn page (no photographs): its seat circles and strokes are its own picture language
const drawn = await gate('drawn', page({ seats: true, svgLines: true, texture: true }).replace(/<img class="pic"[^>]*>/g, ''), ['--no-phone2', '--no-rules']);
assert.deepEqual(of(drawn, 'line-diagram').concat(of(drawn, 'product-texture')), [], 'a page with no photographs: ' + show(drawn));
ok('on a page with no photographs, line drawings and drawn goods are its one picture language: no line-diagram, no product-texture');

fs.rmSync(TMP, { recursive: true, force: true });

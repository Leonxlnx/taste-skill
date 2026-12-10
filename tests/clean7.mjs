#!/usr/bin/env node
// clean7 (clean-7, 10 Dec): three leftovers of clean-6.
//   item 1  a neutral stays neutral. Chrome reads a colour of OKLCh chroma 0.02 or less with its hue as none, which counts
//           as 0 (a pink), and reads h as 0 inside clamp(), min() and sign() of an oklch() whose origin is an OKLab
//           colour. Every colour step of the kit (backgrounds.css's tints, bands, .bg-tint and stage; system.css's matte
//           and brand ink; diagram.css's node; cards.css's fragment; the hinged sheets' shade; the motion demo's .mini)
//           on a grey, a cream and a stone palette (and the library's cream and slate palettes, a sky and a sage band):
//           a source of chroma 0.002 to 0.03 keeps its hue (3 degrees, or 35 where the step turns the hue by design),
//           a grey source stays grey (chroma 0.004 at most); the violet guard holds on a strong-colour page whose tint
//           comes from an OKLab mix (cobalt-field, ultramarine-yellow); no color-mix in oklch and no oklch() step
//           straight from a colour in the kit's CSS (only through the hue-keeping read)
//   item 2  one beat at a time in the motion kit: a data-scroll="steps" stage whose waiting steps stand at the old .34
//           FAILs the gate's stage-beats (which now walks a steps part that holds its [data-stage]); the kit as it ships
//           passes, and walked every 0.05 screen it never shows two steps' words at rest while every step shows once
//           (the crossing under 0.1 screen), also with an IntersectionObserver that never calls back (the gate's dead-IO
//           pass: motion.js reads the step at the middle on scroll); the kit's own steps pages pass, a list whose stage
//           is hidden (the split tiles) is not walked; hidden-content passes a waiting step (and tells it without that rule)
//   item 3  room in the plan: the short plans of clean-deal's item 4 (the r20 briefs with their own seeds, printed a second
//           time, as kept) under 7.2 KB each, every rule said once: the kept note in a few words, the grounds line with
//           its runs, the scene roles and the captions rule whole (left or right of the picture, never under it, never
//           a box), the big moment pointing at the architecture line, the forms line with its asks, the mark on the nav
//           line where the deal gives one, and no line the long form's scene roles or the colour idea's sections
//   TASTE_SKILL_TMP=<dir> node tests/clean7.mjs [--only 1,2,3]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const assets = path.join(skill, 'assets');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean7-'));
const ok = (m) => console.log('ok - ' + m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);

let chrome = null, server = null, failed = null;
const browser = async () => {
  if (chrome) return chrome;
  const site = path.join(work, 'site');
  fs.mkdirSync(site, { recursive: true });
  fs.symlinkSync(assets, path.join(site, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');
  server = createStaticServer(site, { page: path.join(site, 'index.html') });
  const port = await listenLocal(server, 5611, 5619);
  const b = startChrome({ base: path.join(work, 'chrome'), args: ['--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p = {}) => b.call(m, p, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const size = (w, h) => S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
  const open = async (file, html) => {
    fs.writeFileSync(path.join(site, file), html);
    await S('Page.navigate', { url: 'http://127.0.0.1:' + port + '/' + file });
    for (let i = 0; i < 100; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
    await ev('document.fonts ? document.fonts.ready.then(() => 1) : 1');
    await sleep(400);
  };
  chrome = { b, S, ev, size, open, site, port };
  return chrome;
};

// ---------------------------------------------------------------- colour: a computed CSS colour as OKLab / OKLCh
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const labOfSrgb = ([r, g, b]) => {
  const R = lin(r), G = lin(g), B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
// what the browser computed (rgb(), oklab(), oklch() with a hue or none, color(srgb ...)) as [L, C, h]: none renders as 0
const lch = (css) => {
  const n = (x) => (x === 'none' ? 0 : parseFloat(x));
  let m = css.match(/^oklch\(([^ ]+) ([^ ]+) ([^ )/]+)/);
  if (m) return [n(m[1]), n(m[2]), n(m[3])];
  let lab = null;
  if ((m = css.match(/^oklab\(([^ ]+) ([^ ]+) ([^ )/]+)/))) lab = [n(m[1]), n(m[2]), n(m[3])];
  else if ((m = css.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)/))) lab = labOfSrgb([m[1], m[2], m[3]].map((x) => x / 255));
  else if ((m = css.match(/^color\(srgb ([^ ]+) ([^ ]+) ([^ )/]+)/))) lab = labOfSrgb([n(m[1]), n(m[2]), n(m[3])]);
  else throw new Error('a colour the test cannot read: ' + css);
  const h = (Math.atan2(lab[2], lab[1]) * 180) / Math.PI;
  return [lab[0], Math.hypot(lab[1], lab[2]), h < 0 ? h + 360 : h];
};
const dh = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

try {
  // ---------------------------------------------------------------- item 1: a neutral stays neutral
  if (want(1)) {
    // the kit's CSS: no color-mix in oklch, and every oklch() step reads its origin through the hue-keeping read
    // (oklch(from oklab(from X l calc(a * 100) calc(b * 100)) l c h), or a token of it: --t-x, --st-x) or sets chroma 0
    const files = walk(assets).filter((f) => /\.(css|html)$/.test(f));
    const bad = [];
    for (const f of files) {
      const s = read(f);
      if (/color-mix\(\s*in\s+oklch/.test(s)) bad.push(path.relative(skill, f) + ': color-mix in oklch');
      for (const m of s.matchAll(/oklch\(from /g)) {
        const rest = s.slice(m.index, m.index + 200).replace(/\s+/g, ' ');
        const fine = /^oklch\(from oklch\(from oklab\(from /.test(rest)                                   // the step, through the read
          || /^oklch\(from oklab\(from \S+ l calc\(a \* 100\) calc\(b \* 100\)\) l c h\)/.test(rest)       // the read itself
          || /^oklch\(from (?:var\(--t-x\)|var\(--st-x\)|red) /.test(rest)                                // a token of it; @supports
          || /^oklch\(from \S+ \S+ 0 /.test(rest);                                                         // chroma 0: black or white
        if (!fine) bad.push(path.relative(skill, f) + ': ' + rest.slice(0, 70));
      }
    }
    assert.deepEqual(bad, [], 'an oklch step straight from a colour');

    const SYN = {
      grey: { bg: '#f4f4f4', surface: '#e6e6e6', ink: '#161616', muted: '#555555', accent: '#3a3a3a', 'accent-ink': '#ffffff', action: '#3a3a3a', 'action-ink': '#ffffff', 'inv-bg': '#1a1a1a', 'inv-surface': '#2e2e2e', 'inv-ink': '#f4f4f4', 'inv-muted': '#bdbdbd', 'inv-accent': '#f4f4f4', 'inv-accent-ink': '#111111', 'inv-action': '#f4f4f4', 'inv-action-ink': '#111111' },
      cream: { bg: '#f3efe6', surface: '#e8e2d6', ink: '#2a2622', muted: '#5a534a', accent: '#7d7468', 'accent-ink': '#ffffff', action: '#2a2622', 'action-ink': '#f3efe6', 'inv-bg': '#2a2622', 'inv-surface': '#3d3833', 'inv-ink': '#f3efe6', 'inv-muted': '#cfc8bd', 'inv-accent': '#f3efe6', 'inv-accent-ink': '#2a2622', 'inv-action': '#f3efe6', 'inv-action-ink': '#2a2622' },
      // a mid-tone stone page (data-tint="away": its tints are its own ground pushed away from the ink)
      stone: { bg: '#a9a59c', surface: '#9b978e', ink: '#0e0e0e', muted: '#232323', accent: '#5f5a52', 'accent-ink': '#ffffff', action: '#0e0e0e', 'action-ink': '#a9a59c', 'inv-bg': '#1d1c1a', 'inv-surface': '#2f2d2a', 'inv-ink': '#efece6', 'inv-muted': '#c4c0b8', 'inv-accent': '#efece6', 'inv-accent-ink': '#1d1c1a', 'inv-action': '#efece6', 'inv-action-ink': '#1d1c1a' },
      darkgrey: { bg: '#141414', surface: '#262626', ink: '#f2f2f2', muted: '#b0b0b0', accent: '#d0d0d0', 'accent-ink': '#111111', action: '#f2f2f2', 'action-ink': '#141414', 'inv-bg': '#f2f2f2', 'inv-surface': '#e2e2e2', 'inv-ink': '#141414', 'inv-muted': '#4d4d4d', 'inv-accent': '#141414', 'inv-accent-ink': '#f2f2f2', 'inv-action': '#141414', 'inv-action-ink': '#f2f2f2' },
    };
    const paletteCss = (id) => {
      if (SYN[id]) return ':root { ' + Object.entries(SYN[id]).map(([k, v]) => '--p-' + k + ': ' + v + ';').join(' ') + ' }';
      const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'css', '--page', 'product', '--palette', id, '--type', 'chivo', '--radius', 'soft', '--force'], { cwd: work, encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
      return out.match(/<style>\s*(:root[\s\S]*?)<\/style>/)[1];
    };
    const mini = read(path.join(assets, 'motion', 'demo.html')).match(/\.mini \{ --m-bg: ([^;]+);/)[1];
    // [host, the step's token, its source, does the step turn the hue by design]
    const STEPS = [
      ['html', '--g-hue', 'var(--g-hue-src)', 1], ['html', '--g-hue-b', 'var(--g-hue)', 1], ['html', '--g-pool', 'var(--g-hue)', 0],
      ['html', '--g-hue-t', 'var(--g-hue-2)', 0], ['html', '--g-acc', 'var(--p-accent)', 1], ['html', '--ui-matte', 'color-mix(in oklab, var(--bg) 90%, var(--ink))', 0],
      ['#band', '--t-b', 'var(--bg)', 1], ['#band', '--t-c', 'var(--bg)', 0], ['#tint', '--t-b', 'var(--bg)', 1], ['#tint', '--t-c', 'var(--bg)', 0], ['#tint', '--tone', 'var(--g-hue)', 0],
      ['#stage', '--st-1', 'var(--st-src)', 1], ['#stage', '--st-2', 'var(--st-src)', 1], ['#stage', '--st-3', 'var(--st-src)', 0], ['#stage', '--st-4', 'var(--st-src)', 1],
      ['#brand', '--accent-ink', 'var(--bg)', 0], ['#brand', '--ui-matte', 'color-mix(in oklab, var(--bg) 90%, var(--ink))', 0], ['#inv', '--ui-matte', 'color-mix(in oklab, var(--bg) 90%, var(--ink))', 0],
      ['#dg', '--dg-node', 'var(--card, var(--bg))', 0], ['#invdg', '--dg-node', 'var(--card, var(--bg))', 0], ['#stg', '--fx-bg', 'var(--card)', 0], ['#invstg', '--fx-bg', 'var(--card)', 0],
      ['#mini', '--m-bg', 'var(--card, #fff)', 0], ['#invmini', '--m-bg', 'var(--card, #fff)', 0], ['#hs', '--hs-shade-paper', 'var(--hs-ground-a)', 0],
    ];
    const CASES = ['grey', 'cream', 'stone', 'darkgrey', 'grey@sky', 'cream@sage', 'warm-paper-walnut', 'flour-terracotta', 'cool-white-slate', 'three-stones', 'white-link-blue@sky', 'white-link-blue@painting', 'cobalt-field', 'ultramarine-yellow'];
    const { ev, open } = await browser();
    const tally = { steps: 0, neutral: 0, grey: 0 }, seen = [];
    for (const c of CASES) {
      const [id, ground] = c.split('@');
      await open('neutral-' + c.replace('@', '-') + '.html', `<!doctype html><html lang="en"${ground ? ' data-ground="' + ground + '"' : ''}><head><meta charset="utf-8">
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/ui/cards.css"><link rel="stylesheet" href="assets/backgrounds/backgrounds.css"><link rel="stylesheet" href="assets/diagrams/diagram.css"><link rel="stylesheet" href="assets/scenes/hinged-sheets/scene.css">
<style>${paletteCss(id)} .mini { --m-bg: ${mini}; }</style><script src="assets/backgrounds/backgrounds.js"></script></head><body><main>
<section class="section bg-band" id="band"><p>x</p></section><section class="section bg-band bg-tint" id="tint"><p>x</p></section><div class="bg-stage" id="stage"><div>x</div></div>
<section class="section ground-brand" id="brand"><p>x</p></section>
<section class="section"><div class="card"><div class="dg" id="dg"></div></div><div class="panel"><div class="stage" id="stg"></div></div><div class="mini" id="mini"></div></section>
<section class="section ground-inverse" id="inv"><div class="card"><div class="dg" id="invdg"></div></div><div class="panel"><div class="stage" id="invstg"></div></div><div class="mini" id="invmini"></div></section>
<section data-big-scene="hinged-sheets" id="hs" style="--hs-ground-a: var(--p-bg)"></section></main></body></html>`);
      const got = await ev(`(${JSON.stringify(STEPS)}).map(([sel, v, src]) => { const host = document.querySelector(sel), d = document.createElement('i'); d.style.display = 'none'; (host === document.documentElement ? document.body : host).append(d);
        d.style.color = 'var(' + v + ')'; const res = getComputedStyle(d).color; d.style.color = src; const s = getComputedStyle(d).color; d.remove(); return { res, s }; })`);
      got.forEach((g, i) => {
        const [sel, v, , turns] = STEPS[i], [, sC, sh] = lch(g.s), [, rC, rh] = lch(g.res), at = c + ' ' + sel + ' ' + v + ': ' + g.s + ' -> ' + g.res;
        tally.steps++;
        if (sC <= 0.002) { tally.grey++; assert.ok(rC <= 0.004, at + ': a grey took chroma ' + rC.toFixed(4)); }
        else if (sC < 0.03) { tally.neutral++; if (rC > 0.002) assert.ok(dh(sh, rh) <= (turns ? 35 : 3), at + ': hue ' + sh.toFixed(0) + ' -> ' + rh.toFixed(0)); }
        // the violet guard (an OKLCh hue in 262-338 moved to 250 or 345) holds where the tint comes from an OKLab mix
        if (['cobalt-field', 'ultramarine-yellow'].includes(c) && v === '--g-hue') { assert.ok(rh < 262 || rh > 338, at + ': a violet tint'); seen.push(c + ' --g-hue at ' + rh.toFixed(0)); }
      });
    }
    // the fault, as this browser shows it: a cream read through oklch() comes out pink
    const fault = await ev(`(() => { const d = document.createElement('i'); document.body.append(d); d.style.color = 'oklch(from #f3efe6 l c h)'; const a = getComputedStyle(d).color; d.style.color = 'color-mix(in oklch, #f3efe6 30%, #000)'; const b = getComputedStyle(d).color; d.remove(); return [a, b]; })()`);
    ok('item 1: a neutral stays neutral: ' + tally.steps + ' colour steps on ' + CASES.length + ' palettes (' + tally.neutral + ' from a near-neutral keep their hue, ' + tally.grey + ' from a grey stay grey); ' + seen.join(', ') + '; no color-mix in oklch and no oklch step straight from a colour in ' + files.length + ' CSS and HTML files (this browser reads #f3efe6 through oklch as ' + fault[0] + ', mixed 30% with black in oklch as ' + fault[1] + ')');
  }

  // ---------------------------------------------------------------- item 2: one beat at a time in the motion kit
  if (want(2)) {
    const { stageBeatsWalk, stageBeatFindings } = await import(pathToFileURL(path.join(skill, 'scripts', 'study-checks.mjs')).href);
    const { b, S, ev, size, open, port } = await browser();
    // the gate's live tab says Chrome (motion.js keeps a headless still shot still)
    await S('Emulation.setUserAgentOverride', { userAgent: String((await b.call('Browser.getVersion', {})).userAgent || '').replace(/HeadlessChrome/g, 'Chrome') });
    await size(1440, 900);
    const pic = (t) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="100%" height="100%" fill="${t}"/></svg>`)}`;
    const STEPS = ['Thrown on the wheel', 'Dried for a week', 'Glazed by hand', 'Fired twice'];
    const page = (css = '') => `<!doctype html><html lang="en" data-motion><head><meta charset="utf-8"><title>Halde: stoneware from Lisbon</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/motion/motion.css">
<style>.tour.m-steps-on{display:grid;grid-template-columns:5fr 7fr;gap:96px} .tour.m-steps-on [data-step]{min-height:62vh;display:grid;align-content:center}
.tour [data-stage]{position:sticky;top:calc(50vh - 260px);height:520px;align-self:start;overflow:clip;border-radius:16px} .m-view img{width:100%;height:100%;object-fit:cover;display:block}
[data-step] h3{font-size:32px;line-height:1.15} ${css}</style></head><body><main>
<section class="section" style="min-height:100vh"><div class="wrap"><h1>Stoneware from Lisbon</h1></div></section>
<section class="section" id="how"><div class="wrap"><h2>From clay to cup</h2><div class="tour" data-scroll="steps"><div class="steps">
${STEPS.map((t, i) => `<article data-step><h3>${t}</h3><p>Step ${i + 1}: one line about it.</p><figure data-step-media><img alt="" src="${pic(['#b08a5a', '#8a6a4a', '#6a5a4a', '#4a3a2a'][i])}"></figure></article>`).join('')}
</div><div data-stage></div></div></div></section>
<section class="section" style="min-height:100vh"><div class="wrap"><h2>Order a set</h2></div></section></main><script type="module" src="assets/motion/motion.js"></script></body></html>`;
    const walk = async () => { const X = await ev('(' + stageBeatsWalk.toString() + ')()'); return { X, F: stageBeatFindings(X) }; };
    const say = (F) => F.map((f) => f.sev + ' ' + f.msg).join(' | ');
    // the old kit: the waiting steps at .34
    await open('steps-old.html', page('[data-scroll="steps"].m-steps-on [data-step]:not(.is-active) { opacity: .34 }'));
    const O = await walk();
    assert.equal(O.X.tracks.length, 1, 'the steps part is read as a held stage: ' + JSON.stringify(O.X));
    const two = O.F.filter((f) => f.check === 'stage-beats' && f.sev === 'FAIL' && /two beats' words on the screen at once/.test(f.msg));
    assert.ok(two.length === 1 && /opacity 0\.34/.test(two[0].msg), 'the waiting steps at .34 show two beats at once: FAIL: ' + say(O.F));
    // the kit as it ships
    await open('steps-kit.html', page());
    const K = await walk();
    assert.ok(K.X.tracks.length === 1 && K.X.tracks[0].beats === 4 && K.X.tracks[0].two.length === 0 && !K.F.some((f) => f.sev === 'FAIL'), 'the kit shows one step at each resting step: ' + say(K.F) + JSON.stringify(K.X.tracks));
    // walked every 0.05 screen, each position at rest: never two steps' words at 30% or more, every step shown
    const fine = `(async () => { const part = document.querySelector('[data-scroll="steps"]'), steps = [...part.querySelectorAll('[data-step]')], H = innerHeight;
      const op = (e) => { let o = 1; for (let a = e; a && a.nodeType === 1; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity); return o; };
      const r0 = part.getBoundingClientRect(), y0 = r0.top + scrollY - H / 2, y1 = r0.bottom + scrollY - H / 2; let most = 0, at = [], n = 0; const seen = new Set();
      for (let y = y0; y <= y1; y += H * 0.05) { scrollTo(0, y); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); await new Promise((r) => setTimeout(r, 380)); n++;
        const on = steps.map((s, i) => { const q = s.querySelector('h3').getBoundingClientRect(); return q.bottom > 0 && q.top < H && op(s.querySelector('h3')) >= 0.3 ? i : -1; }).filter((i) => i >= 0);
        on.forEach((i) => seen.add(i)); if (on.length > most) { most = on.length; at = on; } }
      scrollTo(0, 0); return { n, most, at, seen: [...seen] }; })()`;
    const R = await ev(fine);
    assert.ok(R.most === 1 && R.seen.length === 4, 'walked every 0.05 screen: ' + JSON.stringify(R));
    // hidden-content (consistency.mjs's own probe) passes a waiting step, and without that rule tells it
    const src = read(path.join(skill, 'scripts', 'consistency.mjs')), i0 = src.indexOf('function hiddenProbe() {'), probe = src.slice(i0, src.indexOf('\n}\n', i0) + 2);
    const bare = probe.replace(/ {4}const waitStep[^\n]*\n {4}if \(waitStep[^\n]*\n/, '');
    assert.ok(i0 > 0 && bare !== probe, 'consistency.mjs passes a waiting [data-step]');
    const hid = await ev(`(async () => { window.lyRules = window.lyRules || { choiceStatus: () => false }; const part = document.querySelector('[data-scroll="steps"]'); scrollTo(0, part.getBoundingClientRect().top + scrollY + innerHeight * 0.6 - innerHeight / 2);
      await new Promise((r) => setTimeout(r, 700)); return { kit: (${probe})().map((x) => x.text), bare: (${bare})().map((x) => x.text) }; })()`);
    assert.ok(hid.kit.length === 0 && hid.bare.some((t) => STEPS.some((w) => t.includes(w))), 'hidden-content and the waiting steps: ' + JSON.stringify(hid));
    // an IntersectionObserver that never calls back (the gate's dead-IO pass): the steps still change at the middle
    const { identifier } = await S('Page.addScriptToEvaluateOnNewDocument', { source: 'window.IntersectionObserver = class { constructor() {} observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };' });
    await open('steps-kit-deadio.html', page());
    const D = await ev(fine);
    await S('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    assert.ok(D.most === 1 && D.seen.length === 4, 'with a dead IntersectionObserver: ' + JSON.stringify(D));
    // the kit's own pages with a steps part: every held one passes, a list whose stage is hidden is not walked
    const kit = ['sec-feature-list-sticky-index-split-tiles', 'sec-greying-line-list-beside-sticky-picture-card', 'sec-pinned-giant-word-sequence', 'sec-pinned-three-step-media-panel-and-word-roller', 'sec-steps-pinned-rail-photo-words', 'sec-steps-sticky-rolling-numeral', 'sec-sticky-notched-media-beside-text-steps'].map((n) => 'sections/' + n).concat(['expressive/demo']);
    const rows = [];
    for (const k of kit) {
      await S('Page.navigate', { url: 'http://127.0.0.1:' + port + '/assets/' + k + '.html' });
      for (let i = 0; i < 100; i++) { await sleep(100); if (await ev('document.readyState === "complete"').catch(() => false)) break; }
      await sleep(800);
      const { X, F } = await walk();
      assert.ok(!F.some((f) => f.check === 'stage-beats'), k + ': ' + say(F));
      if (/split-tiles/.test(k)) assert.equal(X.tracks.length, 0, k + ': a list that marks its row is no held stage');
      else assert.equal(X.tracks.length, 1, k + ': its held steps are walked');
      rows.push(k.split('/').pop().replace(/^sec-/, '') + (X.tracks.length ? ' ' + X.tracks[0].steps + ' steps' : ' not held'));
    }
    ok('item 2: one beat at a time in the motion kit: the waiting steps at .34 ' + two[0].msg.slice(two[0].msg.indexOf('two beats'), two[0].msg.indexOf(':', two[0].msg.indexOf('screens of scroll'))) + ' (FAIL); the kit passes (' + K.X.tracks[0].steps + ' resting steps), walked every 0.05 screen ' + R.n + ' positions with one step at most and all 4 shown, the same with a dead IntersectionObserver; hidden-content passes a waiting step (and without its rule tells ' + hid.bare.length + '); the kit\'s pages: ' + rows.join(', '));
  }

  // ---------------------------------------------------------------- item 3: room in the plan
  if (want(3)) {
    const src = read(path.join(ROOT, 'tests', 'clean-deal.mjs')), i0 = src.indexOf('const R20 = [');
    const R20 = (0, eval)(src.slice(i0 + 'const R20 = '.length, src.indexOf('];', i0) + 1).replace(/\/\/[^\n]*\n/g, '\n'));
    assert.ok(R20.length >= 7, 'clean-deal item 4 lists its plans');
    const rows = [];
    for (const r of R20) {
      const dir = path.join(work, 'plan-' + r.name); fs.mkdirSync(path.join(dir, '.taste-skill'), { recursive: true });
      const args = [...Object.entries(r.inputs).flatMap(([k, v]) => ['--' + k, String(v)]), '--seed', r.seed];
      const run = (v) => execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args, '--no-record', '--no-recent', ...(v ? ['--verbose'] : [])], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } }).replace(/\r\n/g, '\n');
      const long = run(true), out = run(false), kb = Buffer.byteLength(out) / 1024, p = JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8'));
      const line = (label) => (out.split('\n').find((l) => l.startsWith('  ' + label.padEnd(13))) || '').slice(15);
      assert.ok(kb < 7.2, r.name + ': the short plan takes ' + kb.toFixed(2) + ' KB (under 7.2)');
      assert.ok(/^KEPT from plan\.json: every decision below\.$/m.test(out), r.name + ': the kept note in a few words');
      if (new Set(p.scenes.map((x) => x.ground || '--p-bg')).size > 1) assert.match(line('grounds'), /, in runs, never back and forth: .+ on --p-/, r.name + ': the grounds line names its runs');
      if (/^ {15}data-scene="<role>"/m.test(long)) {
        assert.match(line('scene roles'), /data-scene="<role>".*boxed panels only in a practical scene \(references\/picture-idea\.md\)/, r.name + ': the scene roles once');
        assert.ok(!/bleed: a picture, film, 3D or screen edge to edge/.test(out), r.name + ': the long form\'s role list in the short plan');
      }
      if (line('captions')) assert.match(line('captions'), /class sc-caption.*to the left or right of the picture on the (?:page|stage) ground; never under it, never a filled panel, card or box over a photograph\.$/, r.name + ': the captions rule whole: ' + line('captions'));
      if (/^ {2}big moment +the architecture /m.test(long)) assert.match(line('big moment'), /\(the architecture line above\).*: the page's one held stage and its peak; nothing else pins beside it; build it first, after the hero$/, r.name + ': the big moment points at the architecture line');
      if (line('forms')) assert.match(line('forms'), /One form on the page.+ is a button or a link to it, never a second form/, r.name + ': the forms line keeps its asks');
      const mark = /data-mark="([^"]+)"/.exec(long.split('\n').find((l) => l.startsWith('  buttons ')) || '');
      if (mark) assert.ok(line('nav').includes('mark data-mark="' + mark[1] + '" on the logo'), r.name + ': the mark on the nav line: ' + line('nav'));
      assert.ok(!/\((?:ink|paper once): section/.test(line('colour')), r.name + ': the colour line lists the sections the section lines name');
      rows.push(r.name + ' ' + kb.toFixed(2));
    }
    ok('item 3: room in the plan: the short plans (kept, as clean-deal item 4 prints them) ' + rows.join(', ') + ' KB, all under 7.2, each rule once');
  }
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
  try { fs.rmSync(work, { recursive: true, force: true }); } catch {}
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean7: all passed');

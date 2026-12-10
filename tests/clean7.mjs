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
//   TASTE_SKILL_TMP=<dir> node tests/clean7.mjs [--only 1,2,3]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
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
} catch (e) { failed = e; }
finally {
  try { await chrome?.b.close(); } catch {}
  try { server?.close(); } catch {}
  try { fs.rmSync(work, { recursive: true, force: true }); } catch {}
}
if (failed) { console.error('not ok - ' + (failed.stack || failed.message)); process.exit(1); }
console.log('clean7: all passed');

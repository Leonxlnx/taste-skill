#!/usr/bin/env node
// clean11-a (clean-11 Part A, 11 Dec, from round 27): no gimmicks, the before-after on one subject.
//   item 1  no rotated or band wordmark hero and no offer card on the photograph on a quiet or lively page (r27 Kalkhof's
//           side-spine, "gimmicky", "no rotated wordmark"): the heroes marked loud (side-spine, badge-on-field,
//           marquee-name, photo) are dealt on a loud page only; the gate's tilt FAILs a name set vertically
//   item 2  sheet-rises rises with a straight edge on a calm page (r27 Kalkhof's notch "cut into" the photograph): the plan
//           names the edge, the kit's skeleton and demo are straight, the gate's temper FAILs a notch on a quiet page
//   item 3  a before-after shows one subject in both frames (r27 Feld's two breweries, "reads broken"): the wipe is dealt
//           only with a pair (--has pair), the type form otherwise; photo-pair names one subject; the gate's pair-subject
//           WARNs r27 Feld's #brewery
//   item 4  a software hero's headline leads (r27 Tracewell's 44px note, "h3 scale"): the window heroes set 56 to 64px,
//           hero-match's windowRule FAILs 44px or a window over 62% of the width
//   item 5  a figure carries its unit (r27 Nordlicht's bare "50,000"): figure-unit FAILs it, "50,000 hours" passes
//   item 6  no toys (r27 Osteria's guest slider): no plan line deals a slider for a count on a calm page; count-slider
//           FAILs a range input for guests outside the form, a select in the form passes
//   Companion runs (the brief): clean10-a, clean9-a, openings, hero-match, deal-variety, clean-deal, clean7, layouts.
//   TASTE_SKILL_TMP=<dir> node tests/clean11-a.mjs [--only 1,2,3,4,5,6] [--no-browser]
import { withoutComments } from '../skills/taste-skill/scripts/lib/source-markup.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'clean11-a-'));
const ok = (m) => console.log('ok - ' + m);
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : new Set(String(process.argv[i + 1] || '').split(',')); })();
const want = (n) => !only || only.has(String(n));
const browser = !process.argv.includes('--no-browser');
const read = (f) => fs.readFileSync(f, 'utf8');
const imp = (rel) => import(pathToFileURL(path.join(skill, rel)).href);
const { loadHeroes } = await imp('scripts/lib/hero-sig.mjs');
const heroes = loadHeroes(path.join(skill, 'assets', 'layout')).heroes;
const LOUD = heroes.filter((h) => h.loud).map((h) => h.id);
const plan = (name, inputs, seed) => {
  const dir = path.join(work, name);
  fs.mkdirSync(path.join(dir, '.taste-skill'), { recursive: true });
  const args = [...Object.entries(inputs).flatMap(([k, v]) => ['--' + k, String(v)]), '--seed', seed, '--no-record', '--no-recent'];
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
  return { out: out.replace(/\r\n/g, '\n'), p: JSON.parse(read(path.join(dir, '.taste-skill', 'plan.json'))) };
};
// the 30 calm briefs of clean10-a (pages that are not software, one game) and three software briefs
const src = read(path.join(ROOT, 'tests', 'clean10-a.mjs'));
const CALM30 = (0, eval)(src.slice(src.indexOf('const CALM30 = ') + 'const CALM30 = '.length, src.indexOf('];\nconst SOFT') + 1 || src.indexOf('];\r\nconst SOFT') + 1).replace(/KALKHOF\.inputs\.brief|OSTERIA\.inputs\.brief|FELD\.inputs\.brief|NORDLICHT\.inputs\.brief/g, (m) => JSON.stringify((/Website for [^']+/.exec(src.slice(src.indexOf('const ' + m.split('.')[0] + ' = '))) || [''])[0])));
const SOFT = (0, eval)(src.slice(src.indexOf('const SOFT = ') + 'const SOFT = '.length, src.indexOf(']];', src.indexOf('const SOFT = ')) + 2));
const FELD = CALM30.find((b) => b[0] === 'feld')[2];
const COUNT_SLIDER = /\bsliders?\b[^.;|]{0,60}\b(?:guests?|seats?|people|party|persons?|tickets?|nights?|count)\b|\b(?:guests?|seats?|people|party|persons?|tickets?|nights?)\b[^.;|]{0,40}\bsliders?\b/i;

let failed = null;
try {
  assert.equal(CALM30.length, 30, 'the thirty calm briefs');
  assert.ok(CALM30.every((b) => /^Website for /.test(b[2])), 'every calm brief read');
  // ---------------------------------------------------------------- items 1, 2, 3, 6 on thirty calm plans
  const plans = [];
  if (want(1) || want(2) || want(3) || want(6)) {
    for (const [name, page, brief] of CALM30) plans.push({ name, page, ...plan(name, { page, brief, ...(page === 'gaming' ? {} : { has: page === 'product' ? 'object' : 'photo' }) }, 'c11a-' + name) });
    ok(plans.length + ' calm plans dealt (' + [...new Set(plans.map((x) => x.p.temper))].join(', ') + ')');
  }
  if (want(1)) {
    assert.deepEqual([...LOUD].sort(), ['badge-on-field', 'marquee-name', 'photo', 'side-spine'], 'the heroes marked loud: ' + LOUD.join(', '));
    for (const x of plans) if (x.p.temper !== 'loud') assert.ok(!LOUD.includes(x.p.hero) || (x.p.hero === 'photo' && x.p.heroVariant === 'world'), x.name + ' (' + x.p.temper + '): the loud hero ' + x.p.hero + ' dealt');
    const stats = (temper) => execFileSync(process.execPath, [path.join(skill, 'assets', 'layout', 'deal.mjs'), '--type', 'place', '--has', 'photo', '--temper', temper, '--stats', '200'], { cwd: work, encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } }).match(/^fitting heroes: \d+ \((.*)\)$/m)[1].split(', ');
    const quiet = stats('quiet'), lively = stats('lively'), loud = stats('loud');
    for (const id of LOUD) { assert.ok(!quiet.includes(id) && !lively.includes(id), id + ' fits a quiet or lively place'); }
    assert.ok(loud.includes('side-spine'), 'a loud place keeps side-spine: ' + loud.join(', '));
    // --hero still prints it (a brief that asks for it)
    const forced = JSON.parse(execFileSync(process.execPath, [path.join(skill, 'assets', 'layout', 'deal.mjs'), '--type', 'place', '--has', 'photo', '--temper', 'quiet', '--hero', 'side-spine', '--json', '--no-record'], { cwd: work, encoding: 'utf8', env: { ...process.env, TASTE_SKILL_RECENT: 'off' } }));
    assert.equal(forced.hero.id, 'side-spine');
    assert.match(read(path.join(skill, 'references', 'layout-v4.md')), /marked `loud`[\s\S]{0,200}side-spine/, 'layout-v4.md names the loud heroes');
    ok('item 1: no plan of ' + plans.length + ' calm pages dealt ' + LOUD.join(', ') + '; a quiet or lively place fits ' + quiet.length + ' heroes, a loud one ' + loud.length + ' (side-spine among them); --hero still prints it');
  }
  if (want(2)) {
    const sheets = plans.filter((x) => x.p.opening?.id === 'sheet-rises');
    for (const x of sheets) {
      assert.equal(x.p.opening.edge, 'straight', x.name + ': the sheet\'s edge ' + x.p.opening.edge);
      const l = x.out.split('\n').find((s) => s.startsWith('  opening')) || '';
      assert.match(l, /top edge straight \(data-edge="straight"\)/, x.name + ': the opening line names the straight edge: ' + l);
    }
    for (const x of plans) assert.doesNotMatch(x.out, /data-edge="notch"/, x.name + ': a calm plan names the notch');
    const kit = withoutComments(read(path.join(skill, 'assets', 'openings', 'sheet-rises.html'))), demo = read(path.join(skill, 'assets', 'openings', 'demo', 'sheet-rises.html'));
    assert.match(kit, /class="op-edge" data-edge="straight"/, 'the skeleton\'s edge is straight');
    assert.match(demo, /class="op-edge" data-edge="straight"/, 'the demo\'s edge is straight');
    assert.match(read(path.join(skill, 'assets', 'openings', 'openings.css')), /\.op-edge\[data-edge="straight"\] \{ display: none; \}/, 'openings.css draws nothing above a straight sheet');
    const { openingLines, edgeOf } = await imp('scripts/openings.mjs');
    const pick = JSON.parse(read(path.join(skill, 'assets', 'openings', 'index.json'))).openings.find((o) => o.id === 'sheet-rises');
    assert.match(openingLines({ pick }, { temper: 'quiet' })[2], /straight: data-edge="straight"/);
    assert.match(openingLines({ pick }, { temper: 'loud' })[2], /notch \(data-edge="notch"\)/);
    assert.equal(edgeOf('lively'), 'straight');
    ok('item 2: ' + sheets.length + ' of the calm plans took sheet-rises, each with its edge straight (plan.json and the opening line); none names the notch; the skeleton and demo are straight; a loud page may shape it');
  }
  if (want(3)) {
    const ba = plans.filter((x) => x.p.move?.id === 'before-after');
    for (const x of ba) {
      assert.equal(x.p.move.form, 'type', x.name + ': a before-after with no pair takes its type form');
      assert.match(x.out, /Then: /, x.name + ': the type form\'s two lines');
    }
    const md = await imp('scripts/move-deal.mjs');
    const without = md.dealMove({ brief: FELD, page: 'service', client: 'Atelier Feld' });
    const withPair = md.dealMove({ brief: FELD, page: 'service', client: 'Atelier Feld', has: 'photo,pair' });
    assert.equal(without.id, 'before-after'); assert.equal(without.form, 'type');
    assert.match(without.beats[0], /^Then: brewery\. Now: music school\./, 'the type form\'s beat: ' + without.beats[0]);
    assert.match(md.moveLines(without).join('\n'), /no pair in hand[\s\S]*photos\.mjs pair/, 'the move line says how to find a pair');
    assert.equal(withPair.form, 'pair'); assert.match(withPair.line, /wipes the old state to the new/);
    assert.ok(md.pairInHand('Website for X. We supply our own before and after photographs of the mill.'), 'the client\'s own then-and-now photographs are a pair');
    const pp = await imp('scripts/lib/photo-pair.mjs');
    assert.equal(pp.sameSubject('Toppila Brewery Oulu 20190530 01', 'Halle, Engelhardt-Brauerei-2'), false, 'r27 Feld\'s two breweries are two subjects');
    assert.equal(pp.sameSubject('Toppila Brewery Oulu 20150721', 'Toppila Brewery Oulu 20190530 01'), true, 'one brewery twice is one subject');
    assert.equal(pp.pairsOf([{ id: 'f1', alt: 'Toppila Brewery Oulu 2015', source: 'commons', orientation: 'landscape' }, { id: 'f2', alt: 'Toppila Brewery Oulu 2019', source: 'commons', orientation: 'landscape' }, { id: 'f3', alt: 'Halle, Engelhardt-Brauerei', source: 'commons', orientation: 'landscape' }]).length, 1);
    const feld = 'E:/tasteskill-test-255/r27-opus-feld/index.html';
    if (fs.existsSync(feld)) {
      const w = pp.pairChecks(feld, read(feld));
      assert.ok(w.some((f) => f.check === 'pair-subject' && /Toppila[\s\S]*Engelhardt/.test(f.msg)), 'r27 Feld: ' + JSON.stringify(w));
      // the same page with the wipe in its type form is not held
      assert.deepEqual(pp.pairChecks(feld, read(feld).replace('data-mv="before-after"', 'data-mv="before-after" data-mv-form="type"')), []);
      ok('item 3: r27 Feld\'s #brewery WARNs pair-subject: ' + w[0].msg.slice(0, 110));
    } else console.log('skip - item 3: the r27 Feld page is not on this machine');
    const css = read(path.join(skill, 'assets', 'moves', 'moves.css')), demo = read(path.join(skill, 'assets', 'moves', 'demo', 'before-after-type.html'));
    assert.match(css, /\[data-mv="before-after"\]\[data-mv-form="type"\] :is\(\.mv-ba__old, \.mv-ba__edge, \.mv-ba__labels\) \{ display: none !important; \}/);
    assert.match(demo, /data-mv-form="type"/); assert.doesNotMatch(demo, /mv-ba__old|mv-ba__labels/); assert.match(demo, /class="mv-ba__lines" data-readout><span>Then: /);
    ok('item 3: ' + ba.length + ' calm plans dealt before-after, each in its type form; Feld takes the wipe only with --has pair; one subject or two read from the titles');
  }
  if (want(6)) {
    for (const x of plans) {
      const hit = x.out.split('\n').find((l) => COUNT_SLIDER.test(l.replace(/"[^"]*"/g, '""')));
      assert.ok(!hit, x.name + ': a slider for a count dealt: ' + hit);
    }
    assert.match(read(path.join(skill, 'references', 'interactions.md')), /No toys\. A count the visitor picks[\s\S]{0,120}select or a number field/);
    assert.match(read(path.join(skill, 'scripts', 'scene-deal.mjs')), /is chosen in the form \(a select or a number field, never a slider/);
    ok('item 6: no line of ' + plans.length + ' calm plans deals a slider for a count; interactions.md and the price line say a select or a number field in the form');
  }
  // ---------------------------------------------------------------- item 4: the software heroes
  if (want(4)) {
    const hs = await imp('scripts/lib/hero-sig.mjs');
    for (const id of hs.WINDOW_HEROES) { const h = heroes.find((x) => x.id === id); assert.ok(h.h1.size[0] >= 56 && h.h1.size[0] <= 64, id + ': its headline at ' + h.h1.size[0] + 'px at 1440'); }
    assert.match(read(path.join(skill, 'assets', 'layout', 'heroes-d.css')), /--hd-h1-demo: clamp\(34px, [^)]*, 64px\)/);
    const sp = { kind: 'software', pageType: 'software', hero: 'live-demo', heroScale: 'quiet' };
    assert.deepEqual(hs.windowRule(sp, { text: 'left', media: 'right', px: 44, mediaW: 0.58 }).map((f) => f.where), ['hero headline beside the window'], 'r27 Tracewell\'s 44px note FAILs');
    assert.deepEqual(hs.windowRule(sp, { text: 'left', media: 'right', px: 64, mediaW: 0.47 }), [], 'the kit\'s 64px with the window at 47% passes');
    assert.deepEqual(hs.windowRule(sp, { text: 'left', media: 'right', px: 64, mediaW: 0.72 }).map((f) => f.where), ['hero window share']);
    assert.deepEqual(hs.windowRule({ ...sp, kind: 'place', pageType: 'place' }, { text: 'left', media: 'right', px: 44, mediaW: 0.7 }), [], 'a place page is not held to it');
    assert.ok(hs.heroMatch(sp, { text: 'over', align: 'left', media: 'behind', h1: 'quiet', px: 44, words: 7, second: 16 }, heroes).some((f) => f.where === 'hero headline beside the window'), 'hero-match holds it');
    const soft = [];
    for (const [name, page, brief] of SOFT) {
      const { out, p } = plan('soft-' + name, { page, brief, has: 'ui', hero: 'live-demo' }, 'c11a-s-' + name);
      assert.equal(p.hero, 'live-demo');
      const l = out.split('\n').find((s) => s.startsWith('  hero size')) || '';
      assert.match(l, /64px at 1440/, name + ': the hero size line: ' + l);
      soft.push(name);
    }
    ok('item 4: the window heroes set 56 to 64px (live-demo 64), the plan says 64px (' + soft.join(', ') + '), and hero-match FAILs a 44px headline or a window over 62% of the width on a software page');
  }
  // ---------------------------------------------------------------- the gate in Chrome: items 1, 2, 5, 6
  if (browser && (want(1) || want(2) || want(5) || want(6))) {
    const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Nordlicht: a reading lamp from Hamburg</title>
<style>body{margin:0;font:17px/1.5 system-ui,sans-serif;color:#111;background:#f6f5f2} .wrap{max-width:1280px;margin:0 auto;padding:0 80px} section{padding:120px 0} h1{font-size:64px;line-height:1.05;margin:0} h2{font-size:48px;margin:0 0 24px} .big{font-size:96px;margin:0;line-height:1} .op-edge{display:block;height:32px;background:#f6f5f2}</style></head>
<body><main id="top">${body}</main><footer class="wrap"><p>Nordlicht, Hamburg</p></footer></body></html>`;
    const BAD = page(`<section class="hero"><div class="wrap"><h1 style="writing-mode: vertical-rl">Nordlicht</h1><p>One reading lamp, machined from one block.</p></div></section>
<section data-op-next><div class="op-edge" data-edge="notch" aria-hidden="true"></div><div class="wrap"><h2>Thirty-four years of reading</h2><p class="big">50,000</p><p>hours the LED is rated for</p></div></section>
<section id="private"><div class="wrap"><h2>Fourteen of you get a door</h2><label for="party">How many of you?</label> <input id="party" type="range" min="2" max="14" value="4" data-choice="guests"></div></section>`);
    const GOOD = page(`<section class="hero"><div class="wrap"><h1>Nordlicht</h1><p>One reading lamp, machined from one block.</p></div></section>
<section data-op-next><div class="op-edge" data-edge="straight" aria-hidden="true"></div><div class="wrap"><h2>Thirty-four years of reading</h2><p class="big">50,000 <span>hours</span></p><p>The LED is rated for it.</p></div></section>
<section id="private"><div class="wrap"><h2>Fourteen of you get a door</h2><form action="#"><label for="party">How many of you?</label> <select id="party" name="guests"><option>2</option><option>14</option></select> <button type="submit">Ask about the room</button></form></div></section>`);
    const checks = {};
    for (const [name, html] of [['bad', BAD], ['good', GOOD]]) {
      const dir = path.join(work, 'gate-' + name); fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html);
      const r = spawnSync(process.execPath, [path.join(skill, 'scripts', 'consistency.mjs'), path.join(dir, 'index.html'), '--quick', '--widths', '1440', '--json', '--no-screens', '--no-study', '--no-finish', '--no-narrow', '--out', path.join(dir, 'out'), '--profile', path.join(work, 'chrome-' + name)], { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 900000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
      let rep = null; try { rep = JSON.parse(r.stdout); } catch { /* not json */ }
      assert.ok(rep, name + ': consistency.mjs printed no report: ' + (r.stdout + r.stderr).slice(-1200));
      checks[name] = (rep.widths || []).flatMap((w) => w.findings || []).filter((f) => f.sev === 'FAIL');
    }
    const has = (name, check, re) => checks[name].some((f) => f.check === check && re.test(f.msg));
    if (want(1)) { assert.ok(has('bad', 'tilt', /set vertically/), 'a vertical name FAILs tilt: ' + checks.bad.map((f) => f.check).join(', ')); assert.ok(!has('good', 'tilt', /set vertically/)); }
    if (want(2)) { assert.ok(has('bad', 'temper', /data-edge="notch"/), 'a notched sheet FAILs temper on a quiet page'); assert.ok(!has('good', 'temper', /data-edge/)); }
    if (want(5)) { assert.ok(has('bad', 'figure-unit', /"50,000" stands at 96px with no unit/), 'a bare 50,000 FAILs figure-unit: ' + checks.bad.map((f) => f.check + ' ' + f.msg.slice(0, 50)).join(' | ')); assert.ok(!checks.good.some((f) => f.check === 'figure-unit'), '50,000 hours passes: ' + checks.good.filter((f) => f.check === 'figure-unit').map((f) => f.msg).join(' | ')); }
    if (want(6)) { assert.ok(has('bad', 'count-slider', /slider outside the form/), 'a guest slider FAILs count-slider'); assert.ok(!checks.good.some((f) => f.check === 'count-slider'), 'a select in the form passes'); }
    ok('items 1, 2, 5, 6 in Chrome at 1440: the bad page FAILs ' + [...new Set(checks.bad.filter((f) => ['tilt', 'temper', 'figure-unit', 'count-slider'].includes(f.check)).map((f) => f.check))].join(', ') + '; the fixed page none of them');
  }
} catch (e) { failed = e; }
if (failed) { console.error(failed); process.exitCode = 1; }
else console.log('clean11-a: all passed');

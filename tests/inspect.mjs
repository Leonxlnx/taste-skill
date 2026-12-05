#!/usr/bin/env node
// The close look (scripts/inspect.mjs) and the gate's polish step, on a fixture page with four kinds of visual:
//  1. a crude svg object (one flat fill, no light) drawn small in a large grey frame, a rich product view (a side list,
//     a toolbar, ten rows, one selected row in the accent), a blurry raster (a 160x96 file drawn at 640x384) and a fine
//     svg (gradients, a filter, two stroke widths, small parts, filling its frame): the hints say what is measured for
//     each; the sheets, the crops, inspect.md and inspect.json exist; one run takes under 60 seconds;
//  2. --round appends rounds to .taste-skill/polish.md with the gate's own fingerprint and an empty Changed list; on the
//     page unchanged since the last round it adds none, renders nothing and says so;
//  3. the gate (the real gate.mjs with stand-in checkers that pass, in a scratch skill folder) FAILs polish-missing,
//     polish-once and polish-stale and clears each, both ways: no round; one round; Changed empty before the last;
//     a Changed list but the page the same at the next round (part 4, a record written by hand); a page changed after the last round by a new section
//     (stale) and by one word (not stale); the polish step is never a round; a hook stop blocks once, then lets go;
//  4. the stale test's thresholds on snapshots (no browser).
//   node tests/inspect.mjs        (scratch in $TASTE_SKILL_TMP when set, else the OS temp folder; Chrome profile in
//                                  $TASTE_SKILL_CHROME_PROFILE when set)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'inspect-'));
const PROFILE = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'chrome');
let failed = 0;
const check = (ok, msg, extra) => { if (ok) console.log('ok - ' + msg); else { failed++; console.error('not ok - ' + msg + (extra ? '\n    ' + String(extra).split('\n').slice(-8).join('\n    ') : '')); } };

// ---------------------------------------------------------------- the scratch skill: the real gate and inspect, stand-in checkers
const SKILL = path.join(TMP, 'skill');
for (const d of ['scripts', 'references', path.join('assets', 'layout')]) fs.mkdirSync(path.join(SKILL, d), { recursive: true });
fs.writeFileSync(path.join(SKILL, 'SKILL.md'), '---\nname: design-taste-frontend\n---\n');
for (const f of ['gate.mjs', 'inspect.mjs', 'craft-checks.mjs']) fs.copyFileSync(path.join(SRC, 'scripts', f), path.join(SKILL, 'scripts', f));
// the shared modules both use (the server, the browser, link-checked writes, the processes, the watchdog)
fs.cpSync(path.join(SRC, 'scripts', 'lib'), path.join(SKILL, 'scripts', 'lib'), { recursive: true });
fs.copyFileSync(path.join(SRC, 'references', 'craft-checklist.json'), path.join(SKILL, 'references', 'craft-checklist.json'));
fs.writeFileSync(path.join(SKILL, 'scripts', 'consistency.mjs'), "console.log(JSON.stringify({ widths: [{ width: 1440, findings: [] }, { width: 390, findings: [] }] }));\n");
fs.writeFileSync(path.join(SKILL, 'scripts', 'copy-lint.mjs'), "console.log(JSON.stringify({ files: [{ findings: [] }] }));\n");
fs.writeFileSync(path.join(SKILL, 'assets', 'layout', 'check.mjs'), "console.log('[]');\n");
const GATE = path.join(SKILL, 'scripts', 'gate.mjs'), INSPECT = path.join(SKILL, 'scripts', 'inspect.mjs');

// ---------------------------------------------------------------- the fixture page
const P = path.join(TMP, 'site');
fs.mkdirSync(path.join(P, '.taste-skill'), { recursive: true });
// the signature move the gate asks for (SKILL.md step 3): named in the notes, marked on the page
fs.writeFileSync(path.join(P, '.taste-skill', 'copy.md'), '# Copy notes\n\n## Fact sheet\nWhat it is: a test.\nProducts: none\n\nSignature: #lamp | the lamp drawn at full size, lit from its own bulb | one light, three tones, a contact shadow\n');
// a 160x96 picture (a gradient with stripes), to be drawn at 640x384: soft at 2x
{
  const w = 160, h = 96, raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = 40 + x; raw[o + 1] = 90 + y; raw[o + 2] = (x >> 3) % 2 ? 200 : 120; }
  const chunk = (n, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const b = Buffer.concat([Buffer.from(n), d]); const c = Buffer.alloc(4); c.writeUInt32BE(zlib.crc32(b) >>> 0); return Buffer.concat([l, b, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  fs.writeFileSync(path.join(P, 'workshop.png'), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
const rows = Array.from({ length: 10 }, (_, i) => `<div class="row${i === 2 ? ' is-selected' : ''}"${i === 2 ? ' aria-selected="true"' : ''}><span>14:0${9 - i}:12</span><span>POST /orders/${4100 + i}</span><span>${i % 3 ? 'Paid' : 'Pending'}</span><span>${(i + 1) * 37}.00</span></div>`).join('\n      ');
const screws = Array.from({ length: 10 }, (_, i) => `<circle cx="${100 + i * 48}" cy="352" r="3.5" fill="#3b2a12" stroke="#fff6e0" stroke-width="1"/>`).join('');
const PAGE = (extra = '', title = 'The camera') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="page-type" content="product"><title>Inspect fixture</title>
<style>
body { margin: 0; font: 16px/1.4 Arial, sans-serif; background: #fafafa; color: #1d1d1f; }
section { padding: 56px 0; } .wrap { max-width: 1180px; margin: 0 auto; padding: 0 24px; } h2 { margin: 0 0 24px; font-size: 32px; }
.frame { margin: 0; border-radius: 12px; }
.crude { background: #e4e6ea; height: 520px; display: grid; place-items: center; } .crude svg { width: 200px; height: 150px; }
.app { display: grid; grid-template-columns: 200px 1fr; border: 1px solid #d4d4d8; border-radius: 12px; background: #fff; overflow: hidden; font-size: 14px; }
.app aside { background: #f4f4f5; padding: 16px; display: grid; gap: 10px; align-content: start; } .app aside .is-on { color: #2f5bea; font-weight: 700; }
.tools { display: flex; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #e4e4e7; font-size: 13px; } .tools b { font-size: 18px; margin-right: auto; }
.row { display: grid; grid-template-columns: 1fr 2fr 1fr 1fr; padding: 10px 16px; border-bottom: 1px solid #f0f0f2; } .row.is-selected { background: #2f5bea; color: #fff; }
.photo img { display: block; width: 640px; height: 384px; object-fit: cover; border-radius: 12px; }
.fine { background: #eef0f2; } .fine svg { display: block; width: 100%; height: auto; }
</style></head><body><main>
<section id="crude"><div class="wrap"><h2>${title}</h2>
  <figure class="frame crude" data-visual="Thermal camera"><svg viewBox="0 0 200 150" role="img" aria-label="A thermal camera">
    <rect x="20" y="40" width="160" height="90" rx="8" fill="#7d8a96"/><rect x="60" y="20" width="60" height="24" fill="#7d8a96"/>
    <circle cx="100" cy="85" r="30" fill="#7d8a96"/><circle cx="100" cy="85" r="18" fill="#5a6570"/>
    <rect x="140" y="52" width="24" height="12" fill="#7d8a96"/><rect x="30" y="52" width="16" height="10" fill="#7d8a96"/>
    <rect x="30" y="110" width="40" height="8" fill="#7d8a96"/><rect x="130" y="110" width="40" height="8" fill="#7d8a96"/>
    <circle cx="160" cy="30" r="6" fill="#d8dde2"/>
  </svg></figure></div></section>
<section id="board"><div class="wrap"><h2>The order board</h2>
  <div class="app" data-ui data-visual="Example order board">
    <aside><span class="is-on">Orders</span><span>Customers</span><span>Payouts</span><span>Reports</span><span>Settings</span></aside>
    <div><div class="tools"><b>Orders</b><span>Search</span><span>Filter</span><span>Export</span></div>
      ${rows}
    </div>
  </div></div></section>
<section id="workshop"><div class="wrap"><h2>The workshop</h2><div class="photo"><img src="workshop.png" width="640" height="384" alt="The workshop bench"></div></div></section>
<section id="lamp" data-own="lamp" data-signature><div class="wrap"><h2>The lamp</h2>
  <figure class="frame fine" data-visual="The lamp"><svg viewBox="0 0 640 400" role="img" aria-label="A brass lamp">
    <defs><linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dca6"/><stop offset=".55" stop-color="#c8914a"/><stop offset="1" stop-color="#7a4f1d"/></linearGradient>
      <radialGradient id="glow" cx=".3" cy=".25" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="8"/></filter></defs>
    <rect width="640" height="400" fill="#e9ecef"/>
    <ellipse cx="320" cy="378" rx="270" ry="16" fill="#1c1408" opacity=".25" filter="url(#soft)"/>
    <rect x="30" y="24" width="580" height="346" rx="26" fill="url(#brass)" stroke="#5a3a12" stroke-width="2"/>
    <rect x="30" y="24" width="580" height="346" rx="26" fill="url(#glow)"/>
    <path d="M70 70h500M70 300h500" stroke="#fff3d6" stroke-width="1" opacity=".7"/>
    <circle cx="320" cy="190" r="96" fill="#3b2a12" stroke="#f3d9a4" stroke-width="3"/><circle cx="320" cy="190" r="62" fill="#1d150a"/>
    <circle cx="296" cy="164" r="14" fill="#fff" opacity=".55"/>
    <rect x="460" y="90" width="90" height="34" rx="8" fill="#26303a"/><rect x="470" y="100" width="40" height="14" rx="3" fill="#9fe870"/>
    ${screws}
  </svg></figure></div></section>
${extra}
</main></body></html>
`;
const page = path.join(P, 'index.html');
fs.writeFileSync(page, PAGE());

const node = (script, args, opts = {}) => {
  const t = Date.now();
  const r = spawnSync(process.execPath, [script, ...args], { cwd: P, encoding: 'utf8', timeout: 180000, input: opts.input ?? '', env: { ...process.env, TASTE_SKILL_TMP: TMP, TASTE_SKILL_GATE_HANDOFF: '', ...opts.env } });
  const out = (r.stdout || '') + (r.stderr || '');
  return { code: r.status, out, last: (r.stdout || '').trim().split('\n').pop() || '', stdout: r.stdout || '', seconds: (Date.now() - t) / 1000 };
};
const inspect = (args = []) => node(INSPECT, ['index.html', '--profile', PROFILE, ...args]);
const gate = (args = []) => node(GATE, args);
const hook = () => { const r = node(GATE, ['--hook', 'claude'], { input: JSON.stringify({ cwd: P, session_id: 's1' }) }); let d = null; try { d = JSON.parse(r.stdout || 'null'); } catch { d = null; } return { ...r, decision: d }; };
const dot = (f) => path.join(P, '.taste-skill', f);
const state = () => JSON.parse(fs.readFileSync(dot('gate.json'), 'utf8'));
const polish = () => { try { return fs.readFileSync(dot('polish.md'), 'utf8'); } catch { return ''; } };
const fill = (round, line) => { const t = polish(); const parts = t.split(new RegExp(`(^## Round ${round},.*$)`, 'm')); check(parts.length === 3, `polish.md has a round ${round} to fill in`); const after = parts[2].replace(/(\*\*Changed\*\*[^\n]*\n(?:<!--[\s\S]*?-->\n)?)/, `$1- ${line}\n`); fs.writeFileSync(dot('polish.md'), parts[0] + parts[1] + after); };

// ---------------------------------------------------------------- 1. the hints, the sheets and the crops
let r = inspect();
check(r.code === 0, `inspect.mjs runs (${r.seconds.toFixed(1)} s)`, r.out);
check(r.seconds < 60, `  in under 60 seconds (${r.seconds.toFixed(1)} s)`);
const OUT = dot('inspect');
for (const f of ['visuals-1440.jpg', 'visuals-390.jpg', 'sections-1440.jpg', 'inspect.md', 'inspect.json']) check(fs.existsSync(path.join(OUT, f)) && fs.statSync(path.join(OUT, f)).size > 500, `  writes ${f}`);
let J = null; try { J = JSON.parse(fs.readFileSync(path.join(OUT, 'inspect.json'), 'utf8')); } catch (e) { check(false, 'inspect.json parses', e.message); }
if (J) {
  const d = J.views.find((v) => v.width === 1440), m = J.views.find((v) => v.width === 390);
  check(d.visuals.every((v) => fs.existsSync(path.join(OUT, v.file))) && m.visuals.every((v) => fs.existsSync(path.join(OUT, v.file))), `  a 2x crop per visual (${d.visuals.map((v) => v.file).join(', ')}; ${m.visuals.map((v) => v.file).join(', ')})`);
  check(J.views[0].sections.length === 4, `  four sections cut at 1440 (${J.views[0].sections.length})`);
  const by = (v, s) => v.visuals.find((x) => x.sel.includes(s));
  const md = fs.readFileSync(path.join(OUT, 'inspect.md'), 'utf8');
  for (const [W, v] of [[1440, d], [390, m]]) {
    const crude = by(v, '#crude'), board = by(v, '#board'), photo = by(v, '#workshop'), lamp = by(v, '#lamp');
    check(crude && board && photo && lamp && v.visuals.length === 4, `${W}: the four visuals are found, one each (${v.visuals.map((x) => `${x.id} ${x.kind} ${x.sel}`).join('; ')})`);
    if (!(crude && board && photo && lamp)) continue;
    const h = (x) => x.hints.join('\n');
    check(crude.kind === 'svg' && crude.frame && /figure/.test(crude.frame.sel) && /one flat fill \(#7d8a96\) on 7 of 9 filled shapes, \d+% of their area/.test(h(crude)) && crude.svg.topShare > 0.7 && /no gradient, no filter, no pattern, no clip/.test(h(crude)),
      `${W}: the crude svg: "one flat fill on 7 of 9", no gradient, filter, pattern or clip; its frame is the figure`, h(crude));
    check(crude.px && crude.px.boxShare < 0.2 && /flat: few tones/.test(h(crude)) && /the widest, \d+px/.test(h(crude)),
      `${W}: the crude svg's drawn content covers ${crude.px && Math.round(crude.px.boxShare * 100)}% of its frame, with the widest empty margin named and few tones`, h(crude));
    check(board.kind === 'product-view' && board.text.items >= 40 && board.text.rows >= 11 && /a selected state/.test(h(board)) && /#2f5bea|#2e5bea|#305aea/i.test(h(board)),
      `${W}: the product view: ${board.text.items} text items in ${board.text.rows} rows, a selected state, the accent named`, h(board));
    check(photo.kind === 'raster' && /160×96/.test(h(photo)) && /soft \(it needs a file \d+ px wide\)/.test(h(photo)) && /Placeholder: not/.test(h(photo)),
      `${W}: the raster: its 160×96 file is soft at 2x, with the width it needs; not a placeholder`, h(photo));
    check(lamp.kind === 'svg' && lamp.svg.grads >= 2 && (lamp.svg.filters >= 1) && lamp.svg.strokes.length >= 2 && lamp.svg.sizes[2] >= 10 && !/: flat|one flat fill|flat: few tones/.test(h(lamp)) && lamp.svg.gradShare > 0.5 && lamp.px.spanW > 0.85,
      `${W}: the fine svg: gradients (on ${Math.round(lamp.svg.gradShare * 100)}% of the filled area), a filter, ${lamp.svg.strokes.length} stroke widths, ${lamp.svg.sizes[2]} small parts, no flat fill over half its area, spans ${Math.round(lamp.px.spanW * 100)}% of its frame`, h(lamp));
  }
  check(/## Finish questions/.test(md) && (md.match(/^- \*\*\w+\*\*/gm) || []).length >= 10 && /- Ask: /.test(md), 'inspect.md ends with the finish questions of craft-checklist.json and names them per visual');
  check(!/score|grade|\/10\b/i.test(md), 'inspect.md holds no score or grade');
}
const list = JSON.parse(fs.readFileSync(path.join(SRC, 'references', 'craft-checklist.json'), 'utf8'));
check(Array.isArray(list) && list.length <= 15 && list.every((q) => typeof q.id === 'string' && Array.isArray(q.kinds) && q.kinds.length && typeof q.question === 'string' && q.question.endsWith('?')), `craft-checklist.json: ${list.length} questions as [{id, kinds, question}]`);

// ---------------------------------------------------------------- 2 and 3. the rounds and the gate's polish step
r = gate(['--start', 'index.html']);
r = gate();
check(r.code === 1 && /^GATE: FAIL 1 \(polish-missing: the polish step, not a round\)$/.test(r.last), `every check passes but no round: polish-missing (${r.last})`, r.out);
check(r.out.includes(`node "${INSPECT}" "index.html" --round`) && /visuals-1440\.jpg/.test(r.out) && /sections-1440\.jpg/.test(r.out) && /\*\*Changed\*\*/.test(r.out), '  it prints what to run, what to open and where to write', r.out);
check(!state().round && fs.existsSync(dot('build.json')), `  it is not a round and the build stays open (round ${state().round})`);
let h1 = hook();
check(h1.decision && h1.decision.decision === 'block' && /polish-missing/.test(h1.decision.reason) && /inspect\.mjs/.test(h1.decision.reason), 'a hook stop blocks with polish-missing and what to run', h1.out);
h1 = hook();
check(h1.code === 0 && !h1.decision, '  the next hook stop on the unchanged page and record is let go', h1.out);

r = inspect(['--round']);
const fp1 = JSON.parse(gate(['--fingerprint', 'index.html']).last).fp;
check(r.code === 0 && /^## Round 1, /m.test(polish()) && polish().includes(`Fingerprint: ${fp1}`) && /\*\*Changed\*\*/.test(polish()) && /Crops: d01\.png/.test(polish()), `--round appends round 1 with the gate's fingerprint (${fp1}), the crops and an empty Changed list`, polish());
check(fs.existsSync(path.join(OUT, 'round-1', 'visuals-1440.jpg')), '  and keeps the round\'s sheets in round-1/');
r = gate();
check(/^GATE: FAIL 1 \(polish-once/.test(r.last) && /has one round/.test(r.out), `one round: polish-once (${r.last})`, r.out);
fill(1, 'D1, the camera: three tones per face, a lens highlight and a contact shadow');
r = gate();
check(/^GATE: FAIL 1 \(polish-once/.test(r.last), `one round with its Changed filled in: still polish-once (${r.last})`, r.out);
r = inspect(['--round']);
check(r.code === 1 && /the page has not changed since round 1 \(fingerprint [0-9a-f]{16}\): this is not a new round/.test(r.out) && !/^## Round 2, /m.test(polish()) && !fs.existsSync(path.join(OUT, 'round-2')) && fs.existsSync(path.join(OUT, 'visuals-1440.jpg')),
  '--round on the page unchanged since round 1: not a new round, the record and the sheets left as they are, and it says so', r.out);
// the change, made: the camera gets a gradient; then the second look
fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('<rect x="20" y="40" width="160" height="90" rx="8" fill="#7d8a96"/>', '<defs><linearGradient id="cam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9b4be"/><stop offset="1" stop-color="#55616c"/></linearGradient></defs><rect x="20" y="40" width="160" height="90" rx="8" fill="url(#cam)"/>'));
r = inspect(['--round']);
check(r.code === 0 && /^## Round 2, /m.test(polish()), '--round on the changed page appends round 2', polish());
r = gate();
check(r.code === 0 && r.last === 'GATE: PASS' && fs.existsSync(dot('build.done.json')), `two rounds, a change listed and made, the last round of this page: PASS (${r.last})`, r.out);
check(state().round === 1, `  no round was spent on the polish step: the PASS is round 1 (round ${state().round})`);
J = JSON.parse(fs.readFileSync(path.join(OUT, 'inspect.json'), 'utf8'));
const cam = J.views[0].visuals.find((x) => x.sel.includes('#crude'));
check(cam && cam.svg.grads === 1 && /gradient on 1 shape/.test(cam.hints.join(' ')), '  and the third look sees the gradient on the camera', cam && cam.hints.join('\n'));

// one word after the last round: small, no new round needed
fs.writeFileSync(page, PAGE('', 'The thermal camera').replace('<rect x="20" y="40" width="160" height="90" rx="8" fill="#7d8a96"/>', '<defs><linearGradient id="cam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9b4be"/><stop offset="1" stop-color="#55616c"/></linearGradient></defs><rect x="20" y="40" width="160" height="90" rx="8" fill="url(#cam)"/>'));
r = gate();
check(r.last === 'GATE: PASS' && /changed a little after polish round 2 \(\d+ of \d+ own lines, the same sections\)/.test(r.out), `one word changed after the last round: not stale, PASS (${r.last})`, r.out);
// a new section after the last round: stale, then one more round clears it
fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('</main>', '<section id="faq"><div class="wrap"><h2>Questions</h2><p>How long does the battery last? Six hours.</p></div></section>\n</main>'));
r = gate();
check(/^GATE: FAIL 1 \(polish-stale/.test(r.last) && /new: section#faq/.test(r.out), `a new section after the last round: polish-stale (${r.last})`, r.out);
r = gate();
check(/^GATE: FAIL 1 \(polish-stale/.test(r.last), `  and again on the unchanged page and record (${r.last})`, r.out);
r = inspect(['--round']);
r = gate();
check(r.last === 'GATE: PASS' && /^## Round 3, /m.test(polish()), `one more round of the changed page clears it (${r.last})`, r.out);

// ---------------------------------------------------------------- 4. the stale test's thresholds, without a browser
const { polishVerdict, snapshotOf, changeBetween, appendRound, readPolish, sameAsLastRound } = await import(pathToFileURL(path.join(SRC, 'scripts', 'inspect.mjs')).href);
{
  const d = path.join(TMP, 'unit'), dd = path.join(d, '.taste-skill'); fs.mkdirSync(dd, { recursive: true });
  const f = path.join(d, 'index.html');
  const lines = (n, tag = 'p') => Array.from({ length: n }, (_, i) => `<${tag}>line ${i}</${tag}>`).join('\n');
  fs.writeFileSync(f, `<main>\n<section id="a">\n${lines(400)}\n</section>\n<section id="b"></section>\n</main>\n`);
  const s0 = snapshotOf([f], d, f);
  appendRound(dd, { at: 'x', fp: 'aaaaaaaaaaaaaaaa', page: 'index.html', sheets: [], crops: [], notes: '', snapshot: s0 });
  appendRound(dd, { at: 'y', fp: 'bbbbbbbbbbbbbbbb', page: 'index.html', sheets: [], crops: [], notes: '', snapshot: s0 });
  const t = fs.readFileSync(path.join(dd, 'polish.md'), 'utf8').replace(/(## Round 1,[\s\S]*?\*\*Changed\*\*\n<!--[\s\S]*?-->\n)/, '$1- D2, the chart: one series in the accent, the others grey\n');
  fs.writeFileSync(path.join(dd, 'polish.md'), t);
  check(readPolish(path.join(dd, 'polish.md')).rounds.map((x) => x.changed.length).join(',') === '1,0', 'readPolish: a filled Changed line counts, the template comment does not');
  const v = (fp) => polishVerdict({ dot: dd, fp, current: () => snapshotOf([f], d, f), run: 'inspect', open: [] });
  check(v('bbbbbbbbbbbbbbbb') === null, 'the page as at the last round: passes');
  fs.writeFileSync(f, `<main>\n<section id="a">\n${lines(380)}\n${lines(20, 'li')}\n</section>\n<section id="b"></section>\n</main>\n`);
  let x = v('cccccccccccccccc');
  check(x && x.note && !x.check, `20 of 405 lines changed (4.9%): small, passes with a note (${x && (x.note || x.msg)})`);
  fs.writeFileSync(f, `<main>\n<section id="a">\n${lines(370)}\n${lines(30, 'li')}\n</section>\n<section id="b"></section>\n</main>\n`);
  x = v('cccccccccccccccc');
  check(x && x.check === 'polish-stale' && /30 of the page's 405 own lines/.test(x.msg), `30 of 405 lines changed (7.4%): polish-stale (${x && x.msg})`);
  fs.writeFileSync(f, `<main>\n<section id="b"></section>\n<section id="a">\n${lines(400)}\n</section>\n</main>\n`);
  x = v('cccccccccccccccc');
  check(x && x.check === 'polish-stale' && /a new order/.test(x.msg), `the same sections in a new order: polish-stale (${x && x.msg})`);
  check(changeBetween({ lines: { a: 'x y z' } }, { lines: { a: 'z y x' } }).changed === 0, 'a moved line is not a change');
  // two rounds of the same page with a change listed (a record from before the refusal, or one written by hand): the
  // gate still names it; --round itself now refuses such a round (sameAsLastRound)
  const e = path.join(TMP, 'unit-same', '.taste-skill'); fs.mkdirSync(e, { recursive: true });
  appendRound(e, { at: 'x', fp: 'dddddddddddddddd', page: 'index.html', sheets: [], crops: [], notes: '', snapshot: s0 });
  fs.appendFileSync(path.join(e, 'polish.md'), '- D1, the camera: three tones per face and a contact shadow\n');
  appendRound(e, { at: 'y', fp: 'dddddddddddddddd', page: 'index.html', sheets: [], crops: [], notes: '', snapshot: s0 });
  x = polishVerdict({ dot: e, fp: 'dddddddddddddddd', current: () => s0, run: 'inspect', open: [] });
  check(x && x.check === 'polish-once' && /the page at round 2 is the same/.test(x.msg), `round 1 lists a change but the page is the same at round 2: polish-once (${x && x.msg})`);
  const same = typeof sameAsLastRound === 'function' ? sameAsLastRound : () => 'missing';
  check(same(e, 'dddddddddddddddd')?.n === 2 && same(e, 'eeeeeeeeeeeeeeee') === null && same(e, null) === null, 'sameAsLastRound: the last round when the fingerprint is its own, else null');
}

if (!process.env.INSPECT_TEST_KEEP) { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { /* a profile still held: left in the temp folder */ } } else console.log('kept: ' + TMP);
if (failed) { console.error(`\n${failed} check(s) failed`); process.exit(1); }
console.log('\nall inspect checks passed');

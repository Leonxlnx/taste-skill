// The calibration gallery of references/craft.md (assets/craft). Run with Node 22 or newer:
//   node tests/craft.mjs [--profile <chrome profile dir>] [--no-browser]
// CHROME_PATH may point to a Chromium installation. One headless Chrome (scripts/lib/browser.mjs: over a pipe, a fresh
// profile under --profile removed when it closes); the pages are served on 127.0.0.1 by scripts/lib/serve.mjs.
//
// It checks, for every pair file and for the gallery:
//   1. the file names at least three moves, and every move it names exists in references/craft.md (the bold names);
//   2. no file under assets/craft refers to a network URL;
//   3. no binary file is in assets/craft, and nothing there is above 50 KB unless it is HTML text;
//   4. in headless Chrome at 1440 wide the page loads with no console error and no horizontal overflow, and both
//      halves of every pair have a drawn size (a stage that collapsed to nothing is a broken pair);
//   5. the crude checks (scripts/craft-checks.mjs) are quiet on every finished half and catch at least 70% of the crude
//      halves of the drawn pairs (the table is printed), and each fires on its crude section of a fixture and not on
//      its finished one;
//   6. the photograph pairs (photo-*.html): every photograph is a file of the kit's own folders (assets/photos/img,
//      assets/layout/img) whose licence is the Unsplash License, CC0 or public domain, with alt text and its real
//      width and height; in Chrome every photograph loads, the photographs of the finished half cover at least a
//      quarter of its stage (both shares are printed), and at 390 wide the pair still has
//      no horizontal overflow.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const skill = fileURLToPath(new URL('../skills/taste-skill/', import.meta.url));
const craftDir = join(skill, 'assets', 'craft');
const craftMd = readFileSync(join(skill, 'references', 'craft.md'), 'utf8');

/* ---------------------------------------------------------------- the files */
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const files = walk(craftDir);
const pairs = readdirSync(join(craftDir, 'pairs')).filter((f) => f.endsWith('.html')).sort();
// 1b. the finished half is what a builder copies: no builder words a visitor reads there (house rule 1), no file name
// ("photos/dining.webp"), no "stand-in" or "placeholder", in its text, an SVG <text>, or an alt, aria-label or title
const FILE_NAME = /\b[\w-]+(?:\/[\w-]+)*\.(?:jpe?g|png|webp|avif|gif|svg|mp4|webm)\b/i, BUILDER = /\bstand-?ins?\b|\bplaceholders?\b/i;
const finishedText = (html) => [...html.matchAll(/<figure class="finished">([\s\S]*?)<figcaption><b>Finished\.<\/b>/g)].flatMap((m) => {
  const h = m[1].replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(style|script|template|defs)\b[\s\S]*?<\/\1>/gi, ' ');
  return [...[...h.matchAll(/\s(?:alt|aria-label|title)="([^"]*)"/g)].map((a) => a[1]), ...h.replace(/<[^>]+>/g, '\n').split('\n').map((t) => t.trim()).filter(Boolean)];
});
for (const rel of ['index.html', ...pairs.map((f) => 'pairs/' + f)]) {
  const said = finishedText(readFileSync(join(craftDir, rel), 'utf8')).filter((t) => FILE_NAME.test(t) || BUILDER.test(t));
  assert.equal(said.length, 0, `${rel}: the finished half shows builder words a visitor would read: ${said.slice(0, 3).map((t) => JSON.stringify(t.slice(0, 60))).join(', ')}`);
}
console.log('ok - no file name or builder word in the finished half of ' + pairs.length + ' pairs and the gallery');
assert(pairs.length >= 30, `assets/craft/pairs holds ${pairs.length} pairs; thirty are the minimum`);
const photoPairs = pairs.filter((f) => f.startsWith('photo-') && f !== 'photo-stand-in.html');
assert(photoPairs.length >= 8, `assets/craft/pairs holds ${photoPairs.length} photograph pairs; eight are the minimum`);
assert(existsSync(join(craftDir, 'index.html')), 'assets/craft/index.html is missing');

/* ---------------------------------------------------------------- 1. the moves */
const known = new Set([...craftMd.matchAll(/\*\*([^*\n]+?)\.\*\*/g)].map((m) => m[1].trim()));
assert(known.size >= 30, `references/craft.md names ${known.size} moves in bold; expected thirty or more`);
const words = craftMd.replace(/`[^`]*`/g, ' ').split(/\s+/).filter(Boolean).length;
assert(words <= 3200, `references/craft.md has ${words} words; the limit is 3,200`);
const movesOf = (html) => {
  const block = (html.match(/<section class="moves"[\s\S]*?<\/section>/g) || []).join('\n');
  return [...block.matchAll(/<li><b>([^<]+)<\/b>/g)].map((m) => m[1].trim());
};
const used = new Set();
for (const f of pairs) {
  const html = readFileSync(join(craftDir, 'pairs', f), 'utf8');
  const moves = movesOf(html);
  assert(moves.length >= 3, `pairs/${f} names ${moves.length} moves; three are the minimum`);
  assert(moves.length <= 6, `pairs/${f} names ${moves.length} moves; six are the maximum`);
  for (const m of moves) { assert(known.has(m), `pairs/${f} names the move "${m}", which is not a bold move name in references/craft.md`); used.add(m); }
  assert(/<figure class="crude">/.test(html) && /<figure class="finished">/.test(html), `pairs/${f} needs a crude and a finished figure`);
  assert(craftMd.includes(`${f}`), `references/craft.md never points to pairs/${f}`);
}
const index = readFileSync(join(craftDir, 'index.html'), 'utf8');
for (const f of pairs) assert(index.includes(`pairs/${f}`), `assets/craft/index.html does not link pairs/${f}`);
// ids must be unique in the gallery, where every pair shares one document (a gradient of one pair must not paint another)
const ids = [...index.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
assert.equal(dup.length, 0, `assets/craft/index.html repeats ids: ${[...new Set(dup)].slice(0, 8).join(', ')}`);

/* ---------------------------------------------------------------- 2. no network, 3. no binaries */
const TEXT = new Set(['.html', '.css', '.svg', '.md', '.js', '.mjs', '.json']);
for (const f of files) {
  const rel = relative(skill, f).replaceAll('\\', '/');
  const size = statSync(f).size;
  assert(TEXT.has(extname(f).toLowerCase()), `${rel} is not a text file; the gallery carries no binary`);
  if (extname(f).toLowerCase() !== '.html') assert(size <= 50 * 1024, `${rel} is ${size} bytes; the limit is 50 KB`);
  const text = readFileSync(f, 'utf8');
  // the SVG and XHTML namespace names are identifiers, not requests
  const net = [...text.matchAll(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'<>)]*/gi)].map((m) => m[0]).filter((u) => !/^https?:\/\/www\.w3\.org\/(2000\/svg|1999\/xhtml|1999\/xlink)$/.test(u));
  assert.equal(net.length, 0, `${rel} refers to the network: ${net.slice(0, 3).join(', ')}`);
  assert(!/@import|<script\b/i.test(text), `${rel} has a script or an @import; a pair is static HTML, CSS and SVG`);
}
/* ---------------------------------------------------------------- 6. the photographs (static part) */
const OPEN = /^(Unsplash License|CC0|Public Domain Mark 1\.0)$/;
const licence = new Map();   // path under assets/ -> licence
for (const p of JSON.parse(readFileSync(join(skill, 'assets', 'photos', 'photos.json'), 'utf8')).photos) for (const f of p.files || []) licence.set('photos/' + f.file, p.licence);
for (const p of JSON.parse(readFileSync(join(skill, 'assets', 'layout', 'img', 'credits.json'), 'utf8')).photos) licence.set('layout/img/' + p.file, p.licence);
const PHOTO_MOVES = ['One picture carries it', 'Crop for the subject', 'The quiet area', 'Scrim only where needed', 'The phone crop', 'One light across a set', 'Rhythm of sizes', 'Detail beside the whole', 'The picture proves a fact', 'One series'];
for (const m of PHOTO_MOVES) assert(known.has(m), `references/craft.md lacks the photograph move "${m}"`);
let photoCount = 0;
for (const [f, up] of [...photoPairs.map((x) => ['pairs/' + x, '../../']), ['index.html', '../']]) {
  const html = readFileSync(join(craftDir, f), 'utf8');
  const tags = [...html.matchAll(/<(?:img|source)\b[^>]*>/g)].map((m) => m[0]);
  if (f !== 'index.html') {
    assert(tags.some((t) => t.startsWith('<img')), `${f} is a photograph pair and shows no photograph`);
    const moves = movesOf(html);
    assert(moves.filter((m) => PHOTO_MOVES.includes(m)).length >= 2, `${f} names fewer than two of the photograph moves`);
    assert(/Photographs?[^<]*(CC0|Unsplash License|Public Domain)/.test(html), `${f} prints no credit line with the licence`);
  }
  for (const t of tags) {
    const srcs = t.startsWith('<img') ? [(t.match(/\ssrc="([^"]+)"/) || [])[1]] : (t.match(/\ssrcset="([^"]+)"/) || [, ''])[1].split(',').map((x) => x.trim().split(/\s+/)[0]);
    for (const src of srcs) {
      assert(src && src.startsWith(up), `${f}: a photograph is not referenced from the kit's folders: ${t.slice(0, 90)}`);
      const rel = src.slice(up.length);
      assert(/^(photos\/img|layout\/img)\//.test(rel) && existsSync(join(skill, 'assets', rel)), `${f}: ${src} is not a file of assets/photos/img or assets/layout/img`);
      assert(OPEN.test(licence.get(rel) || ''), `${f}: ${rel} has the licence "${licence.get(rel)}"; only the Unsplash License, CC0 and public domain are used here`);
      photoCount++;
    }
    if (t.startsWith('<img')) {
      assert(/\salt="[^"]{8,}"/.test(t), `${f}: a photograph has no alt text: ${t.slice(0, 90)}`);
      assert(/\swidth="\d+"/.test(t) && /\sheight="\d+"/.test(t), `${f}: a photograph has no width and height: ${t.slice(0, 90)}`);
    }
  }
}
console.log(`craft: ${photoPairs.length} photograph pairs, ${photoCount} references to kit photographs, all under an open licence`);
console.log(`craft: ${pairs.length} pairs, ${used.size} of ${known.size} moves used, ${words} words in craft.md, ${files.length} files, no network reference`);

/* ---------------------------------------------------------------- 4. headless Chrome at 1440, 5. the crude checks */
if (opt('no-browser')) { console.log('craft: browser checks skipped (--no-browser)'); process.exit(0); }
// the fixture: for each crude check a crude section and a finished one (the pairs teach the same in full)
const lines = (n, w) => Array.from({ length: n }, (_, i) => `<line x1="20" y1="${10 + i * 11}" x2="380" y2="${10 + i * 11}" stroke="#333" stroke-width="${typeof w === 'function' ? w(i) : w}"/>`).join('');
const blob = '<path d="M120 90 Q200 40 280 90 L290 210 Q200 250 110 210 Z"';
const FIXTURE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Crude checks</title><style>
body { margin: 0; font: 16px/1.4 Arial, sans-serif; background: #fafafa; color: #1d1d1f; }
section { padding: 40px; } h2 { margin: 0 0 12px; font-size: 28px; } svg { display: block; }
.row { border-bottom: 1px solid #dddddd; padding: 6px 0; } .row.soft { border-bottom-color: rgb(0 0 0 / .12); }
.win { width: 640px; background: #fff; }
.ic .body { fill: #e4572e; }
</style></head><body><main>
<section id="flat"><svg width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#ececea"/>${blob} fill="#9a9a9a"/><circle cx="200" cy="140" r="40" fill="#555"/><rect x="150" y="215" width="100" height="18" fill="#333"/></svg></section>
<section id="flat-ok"><svg width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9c9c9"/><stop offset="1" stop-color="#6b6b6b"/></linearGradient><filter id="f1" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="6"/></filter></defs><rect width="400" height="300" fill="#ececea"/><ellipse cx="200" cy="240" rx="110" ry="14" fill="#000" opacity=".3" filter="url(#f1)"/>${blob} fill="url(#g1)"/><circle cx="200" cy="140" r="40" fill="#555"/></svg></section>
<section id="shadowless"><svg width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#ececea"/><defs><linearGradient id="g2"><stop offset="0" stop-color="#bbb"/><stop offset="1" stop-color="#777"/></linearGradient></defs>${blob} fill="url(#g2)"/></svg></section>
<section id="shadowed"><svg width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#ececea"/><defs><linearGradient id="g3"><stop offset="0" stop-color="#bbb"/><stop offset="1" stop-color="#777"/></linearGradient><filter id="f3" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs><ellipse cx="200" cy="232" rx="100" ry="10" fill="#000" opacity=".35" filter="url(#f3)"/>${blob} fill="url(#g3)"/></svg></section>
<section id="one-weight"><svg width="400" height="300" viewBox="0 0 400 300">${lines(25, 2)}</svg></section>
<section id="weights"><svg width="400" height="300" viewBox="0 0 400 300">${lines(25, (i) => (i % 5 === 0 ? 3 : i % 2 ? 1 : 0.5))}</svg></section>
<section id="small"><svg width="600" height="400" viewBox="0 0 600 400"><defs><linearGradient id="g4"><stop offset="0" stop-color="#bbb"/><stop offset="1" stop-color="#777"/></linearGradient></defs><rect width="600" height="400" fill="#ececea"/><rect x="270" y="170" width="60" height="44" fill="url(#g4)"/><ellipse cx="300" cy="218" rx="34" ry="4" fill="#000" opacity=".3"/></svg></section>
<section id="filled"><svg width="600" height="400" viewBox="0 0 600 400"><defs><linearGradient id="g5"><stop offset="0" stop-color="#bbb"/><stop offset="1" stop-color="#777"/></linearGradient></defs><rect width="600" height="400" fill="#ececea"/><rect x="40" y="30" width="520" height="330" fill="url(#g5)"/><ellipse cx="300" cy="364" rx="250" ry="8" fill="#000" opacity=".3"/></svg></section>
<section id="opaque"><div class="win" data-ui>${Array.from({ length: 8 }, (_, i) => `<div class="row">POST /orders/${4100 + i} · Paid</div>`).join('')}</div></section>
<section id="hairline"><div class="win" data-ui>${Array.from({ length: 8 }, (_, i) => `<div class="row soft">POST /orders/${4100 + i} · Paid</div>`).join('')}</div></section>
<section id="caption" class="statement"><h2 style="font-size:30px">Tomorrow gets its own page</h2><p style="font-size:14px">Order the planner</p></section>
<section id="statement" class="statement"><h2 style="font-size:120px;line-height:.9">Tomorrow</h2><p style="font-size:16px">Order the planner</p></section>
<section id="use-css"><svg width="96" height="96" viewBox="0 0 24 24" class="ic"><defs><path id="ic-a" class="body" d="M4 4h16v16H4z"/></defs><use href="#ic-a"/></svg></section>
<section id="use-attr"><svg width="96" height="96" viewBox="0 0 24 24" style="color:#e4572e"><defs><path id="ic-b" fill="currentColor" d="M4 4h16v16H4z"/></defs><use href="#ic-b"/></svg></section>
<section id="line"><svg data-style="line" width="400" height="300" viewBox="0 0 400 300"><rect x="40" y="40" width="320" height="220" fill="none" stroke="#222" stroke-width="3"/><path d="M40 150H360M200 40V260" stroke="#222" stroke-width="1" fill="none"/></svg></section>
<section id="banded" style="background:#e3e5ea"><svg width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="g6"><stop offset="0" stop-color="#bbb"/><stop offset="1" stop-color="#777"/></linearGradient></defs><path d="M0 0H400V120L200 160L0 120Z" fill="url(#g6)"/><path d="M0 120L200 160V300H0Z" fill="#8a8f99"/><path d="M400 120L200 160V300H400Z" fill="#6f7480"/></svg></section>
<section id="logo"><a class="logo" href="#"><svg width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#222"/><circle cx="200" cy="150" r="20" fill="#fff"/></svg></a></section>
</main></body></html>`;
const BOTH_WAYS = [['flat-drawing', 'flat', 'flat-ok'], ['no-shadow', 'shadowless', 'shadowed'], ['one-weight', 'one-weight', 'weights'], ['small-in-frame', 'small', 'filled'],
  ['opaque-borders', 'opaque', 'hairline'], ['no-scale-contrast', 'caption', 'statement'], ['use-unstyled', 'use-css', 'use-attr']];

// the skill's own server and browser (scripts/lib): the kit's assets folder on 127.0.0.1, Chrome over a pipe with a fresh
// profile under --profile (or the temp folder) that is removed when it closes
const lib = (f) => import(pathToFileURL(join(skill, 'scripts', f)).href);
const { startChrome, CPU_GL } = await lib('lib/browser.mjs');
const { serveFolder } = await lib('lib/serve.mjs');
const { measureCraft, FRAME_SHARE, CRAFT } = await lib('craft-checks.mjs');
const given = opt('profile');
const assetsDir = join(skill, 'assets');
const scratch = mkdtempSync(join(process.env.TASTE_SKILL_TMP || tmpdir(), 'craft-'));
const srv = await serveFolder(assetsDir, { from: 5480, to: 5499 });
const fix = await serveFolder(scratch, { from: 5480, to: 5499 });
const b = startChrome({ base: given && given !== true ? given : undefined, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, '--window-size=1440,900'] });
const failures = [];
const table = [];
try {
  await b.ready;
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => b.call(m, p, sessionId, 60000);
  let errors = [];
  b.on((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);
    // a favicon the browser asks the server for is not the page's (as assets/layout/check.mjs ignores it)
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon\.ico/.test(m.params.entry.url || '')) errors.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((x) => x.value).join(' '));
  });
  const ev = async (expression) => { const r = await S('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const open = async (url, rel) => {
    errors = [];
    await S('Page.navigate', { url });
    // wait for the page and its stylesheet instead of a fixed pause: a slow machine otherwise reads the tokens too early
    for (let i = 0; i < 50; i++) {
      await sleep(200);
      if (await ev(`document.readyState === 'complete' && location.pathname.endsWith(${JSON.stringify('/' + rel)}) && document.styleSheets.length > 0`)) break;
    }
    await sleep(300);
  };
  await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable');
  await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  // the pairs' product views are marked as a builder marks one on a page, so the checks know them as views
  const MARK_VIEWS = `document.querySelectorAll('[data-pair=product-window] .stage > [role=img], [data-pair=phone-app] .stage > [role=img]').forEach((e) => e.setAttribute('data-ui-still', ''))`;
  const crude = (o) => `(${measureCraft.toString()})(${JSON.stringify({ frameShare: FRAME_SHARE, ...CRAFT, ...o })})`;
  for (const rel of ['index.html', ...pairs.map((f) => 'pairs/' + f)]) {
    await open(srv.url(join(craftDir, rel)), rel.split('/').pop());
    const probe = `(() => { const d = document.documentElement; const stages = [...document.querySelectorAll('.pair .stage')].map((s) => { const r = s.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
      const wide = [...document.querySelectorAll('.pair .stage')].filter((s) => s.getBoundingClientRect().right > d.clientWidth + 1).length;
      return JSON.stringify({ ready: document.readyState, sw: d.scrollWidth, cw: d.clientWidth, stages, wide, tokens: getComputedStyle(d).getPropertyValue('--p-ink').trim() }); })()`;
    const r = JSON.parse(await ev(probe));
    const bad = [];
    if (errors.length) bad.push('console errors: ' + errors.slice(0, 3).join(' | '));
    if (r.sw > r.cw + 1) bad.push(`horizontal overflow: the page is ${r.sw}px wide in a ${r.cw}px window`);
    if (r.wide) bad.push(`${r.wide} stage(s) run past the right edge`);
    if (!r.tokens) bad.push('the kit tokens did not load (system.css not found)');
    if (!r.stages.length || r.stages.length % 2) bad.push(`expected a crude and a finished stage for each pair, found ${r.stages.length}`);
    const flat = r.stages.filter(([w, h]) => w < 300 || h < 150);
    if (flat.length) bad.push(`${flat.length} stage(s) drawn smaller than 300 x 150: ${JSON.stringify(flat)}`);
    // 5. the crude checks of scripts/craft-checks.mjs on both halves: quiet on the finished half
    if (rel.startsWith('pairs/')) {
      await ev(MARK_VIEWS);
      const found = await ev(crude({ scopes: 'figure.crude .stage, figure.finished .stage', typeAll: true }));
      const halves = await ev(`[...document.querySelectorAll('figure.crude .stage, figure.finished .stage')].map((s) => s.closest('figure').className)`);
      const of = (h) => [...new Set(found.filter((f) => halves[f.scope] === h).map((f) => f.check))];
      const row = { pair: rel.slice(6, -5), crude: of('crude'), finished: of('finished') };
      table.push(row);
      if (row.finished.length) bad.push(`the crude checks fire on the finished half: ${row.finished.join(', ')}`);
      // 6. the photographs: all loaded, and the finished half gives its pictures a quarter of the stage or more
      if (photoPairs.includes(rel.slice(6))) {
        row.photo = true;
        const share = `(h) => { const st = document.querySelector('figure.' + h + ' .stage'), s = st.getBoundingClientRect(); return [...st.querySelectorAll('img')].map((i) => { const r = (i.closest('figure') !== st.closest('figure') ? i.closest('figure, picture') : i).getBoundingClientRect(); const w = Math.min(r.right, s.right) - Math.max(r.left, s.left), hh = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top); return w > 0 && hh > 0 ? (w * hh) / (s.width * s.height) : 0; }).reduce((a, b) => a + b, 0); }`;
        const ph = JSON.parse(await ev(`(async () => { const imgs = [...document.querySelectorAll('.pair .stage img')]; await Promise.all(imgs.map((i) => i.decode().catch(() => 0))); const share = ${share}; return JSON.stringify({ n: imgs.length, broken: imgs.filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')), wrong: imgs.filter((i) => i.naturalWidth && (i.naturalWidth !== +i.getAttribute('width') || i.naturalHeight !== +i.getAttribute('height'))).map((i) => i.getAttribute('src')), crude: share('crude'), finished: share('finished') }); })()`));
        if (ph.broken.length) bad.push(`photographs that did not load: ${ph.broken.join(', ')}`);
        if (ph.wrong.length) bad.push(`width and height differ from the file: ${ph.wrong.join(', ')}`);
        if (ph.finished < 0.25) bad.push(`the photographs of the finished half cover ${Math.round(ph.finished * 100)}% of its stage; a quarter is the minimum`);
        row.share = `${Math.round(ph.crude * 100)}% | ${Math.round(ph.finished * 100)}%`;
        await S('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
        await sleep(300);
        const m = JSON.parse(await ev(`JSON.stringify({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })`));
        if (m.sw > m.cw + 1) bad.push(`at 390 the page is ${m.sw}px wide`);
        await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
      }
    }
    console.log(`${bad.length ? 'FAIL' : 'ok  '} ${rel}  ${r.sw}px wide, ${r.stages.length / 2} pair(s)${bad.length ? '\n     ' + bad.join('\n     ') : ''}`);
    if (bad.length) failures.push(rel);
  }
  console.log('\ncraft checks on the pairs (crude half | finished half):');
  for (const t of table) console.log(`  ${t.pair.padEnd(16)} ${(t.crude.join(', ') || '-').padEnd(44)} | ${t.finished.join(', ') || '-'}`);
  // the crude checks read drawings, views and type; a photograph pair is judged by its own check (6) instead
  const drawn = table.filter((t) => !t.photo);
  const caught = drawn.filter((t) => t.crude.length).length;
  console.log(`  ${caught} of ${drawn.length} crude halves of the drawn pairs caught, ${table.filter((t) => t.finished.length).length} finished halves told`);
  if (caught < Math.ceil(drawn.length * 0.7)) failures.push(`the crude checks catch ${caught} of ${drawn.length} crude halves; at least 70% expected`);
  console.log('\nthe photograph pairs: share of the stage covered by photographs (crude half | finished half):');
  for (const t of table.filter((x) => x.photo)) console.log(`  ${t.pair.padEnd(16)} ${t.share}`);

  // both ways on a fixture: each check fires on its crude section and is quiet on its finished one
  writeFileSync(join(scratch, 'fixture.html'), FIXTURE);
  await open(fix.url(join(scratch, 'fixture.html')), 'fixture.html');
  const got = await ev(crude({}));
  const ids = await ev(`[...document.querySelectorAll('main > section')].map((s) => s.id)`);
  const at = (id) => got.filter((f) => ids[f.scope] === id).map((f) => f.check);
  for (const [check, bad, good] of BOTH_WAYS) {
    const fired = at(bad).includes(check), quiet = !at(good).includes(check);
    console.log(`${fired && quiet ? 'ok  ' : 'FAIL'} ${check}: fires on #${bad}${fired ? '' : ' (it did not)'}, quiet on #${good}${quiet ? '' : ' (it fired: ' + got.filter((f) => ids[f.scope] === good && f.check === check).map((f) => f.msg).join(' | ') + ')'}`);
    if (!fired || !quiet) failures.push('fixture ' + check);
  }
  for (const id of ['line', 'logo', 'banded']) if (at(id).length) { console.log(`FAIL #${id} is exempt and was told: ${at(id).join(', ')}`); failures.push('fixture exempt ' + id); } else console.log(`ok   #${id}: exempt, nothing told`);
} finally {
  await b.close();
  await srv.close(); await fix.close();
  try { rmSync(scratch, { recursive: true, force: true }); } catch { /* left in the temp folder */ }
}
assert.equal(failures.length, 0, `craft: ${failures.length} failure(s): ${failures.join(', ')}`);
console.log('craft: all pages load at 1440 with no console error and no horizontal overflow; the crude checks are quiet on every finished half and fire both ways on the fixture');

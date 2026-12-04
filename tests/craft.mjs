// The calibration gallery of references/craft.md (assets/craft). Run with Node 22 or newer:
//   node tests/craft.mjs [--profile <chrome profile dir>] [--no-browser]
// CHROME_PATH may point to a Chromium installation. One headless Chrome, its own profile, closed by its PID.
//
// It checks, for every pair file and for the gallery:
//   1. the file names at least three moves, and every move it names exists in references/craft.md (the bold names);
//   2. no file under assets/craft refers to a network URL;
//   3. no binary file is in assets/craft, and nothing there is above 50 KB unless it is HTML text;
//   4. in headless Chrome at 1440 wide the page loads with no console error and no horizontal overflow, and both
//      halves of every pair have a drawn size (a stage that collapsed to nothing is a broken pair).
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, unlinkSync } from 'node:fs';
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
assert(pairs.length >= 22, `assets/craft/pairs holds ${pairs.length} pairs; twenty-two are the minimum`);
assert(existsSync(join(craftDir, 'index.html')), 'assets/craft/index.html is missing');

/* ---------------------------------------------------------------- 1. the moves */
const known = new Set([...craftMd.matchAll(/\*\*([^*\n]+?)\.\*\*/g)].map((m) => m[1].trim()));
assert(known.size >= 30, `references/craft.md names ${known.size} moves in bold; expected thirty or more`);
const words = craftMd.replace(/`[^`]*`/g, ' ').split(/\s+/).filter(Boolean).length;
assert(words <= 2600, `references/craft.md has ${words} words; the limit is 2,600`);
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
console.log(`craft: ${pairs.length} pairs, ${used.size} of ${known.size} moves used, ${words} words in craft.md, ${files.length} files, no network reference`);

/* ---------------------------------------------------------------- 4. headless Chrome at 1440 */
if (opt('no-browser')) { console.log('craft: browser checks skipped (--no-browser)'); process.exit(0); }
const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
assert(chrome, 'Set CHROME_PATH to a Chromium executable');
const given = opt('profile');
const profile = given && given !== true ? given : join(process.env.TASTE_SKILL_TMP || tmpdir(), 'taste-skill-craft-' + process.pid);
mkdirSync(profile, { recursive: true });
try { unlinkSync(join(profile, 'DevToolsActivePort')); } catch { /* a fresh profile */ }
// headless, CPU WebGL, as scripts/shoot.mjs starts it
const child = spawn(chrome, ['--headless=new', `--user-data-dir=${profile}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
  '--hide-scrollbars', '--mute-audio', '--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
const failures = [];
try {
  let port;
  for (let i = 0; i < 150 && !port; i++) { await sleep(100); try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* not yet */ } }
  assert(port, 'Chrome did not start');
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const waiting = new Map(); let errors = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((x) => x.value).join(' '));
  };
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; waiting.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  for (const rel of ['index.html', ...pairs.map((f) => 'pairs/' + f)]) {
    errors = [];
    await send('Page.navigate', { url: pathToFileURL(join(craftDir, rel)).href });
    // wait for the page and its stylesheet instead of a fixed pause: a slow machine otherwise reads the tokens too early
    for (let i = 0; i < 50; i++) {
      await sleep(200);
      const ready = (await send('Runtime.evaluate', { expression: `document.readyState === 'complete' && location.pathname.endsWith(${JSON.stringify('/' + rel)}) && document.styleSheets.length > 0`, returnByValue: true })).result?.result?.value;
      if (ready) break;
    }
    await sleep(300);
    const probe = `(() => { const d = document.documentElement; const stages = [...document.querySelectorAll('.pair .stage')].map((s) => { const r = s.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
      const wide = [...document.querySelectorAll('.pair .stage')].filter((s) => s.getBoundingClientRect().right > d.clientWidth + 1).length;
      return JSON.stringify({ ready: document.readyState, sw: d.scrollWidth, cw: d.clientWidth, stages, wide, tokens: getComputedStyle(d).getPropertyValue('--p-ink').trim() }); })()`;
    const r = JSON.parse((await send('Runtime.evaluate', { expression: probe, returnByValue: true })).result.result.value);
    const bad = [];
    if (errors.length) bad.push('console errors: ' + errors.slice(0, 3).join(' | '));
    if (r.sw > r.cw + 1) bad.push(`horizontal overflow: the page is ${r.sw}px wide in a ${r.cw}px window`);
    if (r.wide) bad.push(`${r.wide} stage(s) run past the right edge`);
    if (!r.tokens) bad.push('the kit tokens did not load (system.css not found)');
    if (!r.stages.length || r.stages.length % 2) bad.push(`expected a crude and a finished stage for each pair, found ${r.stages.length}`);
    const flat = r.stages.filter(([w, h]) => w < 300 || h < 150);
    if (flat.length) bad.push(`${flat.length} stage(s) drawn smaller than 300 x 150: ${JSON.stringify(flat)}`);
    console.log(`${bad.length ? 'FAIL' : 'ok  '} ${rel}  ${r.sw}px wide, ${r.stages.length / 2} pair(s)${bad.length ? '\n     ' + bad.join('\n     ') : ''}`);
    if (bad.length) failures.push(rel);
  }
  ws.close();
} finally {
  child.kill();
  await sleep(400);
  if (!(given && given !== true)) { try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold a lock */ } }
}
assert.equal(failures.length, 0, `craft: ${failures.length} page(s) failed in the browser: ${failures.join(', ')}`);
console.log('craft: all pages load at 1440 with no console error and no horizontal overflow');

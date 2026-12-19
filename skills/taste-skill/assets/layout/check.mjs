#!/usr/bin/env node
/*
  taste-skill layout check - runs assets/layout/layout-check.js on a page in one headless Chrome (WebGL on
  the CPU), at each width, and prints every finding. Closes Chrome by its own PID.

    node <skill>/assets/layout/check.mjs --url <url or file> --profile <own chrome dir>
         [--sizes 1440x900,1024x768,820x1180,768x1024,390x844] [--shots <dir>] [--root <dir>] [--json]

  After the layout rules it runs the finish checks (layout-check.js lyFinish: empty-band, blank-screen,
  placeholder, moment-target, moment-hidden, entrance-heavy, reveal-heavy, hover-shift, the repeats; --no-finish skips them)
  and lists every console error and every file that failed to load as console-error. A finding with
  sev "WARN" is listed and never counts.
  --shots writes, per size, the first screen (first-<w>.png) and a screen from each section's top
  (screen-<w>-<n>.png): the shot a reviewer takes of one section, to look at.
  Then, once per size, it lengthens the hero's h1 to its type's longest headline (heroes.json
  h1.maxChars, with words from the lead) and checks again: the hero must still be one screen
  (hero-maxchars) and the h1 within its lines at 1440 and 390 (hero-lines). On a page in a language that
  builds long compounds (lang de, nl, da, sv, nb, nn, no, fi) the added words start with one
  (Wochenendöffnungszeiten), which must break inside the column. --no-stress skips it.
  A file (or its folder, for index.html) is served from its folder over http on 127.0.0.1 (5770-5779),
  or from --root, a built site's folder, so its root-relative links (/style.css) resolve.
  --profile: the Chrome profile, a folder of its own in the OS temp folder or the project's .taste-skill folder, never
  outside the project; a relative one that leads out of the current folder (../prof) is replaced, with a warning, by
  .taste-skill/chrome-layout-check.
  Exit code 1 when there is a finding.
*/
import '../../scripts/lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { startChrome, findBrowser, CPU_GL } from '../../scripts/lib/browser.mjs';
import { createStaticServer, listenLocal, pageRoot } from '../../scripts/lib/serve.mjs';
import { writeFile, ensureDir } from '../../scripts/lib/files.mjs';
import {partFixture,inspectParts} from '../../scripts/part-fixtures.mjs';
import { heroIdOf, maxCharsAt } from '../../scripts/lib/hero-sig.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
// default Chrome profile folder: --profile, else $TASTE_SKILL_TMP/chrome/<tool>-<pid>, else a fresh folder under the system temp dir
const defaultProfile = () => process.env.TASTE_SKILL_TMP ? path.join(process.env.TASTE_SKILL_TMP, 'chrome', 'layout-check-' + process.pid) : path.join(os.tmpdir(), 'taste-skill-layout-check-' + process.pid);
const target = opt('url'), profileArg = (p => (p && p !== true ? p : defaultProfile()))(opt('profile')), shots = opt('shots'), rootArg = opt('root');
// a profile stays in the OS temp folder or the project: a relative --profile that leads out of this folder (or the folder
// itself) goes to .taste-skill/chrome-<name>
const inProject = (p, name) => {
  const abs = path.resolve(p), rel = path.relative(process.cwd(), abs);
  const out = !path.isAbsolute(p) && (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel));
  if (rel !== '' && !out) return abs;
  const to = path.join(process.cwd(), '.taste-skill', 'chrome-' + name);
  console.error(`${name}: --profile ${p} ${out ? 'leads outside the project folder' : 'is the project folder itself'}; using ${to} (a profile goes in the OS temp folder or the project's .taste-skill folder)`);
  return to;
};
const sizes = String(opt('sizes', '1440x900,1024x768,820x1180,768x1024,390x844')).split(',').map(s => s.split('x').map(Number));
if (!target || target === true || rootArg === true) { console.error('usage: check.mjs --url <url or file> [--profile <dir in the OS temp folder or .taste-skill>] [--sizes 1440x900,1024x768,820x1180,768x1024,390x844] [--shots dir] [--root dir] [--json]'); process.exit(2); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const chrome = findBrowser();
if (!chrome) { console.error('no Chrome found (set CHROME_PATH)'); process.exit(2); }
const catalogue = JSON.parse(fs.readFileSync(path.join(here,'../moments/index.json'),'utf8')).moments.map(({id,text})=>({id,text}));
const src = fs.readFileSync(path.join(here, 'layout-check.js'), 'utf8');
// a page file is served from its folder (or --root) over http on 127.0.0.1 (5770-5779), never opened from file://
let url = target, server = null;
let kitDemo = !!opt('kit-demo');
if (!/^https?:\/\//i.test(target)) {
  let file = path.resolve(/^file:/i.test(target) ? fileURLToPath(target) : target);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  const assetsRoot = path.resolve(here, '..');
  const pagePath = path.relative(assetsRoot, file);
  kitDemo ||= !pagePath.startsWith('..' + path.sep) && !path.isAbsolute(pagePath);
  if (!fs.existsSync(file)) { console.error(`check: no page at ${file}`); process.exit(2); }
  // serve from high enough that the page's ../ references resolve, never above its project (lib/serve.mjs pageRoot)
  let root = pageRoot(file);
  if (rootArg) { root = path.resolve(rootArg); const rel = path.relative(root, file); if (rel.split(path.sep)[0] === '..' || path.isAbsolute(rel)) { console.error(`check: the page is not inside --root ${root}: ${file}`); process.exit(2); } }
  // lib/serve.mjs: 127.0.0.1 only, GET and HEAD, nothing outside the served folder (links and junctions followed first)
  server = createStaticServer(root, { page: file });
  const port = await listenLocal(server, 5770, 5779).catch(() => 0);
  if (!port) { console.error('check: no free port in 5770-5779'); process.exit(2); }
  url = `http://127.0.0.1:${port}/${path.relative(root, file).split(path.sep).map(encodeURIComponent).join('/')}`;
}
const { heroes, twoLineChars } = JSON.parse(fs.readFileSync(path.join(here, 'heroes.json'), 'utf8'));
// hero fragments (heroes-<group>.json) beside it join the list until they are folded into heroes.json
for (const f of fs.readdirSync(here).filter(f => /^heroes-[a-z0-9]+\.json$/.test(f)).sort()) heroes.push(...JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')).heroes);
// the stress: the page's own h1 markup (from its source, before layout.js split it) with words from the
// lead added to its last plain text until it holds maxChars characters; the letters moment is left off
const STRESS = String.raw`(async (maxChars) => {
  const h1 = document.querySelector('main > section h1'); if (!h1) return null;
  const doc = new DOMParser().parseFromString(await (await fetch(location.href)).text(), 'text/html');
  const src = doc.querySelector('main > section h1'); if (!src) return null;
  const words = (document.querySelector('main > section .hero__lead')?.textContent || 'what the company makes and sells every day').replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 2).map(w => w.toLowerCase());
  const len = () => src.textContent.replace(/\s+/g, ' ').trim().length;
  const authored = len();
  if (authored >= maxChars) return { authored, chars: authored, changed: false };
  const tw = doc.createTreeWalker(src, NodeFilter.SHOW_TEXT); let last = null;
  for (let n = tw.nextNode(); n; n = tw.nextNode()) if (n.textContent.trim() && !n.parentElement.closest('.ly-word, .ly-pic, .ly-mark')) last = n;
  if (!last || !words.length) return null;
  // one long compound first on a page whose language builds them (a German heading holds words of 20 letters and
  // more): it must break with a hyphen inside its column at 390 (system.css hyphens: auto, in the page's lang).
  // An English page never holds one, and hyphens: auto in English does not break it, so it is left out there.
  if (/^(de|nl|da|sv|nb|nn|no|fi)\b/i.test(document.documentElement.lang || '')) words.unshift('Wochenendöffnungszeiten');
  for (let i = 0; len() < maxChars && i < 80; i++) {
    const w = words[i % words.length], room = maxChars - len() - 1;
    if (room < 2) break;
    last.textContent = last.textContent.replace(/\s*$/, '') + ' ' + w.slice(0, room) + (/\s$/.test(last.textContent) ? ' ' : '');
  }
  if (len() === authored) return { authored, chars: authored, changed: false };
  h1.removeAttribute('data-ly-letters'); h1.classList.remove('ly-locked', 'ly-letters');
  h1.innerHTML = src.innerHTML;
  await new Promise(r => requestAnimationFrame(() => setTimeout(r, 300)));
  return { authored, chars: len(), changed: true };
})`;

// --profile is the folder the run's profile goes in: a fresh folder for this run, removed when Chrome closes
// (lib/browser.mjs). Chrome talks over a pipe to this process only (--remote-debugging-pipe): no debugging port is opened
const profile = inProject(profileArg, 'layout-check');
const [w0, h0] = sizes[0];
let browser;
try { browser = startChrome({ exe: chrome, base: profile, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, `--window-size=${w0},${h0}`] }); }
catch (e) { console.error('check: ' + e.message); server?.close(); process.exit(2); }
const kill = () => browser.kill();
// the whole check has 4 minutes: past them it says the page and the step it was on, stops its Chrome by PID (the whole
// tree) and exits 2, never waiting on a page that does not answer
let at = 'starting Chrome';
const guard = setTimeout(() => { console.error(`check: timed out after 240 s on ${target} at ${at}: the page stopped answering (a script that never yields, a frozen or crashed tab, or a very busy machine); its Chrome was stopped`); kill(); process.exit(2); }, 240000);

let failed = false;
const report = [];
try {
  await browser.ready;
  const subs = [];
  browser.on(m => subs.forEach(f => f(m)));
  const send = browser.send;
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
  const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  const S = async (m, p) => { const r = await send(m, p, sessionId); if (r.error) throw new Error(browser.named(m, r.error)); return r.result; };
  const ev = async x => { const r = await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  // console-error: an uncaught error, a console.error, or a file that failed to load (a script, a module, a picture)
  const errors = [];
  const IGNORE = /favicon\.ico|apple-touch-icon/i;
  subs.push(m => {
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error: ' + (m.params.args || []).map(a => a.value ?? a.description ?? '').join(' ').split('\n')[0]);
    else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !IGNORE.test(m.params.entry.url || '')) errors.push(`${m.params.entry.text.split('\n')[0]}${m.params.entry.url ? ' (' + m.params.entry.url.replace(/^https?:\/\/127\.0\.0\.1:\d+\//, '') + ')' : ''}`);
  });
  await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable');
  const motionAudit = fs.readFileSync(path.join(here, 'motion-audit.js'), 'utf8');
  await S('Page.addScriptToEvaluateOnNewDocument', {source: motionAudit});
  // a page Chrome could not open (no server, a wrong address) ends the check with its reason, never a measure of Chrome's error page
  const opened = nav => { if (nav && nav.errorText && !/ERR_ABORTED/.test(nav.errorText)) throw new Error(`could not open ${url}: ${nav.errorText}`); };
  const snap = async file => { const { data } = await S('Page.captureScreenshot', { format: 'png' }); writeFile(file, Buffer.from(data, 'base64')); };
  for (const [W, H] of sizes) {
    at = `${W}x${H}, opening the page`;
    await S('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
    let still = [], resting = {};
    if (opt('still')) {
      await S('Emulation.setScriptExecutionDisabled', {value:true});
      const ready = new Promise(r => subs.push(m => { if (m.method === 'Page.loadEventFired') r(); }));
      opened(await S('Page.navigate', {url}));
      await Promise.race([ready,sleep(20000)]);
      still = await ev(src + '\n;window.lyRules.still()');
      resting = await ev('window.lyRules.counters(true,false)');
      await S('Emulation.setScriptExecutionDisabled', {value:false});
    }
    const loaded = new Promise(r => subs.push(m => { if (m.method === 'Page.loadEventFired') r(); }));
    opened(await S('Page.navigate', { url }));
    await Promise.race([loaded, sleep(20000)]);
    const specimen = partFixture(target);
    if (!specimen) await ev(`new Promise(r => { const t = performance.now(); (function w() { if (document.documentElement.dataset.ready || performance.now() - t > 5000) r(); else setTimeout(w, 50); })(); })`);
    await ev('document.fonts ? Promise.race([document.fonts.ready.then(() => 1), new Promise((r) => setTimeout(r, 5000, 0))]) : 1');
    await sleep(900);
    at = `${W}x${H}, the layout rules`;
    const res = specimen ? {sections:[],findings:await ev('('+inspectParts.toString()+')()')} : await ev(src + '\n;window.lyCheck()');
    res.findings.push(...still);
    res.size = `${W}x${H}`;
    res.overflowX = await ev('document.documentElement.scrollWidth > document.documentElement.clientWidth');
    if (res.overflowX) res.findings.push({ rule: 'overflow-x', where: 'page', detail: 'the page scrolls sideways' });
    // the finish checks (layout-check.js lyFinish): they scroll, so they run before the shots and the stress
    if (!specimen && !opt('no-finish')) {
      await ev(`new Promise(r => { const t = performance.now(); (function w() { if (document.documentElement.dataset.momentsReady || !document.querySelector('[data-moment]') || performance.now() - t > 4000) r(); else setTimeout(w, 50); })(); })`);
      // Visit the beginning of each section before the layout checks. Even a well-filled page
      // must exercise its scroll-triggered code; lyFinish only scrolls to suspected blank areas.
      await ev(`(async () => {
        for (const section of document.querySelectorAll('main > section, main > .section')) {
          const top = section.getBoundingClientRect().top + scrollY;
          scrollTo({top: Math.max(0, top - innerHeight / 3), behavior:'instant'});
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          await new Promise(r => setTimeout(r, 60));
        }
        scrollTo({top:0, behavior:'instant'});
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      })()`);
      at = `${W}x${H}, the finish checks`;
      try { res.findings.push(...await ev(`window.lyFinish(${JSON.stringify({ catalogue })})`)); } catch (e) { res.findings.push({ rule: 'finish-check', where: 'page', detail: `the finish checks could not run: ${e.message.split('\n')[0]}`, fix: 'fix the page error it names' }); }
      await ev('scrollTo(0, 0)'); await sleep(300);
    }
    if (opt('still')) {
      const changed=await ev('window.lyRules.changedCounters('+JSON.stringify(resting)+',window.lyRules.counters(true))');
      res.findings.push(...changed.filter(f => !still.some(s=>s.rule===f.rule && s.where===f.where && /counter/.test(s.detail))));
    }
    const errFix = e => /import\.meta|import statement|export|Unexpected token/i.test(e) ? 'a module loaded as a classic script: load it once, as <script type="module" src="assets/system.js"></script> (the starter\'s last lines), and delete the other <script> for it'
      : /Failed to load resource|404|ERR_/i.test(e) ? 'the page names a file that does not load: fix the path, or take the reference out'
      : 'fix the error in the page\'s own script (the kit\'s files load clean on the starter)';
    for (const e of errors) res.findings.push({ rule: 'console-error', where: e.slice(0, 110), detail: 'an error on load', fix: errFix(e) });
    errors.length = 0;
    if (W >= 1024) {
      // Compare the same control and its visible icon on either side of a real pointer hover.
      const signature = `(() => {
        const control = document.querySelector('main .btn, main button, main [role="button"]');
        if (!control) return null;
        const r = control.getBoundingClientRect(), x = r.left+r.width/2, y = r.top+r.height/2;
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight || !control.contains(document.elementFromPoint(x,y))) return null;
        const nodes = [control,...control.querySelectorAll('svg,svg path,img,.icon,span')];
        // each part's own move, size and turn as numbers: [x, y, scale, degrees]
        const geometry = nodes.flatMap(el => [null,'::before','::after'].map(pseudo => {
          const cs = getComputedStyle(el,pseudo);
          if (pseudo && parseFloat(cs.height) <= 3 && parseFloat(cs.width) > 3) return [0,0,1,0];
          let m = new DOMMatrixReadOnly();
          try { if (cs.transform && cs.transform !== 'none') m = new DOMMatrixReadOnly(cs.transform); } catch {}
          const t = cs.translate === 'none' ? [] : cs.translate.split(' ').map(parseFloat);
          return [m.m41 + (t[0] || 0), m.m42 + (t[1] || 0), Math.hypot(m.m11, m.m12) * (cs.scale === 'none' ? 1 : parseFloat(cs.scale) || 1),
            Math.atan2(m.m12, m.m11) * 180 / Math.PI + (cs.rotate === 'none' ? 0 : parseFloat(cs.rotate) || 0)];
        }));
        return { x,y, geometry, open: control.getAttribute('aria-expanded') === 'true', name: control.id || control.textContent.trim().slice(0,50) };
      })()`;
      await S('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
      await sleep(180);
      const before = await ev(signature);
      if (before) {
        await S('Input.dispatchMouseEvent',{type:'mouseMoved',x:before.x,y:before.y});
        await sleep(220);
        const after = await ev(signature);
        // house rule 5 asks for hover motion: a button lifts 2px, its arrow moves a little, a part may grow to 1.06.
        // Told only past that: a part that travels over 8px, grows or shrinks by more than .06, or turns
        if (after && !after.open && after.geometry.length === before.geometry.length) {
          let move = 0, grow = 0, turn = 0;
          before.geometry.forEach((b, i) => { const a = after.geometry[i]; move = Math.max(move, Math.hypot(a[0]-b[0], a[1]-b[1])); grow = Math.max(grow, Math.abs(a[2]-b[2])); turn = Math.max(turn, Math.abs(a[3]-b[3])); });
          if (move > 8 || grow > .06 || turn > .5) res.findings.push({
            rule:'hover-shift', where:before.name, detail:'The control or its icon ' + (turn > .5 ? 'turns ' + turn.toFixed(1) + ' degrees' : move > 8 ? 'travels ' + Math.round(move) + 'px' : 'changes size by ' + grow.toFixed(2)) + ' on hover: a lift of 2px, an arrow that moves up to 8px and a scale up to 1.06 are the contract (references/motion.md, Hover).', sev:'WARN'
          });
        }
        await S('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
      }
    }
    res.findings.push(...await ev('window.readMotionAudit()'));
    report.push(res);
    if (shots && shots !== true) {
      ensureDir(shots);
      await ev('scrollTo(0, 0)'); await sleep(500);
      await snap(path.join(shots, `first-${W}.png`));
      const frames = res.sections.map(q => q.frame);   // the views the check judged (layout-check.js)
      for (let k = 1; k < frames.length; k++) { await ev(`scrollTo(0, ${frames[k]})`); await sleep(700); await snap(path.join(shots, `screen-${W}-${k}.png`)); }
      await ev('scrollTo(0, 0)');
    }
    const id = heroIdOf(await ev(`document.querySelector('main > section')?.className || ''`));
    // the dealt headline scale (data-hero-scale) sets the longest headline the stress tests (heroes.json maxCharsAt)
    const scale = await ev(`document.querySelector('main > section')?.dataset.heroScale || 'quiet'`);
    const h = heroes.find(x => x.id === id);
    const authored = await ev("document.querySelector('main h1')?.innerText.trim() || ''");
    const lines = res.hero?.h1?.lines;
    // 2.5.4 (the owner's rule): 2 lines at most at a desktop width, 3 on a phone, whatever the hero (heading-lines in
    // consistency.mjs FAILs it on every page; here it stays the kit demo's FAIL and a page's WARN)
    const limit = h && (W >= 700 ? 2 : W <= 420 ? Math.min(3, h.h1.lines[1]) : null);
    if (limit && lines > limit) res.findings.push({ sev:kitDemo ? 'FAIL' : 'WARN', rule:'hero-lines', where:'section.hero h1', detail:'“'+authored+'” wraps to '+lines+' lines at '+W+'px against a limit of '+limit+', so widen the headline column.' });
    at = `${W}x${H}, the hero stress test`;
    if (!opt('no-stress')) {
      // an h1 set as lettering is the name itself (references/expressive.md): no test headline stands in for it
      const lettering = await ev(`!!document.querySelector('main > section h1[data-lettering], main > section h1 > [data-lettering]')`);
      if (h && !lettering) {
        const budget = maxCharsAt(h, scale);
        const st = await ev(`${STRESS}(${budget})`);
        if (st) {
          const sev = kitDemo ? 'FAIL' : 'WARN';
          const again = st.changed ? await ev(src + '\n;window.lyCheck()') : res;
          const lines = again.hero?.h1?.lines ?? 0;
          res.stress = { hero: id, scale, maxChars: budget, authored: st.authored, changed: st.changed, chars: st.chars, lines, height: again.hero?.height };
          const sameFold = f => res.findings.some(old => old.rule === f.rule && old.where === f.where && old.detail === f.detail);
          for (const f of again.findings.filter(f => st.changed && f.rule === 'hero-fold' && !sameFold(f))) res.findings.push({ sev, rule: 'hero-maxchars', where: f.where, detail: `With a test headline of ${st.chars} characters, ${f.detail[0].toLowerCase() + f.detail.slice(1)}` });

          const overflow = st.changed && !res.overflowX ? await ev('document.documentElement.scrollWidth - document.documentElement.clientWidth') : 0;
          if (overflow > 0) res.findings.push({ sev, rule: 'hero-maxchars', where: 'page', detail: `The ${st.chars}-character test headline adds ${overflow}px of horizontal scroll where 0px is allowed, so let long words wrap.` });
        }
      }
    }
    if (kitDemo && await ev("!!document.querySelector('.ex-flip > summary')")) {
      const card = "document.querySelector('.ex-flip')";
      const reverseVisible = card + ".open && " + card + ".querySelector('.ex-back').getClientRects().length > 0";
      await ev(card + ".open = false; " + card + ".querySelector('summary').focus()");
      await S('Input.dispatchKeyEvent', {type:'keyDown',key:'Enter',code:'Enter',text:'\r',windowsVirtualKeyCode:13});
      await S('Input.dispatchKeyEvent', {type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
      const opened = await ev(reverseVisible);
      const point = await ev(`(() => {
        const summary = ${card}.querySelector('summary');
        summary.scrollIntoView({block:'center', behavior:'instant'});
        const r = summary.getBoundingClientRect();
        return {x:r.left + r.width / 2, y:r.top + r.height / 2};
      })()`);
      for (const type of ['mousePressed', 'mouseReleased']) {
        await S('Input.dispatchMouseEvent', {type, ...point, button:'left', clickCount:1});
      }
      const closed = await ev("!" + card + ".open");
      if (!opened || !closed) res.findings.push({rule:'collectible-flip',where:'.ex-flip',detail:'Enter should reveal the card back and a click should return to its front.'});
      res.collectible = {keyboardOpened:opened,clickClosed:closed};
    }
    if (errors.length) { res.errors = [...errors]; errors.length = 0; }
  }
} catch (e) {
  console.error('check:', e.message);
  failed = true;
} finally {
  clearTimeout(guard);
  await browser.close();
  server?.close();
}

if (opt('json')) console.log(JSON.stringify(report, null, 1));
else for (const r of report) {
  console.log(`\n${r.size}  lines x ${r.L} and ${r.R}, nav ${r.nav}px, one screen ${r.screen}px`);
  if (r.hero) { const h = r.hero, b = v => v ? `${v.w}x${v.h} at ${v.x},${v.y}` : '-';
    console.log(`  hero ${h.height} tall; h1 ${h.h1 ? `${h.h1.size}px/${h.h1.leading}, ${h.h1.lines} lines, ${b(h.h1)}` : '-'}; lead ${h.lead ? `${h.lead.size}/${h.lead.lineHeight}, ${h.lead.lines} lines, ${h.lead.w} wide` : '-'}; buttons ${h.buttons ? `${h.buttons.n} x ${h.buttons.h}` : '-'}; visual ${b(h.visual)}`); }
  if (r.stress) console.log(`  stress: ${r.stress.hero} authored ${r.stress.authored} / budget ${r.stress.maxChars}, ${r.stress.changed ? r.stress.chars + " characters tested" : "no text added"}; title takes ${r.stress.lines} lines, hero ${r.stress.height} tall`);
  for (const s of r.sections || []) console.log(`  section ${s.where.slice(0, 60).padEnd(60)} y ${String(s.top).padStart(5)}  h ${String(s.height).padStart(5)}  content ${s.content}`);
  if (!r.findings.length) console.log('  no findings');
  for (const f of r.findings) console.log(`  ${(f.sev === 'WARN' ? 'WARN ' : '') + f.rule.padEnd(16)} ${f.where.slice(0, 70)}: ${f.detail}${f.fix ? `\n  ${''.padEnd(16)} fix: ${f.fix}` : ''}`);
  if (r.errors) for (const e of r.errors) console.log(`  page error: ${e}`);
}
const n = report.reduce((a, r) => a + r.findings.filter(f => f.sev !== 'WARN').length, 0);
process.exit(failed ? 2 : n ? 1 : 0);

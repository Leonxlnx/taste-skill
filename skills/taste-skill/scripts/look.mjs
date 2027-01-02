#!/usr/bin/env node
/*
  node <skill>/scripts/look.mjs index.html [--kind site] [--full] [--name first]
  Trusted builds. Node 22+, Chrome/Edge/Chromium. Loopback URLs only.
  Serves parent or --root dist on 127.0.0.1. Page scripts can use the network.
  .taste-skill/look[/name]/ overview.jpg, story.jpg, report.json (--json).
  1440,390,1024,768,320 (reduced motion, larger type). --quick for two.
  --at 320 or 820x1180 (280–1920 wide, 320–1440 tall). Touch below 600.
  --edges breakpoints. --full adds --strip, page.jpg, structure, contrast and phone demo scale.
  Compare with --against report.json. --wait 800 ms/view (0–5000).
  --slow 60s/load, 600s total (default 12s, 120s).
  --assets folder → sources.jpg, fonts.json, films.json. ≤24 files, ≤4 MP4/WebM,
  12 MiB each, 48 total. --cover 1:15,10,75,90 (image:left,top,right,bottom %) for cover.jpg and cover.json.

  Trusted offline HTML only, no live actions or private data. Avoid submits, downloads and links beyond #anchors.
  --motion 0:1600 (max three screens) or --motion task (one flow, no reopen).
  --task steps.json at 1440 and 390 or --at. Max three fresh flows.
  --deny-copy with --task blocks clipboard writes.
  ["storage","blocked"] denies localStorage. "full" blocks writes.
  Put first for startup. ["storage","restore"] to retry.
  --at 320 ends with large type unless using --motion.
  --also detail.html for large type at 320px (≤5 relative paths).
  Separate storage. No automatic clicks.
  [["tap","#edit"],["see","dialog[open]","Shipping"],["key","Escape"],["see","#edit:focus"]]
  Up to 24 steps, 8 checks. End with see. Visible CSS targets or radio labels.
  --full checks colors after see unless --motion task.
  ["scroll","#total"] into view. ["reopen"] once resets sessionStorage only.
  ["tap","#map",20,70] or ["drag","#map",80,50,20,50] in whole % from top left.
  ["type","sample"] for focused text/search or ["type","245.5"] for numbers.
  Tab, Shift+Tab, Enter, Escape, Space, Home, End or arrows (ArrowRight etc.).
  Drag sliders on touch. Tab to focus. Check task-N.jpg and motion.jpg.
  Exit 1 for breakage or a failed step, 2 if incomplete, otherwise 0.
*/
import './lib/help.mjs';
import { existsSync, readFileSync, writeSync, statSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { availableParallelism } from 'node:os';
import { parseArgs } from 'node:util';
import { setTimeout as pause } from 'node:timers/promises';
import { startChrome, CPU_GL, openTab } from './lib/browser.mjs';
import { serveFolder } from './lib/serve.mjs';
import { ensureDir, writeFile, writeJson } from './lib/files.mjs';
import { deadline } from './lib/deadline.mjs';
import { inspectLanding, inspectPage, move } from './lib/look-page.mjs';
import { checkBalance } from './lib/look-balance.mjs';
import { checkSpace } from './lib/look-space.mjs';
import { checkDivisions } from './lib/look-divisions.mjs';
import { checkFinish } from './lib/look-finish.mjs';
import { checkProse } from './lib/look-prose.mjs';
import { reflow } from './lib/look-reflow.mjs';
import { pageFiles, inspectPages } from './lib/look-pages.mjs';
import { readTask, localRequests, tryTask } from './lib/look-task.mjs';
import { rehearsal } from './lib/look-storage.mjs';
import { sheet, overview, inspectType, positions, quietHolds, lightPattern, compareLayouts, partial, summarize } from './lib/look-report.mjs';

const sizes = [[1440, 900], [390, 844], [1024, 768], [768, 1024], [320, 720]];
const sequence = (options, width) => !!options.at || width === 1440 || width === 390;
const kinds = ['product', 'software', 'portfolio', 'place', 'site', 'dashboard'];
const local = (url) => ['http:', 'https:'].includes(url.protocol) &&
  ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) && !url.username && !url.password;

function options() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    root: { type: 'string' }, name: { type: 'string' }, kind: { type: 'string', default: 'site' },
    slow: { type: 'boolean' }, edges: { type: 'boolean' }, quick: { type: 'boolean' }, full: { type: 'boolean' }, strip: { type: 'boolean' }, wait: { type: 'string', default: '0' },
    at: { type: 'string' }, cover: { type: 'string' }, motion: { type: 'string' },
    also: { type: 'string', multiple: true }, 'deny-copy': { type: 'boolean' },
    json: { type: 'boolean' }, against: { type: 'string' }, task: { type: 'string', multiple: true }, assets: { type: 'string' }
  } });
  if (values.name !== undefined && !/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(values.name))
    throw Error('--name takes a short folder name with letters, digits, - or _.');
  if (values.full) values.strip = true;
  if (values['deny-copy'] && !values.task) throw Error('Use --deny-copy with --task.');
  if (values.also && (values.assets !== undefined || /^[a-z][\w+.-]*:\/\//i.test(positionals[0])))
    throw Error('Use --also with local HTML files.');
  if (values.assets !== undefined) {
    if (!values.assets || values.edges || positionals.length || values.motion !== undefined || values.strip || values.quick || values.at !== undefined || values.root !== undefined ||
        values.against !== undefined || values.task !== undefined || values.json || values.wait !== '0' || values.kind !== 'site')
      throw Error('Use --assets folder with optional --name and --cover.');
    return { slow: values.slow, assets: values.assets, name: values.name, cover: values.cover };
  }
  if (values.cover !== undefined) throw Error('Use --cover with --assets.');
  if (positionals.length !== 1 || !positionals[0]) throw Error('Name one built HTML file or local development URL. Try --help.');
  if (!kinds.includes(values.kind)) throw Error('Unknown --kind. Use ' + kinds.join(', ') + '.');
  if (values.at !== undefined) {
    if (values.edges) throw Error('Remove --at to check breakpoint widths.');
    if (values.quick) throw Error('Choose --at for one size or --quick for two.');
    const preset = sizes.find(([w]) => String(w) === values.at);
    if (!preset && !/^[1-9]\d{2,3}x[1-9]\d{2,3}$/.test(values.at))
      throw Error('Choose one preset width (1440, 390, 1024, 768, 320) or a size such as --at 820x1180.');
    const [w, h] = preset || values.at.split('x').map(Number);
    if (w < 280 || w > 1920 || h < 320 || h > 1440) throw Error('--at takes width 280–1920 and height 320–1440.');
    values.at = [w, h];
  }
  if (!/^\d+$/.test(values.wait) || Number(values.wait) > 5000) throw Error('--wait takes 0 to 5000 milliseconds.');
  if (values.motion !== undefined && values.motion !== 'task') {
    if (/^[a-z][\w+.-]*:\/\//i.test(positionals[0])) throw Error('Use --motion on a local HTML file.');
    const range = values.motion.split(':').map(Number);
    if (!/^\d{1,6}:\d{1,6}$/.test(values.motion) || Math.abs(range[1] - range[0]) < 32)
      throw Error('Use --motion 0:1600 with two positions between 0 and 999999, at least 32px apart.');
    values.motion = range;
  }
  if (values.task !== undefined) {
    if (/^[a-z][\w+.-]*:\/\//i.test(positionals[0])) throw Error('Use --task on a local HTML file.');
    if (values.task.length > 3) throw Error('Use at most three --task files per run.');
    values.task = values.task.map(readTask);
  }
  if (values.motion === 'task' && (values.task?.length !== 1 || values.task[0].some(s => s[0] === 'reopen')))
    throw Error('Use --motion task with one --task file and no reopen.');
  let previous;
  if (values.against !== undefined) {
    const file = values.against;
    const info = statSync(file);
    if (!info.isFile() || info.size > 2e6 || !file.endsWith('.json')) throw Error('Give --against a look report.json under 2 MB.');
    previous = JSON.parse(readFileSync(file, 'utf8'));
    if (previous?.format !== 'taste-look/1' || !Array.isArray(previous.views)) throw Error('Expected a look report.');
  }
  return { ...values, wait: Number(values.wait), target: positionals[0], previous };
}

async function serve({ target, root, also }) {
  if (/^[a-z][\w+.-]*:\/\//i.test(target)) {
    const url = new URL(target);
    if (!local(url) || root !== undefined) throw Error('Use a localhost or loopback URL without --root.');
    return { url: url.href };
  }
  // A literal filename wins. Only attach the URL suffix after checking and
  // encoding the HTML path. A fragment may itself contain slashes and '?'.
  const route = /\.html?([?#][^\r\n]*)$/i.exec(target)?.[1];
  const suffix = route && !existsSync(target) ? route : '';
  const file = path.resolve(target.slice(0, target.length - suffix.length));
  const dir = path.resolve(root || path.dirname(file));
  const inside = (parent, child) => {
    const rel = path.relative(parent, child);
    return rel && !path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep);
  };
  if (!/\.html?$/i.test(file) || !statSync(file).isFile()) throw Error('Give a built .html file or local URL.');
  if (!inside(dir, file) || !inside(realpathSync(dir), realpathSync(file)) || realpathSync(dir) === path.parse(realpathSync(dir)).root)
    throw Error('Serve the build folder containing the page. A drive root or a link outside the folder is not allowed.');
  const pages = also && pageFiles(file, also);
  const server = await serveFolder(dir, { page: file });
  return { url: server.url(file) + suffix, pages: pages?.map(server.url), close: server.close };
}

function observe(browser, tab) {
  const findings = [];
  const loads = new Set();
  const add = (level, code, what) => {
    if (findings.length < 20 && !findings.some(f => f.what === what))
      findings.push({ level, code, where: 'browser', what });
  };
  const stop = browser.on(({ method, params, sessionId }) => {
    if (sessionId !== tab.sessionId) return;
    if (method === 'Page.lifecycleEvent' && params.name === 'load') loads.add(params.loaderId);
    if (method === 'Page.javascriptDialogOpening') {
      add('review', 'dialog', 'A script opened a blocking dialog on arrival.');
      tab.call('Page.handleJavaScriptDialog', { accept: false }).catch(() => {});
    }
    if (method === 'Runtime.exceptionThrown') {
      const exc = params.exceptionDetails;
      add('fix', 'exception', 'Uncaught script error at line ' + (exc.lineNumber + 1) + '. Inspect the browser console.');
    }
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error')
      add('review', 'console', 'The page logged an error. Inspect the console.');
    if (method === 'Network.responseReceived' && params.response.status >= 400) {
      const type = params.type;
      if (type === 'Other' && /\/favicon\.ico(?:\?|$)/.test(params.response.url)) return;
      const required = ['Document', 'Stylesheet', 'Script', 'Font', 'Image'].includes(type);
      add(required ? 'fix' : 'review', 'resource', type + ' returned HTTP ' + params.response.status + '. Check the network panel.');
    }
    if (method === 'Network.loadingFailed' && !params.canceled && ['Document', 'Stylesheet', 'Script', 'Font', 'Image'].includes(params.type))
      add('review', 'network', params.type + ' request failed. Check connectivity and the fallback.');
  });
  return { stop, findings, loaded: (id) => loads.has(id) };
}

// Run the probe in an isolated world. The page supplies data and geometry, never JS to this script.
async function settle(wait) {
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  await Promise.race([document.fonts.ready, sleep(1800)]);
  await frame();
  await frame();
  const animations = document.getAnimations().filter(a => a.playState === 'running' && a.timeline === document.timeline);
  const left = animations.map(a => a.effect?.getComputedTiming().endTime - a.currentTime).filter(Number.isFinite);
  await sleep(Math.min(1100, Math.max(50, ...left)) + wait);
  // Wait for large visible loaders such as a decoding model.
  const loading = () => {
    for (const el of document.querySelectorAll('[aria-busy="true" i]')) {
      const r = el.getBoundingClientRect();
      const w = Math.min(innerWidth, r.right) - Math.max(0, r.left);
      const h = Math.min(innerHeight, r.bottom) - Math.max(0, r.top);
      if (w <= 0 || h <= 0 || w * h < innerWidth * innerHeight * 0.12) continue;
      if (el.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) !== false) return true;
    }
    return false;
  };
  const end = performance.now() + 1400;
  let busy = loading();
  while (busy && performance.now() < end) {
    await sleep(60);
    busy = loading();
  }
  await frame();
  return { busy, url: location.origin, offset: Math.max(0, Math.round(scrollY)), fontsPending: document.fonts.status === 'loading' };
}

// Read authored media boundaries in the isolated world. Resize only after
// capture, so the opening and the interaction checks keep their own state.
function edgeWidths() {
  const widths = new Set([320, 360, 600, 1280, 1920]);
  let left = 4000;
  function walk(sheet, depth) {
    if (depth > 8 || left <= 0 || widths.size >= 36) return;
    let rules;
    try { rules = sheet.cssRules; } catch { return; }
    for (const rule of rules || []) {
      if (--left < 0 || widths.size >= 36) break;
      for (const part of (rule.media?.mediaText || '').slice(0, 2000).split(')')) {
        if (!/\bwidth\b/i.test(part)) continue;
        for (const [, number, unit] of part.matchAll(/(\d+(?:\.\d+)?)(px|r?em)\b/gi)) {
          const n = Math.floor(Number(number) * (unit.toLowerCase() === 'px' ? 1 : 16));
          for (const w of [n, n + 1, n - 1])
            if (w >= 320 && w <= 1920 && widths.size < 36) widths.add(w);
        }
      }
      if (rule.cssRules) walk(rule, depth + 1);
    }
  }
  for (const s of [...document.styleSheets, ...document.adoptedStyleSheets]) walk(s, 0);
  scrollTo({ top: 0, behavior: 'instant' });
  return [...widths].sort((a, b) => b - a);
}

async function measure(browser, tab, url, size, options, pass, photos, clock, nextTab) {
  const { task, frames } = pass;
  const simulation = task?.some(step => step[0] === 'storage') ? rehearsal(task) : null;
  const started = Date.now();
  const [width, height] = size;
  const mobile = width < 600;
  const offline = !!(options.task || options.motion || options.also);
  const shots = sequence(options, width);
  const image = shots && !options.at ? (mobile ? 'phone' : 'desktop') : width + 'x' + height;
  clock.step(width + 'px load');
  const visits = [];
  let executionContextId;
  const call = (...args) => tab.call(...args);
  const run = (fn, arg) => tab.evaluate(fn, arg, executionContextId);
  const open = async () => {
    const events = observe(browser, tab);
    const visit = { events };
    visits.push(visit);
    if (offline) visit.requests = await localRequests(browser, tab, url);
    if (simulation) await simulation.before(call);
    if (options['deny-copy']) await (await import('./lib/look-clipboard.mjs')).denyCopy(call);
    await Promise.all([
      call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }),
      call('Emulation.setTouchEmulationEnabled', { enabled: mobile }),
      call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: width === 320 ? 'reduce' : 'no-preference' }] })
    ]);
    const result = await call('Page.navigate', { url });
    if (result.errorText) throw Error('Navigation failed at ' + width + 'px. Check the local page or server.');
    // Each navigation, including a subpage or a reopened task, may
    // use a tenth of the overall budget. No extra delay on a fast page.
    const loadMs = clock.ms / 10, end = Date.now() + loadMs;
    while (!events.loaded(result.loaderId) && Date.now() < end) await pause(40);
    if (!events.loaded(result.loaderId)) throw Error('Page load stalled at ' + width + 'px after ' + loadMs / 1000 + 's.' + (loadMs > 12000 ? '' : ' On busy machines try --slow.'));
    ({ executionContextId } = await call('Page.createIsolatedWorld', { frameId: result.frameId, worldName: 'taste.look' }));
    const ready = await run(settle, options.wait);
    if (ready.url !== new URL(url).origin) throw Error('The local project redirected to a different origin.');
    if (ready.busy) events.findings.push({ level: 'review', code: 'busy', where: 'page', what: 'Large region still has aria-busy. Inspect loading or retry with --wait.' });
    if (ready.fontsPending) events.findings.push({ level: 'review', code: 'font', where: 'page', what: 'Fonts still loading. Compare with the final type.' });
    if (!task && !options.motion && !ready.busy && !ready.fontsPending) {
      const hash = new URL(url).hash;
      const landing = hash && await run(inspectLanding, hash);
      if (landing?.missed) events.findings.push({ level: 'review', code: 'fragment-position', where: 'page', what:
        'The linked section is outside the viewport on first load. Check the URL in a fresh tab after the layout settles.' });
      if (landing) return landing.offset;
    }
    return ready.offset;
  };
  const reopen = async () => {
    const previous = tab;
    tab = await nextTab();
    await previous.close();
    await open();
  };
  try {
    const start = await open();
    clock.step(width + 'px inspection');
    // Intermediate widths get a still. Check the opening there too, without
    // building a section inventory or replaying the scroll at each width.
    const opening = !!options.full && !task;
    const view = await run(inspectPage, { width, kind: options.kind, offline,
      opening, full: opening && shots });
    const review = async (fn, phone, assess = (_, items) => items) => {
      if (!opening || !shots || options.kind === 'dashboard' || (width < 960 && !phone)) return;
      for (const finding of assess(width,await run(fn,options.kind))) {
        view.findings.push(finding);
        view.counts[finding.code] = 1;
      }
    };
    await review(checkBalance);
    await review(checkSpace);
    await review(checkDivisions, true);
    const art = new URL('./lib/look-art.mjs',import.meta.url);
    if (opening && shots && existsSync(art)) await review((await import(art)).checkArtwork,true);
    const book = new URL('../assets/workbook/check.mjs',import.meta.url);
    const reviewWords = !task && !options.motion && existsSync(book)
      ? await (await import(book)).reviewer(run, view, options.previous, !opening || !shots || options.kind === 'dashboard') : null;
    view.inspectMs = Date.now() - started;
    if (pass.name === 'story') view.image = image + '.jpg';
    if (!shots) {
      if (reviewWords) await reviewWords();
      const { data } = await call('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
      photos[image] = Buffer.from(data, 'base64');
    } else {
      const points = task || (options.motion && !options.strip) ? [0] : positions(height, Math.max(0, view.scroll - start), mobile, options.strip);
      view.frames = [];
      const checkInk = !!options.strip && !task;
      const track = checkInk && options.kind !== 'dashboard' && points.length >= 3;
      const checkStep = task && options.full && options.motion !== 'task' && existsSync(book) && (await import(book)).checkStep;
      const act = task && (() => {
        const capture = async (step, failed) => {
          const { data } = await call('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
          frames.push({ width, height, step, failed, data });
          // Check changed states after capturing them. Leave a timed task alone.
          if (!failed && options.motion !== 'task') {
            for (const f of await run(inspectPage, { width, checkpoint: true, full: !!options.full })) {
              if (view.findings.some(g => g.code === f.code && g.what === f.what)) continue;
              f.where = 'step ' + step + ' ' + f.where;
              view.findings.push(f);
            }
            if (checkStep) await checkStep(run,view,step);
          }
        };
        const storage = mode => simulation.set(tab, mode);
        return tryTask({ call, run, reopen, storage, mobile, steps: task, capture, clock, view });
      });
      for (const point of points) {
        clock.step(width + 'px frame at ' + point);
        const last = point > 0 && point === points.at(-1);
        const { y, hold, ink, end, over } = point || checkInk ? await run(move, { to: start + point, track, checkInk, entry: point === 0, last }) : { y: start };
        if (last) view.scroll = end;
        if (over > 2 && !view.findings.some(f => f.code === 'overflow')) view.findings.push({
          level: 'fix', code: 'overflow', where: 'scroll ' + y + 'px',
          what: 'Page is ' + over + 'px too wide. Check edges and content added on scroll.'
        });
        const scaled = point && !mobile ? { clip: { x: 0, y, width, height, scale: 0.4 } } : {};
        const { data } = await call('Page.captureScreenshot', { format: 'jpeg', quality: point === 0 ? 90 : 78, ...scaled });
        if (point === 0 && pass.name === 'story') photos[image] = Buffer.from(data, 'base64');
        const sample = !point && opening && reviewWords && pass.name === 'story' ? await (await import(book)).inspectInk(call, run, view, ink) : ink;
        frames.push({ width, height, y, data, hold, ink: sample, ...(task && { step: 0 }) });
        view.frames.push(y);
        if (reviewWords) await reviewWords();
        // Record before other scroll positions have triggered a one-time entrance.
        if (!point && (task ? options.motion === 'task' : Array.isArray(options.motion))) {
          clock.step(width + 'px motion');
          const { record, samples } = await import('./lib/look-motion.mjs');
          const clip = await record({ browser, tab, run, move, view, range: options.motion, name: image, act });
          if (clip) {
            pass.clips.push(clip);
            const separate = task || options.strip;
            const same = Math.abs(clip.frames[0].y - y) < 3;
            const selected = samples(clip.frames, (mobile ? 6 : 9) - (same || separate ? 0 : 1));
            if (same && !separate) frames.pop();
            (separate ? pass.timed : frames).push(...selected);
            view.motion.samples = selected.map(f => [f.ms, f.y]);
          }
        } else if (act) await act();
      }
    }
    await review(checkFinish);
    await review(checkProse);
    if (opening && shots && mobile && options.kind !== 'dashboard') {
      const file = new URL('./lib/look-demo.mjs',import.meta.url);
      if (existsSync(file)) {
        const { sampleDemos, reviewDemos } = await import(file);
        await review(sampleDemos, true, reviewDemos);
      }
    }
    if (width === 320 && !options.motion && (!task || view.task?.completed === task.length))
      await reflow(call, run, view, photos, pass.index);
    if (options.edges && width === 1440 && !task) {
      clock.step('responsive widths');
      view.edges = [];
      const over = [];
      for (const w of await run(edgeWidths)) {
        await call('Emulation.setDeviceMetricsOverride', { width: w, height, deviceScaleFactor: 1, mobile: false });
        await pause(52);
        const extra = await run(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));
        view.edges.push([w, extra]);
        if (extra > 1) over.push(w);
      }
      if (over.length) {
        view.counts.resize = over.length;
        view.findings.push({ level: 'review', code: 'resize', where: 'page', what:
          'Horizontal overflow after resizing. Check --at ' + over[0] + 'x900 and inspect views[0].edges.' });
      }
    }
    if (visits.some(v => v.requests?.blocked())) view.findings.push({
      level: 'review', code: 'offline', where: 'browser',
      what: 'Blocked remote requests or writes during input. Use local data.'
    });
    for (const visit of visits) view.findings.push(...visit.events.findings);
    view.elapsedMs = Date.now() - started;
    return view;
  } finally {
    for (const visit of visits) {
      visit.requests?.stop();
      visit.events.stop();
    }
  }
}

async function run(options) {
  const start = Date.now();
  const out = path.join('.taste-skill', 'look', options.name || '');
  ensureDir(out);
  const proof = options.assets && await import('./lib/look-assets.mjs');
  const files = proof && proof.collectAssets(options.assets, options.cover);
  const service = files ? {} : await serve(options);
  const views = [], photos = {}, playback = new Map();
  const passes = (options.task || []).map((task, index) => ({ task, index: index + 1, frames: [] }));
  if (!passes.length || options.edges || options.strip || Array.isArray(options.motion)) passes.unshift({ frames: [] });
  const recording = options.motion === 'task' ? passes.find(p => p.task) : passes[0];
  recording.clips = [];
  recording.timed = [];
  passes.forEach((pass, i) => { pass.name = i ? 'task-' + pass.index : 'story'; });
  let browser, readyMs, sampledMs, pages;
  const hint = () => {
    try {
      const note = partial(views, pages);
      if (note) writeSync(2, note + '\n');
    } catch { /* stderr may have closed */ }
  };
  const clock = deadline({ name: 'look', page: 'the local view', ms: options.slow ? 600000 : 120000,
    hint: options.slow ? '' : 'on busy machines try --slow', stop: () => { browser?.kill(true); hint(); } });
  try {
    browser = startChrome({ startMs: options.slow ? 120000 : undefined, args: [...CPU_GL, '--mute-audio', '--hide-scrollbars', '--disable-extensions', '--disable-background-networking'] });
    await browser.ready;
    await browser.call('Browser.setDownloadBehavior', { behavior: 'deny' });
    if (files) {
      clock.step('source material');
      await proof.proofAssets(await openTab(browser), files, out, browser, sizes.toSorted((a, b) => b[0] - a[0]));
      return;
    }
    const tabFor = async (context) => {
      const tab = await openTab(browser, context);
      await Promise.all([tab.call('Page.enable'), tab.call('Runtime.enable'), tab.call('Network.enable')]);
      await tab.call('Page.setLifecycleEventsEnabled', { enabled: true });
      return tab;
    };
    // A repeat fragment navigation can keep the previous document.
    const shared = options.task || options.edges || options.motion || options.also || service.url.includes('#') ? null : await tabFor();
    const batch = options.task && !options.motion && availableParallelism() >= 4 ? 2 : 1;
    readyMs = Date.now() - start;
    for (const size of options.at ? [options.at] : options.quick ? sizes.slice(0, 2) : sizes) {
      const workflows = [];
      let view;
      // Isolate storage for each task, viewport and scroll sample pass.
      const visit = async pass => {
        let context;
        try {
          if (!shared) {
            context = (await browser.call('Target.createBrowserContext')).browserContextId;
            await browser.call('Browser.setDownloadBehavior', { behavior: 'deny', browserContextId: context });
          }
          const tab = shared || await tabFor(context);
          return await measure(browser, tab, service.url, size, options, pass, photos, clock, () => tabFor(context));
        } finally {
          if (context) await browser.call('Target.disposeBrowserContext', { browserContextId: context });
        }
      };
      // Keep input sequential within each isolated context. Merge in file order.
      const checks = sequence(options, size[0]) ? passes : [passes[0]];
      for (let i = 0; i < checks.length; i += batch) {
        const part = checks.slice(i, i + batch);
        const results = await Promise.allSettled(part.map(visit));
        // Report one interval per batch. Do not double count overlapping work.
        let elapsed = 0, inspected = 0;
        for (const [j, result] of results.entries()) {
          if (result.status === 'rejected') throw result.reason;
          const sample = result.value, pass = part[j];
          elapsed = Math.max(elapsed, sample.elapsedMs);
          inspected = Math.max(inspected, sample.inspectMs);
          if (sample.task) {
            workflows.push(sample.task);
            if (options.task.length > 1) for (const f of sample.findings) {
              if (f.where.startsWith('step ')) f.where = 'task ' + pass.index + ' ' + f.where;
            }
          }
          if (!view) view = { ...sample, elapsedMs: 0, inspectMs: 0 };
          else {
            if (sample.motion) view.motion = sample.motion;
            for (const f of sample.findings) {
              if (!view.findings.some(g => g.code === f.code && g.where === f.where && g.what === f.what)) view.findings.push(f);
            }
          }
        }
        view.elapsedMs += elapsed;
        view.inspectMs += inspected;
      }
      if (workflows.length === 1) view.task = workflows[0];
      if (workflows.length > 1) {
        delete view.task;
        view.tasks = workflows;
      }
      views.push(view);
    }
    if (service.pages) pages = await inspectPages(browser, tabFor, measure, service.pages, clock, photos, options);
    sampledMs = Date.now() - start;
    if (shared) await shared.close();
    // Render outside the inspected project.
    const empty = await openTab(browser);
    for (const view of views) {
      const { swatches, image } = view;
      delete view.swatches;
      if (!swatches.length) continue;
      const data = photos[image.slice(0, -4)].toString('base64');
      const weak = await empty.evaluate(inspectType, { data, swatches });
      if (weak.length) view.counts['image-text'] = weak.length;
      for (const where of weak.slice(0, 4)) view.findings.push({
        level: 'review', code: 'image-text', where,
        what: 'Text may blend into the image. Check at full size. Move the text or adjust the crop.'
      });
    }
    if (!options.at) {
      const first = views.filter(v => [1440, 390, 320].includes(v.width))
        .map(({ width, height, image, reduced }) => ({
          width, height, reduced, data: photos[image.slice(0, -4)].toString('base64')
        }));
      photos.overview = Buffer.from(await empty.evaluate(overview, first), 'base64');
    }
    let contact;
    for (const pass of passes) {
      clock.step(pass.name + ' sheet');
      if (options.full && !pass.task) pass.frames[0].full = true;
      if (options.full && !pass.task && options.kind !== 'dashboard') {
        const file = new URL('../assets/workbook/values.mjs', import.meta.url);
        if (existsSync(file)) await (await import(file)).study(empty, pass.frames, photos);
      }
      const result = await empty.evaluate(sheet, pass.frames);
      if (result.page) photos.page = Buffer.from(result.page, 'base64');
      photos[pass.name] = Buffer.from(result.jpeg, 'base64');
      pass.frames.length = 0;
      contact ||= result;
    }
    if (recording.clips.length) {
      const { encode } = await import('./lib/look-motion.mjs');
      for (const clip of recording.clips) {
        clock.step(clip.file + ' playback');
        playback.set(clip.file, await encode(empty, clip.frames));
        clip.frames.length = 0;
      }
      if (recording.timed.length) {
        const { jpeg } = await empty.evaluate(sheet, recording.timed);
        photos.motion = Buffer.from(jpeg, 'base64');
      }
    }
    if (contact.page && options.kind !== 'dashboard')
      await (await import('./lib/look-flow.mjs')).checkFlow(empty, views, contact);
    if (contact.opening) Object.assign(views[0].shape, lightPattern(Buffer.from(contact.opening, 'base64')));
    for (const view of views) {
      const samples = contact.samples.filter(f => f.width === view.width);
      for (const { y, faint, menu } of samples.filter(f => f.faint).slice(0, 3)) {
        view.findings.push({
          level: 'review', code: 'ink', where: 'scroll ' + y + 'px, near ' + faint.join(', ') + 'px',
          what: 'Part of a ' + (menu ? 'menu link or button' : 'heading') + ' nearly disappears. Check the background and overlays.'
        });
      }
      for (const { from, to } of quietHolds(samples, view.height)) {
        view.findings.push({
          level: 'review', code: 'hold', where: from + '–' + to + 'px',
          what: 'Pinned image barely changes in these frames. Try scrolling. Show a change or release it sooner.'
        });
      }
    }
  } catch (error) {
    hint();
    throw error;
  } finally {
    try { if (browser) await browser.close(); }
    finally {
      if (service.close) await service.close();
      clock.clear();
    }
  }
  const similarity = options.previous ? compareLayouts(views, options.previous.views) : undefined;
  const report = { format: 'taste-look/1', kind: options.kind, views, similarity, readyMs, sampledMs, elapsedMs: Date.now() - start };
  if (options.slow) report.slow = true;
  if (photos.values) report.values = 'values.jpg';
  if (photos.entry) report.entry = 'entry.jpg';
  if (photos.inside) report.inside = 'inside.jpg';
  if (photos.page) report.page = 'page.jpg';
  if (options['deny-copy']) report.clipboard = 'simulated denial';
  if (pages) report.pages = pages;
  if (photos.overview) report.overview = 'overview.jpg';
  if (playback.size) report.motionSheet = photos.motion ? 'motion.jpg' : 'story.jpg';
  if (options.task) report.taskSheets = passes.filter(p => p.task).map(p => p.name + '.jpg');
  const { message, broken } = summarize(report, out);
  for (const [name, data] of Object.entries(photos)) writeFile(path.join(out, name + '.jpg'), data);
  for (const [file, data] of playback) writeFile(path.join(out, file), data);
  writeJson(path.join(out, 'report.json'), report);
  console.log(options.json ? JSON.stringify(report) : message);
  if (broken) process.exitCode = 1;
}

try {
  await run(options());
} catch (error) {
  const why = error.code?.startsWith('ERR_PARSE_ARGS') ? 'Check options with --help.' : error.message;
  console.error('look: incomplete. ' + why.replace(/[\x00-\x1f\x7f]/g, ' ').slice(0, 300));
  process.exitCode = 2;
}

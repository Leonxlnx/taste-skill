#!/usr/bin/env node
/*
  Look at a trusted local page in one temporary headless browser. Node 22+, Chrome/Edge/Chromium.
    node <skill>/scripts/look.mjs index.html [--kind dashboard] [--root dist] [--name first]
    node <skill>/scripts/look.mjs "index.html?view=pair#work" --name pair
    node <skill>/scripts/look.mjs http://localhost:5173/ [--against path/to/report.json]
    node <skill>/scripts/look.mjs --assets images [--name first]
  --assets previews supplied files in .taste-skill/look[/name]/sources.jpg. No project server.
  Up to 24 JPG, PNG, GIF, WebP, AVIF, SVG, TTF, OTF, WOFF or WOFF2 files directly inside one
  folder. No hidden files or links. 12 MiB each, 48 MiB total. Shows filenames, uncropped art,
  dimensions and Latin type samples. fonts.json lists browser-reported variation axes if supplied.
  Those limits include up to four MP4 or WebM clips. See both ends and three samples between.
  films.json gives dimensions, duration and seek times in seconds. Codec support depends on the browser.
  Files are served from their own folder, or --root, on 127.0.0.1:5460–5479. A project page
  can execute scripts and load its own network resources. Use only a build you trust.
  Opens fresh 1440, 390, 1024, 768 and 320 views. 320 also requests reduced motion.
  --quick uses 1440 and 390 for a revision. --at 320 checks just that preset, including tasks.
  Or use --at 820x1180 (width 280–1920, height 320–1440). Widths below 600 emulate touch.
  --full adds --strip and estimates page depth for full sites, landing pages and portfolios.
  Check views[].shape.bands against the sheet. Forms count once. On wide screens also
  inspect any framed split, small labels or crowded opening. These hints are advisory.
  --strip takes more scroll samples. Review headings lost over imagery and pinned visuals
  with little visible change. Stills cannot show playback. --wait 800 adds milliseconds
  before sampling each view (0 to 5000). A large visible aria-busy region gets up to
  1.4s more to finish. --json prints the report.
  In .taste-skill/look[/name]/ see overview.jpg for the main sizes together, story.jpg for
  the sequence and report.json for the full-size files (views[].image). --at omits the overview.
  A local file may include a query or #route. Scroll samples start where the link lands.
  --against compares layout at matching sizes, light, accent and headline questions with a previous report.
  --motion 0:1600 records a scroll between absolute document positions in CSS px. Either
  direction. Up to three viewport heights. Desktop wheel and phone swipes, or use --at.
  Review the animated WebP files named in views[].motion.file and timed samples in story.jpg
  (in motion.jpg when combined with --strip). Only for trusted offline HTML without live actions.
  --task path.json captures a workflow on desktop and phone. Repeat for up to three independent
  workflows in one browser. Each starts in a fresh context. Add --strip or --motion for scroll views.
  story.jpg holds the scroll views when requested or the first task otherwise. Each additional
  sheet is task-N.jpg, numbered by argument order. Use the filenames in the current report.
  Only for a trusted, fully offline HTML fixture with no live actions. Do not use a server URL.
  Example: [["tap","#details"],["see","dialog[open]","Shipping"],["key","Escape"],["see","#details:focus"]]
  tap one visible CSS target (the label for a hidden radio). ["tap","#map",20,70] sets x,y
  as whole percentages from the top left. ["drag","#map",80,50,20,50] moves from one x,y pair
  to another inside that target. see a selector, optionally with a text fragment. type inserts sample
  text in a focused plain text field. key supports Tab, Shift+Tab, Enter, Escape, Space, Home, End and arrows
  (ArrowRight etc.). End with see. Up to 24 steps and 8 checkpoints. Never include private data.
  Exit 1 for observed breakage or a failed step, 2 for an incomplete run, 0 otherwise. No taste score.
*/
import './lib/help.mjs';
import { existsSync, readFileSync, statSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { setTimeout as pause } from 'node:timers/promises';
import { startChrome, CPU_GL } from './lib/browser.mjs';
import { serveFolder } from './lib/serve.mjs';
import { ensureDir, writeFile, writeJson } from './lib/files.mjs';
import { deadline } from './lib/deadline.mjs';
import { inspectPage } from './lib/look-page.mjs';
import { readTask, localRequests, tryTask } from './lib/look-task.mjs';
import { sheet, overview, positions, quietHolds, lightPattern, compareLayouts, summarize } from './lib/look-report.mjs';

const sizes = [[1440, 900], [390, 844], [1024, 768], [768, 1024], [320, 720]];
const sequence = (options, width) => !!options.at || width === 1440 || width === 390;
const kinds = ['product', 'software', 'portfolio', 'place', 'site', 'dashboard'];
const local = (url) => ['http:', 'https:'].includes(url.protocol) &&
  ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) && !url.username && !url.password;

function options() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    root: { type: 'string' }, name: { type: 'string' }, kind: { type: 'string', default: 'site' },
    quick: { type: 'boolean' }, full: { type: 'boolean' }, strip: { type: 'boolean' }, wait: { type: 'string', default: '0' },
    at: { type: 'string' }, motion: { type: 'string' },
    json: { type: 'boolean' }, against: { type: 'string' }, task: { type: 'string', multiple: true }, assets: { type: 'string' }
  } });
  if (values.name !== undefined && !/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(values.name))
    throw Error('--name takes a short folder name with letters, digits, - or _.');
  if (values.full) values.strip = true;
  if (values.assets !== undefined) {
    if (!values.assets || positionals.length || values.motion !== undefined || values.strip || values.quick || values.at !== undefined || values.root !== undefined ||
        values.against !== undefined || values.task !== undefined || values.json || values.wait !== '0' || values.kind !== 'site')
      throw Error('Use --assets folder with only an optional --name.');
    return { assets: values.assets, name: values.name };
  }
  if (positionals.length !== 1 || !positionals[0]) throw Error('Name one built HTML file or local development URL. Try --help.');
  if (!kinds.includes(values.kind)) throw Error('Unknown --kind. Use ' + kinds.join(', ') + '.');
  if (values.at !== undefined) {
    if (values.quick) throw Error('Choose --at for one size or --quick for two.');
    const preset = sizes.find(([w]) => String(w) === values.at);
    if (!preset && !/^[1-9]\d{2,3}x[1-9]\d{2,3}$/.test(values.at))
      throw Error('Choose one preset width (1440, 390, 1024, 768, 320) or a size such as --at 820x1180.');
    const [w, h] = preset || values.at.split('x').map(Number);
    if (w < 280 || w > 1920 || h < 320 || h > 1440) throw Error('--at takes width 280–1920 and height 320–1440.');
    values.at = [w, h];
  }
  if (!/^\d+$/.test(values.wait) || Number(values.wait) > 5000) throw Error('--wait takes 0 to 5000 milliseconds.');
  if (values.motion !== undefined) {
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

async function serve({ target, root }) {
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
  const server = await serveFolder(dir, { from: 5460, to: 5479, page: file });
  return { url: server.url(file) + suffix, close: server.close };
}

async function openTab(browser, browserContextId) {
  const { targetId } = await browser.call('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await browser.call('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params = {}) => browser.call(method, params, sessionId);
  const evaluate = async (fn, arg, contextId) => {
    const { result, exceptionDetails } = await call('Runtime.evaluate', {
      expression: '(' + fn.toString() + ')(' + (JSON.stringify(arg) ?? '') + ')',
      awaitPromise: true, returnByValue: true, contextId
    });
    if (exceptionDetails) throw Error('Measurement failed in ' + fn.name + ' (' + exceptionDetails.text + ').');
    return result.value;
  };
  const close = () => browser.call('Target.closeTarget', { targetId });
  return { call, evaluate, close, sessionId };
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
  // A large local model can finish decoding after load. Avoid capturing a
  // loader as the product. Tiny badges and work below the fold need no delay.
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

async function move({ to, track, checkInk, entry }) {
  if (to || window.scrollY) {
    window.scrollTo({ top: to, left: 0, behavior: 'instant' });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const items = Array.from(document.images).filter(img => {
      const r = img.getBoundingClientRect();
      return r.top < innerHeight && r.bottom > 0 && !img.complete;
    });
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    if (items.length) await Promise.race([Promise.allSettled(items.map(img => img.decode())), sleep(900)]);
    await sleep(110);
  }
  const y = Math.round(window.scrollY);
  // Use glyph runs instead of the full width of a block. Return positions only.
  // Ignore clipped edges and transient fades, which often cross the camera on purpose.
  const ink = [];
  if (checkInk) {
    const range = document.createRange();
    let budget = 160;
    const visible = el => {
      for (let p = el; p; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (+s.opacity < 0.94 || s.visibility !== 'visible' || s.mixBlendMode !== 'normal' ||
            p.matches('svg,[aria-hidden="true"],[inert]')) return false;
        // A hidden name can still have a full-size Range next to its visible logo.
        if (s.clip !== 'auto' || s.clipPath !== 'none' ||
            (p.clientHeight <= 2 && ['hidden', 'clip'].includes(s.overflowY))) return false;
      }
      return true;
    };
    // A heading passing behind ordinary sticky navigation is expected. Check
    // the initial frame even there, especially on deep links.
    const underBar = (el, x, y) => {
      if (entry || (y > innerHeight / 4 && y < innerHeight * .75)) return false;
      for (let p = document.elementFromPoint(x, y); p && !p.contains(el); p = p.parentElement) {
        if (!['sticky', 'fixed'].includes(getComputedStyle(p).position)) continue;
        const r = p.getBoundingClientRect();
        if (r.height <= innerHeight / 4 && r.width >= innerWidth * .6 &&
            (r.top <= 4 || r.bottom >= innerHeight - 4)) return true;
      }
      return false;
    };
    const headings = document.querySelectorAll('h1,h2,h3,[role="heading"]');
    for (let i = 0; i < Math.min(headings.length, 80) && budget > 0 && ink.length < 16; i++) {
      const el = headings[i], box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight || box.height < 22 || box.width < 24) continue;
      const tree = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = tree.nextNode(); n && budget-- > 0 && ink.length < 16; n = tree.nextNode()) {
        if (!n.data.trim() || !visible(n.parentElement)) continue;
        for (const part of n.data.slice(0, 180).matchAll(/[\p{L}\p{M}]{3,5}/gu)) {
          if (budget-- <= 0) break;
          range.setStart(n, part.index);
          range.setEnd(n, part.index + part[0].length);
          const rects = range.getClientRects();
          if (rects.length !== 1) continue;
          const { left, top, width, height, bottom, right } = rects[0];
          if (left < 0 || top < 0 || right > innerWidth || bottom > innerHeight || height < 22 || width < 24) continue;
          if (underBar(el, left + width / 2, top + height / 2)) continue;
          ink.push([left / innerWidth, top / innerHeight, width / innerWidth, height / innerHeight]);
          if (ink.length === 16) break;
        }
      }
    }
  }
  if (!track) return { y, ink };
  let best = 0.14, hold = null;
  const visuals = document.querySelectorAll('img,video,canvas,svg,iframe,[role="img"],figure');
  for (let i = 0; i < Math.min(visuals.length, 450); i++) {
    const el = visuals[i];
    const r = el.getBoundingClientRect();
    const l = Math.max(0, r.left), t = Math.max(0, r.top);
    const w = Math.min(innerWidth, r.right) - l, h = Math.min(innerHeight, r.bottom) - t;
    const area = (w / innerWidth) * (h / innerHeight);
    if (w <= 0 || h <= 0 || area <= best || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
        el.closest('nav,dialog,[role="navigation"]')) continue;
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      if (!['sticky', 'fixed'].includes(getComputedStyle(p).position)) continue;
      hold = [l / innerWidth, t / innerHeight, w / innerWidth, h / innerHeight];
      best = area;
      break;
    }
  }
  return { y, hold, ink };
}

async function measure(browser, tab, url, size, options, pass, photos, clock) {
  const { task, frames } = pass;
  const started = Date.now();
  const [width, height] = size;
  const mobile = width < 600;
  const shots = sequence(options, width);
  const image = shots && !options.at ? (mobile ? 'phone' : 'desktop') : width + 'x' + height;
  clock.step(width + 'px load');
  const { call, evaluate } = tab;
  const events = observe(browser, tab);
  let requests;
  try {
    if (options.task || options.motion) requests = await localRequests(browser, tab, url);
    await Promise.all([
      call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }),
      call('Emulation.setTouchEmulationEnabled', { enabled: mobile }),
      call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: width === 320 ? 'reduce' : 'no-preference' }] })
    ]);
    const result = await call('Page.navigate', { url });
    if (result.errorText) throw Error('Navigation failed at ' + width + 'px. Check the local page or server.');
    const end = Date.now() + 12000;
    while (!events.loaded(result.loaderId) && Date.now() < end) await pause(40);
    if (!events.loaded(result.loaderId)) throw Error('Page load did not finish in 12s at ' + width + 'px. Check stalled resources.');
    const { executionContextId } = await call('Page.createIsolatedWorld', { frameId: result.frameId, worldName: 'taste.look' });
    const run = (fn, arg) => evaluate(fn, arg, executionContextId);
    const ready = await run(settle, options.wait);
    if (ready.url !== new URL(url).origin) throw Error('The local project redirected to a different origin.');
    clock.step(width + 'px inspection');
    const view = await run(inspectPage, { width, kind: options.kind, full: !!options.full && !task && shots });
    if (ready.busy) view.findings.push({ level: 'review', code: 'busy', where: 'page', what: 'A large visible region still reports aria-busy. Check the finished view with --wait or inspect the loading state.' });
    if (ready.fontsPending) view.findings.push({ level: 'review', code: 'font', where: 'page', what: 'Fonts were still loading. Check the capture against the final type.' });
    view.inspectMs = Date.now() - started;
    if (pass.name === 'story') view.image = image + '.jpg';
    if (!shots) {
      // The page is already laid out. Save the opening without an extra project or reload.
      const { data } = await call('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
      photos[image] = Buffer.from(data, 'base64');
    } else {
      const start = ready.offset;
      const points = task || (options.motion && !options.strip) ? [0] : positions(height, Math.max(0, view.scroll - start), mobile, options.strip);
      view.frames = [];
      const checkInk = !!options.strip && !task;
      const track = checkInk && options.kind !== 'dashboard' && points.length >= 3;
      for (const point of points) {
        clock.step(width + 'px frame at ' + point);
        const { y, hold, ink } = point || checkInk ? await run(move, { to: start + point, track, checkInk, entry: point === 0 }) : { y: start };
        const scaled = point && !mobile ? { clip: { x: 0, y, width, height, scale: 0.4 } } : {};
        const { data } = await call('Page.captureScreenshot', { format: 'jpeg', quality: point === 0 ? 90 : 78, ...scaled });
        if (point === 0 && pass.name === 'story') photos[image] = Buffer.from(data, 'base64');
        frames.push({ width, height, y, data, hold, ink, ...(task && { step: 0 }) });
        view.frames.push(y);
        // Record before other scroll positions have triggered a one-time entrance.
        if (options.motion && !task && !point) {
          clock.step(width + 'px motion');
          const { record, samples } = await import('./lib/look-motion.mjs');
          const clip = await record({ browser, tab, run, move, view, range: options.motion, name: image });
          if (clip) {
            pass.clips.push(clip);
            const same = Math.abs(clip.frames[0].y - y) < 3;
            const selected = samples(clip.frames, (mobile ? 6 : 9) - (same || options.strip ? 0 : 1));
            if (same && !options.strip) frames.pop();
            (options.strip ? pass.timed : frames).push(...selected);
            view.motion.samples = selected.map(f => [f.ms, f.y]);
          }
        }
      }
      if (task) {
        const capture = async (step, failed) => {
          const { data } = await call('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
          frames.push({ width, height, step, failed, data });
        };
        await tryTask({ call, run, mobile, steps: task, capture, clock, view });
      }
    }
    if (requests?.blocked()) view.findings.push({
      level: 'review', code: 'offline', where: 'browser',
      what: 'Blocked nonlocal requests or writes during input. Use a self-contained prototype with local data.'
    });
    view.findings.push(...events.findings);
    view.elapsedMs = Date.now() - started;
    return view;
  } finally {
    requests?.stop();
    events.stop();
  }
}

async function run(options) {
  const start = Date.now();
  const out = path.join('.taste-skill', 'look', options.name || '');
  ensureDir(out);
  const proof = options.assets && await import('./lib/look-assets.mjs');
  const files = proof && proof.collectAssets(options.assets);
  const service = files ? {} : await serve(options);
  const views = [], photos = {}, playback = new Map();
  const passes = (options.task || []).map((task, index) => ({ task, index: index + 1, frames: [] }));
  if (!passes.length || options.strip || options.motion) passes.unshift({ frames: [], clips: [], timed: [] });
  passes.forEach((pass, i) => { pass.name = i ? 'task-' + pass.index : 'story'; });
  let browser, readyMs, sampledMs;
  const clock = deadline({ name: 'look', page: 'the local view', ms: 120000, stop: () => browser?.kill(true) });
  try {
    browser = startChrome({ args: [...CPU_GL, '--mute-audio', '--hide-scrollbars', '--disable-extensions', '--disable-background-networking'] });
    await browser.ready;
    await browser.call('Browser.setDownloadBehavior', { behavior: 'deny' });
    if (files) {
      clock.step('source material');
      await proof.proofAssets(await openTab(browser), files, out, browser);
      return;
    }
    const tabFor = async (context) => {
      const tab = await openTab(browser, context);
      await Promise.all([tab.call('Page.enable'), tab.call('Runtime.enable'), tab.call('Network.enable')]);
      await tab.call('Page.setLifecycleEventsEnabled', { enabled: true });
      return tab;
    };
    // A repeat navigation to a fragment can keep the same document. Start
    // those links fresh so every width sees the actual restored selection.
    const shared = options.task || options.motion || service.url.includes('#') ? null : await tabFor();
    readyMs = Date.now() - start;
    for (const size of options.at ? [options.at] : options.quick ? sizes.slice(0, 2) : sizes) {
      const workflows = [];
      let view;
      // Only the two primary sizes or --at run workflows. Never carry cookies, cart or storage
      // between actions, viewports or scroll proof. Reuse Chrome, not a document.
      for (const pass of sequence(options, size[0]) ? passes : [passes[0]]) {
        let context;
        try {
          if (!shared) {
            context = (await browser.call('Target.createBrowserContext')).browserContextId;
            await browser.call('Browser.setDownloadBehavior', { behavior: 'deny', browserContextId: context });
          }
          const tab = shared || await tabFor(context);
          const sample = await measure(browser, tab, service.url, size, options, pass, photos, clock);
          if (sample.task) {
            workflows.push(sample.task);
            if (options.task.length > 1) for (const f of sample.findings) {
              if (f.code === 'task') f.where = 'task ' + pass.index + ' ' + f.where;
            }
          }
          if (!view) view = sample;
          else {
            view.elapsedMs += sample.elapsedMs;
            view.inspectMs += sample.inspectMs;
            for (const f of sample.findings) {
              if (!view.findings.some(g => g.code === f.code && g.where === f.where && g.what === f.what)) view.findings.push(f);
            }
          }
        } finally {
          if (context) await browser.call('Target.disposeBrowserContext', { browserContextId: context });
        }
      }
      if (workflows.length === 1) view.task = workflows[0];
      if (workflows.length > 1) {
        delete view.task;
        view.tasks = workflows;
      }
      views.push(view);
    }
    sampledMs = Date.now() - start;
    if (shared) await shared.close();
    // Build the sheets in an empty document, never in the inspected project.
    const empty = await openTab(browser);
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
      const result = await empty.evaluate(sheet, pass.frames);
      photos[pass.name] = Buffer.from(result.jpeg, 'base64');
      pass.frames.length = 0;
      contact ||= result;
    }
    if (passes[0].clips?.length) {
      const { encode } = await import('./lib/look-motion.mjs');
      for (const clip of passes[0].clips) {
        clock.step(clip.file + ' playback');
        playback.set(clip.file, await encode(empty, clip.frames));
        clip.frames.length = 0;
      }
      if (passes[0].timed.length) {
        const { jpeg } = await empty.evaluate(sheet, passes[0].timed);
        photos.motion = Buffer.from(jpeg, 'base64');
      }
    }
    if (contact.opening) Object.assign(views[0].shape, lightPattern(Buffer.from(contact.opening, 'base64')));
    for (const view of views) {
      const samples = contact.samples.filter(f => f.width === view.width);
      for (const { y, faint } of samples.filter(f => f.faint).slice(0, 3)) {
        view.findings.push({
          level: 'review', code: 'ink', where: 'scroll ' + y + 'px, near ' + faint.join(', ') + 'px',
          what: 'Part of a heading nearly disappears in this frame. Check the lettering against the image and any overlapping layer.'
        });
      }
      for (const { from, to } of quietHolds(samples, view.height)) {
        view.findings.push({
          level: 'review', code: 'hold', where: from + '–' + to + 'px',
          what: 'Pinned visual barely changed in the sampled frames. Watch the actual scroll. Develop the subject or release it sooner if the wait adds nothing.'
        });
      }
    }
  } finally {
    try { if (browser) await browser.close(); }
    finally {
      if (service.close) await service.close();
      clock.clear();
    }
  }
  const similarity = options.previous ? compareLayouts(views, options.previous.views) : undefined;
  const report = { format: 'taste-look/1', kind: options.kind, views, similarity, readyMs, sampledMs, elapsedMs: Date.now() - start };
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

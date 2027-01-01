// Optional visual interaction checks for a trusted, self-contained static prototype.
// No JavaScript, URLs, filenames, delays or commands in the step language. Selector and
// text arguments cross into the page as JSON values. Keep them out of terminal output.
import { readFileSync, statSync } from 'node:fs';
import { setTimeout as pause } from 'node:timers/promises';
import { reviewCrop } from './look-crop.mjs';
import { storageModes } from './look-storage.mjs';

const keys = {
  Tab: 9, 'Shift+Tab': 9, Enter: 13, Escape: 27, Space: 32, Home: 36, End: 35,
  ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40
};

export function readTask(file) {
  if (!file.endsWith('.json')) throw Error('--task expects a JSON file.');
  const info = statSync(file);
  if (!info.isFile() || info.size > 16384) throw Error('Use a regular JSON task file up to 16 KiB.');
  let steps;
  try { steps = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); }
  catch { throw Error('Invalid task JSON. Use an array of steps.'); }
  if (!Array.isArray(steps) || !steps.length || steps.length > 24) throw Error('Use 1–24 steps.');
  let checks = 0, reopened = false;
  const text = v => typeof v === 'string' && v.trim() && v.length <= 240 && !v.includes('\0');
  const percent = v => Number.isInteger(v) && v >= 0 && v <= 100;
  for (const [i, row] of steps.entries()) {
    const bad = () => Error('Invalid task step ' + (i + 1) + '. See --help.');
    if (!Array.isArray(row)) throw bad();
    if (row[0] === 'reopen' && i && row.length === 1 && !reopened) {
      reopened = true;
      continue;
    }
    if (!text(row[1])) throw bad();
    const [op, value, ...args] = row;
    if (op === 'storage' && !args.length && storageModes.includes(value)) continue;
    if (op === 'drag' || op === 'tap') {
      if (op === 'tap' && !args.length) continue;
      if (args.length !== (op === 'tap' ? 2 : 4) || !args.every(percent)) throw bad();
      if (op === 'drag' && args[0] === args[2] && args[1] === args[3]) throw bad();
      continue;
    }
    if (args.length && !(op === 'see' && args.length === 1 && text(args[0]))) throw bad();
    if (!['key', 'type', 'see', 'scroll'].includes(op) || (op === 'key' && !Object.hasOwn(keys, value))) throw bad();
    if (op === 'see') checks++;
  }
  if (checks > 8 || steps.at(-1)[0] !== 'see') throw Error('Use 1–8 checkpoints. End with see.');
  return steps;
}

// Additional guard for local fixtures. Only the skill's static service should receive
// browser requests during the task. This is not a sandbox for running untrusted code.
export async function localRequests(browser, tab, url) {
  const origin = new URL(url).origin;
  let blocked = 0;
  const stop = browser.on(({ method, params, sessionId }) => {
    if (sessionId !== tab.sessionId || method !== 'Fetch.requestPaused') return;
    const { request, requestId } = params;
    let allow = false;
    try {
      const target = new URL(request.url);
      allow = ['GET', 'HEAD'].includes(request.method) &&
        (target.origin === origin || target.protocol === 'data:');
    } catch { /* malformed URL */ }
    if (!allow) blocked++;
    const action = allow ? 'Fetch.continueRequest' : 'Fetch.failRequest';
    tab.call(action, allow ? { requestId } : { requestId, errorReason: 'BlockedByClient' }).catch(() => {});
  });
  await tab.call('Network.setBypassServiceWorker', { bypass: true });
  await tab.call('Fetch.enable');
  return { stop, blocked: () => blocked };
}

// Serialized into the isolated world. No project values are returned, only coordinates
// and short diagnostics. A successful "see" requires actual viewport intersection.
async function locate({ step, center }) {
  const [op, query, expected] = step;
  const active = document.activeElement;
  const reason = error => ({ error });
  const avoid = () => reason('Use a local control. No links, files, passwords or submissions.');
  const blocked = el => {
    const link = el?.closest('a[href],area[href]');
    return (link && (!link.getAttribute('href').startsWith('#') || link.hasAttribute('download') ||
      (link.target && link.target !== '_self'))) ||
      el?.closest('[formaction],input[type="file"],input[type="password"],input[type="image"]') ||
      (el?.form && el.form.method !== 'dialog' && el.type === 'submit');
  };
  if (op === 'key') {
    if ((query === 'Enter' || query === 'Space') && (blocked(active) ||
        (query === 'Enter' && active?.form && active.form.method !== 'dialog' && active.matches('input:not([type="button"])'))))
      return avoid();
    return { slider: active?.matches('input[type="range"]') };
  }
  if (op === 'type') {
    if (!active?.matches('textarea,input:not([type]),input[type="text"],input[type="search"],input[type="number"]') ||
        active.disabled || active.readOnly) return reason('Focus an editable text, search or number field.');
    if (active.type === 'number' && !/^-?(?:\d+|\d*\.\d+)$/.test(query))
      return reason('Enter just the number. Use a decimal point and omit units.');
    return {};
  }
  let matches;
  try { matches = document.querySelectorAll(query); }
  catch { return reason('Invalid CSS selector.'); }
  const visible = el => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  const clean = s => s.replace(/\s+/g, ' ').trim();
  // Focus can pan the visual viewport within a larger layout viewport.
  const v = visualViewport;
  const clip = r => ({
    left: Math.max(v.offsetLeft, r.left), top: Math.max(v.offsetTop, r.top),
    right: Math.min(v.offsetLeft + v.width, r.right), bottom: Math.min(v.offsetTop + v.height, r.bottom)
  });
  const exposed = (el, rect, focus = false) => {
    const { left: l, right: r, top: t, bottom: b } = clip(rect);
    if (r <= l || b <= t) return false;
    // A native checkbox can sit invisibly over a text span in its label.
    // Require that exact span immediately underneath. Do not forgive other covers.
    const hit = (x = .5, y = .5) => {
      const px=l+x*(r-l), py=t+y*(b-t), top=document.elementFromPoint(px,py);
      return el.contains(top) || (top && el.closest('label')?.control===top &&
        top.matches('input[type=radio],input[type=checkbox]') && getComputedStyle(top).opacity==='0' &&
        el.contains(document.elementsFromPoint(px,py)[1]));
    };
    // A dial can surround a second control. For keyboard focus only, all
    // four edges can show the outer control even if the centre is covered.
    if (getComputedStyle(el).pointerEvents !== 'none') return hit() ||
      (focus && el === active && el.matches(':focus-visible') &&
        hit(.1, .5) && hit(.9, .5) && hit(.5, .1) && hit(.5, .9));
    // Captions can pass taps to the picture below. Probe stacking synchronously.
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('*{pointer-events:auto!important}');
    document.adoptedStyleSheets.push(sheet);
    try { return hit(); }
    finally { document.adoptedStyleSheets.pop(); }
  };
  const renderedText = el => {
    const tree = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange(), parts = [];
    for (let n = tree.nextNode(); n; n = tree.nextNode()) {
      if (!n.data.trim()) { parts.push(' '); continue; }
      range.selectNodeContents(n);
      const parent = n.parentElement;
      if (!parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const lines = [...range.getClientRects()].map(r => exposed(parent, r));
      if (!lines.some(Boolean)) continue;
      if (lines.every(Boolean)) { parts.push(n.data); continue; }
      // One text node can span the last visible line and a hidden continuation.
      for (const word of n.data.matchAll(/\S+|\s+/g)) {
        const [value] = word;
        if (!value.trim()) { parts.push(' '); continue; }
        range.setStart(n, word.index);
        range.setEnd(n, word.index + value.length);
        const boxes = [...range.getClientRects()];
        parts.push(boxes.length && boxes.every(r => exposed(parent, r)) ? value : '\0');
      }
    }
    return clean(parts.join(''));
  };
  let target, outside;
  for (const el of matches) {
    if (!visible(el)) continue;
    if (op === 'see') {
      const area = clip(el.getBoundingClientRect());
      if (area.top >= area.bottom || area.left >= area.right) outside = true;
      if (expected ? !renderedText(el).includes(clean(expected)) : !exposed(el, el.getBoundingClientRect(), query.includes(':focus'))) continue;
      return {};
    }
    if (target) return reason('Match one visible target.');
    target = el;
  }
  if (op === 'see') return reason(outside && matches.length === 1 ?
    'Target outside the view. Scroll to it or keep the result visible.' : 'Expected element or text is missing from this view.');
  const labelHint = 'Tap the visible label, e.g. label:has(#choice).';
  const styled = el => el?.matches('input[type="radio"],input[type="checkbox"]') && el.labels?.length;
  if (!target) return reason(matches.length === 1 && styled(matches[0]) ? labelHint :
    'No visible target. Check the selector at this width.');
  if (op === 'scroll') {
    target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    return {};
  }
  if (blocked(target) || blocked(target.control)) return avoid();
  if (target.matches(':disabled,[aria-disabled="true"]') || target.closest('[inert]')) return reason('The control is unavailable.');
  if (center) {
    const r = target.getBoundingClientRect();
    const box = clip(r);
    if (box.top > r.top || box.bottom < r.bottom || box.left > r.left || box.right < r.right) {
      target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
  }
  const r = target.getBoundingClientRect();
  // Explicit positions use the entire target, including any part below the fold.
  // Never silently move a requested point onto a different part of a picture.
  const at = (size, pct) => Math.min(size - 0.5, Math.max(0.5, size * pct / 100));
  const relative = (x, y) => ({ x: r.left + at(r.width, x), y: r.top + at(r.height, y) });
  const box = clip(r);
  const start = step.length > 2 ? relative(step[2], step[3]) : {
    x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2
  };
  const path = [start];
  if (op === 'drag') {
    const end = relative(step[4], step[5]);
    if (Math.hypot(end.x - start.x, end.y - start.y) < 8) return reason('Drag at least eight pixels.');
    for (let i = 1; i <= 8; i++) path.push({
      x: start.x + (end.x - start.x) * i / 8,
      y: start.y + (end.y - start.y) * i / 8
    });
  }
  for (const point of path) {
    const { x, y } = point;
    // Hit testing uses layout coordinates. CDP input starts at the visible corner.
    point.x -= v.offsetLeft;
    point.y -= v.offsetTop;
    const hit = point.x >= 0 && point.x < v.width && point.y >= 0 && point.y < v.height &&
      document.elementFromPoint(x, y);
    if (!hit || !target.contains(hit)) return reason(styled(target) ? labelHint : 'Target point is covered or outside the view.');
    if (blocked(hit) || blocked(hit.closest('label')?.control) || blocked(hit.closest('button,input')))
      return avoid();
    if (hit.closest('iframe,:disabled,[inert],[aria-disabled="true"]')) return reason('The control is unavailable.');
  }
  return { path, slider: target.matches('input[type="range"]') };
}

// Check the state the viewer actually lands on. Framework updates and RAF-driven
// counters can continue after the expected text first appears. Bound the wait on live pages.
async function rest() {
  await new Promise(resolve => {
    let quiet;
    const finish = () => {
      observer.disconnect();
      removeEventListener('scroll', reset, true);
      clearTimeout(limit);
      clearTimeout(quiet);
      resolve();
    };
    const reset = () => {
      clearTimeout(quiet);
      quiet = setTimeout(() => {
        const moving = document.getAnimations().some(a => a.playState === 'running' &&
          a.timeline === document.timeline && Number.isFinite(a.effect?.getComputedTiming().endTime));
        if (moving) reset();
        else finish();
      }, 120);
    };
    addEventListener('scroll', reset, true);
    const observer = new MutationObserver(reset);
    observer.observe(document.documentElement, { attributes: true, childList: true, characterData: true, subtree: true });
    const limit = setTimeout(finish, 1250);
    reset();
  });
}

async function press(call, name) {
  const code = name === 'Shift+Tab' ? 'Tab' : name;
  const text = code === 'Enter' ? '\r' : code === 'Space' ? ' ' : '';
  const key = code === 'Space' ? ' ' : code;
  const event = { code, key, windowsVirtualKeyCode: keys[name], modifiers: name === 'Shift+Tab' ? 8 : 0 };
  await call('Input.dispatchKeyEvent', { type: 'keyDown', ...event, text });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', ...event });
}

async function pointer(call, path, mobile) {
  const touch = (type, point) => call('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
  const mouse = (type, point, extra = {}) => call('Input.dispatchMouseEvent', { type, ...point, ...extra });
  const down = { button: 'left', clickCount: 1 };
  if (mobile) await touch('touchStart', path[0]);
  else {
    await mouse('mouseMoved', path[0]);
    await mouse('mousePressed', path[0], down);
  }
  for (const point of path.slice(1)) {
    await pause(22);
    if (mobile) await touch('touchMove', point);
    else await mouse('mouseMoved', point, { button: 'left', buttons: 1 });
  }
  // Finish a deliberate drag at rest. With an immediate lift a range could
  // reach its endpoint yet Chromium dropped the next tap's click on touch.
  if (mobile && path.length > 1) await pause(225);
  if (mobile) await touch('touchEnd');
  else await mouse('mouseReleased', path.at(-1), down);
}

export async function tryTask({ call, run, reopen, storage, mobile, steps, capture, clock, view }) {
  const task = { steps: steps.length, completed: 0, checkpoints: [] };
  view.task = task;
  let slider, missed;
  for (const [i, step] of steps.entries()) {
    const [op, arg] = step;
    const at = i + 1;
    clock.step(view.width + 'px task step ' + at);
    if (op === 'storage') {
      await storage(arg);
      (task.storage ??= []).push({ step: at, mode: arg });
      task.completed = at;
      continue;
    }
    if (op === 'reopen') {
      await reviewCrop(run, view);
      await reopen();
      slider = missed = false;
      task.completed = at;
      continue;
    }
    const end = Date.now() + 2200;
    let target = await run(locate, { step, center: true });
    while (target.error && !target.error.startsWith('Invalid') &&
        ['see', 'tap', 'drag', 'scroll'].includes(op) && Date.now() < end) {
      await pause(100);
      target = await run(locate, { step, center: true });
    }
    if (op === 'see' && !target.error) {
      await run(rest);
      target = await run(locate, { step, center: false });
    }
    if (op === 'see' || target.error) await reviewCrop(run, view);
    if (target.error) {
      const hint = missed && op === 'see' && /^(Expected|Target outside)/.test(target.error) ?
        ' The slider needs focus. Drag on touch or Tab to it.' : '';
      view.findings.push({ level: 'fix', code: 'task', where: 'step ' + at + ' (' + op + ')', what: target.error + hint });
      await capture(at, true);
      break;
    }
    // Touch can change a native range without focusing it. Observe, never
    // manufacture focus. Home/End can pan away from the result. Explain a failed check.
    missed = slider && op === 'key' && /^(Home|End|Arrow)/.test(arg) && !target.slider;
    slider = mobile && (op === 'tap' || op === 'drag') && target.slider;
    if (op === 'tap' || op === 'key') await reviewCrop(run, view, at);
    if (op === 'tap' || op === 'drag') await pointer(call, target.path, mobile);
    if (op === 'key') await press(call, arg);
    if (op === 'type') await call('Input.insertText', { text: arg });
    if (op === 'see') {
      task.checkpoints.push(at);
      await capture(at, false);
    } else await pause(steps[i + 1]?.[0] === 'see' || op === 'drag' ? 120 : 48);
    task.completed = at;
  }
}

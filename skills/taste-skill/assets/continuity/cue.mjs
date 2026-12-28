// Couple a real change to normal scroll. The element stays in flow.
// All measurements for the same window happen before the first paint.
const windows = new WeakMap();
const unit = value => Math.max(0, Math.min(1, value));
const valid = n => Number.isFinite(n) && n >= 0 && n <= 1;
const pair = a => Array.isArray(a) && a.length === 2 && valid(a[0]) && valid(a[1]);

// Each stop aligns a fraction of the subject with a fraction of the port.
// For instance [0,1] means its top is at the bottom of the viewport.
export function position(top, height, port, from, to) {
  const start = port * from[1] - height * from[0];
  const end = port * to[1] - height * to[0];
  return start - end < 1 ? 1 : unit((start - top) / (start - end));
}

function clock(win) {
  let shared = windows.get(win);
  if (shared) return shared;
  const page = win.document;
  const rest = win.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const members = new Set();
  const events = new win.AbortController();
  const signal = events.signal;
  let frame = null;
  let printing = false;
  function paint() {
    frame = null;
    if (page.hidden && !printing) return;
    const reduce = rest.matches || printing;
    const results = Array.from(members, track => [track, track.measure(reduce)]);
    for (const [track, value] of results) {
      try { track.write(value); }
      catch (error) {
        track.destroy();
        if (typeof win.reportError === 'function') win.reportError(error);
        else win.setTimeout(() => { throw error; });
      }
    }
  }
  function queue() {
    if (frame === null && members.size) frame = win.requestAnimationFrame(paint);
  }
  // Capture also covers an explicit inner viewport. No scroll interception.
  win.addEventListener('scroll', queue, { capture: true, passive: true, signal });
  for (const type of ['resize','pageshow','load']) win.addEventListener(type, queue, { signal });
  page.addEventListener('visibilitychange', queue, { signal });
  rest.addEventListener('change', queue, { signal });
  win.addEventListener('beforeprint', () => {
    printing = true;
    if (frame !== null) win.cancelAnimationFrame(frame);
    paint();
  }, { signal });
  win.addEventListener('afterprint', () => { printing = false; queue(); }, { signal });
  const scene = new win.ResizeObserver(queue);
  scene.observe(page.documentElement);
  if (page.body) scene.observe(page.body);
  shared = {
    queue,
    add(track) { members.add(track); queue(); },
    drop(track) {
      members.delete(track);
      if (members.size) return;
      if (frame !== null) win.cancelAnimationFrame(frame);
      events.abort();
      scene.disconnect();
      windows.delete(win);
    }
  };
  windows.set(win, shared);
  return shared;
}

export function cue(element, update, options = {}) {
  const { from = [0,1], to = [.5,.55], root = null, still = 1, protect = true } = options;
  if (!element?.ownerDocument || typeof update !== 'function' ||
      !pair(from) || !pair(to) || !valid(still) || (root && (root === element || !root.contains(element)))) {
    throw TypeError('Use an element, an update callback and two pairs of fractions between zero and one.');
  }
  const win = element.ownerDocument.defaultView;
  const noop = () => {};
  if (!win?.ResizeObserver || !win.matchMedia || !win.AbortController || !win.requestAnimationFrame ||
      !win.matchMedia('print').addEventListener) {
    update(still);
    return { finish: noop, destroy: noop, refresh: noop };
  }
  const bus = clock(win);
  const local = new win.AbortController();
  const events = { signal: local.signal, capture: true, passive: true };
  const observer = new win.ResizeObserver(bus.queue);
  let last, held, dead = false;
  function measure(quiet) {
    if (quiet || !element.isConnected) return still;
    if (held !== undefined && last !== undefined) return last;
    const box = element.getBoundingClientRect();
    const origin = root ? root.getBoundingClientRect().top + root.clientTop : 0;
    const height = root ? root.clientHeight : win.innerHeight;
    if (box.height < 1 || height < 1) return still;
    return position(box.top - origin, box.height, height, from, to);
  }
  function write(value) {
    if (dead || value === last) return;
    last = value;
    update(value);
  }
  function destroy() {
    if (dead) return;
    dead = true;
    local.abort();
    observer.disconnect();
    bus.drop(track);
  }
  // A real choice wins permanently. Use a single state value for the
  // result and all later controls, even after scrolling backwards.
  function finish() {
    if (dead) return;
    try { write(still); }
    finally { destroy(); }
  }
  const track = { measure, write, destroy };
  if (protect) {
    const activate = protect === 'activate';
    const control = event => event.target.closest?.('input,button,select,textarea,summary,a,[role=slider],[data-takeover]');
    for (const type of ['input','change']) element.addEventListener(type, finish, events);
    element.addEventListener('focusin', () => {
      if (held === undefined) finish();
    }, events);
    element.addEventListener('pointerdown', event => {
      if (!control(event)) return;
      if (!activate) return finish();
      // A moving target must stay under the pointer until the browser has
      // resolved the click. Settling now can activate a different item.
      if (event.isPrimary && event.button === 0) held = event.pointerId;
    }, events);
    if (activate) {
      const release = event => {
        if (held === undefined || (event.type === 'blur' ? event.target !== win : held !== event.pointerId)) return;
        held = undefined;
        bus.queue();
      };
      for (const type of ['pointerup','pointercancel','blur']) win.addEventListener(type, release, events);
      element.addEventListener('click', event => { if (control(event)) finish(); }, events);
    }
  }
  observer.observe(element);
  if (root) observer.observe(root);
  bus.add(track);
  if (protect && element.contains(element.ownerDocument.activeElement)) finish();
  return { finish, destroy, refresh: bus.queue };
}

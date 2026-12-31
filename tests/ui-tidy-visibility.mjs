#!/usr/bin/env node
// A finished UI picture in an off-screen content-visibility section is swept only once it comes on screen (#333).
// ui.js tidy() used to call sweep() two frames after a picture was shown, even when the picture sat in a section
// the browser was skipping (content-visibility: auto) or under display: none. The first getComputedStyle() in such
// a section forces Chrome to work out that section's style and layout there and then (tens of ms on a phone; several
// frames in a row while a page loads). tidy() now waits for one shared IntersectionObserver when
// checkVisibility({ contentVisibilityAuto: true }) says the root is not being drawn, and untidy() cancels either
// scheduled frame and drops a queued observer entry.
//   node tests/ui-tidy-visibility.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const assets = fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url));
const uiPath = path.join(assets, 'ui', 'ui.js');

// --- minimal element mock: children, attributes, dataset, querySelectorAll, isConnected and checkVisibility
function el(tag, { cs = {}, text = '', children = [] } = {}) {
  const node = {
    tagName: tag.toUpperCase(), attrs: {}, inert: false, children: [], parentElement: null,
    _text: text, _cs: { display: 'inline', visibility: 'visible', opacity: '1', ...cs },
    _connected: true, _seen: [],
    get isConnected() { return node._connected; },
    get dataset() {
      return new Proxy({}, {
        get: (_, k) => node.attrs['data-' + String(k).replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())],
        set: (_, k, v) => { node.attrs['data-' + String(k).replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())] = String(v); return true; },
        deleteProperty: (_, k) => { delete node.attrs['data-' + String(k).replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())]; return true; },
        has: (_, k) => ('data-' + String(k).replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())) in node.attrs,
      });
    },
    get textContent() { return node._text + node.children.map((c) => c.textContent).join(''); },
    getAttribute: (k) => (k in node.attrs ? node.attrs[k] : null),
    setAttribute: (k, v) => { node.attrs[k] = String(v); },
    removeAttribute: (k) => { delete node.attrs[k]; },
    hasAttribute: (k) => k in node.attrs,
    querySelectorAll(sel) {
      assert.equal(sel, '[data-ui-ah]', 'untidy only asks for the sweep marker');
      const out = [];
      const visit = (n) => { for (const c of n.children) { if ('data-ui-ah' in c.attrs) out.push(c); visit(c); } };
      visit(node);
      return out;
    },
  };
  node.children = children;
  for (const c of children) c.parentElement = node;
  return node;
}
globalThis.getComputedStyle = (n) => n._cs;

// --- deterministic animation frames
let rafId = 0;
const rafs = new Map();
globalThis.requestAnimationFrame = (cb) => { const id = ++rafId; rafs.set(id, cb); return id; };
globalThis.cancelAnimationFrame = (id) => { rafs.delete(id); };
function frame() { const q = [...rafs.entries()]; rafs.clear(); for (const [, cb] of q) cb(16); }
const frames = (n) => { for (let i = 0; i < n; i++) frame(); };

// --- one shared observer, as ui.js creates it
const observers = [];
class FakeIO {
  constructor(cb) { this.cb = cb; this.targets = new Set(); this.unobserved = []; observers.push(this); }
  observe(t) { this.targets.add(t); }
  unobserve(t) { this.targets.delete(t); this.unobserved.push(t); }
  disconnect() { this.targets.clear(); }
  fire(entries) { this.cb(entries, this); }
}
globalThis.IntersectionObserver = FakeIO;

const { tidy, untidy } = await import(pathToFileURL(uiPath).href);
// ui.js already builds groundIO for the grounds; tidy adds its own single shared observer at module load (the
// loop observer is built per loop), so the observer count stays fixed instead of growing with every picture.
assert.equal(observers.length, 2, 'ui.js creates one shared IntersectionObserver for tidy, not one per picture');
const io = observers[0];

function picture(checkVisibility) {
  const hidden = el('span', { cs: { opacity: '0' }, text: 'Old label' });
  const root = el('div', { children: [hidden] });
  if (checkVisibility) root.checkVisibility = (opts) => { root._seen.push(opts); return checkVisibility(root); };
  return { root, hidden };
}

// 1. A root the browser is drawing: swept after two frames, checkVisibility asked with contentVisibilityAuto
{
  const { root, hidden } = picture(() => true);
  tidy(root);
  frame();
  assert.equal(hidden.hasAttribute('aria-hidden'), false, 'not swept after one frame');
  frame();
  assert.equal(hidden.getAttribute('aria-hidden'), 'true', 'swept after two frames');
  assert.deepEqual(root._seen, [{ contentVisibilityAuto: true }], 'checkVisibility is asked about skipped sections');
  assert.equal(io.targets.size, 0, 'a drawn root is not observed');
  untidy(root);
  assert.equal(hidden.hasAttribute('aria-hidden'), false, 'untidy releases the swept text');
}

// 2. A root in a skipped section (or under display: none): not swept until it intersects, then swept two frames later
{
  let shown = false;
  const { root, hidden } = picture(() => shown);
  tidy(root);
  frames(2);
  assert.equal(hidden.hasAttribute('aria-hidden'), false, 'a skipped section is not forced to lay out');
  assert.equal(root._seen.length, 1, 'checkVisibility was asked once');
  assert.equal(io.targets.has(root), true, 'the skipped root waits on the observer');

  io.fire([{ target: root, isIntersecting: false }]);
  assert.equal(io.targets.has(root), true, 'still off screen: still waiting');
  frame(); frame();
  assert.equal(hidden.hasAttribute('aria-hidden'), false, 'still not swept while off screen');

  shown = true;   // the browser now draws the section
  io.fire([{ target: root, isIntersecting: true, intersectionRatio: 0.5, boundingClientRect: { width: 700, height: 640 } }]);
  assert.equal(io.targets.has(root), false, 'coming on screen drops the observation');
  frame();
  assert.equal(hidden.hasAttribute('aria-hidden'), false, 'the sweep keeps its two-frame delay');
  frame();
  assert.equal(hidden.getAttribute('aria-hidden'), 'true', 'swept once on screen');

  untidy(root);
  assert.equal(hidden.hasAttribute('aria-hidden'), false);
}

// 2b. A root under display: none: Chrome reports its zero-size origin rect as intersecting (ratio 0). It must keep
//     waiting without re-running tidy (which would loop every two frames), then sweep once it has a box shown.
{
  let shown = false;
  const { root, hidden } = picture(() => shown);
  tidy(root);
  frames(2);
  assert.equal(io.targets.has(root), true, 'a display:none root waits on the observer');
  assert.equal(root._seen.length, 1, 'checkVisibility asked once so far');
  for (let i = 0; i < 5; i++) {
    io.fire([{ target: root, isIntersecting: true, intersectionRatio: 0, boundingClientRect: { width: 0, height: 0 } }]);
    frames(2);
  }
  assert.equal(hidden.hasAttribute('aria-hidden'), false, 'a zero-size hidden root is not swept');
  assert.equal(root._seen.length, 1, 'a zero-size intersecting entry does not restart tidy');
  assert.equal(io.targets.has(root), true, 'the root stays observed, not re-observed in a loop');

  shown = true;   // display is switched on; the observer now reports a real box
  io.fire([{ target: root, isIntersecting: true, intersectionRatio: 0.5, boundingClientRect: { width: 320, height: 200 } }]);
  assert.equal(io.targets.has(root), false, 'the shown root is unobserved');
  frames(2);
  assert.equal(hidden.getAttribute('aria-hidden'), 'true', 'swept after it is shown');
}

// 3. A scheduled sweep is cancelled on either frame (after a restart begins while the picture is fading out)
{
  const a = picture(() => true);
  tidy(a.root);
  frame();                       // first frame ran; the second is queued
  untidy(a.root);
  frames(2);
  assert.equal(a.hidden.hasAttribute('aria-hidden'), false, 'untidy cancels the queued second frame');

  const b = picture(() => true);
  tidy(b.root);
  untidy(b.root);
  frames(2);
  assert.equal(b.hidden.hasAttribute('aria-hidden'), false, 'untidy cancels the queued first frame');
}

// 4. A root untidy() let go is not swept when an observer entry queued before untidy() arrives
{
  const { root, hidden } = picture(() => false);
  tidy(root);
  frames(2);
  assert.equal(io.targets.has(root), true);
  untidy(root);
  assert.equal(io.targets.has(root), false, 'untidy unobserves a waiting root');
  io.fire([{ target: root, isIntersecting: true, intersectionRatio: 1, boundingClientRect: { width: 700, height: 640 } }]);   // stale entry, delivered after untidy()
  frames(3);
  assert.equal(hidden.hasAttribute('aria-hidden'), false, 'a stale entry does not sweep a released root');
  assert.equal(io.targets.has(root), false, 'a stale entry does not re-observe the root');
}

// 5. A waiting root removed from the page is dropped from the observer instead of staying observed forever
{
  const { root } = picture(() => false);
  tidy(root);
  frames(2);
  assert.equal(io.targets.has(root), true);
  root._connected = false;
  io.fire([{ target: root, isIntersecting: false }]);
  assert.equal(io.targets.has(root), false, 'a disconnected root is unobserved');
  root._connected = true;
  io.fire([{ target: root, isIntersecting: true, intersectionRatio: 1, boundingClientRect: { width: 300, height: 300 } }]);
  frames(2);
  assert.equal(io.targets.has(root), false, 'a dropped root is not swept or re-observed');
}

// 6. Roots without checkVisibility (Chrome before 105): swept after two frames as before, never observed
{
  const { root, hidden } = picture(null);
  tidy(root);
  frames(2);
  assert.equal(hidden.getAttribute('aria-hidden'), 'true', 'no checkVisibility: the sweep runs as before');
  assert.equal(io.targets.size, 0, 'no observer is involved');
}

// 7. A root disconnected before the second frame is not swept and not observed
{
  const { root, hidden } = picture(() => false);
  root._connected = false;
  tidy(root);
  frames(2);
  assert.equal(hidden.hasAttribute('aria-hidden'), false);
  assert.equal(io.targets.size, 0);
}

// 8. Without IntersectionObserver the sweep runs after two frames even when checkVisibility says skipped
{
  const saved = globalThis.IntersectionObserver;
  delete globalThis.IntersectionObserver;
  try {
    const fresh = await import(pathToFileURL(uiPath).href + '?no-intersection-observer');
    const hidden = el('span', { cs: { opacity: '0' }, text: 'Old label' });
    const root = el('div', { children: [hidden] });
    root.checkVisibility = () => false;
    fresh.tidy(root);
    frames(2);
    assert.equal(hidden.getAttribute('aria-hidden'), 'true', 'no IntersectionObserver: unchanged two-frame sweep');
  } finally {
    globalThis.IntersectionObserver = saved;
  }
}

console.log('ui tidy waits for skipped content-visibility sections to come on screen');

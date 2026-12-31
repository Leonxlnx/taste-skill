#!/usr/bin/env node
// A pause disc must not be appended inside a role="img" picture (#250 item 2): ui.pausable() puts the button in
// the box it is given, and a box that is itself the picture (or sits inside one) leaves the button inside the
// image, which fails axe nested-interactive and never reaches a screen reader. pauseHost() climbs out of every
// role="img" ancestor and placePause() keeps the disc 12px from the picture's own corner inside the parent.
//   node tests/ui-pausable-role-img.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const assets = fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url));
const uiPath = path.join(assets, 'ui', 'ui.js');
const uiSrc = (await import('node:fs')).readFileSync(uiPath, 'utf8');

// --- minimal DOM mock: enough for document.createElement('button'), matches/closest, append/remove and rects
function E(tag, { classes = [], attrs = {}, rect = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }, children = [] } = {}) {
  const el = {
    tagName: tag.toUpperCase(), attrs: { ...attrs }, style: {}, children: [], parentElement: null,
    _cls: new Set(classes), _listeners: {}, _rect: rect, innerHTML: '', title: '', type: '',
    get className() { return [...el._cls].join(' '); },
    set className(v) { el._cls = new Set(String(v).split(/\s+/).filter(Boolean)); },
    classList: {
      add(c) { el._cls.add(c); }, remove(c) { el._cls.delete(c); },
      contains(c) { return el._cls.has(c); },
      toggle(c, on) { if (on) el._cls.add(c); else el._cls.delete(c); },
    },
    matches(sel) {
      return sel.split(',').some((s) => {
        s = s.trim();
        if (s.startsWith('.')) return el._cls.has(s.slice(1));
        const m = s.match(/^\[([a-z-]+)(?:="([^"]*)")?\]$/);
        if (m) return m[2] === undefined ? m[1] in el.attrs : el.attrs[m[1]] === m[2];
        return s.toLowerCase() === el.tagName.toLowerCase();
      });
    },
    closest(sel) { for (let n = el; n; n = n.parentElement) if (n.matches && n.matches(sel)) return n; return null; },
    contains(node) { for (let n = node; n; n = n.parentElement) if (n === el) return true; return false; },
    querySelector(sel) {
      if (sel === ':scope > .loop-pause') return el.children.find((c) => c._cls.has('loop-pause')) || null;
      return null;
    },
    append(...nodes) { for (const n of nodes) { n.parentElement = el; el.children.push(n); } },
    remove() { if (el.parentElement) el.parentElement.children = el.parentElement.children.filter((c) => c !== el); el.parentElement = null; },
    setAttribute(k, v) { el.attrs[k] = String(v); },
    getAttribute(k) { return k in el.attrs ? el.attrs[k] : null; },
    hasAttribute(k) { return k in el.attrs; },
    removeAttribute(k) { delete el.attrs[k]; },
    addEventListener(type, fn) { (el._listeners[type] ||= []).push(fn); },
    click() { for (const fn of el._listeners.click || []) fn({ stopPropagation() {}, preventDefault() {} }); },
    getBoundingClientRect() { return el._rect; },
  };
  for (const c of children) { c.parentElement = el; el.children.push(c); }
  return el;
}
const created = [];
globalThis.document = { createElement(tag) { const n = E(tag); created.push(n); return n; } };
globalThis.getComputedStyle = (n) => ({ position: n.style.position || 'static' });
const observers = [];
globalThis.ResizeObserver = class { constructor(cb) { this.cb = cb; this.targets = new Set(); this.gone = false; observers.push(this); } observe(t) { this.targets.add(t); } disconnect() { this.gone = true; this.targets.clear(); } };

const { pausable, pauseHost, pauseOffset } = await import(pathToFileURL(uiPath).href);
const rect = (left, top, right, bottom) => ({ left, top, right, bottom, width: right - left, height: bottom - top });

// 1. pauseOffset measures the picture from the box's bottom-right corner
assert.deepEqual(pauseOffset(rect(0, 0, 200, 200), rect(0, 0, 200, 200)), { right: 0, bottom: 0 }, 'a picture filling its box adds no offset');
assert.deepEqual(pauseOffset(rect(0, 0, 400, 300), rect(50, 40, 250, 220)), { right: 150, bottom: 80 }, 'a smaller picture inside a larger parent is measured from its own corner');
assert.equal(pauseOffset(rect(0, 0, 0, 0), rect(0, 0, 100, 100)), null, 'an unlaid-out box gives no offset');

// 2. a role="img" panel climbs to its parent, anchored on the picture corner, and toggles the control
const ctl = () => ({ pauses: 0, resumes: 0, pause() { this.pauses++; }, resume() { this.resumes++; } });
{
  created.length = 0; observers.length = 0;
  const host = E('div', { attrs: { id: 'host' }, rect: rect(0, 0, 400, 300) });
  const pic = E('div', { classes: ['panel'], attrs: { role: 'img', 'aria-label': 'A chart' }, rect: rect(50, 40, 250, 220) });
  host.append(pic);
  const a = ctl();
  const off = pausable(pic, a);
  const btn = created[0];
  assert.equal(btn.parentElement, host, 'the pause button is appended to the picture parent, not inside role=img');
  assert.equal(btn.closest('[role="img"]'), null, 'the button is not inside the picture');
  assert.equal(pic.children.some((c) => c === btn), false, 'the role=img panel receives no button child');
  assert.equal(host.style.position, 'relative', 'the parent is made the positioning box when static');
  assert.equal(btn.style.right, '162px', 'disc sits 12px inside the picture right edge, not the parent corner');
  assert.equal(btn.style.bottom, '92px', 'disc sits 12px inside the picture bottom edge, not the parent corner');
  assert.equal(btn.getAttribute('aria-label'), 'Pause animation');
  assert.equal(btn.title, 'Pause animation');
  btn.click();
  assert.equal(a.pauses, 1, 'click pauses the control');
  assert.equal(btn.getAttribute('aria-label'), 'Play animation');
  assert.equal(btn.classList.contains('is-paused'), true);
  btn.click();
  assert.equal(a.resumes, 1, 'second click resumes the control');
  assert.equal(btn.getAttribute('aria-label'), 'Pause animation');

  // a resize of the parent re-anchors the disc to the picture corner
  assert.equal(observers.length, 1, 'a climbed-out disc observes its parent and picture');
  assert.equal(observers[0].targets.has(host) && observers[0].targets.has(pic), true);
  host._rect = rect(0, 0, 500, 300);
  observers[0].cb();
  assert.equal(btn.style.right, '262px', 'a wider parent keeps the disc on the picture corner');
  assert.equal(btn.style.bottom, '92px');

  off();
  assert.equal(host.children.includes(btn), false, 'removing the last control removes the button');
  assert.equal(observers[0].gone, true, 'the resize observer is disconnected');
}

// 3. an ordinary panel (no role="img") keeps the button inside it, at its CSS corner (no inline offsets)
{
  created.length = 0; observers.length = 0;
  const host = E('div', { rect: rect(0, 0, 600, 500) });
  const panel = E('div', { classes: ['panel'], rect: rect(20, 20, 300, 300) });
  host.append(panel);
  const a = ctl();
  const off = pausable(panel, a);
  const btn = created[0];
  assert.equal(btn.parentElement, panel, 'a normal panel keeps the button inside itself');
  assert.equal(btn.style.right, '', 'no inline right offset when the panel is the box');
  assert.equal(btn.style.bottom, '', 'no inline bottom offset when the panel is the box');
  assert.equal(observers.length, 0, 'no extra resize observer for a normal panel');
  off();
  assert.equal(panel.children.length, 0);
}

// 4. a media frame inside a role="img" ancestor and nested role="img" ancestors climb all the way out
{
  created.length = 0;
  const outer = E('div', { rect: rect(0, 0, 600, 500) });
  const fig = E('figure', { attrs: { role: 'img', 'aria-label': 'A picture' }, rect: rect(40, 30, 440, 330) });
  const media = E('div', { attrs: { 'data-media-frame': '' }, rect: rect(40, 30, 440, 330) });
  outer.append(fig); fig.append(media);
  assert.equal(pauseHost(media), outer, 'a media frame inside a role=img figure climbs to the figure parent');
  const off = pausable(media, ctl());
  const btn = created[0];
  assert.equal(btn.parentElement, outer, 'the button leaves a picture that wraps the media frame');
  assert.equal(btn.closest('[role="img"]'), null);
  assert.equal(btn.style.right, '172px', 'anchored to the figure corner: 600 - 440 + 12');
  assert.equal(btn.style.bottom, '182px', 'anchored to the figure corner: 500 - 330 + 12');
  off();

  const wrap = E('div', {});
  const p1 = E('div', { attrs: { role: 'img' } });
  const p2 = E('div', { attrs: { role: 'img' } });
  wrap.append(p1); p1.append(p2);
  assert.equal(pauseHost(p2), wrap, 'nested role=img ancestors are climbed out of');
}

// 5. two controls sharing one picture share one button; it stays until the last control leaves
{
  created.length = 0; observers.length = 0;
  const host = E('div', { rect: rect(0, 0, 400, 300) });
  const pic = E('div', { classes: ['panel'], attrs: { role: 'img' }, rect: rect(50, 40, 250, 220) });
  host.append(pic);
  const a = ctl(), b = ctl();
  const offA = pausable(pic, a);
  const offB = pausable(pic, b);
  assert.equal(created.length, 1, 'one shared pause button for the place');
  created[0].click();
  assert.equal(a.pauses, 1, 'first control paused');
  assert.equal(b.pauses, 1, 'second control paused');
  offA();
  assert.equal(host.children.includes(created[0]), true, 'button stays while a control remains');
  assert.equal(observers[0].gone, false);
  offB();
  assert.equal(host.children.includes(created[0]), false);
  assert.equal(observers[0].gone, true);
}

// 5b. two independent role=img pictures under one parent keep their own disc, position and toggle
{
  created.length = 0; observers.length = 0;
  const host = E('div', { rect: rect(0, 0, 600, 400) });
  const picA = E('div', { classes: ['panel'], attrs: { role: 'img', 'aria-label': 'First' }, rect: rect(20, 20, 220, 200) });
  const picB = E('div', { classes: ['panel'], attrs: { role: 'img', 'aria-label': 'Second' }, rect: rect(320, 120, 520, 320) });
  host.append(picA, picB);
  const a = ctl(), b = ctl();
  const offA = pausable(picA, a);
  const offB = pausable(picB, b);
  assert.equal(created.length, 2, 'each picture gets its own pause button');
  const [btnA, btnB] = created;
  assert.notEqual(btnA, btnB);
  assert.equal(btnA.parentElement, host, 'first disc mounts in the shared parent, outside role=img');
  assert.equal(btnB.parentElement, host, 'second disc mounts in the shared parent, outside role=img');
  assert.equal(btnA.style.right, '392px', 'first disc anchors to the first picture corner');
  assert.equal(btnA.style.bottom, '212px');
  assert.equal(btnB.style.right, '92px', 'second disc anchors to the second picture corner');
  assert.equal(btnB.style.bottom, '92px');
  btnA.click();
  assert.equal(a.pauses, 1, 'first disc pauses the first control');
  assert.equal(a.resumes, 0);
  assert.equal(b.pauses, 0, 'first disc leaves the second control playing');
  assert.equal(btnB.getAttribute('aria-label'), 'Pause animation', 'second disc stays independent');
  btnB.click();
  assert.equal(b.pauses, 1, 'second disc pauses the second control');
  assert.equal(a.pauses, 1, 'first control is not paused twice');
  offA();
  assert.equal(host.children.includes(btnA), false, 'first disc leaves with its control');
  assert.equal(host.children.includes(btnB), true, 'second disc stays');
  assert.equal(observers[0].gone, true, 'first observer is disconnected');
  assert.equal(observers[1].gone, false, 'second observer is untouched');
  offB();
  assert.equal(host.children.filter((c) => c._cls.has('loop-pause')).length, 0, 'both discs are gone with their controls');
}

// 6. source keeps the helper wired in
assert.match(uiSrc, /const source = box, host = pauseHost\(box\);/, 'pausable resolves its host through pauseHost');
assert.match(uiSrc, /let p = boxes\.get\(source\);/, 'entries are keyed by the controlled box');
assert.match(uiSrc, /placePause\(btn, host, source\);/, 'new disc is placed against the picture corner');
assert.doesNotMatch(uiSrc, /boxes\.get\(key\)/, 'no entry is keyed by the climbed-to host');
assert.match(uiSrc, /btn\.style\.right = `\$\{o\.right \+ 12\}px`/, 'the disc keeps its 12px inset from the picture');

console.log('ui pausable disc stays out of role=img pictures and on the picture corner');

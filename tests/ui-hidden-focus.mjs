#!/usr/bin/env node
// A hidden control in a UI fragment must not stay in the keyboard tab order (#334).
// ui.js sweep() hides text that sits at opacity 0 from assistive technology (aria-hidden); a button or
// link that is only faded out is still focusable, so it must be made inert too and released again when
// the fragment moves. integrations/fragment.css also hides its Connect button with visibility so the
// fade-out never leaves a tab stop behind while the loop runs.
//   node tests/ui-hidden-focus.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const assets = fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url));
const uiPath = path.join(assets, 'ui', 'ui.js');
const uiSrc = fs.readFileSync(uiPath, 'utf8');
const { sweep, untidy } = await import(pathToFileURL(uiPath).href);

const FOCUSABLE = 'a[href], area[href], button, input, select, textarea, iframe, summary, audio[controls], video[controls], [tabindex], [contenteditable]';
function matchesOne(el, sel) {
  const m = sel.trim().match(/^([a-z]+)?(?:\[([a-z-]+)\])?$/i);
  if (!m) return false;
  const [, tag, attr] = m;
  if (tag && el.tagName.toLowerCase() !== tag.toLowerCase()) return false;
  if (attr && !(attr in el.attrs)) return false;
  return true;
}
function dataName(k) { return 'data-' + k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()); }
function el(tag, { attrs = {}, cs = {}, text = '', children = [] } = {}) {
  const node = {
    tagName: tag.toUpperCase(), attrs: { ...attrs }, inert: false, children: [],
    _text: text, _cs: { display: 'inline', visibility: 'visible', opacity: '1', ...cs },
    get dataset() {
      return new Proxy({}, {
        get: (_, k) => node.attrs[dataName(k)],
        set: (_, k, v) => { node.attrs[dataName(k)] = String(v); return true; },
        deleteProperty: (_, k) => { delete node.attrs[dataName(k)]; return true; },
        has: (_, k) => dataName(k) in node.attrs,
      });
    },
    get textContent() { return node._text + node.children.map((c) => c.textContent).join(''); },
    getAttribute: (k) => (k in node.attrs ? node.attrs[k] : null),
    setAttribute: (k, v) => { node.attrs[k] = String(v); },
    removeAttribute: (k) => { delete node.attrs[k]; },
    hasAttribute: (k) => k in node.attrs,
    matches: (sel) => sel.split(',').some((s) => matchesOne(node, s)),
    querySelector(sel) { for (const c of node.children) { if (c.matches(sel)) return c; const f = c.querySelector(sel); if (f) return f; } return null; },
    querySelectorAll(sel) { const out = []; for (const c of node.children) { if (c.matches(sel)) out.push(c); out.push(...c.querySelectorAll(sel)); } return out; },
  };
  node.children = children;
  return node;
}
globalThis.getComputedStyle = (n) => n._cs;

// 1. A button faded to opacity 0: aria-hidden + inert, and the user can no longer focus it.
const hiddenButton = el('button', { cs: { opacity: '0' }, text: 'Connect' });
// 2. A hidden wrapper whose descendant link is focusable: the wrapper goes inert (and aria-hidden).
const hiddenLink = el('a', { attrs: { href: '#x' }, text: 'Read more' });
const hiddenWrap = el('span', { cs: { opacity: '0' }, children: [hiddenLink] });
// 3. Hidden text with no control: aria-hidden only, no inert needed.
const hiddenText = el('span', { cs: { opacity: '0' }, text: 'Connected' });
// 4. A visible control stays untouched.
const shown = el('button', { text: 'Connect' });
// 4b. A hidden icon-only link (no text at all) still has to leave the tab order.
const iconLink = el('a', { attrs: { href: '#icon', 'aria-label': 'Open' }, cs: { opacity: '0' }, children: [] });
// 5. An author-inert control inside hidden text keeps its own inert and is restored to it.
const authorInert = el('button', { text: 'Busy', attrs: { inert: '' } });
authorInert.inert = true;
const root = el('div', { children: [hiddenButton, hiddenWrap, hiddenText, shown, iconLink, authorInert] });

sweep(root);
assert.equal(hiddenButton.getAttribute('aria-hidden'), 'true', 'hidden button is aria-hidden');
assert.equal(hiddenButton.inert, true, 'hidden button is inert, off the tab order');
assert.equal(hiddenWrap.getAttribute('aria-hidden'), 'true', 'hidden wrapper is aria-hidden');
assert.equal(hiddenWrap.inert, true, 'hidden wrapper holding a link is inert');
assert.equal(hiddenText.getAttribute('aria-hidden'), 'true', 'hidden text is aria-hidden');
assert.equal(hiddenText.inert, false, 'hidden text without controls is not inert');
assert.equal(shown.inert, false, 'a visible button stays focusable');
assert.equal(shown.hasAttribute('aria-hidden'), false, 'a visible button stays in the tree');
assert.equal(iconLink.getAttribute('aria-hidden'), 'true', 'a hidden icon-only link is aria-hidden');
assert.equal(iconLink.inert, true, 'a hidden icon-only link is inert too');
assert.equal(authorInert.inert, true, 'an author-inert control stays inert');
assert.equal(authorInert.dataset.uiInert, undefined, 'sweep does not claim an author-inert control');

// sweeping twice is idempotent (the settle pass runs after the first rAF pass)
sweep(root);
assert.equal(hiddenButton.dataset.uiInert, '', 'second sweep keeps one marker');
assert.equal(iconLink.dataset.uiInert, '', 'second sweep keeps one marker on the icon link');
assert.equal(authorInert.dataset.uiInert, undefined, 'second sweep still leaves author inert alone');

// untidy() releases what sweep added, including inert, and leaves author state intact
untidy(root);
for (const n of [hiddenButton, hiddenWrap, hiddenText, iconLink]) {
  assert.equal(n.hasAttribute('aria-hidden'), false, 'untidy removes aria-hidden');
  assert.equal(n.dataset.uiAh, undefined, 'untidy removes the aria-hidden marker');
  assert.equal(n.inert, false, 'untidy releases inert');
  assert.equal(n.dataset.uiInert, undefined, 'untidy removes the inert marker');
}
assert.equal(authorInert.inert, true, 'untidy leaves author-inert controls inert');

// 6. The kits integration card hides its Connect button with visibility too, so a running loop
//    (between tidy passes) never leaves an invisible button in the tab order.
const css = fs.readFileSync(path.join(assets, 'ui', 'integrations', 'fragment.css'), 'utf8');
const rule = css.match(/\.ui-app\.is-on \.ui-app__connect\s*\{([^}]*)\}/);
assert.ok(rule, 'integrations CSS hides .ui-app__connect when the app is connected');
assert.match(rule[1], /visibility:\s*hidden/, 'the hidden Connect button is visibility:hidden');
assert.match(rule[1], /transition:[^;]*visibility 0s linear 200ms/, 'visibility waits for the 200ms fade before hiding');

// 7. The settle pass in tidy() re-sweeps once a state transition has finished.
assert.match(uiSrc, /const SETTLE = 450;/, 'tidy has a settle delay for fades');
assert.match(uiSrc, /state\.timer = setTimeout\(\(\) => \{[\s\S]*?if \(root\.isConnected\) sweep\(root\);[\s\S]*?\}, SETTLE\);/, 'tidy sweeps again after SETTLE');
assert.match(uiSrc, /if \(state\) \{ if \(state\.raf\) cancelAnimationFrame\(state\.raf\); if \(state\.timer\) clearTimeout\(state\.timer\); tidying\.delete\(root\); \}/, 'untidy cancels a pending settle sweep');

console.log('hidden UI controls are inert out of the tab order and restored when the fragment moves');

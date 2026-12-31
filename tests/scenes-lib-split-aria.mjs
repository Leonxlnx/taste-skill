#!/usr/bin/env node
// scenes/lib.js split() is the shared helper the non-GSAP scenes use (dot-becomes-the-full-stop, letter-physics).
// It used to put aria-label on whatever element it split and aria-hide every word/letter, so a <p> or <span>
// host lost its label (ARIA prohibits a name on paragraph/generic) and hid the only readable copy — the same
// axe aria-prohibited-attr seen in #342. Now only hosts whose role allows an author name keep aria-label and
// hidden pieces; any other host stays readable text. unsplit() restores the plain text from the split content,
// not from aria-label, so a host's own label or its absence cannot corrupt the restored copy.
//   node tests/scenes-lib-split-aria.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const libPath = path.join(fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url)), 'scenes', 'lib.js');

// --- minimal DOM mock for split()/unsplit(): child nodes, textContent, attributes, dataset, class lookup
function E(tag, text = '') {
  const el = {
    tagName: tag.toUpperCase(), attrs: {}, childNodes: [], parentElement: null,
    get children() { return el.childNodes.filter((c) => typeof c !== 'string'); },
    get textContent() { return el.childNodes.map((c) => (typeof c === 'string' ? c : c.textContent)).join(''); },
    set textContent(v) { el.childNodes = [String(v)]; },
    getAttribute(k) { return k in el.attrs ? el.attrs[k] : null; },
    setAttribute(k, v) { el.attrs[k] = String(v); },
    removeAttribute(k) { delete el.attrs[k]; },
    hasAttribute(k) { return k in el.attrs; },
    appendChild(n) { if (n && n.__frag) { el.childNodes.push(...n.childNodes); } else el.childNodes.push(n); return n; },
    replaceChildren(...nodes) { el.childNodes = []; for (const n of nodes) el.appendChild(n); },
    querySelectorAll(sel) {
      const cls = sel.slice(1), out = [];
      const walk = (n) => { for (const c of n.children) { if ((c.attrs.class || '').split(/\s+/).includes(cls)) out.push(c); walk(c); } };
      walk(el); return out;
    },
    set className(v) { el.attrs.class = String(v); },
    get className() { return el.attrs.class || ''; },
  };
  el.dataset = new Proxy({}, {
    get: (_, k) => el.attrs['data-' + String(k).replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())],
    set: (_, k, v) => { el.attrs['data-' + String(k).replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())] = String(v); return true; },
    deleteProperty: (_, k) => { delete el.attrs['data-' + String(k).replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())]; return true; },
  });
  if (text) el.textContent = text;
  return el;
}
globalThis.window = globalThis;
globalThis.document = {
  createElement: (tag) => E(tag),
  createTextNode: (t) => String(t),
  createDocumentFragment: () => ({ __frag: true, childNodes: [], appendChild(n) { this.childNodes.push(typeof n === 'string' ? n : n); return n; } }),
};
const { split, unsplit, canName } = await import(pathToFileURL(libPath).href);

// 1. canName agrees with the role rules
assert.equal(canName(E('span')), false, 'span is generic');
assert.equal(canName(E('p')), false, 'p is paragraph');
assert.equal(canName(E('h2')), true, 'heading is namable');
assert.equal(canName(Object.assign(E('div'), { attrs: { role: 'img' } })), true, 'role=img is namable');
assert.equal(canName(Object.assign(E('div'), { attrs: { role: 'paragraph' } })), false, 'role=paragraph is not namable');
assert.equal(canName(Object.assign(E('div'), { attrs: { role: 'paragraph button' } })), false, 'role fallback list: first recognised token is paragraph');
assert.equal(canName(Object.assign(E('div'), { attrs: { role: 'unknown button' } })), true, 'role fallback list: an unknown token is skipped to the next recognised role (button)');
assert.equal(canName(Object.assign(E('span'), { attrs: { role: 'unknown' } })), false, 'no recognised role token falls back to the tag (span)');
// contextual header/footer roles: a bare header/footer is banner/contentinfo, but inside these ancestors it is generic
{
  const article = E('article', '');
  const header = E('header', 'Line one'); header.parentElement = article;
  const footer = E('footer', 'Line two'); const section = E('section', ''); footer.parentElement = section; section.parentElement = E('main', '');
  assert.equal(canName(E('header', 'x')), true, 'a top-level header is banner and may be named');
  assert.equal(canName(E('footer', 'x')), true, 'a top-level footer is contentinfo and may be named');
  assert.equal(canName(header), false, 'a header inside article is generic and may not be named');
  assert.equal(canName(footer), false, 'a footer inside a section/main is generic and may not be named');
  const words = split(header);
  assert.equal(header.getAttribute('aria-label'), null, 'nested header gets no aria-label');
  assert.equal(words.every((w) => !w.hasAttribute('aria-hidden')), true, 'nested header words stay readable');
  unsplit(header);
}
// anchors: only a link with href has the link role
{
  assert.equal(canName(E('a', 'x')), false, 'an <a> without href is generic');
  const a = E('a', 'Two words'); a.attrs.href = '#x';
  assert.equal(canName(a), true, 'an <a href> is a link and may be named');
  split(a);
  assert.equal(a.getAttribute('aria-label'), 'Two words', 'link gets the accessible name');
  assert.equal(a.children.every((w) => w.getAttribute('aria-hidden') === 'true'), true, 'link words are hidden');
  unsplit(a);
}

// 2. generic hosts: no aria-label, words stay readable, still split into .w spans
for (const [name, el] of [['span', E('span', 'Poured  glaze, left to run')], ['p', E('p', 'Fired once, kept for life.')]]) {
  const words = split(el);
  assert.equal(words.length, name === 'span' ? 5 : 5, name + ': words split');
  assert.equal(el.getAttribute('aria-label'), null, name + ': no aria-label');
  assert.equal(el.dataset.split, 'words');
  assert.equal(words.every((w) => !w.hasAttribute('aria-hidden')), true, name + ': words are not aria-hidden');
  assert.equal(el.textContent, name === 'span' ? 'Poured glaze, left to run' : 'Fired once, kept for life.', name + ': text is readable with spaces');
  assert.equal(words.map((w) => w.textContent).join(' '), el.textContent, name + ': spans keep the words in order');
  unsplit(el);
  assert.equal(el.textContent, name === 'span' ? 'Poured glaze, left to run' : 'Fired once, kept for life.', name + ': unsplit restores plain text');
  assert.equal(el.dataset.split, undefined, name + ': unsplit clears data-split');
  assert.equal(el.getAttribute('aria-label'), null, name + ': unsplit leaves no label');
}

// 3. chars mode on a generic span: letters stay readable, no aria-label
{
  const el = E('span', 'Nine huts');
  const chars = split(el, { chars: true });
  assert.equal(chars.length, 8, 'eight letters');
  assert.equal(el.getAttribute('aria-label'), null, 'chars: no aria-label on span');
  assert.equal(chars.every((c) => !c.hasAttribute('aria-hidden')), true, 'chars: letters stay readable');
  assert.equal(el.textContent, 'Nine huts', 'chars: text reads in order');
  unsplit(el);
  assert.equal(el.textContent, 'Nine huts');
}

// 4. a heading still keeps aria-label and its pieces are aria-hidden
{
  const h2 = E('h2', 'It starts  as a lump');
  const words = split(h2);
  assert.equal(h2.getAttribute('aria-label'), 'It starts as a lump', 'heading gets the normalised text');
  assert.equal(words.length, 5);
  assert.equal(words.every((w) => w.getAttribute('aria-hidden') === 'true'), true, 'heading words are aria-hidden');
  unsplit(h2);
  assert.equal(h2.textContent, 'It starts as a lump', 'heading text is restored');
  assert.equal(h2.getAttribute('aria-label'), null, 'heading label removed on unsplit');
}

// 5. unsplit restores the text, even when a generic host already carried an unrelated aria-label
{
  const el = E('span', 'Two words');
  el.setAttribute('aria-label', 'A different name');
  split(el);
  assert.equal(el.getAttribute('aria-label'), 'A different name', 'split leaves a pre-existing label on a generic host alone');
  unsplit(el);
  assert.equal(el.textContent, 'Two words', 'unsplit restores the real text, not the label');
  assert.equal(el.getAttribute('aria-label'), null, 'unsplit removes the label');
}

// 6. role=img host may be named and hides its split words; repeat split returns the same spans
{
  const el = Object.assign(E('div', 'A desk globe'), { attrs: { role: 'img' } });
  const a = split(el);
  assert.equal(el.getAttribute('aria-label'), 'A desk globe');
  assert.equal(a.every((w) => w.getAttribute('aria-hidden') === 'true'), true);
  const b = split(el);
  assert.deepEqual(b, a, 'second call returns the same spans');
  unsplit(el);
  assert.equal(el.textContent, 'A desk globe');
  assert.equal(el.dataset.split, undefined);
}

console.log('scenes lib.js split keeps generic hosts free of aria-label and unsplit restores the text');

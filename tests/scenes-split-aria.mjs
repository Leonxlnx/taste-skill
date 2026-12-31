#!/usr/bin/env node
// Classic scenes split a line with Stage.split(). When SplitText is not loaded the fallback used to put
// aria-label on whatever element it was given. A heading, link, button or img may take a name that way, but a
// generic span or a paragraph may not (ARIA prohibits it; axe reports aria-prohibited-attr on
// scenes/scrubbed-transformation-sequence/demo.html .xf-label spans, #250). The fallback now keeps the full
// text in aria-label only on elements whose role allows a name; on any other host the split words stay
// ordinary readable text (no aria-label, no aria-hidden). SplitText gets aria:'auto' or 'none' to match,
// including in the scrubbed-transformation-sequence runner, which splits its own labels and closing line.
//   node tests/scenes-split-aria.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const assets = fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url));
const stagePath = path.join(assets, 'scenes', 'classic', 'stage.js');
const src = fs.readFileSync(stagePath, 'utf8');

// --- minimal DOM mock for the classic stage script (no GSAP: `live` is false, so Stage.split uses its fallback)
function E(tag, text = '') {
  const el = {
    tagName: tag.toUpperCase(), attrs: {}, childNodes: [], style: {}, parentElement: null,
    get children() { return el.childNodes.filter((c) => typeof c !== 'string'); },
    get textContent() { return el.childNodes.map((c) => (typeof c === 'string' ? c : c.textContent)).join(''); },
    set textContent(v) { el.childNodes = [String(v)]; },
    getAttribute(k) { return k in el.attrs ? el.attrs[k] : null; },
    setAttribute(k, v) { el.attrs[k] = String(v); },
    hasAttribute(k) { return k in el.attrs; },
    replaceChildren(...nodes) { el.childNodes = nodes; },
    set className(v) { el.attrs.class = String(v); },
    get className() { return el.attrs.class || ''; },
    classList: { add(c) { el.attrs.class = ((el.attrs.class || '') + ' ' + c).trim(); }, remove() {}, contains() { return false; } },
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
  documentElement: { classList: { add() {}, remove() {} } },
  createElement: (tag) => E(tag),
  querySelectorAll: () => [],
};
globalThis.matchMedia = () => ({ matches: false });
globalThis.innerWidth = 1440;
globalThis.innerHeight = 900;
await import(pathToFileURL(stagePath).href);
const Stage = globalThis.Stage;
assert.ok(Stage && typeof Stage.split === 'function', 'classic stage registers Stage.split');

// 1. A generic span (the .xf-label callout in the scrubbed scene): no aria-label, words stay readable
{
  const span = E('span', 'Thrown in one sitting');
  const words = Stage.split(span, 'words');
  assert.equal(span.getAttribute('aria-label'), null, 'a span must not get aria-label');
  assert.equal(words.length, 4, 'four word spans');
  assert.equal(words.every((w) => !w.hasAttribute('aria-hidden')), true, 'words are not hidden from assistive technology');
  assert.equal(words.map((w) => w.textContent).join(' '), 'Thrown in one sitting', 'the text is still read in order');
  assert.equal(span.textContent, 'Thrown in one sitting', 'the host keeps its text');
  assert.equal(words.every((w) => w.style.display === 'inline-block'), true, 'words remain inline-block for the animation');
}

// 2. A heading keeps aria-label and hides its split words from AT (unchanged behaviour)
{
  const h2 = E('h2', 'It starts  as a lump');
  const words = Stage.split(h2, 'words');
  assert.equal(h2.getAttribute('aria-label'), 'It starts as a lump', 'a heading gets the normalised text as aria-label');
  assert.equal(words.length, 5);
  assert.equal(words.every((w) => w.getAttribute('aria-hidden') === 'true'), true, 'heading words are aria-hidden');
}

// 3. A paragraph (generic by default), role="generic" and role="paragraph" are not named; role="img" is
for (const [label, el] of [
  ['p', E('p', 'Ash celadon from our own kiln')],
  ['div role=generic', Object.assign(E('div', 'Ash celadon from our own kiln'), { attrs: { role: 'generic' } })],
  ['span role=paragraph', Object.assign(E('span', 'Ash celadon from our own kiln'), { attrs: { role: 'paragraph' } })],
]) {
  Stage.split(el, 'words');
  assert.equal(el.getAttribute('aria-label'), null, `${label} must not get aria-label`);
  assert.equal(el.children.every((w) => !w.hasAttribute('aria-hidden')), true, `${label} words stay readable`);
}
{
  const img = E('div', 'A desk globe');
  img.attrs.role = 'img';
  Stage.split(img, 'words');
  assert.equal(img.getAttribute('aria-label'), 'A desk globe', 'role=img may be named');
  assert.equal(img.children.every((w) => w.getAttribute('aria-hidden') === 'true'), true, 'named host hides its split words');
}

// 4. Calling split again returns the same words and does not add another label or duplicate text
{
  const span = E('span', 'Poured glaze, left to run');
  const a = Stage.split(span, 'words');
  const b = Stage.split(span, 'words');
  assert.deepEqual(b, a, 'second call returns the same spans');
  assert.equal(span.getAttribute('aria-label'), null);
  assert.equal(span.textContent, 'Poured glaze, left to run');
}

// 5. SplitText (when loaded) gets the same decision: aria auto for a namable host, none otherwise
assert.match(src, /aria: named \? 'auto' : 'none'/, 'SplitText aria follows the host role');
assert.match(src, /if \(named\) el\.setAttribute\('aria-label', text\);/, 'fallback labels only a namable host');
assert.match(src, /if \(named\) span\.setAttribute\('aria-hidden', 'true'\);/, 'fallback hides only a namable host\'s word spans');
assert.equal(typeof Stage.canName, 'function', 'the stage exposes its host test to scene scripts');
assert.equal(Stage.canName(E('span', 'x')), false, 'canName: span is not namable');
assert.equal(Stage.canName(E('p', 'x')), false, 'canName: p is not namable');
assert.equal(Stage.canName(E('h2', 'x')), true, 'canName: heading is namable');
{
  const article = E('article', '');
  const header = E('header', 'Line one'); header.parentElement = article;
  const footer = E('footer', 'Line two'); const section = E('section', ''); footer.parentElement = section; section.parentElement = E('main', '');
  assert.equal(Stage.canName(E('header', 'x')), true, 'canName: top-level header is banner');
  assert.equal(Stage.canName(E('footer', 'x')), true, 'canName: top-level footer is contentinfo');
  assert.equal(Stage.canName(header), false, 'canName: header inside article is generic');
  assert.equal(Stage.canName(footer), false, 'canName: footer inside a section/main is generic');
  const words = Stage.split(header, 'words');
  assert.equal(header.getAttribute('aria-label'), null, 'nested header gets no aria-label');
  assert.equal(words.every((w) => !w.hasAttribute('aria-hidden')), true, 'nested header words stay readable');
  assert.equal(Stage.canName(E('a', 'x')), false, 'canName: <a> without href is generic');
  assert.equal(Stage.canName(Object.assign(E('div', 'x'), { attrs: { role: 'paragraph button' } })), false, 'canName: role fallback list picks the first recognised token (paragraph)');
  assert.equal(Stage.canName(Object.assign(E('div', 'x'), { attrs: { role: 'unknown button' } })), true, 'canName: skips an unknown token to the next recognised role (button)');
  assert.equal(Stage.canName(Object.assign(E('span', 'x'), { attrs: { role: 'unknown' } })), false, 'canName: no recognised role token falls back to the tag (span)');
  const link = E('a', 'Two words'); link.attrs.href = '#x';
  assert.equal(Stage.canName(link), true, 'canName: <a href> is a link');
}

// 6. The scrubbed-transformation-sequence runner splits labels and the closing line itself and used to pass
//    aria:'auto' to SplitText for every host; it now asks Stage.canName first, so it agrees with Stage.split
{
  const runner = fs.readFileSync(path.join(assets, 'scenes', 'scrubbed-transformation-sequence', 'classic.js'), 'utf8');
  assert.match(runner, /const named = Stage\.canName \? Stage\.canName\(el\) : true;/, 'the runner asks the stage whether the host may take a name');
  assert.match(runner, /SplitText\.create\(el, \{ type: 'words', aria: named \? 'auto' : 'none' \}\)/, 'SplitText gets aria none on a generic host');
  assert.doesNotMatch(runner, /SplitText\.create\(el, \{ type: 'words', aria: 'auto' \}\)/, 'no unconditional aria auto');
}

console.log('classic Stage.split keeps generic hosts free of aria-label and readable');

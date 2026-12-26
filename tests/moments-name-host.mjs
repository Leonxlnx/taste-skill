// Moments hide their visible words/digits with aria-hidden; ARIA 1.2 forbids aria-label
// on paragraph and generic hosts (#250 item 1). Check the accessible-name fallback offline.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../skills/taste-skill/assets/moments/', import.meta.url));
const libSrc = fs.readFileSync(path.join(root, 'lib.js'), 'utf8');
const rollSrc = fs.readFileSync(path.join(root, 'counter-rolls/moment.js'), 'utf8');
const { nameHost } = await import('data:text/javascript,' + encodeURIComponent(libSrc));

function element(tag, attrs = {}) {
  const node = {
    tagName: tag.toUpperCase(),
    attrs: { ...attrs },
    children: [],
    get className() { return node.attrs.class || ''; },
    set className(v) { node.attrs.class = String(v); },
    classList: { contains: c => String(node.attrs.class || '').split(/\s+/).includes(c) },
    getAttribute: k => (k in node.attrs ? node.attrs[k] : null),
    setAttribute: (k, v) => { node.attrs[k] = String(v); },
    hasAttribute: k => k in node.attrs,
    append(...kids) { for (const kid of kids) { kid.parent = node; node.children.push(kid); } }
  };
  return node;
}
globalThis.document = { createElement: tag => element(tag) };

// Hosts whose role cannot be named get a visually hidden span instead of aria-label.
for (const [tag, attrs] of [
  ['p', {}], ['span', {}], ['div', {}], ['div', { role: 'paragraph' }], ['div', { role: 'generic' }], ['li', {}]
]) {
  const host = element(tag, attrs);
  nameHost(host, 'Two inks, one press');
  assert.equal(host.getAttribute('aria-label'), null, tag + ' must not get aria-label');
  assert.equal(host.children.length, 1, tag + ' gets one fallback span');
  const sr = host.children[0];
  assert(sr.classList.contains('mo-sr') && sr.classList.contains('sr-only'), tag + ' uses the visually hidden class');
  assert.match(sr.attrs.style || '', /position:absolute/, tag + ' hides the span without a stylesheet');
  assert.equal(sr.textContent, 'Two inks, one press', tag + ' keeps the full readable text');
  nameHost(host, 'Two inks, one press');
  assert.equal(host.children.length, 1, tag + ' fallback is idempotent');
}

// Hosts that do support an accessible name keep their aria-label.
for (const [tag, attrs] of [
  ['h2', {}], ['section', {}], ['div', { role: 'img' }], ['button', {}]
]) {
  const host = element(tag, attrs);
  nameHost(host, 'Two inks, one press');
  assert.equal(host.getAttribute('aria-label'), 'Two inks, one press', tag + ' keeps aria-label');
  assert.equal(host.children.length, 0, tag + ' needs no fallback span');
}

// An existing label or labelledby is never overwritten or duplicated.
const labelled = element('p', { 'aria-label': 'Existing name' });
nameHost(labelled, 'Different text');
assert.equal(labelled.getAttribute('aria-label'), 'Existing name');
assert.equal(labelled.children.length, 0);
const referred = element('h2', { 'aria-labelledby': 'title-id' });
nameHost(referred, 'Different text');
assert.equal(referred.getAttribute('aria-label'), null);
assert.equal(referred.children.length, 0);

// The two callers route through nameHost instead of setting aria-label directly.
assert.match(libSrc, /export function split\(el, unit = 'words'\)[\s\S]*?nameHost\(el, text\);/);
assert(!/if \(!el\.getAttribute\('aria-label'\)\) el\.setAttribute\('aria-label'/.test(libSrc));
assert.match(rollSrc, /\blib\.nameHost\(el, text\)/);
assert(!/el\.setAttribute\('aria-label', text\)/.test(rollSrc));

console.log('ok - moments keep readable text without prohibited aria-label');

// Moments hide their visible words/digits with aria-hidden; ARIA 1.2 forbids aria-label
// on paragraph and generic hosts (#250 item 1). Check the accessible-name fallback offline,
// including that a named child (e.g. a link split() labels) is not read twice (#310 review).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../skills/taste-skill/assets/moments/', import.meta.url));
const libSrc = fs.readFileSync(path.join(root, 'lib.js'), 'utf8');
const rollSrc = fs.readFileSync(path.join(root, 'counter-rolls/moment.js'), 'utf8');
const { nameHost, split } = await import('data:text/javascript,' + encodeURIComponent(libSrc));

const textNode = s => ({
  nodeType: 3,
  textContent: String(s),
  parent: null,
  replaceWith(...nodes) {
    const p = this.parent;
    if (!p) return;
    const kids = nodes.flatMap(n => (n.nodeType === 11 ? n.childNodes : [n]));
    for (const k of kids) k.parent = p;
    p.childNodes.splice(p.childNodes.indexOf(this), 1, ...kids);
    p.children = p.childNodes.filter(k => k.nodeType === 1);
  }
});

function element(tag, attrs = {}) {
  const node = {
    nodeType: 1,
    tagName: tag.toUpperCase(),
    attrs: { ...attrs },
    children: [],
    childNodes: [],
    parent: null,
    get className() { return node.attrs.class || ''; },
    set className(v) { node.attrs.class = String(v); },
    classList: { contains: c => String(node.attrs.class || '').split(/\s+/).includes(c) },
    getAttribute: k => (k in node.attrs ? node.attrs[k] : null),
    setAttribute: (k, v) => { node.attrs[k] = String(v); },
    hasAttribute: k => k in node.attrs,
    get textContent() { return node.childNodes.map(c => c.textContent).join(''); },
    set textContent(v) {
      node.childNodes = [];
      node.children = [];
      if (String(v) !== '') node.append(String(v));
    },
    matches: sel => sel.split(',').map(s => s.trim()).some(s =>
      s === 'button' ? node.tagName === 'BUTTON'
        : s === 'a[href]' ? node.tagName === 'A' && node.hasAttribute('href')
          : s === s.toUpperCase() && node.tagName === s),
    append(...kids) {
      for (const kid of kids) {
        const k = typeof kid === 'string' ? textNode(kid) : kid;
        k.parent = node;
        node.childNodes.push(k);
        if (k.nodeType === 1) node.children.push(k);
      }
    },
    querySelectorAll(sel) {
      const hit = sel.startsWith('.') ? sel.slice(1) : null;
      const out = [];
      const see = n => {
        for (const c of n.childNodes || []) {
          if (c.nodeType !== 1) continue;
          if (hit ? c.classList.contains(hit) : c.tagName === sel.toUpperCase()) out.push(c);
          see(c);
        }
      };
      see(node);
      return out;
    }
  };
  return node;
}
function fragment() {
  return {
    nodeType: 11,
    childNodes: [],
    append(...kids) {
      for (const kid of kids) this.childNodes.push(typeof kid === 'string' ? textNode(kid) : kid);
    }
  };
}
globalThis.document = { createElement: tag => element(tag), createDocumentFragment: fragment };
const h = (tag, attrs, ...kids) => {
  const el = element(tag, attrs);
  for (const k of kids) el.append(k);
  return el;
};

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

// A caller may pass a shorter fallback that omits named children; an empty
// fallback leaves no empty span (or clears one) instead of hiding readable text.
const shortened = element('p');
nameHost(shortened, 'Read the field guide now', 'Read the now');
assert.equal(shortened.children[0].textContent, 'Read the now');
const empties = element('p');
nameHost(empties, 'Read more', '');
assert.equal(empties.children.length, 0);
const cleared = element('p');
nameHost(cleared, 'Read more');
nameHost(cleared, 'Read more', '');
assert.equal(cleared.children[0].textContent, '');

// split() labels a nested link/button but keeps its words out of the paragraph fallback.
{
  const a = h('a', { href: '/guide' }, 'field guide');
  const host = h('p', {}, 'Read the ', a, ' before you start.');
  const spans = split(host, 'words');
  assert(spans.length > 0, 'split wraps words');
  assert.equal(a.getAttribute('aria-label'), 'field guide', 'nested link keeps its own name');
  assert.equal(host.getAttribute('aria-label'), null, 'paragraph still has no aria-label');
  const sr = host.children.find(c => c.classList.contains('mo-sr'));
  assert(sr, 'paragraph gets a visually hidden fallback');
  assert.equal(sr.textContent, 'Read the before you start.', 'link text is not repeated in the fallback');
  assert(host.querySelectorAll('.mo-w').every(w => w.getAttribute('aria-hidden') === 'true'), 'visible words stay aria-hidden');
}
{
  const b = h('button', {}, 'Run now');
  const host = h('div', { role: 'paragraph' }, 'Press ', b, ' to go.');
  split(host, 'words');
  assert.equal(b.getAttribute('aria-label'), 'Run now', 'nested button is named');
  const sr = host.children.find(c => c.classList.contains('mo-sr'));
  assert.equal(sr.textContent, 'Press to go.', 'button text is not repeated in the fallback');
}
{
  const span = h('span', { 'aria-label': 'two inks' }, 'two inks');
  const host = h('p', {}, 'Use ', span, ' here.');
  split(host, 'words');
  const sr = host.children.find(c => c.classList.contains('mo-sr'));
  assert.equal(sr.textContent, 'Use here.', 'already-labelled inline element is not repeated');
}
{
  const a = h('a', { href: '/only' }, 'Only link');
  const host = h('p', {}, a);
  split(host, 'words');
  assert.equal(a.getAttribute('aria-label'), 'Only link');
  assert.equal(host.children.some(c => c.classList.contains('mo-sr')), false, 'no empty fallback span is added');
}

// The two callers route through nameHost instead of setting aria-label directly.
assert.match(libSrc, /export function split\(el, unit = 'words'\)[\s\S]*?nameHost\(el, text, srText\);/);
assert.match(libSrc, /const srText = unspoken\(el\)\.replace\(\/\\s\+\/g, ' '\)\.trim\(\);/);
assert(!/if \(!el\.getAttribute\('aria-label'\)\) el\.setAttribute\('aria-label'/.test(libSrc));
assert.match(rollSrc, /\blib\.nameHost\(el, text\)/);
assert(!/el\.setAttribute\('aria-label', text\)/.test(rollSrc));

console.log('ok - moments keep readable text without prohibited aria-label');

// A moment's clip must never leave a keyboard-focused control invisible (#257 item 4).
// Offline check of lib.blocks() focus handling with a minimal DOM stub.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../skills/taste-skill/assets/moments/', import.meta.url));
const src = fs.readFileSync(path.join(root, 'lib.js'), 'utf8');
const { blocks } = await import('data:text/javascript,' + encodeURIComponent(src));

function el(tag, attrs = {}) {
  const node = {
    tagName: tag.toUpperCase(),
    attrs: { ...attrs },
    children: [],
    childNodes: [],
    style: { opacity: '' },
    listeners: {},
    get className() { return node.attrs.class || ''; },
    set className(v) { node.attrs.class = String(v); },
    classList: { contains: c => String(node.attrs.class || '').split(/\s+/).includes(c) },
    getAttribute: k => (k in node.attrs ? node.attrs[k] : null),
    setAttribute: (k, v) => { node.attrs[k] = String(v); },
    hasAttribute: k => k in node.attrs,
    append(...kids) { for (const kid of kids) { kid.parent = node; node.children.push(kid); node.childNodes.push(kid); } },
    matches(sel) { return sel.split(',').some(s => s.trim().toUpperCase() === node.tagName); },
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 100, bottom: 20 }),
    addEventListener(type, fn) { (node.listeners[type] ??= []).push(fn); },
    removeEventListener(type, fn) { node.listeners[type] = (node.listeners[type] || []).filter(f => f !== fn); },
    fire(type) { for (const fn of node.listeners[type] || []) fn(); },
    contains(other) { for (let p = other; p; p = p.parent) if (p === node) return true; return false; }
  };
  return node;
}
const section = el('section');
const hidden1 = el('p');
const link = el('a', { href: '#x' });
hidden1.append(link);
const hidden2 = el('p');
section.append(hidden1, hidden2);
globalThis.document = { activeElement: null, createElement: el };

const bl = blocks(section, []);
assert.equal(bl.list.length, 2, 'two text blocks');
bl.set(() => 0);
assert.equal(hidden1.style.opacity, '0');
assert.equal(hidden2.style.opacity, '0');

// Focus lands on the link inside the first hidden block: that block becomes visible.
document.activeElement = link;
section.fire('focusin');
assert.equal(hidden1.style.opacity, '', 'focused block restored to its original opacity');
assert.equal(hidden2.style.opacity, '0', 'other blocks stay hidden');

// A partial fade keeps its value outside the focused block.
bl.set(() => 0.5);
assert.equal(hidden1.style.opacity, '', 'focused block still fully visible');
assert.equal(hidden2.style.opacity, '0.500', 'unfocused block follows the fade');

// When focus leaves, the moment's own calculation takes over again.
document.activeElement = document;
section.fire('focusout');
await Promise.resolve();
assert.equal(hidden1.style.opacity, '0.500');
assert.equal(hidden2.style.opacity, '0.500');

// Focus on the block element itself also works.
document.activeElement = hidden2;
section.fire('focusin');
assert.equal(hidden2.style.opacity, '');

// release() removes the listeners and restores every block.
bl.release();
assert.equal(hidden1.style.opacity, '');
assert.equal(hidden2.style.opacity, '');
assert.deepEqual(section.listeners, { focusin: [], focusout: [] });
document.activeElement = link;
section.fire('focusin');
assert.equal(hidden1.style.opacity, '', 'a released moment ignores focus before it runs again');

// A moment that reverses calls set() again after release(): the handlers must come back.
document.activeElement = document;
bl.set(() => 0);
assert.equal(hidden1.style.opacity, '0');
assert.equal(section.listeners.focusin.length, 1, 'set() reinstalls the focus handlers');
document.activeElement = link;
section.fire('focusin');
assert.equal(hidden1.style.opacity, '', 'focus shows a block again after release() + set()');
assert.equal(hidden2.style.opacity, '0');
bl.release();
assert.deepEqual(section.listeners, { focusin: [], focusout: [] });

console.log('ok - moments keep keyboard-focused blocks visible');

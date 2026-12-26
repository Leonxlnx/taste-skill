// node tests/moment-blocks.mjs: assets/moments/lib.js blocks(), with no browser (a few stand-in elements). A block a
// moment holds at opacity 0 that is or holds a link, button or field is inert while hidden (#260 item 3: a keyboard
// user could tab to a control they could not see), its text block stays in the accessibility tree (a paragraph with a link in it included: only the link goes inert), and set() at 1 or
// release() gives each element back the inert it had.
import { blocks } from '../skills/taste-skill/assets/moments/lib.js';

const el = (tag, kids = [], { text = '', inert = false, attrs = {} } = {}) => {
  const e = {
    tagName: tag.toUpperCase(), children: kids, inert, style: { opacity: '' }, attrs,
    childNodes: text ? [{ nodeType: 3, textContent: text }, ...kids] : kids,
    // stand-in selectors: a comma list of tag names and [attr] tests, enough for BLOCK and the focus list
    matches: sel => sel.split(',').some(s => { s = s.trim(); const a = s.match(/^(\w*)\[([\w-]+)\]$/); return a ? (!a[1] || a[1] === tag) && a[2] in e.attrs : s === tag; }),
    querySelectorAll: sel => { const f = n => n.children.flatMap(c => [...(c.matches(sel) ? [c] : []), ...f(c)]); return f(e); },
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 10, bottom: 10 }),
  };
  return e;
};

let fails = 0;
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails++; };

const p = el('p', [], { text: 'Every line carries a colour.' });
const a = el('a', [], { text: 'Book a table', attrs: { href: '#book' } });
const button = el('button', [], { text: 'Play' });
const already = el('button', [], { text: 'Off', inert: true });
const field = el('input');
const frame = el('div', [el('div', [field])], { attrs: { 'data-moment-block': '' } });
const inline = el('a', [], { text: 'the menu', attrs: { href: '#menu' } });
const para = el('p', [inline], { text: 'Read ' });
const root = el('section', [p, a, button, already, frame, para]);

const bl = blocks(root);
bl.set(() => 0);
check(a.inert && button.inert, 'a link and a button at opacity 0 are inert');
check(field.inert && !frame.inert, 'a field inside a hidden block is inert, the block itself is not');
check(inline.inert && !para.inert, 'a paragraph with a link keeps its text readable: only the link goes inert');
check(!p.inert, 'a text block stays out of inert, so a screen reader still reads it');
bl.set(() => 0.5);
check(!a.inert && !button.inert && !field.inert && !inline.inert, 'a control on its way in can take focus again');
bl.set(() => 0);
bl.set(() => 1);
check(!a.inert && !button.inert && already.inert, 'at 1 each control has its own inert back');
bl.set(() => 0);
bl.release();
check(!a.inert && !field.inert && !inline.inert && already.inert && a.style.opacity === '', 'release() puts opacity and inert back');

console.log(fails ? `\n${fails} FAIL` : '\nmoment blocks: all checks pass');
process.exitCode = fails ? 1 : 0;

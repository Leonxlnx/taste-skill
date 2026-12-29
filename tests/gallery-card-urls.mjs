#!/usr/bin/env node
// The gallery copies the sections of ui/cards.html into #cardlib. Those sections are written for the ui/
// folder, so their relative urls (icons/zendesk.svg) resolve against ui/ on that page; copied into
// assets/effects/gallery.html they resolved against effects/ and the icons came back 404. The template
// now rewrites every relative url in the copied sections against A('ui/') before they are inserted.
// No browser: the rewrite function is lifted out of the template and run on fake elements.
//   node tests/gallery-card-urls.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TEMPLATE = path.join(SKILL, 'scripts', 'fx-gallery.template.html');
const GALLERY = path.join(SKILL, 'assets', 'effects', 'gallery.html');
const CARDS = path.join(SKILL, 'assets', 'ui', 'cards.html');
const UI = path.dirname(CARDS);

let failed = 0;
const check = (ok, msg) => { if (ok) console.log(`ok - ${msg}`); else { failed++; console.error(`not ok - ${msg}`); } };
const text = (f) => fs.readFileSync(f, 'utf8');

// the function source from `function fixCardUrls(root) {` to its closing brace at the same indent
function lift(src) {
  const start = src.indexOf('function fixCardUrls(root) {');
  if (start < 0) return null;
  let depth = 0;
  for (let i = src.indexOf('{', start); i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && --depth === 0) return src.slice(start, i + 1);
  }
  return null;
}

const tpl = text(TEMPLATE);
const gal = text(GALLERY);
const fn = lift(tpl);
check(!!fn, 'the template defines fixCardUrls');
check(!!fn && gal.includes(fn), 'the checked-in gallery.html carries the same fixCardUrls as the template');
check(/const nodes = secs\.map\(s => document\.importNode\(s, true\)\);/.test(tpl), 'the template imports the card sections into nodes');
check(/for \(const n of nodes\) fixCardUrls\(n\);/.test(tpl), 'the template rewrites the relative urls of every copied section');
check(/for \(const n of nodes\) fixCardUrls\(n\);\s*cardlib\.replaceChildren\(\.\.\.nodes\);/.test(tpl), 'the rewrite runs before the sections are inserted');
check(/for \(const n of nodes\) fixCardUrls\(n\);[\s\S]{0,200}cardlib\.replaceChildren\(\.\.\.nodes\);/.test(gal), 'gallery.html rewrites the sections before inserting them');

// run the lifted function against fake elements, with the gallery's own A()
if (fn) {
  const A = (p) => new URL('../' + p, 'http://127.0.0.1:5230/assets/effects/gallery.html').href;
  const $$ = (selector, root) => root.els;
  const fixCardUrls = new Function('A', '$$', fn + '\nreturn fixCardUrls;')(A, $$);
  const el = (attrs) => {
    const a = new Map(Object.entries(attrs));
    return { getAttribute: (k) => (a.has(k) ? a.get(k) : null), setAttribute: (k, v) => a.set(k, String(v)), get: (k) => a.get(k) };
  };
  const run = (attrs) => { const e = el(attrs); fixCardUrls({ els: [e] }); return e; };
  const BASE = 'http://127.0.0.1:5230/assets/ui/';
  const cases = [
    ['src="icons/zendesk.svg"', { src: 'icons/zendesk.svg' }, 'src', BASE + 'icons/zendesk.svg'],
    ['src="icons/notion.svg?x=1"', { src: 'icons/notion.svg?x=1' }, 'src', BASE + 'icons/notion.svg?x=1'],
    ['src="../shared/x.svg"', { src: '../shared/x.svg' }, 'src', 'http://127.0.0.1:5230/assets/shared/x.svg'],
    ['data-src="icons/md.svg"', { 'data-src': 'icons/md.svg' }, 'data-src', BASE + 'icons/md.svg'],
    ['poster="media/poster.jpg"', { poster: 'media/poster.jpg' }, 'poster', BASE + 'media/poster.jpg'],
    ['href="pricing.html"', { href: 'pricing.html' }, 'href', BASE + 'pricing.html'],
    ['href="#apps" stays', { href: '#apps' }, 'href', '#apps'],
    ['href="https://fonts.googleapis.com" stays', { href: 'https://fonts.googleapis.com' }, 'href', 'https://fonts.googleapis.com'],
    ['src="//cdn.example/a.svg" stays', { src: '//cdn.example/a.svg' }, 'src', '//cdn.example/a.svg'],
    ['src="/images/a.svg" stays', { src: '/images/a.svg' }, 'src', '/images/a.svg'],
    ['src="data:image/png;base64,AA" stays', { src: 'data:image/png;base64,AA' }, 'src', 'data:image/png;base64,AA'],
    ['srcset="icons/gmail.svg 1x, icons/notion.svg 2x"', { srcset: 'icons/gmail.svg 1x, icons/notion.svg 2x' }, 'srcset', `${BASE}icons/gmail.svg 1x, ${BASE}icons/notion.svg 2x`],
  ];
  for (const [name, attrs, key, want] of cases) {
    const got = run(attrs).get(key);
    check(got === want, `${name} -> ${want}` + (got === want ? '' : ` (got ${got})`));
  }
  // a mixed element: only the relative urls change
  const mixed = run({ src: 'icons/shopify.svg', href: '#channels', poster: 'https://example.com/p.jpg', srcset: 'icons/gmail.svg 1x, /abs/x.svg 2x' });
  check(mixed.get('src') === BASE + 'icons/shopify.svg' && mixed.get('href') === '#channels' && mixed.get('poster') === 'https://example.com/p.jpg' && mixed.get('srcset') === `${BASE}icons/gmail.svg 1x, /abs/x.svg 2x`, 'absolute urls on the same element are left alone');
}

// every relative url written in ui/cards.html resolves inside assets/ui/, which is why the base is ui/
const cards = text(CARDS);
const rel = [...cards.matchAll(/\s(?:src|poster|href|data-src)="(?!https?:|\/\/|\/|#|data:)([^"]+)"/g)].map((m) => m[1]);
const missing = [...new Set(rel)].filter((u) => !fs.existsSync(path.join(UI, u.split(/[?#]/)[0])));
check(rel.length > 0, `ui/cards.html carries relative urls (${rel.length})`);
check(missing.length === 0, 'every relative url in ui/cards.html exists under assets/ui/' + (missing.length ? ` (missing: ${missing.join(', ')})` : ''));
const icons = [...new Set(rel.filter((u) => u.startsWith('icons/')))];
check(icons.length >= 8, `ui/cards.html references the brand icons (${icons.length})`);
check(icons.every((u) => fs.existsSync(path.join(UI, u))), 'every icons/*.svg in ui/cards.html is in assets/ui/icons/');
check(!fs.existsSync(path.join(SKILL, 'assets', 'effects', 'icons')), 'there is no effects/icons folder for the old relative urls to hit');

if (failed) { console.error(`${failed} check(s) failed`); process.exit(1); }
console.log('gallery card url checks passed');

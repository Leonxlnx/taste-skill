#!/usr/bin/env node
// moves/moves.js read document.documentElement.lang straight into Number.toLocaleString(). Template pages ship
// <html lang="[en]"> (converter.html, years.html, level-stage.html), and "[en]" is not a valid BCP 47 tag, so the
// runtime threw "RangeError: Invalid language tag: [en]" on load and every dial/converter readout stayed blank.
// The tag is now validated with Intl.Locale and falls back to the browser's own language. No browser.
//   node tests/moves-invalid-lang.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(ROOT, 'skills', 'taste-skill', 'assets', 'moves', 'moves.js'), 'utf8');

// --- minimal DOM mock for one dial piece (data-mv="dial"): two beats, one readout each for level and word
const el = (attrs = {}, query = null) => {
  const node = {
    attrs: { ...attrs }, lang: attrs.lang, textContent: '', _style: new Map(),
    style: { setProperty(k, v) { node._style.set(k, String(v)); }, getPropertyValue(k) { return node._style.get(k) || ''; } },
    classList: { _s: new Set(), contains(c) { return node.classList._s.has(c); }, toggle(c, on) { on ? node.classList._s.add(c) : node.classList._s.delete(c); } },
    getAttribute(k) { return k in node.attrs ? String(node.attrs[k]) : null; },
    hasAttribute(k) { return k in node.attrs; },
    setAttribute(k, v) { node.attrs[k] = String(v); },
    querySelector() { return null; },
    querySelectorAll(sel) { return query ? query(sel) : []; },
    addEventListener() {},
  };
  return node;
};

function run(lang, level) {
  const outLevel = el();
  const outWord = el();
  const beats = [
    el({ 'data-ar-step': '0', 'data-mv-level': String(level), 'data-mv-word': 'Full', 'data-mv-shows': 'a' }),
    el({ 'data-ar-step': '1', 'data-mv-level': String(level), 'data-mv-word': 'Low', 'data-mv-shows': 'b' }),
  ];
  const piece = el({ 'data-mv': 'dial', 'data-ar-track': '' }, (sel) => {
    if (sel === '[data-ar-step]') return beats;
    if (sel === '[data-mv-pic]') return [];
    const m = /^\[data-mv-out="([^"]+)"\]$/.exec(sel);
    if (!m) return [];
    return m[1] === 'level' ? [outLevel] : m[1] === 'word' ? [outWord] : [];
  });
  const document = {
    documentElement: el({ lang }),
    querySelectorAll(sel) { return sel === '[data-mv][data-ar-track]' ? [piece] : []; },
    createElement() { return el(); },
  };
  const ctx = { document, MutationObserver: class { observe() {} }, Intl };
  vm.runInNewContext(src, ctx, { filename: 'moves.js' });
  return { outLevel, outWord };
}

// invalid / template lang no longer throws; the readout is written with the fallback locale
const bad = run('[en]', 1500);
assert.match(bad.outLevel.textContent, /^1[.,]?500$/, 'dial readout is written despite lang="[en]"');
assert.equal(bad.outWord.textContent, 'Low', 'the word readout is written too');

// a valid lang is still honoured (German groups thousands with a dot)
assert.equal(run('de-DE', 1500).outLevel.textContent, '1.500', 'de-DE grouping still used');
assert.equal(run('en-US', 1500).outLevel.textContent, '1,500', 'en-US grouping still used');

// the guard lives in the source, and the raw lang is not passed to toLocaleString
assert.match(src, /new Intl\.Locale\(d\.lang\)/, 'the lang tag is validated with Intl.Locale');
assert.doesNotMatch(src, /const lang = d\.lang \|\| undefined;/, 'no unvalidated lang');

console.log('moves.js copes with invalid or template lang tags');

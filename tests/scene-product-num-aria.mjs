#!/usr/bin/env node
// product-plays-its-story rolls each .ps__num digit on its own wheel. It used to put aria-label on the <b>
// host so the final value stayed readable, but <b> is generic and ARIA prohibits a name on it (axe
// aria-prohibited-attr on scenes/product-plays-its-story/demo.html). The value now lives in a visually
// hidden .ps__sr span inside the number, and the wheels and fixed characters stay aria-hidden.
//   node tests/scene-product-num-aria.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url));
const dir = path.join(assets, 'scenes', 'product-plays-its-story');
const js = fs.readFileSync(path.join(dir, 'scene.js'), 'utf8');
const css = fs.readFileSync(path.join(dir, 'scene.css'), 'utf8');
const html = fs.readFileSync(path.join(dir, 'demo.html'), 'utf8');
const round10 = fs.readFileSync(fileURLToPath(new URL('./round-10.mjs', import.meta.url)), 'utf8');

// 1. the number host never takes aria-label
assert.doesNotMatch(js, /setAttribute\('aria-label'/, 'scene.js must not name the <b> number with aria-label');
assert.doesNotMatch(js, /ps__num[^\n]*aria-label/, 'no aria-label is written on .ps__num');

// 2. the final value is a real text node in a hidden span, created before the digit wheels
const srAt = js.indexOf("sr.className = 'ps__sr'");
assert.ok(srAt > -1, 'scene.js creates the .ps__sr span');
assert.match(js, /const sr = document\.createElement\('span'\); sr\.className = 'ps__sr'; sr\.textContent = to; el\.appendChild\(sr\);/, 'the span carries the final value');
assert.ok(srAt < js.indexOf('const wheels = [];'), 'the readable value is added before the wheels');
assert.match(js, /slot\.setAttribute\('aria-hidden', 'true'\)/, 'wheel slots stay hidden from assistive technology');
assert.match(js, /s\.setAttribute\('aria-hidden', 'true'\)/, 'fixed characters stay hidden from assistive technology');

// 3. the span is visually hidden (1px, clipped, no wrap) like the other scenes' .sr spans
assert.match(css, /\[data-big-scene="product-plays-its-story"\] \.ps__sr \{[^}]*position: absolute;[^}]*width: 1px;[^}]*height: 1px;[^}]*overflow: hidden;[^}]*clip-path: inset\(50%\);[^}]*white-space: nowrap;[^}]*\}/, 'the .ps__sr rule hides the text visually');

// 4. the documented markup still puts the number inside the role="img" grid, so the grid keeps its own name
assert.match(html, /<div class="ps__grid"[^>]*role="img"/, 'the grid is the named picture');
assert.match(html, /<b class="ps__num" data-from="€38,214\.40"[^>]*>€43,074\.40<\/b>/, 'the markup still shows the final value');

// 5. the browser test reads the final value from the readable span
assert.match(round10, /q\('\.ps__num \.ps__sr'\)\?\.textContent/, 'round-10 reads the number from .ps__sr');

console.log('product-plays-its-story keeps its rolled number readable without aria-label on the <b>');

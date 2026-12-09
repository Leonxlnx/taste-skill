#!/usr/bin/env node
// placeholder-figures (fix-39 gate item 5): visible text that is a placeholder FAILs placeholder (consistency.mjs; a price
// marked data-price="to-fill" is read without its words, price-to-fill's, checked on the r19 Osteria copy):
// a currency sign with a dash and no figure, or alone in its cell ("€ –", "$ —", "£-"; r19 Osteria's menu), TBD, TODO,
// lorem, XX, a bracketed stand-in ([price]), a {name} in single braces, a number of zeros (000-000). Real figures,
// a shell prompt ("$ tracewell install"), "Prices in €" and a range ("€12–18") pass. The function is read out of
// consistency.mjs (CRLF folded) and run here; the browser half is the same text walk every other placeholder uses.
//   node tests/placeholder-figures.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(ROOT, 'skills', 'taste-skill', 'scripts', 'consistency.mjs'), 'utf8').replace(/\r\n/g, '\n');
const from = src.indexOf('  const PH_WORD = '), to = src.indexOf('  // "sample" as a builder\'s tag');
assert(from > 0 && to > from, 'placeholderIn is where it was in consistency.mjs');
const placeholderIn = new Function(src.slice(from, to) + '\nreturn placeholderIn;')();
const bad = ['€ –', 'Tagliatelle al ragù  € –', '$ —', '£-', '€', 'Price: TBD', 'TODO: menu', 'Lorem ipsum dolor sit amet', 'lorem dolor', 'Room XX', '[price]', 'Dear {name}, welcome', 'Call 000-000', '000 0000', 'CHF –', 'Half board CHF – a person a night'];
const good = ['€ 14', '€14–18', 'Tagliatelle al ragù € 16', '$ tracewell install', 'Prices in € per person', '$20 a month', '£ 8.50', 'Open 12–15 and 18–23', 'XXL', 'Two rooms, 120 m²', 'The pass at 2,312 m', 'Ring 044 123 45 67', 'Half board CHF 145 a person a night'];
for (const t of bad) assert.ok(placeholderIn(t), `"${t}" is a placeholder`);
for (const t of good) assert.equal(placeholderIn(t), null, `"${t}" is no placeholder (found ${JSON.stringify(placeholderIn(t))})`);
console.log(`ok - ${bad.length} placeholders found (${bad.map((t) => JSON.stringify(placeholderIn(t))).join(', ')}); ${good.length} real figures pass`);
console.log('placeholder-figures: all passed');

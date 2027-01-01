#!/usr/bin/env node
// sec-product-view-code-beside-result puts role="tablist" on a <ul> whose children are plain <li> elements holding
// the tab buttons. A tablist may own only tabs, so axe reported aria-required-children on the ul, aria-required-parent
// on all three tabs (their parent is a listitem, not the tablist) and listitem on the li elements (their parent is no
// longer a list). Each li now takes role="presentation" (the pattern the chapter track already uses), so the tabs are
// owned by the tablist and the list semantics are gone instead of broken. No browser.
//   node tests/sections-code-view-tablist.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.join(fileURLToPath(new URL('../skills/taste-skill/assets/sections/', import.meta.url)), 'sec-product-view-code-beside-result.html');
const html = fs.readFileSync(file, 'utf8');

const list = /<ul class="grow" role="tablist" aria-label="How far the example has grown">([\s\S]*?)<\/ul>/.exec(html);
assert(list, 'the grow tablist is present and named');
const items = [...list[1].matchAll(/<li([^>]*)>([\s\S]*?)<\/li>/g)];
assert.equal(items.length, 3, 'three tabs in the list');
for (const [, attrs] of items) assert.match(attrs, /\brole="presentation"/, 'every li is presentational so it does not break the tablist');
assert.doesNotMatch(list[1], /<li(?![^>]*\brole="presentation")/, 'no plain li left inside the tablist');

const tabs = [...list[1].matchAll(/<button\b[^>]*role="tab"[^>]*>/g)].map((m) => m[0]);
assert.equal(tabs.length, 3, 'three buttons carry role=tab');
for (const [i, tag] of tabs.entries()) {
  const n = i + 1;
  assert.match(tag, new RegExp(`id="cb-t${n}"`), `tab ${n} keeps its id`);
  assert.match(tag, new RegExp(`aria-controls="cb-p${n}"`), `tab ${n} controls its panel`);
  assert.match(tag, /aria-selected="(true|false)"/, `tab ${n} states its selection`);
}
assert.equal((list[1].match(/aria-selected="true"/g) || []).length, 1, 'exactly one tab is selected at rest');

for (const n of [1, 2, 3]) {
  assert.match(html, new RegExp(`<div class="view" id="cb-p${n}" role="tabpanel" aria-labelledby="cb-t${n}"`), `panel ${n} is labelled by its tab`);
}
console.log('code-view tablist: li elements are presentational, the three tabs belong to the tablist');

#!/usr/bin/env node
// own/states.html switches its four-state list into a live widget at 900px and up. It used to mark the <ol> as
// role="tablist" and the .state-card inside each <li> as role="tabpanel" (with li/h3 flattened to presentation),
// which leaves the tabpanel as an owned child of the tablist: axe failed aria-required-children on states.html and
// on own/index.html (which embeds the regenerated copy). The wide layout is now a plain list whose headings hold
// disclosure buttons (aria-expanded + aria-controls); the cards stay ordinary list content and no tab/panel role
// is put on the list. The narrow layout still shows the plain headings and all four cards.
//   node tests/own-states-disclosure.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const own = path.join(fileURLToPath(new URL('../skills/taste-skill/assets/own/', import.meta.url)));
const states = fs.readFileSync(path.join(own, 'states.html'), 'utf8');
const index = fs.readFileSync(path.join(own, 'index.html'), 'utf8');
// the states example's own module (index.html embeds every example's script, so isolate the states one)
const statesScript = (page) => {
  const at = page.indexOf(`document.querySelector('[data-own="states"]')`);
  assert.ok(at > -1, 'the page carries the states script');
  return page.slice(at, page.indexOf('</script>', at));
};

for (const [name, page] of [['states.html', states], ['index.html', index]]) {
  const script = statesScript(page);
  assert.doesNotMatch(script, /setAttribute\('role',\s*'tablist'\)/, name + ': the ol is not a tablist');
  assert.doesNotMatch(script, /setAttribute\('role',\s*'tabpanel'\)/, name + ': no card is given a tabpanel role');
  assert.doesNotMatch(script, /setAttribute\('aria-selected'/, name + ': no tab selection state is written');
  assert.doesNotMatch(script, /setAttribute\('role',\s*'presentation'\)/, name + ': list items and headings keep their roles');
  assert.doesNotMatch(script, /setAttribute\('role',\s*'tab'\)/, name + ': buttons keep their native button role');
}
const s = statesScript(states);
assert.match(s, /b\.type = 'button'; b\.id = 'st-tab-' \+ i;/, 'each state heading gets a plain button');
assert.match(s, /b\.setAttribute\('aria-controls', card\.id\);/, 'the button controls its state card');
assert.match(s, /tabs\[i\]\.setAttribute\('aria-expanded', String\(on\)\);/, 'the expanded state is announced on the button');
assert.match(s, /li\.querySelector\('\.state-card'\)\.hidden = !on;/, 'the card is shown or hidden through hidden');
assert.match(s, /card\.id = 'st-card-' \+ i;/, 'the card id is the aria-controls target');
assert.match(s, /items\.forEach\(\(li, i\) => \{\s*const h = li\.querySelector\('h3'\), b = tabs\[i\];\s*h\.append\(\.\.\.b\.childNodes\); b\.remove\(\);/, 'leaving the wide layout restores the plain headings');
assert.match(s, /card\.hidden = false;/, 'leaving the wide layout shows every card again');

console.log('states.html uses disclosure buttons in a plain list; no tablist/tabpanel roles remain');

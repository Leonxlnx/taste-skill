#!/usr/bin/env node
// Three worked examples in assets/own/ turn their content cards into tabs and set role="tabpanel" on the panel
// element itself: environment-setup on <article id="silt-recipe-N">, field-roster on <article class="dossier">,
// witness-selector on <figure id="saltern-account-N">. ARIA in HTML does not allow tabpanel on <article> or
// <figure>, so axe failed aria-allowed-role on each page and on gallery-own-b (which embeds copies of all three).
// The panels are now divs: the recipe card and the dossier are plain divs, and the witness figure sits inside a
// div.account that carries the id, the tabpanel role, aria-labelledby and hidden. The galleries are regenerated
// with scripts/section-index.mjs.
//   node tests/own-tabpanel-hosts.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const own = path.join(fileURLToPath(new URL('../skills/taste-skill/assets/own/', import.meta.url)));
const read = (name) => fs.readFileSync(path.join(own, name), 'utf8');

// --- environment-setup: recipe panels are div.recipe, script and styles follow the class
{
  const s = read('environment-setup.html');
  assert.doesNotMatch(s, /<article\b/, 'no article host is left to be a tabpanel');
  assert.equal((s.match(/<div class="recipe" id="silt-recipe-\d">/g) || []).length, 3, 'three div.recipe panels with their ids');
  assert.match(s, /\[data-own="environment-setup"\] \.recipe \{/, 'the card style targets .recipe');
  assert.match(s, /\[data-own="environment-setup"\] \.recipe h3 \{/, 'the heading style targets .recipe h3');
  assert.match(s, /\[data-own="environment-setup"\] \.recipe pre \{/, 'the pre style targets .recipe pre');
  assert.doesNotMatch(s, /\[data-own="environment-setup"\] article\b/, 'no article selector is left orphaned');
  assert.match(s, /const panels = all\('\.recipe'\);/, 'the tabs script collects the div.recipe panels');
  assert.doesNotMatch(s, /const panels = all\('article'\);/, 'the script no longer collects articles');
}

// --- field-roster: dossiers are div.dossier (CSS and script already keyed on the class)
{
  const s = read('field-roster.html');
  assert.doesNotMatch(s, /<article\b/, 'no article host is left to be a tabpanel');
  assert.equal((s.match(/<div class="dossier" id="moss-dossier-\d">/g) || []).length, 3, 'three div.dossier panels with their ids');
  assert.match(s, /const dossiers = all\('\.dossier'\);/, 'the tabs script still collects the dossiers');
  assert.match(s, /panel\.setAttribute\('role', 'tabpanel'\);/, 'the tabpanel role is set on the dossier (now a div)');
}

// --- witness-selector: the figure is kept inside a div.account panel host
{
  const s = read('witness-selector.html');
  assert.equal((s.match(/<div class="account" id="saltern-account-\d"><figure>/g) || []).length, 3, 'each figure sits inside a div.account host');
  assert.equal((s.match(/<\/figure><\/div>/g) || []).length, 3, 'each figure wrapper closes after the figure');
  assert.doesNotMatch(s, /figure\.setAttribute\('role', 'tabpanel'\)/, 'the tabpanel role is no longer set on the figure');
  assert.match(s, /const accounts = all\('\.account'\);/, 'the tabs script collects the account wrappers');
  assert.match(s, /panel\.setAttribute\('role', 'tabpanel'\);\s*\n\s*panel\.setAttribute\('aria-labelledby', tabs\[i\]\.id\);/, 'id, role and name go on the wrapper');
  assert.doesNotMatch(s, /figure:not\(\[hidden\]\)/, 'hidden now lives on the wrapper, so the figure selectors no longer test it');
  assert.match(s, /\[data-own="witness-selector"\] figure \{ display: grid;/, 'the figure keeps its grid layout');
}

// --- gallery-own-b embeds the regenerated copies of all three examples
{
  const g = read('gallery-own-b.html');
  assert.ok(g.includes('<div class="recipe" id="silt-recipe-0">'), 'gallery-own-b has the regenerated recipe panel');
  assert.ok(g.includes('<div class="dossier" id="moss-dossier-0">'), 'gallery-own-b has the regenerated dossier panel');
  assert.ok(g.includes('<div class="account" id="saltern-account-0"><figure>'), 'gallery-own-b has the regenerated witness host');
  assert.doesNotMatch(g, /panel\.setAttribute\('role', 'tabpanel'\);\s*\n\s*panels\[i\]|figure\.setAttribute\('role', 'tabpanel'\)/, 'no embedded copy still puts tabpanel on an article or figure');
}

console.log('own tab panels live on div hosts (recipe, dossier, account), not article or figure');

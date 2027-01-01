#!/usr/bin/env node
// feature-tabs gave role="tabpanel" to each <figure> plate. ARIA in HTML does not allow tabpanel on a figure,
// so axe failed aria-allowed-role on motion/parts/feature-tabs/demo.html and motion/parts/index.html. Each plate
// now sits in its own div.plate-panel: the id, role, aria-labelledby and hiding go on the div, the figure keeps
// its picture and caption. The cell stacking and fade move with the panel to the wrapper.
//   node tests/feature-tabs-panel-host.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(fileURLToPath(new URL('../skills/taste-skill/assets/motion/parts/feature-tabs/', import.meta.url)));
const js = fs.readFileSync(path.join(dir, 'part.js'), 'utf8');
const css = fs.readFileSync(path.join(dir, 'part.css'), 'utf8');
const demo = fs.readFileSync(path.join(dir, 'demo.html'), 'utf8');

// panels are no longer the figures themselves: every figure is moved into a generated div host first
const panelAt = js.indexOf("panels = [...frameTabs.querySelectorAll('figure')].map((figure) => {");
const wrapAt = js.indexOf("panel.className = 'plate-panel'");
const moveAt = js.indexOf('panel.append(figure)');
const roleAt = js.indexOf("panels[i].setAttribute('role', 'tabpanel')");
assert.ok(panelAt > -1, 'the panels array maps each figure to its wrapper');
assert.ok(wrapAt > panelAt && moveAt > wrapAt, 'the wrapper is created and the figure moved into it');
assert.ok(roleAt > moveAt, 'role=tabpanel is set on the wrapper, after the figure was wrapped');
assert.match(js, /panels\[i\]\.id = prefix \+ '-panel-' \+ i;/, 'the panel id lives on the wrapper');
assert.match(js, /panels\[i\]\.setAttribute\('aria-labelledby', button\.id\);/, 'the wrapper is named by its tab');
assert.match(js, /panels\[i\]\.inert = !active;/, 'hidden plates are made inert through the wrapper');
assert.ok(!/panels\[i\]\.setAttribute\('aria-label'/.test(js), 'no second aria-label fights the aria-labelledby name');

// the grid cell and opacity transition follow the panel wrapper, not the figure inside it
assert.doesNotMatch(css, /\.plates\[data-ready\]\s+figure\s*\{/, 'figures are no longer the grid items');
assert.match(css, /\.plates\[data-ready\] \.plate-panel\s*\{[^}]*grid-area:\s*1\/1;[^}]*transition:\s*opacity 180ms/, 'the wrapper stacks in the cell and fades');

// the demo still marks up its plates as figures (the part wraps them at runtime), so the test exercises the wrapper
assert.match(demo, /<figure>[\s\S]*?<figcaption>Ironwork<\/figcaption>\s*<\/figure>/, 'the demo keeps a figure plate to wrap');

console.log('feature-tabs puts the panel role on a div wrapper, not on the figure');

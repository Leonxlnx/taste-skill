#!/usr/bin/env node
// layout/hero-collage.html is a work-window collage hero. The general work-window rule gives the art `overflow: auto`,
// which overrode the collage's own `overflow: hidden` and turned the role="img" art (pieces aria-hidden, nothing
// focusable inside) into a scroll area: axe failed scrollable-region-focusable on layout/hero-collage.html. The
// collage frame cuts its window at the frame's edge by design, so the art keeps overflow: hidden under work-window;
// other work-window heroes (hero--split, moves demos) keep the scrollable art.
//   node tests/hero-collage-art-overflow.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../skills/taste-skill/assets/', import.meta.url));
const css = fs.readFileSync(path.join(assets, 'layout', 'layout.css'), 'utf8');
const page = fs.readFileSync(path.join(assets, 'layout', 'hero-collage.html'), 'utf8');

const general = css.indexOf('main .hero[data-work-window] .hero__grid > :is(.hero__art, .hero__media) {');
const override = css.indexOf('main .hero--collage[data-work-window] .hero__grid > .hero__art { overflow: hidden; }');
assert.ok(general > -1, 'the general work-window art rule exists');
assert.match(css.slice(general, css.indexOf('}', general)), /overflow: auto;/, 'other work-window heroes keep the scrollable art');
assert.ok(override > general, 'the collage override comes after (and with equal specificity beats) the general rule');
assert.match(css.slice(override, css.indexOf('}', override)), /overflow: hidden;/, 'the collage art is not a scroll area');

// the page is the case the override targets: a collage hero with data-work-window and a role="img" art frame
assert.match(page, /<section class="hero hero--collage" data-work-window/, 'the collage hero opts into work-window');
assert.match(page, /class="hero__art[^"]*"[^>]*role="img"/, 'the art frame is a single role=img picture');
assert.match(css, /\.hero__art \{\s*position: relative; overflow: hidden;/, 'the collage art base rule hides overflow (the frame cuts the window at its edge)');

console.log('hero-collage keeps its art overflow hidden under data-work-window; other work-window heroes still scroll');

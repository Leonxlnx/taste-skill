#!/usr/bin/env node
// polish-1, part 3: one sun in the drawing generators (tools/draw.mjs). No browser.
// 1. every scene and map carries its sun (data-draw-sun) and cast shadows in one shade step (st.shade at the step's
//    opacity, or the ground moved one step), and stays flat (no gradient, filter or image) and under 120 KB;
// 2. a lower sun makes longer shadows; a sun on the right mirrors a scene and turns every word back about its x;
// 3. hills and mountains get shade flanks (valley), houses a shade face one step from their wall;
// 4. --surface paper marks the SVG for the grounds kit's paper, and grounds.css multiplies it over the paper;
// 5. svg-quality passes on every drawing made here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const skill = fileURLToPath(new URL('../skills/taste-skill/', import.meta.url));
const { kinds } = await import(pathToFileURL(join(skill, 'tools', 'draw.mjs')).href);
const { sun } = await import(pathToFileURL(join(skill, 'tools', 'lib', 'draw', 'style.js')).href);
const { checkSvgQuality } = await import(pathToFileURL(join(skill, 'scripts', 'svg-quality.mjs')).href);
const palettes = JSON.parse(readFileSync(join(skill, 'library', 'palettes.json'), 'utf8'));
const light = palettes.find((p) => p.id === 'linen-harbour'), dark = palettes.find((p) => p.id === 'blue-black-cornflower');

// the sun model
const s0 = sun({}), sLow = sun({ 'sun-height': 12 }), sRight = sun({ sun: 60 });
assert.equal(s0.from, 'left'); assert.equal(sRight.from, 'right');
assert.ok(sLow.len > s0.len * 1.5, 'a low sun casts longer shadows');
assert.ok(s0.step > 0.1 && s0.step < 0.3, 'one shade step');

const make = (kind, preset, o = {}) => kinds[kind].generate({ preset, palette: light, seed: 4, places: 'Depot,Mill bridge,Arden', ...o }).svg;
const shadows = (svg) => (svg.match(/opacity="0\.2"/g) || []).length;
let n = 0;
for (const [kind, presets] of [['scene', ['shore', 'street', 'valley']], ['map', ['town', 'district']]]) {
  for (const preset of presets) for (const palette of [light, dark]) for (const ratio of ['wide', 'tall']) {
    const svg = kinds[kind].generate({ preset, palette, seed: 4, ratio, places: 'Depot,Mill bridge,Arden' }).svg, at = `${kind} ${preset} ${palette.id} ${ratio}`;
    assert.match(svg, /data-draw-sun="-?[\d.]+ -?[\d.]+ \d+"/, at + ': no sun named');
    assert.ok(!/Gradient|<filter|<image/.test(svg), at + ': flat tones only');
    assert.ok(svg.length < 120000, at + ': under 120 KB (' + svg.length + ')');
    if (kind === 'scene') assert.ok(shadows(svg) >= 3, at + ': fewer than three cast shadows');
    const q = checkSvgQuality(svg);
    assert.deepEqual(q.findings.filter((f) => f.level === 'FAIL'), [], at + ': passes svg-quality');
    n++;
  }
}
console.log(`ok - ${n} scenes and maps name their sun, cast shadows, stay flat and pass svg-quality`);

// a lower sun: longer shadows (the rowing boat's shadow on the shore is an ellipse whose rx grows with the length)
const rx = (svg) => Math.max(...[...svg.matchAll(/<ellipse [^>]*rx="([\d.]+)"[^>]*opacity="0\.2"/g)].map((m) => +m[1]));
assert.ok(rx(make('scene', 'shore', { 'sun-height': 12 })) > rx(make('scene', 'shore')) * 1.1, 'a low sun did not lengthen the shadows');
// a sun on the right mirrors the scene and turns the words back
const right = make('scene', 'valley', { sun: 60 });
assert.match(right, /<g transform="matrix\(-1 0 0 1 1600 0\)">/, 'a sun on the right does not mirror the scene');
const words = [...right.matchAll(/<text ([^>]*)>/g)];
assert.ok(words.length >= 3 && words.every((m) => /transform="matrix\(-1 0 0 1 [\d.]+ 0\)"/.test(m[1])), 'a mirrored word is not turned back');
// the map's shadows turn with the sun: the hull of a block moves to the other side
assert.notEqual(make('map', 'town', { sun: 60 }), make('map', 'town'), 'the map ignores the sun');
console.log('ok - a low sun lengthens the shadows; a sun on the right mirrors the scene, words readable; maps follow the sun');

// shade faces: the valley's ranges have flanks, a house's gable end is one step from its wall
const scene = readFileSync(join(skill, 'tools', 'lib', 'draw', 'scene.js'), 'utf8');
assert.ok(/function flanks\(/.test(scene) && (scene.match(/flanks\(c,/g) || []).length >= 4, 'scene.js: hills and mountains have no shade flanks');
assert.ok(/rect\(x\+w-sw,base-h,sw,h,c\.sh\(wl\)\)/.test(scene), 'scene.js: the house has no shade face one step from its wall');
console.log('ok - shade flanks on ranges and hills, shade faces on houses');

// surface
const surf = make('scene', 'shore', { surface: 'paper' });
const cli = execFileSync(process.execPath, [join(skill, 'tools', 'draw.mjs'), 'make', 'scene', '--preset', 'shore', '--palette', 'linen-harbour', '--surface', 'paper'], { encoding: 'utf8' });
assert.match(cli, /^<svg data-draw-surface="paper" /, 'draw.mjs --surface paper does not mark the SVG');
assert.ok(!/data-draw-surface/.test(surf), 'generate() itself stays unmarked (the CLI marks it)');
const css = readFileSync(join(skill, 'assets', 'grounds', 'grounds.css'), 'utf8');
assert.match(css, /\[data-ground="paper"\] > :is\(svg, img\)\[data-draw-surface\][^}]*mix-blend-mode: multiply/, 'grounds.css does not print a drawing on the paper');
console.log('ok - --surface paper prints the drawing on the grounds kit\'s paper (one grain)');

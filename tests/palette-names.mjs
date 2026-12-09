#!/usr/bin/env node
// palette-names: every palette's accent is the colour its name (or id) promises, and every palette names the trades it
// fits (fix-38 item 1; r18 Halde: "Sky and sand" carried a magenta accent that took whole screens next to earth glazes).
// A small table of the colour words used in names, as OKLCH bounds. A word the ground itself answers names the ground
// (a plain white ground answers none), so it is left out; the accent must answer one of the words that remain.
//   node tests/palette-names.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const { color } = await import(pathToFileURL(path.join(skill, 'assets', 'effects', 'fx.js')).href);
const palettes = JSON.parse(fs.readFileSync(path.join(skill, 'library', 'palettes.json'), 'utf8'));
const ok = (m) => console.log('ok - ' + m);

// hue ranges in degrees (lo > hi wraps through 0), chroma and lightness bounds where the word asks for them
const W = {
  red: { h: [15, 45], C: [0.1, 1] }, crimson: { h: [5, 35], C: [0.12, 1] }, carmine: { h: [5, 35] }, tomato: { h: [20, 45] },
  oxblood: { h: [10, 40], L: [0, 0.5] }, burgundy: { h: [340, 30], L: [0, 0.5] }, rose: { h: [340, 30] }, pink: { h: [330, 30] },
  blush: { h: [330, 40] }, bubblegum: { h: [320, 20] }, plum: { h: [300, 360], C: [0.015, 1] }, aubergine: { h: [300, 360], L: [0, 0.45] },
  orange: { h: [30, 75], C: [0.1, 1] }, terracotta: { h: [25, 60] }, clay: { h: [25, 75], C: [0.02, 0.16] }, bronze: { h: [40, 85] },
  tan: { h: [50, 90] }, walnut: { h: [30, 80], L: [0, 0.6], C: [0.015, 1] }, chocolate: { h: [30, 80], L: [0, 0.5] },
  tobacco: { h: [30, 80], L: [0, 0.6], C: [0.02, 1] }, ochre: { h: [60, 95], C: [0.04, 0.16] }, mustard: { h: [70, 105], C: [0.08, 1] },
  gold: { h: [65, 105], C: [0.08, 1] }, brass: { h: [70, 110] }, yellow: { h: [85, 115], C: [0.1, 1] },
  sand: { h: [55, 100], L: [0.7, 1], C: [0.005, 0.12] }, lime: { h: [105, 140], L: [0.75, 1] }, olive: { h: [95, 135], C: [0.03, 0.14] },
  moss: { h: [100, 145], C: [0.03, 0.12] }, sage: { h: [105, 170], C: [0.02, 0.12] }, green: { h: [120, 170], C: [0.04, 1] },
  forest: { h: [130, 170], L: [0, 0.45], C: [0.02, 1] }, pine: { h: [140, 180], L: [0, 0.5] }, mint: { h: [140, 185], L: [0.65, 1] },
  teal: { h: [175, 230], C: [0.04, 1] }, slate: { h: [200, 275], C: [0.01, 0.14] }, frost: { h: [190, 260] },
  sky: { h: [215, 260], L: [0.5, 1], C: [0.04, 1] }, cornflower: { h: [240, 280] }, harbour: { h: [220, 265] },
  blue: { h: [220, 275], C: [0.04, 1] }, biro: { h: [245, 280] }, blueprint: { h: [245, 280] }, navy: { h: [245, 285], L: [0, 0.42], C: [0.03, 1] },
  cobalt: { h: [250, 280], C: [0.1, 1] }, ultramarine: { h: [255, 285], C: [0.1, 1] },
  black: { L: [0, 0.3], C: [0, 0.06] }, night: { L: [0, 0.3] }, stone: { C: [0, 0.08] }, stones: { C: [0, 0.08] },
};
const inHue = (h, [lo, hi]) => lo <= hi ? h >= lo && h <= hi : h >= lo || h <= hi;
const answers = (hex, w) => {
  const [L, C, h] = color.lch(hex), b = W[w];
  return (!b.h || (C >= 0.02 && inHue(h, b.h))) && (!b.C || (C >= b.C[0] && C <= b.C[1])) && (!b.L || (L >= b.L[0] && L <= b.L[1]));
};
const plainWhite = (hex) => { const [L, C] = color.lch(hex); return L >= 0.97 && C < 0.01; };
export const nameWords = (p) => [...new Set((p.name + ' ' + p.id).toLowerCase().split(/[^a-z]+/).filter((w) => W[w]))];
export function accentLies(p) {
  const words = nameWords(p).filter((w) => plainWhite(p.bg) || !answers(p.bg, w));
  if (!words.length) return null;
  return words.some((w) => answers(p.accent, w)) ? null : `${p.id} ("${p.name}") accent ${p.accent} answers none of ${words.join(', ')}`;
}

// the table itself reads the colours it names
assert(answers('#cf0a9f', 'pink') && !answers('#cf0a9f', 'sky') && !answers('#cf0a9f', 'sand'), 'magenta is no sky and no sand');
assert(answers('#2a74b5', 'sky') && answers('#a9bb9c', 'sage') && !answers('#52f74b', 'sage'), 'a neon green is no sage');
assert(answers('#1d2b5c', 'navy') && !answers('#d47707', 'navy') && answers('#6f655a', 'stones') && !answers('#45b609', 'stones'), 'navy, stone');
ok('the colour-word table reads magenta, sky, sage, navy and stone as named');

// the accents the r18 critic and the brief named (they lied before fix-38)
const liars = ['sky-sand', 'charcoal-room-sage', 'post-red-mustard', 'three-stones', 'mint-pink-accounts', 'white-navy-tab', 'sky-field-navy', 'mustard-field', 'tobacco-olive'];
for (const id of liars) { const p = palettes.find((x) => x.id === id); assert(p, id + ' is kept'); assert.equal(accentLies(p), null, accentLies(p) || ''); }
ok('the named liars now carry the colour their name says: ' + liars.join(', '));

const lies = palettes.map(accentLies).filter(Boolean);
assert.deepEqual(lies, [], 'accents outside their names:\n' + lies.join('\n'));
ok(palettes.length + ' palettes: no accent sits outside its name\'s colour words (' + palettes.filter((p) => nameWords(p).length).length + ' names carry colour words)');

const FITS = ['handmade', 'food', 'places', 'care', 'professional', 'creative', 'culture', 'retail', 'software', 'finance', 'tech', 'sport', 'games'];
const noFits = palettes.filter((p) => !Array.isArray(p.fits) || !p.fits.length).map((p) => p.id);
assert.deepEqual(noFits, [], 'palettes without fits: ' + noFits.join(', '));
const unknown = palettes.flatMap((p) => p.fits.filter((f) => !FITS.includes(f)).map((f) => p.id + ':' + f));
assert.deepEqual(unknown, [], 'fits outside the families: ' + unknown.join(', '));
for (const f of FITS) assert(palettes.filter((p) => p.fits.includes(f)).length >= 3, 'fewer than three palettes fit ' + f);
ok('every palette has fits from ' + FITS.length + ' families; each family has three palettes or more');

// a warm trade's palettes are warm: food and handmade fit no electric or cool accent
const cool = (hex) => { const [L, C, h] = color.lch(hex); return h >= 180 && h <= 300 && (L > 0.45 || C > 0.18); };
const warmBad = palettes.filter((p) => (p.fits.includes('food') || p.fits.includes('handmade')) && (cool(p.accent) || (color.lch(p.accent)[1] >= 0.2 && !inHue(color.lch(p.accent)[2], [15, 45])))).map((p) => p.id + ' ' + p.accent);
assert.deepEqual(warmBad, [], 'food or handmade palettes with a cool or loud accent: ' + warmBad.join(', '));
ok('food and handmade fit no cool or loud accent (a red is the one strong accent food takes)');
// a restaurant never stands on cool or neutral grey: a food palette's ground or surface carries warmth (r18 Osteria)
const warmGround = (hex) => { const [L, C, h] = color.lch(hex); return (C >= 0.005 && h >= 30 && h <= 110) || (L < 0.45 && C >= 0.03); };
const greyFood = palettes.filter((p) => p.fits.includes('food') && !warmGround(p.bg) && !warmGround(p.surface)).map((p) => p.id + ' ' + p.bg + '/' + p.surface);
assert.deepEqual(greyFood, [], 'food palettes on a grey ground: ' + greyFood.join(', '));
ok('food palettes stand on a warm ground or surface (or a deep coloured one), never neutral or cool grey');

// the copies: tools/lab-bundle.js is generated (build-lab.mjs), assets/effects/lab.html by effects.mjs gallery
const bundle = fs.readFileSync(path.join(skill, 'tools', 'lab-bundle.js'), 'utf8');
const lab = fs.readFileSync(path.join(skill, 'assets', 'effects', 'lab.html'), 'utf8');
for (const p of palettes) {
  assert(bundle.includes(`"id":"${p.id}","name":${JSON.stringify(p.name)},"bg":"${p.bg}"`) && bundle.includes(`"accent":"${p.accent}"`), 'tools/lab-bundle.js is stale for ' + p.id + ' (node tools/build-lab.mjs)');
  assert(lab.includes(`"id":"${p.id}","name":${JSON.stringify(p.name)}`) && lab.includes(`"accent":"${p.accent}","accentInk":"${p.accentInk}"`), 'assets/effects/lab.html is stale for ' + p.id + ' (node scripts/effects.mjs gallery)');
}
ok('the lab copies (tools/lab-bundle.js, assets/effects/lab.html) match library/palettes.json');
console.log('palette-names: all checks passed');

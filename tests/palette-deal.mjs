#!/usr/bin/env node
// palette-deal: the palette deal never hands a beige page (a warm tinted ground, or a cream ground under an ochre,
// mustard or brown accent; r15 Osteria) and never a loud magenta or neon accent to a calm trade on a quiet page (r15
// Atelier Ronne: magenta on an architecture practice). 40 deals of start.mjs deal over eight trades (fix-32a).
//   TASTE_SKILL_TMP=<dir> node tests/palette-deal.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const { color } = await import(pathToFileURL(path.join(skill, 'assets', 'effects', 'fx.js')).href);
const palettes = JSON.parse(fs.readFileSync(path.join(skill, 'library', 'palettes.json'), 'utf8'));
const ok = (m) => console.log('ok - ' + m);
const lch = (c) => color.lch(c);
const warm = (c, min) => { const [L, C, h] = lch(c); return L >= 0.78 && C >= min && h >= 60 && h <= 100; };
const earth = (c) => { const [, C, h] = lch(c); return h >= 45 && h <= 110 && C < 0.17; };
const beige = (p) => warm(p.bg, 0.015) || (warm(p.bg, 0.008) && earth(p.accent));
const loud = (c) => { const [L, C, h] = lch(c); return C >= 0.2 && (h >= 320 || h <= 15 || (L >= 0.75 && h >= 110 && h <= 200)); };

// the rule names the palettes the r15 looks named
assert(beige(palettes.find((p) => p.id === 'limewash-ochre')), 'limewash-ochre (cream and ochre, r15 Osteria) reads beige');
assert(!beige(palettes.find((p) => p.id === 'chalk-tomato')), 'chalk-tomato (white and tomato) is no beige');
assert(loud('#cf0a9f'), 'sky-sand\'s old magenta (r15 Atelier Ronne; a sky blue since fix-38) is loud');
assert(loud(palettes.find((p) => p.id === 'card-pastels').accent), 'card-pastels\' magenta is loud');
assert(!loud(palettes.find((p) => p.id === 'oxblood-grey').accent), 'oxblood is no loud accent');
ok('the rule: limewash-ochre reads beige, a magenta accent is loud; chalk-tomato and oxblood pass');

const TRADES = [
  ['place', 'restaurant', 'Website for Osteria Lume, a wine bar and pasta kitchen.', false],
  ['place', 'hotel', 'Website for Haus am Deich, a guesthouse on the dyke.', true],
  ['place', 'bakery', 'Website for Korn, a sourdough bakery.', false],
  ['service', 'architecture', 'Website for Atelier Ronne, a small architecture practice in Aarhus.', true],
  ['service', 'law', 'Website for Brandt, a law firm for tenants.', true],
  ['service', 'clinic', 'Website for Fjord Physio, a physiotherapy clinic.', true],
  ['service', 'agency', 'Website for Loud Hands, a brand design agency.', false],
  ['product', 'consumer-product', 'Website for Halde, stoneware plates and bowls.', false],
];
// the family each brief's palettes must fit (fix-38 item 2; Halde's stoneware is handmade goods)
const FAMILY = { restaurant: 'food', hotel: 'places', bakery: 'food', architecture: 'creative', law: 'professional', clinic: 'care', agency: 'creative', 'consumer-product': 'handmade' };
const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmp, { recursive: true });
const dir = fs.mkdtempSync(path.join(tmp, 'palette-deal-'));
const bad = [], seen = {};
try {
  for (let i = 0; i < 40; i++) {
    const [page, trade, brief, calm] = TRADES[i % TRADES.length];
    const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'deal', '--page', page, '--trade', trade, '--brief', brief, '--no-record'], { cwd: dir, encoding: 'utf8', timeout: 60000, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    const id = (out.match(/^PALETTES[^\n]*\n {2}(\S+)/m) || [])[1];
    const p = palettes.find((x) => x.id === id);
    assert(p, 'no palette printed for ' + trade + ':\n' + out.slice(0, 400));
    seen[trade] = [...(seen[trade] || []), id];
    const fam = FAMILY[trade] || '';
    if (fam && !(p.fits || []).includes(fam)) bad.push(trade + ': ' + id + ' does not fit ' + fam + ' (fits ' + (p.fits || []).join(', ') + ')');
    if (beige(p)) bad.push(trade + ': ' + id + ' reads beige');
    if (calm && loud(p.accent)) bad.push(trade + ': ' + id + ' has a loud accent ' + p.accent + ' on a calm trade');
  }
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
assert.deepEqual(bad, [], 'palettes the deal must not hand:\n' + bad.join('\n'));
ok('40 deals over eight trades: no beige ground, no loud accent on a calm trade\n    ' + Object.entries(seen).map(([k, v]) => k + ': ' + [...new Set(v)].join(', ')).join('\n    '));
// the colour idea by trade: no whole screen in a colour the trade does not wear (fix-38 item 2)
const sd = await import(pathToFileURL(path.join(skill, 'scripts', 'scene-deal.mjs')).href);
assert(!sd.blockSuits('handmade', '#cf0a9f') && !sd.blockSuits('food', '#08809f') && !sd.blockSuits('handmade', '#0a42d1'), 'magenta, teal and electric blue are no blocks for handmade goods or food');
assert(sd.blockSuits('handmade', '#a3472b') && sd.blockSuits('food', '#4f6238') && sd.blockSuits('food', '#cd2a0a') && sd.blockSuits('software', '#0a18d1'), 'terracotta, moss and tomato are; software may go electric');
for (let i = 0; i < 40; i++) for (const [fit, accent] of [['handmade', '#cf0a9f'], ['food', '#08809f'], ['food', '#0a42d1']]) {
  const c = sd.dealColour({ page: i % 2 ? 'place' : 'product', brief: 'x', seed: 'c' + i, fit, palette: { bg: '#fdfdfd', accent, tags: ['two-tone'] } });
  assert.notEqual(c.id, 'colour-blocks', fit + ' with ' + accent + ' was dealt colour blocks (seed c' + i + ')');
}
ok('colour blocks only in a colour the trade wears: never magenta, teal or electric blue for handmade goods or food (120 deals)');
console.log('palette-deal: all checks passed');

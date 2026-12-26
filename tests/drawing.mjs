// The drawing generators (tools/draw.mjs) and the static drawing checks (scripts/svg-quality.mjs). No browser.
//   node tests/drawing.mjs
// 1. every preset of every kind generates, wide and tall, on a light and a dark palette, and is deterministic by seed;
// 2. every drawing is named (role, aria-label, title), carries its kind, has no NaN, no network URL, no gradient,
//    and stays under 120 KB;
// 3. every drawing passes svg-quality; scenes, maps and marks crop to their box (slice);
// 4. svg-quality fires on a blob, an unnamed drawing, six stroke widths and a drawing beside a photograph, and is
//    quiet on an icon and on a mark pattern beside a photograph;
// 5. the CLI lists, writes a file, writes a CSS tile for a mark, and refuses an unknown preset.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const skill = fileURLToPath(new URL('../skills/taste-skill/', import.meta.url));
const { kinds } = await import(pathToFileURL(join(skill, 'tools', 'draw.mjs')).href);
const { checkSvgQuality } = await import(pathToFileURL(join(skill, 'scripts', 'svg-quality.mjs')).href);
const palettes = JSON.parse(readFileSync(join(skill, 'library', 'palettes.json'), 'utf8'));
const pick = id => palettes.find(p => p.id === id);
const light = pick('linen-harbour'), dark = pick('blue-black-cornflower');
assert.ok(light && dark, 'the two test palettes exist');

let count = 0;
for (const [kind, mod] of Object.entries(kinds)) {
  assert.ok(mod.presets.length, kind + ' has presets');
  for (const preset of mod.presets) for (const palette of [light, dark]) for (const ratio of ['wide', 'tall']) {
    const o = { preset, palette, seed: 4, ratio, places: 'Workshop,Market hall,Quay', initials: 'HK' };
    const { svg } = mod.generate(o), at = `${kind} ${preset} ${palette.id} ${ratio}`;
    assert.equal(svg, mod.generate(o).svg, at + ': same seed, same drawing');
    assert.match(svg, /^<svg [^>]*role="img"[^>]*aria-label="[^"]{12,}"/, at + ': named');
    assert.match(svg, /<title>[^<]{12,}<\/title>/, at + ': title');
    assert.ok(svg.includes(`data-draw="${kind}"`), at + ': kind');
    assert.ok(!/NaN|undefined|Infinity/.test(svg), at + ': no NaN or undefined');
    assert.ok(!/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(svg), at + ': no network URL');
    assert.ok(!/Gradient|<filter|<image/.test(svg), at + ': flat tones only');
    assert.ok(svg.length < 120000, at + ': under 120 KB (' + svg.length + ')');
    if (kind !== 'object') assert.ok(svg.includes('preserveAspectRatio="xMidYMid slice"'), at + ': crops to its box');
    const q = checkSvgQuality(svg);
    assert.equal(q.drawings, 1, at + ': read as one drawing');
    assert.deepEqual(q.findings.filter(f => f.level === 'FAIL'), [], at + ': passes svg-quality');
    count++;
  }
  if (kind === 'scene' || kind === 'map') assert.notEqual(mod.generate({ preset: mod.presets[0], palette: light, seed: 1 }).svg, mod.generate({ preset: mod.presets[0], palette: light, seed: 2 }).svg, kind + ': the seed changes the composition');
}

// the checks
const ids = html => checkSvgQuality(html).findings.map(f => f.id);
const blob = '<svg viewBox="0 0 300 200" aria-label="A stone on the shore"><path d="M40 100C40 40 260 40 260 100C260 170 40 170 40 100Z" fill="#888"/><path d="M90 90C90 70 130 70 130 90C130 110 90 110 90 90Z" fill="#aaa"/></svg>';
assert.ok(ids(blob).includes('blob'), 'a blob is caught');
assert.ok(ids(blob.replace(' aria-label="A stone on the shore"', '')).includes('unnamed'), 'an unnamed drawing is caught');
const weights = '<svg viewBox="0 0 300 200" aria-label="A plan of the workshop">' + [.5, 1, 1.5, 2, 3, 4].map((w, i) => `<path d="M10 ${20 + i * 20}H290" stroke="#111" stroke-width="${w}"/>`).join('') + '</svg>';
assert.ok(ids(weights).includes('stroke-weights'), 'six stroke widths are caught');
const sceneSvg = kinds.scene.generate({ preset: 'shore', palette: light, seed: 1 }).svg, markSvg = kinds.mark.generate({ preset: 'field', palette: light, initials: 'HK' }).svg;
assert.ok(ids(sceneSvg + '<img src="img/harbour.jpg" alt="The harbour">').includes('drawing-with-photo'), 'a scene beside a photograph is caught');
assert.deepEqual(ids(markSvg + '<img src="img/harbour.jpg" alt="The harbour">'), [], 'a mark pattern may accompany photographs');
assert.equal(checkSvgQuality('<svg viewBox="0 0 24 24"><path d="M2 2C9 2 9 9 2 9Z"/><path d="M4 4h4"/></svg>').drawings, 0, 'icons are not drawings');
// Attributes may be single-quoted or unquoted, as hand-written HTML often is.
const single = weights.replaceAll('"', "'");
assert.equal(checkSvgQuality(single).drawings, 1, 'single-quoted attributes: read as one drawing');
assert.ok(ids(single).includes('stroke-weights'), 'single-quoted attributes: six stroke widths are caught');
const singleBlob = blob.replaceAll('"', "'");
assert.ok(ids(singleBlob).includes('blob'), 'single-quoted attributes: a blob is caught');
assert.ok(ids(singleBlob.replace(" aria-label='A stone on the shore'", '')).includes('unnamed'), 'single-quoted attributes: an unnamed drawing is caught');
const unquoted = '<svg width=300 height=200 aria-label=Workshop><path d="M10 20H290"/><path d="M10 40C40 40 60 60 10 80"/></svg>';
assert.equal(checkSvgQuality(unquoted).drawings, 1, 'unquoted attributes: read as one drawing');
assert.deepEqual(ids(unquoted.replace(' aria-label=Workshop', '')), ['unnamed'], 'unquoted attributes: an unnamed drawing is caught');

// the CLI
const base = process.env.TASTE_SKILL_TMP || tmpdir(); mkdirSync(base, { recursive: true });
const dir = mkdtempSync(join(base, 'drawing-'));
try {
  const cli = join(skill, 'tools', 'draw.mjs'), run = a => execFileSync(process.execPath, [cli, ...a], { encoding: 'utf8' });
  const list = run(['list']);
  for (const kind of Object.keys(kinds)) assert.ok(list.includes(kind + ': '), 'list names ' + kind);
  run(['make', 'scene', '--preset', 'street', '--palette', 'linen-harbour', '--out', join(dir, 'street.svg')]);
  assert.match(readFileSync(join(dir, 'street.svg'), 'utf8'), /data-draw="scene"/);
  run(['make', 'mark', '--preset', 'mirror', '--initials', 'RS', '--colours', '#f6f1e8,#1b1b1b,#b2401f', '--out', join(dir, 'mark.css')]);
  assert.match(readFileSync(join(dir, 'mark.css'), 'utf8'), /^\.draw-mark-mirror\{background:url\("data:image\/svg\+xml,/);
  const bad = spawnSync(process.execPath, [cli, 'make', 'scene', '--preset', 'nope', '--palette', 'linen-harbour'], { encoding: 'utf8' });
  assert.equal(bad.status, 1); assert.match(bad.stderr, /Unknown scene preset/);
  const quoted = join(dir, 'quoted.svg');
  writeFileSync(quoted, single);
  const sq = spawnSync(process.execPath, [join(skill, 'scripts', 'svg-quality.mjs'), quoted], { encoding: 'utf8' });
  assert.equal(sq.status, 1); assert.match(sq.stdout, /stroke-weights/); assert.match(sq.stdout, /SVG-QUALITY: 1 drawing/);
} finally { rmSync(dir, { recursive: true, force: true }); }

console.log(`drawing: ${count} drawings from ${Object.values(kinds).reduce((n, m) => n + m.presets.length, 0)} presets, checks and CLI pass`);

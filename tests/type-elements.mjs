// type-elements: the text treatments kit (assets/type), type.mjs pick/make and the drawn wordmark (lib/font.mjs).
// The wordmark part reads a TrueType face the system has (Arial, DejaVu Sans, Liberation Sans); without one it is skipped.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const skill = fileURLToPath(new URL('../skills/taste-skill/', import.meta.url));
const kit = path.join(skill, 'assets', 'type');
const T = await import(pathToFileURL(path.join(skill, 'scripts', 'type.mjs')).href);
const { readFont } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'font.mjs')).href);
let n = 0;
const ok = (c, m) => { assert(c, m); n++; };

// 1. the kit: every treatment has its CSS block, the cut ones are gone, the wordmark leads
const ix = JSON.parse(fs.readFileSync(path.join(kit, 'index.json'), 'utf8'));
const css = fs.readFileSync(path.join(kit, 'type.css'), 'utf8'), js = fs.readFileSync(path.join(kit, 'type.js'), 'utf8');
ok(ix.budget === 2 && ix.treatments[0].id === 'wordmark', 'budget 2, wordmark first');
ok(ix.treatments.length <= 22, 'few treatments');
for (const t of ix.treatments) {
  ok(T.cssBlock(t.id), `${t.id}: a @tt block in type.css`);
  ok(t.says && t.when && t.never && t.fits, `${t.id}: says, when, never, fits`);
}
for (const id of Object.keys(ix.cut || {})) {
  ok(!css.includes(`@tt ${id} */`), `${id} cut from type.css`);
  ok(!ix.treatments.some((t) => t.id === id), `${id} cut from index.json`);
}
ok(!/tt-swap|tt-marquee|data-tt-count/.test(js + css), 'no swap, marquee or counter left in the kit');
ok(!/—/.test(css + js + JSON.stringify(ix)), 'no em dashes');

// 2. pick: at most two show treatments, the wordmark first where it fits, never two of one group or moment
for (const page of ['place', 'product', 'service', 'software', 'tech', 'gaming']) {
  const r = T.pick({ page, brief: 'fresh pasta, 12 hours, notes and a studio' });
  ok(r.shows.length >= 1 && r.shows.length <= 2, `${page}: one or two show treatments`);
  ok(r.shows[0].id === 'wordmark', `${page}: the wordmark leads`);
  const g = r.shows.map((s) => ix.treatments.find((t) => t.id === s.id).group);
  ok(new Set(g).size === g.length, `${page}: different groups`);
}

// 3. the wordmark from a system face
const faces = ['C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', '/Library/Fonts/Arial.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf'];
const face = faces.find((f) => fs.existsSync(f));
if (!face) console.log('type-elements: no system TrueType face found, the wordmark part is skipped');
else {
  const font = readFont(fs.readFileSync(face));
  ok(font.upm > 0 && font.glyphOf(97) > 0, 'reads the face (cmap)');
  const plain = T.wordmark(font, { name: 'Lime Hill' });
  ok(/^<svg [^>]*viewBox="0 0 [\d.]+ [\d.]+"/.test(plain.svg) && plain.svg.includes('aria-label="Lime Hill"') && plain.svg.includes('role="img"'), 'an SVG with a viewBox and its name');
  ok(/<path fill="currentColor" d="M[\d.]+ [\d.]+/.test(plain.svg) && !/NaN|undefined/.test(plain.svg), 'outlines as path data');
  const tight = T.wordmark(font, { name: 'Lime Hill', track: '-0.04' });
  ok(tight.width < plain.width, 'negative tracking makes it narrower');
  const joined = T.wordmark(font, { name: 'Lime Hill', join: 'Hi' });
  ok(joined.width < plain.width, 'a join pulls the pair together');
  const dot = T.wordmark(font, { name: 'Lime Hill', dot: 'i=disc' });
  ok(dot.marks === 1 && dot.svg.includes('var(--wm-mark,currentColor)'), 'the dot of the i becomes a form in --wm-mark');
  const mark = T.wordmark(font, { name: 'Lime Hill', mark: 'e=ring' });
  ok(mark.marks === 1 && /A[\d.]+ [\d.]+ 0 1 0/.test(mark.svg), 'a letter becomes a ring');
  const cut = T.wordmark(font, { name: 'Lime Hill', cut: 'all@0.4' });
  ok(cut.svg.includes('<mask id="wm-cut-lime-hill"') && cut.svg.includes('mask="url(#wm-cut-lime-hill)"'), 'a cut is a mask');
  assert.throws(() => T.wordmark(font, { name: 'Lime', mark: 'z=disc' }), /not in the name/); n++;
  assert.throws(() => T.wordmark(font, { name: 'Lime', mark: 'L=star' }), /no form/); n++;
  ok(T.findTarget([...'Halde Hall'], 'H#2') === 6, 'targets count occurrences');
}

// 4. the reference and its pointers
const ref = fs.readFileSync(path.join(skill, 'references', 'type-elements.md'), 'utf8');
ok(ref.includes('type.mjs wordmark') && !/—/.test(ref), 'type-elements.md explains the wordmark');
ok(fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8').includes('type-elements.md'), 'SKILL.md points to it');
ok(T.googleCss('Bricolage Grotesque', { weight: 800, opsz: 96 }).endsWith('family=Bricolage+Grotesque:opsz,wght@96,800'), 'Google Fonts axes in order');
console.log(`type-elements: ${n} checks passed${face ? '' : ' (wordmark skipped)'}`);

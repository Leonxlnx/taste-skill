import assert from 'node:assert/strict';
import { pigment } from '../skills/taste-skill/scripts/lib/pigment.mjs';

// Independent WCAG 2 luminance check, with no rounding before comparison.
function luminance(c) {
  const values = c.slice(1).match(/../g).map(s => parseInt(s, 16) / 255);
  return values.reduce((total, x, i) => total + [.2126, .7152, .0722][i] *
    (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), 0);
}
function ratio(a, b) {
  const x = luminance(a) + .05, y = luminance(b) + .05;
  return Math.max(x, y) / Math.min(x, y);
}

let surfaces = 0;
function check(view, {ink, accent}) {
  surfaces++;
  const {paper, action, label, hover, active} = view;
  const msg = JSON.stringify(view);
  for (const c of Object.values(view)) assert.match(c, /^#[a-f0-9]{6}$/);
  if (ink && ratio(ink, paper) >= 4.5) assert.equal(view.ink, ink, msg);
  assert.equal(action, accent || view.ink, msg);
  if (ratio(paper, action) >= 4.5) assert.equal(view.link, action, msg);
  for (const c of [view.ink, view.muted, view.link]) assert(ratio(c, paper) >= 4.5, msg);
  assert(ratio(view.muted, paper) <= ratio(view.ink, paper), msg);
  for (const c of [view.edge, view.focus]) assert(ratio(c, paper) >= 3, msg);
  for (const c of [action, hover, active]) assert(ratio(c, label) >= 4.5, msg);
  assert.equal(new Set([action, hover, active]).size, 3, msg);
  assert((luminance(hover) - luminance(action)) * (luminance(active) - luminance(hover)) > 0, msg);
}

function exercise(input) {
  const out = pigment(input);
  const {base, alternate, light, dark, accent} = out;
  assert.equal(accent, input.accent ?? null);
  if (input.paper) assert.equal(base.paper, input.paper);
  if (input.alt) assert.equal(alternate.paper, input.alt);
  assert(ratio(light.paper, '#000000') >= ratio(light.paper, '#ffffff'));
  assert(ratio(dark.paper, '#ffffff') > ratio(dark.paper, '#000000'));
  assert(base === light || base === dark);
  for (const view of new Set([base, alternate, light, dark])) check(view, input);
  return out;
}

for (const key of ['paper', 'ink', 'alt', 'accent']) {
  for (const value of ['red', 'fff', '#ff', '#abcd', '#12345678', '#ff0;', '#aac}body{', false, null, [], 42])
    assert.throws(() => pigment({[key]: value}), TypeError);
}
assert.throws(() => pigment({dark: 'false'}), TypeError);
assert.deepEqual(pigment(), pigment({}));
const short = pigment({paper:'#AbC', ink:'#030', accent:'#F90', alt:'#A53', dark:true});
assert.equal(short.base.paper, '#aabbcc');
assert.equal(short.base.ink, '#003300');
assert.equal(short.accent, '#ff9900');
assert.equal(short.alternate.paper, '#aa5533');
assert.deepEqual(short, pigment({paper:'#aabbcc', ink:'#003300', accent:'#ff9900', alt:'#aa5533'}));

const yellow = exercise({paper:'#ffffff', accent:'#ffff00', ink:'#eeeeee', alt:'#f0f0f0'});
assert.equal(yellow.base.label, '#000000');
assert.notEqual(yellow.base.edge, yellow.accent);
assert.notEqual(yellow.base.ink, '#eeeeee');
assert.match(yellow.css, /@media screen and \(forced-colors: none\)/);
assert(!yellow.css.includes(':root'));
for (const [view, scope] of [[yellow.base, '.ts-pigment'], [yellow.alternate, '.ts-pigment .ts-inverse']]) {
  const css = yellow.css.split(':where(' + scope + ') {')[1].split('}')[0];
  for (const [name, value] of Object.entries(view)) assert(css.includes('--ts-' + name + ': ' + value + ';'));
}
for (const dark of [true, false]) {
  const out = exercise({dark});
  assert.equal(out.base, dark ? out.dark : out.light);
  for (const view of [out.light, out.dark]) {
    for (const color of Object.values(view)) assert.match(color, /^#(..)\1\1$/);
  }
}
for (const accent of ['#ff5500', '#0afe00', '#0000ff', '#e100ff', '#030303', '#ffff00'])
  exercise({paper: accent, ink: accent, accent, alt:'#111111'});
for (let n = 0; n < 256; n++) {
  const c = '#' + n.toString(16).padStart(2, '0').repeat(3);
  exercise({paper:c, accent:c, ink:c});
}

let seed = 0x261cab;
function color() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return '#' + (seed >>> 8).toString(16).padStart(6, '0');
}
for (let i = 0; i < 2000; i++) {
  const opts = {paper:color(), ink:color(), accent:color(), alt:color()};
  if (i % 7 === 0) delete opts.accent;
  if (i % 9 === 0) delete opts.ink;
  const result = exercise(opts);
  if (i % 100 === 0) assert.deepEqual(result, pigment(opts));
}
console.log('ok - 2,000 deterministic cases, grayscale sweep, vivid fills, preserved inputs, ' + surfaces + ' surfaces');

// node tests/look.mjs [--no-browser] — use only a private folder and the skill's browser.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import { createConnection } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as pause } from 'node:timers/promises';
import { serveFolder } from '../skills/taste-skill/scripts/lib/serve.mjs';
import { runCheck } from './run-check.mjs';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { checkBalance } from '../skills/taste-skill/scripts/lib/look-balance.mjs';
import { checkFinish } from '../skills/taste-skill/scripts/lib/look-finish.mjs';
import { checkDivisions } from '../skills/taste-skill/scripts/lib/look-divisions.mjs';
import { checkSpace } from '../skills/taste-skill/scripts/lib/look-space.mjs';
import { inspectPage, move } from '../skills/taste-skill/scripts/lib/look-page.mjs';
import { readTask } from '../skills/taste-skill/scripts/lib/look-task.mjs';
import { collectAssets, drawFilm } from '../skills/taste-skill/scripts/lib/look-assets.mjs';
import { sheet, positions, quietHolds, lightPattern, compareLayouts, partial, summarize } from '../skills/taste-skill/scripts/lib/look-report.mjs';

// Reporting a partial run should never print user content or label a pass.
assert.equal(partial([{width:320,findings:[]}]),'');
const incomplete=partial([
  {width:390,findings:[{level:'fix',what:'PrivateName',where:'PrivateName'}]},
  {width:320,findings:[],tasks:[{reflow:[{standard:32,extra:27,across:{y:1523,where:'PrivateName'}}]}]}
],[{width:320,findings:[],reflow:[{standard:20,extra:0,clipped:{y:114}}]}]);
assert.match(incomplete,/Partial findings only/);
assert.match(incomplete,/320px at 32px type 27px too wide near 1523px/);
assert.match(incomplete,/also-1 at 20px type clipped/);
assert(!incomplete.includes('PrivateName'));

for (const length of [0, 1, 200, 1200, 4300, 50000, 1e7]) {
  for (const phone of [true, false]) for (const strip of [true, false]) {
    const points = positions(880, length, phone, strip);
    assert.equal(points[0], 0);
    assert.equal(points.at(-1), length);
    assert(points.slice(1).every((v, i) => v > points[i]));
    assert(points.length <= (strip ? 21 : 9));
  }
}

// Distinguish a long visually unchanging hold from a blank, a changed subject or slow
// movement. These are tiny synthetic RGB samples, never project content.
const grid = (shift = 0, span = 130) => Buffer.from(Array.from({ length: 64 }, (_, n) =>
  [30 + shift + (n % 2) * span, 70 + shift, 112 + shift, 255]).flat()).toString('base64');
const hold = [0, 400, 800, 1200, 1600].map(y => ({ y, box: [0, 0, 1, 0.6], grid: grid() }));
const spans = points => quietHolds(points, 1000);
assert.deepEqual(spans(hold), [{ from: 0, to: 1600 }]);
assert.deepEqual(spans(hold.slice(0, 3)), []);
assert.deepEqual(spans(hold.map(f => ({ ...f, grid: grid(0, 1) }))), [], 'uniform field');
assert.deepEqual(spans(hold.map((f, i) => ({ ...f, grid: grid(i * 3) }))), [], 'slow change adds up');
assert.deepEqual(spans(hold.map((f, i) => i === 2 ? { ...f, box: null } : f)), [], 'hold released');
assert.deepEqual(spans(hold.map((f, i) => i === 2 ? { ...f, box: [0.2, 0, 0.8, 0.6] } : f)), [], 'camera moved');
assert.deepEqual(spans(hold.map((f, i) => ({ ...f, y: i * 2300 }))), [], 'large unsampled gap');
assert.deepEqual(spans([hold[0], hold[0], hold[3]]), [], 'snap position repeated');

const twin = [{ width: 1440, shape: { media: [0, 0, 100, 91], heading: [3, 60, 75, 12], action: [3, 85, 15, 5] } }];
assert(compareLayouts(twin, twin).inspect, 'same composition');
assert(!compareLayouts(twin, [{ width: 1440, shape: { ...twin[0].shape, media: [55, 20, 45, 80] } }]).inspect);
const sparse = [{ width: 1440, shape: { heading: [0, 0, 25, 30], media: null, action: null, rhythm: [] } }];
assert(!compareLayouts(sparse, sparse).inspect, 'missing evidence cannot prove repetition');
assert(!compareLayouts(twin, [{ width: 1440, shape: { heading: 'xyz', media: true } }]).inspect);
// A full-bleed photograph can also be the button that opens its viewer.
// Matching one rectangle twice in a row is not a repeated composition.
const linkedShot = (width, heading, media, action = media) => ({ width, shape: { heading, media, action } });
const mountain = [
  linkedShot(1440, [2, 9, 89, 22], [26, 9, 69, 74]),
  linkedShot(390, [3, 12, 86, 6], [0, 12, 100, 31]),
  linkedShot(320, [3, 12, 86, 6], [0, 11, 100, 31])
];
const course = [linkedShot(390, [5, 77, 90, 10], [0, 15, 100, 31]), linkedShot(320, [5, 78, 90, 11], [0, 16, 100, 32])];
assert(!compareLayouts(mountain, course).inspect);
assert(!compareLayouts(course, mountain).inspect);
const newCut = [
  linkedShot(1440, [3, 10, 93, 16], [28, 8, 69, 73]),
  linkedShot(390, [4, 12, 96, 6], [0, 11, 100, 31])
];
const repeats = compareLayouts(mountain, newCut);
assert(repeats.inspect);
assert.deepEqual(repeats.matches.map(m => m.features), [['heading', 'media'], ['heading', 'media']]);
// Equally positioned colors alone cannot establish a recurring silhouette.
const pattern = (reverse, color, background = 36) => {
  const rgba = Buffer.alloc(60 * 40 * 4);
  for (let i = 0; i < 2400; i++) {
    const x = i % 60;
    const colored = (reverse ? x < 20 : x >= 40) && i > 600;
    rgba.set([...(colored ? color : [background, background, background]), 255], i * 4);
  }
  return lightPattern(rgba);
};
const citrus = [240, 158, 33];
const demo = (flip, extra = {}) => [{ width: 1440, shape: {
  heading: [flip ? 65 : 5, 25, 30, 12], ...pattern(flip, citrus), ...extra
} }];
const scene = (heading, extra = {}) => [{ width: 1440, shape: {
  heading, tones: [24, 26, 28, 26, 24, 24, 15, 18, 18, 17, 15, 16, 11, 12, 14, 14, 8, 9, 4, 5, 8, 9, 4, 8],
  media: [0, 0, 100, 100], ...extra
} }];
const landscape = scene([3, 10, 92, 12]);
const shorter = [4, 3, 44, 24];
assert.match(compareLayouts(landscape, scene(shorter, { media: [0, 6, 100, 94] })).reason, /pattern of light/);
assert(!compareLayouts(landscape, scene(shorter, { tones: Array(24).fill(22) })).inspect);
assert(!compareLayouts(landscape, scene([4, 67, 44, 24])).inspect);
assert(!compareLayouts(landscape, scene(shorter, { media: [0, 9, 100, 44] })).inspect);
const layout = demo(false);
const mirrored = compareLayouts(layout, demo(true));
assert.equal(layout[0].shape.tones.length, 24);
assert.equal(layout[0].shape.accent, 1);
assert(mirrored.inspect && /Mirrored/.test(mirrored.reason));
assert(!compareLayouts(layout, demo(true, pattern(true, [20, 72, 254]))).inspect, 'different ink');
assert(!compareLayouts(layout, demo(true, pattern(true, citrus, 228))).inspect, 'different field');
assert(!compareLayouts(layout, demo(true, { tones: [7] })).inspect, 'incomplete data');
assert(!compareLayouts(layout, demo(true, { tones: Array(24).fill(5) })).inspect, 'flat field');
assert(!compareLayouts(layout, demo(true, { heading: [26, 22, 40, 12] })).inspect, 'different anchor');
assert(!compareLayouts(layout, demo(true, { heading: 'malformed' })).inspect);
assert.equal(pattern(true, [68, 61, 58]).accent, null, 'gray carries no hue evidence');
const plain = Array(24).fill(30);
const repeated = compareLayouts(demo(false, { question: true }), demo(false, { question: true, tones: plain }));
assert(repeated.inspect && /question/.test(repeated.reason));
assert(!compareLayouts(layout, demo(false, { question: true, tones: plain })).inspect, 'shared color alone');
const question = { question: true, numbered: true };
const repaint = demo(false, { ...question, accent: 5, heading: [7, 18, 38, 17] });
assert.match(compareLayouts(demo(false, question), repaint).reason, /numerical question/);
assert(!compareLayouts(demo(false, { question: true }), repaint).inspect, 'one number and a new palette');
assert(!compareLayouts(demo(true, question), repaint).inspect, 'a different anchor and palette');
const report = { heading: [5, 13, 52, 8], media: [28, 60, 66, 17], rhythm: [21, 42, 48], accent: 8 };
const peer = { heading: [5, 13, 38, 6], media: [28, 55, 67, 18], rhythm: [18, 42, 43], accent: 8 };
const checkGrid = diff => compareLayouts([{ width: 1440, shape: report }], [{ width: 1440, shape: { ...peer, ...diff } }]);
assert.match(checkGrid({}).reason, /alignment/);
for (const diff of [{ heading: [14, 14, 38, 6] }, { media: null }, { accent: null }, { rhythm: [40, 42, 43] }])
  assert(!checkGrid(diff).inspect, 'avoid treating common grid parts as proof');
// Compare how a subject and title move together between matched viewports.
// The first two desktop titles break on different lines. Neither page has a dominant hue.
const duo = (d, p, height = 844) => [
  { width: 1440, height: 900, shape: d }, { width: 390, height, shape: p }
];
const exhibit = duo(
  { heading: [0, 40, 100, 13], media: [34, 12, 32, 77] },
  { heading: [5, 9, 89, 6], media: [14, 22, 72, 50] }
);
const flanked = { heading: [4, 57, 92, 8], media: [33, 9, 33, 80] };
const framed = { heading: [5, 8, 90, 5], media: [5, 27, 75, 53] };
assert.match(compareLayouts(exhibit, duo(flanked, framed)).reason, /central work/);
assert.match(compareLayouts(duo(flanked, framed), exhibit).reason, /central work/);
assert(!compareLayouts(exhibit, duo(flanked, { ...framed, media: [5, 0, 75, 53] })).inspect);
assert(!compareLayouts(exhibit, duo({ ...flanked, heading: [4, 1, 92, 8] }, framed)).inspect);
const leftTitle = { heading: [5, 28, 33, 11], media: [41, 18, 54, 43] };
const newType = { heading: [5, 19, 28, 25], media: [36, 16, 59, 40] };
const compact = { heading: [4, 20, 90, 8], media: [5, 29, 90, 21] };
const short = { heading: [5, 15, 66, 6], media: [6, 31, 88, 23] };
const originalPair = duo(leftTitle, compact);
const comparePair = (d, p, height) => compareLayouts(originalPair, duo(d, p, height));
assert.match(comparePair(newType, short).reason, /split/);
assert.match(compareLayouts(duo(newType, short).reverse(), originalPair).reason, /split/);
assert(!comparePair(newType, short, 740).inspect, 'different phone heights');
assert(!comparePair(newType, { ...short, media: [5, 0, 90, 40] }).inspect, 'subject above title');
assert(!comparePair({ ...newType, media: [4, 55, 92, 40] }, short).inspect, 'different use of desktop');
for (const media of [true, null, [], [5, 29, 89], [5, 29, 89, '20'], [5, 29, 0, 21]]) {
  assert(!comparePair(newType, { ...short, media }).inspect, 'missing or malformed photo');
}
// The subject can extend past a different edge on the phone, even when
// both pages put the same large title and visual in the same places.
const cutaway = duo(
  { heading: [59, 23, 36, 19], media: [0, 9, 59, 71] },
  { heading: [5, 10, 90, 11], media: [-4, 43, 108, 38] }
);
const zoomed = (desk, phone) => duo(
  { heading: [57, 25, 37, 20], media: [-1, 7, 61, 85], ...desk },
  { heading: [6, 12, 89, 12], media: [22, 45, 112, 46], ...phone }
);
assert.match(compareLayouts(cutaway, zoomed()).reason, /then stacked/);
assert.match(compareLayouts(zoomed().reverse(), cutaway).reason, /then stacked/);
for (const media of [null, [22, 10, 112, 46], [22, 46, 112, 21], [45, 45, 112, 46], [22, 45, 52, 46]]) {
  assert(!compareLayouts(cutaway, zoomed({}, { media })).inspect, 'phone position or scale changed');
}
for (const desk of [{ heading: [4, 25, 37, 20] }, { media: [0, 10, 61, 41] }, { media: [0, 7, 91, 85] },
  { heading: [57, 37, 37, 20] }, { media: [33, 7, 61, 85] }]) {
  assert(!compareLayouts(cutaway, zoomed(desk)).inspect, 'desktop placement changed');
}
assert(!compareLayouts(cutaway, zoomed({}, { heading: [5, 12, 66, 12] })).inspect, 'phone title changed');
const broad = { heading: [5, 16, 90, 10], media: [0, 30, 100, 40], accent: 1 };
const dark = { heading: [2, 13, 96, 12], media: [6, 40, 88, 44], accent: 6 };
const below = { heading: [5, 10, 90, 10], media: [0, 34, 100, 22] };
const cropped = { heading: [4, 12, 92, 11], media: [-40, 32, 180, 23] };
assert.match(compareLayouts(duo(broad, below), duo(dark, cropped)).reason, /wide visual/);
assert(!compareLayouts(duo(broad, below), duo(dark, { ...cropped, media: [5, 61, 90, 22] })).inspect);
// Same lead and flanking pieces. The titles, accent and page lengths differ.
// Match a wide horizontal strip even when its centre column changes and the
// phone views put text on opposite sides of the lead. Widths are percentages.
{
  const a = {heading:[6,81,39,13],media:[29,11,44,63],spread:[[4,11,24,63],[29,11,44,63],[74,11,22,63]]};
  const b = {heading:[5,79,51,14],media:[35,9,32,68],spread:[[2,9,32,68],[35,9,32,68],[68,9,30,68]]};
  const handset = {heading:[3,9,85,11],media:[0,28,100,54]};
  const late = {heading:[5,69,87,9],media:[0,7,100,56]};
  const one = (shape,width=1280) => ({width,height:840,shape});
  const match = (shape,width) => compareLayouts([one(a,width)],[one(shape,width)]);
  for (const width of [1024,1280,1440,1600]) {
    const x = compareLayouts([one(a,width),one(handset,390)],[one(b,width),one(late,390)]);
    assert(x.inspect);
    assert.match(x.reason,new RegExp(width+'px both open with 3 tall images'));
    const y = match(b,width);
    assert.equal(x.reason,y.reason);
    assert.equal(y.reason,compareLayouts([one(b,width)],[one(a,width)]).reason);
  }
  for(const delta of [
    {spread:null},{media:null},{heading:[5,20,51,14]},{heading:[49,79,44,14]},
    {heading:[5,79,22,4]},{heading:[NaN,73,56,13]},{spread:b.spread.slice(1)},
    {spread:b.spread.toReversed()},{spread:[undefined,...b.spread.slice(1)]},
    {spread:[b.spread[0],b.spread[1],[68,27,30,32]]},
    {spread:[[2,9,42,68],b.spread[1],b.spread[2]]},
    {spread:[[2,9,32,30],b.spread[1],b.spread[2]]}
  ]) assert(!match({...b,...delta}).inspect,JSON.stringify(delta));
  assert(!match(b,390).inspect);
}

const ab = { heading: [5, 12, 90, 7], media: [34, 27, 33, 66], spread: [[5, 36, 24, 49], [34, 27, 33, 66], [71, 36, 24, 49]] };
const ba = { heading: [4, 13, 27, 11], media: [33, 13, 34, 68], spread: [[4, 26, 27, 54], [33, 13, 34, 68], [69, 26, 27, 54]] };
const rowOfThree = duo(ab, { heading: [5, 17, 90, 9], media: [11, 36, 77, 45] });
const broadLead = { heading: [5, 13, 90, 9], media: [5, 35, 90, 52] };
const newRow = (spread, p = broadLead) => compareLayouts(rowOfThree, duo({ ...ba, spread }, p));
assert.match(newRow(ba.spread).reason, /visuals in a row/);
for (const spread of [undefined, [], [null, null, null], 5, [ab.media], ba.spread.slice(1),
  [ba.spread[0], 'image', ba.spread[2]], ba.spread.toReversed(), [...ba.spread, ba.media]])
  assert(!newRow(spread).inspect, 'different or missing visual row');
for (const media of [null, [5, 10, 90, 52], [5, 35, 90, 25], [0, 0, 100, 100], [5, 35, 51, 52]])
  assert(!newRow(ba.spread, { ...broadLead, media }).inspect, 'phone presentation changed');

// The art in one version covers the whole opening, in the other just its left
// half. Both put the actual weight of the picture on the left of the same words.
const curtain = { heading: [56, 18, 32, 34], media: [0, 0, 100, 98],
  tones: [13, 14, 13, 28, 28, 27, 12, 15, 14, 23, 20, 29, 14, 15, 14, 30, 29, 31, 19, 15, 15, 30, 30, 31] };
const half = { heading: [58, 20, 37, 32], media: [0, 16, 58, 59],
  tones: [28, 27, 26, 27, 29, 29, 14, 15, 22, 23, 19, 28, 19, 17, 16, 23, 27, 29, 30, 30, 30, 30, 30, 30] };
const drawn = duo(curtain, { heading: [5, 10, 49, 15], media: [0, 0, 100, 73] });
const across = (d, p) => compareLayouts(drawn, duo({ ...half, ...d }, { heading: [4, 12, 91, 17], media: [0, 40, 100, 29], ...p }));
assert.match(across().reason, /inside the frame/);
for (const tones of [undefined, 'unknown', [10], Array(24).fill(10), half.tones.toReversed(),
  half.tones.with(6, false), half.tones.map(v => v - 10)]) assert(!across({ tones }).inspect);
assert(!across({}, { heading: [5, 35, 91, 17] }).inspect);
assert(!across({ media: [5, 64, 90, 36] }).inspect);
assert(!across({}, { media: [0, 0, 100, 10] }).inspect);

// Repainted HTML demos. The widest row can sit next to a second object
// on a desktop. The same row can move down on a phone when the text wraps.
const rows = duo(
  { heading: [9, 18, 50, 18], action: [35, 60, 53, 5], media: null, accent: 1 },
  { heading: [5, 12, 90, 9], action: [9, 60, 82, 5], media: null }
);
const wide = { heading: [9, 16, 43, 18], action: [34, 52, 55, 5], media: null, accent: 7 };
const skinny = { heading: [5, 15, 80, 9], action: [9, 76, 83, 5], media: null };
const checkRow = (d, p) => compareLayouts(rows, duo({ ...wide, ...d }, { ...skinny, ...p }));
assert.match(checkRow().reason, /wide control/);
assert.match(compareLayouts(duo(wide, skinny).reverse(), rows).reason, /wide control/);
assert.match(compareLayouts(
  duo({ ...wide, action: [7, 62, 88, 6] }, skinny),
  duo({ ...wide, action: [7, 60, 60, 5] }, skinny)
).reason, /wide control/);
assert(!compareLayouts(rows, [duo(wide, skinny)[0]]).inspect);
for (const action of [undefined, null, [], [9, 56, 83], [9, 56, '83', 5], [9, 56, Infinity, 4],
  [9, 76, 83, 12], [9, 76, 39, 5], [9, 6, 83, 5], [9, 76, 210, 5]]) {
  assert(!checkRow({}, { action }).inspect, 'phone row missing, narrow, tall or above heading');
}
for (const change of [{ action: [8, 52, 80, 5] }, { action: [34, 75, 58, 5] }, { heading: [9, 14, 49, 7] },
  { heading: [34, 16, 43, 18] }, { media: [70, 0, 26, 40] }, { media: false }]) {
  assert(!checkRow(change).inspect, 'different desktop layout');
}
assert(!checkRow({}, { heading: [5, 22, 80, 9] }).inspect, 'different phone title alignment');
// The same sample can be a CSS drawing in one version and SVG in another.
// Require the entire title and button placement at both breakpoints.
const gradient = duo(
  { heading: [55, 27, 43, 20], media: null, action: [55, 65, 14, 6] },
  { heading: [5, 12, 89, 12], media: null, action: [5, 39, 46, 6] }
);
const svgArt = (d, p) => duo(
  { heading: [56, 25, 38, 21], media: [0, 8, 56, 77], action: [56, 63, 13, 6], ...d },
  { heading: [5, 12, 89, 12], media: [0, 47, 100, 40], action: [5, 40, 42, 6], ...p }
);
assert.match(compareLayouts(gradient, svgArt()).reason, /action underneath/);
assert.match(compareLayouts(svgArt(), gradient).reason, /action underneath/);
for (const action of [undefined, [5, 35, 44], [5, 51, 45, 6], [5, 39, 46, 2], [5, 39, NaN, 6]]) {
  assert(!compareLayouts(gradient, svgArt({}, { action })).inspect);
}
assert(compareLayouts(gradient, svgArt({ heading: [49, 25, 45, 21] })).inspect);
assert(!compareLayouts(gradient, svgArt({ heading: [48, 25, 45, 21] })).inspect);
assert(!compareLayouts(gradient, svgArt({ action: [56, 53, 12, 6] })).inspect);
assert(!compareLayouts(gradient, svgArt({}, { heading: [5, 10, 89, 8] })).inspect);

const message = summarize({ views: [], similarity: mirrored, elapsedMs: 200 }, 'out');
assert(!message.broken && message.message.includes('Mirrored') && !message.message.includes('No findings'));

const summary = summarize({ views: [320, 390].map(width => ({ width, findings:
  [{ level: 'review', code: 'eyebrow', where: 'h1', what: 'sample' }] })), elapsedMs: 200 }, 'out');
assert(!summary.broken);
assert.equal(summary.message.match(/eyebrow/g).length, 1);
assert.match(summary.message, /320\/390/);

const script = fileURLToPath(new URL('../skills/taste-skill/scripts/look.mjs', import.meta.url));
const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-look-'));
const run = async (args, wanted) => {
  const r = await runCheck([script, ...args], root, 165000);
  assert.equal(r.status, wanted, [args.join(' '), r.stderr, r.error, r.stdout].join('\n'));
  return r.stdout;
};
const base = path.join(root, '.taste-skill', 'look');
const title = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Comparison</title>';
const css = '<style>body{margin:0;font:18px Arial;background:#fff;color:#161616}h1{font-size:clamp(23px,5vw,62px);margin:0}section{padding:42px 4vw;min-height:80svh}button,input{padding:14px}section:nth-child(2){background:#173975;color:#fff}</style>';
const write = (name, body) => fs.writeFileSync(path.join(root, name), title + css + body);
const read = (name) => JSON.parse(fs.readFileSync(path.join(base, name, 'report.json')));
const images = (name, names = ['desktop', 'phone']) => {
  for (const f of ['story', ...names]) {
    const jpeg = fs.readFileSync(path.join(base, name, f + '.jpg'));
    assert.equal(jpeg.readUInt16BE(), 0xffd8);
    assert(jpeg.length > 2000, f + ' should have content');
  }
};
try {
  const usage = await run(['--help'], 0);
  assert.match(usage, /look\.mjs/);
  assert(usage.length < 2200, 'keep default help brief');
  for (const flag of ['kind','root','name','against','full','strip','assets','cover','task','motion','also','at','quick','slow','wait','json'])
    assert(usage.includes('--' + flag), flag + ' missing from help');
  assert.match(usage, /offline HTML.*no live actions/);
  assert.match(usage, /Page scripts can use the network/);
  const demo = usage.split(/\r?\n/).find(line => line.trim().startsWith('[["tap"'));
  fs.writeFileSync(path.join(root, 'example.json'), demo);
  assert.deepEqual(readTask(path.join(root, 'example.json')), [
    ['tap', '#edit'], ['see', 'dialog[open]', 'Shipping'], ['key', 'Escape'], ['see', '#edit:focus']
  ]);
  assert(!fs.existsSync(base));
  write('demo.html', '<h1>Test</h1>');
  for (const args of [
    ['https://outside.example/'], ['http://localhost@outside.example/'], ['data:text/html,test'],
    ['demo.html', '--slow=30'], ['demo.html', '--name', '../elsewhere'], ['demo.html', '--wait', 'NaN'],
    ['demo.html', '--root', 'other'], ['demo.html', '--against', 'demo.html'],
    ['demo.html', '--kind', 'missing'], ['demo.html', 'extra'],
    ['demo.html','--also','demo.html'], ['demo.html','--also','..\\demo.html'],
    ['demo.html','--also','../demo.html'], ['demo.html','--also','/demo.html'],
    ['demo.html','--also','example.json'], ['demo.html','--also','fake.htm'],
    ['demo.html','--also','http://localhost/page.html'], ['--assets','art','--also','demo.html'],
    ['http://localhost/','--also','detail.html'], ['demo.html','--also','%2e%2e/x.html'],
    ['demo.html',...Array(6).fill(['--also','a.html']).flat()],
    ['demo.html', '--at', '390', '--edges'], ['--assets', 'art', '--edges'],
    ['demo.html', '--at', '1280'], ['demo.html', '--at', '390', '--quick'],
    ['demo.html', '--at', '300x900/..'], ['demo.html', '--at', '0123x800'],
    ['demo.html', '--at', '279x580'], ['demo.html', '--at', '720x319'],
    ['demo.html', '--at', '1921x900'], ['demo.html', '--at', '375x1441']
  ]) await run(args, 2);
  assert(!fs.existsSync(path.join(root, 'elsewhere')));
  console.log('ok - bounded frames, measured similarity, CLI validation, no remote entry or unsafe report paths');
  const source = path.join(root, 'art');
  fs.mkdirSync(source);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="72" height="144"><circle cx="36" cy="72" r="32" fill="#534"/></svg>';
  const labels = ['arête.SVG', "a 'quoted' and quite unusually long local image name to fit in the sheet.svg"];
  for (const name of [...labels, '.hidden.svg', 'not-an-image.md']) fs.writeFileSync(path.join(source, name), svg);
  fs.mkdirSync(path.join(source, 'other.svg'));
  fs.writeFileSync(path.join(source, 'large.jpg'), '');
  fs.truncateSync(path.join(source, 'large.jpg'), 12 * 1024 * 1024 + 1);
  const { images: sources, omitted } = collectAssets(source);
  assert.equal(omitted, 2);
  assert.deepEqual(sources.map(im => im.name).sort(), labels.sort());
  for (const args of [['--assets', 'demo.html'], ['--assets', 'art', 'demo.html'], ['--assets', 'art', '--task', 'demo.json'],
    ['--assets', 'art', '--name', '../outside'], ['--assets', 'art', '--at', '320'], ['--assets', 'art', '--full'], ['--assets', 'art', '--json']]) await run(args, 2);
  for (const invalid of ['0:10,10,20,20', '1:2,2,2,2', '1:15,10,35', '1:00,-1,35,98',
    '1:12,60,61,57', '1:0,1,100,101', '1:0,0,100,90.2', '3:1,1,2,2', '1:0,0,100,90/path'])
    assert.throws(() => collectAssets(source, invalid), /--cover/);
  await run(['demo.html', '--cover', '1:1,2,3,4'], 2);
  assert.deepEqual(collectAssets(source, '2:0,0,100,100').cover.image, sources[1]);
  const many = path.join(source, 'batch');
  fs.mkdirSync(many);
  for (let i = 0; i < 29; i++) fs.writeFileSync(path.join(many, i + '.svg'), svg);
  assert.equal(collectAssets(many).images.length, 24);
  assert.equal(collectAssets(many).omitted, 5);
  const faces = path.join(root, 'faces');
  fs.mkdirSync(faces);
  const face = new URL('../skills/taste-skill/assets/exemplars/aster/fonts/hanken.woff2', import.meta.url);
  const fontName = "Personal 'type' archive.WOFF2";
  fs.copyFileSync(face, path.join(faces, fontName));
  for (const name of ['.hidden.ttf', '.other.otf', '.more.woff']) fs.writeFileSync(path.join(faces, name), 'hidden');
  assert.deepEqual(collectAssets(faces).fonts.map(f => f.name), [fontName]);
  fs.copyFileSync(face, path.join(many, '00.woff2'));
  const mixed = collectAssets(many);
  assert.equal(mixed.fonts.length, 1);
  assert.equal(mixed.images.length, 23);
  assert.equal(mixed.omitted, 6);
  const films = path.join(root, 'films');
  fs.mkdirSync(films);
  // Original synthetic VP8 sample. No footage or encoder needed at test time.
  // ffmpeg -f lavfi -i "color=black:s=32x18:r=1:d=8,geq=lum='if(eq(N,3),235,16+18*N)':cb=128:cr=128"
  //   -vf format=yuv420p -g 1 -b:v 32k -c:v libvpx -fflags +bitexact -flags:v +bitexact flash.webm
  const flash = Buffer.from(
    'GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAM7EU2bdLpNu4tTq4QVSalmU6yB' +
    'oU27i1OrhBZUrmtTrIHGTbuMU6uEElTDZ1OsggETTbuMU6uEHFO7a1OsggKm7AEAAAAAAABZAAAAAAAAAAAAAAAA' +
    'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' +
    'AAAAAAAAAAAAAAAVSalmoCrXsYMPQkBNgIRMYXZmV0GETGF2ZkSJiEC/QAAAAAAAFlSua8iuAQAAAAAAAD/XgQFz' +
    'xYgAAAAAAAAAAZyBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhDuaygDgkLCBILqBEpqBAlWwhFW5gQESVMNn0HNz' +
    'zWPAi2PFiAAAAAAAAAABZ8iYRaOHRU5DT0RFUkSHi0xhdmMgbGlidnB4Z8ihRaOIRFVSQVRJT05Eh5MwMDowMDow' +
    'OC4wMDAwMDAwMDAAH0O2dUDl54EAo6SBAACAMAIAnQEqIAASAABHCIWFiJmEiAICAAeQ88nA/v+rUICjpIED6IAw' +
    'AgCdASogABIAAEcIhYWImYSIAgIAB5DzycD+/3jWAKOkgQfQgDACAJ0BKiAAEgAARwiFhYiZhIgCAgAHkPPJwP7+' +
    '8zwAo6SBC7iAMAIAnQEqIAASAABHCIWFiJmEiAICAAeQ88nA/v+j3gCjo4EPoIAwAgCdASogABIAAEcIhYWImYSI' +
    'AgIAB5DzycD+/Iwgo6OBE4iAMAIAnQEqIAASAABHCIWFiJmEiAICAAeQ88nA/vYNwB9DtnXO54IXcKOjgQAAgDAC' +
    'AJ0BKiAAEgAARwiFhYiZhIgCAgAHkPPJwP7fVgCjo4ED6IAwAgCdASogABIAAEcIhYWImYSIAgIAB5DzycD+8EKA' +
    'HFO7a0CPu4+zgQC3iveBAfGCAWjwgQO7kLOCA+i3iveBAfGCAWjwgSm7kLOCB9C3iveBAfGCAWjwgU+7kLOCC7i3' +
    'iveBAfGCAWjwgXW7kLOCD6C3iveBAfGCAWjwgZu7kLOCE4i3iveBAfGCAWjwgcC7kLOCF3C3iveBAfGCAlPwgQS7' +
    'kLOCG1i3iveBAfGCAlPwgSk=', 'base64');
  const filmName = "Studio's private clip.WebM";
  fs.writeFileSync(path.join(films, filmName), flash);
  fs.writeFileSync(path.join(films, '.hidden.mp4'), flash);
  // Only serve the requested bytes. The browser also probes with a trailing
  // open range. A full response can play fine and still break every seek.
  const movie = path.join(films, filmName);
  const local = await serveFolder(root, { from: 5460, to: 5479 });
  try {
    const n = flash.length;
    const get = async (range, status, expected, span = null, opts = {}) => {
      const { method, file = movie, headers } = opts;
      // These probes test independent range requests. On a busy host the
      // previous idle socket can expire just as the client reuses it.
      const res = await fetch(local.url(file), { method, headers: { connection: 'close', ...(range && { range }), ...headers } });
      assert.equal(res.status, status, range);
      assert.equal(res.headers.get('content-range'), span);
      if (expected) {
        assert.equal(res.headers.get('accept-ranges'), 'bytes');
        assert.equal(Number(res.headers.get('content-length')), method === 'HEAD' ? n : expected.length);
        assert.deepEqual(Buffer.from(await res.arrayBuffer()), expected);
      } else await res.arrayBuffer();
    };
    await get(null, 200, flash);
    await get('bytes=0-', 206, flash, 'bytes 0-' + (n - 1) + '/' + n);
    await get('bytes=0-0', 206, flash.subarray(0, 1), 'bytes 0-0/' + n);
    await get('bytes=8-24', 206, flash.subarray(8, 25), 'bytes 8-24/' + n);
    await get('bytes=-3', 206, flash.subarray(-3), 'bytes ' + (n - 3) + '-' + (n - 1) + '/' + n);
    await get('bytes=21-99999999999999999999', 206, flash.subarray(21), 'bytes 21-' + (n - 1) + '/' + n);
    for (const range of ['bytes=-0', 'bytes=' + n + '-', 'bytes=99999999999999999999-'])
      await get(range, 416, Buffer.alloc(0), 'bytes */' + n);
    for (const range of ['frames=1-3', 'bytes=8-2', 'bytes=-', 'bytes=1-3,6-8'])
      await get(range, 200, flash);
    await get('bytes=0-9', 200, Buffer.alloc(0), null, { method: 'HEAD' });
    await get('bytes=0-9', 200, flash, null, { headers: { 'if-range': '"earlier"' } });
    await get('bytes=0-9', 404, null, null, { file: path.join(films, '.hidden.mp4') });
    const audio = path.join(root, 'sample.wav');
    fs.writeFileSync(audio, '0123456789');
    await get('BYTES=8-', 206, Buffer.from('89'), 'bytes 8-9/10', { file: audio });
    fs.truncateSync(audio, 0);
    await get('bytes=0-', 416, Buffer.alloc(0), 'bytes */0', { file: audio });
    console.log('ok - single ranges for video and audio, suffix, bounds, invalid and hidden media');
  } finally { await local.close(); }
  // A browser can preconnect while seeking video and never send a request.
  const preview = await serveFolder(root, { from: 5460, to: 5479 });
  const connected = once(preview.server, 'connection');
  const idle = createConnection({ host: '127.0.0.1', port: preview.port });
  idle.on('error', () => {}); // The preview may reset its end.
  try {
    const [[socket]] = await Promise.all([connected, once(idle, 'connect')]);
    const ending = preview.close();
    // Check release directly. A time limit would make this depend on host load.
    assert(socket.destroyed, 'unused browser connection still holds the preview open');
    await ending;
  } finally {
    idle.destroy();
    if (preview.server.listening) await preview.close();
  }
  console.log('ok - the finished preview closes speculative browser connections');
  assert.deepEqual(collectAssets(films).films.map(f => f.name), [filmName]);
  const full = path.join(films, 'more');
  fs.mkdirSync(full);
  for (let i = 0; i < 6; i++) fs.writeFileSync(path.join(full, i + '.webm'), flash);
  fs.writeFileSync(path.join(full, 'photo.svg'), svg);
  const batch = collectAssets(full);
  assert.deepEqual([batch.films.length, batch.images.length, batch.omitted], [4, 1, 2]);
  if (!process.argv.includes('--no-browser')) {
    const clip = await run(['--assets', 'films', '--name', 'film'], 0);
    assert.match(clip, /1 video .*films.json.*near-black opening.*0 unreadable, 0 skipped/);
    assert(!clip.includes('private clip'));
    const readFilm = name => JSON.parse(fs.readFileSync(path.join(base, name, 'films.json')));
    const [film] = readFilm('film');
    assert.equal(film.name, filmName);
    assert(film.ok && film.darkOpening);
    assert.deepEqual([film.width, film.height, film.duration, film.times.length], [32, 18, 8, 5]);
    assert.equal(film.times[0], 0);
    assert(film.times.at(-1) >= 7.9 && film.times.at(-1) < 8);
    assert(film.times.every((t, i, a) => !i || t > a[i - 1]));
    assert(film.times.includes(3), 'even samples at 0, 2, 4, 6 and the end miss the flash');
    assert.deepEqual(fs.readFileSync(path.join(films, filmName)), flash);

    write('range.html', '<style>body{background:#d02010;min-height:100vh}' +
      '@media(max-width:600px){body{background:#109520}}' +
      '@media(max-width:350px) and (prefers-reduced-motion:reduce){body{background:#1535ee}}</style>' +
      '<main><h1>Swatches</h1></main>');
    const range = await run(['range.html', '--name', 'range'], 0);
    assert.match(range, /overview\.jpg/);
    assert(!range.includes('story.jpg'), 'a short page only needs the opening');
    assert(!read('range').page, 'only --full makes a compact page');
    assert.equal(read('range').overview, 'overview.jpg');
    assert(!Object.hasOwn(read('range'),'slow'));
    await run(['range.html','--at','320','--slow','--name','busy'],0);
    assert.equal(read('busy').slow,true);
    assert.deepEqual(read('busy').views[0].reflow,read('range').views.at(-1).reflow);
    images('range', ['desktop','phone','1024x768','768x1024','320x720','overview']);

    // Numeric text, a clipped label and a below-fold expense row. Changing
    // browser defaults must leave the saved 320px opening and page alone.
    assert.deepEqual(read('range').views.at(-1).reflow.map(c=>[c.standard,c.root,c.extra]),[[16,16,0],[20,20,0],[32,32,0]]);
    write('reflow.html','<style>section{padding:0}output{display:block;width:13rem;margin-top:1000px;text-align:right}'+
      'strong{display:block;width:79px;overflow-wrap:anywhere;font:1rem monospace}'+
      'button{width:220px;white-space:nowrap;overflow:hidden;text-align:start;font:1rem Arial}</style>'+
      '<main><h1>Closing figures</h1><section><strong>487052</strong>'+
      '<button type="button"><span>Show results this year</span></button>'+
      '<output>Projected tax</output></section></main>');
    const larger=await run(['reflow.html','--at','320','--name','reflow'],0);
    const scale=read('reflow').views[0].reflow;
    assert.deepEqual(scale.map(s=>s.extra),[0,0,96]);
    assert(!scale[0].split && scale[2].split);
    assert(scale[2].clipped.where.includes('button'));
    assert(scale[2].across.y>900);
    assert(!JSON.stringify(scale).includes('487052'));
    assert.match(larger,/REVIEW reflow 320/);
    images('reflow', ['320x720','reflow-32']);
    // The first default may split a heading. A later button partly beyond
    // the left edge cannot be reached by scrolling to the right.
    const extra='<style>main{display:grid;grid-template-columns:100%;justify-items:center}h2{max-width:70px;font:18px Arial;overflow-wrap:anywhere}button{width:12rem;margin-top:920px}</style>';
    write('crosses.html',extra+'<main><h2>Brushworkletters</h2><button>Prepare</button></main>');
    const startEdge='<style>button{margin-top:1000px;width:9rem;margin-inline-start:calc(65px - 3rem)}</style>';
    write('left.html',startEdge+'<button>Choose</button>');
    write('right.html',startEdge+'<button>Choose</button>');
    const right=path.join(root,'right.html');
    fs.writeFileSync(right,fs.readFileSync(right,'utf8').replace('<html ','<html dir="rtl" '));
    write('masked.html','<style>div{overflow:clip}button{margin-left:-52px}</style><div><button>Read later</button></div>');
    await run(['crosses.html','--at','320','--also','left.html','--also','right.html','--also','masked.html','--name','crosses'],0);
    const {views:[control],pages:edges}=read('crosses');
    assert(control.reflow[0].word);
    assert.equal(control.reflow[2].extra,32);
    assert.match(control.reflow[2].across.where,/button/);
    const mainIssue=control.findings.find(f=>f.code==='reflow');
    assert(mainIssue.what.includes('32px default')&&mainIssue.where.includes('button'));
    for(const tab of edges.slice(0,2)){
      assert.deepEqual(tab.reflow.map(r=>[r.extra,!!r.clipped]),[[0,false],[0,false],[0,true]]);
      assert.match(tab.reflow[2].clipped.where,/button/);
      assert(tab.reflow[2].clipped.y>900);
    }
    assert(!edges[2].reflow.some(r=>r.clipped));
    assert(!JSON.stringify(control.reflow).includes('Prepare'));
    write('reflow-safe.html','<style>.wide{overflow:auto}div span{display:inline-block;width:42rem}</style>'+
      '<main><h1>By district</h1><div class="wide"><span>Compare many places</span></div></main>');
    await run(['reflow-safe.html','--at','320','--name','reflow-safe'],0);
    assert(!read('reflow-safe').views[0].reflow.some(s=>s.image));
    // At 32px the page still fits but a heading word breaks across lines.
    // A soft hyphen, separate words and normal CJK line breaks are valid.
    write('display.html','<style>h2{font:1.55rem Arial;margin:0;overflow-wrap:anywhere;hyphens:auto}</style>'+
      '<main><h1>Summer</h1><h2>Brushworkletters</h2></main>');
    write('compound.html','<style>h2{font:1.55rem Arial;margin:0;overflow-wrap:anywhere}</style>'+
      '<main><h1>Summer</h1><h2>Brush&shy;work</h2><h2>Short words</h2><h2 hidden>LettersWithoutSpaces</h2>'+
      '<h2 lang="ja">私たちの展示を見に来てください</h2></main>');
    const report=await run(['display.html','--at','320','--also','compound.html','--name','display'],0);
    const scanned=read('display');
    const states=scanned.views[0].reflow;
    assert(!states[0].word&&!states[1].word&&states[2].word?.where.startsWith('h2 '));
    assert.equal(states[2].extra,0);
    assert(!JSON.stringify(states).includes('Brush'));
    assert.match(report,/a heading breaks inside a word/);
    assert(!scanned.pages[0].reflow.some(r=>r.word||r.image));
    // At 320px the page can fit and each narrow control can fit, yet
    // a flex item next to its icon breaks a button label into four lines.
    const buttons='<style>button,a,summary{display:flex;width:154px;font:1rem Arial;padding:0;gap:8px;overflow-wrap:anywhere}i{flex:0 0 32px}</style>';
    write('control.html',buttons+'<button><i aria-hidden="true"></i><span>Postcard</span></button>');
    write('anchor.html',buttons+'<a href="#details"><i></i><span>Postcard</span></a><p id="details">All</p>');
    write('control-fit.html',buttons+'<button>See the map</button><button hidden style="display:none">CardArchiveName</button>'+
      '<details><summary>Open</summary><a href="#new">NewReleases</a></details>'+
      '<a href="#more" lang="ja">私たちの展示を見に来てください</a>');
    const actionReport=await run(['control.html','--at','320','--also','anchor.html','--also','control-fit.html','--name','control'],0);
    const actions=read('control');
    assert.match(actionReport,/a control breaks inside a word/);
    for(const [tab,tag] of [[actions.views[0],'button'],[actions.pages[0],'a']]){
      assert.deepEqual(tab.reflow.map(c=>[c.extra,!!c.label,!!c.image]),[[0,false,false],[0,false,false],[0,true,true]]);
      assert(tab.reflow[2].label.where.startsWith(tag+' '));
      assert(!JSON.stringify(tab.reflow).includes('Postcard'));
    }
    assert(!actions.pages[1].reflow.some(c=>c.label||c.image));

    // Look at live resources, not elapsed time. Busy hosts can take seconds to start
    // or close Chrome, but an exited browser must not leave a timer keeping Node alive.
    const timers = () => process.getActiveResourcesInfo().filter(item => item === 'Timeout').length;
    const before = timers();
    const browser = startChrome({ base: root, args: [...CPU_GL, '--disable-background-networking'] });
    try {
      await browser.ready;
      // The row of stills must show the footage at the advertised positions.
      const { targetId } = await browser.call('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await browser.call('Target.attachToTarget', { targetId, flatten: true });
      const pixels = async (data, points) => {
        const image = new Image();
        image.src = 'data:image/jpeg;base64,' + data;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const g = canvas.getContext('2d', { willReadFrequently: true });
        g.drawImage(image, 0, 0);
        if (points) return [image.width, image.height, ...points.flatMap(x =>
          Array.from(g.getImageData(x, 331, 1, 1).data).slice(0, 3))];
        return Array.from({ length: 5 }, (_, i) =>
          g.getImageData((i + 0.5) * image.width / 5, image.height / 2, 1, 1).data[0]);
      };
      const sample = async (file, points = null) => {
        const jpg = fs.readFileSync(path.join(base, file)).toString('base64');
        const expression = '(' + pixels.toString() + ')("' + jpg + '",' + JSON.stringify(points) + ')';
        const answer = await browser.call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
        return answer.result.value;
      };
      // Forward cuts meet halfway across the overlap. A repeated position
      // or a backward scroll must never cover an earlier frame.
      const probePage = async make => {
        const square = document.createElement('canvas');
        square.width = square.height = 18;
        const g = square.getContext('2d');
        const frames = [];
        for (const [width, height, samples] of [
          [1032, 600, [[0, 40], [300, 110], [300, 175], [250, 195], [1200, 220]]],
          [450, 720, [[160, 235], [520, 80]]]
        ]) {
          for (const [y, tone] of samples) {
            g.fillStyle = 'rgb(' + [tone,tone,tone] + ')';
            g.fillRect(0, 0, 18, 18);
            frames.push({ width, height, y, data: square.toDataURL('image/jpeg').split(',')[1] });
          }
        }
        const original = await make(frames);
        frames[0].full = true;
        const { jpeg, page } = await make(frames);
        const image = new Image();
        image.src = 'data:image/jpeg;base64,' + page;
        await image.decode();
        square.width = image.width;
        square.height = image.height;
        g.drawImage(image, 0, 0);
        const check = (x,y) => g.getImageData(x,y,1,1).data[0];
        return [original.page === null, jpeg === original.jpeg, square.width, square.height,
          check(120,240), check(120,270), check(120,460), check(120,490), check(120,530),
          check(620,285), check(620,320), check(620,575)];
      };
      const pagePixels = await browser.call('Runtime.evaluate', {
        expression: '(' + probePage + ')(' + sheet + ')', awaitPromise: true, returnByValue: true
      }, sessionId);
      assert(!pagePixels.exceptionDetails, JSON.stringify(pagePixels.exceptionDetails));
      const [ordinary, unchanged, w, h, ...tones] = pagePixels.result.value;
      assert.deepEqual([ordinary,unchanged,w,h], [true,true,765,807]);
      const desired = [40,110,110,23,220,235,80,23];
      assert(tones.length === desired.length && tones.every((t,i) => Math.abs(t - desired[i]) < 8), String(tones));
      console.log('ok - compact page, overlapping views, anchor start, unobserved gap and unchanged story');

      const samples = await sample('film/sources.jpg');
      assert(samples.every((v, i) => Math.abs(v - (film.times[i] === 3 ? 255 : Math.floor(film.times[i]) * 21)) < 8),
        'wrong sampled pixels ' + samples + ' at ' + film.times);
      console.log('ok - silent film preview, opening and end, short flash and actual pixels');

      // Chromium can fire loadeddata before canvas receives the first frame.
      // Simulate that race at the opening and again at the flash. A genuinely
      // transparent opening must neither loop nor count as an opaque black one.
      const lateFrame = async (data, draw) => {
        const canvas = document.createElement('canvas');
        canvas.width = 1440;
        canvas.height = 270;
        const g = canvas.getContext('2d', { willReadFrequently: true });
        window.proof = { g, stills: 0, rowHeight: 270 };
        const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
        window.assetBlob = type => new Blob([bytes], { type });
        const proto = CanvasRenderingContext2D.prototype, original = proto.drawImage;
        try {
          const results = [];
          for (const transparent of [false, true]) {
            g.fillStyle = '#ecece9';
            g.fillRect(0, 0, canvas.width, canvas.height);
            const seeks = {}, delayed = new Set();
            proto.drawImage = function (source, ...args) {
              if (source.tagName === 'VIDEO') {
                const t = source.currentTime;
                seeks[t] = 1 + (seeks[t] || 0);
                if (seeks[t] > 2) throw Error('More than one retry');
                if (t === 0 && transparent || delayed.has(t)) return;
                if ((t === 0 || t === 3) && seeks[t] === 1) {
                  delayed.add(t);
                  const release = () => delayed.delete(t);
                  requestAnimationFrame(release);
                  setTimeout(release, 60);
                  return;
                }
              }
              return original.call(this, source, ...args);
            };
            const info = await draw({ i: 0, name: 'clip', type: 'webm' });
            const pixel = t => g.getImageData(info.times.indexOf(t) * 288 + 144, 134, 1, 1).data[0];
            results.push([info.ok, !!info.darkOpening, seeks[0], seeks[3], pixel(0), pixel(3)]);
          }
          return results;
        } finally {
          proto.drawImage = original;
          delete window.proof;
          delete window.assetBlob;
        }
      };
      const recovered = await browser.call('Runtime.evaluate', {
        expression: '(' + lateFrame + ')("' + flash.toString('base64') + '",' + drawFilm + ')',
        awaitPromise: true, returnByValue: true
      }, sessionId);
      assert(!recovered.exceptionDetails, JSON.stringify(recovered.exceptionDetails));
      for (const [i, values] of recovered.result.value.entries()) {
        assert.deepEqual(values.slice(0, 4), [true, !i, 2, 2]);
        assert(Math.abs(values[4] - (i ? 236 : 0)) < 8 && values[5] > 247, String(values));
      }
      console.log('ok - retry late frames once, keep transparent frames distinct from black');

      const [width, height, ...rgb] = await sample('range/overview.jpg', [488,1115,1394]);
      assert.deepEqual([width,height], [1536,639]);
      const ink = [208,32,16, 16,149,32, 21,53,238];
      assert.equal(rgb.length, ink.length);
      assert(rgb.every((v, i) => Math.abs(v - ink[i]) < 10), 'wrong opening colors ' + rgb);
      console.log('ok - overview shows desktop, phone and narrow reduced motion together in order');

      // Exercise the opening advice in one live tab, including a header used
      // for content and an actual calendar that must stay dense.
      const call = (method, params) => browser.call(method, params, sessionId);
      const { frameTree } = await call('Page.getFrameTree', {});
      // A downloaded thumbnail can still be blank while Chrome decodes it.
      // Instrument a real completed image so this does not depend on host speed.
      await call('Page.setDocumentContent', { frameId: frameTree.frame.id, html: title + css +
        '<main style="height:5000px"><img id="tile" decoding="async" style="position:absolute;top:1250px" ' +
        'width="120" height="90" alt="" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"></main>' });
      const asyncTile = await call('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression:
        '(async move=>{const img=document.querySelector("#tile");await img.decode();' +
        'const seen=[];for(const [id,y,mode] of [["here",1250,"async"],["later",4200,"async"],["ready",1250,"sync"]]){' +
        'const copy=img.cloneNode();copy.id=id;copy.style.top=y+"px";copy.decoding=mode;document.body.append(copy);' +
        'await copy.decode();copy.decode=async()=>seen.push(id)}' +
        'await move({to:1200,entry:false});return seen})(' + move.toString() + ')' });
      assert(!asyncTile.exceptionDetails, asyncTile.exceptionDetails?.exception?.description);
      assert.deepEqual(asyncTile.result.value, ['here']);
      console.log('ok - scroll captures wait for visible async pictures, including completed files');
      // Observe waits, not elapsed time. Only an infinite loop outside the frame
      // is safe to skip. Even an offscreen transition can affect page layout.
      await call('Page.setDocumentContent', { frameId: frameTree.frame.id, html: title + css +
        '<main style="height:6000px"><div style="position:absolute;top:3800px">Keep scrolling</div></main>' });
      const timing = await call('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression:
        `(async move=>{
          const el=document.querySelector('main div'), original=window.setTimeout, waits=[], cases=[];
          const start=iterations=>el.animate([{opacity:0.1},{opacity:1}],{duration:5000,iterations});
          const take=async to=>{await move({to,entry:false});cases.push(waits.splice(0))};
          await document.fonts.ready;
          try {
            window.setTimeout=(fn,ms)=>{waits.push(ms);return original(fn,0)};
            await take(500);
            const loop=start(Infinity);
            await loop.ready;
            await take(650);
            await take(3700);
            loop.cancel();
            const one=start(1);
            await one.ready;
            await take(700);
            one.cancel();
            return cases;
          } finally { window.setTimeout=original }
        })(` + move.toString() + ')' });
      assert(!timing.exceptionDetails, timing.exceptionDetails?.exception?.description);
      assert.deepEqual(timing.result.value, [[], [], [110], [110]]);
      console.log('ok - scroll captures skip idle frames but wait for visible loops and transitions');
      // A closed project picker can retain measurable links over unrelated artwork.
      await call('Page.setDocumentContent', { frameId: frameTree.frame.id, html: title + css +
        '<nav style="font:24px Arial"><details><summary>Projects</summary>' +
        '<div style="width:290px;position:absolute;left:30px;top:82px"><a href="#work">Dance</a></div></details></nav>' });
      const disclosure = await call('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression:
        '(async move=>{const counts=[]; for(const open of [false,true,false]){' +
        'document.querySelector("details").open=open;' +
        'counts.push((await move({to:0,entry:true,checkInk:true})).ink.length)}return counts})(' + move.toString() + ')' });
      assert(!disclosure.exceptionDetails, disclosure.exceptionDetails?.exception?.description);
      assert.deepEqual(disclosure.result.value, [0, 1, 0]);
      console.log('ok - check lettering only while the project menu is open');
      const readOpening = async (content, options = {}) => {
        const job = { width: 1440, kind: 'software', full: true, ...options };
        await call('Emulation.setDeviceMetricsOverride', { width: job.width, height: 900, deviceScaleFactor: 1, mobile: false });
        await call('Page.setDocumentContent', { frameId: frameTree.frame.id, html: title + css + content });
        const expression = '(' + inspectPage.toString() + ')(' + JSON.stringify(job) + ')';
        const reply = await call('Runtime.evaluate', { expression, returnByValue: true });
        assert(!reply.exceptionDetails, reply.exceptionDetails?.exception?.description);
        return reply.result.value;
      };

      // One CSS constraint can leave a source-height thumbnail in a
      // phone list. A deliberate crop with both axes set stays quiet.
      const photoBox = (id, style, extra = '') =>
        '<img id="'+id+'" width="480" height="360" alt="" '+extra+' style="display:block;'+style+'" '+
        'src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22480%22 height=%22360%22/%3E">';
      await readOpening(photoBox('tall','width:48px;object-fit:cover') +
        photoBox('squashed','height:100px') +
        photoBox('auto','width:48px;height:auto') +
        photoBox('square','width:48px;height:48px;object-fit:cover') +
        photoBox('strip','width:32px;height:200px;object-fit:cover') +
        photoBox('aside','width:36px;object-fit:cover','aria-hidden="true"') +
        photoBox('whole','') + photoBox('hidden','width:40px;opacity:0'), { width: 390 });
      const photoNotes = await call('Runtime.evaluate', { awaitPromise:true, returnByValue:true, expression:
        '(async inspect=>{await Promise.all([...document.images].map(img=>img.decode()));' +
        'return [true,false].map(full=>inspect({width:390,kind:"site",full}).findings'+
        '.filter(f=>f.code==="image-size").map(f=>[f.level,f.where]))})(' + inspectPage.toString() + ')' });
      assert(!photoNotes.exceptionDetails, photoNotes.exceptionDetails?.exception?.description);
      assert.deepEqual(photoNotes.result.value, [[['review','#tall'],['review','#squashed']],[]]);
      console.log('ok - source height under a thumbnail, stretched image and custom crops');

      await (await import('./field/visual-edge.mjs')).inspectArtwork(call,frameTree.frame.id);
      const divisions = async (rows, width = 1440, inspect) => {
        await readOpening(rows,{width});
        const reply=await call('Runtime.evaluate',{expression:'('+checkDivisions.toString()+')()',returnByValue:true});
        assert(!reply.exceptionDetails,reply.exceptionDetails?.exception?.description);
        assert(!JSON.stringify(reply.result.value).includes('Private'));
        assert(reply.result.value.every(x=>x.level==='review'&&/^scroll \d+px$/.test(x.where)));
        inspect?.(reply.result.value);
        return reply.result.value.map(x=>x.code);
      };
      // Only a substantial middle chapter with two strong colour changes.
      // Shared paper, small transitions, inset cards and task grids stay quiet.
      const pane = (color,height,extra='')=>'<article style="box-sizing:border-box;overflow:hidden;padding:0;height:'+height+'svh;background:'+color+';'+extra+'"><h2>Private collection</h2></article>';
      const stacked = (color='#121212',height=64,extra='')=>'<main>'+pane('#ffefe1',100)+pane(color,height,extra)+pane('#eaebe8',100)+'</main>';
      for(const width of [1440,390]){
        assert.deepEqual(await divisions(stacked(),width,findings=>assert.equal(findings[0].where,'scroll 738px')),['section-edges']);
        assert.deepEqual(await divisions(stacked('oklch(20% 0.06 225)'),width),['section-edges']);
        assert.deepEqual(await divisions(stacked('color(display-p3 .9 .91 .9)'),width),[]);
        assert.deepEqual(await divisions(stacked('oklch(20% 0.06 225 / .4)'),width),[]);
        assert.deepEqual(await divisions(stacked().replaceAll('</h2>','</h2><table></table>'),width),[]);
        assert.deepEqual(await divisions(stacked().replaceAll('</h2>','</h2><div role="grid"></div>'),width),[]);
        assert.deepEqual(await divisions(stacked('#f5eee6'),width),[]);
        assert.deepEqual(await divisions(stacked('#101414',97),width),[]);
        assert.deepEqual(await divisions(stacked('#101414',15),width),[]);
        assert.deepEqual(await divisions(stacked('#101414',66,'width:78%'),width),[]);
        assert.deepEqual(await divisions(stacked().replace('#eaebe8','#101014'),width),[]);
        assert.deepEqual(await divisions(stacked().replace('<main>','<main role="grid">'),width),[]);
        assert.deepEqual(await divisions(stacked().replace('<main>','<main aria-hidden="true">'),width),[]);
        assert.deepEqual(await divisions(stacked('linear-gradient(#121212,#eee)'),width),[]);
        assert.deepEqual(await divisions('<header style="position:fixed;inset:0 0 auto;height:16svh"></header>'+stacked('#101414',76),width),[]);
        assert.deepEqual(await divisions(stacked()+stacked(),width),['section-edges']);
      }
      console.log('ok - section edges, mobile and desktop, including modern paints, fixed bars and continuous grids');
      const oilOpening='<header style="min-height:96svh;background:#27331d;color:white"><h1>Private oil</h1></header>';
      const below='<main style="min-height:130svh">Private facts</main>';
      const listing='<main style="min-height:130svh"><h2 style="margin:0">Private films</h2></main>';
      for(const width of [1440,390]){
        assert.deepEqual(await divisions(oilOpening+below,width),['opening-strip']);
        assert.deepEqual(await divisions(oilOpening.replace('96','81')+below,width),['opening-strip']);
        const hold=oilOpening.replace('96','86').replace('#27331d','white');
        const inset=below.replace('min-height','margin-top:11svh;background:#294322;min-height');
        // A 99px margin accounts for most of the 126px shortfall.
        // Report the missing height, not the width of a visible stripe.
        assert.deepEqual(await divisions(hold+inset,width,rows=>assert.match(rows[0].what,/Opening ends 126px short/)),['opening-strip']);
        const still=below.replace('Private facts',photoBox('still','width:100%;height:68svh'));
        assert.deepEqual(await divisions(hold+still,width),['opening-strip']);
        assert.deepEqual(await divisions(hold+still.replace('100%','20%'),width),[]);
        assert.deepEqual(await divisions(hold+inset.replace('11svh','18svh'),width),[]);
        assert.deepEqual(await divisions(oilOpening.replace('96','92')+listing,width),['next-heading']);
        // A cinema still can leave a whole programme heading in the last
        // quarter of the screen. A small illustration isn't an immersive shot.
        const movie=oilOpening.replace('96','69').replace('</header>','<video style="position:absolute;inset:0;width:100%;height:60svh"></video></header>');
        assert.deepEqual(await divisions(movie+listing,width),['next-heading']);
        assert.deepEqual(await divisions(movie.replace('69','61')+listing,width),['next-heading']);
        assert.deepEqual(await divisions(movie.replace('69','50')+listing,width),[]);
        assert.deepEqual(await divisions(movie.replace('<video','<video aria-hidden="true"')+listing,width),['next-heading']);
        assert.deepEqual(await divisions(movie.replace('inset:0','inset:100svh 0 0')+listing,width),[]);
        assert.deepEqual(await divisions(movie.replace('inset:0','opacity:0;inset:0')+listing,width),[]);
        assert.deepEqual(await divisions(movie.replace('width:100%','width:20%')+listing,width),[]);
        assert.deepEqual(await divisions(movie.replace('69','100')+listing,width),[]);
        const opening=child=>'<section style="min-height:110svh"><h1 style="margin:0">Private guide</h1>'+child+'</section>'+below;
        const action='<button style="position:absolute;top:calc(100svh - 38px);height:44px;width:129px">Private visit</button>';
        const art='<svg width="100%" height="420" role="img">'+Array.from({length:6},(_,i)=>
          '<text x="'+(i%2*52)+'%" y="'+(22+i*50)+'">Private label</text>').join('')+'</svg>';
        assert.deepEqual(await divisions(opening(action+art),width),['split-control','art-labels']);
        for(const node of ['<nav>'+action+'</nav>',action.replace('38px','54px'),action.replace('38px','-24px'),
          art.replaceAll('52%','0%'),art.replace(/<text .*?<\/text>/,''),'<div hidden>'+art+'</div>'])
          assert.deepEqual(await divisions(opening(node),width),[]);
        for(const [a,b] of [[oilOpening.replace('96','100'),listing],[oilOpening.replace('#27331d','white'),below],
          [oilOpening.replace('96','64'),listing],[oilOpening.replace('96','135'),below],[oilOpening,'<footer>Private</footer>']])
          assert.deepEqual(await divisions(a+b,width),[]);
      }
      {
        // Keep public critiques local. A centered table, a real second
        // column and a useful diagram should be left alone.
        const spacing=async (html,kind='portfolio',width=1440)=>{
          await readOpening(html,{kind,width});
          const expression='('+checkSpace.toString()+')('+JSON.stringify(kind)+')';
          const reply=await call('Runtime.evaluate',{expression,returnByValue:true});
          assert(!reply.exceptionDetails,reply.exceptionDetails?.exception?.description);
          const notes=reply.result.value;
          assert(!JSON.stringify(notes).includes('Private'));
          assert(notes.every(n=>n.level==='review'&&/^scroll \d+px$/.test(n.where)));
          return notes.map(n=>n.code);
        };
        const plan='<canvas width="820" height="460" style="display:block;width:80%;height:420px;margin-left:20%"></canvas>';
        const project='<section><h2>Private project</h2>'+plan+'</section>';
        assert.deepEqual(await spacing(project),['work-offset']);
        assert.deepEqual(await spacing(project.replace('margin-left:20%','margin:auto')),[]);
        assert.deepEqual(await spacing(project,'dashboard'),[]);
        assert.deepEqual(await spacing(project,'portfolio',390),[]);
        const half='<section style="display:grid;grid-template-columns:1fr 1fr;align-items:start;gap:20px">'+
          '<h2 style="margin:0">Private station</h2><canvas width="500" height="400" style="width:100%;height:400px"></canvas>'+
          '<p style="grid-column:2;height:75px">Private story</p></section>';
        assert.deepEqual(await spacing(half),['stranded-title']);
        assert.deepEqual(await spacing(half.replace('grid-column:2','grid-column:1')),[]);
        assert.deepEqual(await spacing(half.replace('<h2','<button style="grid-row:1;align-self:end">Private</button><h2')),[]);
        const facts='<section><h2>Private</h2><div><table style="width:64%;height:360px">'+
          '<tr><td>Private</td><td>2</td><td>3</td></tr>'.repeat(5)+'</table></div></section>';
        assert.deepEqual(await spacing(facts),['table-span']);
        assert.deepEqual(await spacing(facts.replace('64%','64%;margin:auto')),[]);
        assert.deepEqual(await spacing(facts.replace('64%','100%')),[]);
        const comparison=facts.replace('<div>','<div style="display:flex"><div style="width:36%">Private controls</div>');
        assert.deepEqual(await spacing(comparison),[]);
        const menu='<nav style="display:flex"><a href="/">Private</a><a href="/">Other</a><a href="/">Contact</a></nav>';
        const entry='<header style="height:780px">'+menu+'<h1>Private studio</h1></header>';
        assert.deepEqual(await spacing(entry),['menu-balance']);
        assert.deepEqual(await spacing(entry.replace('display:flex','display:flex;justify-content:space-between')),[]);
        assert.deepEqual(await spacing(menu+'<main><section><h1>Private studio</h1></section></main>'),['menu-balance']);
        assert.deepEqual(await spacing(menu.replace('</nav>','<input style="margin-left:auto"></nav>')),[]);
        const layers='<header style="height:760px;background:radial-gradient(black,transparent),linear-gradient(red,blue)"><h1>Private</h1></header>';
        assert.deepEqual(await spacing(layers,'software'),['product-layers']);
        assert.deepEqual(await spacing(layers,'portfolio'),[]);
        const mark='<section><svg width="640" height="380"><title>Private</title><path/><path/></svg></section>';
        assert.deepEqual(await spacing(mark),[]);
        assert.deepEqual(await spacing(mark.repeat(3)),['drawn-scenes']);
        assert.deepEqual(await spacing(mark.repeat(3),'software'),[]);
        const external='<div><img width="690" height="420" alt="Private" src="data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%3E%3C/svg%3E"></div>';
        const photo=external.replace(/src="[^"]+"/,'src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="');
        const page=markup=>'<main>'+markup+'</main>';
        assert.deepEqual(await spacing(page(external.repeat(2)+mark)),['drawn-scenes']);
        assert.deepEqual(await spacing(page(external.repeat(3)+photo)),[]);
        assert.deepEqual(await spacing(page(external.repeat(3)+'<header style="height:600px;background:url(data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==)"></header>')),[]);
        assert.deepEqual(await spacing(page(photo.repeat(3))),['photo-reuse']);
        assert.deepEqual(await spacing(page('<section>'+photo.repeat(3)+'</section>')),[]);
        assert.deepEqual(await spacing(page(photo.repeat(2)+'<footer>'+photo+'</footer>')),[]);
        assert.deepEqual(await spacing(page(photo.repeat(3)),'product'),[]);
        console.log('ok - opening crop, grouped links, stranded headings, margin balance and table width');
      }

      // A hallway drawing might say 24px in its own coordinates but
      // resolve to less than eight pixels in the mobile composition.
      const station=(labels,attr='')=>'<svg width="100%" viewBox="0 0 1200 480" '+attr+'><g font-size="24">'+labels+'</g></svg>';
      const sign='<text x="60" y="130">Private platform</text>';
      const turn=sign+'<text x="600" y="130">Private exit</text>';
      const chart=station(turn);
      assert.deepEqual(await divisions(chart,1440),[]);
      assert.deepEqual(await divisions(chart,390),['small-art']);
      assert.deepEqual(await divisions(station('<g transform="translate(410 40) rotate(90) scale(.25)">'+turn+'</g>')),['small-art']);
      assert.deepEqual(await divisions(station('<text font-size="40"><tspan x="30" y="48" font-size="20">Private north</tspan>'+
        '<tspan x="40" y="120" font-size="20">Private south</tspan></text>'),390),['small-art']);
      for(const row of [station(sign)+station(sign),station(turn.replaceAll(/Private \w+/g,'8')),
        station('<defs>'+turn+'</defs>'),station('<g opacity="0">'+turn+'</g>'),station(turn,'aria-hidden="true"'),
        '<nav>'+chart+'</nav>','<details><summary>Map</summary>'+chart+'</details>',chart.replace('100%','102'),
        chart.replace('24','36'),station('<g transform="scale(2)">'+turn+'</g>')])
        assert.deepEqual(await divisions(row,390),[],row);
      assert.deepEqual(await divisions(chart+chart,390),['small-art']);
      const rules='<a href="#top" style="border-top:1px solid;display:block;height:74px">Private row</a>'.repeat(4);
      const ruled=oilOpening.replace('96','100')+'<main>'+rules+'</main>';
      assert.deepEqual(await divisions(ruled),['ruled-rows']);
      assert.deepEqual(await divisions(ruled,390),[]);
      assert.deepEqual(await divisions('<style>body{background:transparent}</style>'+oilOpening.replace('#27331d','white')+below),[]);
      for(const text of [rules.replaceAll('74px','30px'),rules.replaceAll('1px','5px'),
        rules.replaceAll('border-top','border'),rules.replaceAll('solid','solid transparent'),
        '<div role="grid">'+rules+'</div>','<nav>'+rules+'</nav>','<details open>'+rules+'</details>',
        '<div hidden>'+rules+'</div>',rules.split('</a>').slice(0,2).join('</a>')+'</a>'])
        assert.deepEqual(await divisions(oilOpening.replace('96','100')+'<main>'+text+'</main>'),[]);
      console.log('ok - opening strips and stranded headings, long repeated rules outside work areas');

      // A single large piece under an isolated title and a distant text block
      // is worth a look. Keep genuine columns and captions free of this hint.
      const headlineArt = async (target, width = 1440) => {
        await readOpening('<main><div style="height:100vh"></div>' + target + '</main>', { width });
        const reply = await call('Runtime.evaluate', {expression:'(' + checkBalance.toString() + ')()',returnByValue:true});
        assert(!reply.exceptionDetails, reply.exceptionDetails?.exception?.description);
        return reply.result.value.filter(f => f.code === 'split-intros');
      };
      const distant = '<section style="width:100%;margin:0;padding:0;display:grid;grid-template-columns:20% 28% 32% 20%">' +
        '<h2 style="margin:0;grid-column:2;min-height:84px">Field notes</h2>' +
        '<p style="margin:0;grid-column:3;min-height:90px">Private description of a long crossing at sea and the people making it.</p>' +
        '<svg style="grid-column:2/-1;width:100%;height:380px"></svg></section>';
      const hint = await headlineArt(distant);
      assert.equal(hint.length,1);
      assert.equal(hint[0].level,'review');
      assert(!JSON.stringify(hint).includes('Private'));
      for(const quiet of [
        distant.replace('width:100%;height:380px','width:48%;height:380px'),
        distant.replace(/Private [^<]+/,'16 January'),
        distant.replace('grid-column:3','grid-column:2;grid-row:2'),
        distant.replace('height:380px','display:none'),
        distant.replace('<p ','<p hidden ')
      ])assert.deepEqual(await headlineArt(quiet),[]);
      assert.deepEqual(await headlineArt(distant,700),[]);

      // A software sample can lose its place to an unrelated illustration.
      // Keep this advisory and avoid copying page content into the report.
      {
        const sampleHints = async (target, kind = 'software', width = 1440) => {
          await readOpening(target, {width, kind});
          const reply = await call('Runtime.evaluate', {
            expression:'(' + checkFinish.toString() + ')('+JSON.stringify(kind)+')',returnByValue:true
          });
          assert(!reply.exceptionDetails, reply.exceptionDetails?.exception?.description);
          return reply.result.value.filter(f => f.code === 'sample-space');
        };
        const frame = '<section style="position:relative;min-height:100vh;padding:0">'+
          photoBox('private-picture','position:absolute;left:2vw;top:6vh;width:32vw;height:34vh')+
          '<h1 style="position:absolute;left:45vw;top:10vh;margin:0">Private title</h1>'+
          '<pre style="position:absolute;top:68vh;left:3vw;width:60vw;height:180px">Private result</pre></section>';
        const hint = await sampleHints(frame);
        assert.equal((await sampleHints(frame.replace('left:45vw','left:33.7vw'))).length, 1);
        assert.equal(hint.length, 1);
        assert.equal(hint[0].level, 'review');
        assert.doesNotMatch(JSON.stringify(hint), /private/i);
        for (const example of [frame.replace('alt=""','alt="The result"'), frame.replace('34vh','8vh'),
          frame.replace('68vh','28vh'), frame.replace('2vw;top','46vw;top'),
          frame.replace('<pre','</section><section><pre'), frame.replace('<h1','<h1 hidden')])
          assert.deepEqual(await sampleHints(example), []);
        assert.deepEqual(await sampleHints(frame, 'portfolio'), []);
        assert.deepEqual(await sampleHints(frame, 'software', 390), []);
      }

      // An entire empty column next to closed questions. Keep this a review
      // hint. Leave open answers, single columns and working disclosures alone.
      const answerHints = async (target, width = 1440) => {
        await readOpening('<main><div style="height:100vh"></div>'+target+'</main>', { width });
        const reply = await call('Runtime.evaluate', {expression:'(' + checkFinish.toString() + ')()',returnByValue:true});
        assert(!reply.exceptionDetails, reply.exceptionDetails?.exception?.description);
        return reply.result.value.filter(f => f.code === 'closed-answers');
      };
      const nextTo = rows => '<section style="display:grid;grid-template-columns:40% 60%;padding:0;min-height:0">' +
        '<h2 style="margin:0">More</h2><div>'+rows+'</div></section>';
      const questions = '<details><summary style="display:block;min-height:72px">Private question?</summary>' +
        '<p>Private answer</p></details>';
      const emptySide = nextTo(questions.repeat(5));
      for(const rows of [emptySide, nextTo('<button style="width:100%;height:72px" aria-controls="a" aria-expanded="false">Private question?</button>'.repeat(4))]){
        const found = await answerHints(rows);
        assert.equal(found.length,1);
        assert.equal(found[0].level,'review');
        assert(!JSON.stringify(found).includes('Private'));
      }
      for(const rows of [
        emptySide.replace('display:grid','display:block'),
        emptySide.replace('<details>', '<details open>'),
        emptySide.replace('<h2','<p>First answer</p><h2'),
        emptySide.replaceAll('?', '.'),
        nextTo(questions.repeat(3))
      ])assert.deepEqual(await answerHints(rows),[]);
      assert.deepEqual(await answerHints(emptySide,390),[]);
      console.log('ok - a bare desktop column next to unanswered questions prompts a private review');

      // A three-quarter detail and a landscape view can still sit beside
      // identical text columns. A gallery or a spread in between breaks the run.
      const photoRow = (w, height, reverse = false) =>
        '<section style="display:flex;align-items:center;justify-content:space-between;min-height:0;padding:24px;' +
        (reverse ? 'flex-direction:row-reverse' : '') + '"><h2 style="width:36vw;font:28px Arial">Choose a repair</h2>' +
        '<svg width="' + w + 'vw" height="' + height + '"><rect width="100%" height="100%"/></svg></section>';
      const mixedRows = [photoRow(24, 305), photoRow(42, 350, true), photoRow(26, 198)];
      const checkRows = async (rows, width = 1440) => {
        await readOpening(rows, { width });
        const reply = await call('Runtime.evaluate', { expression: '(' + checkBalance.toString() + ')()', returnByValue: true });
        assert(!reply.exceptionDetails, reply.exceptionDetails?.exception?.description);
        return reply.result.value.filter(f => f.code === 'repeated-split');
      };
      const oneHint = await checkRows(mixedRows.join(''));
      assert.equal(oneHint.length, 1);
      assert.equal(oneHint[0].level, 'review');
      assert(!JSON.stringify(oneHint).includes('repair'));
      assert.deepEqual(await checkRows(mixedRows.join(''), 960), []);
      for (const stop of ['<figure><svg width="86vw" height="340"></svg></figure>',
        '<section><h2>All appointments</h2><table><tr><td>June</td></tr></table></section>']) {
        assert.deepEqual(await checkRows(mixedRows[0] + stop + mixedRows.slice(1).join('')), []);
      }
      assert.deepEqual(await checkRows('<div role="list">' + mixedRows.join('') + '</div>'), []);
      assert.deepEqual(await checkRows(mixedRows.join('').replace('width="42vw"', 'width="55vw"')), []);
      console.log('ok - a mirrored run can change image size, with a break at an independent spread, table or list');

      const narrowText = async (label, kind = 'site') =>
        (await readOpening(label, { kind, width: 320 })).findings.filter(f => f.code === 'thin-column');
      const caption = '<p id="note" style="font:16px/1.35 Arial;width:8.5em">The crane points to the figure at the edge of the field. Its beak is longer than the person is tall.</p>';
      const [issue] = await narrowText(caption.replace('crane','<em>crane</em>'));
      assert.equal(issue?.where, '#note');
      assert.equal(issue.level, 'review');
      assert(!JSON.stringify(issue).includes('crane'));
      assert.deepEqual(await narrowText(caption.replace('8.5em', '15em')), []);
      assert.deepEqual(await narrowText(caption.replace('figure', 'figure<br>')), []);
      assert.deepEqual(await narrowText(caption.replace('width:', 'writing-mode:vertical-rl;width:')), []);
      assert.deepEqual(await narrowText(caption.replace(/The crane.*<\/p>/, 'A crane in a field by the river.</p>')), []);
      assert.deepEqual(await narrowText('<table><tr><td>'+caption+'</td></tr></table>'), []);
      assert.deepEqual(await narrowText(caption, 'dashboard'), []);
      console.log('ok - flag long copy squeezed into thin columns, leave pairs of short captions intact');
      const letters = '<nav><a style="display:block;width:220px;height:60px;background:#eca013" href="#top">Tours</a></nav>' +
        '<h1 style="font:400 16px Arial"><span style="font:700 140px/.92 Arial;letter-spacing:-.04em">Private label</span></h1>' +
        '<button style="width:160px;height:50px;background:#aa3322">Open print</button>' +
        '<button style="width:400px;height:300px;background:#006942">Open picture</button>';
      const viewType = (await readOpening(letters)).shape;
      assert.deepEqual(viewType.type, [140,700,92,-40]);
      assert.deepEqual(viewType.fill, [170,51,34]);
      assert(!JSON.stringify(viewType).includes('Private'));
      assert(viewType.action[3] > 28, 'the largest action can still be the entire picture');
      const marker='<style>:root{--taste-gap-arial:-.02em}</style>';
      const compare=async (html,opts)=>(await readOpening(html,opts)).findings.filter(f=>f.code==='title-spacing');
      assert.deepEqual(await compare(letters),[]);
      const [fit]=await compare(marker+letters);
      assert.equal(fit.level,'review');
      assert(fit.what.includes('-0.02em')&&!JSON.stringify(fit).includes('Private'));
      assert.deepEqual(await compare(marker+letters.replace('-.04em','-.025em')),[]);
      assert.deepEqual(await compare(marker+letters.replace('140px','29px')),[]);
      assert.deepEqual(await compare(marker.replace('arial','figtree')+letters),[]);
      assert((await compare(marker.replace('-.02em','normal')+letters))[0].what.includes('at 0em'));
      assert.deepEqual(await compare(marker.replace('-.02em','-500em')+letters),[]);
      assert.deepEqual(await compare(marker+letters,{kind:'dashboard'}),[]);
      const deskType = (await readOpening(letters,{kind:'dashboard'})).shape;
      assert(!deskType.type && !deskType.fill);
      assert(!(await readOpening(letters.replace('#aa3322', 'transparent'))).shape.fill);
      assert(!(await readOpening(letters.replace('#aa3322','linear-gradient(red,blue) #aa3322'))).shape.fill);
      console.log('ok - numeric display treatment, nested type, separate navigation and solid action colors');
      // Color mixes and relative colors can stay in their own color space
      // in computed styles. Check low contrast on both sides of the pair.
      const modern = await readOpening(
        '<p id="dark" style="color:color(srgb .11 .11 .11);background:#111">Dark on dark</p>'+
        '<p id="mix" style="color:white;background:color-mix(in srgb, white 90%, blue)">White on light</p>'+
        '<p id="ink" style="color:oklch(.95 .01 40);background:white">Pale on white</p>'+
        '<p id="ok" style="background:oklch(.2 .03 120);color:white">Light on dark</p>'+
        '<p id="alpha" style="color:oklab(.96 0 0 / .6)">Translucent ink</p>');
      assert.deepEqual(modern.findings.filter(f=>f.code==='contrast').map(f=>f.where),['#dark','#mix','#ink']);
      assert.deepEqual((await readOpening(letters.replace('#aa3322','color(srgb 1 0 0)'))).shape.fill,[255,0,0]);
      assert(!(await readOpening(letters.replace('#aa3322','color(srgb 1 0 0 / 80%)'))).shape.fill);
      console.log('ok - solid sRGB, color mixes and Oklch converted for contrast and color comparisons');
      const opening = async (content, options) => {
        const view = await readOpening(content, options);
        const hints = view.findings.filter(f => ['framed-split', 'small-parts', 'busy-opening', 'scattered-copy', 'heading-gap'].includes(f.code));
        assert(hints.every(f => f.level === 'review'));
        assert(!JSON.stringify(hints).includes('secret-item'));
        return hints;
      };
      const bar = '<header><div style="display:flex;justify-content:space-between"><a href="#start">Home</a>' +
        '<nav><a style="opacity:0" href="#">Hidden</a><a href="#a">Schedule</a><a href="#b">Orders</a>' +
        '<a style="position:absolute;left:-6000px" href="#">Skip</a></nav></div>' +
        '<h1 id="start">Check the print</h1><a style="display:block;width:140px" id="a" href="#b">Save</a></header>';
      const menu = (await readOpening(bar)).shape;
      assert.equal(menu.menu.length, 3);
      assert(menu.menu[0][0] < 10 && menu.menu[1][0] > 80);
      assert.equal(menu.action[2], 10);
      assert(!JSON.stringify(menu).includes('Schedule'));
      assert(!(await readOpening(bar, { kind: 'dashboard' })).shape.menu);
      assert(!(await readOpening('<nav hidden><button>Start</button></nav>')).shape.menu);
      const art = '<main><h1 style="display:contents"><span style="display:block;font:74px Arial">Two views</span>' +
        '<span style="display:block"><canvas width="410" height="510"></canvas></span>' +
        '<span style="display:block;font:52px Arial">of the same tree</span></h1>' +
        '<aside style="position:absolute;inset:50px auto auto 50px;width:80px;height:120px;overflow:hidden">' +
        '<canvas width="1520" height="980"></canvas></aside></main>';
      const cropped = (await readOpening(art)).shape;
      assert.deepEqual(cropped.media.slice(2), [28, 57], 'an inset zoom cannot replace the original');
      assert(cropped.heading[2] >= 90 && cropped.heading[1] < 12, 'first display line in the grid');
      assert(!cropped.spread);
      const near = (await readOpening('<h1 style="font:30px Arial">A room</h1>' +
        '<h2 style="margin-top:550px;font:34px Arial">Other rooms</h2>', { width: 390 })).shape;
      assert(near.heading[1] < 20);
      // Keep the large product name, even if its h1 sets the size of the subtitle.
      const headline = async (label, y = 350, extra = '') => {
        const view = await readOpening('<h1 style="font:20px/1 Arial"><strong style="font-size:82px;' + extra + '">' +
          label + '</strong> Desk calendar</h1>' +
          '<h2 style="position:absolute;top:' + y + 'px;margin:0;font:42px/1 Arial">Paper wheels</h2>', { width: 390 });
        return view.shape.heading[1];
      };
      assert.equal(await headline('Orbit'), 0);
      assert.equal(await headline('O'), 39, 'a drop cap alone');
      assert.equal(await headline('Orbit', 350, 'opacity:0'), 39);
      assert.equal(await headline('Orbit', 350, 'position:absolute;top:950px'), 39);
      assert.equal(await headline('O', 892), 0, 'only a sliver of the next section');
      console.log('ok - the opening title follows visible display type inside a smaller heading');
      const targets = async (control, cover = '') => {
        await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
        await call('Page.setDocumentContent', { frameId: frameTree.frame.id, html: title + css +
          '<style>#hit{display:block;width:120px;height:40px;padding:0;border:0;margin:20px;position:relative}' +
          '#hit.small{height:18px}#hit.big:before{content:"";position:absolute;inset:-9px}#art{position:absolute;inset:0}</style>' +
          control + cover });
        const expression = '(' + inspectPage.toString() + ')({width:390})';
        const reply = await call('Runtime.evaluate', { expression, returnByValue: true });
        assert(!reply.exceptionDetails, reply.exceptionDetails?.exception?.description);
        return reply.result.value.findings.filter(f => ['covered','off-edge','touch','tracking','keyboard','image-target'].includes(f.code)).map(f => [f.code, f.where]);
      };
      // A loadable image and a labeled control alone do not prove that the
      // image can receive a click. Check the same case with restored height.
      const floated = (button = '', picture = '') =>
        '<button aria-label="Inspect" id="hit" style="height:0;overflow:visible;' + button + '">' +
        '<svg aria-hidden="true" style="position:absolute;left:2px;top:3px;width:90px;height:76px;pointer-events:none;' +
        picture + '"><rect width="100%" height="100%"/></svg></button>';
      assert.deepEqual(await targets(floated()), [['image-target', '#hit']]);
      assert.deepEqual(await targets(floated('width:0;height:100px')), [['image-target', '#hit']]);
      assert.deepEqual(await targets(floated('height:90px')), []);
      assert.deepEqual(await targets(floated('height:auto;aspect-ratio:1')), []);
      assert.deepEqual(await targets(floated('margin-left:-46px')), [['image-target', '#hit']]);
      assert.deepEqual(await targets(floated('', 'pointer-events:auto')), []);
      assert.deepEqual(await targets(floated(), '<style>#hit:after{content:"";position:absolute;left:0;top:0;width:90px;height:80px}</style>'), []);
      assert.deepEqual(await targets(floated(), '<div id="art" role="dialog" aria-modal="true"></div>'), []);
      for (const rule of ['display:none','overflow:hidden','opacity:0','visibility:hidden','margin-left:520px'])
        assert.deepEqual(await targets(floated(rule)), []);
      for (const rule of ['display:none','opacity:0','visibility:hidden','left:510px','width:17px'])
        assert.deepEqual(await targets(floated('',rule)), []);
      for (const attr of ['inert','aria-hidden="true"','aria-disabled="true"','disabled'])
        assert.deepEqual(await targets(floated().replace('<button','<button '+attr)), []);
      console.log('ok - distinguish a painted button image from an actual clickable box');
      const target = '<button id="hit"><span>Menu</span></button>';
      assert.deepEqual(await targets(target), []);
      assert.deepEqual(await targets(target, '<div id="art"></div>'), [['covered', '#hit']]);
      const list = (content, rules = '') => '<div style="width:172px;height:80px;overflow:auto;' + rules +
        '">' + content + '</div>';
      const gap = '<div style="height:150px"></div>', cover = '<div id="art"></div>';
      const rail = offset => target.replace('id="hit"', 'id="hit" style="margin-inline-start:' + offset + 'px"');
      assert.deepEqual(await targets(list(gap + target), cover), []);
      assert.deepEqual(await targets(list(gap + target, 'overflow:hidden'), cover), [['covered', '#hit']]);
      assert.deepEqual(await targets(list(target + gap), cover), [['covered', '#hit']]);
      assert.deepEqual(await targets(list(rail(210)), cover), []);
      const arrow=rail(400).replace('<span>Menu</span>','<svg aria-hidden="true" width="12" height="12"></svg>');
      // A zero-overflow page can still hide an entire button. A real scroll
      // container makes it reachable. The control can leave on either side.
      for (const cut of ['overflow:hidden','overflow:clip']) {
        assert.deepEqual(await targets(list(arrow,cut)),[['off-edge','#hit']]);
        assert.deepEqual(await targets(list(arrow,cut+';direction:rtl')),[['off-edge','#hit']]);
        for (const attr of ['inert','aria-hidden="true"','aria-roledescription="carousel"'])
          assert.deepEqual(await targets('<div '+attr+'>'+list(arrow,cut)+'</div>'),[]);
        assert.deepEqual(await targets(list(list(arrow),cut)),[]);
      }
      assert.deepEqual(await targets(list(arrow)),[]);
      assert.deepEqual(await targets(list(rail(210), 'margin-left:205px;direction:rtl'), cover), []);
      assert.deepEqual(await targets(list(rail(-155) + gap, 'margin-left:190px'), cover), [['covered', '#hit']]);
      const above = target.replace('id="hit"', 'id="hit" style="transform:translateY(-125px)"');
      assert.deepEqual(await targets(list(above + gap, 'margin-top:195px'), cover), [['covered', '#hit']]);
      console.log('ok - distinguish a reachable scrolled item from an obstructed or permanently clipped control');
      assert.deepEqual(await targets(target, '<div id="art" style="pointer-events:none"></div>'), []);
      assert.deepEqual(await targets(target, '<div id="art" style="width:60px"></div>'), []);
      assert.deepEqual(await targets(target, '<div id="art" role="dialog" aria-modal="true"></div>'), []);
      assert.deepEqual(await targets('<input id="hit"><label for="hit" id="art">Name</label>'), []);
      assert.deepEqual(await targets('<button id="hit" class="small">Edit</button>'), [['touch', '#hit']]);
      assert.deepEqual(await targets('<button id="hit" class="small big">Edit</button>'), []);
      const row = '<a id="album" href="work.html" style="display:contents"><span>Listen</span></a>';
      assert.deepEqual(await targets(row), [['keyboard', '#album']]);
      assert.deepEqual(await targets('<a id="name" href="work.html" style="display:contents">Open</a>'),
        [['keyboard', '#name']]);
      for (const hidden of ['inert', 'hidden', 'aria-hidden="true"', 'style="visibility:hidden"'])
        assert.deepEqual(await targets('<div ' + hidden + '>' + row + '</div>'), []);
      assert.deepEqual(await targets(row.replace('display:contents','display:grid')), []);
      assert.deepEqual(await targets('<div style="display:contents"><a href="x.html">Details</a></div>'), []);
      console.log('ok - flag links without their own box even when children take clicks');
      console.log('ok - find blocked controls and count working touch padding outside the border');
      const solid = '<div role="img" aria-label="Print"><div id="press" style="font:800 62px Arial;letter-spacing:-.20em">HH</div></div>';
      assert.deepEqual(await targets(solid), [['tracking', '#press']]);
      assert.deepEqual(await targets(solid.replace('-.20em', '-.01em')), []);
      assert.deepEqual(await targets(solid.replace('-.20em', '-.04em')), []);
      assert.deepEqual(await targets(solid.replace('HH', 'fi')), []);
      assert.deepEqual(await targets(solid.replace('HH', '前後')), []);
      assert.deepEqual(await targets(solid.replace('62px', '16px')), []);
      assert.deepEqual(await targets(solid.replace('role="img"', 'aria-hidden="true"')), []);
      console.log('ok - a pair of display letters overlaps at the measured spacing');
      const beside = (gap, copy = 'secret-item', other = '') =>
        '<main style="display:flex;align-items:center">' +
        '<h1 id="cover" style="font:60px/1 Arial;margin:0 ' + gap + 'px 0 0">Ship <span>today</span></h1>' +
        '<p style="font:18px Arial">' + copy + '</p>' + other + '</main>';
      const close = await opening(beside(3));
      assert.deepEqual(close.map(f => [f.code, f.where]), [['heading-gap', '#cover']]);
      assert.deepEqual((await opening(beside(-10))).map(f => f.code), ['heading-gap']);
      assert.deepEqual(await opening(beside(21)), []);
      assert.deepEqual(await opening(beside(0, '<span style="opacity:0">secret-item</span>')), []);
      assert.deepEqual(await opening(beside(0), { kind: 'dashboard' }), []);
      assert.deepEqual(await opening(beside(0).replace('display:flex', 'display:block')), []);
      assert.deepEqual(await opening(beside(0).replace('margin:0', 'width:730px;margin:0')), []);
      assert.deepEqual(await opening(beside(0).replace('<span>today</span>', '<span>today</span><br>at noon')
        .replace('align-items:center', 'align-items:end').replace('at noon', 'at 4')), []);
      const labels = '<span>secret-item</span> '.repeat(14);
      const surplus = '<nav>' + labels.repeat(3) + '</nav><div hidden>' + labels + '</div>' +
        '<span style="position:absolute;left:-6000px">' + labels + '</span>' +
        '<div style="opacity:0">' + labels + '</div><div style="position:absolute;top:1050px">' + labels + '</div>';
      const split = (inside, extra = '') => '<header style="display:grid;grid-template-columns:1fr 1fr;align-items:center;margin:0 6vw">' +
        '<h1>Read a job log</h1><div id="preview" style="border:1px solid #bbb;border-radius:12px;height:520px;font:12px Arial;' +
        extra + '">' + inside + '</div></header>';
      const card = split(labels + surplus);
      const hints = await opening(card);
      assert.deepEqual(hints.map(f => f.code), ['framed-split', 'small-parts']);
      assert(hints.every(f => f.where === '#preview'));
      assert.match(hints[1].what, /^14 of 14 /);
      assert.deepEqual(await opening(card, { full: false }), []);
      assert.deepEqual(await opening(card, { kind: 'dashboard' }), []);
      assert.deepEqual(await opening(card, { width: 390 }), []);
      assert.deepEqual(await opening(split('<div role="grid">' + labels.repeat(4) + '</div>')), []);
      assert.deepEqual(await opening(split('<time>Jan 12</time>'.repeat(45), 'background:#1644cc;color:white')), []);
      assert.deepEqual(await opening(split('<p>' + labels.repeat(4) + '</p>', 'background:#173449;color:white')), []);
      assert.deepEqual(await opening('<h1>Samples</h1>' + surplus), []);
      assert.deepEqual((await opening('<h1>Samples</h1>' + labels.repeat(3))).map(f => f.code), ['busy-opening']);
      const intro = '<h1>Read a job log</h1>' + labels + surplus;
      const preview = intro + '<button>Open the log</button>';
      assert.deepEqual(await opening(intro), []);
      const dense = await opening(preview);
      assert.deepEqual(dense.map(f => f.code), ['busy-opening']);
      assert.match(dense[0].what, /^16 visible text groups /);
      for (const kind of ['site', 'dashboard', 'portfolio', 'place', 'product'])
        assert.deepEqual(await opening(preview, { kind }), []);
      assert.deepEqual(await opening(preview, { full: false }), []);
      assert.deepEqual(await opening(preview, { width: 390 }), []);
      assert.deepEqual((await opening(preview + labels.repeat(2), { kind: 'place' })).map(f => f.code), ['busy-opening']);
      // Five small notes in opposite corners around a title and choices.
      // Total copy can be short and individual labels can be 18px.
      const lead = '<section id="intro"><h1>Choose a room</h1>' +
        '<p style="font-size:22px">Three double rooms</p>' +
        '<label style="font-size:38px">Day</label> <label style="font-size:38px">Night</label>';
      const notes = Array.from({ length: 5 }, (_, i) =>
        '<span style="font:18px Arial;position:absolute;left:' + (i % 2 ? 55 : 5) +
        '%;top:' + (220 + i * 120) + 'px">secret-item</span>').join('');
      const scattered = lead + notes + surplus + '</section>';
      const fragments = async (html, options) => (await opening(html, options)).filter(h => h.code === 'scattered-copy');
      for (const width of [1440, 390]) {
        const [issue] = await fragments(scattered, { width, kind: 'place' });
        assert.equal(issue?.where, '#intro');
        assert.match(issue.what, /^5 small text groups/);
        const nested = scattered.replace('<h1>', '<header><h1>').replace('</h1>', '</h1></header>');
        assert.equal((await fragments(nested, { width, kind: 'software' })).length, 1);
        assert.deepEqual(await fragments(scattered, { width, kind: 'dashboard' }), []);
        assert.deepEqual(await fragments(scattered, { width, full: false }), []);
        assert.deepEqual(await fragments(lead + '</section><section>' + notes + '</section>', { width }), []);
        assert.deepEqual(await fragments(lead + '<form>' + notes + '</form></section>', { width }), []);
        assert.deepEqual(await fragments(lead + '<p>' + labels + '</p></section>', { width }), []);
        assert.deepEqual(await fragments(scattered.replaceAll('left:55%', 'left:5%'), { width }), []);
        assert.deepEqual(await fragments(scattered.replaceAll('18px Arial', '24px Arial'), { width }), []);
      }
      await call('Emulation.clearDeviceMetricsOverride', {});
      console.log('ok - opening advice measures visible groups, keeps grids, examples and dashboard controls intact');

      // Seek the same fixture in a page without converting it to a Blob first.
      const server = await serveFolder(root, { from: 5460, to: 5479 });
      try {
        const call = (method, params) => browser.call(method, params, sessionId);
        await call('Page.enable', {});
        let loaded = false;
        const stop = browser.on(e => { if (e.sessionId === sessionId && e.method === 'Page.loadEventFired') loaded = true; });
        await call('Page.navigate', { url: server.url(path.join(root, 'demo.html')) });
        const deadline = Date.now() + 12000;
        while (!loaded && Date.now() < deadline) await pause(40);
        stop();
        assert(loaded);
        const seek = async url => {
          const video = document.createElement('video');
          const when = (event, act) => new Promise((resolve, reject) => {
            video.addEventListener(event, resolve, { once: true });
            video.onerror = () => reject(Error(video.error.message));
            act();
          });
          await when('loadedmetadata', () => { video.src = url; video.load(); });
          const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
          const out = [];
          for (const t of [3.1, 7.1, 1.1]) {
            await when('seeked', () => { video.currentTime = t; });
            g.drawImage(video, 0, 0);
            out.push(g.getImageData(5, 5, 1, 1).data[0]);
          }
          return out;
        };
        const expression = '(' + seek.toString() + ')(' + JSON.stringify(server.url(movie)) + ')';
        const reply = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        const values = reply.result.value;
        assert(values?.length === 3 && values.every((p, i) => Math.abs(p - [255,147,21][i]) < 8),
          'unexpected video seek colors ' + (reply.exceptionDetails?.text || values));
        console.log('ok - actual served film pixels after forward and backward seeks');
      } finally { await server.close(); }
    } finally { await browser.close(); }
    assert.equal(browser.pending, 0);
    assert(!fs.existsSync(browser.profile));
    assert(timers() <= before, 'a completed browser must release its shutdown timers');
    console.log('ok - browser releases shutdown timers and removes its temporary profile');

    const preview = await run(['--assets', 'art', '--name', 'art'], 0);
    assert.match(preview, /2 images, 0 unreadable, 2 skipped/);
    const jpeg = fs.readFileSync(path.join(base, 'art/sources.jpg'));
    assert.equal(jpeg.readUInt16BE(), 0xffd8);
    assert(jpeg.length > 2000);
    assert(!preview.includes('quoted'), 'image names stay in the local preview');
    fs.writeFileSync(path.join(source, 'failed.png'), 'corrupt image');
    const partial = await run(['--assets', 'art', '--name', 'partial'], 1);
    assert.match(partial, /2 images, 1 unreadable, 2 skipped/);
    assert.equal(fs.readFileSync(path.join(source, labels[0]), 'utf8'), svg);
    console.log('ok - supplied work preview, hidden items, count and size caps, malformed input');
    const set = path.join(root, 'crops');
    fs.mkdirSync(set);
    const field = color => '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000">' +
      '<rect width="100%" height="100%" fill="' + color + '"/><rect x="780" y="400" width="160" height="120" fill="red"/></svg>';
    for (const [i, color] of ['black', 'white', 'none'].entries())
      fs.writeFileSync(path.join(set, 'local' + i + '.svg'), field(color));
    fs.writeFileSync(path.join(set, 'local3.svg'), field('#123456'));
    const crops = async (choice, region, expected = { fill: '#ff0000', ink: '#000' }) => {
      const printed = await run(['--assets', 'crops', '--cover', choice + ':' + region, '--name', 'frames'], 0);
      assert.match(printed, /cover.jpg and cover.json/);
      assert(!printed.includes('local' + (choice - 1)));
      const img = fs.readFileSync(path.join(base, 'frames/cover.jpg'));
      assert(img.length > 2000 && img.readUInt16BE() === 0xffd8);
      const { name, pixels, keep, swatch, frames } = JSON.parse(fs.readFileSync(path.join(base, 'frames/cover.json')));
      assert.deepEqual(swatch, expected);
      assert.equal(name, 'local' + (choice - 1) + '.svg');
      assert.deepEqual(pixels, [1000, 1000]);
      assert.equal(keep.join(','), region);
      assert.deepEqual(frames.map(f => f.viewport[0]), [1440, 1024, 768, 390, 320]);
      for (const { frame: [w, h], viewport, objectPosition, title } of frames) {
        assert(w > 0 && h > 0 && w <= viewport[0] && h <= viewport[1]);
        const [px, py] = objectPosition.split(' ').map(parseFloat);
        assert([px, py].every(n => n >= 0 && n <= 100));
        const full = Math.max(w, h);
        const [x, y, right, bottom] = keep.map((v, i) => (v * full + (i % 2 ? (h - full) * py : (w - full) * px)) / 100);
        assert(x > -.01 && y > -.01 && right <= w + .01 && bottom <= h + .01);
        if (title) {
          const [a, b, bw, bh] = title.xywh;
          assert(a >= 0 && b >= 0 && a + bw <= w && b + bh <= h);
          assert(a + bw <= x || b + bh <= y || a >= right || b >= bottom);
        }
      }
      return frames;
    };
    for (const [i, ink] of ['#fff', '#000', undefined].entries()) {
      const frames = await crops(i + 1, '73,35,99,58');
      assert(frames[0].centerFits && !frames.at(-1).centerFits);
      assert(frames.every(frame => frame.title?.ink === ink));
    }
    await crops(1, '1,3,25,55', null);
    await crops(3, '1,3,25,55', null);
    await crops(4, '1,3,25,55', { fill: '#123456', ink: '#fff' });
    const intact = await crops(1, '0,0,100,100');
    assert(intact.every(({ frame, title }) => frame[0] === frame[1] && title === null));
    assert.equal(fs.readFileSync(path.join(set, 'local0.svg'), 'utf8'), field('black'));
    console.log('ok - cover keeps an off-center subject, accounts for text, alpha and a forced change of aspect');
    const type = await run(['--assets', 'faces', '--name', 'type'], 0);
    assert.match(type, /1 fonts? .*0 unreadable, 0 skipped/);
    assert(!type.includes('Personal'), 'font names stay in the local preview');
    const fontProof = name => JSON.parse(fs.readFileSync(path.join(base, name, 'fonts.json')));
    const [font] = fontProof('type');
    assert.equal(font.name, fontName);
    assert.equal(font.ok, true);
    assert.equal(font.fallback, false);
    assert.match(font.title, /Hanken/);
    assert.deepEqual(font.axes.map(a => [a.tag, a.minValue, a.defaultValue, a.maxValue]), [['wght', 100, 400, 900]]);
    assert(!JSON.stringify(font).includes(root));
    const proofFile = name => fs.readFileSync(path.join(base, name, 'sources.jpg'));
    assert.equal(proofFile('type').readUInt16BE(), 0xffd8);
    assert(proofFile('type').length > 5000);
    fs.writeFileSync(path.join(faces, 'flat.svg'), svg);
    fs.writeFileSync(path.join(faces, 'broken.ttf'), 'bad font');
    fs.writeFileSync(path.join(faces, 'broken.mp4'), 'bad clip');
    fs.writeFileSync(path.join(faces, filmName), flash);
    const both = await run(['--assets', 'faces', '--name', 'both'], 1);
    assert.match(both, /1 image, 1 video .*1 font .*2 unreadable, 0 skipped/);
    assert.deepEqual(readFilm('both').map(f => f.ok), [true, false]);
    assert.deepEqual(fontProof('both').map(f => f.ok), [true, false]);
    assert(proofFile('both').length > proofFile('type').length);
    assert.deepEqual(fs.readFileSync(path.join(faces, fontName)), fs.readFileSync(face));
    console.log('ok - native font specimens, variation axes, mixed media and unreadable faces');
    write('edition.html', '<main><div style="height:1240px">Earlier</div>' +
      '<section id="pair" style="min-height:180svh"><h1>Prints</h1></section></main>' +
      '<script>if(location.search!=="?edition=sample"||location.hash!=="#pair")throw Error("wrong entry")</script>');
    const route = await run(['edition.html?edition=sample#pair', '--strip', '--name', 'selection', '--json'], 0);
    assert(!route.includes('edition=sample'), 'route details stay out of reports');
    const restored = read('selection').views;
    assert.equal(restored.length, 5);
    for (const v of restored.slice(0, 2)) {
      assert.equal(v.frames[0], 1240);
      assert.equal(v.frames.at(-1), v.scroll);
      assert(v.frames.every(y => y >= 1240), 'skip the introduction before the linked section');
    }
    const names = ['desktop', 'phone', '1024x768', '768x1024', '320x720'];
    assert.deepEqual(restored.map(v => v.image), names.map(n => n + '.jpg'));
    images('selection', names);
    // A client can replace the shell after the browser has already
    // resolved the hash. Inspect the miss as it was, before strip capture.
    write('arrival.html', '<main><h1 style="height:100svh">Spring</h1><section>Film</section></main>' +
      '<script>onload=()=>requestAnimationFrame(()=>{' +
      'const part=document.querySelector("section");part.id="print-2";window.scrollTo(0,0);' +
      'if(location.search==="?go")setTimeout(()=>part.scrollIntoView(),235)' +
      '})</script>');
    const arrival = ['--at', '390', '--strip', '--json', '--name'];
    const missed = await run(['arrival.html?late#print-2', ...arrival, 'missed'], 0);
    const wrong = read('missed').views[0];
    const offTarget = v => v.findings.filter(f => f.code === 'fragment-position');
    assert.equal(wrong.frames[0], 0);
    assert.deepEqual(offTarget(wrong).map(f => [f.where, f.level]), [['page', 'review']]);
    assert(!missed.includes('print-2') && !missed.includes('?late'), 'keep the private route out of reports');
    await run(['arrival.html?go#print-2', ...arrival, 'arrived'], 0);
    const late = read('arrived').views[0];
    assert(late.frames[0] >= 700 && !offTarget(late).length, 'allow a late repair and keep its final position');
    assert(restored.every(v => !offTarget(v).length), 'native anchor is in view');
    console.log('ok - late section arrival, preserved scroll, offscreen section, private fragment');
    write('map.html#plan.html', '<h1>Literal filename</h1>');
    await run(['map.html#plan.html', '--quick', '--name', 'literal'], 0);
    console.log('ok - fresh local routes, initial anchor offset, literal hash in filename');

    write('loading.html', '<main aria-busy="true" style="height:86vh">Preparing the model</main>' +
      '<div aria-busy="true" style="height:8px">Updating</div>' +
      '<div aria-busy="true" style="position:fixed;inset:0;opacity:0"></div>' +
      '<div aria-busy="true" hidden style="height:90vh"></div>' +
      '<div aria-busy="true" style="margin-top:110vh;height:90vh"></div>' +
      '<script>if(innerWidth>600)setTimeout(()=>{const m=document.querySelector("main");' +
      'm.innerHTML="<h1>Inspect the shoe</h1>";m.setAttribute("aria-busy","false")},480)</script>');
    const loadNote = await run(['loading.html', '--quick', '--name', 'loading'], 0);
    const [settled, pending] = read('loading').views;
    assert(settled.shape.heading && !settled.findings.some(f => f.code === 'busy'));
    assert(pending.findings.some(f => f.code === 'busy' && f.level === 'review'));
    assert.match(loadNote, /busy 390/);
    console.log('ok - delay the visible busy view, ignore hidden, small and offscreen work and report a stuck loader');

    write('bad.html', '<div style="overflow:hidden"><div style="width:1600px;height:4px"></div></div>' +
      '<div style="overflow:auto"><div style="width:1500px;height:4px"></div></div>' +
      '<main id="edge"><section><div style="font:12px monospace">AN EXHIBITION</div>' +
      '<h1 style="font-family:Georgia">Shaping the future<br>of digital<br>design</h1><a href="#missing">Look</a>' +
      '<img src="absent.png"><button></button></section><section><span>01</span>' +
      '<div style="font:12px Arial">The illustrated calendar</div>' +
      '<p id="display" style="margin:15px 0;font:52px Georgia">One <em>day.</em></p>' +
      '<h2 style="font:54px Arial"><span id="lead" style="display:block;font:10px Arial">About</span>Our studio</h2>' +
      '<p style="color:#174073">Low contrast</p><p id="pitch">Where precision meets tradition.</p>' +
      '<p id="detail">A red band sits where land meets sky.</p></section><section>Details</section></main>' +
      '<script>if(innerWidth===390)throw Error("project-private-error")</script>' +
      '<style>@media(max-width:350px){main{width:351px}}</style>');
    await run(['bad.html', '--name', 'bad'], 1);
    const bad = read('bad');
    assert.deepEqual(bad.views.map(v => v.width), [1440, 390, 1024, 768, 320]);
    assert(bad.views.at(-1).reduced);
    assert(!bad.views[0].reduced);
    const widths = code => bad.views.filter(v => v.findings.some(f => f.code === code)).map(v => v.width);
    for (const code of ['image', 'resource', 'fragment', 'name', 'alt', 'eyebrow', 'ordinal', 'serif', 'mono-label', 'generic-copy', 'headline', 'contrast'])
      assert(widths(code).length, code + ' missing');
    const hint = bad.views[0].findings.find(f => f.code === 'headline').what;
    assert.match(hint, /^3 lines\. Aim for two at most\. Try more width, .*Keep the subject, verb and conditions.*place, date or price beside the heading/);
    const includes = (code, where) => bad.views[0].findings.some(f => f.code === code && f.where === where);
    assert(includes('generic-copy', '#pitch'), 'catch a standalone slogan');
    assert(!includes('generic-copy', '#detail'), 'keep a concrete picture description');
    assert(includes('italic', '#display') && includes('serif', '#display'), 'recognize an unmarked display paragraph');
    assert(includes('eyebrow', '#lead'), 'pre-title inside a heading');
    assert.deepEqual(widths('overflow'), [320]);
    assert.equal(bad.views.at(-1).findings.find(f => f.code === 'overflow').where, '#edge',
      'locate the overflowing element on a phone even with an earlier cropped or scrollable box');
    assert.deepEqual(widths('exception'), [390]);
    assert(!JSON.stringify(bad).includes('project-private-error'), 'no exception messages in report');
    images('bad');
    console.log('ok - adverse page, all widths including phone-only exception and narrow overflow (' + bad.elapsedMs + ' ms)');

    write('edges.html', '<h1>Cover study</h1><p>Photo and caption</p><div style="overflow:auto"><div style="width:2010px">Strip</div></div>' +
      '<style>@media(max-width:780px){h1{font-size:28px}}@media(780px < width < 783px){p{width:783px}}' +
      '@supports(display:flex){@media(min-width:47.5em) and (max-width:48rem){p{min-width:764px}}}' +
      '@media(min-width:2500px){body{width:3000px}}@media(max-height:500px){body{margin:0}}</style>');
    const breaks = await run(['edges.html', '--quick', '--edges', '--name', 'edges'], 0);
    const [desktop, phone] = read('edges').views;
    assert.deepEqual(desktop.edges.filter(([, n]) => n > 1), [[781, 2], [761, 3], [760, 4]]);
    assert(desktop.edges.some(([w]) => w === 782) && desktop.edges.some(([w]) => w === 759));
    assert(!desktop.edges.some(([w]) => w > 1920 || w < 320 || w === 500));
    assert.equal(phone.edges, undefined);
    assert.equal(desktop.counts.resize, 3);
    assert.match(breaks, /REVIEW resize 781\/761\/760 .*--at 781x900/);
    assert(!bad.views.some(v => v.edges));
    console.log('ok - responsive sweep checks either side of width breakpoints and keeps scrollers local');

    write('over-picture.html', '<style>figure{margin:0;position:relative;color:white;height:390px}' +
      'img{position:absolute;width:100%;height:100%;pointer-events:none}p{position:relative;margin:0;padding:16px}' +
      '#cross{color:#161616}#block{color:#aaa;background:white}#rich{background:linear-gradient(to right,#fff,#fff)}' +
      '@media(min-width:700px){#cross{color:white}}</style>' +
      '<figure><img alt="" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22%3E' +
      '%3Crect width=%22100%25%22 height=%22100%25%22 fill=%22%23161616%22/%3E%3C/svg%3E">' +
      '<p id="clear">Light text in front of a dark image</p>' +
      '<p id="cross">Sample caption with a phone-only problem</p>' +
      '<p id="credit"><a style="color:inherit" href="#clear">A person</a> (<a style="color:inherit" href="#cross">Source</a>)</p>' +
      '<p id="block">Low contrast on an opaque panel</p><p id="rich">White text on a white gradient</p></figure>');
    await run(['over-picture.html', '--quick', '--name', 'over-picture'], 0);
    for (const view of read('over-picture').views) {
      const by = code => view.findings.filter(f => f.code === code).map(f => f.where);
      assert.deepEqual(by('contrast'), ['#block']);
      assert.deepEqual(by('image-text'), view.width === 390 ? ['#cross', '#rich'] : ['#rich']);
      assert.equal(view.counts['image-text'], by('image-text').length);
      assert(!('swatches' in view) && !JSON.stringify(view).includes('Sample caption'));
    }
    console.log('ok - check actual type over a sibling photo and gradient, preserve opaque panel checks');

    write('late-growth.html', '<main style="height:1750px"><h1>Photo essay</h1></main>' +
      '<footer>Last train</footer><script>' +
      'let n=0;addEventListener("scroll",()=>{const main=document.querySelector("main");' +
      'if(++n===1)main.style.height="2130px";else if(n===2)main.style.height="2530px"})</script>');
    await run(['late-growth.html', '--at', '390', '--full', '--name', 'late-growth'], 0);
    const growing = read('late-growth').views[0];
    assert(growing.scroll >= 2530 - growing.height);
    assert.equal(growing.frames.at(-1), growing.scroll);
    assert(growing.frames.length <= 12);
    console.log('ok - the final sample follows a change in document height without adding frames');

    write('cut.html', '<style>main{overflow:hidden}p{white-space:nowrap;margin:1em 0;line-height:1.4}' +
      '@media(max-width:600px){#time{margin-left:calc(100% - 65px)}#side{margin-left:-52px}}</style>' +
      '<main><h1>Find the delay</h1><p id="time">1,200 ms for four adjacent seats</p><p id="side">Morning session</p>' +
      '<p id="scroll" style="overflow-x:auto"><span style="display:inline-block;width:180vw">This can scroll on a phone all the way to this ending</span></p>' +
      '<p style="overflow:hidden;text-overflow:ellipsis">An intentionally shortened value with a much longer name</p>' +
      '<p style="margin-left:-25px" aria-hidden="true">Moving decoration</p>' +
      '<p style="margin-left:-25px;opacity:0">Hidden option</p><p style="margin-left:110vw">Next slide</p></main>');
    await run(['cut.html', '--quick', '--name', 'cut'], 0);
    for (const { width, findings } of read('cut').views) {
      assert(!findings.some(f => f.code === 'overflow'));
      assert.deepEqual(findings.filter(f => f.code === 'cut-text').map(f => f.where).sort(),
        width < 600 ? ['#side', '#time'] : []);
    }
    console.log('ok - clipped words at either edge without page overflow, skipping scrollable and hidden text');

    write('menu.html', '<style>header{display:flex;gap:12px}nav{display:flex;gap:16px}a{font:16px Arial;display:flex}' +
      '@media(max-width:600px){header{gap:0}}</style>' +
      '<header><a href="#town"><b>Tour</b> Land</a><nav><a href="#room" id="word"><span>Rooms</span></a>' +
      '<a href="#end">Plan</a></nav></header>' +
      '<nav><a href="#first" style="padding:5px 8px">Morning</a><button type="button">Afternoon</button></nav>' +
      '<nav style="gap:0"><a href="#x"><span>First</span><strong>View</strong></a>' +
      '<a href="#y" style="opacity:0">Hidden</a><a href="#z"><span>Last</span>  </a> <a href="#n" style="padding-left:12px">   Day</a></nav>' +
      '<nav id="repeated"><a href="#town">Print size ↓</a><a href="#time">Studio <i>↓</i></a><a href="#x">Enquiry ↓</a></nav>' +
      '<nav><a href="#town">↑ Back</a><a href="#x">↓</a><a href="#y" style="opacity:0">Next ↓</a></nav>' +
      '<style>.down a::after{content:"↘"}@media(max-width:600px){.down{display:none}}</style>' +
      '<div role="navigation" id="type" class="down"><a href="#x">Books</a> <a href="#y">Signs</a></div>' +
      '<nav><a href="other.html">Index ↗</a><a href="second.html">Shop ↗</a></nav>' +
      '<p><a href="#town">Office ↓</a> <a href="#time">Library ↓</a></p>');
    await run(['menu.html', '--quick', '--name', 'menu'], 0);
    for (const { width, findings } of read('menu').views) {
      assert.deepEqual(findings.filter(f => f.code === 'menu-gap').map(f => f.where),
        width < 600 ? ['#word'] : []);
      assert.deepEqual(findings.filter(f => f.code === 'menu-arrows').map(f => f.where),
        width < 600 ? ['#repeated'] : ['#repeated', '#type']);
    }
    console.log('ok - menu spacing and arrows on repeated local links, skipping hidden and unrelated controls');

    write('type.html', '<main><h1 id="studio" style="font:12px Arial">Illustration Studio</h1>' +
      '<p id="display" style="margin:12px 0;font:56px/1 Arial">Open <em>at 9</em>?</p>' +
      '<div style="font:72px Arial">1,203 ms</div>' +
      '<h2 style="font:36px Arial;height:100px"><b style="display:block;font:16px Arial">January</b></h2>' +
      '<time>01</time><data>02</data><output><span>03</span></output><p>24</p>' +
      '<h2 style="font:32px Arial"><span style="display:block">One</span><span style="display:block">Two</span></h2>' +
      '<label for="width" style="font:14px Arial">Rod width</label>' +
      '<div style="font:52px Arial;display:flex;align-items:baseline;margin:12px 0"><input id="width" type="number" value="210" style="width:4ch;font:inherit"><span>cm</span></div>' +
      '<label for="tone" style="display:block;font:14px Arial">Color</label>' +
      '<strong style="display:block;font:36px Arial;margin:12px 0">Seablue</strong><input id="tone" value="Seablue">' +
      '<figure><figcaption>Original 0 units</figcaption><div style="font:50px Arial">AV</div></figure>' +
      '<section><div>Without breakfast <span>0 €</span></div><div style="font:36px Arial">Total <span>236 €</span></div></section>' +
      '<section><h2 style="font:16px Arial">Cue starts at 1.4 seconds</h2><div style="font:34px Arial;display:flex;flex-wrap:wrap">' +
        '<span>00<small>Hours</small></span>:<span>00<small>Minutes</small></span>:<span>01<small>Seconds</small></span></div></section>' +
      '<section><div id="brand" style="text-align:right;font-size:14px"><span>Print shop</span></div>' +
        '<h2 style="margin:10px 0;font:36px Arial">Pine<span style="display:block;font-size:16px">Frame</span></h2></section>' +
      '<section><div style="font-size:14px">Press</div><h2 style="text-align:right;margin:0">Plates</h2></section>' +
      '<label id="fake" style="display:block;font:14px Arial">Look closer</label><h2 style="margin:0">Materials</h2>' +
      '<div id="kicker" style="font-size:13px"><svg width="16" height="16" aria-hidden="true"></svg>Open source</div><h2>Features</h2>' +
      '<div style="font-size:13px"><svg width="110" height="22"></svg>Studio</div><h2>People</h2>' +
      '<div role="button" style="font-size:13px">Filters</div><h2>Collection</h2>' +
      '<div style="font-size:13px"><svg width="20" height="20"><title>Star</title></svg></div><h2>Work</h2>' +
      '<section><h3>On our servers</h3><p style="font-size:16px">We host the service for you.</p>' +
      '<strong style="font:40px Arial">From $20 a month</strong></section>' +
      '<section><h3>Your team</h3><p id="actual" style="font-size:16px">Plans for teams</p><h2 style="font-size:44px;margin:0">Pricing</h2></section>' +
      '<svg width="252" height="225" viewBox="0 0 280 250"><foreignObject width="280" height="250">' +
        '<p id="proof" style="font:60px/1 Arial">Three<br>lines on<br>a print</p></foreignObject></svg>' +
      '<div role="img" aria-label="A sample poster"><p style="font:42px/1 Arial">Silent<br>Film<br>Festival</p></div>' +
      '<section><h2>Studio</h2><p id="description" style="font:40px/1 Arial;width:300px">' +
        'We print a proof of the text beside the picture. That helps us choose a type size and place the fold.</p></section>' +
      // A wordmark's accessible fallback can become one letter per line.
      // An unclipped copy and a visible aria-hidden duplicate still count.
      '<h2 id="sign" style="font:30px monospace;overflow-wrap:anywhere">' +
        '<span style="position:absolute;width:1px;height:1px;clip-path:inset(50%)">Rimshot</span>' +
        '<svg width="230" height="80" aria-hidden="true"><path d="M0 0H120V44H0Z"/></svg></h2>' +
      '<h2 style="font:30px monospace;overflow-wrap:anywhere">' +
        '<span style="position:absolute;width:1px;height:1px;overflow:hidden"><b>Rimshot 30 mm</b></span>Music</h2>' +
      '<h2 style="font:30px monospace;overflow-wrap:anywhere">' +
        '<span style="display:block;width:2px;height:0;overflow:clip">Fallback</span>Music</h2>' +
      '<h2 id="visible" style="font:30px monospace;overflow-wrap:anywhere;width:3ch">' +
        '<span style="display:contents" aria-hidden="true"><span style="overflow:hidden">Rimshot</span></span></h2>' +
      '<h2 id="line" style="font:30px monospace;width:6ch;overflow-wrap:anywhere">Stunden</h2>' +
      '<h2 style="font:30px monospace;width:6ch" id="soft">Stun&shy;den</h2>' +
      '<h2 style="font:30px monospace;width:2.3em;word-break:break-all" id="book">日本の本</h2>' +
      '<h2 id="length" style="font:30px monospace;width:6ch">Over 9 cm</h2>' +
      '<h2 style="font:60px/1 Arial"><span id="part-name" style="display:block;font:34px/1 Arial">Albergo</span>Ondina</h2>' +
      '<h2 id="end">Until <b>10</b><br>Uhr</h2><h2>At 20&nbsp;€</h2>' +
      '<h2>Open<br>12 mm</h2><h2>Over 2<br>nights</h2>' +
      '<h2 id="tight" style="font:40px Arial;word-spacing:-.24em;letter-spacing:-.02em">Im Haus</h2>' +
      '<h2 id="tracked" style="font:40px Arial;letter-spacing:-.12em">Im&nbsp;Haus</h2>' +
      '<h2 id="room" style="font:40px Arial;letter-spacing:-.05em">Im Haus</h2>' +
      '<h2 id="wrap" style="font:40px Arial;letter-spacing:-.12em;width:2em">Im Haus</h2>' +
      '<h2 style="font:35px Arial;letter-spacing:-.13em">東京 京都</h2>' +
      '<p id="stack" style="font:42px/1 Arial">A real<br>page<br>title</p>' +
      '<h2 style="font:24px/1 Arial"><span style="display:block;font-size:70px">Berge<br>sehen</span>' +
        '<span style="display:block;font-size:18px">Fotokurs in Innsbruck</span></h2>' +
      '<h2 id="three" style="font:24px/1 Arial"><span style="font-size:58px">A long<br>real<br>title</span><br>Saturday</h2>' +
      '<h2 id="large" style="font:30px/1 Arial"><b style="font-size:66px">A</b><br>real<br>heading</h2>' +
      '<button style="font-size:52px">Preview <i>work</i></button></main>');
    await run(['type.html', '--quick', '--name', 'type'], 0);
    for (const view of read('type').views) {
      const by = code => view.findings.filter(f => f.code === code);
      assert.deepEqual(by('eyebrow').map(f => f.where).sort(), ['#actual', '#fake', '#kicker', '#studio'],
        'keep real pre-titles, skip names on opposite edges, captions, totals, timecodes, descriptions, artwork and controls');
      assert.deepEqual(by('italic').map(f => f.where), ['#display']);
      assert.deepEqual(by('ordinal'), [], 'preserve data');
      assert.deepEqual(by('split-word').map(f => f.where), ['#visible', '#line']);
      assert.deepEqual(by('word-gap').map(f => f.where), ['#tight', '#tracked']);
      assert.deepEqual(by('unit').map(f => f.where), ['#length', '#end']);
      assert.deepEqual(by('headline').map(f => f.where).sort(), ['#large', '#stack', '#three', '#visible'], 'measure display lines apart from small details');
      assert(by('headline').every(f => f.what.startsWith('3 lines.')));
      assert(view.shape.heading[3] > 4 && view.shape.question && view.shape.numbered, 'use the display line for composition, skip big readouts');
    }
    console.log('ok - size and position override misleading markup, data and controls left alone');

    write('ink.html', '<style>main{background:#102042;color:#fff;height:300svh}h2{font:600 44px/1.1 Arial;margin:0;position:relative}' +
      '.scene{height:100svh;display:grid;align-items:center;padding:0 6vw;position:relative}canvas{position:absolute;width:100%;height:100%}' +
      '.ghost{position:fixed;inset:1em;opacity:.1;color:white}.obscured{position:fixed;top:15px;color:#102042;opacity:0}</style>' +
      '<header style="position:fixed;top:0;left:0;right:0;height:100px;background:#102042;z-index:3">' +
      '<nav><a style="color:white;font:16px Arial" href="#work">Privatemenu</a></nav>' +
      '<button disabled style="color:#102042;background:#102042">Paused</button></header>' +
      '<style>nav{padding:12px}@media (max-width:600px){nav{background:linear-gradient(white,#fafafa)}}</style>' +
      '<h2 style="position:absolute;top:calc(50svh + 26px);color:white">Passage</h2>' +
      '<main id="work"><div class="scene"><h2>Clean edges</h2></div><div class="scene"><canvas></canvas><h2><span>Privateheading</span></h2></div>' +
      '<div class="scene"><h2>Clear again</h2></div><h2 class="ghost">Transient</h2><h2 class="obscured">Hidden</h2>' +
      '<h2 style="position:fixed;top:14px"><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Clipped</span>' +
      '<svg aria-hidden="true" width="94" height="46"><circle cx="75" cy="21" r="13" fill="#fffffd"/></svg></h2></main>' +
      '<script>const c=document.querySelector("canvas"),g=c.getContext("2d");c.width=innerWidth;c.height=innerHeight;' +
      'g.fillStyle="#182634";g.fillRect(0,0,c.width,c.height);' +
      'if(innerWidth>600){const start=document.createRange(),word=document.querySelector("h2 span").firstChild;' +
      'start.setStart(word,0);start.setEnd(word,5);const r=start.getBoundingClientRect();' +
      'g.fillStyle="#f5f2e8";g.fillRect(0,0,r.x+.79*r.width,c.height);' +
      'g.fillStyle="#6a5a46";g.fillRect(r.x+6,0,1,c.height)}</script>');
    await run(['ink.html', '--quick', '--strip', '--name', 'ink'], 0);
    const rendered = read('ink');
    const weak = rendered.views.flatMap(v => v.findings.filter(f => f.code === 'ink').map(f => [v.width, f]));
    assert.deepEqual(weak.map(([w, f]) => [w, f.level]), [[1440, 'review'], [390, 'review']]);
    assert.match(weak[0][1].what, /heading/);
    assert.match(weak[0][1].where, /900px/);
    assert.match(weak[1][1].what, /menu/);
    assert.match(weak[1][1].where, /scroll 0px/);
    assert.doesNotMatch(JSON.stringify(rendered), /Privateheading|Privatemenu/);
    console.log('ok - find the lost heading on canvas and the missing mobile menu on a gradient');

    write('field.html', '<style>input,textarea{width:0;min-width:0;height:32px;border:none;padding:0}' +
      'label{display:flex;width:50%}button{flex:none;width:210px;padding:0}' +
      '#archive{flex:1}textarea{width:32px;padding:0 16px;box-sizing:border-box}</style>' +
      '<main><h1>Photos</h1><label><input id="archive" type="search" aria-label="Search"><button>Browse</button></label>' +
      '<textarea id="caption" aria-label="Caption"></textarea>' +
      '<input type="checkbox"><input type="file"><input readonly><input disabled><input type="hidden">' +
      '<input aria-hidden="true"><input tabindex="-1"><input style="opacity:0">' +
      '<input style="position:absolute;left:-500px"><input style="clip-path:inset(50%)">' +
      '<input style="height:1px"><input style="visibility:hidden"><div inert><input></div>' +
      '<dialog open id="unlabelled"><h2>Review</h2></dialog><dialog>Hidden</dialog>' +
      '<div role="dialog" aria-labelledby="unknown captionText">Already named</div>' +
      '<span id="captionText" hidden>Name here</span><div role="dialog" aria-label="Test">Named</div>' +
      '<div role="dialog" title="Other">Named</div><div inert role="dialog">Disabled</div>' +
      '<div role="alertdialog" aria-labelledby="gone" id="broken">Details</div></main>');
    await run(['field.html', '--quick', '--name', 'field'], 0);
    const cramped = read('field').views.flatMap(v => v.findings.filter(f => f.code === 'field-width')
      .map(f => [v.width, f.where, f.level]));
    assert.deepEqual(cramped, [[1440, '#caption', 'review'], [390, '#archive', 'review'], [390, '#caption', 'review']]);
    console.log('ok - zero-width and padding-only fields without collecting form values');

    for (const view of read('field').views)
      assert.deepEqual(view.findings.filter(f => f.code === 'dialog-name').map(f => f.where).sort(), ['#broken', '#unlabelled']);
    console.log('ok - open dialogs need a name even if they contain text');

    write('intrinsic.html', '<style>body{margin:0}section{display:grid;grid-template-columns:1fr;margin:20px;padding:0}' +
      'article{width:420px}button{padding:0;border:0;width:100%;overflow:hidden}img{height:218px;width:auto}</style>' +
      '<div style="overflow:auto"><div style="width:1200px">Scroller</div></div>' +
      '<section><article>Narrow copy</article><div id="preview">' +
      '<button aria-label="Inspect"><img alt="" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22710%22 height=%22218%22/%3E"></button>' +
      '</div></section>');
    await run(['intrinsic.html', '--quick', '--name', 'intrinsic'], 1);
    const intrinsic = read('intrinsic').views.flatMap(v => v.findings.filter(f => f.code === 'overflow'));
    assert.equal(intrinsic.length, 1);
    assert.equal(intrinsic[0].where, '#preview');
    assert.match(intrinsic[0].what, /340px too wide.*minmax/);
    console.log('ok - identify the over-wide grid item after text and a contained horizontal scroller');

    write('turn.html', `<main style="height:410svh">
        <div id="wheel" style="position:sticky;top:80px;width:78vw;height:78vw;margin:auto;background:#134"></div>
        <div style="overflow:auto"><div style="width:125vw">Scrollable details</div></div>
      </main><script>
        if(innerWidth<600)addEventListener("scroll",()=>{
          document.querySelector("#wheel").style.transform=scrollY>250&&scrollY<2100?"rotate(45deg)":""
        })
      </script>`);
    await run(['turn.html', '--quick', '--strip', '--name', 'turn'], 1);
    const turns = read('turn').views;
    const over = turns.flatMap(v => v.findings.filter(f => f.code === 'overflow').map(f => [v.width, f]));
    assert.equal(over.length, 1);
    assert.equal(over[0][0], 390);
    assert.match(over[0][1].where, /scroll [1-9]\d+px/);
    console.log('ok - page becomes wider during a turn, leave a contained horizontal scroller alone');

    write('pinned.html', '<main style="height:410svh">' +
      '<div style="position:sticky;top:0;width:58%;height:100svh">' +
      '<div id="art" role="img" aria-label="striped fabric" style="height:100%;background:repeating-linear-gradient(45deg,#162b38 0 64px,#f6a335 65px 129px)"></div></div>' +
      '<p style="padding-left:70%">New caption</p><p style="padding-left:70%;margin-top:110vh">One more</p></main>' +
      '<script>if(innerWidth<600)addEventListener("scroll",()=>document.getElementById("art").style.backgroundPositionY=(scrollY/11)+"px")</script>');
    await run(['pinned.html', '--quick', '--strip', '--name', 'pinned'], 0);
    const held = read('pinned');
    assert.deepEqual(held.views.filter(v=>v.findings.some(f=>f.code==='hold')).map(v=>v.width), [1440],
      'only the stationary visual merits review, even when adjacent captions move');
    assert(!/"(?:grid|opening)":/.test(JSON.stringify(held)), 'pixel samples stay out of reports');
    assert.equal(held.views[0].shape.tones.length, 24);
    assert(!held.views[1].shape.tones);
    console.log('ok - scroll strip distinguishes a held picture from motion inside the same box');

    // Each SVG has a wrapper with the same box. Neither it nor the tiny mark
    // should add any evidence to the comparison. Omit a layered layout.
    const trio = '<h1>Costume design</h1><main>' + [1, 2, 3].map(() =>
      '<div role="img" aria-label="Sample"><svg width="100%" height="100%"><rect width="100%" height="100%" fill="navy"/></svg></div>'
    ).join('') + '</main><svg width="24" height="24"></svg>' +
      '<style>main{display:flex;align-items:center;justify-content:space-between;width:90vw;margin:4vh auto}' +
      'main div{width:24vw;height:49vh}main div:nth-child(2){width:33vw;height:66vh}</style>';
    write('trio.html', trio);
    await run(['trio.html', '--at', '1440', '--name', 'trio'], 0);
    const group = read('trio').views[0].shape.spread;
    assert.deepEqual(group.map(([, , w, h]) => [w, h]), [[24, 49], [33, 66], [24, 49]]);
    write('overlay.html', trio + '<style>main div:first-child{transform:translateX(20vw)}</style>');
    await run(['overlay.html', '--at', '1440', '--name', 'overlay'], 0);
    assert(!read('overlay').views[0].shape.spread);

    // Changing the paint and swapping left/right preserve this sequence.
    // The full-size illustration in the middle breaks it.
    const pairs = '<main><h1>At the workshop</h1>' + [1, 2, 3].map(i =>
      '<section><div><h2>Paper ' + i + '</h2><p>Choose the size for your print.</p></div>' +
      '<svg viewBox="0 0 640 400"><rect width="640" height="400" fill="navy"/></svg></section>'
    ).join('') + '</main><style>section{min-height:0;display:flex;align-items:center;justify-content:space-between}' +
      'section div{width:37vw}svg{width:40vw}section:nth-of-type(even){flex-direction:row-reverse}</style>';
    write('pairs.html', pairs);
    const repeatedRows = await run(['pairs.html', '--quick', '--full', '--name', 'pairs'], 0);
    assert.match(repeatedRows, /REVIEW repeated-split/);
    const splits = read('pairs').views.map(v => v.findings.filter(f => f.code === 'repeated-split'));
    assert.equal(splits[0].length, 1);
    assert.equal(splits[0][0].level, 'review');
    assert.equal(splits[1].length, 0);
    write('varied.html', pairs + '<style>section:nth-of-type(2){display:block}section:nth-of-type(2) svg{width:100%}</style>');
    await run(['varied.html', '--at', '1440', '--full', '--name', 'varied'], 0);
    assert(!read('varied').views[0].findings.some(f => f.code === 'repeated-split'));

    // The full check takes scrolling samples at two widths. A tablet layout
    // can still split the offer into small notes only at the other widths.
    const corners = Array.from({length:5}, (_,i) =>
      '<span style="position:absolute;left:' + (i % 2 ? 56 : 5) + '%;top:' + (40 + 10*i) + 'svh">Private</span>').join('');
    // A real comparison can use two columns. Only flag the long, unpaired
    // controls, and repeated introductions that send the eye across the page.
    const lists = '<div class="pricing"><label>Monthly runs <input type="range"></label>' +
      '<dl><dt>Plan</dt><dd>Private trial data</dd></dl></div>';
    const headings = '<section><div class="apart"><h2>Which pages count?</h2>' +
      '<p>Only completed pages count towards the monthly total.</p></div></section>';
    const balancePage = '<style>.apart{display:grid;grid-template-columns:45% 45%;justify-content:space-between;align-items:center}' +
      '.pricing{height:420px;width:62%;margin-left:auto}.pair{display:flex}.pair h2{flex:1;margin:0}</style>' +
      '<main><section><h1>Page usage</h1></section>' + headings;
    const one = '<section><h2>Pricing</h2>' + lists + '</section>';
    write('balance.html', balancePage + headings + one + '</main>');
    await run(['balance.html', '--full', '--at', '1440', '--name', 'balance'], 0);
    const columnNotes = name => read(name).views[0].findings.filter(f => ['offset-list','split-intros'].includes(f.code));
    const checks = columnNotes('balance');
    assert.deepEqual(checks.map(f => f.code).sort(), ['offset-list','split-intros']);
    assert(checks.every(f => f.level === 'review' && /^scroll \d+px$/.test(f.where)));
    assert(!JSON.stringify(checks).includes('Private'));
    // Keep an intentional split and a populated second column.
    write('balanced.html', balancePage + '<section class="pair"><h2>Pricing</h2>' + lists + '</section></main>');
    await run(['balanced.html', '--full', '--at', '1440', '--name', 'balanced'], 0);
    assert.deepEqual(columnNotes('balanced'), []);
    await run(['balance.html', '--full', '--at', '1440', '--kind', 'dashboard', '--name', 'app-balance'], 0);
    assert.deepEqual(columnNotes('app-balance'), []);
    console.log('ok - inspect empty columns and repeated splits without blocking intentional grids or apps');

    write('corners.html', '<main><section><h1>Choose a room</h1><p>Three double rooms</p>' +
      '<strong>Day</strong> <strong>Night</strong>' + corners + '</section></main>' +
      '<style>@media(min-width:1100px),(min-width:360px) and (max-width:680px){span{display:none}}</style>');
    await run(['corners.html', '--full', '--kind', 'place', '--name', 'corners'], 0);
    const notesByWidth = read('corners').views.filter(v => v.findings.some(f => f.code === 'scattered-copy'));
    assert.deepEqual(notesByWidth.map(v => v.width), [1024, 768, 320]);
    assert(notesByWidth.every(v => !v.shape.bands && !v.frames));
    assert(!JSON.stringify(notesByWidth).includes('Private'));

    // Everything below the opening is subject to the same visual review.
    const copy = '<p>A workshop for families choosing when to visit the centre.</p>';
    const part = (n) => '<section><h2>Session ' + n + '</h2>' + copy + '</section>';
    const band = '<section><h1>Study visits</h1>' + copy + '</section>';
    // A linked chapter can keep real sections in reading order with display:contents.
    // Count their visible copy. A single shared surface, even with generous spacing,
    // should not trigger the same hint as changing the background at every join.
    const areas = ['#fff', '#9c3014', '#eee', '#213549', '#fff', '#9c3014', '#eee', '#213549'];
    const build = (paint, tall = false) => '<main>' + areas.map((fill, i) =>
      '<section><div style="background:' + (paint ? fill : '#fff') + ';color:' + (paint && i % 2 ? '#fff' : '#171717') +
      ';padding:10vh 6vw;box-sizing:border-box;min-height:' + (tall ? 325 : 76) + 'vh">' +
      (i ? '<h2>Session ' + i + '</h2>' : '<h1>Study visits</h1>') + copy + '</div></section>').join('') +
      '</main><style>main>section{display:contents}h2{margin:0}</style>';
    write('surfaces.html', build(true));
    const surface = await run(['surfaces.html', '--full', '--quick', '--name', 'surfaces'], 0);
    assert.match(surface, /REVIEW color-bands 1440 scroll/);
    const [large, small] = read('surfaces').views;
    for (const v of [large, small]) {
      assert.equal(v.shape.bands.length, 8);
      assert(!v.findings.some(f => f.code === 'depth'));
    }
    assert.equal(large.counts['color-bands'], 1);
    assert(!small.counts['color-bands']);
    assert(!JSON.stringify(large).includes('Session'));
    for (const [file, kind, html] of [
      ['quiet', 'portfolio', build(false)],
      ['controls', 'dashboard', build(true)],
      ['incomplete', 'place', build(true, true)]
    ]) {
      write(file + '.html', html);
      await run([file + '.html', '--full', '--kind', kind, '--at', '1440', '--name', file], 0);
      assert(!read(file).views[0].findings.some(f => f.code === 'color-bands'), file);
    }
    console.log('ok - shared grids count, desktop color joins, quiet surfaces and incomplete strips');

    // A series of notes about one illustration is still one stop. A
    // compact footer is fine when that illustration closes the page.
    const endNotes = '<section><h2>Before</h2><p>Private detail</p></section>'+
      '<section><h2>During</h2><p>Private detail</p></section>'+
      '<section><h2>After</h2><p>Private detail</p></section>';
    const endIntro = '<style>main{padding-top:205svh}section{min-height:0;padding:10px 6vw}h2,p{margin:0}'+
      'footer{padding:42px 6vw}footer a{color:inherit;margin-right:28px}.row{display:flex}.row section{width:30%}</style>'+
      '<h1 id="start">Visiting hours</h1><main>';
    const endLinks = '</main><footer><a href="#start">Private details</a><a href="#start">Timetable</a>'+
      '<a href="#start">Opening hours</a></footer>';
    const endPage = endIntro + endNotes + endLinks;
    const endHints = file => read(file).views.flatMap(v=>v.findings.filter(f=>['flat-exit','short-notes'].includes(f.code)));
    write('end-page.html', endPage);
    await run(['end-page.html', '--full', '--quick', '--name', 'end-page'], 0);
    const endChecks = endHints('end-page');
    assert.deepEqual(endChecks.map(f=>f.code).sort(), ['flat-exit','short-notes']);
    assert(endChecks.every(f=>f.level==='review' && /^scroll [1-9]\d{3}px$/.test(f.where)));
    assert(!JSON.stringify(endChecks).includes('Private'));
    // Horizontal comparisons, a nearby illustration, an active choice
    // and a utility footer inside a dashboard have no such requirement.
    const closeArt = '<svg aria-hidden="true" width="72%" height="300"><circle cx="140" cy="152" r="95"/></svg>';
    for (const [file, kind, html] of [
      ['end-art','place',endIntro+'<div class="row">'+endNotes+'</div>'+closeArt+endLinks],
      ['end-state','product',endIntro+endNotes.replace('Private detail','<button>Choose</button>')+
        endLinks.replace('<footer>','<footer><output>Selected visit</output>')],
      ['end-control','dashboard',endPage]
    ]) {
      write(file + '.html', html);
      await run([file + '.html', '--full', '--kind', kind, '--at', '1440', '--name', file], 0);
      assert.deepEqual(endHints(file), [], file);
    }
    console.log('ok - short notes and compact link strips are desktop page reviews only');

    write('joined.html','<header style="background:rgb(24,40,22);color:white;min-height:96svh"><h1>Private oil</h1></header>'+
      '<main style="min-height:120svh;padding-top:160px">'+
      '<div style="border-bottom:1px solid;height:75px">Private choice</div>'.repeat(3)+'</main>');
    for(const kind of ['product','dashboard']){
      const tag='joined-'+kind;
      await run(['joined.html','--full','--quick','--kind',kind,'--name',tag],0);
      const data=read(tag);
      const names=data.views.map(v=>v.findings.filter(f=>/^(opening-strip|ruled-rows)$/.test(f.code)).map(f=>f.code));
      assert.deepEqual(names,kind==='product'?[['opening-strip','ruled-rows'],['opening-strip']]:[[],[]]);
      assert(!JSON.stringify(data).includes('Private oil'));
    }
    console.log('ok - check public openings on phones, keep dashboard reviews separate');

    // Copy echoes compare the prose alone. Dynamic room details can be
    // the source, but control labels and reminders are not the target.
    const proseHints = file => read(file).views.flatMap(v=>v.findings.filter(f=>['repeated-point','loose-lines','command-headings'].includes(f.code)));
    const proseLines = ['Open on request','North wing','Along the canal','Dark room','Second floor','Rotating shows'];
    const bits = tag => '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10rem 4rem">'+
      proseLines.map(t=>'<'+tag+'>'+t+'</'+tag+'>').join('')+'</div>';
    const earlier = '<section><div aria-live="polite"><h3>Privatgarten</h3><p>Dieses Zimmer erreichen Sie stufenlos.</p></div></section>';
    const echo = '<h2>Der Eingang</h2><p>Das Zimmer mit Privatgarten ist stufenlos erreichbar.</p>';
    const prompts=labels=>labels.map(s=>'<section><h2>'+s+'</h2></section>').join('');
    const chain=prompts(['<span>Pick</span> a size','Open your print','Check the edges','Save a copy','Choose a store']);
    const guide=prompts(['Wähle ein Motiv','Öffne die Vorschau','Sieh dir das Papier an','Finde einen Laden']);
    const mixed=prompts(['Choose a date','Open a seat map','Ticket prices','Get directions','Check the hours']);
    const cases = [
      ['prose-commands','site',chain,['command-headings']],
      ['prose-steps','site',guide,['command-headings']],
      ['prose-titles','site',mixed,[]],
      ['prose','site','<section>'+echo+'</section><section>'+bits('p')+'</section>',['loose-lines','repeated-point']],
      ['prose-control','site','<section>'+echo+'<button>Prüfen</button></section><section>'+bits('button')+'</section>',[]],
      ['prose-hide','site','<section hidden>'+echo+chain+'</section><section><p>'+proseLines.map(t=>'<span>'+t+'</span>').join(' ')+'</p></section>',[]],
      ['prose-tool','dashboard',chain+'<section>'+echo+'</section><section>'+bits('p')+'</section>',[]]
    ];
    for(const [id,kind,html,expected] of cases){
      write(id+'.html',endIntro+earlier+html+'</main>');
      await run([id+'.html','--full','--kind',kind,'--at','1440','--name',id],0);
      const review=proseHints(id);
      assert.deepEqual(review.map(x=>x.code).sort(),expected,id);
      assert(review.every(x=>x.level==='review'&&/^scroll \d+px$/.test(x.where)));
      assert(!/Privatgarten|stufenlos|Rotating shows|Motiv|Ticket prices|your print/i.test(JSON.stringify(read(id))));
    }
    console.log('ok - short repeated points and loose prose, excluding buttons, inline words, dashboards and hidden copy');

    write('depth.html', '<nav>' + part(1) + '</nav><main>' + band +
      '<form>' + [1, 2, 3].map(part).join('') + '</form>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr">' + [4, 5].map(part).join('') + '</div>' +
      '<section hidden>Hidden</section><dialog>' + part(6) + '</dialog>' +
      '<section aria-hidden="true">Ghost</section><section></section>' +
      '</main><footer>' + part(7) + '</footer><style>section{min-height:180px;padding:12px}</style>');
    const short = await run(['depth.html', '--full', '--at', '1440', '--name', 'short'], 0);
    const limited = read('short').views[0];
    assert.match(short, /REVIEW depth/);
    assert.equal(limited.shape.bands.length, 3);
    assert(limited.findings.some(f => f.level === 'review' && f.code === 'depth'));
    assert(!JSON.stringify(limited).includes('Study visits'));
    const spread = '<section class="reader"><aside><h2>Read the sample</h2><button>Next page</button></aside>' +
      '<div><article><h3>Inside cover</h3>' + copy + '</article></div></section>';
    const pieces = '<section><h2>More work</h2><article>' + copy + '</article><article>' + copy + '</article></section>';
    const nested = '<section><article><h2>Dates</h2>' + copy + '</article><article><h2>Travel</h2>' + copy + '</article></section>';
    write('depth-full.html', '<main><div><section>' + band + spread + pieces + nested +
      Array.from({ length: 3 }, (_, i) => part(i)).join('') + '</section></div></main>' +
      '<style>section,article,aside{min-height:220px;padding:8px}.reader article{width:min(230px,100%)}' +
      '@media(min-width:700px){.reader{display:grid;grid-template-columns:22% 1fr}}</style>');
    const fullNote = await run(['depth-full.html', '--full', '--quick', '--name', 'full'], 0);
    assert(!fullNote.includes('REVIEW depth'));
    assert(fullNote.includes('page.jpg'));
    assert.equal(read('full').page, 'page.jpg');
    images('full', ['page']);
    assert(read('full').views.every(v => v.shape.bands.length === 8 && v.frames.length > 1));
    write('editor.html', '<main>' + band + '<div class="order">' +
      '<section class="preview"><div role="img"></div><button aria-pressed="true">Open</button></section>' +
      '<section><h2>Width</h2><input aria-label="Width"></section>' +
      '<section><h2>Colour</h2><button aria-pressed="true">Red</button></section>' +
      '<section><h2>Lining</h2><input type="checkbox" aria-label="Lined"></section>' +
      '<section><h2>How we test seams</h2>' + copy + '</section></div>' +
      [1, 2].map(part).join('') + '<section><h2>Copy your message</h2>' +
      '<div role="region" aria-label="Message" tabindex="0" style="margin-top:190px;height:120px">' +
      copy + '</div><button>Copy</button></section></main>' +
      '<style>section{min-height:180px;padding:12px}.preview{top:0;position:sticky;height:40vh;background:white;z-index:1}' +
      '.order section{color:#161616;background:white}.order h2{margin:0}.order [role=img]{height:60%}' +
      '@media(min-width:700px){.preview{position:static}}</style>');
    await run(['editor.html', '--full', '--quick', '--name', 'editor'], 0);
    const [separate, combined] = read('editor').views;
    assert.equal(combined.shape.bands.length, 6);
    assert(combined.findings.some(f => f.code === 'depth'));
    assert(!combined.findings.some(f => f.code === 'ink'));
    assert.equal(separate.shape.bands.length, 9);
    assert(!separate.findings.some(f => f.code === 'depth'));

    write('credits.html', '<main>'+band+part(1)+part(2)+part(3)+part(4)+
      '<section><h2>Book a session</h2><p>Tell us the time first.</p>' +
        '<form><label>Time <input type="time"></label></form></section>' +
      '<section><h2>How to use your credits</h2>'+copy+'</section>' +
      '<section><h2>Photo credits</h2><ul><li>Photographer A</li></ul></section>' +
      '<section><h2>Bildnachweise</h2><button>Fotografie im Tal</button></section></main>' +
      '<style>section,form{min-height:180px;padding:12px}form{margin-top:210px}</style>');
    await run(['credits.html', '--full', '--quick', '--name', 'credits'], 0);
    for (const v of read('credits').views) {
      assert.equal(v.shape.bands.length, 7);
      assert(v.findings.some(f => f.code === 'depth'));
    }
    assert(!held.views.some(v => v.shape.bands), 'ordinary strips keep their current scope');
    console.log('ok - page depth groups forms, spreads, gallery pieces and adjacent sections, skips overlays and wrappers');

    write('good.html', '<main><section><h1>Binding requests</h1><button aria-label="Filter by owner">Filter</button>' +
      '<a href="#work">Current work</a></section><section id="work"><h2>Case binding</h2>' +
      '<table><tr><th>Title</th><th>Copies</th></tr><tr><td>Ash</td><td>01</td></tr></table></section>' +
      '<section><h2>Details</h2><label>Cut width <input></label></section></main>');
    const args = ['good.html', '--kind', 'dashboard', '--quick', '--name', 'good'];
    const json = await run([...args, '--json'], 0);
    const good = read('good');
    assert.deepEqual(JSON.parse(json), good);
    assert.deepEqual(good.views.map(v => v.width), [1440, 390]);
    assert(good.views.every(v => v.controls >= 3 && v.samples > 0 && v.frames.length > 1));
    assert(good.views.every(v => v.scroll > 0 && v.scroll === v.frames.at(-1)));
    assert.deepEqual(good.views.flatMap(v => v.findings), []);
    assert(good.views.every(v => !v.shape.bands));
    assert.equal(good.overview, 'overview.jpg');
    images('good', ['desktop','phone','overview']);
    fs.mkdirSync(path.join(root,'cases'));
    const isolated='<script>if(localStorage.getItem("test"))throw Error("shared tab");localStorage.setItem("test","x")</script>';
    write('cases/Étude 1.html',isolated+'<h1 style="min-width:12rem;font:2rem Arial">Specimens</h1>');
    write('cases/fits.htm',isolated+'<h1>Tickets</h1><p>Choose an evening to see the available seats.</p>');
    write('cases/wide.html','<h1 style="min-width:540px">Compare</h1>');
    write('.private.html','<h1>Out of scope</h1>');
    await run(['good.html','--also','.private.html'],2);
    await run(['good.html','--also','cases/fits.htm','--also','cases/fits.htm'],2);
    const more=await run(['good.html','--quick','--name','siblings','--also','cases/Étude 1.html','--also','cases/fits.htm'],0);
    const siblings=read('siblings');
    assert(!good.pages);
    assert.deepEqual(siblings.views.map(v=>v.width),[1440,390]);
    assert.deepEqual(siblings.pages.map(v=>v.width),[320,320]);
    assert.match(more,/also-1\.jpg, also-2\.jpg/);
    const [clipped,fits]=siblings.pages;
    assert.deepEqual(clipped.reflow.map(r=>r.standard),[16,20,32]);
    assert.equal(clipped.reflow[2].image,'also-1-reflow-32.jpg');
    assert(clipped.findings.some(f=>f.code==='reflow'&&f.what.includes(clipped.reflow[2].image)));
    assert(!fits.findings.some(f=>f.code==='reflow'));
    assert(!JSON.stringify(siblings.pages).includes('Étude 1'));
    images('siblings',['also-1','also-2','also-1-reflow-32']);
    const widePage=await run(['good.html','--at','320','--name','wide-page','--also','cases/wide.html'],1);
    assert.match(widePage,/FIX overflow 320 also-1/);
    await run([...args, '--strip', '--against', path.join(base, 'good/report.json')], 0);
    const revised = read('good');
    assert(revised.similarity.inspect);
    assert(revised.views[0].frames.length > good.views[0].frames.length);
    assert.deepEqual(revised.views.map(v => v.scroll), good.views.map(v => v.scroll));
    console.log('ok - dashboard, strip sampling, fresh geometry comparison (' + good.elapsedMs + ' ms quick)');
    const tablet = await run(['good.html', '--at', '820x1180', '--kind', 'dashboard', '--strip', '--name', 'tablet'], 0);
    assert.match(tablet, /820x1180\.jpg/);
    assert.match(tablet, /story\.jpg/);
    assert(!/desktop\.jpg|phone\.jpg|overview\.jpg/.test(tablet));
    assert(!read('tablet').overview);
    assert(!fs.existsSync(path.join(base, 'tablet/overview.jpg')));
    const custom = read('tablet').views;
    assert.equal(custom.length, 1);
    assert.deepEqual([custom[0].width, custom[0].height, custom[0].image], [820,1180,'820x1180.jpg']);
    assert(custom[0].frames.length > 1 && !custom[0].reduced);
    assert.equal(custom[0].scroll, custom[0].frames.at(-1));
    assert(!compareLayouts(custom,[{ ...custom[0], height: 900 }]).matches.length);
    images('tablet', ['820x1180']);
    console.log('ok - single tablet scroll and extra opening captures without a wrapper');
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 4, retryDelay: 100 });
}

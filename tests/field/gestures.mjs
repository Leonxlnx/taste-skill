// Recount the two overlapping cohorts without loading a site. See gestures.md.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const lines = readFileSync(new URL('./gestures.tsv', import.meta.url), 'utf8').trimEnd().split(/\r?\n/);
const fields = 'group desktop phone width trackD trackP weightD weightP label height view nav media on off maxMs added'.split(' ');
assert.deepEqual(lines.shift().split('\t'), fields);
const range = (n, low, high) => assert(Number.isFinite(n) && n >= low && n <= high);
const rows = lines.map(line => {
  const values = line.split('\t');
  assert.equal(values.length, fields.length);
  const r = Object.fromEntries(fields.map((f, i) => {
    const v = values[i];
    assert(v);
    return [f, v === '-' ? null : ['group', 'view', 'on'].includes(f) ? v : Number(v)];
  }));
  assert(['direct', 'gallery'].includes(r.group));
  assert(r.desktop || r.label);
  for (const key of fields.slice(1, 8)) assert.equal(r[key] == null, r.desktop == null);
  for (const key of fields.slice(8)) assert.equal(r[key] == null, r.label == null);
  if (r.desktop) {
    for (const v of [r.desktop, r.phone]) range(v, 26, 650);
    for (const v of [r.weightD, r.weightP]) range(v, 1, 1000);
    for (const v of [r.trackD, r.trackP]) range(v,-200, 200);
    range(r.width, 390, 510);
  }
  if (r.label) {
    range(r.label, 9, 80);
    range(r.height, 12, 114);
    range(r.maxMs, 0, 10000);
    assert(['d0', 'd1'].includes(r.view));
    for (const flag of [r.nav,r.media,r.added,r.off]) assert(flag === 0 || flag === 1);
    const props = r.on === 'same' ? [] : r.on.split(',');
    assert.deepEqual(props, [...new Set(props)].sort());
    for (const prop of props) assert(/^(bg|ink|outline|shadow|opacity|dec|weight|xy|move|scale|transform|rotate|clip|round)$/.test(prop));
    // Keep continuous motion, inserted pieces and slow exits out of the return group.
    r.result = r.added || r.off ? 'unresolved'
      : !props.length ? 'same'
      : props.some(p => ['xy', 'transform', 'scale', 'move', 'rotate', 'clip'].includes(p)) ? 'geometry'
      : 'other';
  }
  return r;
});
const quantiles = (rows, get) => {
  const v = rows.map(get).sort((a, b) => a-b);
  assert(v.length);
  return [0.25, 0.5, 0.75].map(q => {
    const i = q*(v.length-1), a = Math.floor(i);
    return +(v[a]+(v[Math.ceil(i)]-v[a])*(i-a)).toFixed(3);
  });
};
const heads = rows.filter(r => r.width === 390);
const actions = rows.filter(r => r.label);
const total = [rows.length, rows.filter(r => r.desktop).length, heads.length, actions.length];
assert.deepEqual(total, [586, 325, 318, 508]);
console.log('Hosts / paired / exact / actions', total.join(' / '));
for(const [media,expected] of [[1,[43,45,22,46]],[0,[56,179,64,53]]]){
  const group=actions.filter(r=>r.media===media);
  const count=['geometry','other','same','unresolved'].map(k=>group.filter(r=>r.result===k).length);
  assert.deepEqual(count,expected);
  console.log(media?'With inline media':'No inline media',group.length,'geometry/other/same/unresolved',count.join('/'));
}
for (const group of ['gallery', 'direct', 'all']) {
  const inGroup = r => group === 'all' || group === r.group;
  const h = heads.filter(inGroup), a = actions.filter(inGroup);
  const counts = ['other', 'geometry', 'same', 'unresolved'].map(k => a.filter(r => r.result === k).length);
  assert.equal(counts.reduce((x, y) => x+y), a.length);
  const ms = a.filter(r => (r.result === 'other' || r.result === 'geometry') && r.maxMs > 0 && r.maxMs <= 1500);
  const read = (rows, ...get) => get.map(f => quantiles(rows, f).join('/')).join('   ');
  console.log(group, h.length, 'headings', read(h, r => r.desktop, r => r.phone, r => r.phone/r.desktop));
  console.log('  tracking (1/1000 em) and weights, D then P', read(h, r => r.trackD, r => r.trackP, r => r.weightD, r => r.weightP));
  console.log('  controls', a.length, '(label px, height px)', read(a, r => r.label, r => r.height));
  console.log('  other/geometry/same/unresolved', counts.join('/'), 'max declared ms', ms.length, read(ms, r => r.maxMs));
  console.log('  d1/nav/media', a.filter(r => r.view === 'd1').length, a.filter(r => r.nav).length, a.filter(r => r.media).length);
}
for (const [low, high] of [[0, 64], [64, 100], [100, Infinity]]) {
  const h = heads.filter(r => r.desktop >= low && r.desktop < high);
  console.log('D from', low, 'n', h.length, 'P', quantiles(h, r => r.phone), 'P/D', quantiles(h, r => r.phone/r.desktop));
}

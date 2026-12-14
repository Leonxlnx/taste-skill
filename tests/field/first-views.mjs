// Recount the recorded December observations without opening any remote pages.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const [head, ...rows] = readFileSync(new URL('./first-views.tsv', import.meta.url), 'utf8').trimEnd().split(/\r?\n/);
assert.equal(head, 'page\tgroup\tfocus\tnav\tdetails\tmenu_px\ttracking_em\theading_px\tcopy_px\theading_tracking_em\theading_weight\tmenu_weight');
const hosts = new Set();
const data = rows.map(row => {
  const values = row.split('\t');
  assert.equal(values.length, 12);
  const [page, group, focus, nav, details, menu, spacing, heading, body, tracking, weight, menuWeight] = values;
  const url = new URL(page);
  assert.equal(url.protocol, 'https:');
  assert(!url.search && !url.hash && !url.username && !url.password && !url.port);
  const host = url.hostname.replace(/^www\./, '');
  assert(!hosts.has(host), host);
  hosts.add(host);
  assert.match(group, /^[a-z]+$/);
  assert.match(focus, /^(words|next|split|wrap|immerse|stage|index|tool|other)$/);
  assert.match(nav, /^(plain|band|overlay|inset|minimal|absent)$/);
  const flags = details === 'none' ? [] : details.split(',');
  assert.equal(flags.length, new Set(flags).size);
  for (const f of flags) assert.match(f, /^(arrows|rules|labels|busy)$/);
  assert.equal(menu === '-', spacing === '-');
  assert.equal(menu === '-', menuWeight === '-');
  assert.equal(heading === '-', tracking === '-');
  assert.equal(heading === '-', weight === '-');
  for (const v of [spacing, tracking]) assert(v === '-' || (v.trim() && Number.isFinite(+v)));
  for (const v of [weight, menuWeight]) assert(v === '-' || (+v > 0 && +v <= 1000));
  for (const v of [menu, heading, body]) assert(v === '-' || (+v >= 9 && +v <= 220));
  return { group, focus, nav, flags, menu, spacing, heading, body, tracking, weight, menuWeight };
});

const tally = arr => arr.reduce((counts, key) => {
  counts[key] = (counts[key] || 0) + 1;
  return counts;
}, {});
function report(group, entries) {
  console.log(group, entries.length);
  for (const field of ['focus', 'nav']) console.log(field, tally(entries.map(r => r[field])));
  console.log('details', tally(entries.flatMap(r => r.flags.length ? r.flags : ['none'])));
  for (const field of ['menu', 'spacing', 'heading', 'body']) {
    const a = entries.map(r => r[field]).filter(x => x !== '-').map(Number).sort((a, b) => a - b);
    const median = (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2;
    console.log(field, a.length, 'samples, median', median);
  }
  console.log('links at default or zero tracking', entries.filter(r => Number(r.spacing) === 0).length);
  const large = entries.filter(r => Number(r.heading) >= 72);
  console.log('large headings', large.length, 'at or below -0.05em', large.filter(r => Number(r.tracking) <= -.05).length);
  console.log('large headings at weight 400 or less', large.filter(r => Number(r.weight) <= 400).length,
    'at 700 or more', large.filter(r => Number(r.weight) >= 700).length);
  console.log('links at weight 400', entries.filter(r => Number(r.menuWeight) === 400).length);
}

assert.equal(data.length, 640);
const gallery = data.filter(r => r.group === 'awards');
assert.equal(gallery.length, 109);
report('Direct', data.filter(r => r.group !== 'awards'));
report('Gallery', gallery);
report('Together', data);
const display = data.filter(r => Number(r.heading) >= 72);
assert.equal(display.length, 122);
assert.equal(display.filter(r => Number(r.tracking) <= -.05).length, 14);
assert.equal(display.filter(r => Number(r.weight) <= 400).length, 40);
assert.equal(display.filter(r => Number(r.weight) >= 700).length, 39);

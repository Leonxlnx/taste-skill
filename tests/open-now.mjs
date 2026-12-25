#!/usr/bin/env node
// [data-open-now] in assets/system.js reads the hours list (dl.hours[data-tz]) at a pinned clock: hours that run past
// midnight ("18 to 2") read as open in the evening and in the small hours after (PR #221), split hours ("8 to 12 and
// 14 to 18") count every span, and plain hours keep their old lines. Runs openNow() itself in a vm with a small stand-in document; no browser.
//   node tests/open-now.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../skills/taste-skill/assets/system.js', import.meta.url), 'utf8');
const piece = (from, to) => {
  const a = source.indexOf(from), b = source.indexOf(to, a);
  assert(a >= 0 && b > a, `system.js no longer has ${from.trim()} before ${to.trim()}`);
  return source.slice(a, b);
};
const code = piece('const DAYS = ', 'function hours()') + piece('const DAY_NAMES = ', '\n/* ----');

// a dl.hours of [days, hours] rows in UTC, and one [data-open-now] line
function run(rows, iso) {
  const out = { textContent: 'as written' };
  const dts = rows.map(([days, hours]) => ({ dataset: {}, textContent: days, nextElementSibling: { tagName: 'DD', textContent: hours, nextElementSibling: null } }));
  const dl = { dataset: { tz: 'UTC' }, matches: () => false, querySelector: () => null, querySelectorAll: (s) => (s === 'dt' ? dts : []) };
  const document = { querySelectorAll: (s) => (s === '[data-open-now]' ? [out] : []), querySelector: (s) => (s === 'dl.hours[data-tz]' ? dl : null) };
  const fixed = Date.parse(iso);
  class PinnedDate extends Date { constructor(...a) { if (a.length) super(...a); else super(fixed); } static now() { return fixed; } }
  runInNewContext(code + '\nopenNow();', { document, Date: PinnedDate, Intl, console });
  return out.textContent;
}

const TUE = '2024-01-02'; // a Tuesday
const daily = (h) => [['Daily', h]];
const cases = [
  // past midnight (PR #221)
  [daily('18 to 2'), TUE + 'T22:11:00Z', 'Open now, until 2:00'],
  [daily('17:00 to 01:00'), TUE + 'T22:11:00Z', 'Open now, until 01:00'],
  [daily('18 to 2'), TUE + 'T01:11:00Z', 'Open now, until 2:00'],
  [[['Monday', '18 to 2'], ['Tuesday to Sunday', 'Closed']], TUE + 'T01:11:00Z', 'Open now, until 2:00'],
  // unchanged
  [daily('8 to 18'), TUE + 'T10:10:00Z', 'Open now, until 18:00'],
  [daily('8 to 18'), TUE + 'T22:11:00Z', 'Closed, opens tomorrow at 8'],
  [daily('8 to 18'), TUE + 'T01:11:00Z', 'Closed, opens today at 8'],
  [daily('18 to 2'), TUE + 'T10:10:00Z', 'Closed, opens today at 18'],
  [daily('18 to 2'), TUE + 'T02:00:00Z', 'Closed, opens today at 18'],
  [[['Tuesday', '18 to 2']], TUE + 'T01:11:00Z', 'Closed, opens today at 18'],
  [[['Mon to Fri', '9 to 17']], '2024-01-06T12:00:00Z', 'Closed, opens Monday at 9'],
  [[['Mon to Fri', '9 to 17']], TUE + 'T16:59:00Z', 'Open now, until 17:00'],
  // split hours: every span in the row counts, not only the first
  [daily('8 to 12 and 14 to 18'), TUE + 'T15:10:00Z', 'Open now, until 18:00'],
  [daily('8 to 12 and 14 to 18'), TUE + 'T10:10:00Z', 'Open now, until 12:00'],
  [daily('8 to 12 and 14 to 18'), TUE + 'T13:00:00Z', 'Closed, opens today at 14'],
  [daily('8 to 12 and 14 to 18'), TUE + 'T19:00:00Z', 'Closed, opens tomorrow at 8'],
  [daily('12:00–15:00, 18:00–1:00'), TUE + 'T23:30:00Z', 'Open now, until 1:00'],
  [daily('12:00–15:00, 18:00–1:00'), TUE + 'T00:30:00Z', 'Open now, until 1:00'],
];
const bad = [];
for (const [rows, iso, want] of cases) {
  const got = run(rows, iso);
  if (got !== want) bad.push(`${rows.map((r) => r.join(' ')).join('; ')} at ${iso}: "${got}", expected "${want}"`);
}
if (bad.length) {
  console.error('not ok - open-now lines:');
  for (const b of bad) console.error('  ' + b);
  process.exit(1);
}
console.log(`ok - open-now reads ${cases.length} hour lists at a pinned clock, hours past midnight included`);

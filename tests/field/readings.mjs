// Independent answers for the Offset trial. Keep this file out of the builder's folder.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('./readings.json', import.meta.url), 'utf8'));
const stories = data.stories.map(s => s.id);
assert.equal(data.days.length, 14);
assert.equal(data.counts.length, stories.length * data.sources.length);
const seen = new Set();
for (const row of data.counts) {
  assert(stories.includes(row.story) && data.sources.includes(row.source));
  const key = row.story + '/' + row.source;
  assert(!seen.has(key), key);
  seen.add(key);
  assert(row.starts.length === 14 && row.finishes.length === 14);
  for (const [i, starts] of row.starts.entries()) {
    const finishes = row.finishes[i];
    assert(Number.isSafeInteger(starts) && Number.isSafeInteger(finishes));
    assert(starts >= finishes && finishes >= 0);
  }
}

// A week is the sum of starts and finishes. Its rate uses those two totals.
function totals(rows, offset, weekday) {
  let starts = 0, finishes = 0;
  for (const row of rows) {
    for (let d = 0; d < 7; d++) if (weekday === null || d === weekday) {
      starts += row.starts[d + offset];
      finishes += row.finishes[d + offset];
    }
  }
  return { starts, finishes, percent: starts ? finishes * 100 / starts : null };
}

const answers = [];
for (const story of [null, ...stories]) {
  for (const source of [null, ...data.sources]) {
    const rows = data.counts.filter(c => (!story || story === c.story) && (!source || source === c.source));
    for (const day of [null, 0, 1, 2, 3, 4, 5, 6]) {
      const earlier = totals(rows, 0, day);
      const later = totals(rows, 7, day);
      const points = [earlier.percent, later.percent].includes(null) ? null : later.percent - earlier.percent;
      answers.push({ story, source, date: day === null ? null : data.days[day + 7], earlier, later, points });
    }
  }
}

assert.equal(answers.length, 320);
const weeks = answers[0];
assert.deepEqual([weeks.earlier.starts, weeks.later.starts], [5532, 7492]);
assert.deepEqual([weeks.earlier.finishes, weeks.later.finishes], [2975, 3400]);
assert.equal(weeks.points.toFixed(1), '-8.4');
const thursday = answers.find(r => r.story === 'borders' && r.source === 'Referrals' && r.date === '2026-11-26');
assert.deepEqual([thursday.earlier.starts, thursday.later.starts, thursday.later.finishes], [26, 1570, 198]);
assert.equal(thursday.points.toFixed(1), '-25.9');
const newStory = answers.find(r => r.story === 'colour' && !r.source && !r.date);
assert.equal(newStory.earlier.percent, null);
assert.equal(newStory.points, null);
assert.equal(newStory.later.finishes, 116);
console.log(process.argv.includes('--json') ? JSON.stringify(answers) :
  'Checked 320 pairs of totals. Use --json for counts, unrounded rates and percentage point changes.');

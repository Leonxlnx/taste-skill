#!/usr/bin/env node
// The booking bar's place is dealt and held (deal-1 item 6). audit-1 found the bar on the hero's foot on 6 of 6 place
// booking pages: the skill always put it there. Now deal.mjs deals its place per page (foot, words, section, nav, ride)
// evenly and away from the last page's, start.mjs prints and records it, and the gate's book-match FAILs a page whose
// bar stands elsewhere. Fixture pages are measured by the real check.mjs at 1440x900 (layout-check.js lyRules.bookPlace),
// one headless Chrome at a time: a bar built on the hero's foot where the deal said a band after the hero FAILs, the
// band passes, and each of the five places is read as itself.
//   node tests/book-place.mjs    (TASTE_SKILL_TMP for the scratch folder, TASTE_SKILL_CHROME_PROFILE for Chrome)
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/taste-skill');
const { bookMatch } = await import(pathToFileURL(path.join(root, 'scripts/lib/hero-sig.mjs')).href);
const temp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'book-place-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(temp, 'chrome');
const ok = msg => console.log('ok - ' + msg);
const node = (args, cwd = temp) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', windowsHide: true, timeout: 180000, maxBuffer: 1 << 26, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
const PLACES = ['foot', 'words', 'section', 'nav', 'ride'];

// ---------------------------------------------------------------- the deal
const deal = path.join(root, 'assets/layout/deal.mjs');
const booking = ['--type', 'place', '--kind', 'place', '--has', 'photo', '--action', 'booking', '--booking', 'table'];
// the place hero's own five places (fold-heroes: a place deals the place hero among every template that takes a place)
const stats = node([deal, ...booking, '--hero', 'place', '--stats', '1500']);
assert.equal(stats.status, 0, stats.stderr);
const shares = line => Object.fromEntries([...(stats.stdout.match(new RegExp('^' + line + ': (.*)$', 'm')) || [, ''])[1].matchAll(/(\w+) (\d+)%/g)].map(m => [m[1], +m[2]]));
const fresh = shares('booking bar places, a new folder each'), row = shares('booking bar places, in a row \\(away from the last page\'s\\)');
assert.deepEqual(Object.keys(fresh).sort(), [...PLACES].sort(), 'every place is dealt: ' + stats.stdout);
// even within what fits: words needs a words column with room (not the bleed panel or the foot's corner), so it takes
// about 3/5 of a share; a bar under the hero (foot, section: one of the four forms on nearly every page, fix-27) takes a
// fifth of a share; nav and ride share the rest evenly
const UNDER = ['foot', 'section'];
for (const p of PLACES) assert.ok(UNDER.includes(p) ? fresh[p] >= 2 && fresh[p] <= 12 : fresh[p] >= (p === 'words' ? 10 : 25) && fresh[p] <= 42, p + ' at ' + fresh[p] + '%: ' + stats.stdout);
for (const p of PLACES) assert.ok(UNDER.includes(p) ? row[p] >= 2 && row[p] <= 15 : row[p] >= 10 && row[p] <= 42, p + ' in a row at ' + row[p] + '%');
// in a row in one folder (its layout history), never the last page's place
const hist = path.join(temp, 'layout-history.json'), seen = [];
for (let i = 0; i < 10; i++) {
  const r = node([deal, ...booking, '--history', hist, '--json']);
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  assert.ok(PLACES.includes(j.bookPlace) && j.book === true, 'a booking deal names its place: ' + j.bookPlace);
  assert.match(j.bookLine, new RegExp('^' + j.bookPlace + ' \\(dealt per page'));
  if (seen.length) assert.notEqual(j.bookPlace, seen[seen.length - 1], 'away from the last page\'s: ' + seen.concat(j.bookPlace).join(', '));
  seen.push(j.bookPlace);
}
assert.deepEqual(JSON.parse(fs.readFileSync(hist, 'utf8')).bookPlaces, seen, 'the history records each place');
assert.ok(new Set(seen).size >= 3, 'ten pages in a row take at least three places: ' + seen.join(', '));
// a kept place is printed as given; a deal with no dated booking has none
const kept = JSON.parse(node([deal, ...booking, '--book-place', 'nav', '--json']).stdout);
assert.equal(kept.bookPlace, 'nav');
const none = JSON.parse(node([deal, '--type', 'place', '--kind', 'place', '--has', 'photo', '--json']).stdout);
assert.equal(none.book, false); assert.equal(none.bookPlace, undefined);
// any other template on a booking page takes the bar outside its hero: the band after it, the nav's panel or the ride
const other = node([deal, ...booking, '--hero', 'diptych', '--stats', '600']);
assert.equal(other.status, 0, other.stderr);
const otherPlaces = Object.keys(Object.fromEntries([...(other.stdout.match(/^booking bar places, a new folder each: (.*)$/m) || [, ''])[1].matchAll(/(\w+) (\d+)%/g)].map(m => [m[1], +m[2]])));
assert.deepEqual(otherPlaces.sort(), ['nav', 'ride', 'section'], 'a template other than the place hero takes the bar outside its hero: ' + otherPlaces.join(', '));
// the words column holds the fields only where it has room: never with the bleed panel or the foot's calm corner
for (const form of ['bleed', 'foot']) for (let i = 0; i < 25; i++) assert.notEqual(JSON.parse(node([deal, ...booking, '--hero', 'place', '--form', form, '--json']).stdout).bookPlace, 'words', form + ' takes no words place');
ok(`the deal: every place about even, a bar under the hero a fifth (a new folder each: ${PLACES.map(p => p + ' ' + fresh[p] + '%').join(', ')}), never the last page's in a row (${seen.join(', ')}), a kept one as given, words only beside room`);

// the plan prints it, records it, and a second plan run with the same inputs keeps it
const proj = path.join(temp, 'proj');
fs.mkdirSync(proj);
const planArgs = [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'place', '--has', 'photo', '--action', 'booking', '--booking', 'stay', '--brief', 'a guesthouse of four rooms by the harbour'];
const first = node(planArgs, proj);
assert.equal(first.status, 0, first.stderr);
const planned = JSON.parse(fs.readFileSync(path.join(proj, '.taste-skill/plan.json'), 'utf8'));
assert.equal(planned.heroBook, true); assert.ok(PLACES.includes(planned.bookPlace), 'plan.json records the place: ' + planned.bookPlace);
assert.match(first.stdout, new RegExp('^  booking +' + planned.bookPlace + ' \\(dealt per page', 'm'), 'the PLAN prints the booking line');
const second = node(planArgs, proj);
assert.equal(second.status, 0, second.stderr);
assert.equal(JSON.parse(fs.readFileSync(path.join(proj, '.taste-skill/plan.json'), 'utf8')).bookPlace, planned.bookPlace, 'a kept deal keeps its place');
ok('start.mjs plan prints "booking ' + planned.bookPlace + ' ...", records bookPlace in plan.json, and a kept deal keeps it');

// ---------------------------------------------------------------- the gate, both ways
const bar = `<form class="hero-book" method="get" action="#booking" aria-label="Choose a table"><label class="field">Day<input type="date" name="date" required></label><label class="field">People<select name="guests"><option>2</option><option>4</option></select></label><button class="btn" type="submit">Request a table</button></form>`;
const picture = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='900'><rect width='100%25' height='100%25' fill='%23687a5c'/><circle cx='700' cy='420' r='220' fill='%23a9b38f'/></svg>";
const page = ({ nav = '', words = '', foot = '', after = '' }) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Harbour rooms</title><style>
body { margin: 0; font: 18px/1.5 system-ui, sans-serif; color: #1d1d1b; background: #f6f4ef; }
.nav { position: fixed; inset: 0 0 auto 0; height: 72px; background: #f6f4ef; z-index: 50; } .nav .wrap { display: flex; align-items: center; justify-content: space-between; height: 72px; }
.wrap { max-width: 1280px; margin: 0 auto; padding: 0 80px; } main { padding-top: 72px; }
h1 { font-size: 64px; line-height: 1.05; margin: 0 0 24px; font-weight: 500; } p { margin: 0 0 24px; max-width: 40ch; }
.btn { display: inline-block; padding: 14px 22px; background: #1d1d1b; color: #fff; text-decoration: none; border-radius: 6px; border: 0; font: inherit; }
.hero { height: 828px; } .hero .grid { display: grid; grid-template-columns: 7fr 5fr; gap: 24px; padding-top: 48px; } .hero__media { height: 640px; } .hero__media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.hero-book { display: flex; gap: 16px; align-items: end; padding: 16px; background: #fff; } .field { display: grid; gap: 4px; } .field input, .field select { height: 44px; }
.nav-book { position: static; } .nav-book > .hero-book { position: absolute; top: 100%; left: 80px; right: 80px; }
.book-ride { position: sticky; top: 72px; z-index: 40; background: #f6f4ef; padding: 12px 0; }
section + section, .book-after { padding: 112px 0; } .tall { height: 1400px; }
</style></head><body><header class="nav"><div class="wrap"><span>Harbour rooms</span>${nav || '<a class="btn" href="#booking">Book a room</a>'}</div></header><main>
<section class="hero hero--split"><div class="wrap"><div class="grid"><div class="hero__text"><h1>Four rooms on the harbour wall</h1><p class="hero__lead">Breakfast by the window and the boats going out at six.</p>${words || '<a class="btn" href="#rooms">See the rooms</a>'}</div><div class="hero__media"><img src="${picture}" alt="The harbour at dawn"></div></div>${foot}</div></section>
${after}<section id="rooms" class="tall"><div class="wrap"><h2>The rooms</h2><p>Two look over the water, two over the garden.</p></div></section>
<section id="booking"><div class="wrap"><h2>Book a room</h2><form class="form"><label>Arrival<input type="date" name="date"></label><label>Guests<select name="guests"><option>2</option></select></label><button type="submit">Send</button></form></div></section></main></body></html>\n`;
const builds = {
  foot: page({ foot: bar }),
  words: page({ words: bar }),
  section: page({ after: `<section class="book-after"><div class="wrap"><h2>Book a room</h2>${bar}</div></section>` }),
  nav: page({ nav: `<details class="nav-book" open><summary class="btn">Book a room</summary>${bar}</details>` }),
  ride: page({ after: `<div class="book-ride"><div class="wrap">${bar}</div></div>` }),
};
const measure = name => {
  const file = path.join(temp, name + '.html');
  fs.writeFileSync(file, builds[name]);
  const r = spawnSync(process.execPath, [path.join(root, 'assets/layout/check.mjs'), '--url', file, '--sizes', '1440x900', '--json', '--no-stress', '--no-finish', '--profile', profile], { encoding: 'utf8', windowsHide: true, timeout: 180000, maxBuffer: 1 << 26 });
  const report = JSON.parse(r.stdout || 'null');
  assert.ok(Array.isArray(report) && report[0]?.hero?.sig, name + ': check.mjs gave no hero signature (' + (r.stderr || '').split('\n')[0] + ')');
  return report[0].hero.sig;
};
const plan = { version: '2.5.4', hero: 'place', heroForm: 'split', heroBook: true, bookPlace: 'section' };
const wrong = measure('foot');
assert.deepEqual(wrong.book, ['foot'], 'the bar on the hero\'s foot reads as foot: ' + JSON.stringify(wrong));
const fails = bookMatch(plan, wrong);
assert.equal(fails.length, 1, 'a bar on the hero\'s foot where the deal said a band after the hero: ' + JSON.stringify(fails));
assert.equal(fails[0].check, 'book-match');
assert.match(fails[0].msg, /^The booking bar at 1440 stands on the hero's foot, .* and the plan dealt it in a short band right after the hero .*, so move it there\.$/);
ok('a bar built on the hero\'s foot where the deal said a band after the hero FAILs book-match: ' + fails[0].msg);
const right = measure('section');
assert.deepEqual(right.book, ['section'], 'the band after the hero reads as section: ' + JSON.stringify(right));
assert.deepEqual(bookMatch(plan, right), [], 'the right build passes');
ok('the band after the hero, built as dealt, passes');
for (const name of ['words', 'nav', 'ride']) {
  const sig = measure(name);
  assert.deepEqual(sig.book, [name], name + ' reads as itself: ' + JSON.stringify(sig.book));
  assert.deepEqual(bookMatch({ ...plan, bookPlace: name }, sig), [], name + ' as dealt passes');
  assert.equal(bookMatch(plan, sig).length, 1, name + ' where section was dealt FAILs');
}
// two bars FAIL even when one is in the dealt place; a plan from before item 6 (no bookPlace) and no bar are not held here
assert.match(bookMatch(plan, { book: ['section', 'nav'] })[0].msg, /keep only that one/);
assert.deepEqual(bookMatch({ ...plan, bookPlace: undefined }, wrong), []);
assert.deepEqual(bookMatch(plan, { text: 'left' }), []);
ok('the words column, the nav\'s panel and the riding bar each read as themselves and pass as dealt; two bars FAIL; an older plan is not held');
fs.rmSync(temp, { recursive: true, force: true });

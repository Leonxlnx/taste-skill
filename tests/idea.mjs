#!/usr/bin/env node
// The idea check (references/kit.md step 3): idea-check.mjs on a section plan and its notes, and the gate's two findings from
// lib/idea.mjs, each both ways.
//  1. a generic row (a split beside a photograph, a testimonial slider, a FAQ, a closing band) is called generic with its
//     share of the studied sites and alternatives that exist; an own row is called own with the blocks that build it
//     (the attributes its idea names first); idea.json is written, the plan and the notes are left as they were;
//  2. an "Unlike: #id | ..." line keeps a generic row, a "Take: #id -> <id>" line or an id named in the row takes an
//     alternative, and neither counts as staying generic;
//  3. the gate: no sections.txt, no check; sections.txt and no idea.json FAILs idea-missing, so does an idea.json written
//     for another sections.txt, idea.md or Signature line; more than a third of the rows staying generic, or a generic
//     signature, FAILs idea-generic; resolved rows and an own signature pass;
//  4. gate.mjs runs the check and its fingerprint covers idea.md and idea.json.
//   node tests/idea.mjs        (scratch in $TASTE_SKILL_TMP when set, else the OS temp folder)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'idea-'));
const ok = m => console.log('ok - ' + m);
const { ideaGateChecks, parseRows, parseIdea, parseSignature, checkIdea, loadIdeaLibrary } = await import(pathToFileURL(path.join(SKILL, 'scripts/lib/idea.mjs')).href);

const ROWS = [
  '#top | beat arrival | can we stay here | the hero with the booking bar over the harbour | ground page | family hero | width bleed | shows the harbour at dawn | stand-in photograph',
  '#visit | beat practical | are you open today | the week as a strip of seven days, today lit, the hours under each day | ground page | family visit-hours | width content | shows the opening week as a strip | built from the brief\'s hours',
  '#menu | beat stage | what is for breakfast | the menu in rows beside a photograph of the counter | ground page | family split | width content | shows the breakfast counter | stand-in photograph',
  '#reviews | beat proof | do guests like it | testimonials from guests in a slider | ground page | family testimonials | width content | shows three guest quotes | client brief',
  '#faq | beat practical | what about dogs and parking | questions about the stay, five short answers | ground page | family faq | width reading | shows nothing | client brief',
  '#close | beat close | how do we book | the close with the booking action | ground page | family closing-action | width reading | shows nothing | type',
].join('\n') + '\n';
const SIG_OWN = 'Signature: #visit | the week lights day by day as it scrolls and today counts down to the doors opening | data-scroll="scrub" lights the seven days in turn, data-m-count on the hours to opening, the strip built in HTML';
const SIG_GENERIC = 'Signature: #reviews | a slider of guest testimonials with arrows | the kit carousel with three quotes';
const IDEA = 'Kind: place\nIdea: a harbour guesthouse whose page is the week of a stay.\n#visit | form: a seven-day strip with today lit | motion: the days light in turn with the scroll\n#menu | form: the breakfast menu beside the counter photograph | motion: fade up on scroll\n';
let n = 0;
function project({ rows = ROWS, sig = SIG_OWN, idea = IDEA } = {}) {
  const dir = path.join(TMP, 'p' + (++n)), dot = path.join(dir, '.taste-skill');
  fs.mkdirSync(dot, { recursive: true });
  fs.writeFileSync(path.join(dot, 'sections.txt'), rows);
  fs.writeFileSync(path.join(dot, 'copy.md'), '# Copy notes\n\n## Fact sheet\nWhat it is: a guesthouse by the harbour.\n\n' + sig + '\n');
  if (idea !== null) fs.writeFileSync(path.join(dot, 'idea.md'), idea);
  return { dir, dot };
}
const check = (dir, ...args) => spawnSync(process.execPath, [path.join(SKILL, 'scripts/idea-check.mjs'), ...args], { cwd: dir, encoding: 'utf8', windowsHide: true, timeout: 60000 });
const record = dot => JSON.parse(fs.readFileSync(path.join(dot, 'idea.json'), 'utf8'));
const row = (rec, id) => rec.rows.find(r => r.id === id);
const lib = loadIdeaLibrary(SKILL);
const known = new Set([...lib.moves.map(m => m.id), ...lib.blocks.map(b => b.id)]);

// ---------------------------------------------------------------- 1. generic and own, idea.json, the plan untouched
{
  const { dir, dot } = project();
  const before = ['sections.txt', 'copy.md', 'idea.md'].map(f => fs.readFileSync(path.join(dot, f), 'utf8'));
  const r = check(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /#menu +GENERIC +zigzag-rows: .*on \d+% of studied sites/);
  assert.match(r.stdout, /#reviews +GENERIC +testimonial-slider/);
  assert.match(r.stdout, /#visit +OWN \(signature\)/);
  assert.match(r.stdout, /Unlike: #menu \|/);
  const rec = record(dot);
  assert.equal(rec.kind, 'place');
  for (const [id, generic] of [['menu', 'zigzag-rows'], ['reviews', 'testimonial-slider'], ['faq', 'faq-accordion'], ['close', 'closing-cta-band']]) {
    assert.equal(row(rec, id).verdict, 'generic', id); assert.equal(row(rec, id).generic, generic, id);
    assert.ok(row(rec, id).share > 0, id + ' has no share');
  }
  for (const id of ['menu', 'reviews', 'close']) {
    const alts = row(rec, id).alternatives;
    assert.ok(alts.length >= 2 && alts.length <= 4, id + ': ' + alts.length + ' alternatives');
    for (const a of alts) assert.ok(known.has(a), id + ' offers an unknown alternative ' + a);
  }
  const visit = row(rec, 'visit');
  assert.equal(visit.verdict, 'own');
  assert.deepEqual(visit.blocks.slice(0, 2), ['attr:data-scroll=scrub', 'attr:data-m-count'], 'the attributes the signature names come first: ' + visit.blocks);
  assert.ok(visit.blocks.length >= 3 && visit.moves.length >= 1, 'an own row names blocks and studied moves');
  assert.equal(row(rec, 'menu').motion?.verdict, 'generic', 'a fade up alone is the generic reveal');
  assert.equal(rec.signature.verdict, 'own');
  assert.equal(rec.counts.generic, 4);
  assert.match(r.stdout, /OPEN: 2 of 4 rows stay generic \(besides the close, the footer and a FAQ\)/);
  assert.deepEqual(['sections.txt', 'copy.md', 'idea.md'].map(f => fs.readFileSync(path.join(dot, f), 'utf8')), before, 'idea-check changed the plan or the notes');
  const j = check(dir, '--json'); assert.equal(j.status, 0); assert.equal(JSON.parse(j.stdout).rows.length, 6);
  assert.equal(check(dir, '--kind', 'castle').status, 2);
  assert.equal(check(path.join(TMP)).status, 2, 'no sections.txt is a usage error');
  ok('generic rows get their share and alternatives that exist, an own row its blocks (named attributes first) and studied moves; idea.json written, the plan untouched');
}

// ---------------------------------------------------------------- 2. an unlike line keeps, a take line or a named id takes
{
  const idea = IDEA + 'Unlike: #menu | the menu is the breakfast table seen from above, one dish a place\nTake: #reviews -> kit:quote-stat\n';
  const rows = ROWS.replace('the close with the booking action', 'the close with the booking action, giant-wordmark-end');
  const { dir, dot } = project({ idea, rows });
  const r = check(dir);
  assert.equal(r.status, 0, r.stderr);
  const rec = record(dot);
  assert.equal(row(rec, 'menu').verdict, 'kept'); assert.match(row(rec, 'menu').unlike, /breakfast table/);
  assert.equal(row(rec, 'reviews').verdict, 'alternative'); assert.equal(row(rec, 'reviews').took, 'quote-stat');
  assert.equal(row(rec, 'close').verdict, 'alternative'); assert.equal(row(rec, 'close').took, 'giant-wordmark-end');
  assert.equal(rec.counts.generic, 1);
  assert.ok(!/OPEN:/.test(r.stdout), r.stdout);
  ok('an Unlike line keeps a generic row, a Take line or an id in the row takes an alternative; neither stays generic');
}

// ---------------------------------------------------------------- 3. the gate's findings, both ways
{
  const ids = async dot => (await ideaGateChecks(dot, SKILL)).map(f => f.check);
  // no plan: no check
  const bare = path.join(TMP, 'bare', '.taste-skill'); fs.mkdirSync(bare, { recursive: true });
  assert.deepEqual(await ids(bare), []);
  // a plan and no idea.json
  let p = project();
  assert.deepEqual(await ids(p.dot), ['idea-missing']);
  // run: four rows stay generic; the FAQ and the close do not count, so two of the other four stay generic and a third is one
  check(p.dir);
  let f = await ideaGateChecks(p.dot, SKILL);
  assert.deepEqual(f.map(x => x.check), ['idea-generic']); assert.match(f[0].msg, /2 of 4 rows stay generic/);
  // the rows change after the check: idea-missing again
  fs.appendFileSync(path.join(p.dot, 'sections.txt'), '#rooms | beat stage | which room | the four rooms as key tags with beds and rates | ground page | family inventory | width content | shows the room keys | built\n');
  f = await ideaGateChecks(p.dot, SKILL);
  assert.deepEqual(f.map(x => x.check), ['idea-missing']); assert.match(f[0].msg, /older than sections\.txt/);
  // resolved: two rows stay generic (the FAQ and the close), the signature own: no finding
  p = project({ idea: IDEA + 'Unlike: #menu | the menu is the breakfast table seen from above, one dish a place\nTake: #reviews -> quote-stat\n' });
  check(p.dir);
  assert.deepEqual(await ids(p.dot), []);
  // idea.md changes after the check: idea-missing
  fs.appendFileSync(path.join(p.dot, 'idea.md'), '#faq | form: five questions | motion: none\n');
  f = await ideaGateChecks(p.dot, SKILL);
  assert.deepEqual(f.map(x => x.check), ['idea-missing']); assert.match(f[0].msg, /idea\.md/);
  // the signature line changes after the check: idea-missing; checked again with a generic signature: idea-generic
  check(p.dir);
  const notes = path.join(p.dot, 'copy.md');
  fs.writeFileSync(notes, fs.readFileSync(notes, 'utf8').replace(/^Signature:.*$/m, SIG_GENERIC));
  f = await ideaGateChecks(p.dot, SKILL);
  assert.deepEqual(f.map(x => x.check), ['idea-missing']); assert.match(f[0].msg, /Signature/);
  fs.writeFileSync(path.join(p.dot, 'idea.md'), IDEA + 'Unlike: #menu | the menu is the breakfast table seen from above, one dish a place\n');
  check(p.dir);
  f = await ideaGateChecks(p.dot, SKILL);
  assert.ok(f.some(x => x.check === 'idea-generic' && /signature on #reviews is a generic form \((?:testimonial-slider|carousel-arrows)/.test(x.msg)), JSON.stringify(f));
  // a hand-edited idea.json does not pass a generic plan: the gate reads the plan itself
  p = project();
  check(p.dir);
  const rec = record(p.dot); for (const r of rec.rows) r.verdict = 'own'; rec.open = [];
  fs.writeFileSync(path.join(p.dot, 'idea.json'), JSON.stringify(rec));
  assert.deepEqual(await ids(p.dot), ['idea-generic']);
  ok('gate: no plan no check; no or stale idea.json FAILs idea-missing; a third generic or a generic signature FAILs idea-generic; resolved rows pass');
}

// ---------------------------------------------------------------- 4. an own idea is called own and gets useful blocks
{
  const rows = [
    '#top | beat arrival | what is this | the name over the river at night with the season dates | ground page | family hero | width bleed | shows the river at night | stand-in photograph',
    '#route | beat stage | where does the boat go | the river drawn as a route that draws itself as you scroll, the six stops lighting in turn with their times | ground page | family map | width wide | shows the route with six stops | built drawing',
    '#deck | beat stage | where will we sit | the boat seen from above, a party stepper lighting the seats | ground page | family plan | width wide | shows the deck plan with the seats lit | built drawing',
    '#book | beat close | how do we book | the booking form for a date and a party | ground page | family booking | width content | shows the booking form | built form',
  ].join('\n') + '\n';
  const sig = 'Signature: #route | the river route drawing itself stop by stop as the visitor scrolls | an SVG path with data-m-draw, the stops lit by data-scroll="steps"';
  const idea = 'Kind: place\nIdea: an evening boat whose page is its route.\n#route | form: the river as one drawn line with six stops | motion: the line draws with the scroll, each stop lights as it is reached\n#deck | form: the deck plan from above | motion: the seats light as the party grows\n';
  const p = project({ rows, sig, idea });
  const r = check(p.dir);
  assert.equal(r.status, 0, r.stderr);
  const rec = record(p.dot);
  assert.equal(rec.counts.generic, 0, JSON.stringify(rec.rows.map(x => [x.id, x.verdict, x.generic])));
  assert.equal(row(rec, 'route').verdict, 'own');
  assert.ok(row(rec, 'route').blocks.includes('attr:data-m-draw') && row(rec, 'route').blocks.includes('attr:data-scroll=steps'), row(rec, 'route').blocks.join(', '));
  assert.ok(row(rec, 'route').moves.length >= 1);
  assert.deepEqual(await ideaGateChecks(p.dot, SKILL), []);
  ok('an own idea (a route that draws itself, a deck plan) is own, with the attributes it names and studied moves to learn from');
}

// ---------------------------------------------------------------- 5. the parsers and gate.mjs's wiring
{
  const rows = parseRows('#a | beat x | q? | the form | thread: t | ground page | family split | width content | shows a photo | src | unlike: mine is different\nnot a row\n');
  assert.equal(rows.length, 1); assert.equal(rows[0].form, 'the form'); assert.equal(rows[0].family, 'split'); assert.equal(rows[0].shows, 'a photo'); assert.equal(rows[0].unlike, 'mine is different');
  const s = parseSignature('Signature: #a | what | how: the moves'); assert.equal(s.id, 'a'); assert.equal(s.how, 'the moves');
  const i = parseIdea('- **Kind:** studio\nUnlike: #a | short\nUnlike: #b | long enough line\nTake: #c → kit:faq\n#d: my words');
  assert.equal(i.kind, 'service'); assert.ok(!i.unlike.has('a') && i.unlike.has('b')); assert.equal(i.take.get('c'), 'kit:faq'); assert.equal(i.rows.get('d'), 'my words');
  const res = checkIdea({ rows, signature: s, idea: i, lib, kind: 'place' });
  assert.equal(res.rows[0].verdict, 'kept');
  const gate = fs.readFileSync(path.join(SKILL, 'scripts/gate.mjs'), 'utf8');
  assert.match(gate, /ideaGateChecks\(dot, SKILL, html \|\| renderedHtml\)/, 'gate.mjs does not run the idea check on the page');
  assert.match(gate, /'idea\.md','idea\.json'/, 'the gate fingerprint does not cover idea.md and idea.json');
  for (const f of ['references/kit.md', 'references/gate.md']) assert.match(fs.readFileSync(path.join(SKILL, f), 'utf8'), /idea-missing/, f + ' does not name idea-missing');
  ok('the row, signature and idea parsers; gate.mjs runs the check and fingerprints idea.md and idea.json');
}

// ---------------------------------------------------------------- 6. what is built: a row called own and built as a common form
// r11 Ostra: #sizes and #trial turned own by renaming their form words in sections.txt. The gate reads the page too.
{
  const { builtForms } = await import(pathToFileURL(path.join(SKILL, 'scripts/lib/idea.mjs')).href);
  const sec = (id, body) => `<section id="${id}"><div class="wrap"><h2>A heading for ${id}</h2>${body}</div></section>`;
  const icon = '<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/></svg>';
  const card = (i, pic = '') => `<article class="card">${pic}${i}<h3>Card ${i}</h3><p>One line about this card.</p></article>`;
  const FORMS = {
    icons: sec('icons', `<div class="cards">${[1, 2, 3].map(i => card(icon.replace('M4', 'M' + i))).join('')}</div>`),
    cards: sec('cards', `<div class="cards">${[1, 2, 3].map(i => card('', `<img src="c${i}.jpg" alt="c">`)).join('')}</div>`),
    zig: sec('zig', `<div class="rows">${[1, 2, 3].map(i => i % 2 ? `<div class="row"><img src="z${i}.jpg" alt="z"><div><h3>Row ${i}</h3><p>Words beside it.</p></div></div>` : `<div class="row"><div><h3>Row ${i}</h3><p>Words beside it.</p></div><img src="z${i}.jpg" alt="z"></div>`).join('')}</div>`),
    logos: sec('logos', `<ul class="logos">${[1, 2, 3, 4, 5].map(i => `<li><img src="l${i}.svg" alt="Logo ${i}"></li>`).join('')}</ul>`),
    slider: sec('slider', '<div class="quotes"><blockquote>Lovely stay.</blockquote></div><button aria-label="Previous">&lt;</button><button aria-label="Next">&gt;</button>'),
    prices: sec('prices', `<div class="plans">${['€0', '€12', '€24'].map(p => `<div class="plan"><h3>Plan</h3><p>${p} a month</p><ul><li>Ten calls</li></ul></div>`).join('')}</div>`),
    band: '<section id="band"><div class="wrap"><h2>Book a table for tonight</h2><p>We hold tables until seven.</p><a class="btn btn--primary" href="#b">Book a table</a></div></section>',
    own: sec('own', '<ol class="route"><li>Pier, 18:00</li><li>Lock, 18:40</li></ol><svg role="img" viewBox="0 0 100 10"><path d="M0 5h100"/></svg><form><label>Party <input type="number"></label><button class="btn">Book</button></form>'),
    two: sec('two', `<div class="cards">${[1, 2].map(i => card(icon)).join('')}</div>`),
  };
  // a dealt scene's stage is the scene's own composition (r12 Ostra: three tipping sheets read as a three-card row); the
  // same three sheets in a section that is no scene still read as the card row
  const sheets = [1, 2, 3].map(i => `<article class="st-sheet"><h3>Sheet ${i}</h3><p>One line.</p><figure><img src="s${i}.jpg" alt="s"></figure></article>`).join('');
  const sceneGot = builtForms(`<main><section id="linen" class="sc" data-big-scene="sheets-tip-in-and-away"><div class="sc__stage"><h2>One cloth</h2>${sheets}</div></section><section id="old" data-scene="hinged-sheets"><div class="sc__stage">${sheets}</div></section><section id="plain"><div class="wrap">${sheets}</div></section></main>`);
  assert.deepEqual(Object.fromEntries(sceneGot), { plain: 'three-card-row' }, 'a scene stage read for the common forms: ' + JSON.stringify(Object.fromEntries(sceneGot)));
  const got = builtForms('<main>' + Object.values(FORMS).join('') + '</main>');
  assert.deepEqual(Object.fromEntries(got), { icons: 'icon-feature-row', cards: 'three-card-row', zig: 'zigzag-rows', logos: 'logo-row', slider: 'testimonial-slider', prices: 'pricing-table', band: 'closing-cta-band' }, 'the built forms: ' + JSON.stringify(Object.fromEntries(got)));
  // the gate: an own plan (section 4's river boat), its #deck built as three icon cards FAILs; an Unlike line keeps it
  const rows = [
    '#top | beat arrival | what is this | the name over the river at night with the season dates | ground page | family hero | width bleed | shows the river at night | stand-in photograph',
    '#route | beat stage | where does the boat go | the river drawn as a route that draws itself as you scroll, the six stops lighting in turn with their times | ground page | family map | width wide | shows the route | built drawing',
    '#deck | beat stage | where will we sit | the boat seen from above, a party stepper lighting the seats | ground page | family plan | width wide | shows the deck plan with the seats lit | built drawing',
    '#book | beat close | how do we book | the booking form for a date and a party | ground page | family booking | width content | shows the booking form | built form',
  ].join('\n') + '\n';
  const sig = 'Signature: #route | the river route drawing itself stop by stop as the visitor scrolls | an SVG path with data-m-draw, the stops lit by data-scroll="steps"';
  const idea = 'Kind: place\nIdea: an evening boat whose page is its route.\n#route | form: the river as one drawn line with six stops | motion: the line draws with the scroll, each stop lights as it passes\n#deck | form: the deck from above with a party stepper | motion: the seats light as the party grows\n';
  const p = project({ rows, sig, idea });
  check(p.dir);
  const ownPage = '<main>' + sec('route', '<svg role="img" viewBox="0 0 100 10"><path d="M0 5h100"/></svg><ol><li>Pier</li><li>Lock</li></ol>') + sec('deck', '<svg role="img" viewBox="0 0 10 10"><rect width="10" height="10"/></svg><form><label>Party <input type="number"></label></form>') + '</main>';
  assert.deepEqual(await ideaGateChecks(p.dot, SKILL, ownPage), [], 'the own rows built as their idea');
  const cardsPage = ownPage.replace(/<section id="deck">[\s\S]*?<\/section>/, FORMS.icons.replace('id="icons"', 'id="deck"'));
  let f = await ideaGateChecks(p.dot, SKILL, cardsPage);
  assert.equal(f.length, 1, JSON.stringify(f)); assert.equal(f[0].check, 'idea-generic'); assert.match(f[0].msg, /#deck is called own .* icon-feature-row/);
  // the signature built as a closing band FAILs too (a band is the expected close only on a row that is no signature)
  f = await ideaGateChecks(p.dot, SKILL, ownPage.replace(/<section id="route">[\s\S]*?<\/section>/, FORMS.band.replace('id="band"', 'id="route"')));
  assert.ok(f.some(x => /#route is called own .* closing-cta-band/.test(x.msg)), JSON.stringify(f));
  // kept with an Unlike line: no finding
  fs.appendFileSync(path.join(p.dot, 'idea.md'), 'Unlike: #deck | three cards, each a deck of the boat with its seats lit\n');
  check(p.dir);
  assert.deepEqual(await ideaGateChecks(p.dot, SKILL, cardsPage), [], 'an Unlike line keeps the built form');
  ok('what is built: icon cards, photo cards, a zigzag, a logo row, a quote slider, a price table and a closing band are read from the page; a row called own and built as one FAILs idea-generic unless an Unlike line keeps it');
}
// fix-21 item 4: the count blocks say what the gate then holds them to (r12 Ostra: idea-check offered data-m-count for a
// price, the gate FAILed it as count-text), and --carry photos has one definition in references/kit.md and scenes.md
{
  const blocks = JSON.parse(fs.readFileSync(path.join(SKILL, 'library/blocks.json'), 'utf8'));
  const list = Array.isArray(blocks) ? blocks : blocks.blocks;
  for (const id of ['attr:data-m-count', 'attr:data-reveal=count']) assert.match(list.find(b => b.id === id)?.does || '', /never a year or a price/, id + ' does not say a price never counts');
  const same = /`photos` for photographs that carry the page[\s\S]{0,12}the client's own, or the verified stand-ins `--has photo` lists/;
  for (const f of ['references/kit.md', 'references/scenes.md']) assert.match(fs.readFileSync(path.join(SKILL, f), 'utf8'), same, f + ' defines --carry photos another way');
  ok('the count blocks say a year or a price never counts; --carry photos is defined once, the same in references/kit.md and scenes.md');
}
fs.rmSync(TMP, { recursive: true, force: true });

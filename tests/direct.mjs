// Run from anywhere, with no network or browser. Exercise the decisions a builder actually receives.
import assert from 'node:assert/strict';
import { mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { direct, directions, prepare, printDirection } from '../skills/taste-skill/scripts/direct.mjs';

const script = fileURLToPath(new URL('../skills/taste-skill/scripts/direct.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', windowsHide: true, timeout: 15000 });
const briefs = [
  ['portfolio', 'Independent studio designs packaging. Two editions and case studies', 'commission'],
  ['portfolio', 'Studio für Verpackungsdesign und Etiketten', 'commission'],
  ['product', 'Mikrofone und Audiointerface. Hörprobe abspielen und Anschlüsse erklären', 'output'],
  ['place', 'Fahrradreparatur. Termin auswählen', 'repair'],
  ['place', 'Touring bicycle workshop, 30 minute safety check or 90 minute service, choose a time', 'repair'],
  ['site', 'Bike workshop, service and maintenance, choose a time', 'process-led'],
  ['site', 'DIY bicycle workshop, learn to service a bike. Book a place', 'learning'],
  ['place', 'Fahrradwerkstatt mit Reparaturkursen. Reparaturkurse für Kinder. Plätze buchen', 'membership'],
  ['place', 'Bicycle workshop for walk-in puncture repairs', 'repair'],
  ['place', 'Fahrradwerkstatt für Reparaturen', 'repair'],
  ['site', 'Clock repairs at a local workshop', 'process-led'],
  ['site', 'Framing workshop with a showroom and selected work', 'process-led'],
  ['site', 'Restoration workshop for commissioned work', 'process-led'],
  ['site', 'Framing workshop for students learning to frame prints', 'learning'],
  ['site', 'Two translators writing museum wall texts and audio guides', 'service'],
  ['software', 'Find the slowest span of a trace in queues and databases', 'time-cost'],
  ['software', 'Fast keyboard launcher with a single command for every action', 'command'],
  ['software', 'Online shift planning for small shop teams. Try a shift swap, preview coverage and undo it.', 'handoff'],
  ['software', 'Undo the swap in a request to swap shifts', 'handoff'],
  ['software', 'Staff can request shift swaps', 'handoff'],
  ['software', 'Schichttausch bei kleinen Teams', 'handoff'],
  ['software', 'Läden können Schichten tauschen', 'handoff'],
  ['software', 'Undo it in the diff view with version history and review', 'history'],
  ['software', 'One-page explainer of version control and undo', 'history'],
  ['software', 'Open source webhook inspector for developers, self hosted delivery history and payloads, preview a local retry of a failed delivery', 'trigger'],
  ['software', 'Inspect webhooks, delivery history and retry a failed event', 'trigger'],
  ['software', 'Event delivery to another service', 'trigger'],
  ['software', 'Version history with a diff of two payloads', 'history'],
  ['software', 'Shared workspace to review artwork and approve a collaboration', 'handoff'],
  ['software', 'Turn a recording into a transcript and translate it', 'before-after'],
  ['software', 'Visual editor for a collaborative canvas', 'canvas'],
  ['software', 'Full text search in the company archive', 'search'],
  ['product', 'Machined from a single block of aluminium', 'cut'],
  ['product', 'Eine dimmbare Lampe zum Lesen, warmes Licht', 'consequence'],
  ['product', 'Three finishes with different fabrics, see swatches', 'finish'],
  ['product', 'Portable folding bike, hinge folds in one gesture', 'opening'],
  ['product', 'How a printer handles a fine print', 'output'],
  ['product', 'Print magazine with a wide horizontal cover', 'publication'],
  ['product', 'Bildband im Querformat', 'publication'],
  ['product', 'Unisex trainer, EU sizing and stock by shoe size', 'fit'],
  ['portfolio', 'Studio of architects, public buildings and interiors', 'built'],
  ['portfolio', 'Editorial illustration commissions for magazines', 'sequence'],
  ['portfolio', 'Art director showing commercial branding and identity work', 'commission'],
  ['portfolio', 'Motion reel with short films', 'reel'],
  ['portfolio', 'Sound designer for public spaces with four original recordings', 'listening'],
  ['portfolio', 'Komponistin für Hörspiel und Musik', 'listening'],
  ['portfolio', 'Typeface foundry with two fonts', 'specimen'],
  ['portfolio', 'UX product designer with case studies about interaction', 'evidence'],
  ['dashboard', 'Investigate traffic sources and conversion for a particular week', 'investigate'],
  ['dashboard', 'Compare readership volume and completion rates across two weeks', 'investigate'],
  ['dashboard', 'Leser und Abschlussrate der letzten Woche', 'investigate'],
  ['dashboard', 'Review and resolve incoming support tickets in a queue', 'triage'],
  ['dashboard', 'Schedule bookings on a team calendar', 'resource'],
  ['dashboard', 'Review approval requests with feedback on proofs', 'review'],
  ['dashboard', 'Compare artwork revisions', 'review'],
  ['dashboard', 'Korrektur mehrerer Versionen', 'review'],
  ['dashboard', 'Compare orders and inventory against stock', 'reconcile'],
  ['dashboard', 'Plan print jobs by proof approval and paper stock left after earlier jobs in the queue', 'allocation'],
  ['dashboard', 'Allocate inventory across two warehouse orders, see who is short', 'allocation'],
  ['dashboard', 'Waitlist for limited seats, move a group up or down', 'allocation'],
  ['dashboard', 'Materialbestand nach Priorität auf Aufträge verteilen', 'allocation'],
  ['dashboard', 'Observability, live incidents, uptime monitoring, logs', 'live'],
  ['dashboard', 'Notification settings, exceptions per project in a film review app', 'preferences'],
  ['dashboard', 'Email preferences in a large support inbox of feedback and tickets', 'preferences'],
  ['dashboard', 'Dashboard settings page for monitoring alerts', 'preferences'],
  ['dashboard', 'Access the default project notifications per channel with overrides', 'preferences'],
  ['dashboard', 'Benachrichtigungseinstellungen für Projekte', 'preferences'],
  ['dashboard', 'Filter contacts by their dietary preferences', 'relationships'],
  ['dashboard', 'Real time monitoring with alerts per project and sensor exceptions', 'live'],
  ['dashboard', 'Map tracking fleet dispatch and routes', 'map'],
  ['place', 'Guesthouse with eight rooms, overnight stay includes breakfast', 'stay'],
  ['place', 'A cafe serving lunch from a seasonal menu', 'menu'],
  ['place', 'Mach mir eine Website für eine kleine Eisdiele in Berlin.', 'menu'],
  ['place', 'Homepage for our neighbourhood ice cream parlour.', 'menu'],
  ['place', 'Ein kleines Eiscafé am Marktplatz.', 'menu'],
  ['place', 'A sandwich shop in Cebu', 'menu'],
  ['place', 'Neue Website für die Konditorei.', 'menu'],
  ['place', 'Exhibition with workshops and talks', 'calendar'],
  ['place', 'Mountain landscape photography school with hands-on lessons', 'membership'],
  ['place', 'Workshops in landscape photography with dates', 'calendar'],
  ['place', 'Station on a hiking trail', 'route'],
  ['site', 'Research journal with results, findings and data from a survey', 'research'],
  ['site', 'Job listings in a searchable directory', 'collection-index'],
  ['site', 'Bau mir eine Website für eine Icon-Bibliothek.', 'collection-index'],
  ['site', 'Design a small site for an open source icon set', 'collection-index'],
  ['site', 'Eine Symbolbibliothek zum Download', 'collection-index'],
  ['site', 'A print magazine with long essays and interviews', 'reading'],
  ['site', 'Creative conference with talks and tickets', 'live-date'],
  ['product', 'Einfarbige Laufschuhe aus Köln', 'fit'],
  ['product', 'Klappmöbel aus Holz', 'opening'],
  ['product', 'A reading corner with a wall light', 'consequence'],
  ['software', 'A web profiler comparing request timing', 'time-cost'],
  ['software', 'Ursache für langsame Anfragen finden', 'time-cost'],
  ['software', 'Untertitel korrigieren', 'before-after'],
  ['portfolio', 'Outdoor photo essays for commissioning editors', 'contact-sheet'],
  ['portfolio', 'Fotoreportagen über die Küste', 'contact-sheet'],
  ['portfolio', 'Grafikdesignerin für Bücher und Kampagnen', 'commission'],
  ['portfolio', 'Studio für Landschaftsarchitektur', 'built'],
  ['place', 'A guest house with three rooms', 'stay'],
  ['place', 'Gästehaus mit Leseraum', 'stay'],
  ['place', 'Bäckerei mit Broten und Öffnungszeiten', 'menu'],
  ['place', 'Theaterprogramm und Kartenverkauf', 'calendar'],
  ['site', 'Kurse für Anfänger', 'learning'],
  ['site', 'Private Musikschule für Trompete', 'learning'],
  ['site', 'Zeitung für die Region mit aktuellen Nachrichten', 'reading'],
  ['dashboard', 'Map an issue to a sprint', 'board'],
  ['dashboard', 'Karte mit Standorten', 'map'],
  ['dashboard', 'Kampagnen für die Veröffentlichung freigeben', 'review'],
  ['dashboard', 'Raumreservierungen im Theater', 'resource'],
  ['dashboard', 'Verkaufszahlen nach Region auswerten', 'investigate'],
  ['dashboard', 'Zahlungen und Rechnung abgleichen', 'reconcile'],
  ['dashboard', 'Wartende Anfragen beantworten', 'triage'],
  ['site', 'New community foundation looking for a volunteer', 'cause']
];
for (const [kind, brief, id] of briefs) {
  const d = direct(kind, brief);
  assert.equal(d.id, id, brief + ' selected ' + d.id);
  assert.deepEqual(d, direct(kind, '  ' + brief.toUpperCase() + '!! '));
  assert(d.cues.length > 0);
  assert(!printDirection(d).includes('undefined'));
}

// A request to leave a feature out must not become the main idea or a
// secondary direction. Exercise the same brief with a fixed seed.
for (const [kind, positive, excluded] of [
  ['software','A request tracer',' without an editor or command line.'],
  ['software','Suche in Dokumenten','. Ohne Export oder Freigabe.'],
  ['software','Untertitel korrigieren',', ohne Suche. Kein Export.'],
  ['site','Small school','. No pricing, plans or membership.'],
  ['site','Online course',' without live events.'],
  ['dashboard','Find problem invoices','. No need for scheduling.'],
  ['place','Book a private room','. No workshops or public events.'],
  ['portfolio','Designing books for exhibitions','. No photography.'],
  ['product','A wall light',', not for a gallery. No finishes.']
]) {
  const clean = direct(kind, positive, {seed:77});
  assert(clean.cues.length);
  assert.deepEqual(direct(kind, positive+excluded, {seed:77}), clean, positive);
}
assert.equal(direct('portfolio','No images available for an architect').id,'built');
assert.equal(direct('software','No-code automation platform').id,'trigger');
assert.equal(direct('site','No code course for adults').id,'learning');
assert.equal(direct('site','Nicht nur Kurse').id,'learning');
assert.equal(direct('place','Concerts at a small venue',{media:'film'}).id,'calendar');
const showreel=direct('portfolio','Showreel for a sound engineer',{media:'film'});
assert.equal(showreel.id,'reel');
assert.equal(showreel.link?.id,'listening');

// A building for musicians is still an architect's work. A film, portrait
// or piece of music about buildings can be someone else's.
const studio = 'Architecture studio, public buildings, music school conversion, first sketch';
const feld = direct('portfolio', studio, { seed: 13 });
assert.equal(feld.id, 'built');
assert.equal(feld.link.id, 'process');
assert.match(feld.test, /Label it a study/);
assert.match(feld.study, /fill a screen/);
const model = direct('portfolio', studio, { seed: 71 });
const centered = direct('portfolio', studio, { seed: 36 });
assert.match(centered.test, /photos of the approach and door at one site/);
assert.match(centered.study, /center/);
assert.notEqual(centered.study, feld.study);
assert.equal(model.study, feld.study);
assert.equal(model.idea, feld.idea);
assert.match(model.test, /photos of the approach and door at one site/);
assert.match(direct('portfolio', studio, { seed: 3 }).study, /opposite sides/);

// Exercise the use of space when the studio has no material. One choice
// and one label per brief. Real projects retain their own evidence.
const built = directions.portfolio.find(row => row.id === 'built');
const viewpoints = new Map(built.studies.map(entry => [entry.test, 0]));
assert.equal(viewpoints.size, built.studies.length);
for (let seed = 0; seed < 180; seed++) {
  const d = direct('portfolio', studio, { seed });
  const entry = built.studies.find(s => s.test === d.test);
  assert(entry && /stud(y|ies)/i.test(d.test));
  assert.match(d.test,/photo/i);
  assert.doesNotMatch(d.test,/\bdraw\b|scale model/i);
  assert.equal(d.idea, entry.idea || built.idea);
  if (entry.study) assert.equal(d.study, entry.study);
  const note = printDirection(d);
  assert.equal(built.studies.filter(s => note.includes(s.test)).length, 1);
  assert.deepEqual(d, direct('portfolio', studio, { seed }));
  viewpoints.set(d.test, viewpoints.get(d.test) + 1);
}
assert(Math.min(...viewpoints.values()) > 12 && Math.max(...viewpoints.values()) < 50);
for (const media of ['work', 'photo', 'model', 'film', 'type', 'ui', 'data']) {
  for (let seed = 0; seed < 36; seed++) {
    const d = direct('portfolio', studio, { media, seed });
    assert.equal(d.id, 'built');
    assert.equal(d.test, built.test);
    assert.equal(d.idea, built.idea);
    assert(!built.studies.some(s => s.test === d.test || s.study === d.study));
  }
}
// A work changes scale or moves into view without changing the purpose of the portfolio.
const signs = 'Portfolio for a designer of signs in public buildings';
const angles = Array.from({ length: 10 }, (_, n) =>
  direct('portfolio', signs, { seed: 145166, series: n + 1 }));
assert.equal(new Set(angles.map(d => d.study)).size, 10);
assert(angles.every(d => d.study.length <= 130 && d.id === 'wayfinding' && !d.link));
for (const brief of ['Sign designer for public buildings', 'Leitsystem für öffentliche Gebäude'])
  assert.equal(direct('portfolio', brief).id, 'wayfinding');
assert.equal(direct('portfolio', 'Architects creating buildings and signage').id, 'built');
assert.match(angles[0].study, /margin/);
assert.match(angles[1].study, /center/);

// The booking action can share a page with a real publication. Check
// alternate ideas as well. A stage can be the subject of design work.
for (const [kind, brief, media, expected, exclude] of [
  ['product', 'Walnut chair. Only one possible finish. Book a visit.', 'photo', null, ['publication','finish']],
  ['product', 'Book a free demo of the camera.', 'photo', 'output', ['publication']],
  ['portfolio', 'Book a quick call for beauty photography.', 'work', 'contact-sheet', ['sequence']],
  ['portfolio', 'Set designer for live music, theatre and fashion. Finished sets and sketches.', 'work', 'commission', ['listening']],
  ['portfolio', 'Bühnenbildnerin für Film und Musik.', 'work', 'commission', ['listening','reel']],
  ['place', 'A hostel with a shared kitchen, two dorms and a room.', 'photo', 'stay', ['menu']],
  ['place', 'Jugendherberge in Mainz mit Gemeinschaftsküche und Schlafsaal.', 'photo', 'stay', ['menu']],
  ['place', 'Restaurant inside Hotel Bell. Show the dinner menu and book a table.', 'photo', 'menu', ['stay']],
  ['place', 'Hotel with rooms and a shared kitchen. Show the rooms.', 'photo', 'stay', ['menu']],
  ['place', 'Übernachtung im Hotel am Park. Zimmer und Preise pro Nacht.', 'photo', 'stay', []],
  ['product', 'Just one finish. Book an in-person showroom visit.', 'photo', null, ['publication','finish']],
  ['product', 'Walnut desk in a satin finish. No options.', 'photo', null, ['finish']],
  ['portfolio', 'Book a photo shoot for your family. Portrait photographer.', 'work', 'contact-sheet', ['sequence']],
  ['portfolio', 'Set and costume designer for music tours and theatre.', 'work', 'commission', ['listening']],
  ['portfolio', "A director's reel, stage designer and lighting credits.", 'film', 'reel', []],
  ['product', 'Book of stories. Book a visit.', 'work', 'publication', []],
  ['portfolio', 'Book designer. Book a consultation.', 'work', 'sequence', []],
  ['product', 'Oak chair with three finishes. Book a showroom visit.', 'photo', 'finish', ['publication']],
  ['product', 'Pocket guide. A new book for hikers.', 'work', 'publication', ['fit']],
  ['place', 'Bakery with a shared kitchen and a bread menu.', 'photo', 'menu', []]
]) {
  if (expected) assert.equal(direct(kind, brief, {media}).id, expected, brief);
  for (let variant=0; variant<9; variant++) {
    const row=direct(kind, brief, {media,variant});
    for (const id of exclude) assert(![row.id,row.link?.id].includes(id), brief+' suggested '+id);
  }
}

const portfolios = [
  ['Photographer with portraits of architects in their buildings', 'photo', 'contact-sheet'],
  ['Architekturbüro für Musik und Tanz, Film und Theater', undefined, 'built'],
  ['Film editor showing a recent project for an architectural photographer', 'film', 'reel'],
  ['Documentary filmmaker with a film on branding and visual identity', 'film', 'reel'],
  ['Brand designer for a film festival and a music school', 'work', 'commission'],
  ['UX designer for music software and film apps', 'ui', 'evidence'],
  ['Type designer making bespoke families for architects and photographers', 'type', 'specimen'],
  ['Illustrator of theatre posters and musicians', 'work', 'sequence'],
  ['Composer of music for film and performance', 'film', 'listening'],
  ['Print studio designing museum books, a foldout and film posters', undefined, 'sequence'],
  ['Book designer presenting a typographic catalogue for a music festival', 'work', 'sequence'],
  ['Wayfinding studio planning signs for a film archive', undefined, 'wayfinding'],
  ['Two designers plan routes and draw signs for a library and theatre', undefined, 'wayfinding'],
  ['Signale und Leitsysteme für den öffentlichen Raum', 'work', 'wayfinding'],
  ['Photographer of books and public signs', 'photo', 'contact-sheet'],
  ['Type designer making fonts for environmental graphics', 'type', 'specimen'],
  ['Architecture studio with a film museum and music school', undefined, 'built']
];
for (const [brief, media, job] of portfolios) {
  const d = direct('portfolio', brief, { media });
  assert.equal(d.id, job, brief + ' selected ' + d.id);
}
for (const brief of ['Architecture studio with a film museum and music school',
  'Art direction and lettering for film and music festivals', 'Developer, software for film and music']) {
  for (let variant = 0; variant < 9; variant++) {
    const d = direct('portfolio', brief, { variant });
    assert(![d.id, d.link?.id].some(id => ['reel', 'listening'].includes(id)), 'invented playback for ' + brief);
  }
}
// An editing instruction or a word in a deliverable can name a different
// job. Check the extra direction and alternate layouts as well as the lead.
for (const [kind, job, forbidden] of [
  ['dashboard', 'Trace shifts to individual stories using completion rates and traffic sources', 'resource'],
  ['dashboard', 'Spot shifts in reader engagement', 'resource'],
  ['portfolio', 'Book designer, draft a project enquiry', 'process'],
  ['portfolio', 'Poster designer, draft an inquiry about a commission', 'process'],
  ['portfolio', 'Illustrator, draft a short message', 'process'],
  ['portfolio', 'Photographer, signed prints in two sizes. Ask about a print.', 'sequence'],
  ['portfolio', 'Print studio, cinema posters, spreads for a large print plant catalogue', 'archive'],
  ['place', 'Compare pilot talks with a simultaneous camera workshop and save a personal plan', 'threshold']
]) {
  for (let variant = 0; variant < 9; variant++) {
    const row = direct(kind, job, { variant });
    assert(![row.id, row.link?.id].includes(forbidden), job + ' suggested ' + forbidden);
  }
}
for (const [kind, job, expected] of [
  ['dashboard', 'Arrange staff shifts, see weekly usage', 'resource'],
  ['dashboard', 'Swap shifts between team members', 'resource'],
  ['portfolio', 'Book designer showing a draft alongside the final cover. Draft an inquiry.', 'process'],
  ['portfolio', 'Photographer with books, portrait work and magazine commissions', 'sequence'],
  ['portfolio', 'Print studio. Search the catalogue of posters', 'archive'],
  ['place', 'Visit a furniture workshop for two talks', 'threshold']
]) {
  const row = direct(kind, job);
  assert([row.id, row.link?.id].includes(expected), job + ' lost ' + expected);
}

// The editor's work is the sequence. A photo editor can also be the
// application in a designer's case study.
for (const job of [
  'Picture editor for magazines. Three photo essays. Compare photos and make a shortlist.',
  'Photo editor. Portraits by different photographers for a magazine.',
  'Bildredaktion für Magazine. Reihenfolge von Fotos.',
  'Picture editor for magazines. Portraits by other photographers.',
  'Bildredakteurin für drei Fotostrecken', 'Bildredakteur in Köln'
]) {
  const d = direct('portfolio', job, { media: 'photo', pool: 13 });
  assert.equal(d.id, 'sequence', job);
  assert.match(d.idea, /story/);
  assert.match(d.test, /credits/);
}
for (const media of ['ui', 'photo', undefined]) {
  const d = direct('portfolio', 'Product designer. A photo editor and a music app.', { media });
  assert.equal(d.id, 'evidence');
  assert(!d.link && !/story/.test(d.idea));
}
assert.equal(direct('portfolio', 'App designer. A picture editor.').id, 'evidence');
assert.equal(direct('portfolio', 'Work by photographer for three magazines').id, 'contact-sheet');
assert.equal(direct('portfolio', 'Photographer working with a picture editor at a magazine.', { media: 'photo' }).id, 'contact-sheet');

const folded = 'Paper engineer for photography exhibitions. Three folded invitations.';
for (const job of [folded, 'Faltkarten für eine Ausstellung für Fotografie. Papierdesignerin.', 'A gatefold for a music festival']) {
  const d = direct('portfolio', job, { invent: true, pool: 3 });
  assert.equal(d.id, 'sequence');
  assert.match(d.idea, /crease/);
  assert.match(d.test, /close/);
  assert(d.prompt.includes('proposal'));
  for (let variant = 0; variant < 8; variant++) {
    const v = direct('portfolio', job, { variant });
    assert(![v.id, v.link?.id].includes('contact-sheet'), job);
  }
}
assert.equal(direct('portfolio', 'Photographer. Books and photography exhibitions.', { media: 'photo' }).id, 'contact-sheet');
assert.equal(direct('portfolio', 'Exhibition design at a photography museum').id, 'commission');
assert.equal(direct('portfolio', 'Buchgestalterin für ein Museum für Fotografie').id, 'sequence');
assert.equal(direct('portfolio', 'Fotografie und Architektur', { media: 'photo' }).id, 'contact-sheet');
assert.doesNotMatch(direct('portfolio', 'Book designer, hard covers').idea, /crease/);
const songs = direct('portfolio', 'Archive of music');
assert([songs.id, songs.link?.id].includes('listening'));
assert.equal(direct('portfolio', 'Architects with field recordings and photographs of a public space').link.id, 'listening');
assert.equal(direct('portfolio', 'Architects with film and music', { media: 'film' }).link.id, 'reel');

// The material cue must not change the subject or expose a list of options.
const reading = direct('product', 'dimmable reading lamp machined from a single block of aluminium in three finishes',
  { invent: true, seed: 3 });
assert.equal(reading.id, 'consequence');
assert.equal(reading.link.id, 'cut');
assert.match(reading.idea, /read or distinguish/);
assert.match(reading.test, /high power/);
assert.match(reading.prompt, /low bridge/);
assert.match(reading.study, /uninterrupted field/);

// Exclude the measured relationship even when the previous page used different words.
// The action stands in for a visual only on a page with no measured media.
const earlier = (media, heading = [10, 28, 30, 18], action = null) => ({
  format: 'taste-look/1', views: [{ width: 390 }, { width: 1440, shape: { media, heading, action } }]
});
const arranged = [[0, 52, 94, 40], [0, 1, 100, 25], [39, 5, 57, 48], [0, 0, 100, 100]];
const alternatives = arranged.map(media => {
  const against = earlier(media);
  const frames = new Set();
  for (let seed = 0; seed < 25; seed++) {
    for (const [kind, job, opts] of [
      ['portfolio', 'Photographer', { media: 'photo', pool: 6 }],
      ['product', 'Folding bike', { media: 'model' }],
      ['software', 'Shift swaps', { invent: true }],
      ['site', 'Clock repairs', { series: seed + 1 }]
    ]) {
      const config = { ...opts, seed, type: true };
      const d = direct(kind, job, { ...config, against });
      frames.add(d.study);
      assert.deepEqual(d, { ...direct(kind, job, config), study: d.study });
      assert.deepEqual(d, direct(kind, job, { ...config, against: earlier(null, undefined, media) }));
      assert(Buffer.byteLength(printDirection(d)) < 900);
    }
  }
  assert.equal(frames.size, 3);
  return frames;
});
const framings = new Set(alternatives.flatMap(s => [...s]));
assert.equal(framings.size, 4);
for (const s of framings) assert.equal(alternatives.filter(group => group.has(s)).length, 3);
const relation = [/from its baseline/, /below it/, /down the center/, /inside opposite/];
for (const [i, group] of alternatives.entries()) {
  for (const [j, pattern] of relation.entries())
    assert.equal([...group].some(text => pattern.test(text)), i !== j);
}
const known = earlier(arranged[2]);
const mirror = earlier([4, 5, 57, 48], [60, 28, 30, 18]);
const sampleClock = against => direct('product', 'Desk clock', { against });
assert.deepEqual(sampleClock(known), sampleClock(mirror));
assert.throws(() => direct('dashboard', 'Shared schedule', { against: known }), /dashboard/);
for (const against of [null, {}, earlier(null), earlier(arranged[0], null), earlier([0, 0, 0, 1]),
  earlier([1, 2, 'false', 4]), earlier([1, 2, 1e9, 3]), { ...known, format: 'other' },
  { ...known, views: [{ ...known.views[1], width: 390 }] }])
  assert.throws(() => direct('product', 'Desk clock', { against }), /1440px/);

const previousDir = mkdtempSync(join(tmpdir(), 'taste-compare-'));
const previousFile = join(previousDir, 'old look.json');
try {
  const compare = () => run('product', 'Desk clock', '--against', previousFile, '--seed', '18', '--json');
  writeFileSync(previousFile, JSON.stringify({ ...known, text: 'private words, never print' }));
  const cli = compare();
  assert.equal(cli.status, 0, cli.stderr);
  assert.deepEqual(JSON.parse(cli.stdout), direct('product', 'Desk clock', { seed: 18, against: known }));
  for (const input of ['{"private words, never print"', '{"format":"other"}', ' '.repeat(2e6) + JSON.stringify(known)]) {
    writeFileSync(previousFile, input);
    const bad = compare();
    assert.equal(bad.status, 2);
    assert.doesNotMatch(bad.stdout + bad.stderr, /private words|old look/);
  }
  assert.equal(run('product', 'Clock', '--against', previousDir).status, 2);
} finally {
  unlinkSync(previousFile);
  rmdirSync(previousDir);
}

// A marketing page must still explain a real stall before asking a visitor to debug it.
// Try the vocabulary from a short independent build, including the control-heavy framing.
const tracer = 'Open source distributed tracing, slow web requests across services queues and databases, OpenTelemetry';
const intros = new Set();
for (let seed = 0; seed < 180; seed++) {
  const d = direct('software', tracer, { seed });
  assert.equal(d.id, 'time-cost');
  assert.match(d.idea, /diagnose/);
  assert.doesNotMatch(d.idea, /which change helps|simulate|write a .*headline/i);
  assert.match(d.test, /overlap/);
  assert.doesNotMatch(d.study, /extend the lines|type and rules|entire opening to the live workspace/i);
  intros.add(d.study);
}
assert.equal(intros.size, 10);
// Ten distinct angles for sibling product sites, even with color set by a supplied UI.
for (let series = 1; series <= 10; series++) {
  const opening = direct('software', tracer, { series }).study;
  const supplied = direct('software', tracer, { series, media: 'ui' }).study;
  assert(intros.has(opening) && opening.startsWith(supplied + ' '));
  assert(opening.length < 150 && supplied.length > 50);
  intros.delete(opening);
}
assert.equal(intros.size, 0);

// One rotation can use the live edit as typography. Keep the requested material in charge.
const edits = (brief, options) => Array.from({ length: 10 }, (_, n) =>
  direct('software', brief, { seed: 181, series: n + 1, ...options }).study);
const titleEdit = scene => scene.startsWith('Make the heading the demo.');
for (const job of ['Offset SRT captions', 'Try a filter on a sample', 'Try changes on the example', 'Shift subtitles',
  'Adjust subtitle timing', 'Untertitel verschieben', 'Namen im Text ersetzen']) {
  const openings = edits(job);
  assert.equal(new Set(openings).size, 10);
  assert.equal(openings.filter(titleEdit).length, 1);
  assert(!edits(job, { invent: true }).some(titleEdit));
  for (const media of ['film', 'photo', 'ui', 'data', 'work', 'model', 'type'])
    assert(!edits(job, { media }).some(titleEdit));
}
for (const job of ['Try for free', 'Climate change report', 'A text editor review', 'View sample data', 'Carbon offset calculator'])
  assert(!edits(job).some(titleEdit));

// The job and its evidence survive the switch from an open to a supplied example.
const archive = direct('software', 'AI search across documents');
assert.equal(archive.id, 'search');
assert.match(archive.test, /missing fact about a known item/);
assert.match(archive.test, /match the whole question/);
const webhook = 'inspect and retry one failed webhook delivery';
const event = direct('software', webhook, { type: true, invent: true });
assert.equal(event.id, 'trigger');
assert.match(event.prompt, /cover size/);
assert.match(event.idea, /attempts from outcomes/);
assert.match(event.prompt, /[Ll]abel the example/);
const fixed = direct('software', webhook, { media: 'ui' });
assert.equal(fixed.id, event.id);
assert(!fixed.prompt);
assert.match(fixed.material, /real interface/);
assert(!direct('software', 'Edit subtitle timing on a short film').prompt);
// Put evidence of the tool before the subject of an optional illustration.
// All twelve jobs need their own instruction, including the three fallbacks.
const evidence = new Map(), subjects = new Set();
for (const row of directions.software) {
  const brief = row.cues[0] || 'Untitled';
  for (let variant = 0; variant < 18; variant++) {
    const d = direct('software', brief, { seed: 81, variant, invent: true });
    const [job, subject] = d.prompt.split('try ');
    assert.match(job, /^Show .+ at cover size\. Label the example\. If free to invent a demo, $/);
    assert(!d.prompt.includes('undefined') && subject?.endsWith('.'));
    assert.equal(evidence.get(d.id) || job, job);
    evidence.set(d.id, job);
    subjects.add(subject);
  }
  assert(evidence.has(row.id), row.id);
}
assert.equal(new Set(evidence.values()).size, directions.software.length);
assert.equal(subjects.size, 18);
assert.match(evidence.get('search'), /matching words in their source/);
assert.match(evidence.get('trigger'), /change caused by one event/);
const productViews = Array.from({ length: 10 }, (_, variant) =>
  direct('product', 'running shoe', { variant, media: 'model' }).study);
assert.equal(new Set(productViews).size, 10);
assert(!productViews.some(s => s.includes('pass through a large')));

// A second fact changes the work itself. Merely renaming or rephrasing a recognized
// brief doesn't. No adjacent discipline is manufactured from a single ambiguous noun.
for (const [kind, a, b] of [
  ['product', 'machined single block', 'dimmable lamp'],
  ['software', 'trace latency', 'incident history'],
  ['portfolio', 'architects buildings', 'retrospective archive'],
  ['place', 'guesthouse accommodation', 'river trail'],
  ['site', 'consulting service', 'research study'],
  ['dashboard', 'calendar reservations', 'contacts']
]) {
  const idea = direct(kind, 'Lino ' + a + ' ' + b);
  assert(idea.link?.text && idea.link.id !== idea.id, 'join two facts ' + kind);
  assert.deepEqual(idea, direct(kind, b + ' ' + a + ' ' + b + ' Weide'));
  assert.notDeepEqual(idea, direct(kind, 'Lino ' + a));
  assert.notDeepEqual(idea, direct(kind, 'Lino ' + a + ' ' + b, { media: 'film' }));
  assert(printDirection(idea).includes(idea.link.text));
}
assert(!direct('place', 'hotel').link);
assert(!direct('product', 'lamp lamp lamp').link);
assert(!direct('software', 'command line').link);
assert(!direct('site', 'anything').link);

// Equal opportunity among equally plausible directions, even with no recognizable cues.
// Brands cannot silently manufacture capabilities. Ties must not resolve in file order.
let longest = 0;
const ids = new Set();
for (const [kind, rows] of Object.entries(directions)) {
  const generic = rows.filter(r => !r.cues.length);
  const local = new Map(), frames = new Map();
  for (let i = 0; i < 360; i++) {
    const d = direct(kind, 'Untitled ' + i);
    assert.deepEqual(d.cues, []);
    local.set(d.id, (local.get(d.id) || 0) + 1);
    frames.set(d.study, (frames.get(d.study) || 0) + 1);
  }
  assert.equal(local.size, generic.length);
  assert(Math.max(...local.values()) < 180, kind + ' relies on one fallback');
  assert(frames.size >= 8 && Math.max(...frames.values()) < 72, kind + ' relies on one composition');
  for (const row of rows) {
    assert(!ids.has(row.id), 'duplicate direction id ' + row.id);
    ids.add(row.id);
    const terms = [...row.cues, ...(row.makers || []), ...(row.actions || [])];
    assert.equal(new Set(terms).size, terms.length, row.id);
    for (const term of row.makers || []) assert.equal(direct(kind, term).id, row.id, term);
    assert.equal(Boolean(row.join), row.cues.length > 0, 'secondary use of ' + row.id);
    // Each entry must actually be reachable by its own supplied facts.
    const facts = [...row.cues, ...(row.actions || [])].join(', ') || 'Untitled';
    const named = c => (' ' + facts.replaceAll(',', '') + ' ').includes(' ' + c + ' ');
    const eligible = rows.filter(r => !r.cues.length || (r.cues.some(named) && (!r.actions || r.actions.some(named))));
    const taken = new Set();
    // Explicit configuration and allocation tasks keep their job across layouts.
    const distinct = ['preferences', 'allocation'].includes(row.id) ? 1 : eligible.length;
    for (let variant = 0; variant < distinct; variant++) {
      const d = direct(kind, facts, { variant, media: 'photo' });
      assert(!taken.has(d.id), 'repeated early ' + d.id);
      if (d.link) assert(d.link.id !== d.id && d.link.text && d.cues.length);
      taken.add(d.id);
      const note = printDirection(d);
      assert(note.includes(d.material) && note.includes(d.idea) && note.includes(d.test));
      const ideas = rows.flatMap(r => r.fold ? [r.idea, r.fold.idea] : [r.idea]);
      assert.equal(ideas.filter(idea => note.includes(idea)).length, 1, 'one idea at a time');
      longest = Math.max(longest, Buffer.byteLength(note));
    }
    assert(taken.has(row.id), 'unreachable ' + row.id);
  }
}
// A custom order can turn on a single measurement. Do not send buyers
// of stock goods, software or timed services into a cost calculator.
const curtain = 'Custom fabric priced by whole panels, enter a width, calculate and copy an enquiry';
const sizeFrames = new Map();
for (let seed = 0; seed < 180; seed++) {
  const d = direct('product', curtain, { seed });
  assert.equal(d.id, 'objection');
  assert.deepEqual(d.cues, ['width']);
  assert(!d.link && !d.material && !d.prompt);
  assert.match(d.idea, /live price only with known rates/);
  assert.match(d.test, /price boundary/);
  sizeFrames.set(d.study, (sizeFrames.get(d.study) || 0) + 1);
}
assert.equal(sizeFrames.size, 10);
assert(Math.max(...sizeFrames.values()) < 36);
for (const [kind, job] of [
  ['site', 'Fencing, fixed price per panel, visitor enters length to estimate the cost'],
  ['site', 'Eichenplatten nach Maß, Breite und Preis pro Meter'],
  ['product', 'Made to measure linen, quote and request samples'],
  ['product', 'Custom workshop, measure the full opening to get a quote'],
  ['product', 'Price calculator for tiles in square metres']
]) {
  const views = Array.from({ length: 10 }, (_, variant) => direct(kind, job, { variant, type: true }));
  assert(views.every(v => v.id === (kind === 'site' ? 'friction' : 'objection')));
  assert.deepEqual(new Set(views.map(v => v.study)), new Set(sizeFrames.keys()));
  for (const d of views) assert(Buffer.byteLength(printDirection(d)) < 900);
}
for (const [kind, job, options] of [
  ['site', curtain, { media: 'photo' }], ['product', curtain, { invent: true }], ['place', curtain],
  ['dashboard', curtain], ['software', curtain], ['portfolio', curtain],
  ['site', 'Measure success with a custom pricing calculator for email campaigns'],
  ['site', 'Software to estimate the length of a subscription and total price'],
  ['site', 'Weekly course, price per person and class length'],
  ['product', 'Compare dimensions and prices of two books'],
  ['product', 'Seasonal box of tiles, six per box, 20 cm wide'],
  ['site', 'A quote from the maker about the length of the work']
]) for (let variant = 0; variant < 10; variant++)
  assert(!sizeFrames.has(direct(kind, job, { ...options, variant }).study), job);

// A room hosting a public event can have a programme without a photo.
// Keep the activity across variants. Never infer a tour of an unseen room.
const eveningSession = 'Listening room, weekly public vinyl session, demo, student tickets, group plan';
const sessionFrames = new Map();
for (let seed = 0; seed < 180; seed++) {
  const d = direct('place', eveningSession, { seed });
  assert.equal(d.id, 'calendar');
  assert.deepEqual(d.cues, ['session']);
  assert(!d.link && !d.material && !d.prompt);
  sessionFrames.set(d.study, (sessionFrames.get(d.study) || 0) + 1);
}
assert.equal(sessionFrames.size, 10);
assert(Math.max(...sessionFrames.values()) < 36);
for (const [kind, job] of [
  ['place', 'Weekly public gathering for music at a listening room'],
  ['site', eveningSession], ['place', 'Public workshops about paper and local history'],
  ['place', 'Eine Lesung in der Bibliothek'], ['site', 'Choir concert in a community centre']
]) {
  const views = Array.from({ length: 10 }, (_, variant) => direct(kind, job, { variant }));
  assert(views.every(v => v.id === (kind === 'site' ? 'live-date' : 'calendar')));
  assert.deepEqual(new Set(views.map(v => v.study)), new Set(sessionFrames.keys()));
}
for (const [kind, job, media] of [
  ['place', eveningSession, 'photo'], ['site', eveningSession, 'film'], ['portfolio', eveningSession],
  ['site', 'Venue rental for public gatherings'], ['place', 'Meeting rooms for private gatherings'],
  ['place', 'Private room hire for music sessions'], ['place', 'Training sessions for a running club'],
  ['place', 'Guesthouse room rate includes concert tickets'], ['site', 'Magazine with concert reviews'],
  ['site', 'Interior studio showing a new listening room'], ['place', 'Public bicycle workshop and repairs']
]) {
  for (let variant = 0; variant < 10; variant++)
    assert(!sessionFrames.has(direct(kind, job, { media, variant }).study), job);
}

// A visitor comparing prints in a digital show needs the work, not pricing.
// Keep the original cue and exhaust the spatial variations before reuse.
const art = 'Digital art exhibition of eight woodblock prints, compare, search and study a detail';
const galleryFrames = new Map();
for (let seed = 0; seed < 180; seed++) {
  const d = direct('site', art, { media: 'work', seed, pool: 8 });
  assert.equal(d.id, 'scale');
  assert.deepEqual(d.cues, ['prints']);
  assert(!d.link && !d.prompt && d.lead >= 1 && d.lead <= 8);
  assert.match(d.material, /credits and proportions/);
  galleryFrames.set(d.study, (galleryFrames.get(d.study) || 0) + 1);
}
assert.equal(galleryFrames.size, 10);
assert(Math.max(...galleryFrames.values()) < 36);
// A virtual venue with an inspection task can arrive as a place. Keep
// calendar advice for actual visits and exhibitions of digital art in a room.
for (const [brief, media] of [
  ['Online art exhibition of eight woodblock prints from a museum collection. Study details and compare prints', 'work'],
  ['Virtual exhibition of photographs, zoom in on a detail', 'photo'],
  ['Online-Ausstellung, Bilder betrachten und vergleichen', 'work'],
  ['Virtuelle Kunstausstellung, Werke vergleichen', 'work']
]) {
  const views = Array.from({ length: 10 }, (_, variant) => direct('place', brief, { variant, seed: 1, media, pool: 8 }));
  assert.deepEqual(new Set(views.map(v => v.study)), new Set(galleryFrames.keys()));
  for (const v of views) {
    assert.equal(v.kind, 'place');
    assert.equal(v.id, 'scale');
    assert(v.lead >= 1 && v.lead <= 8 && !v.link && !v.prompt);
    assert.match(v.material, /credits and proportions/);
    assert.doesNotMatch(printDirection(v), /tickets?|event|gathering|guest/i);
  }
}
for (const [brief, media] of [
  [art, 'work'], ['Online exhibition of photographs, zoom in on a detail', 'photo'],
  ['Ausstellung mit Bildern und Fotos zum Vergleichen', 'work']
]) {
  const next = Array.from({ length: 10 }, (_, variant) => direct('site', brief, { variant, media, seed: 1 }));
  assert.deepEqual(new Set(next.map(d => d.study)), new Set(galleryFrames.keys()));
  assert(next.every(d => d.id === 'scale' && !d.link));
}
for (const [kind, brief, media] of [
  ['site', art], ['site', art, 'type'], ['place', art, 'photo'], ['portfolio', art, 'work'],
  ['place', 'Online exhibition of prints with talks and tickets, compare details', 'work'],
  ['place', 'Virtual exhibition of eight works, plan a visit, compare opening hours', 'photo'],
  ['place', 'Virtual exhibition of paintings, compare details and buy prints', 'work'],
  ['place', 'Compare online tickets for an exhibition of prints', 'photo'],
  ['place', 'Virtual exhibition of prints and sculpture, see the schedule', 'work'],
  ['site', 'Exhibition tickets, compare prices and photos', 'photo'],
  ['site', 'Art gallery shop, buy prints and compare options', 'work'],
  ['site', 'Conference with a gallery of photos, compare talks', 'photo'],
  ['site', 'Browse photos in the archive and compare two works', 'work']
]) {
  for (let variant = 0; variant < 10; variant++)
    assert(!galleryFrames.has(direct(kind, brief, { media, variant }).study), brief);
}
assert.equal(direct('site', 'Compare pricing plans for art gallery prints', { media: 'work' }).id, 'choice');

// A visitor can walk into a repair shop. Audio guides can be text samples.
const repair = 'Bicycle repair workshop, walk-in repairs';
const agency = 'Two translators writing museum wall texts and audio guides';
for (const name of [agency, repair]) {
  const d = direct(name === repair ? 'place' : 'site', name);
  assert(!d.link && !d.prompt);
  assert.doesNotMatch(printDirection(d), /route|listener|episode|player|requested sample/i);
}
assert.equal(direct('place', 'Walk in the park').id, 'route');
assert.equal(direct('site', 'Audio guides with recordings and a music podcast').id, 'audio');
const serviceFrames = new Map(), fiction = new Set(), topics = new Set();
for (let seed = 0; seed < 180; seed++) {
  const basic = direct('site', agency, { seed });
  serviceFrames.set(basic.study, (serviceFrames.get(basic.study) || 0) + 1);
  const study = direct('site', agency + ' with fictional material', { seed }).study;
  assert(study.startsWith(basic.study + ' For a requested sample with an open subject, try '));
  fiction.add(study);
  topics.add(study.slice(basic.study.length));
}
assert.equal(serviceFrames.size, 10);
assert(Math.max(...serviceFrames.values()) < 36);
assert.equal(topics.size, 12);
for (let variant = 0; variant < 10; variant++) {
  assert(serviceFrames.has(direct('place', repair, { variant: 0, seed: variant }).study));
  for (const media of ['photo', 'work', 'film']) {
    const d = direct('site', agency + ' with fictional material', { media, variant });
    assert(!serviceFrames.has(d.study) && !d.study.includes('requested sample'));
  }
}

// Identical product briefs are a useful stress test. Frame variation must survive a
// highly specific cue, without changing the product, its relationships or its proof.
for (const [kind, brief] of [
  ['product', 'machined reading lamp with a dimmer and three finishes'],
  ['software', 'trace time spent in a queue on a slow request'],
  ['dashboard', 'room calendar and reservations with a conflict'],
  ['portfolio', 'artist retrospective and photography archive'],
  ['place', 'farm guesthouse and overnight stay'],
  ['site', 'science museum research and exhibitions']
]) {
  const counts = new Map(), prompts = new Map();
  const invent = kind === 'product' || kind === 'software';
  const { study: first, prompt: source, ...fixed } = direct(kind, brief, { invent });
  for (let seed = 0; seed < 180; seed++) {
    const d = direct(kind, brief, { seed, invent });
    const { study, prompt, ...facts } = d;
    assert.deepEqual(direct(kind, brief, { seed }), { study, ...facts }, 'opting in changes only the invention');
    const note = printDirection(d);
    longest = Math.max(longest, Buffer.byteLength(note));
    if (kind === 'product' || kind === 'software') {
      assert(prompt && note.includes(prompt));
      assert.match(prompt, kind === 'product' ? /fictional design only/ : /free to invent a demo/);
      if (kind === 'software') assert.doesNotMatch(prompt, /headline|slogan/i);
      prompts.set(prompt, (prompts.get(prompt) || 0) + 1);
    } else assert(!prompt, 'no invented work in ' + kind);
    assert.deepEqual(facts, fixed);
    assert.deepEqual(d, direct(kind, brief, { seed, invent }));
    assert(printDirection(d).startsWith(study));
    counts.set(study, (counts.get(study) || 0) + 1);
  }
  assert.equal(counts.size, 10, 'all framing studies reachable for ' + kind);
  assert(Math.max(...counts.values()) < 36, 'over-represented framing for ' + kind);
  assert(first);
  if (source) {
    assert.equal(prompts.size, 18, 'all starter prompts reachable for ' + kind);
    assert(Math.max(...prompts.values()) < 24, 'over-represented starter for ' + kind);
    const variants = new Set(Array.from({ length: 18 }, (_, variant) => direct(kind, brief, { variant, invent }).prompt));
    assert.equal(variants.size, 18);
    for (const media of ['photo', 'film', 'work', 'model', 'ui', 'data', 'type']) {
      const shown = direct(kind, brief, { media });
      assert(!shown.prompt, 'never suggest an invented source alongside supplied material');
      for (const suggestion of prompts.keys()) assert(!printDirection(shown).includes(suggestion));
    }
  }
}
// A factual dataset changes the requested way of seeing the evidence. A live incident,
// a scheduling conflict and an unknown dataset keep their own working surfaces.
const reportFrames = new Map();
for (let seed = 0; seed < 180; seed++) {
  const d = direct('dashboard', 'audience traffic readership and analytics', { seed, media: 'data' });
  assert.equal(d.id, 'investigate');
  assert(!d.prompt);
  assert.match(d.idea, /volume or mix/);
  assert.match(d.material, /finding/);
  assert.match(d.material, /scale/);
  assert.match(d.test, /denominator/);
  reportFrames.set(d.study, (reportFrames.get(d.study) || 0) + 1);
  longest = Math.max(longest, Buffer.byteLength(printDirection(d)));
}
assert.equal(reportFrames.size, 10);
const steps = [...reportFrames.keys()].filter(frame => frame.includes('step from'));
assert.equal(steps.length, 1);
assert.match(steps[0], /additive counts.*both periods/);
const desk = (job, seed) => direct('dashboard', job, { media: 'data', seed });
const byDate = desk('Magazine editor comparing traffic', 876129715);
assert.match(byDate.study, /when.*dates/);
assert.match(byDate.material, /brand colors first/);
assert.match(byDate.test, /denominator/);
assert.match(desk('Compare readership completion rates by traffic sources', 418615834).idea, /volume or mix/);
const trace = [...reportFrames.keys()].find(frame => frame.includes('subset'));
assert.match(trace, /one continuous count scale/);
assert.match(trace, /percentages separately/);
assert(Math.max(...reportFrames.values()) < 36);
for (const brief of ['live incidents and logs', 'schedule bookings', 'desk', 'campaign approvals']) {
  for (let seed = 0; seed < 30; seed++) {
    const d = direct('dashboard', brief, { seed, media: 'data' });
    assert(!reportFrames.has(d.study), 'unrelated workflow received a reporting layout');
  }
}
assert(!reportFrames.has(direct('dashboard', 'audience traffic analytics').study));
// The dimensions belong to a specific photo and output. A supplied photo
// alone is also common in queues, permissions and asset libraries.
const edit = 'Picture desk, choose and crop a lead image for a website and a phone';
const cropFrames = new Map();
for (let seed = 0; seed < 180; seed++) {
  const d = direct('dashboard', edit, { media: 'photo', seed });
  assert.equal(d.id, 'detail');
  assert.deepEqual(d.cues, ['crop']);
  assert.match(d.idea, /per image and format/);
  assert.match(d.test, /original pixels/);
  assert.match(d.material, /credits.*keyboard/);
  assert(!d.prompt && !d.link);
  cropFrames.set(d.study, (cropFrames.get(d.study) || 0) + 1);
  longest = Math.max(longest, Buffer.byteLength(printDirection(d)));
}
assert.equal(cropFrames.size, 10);
assert(Math.max(...cropFrames.values()) < 36);
for (const job of [
  'Choose a lead photo and frame it for web and phone',
  'Set a focal point in each photograph', 'Choose image crops for two sizes',
  'Reframe artwork for the cover', 'Edit the aspect ratio of an image', 'Bilder für zwei Formate zuschneiden',
  'Bildredaktion, die Bildausschnitte der Titelseite ändern'
]) {
  const variants = Array.from({ length: 10 }, (_, variant) => direct('dashboard', job, { media: 'work', variant }));
  assert.deepEqual(new Set(variants.map(v => v.study)), new Set(cropFrames.keys()));
}
for (const [kind, job, media] of [
  ['dashboard', edit, 'data'], ['dashboard', edit, 'ui'], ['dashboard', edit],
  ['dashboard', 'Crop the image for a project settings page', 'photo'],
  ['dashboard', 'Review two crop versions of an artwork', 'work'],
  ['dashboard', 'Library of photos and credits', 'photo'],
  ['dashboard', 'List photos by aspect ratio', 'photo'], ['dashboard', 'Show image aspect ratios', 'work'],
  ['dashboard', 'New photos of crops on a farm', 'photo'],
  ['dashboard', 'Estimate crop yield from photos', 'photo'],
  ['dashboard', 'Choose a frame for the picture on the wall', 'photo'],
  ['site', edit, 'photo'], ['software', edit, 'photo'], ['portfolio', edit, 'work']
]) {
  assert(!cropFrames.has(direct(kind, job, { media }).study), job);
}

// Activate comparisons only with visual material and evidence of multiple versions.
const proofFrames = new Map();
for (let seed = 0; seed < 180; seed++) {
  const d = direct('dashboard', 'review artwork revisions and compare versions', { seed, media: 'work' });
  assert.equal(d.id, 'review');
  assert.match(d.test, /right version/);
  assert(!d.prompt && !reportFrames.has(d.study));
  proofFrames.set(d.study, (proofFrames.get(d.study) || 0) + 1);
  longest = Math.max(longest, Buffer.byteLength(printDirection(d)));
}
assert.equal(proofFrames.size, 10);
assert(Math.max(...proofFrames.values()) < 36);
assert.equal(new Set(Array.from({ length: 10 }, (_, variant) =>
  direct('dashboard', 'review artwork revisions and compare versions', { variant, media: 'work' }).study)).size, 10);
for (const media of ['work', 'photo', 'ui']) {
  assert(proofFrames.has(direct('dashboard', 'Korrektur mehrerer Versionen', { media }).study));
  assert(!proofFrames.has(direct('dashboard', 'review a single proof', { media }).study));
  assert(!proofFrames.has(direct('software', 'feedback on revisions', { media }).study));
}
for (const media of [undefined, 'data', 'type', 'film', 'model'])
  assert(!proofFrames.has(direct('dashboard', 'audit versions and approve', { media }).study));

// The subject of a setting does not imply a second task. Let a variant
// explore an arrangement inside that screen, including after a brand rename.
const settingFrames = new Map();
const prefs = 'notification settings for each project in the review inbox, defaults and exceptions';
for (let seed = 0; seed < 180; seed++) {
  const d = direct('dashboard', prefs, { media: 'ui', seed });
  assert.equal(d.id, 'preferences');
  assert.match(d.idea, /where it came from/);
  assert.match(d.test, /change one twice/);
  assert(!d.link && !d.prompt && !proofFrames.has(d.study) && !reportFrames.has(d.study));
  settingFrames.set(d.study, (settingFrames.get(d.study) || 0) + 1);
  longest = Math.max(longest, Buffer.byteLength(printDirection(d)));
}
assert.equal(settingFrames.size, 10);
assert(Math.max(...settingFrames.values()) < 36);
assert.deepEqual(new Set(Array.from({ length: 10 }, (_, variant) =>
  direct('dashboard', 'Weide ' + prefs, { media: 'ui', variant }).study)), new Set(settingFrames.keys()));
for (const name of ['account settings', 'customer settings page', 'settings for a calendar', 'workspace preferences']) {
  const d = direct('dashboard', name);
  assert.equal(d.id, 'preferences');
  assert(!d.link && !settingFrames.has(d.study));
}
for (const name of ['inbox for notifications', 'live monitoring and alerts', 'support queue with link to settings',
  'review artwork revisions and compare versions', 'crm contacts and customers']) {
  const d = direct('dashboard', name);
  assert(d.id !== 'preferences' && !settingFrames.has(d.study));
}
assert(!settingFrames.has(direct('software', prefs).study));

// In a shared supply the operator needs the effect on other claims. Fit and
// approval stay separate from the quantity. Avoid this advice for a stock audit.
const allocationFrames = new Map();
const press = 'jobs in a queue share paper stock, priority, proof approval, fit sheets to presses';
for (let seed = 0; seed < 180; seed++) {
  const d = direct('dashboard', press, { media: 'data', seed });
  assert.equal(d.id, 'allocation');
  assert.match(d.idea, /approval and fit/);
  assert.match(d.test, /one unit short/);
  assert(!d.link && !d.prompt && !proofFrames.has(d.study) && !settingFrames.has(d.study));
  assert.deepEqual(d, direct('dashboard', 'proof approval, priority, stock for jobs in the queue, queue repeated', { media: 'data', seed }));
  allocationFrames.set(d.study, (allocationFrames.get(d.study) || 0) + 1);
  longest = Math.max(longest, Buffer.byteLength(printDirection(d)));
}
assert.equal(allocationFrames.size, 10);
assert([...allocationFrames.keys()].some(frame => /remaining stock.*row.*Preview/.test(frame)));
assert(Math.max(...allocationFrames.values()) < 36);
assert.deepEqual(new Set(Array.from({ length: 10 }, (_, variant) =>
  direct('dashboard', press, { media: 'data', variant }).study)), new Set(allocationFrames.keys()));
for (const name of ['Review queue for stock images and versions', 'Compare inventory against orders',
  'Monitor stock prices with a priority feed', 'Stock audit with approvals and low stock alerts',
  'Set the reorder point for inventory', 'Waitlist for reservations', 'Support queue for a warehouse']) {
  for (let variant = 0; variant < 10; variant++) {
    const d = direct('dashboard', name, { variant });
    assert(d.id !== 'allocation' && !allocationFrames.has(d.study), name);
  }
}
assert.equal(direct('dashboard', 'compare versions of stock photos in a review queue', { media: 'work' }).id, 'review');
assert.equal(direct('dashboard', 'Notification settings for a stock allocation queue').id, 'preferences');
assert(!allocationFrames.has(direct('software', press).study));

// A trial studio booking overlapped in two different ways. A clear time
// in one room can still leave a person booked elsewhere.
const timetable = 'Tagesplan für das Tonstudio. Termine verschieben und Konflikte bei Raum und Musiker erkennen.';
const slotFrames = new Set();
for (let series = 1; series <= 10; series++) {
  const d = direct('dashboard', timetable, { media: 'data', seed: 117440, series });
  assert.equal(d.id, 'resource');
  assert.match(d.idea, /every affected schedule/);
  assert.match(d.test, /adjacent slots/);
  assert(!d.link && !allocationFrames.has(d.study) && !settingFrames.has(d.study));
  slotFrames.add(d.study);
}
assert.equal(slotFrames.size, 10);
for (const name of ['Terminplan', 'Schichtplan', 'Raumbelegung', 'Termin umbuchen', 'Reschedule a session', 'Rescheduling'])
  assert(slotFrames.has(direct('dashboard', name).study), name);
for (const name of ['Spot shifts in reader engagement', 'Einstellungen für Kalender', 'Plan for an invoice', 'Unscheduled alerts'])
  assert(!slotFrames.has(direct('dashboard', name).study), name);
assert(!slotFrames.has(direct('software', timetable).study));

// Transferring work between people can change every affected schedule.
for (const brief of [
  'Reassign delivery jobs to drivers on today’s shift, filter by route, undo',
  'Courier dispatch, unassigned orders, see rider loads',
  'Assign visits to technicians, compare workloads',
  'Aufträge den Fahrern zuweisen, Schicht mit offenen Lieferungen',
  'Touren zwischen zwei Kurieren umverteilen, Fahrer und Liefertermine',
  'Rebalance staff workloads'
]) for (const variant of [0,1,3]) {
  const d=direct('dashboard',brief,{variant});
  assert.equal(d.id,'resource',brief);
  assert(d.workload && /workloads/.test(d.idea) && /Undo/.test(d.test));
  assert(!slotFrames.has(d.study));
}
for (const brief of [
  'Map of delivery routes and drivers',
  'Calendar, appointments, shifts, assignments and bookings',
  'Schichten und Termine im Kalender umbuchen',
  'Orders, assign priority to stock',
  'Invoices by rider. No need to reassign jobs.',
  'Track delivery routes, without reassigning stops to drivers',
  'Task tracking for an editorial calendar'
]) assert(!direct('dashboard',brief).workload,brief);
assert.equal(direct('dashboard','Assign jobs to staff by stock allocation').id,'allocation');
assert.equal(direct('dashboard','Notification preferences for workers who assign jobs').id,'preferences');
assert(!direct('software','Assign jobs to staff').workload);

// Color can vary with the point of view. Keep interface and data surfaces neutral,
// and leave product treatments to the physical material. Compare sets because a
// different media input deliberately changes the order of the same scenes.
for (const kind of Object.keys(directions)) {
  const studies = (media) => Array.from({ length: 10 }, (_, variant) => {
    const d = direct(kind, 'Untitled', { media, variant, seed: 35 });
    const note = printDirection(d);
    longest = Math.max(longest, Buffer.byteLength(note));
    assert(note.startsWith(d.study + '\n'));
    return d.study;
  });
  const plain = studies('ui');
  assert.equal(new Set(plain).size, 10);
  assert.deepEqual(new Set(studies('data')), new Set(plain));
  const noTreatment = kind === 'product' || kind === 'dashboard';
  const treated = studies('work');
  assert.equal(new Set(treated).size, 10);
  for (const media of [undefined, 'type', 'model', 'film'])
    assert.deepEqual(new Set(studies(media)), new Set(treated));
  if (kind === 'dashboard' || kind === 'software')
    assert.deepEqual(new Set(studies('photo')), new Set(treated));
  if (noTreatment) assert.deepEqual(new Set(treated), new Set(plain));
  else {
    const paints = plain.map(scene => {
      const match = treated.filter(row => row.startsWith(scene + ' '));
      assert.equal(match.length, 1, 'one paired treatment for ' + scene);
      return match[0].slice(scene.length + 1);
    });
    assert.equal(new Set(paints).size, 10);
  }
}

// The same physical subject with a photograph and with a model should
// offer different ways in. Keep the product, its evidence and rights intact.
const photos = new Set();
for (const [kind, job] of [
  ['portfolio', 'still life photographer selling prints'],
  ['product', 'sourdough bread bakery weekend pickup'],
  ['place', 'harbour warehouse photo exhibition and workshop'],
  ['site', 'a research lab']
]) {
  const counts = new Map();
  const { study: first, ...facts } = direct(kind, job, { media: 'photo' });
  assert(first && !facts.prompt);
  for (let seed = 0; seed < 180; seed++) {
    const d = direct(kind, job, { media: 'photo', seed });
    const { study, ...rest } = d;
    assert.deepEqual(rest, facts);
    assert.equal(printDirection(d).split('\n')[0], study);
    assert.match(d.material, /once.*phone.*credit.*previews.*srcset/);
    assert.match(d.material, /look\.mjs --assets.*--cover/);
    assert.doesNotMatch(study, /two shots|align shots/i, 'the study should work with one photo');
    counts.set(study, (counts.get(study) || 0) + 1);
    photos.add(study);
  }
  assert.equal(counts.size, 10);
  assert(Math.max(...counts.values()) < 36);
  const variants = new Set(Array.from({ length: 10 }, (_, variant) =>
    direct(kind, job, { variant, media: 'photo' }).study));
  assert.deepEqual(variants, new Set(counts.keys()));
  for (const media of [undefined, 'film', 'model', 'work', 'data', 'ui', 'type'])
    for (let variant = 0; variant < 10; variant++)
      assert(!counts.has(direct(kind, job, { media, variant }).study));
}
assert.equal(photos.size, 10);
assert.match(direct('product', 'florist bouquet size', { media: 'photo', seed: 2607271056 }).study, /strip of the photo/);
assert.match(direct('place', 'alpine photo exhibition and workshops', { media: 'photo', seed: 895597043 }).study, /largest in the middle/);
assert.match(direct('portfolio', 'still life photographer selling prints', { media: 'photo', seed: 6 }).study, /largest in the middle/);
assert.match(direct('product', 'sourdough bread bakery weekend pickup', { media: 'photo', seed: 27 }).study, /uncropped/);
for (const kind of ['software', 'dashboard'])
  for (let variant = 0; variant < 10; variant++)
    assert(!photos.has(direct(kind, 'photo review', { media: 'photo', variant }).study));

// A graphic study is an explicit request. Preserve the brief and the
// existing architecture studies. Never suggest new work alongside assets.
const studiesOnly = 'Print studio proposing books for a museum and signs for a ferry pier';
const experiments = new Map();
const graphicIntro = 'Only for a requested graphic study. Label each proposal. Skip the first symbol the title suggests. Turn a visitor’s action into the graphic. ';
const introGroup = graphicIntro + 'In brief order. ';
for (let seed = 0; seed < 360; seed++) {
  const ordinary = direct('portfolio', studiesOnly, { type: true, seed, pool: 3 });
  const { prompt, ...same } = direct('portfolio', studiesOnly, { type: true, seed, pool: 3, invent: true });
  assert.deepEqual(same, ordinary);
  assert(!ordinary.prompt);
  const single = variant => direct('portfolio', studiesOnly, { seed, variant, invent: true }).prompt;
  const methods = [0, 1, 2].map(variant => single(variant).slice(graphicIntro.length));
  assert.equal(new Set(methods).size, 3);
  assert.equal(prompt, introGroup + methods.map((m, i) => (i + 1) + '. ' + m).join(' '));
  assert.equal(printDirection({ ...same, prompt }).split('\n').filter(line => line === prompt).length, 1);
  const one = single(0);
  assert(one.startsWith(graphicIntro));
  experiments.set(one, (experiments.get(one) || 0) + 1);
}
assert.equal(experiments.size, 12);
assert(Math.max(...experiments.values()) < 50);
const variations = Array.from({ length: 12 }, (_, variant) =>
  direct('portfolio', 'a graphic poster', { invent: true, seed: 11, variant }).prompt);
assert.deepEqual(new Set(variations), new Set(experiments.keys()));
const graphicsOptions = { invent: true, seed: 19 };
for (const pool of [2, 3, 5, 100]) {
  for (const variant of [...Array.from({ length: pool }, (_, i) => i), Number.MAX_SAFE_INTEGER]) {
    const { lead, prompt } = direct('portfolio', studiesOnly, { ...graphicsOptions, pool, variant });
    const indexes = Array.from(prompt.matchAll(/ (\d+)\. /g), m => +m[1]);
    assert(indexes.includes(lead));
    assert.equal(new Set(indexes).size, Math.min(3, pool));
    assert(indexes.every((n, i) => n > (indexes[i - 1] || 0) && n <= pool));
    const methods = prompt.slice(introGroup.length).split(/\d+\. /g).slice(1).map(s => s.trim());
    assert.equal(new Set(methods).size, indexes.length);
    assert(methods.every(m => experiments.has(graphicIntro + m)));
  }
}
for (const media of ['work', 'photo', 'model', 'film', 'type', 'ui', 'data']) {
  assert.throws(() => direct('portfolio', studiesOnly, { media, invent: true }), /--media/);
  const original = printDirection(direct('portfolio', studiesOnly, { media }));
  assert(!original.includes('graphic study'));
}
assert.deepEqual(direct('portfolio', studio, { seed: 13, invent: true }), feld);
const graphics = run('portfolio', studiesOnly, '--invent', '--json', '--seed', '18');
assert.equal(graphics.status, 0, graphics.stderr);
assert(experiments.has(JSON.parse(graphics.stdout).prompt));
const trio = run('portfolio', studiesOnly, '--invent', '--pool', '3', '--json', '--seed', '19');
assert.equal(trio.status, 0, trio.stderr);
assert.deepEqual(JSON.parse(trio.stdout), direct('portfolio', studiesOnly, { ...graphicsOptions, pool: 3 }));
assert.equal(run('portfolio', studiesOnly, '--invent', '--media', 'work').status, 2);

// A still tied to the visitor’s action is more useful than generic playback
// advice. A different medium keeps the composition and loses this treatment.
const evening = 'Planetarium night';
const poster = direct('place', evening, { seed: 1702228665, media: 'film' });
assert.match(poster.study, /light in the strongest/);
assert.match(poster.material, /edge in the film/);
for (const kind of ['place', 'site']) {
  const filmByStudy = new Map();
  for (let variant = 0; variant < 10; variant++) {
    const d = direct(kind, 'Untitled', { media: 'film', variant });
    assert.match(d.material, /still|paused|poster/i);
    assert.equal(printDirection(d).split('\n').filter(line => line === d.material).length, 1);
    filmByStudy.set(d.study, d.material);
  }
  assert.equal(filmByStudy.size, 10);
  assert.equal(new Set(filmByStudy.values()).size, 8);
  for (let seed = 0; seed < 90; seed++) {
    const d = direct(kind, evening, { media: 'film', seed });
    assert.equal(d.material, filmByStudy.get(d.study));
    const other = direct(kind, evening, { media: 'photo', seed });
    assert(![...filmByStudy.values()].includes(other.material));
    assert(!direct(kind, evening, { seed }).material);
  }
}

// In a genuine tie, choose one lead from the supplied order. Never let a
// picture change the job, and never require item numbers on the finished page.
const gallery = 'Show a lettering portfolio and let someone ask about a commission';
for (const pool of [2, 3, 5, 11, 100]) {
  const tried = new Set();
  for (let variant = 0; variant < pool; variant++) {
    const options = { seed: 39, media: 'work', type: true, variant };
    const { lead, ...rest } = direct('portfolio', gallery, { ...options, pool });
    assert(Number.isInteger(lead) && lead >= 1 && lead <= pool);
    assert.deepEqual(rest, direct('portfolio', gallery, options));
    assert.equal(direct('portfolio', gallery, { ...options, pool, variant: variant + pool }).lead, lead);
    tried.add(lead);
  }
  assert.equal(tried.size, pool);
}
const extreme = Number.MAX_SAFE_INTEGER;
const select = (seed, variant = 0) => direct('place', 'Venue with several rooms', { pool: 3, seed, variant, media: 'photo' });
assert.deepEqual(select(18), select(18));
assert.equal(select(15, extreme).lead, select(15, extreme % 3).lead);
const counts = [0, 0, 0];
for (let seed = 0; seed < 600; seed++) counts[select(seed).lead - 1]++;
assert(counts.every(n => n > 145 && n < 255), counts.join(', '));
const opened = run('place', 'Venue with several rooms', '--media', 'photo', '--pool', '3', '--seed', '18');
assert.equal(opened.status, 0, opened.stderr);
assert.equal(opened.stdout.trim(), printDirection(select(18)));
assert.equal(opened.stdout.split(/Lead with choice [1-3]\./).length, 2);
assert.throws(() => direct('dashboard', 'Short stock', { pool: 3 }), /pool/);
for (const pool of [0, 1, -3, 101, NaN, 2.5, '4', null, true]) {
  assert.throws(() => direct('product', 'Handbound planner', { pool }), /pool/);
}
for (const n of ['1', '101', '1e1', '3.2', '0x3', '-2']) {
  const bad = run('portfolio', gallery, '--pool', n);
  assert.equal(bad.status, 2);
  assert.equal(bad.stdout, '');
}

// Check a conservative upper bound too. Use the three longest cue labels on
// each idea, then allow any second fact, medium, frame and invention prompt.
const bySize = (a, b) => Buffer.byteLength(b) - Buffer.byteLength(a);
let bound = 0;
for (const [kind, rows] of Object.entries(directions)) {
  const studies = kind === 'dashboard' ? [...reportFrames.keys(), ...proofFrames.keys(), ...settingFrames.keys(), ...allocationFrames.keys(), ...cropFrames.keys()] : [];
  if (['site','place'].includes(kind)) studies.push(...serviceFrames.keys(), ...fiction, ...sessionFrames.keys());
  if (['site','product'].includes(kind)) studies.push(...sizeFrames.keys());
  const details = [];
  if (kind === 'software') {
    studies.push(...edits('Adjust subtitle timing'));
    details.push([...evidence.values()].sort(bySize)[0] + [...subjects].sort(bySize)[0]);
  }
  if (kind === 'portfolio') details.push(introGroup + variations.map(s => s.slice(graphicIntro.length))
    .sort(bySize).slice(0, 3).map((s, i) => (98 + i) + '. ' + s).join(' '));
  if (kind === 'dashboard') details.push(direct(kind, edit, { media: 'photo' }).material);
  if (kind === 'site') {
    studies.push(...galleryFrames.keys());
    details.push(direct('site', art, { media: 'work' }).material);
  }
  for (const media of [undefined, 'photo', 'film', 'work', 'model', 'ui', 'data', 'type']) {
    for (let variant = 0; variant < 18; variant++) {
      const invent = !media && ['product', 'software', 'portfolio'].includes(kind);
      const d = direct(kind, 'Untitled', { media, variant, invent });
      studies.push(d.study);
      details.push(d.prompt || d.material || '');
    }
  }
  const study = studies.sort(bySize)[0];
  const material = details.sort(bySize)[0];
  const link = { text: rows.map(r => r.join || '').sort(bySize)[0] };
  for (const row of rows) {
    const cues = [...row.cues, ...(row.makers || []), ...(row.actions || [])].sort(bySize).slice(0, 3);
    for (const example of [null, ...(row.studies || [])]) {
      const note = printDirection({ ...row, cues, study, link, material, ...example, lead: kind === 'dashboard' ? undefined : 100 });
      bound = Math.max(bound, Buffer.byteLength(note));
    }
  }
}
assert(longest <= bound);
assert(bound < 900, 'direction could reach ' + bound + ' bytes');
assert.equal(direct('dashboard', 'weatherproof shelter').cues.length, 0, 'match whole words');
// No artwork is different from permission to invent a new object or use case.
for (const [kind, job] of [
  ['product', 'Folding city bike with a curved frame'], ['product', 'small batch coffee in four flavors'],
  ['software', 'Vector icon editor with editable stroke width'], ['software', 'Family calendar for music lessons']
]) {
  const d = direct(kind, job);
  assert(!d.prompt);
  assert(!printDirection(d).includes('fictional design only'));
}
assert(!direct('product', 'print magazine').link, 'an issue is not a printing machine');
assert.throws(() => direct('site', 'archive', { invent: true }));
assert.throws(() => direct('product', 'housing', { media: 'model', invent: true }));
const extra = run('product', 'work lamp', '--invent', '--json', '--seed', '3');
assert.equal(extra.status, 0, extra.stderr);
assert(JSON.parse(extra.stdout).prompt.includes('fictional design only'));
const cmd = run('dashboard', 'support tickets confidential-customer-name', '--json', '--variant', '0');
assert.equal(cmd.status, 0, cmd.stderr);
assert(!cmd.stdout.includes('confidential-customer-name'));
assert.equal(JSON.parse(cmd.stdout).id, 'triage');
assert.deepEqual(JSON.parse(run('site', 'summer conference', '--seed', '17', '--json').stdout),
  direct('site', 'summer conference', { seed: 17 }));
for (const args of [['site', 'a', '--seed', '0x1'], ['site', 'a', '--seed', '4294967296'], ['constructor', 'test'], ['site', '??'], ['product', 'lamp', '--variant', '-1'],
  ['product', 'cover', '--media', 'photo', '--invent'], ['site', 'store', '--invent'],
  ['software', 'archive', '--media', '__proto__'], ['site', 'x', '--extra']]) {
  const result = run(...args);
  assert.equal(result.status, 2, args.join(' '));
  assert.equal(result.stdout, '');
}
// Type guidance must leave the experiment intact and yield to supplied type.
const families = new Set();
for (const [kind, size] of [['site', 4], ['portfolio', 4], ['dashboard', 3]]) {
  const byVariant = new Set();
  for (let variant = 0; variant < size; variant++) {
    const row = direct(kind, 'a print workshop', { type: true, variant });
    const { type, ...base } = row;
    assert.deepEqual(base, direct(kind, 'a print workshop', { variant }));
    byVariant.add(type.family);
    families.add(type.folder);
    const line = printDirection(row).split('\n').filter(l => l.includes('assets/fonts/'));
    assert.equal(line.length, 1);
    assert(line[0].includes(type.family));
    assert(bound + Buffer.byteLength(line[0]) + 1 <= 1024);
  }
  assert.equal(byVariant.size, size);
}
assert.equal(families.size, 4);
// Every family can cover a range of voices while dense screens keep their starting weights.
const weights = new Map([
  ['Figtree', [400, 560, 815]], ['Instrument Sans', [400, 520, 700]],
  ['Public Sans', [350, 630, 760]], ['Familjen Grotesk', [410, 500, 680]]
]);
const seenWeights = new Map();
for (const [kind, media] of [['place'], ['dashboard'], ['portfolio', 'data'], ['software', 'ui']]) {
  const dense = kind !== 'place';
  for (let seed = 0; seed < 240; seed++) {
    const brief = 'A screen print workshop';
    const { type, ...trial } = direct(kind, brief, { seed, media, type: true });
    assert.deepEqual(trial, direct(kind, brief, { seed, media }));
    const target = weights.get(type.family);
    const [, title, menu] = type.note.match(/^Title weight (\d+), menu (\d+)\./);
    assert(+menu >= 400 && +menu <= 500);
    if (dense) assert.match(type.note, /Use native spacing\.$/);
    else {
      const match = type.note.match(/Try -(0\.0\d+)em on large type\.$/);
      assert(match && Number(match[1]) >= .01 && Number(match[1]) <= .03);
    }
    if (dense) {
      assert.notEqual(type.family, 'Familjen Grotesk');
      assert.equal(+title, target[1]);
    } else {
      assert(target.includes(+title));
      const key = type.family + title;
      seenWeights.set(key, (seenWeights.get(key) || 0) + 1);
    }
  }
}
assert.equal(seenWeights.size, 12);
assert([...seenWeights.values()].every(count => count >= 6 && count <= 38));

assert(!direct('portfolio', 'a designer', { type: true, media: 'type' }).type);
assert.throws(() => direct('site', 'a venue', { type: 'unknown' }));
const face = JSON.parse(run('product', 'a bowl', '--type', '--seed', '18', '--json').stdout);
assert.deepEqual(face, direct('product', 'a bowl', { seed: 18, type: true }));
// Ten related projects can have different facts and still land on the
// same view. An explicit series rotates only compatible visual decisions.
const slate = [
  ['product','bakery bread'], ['portfolio','camera still life'], ['place','guesthouse'],
  ['site','studio for lessons'], ['product','chair rental'], ['portfolio','architect'],
  ['place','cafe'], ['site','community'], ['product','object finish'], ['site','research']
];
for (const seed of [0, 3, 92, 88131, 0xffffffff]) {
  const layouts = new Set(), faces = new Set(), leads = new Set();
  for (const [i, [kind, brief]] of slate.entries()) {
    const opts = { seed, media: 'photo', type: true, pool: 6 };
    const d = direct(kind, brief, { ...opts, series: i + 1 }), regular = direct(kind, brief, opts);
    for (const key of ['id','cues','idea','test','link']) assert.deepEqual(d[key], regular[key]);
    layouts.add(d.study);
    if (i < 4) faces.add(d.type.family);
    if (i < 6) leads.add(d.lead);
    assert.deepEqual(d, direct(kind, brief, { ...opts, series: i + 1 }));
    assert.equal(d.study, direct(kind, brief, { ...opts, series: i + 11 }).study);
  }
  assert.equal(layouts.size, 10);
  assert.equal(faces.size, 4);
  assert.equal(leads.size, 6);
  const rotation = [], styles = new Set();
  for (let series = 1; series <= 12; series++) {
    for (const kind of ['site', 'dashboard']) {
      const { family, note } = direct(kind, 'books', { seed, series, type: true }).type;
      const weight = +note.match(/^Title weight (\d+)/)[1];
      if (kind === 'dashboard') assert.equal(weight, weights.get(family)[1]);
      else {
        const rank = weights.get(family).indexOf(weight);
        assert(rank >= 0);
        styles.add(family + weight);
        rotation.push(rank);
        if (series >= 3) assert.equal(new Set(rotation.slice(-3)).size, 3);
      }
    }
  }
  assert.equal(styles.size, 12);
  const shapes = Array.from({length: 10}, (_, i) =>
    direct('product', 'reading lamp', { invent: true, series: i + 1, seed }));
  assert.equal(new Set(shapes.map(d => d.prompt)).size, 10);
  assert.equal(new Set(shapes.map(d => d.study)).size, 10);
}
for (const series of [0, -1, 1.5, '2', null, NaN, true, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
  assert.throws(() => direct('site', 'archive', { series }), /series/);
}
assert.throws(() => direct('site', 'archive', { series: 2, variant: Number.MAX_SAFE_INTEGER }), /series/);
for (const n of ['0', '2.1', '1e2', 'NaN']) assert.equal(run('site','archive','--series',n).status, 2);
const second = run('site','archive','--series','2','--seed','93','--json');
assert.equal(second.status, 0, second.stderr);
assert.deepEqual(JSON.parse(second.stdout), direct('site','archive',{ series: 2, seed: 93 }));
// The style picker can need many trials when the preferred subjects overlap.
for (const [kind, facts, input] of [
  ['product', 'a reading lamp', {type:true,invent:true,series:3,pool:9}],
  ['portfolio', 'a series of photographs', {type:true,media:'photo',pool:5}],
  ['site', 'archive of a writer', {type:true,media:'type'}],
  ['dashboard', 'compare revised crop', {variant:2,type:true,media:'work'}],
  ['place', 'workshop', {}]
]) {
  const match=prepare(kind,facts,input);
  for (const seed of [0,1,25,191919,4294967295]) {
    const directResult=direct(kind,facts,{...input,seed});
    assert.deepEqual(match.draw(seed),directResult);
    const trial=match.trial(seed);
    assert.deepEqual(Object.keys(trial),['lead','type']);
    assert.equal(trial.lead,directResult.lead);
    assert.deepEqual(trial.type || undefined,directResult.type);
  }
  assert.throws(()=>match.draw(-1));
  assert.throws(()=>match.trial('1'));
}
assert.equal(run('--help').status, 0);
console.log('ok - ' + (briefs.length + portfolios.length) + ' jobs, ' + ids.size + ' reachable experiments, seventeen distributions, 48 sample prompts, ' + longest + ' bytes sampled, ' + bound + ' byte upper bound');

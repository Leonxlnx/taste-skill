#!/usr/bin/env node
// photos-maker: a living maker's live search leaves museum catalogue pieces out and ranks pieces in use first; a brief
// that is a museum or antiques keeps them (fix-38 item 4; r18 Halde: museum tea bowls on grey seamless). Offline: the
// helpers photos.mjs search uses, and the search words it sends.
//   node tests/photos-maker.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const m = await import(pathToFileURL(path.join(root, 'skills', 'taste-skill', 'scripts', 'photos.mjs')).href);
const ok = (s) => console.log('ok - ' + s);
const halde = 'Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups thrown on the wheel and glazed in four colours.';
assert(m.makerBrief(halde) && m.makerBrief('a weaving workshop in Porto') && !m.makerBrief('an antiques dealer for old ceramics') && !m.makerBrief('the city museum of ceramics') && !m.makerBrief('a law firm'), 'maker briefs');
ok('a studio, workshop or handmade brief is a living maker; a museum or antiques brief is not');
for (const t of ['Tea bowl, Song dynasty, 12th century, Metropolitan Museum of Art', 'Jian ware tea bowl, accession 1985.12', 'Covered bowl, 1902, stoneware - Hessisches Landesmuseum Darmstadt', 'Bowl, 1750, porcelain', 'Jar, Edo period', 'Antique stoneware crock', 'Celadon bowl, 3rd century BCE'])
  assert(m.museumFile(t), 'museum: ' + t);
for (const t of ['Stoneware bowls on a kitchen table', 'Potter at the wheel in her studio', 'Handmade ceramic cups, 2019', 'Glazed plates drying on a shelf'])
  assert(!m.museumFile(t), 'not museum: ' + t);
ok('museum words: museum (Landesmuseum too), dynasty, period, accession, century, BCE, a year before 1970');
assert(m.inUse('Stoneware bowls on a kitchen table') && m.inUse('Potter at the wheel') && !m.inUse('Covered bowl, stoneware'), 'in use');
assert(m.offCraft(halde, 'Super Bowl Experience at Super Bowl LIII') && !m.offCraft(halde, 'Stoneware bowl with green glaze') && !m.offCraft('a bakery', 'Super Bowl'), 'craft words');
ok('in use, in the studio ranks first; a potter\'s candidate names its craft (the Super Bowl is left out)');
assert.match(m.searchText('stoneware bowl', 'studio', true), /-museum -dynasty -antique -accession -century/);
assert.doesNotMatch(m.searchText('stoneware bowl', 'studio', false), /-museum/);
ok('a maker\'s search words leave museum, dynasty, antique, accession and century out');
console.log('photos-maker: all checks passed');

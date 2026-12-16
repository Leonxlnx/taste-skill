// node tests/field/rotation.mjs
// Measure repeat decisions in the CSS people receive. No browser, cache,
// project files or network. A different reading order is not a quality score.
import assert from 'node:assert/strict';
import { style } from '../../skills/taste-skill/scripts/style.mjs';
import { frame } from '../../skills/taste-skill/scripts/lib/frame-engine.mjs';

// Deliberately broad sets to isolate selection from the human or model
// shortlist. Also try this with just the five candidates you would keep.
const sets = [
  ['portfolio', 'photo', 'Outdoors photo essays for commissioning editors',
    'horizon portrait diptych cinema salon panorama cameo feature library catalogue proofs pinboard'],
  ['portfolio', 'work', 'Independent illustration and motion projects for poster commissions',
    'steps tabletop proofs pinboard cameo cutout stage feature stencil foldout afterimage'],
  ['site', 'work', 'Workshop with sample books, objects and letterpress',
    'edition sampler proofs showcase register foldout sentence playbill calendar pinboard'],
  ['site', undefined, 'Online lessons in drawing and gesture for beginners',
    'stage steps sentence stencil puppet peek broadside instrument courier habitat'],
  ['software', 'ui', 'Creative editor for adjusting timing and color',
    'window instrument track viewport specimen field feature exploded afterimage showcase'],
  ['product', 'photo', 'Multiple wooden objects with finish options',
    'proofs shelf-life showcase balance pairing feature macro sampler portrait threshold'],
  ['place', 'photo', 'Exhibition at a gallery. Eight work views and a reading room.',
    'threshold proofs light courtyard panorama diptych cinema catalogue mosaic pinboard foldout'],
  ['place', 'photo', 'Architecture and booking at a quiet guest house',
    'sightline threshold light macro horizon portrait panorama diptych cinema courtyard'],
  ['portfolio', 'photo', 'Fashion shoots in several locations',
    'portrait proofs cinema feature library salon catalogue horizon pinboard panorama'],
  ['site', 'work', 'Small local festival of new music and illustration',
    'playbill sentence broadside specimen calendar stage register proofs steps feature']
];

const orders = new Map();
function read({ id, position }) {
  const key = id + (position || '');
  if (!orders.has(key)) {
    const { css } = frame(id, position);
    const grid = css.split(/@media\s*\(max-width:/)[1].split('grid-template-areas:')[1].split(';')[0];
    const rows = [];
    for (const [, line] of grid.matchAll(/"([^"]+)"/g)) {
      const row = new Set(line.split(' ').filter(name => ['menu','title','work','other'].includes(name)));
      if (row.size) rows.push([...row].join(' '));
    }
    assert(rows.join(' ').includes('title'), id);
    orders.set(key, rows.join('/'));
  }
  return orders.get(key);
}

const distinct = values => new Set(values).size === values.length;
for (const size of [5, 6, 8, undefined]) {
  let trials = 0, wide = 0, small = 0, both = 0;
  for (const [kind, media, facts, list] of sets) {
    const ids = list.split(' ');
    for (let seed = 0; seed < 100; seed++) {
      const start = seed % ids.length;
      const from = [...ids.slice(start), ...ids.slice(0, start)].slice(0, size).join(',');
      const { picks } = style(kind, facts, { media, from, seed, count:5 });
      assert.equal(picks.length, 5);
      assert(distinct(picks.map(r => r.id)));
      const a = distinct(picks.map(r => r.shape));
      const b = distinct(picks.map(read));
      trials++;
      if (a) wide++;
      if (b) small++;
      if (a && b) both++;
    }
  }
  console.log(trials + ' sets of five draws from ' + (size || 'all') + ' candidates');
  console.log(wide + ' with five desktop compositions, ' + small + ' with five phone orders, ' + both + ' with both');
}

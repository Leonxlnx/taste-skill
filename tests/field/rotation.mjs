// node tests/field/rotation.mjs
// Measure repeat decisions in the CSS people receive. No browser, cache,
// project files or network. A different reading order is not a quality score.
import assert from 'node:assert/strict';
import { style } from '../../skills/taste-skill/scripts/style.mjs';
import { index, positions, canPlace } from '../../skills/taste-skill/scripts/lib/style-catalogue.mjs';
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
    // A tall tablet can share the phone grid in a grouped media query.
    // Read the grid inside that query, never a later, unrelated rule.
    const phone = css.match(/@media\s*\(\(?max-width:[^{]+\{\s*[^{}]+\{([^{}]*)\}/);
    const grid = phone?.[1].match(/grid-template-areas:\s*([^;]+)/)?.[1];
    assert(grid, 'No phone grid in the opening CSS for ' + key);
    const rows = [];
    const desk = index.get(id).kinds.includes('dashboard');
    for (const [, line] of grid.matchAll(/"([^"]+)"/g)) {
      const row = new Set(line.split(' ').filter(name => desk ? name !== '.' : ['menu','title','work','other'].includes(name)));
      if (row.size) rows.push([...row].join(' '));
    }
    assert(rows.join(' ').includes('title'), id);
    orders.set(key, rows.join('/'));
  }
  return orders.get(key);
}

// Independently try every remaining combination after the first draw.
// The first result must stay stable whether the caller asks for one or five.
// Read the emitted CSS. A cover's placement can change the reading order.
function canComplete(first, ids, count = 5) {
  function search(start, wide, small) {
    if (wide.length === count) return true;
    for (let i = start; i <= ids.length - (count - wide.length); i++) {
      const row = index.get(ids[i]);
      if (wide.includes(row.shape)) continue;
      for (const position of canPlace(row) ? Object.keys(positions) : [undefined]) {
        const order = read({id: row.id, position});
        if (!small.includes(order) && search(i + 1, [...wide, row.shape], [...small, order])) return true;
      }
    }
    return false;
  }
  return search(0, [first.shape], [read(first)]);
}

const verify = process.argv.includes('--check');
const distinct = values => new Set(values).size === values.length;
for (const size of [5, 6, 8, undefined]) {
  let trials = 0, wide = 0, small = 0, both = 0, menus = 0, moves = 0;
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
      if (verify) {
        const direct = style(kind, facts, { media, from, seed }).picks[0];
        assert.deepEqual(picks[0], direct);
        const reverse = from.split(',').reverse().join(',');
        assert.deepEqual(style(kind, facts, { media, from:reverse, seed, count:5 }).picks, picks);
        if (!a || !b) assert(!canComplete(direct, from.split(',')), 'missed a pairing for ' + from + ' at ' + seed);
      }
      if (distinct(picks.map(r => r.nav))) menus++;
      if (distinct(picks.map(r => r.motion))) moves++;
      trials++;
      if (a) wide++;
      if (b) small++;
      if (a && b) both++;
    }
  }
  console.log(trials + ' sets of five draws from ' + (size || 'all') + ' candidates');
  console.log(menus + ' with five menu arrangements, ' + moves + ' with five motion choices');
  console.log(wide + ' with five desktop compositions, ' + small + ' with five phone orders, ' + both + ' with both');
}

// Separately check other batch sizes, task grids and lists with several
// movable covers. Preserve all task roles when reading a dashboard.
if (verify) {
  let checks = 0;
  for (const [kind, media, facts] of [
    ['dashboard', undefined, 'Schedule rooms with a conflict'],
    ['dashboard', 'data', 'Compare reading time by traffic source'],
    ['dashboard', 'photo', 'Select a photograph and adjust the crop'],
    ['site', 'work', 'An exhibition of architectural models'],
    ['place', 'photo', 'Arrivals at the guest house']
  ]) {
    const pool = style(kind, facts, { all:true, media, seed:9 }).options.map(o => o.id);
    for (let seed = 0; seed < 24; seed++) {
      const start = seed % pool.length;
      const ids = [...pool.slice(start), ...pool.slice(0, start)].slice(0, 7 + seed % 4);
      const opts = { from:ids.join(','), seed, media };
      const first = style(kind, facts, opts).picks[0];
      for (let count = 2; count <= Math.min(ids.length, 8); count++) {
        const { picks } = style(kind, facts, { ...opts, count });
        assert.equal(picks.length, count);
        assert.deepEqual(picks[0], first);
        assert(distinct(picks.map(r => r.id)));
        if (!distinct(picks.map(r => r.shape)) || !distinct(picks.map(read)))
          assert(!canComplete(first, ids, count), [kind, seed, count, ids].join(' '));
        checks++;
      }
    }
  }
  console.log('ok - ' + checks + ' more batches with 2 to 8 draws');

  // A positional reader takes the first five visible options. Compare
  // with the editable set. Use the delivered CSS for phone order in both.
  // Never require an extra screen or motion for an incompatible task.
  const trials = [
    ['site', 'photo', 'An ocean foundation looking for volunteers'],
    ['site', 'work', 'A journal of illustrated short stories'],
    ['site', undefined, 'Repair antique radios and explain the service'],
    ['place', 'photo', 'A guest house with a long view of the harbour'],
    ['place', 'film', 'Summer workshops and dates at an outdoor cinema'],
    ['portfolio', 'work', 'Print studio showing folded invitations'],
    ['portfolio', 'film', 'Three short documentary films'],
    ['portfolio', 'photo', 'A photographer presenting still life work'],
    ['product', 'model', 'Assembly of a clip-on reading lamp'],
    ['product', 'photo', 'Portable radio in three colors'],
    ['software', 'ui', 'Search city records with filters'],
    ['software', 'data', 'Explore changes in monthly usage and trends'],
    ['software', undefined, 'Migrate a report from one format to another'],
    ['dashboard', undefined, 'Move a team between two shifts'],
    ['dashboard', 'data', 'Check bank statements and reconcile transactions'],
    ['dashboard', 'work', 'Review two print revisions'],
    ['dashboard', 'data', 'Inspect delivery routes on a map']
  ];
  const sample = () => ({ n:0, task:0, both:0, nav:0, motion:0 });
  for (const desk of [false,true]) {
    const first = sample(), mix = sample();
    for (const [kind, media, facts] of trials) {
      if ((kind === 'dashboard') !== desk) continue;
      for (let seed=0; seed<48; seed++) {
        const offer = style(kind, facts, { media, seed });
        const ids = offer.options.map(o=>o.id);
        for (const [report, list] of [[first,ids.slice(0,5)],[mix,offer.mix]]) {
          assert.equal(list.length,5);
          assert(list.every(id=>ids.includes(id)) && distinct(list));
          const { picks } = style(kind, facts, { media, from:list.join(','), seed:1000+seed, count:5 });
          report.n++;
          report.both += Number(distinct(picks.map(r=>r.shape)) && distinct(picks.map(read)));
          report.nav += Number(distinct(picks.map(r=>r.nav)));
          report.motion += Number(distinct(picks.map(r=>r.motion)));
          for (const id of list) {
            const row = index.get(id);
            if ((row.tasks || row.when || []).includes(offer.task)) report.task++;
          }
        }
      }
    }
    console.log(desk ? 'Dashboards' : 'Public', { first, mix });
    assert(mix.task >= first.task, 'task matches fell below position order');
    assert(mix.both >= first.both, 'fewer distinct desktop and phone layouts than position order');
    if (!desk) assert(mix.motion > first.motion && mix.nav > first.nav);
  }
}

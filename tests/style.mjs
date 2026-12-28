// node tests/style.mjs. No browser, no network or access to a user's history.
import assert from 'node:assert/strict';
import './finish-note.mjs';
import './studies.mjs';
import {verifyPageDraws} from './page-draw.mjs';
import { execFile, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { directions, direct } from '../skills/taste-skill/scripts/direct.mjs';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { siteFrames } from '../skills/taste-skill/scripts/lib/frame-sites.mjs';
import { styles, index, menus, lane, positions, guide } from '../skills/taste-skill/scripts/lib/style-catalogue.mjs';

const skill = fileURLToPath(new URL('../skills/taste-skill/', import.meta.url));
const tool = path.join(skill, 'scripts/style.mjs');
const kinds = Object.keys(directions);
const materials = ['photo', 'work', 'film', 'model', 'type', 'ui', 'data', undefined];
const ids = items => items.map(r => r.id);
const different = (items, n = items.length) => assert.equal(new Set(items).size, n);
const sample = 'Photographs of alpine trails for magazine editors';
const photo = { media: 'photo', type: true };
const five = 'salon,horizon,cameo,proofs,library';
const overview = (seed, flags = {}) => style('portfolio', sample, { ...photo, seed, ...flags }).options;
const batch = (seed, flags = {}) =>
  style('portfolio', sample, { ...photo, from: five, count: 5, seed, ...flags }).picks;

assert.equal(index.size, styles.length);
assert(styles.length >= 60);
assert(new Set(styles.map(r => r.family)).size >= 10);
for (const row of styles) {
  assert.match(row.id, /^[a-z][a-z-]+$/);
  for (const k of ['family', 'nav', 'shape', 'motion']) assert.match(row[k], /^[a-z][a-z-]+$/);
  assert(Object.hasOwn(menus, row.nav));
  assert(fs.existsSync(path.join(skill, guide(row))), row.id);
  different(row.kinds);
  assert(row.kinds.length && row.kinds.every(k => kinds.includes(k)));
  different(row.kinds.map(lane), 1);
  assert(!row.media || row.media.every(m => m === 'none' || materials.includes(m)));
  for (const key of ['opening', 'turn', 'phone', 'hint']) {
    assert(row[key]?.length > 15 && row[key].length <= 320, row.id + ' ' + key);
    assert(!/[;<>:]/.test(row[key]));
  }
  for (const task of [...(row.tasks || []), ...(row.when || [])])
    assert(row.kinds.some(k => directions[k].some(d => d.id === task)), task);
}
for (const kind of kinds) for (const media of materials) {
  const options = { media, seed: 70 };
  const brief = 'A study of rural studio work';
  const all = style(kind, brief, { ...options, all: true });
  assert(!('mix' in all));
  assert(all.options.length >= 5, kind + ' ' + media);
  different(ids(all.options));
  for (const id of ids(all.options)) {
    const row = index.get(id);
    assert(row.kinds.includes(kind));
    assert(!row.media || row.media.includes(media || 'none'));
    assert(!row.tasks || row.tasks.includes(all.task));
  }
  const short = style(kind, brief, options);
  assert(short.options.length === Math.min(12, all.options.length));
  assert(ids(short.options).every(id => ids(all.options).includes(id)));
  if (media) assert(!style(kind, brief, { ...options, single: true, all: true }).options.some(o => o.multiple));
}
const jobs = [
  ['Shifts by room and day with conflicts', 'resource', 'roster'],
  ['Dispatch deliveries and reassign jobs to riders', 'resource', 'roster'],
  ['Warehouse inventory to allocate stock among orders', 'allocation', 'distribution'],
  ['Set inherited notification defaults per project', 'preferences', 'layers'],
  ['Analytics for conversion by traffic source', 'investigate', 'telemetry'],
  ['Offene Tickets im Posteingang', 'triage', 'triage-desk'],
  ['Map of routes and stops', 'map', 'surveyor']
];
const assignWork='Reassign jobs to technicians, see both workloads and undo';
for (const [id,required] of Object.entries({
  distribution:/proposed loads/,inline:/selected row/,roster:/capacity scale/,agenda:/time column/,handover:/receiving column/,
  switchboard:/same selection/,'ledger-room':/row per owner/
})) {
  const pick=summary=>style('dashboard',summary,{seed:92,from:id}).picks[0];
  const p=pick(assignWork);
  assert.match(p.opening,required);
  assert.doesNotMatch(pick('Room bookings, group by day').opening,required);
  assert.equal(p.task,'resource');
}
for (const [facts, target, tool] of jobs) {
  const shortlist = style('dashboard', facts, { all: true, seed: 71 });
  assert.equal(shortlist.task, target, facts);
  assert(ids(shortlist.options).includes(tool), tool);
  for (const id of ids(shortlist.options)) {
    const { picks: [item] } = style('dashboard', facts, { from: id, seed: 1 });
    assert.equal(item.task, target);
    assert.equal(item.test, direct('dashboard', facts).test);
  }
}
assert(!ids(overview(71, { single: true, all: true })).includes('salon'));
assert(ids(overview(71, { single: true, all: true })).includes('foldout'));
assert(!ids(overview(71, { media: 'type', all: true })).includes('horizon'));
assert(!ids(overview(71, { all: true })).includes('agenda'));
// A named treatment remains available, even with one wide work. It should
// neither lead by default nor force the draw. A material exclusion still wins.
const places=new Set();
for(let seed=1;seed<=24;seed++){
  const ask=(facts,media='work')=>ids(style('portfolio',facts,{seed,media,single:true}).options);
  for(const name of ['paper foldout','fold-out album','concertina book','accordion book','Leporello','Faltbuch']){
    const set=ask('Apple picking in autumn, '+name+' with page turns');
    assert(set.includes('foldout'),name+' '+seed);
    const offer=style('portfolio','Apple picking in autumn, '+name+' with page turns',{seed,media:'work',single:true});
    assert(offer.mix.includes('foldout'));
    assert(offer.mix.every(id=>!index.get(id).multiple));
    places.add(set.indexOf('foldout'));
  }
  assert(!ask('A concertina book','film').includes('foldout'));
  assert(ask('Titelseite, Layout Register').includes('register'));
  for(const name of ['Riso print','Risograph','Risografie','Überdruck','Siebdruck','Overprinting']){
    const offer=style('portfolio',name+' on paper',{seed,media:'work',single:true});
    assert(offer.mix.includes('register'),name);
    assert(!ask(name,'film').includes('register'));
  }
  assert.deepEqual(ask('Autumn prints, no overprint'),ask('Autumn prints, no folding'));
  assert(!ask('Photographic diptych','photo').includes('diptych'));
  assert(ask('Panoramabild','photo').includes('panorama'));
  assert.deepEqual(ask('Autumn prints, no foldout'),ask('Autumn prints, no folding'));
  const withTerm=style('portfolio','A folded print', {seed,media:'work',from:'foldout,feature,sentence'});
  const withoutTerm=style('portfolio','A folded print. Layout foldout.', {seed,media:'work',from:'foldout,feature,sentence'});
  assert.equal(withTerm.picks[0].id,withoutTerm.picks[0].id);
}
assert(places.size>=7);
const reverse = five.split(',').reverse().join(',');
const first = new Map(), suggestions = new Set();
for (let seed = 0; seed < 750; seed++) {
  const pick = batch(seed, { count: 1 })[0];
  first.set(pick.id, (first.get(pick.id) || 0) + 1);
  assert.deepEqual(batch(seed, { count: 1, from: reverse })[0], pick);
  if (seed >= 100) continue;
  const list = batch(seed);
  assert.deepEqual(list[0], pick);
  different(ids(list));
  different(list.map(r => r.shape));
  different(list.map(r => r.type.family), 4);
  const band=p=>p.type.title<450?1:p.type.title<650?2:3;
  for(let i=0;i<3;i++)different(list.slice(i,i+3).map(band));
  for (const { id, seed, position, ...other } of list) {
    const direct = batch(seed, { from: id, count: 1, at: position });
    assert.deepEqual(direct, [{ id, seed, ...(position && { position }), ...other }]);
  }
  const seen = overview(seed);
  different(ids(seen));
  assert(new Set(seen.map(o => o.family)).size >= 4);
  assert(new Set(seen.map(o => index.get(o.id).shape)).size >= 8);
  seen.forEach(o => suggestions.add(o.id));
}
different([...first.keys()], 5);
assert(Math.max(...first.values()) < 195 && Math.min(...first.values()) > 105,
  'one end of the curated list dominates the initial draw');
assert(suggestions.size >= 24, 'a shortlist should rotate plausible approaches across projects');
// Four neighboring variants must not make a horizontal spread four times
// as likely as a corner treatment. Distinct compositions go first in a batch.
const similar = 'diptych,foldout,pairing,afterimage,feature';
const wins = new Map();
for (let seed = 0; seed < 500; seed++) {
  const count = seed < 12 ? 5 : 1;
  const {picks} = style('portfolio', 'a book of prints', { media:'work', from:similar, seed, count });
  const first = picks[0];
  wins.set(first.id, (wins.get(first.id) || 0) + 1);
  if (count > 1) {
    different(picks.slice(0,2).map(p=>p.shape));
    different(ids(picks));
  }
}
assert.equal(wins.size, 5);
assert(wins.get('feature') >= 200 && wins.get('feature') <= 300, JSON.stringify([...wins]));
for (const [id,n] of wins) if (id !== 'feature') assert(n >= 35 && n < 100);
console.log('ok - matching silhouettes share a chance even with four similar alternatives');

// Five unrelated large grids can still put a menu, title and full image in
// that order on a phone. An equally suitable set has four other readings.
const alike = ['panorama','cameo','foldout','steps','cutout'];
const rest = ['proofs','portrait','salon','balance'];
const choices = [...alike,...rest].join(',');
// Moving the explanation beside the headline moved feature into the
// picture-first group. Exercise both orders against the real phone grids.
for(const [group,others,order] of [
  [alike,rest,'NTW'],
  [['feature','broadside','light','sightline','showcase'],['proofs','portrait','salon','library'],'NWT']
]){
  // A drifted control can make this diversity test impossible. Compare
  // all five reading orders, including the independent phone openings.
  const key = id => [...new Set(siteFrames[id].narrow[1].match(/[NTWS]/g))].join('');
  assert.equal(new Set([order,...others.map(key)]).size,5);
  for(const id of group){
    const areas=siteFrames[id].narrow[1];
    assert.equal([...new Set(areas.match(/[NTWS]/g))].join(''),order,id);
  }
  for(let seed=0;seed<90;seed++){
    const list=batch(seed,{from:[...group,...others].join(',')});
    assert.equal(list.filter(p=>group.includes(p.id)).length,1);
    assert(others.every(id=>list.some(p=>p.id===id)));
    // A curated set can require the same reading order. Keep the whole set.
    if(seed<5)different(ids(batch(seed,{from:group.join(',')})));
  }
}
const desks='proof,worktop,folio,spotlight,inline,switchboard,directory';
for(let seed=0;seed<90;seed++){
  const {picks}=style('dashboard','Choose a cover',{from:desks,seed,count:5});
  const selected=ids(picks);
  assert.equal(selected.filter(id=>id==='proof'||id==='worktop').length,1);
  assert.equal(selected.filter(id=>id==='folio'||id==='spotlight').length,1);
  assert(['inline','switchboard','directory'].every(id=>selected.includes(id)));
}
console.log('ok - phone composition breaks ties across different wide openings and tasks');

// The same hawk used to lead five different layouts. Vary the actual
// subject as well as the arrangement. Reproduce the result without a cache.
for (const size of [2,3,4,5,8,100]) {
  for (let seed=0; seed<16; seed++) {
    const items = batch(seed,{pool:size});
    different(items.slice(0,Math.min(size,5)).map(p=>p.lead));
    for (const [i,p] of items.entries()) {
      assert(!items.slice(Math.max(0,i-size+1),i).some(q=>q.lead===p.lead));
      assert.deepEqual(batch(p.seed,{from:p.id,at:p.position,count:1,pool:size})[0],p);
    }
    different(items.map(p=>p.type.family),4);
  }
}
// The sixth draw must not lose track of the first one, even when two or
// more photos fall into the same file size bucket.
for(const pool of [3,5,6,7,8,12]){
  for(const bins of [undefined,Array(pool).fill(9),Array.from({length:pool},(_,i)=>i%3+1)]){
    for(const seed of [0,27,42,851]){
      const group=batch(seed,{from:'horizon',count:8,pool,bins});
      assert.deepEqual(group[0],batch(seed,{from:'horizon',count:1,pool,bins})[0]);
      for(const [i,p] of group.entries()){
        assert(!group.slice(Math.max(0,i-pool+1),i).some(q=>q.lead===p.lead));
        assert.deepEqual(batch(p.seed,{from:p.id,at:p.position,count:1,pool,bins})[0],p);
      }
    }
  }
}
const fixed = batch(81, { from: 'horizon', count: 8 });
different(fixed.map(p => p.position));
different(fixed.map(p => p.nav));
assert.deepEqual(new Set(fixed.map(p => p.position)), new Set(Object.keys(positions)));
assert(batch(82, { from: 'horizon', count: 1, at: 'mid-left' })[0].placement);
for (const invalid of [
  { from: '' }, { from: 'horizon,horizon' }, { from: 'agenda' }, { from: 'not-in-catalogue' },
  { from: 'salon', single: true }, { at: 'mid-right' }, { from: 'horizon', at: '__proto__', count: 1 },
  { from: 'horizon', count: 9 }, { count: 6 }, { count: 0 }, { count: 1.5 }, { seed: -1 },
  { all: true }, { seed: 4294967296 }, { from: 'toString' }, { media: 'none' }, { invent: true }
]) assert.throws(() => batch(123, invalid));
// The light field follows the actual slot. A tool workspace needs no backdrop.
for(const at of ['high-left','high-right','low-left','low-right','mid-left','mid-right','high-center','low-center']){
  const choice=style('software','See when playback starts',{seed:45,from:'spectrum',at});
  assert.deepEqual(choice.picks[0].gradient,{at,seed:45});
  assert(printStyles(choice).includes('gradient.mjs with your comma-separated hex colors and --at '+at+' --seed 45'));
}
for(const from of ['instrument','viewport']){
  const choice=style('software','Show a result',{seed:7,from});
  assert(!('gradient' in choice.picks[0]));
  assert(!printStyles(choice).includes('gradient.mjs'));
}
// A developer product may mention a site map, a route and a color.
// Check independent cold starts, not just the remembered local mix.
const service='Send a URL and get Markdown from the API. Site map, routes, AI models. Brand color green.';
for(const media of [undefined,'ui']){
  const seen=new Set(), shapes=new Set();
  for(let i=0;i<96;i++){
    const [p]=style('software',service,{seed:i*239+47,media,from:'auto',story:true}).picks;
    assert(!['terrain','exploded','model-table','spectrum'].includes(p.id),p.id);
    assert(!p.gradient&&!p.paint&&p.family!=='character');
    seen.add(p.id); shapes.add(p.shape);
  }
  assert(seen.size>=10&&shapes.size>=6,'Keep alternative software compositions');
}
// The existence of a walking route or a workshop does not imply
// there is a terrain survey, 3D model or exploded assembly available.
for(const [kind,facts] of [['portfolio','Wayfinding design for a station and museum. Show signs and compare routes.'],
  ['portfolio','Architekturbüro für öffentliche Gebäude und Museen.'],['place','Guesthouse with breakfast, rooms and a garden.']]){
  const choices=new Set();
  for(let i=0;i<96;i++){
    const [row]=style(kind,facts,{seed:239*i+47,from:'auto'}).picks;
    assert(!['terrain','model-table','spectrum','exploded'].includes(row.id),kind+' '+row.id);
    choices.add(row.id);
  }
  assert(choices.size>=12);
}
assert.equal(style('portfolio','Station signage',{seed:9,from:'model-table'}).picks[0].id,'model-table');
assert(Array.from({length:64},(_,seed)=>style('place','Hiking trails in the Alps',{seed}).mix).some(ids=>ids.includes('terrain')));
// The news digest displaced a useful result because it had a rare
// combination of menu, phone grid and motion. It must still be a choice
// for publishers and for an explicit layout request.
for(const text of ['Scrape a URL, map a site, extract structured JSON, compare HTML and Markdown.',
  'Aus HTML Markdown erzeugen und Felder als JSON extrahieren.']){
  for(let i=0;i<48;i++){
    const menu=style('software',text,{seed:i?i*239:249468201,media:'ui'});
    assert.equal(menu.task,'before-after');
    assert.equal(menu.mix.length,5);
    assert(!menu.mix.some(id=>id==='dispatch'||id==='track'),menu.mix.join(' '));
  }
}
for(const [id,words] of [['terrain','GPS terrain'],['exploded','Robot hardware'],['spectrum','Music with animated gradients'],['model-table','3D city plans'],['dispatch','A reader for news articles'],['track','Sound editor with playhead']]){
  assert.equal(style('software',service,{seed:4,media:'ui',from:id}).picks[0].id,id);
  assert(Array.from({length:64},(_,seed)=>style('software',words,{seed,media:'ui'}).mix).some(m=>m.includes(id)),id);
}
for(const choice of [style('dashboard','Choose a cover',{from:'inline',seed:7}),
    style('portfolio',sample,{...photo,from:'horizon',seed:7})]){
  assert(!('gradient' in choice.picks[0]));
  assert(!printStyles(choice).includes('gradient.mjs'));
}
assert.throws(() => style('dashboard', 'night shifts', { seed: 3, from: 'telemetry' }));
assert.throws(() => style('unknown', 'fresh site'));
assert.throws(() => style('site', '  '));
assert(!style('site', 'Lesson', { media: 'type', type: true, seed: 0, from: 'sentence' }).picks[0].type);
assert(style('product', 'Object', { invent: true, seed: 0, from: 'showcase' }).picks[0].prompt);
console.log('ok - compatible material, task stability, varied shortlists, seeded batch diversity and replay');

const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || tmpdir(), 'taste-style-'));
const scratch = path.join(root, 'cache');
const opts = { cwd: root, env: { ...process.env, TASTE_SKILL_TMP: scratch, TASTE_SKILL_RECENT: '' },
  encoding: 'utf8', windowsHide: true, timeout: 30000 };
const run = (args, status = 0, options = opts) => {
  const r = spawnSync(process.execPath, [tool, ...args], options);
  assert.equal(r.status, status, r.stderr || String(r.error));
  return r.stdout + r.stderr;
};
try {
  const secret = 'ignored-private-marker';
  const base = ['portfolio', sample + ' ' + secret, '--media', 'photo'];
  const draw = [...base, '--from', five, '--type', '--pool', '5', '--json'];
  assert.match(run(['--help']), /--from/);
  assert(!fs.existsSync(scratch));
  fs.mkdirSync(scratch);
  assert.match(run(base), /--from/);
  const once=[...base,'--seed','31'];
  const proposed=JSON.parse(run([...once,'--json']));
  assert(run(once).includes('--from '+proposed.mix.join(',')+' --start'));
  assert(!JSON.stringify(proposed).includes(secret));
  const only=proposed.options.find(o=>!proposed.mix.includes(o.id));
  const replace=JSON.parse(run([...once,'--json','--from',only.id]));
  assert.equal(replace.picks[0].id,only.id);
  assert(!('mix' in replace));
  assert.equal(run([...draw, '--seed', '0']), run([...draw, '--seed', '0']));
  assert(!run([...draw, '--fresh']).includes(secret));
  run(draw, 0, { ...opts, env: { ...opts.env, TASTE_SKILL_RECENT: 'off' } });
  for (const args of [['--all', '--from', five], ['--from', secret], ['--invalid'], ['--count', '2'], ['--seed', 'NaN']])
    assert(!run([...base, ...args], 1).includes(secret));
  assert.deepEqual(fs.readdirSync(scratch), []);
  const projects = Array.from({ length: 5 }, (_, i) => path.join(root, 'p' + i));
  const results = await Promise.all(projects.map(async cwd => {
    fs.mkdirSync(cwd);
    const { stdout, stderr } = await promisify(execFile)(process.execPath, [tool, ...draw], { ...opts, cwd });
    assert.equal(stderr, '');
    assert.deepEqual(fs.readdirSync(cwd), []);
    return JSON.parse(stdout).picks[0];
  }));
  different(ids(results));
  different(results.map(r=>r.lead));
  different(results.map(r => r.type.family), 4);
  const dir = path.join(scratch, fs.readdirSync(scratch)[0]);
  const cache = path.join(dir, 'recent.json');
  const read = () => fs.readFileSync(cache, 'utf8');
  const before = read();
  assert(!before.includes(secret) && !before.includes(sample) && !before.includes(root));
  assert.equal(JSON.parse(before).sites.length, 5);
  const history=JSON.parse(before).sites;
  for(const item of history){
    assert([1,2,3].includes(item.weight));
    if(item.art!==undefined)assert(Number.isInteger(item.art) && item.art>=0 && item.art<64);
  }
  assert(!before.includes('identity') && !before.includes('shot'));
  different(history.slice(0,3).map(i=>i.weight));
  for (const r of results) {
    const replay = run([...base, '--from', r.id, '--seed', String(r.seed), '--type', '--pool', '5', '--json',
      ...(r.position ? ['--at', r.position] : [])]);
    assert.deepEqual(JSON.parse(replay).picks, [r]);
    const rendered = printStyles({ picks: [r] });
    assert(!rendered.includes(secret) && !rendered.includes('undefined'));
    const ready=printStyles({picks:[{...r,start:{folder:'draft',cue:'open'}}]});
    if (r.type.display) {
      assert(ready.includes('.ts-title. '+r.type.note));
      assert(ready.includes(r.type.display.family+' '+r.type.display.weight));
      assert(ready.includes('Menu '+r.type.family+' '+r.type.menu));
    } else {
      assert(ready.includes('.ts-title ('+r.type.title+', '+r.type.tracking+'em)'));
      assert(ready.includes('Menu '+r.type.menu+', native spacing'));
    }
  }
  run([...base, '--all']);
  assert.equal(read(), before);
  run(['dashboard', 'night shifts', '--from', 'roster']);
  assert.deepEqual(JSON.parse(read()).sites, JSON.parse(before).sites);
  assert.equal(JSON.parse(read()).dashboards.length, 1);
  run([...base, '--from', 'horizon', '--count', '8']);
  assert.equal(JSON.parse(read()).sites.length, 10);
  // A narrow fit is sometimes appropriate. Use both choices before repeating.
  const limited = [...base, '--from', 'horizon,cameo', '--json'];
  const pair = Array.from({ length: 5 }, () => JSON.parse(run(limited)).picks[0].id);
  assert(pair.slice(1).every((id, i) => id !== pair[i]));
  // Shortlists can change between calls, including both order and length.
  const priorTmp=process.env.TASTE_SKILL_TMP,priorRecent=process.env.TASTE_SKILL_RECENT;
  try {
    process.env.TASTE_SKILL_TMP=scratch;
    process.env.TASTE_SKILL_RECENT='';
    // The bakery and exhibition in a ten-site field trial got the exact
    // same opening six draws apart. Prefer an unused ID when one qualifies.
    const options={media:'photo',from:choices+',library,pinboard,threshold'};
    const ten=[];
    for(let i=0;i<30;i++){
      const {id}=style('portfolio',sample,options).picks[0];
      assert(!ten.slice(-10).includes(id));
      ten.push(id);
    }
    const anchors=[];
    for(let i=0;i<15;i++){
      const {position}=style('portfolio',sample,{media:'photo',from:'horizon'}).picks[0];
      assert(!anchors.slice(-6).includes(position));
      anchors.push(position);
    }
    let last=[];
    for(let i=0;i<36;i++){
      const n=2+i%8;
      const bins=Array.from({length:n},(_,k)=>1+(i*3+k*5)%11);
      const opts={media:'work',from:'salon',type:true,pool:n,bins};
      const pick=style('portfolio',sample,opts).picks[0];
      const rank=b=>last.lastIndexOf(b);
      const drawn=bins[pick.lead-1];
      assert.equal(rank(drawn),Math.min(...bins.map(rank)));
      last=[...last,drawn].slice(-4);
      assert(!('bin' in pick));
      assert.deepEqual(style('portfolio',sample,{...opts,seed:pick.seed}).picks,[pick]);
      assert.equal(JSON.parse(read()).sites.at(-1).bin,drawn);
    }
    const tied={media:'work',from:'salon',pool:2,bins:[4,4]};
    const repeat=Array.from({length:6},()=>style('portfolio',sample,tied).picks[0].lead);
    assert(repeat.slice(1).every((n,i)=>n!==repeat[i]));
    for(const bins of [[0,2],[8,252],['photo',2],[],[3],new Array(2)])
      assert.throws(()=>style('portfolio',sample,{...tied,bins}));
    assert(!read().includes(sample)&&!read().includes(root));
  } finally {
    if(priorTmp===undefined)delete process.env.TASTE_SKILL_TMP;else process.env.TASTE_SKILL_TMP=priorTmp;
    if(priorRecent===undefined)delete process.env.TASTE_SKILL_RECENT;else process.env.TASTE_SKILL_RECENT=priorRecent;
  }
  console.log('ok - changed image order, shorter lists, ties, replay and bounded metadata');
  verifyPageDraws({run,base,root,cache,read,secret});
  const lock = path.join(dir, 'draw.lock');
  fs.mkdirSync(lock);
  fs.utimesSync(lock, new Date(0), new Date(0));
  run(draw);
  assert(!fs.existsSync(lock));
  fs.writeFileSync(cache, secret);
  assert.match(run(draw), /unavailable/);
  assert.equal(read(), secret);
  const target = path.join(root, 'outside');
  fs.mkdirSync(target);
  fs.rmSync(dir, { recursive: true });
  fs.symlinkSync(target, dir, process.platform === 'win32' ? 'junction' : 'dir');
  assert.match(run(draw), /unavailable/);
  assert.deepEqual(fs.readdirSync(target), []);
  console.log('ok - concurrent local draws, per-kind history, privacy, stale locks and foreign cache protection');
} finally {
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 5 });
}

// Open design controls only. Never persist or infer a customer's actual choices.
{
  const open=(text,opts={})=>style('product',text,{from:'stage',type:true,seed:1,...opts}).picks[0];
  const text='Choose two colours and stitch a number';
  const seen=new Set(), ranges=new Set();
  for(let seed=0;seed<256;seed++){
    const p=open(text,{seed});
    const [a,b,x]=p.demo;
    assert(a>0&&a<=5&&b>0&&b<=5&&a!==b&&x>=10&&x<=90);
    seen.add(a*10+b);ranges.add(x);
    assert.deepEqual(open(text,{seed:p.seed}).demo,p.demo);
    assert.equal(printStyles({picks:[p]}).includes('option '+a+' then '+b),true);
  }
  assert.equal(seen.size,20);
  assert(ranges.size>=70);
  assert(open('Farben wählen und Vorschau ansehen').demo);
  for(const p of [open('Customer support'),open('Cotton. No custom colours.'),
    open(text,{type:false}),open(text,{pool:3})])assert(!p.demo);
  assert(!style('dashboard','Configure a plan',{from:'worktop',seed:25,type:true}).picks[0].demo);
  console.log('ok - open product examples vary, replay and respect pools and dashboards');
}

// Supply a fact to look for before writers fit a title. No suggested slogans.
{
  const topics=new Set();
  for(let seed=0;seed<100;seed++) {
    const input='Custom notebooks with cloth covers';
    const out=style('product',input,{seed});
    assert.equal(out.copy,style('product',input,{seed}).copy);
    assert(out.copy && printStyles(out).includes('explain '+out.copy+' if the brief says so.'));
    topics.add(out.copy);
  }
  assert.equal(topics.size,5);
  for(const kind of ['site','portfolio','software','place','dashboard'])
    assert(!style(kind,'open a preview',{seed:5}).copy);
  assert(!style('product','pick colours',{all:true,seed:1}).copy);
}

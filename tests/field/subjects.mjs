// Local selector test. Never opens a browser or reads a user's previous choices.
import assert from 'node:assert/strict';
import { style, printStyles } from '../../skills/taste-skill/scripts/style.mjs';

const total = process.argv.includes('--full') ? 512 : 32;
const options = { type:true, count:5, pool:5, title:'Club colours' };
const facts = 'Hand sewn football flags, two colours, stitched number. Try a combination.';
const pool = ['stage','afterimage','spectrum','showcase','sampler'];
const take = (seed,extra={}) => style('product',facts,{
  ...options, from:pool.join(','), seed, ...extra
}).picks;
const distinct = list => new Set(list).size;
const all = new Set(), cuts = new Set(), views = new Set(), faces = new Set();
const winners = new Map(), tally = {name:0,subject:0,action:0};
for(let seed=0;seed<total;seed++){
  const jobs = take(seed);
  const a = jobs[0];
  assert.deepEqual(take(seed,{count:1})[0],a);
  if(seed<16)assert.deepEqual(take(seed,{from:[...pool].reverse().join(',')}),jobs);
  assert.equal(distinct(jobs.map(p=>p.shape)),5);
  assert.equal(distinct(jobs.map(p=>p.lead)),5);
  assert.equal(distinct(jobs.map(p=>p.type.family)),4);
  const names = jobs.map(p=>p.identity), shots = jobs.map(p=>p.shot);
  tally.name += Number(distinct(names)===5);
  tally.subject += Number(distinct(shots)===5);
  tally.action += Number(distinct(jobs.map(p=>p.button))===5);
  winners.set(a.id,(winners.get(a.id)||0)+1);
  for(const p of jobs){
    const text=printStyles({picks:[p]});
    assert(p.identity && p.shot && text.includes(p.identity) && text.toLowerCase().includes(p.shot.toLowerCase()));
    assert(!p.type.display || p.type.display.role!=='serif');
    faces.add(p.type.display?.role || 'same');
    cuts.add(p.identity);
    views.add(p.shot);
    all.add(p.shot+' '+p.identity);
    if(seed<24)assert.deepEqual(take(p.seed,{count:1,from:p.id,at:p.position})[0],p);
  }
}
assert.equal(winners.size,5);
assert.equal(cuts.size,8);
assert.equal(views.size,8);
assert(faces.has('same') && faces.has('poster') && faces.has('condensed'));
if(total>=512){
  assert.equal(all.size,64);
  for(const n of Object.values(tally))assert(n>total*.9,'repetition '+JSON.stringify(tally));
  for(const n of winners.values())assert(n>total*.125 && n<total*.275);
}
console.log('Fixed pool of five. Each column counts batches with no repeats.',total,tally);
console.log(all.size,'name and point of view combinations.',Object.fromEntries(winners));

const single=(kind,brief,from,extra={})=>style(kind,brief,{from,type:true,seed:35,...extra}).picks[0];
for(const media of ['work','photo']){
  const p=single('product',facts,'feature',{media});
  assert(!('shot' in p));
}
for(const [kind,subject,id,extra] of [
  ['dashboard','Shifts by room and day with conflicts','roster',{media:'data'}],
  ['site','School announcement','specimen',{media:'type'}],
  ['software','Trim a clip','instrument',{media:'ui'}],
  ['site','Medical practice','manifest',{}],
  ['product','Ceramics','manifest',{display:'serif'}]
]){
  const p=single(kind,subject,id,extra);
  assert(!('identity' in p) && !('shot' in p));
}
for(const term of ['Fußball','Fussball','Rugby','Tennis','Soccer','Hockey','Baseball','Basketball']){
  const trials=Array.from({length:32},(_,seed)=>single('product',term,'spectrum',{seed}).type.display?.role);
  assert(trials.includes('poster') && trials.includes(undefined),term);
}
console.log('ok - supplied work, quiet type, dashboard and sport eligibility');

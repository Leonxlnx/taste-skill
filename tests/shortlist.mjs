// node tests/shortlist.mjs. Test the one-call path on fresh machines and in a sequence.
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { index } from '../skills/taste-skill/scripts/lib/style-catalogue.mjs';
import { kinetic } from '../skills/taste-skill/scripts/lib/kinetic.mjs';
import { screens } from '../skills/taste-skill/scripts/lib/screen.mjs';
import { formats } from '../skills/taste-skill/scripts/lib/light-source.mjs';
import { relevance } from '../skills/taste-skill/scripts/lib/style-offer.mjs';

// Weigh a time or amount on its own merits. The name and age of a
// designer's client should not turn their portfolio into an event site.
for(const [kind,id,yes,no] of [
  ['portfolio','playbill',['Summer showtimes and programme'],['Wayfinding for a museum','Commission transport ticket designs']],
  ['place','playbill',['Freiluftkino','Drei Vorstellungen im Stadtteilkino'],['Souvenir shop']],
  ['site','measure',['24h delivery','Cover 30 km','2.3 m2','60 Plätze','€ 25','20 GBP','EUR 10','120ms','weekly cost'],['2 pages','edition 2027','API v3','Route 7','Studio 54']]
]){
  const row=index.get(id), task={kind,cues:[]};
  const score=s=>relevance([row],s,task).score.get(row);
  for(const s of yes)assert(score(s)>0,s);
  for(const s of no)assert(score(s)<0,s);
}
assert.equal(style('site','Studio 54',{from:'measure',seed:1}).picks[0].id,'measure');

const trials=[
  ['product','single estate olive oil, two varieties, choose size and order online','photo'],
  ['place','Buchbare Zimmer und Frühstück im kleinen Hotel am See','photo'],
  ['place','Compare guided walking trips along the coast, choose dates and book','photo'],
  ['portfolio','Sound designer for games, commissions and music for film','photo'],
  ['software','API for developers, send a document, get JSON and Markdown','ui'],
  ['site','School of textile crafts, see the work and enrol','work']
];
const samples=160;
let total=0;
for(const [kind,facts,media] of trials){
  const winners=new Set(),offers=new Map();
  for(let i=0;i<samples;i++){
    const seed=Math.imul(i+77,2654435761)>>>0;
    const setup={seed,media,type:true};
    const menu=style(kind,facts,setup);
    const auto=style(kind,facts,{...setup,from:'auto'});
    const p=auto.picks[0];
    assert.equal(menu.mix.length,5);
    assert(menu.mix.includes(p.id));
    if(i<10){
      assert.deepEqual(auto,style(kind,facts,{...setup,from:menu.mix.join(',')}));
      for(const count of [3,5,8]){
        const out=style(kind,facts,{...setup,from:'auto',count}).picks;
        assert.equal(new Set(out.map(x=>x.id)).size,count);
        assert.deepEqual(out[0],p);
        if(count===5)assert.deepEqual(new Set(out.map(x=>x.id)),new Set(menu.mix));
      }
    }
    for(const id of menu.mix)offers.set(id,1+(offers.get(id)||0));
    winners.add(p.id);
    total++;
  }
  assert(winners.size>=10,facts+' only '+winners.size+' different winners');
  assert(Math.max(...offers.values())<samples*.97,facts+' virtually fixed an ID');
}
for(const [kind,facts,opts] of [
  ['dashboard','Set inherited notification privileges per project',{}],
  ['dashboard','Track availability of meeting rooms and dates',{}],
  ['product','Choose a pencil',{media:'photo',single:true}],
  ['portfolio','A panorama from a portrait series',{media:'work',single:true}],
  ['site','Film meetups, every Friday',{media:'film',single:true}]
]){
  for(let seed=0;seed<32;seed++){
    const result=style(kind,facts,{...opts,from:'auto',seed,count:5});
    for(const p of result.picks){
      const r=index.get(p.id);
      if(opts.single)assert(!r.multiple);
      if(r.tasks)assert(r.tasks.includes(p.task));
    }
  }
}
for(const flags of [{all:true},{at:'mid-left'},{from:'auto,feature'},{from:'auto,auto'}])
  assert.throws(()=>style('site','Film events',{seed:1,from:'auto',...flags}));
for(const kind of ['site','place','software','portfolio','product']){
  const opts={start:true,from:'auto',kinetic:'ffffff,141414,ef4c24'};
  kinetic(opts,kind,'First issue');
  assert(opts.from.split(',').every(id=>index.get(id)?.kinds.includes(kind)));
  assert(Object.keys(formats).some(id=>index.get(id).kinds.includes(kind)));
}
const tool=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-five-'));
try{
  const path=join(root,'local.png');
  writeFileSync(path,Buffer.from('89504e470d0a1a0a','hex'));
  const opts={start:true,embed:true,image:[path],from:'auto'};
  screens(opts);
  assert.deepEqual(new Set(opts.from.split(',')),new Set(['window','showcase','instrument','viewport','measure']));
  const secret='sample-facts-never-cache';
  const base=['product','Freshly roasted coffee with '+secret,'--media','photo','--pool','7','--from','auto','--type'];
  const command=args=>{
    const r=spawnSync(process.execPath,[tool,...args],{cwd:root,windowsHide:true,encoding:'utf8',
      env:{...process.env,TASTE_SKILL_TMP:root,TASTE_SKILL_RECENT:''},timeout:20000});
    assert.equal(r.status,0,r.stderr);
    assert(!r.stdout.includes(secret));
    return r.stdout;
  };
  const draws=[];
  for(let i=0;i<5;i++){
    const draw=JSON.parse(command([...base,'--json']));
    assert.match(printStyles(draw),/--from [a-z-]+ --seed \d+/);
    draws.push(draw.picks[0]);
  }
  for(const key of ['id','lead'])assert.equal(new Set(draws.map(r=>r[key])).size,5,key);
  const recent=readdirSync(root,{recursive:true}).find(file=>file.endsWith('recent.json'));
  assert(recent);
  const file=join(root,recent),before=readFileSync(file,'utf8');
  assert(!before.includes(secret));
  const once=command([...base,'--start','--story','--scene','auto','--seed','501','--json']);
  const p=JSON.parse(once).picks[0];
  assert(readFileSync(join(root,p.start.folder,'opening.html'),'utf8').includes('ts-'));
  assert(readFileSync(join(root,p.story.folder,'sequence.txt'),'utf8').trim());
  assert.equal(readFileSync(file,'utf8'),before);
}finally{rmSync(root,{recursive:true,force:true})}
console.log('ok - '+total+' seeded shortlists, replay, scoped selection, custom artwork and recent history');

// A "tour" of a typeface or a two-day print festival needs no survey,
// stereo visualization or assembly drawing. Keep explicit choices valid.
for(const [kind,facts,media] of [
  ['site','Poster festival. Two inks, printed matter, free entry, screen printing lessons.','type'],
  ['product','Type family for print. A tour of the variable font and a specimen.','type'],
  ['portfolio','Grafikdesign für Bühnen, Plakate und Bücher.','work'],
  ['site','An independent museum of ceramics. Timetable and ticket sales.',undefined]
]){
  const choices=new Set();
  for(let seed=0;seed<64;seed++){
    const menu=style(kind,facts,{seed:seed*239+47,media});
    for(const id of menu.mix){
      assert(!['terrain','model-table','spectrum','exploded'].includes(id),facts+' '+id);
      choices.add(id);
    }
  }
  assert(choices.size>9);
  assert.equal(style(kind,facts,{seed:7,media,from:'terrain'}).picks[0].id,'terrain');
  assert(style(kind,facts+' Layout terrain.',{seed:7,media}).mix.includes('terrain'));
}
assert(style('site','A concertina invitation',{media:'type',seed:22}).mix.includes('foldout'));
for(const [id,facts] of [['terrain','Relief map'],['model-table','Choose a floor plan'],
  ['spectrum','A colour swatch collection'],['exploded','Take apart a hinge']]){
  const row=index.get(id);
  assert(relevance([row],facts,{kind:'site',cues:[]}).score.get(row)>=0);
}
console.log('ok - reserve specialist media for matching subjects or explicit directions');

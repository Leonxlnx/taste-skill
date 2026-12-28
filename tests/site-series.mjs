// node tests/site-series.mjs
// Test the sequence the agent reads, including a change of order in the editor.
import assert from 'node:assert/strict';
import { editions, changes, editionFor, series } from '../skills/taste-skill/scripts/lib/series.mjs';
import { pageFiles, patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { style } from '../skills/taste-skill/scripts/style.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { pageDraw } from '../skills/taste-skill/scripts/lib/page-draw.mjs';

const all=new Set();
const moves=new Set();
const paths=new Set();
const headings=new Set();
const endings=new Set();
const turns=new Set();
const lastTwo=new Set(),uses=new Map();
for(const [allowed,name,thread,cut] of editions){
  const words=cut.split(' ');
  assert.match(allowed,/^[pwfmtudx]+[2-9]?$/);
  assert.match(name,/^[a-z]+$/);
  assert(thread.length>10);
  assert(words.length>=10&&words.length<=15,name);
  assert.equal(new Set(words).size,words.length,name+' repeats a change');
  for(const word of words){
    assert(Object.hasOwn(changes,word),word);
    moves.add(word);
    assert(!/\b(dust|particle|fade|slide in)\b/i.test(changes[word]));
  }
  assert(!paths.has(cut));
  paths.add(cut);
  headings.add(words[0]);
  const tail=words.at(-1);
  endings.add(tail);
  uses.set(tail,(uses.get(tail)||0)+1);
  lastTwo.add(words.slice(-2).join(' '));
  turns.add(words.slice(3,6).join(' '));
}
assert.deepEqual(moves,new Set(Object.keys(changes)));
assert.equal(new Set(editions.map(r=>r[1])).size,editions.length);
assert(editions.length>=40);
// A diverse list of names can still send every site back to the hero.
assert(Math.max(...uses.values())<=Math.ceil(editions.length/10));
assert(lastTwo.size>=editions.length*.95);
assert(headings.size>=15&&endings.size>=8&&turns.size>=editions.length*.85);
const brief='A ceramic studio with visiting hours. Do not copy PrivateNameHere.';
const first={kind:'portfolio',seed:42};
for(const media of ['photo','work','film','model','type','ui','data',undefined]){
  for(const views of [1,2,3,4,6]){
    const opts={media,views,summary:brief,pace:'showcase'};
    const pick=editionFor(first.kind,opts);
    const fits=editions.filter(([set])=>set.includes(media?.[0]??'x')&&Number(set.match(/\d/)?.[0]??1)<=views);
    assert(fits.length>=5);
    const tails=new Map();
    const short=new Set();
    for(const row of fits){
      const keys=row[3].split(' ');
      const last=keys.at(-1);
      tails.set(last,1+(tails.get(last)??0));
      short.add([keys[0],keys[3],keys.at(-4),last].join(' '));
    }
    assert(Math.max(...tails.values())<=Math.ceil(fits.length/4),media+' '+views);
    assert.equal(short.size,fits.length,media+' repeats a short sequence');
    const found=new Set();
    for(let i=0;i<512;i++){
      const seed=Math.imul(i+1,0x9e3779b9)>>>0;
      const r=editions[pick(seed)-1];
      assert(fits.includes(r));
      const data=series({...first,seed},opts);
      assert(data.show);
      assert.equal(data.name,r[1]);
      assert.equal(data.keys.join(' '),r[3]);
      assert(!JSON.stringify(data).includes('PrivateNameHere'));
      all.add(r[1]);found.add(r[1]);
    }
    assert.equal(found.size,fits.length,media+' '+views);
  }
}
assert.equal(all.size,editions.length);
const opts={media:'photo',views:6,summary:brief};
const bold=series(first,{...opts,pace:'showcase'});
for(const mod of [{pace:'calm'},{pace:'still'},{summary:'restrained photography'},{scene:'off'}]){
  assert(!series(first,{...opts,...mod}));
}
for(const mod of [{kind:'dashboard'},{still:true},{custom:true}]){
  assert(!series({...first,...mod},{...opts,pace:'showcase'}));
}
assert.deepEqual(series(first,{...opts,summary:'Cinematic tour'}),bold);
assert.deepEqual(series(first,{...opts,summary:'Awwwards site'}),bold);
assert.equal(series(first,{...opts,summary:'Showcase my work'}).keys.length,4);
assert.equal(series(first,{...opts,summary:'cinematic',pace:'normal'}).keys.length,4);
const flags={media:'photo',story:true,type:true,from:'auto',views:6,seed:42,pace:'showcase'};
const draw=pageDraw('portfolio',brief,flags);
const picks=style('portfolio',brief,flags).picks;
const [p]=picks;
const config={...draw.options(p),pace:flags.pace};
const book=plan(p.kind,p.id,config);
book.series=series(book,config);
assert(book.series.show);
assert(!plan(p.kind,p.id,config).still);
assert(plan(p.kind,p.id,{...config,pace:'still',scene:'off'}).still);
for(const steps of [book.steps,book.steps.slice().reverse(),book.steps.slice(1,4)]){
  // Match the editor which reindexes the selected step on reorder.
  const target=Math.max(0,steps.indexOf(book.steps[book.target]));
  const {text,html,css}=pageFiles({...book,steps,target},patterns);
  let index=-1;
  for(const cue of book.series.cues){
    const at=text.indexOf(cue);
    assert(at>index&&text.lastIndexOf(cue)===at,cue);
    assert(!html.includes(cue)&&!css.includes(cue));
    index=at;
  }
}
for(const [kind,summary,media] of [
  ['software','Request profiler with a sample and a free trial','ui'],
  ['portfolio','Landscape photos and prints','photo'],
  ['product','A programmable keyboard with three layers','model'],
  ['site','Experimental type foundry','type']
]){
  const options={story:true,type:true,from:'auto',seed:99,media,count:5,pace:'showcase'};
  if(media==='photo')options.views=5;
  const choose=editionFor(kind,options);
  const batch=style(kind,summary,options).picks;
  assert.equal(batch.length,5);
  assert.equal(new Set(batch.map(item=>choose(item.seed))).size,5,kind+' repeats in one batch');
  for(const item of batch){
    const replay=style(kind,summary,{...options,count:1,seed:item.seed,from:item.id,at:item.position}).picks[0];
    assert.equal(choose(replay.seed),choose(item.seed));
  }
}
console.log('ok - '+all.size+' coordinated editions and '+moves.size+' changes, media fit, pace, replay, private editor and batch diversity');

for(const media of ['model','ui','data','film','work','photo','type',undefined]){
  const pick=editionFor('software',{media,views:6,pace:'showcase'});
  const used=new Set();
  for(let seed=0;seed<256;seed++){
    const [,name]=editions[pick(seed)-1];
    assert(['transaction','exception','revision','console','history','pipeline'].includes(name),name);
    used.add(name);
  }
  assert.equal(used.size,6);
}

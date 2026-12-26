// Run from the repository with node tests/field/page-formats.mjs.
// Check campaigns and task pages separately. Count rendered geometry on
// both screens. Two names for the same shape count as one.
import assert from 'node:assert/strict';
import {formats,pages,photoOrders,photoSequence,photoEditions} from '../../skills/taste-skill/assets/sequence/pages.mjs';
import {scale,opening,transitions} from '../../skills/taste-skill/assets/sequence/weights.mjs';
import {patterns,composition,pageFiles} from '../../skills/taste-skill/scripts/lib/story-sequence.mjs';
import {plan} from '../../skills/taste-skill/scripts/story.mjs';
import {styles} from '../../skills/taste-skill/scripts/lib/style-catalogue.mjs';
import {pageDraw} from '../../skills/taste-skill/scripts/lib/page-draw.mjs';
import {hash} from '../../skills/taste-skill/scripts/lib/style-random.mjs';

const grid=s=>{
  const rows=s.split('/');
  const parts=[...new Set(s.replace(/[./]/g,''))].sort();
  for(const area of parts){
    const cuts=rows.map((r,i)=>r.includes(area)?[i,r.indexOf(area),r.lastIndexOf(area)]:null).filter(Boolean);
    assert.equal(cuts.at(-1)[0]-cuts[0][0]+1,cuts.length,s);
    for(const [i,l,r] of cuts){
      assert(l===cuts[0][1]&&r===cuts[0][2],s);
      assert.equal(rows[i].slice(l,r+1),area.repeat(r-l+1),s);
    }
  }
  assert(rows.every(q=>q.length===rows[0].length&&/^[TCWDL.A]+$/.test(q)),s);
  return parts;
};

assert(Object.keys(formats).length>=50);
for(const [id,[kind,tip,large,small,css]] of Object.entries(formats)){
  assert(!Object.hasOwn(patterns,id));
  // Center the copy alone. Shrink-wrapped media loses its intended size
  // before the source has decoded and for responsive pictures.
  assert(!/justify-items:\s*(center|start|end)/.test(css),id);
  assert.deepEqual(grid(large),grid(small),id);
  assert(!['open','finish','bento','rows'].includes(kind));
  assert(!/--|[<>]/.test(tip));
  assert(!/url\(|@import|writing-mode|(?:border|inset)-(?:right|left)|rotate\(|javascript:|<\//.test(css));
  const size=large.split('/')[0].length;
  if(size!==6)assert(css.includes('repeat('+size+',minmax(0,1fr))'),id);
  for(const w of large.matchAll(/W+|D+/g))assert(w[0].length/size>=.32,id);
  const own={kind:'site',custom:true,calm:true,steps:[{part:'open',label:'Name',proof:'Start'},{part:kind,pattern:id,label:'Note',proof:'<private>'},{part:'finish',label:'Go',proof:'End'}]};
  const page=pageFiles(own,formats);
  assert(page.text.includes(tip));
  assert(!page.html.includes('private'));
  assert(!page.css.includes('&'));
}

assert(scale.length>=4);
for(const row of scale)assert(row.length===3&&row.every(x=>Number.isFinite(x)&&x>=0&&x<=4));
for(const p of [opening,...transitions.flat()]){
  assert(p.length===scale.length&&p.every(x=>Number.isSafeInteger(x)&&x>0));
  assert(Math.abs(p.reduce((a,b)=>a+b)-1024)<7);
}

const probes=[
 ['software','ui','Web data API with an interactive sample, filters, fields, usage and pricing','open pair work wide detail spread rows finish'],
 ['product','photo','Handmade rucksack, choose a volume and a fabric','open edge work aside detail wide pair finish'],
 ['portfolio','work','Architecture studio and public commissions','open spread detail pair wide edge detail shelf rows finish'],
 ['place','photo','Hill hotel, compare rooms, outlook and rates','open wide detail edge shelf aside rows finish'],
 ['site','type','Type foundry with a reading sample and a specimen','open work wide shelf aside pair detail spread rows finish']
];
let n=0,history=0;
const distinct=new Set(),recipes=new Set(),all=new Set();
for(const [kind,media,summary,layout] of probes){
 const slots=layout.split(' ').map((part,i)=>({part,label:'Part '+i,proof:'<private>'}));
 const seen=new Set(),frequency={};
 const opts={media,views:6,pace:'showcase'};
 for(let i=0;i<96;i++){
   const seed=Math.imul(i+11,2166136261)>>>0;
   const steps=composition(slots,kind,seed);
   const book={kind,id:'sample',seed,steps};
   const updated=structuredClone(book),replay=structuredClone(book);
   const table=pages(updated,patterns,opts)||patterns;
   pages(replay,undefined,opts);
   assert.deepEqual(updated,replay);
   for(let j=0;j<steps.length;j++){
    const step=updated.steps[j];
    assert.deepEqual({...step,pattern:steps[j].pattern},{...steps[j],pattern:steps[j].pattern},'only the format may change');
    if(step.pattern&&step.pattern!==steps[j].pattern){
      distinct.add(step.pattern);
      assert.equal(table[step.pattern][0],steps[j].part);
      const key=j+' '+step.pattern;
      frequency[key]=(frequency[key]||0)+1;
    }
   }
   const order=updated.steps.slice(1,-1).map(s=>table[s.pattern].slice(2,4).join(' ')).join('|');
   seen.add(order);
   recipes.add(order);
   n++;
 }
 assert(seen.size>76,kind+' variety '+seen.size);
 assert(Math.max(...Object.values(frequency))<56,kind+' frequency');
 const flags={story:true,media,pace:'showcase'};
 if(['photo','work'].includes(media)) {flags.views=6;flags.scene='auto'}
 const eligible=styles.filter(s=>s.kinds.includes(kind));
 for(const row of eligible){
   // The recent-history picker is enabled only for a single draw.
   const engine=pageDraw(kind,summary,flags,pages);
   const b=plan(kind,row.id,{summary,seed:7221,media,pace:'showcase'});
   const opt=engine.options({id:row.id,seed:b.seed,task:b.task});
   const book=plan(kind,row.id,opt);
   const before=structuredClone(book);
   const table=opt.pages(book,undefined,opt)||patterns;
   for(const [i,step] of book.steps.entries()){
     if(!i||step.linked||i===book.target&&book.scene||['bento','rows','finish'].includes(step.part))assert.deepEqual(step,before.steps[i]);
     if(step.pattern)assert(table[step.pattern]);
   }
   const content=pageFiles(book,table);
   assert(!content.css.includes('undefined'));
   all.add(row.id);
   if(engine.judge){
     const result=engine.judge(row.id,b.task,[]).record(b.seed);
     const visible=book.steps.slice(1,-1).filter((s,j)=>!s.linked&&(!book.scene||j+1!==book.target));
     for(const [i,s]of [visible[0],visible.at(-1)].entries())if(s){
       assert.equal(result[i+4]>>8,(1+hash(s.pattern)%65535)%256,kind+' '+row.id);
       history++;
     }
   }
 }
}
assert(distinct.size>38);
for(const sample of [{kind:'site',custom:true},{kind:'dashboard'}]){
 const original={...sample,steps:Array(10).fill({part:'wide',pattern:'offset'})};
 const copy=structuredClone(original);
 assert.equal(pages(copy),undefined);
 assert.deepEqual(copy,original);
}
console.log('ok -',Object.keys(formats).length,'formats,',n,'seeded books,',recipes.size,'pairs of sizes,',history,'history matches,',all.size,'styles');

// A fixed photo story stays identical in meaning and in reading order
// when the layout changes. No need to invent a third photo or another note.
const clean=Object.freeze(['heading work','work other','work context','work']);
const choices=new Set(),positions=[],headings=[];
for(let seed=0;seed<144;seed++){
  const first=photoSequence(clean,{seed});
  assert.deepEqual(first,photoSequence(clean,{seed}));
  positions.push(first.groups[0].mirror);
  headings.push(first.groups[0].layout);
  const plans=first.groups.map(group=>formats[group.layout]||patterns[group.layout]);
  choices.add(plans.map(p=>p[2]).join('|'));
  assert.deepEqual(first.groups.map(g=>g.slots.join(' ')),clean);
}
assert(choices.size>58);
// Try a numbered comparison sheet. Detect a whole row fixed to one
// side as well as a row with many names but only one starting treatment.
for(const start of [0,48,96]){
 const span=positions.slice(start,start+48);
 const side=span.filter(Boolean).length;
 assert(side>10&&side<38);
 assert(span.filter((v,i)=>v===span[i-1]).length<36);
 assert(new Set(headings.slice(start,start+48)).size>=4);
}
assert(headings.filter((x,i)=>x===headings[i-1]).length<50);
assert(Object.isFrozen(photoOrders));
for(const overlap of [false,true]){
 for(const seed of [0,1,926,0xffffffff]){
  const trial=photoSequence(photoOrders,{seed,overlap});
  const media=trial.groups.flatMap(g=>g.slots);
  const tags=Array.from(trial.html.matchAll(/class="(work|other|heading|context)"/g),m=>m[1]);
  assert.deepEqual(media,tags);
  assert.deepEqual(trial.groups.map(g=>g.slots.join(' ')),photoOrders);
  assert(!trial.css.includes('undefined'));
  assert(!trial.css.includes('&'));
  assert(!trial.html.includes('<button'));
  assert(!trial.html.includes('<a '));
  if(!overlap)assert(!/isolation:isolate|margin-inline:-|inset-block-start/.test(trial.css));
 }
}
assert(photoOrders.length>=12);
const wild=photoSequence(clean);
assert.deepEqual(wild,photoSequence(clean,{seed:wild.seed}));
for(const seed of [0x100000000,NaN,'4',1.25,Infinity,-1,null])assert.throws(()=>photoSequence(clean,{seed}));
for(const rows of [[],Array(41).fill('work'),['heading'],['work work'],['work <script>'],['constructor'],['__proto__'],'work',null])assert.throws(()=>photoSequence(rows));
assert.throws(()=>photoSequence(clean,{overlap:'yes'}));
console.log('ok -',photoOrders.length,'fixed reading orders,',choices.size,'arrangements with the same five photos and same words');

for(const seed of [0,73,9771,0xfffffffd]){
  const sheet=photoEditions(clean,{seed});
  assert.equal(sheet.length,5);
  assert.deepEqual(sheet[0],photoSequence(clean,{seed}));
  assert.deepEqual(sheet,photoEditions(clean,{seed}));
  assert.deepEqual(sheet.map(s=>s.seed),[0,1,2,3,4].map(n=>(seed+n)>>>0));
  for(const sample of sheet){
    assert.deepEqual(sample.groups.map(g=>g.slots.join(' ')),clean);
  }
  assert(new Set(sheet.map(s=>s.groups.map(g=>g.layout).join('/'))).size>2);
}
for(const count of [NaN,0,-1,'1',17])assert.throws(()=>photoEditions(clean,{count}));
for(const [kind,media,summary]of probes){
  const flags={story:true,media,pace:'showcase',count:5};
  const go=pageDraw(kind,summary,flags,pages);
  const also=pageDraw(kind,summary,flags,pages);
  const opts=Array.from({length:5},(_,i)=>go.options({id:'salon',seed:i+4836,task:'page'}));
  assert.equal(opts[0].cuts.size,0);
  assert.equal(opts[0].cuts,opts[4].cuts);
  assert.notEqual(opts[0].cuts,also.options({id:'salon',seed:4836,task:'page'}).cuts);
  const run=o=>{
    const seed=o.seed;
    const steps=composition('open edge pair wide detail aside work rows finish'.split(' ').map(part=>({part})),kind,seed);
    const book={kind,steps,seed,target:3,move:'test'};
    const bank=o.pages(book,undefined,o)||patterns;
    return pageFiles(book,bank).css;
  };
  const draft=opts.map(run);
  assert.deepEqual(draft,opts.map(run));
  assert.equal(opts[0].cuts.size,5);
}
console.log('ok - five choices in one draw share only temporary layout data, never another draw');

{
  // Disproportionate views of the same subject should be a choice.
  // Count areas, independently of names and orientation. Only compare
  // pictures that can actually stand next to each other on a wide grid.
  const table={...formats,...patterns};
  const ids=g=>g.map(p=>p.layout).join(',');
  const ratio=Object.freeze([1.66, .64, 1.77, 1.5, 1.66]);
  let printed=0;
  const measured=new Set();
  const risk=trial=>{
    let misses=0,i=0;
    for(const group of trial.groups){
      const shape=table[group.layout][2].split('/');
      const heights=[];
      for(const slot of group.slots){
        if(!['work','other'].includes(slot))continue;
        const letter=slot==='work'?'W':'D';
        const width=Math.max(...shape.map(row=>row.split(letter).length-1))/shape[0].length;
        const height=width/ratio[i++];
        if(width*height<.075||height>.82)misses++;
        heights.push(height);
      }
      if(heights.length===2&&shape.some(r=>r.includes('D')&&r.includes('W'))&&
        Math.max(...heights)>2.3*Math.min(...heights))misses++;
    }
    assert.equal(i,5);
    return misses;
  };
  let before=0,after=0;
  for(let n=0;n<48;n++){
    const seed=53+97*n;
    const free=photoSequence(clean,{seed});
    const fit=photoSequence(clean,{seed,ratios:ratio});
    before+=risk(free);
    after+=risk(fit);
    measured.add(ids(fit.groups));
    assert.deepEqual(fit.groups.map(g=>g.slots.join(' ')),clean);
    assert.deepEqual(photoSequence(clean,{seed}),free);
    printed++;
  }
  assert(after<before*.7);
  assert(measured.size>=16);
  const five=photoEditions(clean,{seed:90,ratios:ratio});
  assert.deepEqual(five[0],photoSequence(clean,{seed:90,ratios:ratio}));
  assert.deepEqual(five,photoEditions(clean,{seed:90,ratios:ratio}));
  for(const ratios of [null,1,[1],Array(6).fill(1),[1,-1,1,1,1],[0,1,1,1,1],[1,'2',3,4,5],[1,1,1,1,NaN],[1,1,1,1,Infinity]]){
    assert.throws(()=>photoSequence(clean,{ratios}));
  }
  console.log('ok -',printed,'measured sets,',before,'unfitted and',after,'fitted size warnings,',measured.size,'distinct arrangements');
}

// Compare the visible openings after the hero. A mirror, different
// margins or a different title on the same arrangement is not a new idea.
{
 const silhouette=span=>{
   const rows=span.split('/');
   const width=Math.max(...Array.from(span.matchAll(/W+|D+/g),m=>m[0].length),0);
   const paired=rows.some(r=>r.includes('D')&&r.includes('W'))?2:+span.includes('D');
   const side=rows.some(r=>/[WD]/.test(r)&&/[TCA]/.test(r));
   return [Math.round(4*width/rows[0].length),paired,side,/[WD]/.test(rows[0]),/[WD]/.test(rows.at(-1))].join(':');
 };
 let repeats=0,repeatPair=0,sets=0;
 for(const [kind,media,,layout]of probes){
  const parts=layout.split(' ').map(part=>({part}));
  for(let i=0;i<16;i++){
   const cuts=new Map(),first=new Set(),second=new Set();
   for(let j=0;j<5;j++){
    const seed=(Math.imul(i+79,16387)+j)>>>0;
    const steps=composition(parts,kind,seed);
    const table=pages({kind,seed,steps},patterns,{media,cuts,views:6,pace:'showcase'})||patterns;
    const [a,b]=steps.slice(1,3).map(s=>silhouette(table[s.pattern][2]));
    first.add(a);
    second.add(a+' '+b);
   }
   if(first.size<5)repeats++;
   if(second.size<5)repeatPair++;
   sets++;
  }
 }
 assert(repeats<sets*.65,'the first flexible arrangements still look alike');
 assert(repeatPair<sets*.11,'the same two arrangements keep leading the page');
 console.log('ok -',sets,'sets of five, repeated starts in',repeats,'repeated first pairs in',repeatPair);
}

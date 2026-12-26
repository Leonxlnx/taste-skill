// A single commission at full page scale, including matched fictional work.
import assert from 'node:assert/strict';
import { production } from '../skills/taste-skill/assets/identity/production.mjs';
import { assign } from '../skills/taste-skill/assets/identity/direction.mjs';
import { sampleFor } from '../skills/taste-skill/scripts/lib/samples.mjs';
import { evidence } from '../skills/taste-skill/assets/identity/work.mjs';
const brief={kind:'software',id:'shelf'};
const opts={media:'ui',pace:'showcase'};
const motions=new Set();
for(const [summary,key,n] of [
  ['coding agent editor, test an edit to a web project','revision',8],
  ['browser for research across tabs, cite the matching quotes','citation',8],
  ['AI research lab, reconstruct the sound effects of silent films','sync',8],
  ['inference provider for developers, per-token costs','compute',8],
  ['music practice, play and slow a song, loop a phrase','sound',8],
  ['museum digitization, public domain artwork, align captures, publish catalog metadata','archive',4],
  ['monitoring for cron jobs and worker health','monitoring',4],
  ['a 3D engine for building geological slices','software',8]
]){
  const shot=['revision','citation','sync'].includes(key);
  const items=new Set();
  for(let seed=0;seed<100;seed++){
    const sample=shot?sampleFor('use/'+key,seed%32):undefined;
    const job={...brief,sample,seed};
    const args={...opts,summary:summary+' doNotPrintMyText'};
    const a=assign(job,args);
    assert.deepEqual(assign(job,args),a);
    assert(a.move.length<340&&!/[<>;:\x00-\x1F]|doNotPrintMyText/.test(a.move),a.move);
    const start=shot?evidence(sample,seed)+' ':'';
    assert(a.move.startsWith(start),key);
    if(key!=='software'){
      assert(a.production?.startsWith(start),key);
      assert(a.production.length<430&&!/[<>;:\x00-\x1F]|doNotPrintMyText/.test(a.production),a.production);
    }else assert(!a.production);
    if(shot)assert(!assign({...job,sample:undefined},args).production);
    if(!shot)assert(!assign(job,{...args,image:'existing.jpg'}).production);
    items.add(a.move.slice(start.length));
    for (const extra of [{pace:'still'},{pace:'calm'},{scene:'off'}]) assert(!assign(job,{...args,...extra}));
    assert(!assign({...job,kind:'dashboard'},args));
  }
  assert.equal(items.size,n,key);
  for(const item of items){
    assert(!motions.has(item),'collision: '+key+' '+item);
    motions.add(item);
  }
  if(key==='compute'||key==='monitoring'){
    const proof=assign({...brief,seed:4},{...opts,summary:key==='compute'?'Compute, GPU models and pricing':'Uptime for a local service'});
    assert(items.has(proof.move),summary);
  }
}
console.log('Page commissions:',motions.size,'different treatments, 800 replay checks.');

const pictures = new Set();
function checkArt(idea){
  assert(idea&&idea.length<=320,idea);
  assert(!pictures.has(idea)&&!/[<>;:\x00-\x1F]|https?\b/i.test(idea),idea);
  pictures.add(idea);
}
for (const name of ['revision','sync','citation']) {
  for (let i=0;i<32;i++){
    const sample=sampleFor('use/'+name,i);
    checkArt(production('software',sample,undefined,1,' '));
    assert.equal(production('software',sample,undefined,1,' '),
      production('software',sampleFor('use/'+name,i+32),undefined,2,' '));
  }
}
for(const name of ['place','portfolio','product','compute','sound','monitoring','archive']){
  const n=name==='monitoring'||name==='archive'?4:8;
  const job=['place','portfolio','product'].includes(name)?undefined:name;
  for(let i=0;i<n;i++)checkArt(production(job?'software':name,undefined,job,i,' hotel '));
}
assert.equal(pictures.size,144);
assert(!production('place',null,undefined,3,' print museum '));
assert(!production('software','untrusted sample',undefined,3,' fictional '));
assert(!production('dashboard',null,undefined,3,' '));
console.log('Verified',pictures.size,'production ideas and matched work');

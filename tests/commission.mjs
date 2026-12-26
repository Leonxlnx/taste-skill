// A single commission at full page scale, including matched fictional work.
import assert from 'node:assert/strict';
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

// Alternative middle acts. Digits refer to the author's source order,
// before topic-specific additions. Keep the chosen entrance, its credit
// and the decision. Rebind the pairs after a cut. Never shuffle panels.
import './help.mjs';
import { hash } from './style-random.mjs';

// Travel from place, day or offer. Follow one choice through to the cost.
export const cuts={
  onsite:'1263457 1264537 3126457 3451267 4512637 4531267',
  journey:'134256 342156 345126 234156',
  room:'125346 341256 534126',
  transit:'1253467 5126347 5341267 6123457',
  programme:'145236 231456 451236',
  lineup:'124536 345126 453126',
  class:'124536 345126 453126',
  edition:'124536 345126 453126',
  issue:'1245367 1263457 3451267 3126457 4531267 4512637',
  essay:'1263457 3451267 3126457 4531267 4512637',
  station:'1456237 1235647 4235617 5623417',
  table:'145236 452316 314526',
  slot:'142356 423156 341256 341526',
  // Show the changed record first, follow its source back to the trial,
  // or start with a constraint and test the same case against it.
  exchange:'132546 132645 213645 213546 621345 613254',
  // A missed check only makes sense next to the expected run.
  // Read two spans on one clock before diagnosing a wait.
  heartbeat:'341256 351246 123546 125436 412536 453126',
  latency:'125346 124536 351246 341256 431256 451236',
  artwork:'1253467 1263457 3451267 3461257 5341267 5634127',
  lookup:'124356 341256 451326',
  Decision:'123645 126345 312645 361245 631245',
  Result:'123645 126345 213645 216345 612435',
  Handoff:'132456 231456 321456',
  // Work, context and scale. The full index can be the way in or the
  // reveal after a detail. Keep contact and fulfilment downstream.
  Selection:'1235467 1253467 3512467 3125467 5312467',
  Practice:'123546 512436 231546',
  Exhibition:'1253467 1234657 3412657 3451267 5341267',
  Work:'123546 312546 512436',
  Offer:'125346 451326 512436',
  Object:'125346 123546 351246 531246',
  Range:'124356 241536 412536',
  Edition:'124536 134526 345126 451326 453126',
  Stay:'124536 412536 541326',
  Place:'125346 312546 512436',
  Subject:'123546 231546 623415',
  Purpose:'124536 345126 453126',
  Making:'123546 231546 623145',
  Outcome:'123645 612453 512634'
};

export function replay(path,seed){
  const {key,order,pairs,steps}=path;
  if(!order||!key)return path;
  const name=key.includes('-')?key.split('-').at(-1):key;
  const set=cuts[name];
  if(!set)return path;
  const other=set.split(' ').filter(x=>x[0]===order[0]&&x.length===order.length&&x!==order);
  if(!other.length)return path;
  const index=hash('act/'+key+'/'+seed)%(other.length+1);
  if(!index)return path;
  const next=other[index-1],sequence=[steps[0]];
  for(const id of next){
    const row=steps[order.indexOf(id)+1];
    delete row.bond;
    sequence.push(row);
  }
  sequence.push(steps.at(-1));
  for(const link of pairs.split(' ')){
    const i=next.indexOf(link)+1;
    if(i)sequence[i].bond=pairs.startsWith(link)?2:1;
  }
  return {...path,steps:sequence,order:next};
}

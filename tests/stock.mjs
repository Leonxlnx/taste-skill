// Match the assembled page to its inputs. Count img elements, including shots
// inside linked chapters. Replay automatic cameras as resolved by style.mjs.
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { style } from '../skills/taste-skill/scripts/style.mjs';
import { patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';
import { chapterFiles } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { chooseScene, sceneFiles } from '../skills/taste-skill/scripts/lib/scene.mjs';
import { index } from '../skills/taste-skill/scripts/lib/style-catalogue.mjs';

const cache=new Map();
const get=(key,fn)=>{
  if(!cache.has(key))cache.set(key,fn());
  return cache.get(key);
};
function shots(book){
  const {scene,chapter,seed}=book;
  const n=book.sceneViews??book.views;
  const layout={
    ...(scene&&get(scene+'/'+n,()=>sceneFiles(scene,n,undefined,seed))),
    ...(chapter&&get(chapter,()=>chapterFiles(chapter)))
  };
  const page=assemble(book,patterns,layout);
  assert(!page.html.includes('PrivateMarker'));
  return (page.html.match(/<img\b/g)??[]).length;
}

let count=0;
const cameras=new Set(), chapters=new Set();
for(const [kind,id,subject,media] of [
  ['place','salon','Lake hotel rooms to book','photo'],
  ['place','courtyard','Cooking school and tickets','photo'],
  ['place','horizon','Cinema screenings today','photo'],
  ['product','light','Olive oil and recipes','photo'],
  ['portfolio','mosaic','Exhibition poster series','work'],
  ['portfolio','horizon','Architecture practice','photo']
]){
  const summary=subject+' PrivateMarker';
  for(let views=1;views<=10;views++){
    for(let seed=0;seed<24;seed++){
      const options={summary,views,media,seed,scene:'auto',story:true};
      const a=plan(kind,id,options);
      const scene=chooseScene(kind,options)({task:a.task,id,seed});
      const b=plan(kind,id,{...options,scene,autoScene:true});
      assert.deepEqual(a,b);
      assert.deepEqual(plan(kind,id,{...options,chapter:'auto'}),a);
      const used=shots(b);
      assert(used<=views,[id,views,seed,b.scene,b.chapter,used].join('/'));
      if(views>=5)assert(used<=views-(index.get(id).multiple?2:1));
      if(b.scene)cameras.add(b.scene);
      if(b.chapter)chapters.add(b.chapter);
      count++;
    }
  }
  const solo=style(kind,summary,{seed:92,views:1,media,from:'auto',count:3});
  for(const p of solo.picks)assert(!index.get(p.id).multiple);
  const empty=plan(kind,id,{summary,seed:9,autoScene:true});
  assert.equal(shots(empty),0);
}
for(const scene of ['wall','cut','pairing','curtain','mapfold','loupe'])assert(cameras.has(scene),scene);
for(const chapter of ['reel','field','drift','prints'])assert(chapters.has(chapter),chapter);
for(const scene of ['cut','wall']){
  const book=plan('portfolio','horizon',{seed:15,media:'work',scene,views:7});
  assert.equal(shots(book),7);
  assert(!book.chapter);
}
console.log('ok -',count,'page plans fit their existing pictures. Named galleries retain the set.');

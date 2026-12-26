// Keep the working scale and the actual interior choices in view when
// the agent writes its own framework components instead of importing HTML.
import assert from 'node:assert/strict';
import { pageFiles,patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { printStyles } from '../skills/taste-skill/scripts/style.mjs';

const book={kind:'software',still:true,turn:'Show the exception.',steps:[
  {}, ...['surface','hinge','offset','rise','receipt'].map(pattern=>({pattern}))
]};
const used=pageFiles(book,patterns,{use:{2:'An existing film'},head:'',light:-1,to:-1});
assert.deepEqual(used.preview,[
  'piece-2  '+patterns.surface[1],'piece-4  '+patterns.offset[1],'piece-5  '+patterns.rise[1]
]);
for(const line of used.preview)assert(used.html.includes('<!-- '+line.split('  ')[1]+' -->'));
const plain=pageFiles({...book,steps:[{}, {pattern:'close'}]},patterns);
assert.deepEqual(plain.preview,[]);
const pick={kind:'software',phone:'Test.',type:{title:715},start:{cue:'',folder:'start'},story:{cue:'This page.',folder:'page'}};
const show=extra=>printStyles({picks:[{...pick,...extra}]});
assert(show({}).includes('.ts-subhead'));
for(const extra of [{kind:'dashboard'},{start:null},{story:null},{type:null}])
  assert(!show(extra).includes('.ts-subhead'));
console.log('ok - preview only built pieces, ordinary scale on full type starts');

// What reaches the agent should mirror the structure of the rendered file,
// including pieces with no heading. Don't insert a heading for every task.
import assert from 'node:assert/strict';
import { pageFiles,patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { printStyles } from '../skills/taste-skill/scripts/style.mjs';

const book={kind:'software',still:true,turn:'Show the exception.',steps:[
  {}, ...['surface','hinge','offset','rise','receipt'].map(pattern=>({pattern}))
]};
const used=pageFiles(book,patterns,{use:{2:'An existing film'},head:'',light:-1,to:-1});
assert.deepEqual(used.preview,[
  'piece-2  work + action','piece-4  heading + work','piece-5  work + other',
  'piece-6  heading + records + action'
]);
const terminal=pageFiles({...book,target:3,closing:'Invite the audience.'},patterns);
assert(!terminal.preview.some(line=>line.startsWith('piece-4 ')));
assert(terminal.preview.some(line=>line.startsWith('piece-3 ')));
const plain=pageFiles({...book,steps:[{}, {pattern:'close'}]},patterns);
assert.deepEqual(plain.preview,['piece-2  context + action']);
for(const pattern of Object.keys(patterns)){
  for(const mirror of [true,false]){
    const files=pageFiles({...book,steps:[{}, {pattern,mirror}]},patterns);
    const slots=[...files.html.matchAll(/^    <\w+ class="(\w+)">/gm)].map(m=>m[1]);
    assert(slots.length>0,pattern);
    assert.deepEqual(files.preview,['piece-2  '+slots.join(' + ')],pattern);
    assert.equal(files.preview[0].includes('heading'),files.html.includes('<h2'),pattern);
  }
}
const pick={kind:'software',phone:'Test.',type:{title:715},start:{cue:'',folder:'start'},story:{cue:'This page.',folder:'page'}};
const show=extra=>printStyles({picks:[{...pick,...extra}]});
assert(show({}).includes('.ts-subhead'));
for(const extra of [{kind:'dashboard'},{start:null},{story:null},{type:null}])
  assert(!show(extra).includes('.ts-subhead'));
console.log('ok - every reading order matches its built slots, with or without a heading');

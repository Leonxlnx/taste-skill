// node tests/page-action.mjs
import assert from 'node:assert/strict';
import { mkdtempSync,readFileSync,rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pageAction } from '../skills/taste-skill/scripts/lib/page-action.mjs';
import { pageDraw } from '../skills/taste-skill/scripts/lib/page-draw.mjs';
import { style,printStyles } from '../skills/taste-skill/scripts/style.mjs';

const all=new Set();
for(const subject of 'print listen review show request table work visit object tool page'.split(' ')){
  for(let n=1;n<=6;n++){
    const id=subject+'-'+n;
    for(const specimen of subject==='print'?[false,true]:[false]){
      const {example,pageAction:action}=pageAction(id,specimen);
      assert(example.startsWith('If the example is open, try '),id);
      assert(action.endsWith('.')&&action.length<210,id);
      assert(!/[|<>]/.test(example+action));
      assert(!all.has(action),action);
      all.add(action);
    }
  }
}
assert.equal(all.size,72);
for(const id of ['desk-1','page-9','print-0','print-4|more','toString-1','constructor-1',42,undefined])
  assert.equal(pageAction(id),undefined);
console.log('ok - 72 distinct actions and no free text in the selector');

const start=process.cwd();
const root=mkdtempSync(join(tmpdir(),'taste-action-'));
try{
  process.chdir(root);
  for(const [kind,subject,media,pace] of [
    ['site','A variable type family for books','type','showcase'],
    ['portfolio','Interiors and architecture','work','calm'],
    ['software','An existing logo. API clients and returned records','ui','still'],
    ['dashboard','Choose a record to edit','data']
  ]){
    const summary=subject+' localTestContent';
    const flags={seed:765,story:true,media,pace,from:'auto'};
    const pick=style(kind,summary,flags).picks[0];
    const {options,build}=pageDraw(kind,summary,flags);
    const opts=options(pick);
    const plan=build(kind,pick.id,{...opts,pace});
    const from=file=>readFileSync(join(plan.folder,file),'utf8');
    assert(!from('index.html').includes('localTestContent'));
    const output=from('sequence.txt');
    assert(!output.includes('localTestContent'));
    if(kind==='dashboard'){
      assert(!pick.pageAction&&!output.includes('Adapt the action'));
      continue;
    }
    assert.equal(pick.pageAction,pageAction(pick.detail.id,!!pick.face).pageAction);
    assert(output.includes(pick.pageAction));
    assert(printStyles({picks:[pick]}).includes(pick.pageAction));
    assert.equal(!!pick.identity,!summary.includes('existing'));
    const replay=style(kind,summary,{...flags,seed:pick.seed,from:pick.id,at:pick.position}).picks[0];
    for(const key of ['pageAction','example','identity'])assert.equal(replay[key],pick[key],key);
  }
}finally{
  process.chdir(start);
  rmSync(root,{recursive:true,force:true});
}
console.log('ok - printed brief, replay, sequence and identity agree');

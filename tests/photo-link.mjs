// node tests/photo-link.mjs
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {detailFiles} from '../skills/taste-skill/scripts/lib/photo-link.mjs';

const options={media:'photo',summary:'project pages </script>'};
for(const skip of [{notes:'a'},{artSet:true},{scene:'off'},{media:'ui'},{media:'type'}])
  assert.equal(detailFiles('site',{...options,...skip}),undefined);
assert.equal(detailFiles('site'),undefined);
assert.equal(detailFiles('dashboard',options),undefined);
const files=detailFiles('portfolio',options);
for(const include of [{media:'work'},{views:2},{summary:'Artist pages'},{summary:'Mehrere Detailseiten'}])
  assert.deepEqual(detailFiles('site',include),files);
assert.match(files['via.css'],/prefers-reduced-motion:no-preference/);
assert.match(files['via.css'],/scripting:enabled/);
assert.doesNotMatch(files['via.js'],/script>|location|fetch\(|preventDefault|pushState|innerHTML/);

function element(key='lake',options={}){
  const values=new Map();
  return {values,dataset:{tsVia:key},style:{
    getPropertyValue:k=>values.get(k)||'',setProperty:(k,v)=>values.set(k,v),removeProperty:k=>values.delete(k)
  },setAttribute:(k,v)=>values.set(k,v),hasAttribute:k=>values.has(k),removeAttribute:k=>values.delete(k),
    naturalWidth:80,complete:true,getBoundingClientRect:()=>({x:20,y:30,width:130,height:90}),...options};
}
const root=element(),events={},display={matches:true};
let pictures=[],paper='rgb(253, 250, 245)',pseudoElement='::view-transition-group(ts-lake)';
const context={innerWidth:390,innerHeight:844,
  document:{documentElement:root,body:{},querySelectorAll:()=>pictures,getAnimations:()=>[{effect:{pseudoElement}}]},
  matchMedia:()=>display,getComputedStyle:el=>el===root?root.style:{backgroundColor:paper,objectFit:el.fit},
  addEventListener:(name,fn)=>{events[name]=fn}};
runInNewContext(files['via.js'],{...context,window:{}});
assert.deepEqual(Object.keys(events),[]);
runInNewContext(files['via.js'],{...context,window:{onpageswap:null,onpagereveal:null}});
assert.deepEqual(Object.keys(events),['pageswap','pagereveal']);
function fire(type='pageswap'){
  const {promise,resolve}=Promise.withResolvers();
  const vt={ready:Promise.resolve(),finished:promise,finish:resolve,skipTransition(){this.skipped=true}};
  events[type]({type,viewTransition:vt});
  return vt;
}
const clear=()=>assert(!root.values.size&&pictures.every(el=>!el.values.size));
for(pictures of [[],[element(),element()],[element('/img')],[element('x'.repeat(64))],[element('x',{complete:false})],
  [element('x',{naturalWidth:0})],[element('x',{checkVisibility:()=>false})],
  [element('x',{getBoundingClientRect:()=>({x:390,y:0,width:140,height:140})})]]){
  assert(fire().skipped);
  clear();
}
// A skipped transition rejects ready even on pageswap, before the
// incoming page prepares any pictures. Do not leak a rejected promise.
for (const type of ['pageswap', 'pagereveal']) {
  pictures=[];
  const {promise, reject}=Promise.withResolvers();
  let called=false;
  events[type]({type,viewTransition:{
    ready:promise,finished:Promise.resolve(),
    skipTransition(){called=true;reject(Error('transition skipped'))}
  }});
  assert(called);
  await new Promise(resolve=>setImmediate(resolve));
  clear();
}
pictures=[element()];
display.matches=false;
assert(fire().skipped);
display.matches=true;
paper='rgba(20, 33, 99, 0.25)';
assert(fire().skipped);
root.style.setProperty('--ts-via-paper','white');
const first=fire();
assert(!first.skipped);
assert.equal(pictures[0].values.get('--ts-via'),'ts-lake');
const next=fire('pagereveal');
first.finish();
await first.finished;
assert(!next.skipped&&root.hasAttribute('data-ts-fly'));
assert.equal(pictures[0].values.get('--ts-via'),'ts-lake');
next.finish();
await next.finished;
assert.equal(root.values.get('--ts-via-paper'),'white');
root.style.removeProperty('--ts-via-paper');
clear();

// One return can contain both a thumbnail and an uncropped photograph.
// Match geometry per pair. Respect existing properties across interrupted visits.
assert.match(files['via.css'],/::view-transition-old\(\.ts-full\)\s*\{opacity:0/);
assert.match(files['via.css'],/::view-transition-new\(\.ts-clip\)[^}]+385ms both/);
const crop=element('portrait',{naturalWidth:1600,naturalHeight:1000,fit:'cover'});
const full=element('landscape',{naturalWidth:1300,naturalHeight:900,fit:'cover'});
const contained=element('uncut',{naturalWidth:1600,naturalHeight:1000,fit:'contain'});
pictures=[crop,full,contained];
paper='rgb(238, 235, 230)';
const leaving=fire();
assert(!crop.values.has('--ts-via-fit'));
const returning=fire('pagereveal');
leaving.finish();
await leaving.finished;
assert.equal(crop.values.get('--ts-via-fit'),'ts-clip');
assert(!full.values.has('--ts-via-fit'));
assert(!contained.values.has('--ts-via-fit'));
returning.finish();
await returning.finished;
clear();
crop.style.setProperty('--ts-via-fit','existing');
const owned=fire('pagereveal');
owned.finish();
await owned.finished;
assert.equal(crop.values.get('--ts-via-fit'),'existing');
crop.style.removeProperty('--ts-via-fit');
clear();

paper='rgb(250, 248, 246)';
pseudoElement='::view-transition-group(root)';
const different=fire('pagereveal');
await different.ready;
assert(different.skipped);
different.finish();
await different.finished;
clear();
console.log('ok - paired photo files, ordinary links, guarded matches and cleanup after overlapping visits');

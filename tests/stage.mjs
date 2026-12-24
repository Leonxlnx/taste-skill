// node tests/stage.mjs [--no-browser]
// Exercise the exact files an agent receives, including the inline study.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { unpack } from './stored-zip.mjs';
import { bundle } from '../skills/taste-skill/scripts/lib/style-export.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { stageFiles } from '../skills/taste-skill/scripts/lib/stage.mjs';
import { changes, editions } from '../skills/taste-skill/scripts/lib/series.mjs';

assert.equal(stageFiles(),undefined);
assert.equal(stageFiles({show:false}),undefined);
for(const keys of [['a','</script>'],null,[],['one'],Array(40).fill('a')])
  assert.throws(()=>stageFiles({show:true,keys}),/stage/);
const keys=['contact','fan','window','wall','compare','pair','lift','stack','poster','full','return'];
const assets=stageFiles({show:true,keys,name:'PrivateTextNeverHere'});
assert.deepEqual(Object.keys(assets).sort(),['Stage.tsx','stage-run.d.mts','stage-run.mjs','stage.css','stage.html']);
const zip=await bundle(assets).arrayBuffer();
assert.deepEqual(unpack(Buffer.from(zip)),assets);
for(const key of ['../Stage.tsx','Stage.tsx.bat','../stage-run.d.mts','stage-run..mts','other.d.mts'])
  assert.throws(()=>bundle({[key]:'private'}),/Unsupported/);
for(const text of Object.values(assets))assert(!/PrivateTextNeverHere|https?:|<iframe/.test(text));
for(const [,,,track] of editions){
  const html=stageFiles({show:true,keys:track.split(' ')})['stage.html'];
  const inline=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert(html.includes('data-ts-track="'+track+'"'));
  assert(html.includes("script-src 'sha256-"+createHash('sha256').update(inline).digest('base64')+"'"));
  new Script(inline);
}
const src=assets['stage-run.mjs'].split('export { stage }')[0];
const compose=new Script(src+';compose;').runInNewContext();
for(const name of Object.keys(changes)){
  for(const n of [1,2,3,5,8,12]){
    for(const narrow of [false,true])for(const lead of [0,n-1]){
      const tiles=Array.from({length:n},(_,i)=>compose(name,i,n,lead,narrow));
      assert(tiles.some(([x,y])=>Math.abs(x)<50&&Math.abs(y)<50),name);
      for(const row of tiles){
        assert(row.length<=11&&row.length>=3&&row.every(Number.isFinite),name);
        const [,,scale,,,,,top=0,right=0,bottom=0,left=0]=row;
        assert(scale>0&&top+bottom<100&&left+right<100,name);
      }
    }
  }
}
console.log('ok - source files, privacy, script policy and all stage positions');

if(!process.argv.includes('--no-browser')){
  const browser=startChrome();
  try{
    await browser.ready;
    const tab=await openTab(browser);
    const resize=(width,height)=>tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))));
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await resize(1280,860);
    const {frameTree}=await tab.call('Page.getFrameTree');
    const page=html=>tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
    await page(assets['stage.html']);
    await tab.evaluate(settle);
    const review=await tab.evaluate(()=>{
      const track=document.querySelector('[data-ts-track]');
      const plate=document.querySelector('[data-ts-planes] > *');
      const slider=document.querySelector('input');
      const at=value=>{
        slider.value=value;
        slider.dispatchEvent(new Event('input'));
        return {key:track.dataset.tsAt, pose:getComputedStyle(plate).transform};
      };
      return [at(0),at(1.3),at(4),at(0),at(slider.max)];
    });
    assert.equal(review[0].key,'contact');
    assert.equal(review[4].key,'return');
    assert.equal(review[0].pose,review[4].pose);
    assert.deepEqual(review[0],review[3]);
    assert.equal(new Set(review.map(r=>r.pose)).size,3);
    await resize(375,812);
    await tab.evaluate(settle);
    assert(await tab.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
    console.log('ok - interactive private study, reversible travel and phone width');

    await tab.close();
    const live=await openTab(browser);
    const {frameTree:tree}=await live.call('Page.getFrameTree');
    const display=(width,height)=>live.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    await display(1280,850);
    const main='<main data-ts-track="grid stack crop"><div data-ts-planes><b>A</b><b>B</b><b>C</b></div>'+
      '<div data-ts-stops><p>First</p><p>Second</p><p>Last</p></div></main>';
    const html='<!doctype html><meta charset="utf-8"><style>'+assets['stage.css']+'</style>'+
      '<body style="margin:0">'+main+'<aside data-ts-track="stack crop"><div data-ts-planes><button>Keep</button></div></aside>'+
      '<script>'+src+';let track=document.querySelector("main");window.framesSeen=[];'+
      'track.addEventListener("taste:frame",e=>framesSeen.push(e.detail));window.run=stage(track);stage(document.querySelector("aside"));</script>';
    await live.call('Page.setDocumentContent',{frameId:tree.frame.id,html});
    await live.evaluate(settle);
    const pose=()=>live.evaluate(()=>{
      const root=document.querySelector('main');
      const panel=root.firstElementChild;
      return [getComputedStyle(panel).position,panel.getBoundingClientRect().top,root.dataset.tsAt??null,
        getComputedStyle(panel.firstElementChild).transform,framesSeen.at(-1)?.lead];
    });
    const row=await pose();
    assert.equal(row[0],'sticky');
    assert.equal(row[2],'grid');
    assert(await live.evaluate(()=>!document.querySelector('aside').hasAttribute('data-ts-live')));
    await live.evaluate(()=>window.scrollTo(0,200));
    await live.evaluate(settle);
    const midway=await pose();
    assert(Math.abs(row[1]-midway[1])<1);
    assert.notEqual(row[3],midway[3]);
    await live.evaluate(()=>{document.querySelector('main').dataset.tsLead=2});
    await live.evaluate(settle);
    assert.equal((await pose())[4],2);
    const media=value=>live.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
    await media('reduce');
    await live.evaluate(settle);
    assert.deepEqual((await pose()).slice(2,4),[null,'none']);
    await media('no-preference');
    await display(360,760);
    await live.evaluate(settle);
    assert.notEqual((await pose())[0],'sticky');
    await live.evaluate(()=>{run.destroy();run.destroy();run.seek(.3);window.scrollTo(0,0)});
    await live.evaluate(settle);
    assert.deepEqual((await pose()).slice(2,4),[null,'none']);
    await live.close();
    console.log('ok - real scroll, fixed view, changed selection, protected controls, reduced motion and cleanup');
  }finally{await browser.close()}
}

// node tests/bend.mjs [--no-browser]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { hinges } from '../skills/taste-skill/assets/continuity/bend.mjs';

const near=(a,b)=>assert(Math.abs(a-b)<.00001,a+' ≠ '+b);
const widths=[57,120.5,83,68.25,300,110.5,150];
const spans=[];
let length=0;
for(const width of widths){spans.push([length,width]);length+=width}
for(const shape of ['arc','pleat','wave','roll'])for(const axis of ['x','y']){
  for(const anchor of [0,.5,1]){
    const panel=hinges(spans,{shape,axis,anchor,angle:83});
    assert.equal(panel.count,widths.length);
    for(const t of [-1,-.2,0,.2,.6,1]){
      const poses=panel.frame(t,.72);
      assert.deepEqual(panel.frame(t,.72),poses);
      let last;
      for(const [i,p] of poses.entries()){
        const [start,w]=spans[i];
        const center=start+w/2;
        const world=n=>[center+p.shift+Math.cos(p.turn)*n,p.depth+Math.sin(p.turn)*n];
        const [x,z]=world(-w/2);
        if(!i&&anchor===0)near(x,0);
        if(!t){near(x,start);near(z,0);near(p.light,1)}
        assert(p.light>=.5&&p.light<1.6);
        assert(p.transform.includes(axis==='x'?'rotateY(':'rotateX('));
        assert(p.transform.startsWith('translate3d('));
        if(last){near(x,last[0]);near(z,last[1])}
        last=world(w/2);
        assert(z<=.00001&&last[1]<=.00001);
        assert(x>=-.00001&&last[0]<=length+.00001);
      }
      if(anchor===1)near(last[0],length);
    }
  }
}

const shared=hinges([[103,90],[0,97],[0,193],[210,120]],{shape:'pleat'});
assert.equal(shared.count,2);
const parts=shared.frame(.7);
near(parts[0].turn,parts[2].turn);near(parts[0].turn,parts[1].turn);
assert.notEqual(parts[1].turn,parts[3].turn);
assert.deepEqual(hinges([]).frame(.5),[]);
for(const opts of [{shape:'stack'},{axis:'z'},{anchor:Infinity},{angle:90}]){
  assert.throws(()=>hinges(spans,opts));
}
for(const spans of [[[NaN,2]],[[0,-2]],[[1,Infinity]]])assert.throws(()=>hinges(spans));
assert.throws(()=>shared.frame(NaN));
console.log('ok - all 144 fold states meet at every seam and stay inside their flat bounds');

if(!process.argv.includes('--no-browser')){
  const src=['bend','cue'].map(file=>readFileSync(new URL('../skills/taste-skill/assets/continuity/'+file+'.mjs',import.meta.url),'utf8')).join('\n')
    .replaceAll('export function ', 'function ');
  const browser=startChrome();
  try{
    await browser.ready;
    const tab=await openTab(browser);
    const settle=()=>tab.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{
      requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)));
    })));
    const quiet=value=>tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
    await quiet('no-preference');
    await tab.call('Emulation.setDeviceMetricsOverride',{width:960,height:720,mobile:false,deviceScaleFactor:1});
    const {frameTree}=await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:
      '<!doctype html><meta charset="utf-8"><style>body{margin:0}section{display:grid;grid-template-columns:repeat(4,1fr);perspective:1600px}'+
      'div{transform-style:preserve-3d;pointer-events:none}button{pointer-events:auto;width:100%;height:100px;border:0;display:block;transform:var(--ts-bend)}'+
      '</style><section>'+'<div><button>Print</button></div>'.repeat(8)+'</section><script type=module>'+src+
      ';window.bend=bend;window.cue=cue;const box=document.querySelector("section");box.children[0].style.setProperty("--ts-light",".83","important");'+
      'window.wall=bend(box,{shape:"pleat",angle:70});wall.seek(.9);</script>'
    });
    await settle();
    const status=async()=>{await settle();return tab.evaluate(()=>{
      const [a,b]=document.querySelectorAll('button');
      const p=a.getBoundingClientRect();
      return [window.wall.count,Math.round(p.left),Math.abs(p.right-b.getBoundingClientRect().left)<.2,
        a.parentElement.style.getPropertyValue('--ts-light'),
        a.parentElement.style.getPropertyPriority('--ts-light')];
    })};
    const initial=await status();
    assert.equal(initial[0],4);assert(initial[1]>200);assert(initial[2]);
    await quiet('reduce');assert.deepEqual(await status(),[4,0,true,'.83','important']);
    await quiet('no-preference');assert.deepEqual(await status(),initial);
    await tab.evaluate(()=>{window.dispatchEvent(new Event('beforeprint'))});
    assert.deepEqual(await status(),[4,0,true,'.83','important']);
    await tab.evaluate(()=>{window.dispatchEvent(new Event('afterprint'))});
    assert.deepEqual(await status(),initial);
    await tab.evaluate(()=>{document.querySelector('section').style.gridTemplateColumns='1fr 1fr'});
    const two=await status();assert.equal(two[0],2);assert(two[2]);
    await tab.evaluate(()=>{
      const host=document.querySelector('section');
      window.taken=host.lastElementChild;
      taken.remove();
    });
    await settle();
    assert.equal(await tab.evaluate(()=>window.taken.style.getPropertyValue('--ts-bend')),'');
    await tab.evaluate(()=>{wall.destroy();wall.seek(.5);wall.refresh();wall.destroy()});
    assert.deepEqual(await status(),[2,0,true,'.83','important']);
    // Starting to click on a moving button must not put its neighbour
    // under the cursor. Exercise hit testing, focus and native activation.
    await tab.evaluate(()=>{
      const view=document.querySelector('section');
      view.style.gridTemplateColumns='repeat(4,1fr)';
      window.hit=[];
      const buttons=[...view.querySelectorAll('button')];
      buttons.forEach((b,i)=>b.onclick=()=>window.hit.push(i));
      window.curve=bend(view,{shape:'pleat',angle:70});
      window.travel=cue(view,t=>curve.seek(.9*(1-t)),{from:[0,0],to:[1,0],protect:'activate'});
    });
    const center=()=>tab.evaluate(()=>{
      const r=document.querySelector('button').getBoundingClientRect();
      return {x:r.x+r.width/2,y:r.y+r.height/2};
    });
    await settle();
    const spot=await center();
    assert(spot.x>240);
    const mouse=type=>tab.call('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...spot});
    await mouse('mousePressed');await settle();
    assert.deepEqual(await center(),spot);
    await mouse('mouseReleased');await settle();
    assert.deepEqual(await tab.evaluate(()=>window.hit),[0]);
    near((await center()).x,120);
    await tab.evaluate(()=>{
      travel.destroy();curve.destroy();
      const host=document.querySelector('section');
      document.activeElement?.blur();
      window.curve=bend(host,{shape:'pleat',angle:70});
      window.travel=cue(host,t=>curve.seek(.9*(1-t)),{from:[0,0],to:[1,0],protect:'activate'});
    });
    await settle();assert.deepEqual(await center(),spot);
    await tab.evaluate(()=>document.querySelector('button').focus());
    await settle();near((await center()).x,120);
    await tab.evaluate(()=>{travel.destroy();curve.destroy()});
    console.log('ok - a folded surface keeps the clicked item under the pointer and settles on keyboard focus');
    await tab.close();
    console.log('ok - projected edges, inherited style cleanup, reflow, DOM changes, reduced motion and print');
  }finally{await browser.close()}
}

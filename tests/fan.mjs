// node tests/fan.mjs [--no-browser]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { frame } from '../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { startChrome,openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';

const js=readFileSync(new URL('../skills/taste-skill/assets/fan/fan.js',import.meta.url),'utf8');
const {css,fragment}=frame('sampler');
new Script(js);
assert.match(fragment,/<taste-fan class="work">/);
assert.match(fragment,/fan\.js/);
assert.match(fragment,/fanchange/);
assert.equal((css.match(/--ts-slot:/g)||[]).length,4);
assert.doesNotMatch(js,/innerHTML|eval\(|http:|https:|window\.on/);
console.log('ok - five static fan positions, local controller and event contract');

async function demo({js,fragment}){
  const root=document;
  root.body.innerHTML=fragment;
  const slot=root.querySelector('taste-fan'), row=root.querySelector('.other');
  const box=e=>e.getBoundingClientRect();
  const next=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const errors=[];
  const fail=(...values)=>{if(errors.length<10)errors.push(values)};
  const frames=[.001,.12,.27,.34,.35,.47,.61,.8,.99];
  let moves=0,poses=0;
  const events=[];
  root.body.addEventListener('fanchange',({detail})=>events.push(detail.index));
  const setup=async ratios=>{
    slot.replaceChildren();
    row.replaceChildren();
    for(const [i,r] of ratios.entries()){
      const img=new Image(1200,r);
      img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="'+r+'"><rect width="100%" height="100%" fill="green"/></svg>');
      img.alt='Print '+i;
      slot.append(img);
      const button=document.createElement('button');
      button.type='button';
      button.textContent='Print '+i;
      row.append(button);
    }
    await Promise.all([...slot.children].map(c=>c.decode()));
    await next();
  };
  const corners=()=>{
    for(const card of slot.children){
      const r=box(card);
      if(r.width<2||r.height<2||r.left<-.5||r.right>innerWidth+.5||
        r.bottom>box(row).top+.5&&innerWidth<=760)fail('edge',innerWidth,r.left,r.right,r.bottom,box(row).top);
    }
    if(document.documentElement.scrollWidth>innerWidth)fail('overflow');
  };
  const active=i=>{
    const pressed=[...row.children].map(c=>c.ariaPressed);
    if(pressed.some((p,j)=>p!==String(i===j)))fail('selection',i,pressed);
    const item=slot.children[i];
    if(getComputedStyle(item).transform!=='none')fail('front tilt',i);
    const r=box(item),parent=box(slot);
    if(Math.abs(r.left+r.right-parent.left-parent.right)>1)fail('off center',i);
    if(getComputedStyle(item).zIndex!=='1')fail('front depth');
    corners();
  };
  const animations=()=>slot.getAnimations({subtree:true});
  const move=(i,manual=false)=>{
    const old=events.length, button=row.children[i];
    if(manual)slot.select(i);
    else {button.focus();button.click();}
    if(events.length!==old+1||events.at(-1)!==i)fail('event',i,old);
    if(!manual&&document.activeElement!==button)fail('focus');
    const turn=animations();
    if(turn.length!==2)fail('exchange',turn.length);
    for(const a of turn)a.pause();
    for(const f of frames){
      for(const a of turn)a.currentTime=a.effect.getTiming().duration*f;
      if(f===.34&&turn.length===2){
        const [l,r]=turn.map(a=>box(a.effect.target)).sort((a,b)=>a.left-b.left);
        if(l.right>r.left+.5)fail('depth switch',l.right,r.left);
      }
      corners();
      poses++;
    }
    for(const a of turn)a.finish();
    active(i);
    moves++;
  };
  root.querySelector('.title').textContent='Five prints';
  root.querySelector('.action').textContent='Order';
  root.querySelector('.context').textContent='A series of studies in color.';
  await setup([750,750,750,750]);
  const start=box(slot.lastElementChild);
  // A 1200×750 print can reach the height cap first in landscape.
  const min=Math.min(box(slot).width*.55,innerHeight*.45*1200/750);
  if(start.width<min-.5)fail('small lead',start.width,min);
  corners();
  if(!customElements.get('taste-fan')){
    for(let i=0;i<2;i++){
      const script=root.createElement('script');
      script.textContent=js;
      root.head.append(script);
    }
  }
  await next();
  active(3);
  move(1);
  move(2,true);
  for(const sizes of [[1700,1700],[750,2400,500],[480,480,480,480,480],[830,1550,960,760,690]]){
    await setup(sizes);
    active(sizes.length-1);
    for(let i=0;i<sizes.length;i++)move(i);
  }
  // Reverse before the first turn has finished.
  slot.select(0);
  for(const a of animations()){a.pause();a.currentTime=85;}
  const pos=box(slot.children[0]);
  slot.select(4);
  for(const a of animations()){a.pause();a.currentTime=0;}
  if(Math.abs(box(slot.children[0]).left-pos.left)>.5)fail('jump on reversal');
  for(const a of animations())a.finish();
  active(4);
  // A third choice can arrive before either print has cleared the center.
  for(const [a,b,t] of [[0,2,.07],[3,4,.34],[2,0,.62],[4,2,.8]]){
    const old=[...row.children].findIndex(x=>x.ariaPressed==='true');
    slot.select(a);
    for(const f of animations()){f.pause();f.currentTime=t*f.effect.getTiming().duration;}
    const points=[...slot.children].map(c=>box(c));
    slot.select(b);
    for(const f of animations()){f.pause();f.currentTime=0;}
    for(const [i,c] of [...slot.children].entries()){
      if(Math.abs(points[i].left-box(c).left)>.5||Math.abs(points[i].top-box(c).top)>.5)fail('jump',old,a,b,i);
    }
    if(animations().some(f=>f.effect.getKeyframes().length>2))fail('repeated detour');
    const front=()=>Number(getComputedStyle(slot.children[old]).zIndex);
    for(const x of [0,.16,.41,.8]){
      for(const f of animations())f.currentTime=x*f.effect.getTiming().duration;
      if(front()>0)fail('stale print',old,a,b,x,front());
      corners();
    }
    for(const f of animations())f.finish();
    active(b);
  }
  slot.select(4);
  for(const a of animations())a.finish();
  active(4);
  const number=events.length;
  row.children[1].disabled=true;
  slot.select(-1);slot.select(0.5);slot.select(1);slot.select(4);slot.select(9);
  if(events.length!==number)fail('invalid choice');
  const parent=slot.parentElement;
  slot.remove();
  row.children[3].click();
  slot.select(0);
  if(events.length!==number)fail('detached');
  parent.append(slot);
  await next();
  move(0);
  slot.children[3].click();
  if(events.at(-1)!==3)fail('pick by picture');
  return {errors,moves,poses};
}

async function browserChecks(){
  const browser=startChrome({args:['--disable-gpu','--disable-extensions','--disable-background-networking','--mute-audio','--hide-scrollbars']});
  try{
    await browser.ready;
    const errors=[];
    browser.on(({method,params})=>{
      if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.text);
      if(method==='Network.requestWillBeSent'&&/^https?:/.test(params.request.url))errors.push(params.request.url);
    });
    const tab=await openTab(browser);
    await tab.call('Runtime.enable');
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    const {frameTree}=await tab.call('Page.getFrameTree');
    let moves=0, poses=0;
    for(const [width,height] of [[1440,900],[1024,768],[810,1024],[854,392],[761,460],[760,920],[740,320],[603,392],[430,926],[390,844],[320,666]]){
      await tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
      await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:'<!doctype html><meta charset="utf-8"><style>body{margin:0}'+css+'</style><body></body>'});
      const result=await tab.evaluate(demo,{js,fragment});
      assert.deepEqual(result.errors,[],width+' '+JSON.stringify(result.errors));
      poses+=result.poses;
      moves+=result.moves;
    }
    for(const [i,key,code,number] of [[2,'Enter','Enter',13],[4,' ','Space',32]]){
      await tab.evaluate(i=>document.querySelector('.other').children[i].focus(),i);
      const event={key,code,windowsVirtualKeyCode:number};
      await tab.call('Input.dispatchKeyEvent',{...event,type:'keyDown',text:number===13?'\r':' '});
      await tab.call('Input.dispatchKeyEvent',{...event,type:'keyUp'});
      const state=await tab.evaluate(()=>[document.activeElement.ariaPressed,document.querySelector('taste-fan').getAnimations({subtree:true}).length]);
      assert.deepEqual(state,['true',0],code+' swaps immediately');
    }
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    const final=await tab.evaluate(async()=>{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const fan=document.querySelector('taste-fan');
      const count=()=>fan.getAnimations({subtree:true}).length;
      const before=count();
      fan.select(0);
      return [before,count(),document.querySelector('.other button').ariaPressed];
    });
    assert.deepEqual(final,[0,0,'true']);
    assert.deepEqual(errors,[]);
    console.log('ok - '+moves+' selections, '+poses+' poses, interruption, reversal, detach, keyboard and reduced motion');
  }finally{await browser.close()}
}
if(!process.argv.includes('--no-browser'))await browserChecks();

// node tests/spread.mjs [--no-browser]
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { mkdtempSync, rmdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { preview, album } from '../skills/taste-skill/scripts/spread.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { bundle } from '../skills/taste-skill/scripts/lib/style-export.mjs';
import { unpack } from './stored-zip.mjs';
import { compose, printCrop, spread } from '../skills/taste-skill/assets/continuity/spread.mjs';
import { pictureWindow } from '../skills/taste-skill/assets/continuity/reframe.mjs';
const poses=[{width:1280,height:960},{width:960,height:1280},{width:800,height:800}];
assert.throws(()=>spread(null));
assert.throws(()=>compose(1400,700,[]));
for(const cfg of [{active:3},{seed:-1},{seed:2**32},{mode:'grid'},{gap:80},{active:1.5}])
  assert.throws(()=>compose(1400,700,poses,cfg));
for(const keep of [[1,1,1],[.5,.4,.6,.3],[0,-.1,1,1],[0,0,1.1,1],[0,0,NaN,1]])
  assert.throws(()=>printCrop(2,1,keep));
assert.equal(compose(0,840,poses),null);
assert.equal(compose(250,35,poses),null);
assert.deepEqual(printCrop(1.5,1.5,[0,0,1,1]),{fit:'cover',position:[.5,.5]});
assert.deepEqual(printCrop(2,1,[0,0,1,1]),{fit:'contain',position:[.5,.5]});
assert.deepEqual(printCrop(2,1,[.72,0,.78,1]),{fit:'cover',position:[1,.5]});
assert.deepEqual(printCrop(1,2,[0,0,1,.1]),{fit:'cover',position:[.5,0]});

let seed=17,posesChecked=0,comparisons=0,groups=0,contained=0;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(const [w,h] of [[288,284],[320,460],[390,606],[414,334],[549,775],[670,228],[812,187],
  [948,470],[1024,44*7],[1440,642],[1920,1080],[820,1300],[300,1000],[3440,840]]){
  for(const n of [3,4,5,6,7,8])for(let s=0;s<12;s++)for(const mode of ['spread','strip','single']){
    const pics=Array.from({length:n},()=>{
      const aspect=.22+rand()*3.8,x=rand(),y=rand(),w=rand()**3,h=rand()**3;
      const keep=s%3===0?undefined:s%3===1?[x,y,x,y]:[x*(1-w),y*(1-h),x*(1-w)+w,y*(1-h)+h];
      return {width:aspect*800,height:800,keep};
    });
    const active=s%n,gap=[0,5,12,60][s%4],seed=s*7919;
    const slots=compose(w,h,pics,{mode,active,gap,seed});
    assert.equal(slots?.length,n,[w,h,n,s,mode].join(' '));
    if(!s)assert.deepEqual(slots,compose(w,h,pics,{mode,active,gap,seed}));
    groups++;
    for(const [i,tile] of slots.entries()){
      const {x,y,width,height,fit,position}=tile;
      assert(x>=0&&y>=0&&x+width<=w&&y+height<=h&&width>=44&&height>=44);
      const window=pictureWindow(tile,pics[i].width/pics[i].height,fit,position);
      assert(window);
      if(fit==='contain')contained++;
      const keep=mode==='single'&&i===active?[0,0,1,1]:pics[i].keep;
      if(keep){
        const {x,y,width:w,height:h,l,t,r,b}=window;
        assert(x+keep[0]*w>=l-1e-6&&x+keep[2]*w<=r+1e-6&&
          y+keep[1]*h>=t-1e-6&&y+keep[3]*h<=b+1e-6,'A marked edge left the frame');
      }
      posesChecked++;
      for(const other of slots.slice(i+1)){
        const gutter=Math.min(gap,Math.floor(Math.min(w,h)*.04));
        assert(Math.max(other.x-x-width,x-other.x-other.width,other.y-y-height,y-other.y-other.height)>=gutter);
        comparisons++;
      }
    }
  }
}
assert(contained>0&&contained<posesChecked/2);
// A flanking image used to be just 132px wide and 1080px tall.
for(const [w,h] of [[1920,1080],[390,606],[300,1000],[1354,617],[812,187]]){
  for(const mode of ['spread','strip','single'])for(let n=3;n<=8;n++){
    const subjects=Array.from({length:n},(_,i)=>({width:i%3?1500:700,height:1000}));
    for(let i=0;i<n;i++){
      const slots=compose(w,h,subjects,{mode,active:i,seed:i*127,gap:9});
      assert(!slots.some(t=>t.height>h*.5&&t.width<t.height*.46),
        [mode,w,h,n,i,'tall sliver'].join(' '));
      if(mode==='strip')assert(slots.every(t=>t.width*t.height<=slots[i].width*slots[i].height),
        [w,h,n,i,'lost focus'].join(' '));
    }
  }
}
const layouts=new Set(),leads=new Set();
for(let seed=0;seed<128;seed++){
  const five=Array.from({length:5},()=>({width:1500,height:1000}));
  const tiles=compose(1354,617,five,{seed,active:2,gap:9});
  layouts.add(JSON.stringify(tiles));leads.add(JSON.stringify(tiles[2]));
}
assert(layouts.size>=12&&leads.size>=6);
console.log('ok -',groups,'compositions,',comparisons,'pairs,',posesChecked,'cuts,',contained,'whole views,',layouts.size,'variants and',leads.size,'lead frames for one set');

const unsafe='</title><script>window.marker=1</script>';
const cfg={mode:'spread',active:2,gap:9,seed:35};
const editor=preview(cfg)['index.html'];
const program=editor.match(/<script>([\s\S]*)<\/script>/)[1];
assert.match(editor,/Content-Security-Policy/);
assert.match(editor,/script-src 'sha256-/);
new Script(program);
for(const invalid of [{seed:NaN},{active:-1},{gap:64.1},{gap:'9'},{mode:unsafe}])
  assert.throws(()=>preview(invalid));
const folder=mkdtempSync(join(tmpdir(),'spread-'));
const image=join(folder,'original.png'),manifest=join(folder,'works.json');
const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
const entry={name:'Ink',alt:'Blue & "green"',src:'original.png',keep:[.2,.3,.4,.5]};
const input={title:unsafe,works:[entry,{...entry,name:unsafe},entry]};
writeFileSync(image,bytes,{flag:'wx'});
writeFileSync(manifest,JSON.stringify(input),{flag:'wx'});
try{
  const result=album(manifest,cfg);
  const html=result['index.html'];
  assert.equal((html.match(/<script>/g)||[]).length,1);
  assert(!html.includes(unsafe)&&html.includes('Blue &amp; &quot;green&quot;'));
  const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
  new Script(code);
  assert.match(result['SpreadView.tsx'],/export function SpreadView/);
  const box=unpack(Buffer.from(await bundle(result).arrayBuffer()),{binary:true});
  assert(box['piece-1.png'].equals(bytes));
  assert.equal(JSON.parse(box['works.json']).works[1].name,unsafe);
  assert.throws(()=>album(manifest,{...cfg,active:3}));
  for(const a of [{keep:[0,1]},{keep:{length:4}},{keep:[0,1,1,'1"']},{src:'../image.jpg'},{second:entry}]){
    writeFileSync(manifest,JSON.stringify({...input,works:[entry,{...entry,...a},entry]}));
    assert.throws(()=>album(manifest,cfg));
  }
  writeFileSync(manifest,JSON.stringify({...input,works:Array(9).fill(entry)}));
  assert.throws(()=>album(manifest,cfg));
}finally{
  unlinkSync(manifest);unlinkSync(image);rmdirSync(folder);
}
console.log('ok - confined paths, escaped text, typed starter and exact local photographs');

if(!process.argv.includes('--no-browser')){
  const browser=startChrome();
  try{
    await browser.ready;
    const tab=await openTab(browser);
    const screen=(width,height)=>tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await screen(1280,800);
    const {frameTree}=await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:editor});
    const result=await tab.evaluate(async data=>{
      const get=id=>document.getElementById(id);
      const query=s=>document.querySelector(s);
      const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
      const select=async files=>{
        const packet=new DataTransfer();
        files.forEach(v=>packet.items.add(new File([v],'x.png',{type:'image/png'})));
        get('files').files=packet.files;
        get('files').dispatchEvent(new Event('change'));
        for(let i=0;i<80&&get('choose').disabled;i++)await tick();
        await tick();
      };
      const sample=new Uint8Array(data);
      await select([sample,sample]);
      const rejected=get('notice').hasAttribute('data-error');
      await select([sample,sample,sample,sample,sample]);
      if(!query('[data-spread-ready]'))throw Error(get('notice').textContent);
      const first=query('[aria-current=true] img').dataset.reframe;
      query('[data-spread-mode=strip]').click();
      const moving=!!query('[data-reframe-layer]')||matchMedia('(prefers-reduced-motion: reduce)').matches;
      const inputs=['left','top','right','bottom'].map(get);
      inputs.forEach((f,i)=>{f.value=[10,20,30,40][i]});
      inputs[3].dispatchEvent(new Event('change'));
      const marked=query('[aria-current=true] img').dataset.spreadKeep;
      const links=[...document.querySelectorAll('[data-spread-item]')];
      const key=value=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:value,bubbles:true,cancelable:true}));
      links[2].focus();key('End');const end=document.activeElement===links[4];
      key('ArrowRight');const wrap=document.activeElement===links[0];
      links[0].click();const open=get('preview').dataset.spreadCurrent;
      key('Escape');const normal=get('preview').dataset.spreadCurrent;
      links[2].click();
      const kept=inputs.map(f=>+f.value);
      get('reset').click();
      const cleared=!query('[aria-current=true] img').hasAttribute('data-spread-keep');
      get('label').value='</a><script>window.marker=1</script>';
      get('label').dispatchEvent(new Event('change'));
      await tick();
      const safe=query('[data-spread-status]').textContent===get('label').value&&!window.marker;
      await select([sample,sample,new Uint8Array(20)]);
      const survived=get('notice').hasAttribute('data-error')&&!!query('[data-spread-ready]');
      return {first,moving,marked,end,wrap,open,normal,kept,cleared,safe,survived,rejected};
    },[...bytes]);
    assert.deepEqual(result,{first:'3',moving:true,marked:'0.1 0.2 0.3 0.4',end:true,wrap:true,open:'single',normal:'spread',
      kept:[10,20,30,40],cleared:true,safe:true,survived:true,rejected:true});
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    for(const [w,h] of [[320,568],[390,824],[812,375],[1280,800]]){
      await screen(w,h);
      const ok=await tab.evaluate(async()=>{
        const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
        await tick();
        for(const b of document.querySelectorAll('[data-spread-mode]')){
          b.click();await tick();
          if(document.querySelector('[data-reframe-layer]')||document.documentElement.scrollWidth>innerWidth)return ['width',document.documentElement.scrollWidth,innerWidth];
          const frame=document.querySelector('[data-spread-frame]').getBoundingClientRect();
          for(const node of document.querySelectorAll('[data-spread-item]')){
            const r=node.getBoundingClientRect();
            if(r.left<frame.left-.1||r.right>frame.right+.1||r.width<44||r.height<44)return ['slot',r.right,frame.right,r.width,r.height];
          }
        }
        return true;
      });
      assert.equal(ok,true,'Check the spread at '+w+' '+JSON.stringify(ok));
    }
    await tab.close();
    console.log('ok - offline editor, re-selection, preserved focus, bad files, long captions and reduced motion');
  }finally{await browser.close()}
}

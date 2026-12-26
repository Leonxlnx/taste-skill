// node tests/typeset.mjs [--no-browser]
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { preview, render, settings } from '../skills/taste-skill/scripts/typeset.mjs';
import { pairWords, movements } from '../skills/taste-skill/assets/typeset/typeset.mjs';
import { bundle } from '../skills/taste-skill/scripts/lib/style-export.mjs';
import { unpack } from './stored-zip.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';

const hash=s=>createHash('sha256').update(s).digest('base64');
const checkProgram=page=>{
  const scripts=Array.from(page.matchAll(/<script>([\s\S]+?)<\/script>/gi));
  assert.equal(scripts.length,1);
  const program=scripts[0][1];
  new Script(program);
  assert(page.includes('sha256-'+hash(program)));
  assert(page.includes("default-src 'none'")&&page.includes('font-src data:'));
  assert(!program.includes('\r'));
};
const config={mode:'orbit',face:'familjen',seed:4242,ms:1700};
for(const flag of [{mode:'bad'},{seed:-1},{seed:2**32},{face:'constructor'},{stock:'violet'},{ms:.5},{ms:8001}])
  assert.throws(()=>preview(flag));
for(const [i,m] of movements.entries())assert.equal(settings({seed:i}).mode,m);
assert.throws(()=>pairWords(Array(181).fill('a'),[]));
assert.deepEqual(pairWords(['in','one','day','in','one','week'],['in','one','week']),[-1,-1,-1,0,1,2]);
assert.deepEqual(pairWords(['blue','ink'],['ink','blue']).slice().sort(),[0,1]);
for(let n=0;n<128;n++){
  const words=k=>Array.from({length:5+k%23},(_,i)=>'word'+(i*(k+5)+k)%9);
  const a=words(n),b=words(n*3);
  const m=pairWords(a,b);
  const hit=m.filter(i=>i>=0);
  assert.equal(new Set(hit).size,hit.length);
  for(const [i,j] of m.entries())if(j>=0)assert.equal(a[i],b[j]);
}
const page=preview(config)['index.html'];
checkProgram(page);
assert.equal(hash(page),hash(preview(config)['index.html']));
for(const path of ['Typeset.ts','./TypesetView.tsx','Typeset.tsx','../typeset.d.mts','Another.tsx','new.d.mts'])
  assert.throws(()=>bundle({[path]:'code'}));
const box=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-typeset-'));
const input=join(box,'passages.json');
const from='We meet on Sunday afternoon.',to='</script><img src=x onerror=alert()> & a';
let built;
try{
  const make=opts=>writeFileSync(input,JSON.stringify(opts));
  for(const bad of [{from:'',to},{from:'x'.repeat(321),to},{from,to:1},{from,to,face:'bad'},{from:'x\0y',to}]){
    make(bad);assert.throws(()=>render(input));
  }
  writeFileSync(input,' '.repeat(8401));
  assert.throws(()=>render(input),/8192/);
  make({from,to,...config});
  built=render(input);
  // Vite resolves .mjs before .tsx. Assert that extensionless React imports
  // also resolve on case-insensitive volumes.
  const entries=Object.keys(built).filter(key=>/\.(?:mjs|tsx|js|jsx|ts)$/.test(key)&&!key.endsWith('.d.ts'));
  const bases=entries.map(k=>k.toLowerCase().replace(/\.[^.]+$/,''));
  assert.equal(new Set(bases).size,bases.length);
  assert.match(built['TypesetView.tsx'],/export (?:function|const) Typeset\b/);
  assert(Object.values(built).some(v=>typeof v==='string'&&v.includes('from "./TypesetView"')));
  const archive=unpack(Buffer.from(await bundle(built).arrayBuffer()));
  assert.equal(Object.keys(archive).length,10);
  for(const [key,value] of Object.entries(built))assert.equal(hash(archive[key]),hash(value),key);
  assert.equal(JSON.parse(archive['passages.json']).to,to);
  assert(archive['OFL.txt'].includes('Familjen'));
  assert.match(archive['font.css'],/data:font\/woff2/);
  assert(!archive['index.html'].includes('<img src=x'));
  checkProgram(archive['index.html']);
  const other=render(input,{mode:'proof',face:'newsreader'});
  assert(other['OFL.txt'].includes('Newsreader'));
  assert.equal(JSON.parse(other['passages.json']).mode,'proof');
}finally{unlinkSync(input);rmdirSync(box)}
console.log('ok - word pairing, text limits, seed replay, local scripts, types and font licences');

if(!process.argv.includes('--no-browser')){
  const browser=startChrome();
  try{
    await browser.ready;
    const tab=await openTab(browser);
    const settle=()=>tab.evaluate(async()=>{
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))));
    });
    const screen=(width,height)=>tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await screen(1280,800);
    const {frameTree}=await tab.call('Page.getFrameTree');
    const load=html=>tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
    await load(page);await settle();
    const result=await tab.evaluate(async()=>{
      const root=document.createElement('div');
      root.style.cssText='font:32px/1.12 Arial; width:80%;min-height:320px';
      for(const value of ['July in Oslo. Meet at the bridge on Friday.','Friday in Oslo.','Tall trees']){
        const el=document.createElement('p');
        el.setAttribute('data-typeset-view','');
        el.textContent=value;
        root.appendChild(el);
      }
      document.body.appendChild(root);
      const html=root.outerHTML;
      let frames=0,clean=true,paused=false;
      for(const mode of ['proof','orbit','press','swell','reel']){
        const api=typeset(root,{mode,seed:42});
        const pic=root.querySelector('canvas'),pixels=()=>pic.getContext('2d').getImageData(0,0,pic.width,pic.height).data;
        for(const t of [.12,.36,.5,.75,.9]){
          api.seek(t);
          if(api.state.playing&&root.querySelectorAll('[data-typeset-current]').length===1&&pixels().some(n=>n>20))frames++;
        }
        api.seek(.42);const before=pixels();
        api.seek(.8);api.seek(.42);
        clean&&=pixels().every((n,i)=>n===before[i]);
        api.go(2,true);
        clean&&=api.state.index===2&&!root.hasAttribute('data-typeset-playing');
        api.seek(.4);api.go(0);api.go(1);api.go(2,true);
        paused=api.state.index===2&&!api.state.playing;
        api.destroy();api.destroy();
        clean&&=html===root.outerHTML;
      }
      const ctrl=typeset(root,{mode:'proof',duration:70});
      ctrl.go(1);
      await new Promise(r=>setTimeout(r,190));
      const arrived=ctrl.state.index===1;
      ctrl.seek(.4);ctrl.destroy();
      root.firstChild.dir='rtl';
      const alt=typeset(root,{mode:'orbit'});
      alt.seek(.65);
      const direct=!alt.state.playing&&alt.state.index===1;
      alt.destroy();root.remove();
      return {frames,clean,paused,arrived,direct};
    });
    assert.deepEqual(result,{frames:25,clean:true,paused:true,arrived:true,direct:true});
    for(const width of [1440,840,390,320]){
      await screen(width,764);await settle();
      const ok=await tab.evaluate(()=>{
        const frame=document.getElementById('passage');
        return document.documentElement.scrollWidth<=innerWidth&&frame.offsetWidth>200&&
          frame.hasAttribute('data-typeset-playing')&&frame.querySelectorAll('canvas').length===1;
      });
      assert(ok,'Check the stage at '+width);
    }
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await settle();
    const still=await tab.evaluate(()=>{
      document.getElementById('end').click();
      const p=document.getElementById('passage');
      return document.getElementById('play').disabled&&!p.hasAttribute('data-typeset-playing')&&
        document.getElementById('b').hasAttribute('data-typeset-current');
    });
    assert(still,'Allow a static switch with motion disabled');
    await tab.call('Page.navigate',{url:'about:blank'});
    await settle();
    await load(built['index.html']);await settle();
    const out=await tab.evaluate(()=>{
      document.getElementById('swap').click();
      return [document.querySelector('[data-typeset-current]').textContent,document.images.length];
    });
    assert.deepEqual(out,[to,0]);
    await tab.close();
    console.log('ok - five real canvas paths, reversible seeks, interruption, direct fallback, responsive controls and literal text in export');
  }finally{await browser.close()}
}

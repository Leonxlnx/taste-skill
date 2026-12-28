// Exercise a flat label at the seam, under motion and with no JavaScript.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runCheck } from './run-check.mjs';
import { picture, sentinel } from './fixture-picture.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { projectLabel } from '../skills/taste-skill/scripts/lib/cylinder.mjs';

const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-wrap-'));
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/wrap.mjs',import.meta.url));
const name='private-label.png';
async function build(){
  writeFileSync(join(root,name),picture(2150,800));
  writeFileSync(join(root,'square.png'),picture(120,120));
  writeFileSync(join(root,'bad.png'),'<svg onload="bad()">');
  const run=async(args,code=1)=>{
    const r=await runCheck([cli,...args,'--json'],root,70000);
    assert.equal(r.status,code,r.stderr||r.error);
    assert.doesNotMatch(r.stdout+r.stderr,/bad\.png|private-label|square\.png|data:image/);
    if(!code)return JSON.parse(r.stdout);
  };
  for(const args of [[name],[name,'--form','box'],[name,'--form','can','--lang','fr'],
    ['bad.png','--form','can'],['square.png','--form','tin']])await run(args);
  assert(!existsSync(join(root,'.taste-skill')));
  const rows=[];
  for(const form of ['can','tin']){
    const result=await run([name,'--form',form,'--lang',form==='tin'?'de':'en'],0);
    assert.equal(result.form,form);
    const dir=join(root,result.folder);
    const names=readdirSync(dir).sort();
    assert.deepEqual(names,['front.webp','index.html','label.webp','use.txt','wrap.css','wrap.html','wrap.js']);
    for(const f of names){
      const bytes=readFileSync(join(dir,f));
      for(const token of [sentinel,name,root])assert(!bytes.includes(token));
      if(f.endsWith('.webp'))assert.equal(bytes.toString('ascii',8,12),'WEBP');
    }
    assert.doesNotMatch(readFileSync(join(dir,'wrap.html'),'utf8'),/data:image|<script/);
    rows.push({form,dir});
  }
  assert.notEqual(rows[0].dir,rows[1].dir);
  return rows;
}

// The sheet is green at its center, red on the left and blue on the right.
// Read a trusted canvas directly without relaxing the browser's file rules.
function pixels(){
  const target=document.createElement('canvas'),source=document.createElement('canvas');
  target.width=target.height=360;
  source.width=1200;
  const paint=source.getContext('2d'),out=target.getContext('2d',{willReadFrequently:true});
  const failures=[];
  for(const height of [267,540,1000]){
    source.height=height;
    ['red','lime','blue'].forEach((style,i)=>{paint.fillStyle=style;paint.fillRect(400*i,0,400,height)});
    for(const form of ['can','tin'])for(const flat of [0,.025,.11,.19,.2,.39,.66,.85,1]){
      const read=(x,y)=>out.getImageData(x,y,1,1).data;
      const draw=turn=>globalThis.projectLabel(target,source,{turn,flat,form});
      draw(0);
      if(read(180,180)[1]<200)failures.push([form,flat,height,'center']);
      if(flat===1&&(read(45,180)[0]<230||read(315,180)[2]<230))failures.push([form,flat,height,'flat']);
      const full=out.getImageData(0,0,360,360).data;
      let minX=360,maxX=0,minY=360,maxY=0;
      for(let y=0;y<360;y++)for(let x=0;x<360;x++){
        if(full[4*(360*y+x)+3]<128)continue;
        minX=Math.min(minX,x);maxX=Math.max(maxX,x);
        minY=Math.min(minY,y);maxY=Math.max(maxY,y);
      }
      if(minX<2||maxX>=358||minY<2||maxY>=358)failures.push([form,flat,height,'edge',minX,maxX,minY,maxY]);
      if(!flat){
        draw(.25);
        if(read(180,180)[2]<200)failures.push([form,height,'quarter']);
        draw(.5);
        if(read(176,180)[2]<200||read(183,180)[0]<200)failures.push([form,height,'seam']);
      }
    }
  }
  return failures;
}

async function verify(rows){
  const b=startChrome({args:['--disable-background-networking','--disable-gpu'],startMs:33000});
  try {
    await b.ready;
    const {call,evaluate:ev,close}=await openTab(b);
    await call('Network.enable');
    await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await call('Runtime.evaluate',{expression:'globalThis.projectLabel='+projectLabel});
    assert.deepEqual(await ev(pixels),[]);
    const later=ms=>new Promise(r=>setTimeout(r,ms));
    async function until(fn){
      for(let i=0;i<120;i++){
        if(await ev(fn))return;
        await later(35);
      }
      assert.fail('Timed out waiting for '+fn.name);
    }
    const frames=()=>ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    const errors=[];
    b.on(e=>{if(e.method==='Runtime.exceptionThrown')errors.push(e.params.exceptionDetails.text)});
    await call('Runtime.enable');
    for(const {form,dir} of rows){
      const size=width=>call('Emulation.setDeviceMetricsOverride',{width,height:800,mobile:width<600,deviceScaleFactor:1});
      const url=pathToFileURL(join(dir,'index.html')).href;
      await size(1080);
      await call('Page.navigate',{url});
      await until(function ready(){return !!document.querySelector('[data-ts-wrap][data-ready]')});
      assert.equal(await ev(()=>document.querySelector('[data-ts-wrap]').dataset.tsWrap),form);
      assert.deepEqual(await ev(()=>[...document.images].map(x=>x.naturalWidth)),[1320,2000]);
      for(const width of [1440,768,390,320]){
        await size(width);
        await call('Page.setFontSizes',{fontSizes:{standard:width===320?32:16}});
        await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
        await frames();
        const result=await ev(()=>{
          const host=document.querySelector('[data-ts-wrap]');
          const canvas=host.querySelector('canvas'),toggle=host.querySelector('[data-show]');
          const next=host.querySelector('[data-next]');
          next.focus();next.click();
          toggle.focus();toggle.click();
          const flat=host.hasAttribute('data-flat')&&next.disabled&&document.activeElement===toggle;
          const text=toggle.textContent;
          toggle.click();
          const outside=[...host.querySelectorAll('button')].some(el=>{
            const r=el.getBoundingClientRect();
            return r.width<44||r.height<44||r.left<-.5||r.right>innerWidth+.5;
          });
          return [document.documentElement.scrollWidth>innerWidth+1,flat,text,!next.disabled,
            !!canvas.width&&!!canvas.height,getComputedStyle(canvas.parentNode).touchAction,outside];
        });
        assert.deepEqual(result,[false,true,form==='tin'?'Dose zeigen':'Show can',true,true,'pan-y pinch-zoom',false],JSON.stringify(result));
      }
      await size(920);
      await call('Page.setFontSizes',{fontSizes:{standard:16}});
      await frames();
      // Replace the artwork with a canvas and reset the backing store. This
      // also clears the original file's origin flag before inspecting pixels.
      await ev(()=>{
        const host=document.querySelector('[data-ts-wrap]');
        const target=host.querySelector('canvas');
        const source=document.createElement('canvas');
        source.width=1200;source.height=600;
        const c=source.getContext('2d');
        ['red','lime','blue'].forEach((style,i)=>{c.fillStyle=style;c.fillRect(i*400,0,400,600)});
        target.width=target.width;
        host.dispatchEvent(new CustomEvent('taste:wrap',{detail:{source,turn:0,flat:false}}));
      });
      const center=()=>ev(()=>{
        const c=document.querySelector('canvas'),g=c.getContext('2d');
        const data=g.getImageData(c.width/2,c.height/2,1,1).data;
        return Array.from(data).slice(0,3).map(v=>v>180);
      });
      assert.deepEqual(await center(),[false,true,false]);
      const rect=await ev(()=>{
        const {x,y,width,height}=document.querySelector('canvas').getBoundingClientRect();
        return [x+width/2,y+height/2,width];
      });
      const [x,y,width]=rect;
      for(const [type,px]of [['mousePressed',x],['mouseMoved',x-width*.25],['mouseReleased',x-width*.25]])
        await call('Input.dispatchMouseEvent',{type,x:px,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
      await frames();
      assert.deepEqual(await center(),[false,false,true]);
      await ev(()=>document.querySelector('[data-next]').focus());
      for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:type==='keyDown'?'\r':''});
      await frames();
      assert.deepEqual(await center(),[false,true,false]);
      await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
      await ev(()=>document.querySelector('[data-show]').click());
      await later(90);
      await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      await until(function flat(){
        const c=document.querySelector('canvas');
        return c.getContext('2d').getImageData(.1*c.width,.5*c.height,1,1).data[0]>220;
      });
      await call('Emulation.setScriptExecutionDisabled',{value:true});
      await call('Page.navigate',{url:url+'?fallback'});
      await until(function fallback(){
        return location.search==='?fallback'&&document.readyState==='complete'&&document.images[0]?.naturalWidth===1320;
      });
      assert(await ev(()=>document.querySelector('.ts-direct').offsetWidth>0&&document.querySelector('.ts-turn').hidden));
      await call('Emulation.setScriptExecutionDisabled',{value:false});
    }
    assert.deepEqual(errors,[]);
    await close();
  }finally{await b.close()}
}

try{
  await verify(await build());
  console.log('ok - private label, can and tin, 54 projection checks, file fallback, drag, keyboard and reduced motion');
}finally{rmSync(root,{recursive:true,force:true})}

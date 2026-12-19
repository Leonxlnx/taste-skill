// Product choices in the exported files. No installs, services or remote media.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runCheck } from './run-check.mjs';
import { picture, sentinel } from './fixture-picture.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-shelf-'));
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/wrap.mjs',import.meta.url));
const names=['Mint','Rose','Wintermischung mit weißen Blüten','</span><em>Tea</em>'];
const title='Tea & coffee </title><i>outside</i>';
const input=i=>'private-sample-'+i+'.png';
const fmt=['--form','tin'];
async function build(){
  const files=names.map((_,i)=>input(i));
  for(const [i,f] of files.entries()){
    const color=[0x17a150,0xce6263,0xffd805,0x2a6086][i];
    writeFileSync(join(root,f),picture(580+i*10,215,()=>color));
  }
  const opts=(n=3)=>['--shelf',title,...names.slice(0,n).flatMap(name=>['--name',name])];
  const run=async(args,code=1)=>{
    const r=await runCheck([cli,...args,'--json'],root,70000);
    assert.equal(r.status,code,r.stderr||r.error);
    assert.doesNotMatch(r.stdout+r.stderr,/private-sample|data:image|Wintermischung/);
    if(!code)return JSON.parse(r.stdout);
  };
  const pair=files.slice(0,2);
  for(const args of [[files[0],...opts(1)],[...pair],[...pair,...opts(3)],
    [...pair,...opts(1),'--name','mint  '],[...pair,...opts(1),'--name','a'.repeat(37)],
    [files[0],files[0],...opts(2)],[...pair,...opts(1),'--name','tab\there'],
    [...files,files[0],...opts(4),'--name','Fifth']])await run([...args,...fmt]);
  assert(!existsSync(join(root,'.taste-skill')));
  const rows=[];
  for(const n of [2,3,4]){
    const form=n===3?'tin':'can',lang=n===4?'de':'en';
    const result=await run([...files.slice(0,n),'--form',form,'--lang',lang,...opts(n)],0);
    const dir=join(root,result.folder),list=readdirSync(dir);
    assert.equal(list.filter(f=>f.endsWith('.webp')).length,2*n);
    for(const f of list){
      const bytes=readFileSync(join(dir,f));
      for(const token of [sentinel,'private-sample',root])assert(!bytes.includes(token));
      if(f.endsWith('.webp'))assert.equal(bytes.toString('ascii',8,12),'WEBP');
    }
    for(const f of ['shelf.html','shelf.css','shelf.js','font.css','OFL.txt','wrap.html','wrap.css','wrap.js'])assert(list.includes(f));
    assert(!readFileSync(join(dir,'shelf.html'),'utf8').includes('<script'));
    rows.push({dir,lang,n});
  }
  return rows;
}

async function verify(rows){
  const b=startChrome({args:['--disable-background-networking','--disable-gpu'],startMs:33000});
  try{
    await b.ready;
    const {call,evaluate:ev,close}=await openTab(b),errors=[];
    b.on(e=>{if(e.method==='Runtime.exceptionThrown')errors.push(e.params.exceptionDetails.text)});
    await call('Runtime.enable');
    await call('Network.enable');
    await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    const frame=()=>ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    async function until(fn){
      for(let i=0;i<140;i++){
        if(await ev(fn))return;
        await new Promise(r=>setTimeout(r,40));
      }
      assert.fail('Timed out waiting for '+fn.name);
    }
    const size=async(w,font=16,reduce=false)=>{
      await call('Page.setFontSizes',{fontSizes:{standard:font}});
      await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]});
      await call('Emulation.setDeviceMetricsOverride',{width:w,height:820,mobile:w<600,deviceScaleFactor:1});
      await frame();
    };
    const key=async(k,code)=>{
      for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:k,code:k,windowsVirtualKeyCode:code});
      await frame();
    };
    for(const {dir,lang,n}of rows){
      const url=pathToFileURL(join(dir,'index.html')).href;
      await size(1280);
      await call('Page.navigate',{url});
      await until(function ready(){return document.readyState==='complete'&&!!document.querySelector('.ts-choice input:checked')&&document.fonts.status==='loaded'});
      assert.deepEqual(await ev(()=>[document.title,document.documentElement.lang,document.querySelector('h1').textContent,document.querySelectorAll('em,i').length]),[title,lang,title,0]);
      assert.deepEqual(await ev(()=>[...document.querySelectorAll('.ts-name')].map(e=>e.textContent)),names.slice(0,n));
      for(const width of [320,390,768,865,1280,1920])for(const font of [16,32]){
        await size(width,font,font===32);
        const box=await ev(()=>{
          const isOff=el=>{const r=el.getBoundingClientRect();return r.width<1||r.left<-.51||r.right>innerWidth+.51||el.scrollWidth>el.clientWidth+3};
          const bad=[...document.querySelectorAll('h1,.ts-choice,.ts-name,.ts-action button')].filter(isOff);
          return [document.documentElement.scrollWidth>innerWidth+1,bad.map(e=>e.tagName),document.querySelector('.ts-shelf').dataset.carryState];
        });
        assert.deepEqual(box.slice(0,2),[false,[]],JSON.stringify({n,width,font,box}));
        if(font===32)assert.equal(box[2],'still');
      }
      // Follow each label to a new landing position. Opening the viewer
      // must use the chosen artwork, including after a keyboard change.
      await size(1280);
      await ev(()=>document.querySelector('.ts-choice input').focus());
      for(let i=0;i<n;i++){
        if(i)await key('ArrowRight',39);
        await frame();
        const sel=await ev(()=>{
          const active=document.querySelector('.ts-choice:has(:checked)');
          const lead=document.querySelector('[data-carry-from] img');
          return [active.querySelector('.ts-name').textContent,!!active.querySelector('[data-carry-to]'),
            lead.src===active.querySelector('img').src,document.querySelector('.ts-shelf').dataset.carryState];
        });
        assert.deepEqual(sel.slice(0,3),[names[i],true,true]);
        if(i===0&&n===2)assert.equal(sel[3],'moving');
        if(sel[3]==='moving'){
          const reached=await ev(async()=>{
            const root=document.querySelector('.ts-shelf'),art=root.querySelector('[data-carry-from]>div');
            const to=root.querySelector('[data-carry-to]'),a=root.querySelector('[data-carry-from]');
            const mid=r=>scrollY+r.y+r.height/2-innerHeight/2;
            const y=Math.max(0,mid(a.getBoundingClientRect())),height=mid(to.getBoundingClientRect())-y;
            for(const step of [0,.28,.66,1,.42,0,1]){
              scrollTo({top:y+height*step,behavior:'instant'});
              await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))));
              const rect=art.getBoundingClientRect();
              if(step===1&&Math.abs(rect.x-to.getBoundingClientRect().x)>2)return 'landing';
              for(const e of root.querySelectorAll('[data-carry-keep]')){
                const b=e.getBoundingClientRect();
                if(Math.min(b.right,rect.right)-Math.max(b.x,rect.x)>1&&Math.min(b.bottom,rect.bottom)-Math.max(b.y,rect.y)>1)return 'hit '+e.className;
              }
            }
            return true;
          });
          assert.equal(reached,true);
        }
        await ev(()=>{const b=document.querySelector('.ts-action button');b.focus();b.click()});
        await until(function mounted(){return !!document.querySelector('dialog[open] [data-ready]')});
        // Sample the painted product, not just the link or the title. A local
        // image may taint the page canvas, so inspect a screenshot of its center.
        await frame();
        const point=await ev(()=>{
          const r=document.querySelector('[data-ts-wrap] canvas').getBoundingClientRect();
          return [Math.floor(r.x+r.width/2),Math.floor(r.y+r.height/2)];
        });
        const shot=await call('Page.captureScreenshot',{format:'png'});
        const [r,g,b]=await ev(async({data,point})=>{
          const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
          const img=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
          const c=document.createElement('canvas').getContext('2d');
          c.drawImage(img,...point,1,1,0,0,1,1);img.close();
          return [...c.getImageData(0,0,1,1).data];
        },{data:shot.data,point});
        assert([g>r+40&&g>b+25,r>g+50&&r>b+50,g>b+80&&r>b+80,b>r+40&&b>g+12][i],
          JSON.stringify({i,r,g,b,point}));
        const expected='label'+(i?'-'+(i+1):'')+'.webp';
        assert.deepEqual(await ev(()=>{
          document.querySelector('[data-show]').click();
          return [document.querySelector('.ts-direct').href.split('/').pop(),
            document.querySelector('.ts-tools h2').textContent,!!document.querySelector('[data-flat]')];
        }),[expected,names[i],true]);
        await key('Escape',27);
        await until(function back(){return !document.querySelector('dialog[open]')&&document.activeElement?.matches('.ts-action button')});
        await ev(()=>document.querySelector('.ts-choice input:checked').focus());
      }
      await size(390,16,true);
      assert(await ev(()=>[...document.querySelectorAll('.ts-space>img')].every(i=>getComputedStyle(i).visibility==='visible')));
      await call('Emulation.setScriptExecutionDisabled',{value:true});
      await call('Page.navigate',{url});
      await until(function stills(){return document.readyState==='complete'&&!!document.querySelector('a.ts-choice')});
      assert.deepEqual(await ev(()=>[...document.querySelectorAll('a.ts-choice')].map(a=>a.getAttribute('href'))),
        Array.from({length:n},(_,i)=>'label'+(i?'-'+(i+1):'')+'.webp'));
      await call('Emulation.setScriptExecutionDisabled',{value:false});
    }
    assert.deepEqual(errors,[]);
    await close();
  }finally{await b.close()}
}

try{
  await verify(await build());
  console.log('ok - 2 to 4 private labels, 36 size checks, selection, scroll both ways, dialog, keyboard and static links');
}finally{rmSync(root,{recursive:true,force:true})}

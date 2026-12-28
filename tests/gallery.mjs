// Real CLI, local PNGs only. Run in Chrome or Edge with no network.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkExchange } from './exchange.mjs';
import { runCheck } from './run-check.mjs';
import { picture, sentinel } from './fixture-picture.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-gallery-'));
const script=fileURLToPath(new URL('../skills/taste-skill/scripts/gallery.mjs',import.meta.url));
const files=['private-lead.png','green.png','room.png'];
const text='Rose & Reed <work>';
const alt='"><img src="absent" onerror="alert(1)"> & 香';
const captions={title:text,images:[
  {name:'Window',credit:'D’Orsay',alt,focus:[20,40]},
  {name:'Pond',alt:'Water in the garden'},
  {name:'Bench',alt:'A seat by the lake',credit:'Editor'}
]};
const save=(name,data)=>writeFileSync(join(root,name),data);
async function run(args,status=0){
  const r=await runCheck([script,...args],root,75000);
  assert.equal(r.status,status,r.stderr+' '+r.error);
  assert.doesNotMatch(r.stdout+r.stderr,/private-lead|D’Orsay|absent/);
  return r.stdout;
}
async function input(){
  await run(['--help']);
  files.forEach((f,i)=>save(f,picture(i?400:240,i?240:380,(x,y)=>x<80?0x02313b:y<70?0xffffff:[0xf8a320,0x0d9377,0x754897][i])));
  const bad=[
    {...captions,images:captions.images.slice(1)}, {...captions,title:'  '},
    {...captions,title:'x'.repeat(55)}, {...captions,title:'X\u202eY'},
    {...captions,images:[{name:'a',alt,focus:[22,121]},...captions.images.slice(1)]},
    {...captions,source:'private-lead.png'}, {images:[null,null,null],title:'hi'}
  ];
  for(const copy of bad){
    save('c.json',JSON.stringify(copy));
    await run(['c.json',...files],1);
  }
  save('c.json',JSON.stringify(captions));
  for(const args of [[files[0]],[...files,'--layout','constructor'],[...files,'--output','here'],
    [...Array(7).fill(files[0]),'--layout','exchange'],
    [files[0],files[1],files[0]],[files[0],files[1],'https://example.test/work.jpg']]){
    await run(['c.json',...args],1);
  }
  assert(!existsSync(join(root,'.taste-skill')));
}
async function build(layout){
  const opts=layout==='slash'?[]:['--layout',layout];
  const info=JSON.parse(await run(['c.json',...files,...opts,'--json']));
  assert.equal(info.layout,layout);
  assert.equal(info.count,3);
  const dir=join(root,info.folder);
  const read=f=>readFileSync(join(dir,f));
  for(const f of readdirSync(dir)){
    const bytes=read(f);
    for(const word of [sentinel,...files,root])assert(!bytes.includes(word));
    if(f.endsWith('.webp'))assert.equal(bytes.toString('ascii',8,12),'WEBP');
  }
  assert.equal(String(read('gallery.js')).includes('getImageData'),layout==='through');
  const html=String(read('index.html'));
  assert(html.includes('Rose &amp; Reed &lt;work&gt;') && !html.includes(alt));
  assert.equal(html.split('<script').length,2);
  assert.equal(html.split('<a href="work-').length,4);
  const icons=['x-mark','arrows-pointing-out'];
  if(layout!=='exchange')icons.push('chevron-left','chevron-right','bars-3');
  for(const name of icons)
    assert(html.includes('data-glyph="'+name+'"'),name);
  assert(String(read('gallery.css')).includes('Copyright (c) Tailwind Labs, Inc.'));
  assert(!html.includes('http:')&&!html.includes('https:'));
  assert.doesNotMatch(String(read('gallery.js')),/innerHTML|eval\(|fetch\(|localStorage|https?:/);
  assert(String(read('OFL.txt')).includes('SIL OPEN FONT LICENSE'));
  return dir;
}

async function check(browser,layout,folder){
  const {evaluate:ev,call,close}=await openTab(browser);
  const paint=()=>ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
  const media=async reduce=>{
    await call('Emulation.setEmulatedMedia',{features:[
      {name:'prefers-color-scheme',value:'dark'},
      {name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}
    ]});
    for(let i=0;i<8;i++){
      if(await ev(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)===reduce)return;
      await paint();
    }
    assert.fail('browser did not switch motion preference');
  };
  const size=width=>call('Emulation.setDeviceMetricsOverride',{width,height:820,mobile:width<600,deviceScaleFactor:1});
  async function visit(name,staticMode=false){
    const url=pathToFileURL(join(folder,name)).href;
    await call('Page.navigate',{url});
    for(let i=0;i<120;i++){
      if(await ev(t=>location.href===t && document.readyState==='complete',url)){
        if(staticMode)return;
        await ev(async()=>{await document.fonts.ready;});
        await paint();
        return;
      }
      await new Promise(r=>setTimeout(r,40));
    }
    assert.fail('load '+name);
  }
  const click=selector=>ev(s=>document.querySelector(s).click(),selector);
  const key=async key=>{
    const params={key,code:key,windowsVirtualKeyCode:({Escape:27,ArrowRight:39,ArrowLeft:37,Home:36,End:35})[key]};
    for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,...params});
  };
  const selected=()=>ev(()=>[
    document.querySelector('.ts-list [aria-current] b').textContent,
    document.querySelector('.ts-open span').textContent,
    document.querySelector('dialog b').textContent,
    document.querySelector('.ts-pane img').getAttribute('src'),
    document.querySelector('dialog img').getAttribute('src')
  ]);
  const expect=async i=>{
    const {name}=captions.images[i],file='work-'+(i+1)+'.webp';
    assert.deepEqual(await selected(),[name,name,name,file,file],layout+' picture '+i);
    if(layout==='through')assert.equal(await ev(()=>document.querySelector('.ts-crop img').getAttribute('src')),file);
  };
  await call('Network.enable');
  await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await size(1280);
  await call('Emulation.setScriptExecutionDisabled',{value:true});
  await visit('index.html',true);
  assert(!await ev(()=>document.querySelector('[data-show]')!==null));
  assert.deepEqual(await ev(()=>[document.querySelectorAll('a').length,document.querySelectorAll('button:not([hidden])').length>0 &&
    [...document.querySelectorAll('button')].every(b=>!b.offsetWidth),document.querySelector('a img').alt,
    document.querySelector('a img').naturalWidth]),[3,true,alt,240]);
  await call('Page.navigate',{url:'about:blank'});
  await call('Emulation.setScriptExecutionDisabled',{value:false});
  await visit('index.html');
  if(layout==='exchange'){
    await checkExchange({ev,paint,media,size,click,key,text,alt});
    return close();
  }
  assert.equal(await ev(()=>document.querySelector('h1').textContent),text);
  assert.equal(await ev(()=>document.querySelector('.ts-album').dataset.show),layout==='index'?'index':'cover');
  if(layout==='index')await click('.ts-toggle');
  await expect(0);
  // Hold a real image before handoff. A second choice or a refusal must
  // leave the previous cover, name and full-size viewer in agreement.
  await ev(async()=>{
    const img=document.querySelectorAll('.ts-list a img')[1];
    await img.decode();
    Object.defineProperty(img,'complete',{value:false,configurable:true});
    img.decode=()=>new Promise((resolve,reject)=>{img.release=resolve;img.fail=reject;});
  });
  const nextPhoto='.ts-cover [data-step="1"]';
  await click(nextPhoto);
  await expect(0);
  await click('.ts-cover [data-step="-1"]');
  await ev(()=>document.querySelectorAll('.ts-list a img')[1].release());
  await paint();
  await expect(0);
  await click(nextPhoto);
  await ev(()=>document.querySelectorAll('.ts-list a img')[1].fail());
  await paint();
  await expect(0);
  assert(await ev(()=>document.querySelector('.ts-actions [role=status]')?.offsetWidth>0));
  await click('.ts-cover [data-step="-1"]');
  await click(nextPhoto);
  await expect(0);
  await ev(()=>{
    const img=document.querySelectorAll('.ts-list a img')[1];
    delete img.complete;
    delete img.decode;
    img.release();
  });
  await paint();
  await expect(1);
  assert(await ev(()=>!document.querySelector('.ts-actions [role=status]')));
  await click('.ts-cover [data-step="-1"]');
  await expect(0);
  if(layout==='through'){
    const mask=async at=>{
      await ev(p=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p),at);
      await paint();
      return ev(()=>{
        const album=document.querySelector('.ts-album'),source=album.querySelector('canvas');
        if(!album.hasAttribute('data-through'))return null;
        const el=document.createElement('canvas'),ctx=el.getContext('2d');
        el.width=80;el.height=48;
        ctx.drawImage(source,0,0,80,48);
        const pixels=ctx.getImageData(0,0,80,48).data;
        let light=0,ink=0,key=0;
        for(let i=3;i<pixels.length;i+=4){
          if(pixels[i]===255)light++;
          else if(pixels[i]>0)ink++;
          key+=pixels[i]*i;
        }
        const rect=s=>album.querySelector(s).getBoundingClientRect();
        return {key,light,ink,scroll:scrollY,top:rect('.ts-cover').top,menu:rect('.ts-toggle').top,
          end:rect('.ts-open').bottom,opacity:Number(source.style.opacity)};
      });
    };
    for(const width of [1280,390]){
      await size(width);
      await paint();
      const start=await mask(0);
      assert(start && start.ink>25 && start.light>80 && start.light+start.ink<3200,'see the photo inside and outside the letters');
      assert(await ev(()=>{
        const img=document.querySelector('.ts-crop img'),box=document.querySelector('.ts-canvas');
        return img.offsetWidth>0 && img.offsetHeight>0 && (img.offsetWidth<box.clientWidth*.85 || img.offsetHeight<box.clientHeight*.85);
      }),'size the first crop to its visible space');
      const middle=await mask(.42);
      assert.notEqual(start.key,middle.key);
      assert(middle.scroll>100 && Math.abs(middle.top)<1 && middle.menu>0 && middle.end<=820);
      await click('.ts-toggle');await paint();
      assert.equal(await ev(()=>scrollY),0);
      await click('.ts-toggle');await paint();
      assert.equal(await ev(()=>scrollY),middle.scroll);
      const end=await mask(1);
      assert.equal(end.opacity,0);
      assert.equal((await mask(0)).key,start.key,'scroll back to the same letter cut');
      await mask(.55);await media(true);await paint();
      const still=await mask(1);
      assert.equal(still.key,start.key,'the same cover when motion is reduced');
      assert.equal(still.scroll,0,'no empty scroll distance');
      assert(await ev(()=>document.querySelector('.ts-crop').offsetWidth>0 && !document.getAnimations().length));
      await media(false);await paint();
    }
    await size(1280);await paint();
    // A counter in the middle must not send the camera into blank paper.
    await ev(()=>{
      for(const node of document.querySelectorAll('.ts-title'))node.textContent='O';
      const toggle=document.querySelector('.ts-toggle');toggle.click();toggle.click();
    });
    const ring=await mask(0);
    assert(ring && ring.ink>50 && ring.key>0);
    const inside=await mask(.81);
    assert(inside.light<40,'the stroke fills the frame before the mask leaves');
    await mask(0);
    // Browsers that refuse canvas reads should still show the title and viewer.
    assert(await ev(()=>{
      const canvas=CanvasRenderingContext2D.prototype,read=canvas.getImageData;
      const toggle=document.querySelector('.ts-toggle');
      try{
        canvas.getImageData=()=>{throw new Error('denied');};
        toggle.click();toggle.click();
        return !document.querySelector('[data-through]') && document.querySelector('.ts-mask').hidden;
      }finally{
        canvas.getImageData=read;
        toggle.click();toggle.click();
      }
    }));
  }else{
    assert(await ev(()=>!document.querySelector('.ts-mask')));
  }
  await ev(()=>document.querySelector('.ts-open').focus());
  await key('ArrowLeft');
  // The third source may still be lazy. The control must actually start
  // loading it, then replace the name and the picture together.
  assert(await ev(async()=>{
    const third=document.querySelectorAll('.ts-list a img')[2];
    if(!third.complete&&third.loading==='lazy')return false;
    await third.decode();
    return true;
  }));
  await paint();
  await expect(2);
  await key('Home');await expect(0);
  if(layout==='through'){
    assert(await ev(()=>[...document.querySelectorAll('.ts-pane')].every(pane=>
      pane.querySelector('img')?.getAttribute('src')==='work-1.webp' &&
      pane.querySelector('.ts-previous')?.getAttribute('src')==='work-3.webp' &&
      pane.querySelector('.ts-previous').getAnimations().some(a=>
        a.effect.getKeyframes().some(k=>k.clipPath?.startsWith('inset('))))),'retain the outgoing photo under the moving cut');
  }else assert(await ev(()=>document.querySelector('.ts-pane').getAnimations().some(a=>
    a.effect.getKeyframes().some(k=>k.clipPath?.startsWith('polygon(')))));
  await click('.ts-open');
  assert.equal(await ev(()=>document.querySelector('dialog').open),true);
  assert.equal(await ev(()=>document.querySelector('dialog img').alt),alt);
  await key('End');await expect(2);
  await key('Escape');await paint();
  assert.equal(await ev(()=>document.activeElement.className),'ts-open');
  await click('.ts-toggle');
  await ev(()=>{const a=document.querySelectorAll('.ts-list a')[1];a.focus();a.click();});
  await key('ArrowRight');await expect(2);
  await key('Escape');await paint();
  await expect(2);
  assert.equal(await ev(()=>document.activeElement===document.querySelector('.ts-list a[aria-current]')),true);
  await click('.ts-toggle');
  await media(true);await paint();
  await click('.ts-cover [data-step="1"]');await expect(0);
  assert.deepEqual(await ev(()=>document.getAnimations().map(a=>[a.effect.target.className,a.playState])),[],layout+' reduced motion');
  assert(!await ev(()=>!!document.querySelector('.ts-previous')));
  // A real pointer gesture, an aborted one, then rapid reversals.
  const drag=async end=>{
    const pos=await ev(()=>{window.scrollTo(0,0);const r=document.querySelector('.ts-canvas').getBoundingClientRect();
      return {x:r.width/2,y:r.height/2};});
    for(const [type,dx] of [['mousePressed',0],['mouseMoved',end],['mouseReleased',end]]){
      await call('Input.dispatchMouseEvent',{type,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1,x:pos.x+dx,y:pos.y});
    }
  };
  await drag(-300);await expect(1);
  await media(false);await paint();
  await drag(36);await expect(1);
  await drag(300);await expect(0);
  assert(!await ev(()=>document.querySelector('dialog').open));
  await ev(()=>{
    const next=document.querySelector('.ts-cover [data-step="1"]'),prev=next.previousElementSibling;
    for(let i=0;i<8;i++){next.click();prev.click();}
  });
  await expect(0);
  if(layout==='through'){
    assert(await ev(()=>document.querySelectorAll('.ts-canvas img').length<=4),'only one outgoing image per pane');
    await ev(async()=>{await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})));});
    await paint();
  }
  assert.equal(await ev(()=>document.querySelectorAll('.ts-canvas img').length),['corners','through'].includes(layout)?2:1);
  await media(true);
  await size(390);await paint();
  // Start on the image itself. Chrome initially gives the child touch capture.
  // Transferring it to the whole poster must not cancel the swipe.
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:3});
  const swipe=async dx=>{
    await ev(()=>window.scrollTo(0,0));
    assert.equal(await ev(()=>document.elementFromPoint(198,360).tagName),'IMG');
    for(let i=0;i<7;i++){
      await call('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',
        touchPoints:[{x:198+dx*i,y:360,id:1}]});
    }
    await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await paint();
  };
  await swipe(-21);await expect(1);
  await swipe(21);await expect(0);
  assert(!await ev(()=>document.querySelector('dialog').open));
  await call('Emulation.setTouchEmulationEnabled',{enabled:false});
  for(const width of [320,390,672,832,1360]){
    await size(width);
    for(const font of [16,32]){
      await ev(n=>{document.documentElement.style.fontSize=n+'px';},font);
      await paint();
      for(const state of ['cover','index']){
        const errors=await ev(()=>{
          const out=[];
          const width=document.documentElement.clientWidth;
          if(document.documentElement.scrollWidth>width+1)out.push('page');
          for(const node of document.querySelectorAll('.ts-letter,.ts-actions span,.ts-list b,.ts-list small')){
            if(!node.offsetWidth)continue;
            const r=document.createRange();r.selectNodeContents(node);
            const box=r.getBoundingClientRect();
            if(box.x<-.5||box.right>width+.5)out.push(node.className||node.tagName);
          }
          return out;
        });
        assert.deepEqual(errors,[],[layout,state,width,font,errors].join(' '));
        await click('.ts-toggle');await paint();
      }
    }
  }
  await close();
}
try{
  await input();
  const variants=new Map();
  for(const layout of ['slash','corners','index','through','exchange'])variants.set(layout,await build(layout));
  assert.equal(new Set(variants.values()).size,5);
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const [layout,path] of variants)await check(browser,layout,path);
  }finally{await browser.close();}
  console.log('ok - local photo exports, text and metadata boundaries, 5 layouts, 90 views, photo exchange, scroll through type, drag, keys, no script and reduced motion');
}finally{rmSync(root,{recursive:true,force:true});}

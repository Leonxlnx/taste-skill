// Run locally with Node 22+ and Chrome. No site or network access.
import assert from 'node:assert/strict';
import { startChrome,openTab,CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { chooseScene,sceneFiles } from '../skills/taste-skill/scripts/lib/scene.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { storyboard } from '../skills/taste-skill/scripts/lib/story-board.mjs';
import { unpack } from './stored-zip.mjs';

const modes=['fold','cut','wall'];
const pick=(options,kind='portfolio')=>chooseScene(kind,{story:true,media:'work',...options});
const fixture={task:'sequence',id:'horizon',seed:42};
for(const kind of ['software','dashboard']){
  assert.equal(pick({pool:5},kind)(fixture),undefined);
  assert.throws(()=>pick({scene:'wall'},kind),/portfolio/);
  assert.equal(pick({scene:'off'},kind)(fixture),undefined);
}
for(const media of ['work','photo']){
  assert.equal(pick({media,views:5,scene:'auto'},'software')(fixture),undefined);
  assert.throws(()=>pick({media,views:5,scene:'wall'},'software'),/portfolio/);
}
for(const media of ['film','ui','data','model','type'])assert.throws(()=>pick({media,scene:'cut'}));
for(const scene of ['cut','wall'])assert.throws(()=>pick({scene,single:true}));
assert.throws(()=>pick({scene:'wall',pool:2}));
assert.throws(()=>pick({scene:'off',story:false}));
assert.throws(()=>pick({scene:'constructor'}));
assert.throws(()=>sceneFiles('__proto__'));
const image='data:image/webp;base64,UklGRg==';
for(const mode of [...modes,'ripple']){
  const count=mode==='wall'?3:mode==='cut'?2:1;
  const stills=Array(count).fill(image);
  assert.throws(()=>sceneFiles(mode,4,stills.slice(1)),/WebP/);
  assert.throws(()=>sceneFiles(mode,4,[image+'" onerror="bad',...stills.slice(1)]),/WebP/);
  assert.throws(()=>sceneFiles(mode,5,Array(5).fill(image)),/WebP/);
  const study=sceneFiles(mode,4,stills);
  assert.equal(study['scene.html'].split(image).length-1,count);
  for(const [name,content] of Object.entries(sceneFiles(mode,4)))if(name!=='scene.html')assert.equal(study[name],content);
}
assert.throws(()=>plan('portfolio','horizon',{scene:'fold',carry:true}));
assert.equal(plan('portfolio','horizon',{scene:'fold'}).carry,false);
const hotel=plan('place','horizon',{scene:'wall',task:'stay'});
assert.equal(hotel.steps[hotel.target].label,'Choice');
assert.equal(hotel.steps[hotel.target].pattern,'sweep');
assert.equal(sceneFiles('cut',2)['scene-template.html'].match(/<figure>/g).length,2);
assert.throws(()=>pick({image:['test.jpg'],scene:'cut'}));
assert.equal(pick({scene:'fold',single:true})(fixture),'fold');
assert(['panes','expand','loupe'].includes(pick({scene:'auto',single:true})(fixture)));
assert.equal(pick({scene:'off'})(fixture),undefined);
assert.equal(pick({scene:'ripple',single:true})(fixture),'ripple');
assert.equal(plan('portfolio','horizon',{scene:'ripple'}).scene,'ripple');
const many=pick({scene:'auto',pool:6});
assert.deepEqual(new Set(Array.from({length:5},()=>many(fixture))),new Set(['cut','wall','expand','loupe','panes']));
for(let seed=0;seed<64;seed++){
  const one=pick({scene:'auto',single:true});
  const scenes=Array.from({length:5},()=>one({...fixture,seed}));
  assert.equal(new Set(scenes.slice(0,3)).size,3);
  assert.equal(new Set(scenes.slice(2)).size,3);
  // A regular draw stops suggesting unsolicited scenes when it runs out.
  const optional=pick({pool:4});
  const got=Array.from({length:10},()=>optional({...fixture,seed})).filter(Boolean);
  assert.equal(got.length,new Set(got).size);
}
let offered=0;
for(let seed=0;seed<512;seed++){
  const p={...fixture,seed};
  const get=()=>pick({pool:4})(p);
  const a=get();
  assert.equal(a,get());
  assert.equal(pick({single:true,media:'photo'})(p),undefined);
  assert.notEqual(a,'fold');
  for(const n of [1,2,4]){
    const get=pick({scene:'auto',views:n,summary:'Printed concert posters for a film festival'});
    for(const task of ['sequence','invitation','publication','output','specimen'])
      assert.notEqual(get({...p,task}),'fold');
  }
  assert.equal(pick({pool:4})({...p,task:'service'}),undefined);
  assert.equal(pick({})(p),undefined);
  if(a){assert(modes.includes(a));offered++;}
}
assert(offered>80&&offered<175,'limit spontaneous layouts to a minority of eligible briefs');
for(const scene of modes){
  const files=sceneFiles(scene);
  for(const name of ['scene.js','scene.css','scene-template.html']){
    assert(files[name]);
    assert.doesNotMatch(files[name],/data:image|https?:|Pitch|<script|innerHTML|eval\(/);
  }
  for(const other of modes.filter(m=>m!==scene))
    assert(!files['scene.js'].includes('function '+other+'('));
}

// Virtual time for precise halfway and cancellation checks. Let the browser
// do real layout, focus, image decoding and ResizeObserver delivery.
const clock=`<script>
  window.framesDone=()=>new Promise(r=>native(()=>native(()=>r(true))));
  const native=requestAnimationFrame.bind(window);
  const pending=new Map();
  let time=0,id=0;
  performance.now=()=>time;
  window.requestAnimationFrame=fn=>{pending.set(++id,fn);return id;};
  window.cancelAnimationFrame=key=>pending.delete(key);
  window.advance=ms=>{
    time+=ms;
    const callbacks=[...pending.values()];
    pending.clear();
    for(const fn of callbacks)fn(time);
    return pending.size;
  };
</script>`;

async function page(b,html,width){
  const tab=await openTab(b);
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await tab.call('Emulation.setDeviceMetricsOverride',{width,height:800,mobile:width<600,deviceScaleFactor:1});
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  return tab;
}

async function swipe(tab){
  const [x,y,w]=await tab.evaluate(()=>{
    const r=document.querySelector('.ts-stage').getBoundingClientRect();
    return [r.left+r.width*.76,r.top+r.height*.46,r.width];
  });
  const point=(type,dx)=>tab.call('Input.dispatchTouchEvent',{
    type,touchPoints:type==='touchEnd'?[]:[{x:Math.round(x+w*dx),y:Math.round(y),id:7}]
  });
  await tab.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  await point('touchStart',0);
  await point('touchMove',-.14);
  assert(await tab.evaluate(()=>[...document.querySelectorAll('.ts-cut')].every(p=>p.hidden)),
    'leave the outgoing picture intact until release with reduced motion');
  await point('touchMove',-.37);
  await point('touchMove',-.52);
  await point('touchEnd',0);
  await tab.evaluate(()=>framesDone());
}

async function example(b,mode,width){
  const files=sceneFiles(mode);
  const source=files['scene.html']
    .replace('<link rel="stylesheet" href="scene.css">','<style>'+files['scene.css']+'</style>')
    .replace('<script defer src="scene.js"></script>',()=>clock+'<script>'+files['scene.js']+'</script>');
  const tab=await page(b,source,width);
  const ev=tab.evaluate;
  const tick=ms=>ev(ms=>advance(ms),ms);
  const render=()=>ev(()=>framesDone());
  const state=()=>ev(()=>{
    const one=q=>document.querySelector(q);
    const stage=one('.ts-stage');
    const card=one('.ts-print,.ts-leaf,.ts-cut');
    const button=one('.ts-toggle');
    return {active:!!one('[data-ts-enhanced]'),button:button?.textContent,
      height:stage?.clientHeight,transform:card?.style.transform,
      cut:card?.hidden?'hidden':card?.style.clipPath,visible:one('.ts-stage>img')?.alt,
      selected:one('.ts-caption')?.textContent||one('[aria-pressed=true]')?.textContent,
      focus:document.activeElement?.textContent?.slice(0,20),
      overflow:document.documentElement.scrollWidth>innerWidth};
  });
  const click=selector=>ev(sel=>document.querySelector(sel).click(),selector);
  const start=mode==='cut'?'.ts-work:nth-child(2)':'.ts-toggle';
  await ev(async()=>{await Promise.all([...document.querySelectorAll('figure img')].map(img=>img.decode()));});
  await render();
  const before=await state();
  assert(before.active&&!before.overflow);
  await click(start);
  assert.equal(await tick(120),1);
  await render();
  const halfway=await state();
  assert.equal(await tick(1100),0);
  await render();
  const end=await state();
  assert(!halfway.overflow&&!end.overflow);
  if(mode==='fold'){
    assert.notEqual(halfway.transform,before.transform);
    assert.notEqual(halfway.transform,end.transform);
    const panels=()=>ev(()=>[...document.querySelectorAll('.ts-leaf')].filter(el=>el.clientWidth).length);
    assert.equal(end.button,'Open flat');
    assert.equal(await panels(),8);
    await click(start);
    await tick(850);
    assert.equal((await state()).transform,before.transform);
    assert.equal(await panels(),1,'one unbroken print when the folds are flat');
    assert(await ev(()=>{
      const view=document.querySelector('.ts-stage'),img=view.querySelector('.ts-leaf img');
      return Math.abs(view.getBoundingClientRect().width-img.getBoundingClientRect().width)<1;
    }));
  }else if(mode==='cut'){
    assert.match(halfway.cut,/polygon/);
    assert.equal(end.cut,'hidden');
    assert.equal(end.visible,'Pitch study');
    await ev(()=>{
      const k=document.querySelector('[aria-pressed=true]');
      k.focus();k.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));
    });
    assert.equal((await state()).focus,'Stereo');
    assert.equal((await state()).visible,'Stereo study','arrow navigation is immediate');
    await tick(850);
    assert.equal((await state()).visible,'Stereo study');
    await click('.ts-work');
    await tick(82);
    const ongoing=await state();
    assert.match(ongoing.cut,/polygon/);
    await click(start);
    assert.equal((await state()).cut,ongoing.cut,'preserve the visible crop on a third choice');
    assert.equal((await state()).visible,ongoing.visible);
    await tick(250);
    await tick(700);
    assert.equal((await state()).visible,'Pitch study');
    await click('.ts-work');
    await tick(62);
    const returning=await state();
    await click(start);
    assert.equal((await state()).cut,returning.cut,'reverse without a new entrance');
    await tick(500);
    assert.equal((await state()).visible,'Pitch study');
  }else{
    assert(halfway.height>before.height&&halfway.height<end.height,
      'resize observation must not cancel the gallery halfway');
    await click('.ts-print:nth-child(3)');
    await tick(65);
    const closing=await state();
    await click('.ts-next');
    await tick(0);
    assert.equal((await state()).height,closing.height,'do not snap a closing index shut');
    assert.equal((await state()).transform,closing.transform);
    await click('.ts-back');
    await tick(850);
    await render();
    assert.equal((await state()).height,before.height);
    assert.equal((await state()).selected,'Stereo');
    await click('.ts-next');
    await tick(130);
    await click('.ts-back');
    await tick(850);
    assert.equal((await state()).selected,'Stereo');
  }
  await click(start);
  await tick(100);
  await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await render();
  assert.equal(await tick(0),0);
  if(mode==='fold'){
    assert(await ev(()=>document.querySelector('.ts-toggle').hidden));
    assert.equal((await state()).transform,before.transform);
  }else{
    await click(mode==='cut'?'.ts-work':'.ts-next');
    assert.equal(await tick(0),0);
    assert.equal((await state()).selected,mode==='cut'?'Current':'Arc');
  }
  if(width===320&&mode!=='fold'){
    const current=(await state()).selected;
    await swipe(tab);
    assert.notEqual((await state()).selected,current,'touch also changes the image with reduced motion');
  }
  const done=await ev(()=>{
    const host=document.querySelector('[data-taste-scene]');
    host.dispatchEvent(new Event('taste:detach'));
    const img=host.querySelector('figure img');
    return !host.querySelector('.ts-tray')&&img.clientWidth>50&&img.isConnected;
  });
  assert(done);
  assert.equal(await tick(1000),0);
  await tab.close();
}

async function loading(b,mode,width){
  const f=sceneFiles(mode);
  const html=f['scene.html']
    .replace('<link rel="stylesheet" href="scene.css">','<style>'+f['scene.css']+'</style>')
    .replace('<script defer src="scene.js"></script>',()=>'<script>'+
      'const waitFor=document.querySelector("figure:last-of-type img");'+
      'Object.defineProperty(waitFor,"complete",{value:false,configurable:true});'+
      '</script><script>'+f['scene.js']+'</script>');
  const tab=await page(b,html,width);
  const result=await tab.evaluate(async()=>{
    await Promise.all([...document.querySelectorAll('figure img')].map(img=>img.decode()));
    const host=document.querySelector('[data-taste-scene]');
    const rect=()=>host.getBoundingClientRect().height;
    const delay=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    await delay();
    const start=rect();
    delete waitFor.complete;
    waitFor.dispatchEvent(new Event('load'));
    await delay();
    const ready=!!host.querySelector('button')&&host.hasAttribute('data-ts-enhanced')&&
      !host.querySelector('button').closest('[inert]');
    const height=rect();
    host.dispatchEvent(new Event('taste:detach'));
    return {start,height,ready,fallback:[...host.children].every(n=>n.matches('figure')&&n.offsetHeight>0)};
  });
  await tab.close();
  assert(result.ready&&result.fallback);
  assert(Math.abs(result.height-result.start)<=1,mode+' load shifted the gallery '+JSON.stringify(result));
}

// Exercise the real event handlers with a deterministic release speed.
// The separate swipe test covers browser capture and touch dispatch.
async function release(b,mode){
  const f=sceneFiles(mode);
  const html=f['scene.html']
    .replace('<link rel="stylesheet" href="scene.css">','<style>'+f['scene.css']+'</style>')
    .replace('<script defer src="scene.js"></script>',()=>clock+'<script>'+f['scene.js']+'</script>');
  const tab=await page(b,html,320);
  const picks=await tab.evaluate(async()=>{
    await Promise.all([...document.querySelectorAll('figure img')].map(img=>img.decode()));
    await framesDone();
    const stage=document.querySelector('.ts-stage');
    stage.setPointerCapture=()=>{};
    const send=(type,x,time)=>{
      const e=new PointerEvent('pointer'+type,{isPrimary:true,pointerId:7,clientX:x});
      Object.defineProperty(e,'timeStamp',{value:time});
      stage.dispatchEvent(e);
    };
    if(document.querySelector('.ts-cut')){
      // Interrupt a backward wrap, cross the origin and return to
      // exactly the same displacement on the same incoming picture.
      const crop=()=>document.querySelector('.ts-cut').style.clipPath;
      send('down',100,0);
      send('move',164,155);
      send('up',164,155);
      const edge=crop();
      send('down',180,186);
      send('move',66,216);
      send('move',180,280);
      if(edge!==crop())throw Error('reversing a wrap flipped the cut');
      send('cancel',180,300);
      advance(800);
      document.querySelector('.ts-work').dispatchEvent(new KeyboardEvent('keydown',{key:'Home'}));
    }
    const test=(ms,pause=0,stop='up',x=175)=>{
      send('down',200,0);
      send('move',175,ms);
      send(stop,x,ms+pause);
      advance(800);
      const keys=[...document.querySelectorAll('[aria-pressed]')];
      return keys.findIndex(el=>el.getAttribute('aria-pressed')==='true');
    };
    return [test(310),test(20,130),test(20,0,'cancel'),test(20),test(310,10,'up',70)];
  });
  await tab.close();
  assert.deepEqual(picks,[0,0,0,1,2],mode+' distinguishes a flick, a hold and a cancellation');
}

async function responsive(b){
  const fold=sceneFiles('fold'),cut=sceneFiles('cut');
  const [,mobile]=cut['scene.html'].match(/<img alt="Pitch study" src="([^"]+)"/);
  // Matching CSS breakpoints often change both intrinsic dimensions.
  const source=fold['scene.html']
    .replace('<link rel="stylesheet" href="scene.css">','<style>'+fold['scene.css']+'</style>')
    .replace('<div data-taste-scene="fold"','<div data-taste-scene="fold" data-crease=".52"')
    .replace('<figure><img','<figure><picture><source media="(max-width: 500px)" srcset="'+mobile+'"><img')
    .replace('></figure>','></picture></figure>');
  const tab=await page(b,source.replace('<script defer src="scene.js"></script>',()=>'<script>'+fold['scene.js']+'</script>'),1100);
  for(const width of [1100,375,790]){
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height:800,mobile:width<600,deviceScaleFactor:1});
    const result=await tab.evaluate(async narrow=>{
      const image=document.querySelector('figure img');
      for(let i=0;i<60;i++){
        await new Promise(requestAnimationFrame);
        if(!image.complete||!image.naturalWidth)continue;
        const leaves=[...document.querySelectorAll('.ts-leaf img')];
        if(leaves.length===8 && leaves.every(n=>n.currentSrc===image.currentSrc) &&
          (image.naturalWidth>image.naturalHeight)===narrow){
          const stage=document.querySelector('.ts-stage');
          return [true,Math.abs(stage.offsetWidth/stage.offsetHeight-image.naturalWidth/image.naturalHeight)<.02,
            Number(stage.style.getPropertyValue('--crease'))>0];
        }
      }
      return [];
    },width<500);
    assert.deepEqual(result,[true,true,true],'keep every fold on the current picture source');
  }
  await tab.close();
  const fallback=await page(b,source,390);
  assert(await fallback.evaluate(()=>document.querySelector('figure img').clientWidth>200));
  await fallback.close();
}

async function water(b,graphics){
  const files=sceneFiles('ripple');
  const source=files['scene.html']
    .replace('<link rel="stylesheet" href="scene.css">','<style>'+files['scene.css']+'</style>')
    .replace('<script defer src="scene.js"></script>',()=>clock+`<script>
      const makeContext=HTMLCanvasElement.prototype.getContext;
      window.pixels=[];
      HTMLCanvasElement.prototype.getContext=function(key,...args){
        if(key==='webgl'&&!${graphics})return null;
        const gl=makeContext.call(this,key,...args);
        if(gl&&key==='webgl'){
          const draw=gl.drawArrays.bind(gl);
          gl.drawArrays=(...v)=>{
            draw(...v);
            const bytes=new Uint8Array(64*64*4);
            gl.readPixels(Math.round(gl.drawingBufferWidth*.52)-32,Math.round(gl.drawingBufferHeight*.51)-32,64,64,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
            pixels.push(bytes.reduce((a,x)=>Math.imul(x^a,16777619)>>>0,2166136261));
          }
        }
        return gl;
      };
    </script><script>`+files['scene.js']+'</script>');
  const tab=await page(b,source,390);
  const ev=tab.evaluate;
  await ev(async()=>{
    await document.querySelector('img').decode();
    await framesDone();await framesDone();
  });
  const result=await ev(()=>{
    advance(50);advance(40);
    return {visible:!document.querySelector('[data-wave-toggle]').hidden,
      loaded:!!document.querySelector('img').naturalWidth,pixels};
  });
  assert.equal(result.loaded,true);
  assert.equal(result.visible,graphics);
  if(graphics){
    assert.equal(result.pixels.length,2);
    assert.notEqual(result.pixels[0],result.pixels[1],'the surface must visibly change');
    assert(await ev(()=>{
      const toggle=document.querySelector('[data-wave-toggle]');
      toggle.click();
      return document.querySelector('canvas').hidden&&advance(40)===0&&toggle.getAttribute('aria-pressed')==='false';
    }));
    await ev(()=>document.querySelector('[data-wave-toggle]').click());
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    assert(await ev(async()=>{
      await framesDone();
      return document.querySelector('canvas').hidden&&document.querySelector('[data-wave-toggle]').hidden&&advance(40)===0;
    }));
  }
  assert(await ev(()=>{
    document.querySelector('[data-taste-scene]').dispatchEvent(new Event('taste:detach'));
    return !document.querySelector('canvas')&&document.querySelector('img').clientWidth>100;
  }));
  await tab.close();
}

async function keys(b){
  const files=sceneFiles('wall');
  const source=files['scene.html']
    .replace('<link rel="stylesheet" href="scene.css">','<style>'+files['scene.css']+'</style>')
    .replace('<script defer src="scene.js"></script>',()=>'<script>'+files['scene.js']+'</script>');
  const tab=await page(b,source,1040);
  await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await tab.evaluate(async()=>{
    await Promise.all([...document.querySelectorAll('figure img')].map(img=>img.decode()));
    document.querySelector('.ts-print').focus();
  });
  const press=async(key,code)=>{
    for(const type of ['keyDown','keyUp'])await tab.call('Input.dispatchKeyEvent',{type,key,code,
      windowsVirtualKeyCode:code==='Enter'?13:0,text:code==='Enter'&&type==='keyDown'?'\r':''});
    return tab.evaluate(()=>{
      const view=document.querySelector('.ts-stage'),cards=[...view.children];
      return [view.getAttribute('role'),cards.indexOf(document.activeElement),
        cards.findIndex(c=>c.getAttribute('aria-pressed')==='true'),cards.filter(c=>c.tabIndex===0).length];
    });
  };
  assert.deepEqual(await press('ArrowRight','ArrowRight'),['toolbar',1,1,1]);
  assert.deepEqual(await press('End','End'),['toolbar',7,7,1]);
  assert.deepEqual(await press('Enter','Enter'),['group',7,7,8]);
  assert.deepEqual(await press('Home','Home'),['group',0,7,8]);
  assert.deepEqual(await press('Enter','Enter'),['toolbar',0,0,1]);
  assert.deepEqual(await press('ArrowLeft','ArrowLeft'),['toolbar',7,7,1]);
  await tab.close();
}

async function roundTrip(b){
  const files=sceneFiles('cut');
  const book=plan('portfolio','horizon',{seed:81,scene:'cut'});
  const tab=await page(b,storyboard(book,files),1200);
  const blob=await tab.evaluate(async()=>{
    if(!document.querySelector('a[href="scene.html"]'))return;
    let zip;
    URL.createObjectURL=b=>{zip=b;return 'blob:null/test'};
    HTMLAnchorElement.prototype.click=()=>{};
    document.getElementById('download').click();
    return new Promise(r=>{
      const reader=new FileReader();
      reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(zip);
    });
  });
  assert(blob);
  const saved=unpack(Buffer.from(blob,'base64'));
  for(const [name,data] of Object.entries(files))assert.equal(saved[name],data,name);
  assert.match(saved['sequence.txt'],/scene.html/);
  assert.match(saved['body.html'],/scene-template.html/);
  await tab.close();
}

if(!process.argv.includes('--no-browser')){
  const graphics=process.argv.includes('--webgl');
  const b=startChrome({args:['--disable-background-networking',...(graphics?CPU_GL:[])],startMs:30000});
  try {
    await b.ready;
    for(const mode of ['cut','wall'])for(const w of [1200,320])await loading(b,mode,w);
    for(const mode of ['cut','wall'])await release(b,mode);
    for(const mode of modes)for(const w of [1200,320])await example(b,mode,w);
    await responsive(b);
    await water(b,false);
    if(graphics)await water(b,true);
    await keys(b);
    await roundTrip(b);
  }finally{await b.close();}
}
console.log('ok - fold, cut, wall and opt-in refraction, '+offered+'/512 eligible draws, independent selection and exports');

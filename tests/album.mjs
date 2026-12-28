// node tests/album.mjs [--no-browser]
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { chapterFiles } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';
import { patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { storyboard } from '../skills/taste-skill/scripts/lib/story-board.mjs';
import { unpack } from './stored-zip.mjs';

const route=(summary,seed,media='photo',kind='portfolio')=>
  plan(kind,kind==='software'?'instrument':'horizon',{seed,media,summary,scene:kind==='software'||media==='film'?undefined:'auto'});
for(const summary of ['A printed zine','First photobook','photo album','FOTOBUCH','A travel journal','Autumn lookbook']){
  const rows=Array.from({length:64},(_,i)=>route(summary,i));
  const n=rows.filter(b=>b.chapter==='album').length;
  assert(n>0&&n<rows.length/2,summary);
  for(const [i,b] of rows.entries())assert.deepEqual(route(summary,i),b);
}
for(const [summary,media,kind] of [
  ['New album and tour dates'],['Book a table'],['A hotel with a book club'],
  ['Fotos im Format 3:2'],['Lookbooking'],['Gallery and prints'],['An album of film stills','film'],
  ['Photo book and gallery automation','ui','software'],['Picture book covers','data','software']
])
  for(let seed=0;seed<32;seed++)assert.notEqual(route(summary,seed,media,kind).chapter,'album',summary);
const files=chapterFiles('album');
assert.deepEqual(files,chapterFiles('album'));
const book=plan('portfolio','horizon',{chapter:'album',seed:22});
assert.equal(book.chapter,'album');
const group=assemble(book,patterns,files);
assert.equal(group.html.split('class="tc-art"').length-1,book.steps.filter(s=>s.linked).length);
assert(group.html.includes('data-taste-chapter="album"'));
for(const [name,src] of Object.entries(files)){
  assert(!src.includes('\r'));
  if(name!=='chapter.html')assert.doesNotMatch(src,/https?:|data:image|<script|innerHTML|eval\(|<style|Cross on foot|\.toDataURL|\.getImageData|preventDefault|onwheel/i);
}
assert(files['chapter-template.html'].includes('data-prev'));
assert(!chapterFiles('drift')['chapter.js'].includes('function volume'));
const dimensions=width=>({width,height:800,mobile:width<600,deviceScaleFactor:1});
async function display(b,html,width){
  const tab=await openTab(b);
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  return tab;
}



async function download(b,mode){
  const files=chapterFiles(mode);
  const book=plan('portfolio','horizon',{chapter:mode,seed:353});
  const tab=await display(b,storyboard(book,files),1270);
  const data=await tab.evaluate(async()=>{
    let file;
    URL.createObjectURL=f=>{file=f;return 'blob:null/test'};
    HTMLAnchorElement.prototype.click=()=>{};
    document.getElementById('download').click();
    const reader=new FileReader();
    return new Promise(r=>{reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(file)});
  });
  const result=unpack(Buffer.from(data,'base64'));
  for(const name of Object.keys(files))assert.equal(result[name],files[name]);
  await tab.close();
}



function sample(settings={}){
  let html=files['chapter.html']
    .replace('<link rel="stylesheet" href="chapter.css">',
      '<style>'+files['chapter.css']+'[data-taste-chapter]{--tc-top:48px}body{padding-block:340px}</style>')
    .replace('<div data-taste-chapter="album"','<div data-taste-chapter="album" data-prev="Zurück" data-next="Weiter"')
    .replace('<script defer src="chapter.js"></script>','')
    .replace(/<img [^>]+>/g,s=>'<picture>'+s+'</picture>');
  if(settings.long)html=html.replace('At low tide,','Take the ferry across. '.repeat(132)+'At low tide,');
  if(settings.extra)html=html.replace('<picture>',()=>settings.extra+'<picture>');
  if(settings.broken)html=html.replace(/src="[^"]+"/,'src="data:,"');
  if(settings.twin)html=html.replace(/<picture>.*?<\/picture>/,s=>s+s);
  if(!settings.static)html=html.replace('</body>','<script>'+files['chapter.js']+'</script></body>');
  return html;
}

async function settle(tab,value=0){
  return tab.evaluate(async value=>{
    const raf=async frames=>{while(frames-->0)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-chapter]');
    await Promise.all([...document.images].map(im=>im.decode().catch(()=>{})));
    await raf(4);
    const rows=[...root.querySelectorAll('.tc-copy')];
    const desk=root.querySelector('.ta-desk');
    const center=(48+innerHeight+(innerWidth<=800&&desk?desk.offsetHeight:0))/2;
    const offsets=rows.map(r=>r.getBoundingClientRect().top+scrollY+r.offsetHeight/2-center);
    if(value!==null){
      const k=Math.floor(value),t=value-k;
      scrollTo(0,Math.round((1-t)*offsets[k]+t*(offsets[k+1]||0)));
    }
    await raf(4);
    const c=root.querySelector('canvas'),btn=[...root.querySelectorAll('button')];
    let pixels=[];
    if(c){
      const ctx=c.getContext('2d');
      for(const x of [.08,.32,.6,.77,.9])
        for(const y of [.29,.55,.69])pixels.push(...ctx.getImageData(c.width*x,c.height*y,1,1).data);
    }
    return {
      active:!!c, mounted:root.hasAttribute('data-tc-mounted'), pixels,
      labels:btn.map(b=>b.getAttribute('aria-label')), disabled:btn.map(b=>b.getAttribute('aria-disabled')),
      width:document.documentElement.scrollWidth, max:document.documentElement.clientWidth, height:root.offsetHeight,
      visible:[...root.querySelectorAll('img')].filter(e=>e.naturalWidth&&e.clientWidth>8).length,
      heads:rows.filter(r=>r.querySelector('h2').offsetWidth>4).length
    };
  },value);
}

async function drag(tab){
  const {x,y,w,top}=await tab.evaluate(()=>{
    const r=document.querySelector('.ta-bound').getBoundingClientRect();
    return {x:r.x+r.width*.88,y:r.y+r.height*.46,w:r.width,top:scrollY};
  });
  const point=(type,dx=0,dy=0)=>tab.call('Input.dispatchMouseEvent',{
    type:'mouse'+type,x:x-dx*w,y:y+dy,button:'left',buttons:type==='Released'?0:1,
    clickCount:type==='Moved'?0:1
  });
  await tab.call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});
  await point('Pressed');
  await point('Moved',.01,42);
  await point('Released',.01,42);
  const rest=await settle(tab,null);
  assert.equal(await tab.evaluate(()=>scrollY),top,'vertical movement must not turn a page');
  await point('Pressed');
  await point('Moved',.26);
  const lift=await settle(tab,null);
  await point('Moved',.53);
  const pull=await settle(tab,null);
  assert.notDeepEqual(lift.pixels,rest.pixels,'lift the edge under the pointer');
  assert.notDeepEqual(pull.pixels,lift.pixels,'follow the pointer across the seam');
  assert.equal(await tab.evaluate(()=>scrollY),top,'do not scroll while held');
  await point('Released',.53);
  assert(await tab.evaluate(async()=>{
    for(let i=0;i<120;i++){
      await new Promise(r=>requestAnimationFrame(r));
      if(document.querySelector('.ta-bound button')?.getAttribute('aria-disabled')==='false')return true;
    }
  }),'release completes the page turn');
  await tab.evaluate(()=>scrollBy({top:0,behavior:'instant'}));
}

// On a small screen the binding and the selected caption travel together.
async function captions(browser){
  const tab=await display(browser,sample(),390);
  await tab.evaluate(()=>{
    for(const [i,w] of [...document.querySelectorAll('.tc-copy')].entries()){
      w.querySelector('h2').textContent=['The beach','The ferry','The pier'][i];
      w.querySelector('p').textContent='The first view from the water.';
    }
  });
  for(const t of [0,.45,.6,1.3,1.9,1,.46]){
    const data=await settle(tab,t);
    assert(data.active);
    const result=await tab.evaluate(()=>{
      const index=[],rect=e=>e.getBoundingClientRect();
      let top=0,bottom=0;
      for(const [i,w] of [...document.querySelectorAll('.tc-copy')].entries()){
        if(getComputedStyle(w).clipPath!=='none')continue;
        index.push(i);
        top=rect(w.querySelector('h2')).top-rect(document.querySelector('.ta-desk')).bottom;
        bottom=innerHeight-rect(w.querySelector('p')).bottom;
      }
      return {index,top,bottom};
    });
    assert.deepEqual(result.index,[Math.round(t)],'caption at '+t);
    assert(result.top>=7&&result.bottom>0,JSON.stringify(result));
  }
  await tab.evaluate(()=>{
    const a=document.createElement('a');
    a.href='#pier';a.textContent='See the pier';
    document.querySelectorAll('.tc-copy p')[1].append(' ',a);
  });
  // Focus the link at rest, below the fold and after it has moved behind
  // the binding. A fractional inset on the row may still expose the link.
  for(const stop of [1,.28,1.83]){
    await settle(tab,stop);
    const link=await tab.evaluate(async()=>{
      const a=document.querySelector('.tc-copy a');a.focus();
      for(let i=0;i<6;i++)await new Promise(r=>requestAnimationFrame(r));
      const row=a.closest('.tc-copy'),edge=document.querySelector('.ta-desk').getBoundingClientRect().bottom;
      const visible=document.activeElement===a && row.style.getPropertyValue('--ta-note')==='0px' &&
        Array.from(a.getClientRects()).every(r=>r.top>edge&&r.bottom<=innerHeight&&
          document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===a);
      a.blur();
      return visible;
    });
    assert(link,'reachable link in the normal reading flow at '+stop);
  }
  await tab.close();
}

async function check(browser,width){
  const tab=await display(browser,sample({twin:true}),width);
  const a=await settle(tab,0);
  assert(a.active&&a.mounted&&a.width===a.max&&a.heads===3,JSON.stringify(a));
  assert.deepEqual(a.disabled,['true','false']);
  assert.deepEqual(a.labels,['Zurück','Weiter · Take the ferry back']);
  if(width<=800){
    const {gap,next}=await tab.evaluate(()=>{
      const rect=e=>e.getBoundingClientRect();
      const c=rect(document.querySelector('.ta-bound canvas'));
      const [a,b]=document.querySelectorAll('.tc-copy h2');
      return {gap:rect(a).top-(c.y+c.height*.86),next:rect(b).top};
    });
    assert(gap>=16&&gap<130&&next>800,JSON.stringify({gap,next}));
  }
  const middle=await settle(tab,.45);
  const b=await settle(tab,1);
  const end=await settle(tab,2);
  assert.deepEqual(end.disabled,['false','true']);
  assert.notDeepEqual(a.pixels,middle.pixels);
  assert.notDeepEqual(b.pixels,middle.pixels);
  assert.notDeepEqual(b.pixels,end.pixels);
  assert.deepEqual(await settle(tab,.45),middle);
  assert.deepEqual(await settle(tab,0),a);
  await tab.evaluate(()=>{
    const next=document.querySelector('.ta-bound button:last-child');
    next.focus({preventScroll:true});
    next.click();
  });
  const ready=await tab.evaluate(async()=>{
    for(let i=0;i<120;i++){
      await new Promise(r=>requestAnimationFrame(r));
      if(document.querySelector('.ta-bound button')?.getAttribute('aria-disabled')==='false')return true;
    }
    return false;
  });
  assert(ready,'page changed');
  await tab.evaluate(()=>scrollBy({top:0,behavior:'instant'}));
  for(const name of ['prefers-reduced-motion','forced-colors']){
    await tab.call('Emulation.setEmulatedMedia',{features:[{name,value:name==='forced-colors'?'active':'reduce'}]});
    const still=await settle(tab,.3);
    assert(!still.active&&still.width===still.max&&still.heads===3);
    assert.equal(still.visible,4);
    await tab.call('Emulation.setEmulatedMedia',{features:[]});
    assert.deepEqual((await settle(tab,0)).pixels,a.pixels);
  }
  await drag(tab);
  await tab.call('Emulation.setDeviceMetricsOverride',{...dimensions(width),height:480});
  assert(!(await settle(tab,1)).active);
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>800?320:1300));
  const other=await settle(tab,.25);
  assert(other.active&&other.width===other.max);
  await tab.evaluate(()=>document.querySelector('[data-taste-chapter]').dispatchEvent(new Event('taste:detach')));
  const clean=await settle(tab,1);
  assert(!clean.mounted&&!clean.active&&clean.visible===4);
  await tab.close();
}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const width of [1440,390,320])await check(browser,width);
    await captions(browser);
    for(const opts of [{broken:true},{static:true},{extra:'Keep this text'},{extra:'<button>Choose</button>'}]){
      const tab=await display(browser,sample(opts),320);
      const data=await settle(tab,.3);
      assert(!data.active&&data.visible===(opts.broken?2:3)&&data.width===320&&data.heads===3);
      await tab.close();
    }
    const long=await display(browser,sample({long:true}),320);
    const data=await settle(long,0);
    assert(data.height>2400&&data.width===320&&data.heads===3,JSON.stringify(data));
    await long.evaluate(()=>document.documentElement.style.fontSize='28px');
    const large=await settle(long,1);
    assert(large.width===320&&large.heads===3&&large.height>data.height);
    await long.close();
    await download(browser,'album');
  }finally{await browser.close()}
}
console.log('ok - photo albums, whole captions, grabbing and releasing, controls, motion preferences and export');

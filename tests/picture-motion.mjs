// Exercise a single public image in its own document with no external requests.
import assert from 'node:assert/strict';
import { picture } from './fixture-picture.mjs';
import { chooseScene,sceneFiles } from '../skills/taste-skill/scripts/lib/scene.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { startChrome,openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { storyboard } from '../skills/taste-skill/scripts/lib/story-board.mjs';
import { unpack } from './stored-zip.mjs';

const cameras=['expand','panes','loupe'];
const counts=Object.fromEntries(cameras.map(m=>[m,0]));
const opts={scene:'auto',story:true,media:'photo',single:true};
for(const kind of ['place','product','portfolio','site']){
  for(let seed=0;seed<256;seed++){
    const pick=chooseScene(kind,opts);
    const input={task:'stay',id:'horizon',seed};
    const m=pick(input);
    assert(cameras.includes(m));
    assert.equal(m,chooseScene(kind,opts)(input));
    counts[m]++;
    assert.deepEqual(new Set([m,pick(input),pick(input)]),new Set(cameras));
    assert.equal(chooseScene(kind,{...opts,single:false,image:['one.png']})(input),m);
  }
}
for(const count of Object.values(counts))assert(count>220 && count<460);
for(const m of cameras){
  const files=sceneFiles(m);
  const study='data:image/webp;base64,UklGRg==';
  const local=sceneFiles(m,1,[study]);
  assert.equal(local['scene.html'].split(study).length,2);
  assert.throws(()=>sceneFiles(m,1,[]));
  assert.throws(()=>sceneFiles(m,1,[study+'"><img>']));
  for(const key of ['scene.js','scene.css','scene-template.html']){
    assert.equal(files[key],local[key]);
    assert.doesNotMatch(files[key],/data:image|https?:|<script|innerHTML|eval\(/);
  }
  for(const other of cameras.filter(k=>k!==m))assert(!files['scene.js'].includes('function '+other+'('));
  const book=plan('place','horizon',{task:'stay',scene:m});
  assert.equal(book.scene,m);
  assert(!['finish','open','rows'].includes(book.steps[book.target].part));
}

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

const png=(w,h)=>'data:image/png;base64,'+picture(w,h).toString('base64');
const small=png(200,265),wide=png(640,342);
function sample(mode,js=true){
  const f=sceneFiles(mode);
  const html=f['scene-template.html'].replace('<img alt="" src="art-1.jpg">',
    '<picture><source media="(max-width: 550px)" srcset="'+small+'">'+
    '<img alt="Mountain" src="'+wide+'"></picture>');
  return '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">'+
    '<style>'+f['scene.css']+'body{margin:0;padding:850px 0;}</style>'+html+
    (js?'<script>'+f['scene.js']+'</script>':'');
}
async function settle(tab,y){
  return tab.evaluate(async y=>{
    scrollTo(0,y);
    for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));
    await Promise.all([...document.images].map(img=>img.decode()));
    for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));
    const box=document.querySelector('.ts-window');
    const photos=[...document.images],b=box.getBoundingClientRect();
    const layers=photos.slice(1).filter(p=>!p.hidden);
    return {ready:box.parentElement.hasAttribute('data-ts-mounted'),
      clip:box.style.clipPath,offset:layers.map(e=>e.style.transform),
      layers:layers.length,wide:photos[0].naturalWidth,opacity:getComputedStyle(photos[0].parentNode).opacity,
      bad:photos.filter(im=>!im.complete||im.currentSrc!==photos[0].currentSrc).length,
      width:b.width,height:b.height,top:b.top,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
      interactive:document.querySelectorAll('button:not([hidden])').length};
  },y);
}
async function inspect(tab,w){
  const {call,evaluate}=tab;
  const state=()=>evaluate(()=>{
    const key=document.querySelector('button'),pic=document.querySelector('.ts-paint');
    return [document.activeElement===key,key.getAttribute('aria-pressed'),pic.hidden,pic.style.transformOrigin];
  });
  const press=async(key,code)=>{
    for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:code,text:key==='Enter'&&type==='keyDown'?'\r':''});
  };
  if(w<600){
    await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
    const tap=async()=>{
      await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:100,y:180,id:2}]});
      await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(0)))));
    };
    await tap();
    assert.deepEqual((await state()).slice(1,3),['true',false]);
    await tap();
    assert.deepEqual((await state()).slice(1,3),['false',true]);
    return;
  }
  await press('Tab',9);
  assert.deepEqual((await state()).slice(0,3),[true,'false',true]);
  await press('Enter',13);
  const a=await state();
  assert.deepEqual(a.slice(0,3),[true,'true',false]);
  await press('ArrowRight',39);
  assert.notEqual((await state())[3],a[3]);
  await press('Escape',27);
  assert.deepEqual((await state()).slice(0,3),[true,'false',true]);
  await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:200,y:218});
  assert.equal((await state())[2],false);
}

async function exercise(b,mode,w){
  const tab=await display(b,sample(mode),w);
  const mid=await settle(tab,390);
  assert(mid.ready&&mid.width>0&&mid.height>0);
  assert.equal(mid.overflow,0);
  assert.equal(mid.bad,0);
  assert.equal(mid.wide,w<600?200:640);
  if(mode==='panes'){
    assert.equal(mid.layers,3);
    assert.equal(mid.opacity,'0');
    assert.equal(new Set(mid.offset).size,3);
  }else if(mode==='expand')assert.match(mid.clip,/^inset/);
  else assert.equal(mid.interactive,1);
  const rest=await settle(tab,794);
  assert.equal(rest.layers,0);
  assert.equal(rest.clip,'');
  assert.equal(rest.opacity,'1');
  if(mode==='loupe')await inspect(tab,w);
  const reduced=async reduce=>tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]});
  await reduced(true);
  const still=await settle(tab,390);
  assert.equal(still.layers,0);
  assert.equal(still.clip,'');
  assert.equal(still.opacity,'1');
  await reduced(false);
  assert.deepEqual(await settle(tab,390),mid,'return to the same point after reversal');
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(w<600?1100:350));
  const other=await settle(tab,398);
  assert.equal(other.bad,0);
  assert.equal(other.wide,w<600?640:200);
  assert.equal(other.overflow,0);
  if(mode!=='loupe'){
    // At the end of a page a short photo has less travel than the usual
    // entrance. It still has to resolve to a single intact image.
    await tab.evaluate(()=>{
      document.body.style.paddingBottom='0';
      document.querySelector('figure').style.width='170px';
    });
    const bottom=await settle(tab,10000);
    assert.equal(bottom.layers,0,'no paint layers at the document bottom');
    assert.equal(bottom.clip,'','last photo is fully visible');
    assert.equal(bottom.opacity,'1');
    const returning=await settle(tab,Math.round(850-dimensions(w).height+bottom.height*.42));
    assert(mode==='panes'?returning.layers===3:returning.clip.startsWith('inset('));
    assert.deepEqual(await settle(tab,10000),bottom);
    await tab.evaluate(()=>{document.body.style.paddingTop='0';dispatchEvent(new Event('resize'));});
    const short=await settle(tab,0);
    assert.equal(short.layers,0);
    assert.equal(short.clip,'');
    assert.equal(short.opacity,'1');
  }
  await tab.evaluate(()=>document.querySelector('figure').dispatchEvent(new Event('taste:detach')));
  const clean=await settle(tab,411);
  assert(!clean.ready);
  assert.equal(clean.interactive+clean.layers,0);
  assert.equal(clean.opacity,'1');
  assert.equal(clean.clip,'');
  assert.equal(await tab.evaluate(()=>document.images.length),1);
  await tab.close();
}
async function download(b,mode){
  const files=sceneFiles(mode);
  const book=plan('portfolio','horizon',{scene:mode,seed:353});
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

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const mode of cameras){
      const simple=await display(browser,sample(mode,false),390);
      const fallback=await settle(simple,600);
      assert(!fallback.ready&&fallback.width>300&&fallback.height>0&&fallback.opacity==='1');
      await simple.close();
      for(const width of [1200,320])await exercise(browser,mode,width);
      await download(browser,mode);
    }
  }finally{await browser.close();}
}
console.log('ok - single photo, movement, zoom, touch, reduced motion and export',counts);

// Endings are subject-specific and leave the actual booking action outside
// the moving frame. Compare the same native scroll positions in both directions.
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { sceneFiles, chooseScene } from '../skills/taste-skill/scripts/lib/scene.mjs';
import { pageFiles, patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { storyboard } from '../skills/taste-skill/scripts/lib/story-board.mjs';
import { unpack } from './stored-zip.mjs';

const modes=['arch','curtain'],counts={arch:0,curtain:0};
for(const [summary,expected] of [
  ['rooms, hotel booking and breakfast','arch'],['guided hikes, choose a departure and book','arch'],
  ['Kino, Tickets buchen','curtain'],['theatre listings and showtimes','curtain'],
  ['theatre job listings and ticket sales',undefined],['local market',undefined],['painting, no cinema or concert hall',undefined]
]){
  for(let seed=0;seed<256;seed++){
    const options={seed,summary,task:'human-scale',scene:'auto',pool:3,media:'photo'};
    const book=plan('place','horizon',options);
    if(!modes.includes(book.scene))continue;
    assert.equal(expected,book.scene,summary);
    counts[expected]++;
    assert.equal(book.target,book.steps.length-1);
    assert.deepEqual(book,plan('place','horizon',options));
    const last=book.steps.at(-1);
    assert.equal(last.part,'finish');
    assert(!last.linked);
    const files=pageFiles(book,patterns);
    assert(files.text.includes(book.closing));
    assert(files.html.includes('scene-template.html outside'));
  }
}
for(const mode of modes)assert(counts[mode]>120&&counts[mode]<350,JSON.stringify(counts));

for(const [summary,expected] of [['hotel stay','arch'],['cinema','curtain']]){
  for(let seed=0;seed<64;seed++){
    const draw=chooseScene('place',{story:true,media:'photo',single:true,scene:'auto',summary});
    const picks=Array.from({length:3},(_,i)=>draw({task:'local',id:'horizon',seed:seed+i}));
    assert(new Set(picks).size===3);
    assert(picks.filter(k=>k===expected).length<=1);
  }
  assert(!chooseScene('place',{story:true,scene:'off',summary})({seed:0}));
}
assert.throws(()=>plan('dashboard','proof',{scene:'curtain'}));
const source='data:image/webp;base64,UkZJRgA=';
for(const mode of modes){
  const files=sceneFiles(mode,3,undefined,44);
  assert.deepEqual(files,sceneFiles(mode,3,undefined,44));
  assert(files['scene.css'].includes('animation-timeline'));
  assert(files['scene.html'].includes('data:image/svg+xml;base64,'));
  assert(!files['scene-template.html'].includes('data:image/'));
  assert(!files['scene-template.html'].includes('Night bus'));
  const privateFiles=sceneFiles(mode,3,[source],44);
  assert.deepEqual(Object.keys(files).filter(k=>privateFiles[k].includes(source)),['scene.html']);
  assert.throws(()=>sceneFiles(mode,3,['https://invalid.test/image.jpg']));
}

function sample(mode,options={}){
  const s=sceneFiles(mode,options.count??3,undefined,options.seed??0);
  let page=s['scene.html'].replace('<link rel="stylesheet" href="scene.css">','<style>'+s['scene.css']+'</style>')
    .replace('<script defer src="scene.js"></script>','')
    .replace('Back to the start','Visit');
  if(options.long)page=page.replace('</h2>',' Long title'.repeat(65)+'</h2>');
  if(options.link)page=page.replace('</h3>','<a href="#study">More</a></h3>');
  if(options.zoom)page=page.replace('<body>','<body style="font-size:235%">');
  const js=options.static?'':'<script>'+s['scene.js']+'</script>';
  return page.replace('</body>',js+'</body>');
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

async function download(browser,mode,files){
  const summary='PrivateSourceMarker '+mode;
  const book=plan('place','horizon',{summary,scene:mode,seed:914,chapter:'off'});
  assert.equal(book.scene,mode);
  const html=storyboard(book,files);
  assert(!html.includes('PrivateSourceMarker'));
  const tab=await display(browser,html,1100);
  const data=await tab.evaluate(async()=>{
    let file;
    URL.createObjectURL=f=>{file=f;return 'blob:null/test'};
    HTMLAnchorElement.prototype.click=()=>{};
    document.getElementById('download').click();
    const reader=new FileReader();
    return new Promise(r=>{reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(file)});
  });
  const bytes=Buffer.from(data,'base64');
  const result=unpack(bytes);
  for(const [name,value] of Object.entries(files)){
    assert.equal(result[name],value.toString());
    if(Buffer.isBuffer(value))assert(bytes.includes(value));
  }
  await tab.close();
}
const pose=(tab,t)=>tab.evaluate(async t=>{
  const host=document.querySelector('[data-taste-scene]'),q=s=>host.querySelector(s);
  for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));
  const box=q('.te-walk').getBoundingClientRect();
  scrollTo(0,scrollY+box.top+Math.max(0,box.height-innerHeight)*t);
  for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r));
  const view=q('.te-screen'),rect=view.getBoundingClientRect();
  const copy=q('.te-lead').getBoundingClientRect();
  const cloth=q('.te-traveller');
  const folds=[...(q('.te-drape')?.children||[])].map(el=>{
    const m=new DOMMatrix(getComputedStyle(el).transform);
    return [m.a,m.d,m.c,m.e,el.offsetWidth];
  });
  const pics=[...host.querySelectorAll('img')].filter(el=>el.offsetWidth>0);
  return {
    active:host.hasAttribute('data-te-travel'),
    ready:host.hasAttribute('data-te-ready'),
    supported:CSS.supports('animation-timeline:view()'),
    stage:q('.te-stage').getBoundingClientRect().top,
    copy:copy.bottom,view:[rect.top,rect.width],
    screen:getComputedStyle(view).clipPath,
    folds,panels:cloth?.childElementCount??0,hidden:cloth?.getAttribute('aria-hidden')??null,
    curtain:folds.at(-1)?.[3]??null,
    control:q('.te-next a').innerText,
    images:pics.length,
    choice:host.querySelectorAll('button').length,
    overflow:document.documentElement.scrollWidth>innerWidth+1,
    last:q('.te-next').getBoundingClientRect().top
  };
},t);

async function choose(tab){
  const res=await tab.evaluate(async()=>{
    const host=document.querySelector('[data-taste-scene]');
    const list=[...host.querySelectorAll('button')],picked=[];
    host.addEventListener('taste:pick',event=>picked.push(event.detail.index));
    await Promise.all([...host.querySelectorAll('img')].map(img=>{img.loading='eager';return img.decode()}));
    for(const n of [2,0,2,2,1]){
      list[n].focus();
      list[n].click();
    }
    await Promise.all(document.getAnimations().filter(a=>a.timeline===document.timeline).map(a=>a.finished));
    const pictures=[...host.querySelectorAll('img')].filter(el=>!el.hidden);
    return [picked,pictures.length,pictures[0]?.alt,host.querySelector('.te-note').textContent,
      list.map(b=>b.getAttribute('aria-pressed')),list[1]===document.activeElement];
  });
  assert.deepEqual(res,[[2,0,2,1],1,'Study for Docklands','Two neighbours on opposite sides of the canal exchange letters.',
    ['false','true','false'],true]);
}

async function deferred(browser){
  const tab=await display(browser,sample('curtain'),1050);
  await pose(tab,.35);
  const state=await tab.evaluate(async()=>{
    const buttons=[...document.querySelectorAll('button')],images=[...document.images];
    const pending=[],events=[];
    const host=document.querySelector('[data-taste-scene]');
    host.addEventListener('taste:pick',event=>events.push(event.detail.index));
    for(const i of [1,2]){
      Object.defineProperty(images[i],'complete',{value:false});
      images[i].decode=()=>new Promise(done=>{pending[i]=done});
    }
    const selected=()=>buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    buttons[1].click();buttons[2].click();
    const waiting=selected();
    pending[2]();await Promise.resolve();
    pending[1]();await Promise.resolve();
    const latest=selected();
    buttons[1].click();
    host.dispatchEvent(new Event('taste:detach'));
    pending[1]();await Promise.resolve();
    return [waiting,latest,events,images.every(e=>!e.hidden&&e.loading==='lazy')];
  });
  assert.deepEqual(state,[0,2,[2],true]);
  await tab.close();
}

async function run(browser,mode,width){
  const tab=await display(browser,sample(mode,{seed:width===390?18:8}),width);
  const a=await pose(tab,0),b=await pose(tab,.61),c=await pose(tab,1);
  assert(!a.overflow&&!b.overflow&&!c.overflow,mode+' at '+width);
  assert(a.ready&&b.ready&&c.ready);
  assert.equal(a.active,a.supported,mode+' at '+width);
  assert.equal(a.images,1);
  assert.equal(a.choice,mode==='arch'?0:3);
  assert.equal(a.control,'Visit');
  if(a.supported){
    for(const p of [a,b,c])assert(Math.abs(p.stage)<1.2,mode+' must stay in the viewport');
    assert(c.last>790&&c.copy<0);
    assert.notEqual(mode==='arch'?a.screen:a.curtain,mode==='arch'?c.screen:c.curtain);
    if(mode==='curtain'){
      for(const p of [a,b,c]){
        assert.equal(p.panels,2);
        assert.equal(p.hidden,'true');
        assert.equal(p.folds.length,9);
        for(const [i,[horizontal,vertical,,,span]] of p.folds.entries()){
          assert.equal(horizontal,1);
          assert.equal(vertical,1);
          assert.equal(span,a.folds[i][4]);
        }
      }
      assert.equal(a.curtain,0);
      assert(b.curtain<b.folds.at(-2)[3]&&b.folds.at(-2)[3]<b.folds[0][3]);
      assert(b.folds.at(-1)[2]>0,'the hem trails the rail');
      assert.equal(c.folds.at(-1)[2],0);
      assert(c.curtain<-.455*width&&c.curtain>-.5*width,'leave a narrow wing beyond the still');
    }else assert(!c.panels);
    assert.deepEqual(await pose(tab,.61),b);
  }
  if(mode==='curtain')await choose(tab);
  for(const name of ['prefers-reduced-motion','forced-colors']){
    await tab.call('Emulation.setEmulatedMedia',{features:[{name,value:name==='forced-colors'?'active':'reduce'}]});
    const still=await pose(tab,.1);
    assert(!still.active&&!still.overflow&&!still.panels);
    assert.equal(still.images,1);
    assert.equal(still.control,'Visit');
    if(mode==='curtain')await choose(tab);
    await tab.call('Emulation.setEmulatedMedia',{features:[]});
    assert.equal((await pose(tab,.2)).active,a.supported);
  }
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>800?320:1300));
  assert(!(await pose(tab,.84)).overflow);
  await tab.evaluate(()=>{
    document.querySelector('button')?.click();
    document.querySelector('[data-taste-scene]').dispatchEvent(new Event('taste:detach'));
  });
  const clean=await pose(tab,0);
  assert(!clean.ready&&!clean.active&&!clean.overflow&&!clean.panels);
  assert.equal(clean.images,mode==='arch'?1:3);
  assert(!clean.choice);
  await tab.close();
}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    await deferred(browser);
    for(const mode of modes){
      for(const width of [1220,390])await run(browser,mode,width);
      for(const opts of [{long:true},{static:true},{zoom:true},{count:1},...(mode==='arch'?[]:[{link:true}])]){
        const tab=await display(browser,sample(mode,opts),320);
        const r=await pose(tab,.4);
        assert(!r.overflow);
        if(opts.long)assert(!r.active);
        if(opts.static||opts.link)assert(!r.ready&&!r.active);
        if(opts.count)assert.equal(r.choice,0);
        await tab.close();
      }
      await download(browser,mode,sceneFiles(mode,3,undefined,914));
    }
  }finally{await browser.close();}
}
console.log('ok - closing views, title switching, fallbacks and exported scene',counts);

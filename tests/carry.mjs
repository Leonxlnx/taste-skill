// Motion between two real layouts. Node 22+, no network or dependencies.
// Optional GSAP check with TASTE_TEST_GSAP pointing to a local gsap/dist.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startChrome,openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { sweep } from '../skills/taste-skill/scripts/lib/carry-route.mjs';
import { carryScript,code } from '../skills/taste-skill/scripts/lib/carry.mjs';
import { sample } from '../skills/taste-skill/scripts/lib/carry-sample.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { storyboard } from '../skills/taste-skill/scripts/lib/story-board.mjs';
import { unpack } from './stored-zip.mjs';

function geometry(){
  const from={x:248,y:100,w:160},to={x:202,y:1050,w:110};
  const go=boxes=>sweep(from,to,.8,480,boxes);
  assert(go([]));
  assert.equal(go([{l:0,r:480,t:372.000001,b:372.000002}]),null,'thin wall');
  assert.equal(go([{l:0,r:480,t:89,b:140}]),null,'covered origin');
  assert.equal(go([{l:0,r:480,t:1050,b:1099}]),null,'covered destination');
  assert.equal(go([{l:0,r:210,t:400,b:460},{l:254,r:470,t:400,b:480}]),null,'too narrow');
  assert.equal(sweep(to,from,.8,480,[]),null,'backwards');
  assert.equal(sweep(from,to,0,480,[]),null,'empty');
  assert.equal(sweep(from,to,.5,280,[]),null,'clipped');
  const gaps=[{l:210,r:480,t:290,b:420},{l:0,r:282,t:660,b:800}];
  const turn=go(gaps);
  assert(turn&&turn(.27).x<210&&turn(.72).x>282);
  assert.deepEqual(turn(-3),from);assert.deepEqual(turn(4),to);
  // A tight bend over two paragraphs must not produce an abrupt turn.
  const dive=sweep({x:720,y:530,w:684},{x:720,y:2031,w:533},.65,1440,[
    {l:834,r:1384,t:843,b:1076},{l:56,r:606,t:1505,b:1738}
  ]);
  let prev;
  for(let i=1;i<=240;i++){
    const a=dive((i-1)/240),b=dive(i/240);
    const v=[b.x-a.x,b.y-a.y,b.w-a.w];
    if(prev)assert(v.reduce((sum,n,k)=>sum+n*prev[k],0)/Math.hypot(...v)/Math.hypot(...prev)>.96,'sharp turn');
    prev=v;
  }
  // A range of portrait and landscape pictures, partial and full barriers.
  let seed=68;
  function roll(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
  let passed=0,poses=0;
  for(let i=0;i<512;i++){
    const width=320+roll()*1470,aspect=.34+roll()*1.5;
    const slot=(w,y)=>({x:w/2+roll()*(width-w),w,y});
    const a=slot(width*(.14+.44*roll()),100);
    const b=slot(width*(.15+.4*roll()),1100+roll()*1300);
    const boxes=Array.from({length:i%5},()=>{
      const t=300+roll()*(b.y-520);
      let l=roll()>.5?0:width*(.32+.51*roll());
      let r=l?width:width*(.18+.53*roll());
      if(i%9===1)l=width*.28,r=width*.72;
      return {t,b:t+12+130*roll(),l,r};
    });
    const path=sweep(a,b,aspect,width,boxes);
    if(!path)continue;
    passed++;
    let lastY=a.y;
    for(let n=0;n<=256;n++){
      const p=path(n/256);
      assert(Number.isFinite(p.w+p.x+p.y));
      assert(p.y>=lastY-.00001);
      assert(p.w>=Math.min(a.w,b.w)*.56-.001);
      lastY=p.y;
      const left=p.x-p.w/2,right=p.x+p.w/2,top=p.y-p.w*aspect/2,bot=p.y+p.w*aspect/2;
      assert(left>=-.01&&right<=width+.01);
      for(const z of boxes)
        assert(right<=z.l+.001||left>=z.r-.001||top>=z.b-.001||bot<=z.t+.001,JSON.stringify({p,z}));
      poses++;
    }
  }
  assert(passed>270&&passed<512,passed);
  const old=plan('site','sentence',{seed:1,move:'slide'});
  assert(!old.carry);
  assert(plan('site','sentence',{seed:1}).carry);
  let kept=0;
  for(let seed=0;seed<32;seed++){
    const simple=plan('site','sentence',{seed});
    if(simple.carry)kept++;
    assert.equal(simple.carry,!simple.ink&&!simple.steps[simple.target].linked);
    const explicit=plan('site','sentence',{seed,chapter:'track'});
    assert.equal(explicit.chapter,'track');
    assert(!(explicit.steps[explicit.target].linked&&explicit.carry));
    assert(!plan('site','sentence',{seed,pace:'still'}).carry);
  }
  assert(kept>16&&kept<32,'Prefer a free pair without excluding an occupied stop.');
  assert(plan('site','horizon',{seed:1,carry:true}).carry);
  assert.throws(()=>plan('dashboard','inline',{carry:true}),/two sections/);
  console.log('ok - '+poses+' clear poses on '+passed+' routes, '+(512-passed)+' still pairs');
}

async function make(browser,html){
  const tab=await openTab(browser);
  await tab.call('Runtime.enable');
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  tab.resize=(width,height=888)=>tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
  await tab.resize(1320);
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  return tab;
}

async function zip(browser){
  const book=plan('site','sentence',{seed:1}),html=storyboard(book);
  const tab=await make(browser,html);
  const bytes=await tab.evaluate(async()=>{
    let blob;
    URL.createObjectURL=b=>{blob=b;return 'blob:null/zip'};
    HTMLAnchorElement.prototype.click=()=>{};
    document.querySelector('#gsap').click();
    document.querySelector('#download').click();
    if(!blob)return null;
    return new Promise(r=>{
      const reader=new FileReader();
      reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(blob);
    });
  });
  assert(bytes);
  const files=unpack(Buffer.from(bytes,'base64'));
  for(const [name,body]of Object.entries(sample))assert.equal(files[name],body);
  assert.equal(files['carry.js'],carryScript(true,code));
  assert(files['sequence.txt'].includes('carry-template.html'));
  await tab.close();
  const back=await make(browser,files['index.html']);
  assert(await back.evaluate(()=>document.querySelector('#gsap').checked&&!!document.querySelector('a[href="carry.html"]')));
  await back.close();
  console.log('ok - editor, alternate scroll path, local ZIP with GSAP and reopen');
}

async function run(browser,plugin=false,folder=''){
  const html=sample['carry.html'].replace('<script src="carry.js" defer></script>','')
    .replace('<link rel="stylesheet" href="carry.css">','<style>'+sample['carry.css']+'</style>');
  const tab=await make(browser,html);
  const exec=async expression=>{
    const result=await tab.call('Runtime.evaluate',{expression});
    assert(!result.exceptionDetails,result.exceptionDetails?.exception?.description);
  };
  if(folder)for(const file of ['gsap.min.js','ScrollTrigger.min.js'])await exec(readFileSync(join(folder,file),'utf8'));
  const ready=async()=>tab.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))));
  const state=()=>tab.evaluate(()=>{
    const to=document.querySelector('[data-carry-to] > *');
    const art=document.querySelector('[data-carry-from] > *');
    return [document.querySelector('main').dataset.carryState||'',getComputedStyle(to).visibility,
      Boolean(art.style.getPropertyValue('--ts-carry')),window.ScrollTrigger?.getAll().length||0];
  });
  const active=['moving','hidden',true,folder?1:0];
  assert.deepEqual(await state(),['','visible',false,0]);
  const source=carryScript(plugin,code);
  await exec(source);await exec(source);await ready();
  let poses=0;
  for(const [width,height]of [[390,844],[1320,880],[760,810]]){
    await tab.resize(width,height);await ready();
    assert.deepEqual(await state(),active);
    const checked=await tab.evaluate(async()=>{
      const by=s=>document.querySelector(s),box=el=>el.getBoundingClientRect();
      const art=by('[data-carry-from]>div');
      const nodes=Array.from(document.querySelectorAll('[data-carry-keep]'));
      const max=document.documentElement.scrollHeight-innerHeight;
      const out=[];
      const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      for(let i=0;i<=36;i++){
        scrollTo(0,Math.round(max*(1-Math.abs(18-i)/18)));
        await tick();
        const p=box(art);
        const hit=nodes.some(el=>{
          const z=box(el);
          return p.right>z.left-6&&p.left<z.right+6&&p.top<z.bottom+6&&p.bottom>z.top-6;
        });
        if(hit||p.left<-.25||p.right>innerWidth+.25||document.documentElement.scrollWidth>innerWidth+1)
          throw Error('Crossing at '+i+' of 36 at '+innerWidth+'px');
        if([0,18,36].includes(i)){
          const home=box(by(i===18?'[data-carry-to]':'[data-carry-from]'));
          if(Math.abs(p.x-home.x)>2||Math.abs(p.y-home.y)>2||Math.abs(p.width-home.width)>2)
            throw Error('Missed endpoint '+i);
        }
        out.push([Math.round(p.left),Math.round(p.top),Math.round(p.width)]);
      }
      return out;
    });
    for(let i=0;i<18;i++)for(let j=0;j<3;j++)
      assert(Math.abs(checked[i][j]-checked[36-i][j])<=1,'reversal at '+width);
    poses+=checked.length;
  }
  const wall=async()=>{await tab.evaluate(()=>document.querySelector('#wall').click());await ready()};
  await wall();assert.deepEqual(await state(),['blocked','visible',false,0]);
  await wall();assert.deepEqual(await state(),active);
  const reduce=async value=>{
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:value?'reduce':'no-preference'}]});
    await ready();
  };
  await reduce(true);assert.deepEqual(await state(),['still','visible',false,0]);
  await reduce(false);assert.deepEqual(await state(),active);
  const style=async css=>{
    await tab.evaluate(arg=>{
      document.querySelector('[data-carry-from]').style.cssText=arg;
      document.querySelector('main').dispatchEvent(new Event('taste:measure'));
    },css);await ready();
  };
  await style('overflow:clip');assert.deepEqual(await state(),['layout','visible',false,0]);
  await style('padding-bottom:30px');assert.deepEqual(await state(),['slots','visible',false,0]);
  await style('');assert.deepEqual(await state(),active);
  await tab.evaluate(()=>document.querySelector('[data-carry-to]').append(document.createElement('button')));
  await ready();assert.deepEqual(await state(),['controls','visible',false,0]);
  await tab.evaluate(()=>document.querySelector('[data-carry-to] button').remove());
  await ready();assert.deepEqual(await state(),active);
  await tab.evaluate(()=>document.querySelector('main').dispatchEvent(new Event('taste:detach')));
  await tab.resize(740,680);await ready();
  assert.deepEqual(await state(),['','visible',false,0]);
  await tab.close();
  console.log('ok - '+(folder?'GSAP':plugin?'native fallback':'native')+' '+poses+' frames, both directions, resize, blocked path, missing space, reduction and cleanup');
}

geometry();
if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-gpu','--disable-extensions','--disable-background-networking']});
  try{
    await browser.ready;
    const errors=[];
    browser.on(({method,params})=>{
      if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.exception?.description||params.exceptionDetails.text);
      if(method==='Network.requestWillBeSent'&&/^https?:/.test(params.request.url))errors.push('remote request');
    });
    await zip(browser);
    await run(browser);await run(browser,true);
    if(process.env.TASTE_TEST_GSAP)await run(browser,true,process.env.TASTE_TEST_GSAP);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}

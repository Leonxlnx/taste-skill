// Run node tests/chapters.mjs [--no-browser] with the same Chrome as look.mjs.
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { chapterFiles, pairChapters } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { pageFiles, patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { storyboard } from '../skills/taste-skill/scripts/lib/story-board.mjs';
import { illustratedChecks } from './illustrated.mjs';
import { unpack } from './stored-zip.mjs';
import './chapter-react.mjs';

// A previous museum run put a magnifier over the directions to the building.
// Admission and access must survive even on the most animated version.
{
  const summary='Touring photography exhibition on space exploration, historic journey from lunar orbit to surface, photographs and a saved museum visit, view and compare frames';
  const skip=/^(Rights|Terms|Access|Day|Arrival|Plan|Prices?|Fees|Rates?|Hours|Contact|Booking|Tickets|Location)$/;
  const opts={summary,pace:'showcase',media:'work',views:17};
  let loupe=0,joined=0;
  for(let i=0;i<80;i++){
    const seed=1099350211+i;
    const scene=i%3===0?'loupe':i%3===1?'wall':'auto';
    const b=plan('site','salon',{...opts,seed,scene});
    if(b.scene==='loupe')loupe++;
    if(b.scene&&b.target!==b.steps.length-1)
      assert.doesNotMatch(b.steps[b.target].label,skip,scene+' '+seed);
    for(const s of b.steps.filter(s=>s.linked)){
      joined++;
      assert.doesNotMatch(s.label,skip,scene+' '+seed);
    }
    if(i===0){
      assert(b.steps.some(s=>s.label==='Arrival'));
      assert(b.target>0,'An exhibit was available in the body');
    }
  }
  assert(loupe>20&&joined>20);
}

const modes=['reel','drift','prints','track'];
const counts={reel:0,drift:0,prints:0};
for(const [kind,id,task] of [['place','horizon','stay'],['site','horizon','live-date'],
  ['product','horizon','consequence'],['portfolio','horizon','sequence'],['software','diptych','handoff']]){
  for(let seed=0;seed<256;seed++){
    const options={task,seed,scene:kind==='software'?undefined:seed%2?'panes':'loupe'};
    const book=plan(kind,id,options);
    assert.deepEqual(book,plan(kind,id,options));
    assert(modes.includes(book.chapter)||kind==='software'&&book.chapter==='transfer');
    if(kind==='place')counts[book.chapter]++;
    if(kind==='software')assert(['track','transfer'].includes(book.chapter));
    const which=book.steps.flatMap((s,i)=>s.linked?[i]:[]);
    assert(which.length>=2&&which.length<=3);
    assert.equal(which.at(-1)-which[0],which.length-1);
    for(const i of which){
      assert(!['open','rows','work','finish'].includes(book.steps[i].part));
      if(book.scene)assert.notEqual(i,book.target);
    }
    const body=pageFiles(book,patterns);
    assert.match(body.text,/chapter-template\.html/);
    assert(!body.html.includes(book.thread));
  }
}
assert(Object.values(counts).every(n=>n>50&&n<115));
// A stage map and the walk to the next room form a complete pair. Do not
// take the artist name from the following set just to get a third frame.
const line='Independent music festival. Six live acts on two stages. Browse the lineup and save a personal timetable.';
for(let seed=0;seed<256;seed++){
  const book=plan('site','cinema',{summary:line,task:'live-date',media:'work',scene:'loupe',views:6,seed});
  const group=book.steps.filter(s=>s.linked);
  if(group.length===3)assert(!group[2].bond||group[1].bond,group.map(s=>s.label).join('/'));
}
// Start the third frame on another film, never on a stray venue or price.
for(const summary of ['Cinema screenings','Kinoprogramm mit vier Filmen']){
  let connected=0;
  for(let seed=0;seed<96;seed++){
    const book=plan('site','horizon',{summary,seed,media:'film'});
    const linked=book.steps.filter(s=>s.linked);
    if(linked.length!==3)continue;
    assert.deepEqual(linked.map(s=>s.label),['Highlight','Moment','Other title']);
    connected++;
  }
  assert(connected>0,summary);
}
for(const summary of ['Cinema screenings of one film','Kino mit zwei Vorstellungen für einen Film'])
  assert(!plan('site','horizon',{summary,seed:21}).steps.some(s=>s.label==='Other title'));
assert(!plan('site','horizon',{summary:'Cinema screenings',seed:21,media:'photo',views:1})
  .steps.some(s=>s.label==='Other title'));
// A model can supply both a detail and a wide shot without asking for
// photographs. Only a value-bearing brief can carry a setting across.
for(const [media,summary,modes] of [
  ['model','Try a 3D form.','drift reel track'],
  ['film','Cut a recorded performance.','drift reel track'],
  ['model','Adjust lighting and extrusion for one word. Save a PNG.','drift reel track transfer']
]){
  const expected=modes.split(' ');
  for(let seed=0;seed<32;seed++){
    const args={summary,media,task:'focus',seed,drawn:new Set(),pace:'showcase'};
    const pick=()=>plan('software','manifest',args);
    const group=expected.map(pick);
    assert.deepEqual(group.map(r=>r.chapter).sort(),expected);
    for(const book of group){
      const ids=book.steps.flatMap((s,i)=>s.linked?[i]:[]);
      assert(ids.length>=2&&ids.at(-1)-ids[0]===ids.length-1);
      assert(chapterFiles(book.chapter,'software',seed)['chapter-template.html']);
    }
    assert.equal(pick().steps.filter(s=>s.linked).length,2);
    assert.equal(plan('software','manifest',{...args,chapter:'track'}).chapter,'track');
    for(const pace of ['calm','still'])
      assert(!plan('software','manifest',{...args,pace}).chapter);
  }
}
const drawn=new Set();
for(let i=0;i<3;i++)plan('place','horizon',{seed:45,drawn});
assert.equal(drawn.size,3);
// The first option may be checked against page history. A sheet has
// separate state and must also stay varied after using every valid mode.
for(let seed=0;seed<64;seed++){
  const drawn=new Set(['end/guide']);
  const settings={task:'handoff',summary:'API for a small team',media:'ui',seed,drawn};
  const moves=Array.from({length:5},()=>plan('software','diptych',settings).chapter);
  assert.deepEqual(new Set(moves),new Set(['track','transfer']));
  for(let i=1;i<moves.length;i++)assert.notEqual(moves[i],moves[i-1]);
  assert(drawn.has('end/guide'));
  for(let i=0;i<2;i++)assert.equal(plan('software','diptych',{...settings,chapter:'track'}).chapter,'track');
}
// A team as audience implies no receiving workflow. A developer handoff
// can check a request against the live edit without inventing teammates.
for(const summary of ['API for a small team','Schnittstelle für kleine Teams','An SDK for one person']){
  const book=plan('software','diptych',{task:'handoff',media:'ui',summary,seed:4});
  const names=book.steps.map(s=>s.label);
  assert(!names.includes('Recipient'));
  assert.equal(names.indexOf('Call'),names.indexOf('Trial')+1);
  assert.equal(book.steps.filter(s=>!s.linked).length+1,8);
}
for(const summary of ['A small team','API for a small team, short page','Schnittstelle für kleine Teams, kurze Seite']){
  const book=plan('software','diptych',{task:'handoff',media:'ui',summary,seed:4});
  assert(!book.steps.some(s=>s.label==='Call'||s.label==='Recipient'));
}
assert(!plan('dashboard','proof',{task:'triage'}).chapter);
assert(!plan('place','horizon',{chapter:'off'}).chapter);
assert(!plan('place','horizon',{scene:'off'}).chapter);
assert.throws(()=>plan('dashboard','proof',{chapter:'track'}));
assert.throws(()=>plan('place','horizon',{chapter:'__proto__'}));
assert.throws(()=>chapterFiles('<script>'));
assert.equal(pairChapters({kind:'site',steps:[]}),undefined);
for(const mode of modes){
  const files=chapterFiles(mode);
  assert.deepEqual(files,chapterFiles(mode));
  assert.equal(Object.keys(files).length,4);
  for(const name of ['chapter.js','chapter.css','chapter-template.html']){
    assert.doesNotMatch(files[name],/https?:|data:image|<script|innerHTML|eval\(|<style|\r/);
    assert(!files[name].includes('Cross on foot'));
  }
  assert(!files['chapter.js'].includes('wheel'));
  assert(files['chapter.html'].includes('data:image/svg+xml;base64,'));
  assert.equal(files['chapter.html'].split('<section>').length,4);
  assert(!files['chapter-template.html'].includes('src="'));
  for(const other of modes.filter(k=>k!==mode))assert(!files['chapter.js'].includes('function '+other+'('));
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


function sample(mode,options={}){
  const f=chapterFiles(mode);
  let page=f['chapter.html'].replace('<link rel="stylesheet" href="chapter.css">',
    '<style>'+f['chapter.css']+'[data-taste-chapter]{--tc-top:48px}body{padding-block:900px}</style>');
  page=page.replace(/<img [^>]+>/g,row=>'<picture>'+row+'</picture>');
  if(options.interactive)page=page.replace('<picture>','<button>Choose</button><picture>');
  if(options.long)page=page.replace('<p>At low tide','<p>'+'Please check the tides before you go. '.repeat(64)+'At low tide');
  if(options.tall)page=page.replace('<picture>','<pre id="large" style="height:920px">Sample record</pre><picture>');
  const script=options.static?'':'<script>'+f['chapter.js']+'</script>';
  return page.replace('<script defer src="chapter.js"></script>','').replace('</body>',script+'</body>');
}

async function settle(tab,t){
  return tab.evaluate(async t=>{
    const wait=async n=>{while(n-->0)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-chapter]'),head=48;
    await Promise.all([...document.images].map(im=>im.decode()));
    await wait(2);
    const start=root.getBoundingClientRect().y+scrollY-head;
    scrollTo(0,start+(root.offsetHeight-(innerHeight-head))*t);
    await wait(4);
    const q=s=>[...root.querySelectorAll(s)];
    const rect=e=>e.getBoundingClientRect();
    const art=q('.tc-art'),words=q('h2,p'),img=q('img');
    const valid=e=>rect(e).width>0&&rect(e).height>0;
    return {
      active:root.hasAttribute('data-tc-run'),mounted:root.hasAttribute('data-tc-mounted'),
      height:root.offsetHeight,overflow:document.documentElement.scrollWidth>innerWidth,
      mark:art.map(a=>[a.style.cssText,getComputedStyle(a.querySelector('img')).transform]),
      top:art.map(a=>Math.round(rect(a).top)),
      collision:words.some((w,j)=>words.slice(0,j).some(prev=>{
        const a=rect(w),b=rect(prev);
        return Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1;
      })),
      images:img.filter(e=>valid(e)&&e.naturalWidth>0).length,
      words:words.filter(valid).length
    };
  },t);
}

async function run(b,mode,width){
  const tab=await display(b,sample(mode),width);
  const mid=await settle(tab,.38);
  assert(!mid.overflow&&!mid.collision,mode+' at '+width);
  assert.equal(mid.words,6);assert.equal(mid.images,3);
  assert.equal(mid.active,mode!=='drift'&&(width>800||mode==='reel'));
  if(mid.active)assert.deepEqual(mid.top,[48,48,48]);
  const start=await settle(tab,0);
  const end=await settle(tab,1);
  assert.notDeepEqual(start.mark,end.mark,mode+' '+width);
  assert.deepEqual(await settle(tab,.38),mid,mode+' reversible '+width);
  for(const name of ['prefers-reduced-motion','forced-colors']){
    await tab.call('Emulation.setEmulatedMedia',{features:[{name,value:name==='forced-colors'?'active':'reduce'}]});
    const still=await settle(tab,.38);
    assert(!still.active&&!still.collision&&!still.overflow);
    assert.equal(still.images,3);assert.equal(still.words,6);
    assert.deepEqual((await settle(tab,.78)).mark,still.mark);
    await tab.call('Emulation.setEmulatedMedia',{features:[]});
    assert.deepEqual(await settle(tab,.38),mid);
  }
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>800?320:1300));
  const other=await settle(tab,.25);
  assert(!other.collision&&!other.overflow);
  await tab.evaluate(()=>document.querySelector('[data-taste-chapter]').dispatchEvent(new Event('taste:detach')));
  const clean=await settle(tab,.5);
  assert(!clean.mounted&&!clean.active);
  assert.deepEqual(clean.mark,(await settle(tab,.25)).mark);
  await tab.close();
}

async function fullSpread(b){
  // Test intrinsically sized art (viewBox only) and a portrait following a wide shot.
  const tab=await display(b,sample('drift'),1440);
  for(const width of [1440,801,390]){
    await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
    for(const ratio of [1.5,.8]){
      const visible=await tab.evaluate(async ratio=>{
        const art=[...document.querySelectorAll('.tc-art')];
        const imgs=art.map(a=>a.querySelector('img'));
        const second=imgs[1];
        second.removeAttribute('width');
        second.removeAttribute('height');
        second.src='data:image/svg+xml;base64,'+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+ratio*1000+' 1000"><rect width="100%" height="100%"/></svg>');
        await Promise.all(imgs.map(im=>im.decode()));
        const wait=async n=>{while(n-->0)await new Promise(r=>requestAnimationFrame(r))};
        await wait(2);
        const checks=[];
        for(const [i,img] of imgs.entries()){
          const a=art[i].getBoundingClientRect();
          scrollBy(0,a.top+a.height/2-innerHeight/2);
          await wait(4);
          const r=img.getBoundingClientRect(),aspect=img.naturalWidth/img.naturalHeight;
          const fit=getComputedStyle(img).objectFit==='contain'?Math.min:Math.max;
          const x=fit(r.width,r.height*aspect)/2-2,y=x/aspect;
          const points=[-1,1].flatMap(dx=>[-1,1].map(dy=>
            document.elementFromPoint(r.x+r.width/2+dx*x,r.y+r.height/2+dy*y)===img));
          checks.push(x>40&&y>40&&points.every(Boolean));
        }
        return checks;
      },ratio);
      assert.deepEqual(visible,[true,true,true],'whole pictures at '+width+' with ratio '+ratio);
    }
  }
  await tab.close();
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


if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    await fullSpread(browser);
    for(const mode of modes){
      for(const width of [1220,390])await run(browser,mode,width);
      const plain=await display(browser,sample(mode,{static:true}),320);
      const result=await settle(plain,.4);
      assert(!result.overflow&&!result.collision&&!result.active);
      assert.equal(result.words,6);assert.equal(result.images,3);
      await plain.close();
      await download(browser,mode);
    }
    await download(browser,'transfer');
    await illustratedChecks(browser);
    const long=await display(browser,sample('reel',{long:true}),320);
    const para=await settle(long,.4);
    assert(!para.overflow&&!para.collision&&para.height>3*800);
    await long.close();
    // Inspect the seam itself, not just the first and last scroll positions.
    const panels=await display(browser,sample('track'),1210);
    for(const fraction of [0,.16,.23,.25,.32,.5,.68,.75,.9,1]){
      await settle(panels,fraction);
      const whole=await panels.evaluate(()=>[...document.querySelectorAll('.tc-art')].map(el=>{
        const s=getComputedStyle(el);
        return [s.opacity,s.clipPath,s.pointerEvents];
      }));
      assert.equal(whole.filter(([o])=>o==='1').length,1);
      assert(whole.every(([o,c,p])=>c==='none'&&(o==='1'?p==='auto':o==='0'&&p==='none')));
    }
    // Compare the actual offsets on either side of the swap. Two
    // complete panels can still jump if they use different anchors.
    const swaps=await panels.evaluate(async()=>{
      const read=async y=>{
        scrollTo(0,y);
        for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));
        const panels=[...document.querySelectorAll('.tc-art')];
        const chosen=panels.findIndex(p=>getComputedStyle(p).opacity==='1');
        const pos=getComputedStyle(panels[chosen].querySelector('img')).translate;
        return {chosen,y:parseFloat(pos.split(' ')[1])||0};
      };
      let a=0,b=document.scrollingElement.scrollHeight;
      while(b-a>1){
        const m=(a+b)>>1;
        if((await read(m)).chosen===0)a=m;
        else b=m;
      }
      return [await read(a),await read(b),await read(a)];
    });
    assert.deepEqual(swaps.map(s=>s.chosen),[0,1,0]);
    assert(Math.abs(swaps[0].y-swaps[1].y)<=1,JSON.stringify(swaps));
    assert.deepEqual(swaps[0],swaps[2]);
    // A responsive insert gets narrower when it no longer fits the
    // fixed view. Try both routes without resizing the browser.
    await panels.evaluate(()=>{
      window.resizeMessages=[];
      addEventListener('error',e=>{if(/ResizeObserver/.test(e.message))resizeMessages.push(e.message)});
      const sheet=document.createElement('style');
      sheet.textContent='[data-taste-chapter] .tc-art picture img{width:80%}[data-taste-chapter][data-tc-run] .tc-art picture img{width:100%}';
      document.head.append(sheet);
    });
    assert((await settle(panels,.5)).active);
    for(const large of [true,false,true,false]){
      await panels.evaluate(tall=>{document.querySelector('.tc-art picture img').style.minHeight=tall?'980px':''},large);
      assert.equal((await settle(panels,.5)).active,!large);
    }
    assert.deepEqual(await panels.evaluate(()=>resizeMessages),[]);
    await panels.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await settle(panels,.5);
    assert(await panels.evaluate(()=>[...document.querySelectorAll('.tc-art')].every(el=>getComputedStyle(el).opacity==='1')));
    await panels.close();
    for(const test of [{tall:true},{interactive:true}]){
      const tab=await display(browser,sample('track',test),1100);
      assert(!(await settle(tab,.3)).active);
      await tab.close();
    }
  }finally{await browser.close();}
}
console.log('ok - linked sections, responsive views, reversal, preferences, safe fallback and export',counts);

// node tests/drawer.mjs [--no-browser]
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { chapterFiles } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';
import { patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { storyboard } from '../skills/taste-skill/scripts/lib/story-board.mjs';
import { unpack } from './stored-zip.mjs';


const files=chapterFiles('drawer');
const title='Web data API for documents, returns JSON. Never print this private string.';
const choose=(seed,options={})=>plan('software','instrument',{summary:title,media:'ui',seed,...options});
const counts=new Map();
for(let seed=0;seed<256;seed++){
  const book=choose(seed);
  assert.deepEqual(book,choose(seed));
  const mode=book.chapter;
  assert.notEqual(mode,choose(seed,{drawn:new Set([mode])}).chapter);
  const links=book.steps.filter(t=>t.linked);
  if(mode==='drawer'){
    const {html}=assemble(book,patterns,files);
    assert.deepEqual(links.slice(0,2).map(s=>s.label),['Example','Use']);
    assert(!html.includes('private string'));
    assert.equal(html.split('class="tc-art"').length-1,links.length);
    assert.equal(html.split('<pre>').length-1,links.length-2);
    assert.equal(html.split('data-current></li>').length-1,1);
  }
  const key=mode+(mode==='drawer'?links.length:'');
  counts.set(key,(counts.get(key)||0)+1);
}
for(const k of ['drawer2','drawer3','track','transfer'])assert(counts.get(k)>12&&counts.get(k)<128,k);
assert.equal(choose(21,{chapter:'drawer'}).chapter,'drawer');
assert(!choose(21,{chapter:'off'}).chapter);
for(let seed=0;seed<48;seed++){
  for(const [summary,media] of [['Credit card checkout','ui'],['App landing page','ui'],['Studio album','ui'],[title,'film']])
    assert.notEqual(choose(seed,{summary,media}).chapter,'drawer');
  assert.notEqual(plan('place','horizon',{seed,media:'photo',summary:'Car record archive'}).chapter,'drawer');
}
assert.deepEqual(files,chapterFiles('drawer'));
for(const source of ['chapter-template.html','chapter.html']){
  assert.equal((files[source].match(/<h2>/g)||[]).length,1,'give the sequence one question');
}
for(const [name,src] of Object.entries(files)){
  assert(!src.includes('\r'));
  if(name!=='chapter.html')assert.doesNotMatch(src,/https?:|data:image|<script|innerHTML|eval\(|<style|Fold|preventDefault|onwheel|fetch\(|localStorage/i);
}
assert(!chapterFiles('track')['chapter.js'].includes('function drawer'));
console.log('ok -',Object.fromEntries(counts),'records are optional and turn into real excerpts');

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
    .replace('<script defer src="chapter.js"></script>','');
  if(settings.headings){
    let index=0;
    html=html.replaceAll('<div class="tc-copy">',s=>s+(index++?'<h2>Another point</h2>':''));
  }
  if(settings.keys){
    let index=0;
    html=html.replaceAll('<div class="tc-copy">',s=>s+'<button>Choose '+(++index)+'</button>');
  }
  if(settings.two){
    const from=html.lastIndexOf('  <section>');
    html=html.slice(0,from)+html.slice(html.indexOf('</section>',from)+10);
  }
  if(settings.couple)html=html.replace(/<ol>[\s\S]*?<\/ol>/,'<ol><li>Delivery</li><li data-current>Returns</li></ol>');
  if(settings.one)html=html.replace(/<ol>[\s\S]*?<\/ol>/,'<ol><li data-current>Returns</li></ol>');
  if(settings.missing)html=html.replace(' data-current','');
  if(settings.double)html=html.replace('<li>Delivery','<li data-current>Delivery');
  if(settings.interactive)html=html.replace('<article>','<article><button>Open</button>');
  if(settings.long)html=html.replace('Send it back','Use a real post office. '.repeat(60)+'Send it back');
  if(!settings.static)html=html.replace('</body>','<script>'+files['chapter.js']+'</script></body>');
  return html;
}

async function settle(tab,t=0){
  return tab.evaluate(async t=>{
    const raf=async frames=>{while(frames-->0)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-chapter]');
    const all=s=>[...root.querySelectorAll(s)];
    const rect=n=>n.getBoundingClientRect();
    await raf(5);
    const desk=root.querySelector('.td-desk');
    const words=all('.tc-copy'),plates=all('.tc-art').slice(1);
    const center=(48+innerHeight+(innerWidth<=800&&desk?rect(desk).height:0))/2;
    const offsets=words.map(r=>rect(r).top+scrollY+rect(r).height/2-center);
    const i=Math.floor(t),k=t-i;
    scrollTo(0,Math.round((1-k)*offsets[i]+k*(offsets[i+1]||0)));
    await raf(4);
    const card=root.querySelector('.td-card[data-hit]');
    return {
      active:!!desk,mounted:root.hasAttribute('data-tc-mounted'),name:card?.textContent,
      margin:desk?Math.round(innerHeight-Math.max(...all('.td-wall,.td-cap,.td-floor').map(e=>rect(e).bottom))):null,
      top:desk?Math.round(rect(card.firstElementChild).top-rect(desk).top):null,
      count:all('.td-card').length,height:root.offsetHeight,overflow:document.documentElement.scrollWidth>innerWidth,
      lower:all('.tc-art').every(n=>rect(n).width>100&&n.clientHeight>10),
      readable:plates.map(n=>n.hasAttribute('data-td-focus')),opacity:plates.map(n=>Number(getComputedStyle(n).opacity)),
      x:plates.map(n=>Math.round(rect(n).x)),y:plates.map(n=>Math.round(rect(n).y)),
      span:plates.map(n=>Math.round(rect(n).width/n.clientWidth*100)),
      clear:plates.map(n=>[Math.round(rect(n).top),Math.round(rect(n).bottom)]),
      z:card?getComputedStyle(card).transform:null,heads:words.filter(r=>r.querySelector('h2')&&rect(r.querySelector('h2')).width>4).length,
      copy:words.filter(r=>rect(r.firstElementChild).width>4&&rect(r.firstElementChild).height>4).length
    };
  },t);
}

async function check(browser,width){
  const tab=await display(browser,sample(),width);
  const a=await settle(tab,0);
  assert(a.active&&a.mounted&&a.copy===3&&a.heads===1&&!a.overflow,JSON.stringify(a));
  if(width>800)assert(a.margin>=8&&a.top>=8,'tray cropped at the opening question '+JSON.stringify(a));
  if(width>800)assert(a.height<800*2.7,'leave room for the rest of the story');
  assert.equal(a.name,'Returns');assert.equal(a.count,12);
  const lift=await settle(tab,.38);
  assert.notEqual(a.z,lift.z);
  const read=await settle(tab,1);
  assert.deepEqual(read.readable,[true,false]);
  const both=await settle(tab,1.5);
  assert(!both.overflow&&both.opacity.every(n=>n>.98));
  const axis=width>800?both.x:both.y;
  assert(axis[0]+50<axis[1]);
  assert(both.clear[0][1]<both.clear[1][0],JSON.stringify(both.clear));
  assert(both.span.every(w=>w>(width>800?75:52)),JSON.stringify(both.span));
  const result=await settle(tab,2);
  assert.deepEqual(result.readable,[false,true]);
  assert.deepEqual(await settle(tab,.38),lift);
  await tab.evaluate(()=>{
    document.querySelector('li[data-current]').removeAttribute('data-current');
    const page=document.querySelector('li');
    page.textContent='<b>Delivery</b>';
    page.toggleAttribute('data-current',true);
  });
  const changed=await settle(tab,0);
  assert.equal((await settle(tab,0)).z,changed.z,'a programmatic choice settles on its first frame');
  assert.equal(changed.name,'<b>Delivery</b>');
  assert(await tab.evaluate(()=>!document.querySelector('.td-cover b')));
  for(const name of ['prefers-reduced-motion','forced-colors']){
    await tab.call('Emulation.setEmulatedMedia',{features:[{name,value:name==='forced-colors'?'active':'reduce'}]});
    const still=await settle(tab,.3);
    assert(!still.active&&still.lower&&!still.overflow);
    await tab.call('Emulation.setEmulatedMedia',{features:[]});
    assert.equal((await settle(tab,0)).name,changed.name);
  }
  await tab.call('Emulation.setDeviceMetricsOverride',{...dimensions(width),height:446});
  assert(!(await settle(tab,1)).active);
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>800?320:1300));
  const other=await settle(tab,.25);
  assert(other.active&&!other.overflow);
  await tab.evaluate(()=>document.querySelector('[data-taste-chapter]').dispatchEvent(new Event('taste:detach')));
  const clean=await settle(tab,1);
  assert(!clean.mounted&&!clean.active&&clean.lower);
  await tab.close();
}

// The clipped area under the sticky drawing is still on the page.
// Shift+Tab must show the previous control below the mask.
async function keyboard(browser,width){
  const tab=await display(browser,sample({keys:true}),width);
  assert((await settle(tab,1)).active);
  const old=await tab.evaluate(async()=>{
    const [a,b]=document.querySelectorAll('.tc-copy button');
    b.focus({preventScroll:true});
    const y=document.querySelector('.td-desk').getBoundingClientRect().bottom;
    scrollBy(0,a.getBoundingClientRect().top-y/2);
    for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));
    return a.getBoundingClientRect().top<document.querySelector('.td-desk').getBoundingClientRect().bottom;
  });
  assert(old);
  for(const type of ['rawKeyDown','keyUp'])await tab.call('Input.dispatchKeyEvent',
    {type,key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8});
  const result=await tab.evaluate(async()=>{
    for(let i=0;i<6;i++)await new Promise(r=>requestAnimationFrame(r));
    const a=document.querySelector('.tc-copy button'),r=a.getBoundingClientRect();
    const desk=document.querySelector('.td-desk').getBoundingClientRect();
    return {focused:document.activeElement===a,above:r.top-desk.bottom,below:innerHeight-r.bottom,
      visible:document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===a};
  });
  assert(result.focused&&result.visible&&result.above>=18&&result.below>=0,JSON.stringify(result));
  // A fast keyboard choice replaces any remaining pointer travel.
  const instant=await tab.evaluate(async()=>{
    const root=document.querySelector('[data-taste-chapter=drawer]');
    root.scrollIntoView();
    const [a,,c]=root.querySelectorAll('li');
    const cycle=async e=>{
      const button=document.activeElement;
      button.dispatchEvent(e);
      root.querySelector('[data-current]').removeAttribute('data-current');
      (e.type==='click'?c:a).toggleAttribute('data-current',true);
      for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r));
    };
    await cycle(new MouseEvent('click',{bubbles:true,detail:1}));
    await cycle(new KeyboardEvent('keydown',{bubbles:true,key:'ArrowLeft'}));
    const transforms=()=>[...root.querySelectorAll('.td-card')].map(e=>e.style.transform);
    const begin=transforms();
    for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r));
    return {begin,end:transforms(),changed:root.querySelector('.td-card[data-hit]')?.textContent===a.textContent};
  });
  assert(instant.changed&&instant.begin.length);
  assert.deepEqual(instant.begin,instant.end);
  await tab.close();
}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const width of [1440,390,320])await check(browser,width);
    for(const opts of ['static','missing','double','long','one','interactive']){
      const tab=await display(browser,sample({[opts]:true}),320);
      const data=await settle(tab,.3);
      assert(!data.active&&data.lower&&!data.overflow&&data.heads===1&&data.copy===3,opts);
      await tab.close();
    }
    const pair=await display(browser,sample({two:true}),1240);
    const data=await settle(pair,1);
    assert(data.active&&!data.overflow&&data.heads===1&&data.copy===2);
    assert.deepEqual(data.readable,[true]);
    await pair.close();
    // Two actual documents must not need a third throwaway label.
    for(const width of [320,1440]){
      const tab=await display(browser,sample({couple:true,two:width<600}),width);
      const current=await settle(tab,0);
      assert(current.active&&!current.overflow&&current.count===2&&current.name==='Returns','two titles at '+width);
      const excerpt=await settle(tab,1);
      assert(excerpt.readable[0]&&!excerpt.overflow);
      await tab.evaluate(()=>{
        const [a,b]=document.querySelectorAll('ol li');
        b.removeAttribute('data-current');
        a.setAttribute('data-current','');
      });
      const first=await settle(tab,0);
      assert.equal(first.name,'Delivery');
      assert.notEqual(first.z,current.z);
      assert(!first.overflow);
      await tab.close();
    }
    const long=await display(browser,sample({headings:true}),1024);
    const stress=await settle(long,1);
    assert(stress.active&&!stress.overflow&&stress.heads===3);
    await long.close();
    for(const width of [320,390])await keyboard(browser,width);
    await download(browser,'drawer');
  }finally{await browser.close()}
  console.log('ok - drawer layouts, selection, passing, re-entry, cleanup, safe fallback and ZIP');
}

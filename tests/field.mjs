// node tests/field.mjs [--no-browser]
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { chapterFiles } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';
import { patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { storyboard } from '../skills/taste-skill/scripts/lib/story-board.mjs';
import { unpack } from './stored-zip.mjs';

const files=chapterFiles('field');
const choose=(seed,options={})=>plan('place','horizon',{
  seed,summary:'Hike with a guide, book a tour. MarkerNoShow.',media:'photo',pool:6,...options
});
const counts=new Map();
for(let seed=0;seed<256;seed++){
  const book=choose(seed);
  assert.deepEqual(book,choose(seed));
  const mode=book.chapter;
  assert.notEqual(mode,choose(seed,{drawn:new Set([mode])}).chapter);
  const links=book.steps.filter(t=>t.linked);
  if(mode==='field'){
    const {html}=assemble(book,patterns,files);
    assert(!html.includes('MarkerNoShow'));
    assert.equal(html.split('class="tc-art"').length-1,links.length);
    assert.equal(html.split('fetchpriority="low"').length-1,links.length);
  }
  counts.set(mode,(counts.get(mode)||0)+1);
}
for(const k of ['field','drift','prints','reel'])assert(counts.get(k)>25&&counts.get(k)<150,k);
assert.equal(choose(21,{chapter:'field'}).chapter,'field');
assert(!choose(21,{chapter:'off'}).chapter);
for(let seed=0;seed<48;seed++){
  for(const extra of [{summary:'Photobook with spreads'},{pool:1},{pool:2},{pool:3},
    {media:'ui'},{media:'film'},{scene:'wall'},{scene:'off'}]){
    assert.notEqual(choose(seed,extra).chapter,'field');
  }
  assert.notEqual(plan('software','instrument',{seed,pool:10,media:'photo'}).chapter,'field');
  assert.notEqual(plan('product','horizon',{seed,pool:8,media:'photo',summary:'fittings'}).chapter,'field');
}
assert.deepEqual(files,chapterFiles('field'));
assert(!chapterFiles('track')['chapter.js'].includes('function field'));
console.log('ok -',Object.fromEntries(counts),'group photos when there is a series');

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
  if(settings.two){
    const from=html.lastIndexOf('  <section>');
    html=html.slice(0,from)+html.slice(html.indexOf('</section>',from)+10);
  }
  if(settings.missing)html=html.replace('src="data:','data-file="data:');
  if(settings.interactive)html=html.replace('<img','<button>View</button><img');
  if(settings.more)html=html.replace(/<img [^>]+>/g,tag=>tag.repeat(3));
  if(settings.long)html=html.replace('Cross on foot','Cross on foot. '.repeat(60));
  html=html.replaceAll('</p></div>','</p><button>Details</button></div>');
  if(!settings.static)html=html.replace('</body>','<script>'+files['chapter.js']+'</script></body>');
  return html;
}

async function settle(tab,t){
  return tab.evaluate(async t=>{
    const raf=async frames=>{while(frames-->0)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-chapter]');
    const all=s=>[...root.querySelectorAll(s)];
    const rect=n=>n.getBoundingClientRect();
    await Promise.all(all('img').map(a=>a.decode().catch(()=>{})));
    await raf(4);
    if(typeof t==='number')scrollTo(0,rect(root).top+scrollY-48+rect(all('section')[0]).height*(t+.5));
    await raf(4);
    const copy=all('.tc-copy'),room=root.querySelector('.tf-room');
    const active=root.hasAttribute('data-tc-run'),mounted=root.hasAttribute('data-tc-mounted');
    const shown=all('section:not([data-tf-hide]) .tc-copy');
    const hits=shown.map(n=>{
      const b=n.querySelector('button'),r=rect(b);
      return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===b;
    });
    const pics=all('.tf-photo:not([hidden])');
    const overlap=shown.some(n=>{
      const q=rect(n);
      if(q.left<0||q.right>innerWidth||q.top<47||q.bottom>innerHeight+1)return true;
      return pics.some(p=>{
        const r=rect(p);
        return Math.min(r.right,q.right)>Math.max(r.left,q.left)+1&&Math.min(r.bottom,q.bottom)>Math.max(r.top,q.top)+1;
      });
    });
    const coverage=pics.reduce((v,p)=>{
      const r=rect(p);
      const w=Math.min(r.right,root.clientWidth)-Math.max(0,r.left);
      const h=Math.min(r.bottom,innerHeight)-Math.max(48,r.top);
      return v+Math.max(0,w)*Math.max(0,h)/root.clientWidth/(innerHeight-48);
    },0);
    return {
      active,mounted,shown:shown.map(n=>copy.indexOf(n)),hits,overlap,coverage,
      focus:copy.findIndex(a=>a.contains(document.activeElement)),
      overflow:document.documentElement.scrollWidth>innerWidth,
      linear:copy.slice(1).every((p,i)=>rect(p).top>=rect(copy[i]).bottom),
      art:room?.getAttribute('aria-hidden')==='true',
      captions:copy.map(a=>a.getAttribute('tabindex')),
      intact:all('img').every(i=>i.hasAttribute('alt'))
    };
  },t);
}

async function check(browser,width){
  const tab=await display(browser,sample({more:true}),width);
  const start=await settle(tab,0);
  assert(start.active&&start.mounted&&start.intact&&!start.overflow&&start.art,JSON.stringify(start));
  assert.deepEqual(start.shown,[0]);
  for(const t of [-.5,-.21,0,.2,.3,.5,.75,.93,1,1.19,1.31,1.5,1.71,1.775,1.82,2,2.2,2.5,.1]){
    const v=await settle(tab,t);
    const d=Math.abs(t-Math.round(t)),info=JSON.stringify([width,t,v]);
    assert(!v.overflow&&v.intact&&!v.overlap,info);
    if(d<.21)assert.deepEqual(v.shown,[Math.round(t)||0],info);
    if(d===.5)assert(v.coverage>.99&&v.shown.length===0,info);
    if(!v.shown.length)assert(v.coverage>.36,info);
    if(v.shown.length)assert.deepEqual(v.hits,[true],info);
  }
  const rewind=await settle(tab,0);
  assert.equal(rewind.coverage,start.coverage);
  await tab.evaluate(()=>document.querySelectorAll('.tc-copy button')[2].focus());
  const last=await settle(tab);
  assert.deepEqual(last.shown,[2]);assert.equal(last.focus,2);
  const blank=await settle(tab,1.5);
  assert.equal(blank.focus,-1);
  assert(await tab.evaluate(()=>document.activeElement.matches('[data-taste-chapter]')));
  const away=await settle(tab,0);
  assert.equal(away.focus,0);
  assert(await tab.evaluate(()=>document.activeElement.matches('.tc-copy')));
  for(const name of ['prefers-reduced-motion','forced-colors']){
    await tab.call('Emulation.setEmulatedMedia',{features:[{name,value:name==='forced-colors'?'active':'reduce'}]});
    const still=await settle(tab,.3);
    assert(!still.active&&still.linear&&!still.overflow);
    assert.deepEqual(still.captions,[null,null,null]);
    await tab.call('Emulation.setEmulatedMedia',{features:[]});
    assert((await settle(tab,1)).active);
  }
  await tab.call('Emulation.setDeviceMetricsOverride',{...dimensions(width),height:446});
  assert(!(await settle(tab,1)).active);
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>800?320:1300));
  const other=await settle(tab,.25);
  assert(other.active&&!other.overflow);
  await tab.evaluate(()=>document.querySelector('[data-taste-chapter]').dispatchEvent(new Event('taste:detach')));
  const clean=await settle(tab,1);
  assert(!clean.mounted&&!clean.active&&clean.linear);
  assert.deepEqual(clean.captions,[null,null,null]);
  await tab.close();
}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const width of [1440,390,320])await check(browser,width);
    for(const opts of ['static','missing','long','interactive']){
      const tab=await display(browser,sample({[opts]:true}),320);
      const data=await settle(tab,.3);
      assert(!data.active&&data.linear&&!data.overflow&&data.shown.length===3,opts);
      await tab.close();
    }
    const pair=await display(browser,sample({two:true}),1240);
    const data=await settle(pair,1);
    assert(data.active&&!data.overflow&&data.shown[0]===1);
    await pair.close();
    await download(browser,'field');
  }finally{await browser.close()}
  console.log('ok - pullback, coverage, reversal, focus, fallback, cleanup and ZIP');
}

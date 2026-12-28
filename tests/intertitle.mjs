// node tests/intertitle.mjs [--no-browser]
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { chapterFiles } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';
import { patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { dimensions, display, download } from './lib/chapter.mjs';

const files=chapterFiles('intertitle');
const brief='A photographer with an editorial series about the coast. Private marker.';
const choose=(seed,options={})=>plan('portfolio','horizon',{summary:brief,media:'work',views:8,seed,...options});
let seen=0;
for(let seed=0;seed<128;seed++){
  const book=choose(seed);
  if(book.chapter!=='intertitle')continue;
  seen++;
  assert.deepEqual(book,choose(seed));
  assert.notEqual(choose(seed,{drawn:new Set(['intertitle'])}).chapter,'intertitle');
  const links=book.steps.filter(t=>t.linked);
  assert(links.length>=2&&links.length<=3);
  const {html}=assemble(book,patterns,files);
  assert(!html.toLowerCase().includes('private marker'));
  assert.equal(html.split('class="tc-art"').length-1,links.length);
  assert.equal(html.split('fetchpriority="low"').length-1,links.length);
  assert.equal(html.split('class="tc-copy"><h2>').length-1,links.length);
}
assert(seen>5&&seen<65,String(seen));
for(const overrides of [
  {views:1},{views:undefined,pool:9},{media:'film'},{media:'type'},{media:'ui'},
  {scene:'wall'},{scene:'arch'},{chapter:'off'},{scene:'off'},
  {summary:'A quiet photography studio with no motion.'},
  {summary:'A barber with photos of several haircuts.'}
]){
  for(let seed=0;seed<24;seed++)assert.notEqual(choose(seed,overrides).chapter,'intertitle',JSON.stringify(overrides));
}
for(let seed=0;seed<24;seed++){
  const args={summary:brief,media:'photo',views:9,seed};
  assert.notEqual(plan('software','instrument',args).chapter,'intertitle');
  assert(!plan('dashboard','folio',args).chapter);
}
assert.equal(choose(7,{chapter:'intertitle'}).chapter,'intertitle');
assert.deepEqual(files,chapterFiles('intertitle'));
assert(!chapterFiles('reel')['chapter.js'].includes('function letter'));
for(const [name,src] of Object.entries(files)){
  assert(!src.includes('\r'));
  if(name!=='chapter.html')assert.doesNotMatch(src,/https?:|;base64,|<script|innerHTML|eval\(|<style|preventDefault|onwheel|fetch\(|localStorage|drawImage/);
}
console.log('ok -',seen,'of 128 editorial draws, eligible stills, repeat protection, chapter assembly and opt-outs');

function sample({two,staticPage,missing,skip,long,blank,interactive,blocked,marker}={}){
  let html=files['chapter.html']
    .replace('<link rel="stylesheet" href="chapter.css">',
      '<style>'+files['chapter.css']+'[data-taste-chapter]{--tc-top:48px}body{padding-block:340px}</style>')
    .replace('<script defer src="chapter.js"></script>','')
    .replaceAll('</p></div>','</p><button>Open</button></div>')
    .replace(/<h2[^>]*>/g,'<h2>');
  if(two){
    const from=html.lastIndexOf('  <section>');
    html=html.slice(0,from)+html.slice(html.indexOf('</section>',from)+10);
  }
  let index=0;
  html=html.replace(/<h2>[^<]+<\/h2>/g,()=>{
    const k=index++;
    const words=['Arrival','Ferry','Night'];
    const attr=marker===k?' data-title="O"':'';
    return '<h2'+attr+'>'+(blank?' ':long?'Crossing '.repeat(45):words[k])+'</h2>';
  });
  if(skip)html=html.replace('<h2>Ferry</h2>','<p>Ferry</p>');
  if(missing)html=html.replace('src="data:','data-file="data:');
  if(interactive)html=html.replace('<img','<button>View</button><img');
  const script=blocked?'HTMLCanvasElement.prototype.getContext=()=>null;':'';
  return staticPage?html:html.replace('</body>','<script>'+script+files['chapter.js']+'</script></body>');
}

async function frame(tab,t){
  return tab.evaluate(async at=>{
    const raf=async frames=>{while(frames-->0)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-chapter]'),list=s=>[...root.querySelectorAll(s)];
    const rect=n=>n.getBoundingClientRect();
    await Promise.all(list('img').map(a=>a.decode().catch(()=>{})));
    await raf(3);
    if(typeof at==='number')scrollTo(0,rect(root).top+scrollY-48+(innerHeight-48)*at);
    await raf(4);
    const copy=list('.tc-copy'),room=root.querySelector('.tg-room'),output=room?.querySelector('canvas');
    const active=root.hasAttribute('data-tc-run'),mounted=root.hasAttribute('data-tc-mounted');
    const shown=list('section:not([data-tg-hide]) .tc-copy');
    const hit=shown.map(n=>{
      const b=n.querySelector('button'),r=rect(b);
      return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===b;
    });
    let opacity=0,lo=255,hi=0;
    if(output&&!output.hidden){
      const ctx=output.getContext('2d');
      const px=ctx.getImageData(0,0,output.width,output.height).data;
      for(let i=3;i<px.length;i+=4){
        const a=px[i];
        if(a<lo)lo=a;if(a>hi)hi=a;
        opacity+=a;
      }
      opacity/=255*px.length/4;
    }
    return {
      active,mounted,shown:shown.map(n=>copy.indexOf(n)),hit,opacity,lo,hi,
      count:list('.tg-room img:not([hidden])').length,
      focus:copy.findIndex(a=>a.contains(document.activeElement)),
      parked:document.activeElement===root,
      blocked:!!document.activeElement.closest('[data-tg-hide]'),
      overflow:document.documentElement.scrollWidth>innerWidth+1,
      linear:copy.slice(1).every((p,i)=>rect(p).top>=rect(copy[i]).bottom),
      built:list('section').some(el=>el.style.getPropertyValue('--tg-row')),
      geometry:shown.map(t=>[rect(t).x,rect(t).y,rect(t).width,rect(t).height])
    };
  },t);
}

async function check(browser,width){
  const tab=await display(browser,sample(),width);
  try{
    const first=await frame(tab,0);
    assert(first.active&&first.mounted&&!first.overflow,JSON.stringify(first));
    assert.deepEqual(first.shown,[0]);assert.deepEqual(first.hit,[true]);
    const mid=await frame(tab,.47);
    assert(mid.opacity>.62&&mid.opacity<.96&&mid.lo<mid.hi,JSON.stringify(mid));
    assert.deepEqual(mid.shown,[]);
    const reveal=await frame(tab,.645);
    assert(reveal.lo<10&&reveal.hi>155,JSON.stringify(reveal));
    for(const t of [.72,.82,.87,.94,1,1.30,1.47,1.68,1.91,2,1.47,1]){
      const v=await frame(tab,t);
      assert(!v.blocked&&!v.overflow&&v.count>0&&v.count<=2,JSON.stringify([t,v]));
      if(t>=.87)assert.equal(v.opacity,0);
      if(Number.isInteger(t)){
        assert.deepEqual(v.shown,[t]);
        assert.deepEqual(v.hit,[true]);
      }
    }
    const back=await frame(tab,.47);
    assert(Math.abs(back.opacity-mid.opacity)<.001);
    assert.deepEqual((await frame(tab,0)).geometry,first.geometry);
    await tab.evaluate(()=>document.querySelectorAll('.tc-copy button')[2].focus());
    const last=await frame(tab);
    assert.deepEqual(last.shown,[2]);assert.equal(last.focus,2);
    assert((await frame(tab,.47)).parked);
    assert.equal((await frame(tab,0)).focus,0);
    for(const name of ['prefers-reduced-motion','forced-colors']){
      await tab.call('Emulation.setEmulatedMedia',{features:[{name,value:name==='forced-colors'?'active':'reduce'}]});
      const still=await frame(tab,.3);
      assert(!still.active&&still.linear&&!still.overflow&&!still.built);
      await tab.call('Emulation.setEmulatedMedia',{features:[]});
      assert((await frame(tab,1)).active);
    }
    await tab.evaluate(()=>dispatchEvent(new Event('beforeprint')));
    const printed=await frame(tab,0);
    assert(!printed.active&&printed.linear&&printed.shown.length===3);
    await tab.evaluate(()=>dispatchEvent(new Event('afterprint')));
    assert((await frame(tab,1)).active);
    await tab.call('Emulation.setDeviceMetricsOverride',{...dimensions(width),height:412});
    assert(!(await frame(tab,1)).active);
    await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>800?320:1300));
    const other=await frame(tab,.25);
    assert(other.active&&!other.overflow);
    await tab.evaluate(()=>document.querySelector('[data-taste-chapter]').dispatchEvent(new Event('taste:detach')));
    const clean=await frame(tab,1);
    assert(!clean.mounted&&!clean.active&&clean.linear&&!clean.built);
    assert.deepEqual(clean.shown,[0,1,2]);
  }finally{await tab.close()}
}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const width of [1440,390,320])await check(browser,width);
    for(const key of ['staticPage','missing','long','skip','interactive','blank','blocked']){
      const tab=await display(browser,sample({[key]:true}),320);
      const data=await frame(tab,.3);
      assert(!data.active&&data.linear&&!data.overflow&&data.shown.length===3,key);
      await tab.close();
    }
    for(const [width,two] of [[320,true],[1280,false]]){
      const offset=two?0:1;
      const tab=await display(browser,sample({two,marker:offset+1}),width);
      if(!two)assert.equal((await frame(tab,.47)).opacity,0);
      const mask=await frame(tab,.47+offset);
      assert(mask.active&&mask.opacity>.55&&mask.opacity<.98);
      const finish=await frame(tab,.866+offset);
      assert(finish.opacity<.001,'the solid stem of O must cover every corner');
      await tab.close();
    }
    await download(browser,'intertitle');
  }finally{await browser.close()}
  console.log('ok - one title, counters, forward and reverse, focus, stills, preferences, resize and ZIP');
}

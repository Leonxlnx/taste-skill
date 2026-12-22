// node tests/dial.mjs [--no-browser]
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { chapterFiles } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { moments, vanes } from '../skills/taste-skill/scripts/lib/dial.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';
import { patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { dimensions, display, download } from './lib/chapter.mjs';

for(const input of [[],['00:00'],['00:00','00:01','00:02'],['7:00','08:00'],
  ['23:59','00:01'],['06:04','06:04'],['01:25','24:00'],['19:60','22:00'],[undefined,'16:00']]){
  assert.equal(moments(input),undefined,String(input));
}
const cases=[
  ['00:00','23:59',0,1439,1440,'00 06 12 18'],
  ['06:00','06:46',360,406,1440,'00 06 12 18'],
  ['17:00','19:45',1020,1185,1440,'00 06 12 18'],
  ['00:00','00:45',0,45,60,'00:00 00:15 00:30 00:45'],
  ['09:05','09:12',10,17,60,'08:55 09:10 09:25 09:40'],
  ['23:58','23:59',58,59,60,'23:00 23:15 23:30 23:45']
];
for(const [a,b,x,y,n,labels] of cases){
  const {begin,end,count,labels:ticks}=moments([a,b]);
  assert.equal(begin,x/n);assert.equal(end,y/n);
  assert.equal(count,n===60?60:96);
  assert.equal(ticks.join(' '),labels);
  const close=(a,b)=>assert(Math.abs(a-b)<.00001);
  const w=1200,h=800;
  for(const p of [0,.5,1]){
    let planes=0,lit=0,marks=0;
    const hands=[];
    vanes(w,h,p,begin,end,(points,tone,active)=>{
      assert.equal(points.length,4);
      assert(tone>0&&tone<256);
      planes++;
      if(active)lit++;
    },(position,i,alpha)=>{if(alpha>0)marks++},(A,B,active)=>{
      if(active||p===1)hands.push([(A[0]+B[0])/2,(A[1]+B[1])/2,active]);
    },count);
    assert(planes>=count);
    assert.equal(marks,p===1?4:0);
    if(p===0){
      assert.equal(lit,0);
      assert.equal(hands.length,1);
      assert(hands[0][2]);
      close(hands[0][0],w/2+.837*w*(begin-.5));
    }
    if(p===1){
      assert(lit>0);
      assert.equal(hands.length,2);
      for(const [i,[x,y,active]] of hands.entries()){
        const a=([begin,end][i]-.5)*Math.PI*2;
        const r=.93*h*.397;
        close(x,w/2+Math.sin(a)*r);close(y,h/2-Math.cos(a)*r);
        assert.equal(active,!!i);
      }
    }
  }
}
for(const [w,h] of [[320,568],[360,996],[768,924],[882,922],[840,775],[1280,720],[2560,820],[440,406]]){
  for(let i=0;i<=30;i++){
    const check=([x,y])=>assert(x>=0&&y>=0&&x<=w&&y<=h,[i,x,y,w,h].join('/'));
    vanes(w,h,i/30,0,1439/1440,pts=>pts.forEach(check),()=>{},(a,b)=>{check(a);check(b)});
  }
}
console.log('ok - local time scales, short intervals, midnight, exact marker angles and bounds');

const files=chapterFiles('dial');
const brief='Cron job monitor. Alert on missed runs. Private marker.';
const choose=(seed,options={})=>plan('software','instrument',{summary:brief,media:'ui',seed,...options});
let seen=0;
for(let seed=0;seed<128;seed++){
  const book=choose(seed);
  if(book.chapter!=='dial')continue;
  seen++;
  assert.deepEqual(book,choose(seed));
  assert.notEqual(choose(seed,{drawn:new Set(['dial'])}).chapter,'dial');
  assert.deepEqual(book.steps.filter(t=>t.linked).map(t=>t.label),['Window','Silence']);
  const {html}=assemble(book,patterns,files);
  assert.doesNotMatch(html,/Private marker|17:00|19:45|Doors open/);
  assert.equal(html.split('<time datetime="">').length,3);
  assert.equal(html.split('class="tc-copy"><h2>').length,3);
}
assert(seen>5&&seen<65,String(seen));
for(const overrides of [
  {media:'photo'},{media:'film'},{media:'model'},{chapter:'off'},{scene:'off'},
  {summary:'A quiet cron monitor.'},{summary:'Offline drawing app.'},
  {summary:'Monitor scheduled jobs. No animation.'}
]){
  for(let seed=0;seed<32;seed++)assert.notEqual(choose(seed,overrides).chapter,'dial',JSON.stringify(overrides));
}
assert.equal(choose(6,{chapter:'dial'}).chapter,'dial');
assert.deepEqual(files,chapterFiles('dial'));
assert(!chapterFiles('track')['chapter.js'].includes('function vanes'));
for(const [name,src] of Object.entries(files)){
  assert(!src.includes('\r'));
  if(name!=='chapter.html')assert.doesNotMatch(src,/https?:|;base64,|<script|innerHTML|eval\(|<style|preventDefault|onwheel|fetch\(|localStorage|onpointer/);
}
console.log('ok -',seen,'of 128 monitor plans, booking, privacy, assembly and opt-outs');

assert(chapterFiles('dial','software')['chapter.html'].includes('09:05'));
assert(!chapterFiles('dial','software')['chapter.html'].includes('The first set'));
const time='Cinema with showtimes and tickets. Doors open 17:00, film 19:45.';
let movies=0;
for(let seed=0;seed<64;seed++){
  const cinema=summary=>plan('place','horizon',{summary,seed,media:'type'});
  const book=cinema(time);
  if(book.chapter==='dial'){
    movies++;
    assert.deepEqual(book.steps.filter(t=>t.linked).map(t=>t.label),['Highlight','Moment']);
  }
  assert.notEqual(cinema('Cinema with showtimes and tickets. Doors open at 17:00.').chapter,'dial');
  assert(!plan('dashboard','folio',{summary:time,media:'data',seed}).chapter);
}
assert(movies>0&&movies<32,String(movies));

function sample(key){
  const script=key==='blocked'?'HTMLCanvasElement.prototype.getContext=()=>null;':'';
  let html=files['chapter.html']
    .replace('<link rel="stylesheet" href="chapter.css">',
      '<style>'+files['chapter.css']+'[data-taste-chapter]{--tc-top:48px}body{padding-block:340px}</style>')
    .replace('<script defer src="chapter.js"></script>','');
  if(key==='long')html=html.replace('The first set','Evening '.repeat(60));
  if(key==='button')html=html.replace('</h2>','</h2><button>Open</button>');
  if(key==='reverse')html=html.replaceAll('19:45','09:12');
  if(key==='short')html=html.replaceAll('17:00','09:05').replaceAll('19:45','09:12');
  return key==='plain'?html:html.replace('</body>','<script>'+script+files['chapter.js']+'</script></body>');
}

async function frame(tab,t){
  return tab.evaluate(async at=>{
    const raf=async frames=>{while(frames-->0)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-chapter]'),list=s=>[...root.querySelectorAll(s)];
    const rect=n=>n.getBoundingClientRect();
    await raf(3);
    if(typeof at==='number')scrollTo(0,rect(root).top+scrollY-48+(innerHeight-48)*at);
    await raf(4);
    const canvas=root.querySelector('canvas'),sections=list('section'),art=list('.tc-art'),copy=list('.tc-copy');
    const active=root.hasAttribute('data-tc-run');
    const show=e=>Number(getComputedStyle(e).opacity)>.98;
    const visible=copy.map((e,i)=>show(e)?i:-1).filter(i=>i>=0);
    const bounds=art.map((n,i)=>{
      const value=rect(n.querySelector('time')),box=rect(n),cap=rect(copy[i]);
      return [value.top-box.top,box.x,box.top,box.bottom,cap.top,cap.bottom];
    });
    let painted=0,l,r,top;
    if(active){
      // A separate canvas keeps readback from changing the live painter.
      const probe=document.createElement('canvas'),g=probe.getContext('2d',{willReadFrequently:true});
      const w=probe.width=112,h=probe.height=104;
      g.drawImage(canvas,0,0,w,h);
      const data=g.getImageData(0,0,w,h).data;
      l=w;r=0;top=rect(canvas).top;
      for(let i=3;i<data.length;i+=4)if(data[i]>12){
        const x=(i>>2)%w;
        l=Math.min(l,x);r=Math.max(r,x);painted++;
      }
    }
    return {
      active,mounted:root.hasAttribute('data-tc-mounted'),visible,bounds,painted,l,r,top,
      overflow:document.documentElement.scrollWidth>innerWidth+1,
      linear:rect(sections[0]).bottom<=rect(sections[1]).top,
      clean:!canvas&&![...art,...copy].some(el=>el.style.getPropertyValue('--tv-y'))
    };
  },t);
}

async function check(browser,width){
  const tab=await display(browser,sample(width===390?'short':undefined),width);
  try{
    const first=await frame(tab,0);
    assert(first.active&&first.mounted&&!first.overflow,JSON.stringify(first));
    assert.deepEqual(first.visible,[0]);
    assert(first.r-first.l>84&&first.painted>150);
    for(const t of [.22,.87,1,.82,.04,0]){
      const v=await frame(tab,t);
      assert(v.active&&v.painted>100&&!v.overflow,JSON.stringify([t,v]));
      assert(Math.abs(v.top-48)<=1);
      const i=Number(t>.5);
      assert.deepEqual(v.visible,[i]);
      const [dy,x,top,bottom,caption,end]=v.bounds[i];
      assert(Math.abs(dy)<.1&&x>=0&&top>=48&&caption>=bottom&&end<=800,JSON.stringify([t,v]));
      if(t===1&&width>900)assert(v.r-v.l<first.r-first.l);
      if(t===0)assert.deepEqual(v.bounds,first.bounds);
    }
    for(const name of ['prefers-reduced-motion','forced-colors']){
      await tab.call('Emulation.setEmulatedMedia',{features:[{name,value:name==='forced-colors'?'active':'reduce'}]});
      const off=await frame(tab,0);
      assert(!off.active&&off.linear&&!off.overflow);
      assert.deepEqual(off.visible,[0,1]);
      await tab.call('Emulation.setEmulatedMedia',{features:[]});
      assert((await frame(tab,1)).active);
    }
    await tab.evaluate(()=>dispatchEvent(new Event('beforeprint')));
    assert(!(await frame(tab,0)).active);
    await tab.evaluate(()=>dispatchEvent(new Event('afterprint')));
    assert((await frame(tab,1)).active);
    await tab.call('Emulation.setDeviceMetricsOverride',{...dimensions(width),height:412});
    assert(!(await frame(tab,0)).active);
    await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>800?320:1300));
    assert((await frame(tab,.1)).active);
    await tab.evaluate(()=>document.querySelector('time').dateTime='24:00');
    assert(!(await frame(tab,0)).active);
    await tab.evaluate(()=>{const t=document.querySelector('time');t.dateTime=t.textContent});
    assert((await frame(tab,1)).active);
    await tab.evaluate(()=>document.querySelector('[data-taste-chapter]').dispatchEvent(new Event('taste:detach')));
    const after=await frame(tab,0);
    assert(!after.mounted&&!after.active&&after.linear&&after.clean);
  }finally{await tab.close()}
}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const width of [1440,390,320])await check(browser,width);
    for(const key of ['plain','blocked','button','long','reverse']){
      const tab=await display(browser,sample(key),320);
      const v=await frame(tab,0);
      assert(!v.active&&v.linear&&!v.overflow,key);
      assert.deepEqual(v.visible,[0,1]);
      await tab.close();
    }
    await download(browser,'dial');
  }finally{await browser.close()}
  console.log('ok - painted dial, return path, mobile, printing, static times, edits, detach and ZIP');
}

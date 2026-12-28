// An optional print for one of the ways to finish a festival programme.
// Exercise the same offline session and ZIP reader as the full page tests.
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {plan,buildStory} from '../skills/taste-skill/scripts/story.mjs';
import {pageDraw} from '../skills/taste-skill/scripts/lib/page-draw.mjs';
import {setPrint} from '../skills/taste-skill/scripts/lib/set-print.mjs';
import {pageFinish} from '../skills/taste-skill/scripts/lib/page-finish.mjs';

const summary='Festival with two stages, live acts and a personal timetable. PrivateMarker25';
const options=seed=>pageDraw('site',summary,{story:true,seed}).options({id:'horizon',task:'live-date',seed});
const draw=(seed,extra={})=>plan('site','horizon',{...options(seed),...extra});
let n=0,sample;
for(let seed=0;seed<128;seed++){
  const book=draw(seed),files=setPrint(book);
  const end=pageFinish(book);
  assert.equal(!!files,end.tail.includes('data-ts-print'));
  assert.equal(!!files,end.guide.includes('print.html'));
  if(!files)continue;
  n++;
  sample??=seed;
  assert.equal(book.motif,'art/lineup/5');
  for(const opts of [{drawn:new Set(['end/imprint'])},{media:'work'},{scene:'off'},{artSet:true}])
    assert(!setPrint(draw(seed,opts)));
  assert(!setPrint({...book,ending:'visit'}));
}
assert(n>0&&n<32,n);
const cwd=process.cwd();
const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-print-'));
const files={};
try{
  process.chdir(root);
  const {folder,cue}=buildStory('site','horizon',options(sample));
  assert(cue.includes('print.html'));
  for(const name of ['print.html','print.css','print.js','body.html','body.css','sequence.txt','index.html']){
    const s=files[name]=readFileSync(join(folder,name),'utf8');
    assert(s&&!s.includes('PrivateMarker25'),name);
  }
  assert.equal(files['body.html'].split('data-ts-print').length,2);
  assert.doesNotMatch(files['body.html'],/Kiln Yard|data-ts-set|<script/);
  assert.match(files['sequence.txt'],/print.css.*print.js/);
}finally{
  process.chdir(cwd);
  rmSync(root,{recursive:true,force:true,maxRetries:3});
}
console.log('ok - set times produce optional artwork, respecting supplied work, comparisons and explicit choices');

export async function inspectPrint(b,display,dimensions,checkZip){
  await checkZip(b,files,['print.html','print.css','print.js']);
  const button=(stage,a,z)=>`<button aria-pressed="false" data-ts-set="${stage} ${a} ${z}">Set ${a}</button>`;
  const render=(controls,slot='<div data-ts-print></div>')=>'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">'+
    '<style>'+files['print.css']+'</style><form>'+controls+'</form>'+slot+'<script>'+files['print.js']+'</script>';
  const checkbox='<input type="checkbox" data-ts-set="1 100 200">';
  const controls=checkbox+button(2,175,225)+button(1,240,290);
  const tab=await display(b,render(controls),1440);
  try{
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    for(const width of [1440,801,390,320]){
      await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
      const result=await tab.evaluate(async()=>{
        const svg=document.querySelector('[data-ts-print] svg');
        if(!svg||svg.getAttribute('aria-hidden')!=='true')return 'decoration';
        const [box,first,second]=document.querySelectorAll('[data-ts-set]');
        const state=()=>[...svg.querySelectorAll('path')].map(e=>e.dataset.tsNote).join(' ');
        const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        if(state()!=='bill bill bill')return 'initial';
        if(document.documentElement.scrollWidth>innerWidth)return 'overflow';
        const [a,z]=svg.querySelectorAll('path');
        if(a.getBBox().width<1.6*z.getBBox().width)return 'wrong duration';
        first.focus();first.setAttribute('aria-pressed','true');await frame();
        if(state()!=='rest on rest'||document.activeElement!==first)return 'button';
        box.click();
        if(state()!=='on on rest')return 'checkbox';
        second.setAttribute('aria-pressed','true');
        first.setAttribute('aria-pressed','false');
        second.setAttribute('aria-pressed','false');
        await frame();
        if(state()!=='on rest rest')return 'rapid changes';
        box.form.reset();await frame();
        if(state()!=='bill bill bill'||svg.getAnimations({subtree:true}).length)return 'reset or motion';
        return 'ok';
      });
      assert.equal(result,'ok',width+' '+result);
    }
    // The host may reserve scroll padding for a fixed toolbar. The last
    // sheet of paper still has to open all the way at the bottom.
    const bottom=()=>tab.evaluate(async()=>{
      document.documentElement.style.scrollPadding='20px 0 80px';
      document.body.style.paddingTop='120vh';
      scrollTo(0,document.documentElement.scrollHeight);
      for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));
      return [...document.querySelectorAll('[data-ts-print] path')].map(e=>e.getBoundingClientRect().height);
    });
    const still=await bottom();
    await tab.call('Emulation.setEmulatedMedia',{features:[]});
    const live=await bottom();
    assert(still.length===3&&still.every((n,i)=>n>0&&Math.abs(n-live[i])<.5),'stuck before the last print');
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
    assert(await tab.evaluate(()=>document.querySelector('[data-ts-print]').offsetHeight===0));
  }finally{await tab.close()}

  const checks=[
    render(checkbox),render(controls+button(4,180,180)),render(controls+button(5,1,20)),
    render(controls+button(1,100,200)),render(controls+button(1,160,230)),render(controls+'<b data-ts-set="2 12 23"></b>'),
    render(controls+button(1,1,'NaN')),render(controls,'<div data-ts-print>Existing mark</div>'),
    render(Array.from({length:33},(_,i)=>button(1,i,i+1)).join(''))
  ];
  const bad=await display(b,'<!doctype html><main></main>',390);
  try{
    assert(await bad.evaluate(docs=>Promise.all(docs.map(html=>new Promise(r=>{
      const frame=document.createElement('iframe');
      frame.onload=()=>r(!frame.contentDocument.querySelector('svg'));
      frame.srcdoc=html;
      document.querySelector('main').append(frame);
    }))).then(rows=>rows.every(Boolean)),checks));
  }finally{await bad.close()}
  console.log('ok - timetable print, native choices, editor export, safe fallback and reduced motion');
}

// Public plans without photographs should not always get a software
// comparison. Check actual assembly as well as the private SVG examples.
import assert from 'node:assert/strict';
import {plan} from '../skills/taste-skill/scripts/story.mjs';
import {chapterFiles} from '../skills/taste-skill/scripts/lib/chapter.mjs';
import {assemble} from '../skills/taste-skill/scripts/lib/assembly.mjs';
import {patterns} from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import {display,download} from './lib/chapter.mjs';

const modes=['register','frieze','cutaway'];
for(const [summary,cut] of [
  ['Music festival, two stages. Save a timetable.',false],
  ['Ceramics workshops. Choose a class and dates.',true],
  ['Bike repair shop. Book a service appointment.',true],
  ['Guided hikes. Compare routes and departures.',false]
]){
  const opts={summary:summary+' Two illustrations. PrivateMarker33',autoScene:true};
  const seen=new Set(),drawn=new Set();
  for(let seed=0;seed<64;seed++){
    const book=plan('site','horizon',{...opts,seed});
    seen.add(book.chapter??'plain');
    assert.deepEqual(book,plan('site','horizon',{...opts,seed}));
    if(!book.chapter)continue;
    assert.equal(book.steps.filter(s=>s.linked).length,2);
    assert(book.ink&&!book.carry&&book.motif);
    assert(book.steps.length>=9,summary+' keeps eight stops including the illustrated pair');
    const files=chapterFiles(book.chapter);
    const body=assemble(book,patterns,files);
    assert.match(body.html,/class="tc-art"/);
    assert.doesNotMatch(body.html,/PrivateMarker|<img\b|<svg\b|class="tc-art"><button|<script/);
    assert(body.text.includes(book.turn)&&body.text.includes(book.thread));
    assert(!body.text.includes('Pivot on the subject'));
    for(const [name,value] of Object.entries(files)){
      assert(!value.includes('PrivateMarker'));
      if(name!=='chapter.html')assert.doesNotMatch(value,/clock tower|watch|orange ink|https?:|innerHTML|eval\(/i);
    }
  }
  assert.deepEqual(seen,new Set(['plain',...modes.slice(0,cut?3:2)]));
  const set=new Set(Array.from(seen,()=>plan('site','horizon',{...opts,seed:42,drawn}).chapter??'plain'));
  assert.deepEqual(set,seen);
  for(const flags of [{chapter:'off'},{scene:'off'},{media:'work',views:6},{artSet:true},{media:'data'}])
    assert(!plan('site','horizon',{...opts,seed:45,...flags}).ink);
}
// A missing --media flag used to recommend drawings even for
// photographic briefs. Preserve the non-image route and explicit studies.
for(const [kind,summary,media] of [
  ['portfolio','Wayfinding design studio, train stations and museum signage photographed in use.'],
  ['portfolio','Architekturbüro, Wohnhäuser aus Holz, Projekte mit Fotos von innen und außen.'],
  ['site','Guided hikes. Compare routes and departures. No illustrations.'],
  ['site','Guided hikes. Compare routes and departures. Keine Zeichnungen.','type'],
  ['site','Music festival with two stages. Save the timetable. Typography only.','type'],
  ['site','Book a service appointment at a bike repair shop.']
]){
  for(let seed=0;seed<64;seed++){
    const book=plan(kind,'horizon',{summary,seed,autoScene:true,media});
    assert(!book.ink&&!modes.includes(book.chapter),summary);
    if(book.task==='wayfinding')assert.match(book.motif,/^art\/wayfinding\//);
  }
}
for(const medium of ['Illustrationen','hand-drawn','Siebdruck','screen prints','line art','drawings']){
  const summary='Guided hikes. Compare routes and departures. '+medium;
  assert(Array.from({length:12},(_,seed)=>plan('site','horizon',{summary,seed,autoScene:true})).some(b=>b.ink),medium);
}
for(const chapter of modes){
  const b=plan('portfolio','horizon',{chapter,seed:133});
  assert.equal(b.chapter,chapter);
  assert.throws(()=>plan('dashboard','proof',{chapter,seed:133}));
}

function sample(mode,flags={}){
  const files=chapterFiles(mode);
  const css=files['chapter.css']+'body{padding-block:120vh}';
  const script=flags.static?'':'<script>'+files['chapter.js']+'</script>';
  let html=files['chapter.html']
    .replace('<link rel="stylesheet" href="chapter.css">',()=>'<style>'+css+'</style>')
    .replace('<script defer src="chapter.js"></script>','')
    .replace('</body>',()=>script+'</body>');
  if(flags.link)html=html.replace('<svg','<button>View</button><svg');
  if(flags.long)html=html.replace('<h2>','<h2>'+'Übertragungswerkstätten '.repeat(5));
  return html;
}

async function state(tab,delta){
  return tab.evaluate(async d=>{
    const root=document.querySelector('[data-taste-chapter]');
    const all=s=>[...root.querySelectorAll(s)],box=e=>e.getBoundingClientRect();
    const settle=async()=>{for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r))};
    await document.fonts.ready;
    await settle();
    const r=box(root);
    scrollBy(0,r.top+r.height/2-innerHeight/2+d*Math.max(innerHeight,r.height));
    await settle();
    const art=all('.tc-art'),words=all('h2,p');
    const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&
      Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
    const gfx=all('.tc-art > svg').map(box);
    return {
      live:root.hasAttribute('data-tc-run'),mounted:root.hasAttribute('data-tc-mounted'),
      overflow:document.documentElement.scrollWidth>innerWidth,
      collision:words.some((w,i)=>!box(w).width||!box(w).height||
        words.slice(i+1).some(v=>overlap(box(w),box(v)))),
      paired:gfx.length===2&&overlap(gfx[0],gfx[1]),
      clip:getComputedStyle(art[1]).clipPath,
      progress:art.map(a=>a.style.getPropertyValue('--ti-out')),
      visible:gfx.filter(b=>b.height>1&&b.width>1).length
    };
  },delta);
}

export async function illustratedChecks(browser){
  for(const mode of modes){
    await download(browser,mode);
    for(const width of [1440,390,801,320]){
      const tab=await display(browser,sample(mode,{long:width===320}),width);
      try{
        const run=[];
        for(const y of [.38,0,-.38,0,.38]){
          const s=await state(tab,y);
          assert(!s.overflow&&!s.collision&&s.live&&s.mounted,[mode,width,y]);
          assert.equal(s.visible,2);
          assert.equal(s.paired,mode!=='frieze');
          run.push(s.progress);
        }
        assert.notDeepEqual(run[0],run[2]);
        assert.deepEqual(run[0],run[4]);
        assert.deepEqual(run[1],run[3]);
        await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
        const still=await state(tab,0);
        assert(!still.live&&!still.overflow&&!still.collision&&still.clip==='none');
        assert.equal(still.paired,mode==='register');
        assert.deepEqual(still.progress,['','']);
        await tab.evaluate(()=>document.querySelector('[data-taste-chapter]').dispatchEvent(new Event('taste:detach')));
        assert(!(await state(tab,0)).mounted);
      }finally{await tab.close()}
    }
    for(const flags of [{static:true},{link:true}]){
      const tab=await display(browser,sample(mode,flags),390);
      const s=await state(tab,0);
      assert(!s.mounted&&!s.live&&s.visible===2&&!s.collision&&!s.overflow);
      await tab.close();
    }
  }
}

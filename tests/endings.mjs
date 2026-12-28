// Endings are selected from the actual route, never from untrusted titles.
// The browser part is run by assembly.mjs with the same offline session.
import assert from 'node:assert/strict';
import {plan} from '../skills/taste-skill/scripts/story.mjs';
import {pageFinish} from '../skills/taste-skill/scripts/lib/page-finish.mjs';

const choices=new Map();
for(const [kind,id,summary,media,views,required] of [
  ['place','threshold','hotel stay','photo',4,'visit panorama postcard'],
  ['product','horizon','olive oil for the table','photo',2,'object'],
  ['portfolio','horizon','architecture firm','work',4,'selection address next'],
  ['site','horizon','music festival line up and timetable','work',4,'date'],
  ['software','instrument','web API requests for developers','ui',undefined,'guide return'],
  ['site','horizon','Climate index','type',undefined,'directory']
]){
  const opts={media,views,summary,scene:'off'};
  const eligible=new Set();
  for(let seed=0;seed<64;seed++){
    const book=plan(kind,id,{...opts,seed});
    assert.equal(book.ending,plan(kind,id,{...opts,seed}).ending);
    assert(book.ending);
    if(views===undefined||views<3)assert.notEqual(book.ending,'selection');
    if(media==='ui'||media==='type')assert(!['object','panorama','selection','postcard'].includes(book.ending));
    if(kind!=='software')assert.notEqual(book.ending,'guide');
    eligible.add(book.ending);
    choices.set(book.ending,book);
  }
  for(const name of required.split(' '))assert(eligible.has(name),kind+' needs '+name);
  const drawn=new Set(),distinct=new Set();
  for(let i=0;i<Math.min(5,eligible.size);i++){
    const pick=plan(kind,id,{...opts,seed:55,drawn});
    if(!i)assert.equal(pick.ending,plan(kind,id,{...opts,seed:55}).ending);
    assert(!distinct.has(pick.ending),kind+' repeats '+pick.ending);
    distinct.add(pick.ending);
  }
}
assert(choices.size>=12);
// A work sample can be audio. A concert poster can be portrait.
for(let seed=0;seed<48;seed++){
  const audio=plan('portfolio','horizon',{seed,media:'work',views:4,summary:'Play a radio reel, listen to sound design'});
  assert(audio.steps.some(s=>s.label==='Playback'||s.label==='Listen'));
  assert(!['panorama','selection','postcard'].includes(audio.ending));
  const concert=plan('site','horizon',{seed,media:'work',views:1,summary:'Music festival timetable with two stages'});
  assert(!['panorama','selection','postcard'].includes(concert.ending));
}
// A physical show with archival material still needs a visit plan.
// Online-only viewers and a virtual collection have no entrance to find.
const shows=[
  'Touring exhibition of archival photographs. Opening times and admission. Save a visit.',
  'A museum exhibition of archival prints. Read a mission and save a visit plan.',
  'Exhibition with works from our archive. Opening hours for visitors.',
  'Fotoausstellung im Museum. Bilder aus dem Archiv. Plane einen Besuch.',
  'Galerie mit einer Ausstellung der Archivbilder. Öffnungszeiten und Eintritt.'
];
for(const summary of shows){
  const ends=new Set();
  for(let seed=0;seed<64;seed++){
    const b=plan('site','horizon',{summary,seed,media:'photo',views:8});
    assert.equal(b.steps.at(-1).label,'Visit',summary);
    assert(b.steps.some(s=>s.label==='Day'),summary);
    ends.add(b.ending);
  }
  for(const name of ['return','visit','date'])assert(ends.has(name),summary+' needs '+name);
  assert(ends.size>=5);
}
for(const summary of ['A virtual museum exhibition with archival photographs and a visitor guide.',
  'Online exhibition of archival prints. Visit any time.',
  'An archive of exhibition photographs from a museum. Browse by year.',
  'Fotoarchiv einer Galerie. Virtuelle Ausstellung. Besuch online.']){
  const b=plan('site','horizon',{summary,seed:4,media:'photo',views:8});
  assert(!b.steps.some(s=>s.label==='Day'),summary);
}
const base=choices.get('directory');
for(const ending of ['constructor','__proto__','</style><script>1</script>']){
  assert.deepEqual(pageFinish({...base,ending}),pageFinish(base));
}
assert(!pageFinish({...base,custom:true}));
assert(!pageFinish({...base,steps:base.steps.slice(0,7)}));
assert(!pageFinish({...base,kind:'dashboard'}));
const variants=[];
for(const [name,book] of choices){
  const {tail,css,guide}=pageFinish(book);
  assert(!/undefined|href=| src=|<script|<img|<h[12]|<a[ >]/.test(tail));
  assert(css.includes(':focus-visible'));
  assert(guide.includes('Footer'));
  // Keep the plan actionable. A generic brand block loses the selected layout.
  assert.match(guide,/\.ts-end from body\.html and body\.css/);
  const family={panorama:'view',postcard:'picture',selection:'works',object:'object',
    date:'when',visit:'landmark',address:'contact',return:'review',next:'next',
    imprint:'mark',guide:'guide',directory:'routes'};
  assert(tail.includes('data-end="'+family[name]+'"'), name);
  assert(guide.includes('final action in just one place'));
  const still=pageFinish({...book,still:true});
  assert.doesNotMatch(still.css,/@keyframes|animation-timeline/);
  assert(!still.tail.includes('data-ts-trace'));
  if(name==='guide'){
    assert(tail.includes('data-ts-trace'));
    assert(css.includes('ts-route'));
  }
  if(name==='return'){
    assert.match(tail,/only after a choice/);
    assert.match(guide,/After a choice/);
  }
  if(css.includes('@keyframes'))assert(css.includes('prefers-reduced-motion: no-preference'));
  if(name==='next'){
    assert(css.includes('img[data-ts-via]'));
    assert(guide.includes('data-ts-via'));
    assert(!tail.includes('data-ts-via'));
  }
  if(name==='visit')assert(tail.includes('data-end="landmark"'));
  variants.push({name,tail,css});
}
assert.equal(new Set(variants.map(v=>v.tail)).size,variants.length);
console.log('ok -',variants.length,'distinct footer layouts, matched roles, stable seeds and fresh comparisons');

export async function inspectEndings(b,display,dimensions){
  const tab=await display(b,'<!doctype html><style>body{margin:0}iframe{display:block;width:100%;height:900px;border:none}</style><main></main>',1440);
  try{
    await tab.evaluate(async samples=>{
      const link='<a href="#top">Zimmer und Verfügbarkeit</a>';
      const image='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="1280" height="720"/></svg>';
      const label='abcdefghijklmnopqrstuvwxyz@beispielgaestehaus.invalid';
      const photo='<img alt="" src="data:image/svg+xml,'+encodeURIComponent(image)+'">';
      await Promise.all(samples.map(async ({name,tail,css})=>{
        const frame=document.createElement('iframe');
        const ready=new Promise(resolve=>frame.onload=resolve);
        frame.name=name;
        const doc='<!doctype html><style>body{margin:0;font:1rem/1.5 system-ui}'+css+'</style>';
        frame.srcdoc=doc+tail.repeat(6);
        document.querySelector('main').append(frame);
        await ready;
        const root=frame.contentDocument;
        const content={
          works:('<a href="#work">'+photo+'First project</a>').repeat(3),
          object:photo, review:photo, picture:photo, view:photo, mark:image,landmark:image,guide:photo+link,
          next:'<a href="#next">'+photo+'Field notebook</a>',
          hours:'<dl><dt>Sonntag</dt><dd>12 bis 18 Uhr</dd></dl>',
          credits:image+'<a href="#privacy">Legal</a>',
          when:'Wednesday 15 September 2027',where:image+'Main hall',routes:link.repeat(3)
        };
        for(const [i,f] of [...root.querySelectorAll('footer')].entries()){
          if(!i)continue;
          for(const el of f.children)el.innerHTML=content[el.dataset.end]||'<a href="#top">'+label+'</a>';
          if(name==='guide'&&i===5){
            const route='<svg width="800" height="420" viewBox="0 0 800 420"><path data-ts-trace pathLength="1" stroke="blue" d="M0 0L800 420"/><path d="M5 10H500"/></svg>';
            f.querySelector('[data-end=guide] img').outerHTML=route;
          }
          if(name==='next'&&i>1){
            const pic=f.querySelector('[data-end=next] img');
            pic.dataset.tsVia='study';
            if(i%2===0)pic.parentElement.insertAdjacentHTML('beforeend','<svg aria-hidden="true" width="32" height="32"></svg>');
          }
          if(i===2)f.querySelector('[data-end=routes]').remove();
          if(i===3)f.querySelector('[data-end=credits]').remove();
          if(i===4)f.querySelector('[data-end=credits]').innerHTML='<!-- no credit line -->';
          if(i===5)f.querySelector('[data-end=credits]').hidden=true;
        }
        await Promise.all([...root.images].map(img=>img.decode()));
      }));
    },variants);
    for(const width of [1440,801,800,390,320]){
      await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
      const problems=await tab.evaluate(async()=>{
        for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));
        const errors=[];
        for(const frame of document.querySelectorAll('iframe')){
          const d=frame.contentDocument,w=frame.contentWindow;
          const [empty,...ends]=d.querySelectorAll('footer');
          if(empty.offsetHeight||d.documentElement.scrollWidth>w.innerWidth)errors.push(frame.name+' overflow');
          const full=ends[0],parts=[...full.children];
          full.hidden=true;
          if(full.offsetHeight)errors.push(frame.name+' hidden footer');
          full.hidden=false;
          for(const part of parts){
            part.hidden=true;
            if(part.offsetHeight)errors.push(frame.name+' hidden '+part.dataset.end);
          }
          if(full.offsetHeight)errors.push(frame.name+' empty gap');
          for(const part of parts)part.hidden=false;
          if(parts.some(p=>!p.offsetHeight))errors.push(frame.name+' restore');
          for(const [sample,end] of ends.entries()){
            if(frame.name==='next'){
              const pic=end.querySelector('[data-end=next] img'),ln=pic.parentElement;
              const st=w.getComputedStyle(pic);
              const active=!!sample&&w.matchMedia('(forced-colors:none) and (prefers-reduced-motion:no-preference)').matches&&w.CSS.supports('animation-timeline:view(0px)');
              if(active!==(st.animationName==='ts-into'))errors.push('cover motion '+sample);
              const title=d.createRange();title.selectNodeContents(pic.nextSibling);
              if(sample && (w.innerWidth<=800?pic.offsetWidth<ln.clientWidth-1:pic.offsetWidth<ln.clientWidth*.38))
                errors.push('small shared cover '+sample);
              if(sample && title.getBoundingClientRect().right>ln.getBoundingClientRect().right+1)
                errors.push('title overflow '+sample);
            }
            const pieces=[...end.children].filter(c=>c.offsetHeight);
            if(sample>=2){
              if(pieces.some(c=>c.dataset.end==='credits'))errors.push(frame.name+' empty credit');
              const areas=w.getComputedStyle(end).gridTemplateAreas;
              if(!areas.includes('routes')||areas.includes('credits')||
                pieces.some(c=>!areas.includes(c.dataset.end)||w.getComputedStyle(c).gridArea==='auto'))
                errors.push(frame.name+' lost layout');
            }
            const rects=pieces.map(c=>c.getBoundingClientRect());
            for(const [i,r] of rects.entries()){
              if(!r.width||!r.height||r.left<-.01||r.right>w.innerWidth+.01)errors.push(frame.name+' outside');
              if(rects.slice(i+1).some(q=>r.right>q.left+.01&&r.left<q.right-.01&&r.bottom>q.top+.01&&r.top<q.bottom-.01))errors.push(frame.name+' collision');
              if(w.innerWidth<=800&&i&&r.top<rects[i-1].bottom-.01)errors.push(frame.name+' order');
            }
          }
        }
        return errors;
      });
      assert.deepEqual(problems,[],'footer check at '+width+'px '+problems.join(', '));
    }
    const rested=await tab.evaluate(async()=>{
      const f=document.querySelector('iframe[name=panorama]');
      const d=f.contentDocument,w=f.contentWindow;
      d.documentElement.style.scrollPaddingBottom='128px';
      w.scrollTo(0,d.documentElement.scrollHeight);
      for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));
      const el=[...d.querySelectorAll('[data-end=view] img')].at(-1);
      const m=new DOMMatrix(w.getComputedStyle(el).transform);
      return el.getBoundingClientRect().bottom<=w.innerHeight+1&&m.isIdentity;
    });
    assert(rested,'reserved space for a toolbar must not leave the panorama zoomed in');
    const next=await tab.evaluate(async()=>{
      const f=document.querySelector('iframe[name=next]'),d=f.contentDocument,w=f.contentWindow;
      d.documentElement.style.scrollPaddingBottom='128px';
      const img=[...d.querySelectorAll('img[data-ts-via]')].at(-1);
      const show=async y=>{
        w.scrollTo(0,y);
        for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));
        return [w.getComputedStyle(img).clipPath,new DOMMatrix(w.getComputedStyle(img).transform).isIdentity];
      };
      const last=await show(d.documentElement.scrollHeight);
      const r=img.getBoundingClientRect();
      const cut=await show(w.scrollY+r.top-w.innerHeight+.32*r.height);
      const back=await show(d.documentElement.scrollHeight);
      const move=w.CSS.supports('animation-timeline:view(0px)')&&w.getComputedStyle(img).animationName!=='none';
      return last[1]&&back[1]&&back[0]===last[0]&&(!move||(!cut[1]&&cut[0]!==last[0]));
    });
    assert(next,'scroll the linked cover into view and return without a permanent crop');
    const drawn=await tab.evaluate(async()=>{
      const frame=document.querySelector('iframe[name=guide]'),d=frame.contentDocument,w=frame.contentWindow;
      d.documentElement.style.scrollPaddingBottom='128px';
      const line=d.querySelector('path[data-ts-trace]'),art=line.ownerSVGElement;
      const active=w.CSS.supports('animation-timeline:view(0px)')&&w.matchMedia('(forced-colors:none) and (prefers-reduced-motion:no-preference)').matches;
      if(w.getComputedStyle(line.nextElementSibling).animationName!=='none')return false;
      if(!active)return w.getComputedStyle(line).animationName==='none';
      const progress=async y=>{
        w.scrollTo(0,y);
        for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));
        return parseFloat(w.getComputedStyle(line).strokeDashoffset);
      };
      const last=await progress(d.documentElement.scrollHeight);
      const b=art.getBoundingClientRect();
      const cut=await progress(w.scrollY+b.top-w.innerHeight+.36*b.height);
      const back=await progress(d.documentElement.scrollHeight);
      return last===0&&back===0&&cut>.05&&cut<.96;
    });
    assert(drawn,'only the selected path draws, then reappears fully on return');
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    const still=await tab.evaluate(()=>[...document.querySelectorAll('iframe')].every(f=>{
      const d=f.contentDocument,w=f.contentWindow;
      return w.matchMedia('(prefers-reduced-motion: reduce)').matches&&[...d.querySelectorAll('img,svg,path')].every(e=>w.getComputedStyle(e).animationName==='none');
    }));
    assert(still,'every footer works without motion');
    console.log('ok - responsive full and partial footers with art, optional credits, long links and reduced motion');
  }finally{await tab.close()}
}

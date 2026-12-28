// node tests/arc.mjs [--no-browser]
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { chapterFiles } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';
import { patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { dimensions, display, download } from './lib/chapter.mjs';

const files=chapterFiles('arc');
const title='Cinema screenings with a private marker';
const choose=(seed,options={})=>plan('site','horizon',{summary:title,media:'photo',seed,...options});
const counts=new Map();
for(let seed=0;seed<256;seed++){
  const book=choose(seed);
  assert.deepEqual(book,choose(seed));
  const mode=book.chapter;
  assert.notEqual(mode,choose(seed,{drawn:new Set([mode])}).chapter);
  const links=book.steps.filter(t=>t.linked);
  if(mode==='arc'){
    const {html}=assemble(book,patterns,files);
    assert(!html.includes('private marker'));
    assert.equal(html.split('class="tc-art"').length-1,links.length);
    assert.equal(html.split('fetchpriority="low"').length-1,links.length);
  }
  const key=mode+(mode==='arc'?links.length:'');
  counts.set(key,(counts.get(key)||0)+1);
}
for(const k of ['arc2','arc3','drift','prints','reel'])assert(counts.get(k)>12&&counts.get(k)<128,k);
assert.equal(choose(21,{chapter:'arc'}).chapter,'arc');
assert(!choose(21,{chapter:'off'}).chapter);
for(let seed=0;seed<48;seed++){
  for(const [summary,media] of [['Hotel lake','photo'],['Film production','ui'],['Cinema','type']])
    assert.notEqual(choose(seed,{summary,media}).chapter,'arc');
  assert.notEqual(plan('software','instrument',{seed,media:'film',summary:title}).chapter,'arc');
}
assert.deepEqual(files,chapterFiles('arc'));
for(const [name,src] of Object.entries(files)){
  assert(!src.includes('\r'));
  if(name!=='chapter.html')assert.doesNotMatch(src,/https?:|;base64,|<script|innerHTML|eval\(|<style|preventDefault|onwheel|fetch\(|localStorage|Cross on foot/i);
}
assert(!chapterFiles('reel')['chapter.js'].includes('function project'));
console.log('ok -',Object.fromEntries(counts),'projection wall only for a suitable collection');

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
  if(settings.link)html=html.replace('class="tc-art"','class="tc-art" tabindex="0"');
  if(settings.extra)html=html.replace(/<img [^>]+>/,tag=>'<picture>'+tag+tag+'</picture><span></span>');
  if(settings.sources)html=html.replace(/<img [^>]+>/g,tag=>'<picture><source media="(max-width:640px)" srcset="'+tag.match(/src="([^"]+)"/)[1]+'">'+tag+'</picture>');
  if(settings.long)html=html.replace('Cross on foot','Cross on foot. '.repeat(60));
  html=html.replaceAll('</p></div>','</p><button>Play</button></div>');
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
    if(typeof t==='number')scrollTo(0,rect(root).top+scrollY-48+(innerHeight-48)*t);
    await raf(4);
    const copy=all('.tc-copy'),room=root.querySelector('.tz-room');
    const active=root.hasAttribute('data-tc-run'),mounted=root.hasAttribute('data-tc-mounted');
    const shown=all('section:not([data-tz-hide]) .tc-copy');
    const hits=shown.map(n=>{
      const b=n.querySelector('button'),r=rect(b);
      return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===b;
    });
    const output=room?.lastElementChild, H=output?.height,W=output?.width;
    const px=output?.getContext('2d').getImageData(0,Math.round(H*.35),W,1).data;
    const colors=px?Array.from(px.filter((_,k)=>k%125===0)):[];
    const visible=px?px.filter((a,k)=>k%4===3&&a>50).length/W:0;
    return {
      active,mounted,shown:shown.map(n=>copy.indexOf(n)),hits,visible,colors,
      center:rect(root).left+rect(root).width/2,
      anchor:shown.map(t=>{const r=rect(t.querySelector('h2'));return [r.left+r.width/2,r.top]}),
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
  const tab=await display(browser,sample(),width);
  const start=await settle(tab,0);
  assert(start.active&&start.mounted&&start.intact&&!start.overflow&&start.art,JSON.stringify(start));
  assert.deepEqual(start.shown,[0]);
  const a=await settle(tab,.38);
  assert.notDeepEqual(a.colors,start.colors);
  for(const t of [.497,.503,1.497,1.503,1.497,.497]){
    const v=await settle(tab,t),[x,y]=v.anchor[0];
    assert.deepEqual(v.shown,[Math.round(t)]);
    assert(Math.abs(x-v.center)<.5&&Math.abs(y-start.anchor[0][1])<=1,JSON.stringify([t,x,y,start.anchor]));
    assert.deepEqual(v.hits,[true]);
  }
  for(const t of [.09,.39,.61,.92,1,1.43,1.68,2,.75]){
    const v=await settle(tab,t);
    assert(v.visible>.65&&!v.overflow,JSON.stringify([t,v]));
    assert.deepEqual(v.shown,[Math.round(t)]);
    assert.deepEqual(v.hits,[true]);
  }
  const rewind=await settle(tab,.38);
  assert.deepEqual(rewind.shown,a.shown);
  assert(Math.abs(rewind.visible-a.visible)<.004);
  await tab.evaluate(()=>document.querySelectorAll('.tc-copy button')[2].focus());
  const last=await settle(tab);
  assert.deepEqual(last.shown,[2]);assert.equal(last.focus,2);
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
    for(const opts of ['static','missing','long','interactive','link','extra']){
      const tab=await display(browser,sample({[opts]:true}),320);
      const data=await settle(tab,.3);
      assert(!data.active&&data.linear&&!data.overflow&&data.shown.length===3,opts);
      await tab.close();
    }
    const pair=await display(browser,sample({two:true}),1240);
    const data=await settle(pair,1);
    assert(data.active&&!data.overflow&&data.shown[0]===1);
    await pair.close();
    const photos=await display(browser,sample({sources:true}),390);
    assert((await settle(photos,0)).active);
    await photos.evaluate(()=>dispatchEvent(new Event('beforeprint')));
    const printed=await settle(photos,0);
    assert(!printed.active&&printed.linear&&printed.shown.length===3);
    await photos.evaluate(()=>dispatchEvent(new Event('afterprint')));
    const back=await settle(photos,1);
    assert(back.active&&back.shown[0]===1);
    await photos.close();
    await download(browser,'arc');
  }finally{await browser.close()}
  console.log('ok - projection, direction, focus, stills, fallback, cleanup and ZIP');
}

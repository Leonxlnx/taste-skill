// node tests/passage.mjs [--no-browser]
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { chapterFiles } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';
import { patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { dimensions, display, download } from './lib/chapter.mjs';
import { runCheck } from './run-check.mjs';

const files=chapterFiles('passage');
const choose=(seed,options={})=>plan('place','horizon',{
  seed,summary:'Hotel rooms, garden, book a stay. MarkerNoShow.',media:'photo',pool:1,views:6,...options
});
const counts=new Map();
for(let seed=0;seed<256;seed++){
  const book=choose(seed);
  assert.deepEqual(book,choose(seed));
  const mode=book.chapter;
  assert.notEqual(mode,choose(seed,{drawn:new Set([mode])}).chapter);
  const links=book.steps.filter(t=>t.linked);
  if(mode==='passage'){
    const {html}=assemble(book,patterns,files);
    assert(!html.includes('MarkerNoShow'));
    assert.equal(html.split('class="tc-art"').length-1,links.length);
    assert.equal(html.split('fetchpriority="low"').length-1,links.length);
  }
  counts.set(mode,(counts.get(mode)||0)+1);
}
for(const k of ['passage','drift','field','reel'])assert(counts.get(k)>20&&counts.get(k)<150,k);
assert((counts.get('prints')||0)<18);
assert.equal(choose(21,{chapter:'passage'}).chapter,'passage');
assert(!choose(21,{chapter:'off'}).chapter);
for(let seed=0;seed<64;seed++){
  assert(!choose(seed,{views:1}).chapter);
  const two=choose(seed,{views:2});
  assert.equal(two.steps.filter(t=>t.linked).length,2);
  assert.notEqual(two.chapter,'field');
  for(const extra of [{summary:'Photobook with spreads'},{summary:'Hill hikes, no buildings or rooms'},
    {summary:'Photo prints on paper'},{media:'ui'},{media:'film'},{scene:'arch'},{scene:'wall'},{scene:'off'}]){
    assert.notEqual(choose(seed,extra).chapter,'passage',JSON.stringify(extra));
  }
}
assert.deepEqual(files,chapterFiles('passage'));
assert(!chapterFiles('track')['chapter.js'].includes('function passage'));
const temp=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-passage-'));
try{
  const script=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
  const args=[script,'place','Book a hotel room, garden','--from','horizon','--seed','21','--json'];
  for(const extra of [['--story','--views','4'],['--media','photo','--views','5'],
    ['--story','--media','photo','--views','0'],['--story','--media','photo','--views','3','--pool','5'],['--story','--media','ui','--views','4']]){
    const r=await runCheck([...args,...extra],temp,20000);
    assert.notEqual(r.status,0);
    assert.match(r.stderr,/--views/);
  }
  const r=await runCheck([...args,'--media','photo','--views','5','--story','--chapter','passage'],temp,20000);
  assert.equal(r.status,0,r.stderr);
  const {folder,chapter}=JSON.parse(r.stdout).picks[0].story;
  assert.equal(chapter,'passage');
  const wall=await runCheck([...args,'--media','photo','--pool','2','--views','5','--story','--scene','wall'],temp,20000);
  assert.equal(wall.status,0,wall.stderr);
  const scene=JSON.parse(wall.stdout).picks[0].story;
  assert.equal(scene.scene,'wall');
  assert.equal(readFileSync(join(temp,scene.folder,'scene-template.html'),'utf8').match(/<img /g)?.length,5);
  assert.match(readFileSync(join(temp,folder,'body.html'),'utf8'),/data-focal/);
}finally{rmSync(temp,{recursive:true,force:true})}
console.log('ok -',Object.fromEntries(counts),'room sequences use the whole collection');

function sample(settings={}){
  let html=files['chapter.html']
    .replace('<link rel="stylesheet" href="chapter.css">',
      '<style>'+files['chapter.css']+'[data-taste-chapter]{--tc-top:48px}body{padding-block:340px}</style>')
    .replace('<script defer src="chapter.js"></script>','');
  html=html.replace('<img ','<img data-focal="62 41" ').replaceAll('<img width','<img data-focal="bad" width');
  if(settings.two){
    const from=html.lastIndexOf('  <section>');
    html=html.slice(0,from)+html.slice(html.indexOf('</section>',from)+10);
  }
  if(settings.missing)html=html.replace('src="data:','data-file="data:');
  if(settings.interactive)html=html.replace('<img','<button>View</button><img');
  if(settings.more)html=html.replace(/<img [^>]+>/g,tag=>tag.repeat(3));
  if(settings.link)html=html.replace('class="tc-art"','class="tc-art" tabindex="0"');
  if(settings.extra)html=html.replace(/<img [^>]+>/,tag=>'<picture>'+tag+tag+'</picture><span></span>');
  if(settings.sources)html=html.replace(/<img [^>]+>/g,tag=>'<picture><source media="(max-width:640px)" srcset="'+tag.match(/src="([^"]+)"/)[1]+'">'+tag+'</picture>');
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
    const copy=all('.tc-copy'),room=root.querySelector('.tp-room');
    const active=root.hasAttribute('data-tc-run'),mounted=root.hasAttribute('data-tc-mounted');
    const shown=all('section:not([data-tp-hide]) .tc-copy');
    const hits=shown.map(n=>{
      const b=n.querySelector('button'),r=rect(b);
      return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===b;
    });
    const pics=all('.tp-frame:not([hidden])');
    const over=pics.filter(n=>n.style.zIndex==='2');
    const wall=root.querySelector('.tp-wall');
    if(wall&&!wall.hidden)over.push(wall);
    const overlap=shown.some(n=>[...n.children].some(el=>{
      const q=rect(el);
      if(q.left<0||q.right>innerWidth||q.top<47||q.bottom>innerHeight+1)return true;
      return over.some(p=>{
        const r=rect(p);
        return Math.min(r.right,q.right)>Math.max(r.left,q.left)+1&&Math.min(r.bottom,q.bottom)>Math.max(r.top,q.top)+1;
      });
    }));
    const shade=pics.length&&+pics[0].style.getPropertyValue('--tp-shade');
    const coverage=pics.length&&rect(pics[0]).width>=root.clientWidth-1&&rect(pics[0]).height>=innerHeight-49&&pics.every(p=>{
      const v=rect(p.firstChild),im=rect(p.querySelector('img'));
      return im.top<v.top+1&&im.left<v.left+1&&im.bottom>v.bottom-1&&im.right>v.right-1;
    });
    return {
      active,mounted,shown:shown.map(n=>copy.indexOf(n)),hits,overlap,coverage,shade,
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
  for(const t of [-.5,-.21,0,.2,.3,.5,.75,.93,1,1.19,1.31,1.5,1.71,1.775,1.82,2,2.2,2.5,.1]){
    const v=await settle(tab,t);
    const d=Math.abs(t-Math.round(t)),info=JSON.stringify([width,t,v]);
    assert(!v.overflow&&v.intact&&!v.overlap,info);
    if(d<.21)assert.deepEqual(v.shown,[Math.round(t)||0],info);
    if(t===.5||t===1.5)assert.equal(v.shown.length,0,info);
    if(t===-.5||t===2.5)assert.equal(v.shown.length,1,info);
    assert(v.coverage&&(!v.shown.length||v.shade>.995),info);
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
    for(const opts of ['static','missing','long','interactive','link','extra','more']){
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
    await download(browser,'passage');
  }finally{await browser.close()}
  console.log('ok - opening, coverage, reversal, focus, fallback, cleanup and ZIP');
}

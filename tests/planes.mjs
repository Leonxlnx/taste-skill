// node tests/planes.mjs [--no-browser]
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

const files=chapterFiles('planes');
const summary='Web data API for developers. Extract JSON fields from invoices. MarkerNoShow.';
const choose=(seed,options={})=>plan('software','instrument',{summary,seed,media:'ui',...options});
const counts=new Map(), firstSteps=new Set();
for(let seed=0;seed<256;seed++){
  const book=choose(seed);
  assert.deepEqual(book,choose(seed));
  firstSteps.add(book.steps[1].label);
  const mode=book.chapter;
  counts.set(mode,(counts.get(mode)||0)+1);
  assert.notEqual(mode,choose(seed,{drawn:new Set([mode])}).chapter);
  const forced=choose(seed,{chapter:'planes'});
  for(const s of mode==='planes'?[book,forced]:[forced]){
    assert.equal(s.chapter,'planes');
    assert.deepEqual(s.steps.filter(p=>p.linked).map(p=>p.label),['Example','Use']);
    const {html,text}=assemble(s,patterns,files);
    assert.equal(html.split('data-tc-value></span>').length,5);
    assert.match(text,/data-tc-value/);
    assert(!(text+html).includes('MarkerNoShow'));
  }
  assert.notEqual(choose(seed,{summary:'API for developers. No data extraction.'}).chapter,'planes');
  assert.notEqual(choose(seed,{summary:'Search documents and extract data.'}).chapter,'planes');
  assert.notEqual(choose(seed,{summary:'Order a report about JSON.'}).chapter,'planes');
  assert.notEqual(choose(seed,{media:'film'}).chapter,'planes');
  assert.equal(choose(seed,{chapter:'transfer'}).chapter,'transfer');
  assert(!choose(seed,{chapter:'off'}).chapter);
}
assert.deepEqual([...firstSteps].sort(),['Example','Trial','Usage']);
for(const mode of ['transfer','track','planes'])assert(counts.get(mode)>30&&counts.get(mode)<142,mode);
const german=Array.from({length:64},(_,i)=>choose(i,{summary:'Schnittstelle für Entwickler. Daten als JSON extrahieren.'}));
assert(german.some(b=>b.chapter==='planes'));
assert(!chapterFiles('track')['chapter.js'].includes('function planes'));
assert.deepEqual(files,chapterFiles('planes'));
const temp=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-planes-'));
try{
  const path=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
  const r=await runCheck([path,'software',summary,'--from','instrument','--media','ui','--story',
    '--chapter','planes','--seed','5','--json'],temp,20000);
  assert.equal(r.status,0,r.stderr);
  const {folder,chapter}=JSON.parse(r.stdout).picks[0].story;
  assert.equal(chapter,'planes');
  assert.match(readFileSync(join(temp,folder,'body.html'),'utf8'),/data-taste-chapter="planes"/);
  for(const [name,content] of Object.entries(files))
    assert.equal(readFileSync(join(temp,folder,name),'utf8'),content);
}finally{rmSync(temp,{recursive:true,force:true})}
console.log('ok -',Object.fromEntries(counts),'field handoffs and static output');

function sample(kind){
  let html=files['chapter.html']
    .replace('<link rel="stylesheet" href="chapter.css">',
      '<style>'+files['chapter.css']+'[data-taste-chapter]{--tc-top:48px}body{padding-block:340px}</style>')
    .replace('<script defer src="chapter.js"></script>','');
  if(kind==='different')html=html.replace('The Owls','The Lark');
  if(kind==='duplicate')html=html.replaceAll('18:45','The Owls');
  if(kind==='hidden')html=html.replace('<span data-tc-value>','<span data-tc-value hidden>');
  if(kind==='active')html=html.replace('<pre>','<button>Run</button><pre>');
  if(kind==='large')html=html.replace('Friday’s show','Friday’s show. '.repeat(60));
  if(kind!=='static')html=html.replace('</body>','<script>'+files['chapter.js']+'\n'+files['chapter.js']+'</script></body>');
  return html;
}

async function observe(tab,t){
  return tab.evaluate(async t=>{
    const raf=async frames=>{while(frames-->0)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-chapter]');
    const all=s=>[...root.querySelectorAll(s)];
    const art=all('.tc-art');
    const rect=n=>n.getBoundingClientRect();
    await raf(3);
    if(typeof t==='number'){
      const [a,b]=art.map(n=>n.offsetTop+n.offsetHeight/2);
      scrollTo(0,rect(root).top+scrollY+a+(b-a)*t-(innerHeight+48)/2);
      await raf(3);
    }
    const marks=all('.tc-bridge span');
    const items=marks.map(rect);
    const docs=art.map(rect);
    return {
      run:root.hasAttribute('data-tc-run'),mounted:root.hasAttribute('data-tc-mounted'),
      copies:all('.tc-bridge[aria-hidden=true]').length,
      words:marks.map(el=>el.textContent),
      signed:marks.every(el=>!el.childElementCount),
      flat:art.every(el=>getComputedStyle(el).transform==='none'),
      overflow:document.documentElement.scrollWidth>innerWidth,
      sheet:items.length&&getComputedStyle(marks[0].parentNode).opacity*getComputedStyle(marks[0]).opacity,
      fit:[...items,...docs].every(p=>p.left>=-1&&p.right<=innerWidth+1),
      clear:items.every((p,i)=>!i||items[i-1].bottom-p.top<1.1),
      inside:[...items,...docs].every(p=>p.top>=47&&p.bottom<innerHeight+1),
      pose:docs.map(p=>[p.x,p.y,p.width,p.height].map(Math.round))
    };
  },t);
}

async function check(browser,width){
  const tab=await display(browser,sample(),width);
  const open=await observe(tab,0);
  assert(open.run&&open.flat&&!open.overflow,JSON.stringify({width,open}));
  let mid;
  for(const t of [.18,.27,.39,.5,.68,.77,.94,1,.67,.5,.31,0]){
    const p=await observe(tab,t);
    const note=JSON.stringify({t,width,p});
    assert(p.run&&p.copies===1&&p.signed&&p.fit&&!p.overflow,note);
    assert.deepEqual(p.words,['The Owls','Garden','18:45']);
    if(p.sheet>.1)assert(p.clear,note);
    if(t===.5){
      assert(!p.flat&&p.inside&&p.sheet>.999,note);
      if(mid)assert.deepEqual(mid,p.pose);
      mid=p.pose;
    }
  }
  await tab.evaluate(()=>{for(const n of document.querySelectorAll('[data-tc-value]'))if(n.textContent==='Garden')n.textContent='<Back>'});
  const update=await observe(tab,.5);
  assert(update.signed&&update.words.includes('<Back>'));
  await tab.evaluate(()=>{document.querySelector('[data-tc-value]').textContent='New band'});
  const different=await observe(tab,0);
  assert(!different.run&&different.flat&&different.copies===0);
  await tab.evaluate(()=>{document.querySelector('[data-tc-value]').textContent='The Owls'});
  assert((await observe(tab,.5)).run);
  for(const name of ['prefers-reduced-motion','forced-colors','print']){
    await tab.call('Emulation.setEmulatedMedia',name==='print'?{media:name}:
      {features:[{name,value:name==='forced-colors'?'active':'reduce'}]});
    const still=await observe(tab,.3);
    assert(!still.run&&still.flat&&!still.overflow&&still.copies===0,name);
    await tab.call('Emulation.setEmulatedMedia',{media:'screen',features:[]});
    assert((await observe(tab,.5)).run);
  }
  await tab.call('Emulation.setDeviceMetricsOverride',{...dimensions(width),height:446});
  assert(!(await observe(tab,0)).run);
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>800?320:1300));
  const resized=await observe(tab,.5);
  assert(resized.run&&resized.inside&&!resized.overflow);
  await tab.evaluate(()=>document.querySelector('[data-taste-chapter]').dispatchEvent(new Event('taste:detach')));
  const clean=await observe(tab);
  assert(!clean.mounted&&!clean.run&&clean.flat&&clean.copies===0);
  await tab.close();
}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const width of [1440,390,320])await check(browser,width);
    for(const kind of ['static','hidden','active','duplicate','large','different']){
      const tab=await display(browser,sample(kind),320);
      const data=await observe(tab,.5);
      assert(!data.run&&data.flat&&!data.overflow&&data.copies===0,kind);
      await tab.close();
    }
    await download(browser,'planes');
  }finally{await browser.close()}
  console.log('ok - extraction, travel, live changes, fallbacks and editor export');
}

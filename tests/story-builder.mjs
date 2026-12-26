// node tests/story-builder.mjs [--no-browser]. Optional local test with
// TASTE_TEST_GSAP pointing at a trusted, already installed gsap/dist folder.
import { inlineProgram } from './lib/inline-program.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { unpack } from './stored-zip.mjs';
import { Script } from 'node:vm';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { style } from '../skills/taste-skill/scripts/style.mjs';
import { directions } from '../skills/taste-skill/scripts/direct.mjs';
import { styles } from '../skills/taste-skill/scripts/lib/style-catalogue.mjs';
import { bundle } from '../skills/taste-skill/scripts/lib/style-export.mjs';
import { coast } from '../skills/taste-skill/scripts/lib/story-art.mjs';
import { composition, pageFiles, patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { drivers, motionFiles, moves, poses } from '../skills/taste-skill/scripts/lib/story-shift.mjs';

const root=fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-sequence-'));
const read=(folder,name)=>fs.readFileSync(join(root,folder,name),'utf8');
const unsafe='</script><img src=x onerror=alert(1)> Fish & 水';
const files=async (args,status=0,name='story')=>{
  const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/'+name+'.mjs',import.meta.url));
  const result=await runCheck([cli,...args],root,40000);
  assert.equal(result.status,status,[name,...args,result.stderr,result.error].join(' '));
  return result.stdout;
};
const mapBook=mirror=>{
  const book=plan('portfolio','horizon',{seed:98,task:'built'});
  book.steps=[book.steps[0],...Object.entries(patterns).map(([pattern,[part]])=>
    ({pattern,part,mirror,label:pattern,proof:'Real evidence'}))];
  return book;
};

function catalogue(){
  // Lists stay available wherever the brief needs them. Avoid dressing
  // one page as a succession of the same full-width register.
  let long=0,neighbors=0;
  for(let seed=0;seed<256;seed++){
    const parts=['open','rows','wide','detail','shelf','spread','work','work','finish'].map(part=>({part}));
    const steps=composition(parts,'film',seed);
    assert.deepEqual(steps,composition(parts,'film',seed));
    assert.deepEqual(steps.map(s=>s.part),parts.map(p=>p.part));
    if(steps.slice(1).filter(s=>patterns[s.pattern][2].includes('LLLLLL')).length>1)long++;
    const rhythm=steps.slice(1).map(s=>[...new Set(patterns[s.pattern][3].replace(/[./]/g,''))].join('').replace(/[WD]+/g,'W').replace(/[TC]/g,'T'));
    if(rhythm.some((r,i)=>r===rhythm[i-1]))neighbors++;
  }
  assert(long<12 && neighbors<32,'adjacent or full-width repeats across 256 plans: '+[long,neighbors]);
  // A mobile visitor should seldom see a caption on the way out and a
  // second block of prose on the way in. Leave room for deliberate exceptions.
  for(const [name,route] of Object.entries({
    rooms:'open wide edge spread detail rows work spread finish',
    project:'open wide spread detail pair spread shelf aside finish',
    record:'open pair work wide detail spread rows work finish'
  })){
    let notes=0,seams=0,copies=0;
    const plans=new Set(),first=new Set();
    for(let seed=0;seed<256;seed++){
      const path=composition(route.split(' ').map(part=>({part})),name,seed).slice(1,-1);
      const order=path.map(s=>patterns[s.pattern][3].replace(/[./]/g,''));
      const moves=order.map(s=>s.replace(/[WD]+/g,'W').replace(/[TC]+/g,'T').replace(/(.)\1+/g,'$1'));
      plans.add(path.map(s=>s.pattern).join('/'));
      first.add(path[0].pattern);
      if(order.map(s=>s.includes('C')?'C':'-').join('').includes('CCC'))notes++;
      if(moves.some((s,i)=>s.startsWith('T')&&moves[i-1]?.endsWith('T')))seams++;
      if(moves.some((s,i)=>s===moves[i-1]))copies++;
    }
    assert(notes<16&&seams<64&&copies<48,name+' repeated notes, prose breaks, repeated shapes: '+[notes,seams,copies]);
    assert(first.size>=3&&plans.size>=200,name+' still varies: '+plans.size);
  }
  // Same surface, different jobs. A playable postcard and an album have
  // no practice sessions. An unknown subject should not invent a gallery.
  const routes=[
    ['Play a melody. Add a note and save a postcard with sound.', 'audio', 'Replay'],
    ['New album and a recording. Learn more.', 'audio', 'Replay'],
    ['Choose the next track on a small community radio station', 'audio', 'Replay'],
    ['A lesson on writing music with audio examples', 'learning', 'Practice'],
    ['Unterricht mit Musik', 'learning', 'Practice'],
    ['Show the construction of a handmade box', 'process-led', 'Material'],
    ['A birthday card for a friend', 'friction', 'Clue'],
    ['Independent theatre company', 'friction', 'Clue'],
    ['Online exhibition. Inspect the details of eight prints', 'scale', 'Observation']
  ];
  for (const [brief,task,label] of routes){
    for(const seed of [0,42,128]){
      const args={media:'work',seed};
      assert.equal(style('site',brief,args).task,task,brief);
      const {picks}=style('site',brief,{...args,from:'track,peek',count:2});
      for (const pick of picks) {
        assert.equal(pick.task,task,brief);
        const {steps}=plan('site',pick.id,{task:pick.task,seed:pick.seed});
        assert(steps.some(s=>s.label===label),brief);
        if(['audio','friction','process-led'].includes(task))
          assert.doesNotMatch(JSON.stringify(steps),/learner|session|commission|pricing|exhibition/i);
      }
    }
  }
  const carries=new Set();
  for(let seed=0;seed<32;seed++){
    const book=plan('site','sentence',{seed});
    assert.equal(book.carry,!(book.ink||book.steps[book.target].linked));
    carries.add(book.carry);
    const forced=plan('site','sentence',{seed,carry:true});
    assert(forced.carry&&!forced.steps.some(s=>s.linked));
  }
  assert.equal(carries.size,2,'Exercise both automatic carries and occupied chapter stops');
  const allTasks=new Set();
  for(const [kind,tasks] of Object.entries(directions))
    for(const {id} of tasks)allTasks.add(kind+'-'+id);
  allTasks.add('place-scale');
  let cases=0;
  for(const row of styles) for(const kind of row.kinds){
    const sample=plan(kind,row.id);
    assert.equal(sample.move,row.motion);
    assert(Object.hasOwn(poses,sample.move));
    const ids=directions[kind].map(r=>r.id);
    if(kind==='place')ids.push('scale');
    for(const task of ids) {
      if(row.tasks&&!row.tasks.includes(task)){
        assert.throws(()=>plan(kind,row.id,{task}),/Choose a task/);
        continue;
      }
      const book=plan(kind,row.id,{task,seed:42});
      assert.deepEqual(book,plan(kind,row.id,{task,seed:42}));
      const {steps}=book;
      if(kind==='dashboard')assert.equal(steps.length,4);
      else assert(steps.length>=8);
      assert.equal(new Set(steps.map(s=>s.proof)).size,steps.length);
      assert.equal(steps[0].part,'open');
      assert(!steps[0].pattern);
      for(const step of steps.slice(1)){
        assert(step.label&&step.proof,task);
        if(kind==='dashboard')assert(!step.pattern);
        else assert.equal(patterns[step.pattern]?.[0],step.part,task);
      }
      assert(steps[book.target]);
      const body=pageFiles(book,patterns);
      if(kind==='dashboard')assert.equal(body.css,'\n');
      else {
        assert.equal(body.html.match(/class="piece-\d+"/g).length,steps.length-1);
        assert.match(body.css,/:where\([^{]*img[^{]*\) \{[^}]*max-inline-size: 100%;[^}]*block-size: auto;/);
      }
      allTasks.delete(kind+'-'+task);
      cases++;
    }
  }
  assert.deepEqual([...allTasks],[]);
  // Keep the intended changes of scale visible even to someone who reads
  // only sequence.txt. Pair related choices across a gutter, not empty tracks.
  const instructions=pageFiles(mapBook(false),patterns).text;
  const cues=new Set();
  for(const [id,[,cue,wide,phone]] of Object.entries(patterns)){
    assert(instructions.includes(cue),id);
    assert(!cues.has(cue),id);
    cues.add(cue);
    if(id==='interval'||id==='close'){
      assert(!/[A-Z]\.+[A-Z]/.test(wide),id);
      assert(wide.startsWith('.')&&wide.endsWith('.'),id);
    }
    const tokens=s=>new Set(s.replace(/[./]/g,''));
    assert.deepEqual(tokens(wide),tokens(phone),id);
    for(const grid of [wide,phone]){
      const rows=grid.split('/');
      assert(rows.every(r=>r.length===rows[0].length));
      for(const t of tokens(grid)){
        const rect=rows.flatMap((r,y)=>[...r].flatMap((c,x)=>c===t?[[x,y]]:[]));
        const span=i=>Math.max(...rect.map(p=>p[i]))-Math.min(...rect.map(p=>p[i]))+1;
        assert.equal(rect.length,span(0)*span(1),id+' / '+t);
      }
    }
  }
  assert.deepEqual(new Set(Object.keys(poses)),new Set(Object.keys(moves)));
  for(const move of Object.keys(poses)){
    for(const x of [0,50,100])for(const y of [0,50,100]){
      const frames=new Set();
      for(const t of [0,.25,.5,.75,1]){
        const data=JSON.stringify(poses[move](t,x,y));
        assert.doesNotMatch(data,/NaN|Infinity|undefined/);
        frames.add(data);
      }
      assert.equal(frames.size,5,move);
      for(const kind of ['site','dashboard'])for(const gsap of [true,false]){
        const sample=motionFiles({move,focus:[x,y],kind,gsap},drivers);
        new Script(sample.js);
        assert(!sample.js.includes('https:'));
        assert.equal(sample.js.includes('registerPlugin'),kind==='site'&&gsap);
        assert.equal(sample.css.includes('sticky'),kind==='site');
        assert.equal(sample.html.includes('data-state='),kind==='dashboard');
        assert.equal(sample.js.includes('function ride('),kind==='site'&&move==='draw');
      }
    }
  }
  for(const key of ['day','night','beam','base']){
    const image=coast(key);
    assert(Buffer.byteLength(image)<60000);
    assert.match(image,/<svg .*role="img".*aria-label=/);
    assert.doesNotMatch(image,/<(?:script|image|foreignObject)\b|NaN|undefined|Infinity/);
    const ids=Array.from(image.matchAll(/\sid="(.*?)"/g),m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const [,id] of image.matchAll(/url\(#(.*?)\)/g))assert(ids.includes(id),key+' '+id);
  }
  console.log('ok - '+cases+' task and style pairs, complete phone grids, art, static poses and exported scripts');
}

function checkHTML(html){
  assert.doesNotMatch(html,/<script[^>]+src=/);
  assert.equal(html.split('</script>').length,3);
  const script=inlineProgram(html);
  new Script(script);
  assert(html.includes('sha256-'+createHash('sha256').update(script).digest('base64')));
  assert(!html.includes(unsafe));
  return JSON.parse(html.match(/id="project">([\s\S]+?)<\/script>/)[1]);
}

async function cliChecks(){
  const basics=['portfolio','horizon','--task','built','--seed','50','--json'];
  for(const args of [
    [],['site','missing'],['dashboard','horizon'],['portfolio','../horizon'],
    ['site','horizon','--task','unknown'],[...basics,'--focus','0,104'],
    [...basics,'--focus','1,0x1'],[...basics,'--move','constructor'],
    ['product','horizon','--seed','4294967296'],['site','horizon','--seed','-8']
  ])await files(args,2);
  const linked=join(root,'.taste-skill');
  const elsewhere=join(root,'elsewhere');fs.mkdirSync(elsewhere);
  fs.symlinkSync(elsewhere,linked,process.platform==='win32'?'junction':'dir');
  await files(basics,2);
  assert.deepEqual(fs.readdirSync(elsewhere),[]);
  fs.unlinkSync(linked);
  const input=join(root,'notes.txt');
  for(const text of ['','Missing bar','long|'+'a'.repeat(451),'a|b\n'.repeat(19),Buffer.from([0xff,0x79])]){
    fs.writeFileSync(input,text);
    await files([...basics,'--notes',input],2);
  }
  assert(!fs.existsSync(linked));
  fs.writeFileSync(input,'\uFEFFCity | One photo\r\n'+unsafe+' | '+unsafe+'\nMuseum | Find admission');
  const settings=[...basics,'--notes',input,'--move','reveal','--focus','60,30','--gsap'];
  const first=JSON.parse(await files(settings));
  assert.equal(first.steps,3);
  const html=read(first.folder,'index.html');
  const book=checkHTML(html);
  assert.equal(book.steps[1].label,unsafe);
  assert.equal(book.steps[0].label,'City');
  assert.deepEqual(book.focus,[60,30]);
  assert(read(first.folder,'sequence.txt').includes(unsafe));
  for(const name of ['body.html','body.css','transition.html','transition.css','transition.js'])
    assert(!read(first.folder,name).includes(unsafe));
  fs.writeFileSync(join(root,first.folder,'sequence.txt'),'my edits');
  const next=JSON.parse(await files(settings));
  assert.notEqual(first.folder,next.folder);
  assert.equal(read(first.folder,'sequence.txt'),'my edits');
  assert.equal(read(next.folder,'index.html'),html);
  const sample=JSON.parse(await files(basics));
  const desk=JSON.parse(await files(['dashboard','proof','--task','preferences','--json']));
  assert.equal(desk.steps,4);
  assert(!fs.existsSync(join(root,desk.folder,'body.html')));
  const combo=JSON.parse(await files(['place','Online exhibition','--media','work','--from','horizon',
    '--seed','7','--story','--start','--json'],0,'style')).picks[0];
  assert(combo.start&&combo.story);
  assert.equal(combo.story.task,combo.task);
  assert.equal(combo.story.seed,combo.seed);
  assert(combo.story.ending&&combo.story.cue.startsWith('Plan the footer with the opening.'));
  assert(read(combo.story.folder,'sequence.txt').includes('Use .ts-end from body.html and body.css'));
  assert([desk,first].every(v=>!v.ending&&!v.cue.includes('footer')));
  await files(['site','market','--story'],1,'style');
  await files(['site','market','--gsap'],1,'style');
  const blob=bundle({'notes.txt':unsafe,'page.html':html});
  assert.equal(unpack(Buffer.from(await blob.arrayBuffer()))['notes.txt'],unsafe);
  assert.throws(()=>bundle({'../notes.txt':unsafe}));
  assert.throws(()=>motionFiles({...book,move:unsafe},drivers));
  assert.throws(()=>motionFiles({...book,points:[[3,unsafe]]},drivers));
  assert.throws(()=>motionFiles({...book,ratio:unsafe},drivers));
  console.log('ok - CLI, notes, inert markup, private writes, byte-stable editor and local ZIP checks');
  return [read(sample.folder,'index.html'),read(desk.folder,'index.html'),html];
}

async function interact(){
  const get=id=>document.getElementById(id);
  const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const change=(e,value,which='change')=>{
    if(typeof e==='string')e=get(e);
    e.value=value;
    e.dispatchEvent(new Event(which,{bubbles:true}));
  };
  const button=text=>[...document.querySelectorAll('.edit button')].find(e=>e.getAttribute('aria-label')===text);
  const edit=(name,proof)=>{
    change(document.querySelector('.edit input'),name,'input');
    change(document.querySelector('.edit textarea'),proof,'input');
  };
  const names=()=>[...document.querySelectorAll('li strong')].map(e=>e.textContent);
  const states=[];
  for(const opt of get('move').options){
    change('move',opt.value);
    const top=get('upper'),line=get('line');
    const capture=()=>{
      const style=getComputedStyle(top);
      return [style.transform,style.clipPath,getComputedStyle(line).strokeDashoffset,
        getComputedStyle(get('base')).transform].join('/');
    };
    change('progress',0,'input');
    const start=capture();
    change('progress',50,'input');
    const mid=capture();
    change('progress',100,'input');
    const end=capture();
    states.push([opt.value,new Set([start,mid,end]).size,
      getComputedStyle(get('trail')).display!=='none',
      getComputedStyle(top).display!=='none']);
  }
  change('move','reframe');
  // A busy renderer may finish the entire 1.8 s run before two paints.
  // Check startup immediately. Require a real endpoint before replaying.
  change('progress',0,'input');
  const start=performance.now();
  const play=get('play');
  const active=()=>play.classList.contains('playing')&&play.getAttribute('aria-label')==='Pause transition';
  play.click();
  const started=active();
  await tick();
  if(!active()&&performance.now()-start>=1800&&get('progress').value==='100')play.click();
  const playing=started&&active();
  play.click();
  const frozen=get('progress').value;
  await tick();
  const paused=!play.classList.contains('playing')&&play.getAttribute('aria-label')==='Play transition'&&get('progress').value===frozen;
  const before=names();
  get('phone').click();
  const mirrored=button('Mirror the wide layout').disabled;
  get('wide').click();
  get('insert').click();
  edit('Field & 水','Visible</script><img src=x>');
  button('Move earlier').click();
  button('Use the transition here').click();
  button('Remove this step').click();
  const removed=names();
  get('undo').click();
  const after=names();
  change(document.querySelector('.edit select'),'proof');
  button('Mirror the wide layout').click();
  change('move','draw');
  get('less').click();
  change('x',10);change('y',20);get('point').click();
  change('x',25);change('y',88);get('point').click();
  change('x',36);change('y',46);get('point').click();
  get('less').click();
  const trace=get('line').getAttribute('d');
  get('gsap').click();
  const surface=document.createElement('canvas');
  surface.width=200;surface.height=100;
  const images=new DataTransfer();
  for(const color of ['red','blue']){
    const ctx=surface.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,200,100);
    const blob=await new Promise(r=>surface.toBlob(r));
    images.items.add(new File([blob],color+'.png',{type:'image/png'}));
  }
  get('art').files=images.files;
  await get('art').onchange();
  const own=get('base').src.startsWith('blob:')&&get('upper').src.startsWith('blob:')&&
    get('base').src!==get('upper').src&&get('scene').style.aspectRatio==='2 / 1';
  const blobs=[],files=[];
  const old=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){files.push(this.download)};
  URL.createObjectURL=blob=>{blobs.push(blob);return 'blob:null/test'};
  try{
    get('download').click();
    const zip=blobs[0];
    const reader=new FileReader();
    const url=new Promise(resolve=>{reader.onload=()=>resolve(reader.result)});
    if(zip)reader.readAsDataURL(zip);
    const bytes=zip?(await url).split(',')[1]:'';
    get('revert').click();
    return {states,playing,paused,before,after,removed,mirrored,trace,own,bytes,files,
      restored:get('base').src.startsWith('data:image/svg+xml;')};
  }finally{URL.createObjectURL=old;HTMLAnchorElement.prototype.click=click}
}

async function makeTab(browser,html){
  const tab=await openTab(browser);
  await tab.call('Runtime.enable');
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  tab.resize=(width,height=890)=>tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
  await tab.resize(1320);
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  return tab;
}

async function fit(tab,openAll){
  for(const width of [1440,1024,941,940,768,761,760,390,320]){
    await tab.resize(width);
    const errors=await tab.evaluate(open=>{
      const bad=[];
      function measure(){
        if(document.documentElement.scrollWidth>innerWidth)bad.push('page');
        for(const photo of document.querySelectorAll('.ts-flow img')) {
          const {clientWidth:w,clientHeight:h}=photo;
          if(!w||!h||Math.abs(h-w*1190/1800)>1)bad.push([photo.closest('[class^=piece-]').className,w,h]);
        }
        const range=document.createRange();
        for(const e of document.querySelectorAll('.ts-flow .heading,.ts-flow .context')){
          if(!e.firstChild||e.dataset.copy!=='plain')continue;
          range.selectNodeContents(e);
          const lines=new Set([...range.getClientRects()].map(r=>Math.round(r.top)));
          if(e.classList.contains('heading')&&lines.size>1)bad.push([e.parentElement.className,'broken word']);
          if(e.getBoundingClientRect().width<9.5*parseFloat(getComputedStyle(e).fontSize)&&lines.size>5)
            bad.push([e.parentElement.className,'thin caption']);
        }
        for(const e of document.querySelectorAll('button,textarea,select,.summary,li,aside,.scene,.ts-flow > *')){
          const rect=e.getBoundingClientRect();
          if(rect.width>0&&(rect.left<-.5||rect.right>innerWidth+.5))bad.push(e.id||e.className||e.tagName);
          if(e.closest('.ts-flow')){
            const style=getComputedStyle(e);
            // Only page pieces own named areas. A nested bento item uses
            // line numbers and subgrid. Still check its bounds and children.
            if(e.matches('.ts-flow > *')&&style.gridTemplateAreas==='none')bad.push(e.className+' / no grid');
            if(e.scrollWidth>rect.width+1)bad.push((e.className||e.tagName)+' / overflow');
            if(e.matches('.ts-bento > ul > li')){
              const list=e.parentElement.getBoundingClientRect();
              if(rect.left<list.left-1||rect.right>list.right+1||rect.height<1)bad.push('bento placement');
            }
            for(const child of e.children)if(child.getBoundingClientRect().width<1)bad.push(e.className+' / '+child.className);
          }
        }
      }
      measure();
      if(open){
        for(const id of ['step-0','step-1','step-2']){
          document.getElementById(id).click();measure();
        }
      }
      return bad;
    },openAll);
    assert.deepEqual(errors,[],'width '+width+' '+errors.join(', '));
  }
}

async function boardChecks(browser,[html,dashboard,unsafePage]){
  const tab=await makeTab(browser,html);
  const out=await tab.evaluate(interact);
  const {bytes,...status}=out;
  const message=JSON.stringify(status);
  for(const [id,n,draw,two] of out.states){
    assert.equal(n,3,id+' poses');
    assert.equal(draw,id==='draw',id+' line');
    assert.equal(two,!['reframe','draw'].includes(id),id+' upper');
  }
  assert(out.playing&&out.paused&&out.own&&out.restored&&out.mirrored,message);
  assert.deepEqual(out.removed,out.before);
  assert(out.after.includes('Field & 水'));
  assert.equal(out.trace,'M120 160 L300 704');
  assert.deepEqual(out.files,['horizon-story.zip']);
  const zipped=unpack(Buffer.from(bytes,'base64'));
  const book=checkHTML(zipped['index.html']);
  const focus=book.steps[book.target];
  assert.equal(focus.label,'Field & 水');
  assert.equal(focus.pattern,'proof');
  assert.equal(focus.mirror,true);
  assert.equal(book.ratio,2);
  assert(zipped['sequence.txt'].includes(focus.label));
  assert(zipped['transition.html'].includes('d="'+out.trace+'"'));
  assert(zipped['transition.css'].includes('--shift-ratio: 2;'));
  assert(zipped['transition.js'].includes('gsap.registerPlugin'));
  assert(!zipped['body.html'].includes('Field &'));
  assert(!zipped['index.html'].includes('blob:null/'));
  await fit(tab,true);await tab.close();
  const restored=await makeTab(browser,zipped['index.html']);
  assert.deepEqual(await restored.evaluate(()=>[...document.querySelectorAll('li strong')].map(e=>e.textContent)),out.after);
  assert(await restored.evaluate(()=>!document.querySelector('img[src=x]')&&document.querySelector('#gsap').checked));
  await restored.close();
  const desk=await makeTab(browser,dashboard);
  assert.deepEqual(await desk.evaluate(()=>[document.querySelectorAll('li').length,!!document.querySelector('.edit select')]),[4,false]);
  await fit(desk,true);await desk.close();
  const input=await makeTab(browser,unsafePage);
  assert.deepEqual(await input.evaluate(()=>[document.querySelectorAll('li strong')[1].textContent,!!document.querySelector('img[src=x]')]),[unsafe,false]);
  await input.close();
  for(const mirror of [false,true]){
    const body=pageFiles(mapBook(mirror),patterns);
    const section=await makeTab(browser,'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+
      body.css+'</style>'+body.html.replaceAll(/<!-- [^>]+ -->/g,'Reference material'));
    assert.equal(await section.evaluate(()=>document.querySelectorAll('.ts-flow .ts-bento > ul > li').length),4);
    await fit(section,false);
    await section.evaluate(async()=>{
      Object.assign(document.body.style,{fontFamily:'Arial, sans-serif',margin:'0'});
      for(const e of document.querySelectorAll('.ts-flow .heading,.ts-flow .context')){
        e.dataset.copy='plain';
        e.textContent=e.classList.contains('heading')?'Specifications':
          'Each cabin has a table for two by the window. Breakfast is in the main house from seven.';
      }
      const photo=new Image(1800,1190);
      photo.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1190"/>');
      await photo.decode();
      for(const slot of document.querySelectorAll('.ts-flow :is(.work,.other)')){
        const print=document.createElement('picture');
        print.append(photo.cloneNode());
        slot.replaceChildren(print);
      }
      await Promise.all([...document.images].map(img=>img.decode()));
    });
    await fit(section,false);
    // A project may use its detail slot for a short label. Keep the note
    // with that label even when the much taller picture sets the row height.
    const piece=name=>'.piece-'+(Object.keys(patterns).indexOf(name)+2);
    for(const width of [1440,1024,768]){
      await section.resize(width);
      assert.equal(await section.evaluate(([wide,split])=>{
        const view=document.querySelector(wide+' .work').getBoundingClientRect();
        if(Math.abs(view.left+view.right-document.documentElement.clientWidth)>2)return 'off-centre plan';
        const pair=document.querySelector(split),label=pair.querySelector('.other');
        const original=label.firstElementChild;
        label.textContent='The station concourse';
        label.style.alignSelf='start';
        const t=label.getBoundingClientRect(),c=pair.querySelector('.context').getBoundingClientRect();
        const work=pair.querySelector('.work').getBoundingClientRect();
        label.replaceChildren(original);
        label.style.alignSelf='';
        if(Math.abs(c.left-t.left)>1||Math.abs(c.top-t.bottom-parseFloat(getComputedStyle(pair).rowGap))>1)return 'stranded label';
        if(Math.min(work.right,t.right)>Math.max(work.left,t.left))return 'label overlaps picture';
        return 'ok';
      },[piece('offset'),piece('step')]),'ok','project and note at '+width);
    }
    const diptych='.piece-'+(Object.keys(patterns).indexOf('rise')+2);
    for(const width of [1440,390]){
      await section.resize(width);
      assert(await section.evaluate(css=>{
        const pair=document.querySelector(css);
        const pictures=[...pair.querySelectorAll('img')].map(e=>e.getBoundingClientRect());
        const wide=innerWidth>760;
        pictures.sort((a,b)=>wide?a.x-b.x:a.y-b.y);
        const [one,two]=pictures;
        const joined=wide?one.right===two.left:one.bottom===two.top;
        const shot=pair.querySelector('.work > picture');
        const text=document.createTextNode('A related passage');
        shot.replaceWith(text);
        const gap=getComputedStyle(pair).columnGap;
        text.replaceWith(shot);
        return joined&&one.left===0&&two.right===document.documentElement.clientWidth&&parseFloat(gap)>0;
      },diptych),'two photographs touch edge to edge, prose keeps gutters at '+width);
    }
    assert(await section.evaluate(()=>{
      const photo=document.querySelector('.ts-flow img');
      const part=photo.closest('.ts-flow > *');
      for(const node of [photo,part]){
        node.hidden=true;
        if(node.offsetHeight)return false;
        node.hidden=false;
        if(!node.offsetHeight)return false;
      }
      return true;
    }),'a hidden choice must stay hidden until selected');
    await section.evaluate(()=>{
      for(const rows of document.querySelectorAll('.ts-flow .records')){
        rows.innerHTML='<table><thead><tr><th>Ticket</th><th>Day</th><th>Weekend</th></tr></thead>'+
          '<tbody><tr><th scope="row">Adult</th><td>12 €</td><td>20 €</td></tr>'+
          '<tr><th scope="row">Under 18</th><td>7 €</td><td>10 €</td></tr></tbody></table>';
      }
      for(const action of document.querySelectorAll('.ts-flow .action'))action.innerHTML='<a href="#book">Book this tour</a>';
    });
    for(const width of [1440,768,390,320]){
      await section.resize(width);
      assert.equal(await section.evaluate(()=>{
        const area=el=>el.getBoundingClientRect();
        if(document.documentElement.scrollWidth>innerWidth)return 'flow overflow';
        for(const table of document.querySelectorAll('.ts-flow .records > table')){
          const box=table.parentElement,head=box.parentElement.querySelector('.heading');
          if(box.scrollWidth>box.clientWidth+1)return 'short table scrolls';
          if(area(table).width<area(box).width-1)return 'table stops short of its column';
          if(head&&Math.abs(area(head).left-area(table.rows[1].cells[0]).left)>1)return 'detached title';
          for(const row of table.rows){
            if(area(row).height<38||getComputedStyle(row.cells[0]).borderBottomWidth!=='0px')return 'crowded rows';
            if(area(row.cells[1]).left!==area(table.rows[0].cells[1]).left)return 'units';
          }
        }
        for(const link of document.querySelectorAll('.ts-flow .action a'))if(area(link).height<44)return 'short action';
        return 'ok';
      }),'ok','prices and booking links at '+width);
    }
    await section.resize(320);
    assert(await section.evaluate(()=>{
      const box=document.querySelector('.ts-flow .records');
      box.querySelector('table').style.width='65rem';
      box.scrollLeft=box.scrollWidth;
      return box.scrollLeft>100&&document.documentElement.scrollWidth===innerWidth&&
        box.querySelector('td:last-child').getBoundingClientRect().right<=box.getBoundingClientRect().right+1;
    }),'an unusually wide comparison stays reachable inside its own space');
    await section.close();
  }
  console.log('ok - all motion previews, ordered steps, edits, photos, trace points, ZIP round trip and nine widths');
}

function sample(){
  return [...document.querySelectorAll('[data-taste-shift]')].map(root=>{
    const scene=root.firstElementChild;
    const rect=scene.getBoundingClientRect();
    const st=getComputedStyle(scene);
    const layers=[...scene.children].map(element=>{
      const s=getComputedStyle(element);
      return element.tagName==='svg'?getComputedStyle(element.firstElementChild).strokeDashoffset:[s.transform,s.clipPath].join('/');
    });
    return {running:root.hasAttribute('data-running'),mounted:root.hasAttribute('data-mounted'),
      layers:layers.join('|'),top:rect.top,pin:parseFloat(st.top)||0,width:rect.width,height:rect.height,
      title:root.dataset.tasteShift};
  });
}
async function settle(ms=0){
  if(ms)await new Promise(r=>setTimeout(r,ms));
  for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r));
}
async function movement(browser,kind,gsap,pluginRoot){
  const desk=kind==='dashboard';
  const demos=Object.keys(moves).map(move=>motionFiles({
    kind,move,gsap,points:[[15,15],[40,85]],focus:[63,22]
  },drivers));
  if(!desk){
    const draw=demos.find(o=>o.html.includes('data-taste-shift="draw"'));
    draw.html=draw.html.replace(/ d="M[^"]+"/,' d="M60 680 C400 140 520 580 1120 100" transform="rotate(5 600 400)"')
      .replace('</svg>','<g data-ride="0" transform="translate(1120 100)"><path d="M0 0h24"/></g>'+
        '<g data-ride="70"/><g data-ride="invalid"/></svg>');
  }
  const html='<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+
    'body{margin:0;padding:100vh 0;width:74vw} .ts-base{background:blue}.ts-top{background:red}'+
    demos.map(r=>r.css).join('\n')+'</style>'+demos.map(r=>r.html).join('\n');
  const tab=await makeTab(browser,html);
  const reduce=async value=>{
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:value?'reduce':'no-preference'}]});
    await tab.evaluate(settle,40);
  };
  if(pluginRoot){
    for(const file of ['gsap.min.js','ScrollTrigger.min.js']){
      const code=fs.readFileSync(join(pluginRoot,file),'utf8');
      const result=await tab.call('Runtime.evaluate',{expression:code});
      assert(!result.exceptionDetails,file);
    }
    assert(await tab.evaluate(()=>!!window.gsap?.timeline&&!!window.ScrollTrigger?.create));
  }
  await tab.resize(1280,920);
  const still=await tab.evaluate(sample);
  await tab.resize(390,844);
  const phoneStill=await tab.evaluate(sample);
  await tab.resize(1280,920);
  for(const view of still){
    assert(!view.running&&!view.mounted);
    assert(Math.abs(view.width/view.height-1.5)<.01,JSON.stringify(view));
  }
  // A 4x macro crop on a moving sheet must leave with the sheet.
  // Inspect the painted hit area while the static fallback is on screen.
  if(!desk) {
    for(const width of [1280,390]) {
      await tab.resize(width,width===390?844:920);
      const leaks=await tab.evaluate(()=>{
        const leaks=[];
        for(const move of ['slide','hinge','stack','dock']){
          const root=document.querySelector('[data-taste-shift="'+move+'"]');
          const scene=root.querySelector('.ts-scene');
          const cover=root.querySelector('.ts-top');
          const macro=document.createElement('div');
          macro.style.cssText='position:absolute;inset:-170%;background:lime';
          cover.append(macro);
          scene.scrollIntoView({block:'center',behavior:'instant'});
          const {left,top,width,height}=scene.getBoundingClientRect();
          const hit=document.elementFromPoint(left+width*(move==='dock' ? .08 : .5),top+height*.5);
          if(!hit?.closest('.ts-base')) leaks.push(move);
          macro.remove();
        }
        scrollTo(0,0);
        return leaks;
      });
      assert.deepEqual(leaks,[],width+'px, crop leaked past the edge of a moving sheet');
    }
    await tab.resize(1280,920);
  }
  const install=async()=>{
    for(const {js} of demos){
      const res=await tab.call('Runtime.evaluate',{expression:js});
      assert(!res.exceptionDetails,res.exceptionDetails?.exception?.description);
    }
    await tab.evaluate(settle,80);
  };
  const n=()=>tab.evaluate(()=>window.ScrollTrigger?.getAll().length||0);
  await install();
  let first=await tab.evaluate(sample);
  assert(first.every(x=>x.running&&x.mounted));
  if(pluginRoot&&!desk)assert.equal(await n(),demos.length);
  const toggle=async (state,ms)=>{
    await tab.evaluate(s=>document.querySelectorAll('[data-taste-shift]').forEach(root=>{root.dataset.state=s}),state);
    await tab.evaluate(settle,ms);
  };
  const checkFrame=async (i,t)=>{
    await tab.evaluate(({i,t})=>{
      const root=document.querySelectorAll('[data-taste-shift]')[i];
      const scene=root.firstElementChild;
      const top=parseFloat(getComputedStyle(scene).top);
      scrollTo(0,scrollY+root.getBoundingClientRect().top-top+(root.offsetHeight-scene.offsetHeight)*t);
    },{i,t});
    await tab.evaluate(settle);
    const view=(await tab.evaluate(sample))[i];
    assert(Math.abs(view.top-view.pin)<3,JSON.stringify(view));
    assert(Math.abs(view.width/view.height-1.5)<.01,JSON.stringify(view));
    return view.layers;
  };
  if(desk){
    await toggle('after',590);
    const after=await tab.evaluate(sample);
    await toggle('before',115);await toggle('after',30);await toggle('before',600);
    const back=await tab.evaluate(sample);
    for(const [i,row] of after.entries()){
      assert.notEqual(row.layers,first[i].layers,row.title);
      assert.equal(back[i].layers,first[i].layers,row.title);
      assert.equal(first[i].layers,still[i].layers,'static before '+row.title);
    }
    await reduce(true);await toggle('after',0);
    assert.deepEqual((await tab.evaluate(sample)).map(s=>s.layers),after.map(s=>s.layers));
    await toggle('before',0);
    assert.deepEqual((await tab.evaluate(sample)).map(s=>s.layers),first.map(s=>s.layers));
    await reduce(false);
  }else{
    // The exported example should pass through the page, including on a
    // tall phone. It follows native scroll without creating empty space.
    for(const [w,h] of [[1280,920],[390,844]]){
      await tab.resize(w,h);
      await tab.evaluate(settle,350);
      const gaps=await tab.evaluate(()=>[...document.querySelectorAll('[data-taste-shift]')].map(root=>
        root.offsetHeight-root.firstElementChild.offsetHeight));
      assert(gaps.every(n=>Math.abs(n)<2),'an ordinary picture has no extra runway');
      const pass=async(i,t)=>{
        await tab.evaluate(({i,t})=>{
          const el=document.querySelectorAll('.ts-scene')[i];
          const r=el.getBoundingClientRect();
          scrollTo(0,scrollY+r.top-(innerHeight-r.height)/2+t*innerHeight);
        },{i,t});
        await tab.evaluate(settle);
        return (await tab.evaluate(sample))[i];
      };
      for(const i of [0,3,6]){
        const early=await pass(i,-.14),middle=await pass(i,0),later=await pass(i,.14),back=await pass(i,0);
        assert(middle.top<early.top&&later.top<middle.top);
        assert.equal(new Set([early.layers,middle.layers,later.layers]).size,3,middle.title);
        assert.equal(back.layers,middle.layers);
        if(middle.title==='draw'){
          const errors=await tab.evaluate(()=>{
            const svg=document.querySelector('svg.ts-trail');
            const route=svg.firstElementChild;
            const lead=(1-parseFloat(getComputedStyle(route).strokeDashoffset))*route.getTotalLength();
            return [...svg.querySelectorAll('[data-ride]')].map(el=>{
              const gap=Number(el.dataset.ride);
              if(!Number.isFinite(gap))return el.hasAttribute('transform');
              const expect=route.getPointAtLength(lead-gap).matrixTransform(route.getScreenCTM());
              const m=el.getScreenCTM();
              return Math.hypot(m.e-expect.x,m.f-expect.y);
            });
          });
          assert(errors[0]<.5&&errors[1]<.5&&errors[2]===false,'moving parts track their path '+errors);
          assert.equal(await tab.evaluate(()=>getComputedStyle(document.querySelector('[data-ride] path')).strokeDasharray),'none');
        }
      }
    }
    // The opt-in holds retain the original timing, cleanup and GSAP scope.
    await tab.evaluate(()=>{
      for(const root of document.querySelectorAll('[data-taste-shift]')){
        root.dispatchEvent(new Event('taste:detach'));
        root.setAttribute('data-hold','');
      }
      scrollTo(0,0);
    });
    await tab.resize(1280,920);
    await install();
    first=await tab.evaluate(sample);
    assert(first.every(x=>x.running&&x.mounted));
    for(const [i,item] of first.entries()){
      const middle=await checkFrame(i,.5);
      const end=await checkFrame(i,.98);
      const reverse=await checkFrame(i,.5);
      assert.equal(middle,reverse,item.title);
      assert.equal(new Set([item.layers,middle,end]).size,3,item.title);
    }
    await tab.resize(390,844);
    await tab.evaluate(settle,350);
    // A wide, shallow picture on a tall phone should not add half a
    // screen of empty paper. The halves still meet when scrolling back.
    const extra=await tab.evaluate(()=>[...document.querySelectorAll('[data-taste-shift]')].map(root=>{
      const art=root.firstElementChild.offsetHeight;
      return [art,root.offsetHeight-art];
    }));
    for (const [image,run] of extra) {
      assert(Math.abs(run-image)<=2,'phone scroll distance '+run+'px with '+image+'px of art');
    }
    const phone=await checkFrame(0,.5);
    assert.notEqual(phone,await checkFrame(0,.97));
    assert.equal(phone,await checkFrame(0,.5));
    assert.notEqual(first[0].layers,phone);
    await reduce(true);
    const simple=await tab.evaluate(sample);
    assert(simple.every(x=>!x.running&&x.mounted));
    assert.deepEqual(simple.map(s=>s.layers),phoneStill.map(s=>s.layers));
    assert.deepEqual(await tab.evaluate(()=>[...document.querySelectorAll('.ts-trail > g')].map(g=>g.getAttribute('transform'))),
      ['translate(1120 100)',null,null],'restore the authored picture and remove measurement nodes');
    assert.equal(await n(),0);
    await reduce(false);
    assert((await tab.evaluate(sample)).every(x=>x.running));
    await tab.resize(660,320);await tab.evaluate(settle,120);
    assert((await tab.evaluate(sample)).every(x=>!x.running));
    await tab.resize(1440,940);await tab.evaluate(settle,120);
  }
  await install();
  assert.equal(await n(),pluginRoot&&!desk?demos.length:0);
  await tab.evaluate(()=>document.querySelectorAll('[data-taste-shift]').forEach(root=>root.dispatchEvent(new Event('taste:detach'))));
  assert.equal(await n(),0);
  assert((await tab.evaluate(sample)).every(x=>!x.running&&!x.mounted));
  await tab.close();
  console.log('ok - '+kind+' '+(pluginRoot?'GSAP':gsap?'native fallback':'native')+' motion, reversal, preference changes, re-entry and disposal');
}
async function checkInBrowser(boards){
  const browser=startChrome({args:['--mute-audio','--disable-gpu','--disable-extensions','--disable-background-networking']});
  try{
    await browser.ready;
    const errors=[];
    browser.on(({method,params})=>{
      if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.exception?.description||params.exceptionDetails.text);
      if(method==='Network.requestWillBeSent'&&/^https?:/.test(params.request.url))errors.push('remote request');
    });
    await boardChecks(browser,boards);
    for(const kind of ['site','dashboard']){
      await movement(browser,kind,false);
      await movement(browser,kind,true);
      if(process.env.TASTE_TEST_GSAP)await movement(browser,kind,true,process.env.TASTE_TEST_GSAP);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}

try{
  catalogue();
  const boards=await cliChecks();
  if(!process.argv.includes('--no-browser'))await checkInBrowser(boards);
}finally{
  fs.rmSync(root,{recursive:true,force:true,maxRetries:3});
}

// node tests/assembly.mjs [--no-browser]
import assert from 'node:assert/strict';
import './stock.mjs';
import './photo-link.mjs';
import {inspectPeek} from './peek.mjs';
import {inspectReplies} from './reply.mjs';
import {inspectTiles} from './bento.mjs';
import {inspectPrint} from './set-print.mjs';
import {inspectEndings} from './endings.mjs';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {plan,buildStory} from '../skills/taste-skill/scripts/story.mjs';
import {assemble} from '../skills/taste-skill/scripts/lib/assembly.mjs';
import {patterns,pageFiles} from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import {surfaceFiles} from '../skills/taste-skill/scripts/lib/surface.mjs';
import {chapterFiles} from '../skills/taste-skill/scripts/lib/chapter.mjs';
import {sceneFiles} from '../skills/taste-skill/scripts/lib/scene.mjs';
import {startChrome,openTab} from '../skills/taste-skill/scripts/lib/browser.mjs';
import {unpack} from './stored-zip.mjs';

const pages=[
  ['place','threshold','small hotel stay with room reservations'],
  ['place','horizon','cinema showtimes and tickets'],
  ['place','horizon','Guesthouse with three rooms, hiking trails and breakfast. Book a stay.'],
  ['place','horizon','guided hiking trips on foot'],
  ['product','horizon','olive oil for the table'],
  ['portfolio','horizon','painting and drawing'],
  ['site','horizon','book a table at a bistro'],
  ['software','instrument','API requests for developers']
];
const samples=new Map();
const get=(type,mode,fn)=>{
  const key=type+'/'+mode;
  if(!samples.has(key))samples.set(key,fn());
  return samples.get(key);
};
const library=book=>({
  ...(book.surface&&get('surface',book.surface,()=>surfaceFiles(book.surface,book.seed))),
  ...(book.chapter&&get('chapter',book.chapter,()=>chapterFiles(book.chapter))),
  ...(book.scene&&get('scene',book.scene,()=>sceneFiles(book.scene,4,undefined,book.seed)))
});
const privateNote='</script><img src="confidential" onerror="badIdea()">';
const sizes=new Set(),variants=new Set();
let count=0;
function check(book){
  const n=book.steps.filter(p=>p.linked).length;
  sizes.add(n);
  const layout=library(book);
  for(const s of book.steps)s.proof=privateNote;
  const {html,css,text,updated}=assemble(book,patterns,layout);
  assert(!html.includes(privateNote)&&!css.includes(privateNote));
  assert.equal((html.match(/<footer /g)||[]).length,Number(book.steps.length>=8&&book.steps.at(-1).part==='finish'));
  assert(text.includes(privateNote));
  const order=[...html.matchAll(/piece-(\d+)/g)].map(m=>Number(m[1]));
  assert.deepEqual(order,book.steps.slice(1).map((_,i)=>i+2),book.task);
  assert.doesNotMatch(html,/\bsrc\s*=|undefined|<script|Insert scene-template|<!-- Content -->/i);
  assert.equal((html.match(/data-taste-chapter=/g)||[]).length,Number(!!n));
  assert.equal((html.match(/data-taste-scene=/g)||[]).length,Number(!!book.scene));
  assert.equal((html.match(/data-taste-surface=/g)||[]).length,Number(!!book.surface));
  if(n){
    assert.equal(updated['chapter-template.html'].split('<section>').length-1,n);
    assert.equal((html.match(/class="tc-art"/g)||[]).length,n);
    assert(!text.includes('Replace their grids'));
    assert(text.includes('chapter.js'));
    if(book.steps[book.target]?.linked&&!book.scene&&!book.ink&&!book.carry){
      assert(text.includes('transition.html as an alternative.'));
      assert(!text.includes('Try the '+book.move+' in'));
    }
    for(const [i,s] of book.steps.entries())if(s.linked)assert(!css.includes('.piece-'+(i+1)+' '));
  }
  for(const type of ['chapter','surface','scene']){
    if(book[type])variants.add(book[type]);
    if(book[type])assert(html.includes(type+'.css'));
    if(book[type]&&layout[type+'.js'])assert(html.includes(type+'.js'));
  }
  if(book.surface)assert(!text.includes('Use surface-template'));
  count++;
}

for(const [kind,id,summary] of pages){
  for(let seed=0;seed<168;seed++){
    const options=kind==='software'?{media:'ui'}:{scene:'auto',media:'photo',pool:4};
    check(plan(kind,id,{...options,summary,seed}));
  }
}
for(const scene of ['pairing','halftone','cut','wall','loupe','panes','expand','arch','mapfold','curtain','ripple','fold'])
  check(plan('portfolio','horizon',{seed:98,scene,surface:'pool'}));
// Respect exclusions before extracting a subject. The editor may still
// include the optional transition tool.
for(const clause of ['No motion.','without animations','Bitte ohne Bewegung.','Keine Animationen','No transitions on this page.']){
  const book=plan('portfolio','horizon',{summary:'Photographer. '+clause,media:'work',views:6,seed:27,autoScene:true,scene:'cut'});
  assert(book.still&&!book.scene&&!book.carry&&!book.chapter&&!book.surface,clause);
  const {text,html}=assemble(book,patterns,library(book));
  assert(text.includes('Skip the transition files.'));
  assert.doesNotMatch(html,/chapter\.js|scene\.css|data-taste/);
}
for(const clause of ['No motion blur','No animation portfolio is required','without motion sickness']){
  const book=plan('portfolio','horizon',{summary:'A photographer. '+clause,media:'work',views:8,seed:7});
  assert(!book.still,clause);
}

// One authored stage per change. Keep the transition as an option in the editor.
let alternatives=0;
for(let seed=0;seed<64;seed++){
  const book=plan('software','instrument',{summary:'cron jobs missed alerts',media:'ui',seed});
  if(!book.steps[book.target]?.linked)continue;
  assert(!book.carry);
  assert(pageFiles(book,patterns).text.includes('transition.html as an alternative.'));
  check(book);alternatives++;
}
assert(alternatives>0);
assert(sizes.has(2)&&sizes.has(3));
for(const key of ['transfer','track','drift','prints','reel','pairing','arch','curtain'])assert(variants.has(key),key);
for(const book of [plan('dashboard','proof',{task:'triage'}),plan('site','horizon',{chapter:'off',surface:'off'})])
  assert.deepEqual(assemble(book,patterns),pageFiles(book,patterns));

// The editor may insert another step between the two or remove one.
// On the same hotel brief the wide shot needs the room, while the
// magnifier uses the detail. Check both edits and both editor exports.
const cases=[];
for(const [scene,length] of [['expand',2],['loupe',3]]){
  const example={summary:'hotel stay',media:'photo',seed:1450440933,scene,chapter:'drift',surface:'canopy'};
  const book=plan('place','threshold',example);
  assert.deepEqual(book.steps.filter(s=>s.linked).map(s=>s.label),['View','Outside','Room'].slice(0,length));
  const linked=book.steps.findIndex(s=>s.linked);
  const layout=library(book);
  const edit=structuredClone(book);
  edit.steps.splice(linked+1,1);
  assert.equal(assemble(edit,patterns,layout).html.split('class="tc-art"').length-1,length===3?2:0);
  edit.steps.splice(linked+1,0,{label:'Extra',part:'rows',pattern:'ledger',proof:privateNote});
  const split=assemble(edit,patterns,layout);
  assert(!split.html.includes('data-taste-chapter')&&!split.text.includes('Join Outside'));
  assert.equal(split.html.split('piece-').length-1,edit.steps.length-1);
  const overlap=assemble({...book,target:linked},patterns,layout);
  assert(!overlap.html.includes('data-taste-chapter')&&overlap.html.includes('data-taste-scene'));
  console.log('ok -',count,'page plans with one place for each step,',variants.size,'effects, safe notes and changed orders with',scene);

  const cwd=process.cwd();
  const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-assembly-'));
  let files;
  try{
    process.chdir(root);
    const {folder}=buildStory('place','threshold',{...example,...(length===2&&{paint:'reverse'})});
    files=Object.fromEntries(['index.html','chapter-template.html','chapter.css','chapter.js','scene.css','scene.js',
      'surface.css','via.css','via.js','body.html','body.css','sequence.txt'].map(f=>[f,readFileSync(join(folder,f),'utf8')]));
    assert.equal(files['chapter-template.html'].split('<section>').length-1,length);
    assert.equal(files['body.html'].split('class="tc-art"').length-1,length);
    assert.equal(files['body.css'].includes('data-ts-ground'),length===2);
    cases.push({files,length});
  }finally{
    process.chdir(cwd);
    rmSync(root,{recursive:true,force:true,maxRetries:3});
  }
}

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



// A sequence counts once. Keep the guidance out of the site and out
// of custom storyboards. Recalculate after each user edit.
for(const [kind,id,task,mode] of [['software','instrument','decision','track'],['portfolio','horizon','built','drift']]){
  const layout=chapterFiles(mode);
  const hits=new Set();
  for(let seed=0;seed<48;seed++){
    const book=plan(kind,id,{task,seed,chapter:mode});
    const group=book.steps.filter(p=>p.linked);
    const count=book.steps.length-group.length+1;
    hits.add(count);
    const warning=count+' sections with this sequence.';
    const built=assemble(book,patterns,layout);
    assert(built.text.includes(warning));
    assert(!built.html.includes(warning));
    assert(!built.css.includes(warning));
    assert(!assemble({...book,custom:true},patterns,layout).text.includes(warning));
    assert(pageFiles(book,patterns).text.includes(warning));
    while(book.steps.length-group.length+1<8)book.steps.splice(-1,0,
      {part:'rows',label:'Terms',proof:'Show terms',pattern:'ledger'});
    assert(!assemble(book,patterns,layout).text.includes('sections with this sequence.'));
  }
  assert(hits.has(7));
}
// A full public page has a separate footer. It never counts towards the
// eight sections, leaks private input or inserts itself in custom notes.
const ends=new Map();
for(const seed of [0,1,2]){
  const book=plan('place','threshold',{seed,summary:'hotel stay',media:'photo',scene:'off'});
  const full=pageFiles(book,patterns);
  assert.equal((full.html.match(/<footer /g)||[]).length,1);
  assert(full.html.trimEnd().endsWith('</footer>'));
  const tail=full.html.slice(full.html.indexOf('<footer'));
  assert.doesNotMatch(tail,/href=|<h[12]|<a[ >]/);
  ends.set(tail,full.css);
  for(const sample of [{...book,custom:true},{...book,steps:book.steps.slice(1)},plan('dashboard','proof',{seed,task:'triage'})]){
    const files=pageFiles(sample,patterns);
    assert(!files.html.includes('<footer')&&!files.css.includes('.ts-end'));
  }
}
assert.equal(ends.size,3);
for(const [part,,shape] of Object.values(patterns)){
  if(part==='rows'||part==='aside'){
    for(const row of shape.split('/'))assert(!(/T/.test(row)&&/[CL]/.test(row)),shape);
  }
  if(part==='rows'&&shape.includes('T')){
    const [head,list]=shape.split('/');
    assert.equal(head.indexOf('T'),list.indexOf('L'),shape);
  }
}

async function footers(b){
  for(const [tail,css] of ends){
    const tab=await display(b,'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">'+
      '<style>body{margin:0;font:1rem/1.5 system-ui}'+css+'</style>'+tail.repeat(4),1440);
    const sizes=await tab.evaluate(()=>{
      const all=[...document.querySelectorAll('.ts-end')];
      const titles=['Haus August','Zimmer und Verfügbarkeit','reservierung@beispielgaestehaus.invalid','Datenschutz und Bedingungen','Bildnachweis'];
      for(const [i,el] of all.entries()){
        if(!i)continue;
        for(const [j,slot] of [...el.children].entries()){
          if(j===1&&i===2)continue;
          if(j===2&&i===3){slot.remove();continue}
          const a=document.createElement('a');
          a.href='#main';a.textContent=titles[j];slot.append(a);
        }
      }
      return all.map(f=>f.querySelectorAll('a').length);
    });
    const n=tail.includes('data-end="landmark"')?5:4;
    assert.deepEqual(sizes,[0,n,n-1,n-1]);
    for(const width of [1440,801,800,390,320]){
      await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
      const result=await tab.evaluate(()=>{
        const [empty,...ends]=document.querySelectorAll('footer');
        if(empty.offsetHeight||document.documentElement.scrollWidth>innerWidth)return 'empty or overflow';
        for(const end of ends){
          const visible=[...end.children].filter(x=>x.offsetHeight);
          if(visible.length!==end.querySelectorAll('a').length)return 'unused';
          const rects=visible.map(el=>el.getBoundingClientRect());
          for(const [i,r] of rects.entries()){
            if(!r.width||r.left<0||r.right>innerWidth+.01)return 'outside';
            if(rects.slice(i+1).some(q=>r.right>q.left&&r.left<q.right&&r.bottom>q.top&&r.top<q.bottom))return 'collision';
            if(innerWidth<=800&&i&&r.top<rects[i-1].bottom)return 'mobile reading order';
          }
        }
        return 'ok';
      });
      assert.equal(result,'ok','footer at '+width+'px, '+result);
    }
    await tab.close();
  }
  console.log('ok - three distinct endings at five widths with full, removed, partial and unfilled slots');
}

async function checkZip(b,files,extra){
  const before=await display(b,files['index.html'],1320);
  const zipped=await before.evaluate(async()=>{
    let archive;
    URL.createObjectURL=a=>{archive=a;return 'blob:null/test'};
    HTMLAnchorElement.prototype.click=()=>{};
    document.getElementById('download').click();
    const reader=new FileReader();
    return new Promise(r=>{reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(archive)});
  });
  const result=unpack(Buffer.from(zipped,'base64'));
  for(const name of ['body.html','body.css','sequence.txt',...extra])assert.equal(result[name],files[name],name);
  await before.close();
}

async function browser(b,{files,length}){
  await checkZip(b,files,['chapter-template.html','via.css','via.js']);
  const img='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="100%" height="100%" fill="#123"/></svg>';
  const content=files['body.html'].replaceAll('<img ','<img src="data:image/svg+xml;base64,'+Buffer.from(img).toString('base64')+'" ')
    .replaceAll('loading="lazy"','loading="eager"').replaceAll('<!-- Point -->','The room')
    .replaceAll('<!-- One passage -->','Check the view from the door.')
    .replaceAll('<!-- The control or next step and any conditions -->','<button>Choose dates</button>');
  const styles=['body','scene','surface','chapter'].map(k=>files[k+'.css']).join('\n');
  const js=['chapter','scene'].map(k=>'<script>'+files[k+'.js']+'</script>').join('\n');
  const html='<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">'+
    '<style>body{margin:0;padding:40vh 0;font:1rem/1.5 system-ui}'+styles+'</style>'+content+js;
  const tab=await display(b,html,1320);
  for(const width of [1440,970,768,390,320]){
    await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
    for(const reduce of [false,true]){
      await tab.call('Emulation.setEmulatedMedia',{features:reduce?[{name:'prefers-reduced-motion',value:'reduce'}]:[]});
      const result=await tab.evaluate(async ({size,count})=>{
        const chapter=document.querySelector('[data-taste-chapter]'),scene=document.querySelector('[data-taste-scene]');
        // A records section can also have an action before the surface.
        // Exercise every slot and still require one on the lit surface.
        const buttons=[...document.querySelectorAll('.action button')];
        const wait=async()=>{for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r))};
        await Promise.all([...document.images].map(img=>img.decode()));
        await wait();
        if(chapter.closest('.ts-flow')||!scene.closest('.work')||chapter.children.length!==size)return 'structure';
        if(buttons.length!==count||!buttons.some(el=>el.closest('[data-taste-surface]')))return 'action slots';
        for(const target of [scene,...chapter.children,...buttons,chapter,scene]){
          target.scrollIntoView({block:'center'});
          await wait();
          if(document.documentElement.scrollWidth>innerWidth)return 'overflow';
          if(buttons.includes(target)){
            const btn=target;
            btn.focus({preventScroll:true});
            const b=btn.getBoundingClientRect();
            if(document.activeElement!==btn||document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)!==btn)return 'action';
          }
        }
        if(!chapter.hasAttribute('data-tc-mounted'))return 'script';
        if([...document.images].filter(el=>el.clientWidth&&el.clientHeight&&el.naturalWidth&&el.ariaHidden!=='true').length!==size+1)return 'images';
        if(matchMedia('(prefers-reduced-motion: reduce)').matches&&chapter.hasAttribute('data-tc-run'))return 'motion';
        return 'ok';
      },{size:length,count:content.split('<button>Choose dates</button>').length-1});
      assert.equal(result,'ok',width+' reduce '+reduce+' '+result);
    }
  }
  await tab.close();
  console.log('ok - assembled sections on both sides of the breakpoints, editor replay, motion preferences and final action');
}

if(!process.argv.includes('--no-browser')){
  const b=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await b.ready;
    await footers(b);
    await inspectEndings(b,display,dimensions);
    await inspectPrint(b,display,dimensions,checkZip);
    await inspectReplies(b,display,dimensions);
    await inspectPeek(b,display,dimensions);
    await inspectTiles(b,display,dimensions,checkZip);
    for(const sample of cases)await browser(b,sample);
  }finally{await b.close()}
}

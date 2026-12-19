// Compare one draw without giving the browser the user's project or other files.
// node tests/sheet.mjs [--no-browser]
import { inlineProgram } from './lib/inline-program.mjs';
import { exposedLabels } from './lib/preview-surfaces.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { runCheck } from './run-check.mjs';
import { picture,sentinel } from './fixture-picture.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { sheet } from '../skills/taste-skill/scripts/lib/sheet-source.mjs';
import { board } from '../skills/taste-skill/scripts/lib/sheet-board.mjs';
import { frame } from '../skills/taste-skill/scripts/lib/frame-engine.mjs';

const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
const root=fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-sheet-'));
const photo='reserved-name.png',words='private-words.json';
const title='West wind';
const base=['--start','--type','--sheet','--seed','7832','--json'];
const labels={title,lang:'en',menu:['Wind','About','Plans'],context:'Hear it on the coast. </script>&<strong>',action:'Listen now'};
const pictures=['portfolio','An island study','--from','sightline,horizon,portrait','--count','3',
  '--media','photo','--words',words,'--image',photo];
const command=async(args,code=0)=>{
  const r=await runCheck([cli,...args],root,60000);
  assert.equal(r.status,code,r.stderr||String(r.error));
  if(code)return r.stderr;
  for(const s of [title,photo,words,root])assert(!r.stdout.includes(s));
  return JSON.parse(r.stdout);
};

function inspect(html,n){
  const program = inlineProgram(html);
  assert(html.includes('sha256-'+createHash('sha256').update(program).digest('base64')));
  assert.match(html,/default-src 'none'; img-src data:/);
  assert.doesNotMatch(html,/https?:|script src|localStorage|fetch\(|\.innerHTML/);
  assert.equal((html.match(/<article>/g)||[]).length,n);
  assert.equal((html.match(/src="data:image\/webp/g)||[]).length,2*n);
  assert.equal((html.match(/href="\.\.\/[a-z0-9-]+\/proof\.html"/g)||[]).length,n);
}

async function plain(){
  assert.throws(()=>sheet({}),/--sheet/);
  assert.throws(()=>sheet({title,image:[photo]}),/--embed/);
  for(const args of [pictures,['site','sample','--from','spectrum']]){
    const error=await command([...args,...base],1);
    assert.match(error,/--sheet/);
    assert(!error.includes(photo));
  }
  assert.deepEqual(fs.readdirSync(root),[]);
  // On phones the words no longer overlap the cover. Give them the
  // measured ink/paper pair even when the frame surrounds a dark photo.
  const sight=frame('sightline').css;
  assert.match(sight,/@media \(max-width: 760px\) [\s\S]*\.ts-sightline\s*\{[^}]*--paper[^}]*--ink/);
  const still={width:10,height:20,size:30,src:'data:image/webp;base64,AAAA'};
  const rows=Array.from('ABCDEFGH',letter=>({letter,label:'North </script> "<"',href:'../north/proof.html',
    family:'System',wide:still,phone:still}));
  for(const count of [1,2,5,8])inspect(board(rows.slice(0,count)),count);
}

async function interactive(tab,folder,html,n){
  await tab.call('Page.navigate',{url:'about:blank'});
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  const jpeg=fs.readFileSync(join(folder,'sheet.jpg')).toString('base64');
  const actual=await tab.evaluate(async ({jpeg,n})=>{
    const el=id=>document.getElementById(id);
    const click=id=>el(id).click();
    const images=[...document.querySelectorAll('article img')];
    const contact=new Image();
    contact.src='data:image/jpeg;base64,'+jpeg;
    await Promise.all([...images,contact].map(img=>img.decode()));
    const dims=images.map(img=>[img.naturalWidth,img.naturalHeight,img.width,img.height]);
    const read=img=>{
      const c=document.createElement('canvas'),ctx=c.getContext('2d');
      c.width=c.height=64;
      ctx.drawImage(img,0,0,64,64);
      const data=ctx.getImageData(0,0,64,64).data;
      return new Set(Array.from(data).filter((_,i)=>i%4===0)).size;
    };
    const colors=[...images,contact].map(read);
    const pair=()=>Array.from(document.querySelectorAll('#pair article h2'),h=>h.textContent[0]).join('');
    const list=()=>Array.from(document.querySelectorAll('#all article h2'),h=>h.textContent[0]).join('');
    const original=list();
    const set=(id,i)=>{
      const s=el(id);
      s.selectedIndex=i;
      s.dispatchEvent(new Event('change'));
    };
    let swap, chosen;
    if(n>1){
      click('compare');
      set('first',1);
      swap=pair();
      set('second',n-1);
      chosen=pair();
      click('grid');
    }
    const restored=list();
    click('mobile');
    const trigger=document.querySelector('#all .phone');
    trigger.focus();trigger.click();
    await el('detail').decode();
    const wideHidden=!document.querySelector('#all .wide').getBoundingClientRect().width;
    const narrow=el('detail').naturalWidth;
    click('wide');click('actual');
    await el('detail').decode();
    const width=el('detail').width;
    if(n>1)click('prev');
    const last=el('name').textContent[0];
    const link=el('edit').getAttribute('href');
    if(n>1)click('next');
    const first=el('name').textContent[0];
    click('close');
    return {dims,colors,original,restored,swap,chosen,wideHidden,narrow,width,last,first,link,
      focus:document.activeElement===trigger,dialog:el('zoom').open};
  },{jpeg,n});
  assert.equal(actual.original,'ABCDEFGH'.slice(0,n));
  assert.deepEqual(await tab.evaluate(exposedLabels,['header h1','article h2','.cap a','article p','footer','dialog #name']),[]);
  assert.equal(actual.restored,actual.original);
  if(n>1){
    assert.equal(actual.swap,'BA');
    assert.equal(actual.chosen,n===2?'AB':'B'+actual.original.at(-1));
  }
  assert.equal(actual.first,'A');
  assert.equal(actual.last,actual.original.at(-1));
  assert.equal(actual.narrow,390);
  assert.equal(actual.width,1440);
  assert(actual.wideHidden&&actual.focus&&!actual.dialog);
  assert(actual.dims.every(([w,h],i)=>w===(i%2===0?1440:390)&&h>40&&h<=(i%2===0?900:844)));
  assert(actual.colors.every(n=>n>1),JSON.stringify(actual.colors));
  assert(fs.existsSync(join(folder,actual.link)));
}

async function draw(args,count) {
  const withSheet=await command([...args,...base]);
  const {sheet,picks}=withSheet;
  assert.equal(picks.length,count);
  assert(picks[0].start.cue.includes(sheet.folder+'/index.html'));
  const folder=join(root,sheet.folder);
  const html=fs.readFileSync(join(folder,'index.html'),'utf8');
  inspect(html,count);
  for(const s of [title,labels.context,photo,words,sentinel,root,'data:image/png'])assert(!html.includes(s));
  const expected=picks.filter(p=>p.story?.scene).map(({story})=>{
    const link='../../story/'+story.folder.split('/').at(-1)+'/scene.html';
    const target=join(folder,link);
    assert.equal(target,join(root,story.folder,'scene.html'));
    const src=fs.readFileSync(target,'utf8');
    assert(src.includes('data-taste-scene="'+story.scene+'"'));
    if(args.includes('--embed'))assert(src.includes('data:image/webp'));
    return link;
  });
  const sceneLinks=[...html.matchAll(/<a href="([^"]+)" aria-label="Try motion for [A-H]">Try motion<\/a>/g)];
  assert.deepEqual(sceneLinks.map(m=>m[1]),expected);
  for (const {start} of picks) {
    const path='../'+start.folder.split('/').at(-1)+'/proof.html';
    assert(html.includes('href="'+path+'"'));
    assert(fs.existsSync(join(folder,path)));
  }
  await pictureLab(tab=>interactive(tab,folder,html,count));
  return withSheet;
}

try{
  await plain();
  console.log('ok - sheet privacy checks, mobile colors and inline script hashes');
  if(!process.argv.includes('--no-browser')){
    fs.writeFileSync(join(root,photo),picture(312,198));
    fs.writeFileSync(join(root,words),JSON.stringify(labels));
    const a=await draw([...pictures,'--embed'],3);
    const b=await draw(['software','Audio loops','--story','--scene','off','--from','instrument,spectrum,track','--count','3',
      '--light','0a142a,0da5df,ecf5f3','--words',words],3);
    assert.notEqual(a.sheet.folder,b.sheet.folder);
    const c=await draw(['portfolio','Essays','--media','work','--from','portrait','--title',title],1);
    assert.notEqual(c.sheet.folder,b.sheet.folder);
    await draw(['dashboard','Studio room bookings','--media','data','--from','roster,agenda','--count','2','--words',words],2);
    // Reserve story and start directories independently. A repeat draw must
    // link to the current scene even when the folder suffixes differ.
    fs.mkdirSync(join(root,'.taste-skill/story/horizon'),{recursive:true});
    const live=await draw([...pictures,'--embed','--story','--scene','fold'],3);
    assert(live.picks.every(p=>p.story.scene==='fold'));
    assert(live.picks.some(p=>p.story.folder.endsWith('horizon-2')));
    assert(live.picks.some(p=>p.start.folder.endsWith('-2')&&!p.story.folder.endsWith('-2')));
    // Compare a second rendering of the same words without capturing a sheet.
    const control=await command([...pictures,'--embed',...base.filter(flag=>flag!=='--sheet')]);
    assert(!control.sheet);
    for(const [i,p]of control.picks.entries()){
      const saved=a.picks[i];
      assert.equal(saved.id,p.id);
      assert.equal(saved.seed,p.seed);
      for(const file of ['opening.html','opening.css','proof.html']){
        const read=x=>fs.readFileSync(join(root,x.start.folder,file),'utf8');
        assert.equal(read(p),read(saved),p.id+' '+file);
      }
    }
    console.log('ok - captures, linked private scenes, photos, art, one or several drawings, replace either, zoom, focus and byte-identical starts');
  }
}finally{fs.rmSync(root,{recursive:true,force:true,maxRetries:3})}

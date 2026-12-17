// An optional art treatment must keep the original action and title. Offline.
// node tests/light.mjs [--no-browser]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { lighting } from '../skills/taste-skill/scripts/lib/light-source.mjs';
import { pictureLab, isStill } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { intent } from '../skills/taste-skill/scripts/direct.mjs';
import { paintTools } from '../skills/taste-skill/scripts/lib/paint-engine.mjs';

const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
const root=fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-light-'));
const facts='Mark a loop in a recording. Tap along to a beat.';
const words={lang:'en',title:'Cut a loop by ear',context:'Tap along to mark the part you want to keep.',
  menu:['Limes','How it works','Plans'],action:'Listen to a loop'};
const from='instrument,track,window,viewport,showcase,afterimage,spectrum';
const light='#001506,155911,48c888,e1ff9b,ffffec';
const settings={start:true,type:true,from,light,words:'voice.json'};
const args=['software',facts,'--from',from,'--count','7','--words',settings.words,'--type','--start','--json'];
const check=(patch={},kind='software')=>lighting({...settings,...patch},kind,facts);

async function validate(){
  for(const light of [null,12,'','0','112233','fff,000','aa0000,#AA0000','123456,','ffaa00,aa"+"00',
    'ff00ff,001204;','111111,222222,333333,444444,555555,666666,777777','123456,</script>','FFFFFF,#12345678'])
    assert.throws(()=>check({light}),/hex/);
  assert.throws(()=>check({},'dashboard'));
  for(const patch of [{from:'track,unknown'},{from:'__proto__'},{from:'toString'},{from:'ledger-room'},
    {start:false},{words:undefined},{media:'photo'},{image:['private.jpg']},{pool:5},{invent:true},{single:true}])
    assert.throws(()=>check(patch),/--light/);
  const a=check({light:'000000, #A1bbDD'}).arrange({id:'spectrum',seed:123,position:'mid-left'});
  assert.deepEqual(a[0].colors,['000000','a1bbdd']);
  for(const extra of [['--light','invalid'],['--light',light,'--image','private.jpg'],['--light',light,'--pool','2']]){
    const r=await runCheck([cli,...args,...extra],root,10000);
    assert.equal(r.status,1);
    assert.match(r.stderr,/--light/);
    assert(!r.stderr.includes('private.jpg'));
  }
  assert.deepEqual(fs.readdirSync(root),[]);
}

function replay(){
  const shapes=new Set(), finishes=new Set(),fields=new Set();
  for(const brief of [facts,'Dokumente drucken und falten','Search a photo library','Text only, no music or sound']){
    const {pick,arrange}=lighting(settings,'software',intent(brief));
    for(let i=0;i<48;i++){
      const options={...settings,lightForm:pick,title:words.title,action:words.action,seed:i*8521};
      const {picks}=style('software',brief,{...options,count:7});
      assert.equal(new Set(picks.map(r=>pick(r.id,r.seed))).size,7);
      const r=picks[i%picks.length];
      const opts={...options,from:r.id,seed:r.seed,at:r.position};
      const [copy]=style('software',brief,opts).picks;
      assert.deepEqual(arrange(copy),arrange(r));
      assert.equal(copy.button,r.button);
      assert.deepEqual(copy.type,r.type);
      for(const row of picks)for(const item of arrange(row)){
        if(item.shape)fields.add(item.shape);
        else {
          if(brief!==facts)assert.notEqual(item.kind,'pulse',brief);
          finishes.add(item.finish);
          shapes.add(item.kind);
        }
      }
    }
  }
  assert.equal(fields.size,8);
  assert.equal(shapes.size,8);
  assert.equal(finishes.size,3);
}

async function documentOn(tab,html) {
  await tab.call('Page.navigate',{url:'about:blank'});
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
}

async function editor(tab,read,id){
  await documentOn(tab,read('proof.html'));
  const got=await tab.evaluate(async()=>{
    const el=id=>document.getElementById(id);
    async function until(fn){
      for(let i=0;i<200;i++){
        if(fn())return;
        await new Promise(resolve=>setTimeout(resolve,25));
      }
      throw Error('Proof did not load. '+el('report').textContent);
    }
    await until(()=>!el('css').disabled);
    const images=key=>[...el(key).contentDocument.images];
    for(const key of ['wide','phone'])await Promise.all(images(key).map(img=>img.decode()));
    const create=URL.createObjectURL;
    HTMLAnchorElement.prototype.click=()=>{};
    async function save(id){
      let out;
      URL.createObjectURL=blob=>{out=blob.text();return create(blob)};
      el(id).click();
      URL.createObjectURL=create;
      return out;
    }
    const html=await save('html'), css=await save('css');
    el('title').value='Keep it </script><b>short</b>';
    el('title').dispatchEvent(new Event('input'));
    await until(()=>!el('css').disabled);
    const changed=await save('html'), recut=await save('css');
    el('restore').click();
    return {html,css,changed,recut,restored:await save('css'),hidden:!!el('file').closest('[hidden]'),
      wide:images('wide').map(i=>i.naturalWidth),phone:images('phone').map(i=>i.naturalWidth)};
  });
  assert(got.hidden);
  assert.equal(got.css,read('opening.css'),id+' saved CSS');
  assert.equal(got.html,read('opening.html'),id+' saved HTML');
  assert.equal(got.css,got.restored,id+' restore');
  assert.match(got.changed,/&lt;\/script&gt;/);
  assert.match(got.changed,/src="light\.webp"/);
  assert.doesNotMatch(got.changed+got.recut,/data:image|<script>/);
  if(['instrument','spectrum'].includes(id)){
    assert.equal(got.phone[0],864);
    assert(got.wide[0]>1600);
  }else assert.deepEqual(got.phone,got.wide);
  if(id==='spectrum')assert.match(got.recut,/centered cover crop/);
}

async function movement(tab,read,id){
  const n=id==='afterimage'?2:1;
  let html=read('opening.html').replace(/(<div class="action">)<!--.*?-->/,'$1<button class="ts-button">Play</button>');
  html=html.replace(/"(light[-a-z]*\.webp)"/g,(_,name)=>'"data:image/webp;base64,'+read(name,null).toString('base64')+'"');
  await documentOn(tab,'<!doctype html><meta charset="utf-8"><style>body{margin:0}'+read('opening.css')+'</style>'+
    html+'<script>'+read('light.js')+'</script>');
  const report=await tab.evaluate(async()=>{
    await Promise.all([...document.images].map(img=>img.decode()));
    const next=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    const host=document.querySelector('.ts-button');
    const canvases=()=>Array.from(document.querySelectorAll('canvas[data-ts-light]'));
    const touch=document.querySelector('img[data-ts-light]');
    touch.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'touch'}));
    await next();
    const before=canvases().length;
    host.focus();
    await next();
    const regions=canvases().map(c=>{
      const still=document.querySelector('img[data-ts-light="'+c.dataset.tsLight+'"]');
      const a=c.getBoundingClientRect(),b=still.getBoundingClientRect();
      const shown=getComputedStyle(still).opacity==='0';
      const delta=Math.max(...['x','y','width','height'].map(k=>Math.abs(a[k]-b[k])));
      return {delta,shown,w:c.width,h:c.height,alt:c.getAttribute('aria-hidden')};
    });
    const first=canvases()[0].toDataURL();
    await new Promise(resolve=>setTimeout(resolve,240));
    const moved=first!==canvases()[0].toDataURL();
    host.blur();
    touch.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
    await next();
    const hover=canvases().length;
    touch.dispatchEvent(new PointerEvent('pointerleave'));
    for(let i=0;i<150 && canvases().length;i++)await next();
    return {before,moved,regions,hover,still:getComputedStyle(touch).opacity,rest:canvases().length};
  });
  assert.equal(report.before,0);
  assert.equal(report.hover,n);
  assert.equal(report.regions.length,n,id);
  assert(report.moved,id);
  assert(report.regions.every(r=>r.shown&&r.delta<=1&&r.alt==='true'&&r.w*r.h<492000),id);
  assert.equal(report.rest,0);
  assert.equal(report.still,'1');
  await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  assert(await tab.evaluate(async()=>{
    const img=document.querySelector('img[data-ts-light]');
    img.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    return !document.querySelector('canvas')&&getComputedStyle(img).opacity==='1';
  }));
  await tab.call('Emulation.setEmulatedMedia',{features:[]});
}

async function generate(){
  fs.writeFileSync(join(root,settings.words), JSON.stringify(words));
  const result=await runCheck([cli,...args,'--seed','36913','--light',light],root,60000);
  assert.equal(result.status,0,result.stderr);
  for(const field of [settings.words,words.title,words.context,words.action,light])assert(!result.stdout.includes(field));
  const output=JSON.parse(result.stdout);
  assert.equal(output.picks.length,7);
  assert.doesNotMatch(printStyles(output),/gradient\.mjs/);
  const {contrast}=paintTools();
  await pictureLab(async tab=>{
    for(const {id,start,light}of output.picks){
      const cover=id==='spectrum';
      assert(light.shape);
      const folder=join(root,start.folder);
      const read=(file,encoding='utf8')=>fs.readFileSync(join(folder,file),encoding);
      const script=fs.existsSync(join(folder,'light.js'));
      assert.equal(script,!cover);
      if(script){
        assert.match(start.cue,/Defer light\.js/);
        const body=read('light.js');
        for(const field of [words.title,words.context,words.action,settings.words,facts,root])assert(!body.includes(field));
        assert.doesNotMatch(body,/https?:|requestIdleCallback|fetch\(|setInterval|localStorage|<script/);
      }
      const css=read('opening.css'),html=read('opening.html');
      const hex=name=>css.match(new RegExp('--'+name+': (#[0-9a-f]{6});'))[1];
      assert(contrast(hex('paper'),hex('mark'))>=4.5);
      assert(contrast(hex('paper'),hex('ink'))>=4.5);
      assert.doesNotMatch(html+css,/data:image|<script|https?:/);
      const names=[...html.matchAll(/src(?:set)?="(light[-a-z]*\.webp)"/g)].map(m=>m[1]);
      const count=cover||['instrument','afterimage','track'].includes(id)?2:1;
      assert.equal(names.length,count,id);
      const proof=read('proof.html');
      for(const name of names){
        const raw=read(name,null);
        assert(isStill(raw,'webp'));
        assert(proof.includes(raw.toString('base64')));
      }
      await editor(tab,read,id);
      if(['instrument','window','afterimage'].includes(id))await movement(tab,read,id);
    }
  });
}

try{
  await validate();
  replay();
  console.log('ok - light inputs, distinct shapes and single-seed replay');
  if(!process.argv.includes('--no-browser')){
    await generate();
    console.log('ok - seven offline openings, contrast, responsive stills, downloads, motion and reduced motion');
  }
}finally{fs.rmSync(root,{recursive:true,force:true,maxRetries:3})}

// node tests/cast-board.mjs [--no-browser]
import { inlineProgram } from './lib/inline-program.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { crc32 } from 'node:zlib';
import { setTimeout as pause } from 'node:timers/promises';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { bundle } from '../skills/taste-skill/scripts/lib/style-export.mjs';
import { surface } from '../skills/taste-skill/scripts/lib/cast-shape.mjs';
import { lightScript,expose,lamp,mount } from '../skills/taste-skill/scripts/lib/cast-motion.mjs';
import { castBoard } from '../skills/taste-skill/scripts/lib/cast-board.mjs';
import { printTools,printHTML } from '../skills/taste-skill/scripts/lib/cast-source.mjs';
import { renderCast } from '../skills/taste-skill/scripts/cast.mjs';

const tools=printTools();
function unzip(data) {
  const out={};
  let pos=0;
  while(data.readUInt32LE(pos)===0x04034b50) {
    assert.equal(data.readUInt16LE(pos+8),0);
    const size=data.readUInt32LE(pos+18),names=data.readUInt16LE(pos+26);
    const name=data.toString('utf8',pos+30,pos+30+names);
    const start=pos+30+names+data.readUInt16LE(pos+28);
    const bytes=data.subarray(start,start+size);
    assert.equal(crc32(bytes),data.readUInt32LE(pos+14));
    out[name]=name.endsWith('.webp')?new Uint8Array(bytes):bytes.toString('utf8');
    pos=start+size;
  }
  assert.equal(data.readUInt32LE(pos),0x02014b50);
  assert.equal(data.readUInt32LE(data.length-22),0x06054b50);
  return out;
}

async function safe() {
  const script=sep=>lightScript('cast-1',{},...[surface,expose,lamp,mount].map(fn=>String(fn).replace(/\r?\n/g,sep)));
  assert.equal(script('\r\n'),script('\n'),'Windows and LF sources produce the same script');
  const binary=Uint8Array.of(0,255,1,128,64,100,77);
  const items={'font.webp':binary,'mark.html':'Öl'};
  assert.deepEqual(unzip(Buffer.from(await bundle(items).arrayBuffer())),items);
  for(const name of ['../test.webp','font.txt','script.js','index.html','x.webp.js','font .webp'])
    assert.throws(()=>bundle({[name]:binary}));
  const config=tools.recipe('A </script>"$& <b>');
  const text=castBoard(config,{w:1,h:1,still:'AA=='});
  const program = inlineProgram(text);
  assert.equal(text.match(/<\/script>/g).length,1);
  assert(!text.includes(config.title));
  const hash=createHash('sha256').update(program).digest('base64');
  assert(text.includes("script-src 'sha256-"+hash+"'"));
  assert.equal((text.match(/SIL OPEN FONT LICENSE/gi)||[]).length>=3,true);
  console.log('ok - binary and text ZIP, literal closing tag, hash and font notices');
}

const initial=tools.recipe('Clair & Öl',{material:'chrome',motion:true,width:940});
async function editor(tab) {
  const {call,evaluate}=tab;
  const first=await renderCast(tab,initial);
  const other=tools.recipe('Gläser',{...initial,material:'glass',weight:799,tracking:16,light:23,
    round:83,depth:117,paper:'f4c161',color:'087255'});
  const glass=await renderCast(tab,other);
  const soft=tools.recipe('Wolle',{...other,material:'wool',round:68,depth:96,color:'eae60f',motion:false});
  const wool=await renderCast(tab,soft);
  function expected(config,proof) {
    const out=tools.files(config,proof);
    out['proof.html']=printHTML(config,out,proof.w,proof.h);
    return out;
  }
  const screen=(width,height=820)=>call('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
  await screen(1320);
  const {frameTree}=await call('Page.getFrameTree');
  await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:castBoard(initial,first)});
  await evaluate(()=>{
    const el=id=>document.getElementById(id);
    const change=(id,v)=>{
      const input=el(id);
      input.value=v;
      input.dispatchEvent(new Event('input',{bubbles:true}));
    };
    const finish=v=>document.querySelector('[name="finish"][value="'+v+'"]').click();
    const create=URL.createObjectURL.bind(URL);
    URL.createObjectURL=blob=>{
      if(blob.type==='application/zip')globalThis.zip=blob;
      return create(blob);
    };
    HTMLAnchorElement.prototype.click=function(){globalThis.nameOfZip=this.download;};
    globalThis.ui={el,change,finish};
  });
  async function wait(fn) {
    for(let i=0;i<180;i++) {
      if(await evaluate(fn))return;
      await pause(50);
    }
    assert.fail(await evaluate(()=>[ui.el('status').textContent,ui.el('error').textContent].join(' ')));
  }
  const ready=()=>wait(()=>!ui.el('save').disabled&&ui.el('still').naturalWidth>0);
  async function checkZip(config,proof) {
    await ready();
    const out=await evaluate(async()=>{
      globalThis.zip=null;
      ui.el('save').click();
      const f=new FileReader();
      const url=await new Promise(ok=>{ f.onload=()=>ok(f.result); f.readAsDataURL(globalThis.zip); });
      return {url,name:globalThis.nameOfZip};
    });
    assert.equal(out.name,'cast-'+config.material+'.zip');
    const data=unzip(Buffer.from(out.url.split(',')[1],'base64'));
    const matches=expected(config,proof);
    assert.deepEqual(Object.keys(data),Object.keys(matches));
    for(const k of Object.keys(matches)) {
      const digest=x=>createHash('sha256').update(x).digest('hex');
      assert.equal(digest(data[k]),digest(matches[k]),k);
    }
  }
  await wait(()=>[...document.querySelectorAll('#finishes img')].every(i=>i.naturalWidth>0));
  await checkZip(initial,first);
  await wait(()=>!!document.querySelector('#mark canvas:not([hidden])'));
  await evaluate(()=>ui.el('small').click());
  await wait(()=>Math.abs(ui.el('still').getBoundingClientRect().width-320)<1);
  await evaluate(()=>ui.el('small').click());
  const widths=[320,355,380,390,480,600,650,651,735,820,860,861,1024,1130,1440];
  for(const width of widths) {
    await screen(width);
    const bad=await evaluate(async()=>{
      await document.fonts.ready;
      await new Promise(ok=>requestAnimationFrame(ok));
      const problems=[];
      if(document.documentElement.scrollWidth>innerWidth)problems.push('overflow');
      for(const el of document.querySelectorAll('#finishes label,.row,.hex,header,#word,#mark img')) {
        const rect=el.getBoundingClientRect();
        if(rect.x<-.5||rect.right>innerWidth+.5||rect.height<1)problems.push(el.id||el.className);
        if(!el.id&&el.scrollWidth>el.clientWidth+1)problems.push(el.className+' width');
      }
      return problems;
    });
    assert.deepEqual(bad,[],width+'px');
  }
  await evaluate(()=>{
    ui.change('word','First');
    ui.change('weight','799');
  });
  await pause(160);
  assert(await evaluate(()=>{
    ui.change('paper','f4c161');
    ui.change('tracking',16);
    ui.change('light',23);
    ui.finish('glass');
    ui.change('word','Gläser');
    return ui.el('save').disabled;
  }));
  await checkZip(other,glass);
  assert(await evaluate(()=>ui.el('still').alt==='Gläser'&&ui.el('paper-well').value==='#f4c161'));
  await evaluate(()=>{ ui.finish('wool'); ui.change('word','Wolle'); });
  await checkZip(soft,wool);
  assert(await evaluate(()=>!document.querySelector('canvas')&&ui.el('motion').disabled&&!ui.el('motion').checked));
  await evaluate(()=>{ ui.change('word','No'); });
  await pause(160);
  await evaluate(()=>ui.change('word',''));
  await pause(480);
  assert(await evaluate(()=>ui.el('save').disabled&&ui.el('error').textContent.length>0));
  await evaluate(()=>ui.el('reset').click());
  await checkZip(initial,first);
  console.log('ok -',widths.length,'widths, stale changes, disabled exports, four ZIPs with exact WebP, CSS, markup, proof and optional JS');
}
await safe();
if(!process.argv.includes('--no-browser'))await pictureLab(editor);

// Cover fitting should leave plain photos alone, use the actual text on
// mixed backgrounds and save only colors. node tests/exposure.mjs [--no-browser]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { picture, sentinel } from './fixture-picture.mjs';
import { expose } from '../skills/taste-skill/scripts/lib/paint-contrast.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';

const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
const root=fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-ink-'));
const words={title:'Bergstille',context:'Fotografien aus Innsbruck',action:'Serie ansehen',lang:'de',menu:['Arbeiten','Kontakt']};

// Feed the browser routine known letter rectangles over a test strip,
// including a midtone subject with alternating light and dark detail.
function fixture(luma,anchor='low-left') {
  const box=(x,y,w,h)=>({x,y,width:w,height:h,left:x,top:y,right:x+w,bottom:y+h});
  let checks=0,text;
  const still={naturalWidth:80,naturalHeight:80,getBoundingClientRect:()=>box(0,0,80,80)};
  const context={
    drawImage(){},fillRect(){},
    getImageData(){
      const data=new Uint8ClampedArray(80*80*4);
      for(let i=0;i<80*80;i++)data.fill(luma(i%80,Math.floor(i/80)),4*i,4*i+3);
      return {data};
    }
  };
  const doc={
    defaultView:{getComputedStyle:node=>({fontSize:node.className==='title'?'36px':'16px',getPropertyValue:()=>''})},
    createElement:()=>({getContext:()=>context}),
    createRange:()=>({selectNodeContents:n=>{text=n},getClientRects:()=>[text.rect]}),
    createTreeWalker:node=>{
      let done=false;
      return {nextNode(){if(!done){done=true;return {data:'ABC',rect:node.rect}}}};
    }
  };
  const nodes={'.work img':still};
  const mid=anchor.startsWith('mid');
  for(const [role,y] of [['title',mid?36:64],['menu',4]]){
    nodes['.'+role]={className:role,textContent:'ABC',rect:box(anchor==='mid-right'?50:6,y,24,7)};
  }
  const element={className:'ts-horizon',ownerDocument:doc,querySelector:k=>nodes[k]};
  const css=expose({root:element,resize(w,h){checks++;assert(w>760&&h>0)}},anchor);
  assert.equal(checks,20);
  assert.match(css,/\.ts-horizon/);
  assert.doesNotMatch(css,/NaN|Infinity|undefined|url\(/);
  return css;
}
function plain() {
  const black=fixture(()=>0),white=fixture(()=>255);
  assert.match(black,/\.title.*color: white/);
  assert.match(white,/\.title.*color: black/);
  assert.doesNotMatch(white+black,/linear-gradient|::before/);
  const two=fixture((x,y)=>y<40?255:0);
  assert.match(two,/\.menu \{ color: black/);
  assert.match(two,/\.title \{ color: white/);
  assert.doesNotMatch(two,/linear-gradient/);
  const mixed=x=>x%2?255:0;
  assert.match(fixture(mixed),/linear-gradient/);
  for(const side of ['left','right']){
    const middle=fixture((x,y)=>y<18?0:mixed(x),'mid-'+side);
    assert.ok(middle.includes('radial-gradient(ellipse')&&middle.includes('at '+side+' center'));
    assert.doesNotMatch(middle,/::before/);
  }
  console.log('ok - light, dark and split skies, mixed texture, lighting from both sides, 20 crop samples each');
}

async function draw(name,id='horizon',at='low-left') {
  const args=[cli,'portfolio','photo essays','--media','photo','--seed','127','--type','--start','--json',
    '--from',id,'--words','words.json','--image',name+'.png'];
  if(id==='horizon')args.push('--at',at);
  const r=await runCheck(args,root,40000);
  assert.equal(r.status,0,r.stderr);
  const {picks}=JSON.parse(r.stdout);
  const folder=join(root,picks[0].start.folder);
  const read=file=>fs.readFileSync(join(folder,file),'utf8');
  for(const file of [r.stdout,...fs.readdirSync(folder).map(read)]){
    for(const banned of [root,name+'.png',sentinel,'data:image/webp;base64,','data:image/png;base64,'])
      assert(!file.includes(banned),banned);
  }
  assert(!r.stdout.includes(words.title));
  return read;
}

async function widths(tab,read,src,expected) {
  const html=read('opening.html')
    .replace(/(<nav class="menu">)<!--.*?-->/,'$1<a href="#work">Arbeiten</a><a href="#info">Kontakt</a>')
    .replace(/(<div class="action">)<!--.*?-->/,'$1<button>Serie ansehen</button>')
    .replace(/(<div class="work">)<!--.*?-->/,'$1<img alt="" src="'+src+'">');
  const page='<!doctype html><style>body{margin:0}'+read('font.css')+read('opening.css')+'</style><body>'+html;
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:page});
  await tab.evaluate(async()=>{await document.querySelector('img').decode();await document.fonts.ready});
  for(const [width,height]of [[390,844],[803,1010],[1352,850],[1222,455]]){
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    const result=await tab.evaluate(()=>{
      const view=s=>getComputedStyle(document.querySelector(s)).color;
      const menu=[view('nav'),view('nav a')],button=[view('.action'),view('button')];
      const shade=getComputedStyle(document.querySelector('.work'),'::after').backgroundImage;
      return {menu,button,title:view('h1'),shade};
    });
    assert.equal(result.menu[0],result.menu[1]);
    assert.equal(result.button[0],result.button[1]);
    assert.equal(result.shade,'none');
    if(width>760)for(const color of [result.title,result.menu[1],result.button[1]])assert.equal(color,expected);
  }
}

// Open the generated proof, edit a label while the photo is absent, load a
// new picture and inspect the actual CSS from the download button.
async function proof(tab,read,bytes) {
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:read('proof.html')});
  const result=await tab.evaluate(async png=>{
    const item=id=>document.getElementById(id);
    async function until(fn){
      for(let i=0;i<200;i++){
        if(fn())return;
        await new Promise(resolve=>setTimeout(resolve,30));
      }
      throw Error('Preview did not settle. '+item('report').textContent);
    }
    await until(()=>!item('css').disabled);
    const create=URL.createObjectURL;
    HTMLAnchorElement.prototype.click=()=>{};
    async function css() {
      let out;
      URL.createObjectURL=blob=>{out=blob.text();return create(blob)};
      item('css').click();
      URL.createObjectURL=create;
      return out;
    }
    const original=await css();
    item('title').value='Winter';
    item('title').dispatchEvent(new Event('input'));
    await until(()=>!item('css').disabled);
    const edited=await css();
    const file=new File([new Uint8Array(png)],'other.png',{type:'image/png'});
    const dt=new DataTransfer();
    dt.items.add(file);
    item('file').files=dt.files;
    item('file').dispatchEvent(new Event('change'));
    await until(()=>!item('file').disabled&&!item('clear').hidden);
    const replaced=await css();
    const frame=item('wide').contentDocument;
    const heading=frame.querySelector('h1');
    const ink=frame.defaultView.getComputedStyle(heading).color;
    item('clear').click();
    await until(()=>item('clear').hidden);
    const cleared=await css();
    item('restore').click();
    return {original,edited,replaced,ink,cleared,restored:await css()};
  },Array.from(bytes));
  assert.equal(result.original,read('opening.css'));
  assert.doesNotMatch(result.edited,/aspect-ratio/);
  assert.equal(result.ink,'rgb(0, 0, 0)');
  assert.match(result.replaced,/\.title.*color: black/);
  assert.doesNotMatch(result.replaced,/other.png|data:image/);
  assert.equal(result.cleared,result.edited);
  assert.equal(result.restored,result.original);
}

async function browser() {
  fs.writeFileSync(join(root,'words.json'),JSON.stringify(words));
  const images={light:()=>0xffffff,night:()=>0x030916,weave:(x,y)=>((x>>3)+(y>>3))%2?0xffffff:0x030303};
  for(const [name,color]of Object.entries(images))fs.writeFileSync(join(root,name+'.png'),picture(193,137,color));
  const dark=await draw('night'),light=await draw('light');
  const middle=await draw('weave','horizon','mid-left');
  assert.match(middle('opening.css'),/(radial|linear)-gradient/);
  assert.doesNotMatch(middle('opening.css'),/::before/);
  assert.match((await draw('weave','sightline'))('opening.css'),/linear-gradient/);
  assert.doesNotMatch((await draw('weave','salon'))('opening.css'),/Match these words/);
  await pictureLab(async(tab,load)=>{
    await widths(tab,dark,(await load(join(root,'night.png'))).src,'rgb(255, 255, 255)');
    await widths(tab,light,(await load(join(root,'light.png'))).src,'rgb(0, 0, 0)');
    await proof(tab,dark,fs.readFileSync(join(root,'light.png')));
  });

  // At 1200 x 825 the word Info occupies source x ≈ 1208–1230.
  // This leaf crosses the word between two samples in the middle range.
  fs.writeFileSync(join(root,'words.json'),JSON.stringify({title:'See',menu:['Info']}));
  fs.writeFileSync(join(root,'leaf.png'),picture(1600,640,(x,y)=>
    x>=1211&&x<1221&&y>=37&&y<49?0x030916:0xffffff));
  const leaf=(await draw('leaf','sightline'))('opening.css');
  const range=leaf.split('/* Match these words')[1].split('@media').slice(1);
  assert.match(range[1],/gradient\(/,'protect Info between two measured windows');
  assert.doesNotMatch(range[0]+range[2],/gradient\(/,'leave the clear sky alone');
  console.log('ok - six real draws, intermediate crop, links, buttons, private files and edited color downloads');
}
try{
  plain();
  if(!process.argv.includes('--no-browser'))await browser();
}finally{
  fs.rmSync(root,{recursive:true,force:true,maxRetries:3});
}

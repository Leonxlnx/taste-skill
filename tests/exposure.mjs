// Cover fitting should leave plain photos alone, use the actual text on
// mixed backgrounds and save photos only by request. node tests/exposure.mjs [--no-browser]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { picture, sentinel } from './fixture-picture.mjs';
import { expose } from '../skills/taste-skill/scripts/lib/paint-contrast.mjs';
import { pictureLab, proofPhotos } from '../skills/taste-skill/scripts/lib/style-picture.mjs';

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
  if(name==='night')args.push('--story','--scene','ripple');
  const r=await runCheck(args,root,40000);
  assert.equal(r.status,0,r.stderr);
  const {picks}=JSON.parse(r.stdout);
  if(name==='night'){
    const dir=join(root,picks[0].story.folder);
    assert(!picks[0].story.cue.includes('private'));
    for(const file of fs.readdirSync(dir))
      assert.doesNotMatch(fs.readFileSync(join(dir,file),'utf8'),/data:image\/(?:png|webp);base64,|night\.png/);
  }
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
    .replace(/(<nav class="menu" data-ts-menu>)<!--.*?-->/,'$1<a href="#work">Arbeiten</a><a href="#info">Kontakt</a>')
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


// Filenames and source bytes must stay out of an opt-in proof too. Compare
// shapes instead of request order so we catch silently duplicated pictures.
async function embedded() {
  const sources=[93,161,229,307,420,343,217,180];
  const images=sources.map(w=>'private-photo-'+w+'.png');
  for(const [i,name] of images.entries())
    fs.writeFileSync(join(root,name),picture(sources[i],183));
  const names={salon:2,proofs:4,library:1,horizon:1,foldout:2,sampler:4,pinboard:4,edition:4};
  const command=[cli,'portfolio','photo essays','--media','photo','--seed','851','--type','--start','--json',
    '--from',Object.keys(names).join(','),'--count',String(sources.length),'--title',words.title,'--embed','--story','--scene','auto',
    ...images.flatMap(name=>['--image',name])];
  const r=await runCheck(command,root,60000);
  assert.equal(r.status,0,r.stderr);
  assert(!r.stdout.includes(words.title));
  const {picks}=JSON.parse(r.stdout);
  assert.equal(new Set(picks.map(p=>p.lead)).size,sources.length);
  assert.deepEqual(new Set(picks.map(p=>p.story.scene)),new Set(['expand','panes','loupe','cut','wall']));
  assert(!r.stdout.includes('data:image/'));
  await pictureLab(async tab=>{
    for(const {id,start,lead,story} of picks) {
      const folder=join(root,start.folder);
      const read=file=>fs.readFileSync(join(folder,file),'utf8');
      const proof=read('proof.html');
      for(const text of [r.stdout,...fs.readdirSync(folder).map(read)]){
        for(const path of [root,...images,sentinel,'data:image/png;base64,'])assert(!text.includes(path),path);
        if(text!==proof)assert(!text.includes('data:image/webp;base64,'));
      }
      const embedded=[...proof.matchAll(/data:image\/webp;base64,([a-zA-Z0-9+/=]+)/g)];
      assert.equal(embedded.length,names[id],id);
      const dir=join(root,story.folder);
      assert.match(story.cue,/private scene\.html/);
      for(const file of fs.readdirSync(dir)){
        const html=fs.readFileSync(join(dir,file),'utf8');
        for(const token of [root,...images,sentinel,'data:image/png;base64,'])assert(!html.includes(token),file);
        if(file!=='scene.html'){
          assert(!html.includes('data:image/webp;base64,'),file);
          continue;
        }
        assert.match(html,/Private preview/);
        const pictures=[...html.matchAll(/data:image\/webp;base64,([a-zA-Z0-9+/=]+)/g)].map(m=>m[1]);
        assert.equal(pictures[0],embedded[0][1],'same selected lead');
        for(const b64 of pictures)assert(!Buffer.from(b64,'base64').includes(sentinel));
        const series=['wall','cut'].includes(story.scene);
        const dims=await tab.evaluate(async data=>Promise.all(data.map(async raw=>{
          const image=new Image();
          image.src='data:image/webp;base64,'+raw;
          await image.decode();
          return image.naturalWidth;
        })),pictures);
        const order=[sources[lead-1],...sources.filter((_,i)=>i!==lead-1)];
        assert.deepEqual(dims,order.slice(0,series?4:1),story.scene+' order');
        // A four-photo preview must not truncate an eight-photo template.
        if(series){
          const blanks=fs.readFileSync(join(dir,'scene-template.html'),'utf8');
          assert.equal(blanks.match(/<figure>/g).length,sources.length);
        }
      }
      for(const [,raw] of embedded) {
        const bytes=Buffer.from(raw,'base64');
        assert.equal(bytes.toString('ascii',8,12),'WEBP');
        assert(!bytes.includes(sentinel));
      }
      // Each generated document has a different inline script hash.
      // Start a new document to clear the previous content policy.
      await tab.call('Page.navigate',{url:'about:blank'});
      const {frameTree}=await tab.call('Page.getFrameTree');
      await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:proof});
      const out=await tab.evaluate(async ({id,replacement})=>{
        const el=id=>document.getElementById(id);
        const until=async fn=>{
          for(let i=0;i<200;i++){
            if(fn())return;
            await new Promise(resolve=>setTimeout(resolve,25));
          }
          throw Error(id+' proof did not load. '+el('report').textContent);
        };
        await until(()=>!el('css').disabled);
        const current=id==='proofs'?'[aria-current="true"] img':id==='sampler'?'.work img:last-child':'.work img';
        const read=id=>{
          const doc=el(id).contentDocument;
          const all=Array.from(doc.images).filter(img=>!img.closest('.ts-sampler .other'));
          const hero=doc.querySelector(current);
          if(doc.querySelector('taste-fan')){
            const options=[...doc.querySelectorAll('.other img')];
            if(options.length!==all.length||options.some((img,i)=>img.src!==all[i].src||img.width>48)||
                options.at(-1).ariaCurrent!=='true')throw Error('Check the fan selection in '+id);
          }
          return [hero,...all.filter(img=>img!==hero)].map(img=>img.naturalWidth);
        };
        if(id==='library'){
          if(el('action').closest('[hidden]'))throw Error('Hidden collection link');
          el('action').value='See rooms';
          el('action').dispatchEvent(new Event('input',{bubbles:true}));
          await until(()=>['phone','wide'].every(k=>el(k).contentDocument.querySelector('.action')?.textContent==='See rooms'));
          el('restore').click();
          await until(()=>['phone','wide'].every(k=>!el(k).contentDocument.querySelector('.action').textContent));
        }
        const before=read('wide'), small=read('phone');
        const dt=new DataTransfer();
        dt.items.add(new File([new Uint8Array(replacement)],'new.png',{type:'image/png'}));
        el('file').files=dt.files;
        el('file').dispatchEvent(new Event('change'));
        await until(()=>!el('file').disabled&&!el('clear').hidden);
        const edited=read('wide'), phoneEdit=read('phone');
        el('clear').click();
        await until(()=>el('clear').hidden);
        const blobs=[];
        URL.createObjectURL=blob=>{blobs.push(blob.text());return 'blob:example'};
        HTMLAnchorElement.prototype.click=()=>{};
        el('html').click();
        el('css').click();
        return {before,small,edited,phoneEdit,restored:read('wide'),files:await Promise.all(blobs)};
      },{id,replacement:Array.from(picture(251,187))});
      const ordered=[sources[lead-1],...sources.filter((_,i)=>i!==lead-1)].slice(0,names[id]);
      assert.deepEqual(out.before,ordered,id);
      assert.deepEqual(out.small,ordered,id+' phone');
      assert.deepEqual(out.edited,[251,...ordered.slice(1)],id+' replacement');
      assert.deepEqual(out.phoneEdit,out.edited,id+' phone replacement');
      assert.deepEqual(out.restored,ordered,id+' restore');
      assert.deepEqual(out.files,[read('opening.html'),read('opening.css')],id+' exports');
    }
  });
  console.log('ok - private photo proofs, eight distinct leads, replace and restore, clean downloads');
}

async function browser() {
  fs.writeFileSync(join(root,'words.json'),JSON.stringify(words));
  const images={light:()=>0xffffff,night:()=>0x030916,weave:(x,y)=>((x>>3)+(y>>3))%2?0xffffff:0x030303};
  for(const [name,color]of Object.entries(images))fs.writeFileSync(join(root,name+'.png'),picture(193,137,color));
  await embedded();
  const dark=await draw('night'),light=await draw('light');
  const middle=await draw('weave','horizon','mid-left');
  const shade=middle('opening.css').split('/* Match these words')[1];
  assert.match(shade,/(radial|linear)-gradient/);
  assert.doesNotMatch(shade,/::before/);
  // Only the optional action may use the first pseudo-element.
  for(const line of middle('opening.css').split('\n'))if(line.includes('::before'))assert(line.includes('.ts-button'));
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
async function localOrder() {
  const calls=[];
  const files=['oak','pine','ash','maple','ivy'];
  const select=proofPhotos([{lead:2},{lead:3}],[{still:'B'},{still:'C'}],files,async file=>{
    calls.push(file);
    return {src:file.toUpperCase()};
  });
  const primary='<div class="work"></div>',pair=primary+'<div class="other"></div>';
  assert.equal(await select({id:'manifest'},''),undefined);
  assert.deepEqual(await select({id:'cinema',lead:2},primary),['B']);
  assert.deepEqual(calls,[]);
  assert.deepEqual(await select({id:'salon',lead:3},pair),['C','OAK']);
  assert.deepEqual(await select({id:'proofs',lead:2},primary),['B','OAK','C','MAPLE']);
  assert.deepEqual(await select({id:'sampler',lead:2},pair),['B','OAK','C','MAPLE']);
  assert.deepEqual(await select({id:'dispatch',lead:2},pair),['B','OAK','C']);
  assert.deepEqual(await select({id:'foldout',lead:2},null,1),['B']);
  assert.deepEqual(await select({id:'horizon',lead:3},null,4),['C','OAK','B','MAPLE']);
  assert.deepEqual(calls,['oak','maple']);
}
try{
  plain();
  await localOrder();
  if(!process.argv.includes('--no-browser'))await browser();
}finally{
  fs.rmSync(root,{recursive:true,force:true,maxRetries:3});
}

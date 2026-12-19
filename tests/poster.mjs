// node tests/poster.mjs [--no-browser]. Use an offline browser for real glyph
// metrics, custom cutouts, editor changes and pixel checks of exported HTML.
import { inlineProgram } from './lib/inline-program.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runCheck } from './run-check.mjs';
import { unpack } from './stored-zip.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { drawings } from '../skills/taste-skill/scripts/lib/mascot-routes.mjs';
import { face, collect } from '../skills/taste-skill/scripts/lib/poster-source.mjs';
import { guard, contact } from '../skills/taste-skill/scripts/lib/poster-fit.mjs';
import { forms, compose, pathOrder } from '../skills/taste-skill/scripts/lib/poster-engine.mjs';
import { press, posterCSS, webPrint } from '../skills/taste-skill/scripts/lib/poster-page.mjs';
import { wording, printContrast } from '../skills/taste-skill/scripts/lib/poster-words.mjs';

const file=p=>fileURLToPath(new URL('../skills/taste-skill/'+p,import.meta.url));
const dir=resolve(process.env.TASTE_SKILL_TMP||tmpdir());
const root=fs.mkdtempSync(join(dir,'taste-press-'));
const read=(...parts)=>fs.readFileSync(join(root,...parts),'utf8');
const save=(name,data)=>fs.writeFileSync(join(root,name),data);
const cli=async(args,status=0)=>{
  const result=await runCheck([file('scripts/poster.mjs'),...args],root,45000);
  assert.equal(result.status,status,[...args,result.error,result.stderr].join(' '));
  return result.stdout+result.stderr;
};
const safe=html=>{
  assert(!html.includes(root));
  assert.equal(html.split('</script>').length,2);
  const source=inlineProgram(html);
  new Script(source);
  const hash=createHash('sha256').update(source).digest('base64');
  assert(html.includes("default-src 'none'; script-src 'sha256-"+hash+"'"));
  assert(html.includes("form-action 'none'"));
  assert(!/innerHTML|new Function\(|eval\(|<script [^>]*src=/.test(html));
};
const arg=['Post aus Wien','--figure','hoopoe','--seed','8','--weight','620','--json'];
const options=face();

async function basic(){
  const {font,license}=options;
  assert(license.includes('Copyright 2020 The Anybody Project Authors')&&license.includes('SIL OPEN FONT LICENSE'));
  const woff=Buffer.from(font.split(',')[1],'base64');
  assert.equal(createHash('sha256').update(woff).digest('hex'),
    '041c675622919a7a380210851ecb00be81458a886441dab13269e1339b492354');
  assert.deepEqual(wording('  A\u0308pfel   für zwei ',480),{words:['Äpfel','für','zwei'],weight:480});
  assert.equal(printContrast('a','b',()=>4.599),4.59);
  assert.throws(()=>printContrast('a','b',()=>4.499));
  for(const s of [' ','🦋','a\u00ad','?','a '.repeat(10),'m'.repeat(65)])assert.throws(()=>wording(s,650));
  for(const k of [1,279,841,500.2,'420px'])assert.throws(()=>wording('Anything',k));
  assert.equal(new Set(Array.from({length:500},(_,i)=>pathOrder(i).order[0])).size,Object.keys(forms).length);
  // A diagonal upper edge permits real nesting unavailable to a rectangle.
  const cols=Array.from({length:20},(_,i)=>[i,20]),rows=cols.map((_,i)=>[0,i+1]);
  const fence=guard({cols,rows,w:20,h:20});
  const line={parts:[{shape:{cols:[[0,1],[0,2]],rows:[[0,2],[1,2]]},x:0,y:0}]};
  assert(contact(fence.cols,line,1,16,true,true)>10);
  assert(contact(fence.cols,line,1,0,true,true)<0);
  assert(contact(fence.rows,line,1,17,false,false)>15);
  assert.equal(contact(fence.rows,line,1,30,false,false),-Infinity);
  assert((await cli(['--help'])).includes('--weight'));
  save('bad.json','{"_private_":');
  for(const bad of [
    [],['Bad'],['Bad','--figure','unknown'],['Bad','--figure','__proto__'],['Bad','--drawing','bad.json'],
    ['Bad','--image','https://invalid.example/1.png'],[...arg,'--name','../out'],[...arg,'--name','nul'],
    [...arg,'--form','toString'],[...arg,'--image','bad.json'],[...arg,'--ink','ffffff','--paper','eeeeee'],
    [...arg,'--alt','bad'],[...arg,'--paper','abcdef;'],['X','--figure','atlas','--seed','4294967296']
  ])assert(!(await cli(bad,1)).includes('_private_'));
  assert(!fs.existsSync(join(root,'.taste-skill')));
  console.log('ok - font bytes and notice, bounds, contour fit, seed reach and rejected input');
}

async function make(){
  const result=JSON.parse(await cli(arg));
  assert.equal(result.form,'step');
  assert.deepEqual(new Set(result.variants),new Set(Object.keys(forms)));
  assert(result.contrast>=4.5&&result.frames>30);
  const other=JSON.parse(await cli(arg));
  assert.notEqual(result.folder,other.folder);
  for(const name of result.files)assert.equal(read(result.folder,name),read(other.folder,name));
  const html=read(result.folder,'poster.html');
  assert.equal(html.match(/<h1/g).length,1);
  assert(html.includes('<span>Post</span> <span>aus</span> <span>Wien</span>'));
  assert.equal(read(result.folder,'OFL.txt'),options.license);
  for(const page of ['index.html','example.html'])safe(read(result.folder,page));
  const guide=fs.readFileSync(file('subskills/character/drawing.md'),'utf8');
  const tin=JSON.parse(guide.match(/\x60{3}json\s+([\s\S]*?)\x60{3}/)[1]);
  save('tin.json',JSON.stringify(tin));
  const own=JSON.parse(await cli(['Bits & pieces','--drawing','tin.json','--seed','5','--json']));
  safe(read(own.folder,'index.html'));
  assert.equal(own.frames,(tin.frames?.at(-1)??44)+1);
  console.log('ok - seeded repeat, nine arrangements, standalone files and custom drawing');
  return result;
}

const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function open(tab,path){
  const url=pathToFileURL(join(root,path)).href;
  const loaded=await tab.call('Page.navigate',{url});
  assert(!loaded.errorText);
  for(let i=0;i<200;i++){
    try{
      if(await tab.evaluate(url=>location.href===url&&document.readyState==='complete'&&
        !!document.querySelector('.ts-poster__stage'),url)){
        await tab.evaluate(async()=>{
          await document.fonts.ready;
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        });
        return;
      }
    }catch{ /* navigation */ }
    await wait(20);
  }
  assert.fail('Could not open '+path);
}

const resize=(tab,width,height=900)=>tab.call('Emulation.setDeviceMetricsOverride',{
  width,height,deviceScaleFactor:1,mobile:width<600
});
async function editor(tab,scene){
  await resize(tab,1360);
  await open(tab,join(scene.folder,'index.html'));
  for(const w of [300,320,390,575,640,641,769,850,851,921,1200,1440]){
    await resize(tab,w,785);
    const issues=await tab.evaluate(async()=>{
      const el=id=>document.getElementById(id);
      const issues=[];
      for(const size of el('sizes').children){
        size.click();
        await new Promise(r=>requestAnimationFrame(r));
        for(const button of el('choices').children){
          button.click();
          const stage=document.querySelector('[data-set]');
          if(button.getAttribute('aria-pressed')!=='true'||!stage)issues.push([button.value,size.value]);
          if(document.documentElement.scrollWidth>innerWidth+1)issues.push('overflow');
        }
      }
      return issues;
    });
    assert.deepEqual(issues,[],'preview width '+w+' '+JSON.stringify(issues.slice(0,4)));
  }
  const check=await tab.evaluate(async()=>{
    const el=id=>document.getElementById(id),tick=()=>new Promise(r=>setTimeout(r,25));
    const blobs=[],names=[];
    URL.createObjectURL=b=>{blobs.push(b);return 'blob:local';};
    HTMLAnchorElement.prototype.click=function(){names.push(this.download);};
    el('reset').click();
    await tick();
    el('save').click();
    const update=(k,v)=>{el(k).value=v;el(k).dispatchEvent(new Event('input'));};
    const asserts=[];
    update('title','🦋');el('set').click();await tick();
    asserts.push(el('save').disabled&&el('status').textContent.includes('Latin'));
    update('title','Äpfel & <b>Birnen</b>');
    update('weight',745);
    asserts.push(el('save').disabled);
    el('set').click();
    for(let i=0;i<100&&el('save').disabled;i++)await tick();
    asserts.push(!el('save').disabled,!el('proof').querySelector('b'));
    const status=el('status').textContent;
    update('ink','#fafafa');update('paper','#ffffff');
    asserts.push(el('save').disabled);
    update('ink','#141441');update('paper','#edd8a3');
    asserts.push(!el('save').disabled);
    const first=el('proof').querySelector('svg').outerHTML;
    el('motion').click();await tick();
    asserts.push(first!==el('proof').querySelector('svg').outerHTML);
    el('save').click();
    const items=await Promise.all(blobs.map(b=>new Promise(r=>{
      const reader=new FileReader();reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(b);
    })));
    return {asserts,names,items,status};
  });
  assert(check.asserts.every(Boolean),JSON.stringify([check.asserts,check.status]));
  assert.equal(check.names.length,2);
  const [same,edited]=check.items.map(s=>unpack(Buffer.from(s,'base64')));
  for(const [name,value] of Object.entries(same))assert(value===read(scene.folder,name),'different '+name);
  assert(edited['poster.css'].includes('#141441')&&edited['poster.css'].includes('"wght" 745'));
  assert(edited['poster.html'].includes('&lt;b&gt;Birnen&lt;/b&gt;'));
  const sample=edited['example.html'];
  safe(sample);
  save('changed.html',sample);
  await open(tab,'changed.html');
  const result=await tab.evaluate(async()=>{
    const title=document.querySelector('h1'),button=document.querySelector('button');
    const start=actor.frame;
    button.click();await Promise.resolve();
    return [!!document.querySelector('[data-set]'),title.textContent,start,actor.frame,actor.end];
  });
  assert.deepEqual(result,[true,'Äpfel & <b>Birnen</b>',0,scene.frames-1,scene.frames-1]);
  console.log('ok - 324 layout switches, contrast guard, live typesetting and both local exports reopened');
}

// Render the actual exported text and moving picture separately at the
// same origin. Superimpose all playback frames before taking the second
// screenshot. Neither mask uses the fitting routine or its measurements.
async function pixels(tab,path,width,animated) {
  await resize(tab,width,1536);
  await open(tab,path);
  const surface=await tab.evaluate(animated=>{
    const stage=document.querySelector('[data-set]');
    if(!stage)return null;
    document.body.style.cssText='display:block;background:transparent;min-height:0';
    document.querySelector('.ts-poster').style.background='transparent';
    document.querySelector('button')?.setAttribute('hidden','');
    const art=document.querySelector('.ts-poster__art');
    let frames=1;
    if(animated){
      const svg=art.querySelector('svg');
      svg.style.cssText='position:absolute;inset:0';
      frames=actor.end+1;
      for(let f=0;f<actor.end;f++){
        actor.seek(f);
        art.append(svg.cloneNode(true));
      }
      actor.seek(actor.end);
    }
    art.style.visibility='hidden';
    const box=stage.getBoundingClientRect();
    return {frames,x:box.x,y:box.y,width:box.width,height:Math.ceil(box.height)};
  },animated);
  assert(surface,path+' should fit at '+width);
  assert.equal(surface.width,width);
  assert.equal(surface.x,0);
  assert.equal(surface.y,0);
  assert(surface.height<1500);
  const shot=async()=>(await tab.call('Page.captureScreenshot',{
    format:'png',clip:{x:0,y:0,width,height:surface.height,scale:1}
  })).data;
  const text=await shot();
  await tab.evaluate(()=>{
    document.querySelector('.ts-poster__text').style.visibility='hidden';
    document.querySelector('.ts-poster__art').style.visibility='visible';
  });
  const image=await shot();
  const stats=await tab.evaluate(async({text,image})=>{
    async function read(data){
      const img=new Image();
      img.src='data:image/png;base64,'+data;
      await img.decode();
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
      const w=canvas.width=img.width,h=canvas.height=img.height;
      ctx.drawImage(img,0,0);
      return {data:ctx.getImageData(0,0,w,h).data,w,h};
    }
    const {w,h,data:a}=await read(text),{data:b}=await read(image);
    let type=0,art=0,crop=0,touch=0;
    for(let i=0;i<w*h;i++){
      const label=a[4*i+3]>16,media=b[4*i+3]>16;
      if(!label&&!media)continue;
      if(i%w<2||i%w>w-3||i<2*w||i>=(h-2)*w){crop++;continue;}
      if(media)art++;
      if(!label)continue;
      type++;
      for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)
        if(b[(i+dy*w+dx)*4+3]>16)touch++;
    }
    return {art,type,crop,touch};
  },{text,image});
  assert(stats.type>130&&stats.art>160,JSON.stringify(stats));
  assert.equal(stats.crop,0,path+' clipped at '+width+' '+JSON.stringify(stats));
  assert.equal(stats.touch,0,path+' too close at '+width+' '+JSON.stringify(stats));
  return surface.frames;
}

async function coverage(tab){
  const cases=[
    ['hoopoe','Post aus Wien','ledge'],['shell','What’s inside?','breath'],
    ['bellows','Weekend music club','bend'],['moth','Üben mit Äpfeln','fall'],
    ['atlas','Take a closer look','back'],['mole','Little detectives','arc']
  ];
  let count=0,total=0;
  const used=new Set(),todo=[];
  for(const [id,title,form] of cases){
    const art=drawings().find(e=>e.art.id===id).art;
    const data=await collect(tab,{art,...wording(title,650),font:options.font});
    const rows=compose(data,11);
    for(const row of rows){
      used.add(row.key);
      for(const view of row.views){
        assert(view.size>34&&view.size<600);
        assert.equal(view.pieces.length,data.words.length);
      }
    }
    const pick=rows.find(c=>c.key===form);
    assert(pick,id+' '+form);
    const files=webPrint(press(data,options),posterCSS(pick.views,data.weight),'#182234','#ecf5f4');
    const name=id+'.html';
    save(name,files['example.html']);
    todo.push({name,expected:data.picture.frames});
  }
  for(const {name,expected} of todo){
    for(const w of [320,768,1280]){
      const frames=await pixels(tab,name,w,true);
      assert.equal(frames,expected);
      total+=frames;count++;
    }
  }
  assert.deepEqual(used,new Set(Object.keys(forms)));
  console.log('ok - '+count+' pairs of actual masks, '+total+' moving frames, no clipped ink or contact within two pixels');
}

// This asymmetric test shape has empty corners. The full photo has none.
async function stills(tab){
  const [cutout,flat]=await tab.evaluate(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=540;canvas.height=380;
    const c=canvas.getContext('2d');
    c.fillStyle='#13567a';
    c.beginPath();c.moveTo(20,360);c.lineTo(298,12);c.lineTo(520,360);c.fill();
    const cutout=canvas.toDataURL('image/png');
    c.globalCompositeOperation='destination-over';
    c.fillStyle='#a2dfcf';c.fillRect(0,0,540,380);
    return [cutout,canvas.toDataURL('image/jpeg')].map(x=>x.split(',')[1]);
  });
  const alt='Mehr Licht. "/><script>alert(1)</script>';
  for(const [name,bytes] of [['triangle.png',cutout],['print.jpg',flat]]){
    save(name,Buffer.from(bytes,'base64'));
    const data=JSON.parse(await cli(['Höhe & Breite','--image',name,'--alt',alt,'--seed','48','--json']));
    const report=read(data.folder,'index.html');
    safe(report);
    assert(!report.includes(name));
    const page=read(data.folder,'example.html');
    safe(page);
    assert(page.includes('data:image/webp;base64,'));
    assert.equal(data.frames,1);
    assert(!data.files.includes('character.js'));
    for(const w of [390,960])await pixels(tab,join(data.folder,'example.html'),w,false);
    assert.equal(await tab.evaluate(()=>document.querySelector('img').alt),alt);
    await open(tab,join(data.folder,'index.html'));
    assert.deepEqual(await tab.evaluate(()=>[document.getElementById('motion').hidden,
      document.querySelectorAll('script').length,document.querySelector('#proof img').alt]),[true,1,alt]);
  }
  console.log('ok - transparent and flat stills, literal alt text, no local source paths');
}

async function accessibility(tab,scene){
  const path=join(scene.folder,'example.html');
  await resize(tab,1200);
  await open(tab,path);
  const ax=await tab.call('Accessibility.getFullAXTree');
  const headings=ax.nodes.filter(n=>!n.ignored&&n.role.value==='heading');
  assert.equal(headings.length,1);
  assert.equal(headings[0].name.value.replace(/\s+/g,' '),'Post aus Wien');
  for(const width of [240,287,288,319,390,575,576,767,959,960,1439,1800]){
    await resize(tab,width);
    const {set,overflow}=await tab.evaluate(async()=>{
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      return {set:!!document.querySelector('[data-set]'),overflow:document.documentElement.scrollWidth>innerWidth};
    });
    assert.equal(overflow,false,'overflow at '+width);
    assert.equal(set,width>=288,'fit at '+width);
  }
  const fallback=await tab.evaluate(async()=>{
    const set=()=>!!document.querySelector('[data-set]');
    const title=document.querySelector('h1'),word=title.firstElementChild;
    const result=[];
    word.style.setProperty('letter-spacing','.18em','important');
    typeset.refresh();result.push(set());
    word.style.removeProperty('letter-spacing');
    typeset.refresh();result.push(set());
    word.textContent='Other';await Promise.resolve();result.push(set());
    word.textContent='Post';await Promise.resolve();result.push(set());
    typeset.destroy();result.push(set(),title.textContent);
    return result;
  });
  assert.deepEqual(fallback,[false,true,false,true,false,'Post aus Wien']);
  const html=read(path);
  save('nofont.html',html.replace(/@font-face\{[^}]*\}/,''));
  await open(tab,'nofont.html');
  assert.deepEqual(await tab.evaluate(()=>[!!document.querySelector('[data-set]'),
    document.querySelector('h1').textContent]),[false,'Post aus Wien']);
  console.log('ok - heading, narrow widths, spacing overrides, late content edits, teardown and missing font');
}

async function verify(scene){
  await pictureLab(async tab=>{
    await tab.call('Page.enable');
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await tab.call('Emulation.setDefaultBackgroundColorOverride',{color:{r:0,g:0,b:0,a:0}});
    await coverage(tab);
    await editor(tab,scene);
    await accessibility(tab,scene);
    await stills(tab);
  });
}

try{
  await basic();
  if(!process.argv.includes('--no-browser'))await verify(await make());
}finally{
  if(dirname(root)===dir)fs.rmSync(root,{recursive:true,force:true,maxRetries:3});
}

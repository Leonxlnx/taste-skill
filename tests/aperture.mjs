// node tests/aperture.mjs [--no-browser]. Generate every image from scratch.
import { inlineProgram } from './lib/inline-program.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { runCheck } from './run-check.mjs';
import { picture, sentinel } from './fixture-picture.mjs';
import { aperture } from '../skills/taste-skill/scripts/lib/aperture-mask.mjs';
import { settings, flags as replay } from '../skills/taste-skill/scripts/lib/aperture-command.mjs';
import { plateFiles, plateCSS, expose } from '../skills/taste-skill/scripts/lib/aperture-plate.mjs';
import { editor } from '../skills/taste-skill/scripts/lib/aperture-studio.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-aperture-'));
const script=fileURLToPath(new URL('../skills/taste-skill/scripts/aperture.mjs',import.meta.url));
const alt='"><b>Fenster</b></script><img src=x onerror=alert(1)> & 枠';
async function run(args,status=0){
  const r=await runCheck([script,...args],root,60000);
  assert.equal(r.status,status,[...args,r.error,r.stderr].join(' '));
  return status===0?r.stdout:r.stderr;
}
const { cut }=aperture();
function canvas(w,h,fn){
  const data=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const c=fn(x,y);
    data.set(Array.isArray(c)?c:[c,c,c,255],4*(y*w+x));
  }
  return {width:w,height:h,data};
}
function bottleCuts(){
  // Same pack on both sides, a coloured reflection attached to the foot.
  const source=(side=1,shape='straight')=>canvas(220,300,(x,y)=>{
    if(y<18||y>=282)return 248;
    let r=shape==='box'?45:y<66?16:y<95?16+y-66:45;
    const u=x-109.5-(shape==='lean'?Math.round((y-18)*.06):0);
    if(shape==='gap'&&y>166&&y<171)return 248;
    if(Math.abs(u)<r)return y>130&&y<206?[40,155,227,255]:20;
    if(shape==='handle'&&y>110&&y<175&&u>0&&u<79)return 30;
    if(y>=263&&y<277&&u*side>0&&u*side<77)return 63;
    if(shape==='both'&&y>=271&&y<279&&u*side<0&&u*side>-70)return 63;
    if(shape==='other'&&x<18&&x>3&&y>180&&y<272)return 25;
    return 248;
  });
  const clean=cut(source(0),{mode:'studio',largest:true});
  for(const sign of [-1,1]){
    for(const shape of ['straight','other']){
      const image=source(sign,shape);
      const studio=cut(image,{mode:'studio',largest:true});
      const {mask,report}=cut(image,{mode:'bottle'});
      assert.equal(report.mode,'bottle');
      assert(report.largest&&report.parts===1);
      assert.equal(report.trimmed,sign>0?'right':'left');
      assert(report.review.some(s=>s.includes('--mode studio')));
      assert(mask.every((p,i)=>p<=studio.mask[i]));
      assert(mask.every((p,i)=>Math.floor(i/220)<253?p===studio.mask[i]:true));
      assert(report.percent<studio.report.percent);
      assert(Math.abs(report.percent-clean.report.percent)<.08);
      assert.deepEqual(report.bounds,clean.report.bounds);
    }
    for(const shape of ['box','lean','gap','handle','both']){
      const image=source(sign,shape);
      const studio=cut(image,{mode:'studio',largest:true});
      const {mask,report}=cut(image,{mode:'bottle'});
      assert.equal(report.trimmed,undefined,shape);
      assert.deepEqual(mask,studio.mask,shape);
    }
    const edge=cut(source(sign),{mode:'bottle',box:sign<0?[20,0,100,100]:[0,0,80,100]});
    assert.equal(edge.report.trimmed,undefined);
  }
  assert.deepEqual(cut(source(0),{mode:'bottle'}).mask,clean.mask);
  assert(!cut(source(0),{mode:'bottle'}).report.trimmed);
}

function masks(){
  const blank=canvas(400,200,()=>0);
  assert.equal(cut(blank).report.bounds,null);
  assert.equal(cut(canvas(5,5,()=>[255,255,255,0])).report.bounds,null);
  // A light paper label crosses the dark glass. Its luminance alone
  // would split the bottle into two pieces. Ignore a neutral cast shadow.
  const bottle=canvas(180,240,(x,y)=>x>44&&x<131&&y>35&&y<220?
    y>90&&y<180?[242,184,30,255]:20:y>=210&&y<220&&x>55&&x<169?184:246);
  const clipped=cut(bottle,{mode:'studio',largest:true});
  assert.equal(clipped.report.mode,'studio');
  assert.equal(clipped.report.parts,1);
  assert.equal(clipped.mask[180*125+65],255);
  assert.equal(clipped.mask[180*215+143],0);
  assert(clipped.report.bounds[1]<.16&&clipped.report.bounds[3]>.9);
  const dark=canvas(80,60,(x,y)=>x>21&&x<59&&y>4&&y<55?223:18);
  assert.equal(cut(dark,{mode:'studio'}).mask[30*80+39],255);
  for(const sample of [blank,canvas(3,1,()=>[70,80,74,0]),canvas(1,1,()=>252)])
    assert.equal(cut(sample,{mode:'studio'}).report.bounds,null);
  assert.equal(cut(bottle,{mode:'studio',box:[51,51,51.0001,51.0001]}).report.bounds,null);
  const lights=canvas(400,200,(x,y)=>x>=60&&x<340&&y>=22&&y<180&&x%60<40&&y%64<48?244:14);
  const basic=cut(lights);
  assert.equal(basic.report.mode,'light');
  assert.equal(basic.report.parts,15);
  assert.deepEqual(basic.report.bounds,[.15,.11,.85,.88]);
  assert.equal(cut(lights,{omit:[[20,19],[63,39]]}).report.parts,13);
  assert.equal(cut(lights,{largest:true}).report.parts,1);
  assert.equal(cut(lights,{box:[0,0,45,95]}).report.parts,6);
  assert.equal(cut(lights,{sample:[21,14],level:10}).report.parts,15);
  const ring=canvas(160,160,(x,y)=>{
    const d=Math.hypot(x-80,y-80);
    return d<64&&d>36?0:255;
  });
  assert.equal(cut(ring,{fill:'none'}).mask[80*161],0);
  assert.equal(cut(ring,{fill:'holes'}).mask[80*161],255);
  const U=canvas(100,100,(x,y)=>x>=16&&x<84&&y>=16&&y<84&&(y>70||x>70||x<30)?230:10);
  assert.equal(cut(U).mask[5050],0);
  const closed=cut(U,{fill:'hull'});
  assert.equal(closed.mask[5050],255);
  assert.equal(closed.mask[1515],0);
  assert.equal(closed.mask[8383],255);
  const test=canvas(100,100,(x,y)=>x<20?[241,30,85,255]:y<50?[118,160,29,255]:[90,176,120,255]);
  const match=cut(test,{sample:[12,12],level:35});
  assert.equal(match.report.mode,'sample');assert.equal(match.report.parts,1);
  assert.equal(match.mask[5050],0);assert.equal(match.mask[5010],255);
  // No bleed across scan rows. Preserve empty space outside the chosen box.
  for(let n=1;n<40;n++){
    const box=[n,40,64,78];
    const c=cut(canvas(173,96,(x,y)=>(x*9+y*73+n*3)%256),{box,fill:['holes','hull','none'][n%3],level:n*5});
    assert(c.mask.every((v,i)=>!v||v===255&&i%173>=Math.floor(1.73*n)&&i%173<111&&i>=38*173&&i<75*173));
  }
}
function inspect(html){
  assert(!html.includes(sentinel)&&!html.includes(alt)&&!html.includes(root));
  assert.equal(html.split('</script>').length,2);
  assert(!html.includes('innerHTML'));
  const code=inlineProgram(html);
  new Script(code);
  const digest=createHash('sha256').update(code).digest('base64');
  assert(html.includes("script-src 'sha256-"+digest+"'"));
  assert(html.includes("form-action 'none'"));
}
function generated(){
  const src='data:image/webp;base64,QQ==';
  const data={w:4,h:3,alt,mask:'data:image/png;base64,QQ==',src,paper:'#123456',report:{bounds:[0,0,.7,1],percent:55}};
  const js='('+expose.toString()+')();\n';
  const {standalone,files}=plateFiles(data,plateCSS,js);
  const html=standalone();
  assert(html.includes(src));
  assert(html.includes('&lt;/script&gt;'));
  assert(!html.includes(alt));
  assert.equal(html.split('</script>').length,2);
  new Script(files['aperture.js']);
  assert(!files['cutout.html'].includes(alt));
  assert.equal(files['mask.css'].split(data.mask).length,2,'shared mask');
  for(const report of [{bounds:null,percent:0},{bounds:[0,0,1,1],percent:100}]){
    const plain=plateFiles({...data,report},plateCSS,js);
    assert(!plain.files['cutout.html']&&!plain.files['mask.css']);
  }
  inspect(editor(data,plateCSS,js));
}
async function browserTest(html,sample,box){
  const b=startChrome({args:['--disable-gpu','--disable-webgl','--disable-extensions','--disable-background-networking']});
  try {
    await b.ready;
    const errs=[];
    b.on(({method,params})=>{
      if(method==='Runtime.exceptionThrown')errs.push(params.exceptionDetails);
      if(method==='Network.requestWillBeSent'&&/^https?:/.test(params.request.url))errs.push(params.request.url);
    });
    async function open(html){
      const tab=await openTab(b);
      await tab.call('Runtime.enable');
      await tab.call('Network.enable');
      await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
      const {frameTree}=await tab.call('Page.getFrameTree');
      await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
      const ready=await tab.evaluate(async()=>{
        for(let i=0;i<80;i++){
          await new Promise(r=>requestAnimationFrame(r));
          if(document.querySelector('taste-aperture[data-ts-open]'))return true;
        }
        return false;
      });
      assert(ready,'no picture '+JSON.stringify(errs).slice(0,320));
      return tab;
    }
    const tab=await open(html);
    const resize=(t,width,height=900)=>t.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
    for(const width of [1440,1060,895,890,550,390,320]){
      await resize(tab,width);
      const result=await tab.evaluate(async()=>{
        const el=id=>document.getElementById(id);
        const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const issues=[];
        for(const layout of ['wide','tall']){
          el(layout).click();await frame();
          if(document.documentElement.scrollWidth>innerWidth+2)issues.push('horizontal overflow');
          if(el('save').disabled||!el('count').textContent.startsWith('12 pieces'))issues.push(el('count').textContent);
          for(const k of [0,280,500,980,1000,320,0]){
            el('progress').value=k;el('progress').dispatchEvent(new Event('input'));
            await frame();
            const p=el('image'),m=p.nextElementSibling;
            const a=p.getBoundingClientRect(),b=m.getBoundingClientRect();
            if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.width-b.width)>.1)issues.push('edges');
            if(Math.abs(a.width/a.height-p.naturalWidth/p.naturalHeight)>.002)issues.push('stretched');
            if(k===0&&getComputedStyle(p).opacity!=='0'||k===1000&&getComputedStyle(p).opacity!=='1')issues.push('end state');
            if(!getComputedStyle(m).maskImage.startsWith('url("data:image/png;'))issues.push('mask');
          }
        }
        return issues;
      });
      assert.deepEqual(result,[],width+'px');
    }
    const saved=await tab.evaluate(async()=>{
      const el=id=>document.getElementById(id);
      const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      el('mode').value='studio';el('mode').dispatchEvent(new Event('change'));
      await frame();
      if(!el('flags').textContent.includes('--mode studio')||el('what').textContent!=='Separation')return 'studio selector';
      el('mode').value='bottle';el('mode').dispatchEvent(new Event('change'));
      await frame();
      if(!el('flags').textContent.includes('--mode bottle')||!el('largest').checked||
        !el('largest').disabled||el('what').textContent!=='Separation')return 'bottle selector';
      el('undo').click();await frame();
      if(el('largest').disabled||el('mode').value!=='studio')return 'bottle undo';
      el('undo').click();await frame();
      el('largest').click();await frame();
      if(!el('count').textContent.startsWith('1 piece '))return 'largest';
      el('undo').click();await frame();
      if(!el('count').textContent.startsWith('12 pieces '))return 'undo';
      el('fill').value='hull';el('fill').dispatchEvent(new Event('change'));
      await frame();
      const f=el('flags').textContent;
      if(!f.includes('--fill hull'))return 'flags';
      const original=URL.createObjectURL;
      let file;
      URL.createObjectURL=item=>{file=item;return original.call(URL,item)};
      document.addEventListener('click',e=>{if(e.target.closest('[download]'))e.preventDefault()},true);
      el('save').click();
      return file?.text();
    });
    assert(saved?.startsWith('<!doctype'),saved?.slice(0,70));
    assert(!saved.includes(alt));
    assert.equal(saved.split('</script>').length,2);
    const scene=await open(saved);
    for(const [w,h] of [[1440,900],[390,844],[720,320]]){
      await resize(scene,w,h);
      const view=await scene.evaluate(async()=>{
        const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        await wait();
        const pic=document.querySelector('img'),values=[];
        for(const t of [0,.5,1,.5,0]){
          scrollTo(0,t*(document.documentElement.scrollHeight-innerHeight));await wait();
          const b=pic.getBoundingClientRect();
          values.push([+getComputedStyle(pic).opacity,b.x,b.y,b.width,b.height]);
        }
        return {alt:pic.alt,values};
      });
      assert.equal(view.alt,alt);
      const [a,c,d,e,f]=view.values;
      assert.equal(a[0],0);assert.equal(d[0],1);assert(c[0]>0&&c[0]<1);
      assert.deepEqual(a,f);assert.deepEqual(c,e);
    }
    await scene.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    const result=await scene.evaluate(async()=>{
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const el=document.querySelector('taste-aperture');
      return {plain:!el.hasAttribute('data-ts-open'),pinned:el.closest('main').hasAttribute('data-ts-pin')};
    });
    assert.deepEqual(result,{plain:true,pinned:false});
    const cut=await openTab(b);
    await cut.call('Page.setDocumentContent',{frameId:(await cut.call('Page.getFrameTree')).frameTree.frame.id,html:sample});
    for(const width of [1440,390,320]){
      await resize(cut,width);
      const placed=await cut.evaluate(async()=>{
        const photo=document.querySelector('.ts-cut > img');
        await photo.decode();
        const a=photo.getBoundingClientRect(),p=photo.parentNode.getBoundingClientRect();
        return {alt:photo.alt,ratio:a.width/a.height,over:document.documentElement.scrollWidth>innerWidth,
          box:[(p.left-a.left)/a.width,(p.top-a.top)/a.height,(p.right-a.left)/a.width,(p.bottom-a.top)/a.height],
          mask:getComputedStyle(photo).maskImage.startsWith('url("data:image/png;')};
      });
      assert.deepEqual(placed.alt,alt);
      assert(Math.abs(placed.ratio-640/420)<.0008&&placed.mask&&!placed.over);
      assert(box.every((v,i)=>Math.abs(v-placed.box[i])<.0005),JSON.stringify(placed.box));
    }
    assert.deepEqual(errs,[]);
  } finally {await b.close()}
}
try{
  masks();bottleCuts();generated();
  const help=await run(['--help']);
  assert.match(help,/--mode studio/);
  assert.match(help,/--mode bottle/);
  assert.match(help,/--sample/);assert.match(help,/--box/);
  const file='fixture.png';
  for(const flags of [
    ['--sample','12,13','--mode','bottle'],
    ['--sample','12,13','--mode','studio'],['--mode','cold'],['--level','256'],['--box','1,0,0,5'],['--box','0,3,-2,7'],
    ['--sample','12,13','--mode','dark'],['--name','..'],['--omit','3,x'],['--paper','ffeezz'],
    ['--min','0'],['--fill','other'],['--name','LPT2'],['--alt','bad\nname']
  ])assert.match(await run([file,...flags],1),/^aperture: /);
  assert.deepEqual(readdirSync(root),[]);
  if(!process.argv.includes('--no-browser')){
    const fixture=picture(640,420,(x,y)=>x%160>=28&&x%160<132&&y%140>=24&&y%140<116?0xe0ece8:0x263344);
    writeFileSync(join(root,file),fixture);
    for(const mode of ['studio','bottle','sample','light','dark']){
      const report={mode,box:[2,4,91,99],fill:'holes',level:47,min:.09,largest:mode==='bottle',omit:[[12,20],[46,30]]};
      if(mode==='sample')report.sample=[88,12];
      const args=replay(report,'#8fd2b2').split(' ');
      const {options,paper}=settings([join(root,file),...args]);
      assert.equal(paper,'#8fd2b2');
      assert.deepEqual(options,{...report,mode:report.sample?undefined:mode,sample:report.sample});
    }
    const result=JSON.parse(await run([file,'--json','--alt',alt]));
    assert.equal(result.settings.parts,12);
    const path=join(root,result.folder);
    const read=n=>readFileSync(join(path,n),'utf8');
    assert(!read('work.html').includes(alt));
    assert(read('work.html').includes('&quot;'));
    assert.equal(result.files.length,9);
    assert(result.files.includes('cutout.html'));
    assert(!Buffer.from(read('index.html').split('data:image/webp;base64,')[1].split('"')[0],'base64').includes(Buffer.from(sentinel)));
    inspect(read('index.html'));
    const url='data:image/webp;base64,'+readFileSync(join(path,'photo.webp')).toString('base64');
    const sample='<!doctype html><style>img{max-width:100%;height:auto}'+read('mask.css')+
      '</style>'+read('cutout.html').replace('src="photo.webp"','src="'+url+'"');
    await browserTest(read('index.html'),sample,result.settings.bounds);
    const still=JSON.parse(await run([file,'--name','pack','--json','--mode','studio','--largest']));
    assert.equal(still.settings.mode,'studio');
    assert.equal(still.settings.parts,1);
    assert(still.files.includes('cutout.html'));
  }
  console.log('ok - aperture, connected light, shadow and colour, masks and offline scene'+(process.argv.includes('--no-browser')?' (static)':' in Chrome'));
}finally{
  rmSync(root,{recursive:true,force:true,maxRetries:3});
}

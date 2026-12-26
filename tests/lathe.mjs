// node tests/lathe.mjs [--no-browser]. Render an original generated packshot.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { runCheck } from './run-check.mjs';
import { picture, sentinel } from './fixture-picture.mjs';
import { bottle, profile, turnFiles } from '../skills/taste-skill/scripts/lib/lathe.mjs';
import { plateFiles } from '../skills/taste-skill/scripts/lib/aperture-plate.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';

const w=320,h=560,alt='"><b>Fenster</b></script> & 枠';
const radius=y=>y<37||y>528?0:Math.min(96,36+Math.max(0,y-131));
const rows=Array.from({length:492},(_,k)=>{
  const y=k+37,r=radius(y);
  return [y,w/2-r,w/2+r,r*2];
});
const shape=profile({w,h,rows});
assert.equal(shape.rings.length,3*161);
assert.deepEqual(profile({w,h,rows}),shape);
for(let i=0;i<shape.rings.length;i+=3){
  const [r,u,v]=shape.rings.slice(i,i+3);
  assert(u===5000&&v>0&&v<10000&&r>0&&r<2000);
  assert(!i||v>shape.rings[i-1]);
  assert(u-r*shape.aspect>0&&u+r*shape.aspect<10000);
}
const reject=bad=>assert(!profile({w,h,rows:bad}));
reject([]);reject(rows.slice(70,130));reject(rows.slice(180));
for(const [index,patch] of [[0,[0,100,220,120]],[174,null],[340,[377,134,258,123]],[290,[327,64,256,84]],[259,[296,0,320,320]]]){
  const broken=rows.slice();broken.splice(index,1,...(patch?[patch]:[]));reject(broken);
}
const stub={evaluate:async()=>({w,h,rows})};
const report={mode:'studio',largest:true,parts:1,bounds:[.2,.06,.8,.94],percent:48};
assert.deepEqual(await bottle(stub,{report}),shape);
assert.deepEqual(await bottle(stub,{report:{...report,mode:'bottle'}}),shape);
for(const change of [{mode:'light'},{largest:false},{parts:0},{parts:2}])
  assert(!await bottle(stub,{report:{...report,...change}}));

const src='data:image/webp;base64,QQ==';
const data={w,h,alt,mask:'data:image/png;base64,QQ==',src,paper:'#123456',shape,report};
const base=()=>plateFiles(data,'','').files;
const no=base();
turnFiles({...data,src:src+alt},no);
assert.deepEqual(no,base());
turnFiles({...data,shape:undefined},no);
assert.deepEqual(no,base());
const files=base();
turnFiles(data,files);
for(const key of ['turn-template.html','turn.html','turn.css','turn.js']){
  assert(files[key]&&!files[key].includes(alt));
}
assert(files['turn-template.html'].includes('&lt;/script&gt;'));
assert(!files['turn.js'].includes('Fenster'));
assert(!files['turn.js'].includes('</script>'));
new Script(files['turn.js']);
assert(files['turn.html'].includes('photo.webp'));
assert(files['turn.js'].includes('gl.drawElements('));
assert(files['turn.js'].includes(src));
assert(!files['turn.js'].includes('\r'));
console.log('ok - bottle profile, fit, exclusions, escaped caption, local mesh');

async function fromCli(root){
  const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/aperture.mjs',import.meta.url));
  const image=picture(w,h,(x,y)=>Math.abs(x-159.5)>=radius(y)?0xf8f8f8:
    y<92?0x343233:y<225||y>458?0x584221:x<160?0xeba12b:0xab2411);
  // A hard shadow is joined to one edge. The ordinary studio cut
  // keeps it, so it must not be used to construct a mesh.
  const shadow=picture(w,h,(x,y)=>Math.abs(x-159.5)<radius(y)?0x453222:
    y>=502&&y<521&&x>210&&x<308?0x55452f:0xf8f8f8);
  writeFileSync(join(root,'shade.png'),shadow);
  for(const mode of ['studio','bottle']){
    const flags=mode==='studio'?['--largest']:[];
    const raw=await runCheck([cli,'shade.png','--mode',mode,...flags,'--json'],root,65000);
    assert.equal(raw.status,0,raw.stderr);
    const result=JSON.parse(raw.stdout);
    assert.equal(result.settings.mode,mode);
    assert(result.settings.largest&&result.files.includes('cutout.html'));
    assert.equal(result.settings.trimmed,mode==='studio'?undefined:'right');
    assert.equal(result.files.includes('turn.html'),mode==='bottle');
  }
  writeFileSync(join(root,'bottle.png'),image);
  const x=await runCheck([cli,'bottle.png','--mode','studio','--largest','--json','--alt',alt],root,65000);
  assert.equal(x.status,0,x.stderr);
  const response=JSON.parse(x.stdout),folder=join(root,response.folder);
  assert(response.files.includes('turn.html'));
  const read=p=>readFileSync(join(folder,p),'utf8');
  assert(!read('turn.js').includes(alt));
  const webp=readFileSync(join(folder,'photo.webp'));
  assert(!webp.includes(Buffer.from(sentinel)));
  const url='data:image/webp;base64,'+webp.toString('base64');
  assert(read('turn.js').includes(url));
  return opt=>{
    const button='<button>View</button>';
    const para=opt==='long'?'Try it on toast. '.repeat(60):'Try it on hot toast.';
    const content=read('turn-template.html').replaceAll('<!-- Heading -->','Fresh oil')
      .replaceAll('<!-- Copy -->',para).replaceAll('</p>','</p>'+button)
      .replaceAll('</section>','<img class="tv-view" src="photo.webp" alt=""></section>')
      .replaceAll('src="photo.webp"','src="'+url+'"');
    const before=opt==='flat'?'HTMLCanvasElement.prototype.getContext=()=>null;':
      'const acquire=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return acquire.call(this,t,{...o,preserveDrawingBuffer:true})};';
    const js=opt==='still'?'':before+read('turn.js');
    return '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">'+
      '<style>body{margin:0;padding:250px 0}img{max-width:100%}'+read('mask.css')+
      read('turn.css')+'[data-taste-bottle]{--tv-top:46px}</style><body>'+content+'<script>'+js+'</script></body>';
  };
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

async function state(tab,t){
  return tab.evaluate(async target=>{
    const raf=async frames=>{while(frames-->0)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-bottle]');
    const all=s=>[...root.querySelectorAll(s)];
    const rect=n=>n.getBoundingClientRect();
    await Promise.all(all('img').map(a=>a.decode()));
    await raf(4);
    if(typeof target==='number')
      scrollTo(0,rect(root).top+scrollY-46+rect(all('section')[0]).height*(target+.5)-(innerHeight-46)*.5);
    await raf(4);
    const copy=all('.tv-copy'),c=all('canvas')[0];
    const visible=copy.filter(el=>{
      const r=rect(el);return r.bottom>46&&r.top<innerHeight&&+getComputedStyle(el).opacity>0;
    });
    let pixels=0,color=0;
    if(c){
      const gl=c.getContext('webgl2');
      const buf=new Uint8Array(c.width*c.height*4);
      gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,buf);
      for(let i=0;i<buf.length;i+=36)if(buf[i+3]){pixels++;color+=buf[i]+buf[i+1]*5}
    }
    return {
      active:root.hasAttribute('data-tv-ready'),mounted:root.hasAttribute('data-tv-mount'),
      overflow:document.documentElement.scrollWidth>innerWidth,
      linear:copy.slice(1).every((p,i)=>rect(p).top>=rect(copy[i]).bottom),
      shown:visible.map(t=>copy.indexOf(t)),
      hits:visible.map(t=>{
        const b=t.querySelector('button'),r=rect(b);
        return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===b;
      }),
      focus:copy.findIndex(a=>a.contains(document.activeElement)),
      hidden:c?.getAttribute('aria-hidden')==='true',
      still:+getComputedStyle(all('.ts-cut')[0]).opacity===1,
      caption:all('.ts-cut img')[0].alt,pixels,color
    };
  },t);
}

function fallback(s){
  assert(!s.active&&s.still&&s.linear&&!s.pixels&&!s.overflow,JSON.stringify(s));
}

async function check(browser,sample,width){
  const tab=await display(browser,sample(),width);
  const a=await state(tab,0);
  assert(a.active&&a.mounted&&a.hidden&&!a.still&&a.pixels>250&&!a.overflow,JSON.stringify(a));
  assert.equal(a.caption,alt);assert.deepEqual(a.shown,[0]);assert.deepEqual(a.hits,[true]);
  const m=await state(tab,.5);
  assert(m.pixels>250&&a.color!==m.color);
  if(width<=870)assert.equal(m.shown.length,1);
  const z=await state(tab,1);
  assert.deepEqual(z.shown,[1]);assert.deepEqual(z.hits,[true]);assert.notEqual(z.color,m.color);
  assert.equal((await state(tab,0)).color,a.color);
  for(const i of [1,0]){
    await tab.evaluate(i=>document.querySelectorAll('button')[i].focus({preventScroll:true}),i);
    const s=await state(tab);
    assert.deepEqual(s.shown,[i]);assert.equal(s.focus,i);assert.deepEqual(s.hits,[true]);
  }
  for(const [name,value] of [['prefers-reduced-motion','reduce'],['forced-colors','active']]){
    await tab.call('Emulation.setEmulatedMedia',{features:[{name,value}]});
    fallback(await state(tab,0));
    await tab.call('Emulation.setEmulatedMedia',{features:[]});
    assert((await state(tab,0)).active);
  }
  await tab.call('Emulation.setDeviceMetricsOverride',{...dimensions(width),height:446});
  fallback(await state(tab,1));
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>800?320:1300));
  const other=await state(tab,1);
  assert(other.active&&!other.overflow);
  await tab.evaluate(()=>document.querySelector('canvas').dispatchEvent(new Event('webglcontextlost')));
  fallback(await state(tab,0));
  await tab.evaluate(()=>document.querySelector('[data-taste-bottle]').dispatchEvent(new Event('taste:detach')));
  const clean=await state(tab,0);
  fallback(clean);assert(!clean.mounted);
  await tab.close();
}

if(!process.argv.includes('--no-browser')){
  const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-bottle-'));
  try{
    const sample=await fromCli(root);
    const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
    try{
      await browser.ready;
      for(const width of [1440,390,320])await check(browser,sample,width);
      for(const opt of ['flat','still','long']){
        const tab=await display(browser,sample(opt),320);
        fallback(await state(tab,0));
        await tab.close();
      }
    }finally{await browser.close()}
    console.log('ok - CLI, real WebGL pixels, reversal, keys, mobile, motion, losses and cleanup');
  }finally{rmSync(root,{recursive:true,force:true,maxRetries:3})}
}

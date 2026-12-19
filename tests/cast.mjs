// node tests/cast.mjs [--no-browser]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath,pathToFileURL } from 'node:url';
import { setTimeout as pause } from 'node:timers/promises';
import { runCheck } from './run-check.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { surface } from '../skills/taste-skill/scripts/lib/cast-shape.mjs';
import { printTools,castFonts } from '../skills/taste-skill/scripts/lib/cast-source.mjs';
import { renderCast } from '../skills/taste-skill/scripts/cast.mjs';

const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/cast.mjs',import.meta.url));
const root=fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-cast-'));
const tools=printTools();
const {recipe,files}=tools;
const run=async(args,success=true)=>{
  const out=await runCheck([cli,...args],root,60000);
  assert.equal(out.status,success?0:1,out.stderr||out.error);
  return out.stdout;
};

function inputs() {
  const fonts=castFonts();
  for(const set of fonts) {
    assert.equal(Buffer.from(set.font,'base64').toString('ascii',0,4),'wOF2');
    assert.match(set.notice,/OPEN FONT LICENSE/i);
  }
  assert.equal(recipe('  Cafe\u0301   &   Öl  ').title,'Café & Öl');
  for(const name of ['','...','one two three four','A\n','A'.repeat(25),null,'你好','abc🫧','A\u200b','A\u202e','\u0085A','\ud800',{}])
    assert.throws(()=>recipe(name));
  for(const options of [{material:'constructor'},{material:'../'},{face:'__proto__'},{face:[]},{weight:1},
    {face:'rounded',stretch:105},{face:'poster',weight:500},{width:'-0'},{width:1e10},{width:2401},
    {motion:1},{motion:true,material:'wool'},{depth:0},{light:101},{round:101},{tracking:-45},
    {color:'12fff'},{color:'red'},{paper:['f3f4f4']},{weight:[]},{tracking:'1.2'},{stretch:NaN}])
    assert.throws(()=>recipe('Pulse',options));
  let total=0;
  for(const material of Object.keys(tools.finishes))for(const face of Object.keys(tools.cuts)) {
    const input=recipe('A&B </script>"',{material,face});
    assert.deepEqual(recipe(input.title,input),input);
    const out=files(input,{w:880,h:240,still:'AA=='});
    assert.deepEqual(Object.keys(out).sort().map(k=>k.split('.').pop()),['webp','css','html']);
    assert(!out['mark.html'].includes('</script>'));
    assert.match(out['mark.html'],/&amp;B &lt;\/script&gt;&quot;/);
    assert.match(out['cast.css'],/forced-colors/);
    total++;
  }
  console.log('ok -',total,'cuts and finishes, font sources, input limits and literal words');
}

function shape() {
  const w=120,h=220,alpha=new Float32Array(w*h),depth=100,px=100;
  const tool=surface();
  assert.throws(()=>tool.relief({w,h,alpha,depth,px}),/visible/);
  for(let y=10;y<h-10;y++)for(let x=40;x<80;x++)alpha[y*w+x]=1;
  const copy=alpha.slice();
  const {nx,ny,nz,u,peak}=tool.relief({w,h,alpha,depth,px});
  assert.deepEqual(alpha,copy);
  const mid=110*w;
  assert(peak>18&&peak<23&&u[mid+60]>u[mid+46]);
  assert(nx[mid+40]<-.8&&nx[mid+79]>.8&&nz[mid+60]>.99);
  for(let i=0;i<alpha.length;i++) {
    if(!alpha[i])assert.equal(nz[i],0);
    else assert(Math.abs(Math.hypot(nx[i],ny[i],nz[i])-1)<1e-6);
  }
  for(let i=40;i<60;i++)assert(Math.abs(u[mid+i]-u[mid+119-i])<.2);
  console.log('ok - symmetric rounded stroke, normalized surface and empty mask');
}

async function command() {
  assert.match(await run(['--help']),/--material/);
  for(const bad of [[],['Love','--mov'],['Tea','Pot'],['Test','--material','../'],
    ['Tea','--width','1'],['Wool','--material','wool','--motion'],['    ']])await run(bad,false);
  assert.deepEqual(fs.readdirSync(root),[]);
}

function snapshot() {
  const el=document.querySelector('canvas:not([hidden])');
  if(!el)return null;
  const s=document.createElement('canvas');
  s.width=el.width;
  s.height=el.height;
  const g=s.getContext('2d',{willReadFrequently:true});
  g.drawImage(el,0,0);
  const {data:b}=g.getImageData(0,0,s.width,s.height);
  let hash=0,ink=0;
  for(let i=0;i<b.length;i+=4) {
    ink+=b[i+3];
    if((i&252)===0)hash=Math.imul(hash^b[i],14411);
  }
  return {hash,ink,width:s.width};
}

async function live() {
  const args=['Björk','--motion','--tracking=-5','--width','1200','--json'];
  const first=JSON.parse(await run(args));
  const folder=join(root,first.folder);
  const webp=fs.readFileSync(join(folder,first.image));
  assert.equal(webp.toString('ascii',8,12),'WEBP');
  assert.equal(first.bytes,webp.length);
  assert(first.bytes<200000&&first.scriptBytes<135000);
  const motion=fs.readFileSync(join(folder,first.script),'utf8');
  assert.doesNotMatch(motion,/Björk|new Function|fetch\(|eval\(/);
  const proof=pathToFileURL(join(folder,'proof.html')).href;
  const other=JSON.parse(await run(['Sound','--json','--width','920']));
  assert.notEqual(other.folder,first.folder);
  assert(!other.script);
  assert.deepEqual(fs.readFileSync(join(folder,first.image)),webp);
  await pictureLab(async({call,evaluate})=>{
    const wait=async accepts=>{
      for(let i=0;i<125;i++) {
        const sample=await evaluate(snapshot);
        if(accepts(sample))return sample;
        await pause(40);
      }
      assert.fail('Timed out waiting for lettering');
    };
    for(const [material,face] of [['lacquer','rounded'],['wool','condensed'],['glass','poster']]) {
      const o=recipe('Röhre',{material,face,width:925});
      const result=await renderCast({call,evaluate},o);
      assert(result.w>820&&result.w<=925&&result.h>150);
      assert.equal(Buffer.from(result.still,'base64').toString('ascii',8,12),'WEBP');
      assert(!result.assets);
    }
    const size=width=>call('Emulation.setDeviceMetricsOverride',{width,height:700,mobile:width<600,deviceScaleFactor:1});
    const media=(reduce,forced)=>call('Emulation.setEmulatedMedia',{features:[
      {name:'prefers-reduced-motion',value:reduce},{name:'forced-colors',value:forced}
    ]});
    const heading=async()=>{
      const ax=await call('Accessibility.getFullAXTree');
      assert.deepEqual(ax.nodes.filter(v=>v.role.value==='heading').map(v=>v.name.value),['Björk']);
      assert(await evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    };
    await call('Page.enable');
    await size(1080);
    await call('Page.navigate',{url:proof});
    const start=await wait(r=>r?.ink>0);
    assert(start.width>950);
    await heading();
    const move=(x,y)=>call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});
    await move(108,340);
    const lit=await wait(r=>r&&r.hash!==start.hash);
    assert.equal(lit.ink,start.ink);
    await move(2,2);
    assert.deepEqual(await wait(r=>r?.hash===start.hash),start);
    await size(360);
    const small=await wait(r=>r?.ink>0&&r.width<=360);
    assert(small.width>=318);
    await heading();
    await media('reduce','none');
    await wait(r=>!r);
    assert(await evaluate(()=>{
      const i=document.querySelector('img');
      return i.complete&&i.naturalWidth>0&&getComputedStyle(i).opacity==='1';
    }));
    await heading();
    await media('no-preference','active');
    assert(await evaluate(()=>getComputedStyle(document.querySelector('img')).display==='none'));
    await heading();
    await media('no-preference','none');
    await wait(r=>r?.ink>0);
    await call('Page.addScriptToEvaluateOnNewDocument',{source:'globalThis.Worker=undefined;'});
    await call('Page.navigate',{url:proof+'?static'});
    for(let i=0;i<100;i++) {
      if(await evaluate(()=>location.search==='?static'&&document.readyState==='complete'))break;
      await pause(40);
    }
    assert.deepEqual(await evaluate(()=>[
      location.search,typeof window.Worker,!!document.querySelector('canvas'),document.querySelector('img')?.naturalWidth>0
    ]),['?static','undefined',false,true]);
    await heading();
  });
  console.log('ok - four materials, real pointer movement and exact return, phone resizing, text name, static and system modes');
}

try {
  inputs();
  shape();
  await command();
  if(!process.argv.includes('--no-browser'))await live();
} finally { fs.rmSync(root,{recursive:true,force:true}); }

// node tests/ink.mjs [--no-browser]
import { inlineProgram } from './lib/inline-program.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { picture,sentinel } from './fixture-picture.mjs';
import { inkScreen } from '../skills/taste-skill/scripts/lib/ink-screen.mjs';
import { inkSource } from '../skills/taste-skill/scripts/lib/ink-source.mjs';
import { inkBoard } from '../skills/taste-skill/scripts/lib/ink-board.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { bundle } from '../skills/taste-skill/scripts/lib/style-export.mjs';

const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/ink.mjs',import.meta.url));
const dir=fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-ink-'));
const tools=inkSource(),screen=inkScreen();
const alt='Papier </script><script>1</script> "Öl" & $&';
const run=async(args,success=true)=>{
  const out=await runCheck([cli,...args],dir,60000);
  assert.equal(out.status,success?0:1,out.stderr||out.error);
  return out.stdout;
};

function safe(){
  const raw={inks:'3400ab,#EE1050',paper:'ffeecc',alt};
  const spec=tools.options(raw);
  assert.deepEqual(spec.inks,['#3400ab','#ee1050']);
  assert.deepEqual(spec,tools.options(spec));
  for(const entry of [{inks:'34'}, {inks:'336699,33ffaa,000000'},{paper:'bad;content:url(x)'},
    {screen:'constructor'},{screen:'1'},{pitch:3},{pitch:'4.5'},{grain:-1},{grain:101},
    {size:2001},{size:159},{seed:2**32},{alt:'a\nb'},{alt:'a'.repeat(501)}])
    assert.throws(()=>tools.options(entry));
  const html=inkBoard([],spec);
  const program = inlineProgram(html);
  assert.equal(inlineProgram('<script>one\r\ntwo\rthree</script>'),'one\ntwo\nthree');
  assert(html.includes('sha256-'+createHash('sha256').update(program).digest('base64')));
  assert.doesNotMatch(html,/<script>1<\/script>|<script src=/i);
  assert.match(html,/OPEN FONT LICENSE/i);
  const mock='data:image/png;base64,ZWZm';
  const files=tools.files({w:320,h:180,layers:[mock,mock],print:mock},raw);
  assert.match(files['ink.html'],/role="img" aria-label="Papier &lt;\/script&gt;/);
  assert.doesNotMatch(files['example.html'],/<script|<\/script>|https?:/i);
  assert.deepEqual(files['ink-a.png'],Uint8Array.of(101,102,102));
  assert.equal(bundle(files).type,'application/zip');
  assert.throws(()=>bundle({'../plate.png':new Uint8Array(8)}));
  assert.throws(()=>tools.binary('data:text/plain;base64,QUJD'));
  console.log('ok - safe options, editor script hash, escaped description, PNG export and fixed paths');
}

function impressions(){
  const input=(...pairs)=>Uint8Array.from(pairs.flatMap(([k,a=255])=>[k,k,k,a]));
  const [a,b]=screen.separate(input([0],[255],[0,0],[0,128]),input([128],[0,0],[77],[255]));
  assert.deepEqual(Array.from(a).slice(0,3),[1,0,0]);
  assert(Math.abs(a[3]-128/255)<1e-6&&Math.abs(b[0]-127/255)<1e-6);
  assert.deepEqual([b[1],b[3]],[0,0]);
  assert.throws(()=>screen.separate(input([0]),input([123],[45])));
  const [dark,tone]=screen.separate(input([0],[130],[255],[0,0]));
  assert.deepEqual([dark[0],tone[0],dark[2],tone[2],dark[3],tone[3]],[1,1,0,0,0,0]);
  assert(tone[1]>dark[1]);
  const w=145,h=157;
  let pairs=0;
  for(const style of ['flat','lines','dots','grain']){
    for(const pitch of ['dots','lines'].includes(style)?[4,7,12,17,28]:[7])for(const side of [0,1]){
      const opt=tools.options({screen:style,pitch,grain:0});
      let prev;
      for(let j=0;j<=16;j++){
        const plate=new Float32Array(w*h).fill(j/16);
        const mask=screen.expose(plate,w,h,side,opt);
        let sum=0;
        for(let i=0;i<mask.length;i++){
          sum+=mask[i];
          if(prev&&prev[i]<mask[i])assert.fail('More ink became lighter.');
        }
        const coverage=1-sum/(255*mask.length);
        assert(Math.abs(coverage-j/16)<.023,JSON.stringify({style,pitch,side,coverage,j}));
        if(j===0||j===16)assert.equal(coverage,j/16);
        prev=mask;
        pairs++;
      }
    }
  }
  const plate=new Float32Array(w*h).fill(.56);
  const first=screen.expose(plate,w,h,0,tools.options({seed:0}));
  assert.deepEqual(first,screen.expose(plate,w,h,0,tools.options({seed:0})));
  assert.notDeepEqual(first,screen.expose(plate,w,h,0,tools.options({seed:2})));
  assert.notDeepEqual(first,screen.expose(plate,w,h,1,tools.options({seed:0})));
  console.log('ok - '+pairs+' coverage checks with increasing densities, transparent paper, fixed seed and independent screens');
}

async function commands(){
  assert.match(await run(['--help']),/--plate/);
  for(const args of [[],['--plate','one.png'],['--image','a.jpg','--editor'],['--editor','--plate','b.jpg'],
    ['--image','https://invalid.invalid/p.png'],['--image','folder.svg'],['--editor','--pitch','3']])
    await run(args,false);
  assert.equal(fs.existsSync(join(dir,'.taste-skill')),false);
  for(const expected of ['studio','studio-2']){
    const result=JSON.parse(await run(['--editor','--json']));
    assert.equal(result.folder,'.taste-skill/ink/'+expected);
    assert.deepEqual(result.files,['index.html']);
    assert.ok(fs.statSync(join(dir,result.folder,'index.html')).size>30000);
  }
  console.log('ok - empty offline editor, no overwrite and no browser on input errors');
}

async function live(){
  const source=(n,w,color)=>fs.writeFileSync(join(dir,n),picture(w,400,color));
  const A='original-a.png',B='original-b.png';
  source(A,640,x=>x<320?0x000000:0xffffff);
  source(B,640,(_,y)=>y<200?0x000000:0xffffff);
  source('other.png',641);
  await run(['--plate',A,'--plate','other.png'],false);
  const flags=['--size','320','--seed','88','--paper','e0d0f0','--inks','ff4080,3080ff','--json'];
  const first=JSON.parse(await run(['--image',A,...flags]));
  const file=(report,k)=>fs.readFileSync(join(dir,report.folder,k));
  assert.match(file(first,'ink.html').toString(),/aria-hidden="true"/);
  const render=async()=>JSON.parse(await run(['--plate',A,'--plate',B,'--alt',alt,'--motion','--screen','flat',...flags]));
  const result=await render(),copy=await render();
  assert.notEqual(result.folder,copy.folder);
  for(const name of result.files){
    const data=file(result,name);
    assert.deepEqual(data,file(copy,name),name);
    for(const forbidden of [dir,A,B,sentinel])assert(!data.includes(forbidden));
  }
  assert.equal(result.files.length,8);
  const get=k=>file(result,k).toString();
  const uri=k=>'data:image/webp;base64,'+file(result,k).toString('base64');
  const html=get('ink.html').replace(/ink-[ab]\.webp/g,uri);
  assert.match(html,/width="320" height="200"/);
  await pictureLab(async({call,evaluate})=>{
    const {frameTree}=await call('Page.getFrameTree');
    const doc=html=>call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
    await call('Emulation.setDeviceMetricsOverride',{width:640,height:220,mobile:false,deviceScaleFactor:1});
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await doc('<!doctype html><meta charset="utf-8"><style>'+get('ink.css')+
      'body{margin:0;display:grid;grid-template-columns:320px 320px}</style>'+html+'<img alt="" src="'+uri('ink-print.webp')+'">');
    const words=await evaluate(async()=>{
      await Promise.all([...document.images].map(img=>img.decode()));
      return document.querySelector('.ts-ink').getAttribute('aria-label');
    });
    assert.equal(words,alt);
    const pixels=await evaluate(async png=>{
      const img=new Image();
      img.src='data:image/png;base64,'+png;
      await img.decode();
      const c=document.createElement('canvas');
      c.width=640;c.height=200;
      const ctx=c.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0);
      return [0,320].flatMap(x=>[50,150].flatMap(y=>[80,240].map(a=>[...ctx.getImageData(x+a,y,1,1).data].slice(0,3))));
    },(await call('Page.captureScreenshot',{format:'png'})).data);
    // Top left both inks, top right only B, lower left only A, lower right paper.
    const expected=[[42,26,120],[42,104,240],[224,52,120],[224,208,240]];
    for(let i=0;i<8;i++)for(let j=0;j<3;j++)
      assert(Math.abs(pixels[i][j]-expected[i%4][j])<7,JSON.stringify(pixels));
    await doc(get('index.html'));
    const ui=await evaluate(async()=>{
      const next=()=>new Promise(r=>setTimeout(r,25)),id=k=>document.getElementById(k);
      for(let t=0;t<80&&id('zip').disabled;t++)await next();
      const before=[id('zip').disabled,id('proof').ariaLabel,id('pitch').disabled,id('grain').disabled];
      id('swap').click();
      document.querySelector('[name=surface][value=lines]').click();
      document.querySelector('[data-layer="1"]').click();
      const after=[id('first').value,id('pitch').disabled,id('grain').disabled,
        getComputedStyle(id('proof').firstElementChild).visibility];
      id('reset').click();
      return {before,after,reset:[id('first').value,id('proof').querySelector('canvas').width]};
    });
    assert.deepEqual(ui,{before:[false,alt,true,true],after:['#3080ff',false,false,'hidden'],reset:['#ff4080',320]});
  });
  console.log('ok - matching source sizes, metadata removed, exact repeat, editor reset and painted layers beside a flat print');
}

try{
  safe();
  impressions();
  await commands();
  if(!process.argv.includes('--no-browser'))await live();
}finally{fs.rmSync(dir,{recursive:true,force:true})}

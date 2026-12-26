// Exercise a real two-source screen through the CLI, editor and delivered CSS.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runCheck } from './run-check.mjs';
import { picture, sentinel } from './fixture-picture.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';

const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-ui-'));
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
const ids='window,instrument,showcase,measure,viewport';
const task=['software','Desktop editor and mobile companion','--media','ui','--start','--type'];
const labels={brand:'TasteCode',title:'Vier Agenten in einer App',lang:'de',
  menu:['Überblick','Anleitung','Hilfe'],action:'Herunterladen',context:'Arbeite mit zwei Agenten am selben Projekt.'};
const image='private-wide.png',phone='private-tall.png';
async function run(args,code=0,seed=411){
  const r=await runCheck([cli,...task,'--seed',String(seed),...args,'--json'],root,90000);
  assert.equal(r.status,code,r.stderr+' '+r.error);
  assert.doesNotMatch(r.stdout+r.stderr,/private-wide|private-tall|Vier Agenten|data:image/);
  if(!code)return JSON.parse(r.stdout);
}
async function build(){
  writeFileSync(join(root,image),picture(1680,920));
  writeFileSync(join(root,phone),picture(560,1120));
  writeFileSync(join(root,'copy.json'),JSON.stringify(labels));
  const common=['--image',image,'--words','copy.json','--from',ids];
  for(const flags of [[],['--embed','--pool','3'],['--embed','--light','invalid'],
    ['--embed','--image',image],['--embed','--image',phone,'--image',image]]){
    await run([...common,...flags],1);
  }
  await run(['--image',image,'--embed','--title','Cat','--from','spectrum'],1);
  assert(!existsSync(join(root,'.taste-skill')));
  const first=await run([...common,'--embed','--count','5','--sheet','--image',phone,'--light','fefefe,c74a22,172031,dee4eb']);
  assert.equal(new Set(first.picks.map(p=>p.light.shape)).size,5);
  assert(existsSync(join(root,first.sheet.folder,'sheet.jpg')));
  const last=first.picks.at(-1);
  const replay=await run(['--image',image,'--embed','--words','copy.json','--from',last.id,
    '--image',phone,'--light','fefefe,c74a22,172031,dee4eb'],0,last.seed);
  const shot=replay.picks[0];
  assert.deepEqual(shot.light,last.light);
  assert.equal(shot.seed,last.seed);
  const backdrop=p=>readFileSync(join(root,p.start.folder,'screen-light.webp'));
  assert(backdrop(shot).equals(backdrop(last)));
  const other=await run(['--image',image,'--embed','--title','Read the result','--from','window']);
  const rows=[];
  for(const p of [...first.picks,...other.picks]){
    const dir=join(root,p.start.folder),read=f=>readFileSync(join(dir,f),'utf8');
    const mobile=!!p.light;
    assert.equal(existsSync(join(dir,'screen-phone.webp')),mobile);
    assert.equal(existsSync(join(dir,'screen-light.webp')),mobile);
    for(const f of readdirSync(dir)){
      const bytes=readFileSync(join(dir,f));
      for(const token of [sentinel,image,phone,root])assert(!bytes.includes(token));
      if(f.endsWith('.webp'))assert.equal(bytes.toString('ascii',8,12),'WEBP');
    }
    const fragment=read('opening.html');
    assert.doesNotMatch(fragment,/data:image|<script/);
    assert.match(fragment,/href="screen.webp"/);
    assert.equal(fragment.includes('Bildschirmfoto öffnen'),mobile);
    assert.equal(fragment.includes('screen-phone.webp'),mobile);
    assert(read('proof.html').includes('data:image/webp;base64,'));
    writeFileSync(join(dir,'local.html'),'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
      '<style>body{margin:0;background:#111;color:#111}</style>'+
      '<link rel="stylesheet" href="font.css"><link rel="stylesheet" href="opening.css">'+
      '<link rel="stylesheet" href="menu.css">'+fragment+'<script defer src="screen.js"></script>');
    rows.push({dir,mobile,id:p.id});
  }
  return rows;
}
async function verify(rows){
  const b=startChrome({args:['--disable-background-networking'],startMs:33000});
  try {
    await b.ready;
    const {call,evaluate:ev,close}=await openTab(b);
    await call('Network.enable');
    await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    const frames=()=>ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    const errors=[];
    for(const {dir,id,mobile} of rows){
      const size=width=>call('Emulation.setDeviceMetricsOverride',{width,height:820,mobile:width<600,deviceScaleFactor:1});
      await size(1366);
      const url=pathToFileURL(join(dir,'local.html')).href;
      await call('Page.navigate',{url});
      for(let tick=0;tick<100;tick++){
        if(await ev(t=>location.href===t&&document.readyState==='complete',url))break;
        await new Promise(r=>setTimeout(r,40));
      }
      assert.equal(await ev(()=>document.querySelector('.ts-screen')?.getAttribute('aria-haspopup')),'dialog');
      for(const width of [1440,1024,761,760,390,320]){
        await size(width);
        await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:width===320?'reduce':'no-preference'}]});
        await frames();
        const result=await ev(async()=>{
          await document.fonts.ready;
          const el=document.querySelector('.ts-screen img');
          await el.decode();
          const box=el.getBoundingClientRect();
          return [el.naturalWidth,document.documentElement.scrollWidth>innerWidth+1,
            box.width<130||box.left<-.5||box.right>innerWidth+.5,
            Math.abs(box.height-box.width*el.naturalHeight/el.naturalWidth)>1.25,
            getComputedStyle(el).objectFit];
        });
        const px=mobile&&width<=760?560:1680;
        if(JSON.stringify(result)!==JSON.stringify([px,false,false,false,'contain']))errors.push([id,width,result]);
        if(![1440,320].includes(width))continue;
        const open=await ev(async()=>{
          const a=document.querySelector('.ts-screen');
          a.focus();a.click();
          const d=document.querySelector('.ts-inspect'),img=d.querySelector('img');
          await img.decode();
          return [d.open,img.naturalWidth,document.activeElement.textContent,img.getAnimations().length];
        });
        assert.deepEqual(open.slice(0,3),[true,px,mobile?'Schließen':'Close']);
        if(width===320)assert.equal(open[3],0);
        const zoom=await ev(()=>{
          const d=document.querySelector('.ts-inspect'),img=d.querySelector('img');
          const toggle=d.querySelector('button');
          toggle.click();
          const info=[img.clientWidth,d.querySelector('[role=region]').scrollLeft,toggle.textContent];
          toggle.click();
          return [...info,img.clientWidth];
        });
        assert.equal(zoom[0],px);
        assert(zoom[1]>0&&zoom[3]<=width,[id,width,zoom].join(' '));
        assert.equal(zoom[2],mobile?'Einpassen':'Fit to screen');
        for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await frames();
        assert(await ev(()=>!document.querySelector('dialog')&&document.activeElement.matches('.ts-screen')));
      }
    }
    assert.deepEqual(errors,[]);
    await close();
  }finally{await b.close();}
}
try{
  const outputs=await build();
  await verify(outputs);
  console.log('ok - private desktop and phone captures, five compositions, gradient replay, zoom, focus and reduced motion');
}finally{rmSync(root,{recursive:true,force:true});}

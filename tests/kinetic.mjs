// Compare the actual pixels in the delivered file, using an offline tab.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runCheck } from './run-check.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-kinetic-'));
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
const task=['site','Concert with live percussion in Bristol. Choose a performance, hear the artists.','--type','--start'];
const layouts='manifest,playbill,broadside,specimen,register';
const palette='161529,fffbef,ff482c';

async function run(args,code=0,seed=3694){
  const r=await runCheck([cli,...task,'--seed',String(seed),...args,'--json'],root,90000);
  assert.equal(r.status,code,r.stderr||String(r.error));
  assert.doesNotMatch(r.stdout+r.stderr,/Night Shift|<i>|data:image/);
  if(!code)return JSON.parse(r.stdout);
}

async function build(){
  writeFileSync(join(root,'copy.json'),JSON.stringify({
    brand:'Common Sound',title:'Night Shift',lang:'en',menu:['Lineup','Getting here'],
    action:'Choose a show',context:'Live percussion in Bristol on 25 May.'
  }));
  const common=['--words','copy.json','--kinetic',palette];
  for(const flags of [['--from','playbill'],['--from','playbill','--words','copy.json','--kinetic','112233,010203,ee5500'],
    ['--from','playbill','--title','Live','--kinetic','fff,080808,1144ee'],
    ['--from','playbill','--title','Live','--kinetic','010101,eeeeee,eeeeef'],
    ['--from','playbill','--title','Live','--kinetic','ffffff,000000,url(bad)'],
    ['--from','broadside',...common,'--media','photo'],['--from','sentence',...common],
    ['--from','register',...common,'--image','private.png','--media','work'],
    ['--from','register',...common,'--scene','fold','--story']]){
    await run(flags.length===2?[...flags,'--kinetic',palette]:flags,1);
  }
  assert(!existsSync(join(root,'.taste-skill')));
  const first=await run([...common,'--count','5','--sheet']);
  assert.deepEqual(new Set(first.picks.map(p=>p.id)),new Set(layouts.split(',')));
  assert(existsSync(join(root,first.sheet.folder,'sheet.jpg')));
  const original=first.picks.find(p=>p.id==='playbill');
  const replay=(await run([...common,'--from','playbill'],0,original.seed)).picks[0];
  for(const name of ['kinetic.js','kinetic.webp']){
    const get=p=>readFileSync(join(root,p.start.folder,name));
    assert(get(replay).equals(get(original)));
  }
  const supplied=await run(['--from','specimen','--title','Öffnen <i>','--media','type','--kinetic',palette]);
  assert(!supplied.picks[0].type);
  const rows=[];
  for(const p of [...first.picks,...supplied.picks]){
    const dir=join(root,p.start.folder);
    const read=f=>readFileSync(join(dir,f),'utf8');
    const words=read('opening.html');
    assert.doesNotMatch(words,/<i>|<script/i);
    assert.doesNotMatch(read('kinetic.js'),/Öffnen|Night Shift|<i>|<script|\/\//i);
    assert(!p.gradient&&!p.shot&&!p.demo);
    const drawn=p.id!=='manifest';
    assert.equal(read('proof.html').includes('data:image/webp;base64,'),drawn);
    assert.equal(existsSync(join(dir,'kinetic.webp')),drawn);
    assert.equal(existsSync(join(dir,'font.css')),!!p.type);
    const font=p.type?'<link rel="stylesheet" href="font.css">':'';
    const action=words.includes('Wrap the label')?'<span>Choose a show</span>':'Choose a show';
    const content=words.replace('</nav>','<a href="#bands">Lineup</a><a href="#visit">Getting here</a></nav>')
      .replace(/(<div class="action">)<!--.*?-->/,'$1<a class="ts-button" href="#bands">'+action+'</a>');
    const page='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
      '<style>body{margin:0;background:#111;color:#111;font-family:system-ui}</style>'+font+
      '<link rel="stylesheet" href="menu.css"><link rel="stylesheet" href="opening.css">'+
      '<script defer src="menu.js"></script><script defer src="kinetic.js"></script>'+content+'<main style="height:100vh"></main>';
    writeFileSync(join(dir,'live.html'),page);
    rows.push({dir,drawn,id:p.id,initial:!!p.type});
  }
  return rows;
}

// A changed class or a new canvas is insufficient if the graphic is blank.
function imprint(){
  const c=document.querySelector('canvas'),title=document.querySelector('h1');
  if(!c)return getComputedStyle(title).textShadow;
  if(c.width<5||c.height<5)return '';
  const temp=document.createElement('canvas'),ctx=temp.getContext('2d');
  temp.width=94;temp.height=64;
  ctx.drawImage(c,0,0,94,64);
  const data=ctx.getImageData(0,0,94,64).data;
  let hash=0,total=0;
  for(let i=0;i<data.length;i+=4){
    hash=(Math.imul(hash,31)+data[i]+data[i+1]*7+data[i+2]*19)|0;
    if(data[i+3])total++;
  }
  return total>45?String(hash):'';
}

async function verify(rows){
  const b=startChrome({args:['--disable-background-networking','--mute-audio'],startMs:33000});
  try{
    await b.ready;
    const {call,evaluate:ev,close}=await openTab(b);
    const errors=[];
    b.on(e=>{if(e.method==='Runtime.exceptionThrown')errors.push(e.params.exceptionDetails.text)});
    await call('Runtime.enable');
    await call('Network.enable');
    await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    const frames=()=>ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    const reduced=on=>call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:on?'reduce':'no-preference'}]});
    const size=(width,height)=>call('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
    for(const {dir,id,drawn,initial} of rows){
      const url=pathToFileURL(join(dir,'live.html')).href;
      await reduced(false);
      await size(1280,720);
      await call('Page.setFontSizes',{fontSizes:{standard:16,fixed:16}});
      await call('Page.navigate',{url});
      for(let tick=0;tick<150;tick++){
        if(await ev(t=>location.href===t&&document.readyState==='complete'&&document.fonts.status==='loaded'&&
          document.querySelector('[data-ts-animated]')&&(!document.querySelector('.work')||!!document.querySelector('.ts-live')),url))break;
        await new Promise(r=>setTimeout(r,40));
      }
      const state=await ev(()=>{
        const section=document.querySelector('section');
        return [section.lang,section.querySelector('h1').textContent.trim().replace(/\s+/g,' '),
          section.querySelector('.ts-button').getBoundingClientRect().bottom<=innerHeight+1,!section.querySelector('i')];
      });
      if(initial)assert.deepEqual(state,['en','Night Shift',true,true],id);
      else assert.deepEqual([state[1],state[3]],['Öffnen <i>',true]);
      const first=await ev(imprint);
      assert(first&&first!=='none',id);
      await ev(()=>document.querySelector('section').dispatchEvent(new CustomEvent('taste:kinetic',{detail:{x:.83,y:-.74}})));
      await frames();
      const second=await ev(imprint);
      assert(second&&second!==first,id+' paint should respond to input');
      await reduced(true);await frames();
      assert(await ev(drawn=>{
        const el=document.querySelector('[data-ts-plot]');
        if(!drawn)return !el.style.getPropertyValue('--ts-x');
        const img=el.querySelector('img');
        return img.naturalWidth>550&&getComputedStyle(img).opacity==='1'&&!el.classList.contains('ts-live')&&
          getComputedStyle(el.querySelector('canvas')).display==='none';
      },drawn),id+' no-motion fallback');
      for(const sizePx of [16,32]){
        await call('Page.setFontSizes',{fontSizes:{standard:sizePx,fixed:sizePx}});
        for(const [w,h] of [[1440,900],[1024,840],[768,1024],[761,930],[760,920],[390,844],[320,760]]){
          await size(w,h);await frames();
          const ready=await ev(()=>{
            const section=document.querySelector('section');
            const r=e=>e.getBoundingClientRect();
            const rc=r(section.querySelector('.ts-button')),title=r(section.querySelector('.title'));
            const img=section.querySelector('.work img'),art=img&&r(img);
            const clear=(a,b)=>a.left>=b.right-1||b.left>=a.right-1||a.top>=b.bottom-1||b.top>=a.bottom-1;
            return document.documentElement.scrollWidth<=innerWidth+1&&rc.right<=innerWidth+1&&rc.left>=-1&&
              clear(title,rc)&&(!art||art.width>0&&art.height>0&&clear(title,art)&&clear(rc,art));
          });
          if(!ready)errors.push([id,w,sizePx]);
        }
      }
      await reduced(false);await frames();
      if(drawn)assert(await ev(()=>document.querySelector('.ts-live canvas')?.width>1));
    }
    await close();
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
}

try{
  const outputs=await build();
  await verify(outputs);
  console.log('ok - five kinetic posters, one supplied face, pixel changes, stills, labels, 84 layout checks and seed replay');
}finally{rmSync(root,{recursive:true,force:true})}

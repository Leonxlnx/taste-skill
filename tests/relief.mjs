// Synthetic heights only. No downloads or location data.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, inflateSync } from 'node:zlib';
import { Script } from 'node:vm';
import { runCheck } from './run-check.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-relief-'));
const script=fileURLToPath(new URL('../skills/taste-skill/scripts/relief.mjs',import.meta.url));
const file='local.json',bounds=[-1,0,0,1],points=[[-.8,.85],[-.2,.15]];
const label='PRIVATE-SOURCE-123';
const model={bounds,points,heights:Array.from({length:6},(_,i)=>[0,1,2,3,4,5].map(x=>2+x+i*6)),label};
const put=(name,data)=>writeFileSync(join(root,name),data);
async function run(args,status=0){
  const r=await runCheck([script,...args],root,50000);
  assert.equal(r.status,status,[...args,r.error,r.stderr].join(' '));
  return status===0?r.stdout:r.stderr;
}
async function checkFailure(changes,expected){
  put(file,JSON.stringify({...model,...changes}));
  const message=await run([file],1);
  assert.match(message,expected);
  assert(!message.includes(label));
}
async function build(args,n=2){
  const info=JSON.parse(await run([...args,'--json']));
  assert.equal(info.format,'taste-relief/1');
  assert.equal(info.points,n);
  const read=name=>readFileSync(join(root,info.folder,name),'utf8');
  const js=read('relief.js'),css=read('relief.css'),html=read('index.html');
  assert.doesNotMatch(html+js+css+read('use.txt'),/PRIVATE-SOURCE|local\.json|https?:|fetch\(|\.innerHTML|eval\(|<canvas[^>]*tabindex|addEventListener\(['"]wheel/);
  assert.equal((read('section.html').match(/<article /g)||[]).length,n);
  assert.equal((html.match(/<article /g)||[]).length,n);
  for(let i=1;i<=n;i++)assert.match(read('terrain-'+i+'.svg'),/<path d="M/);
  new Script(js);
  const data=JSON.parse(js.match(/\({"w":[^\n]+?}\)\.catch/)[0].slice(1,-7));
  const size=data.w*data.h;
  assert(size<=560*410);
  const packed=inflateSync(Buffer.from(data.samples,'base64'));
  assert.equal(packed.length,size*4);
  return {js,css,html,packed,data,...info};
}
async function cli(){
  assert.match(await run(['--help']),/longitude/);
  await run([],1);
  await run(['--example',file],1);
  await run(['../local.json'],1);
  await run(['https://invalid.example/name.json'],1);
  put(file,'{"bad": "PRIVATE-SOURCE-123"');
  assert(!(await run([file],1)).includes(label));
  await checkFailure({bounds:[0,1,0,0]},/west/);
  await checkFailure({bounds:[0,0,1,.05]},/width|wide/);
  await checkFailure({bounds:[-1,0,3,2],heights:undefined},/four/);
  await checkFailure({points:[[-.2,.1]]},/points/);
  await checkFailure({points:[[-.2,.1],[.3,.7]]},/points/);
  await checkFailure({heights:Array(4).fill([1,0,null,0])},/height/);
  await checkFailure({heights:Array(4).fill([0,-1,-50,0])},/land/);
  await checkFailure({heights:undefined},/N00W001.hgt/);
  put('N00W001.hgt.gz','bad');
  await checkFailure({heights:undefined},/\.gz/);
  assert(!existsSync(join(root,'.taste-skill','relief')));
  const samples=Buffer.alloc(1201**2*2);
  for(let i=0;i<1201**2;i++)samples.writeInt16BE(Math.floor(i/1201)-40,i*2);
  put('N00W001.hgt.gz',gzipSync(samples));
  const zipped=await build([file]);
  put('N00W001.hgt',samples);
  const plain=await build([file]);
  assert.notEqual(zipped.folder,plain.folder);
  assert.equal(zipped.js,plain.js);
  assert.equal(plain.packed[0],0);
  assert.equal(plain.packed[plain.data.w*plain.data.h-1],255);
  assert(plain.data.points[0][1]<plain.data.points[1][1]);
  put('N00W001.hgt','short');
  await checkFailure({heights:undefined},/1201/);
  put(file,JSON.stringify(model));
  const grid=await build([file]);
  assert(grid.data.points[0][0]<0&&grid.data.points[0][2]<0);
  assert(grid.data.points[1][0]>0&&grid.data.points[1][2]>0);
  assert(grid.data.points[0][1]<grid.data.points[1][1]);
  assert(!grid.example);
  const example=await build(['--example'],3);
  assert(example.example);
  assert.match(example.html,/imaginary/i);
  assert(example.js.length<250000);
  return example;
}

async function browser({html,css,js}){
  const b=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await b.ready;
    for(const mode of ['live','static','blocked']){
      const tab=await openTab(b);
      const screen=width=>tab.call('Emulation.setDeviceMetricsOverride',{width,height:820,mobile:width<600,deviceScaleFactor:1});
      await tab.call('Network.enable');
      await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
      await screen(1390);
      const {frameTree}=await tab.call('Page.getFrameTree');
      const code=mode==='blocked'?'HTMLCanvasElement.prototype.getContext=()=>null;':'';
      const page=html.replace(/<link [^>]+>/,'<style>'+css+'main{padding-block:85svh}body{margin:0}</style>')
        .replace('<script defer src="relief.js"></script>','').replace(/<img [^>]+>/g,'')
        .replace('</body>',()=>(mode!=='static'?'<script>'+code+js+'</script>':'')+'</body>');
      await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:page});
      const possible=await tab.evaluate(()=>!!(window.DecompressionStream&&document.createElement('canvas').getContext('webgl2')));
      async function view(index=0,action=''){
        return tab.evaluate(async({index,action})=>{
          const el=document.querySelector('.ts-relief'),canvas=el.querySelector('canvas');
          const pause=async(t=0)=>{
            if(t)await new Promise(r=>setTimeout(r,t));
            for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
          };
          if(action)el.dispatchEvent(new Event('taste:detach'));
          const target=index?el.querySelectorAll('article')[index-1]:el;
          target.scrollIntoView({block:'start'});
          await pause(120);
          const live=el.classList.contains('tr-live');
          const flags=[...el.querySelectorAll('.tr-pins i')];
          const bounds=canvas.getBoundingClientRect(),box=target.getBoundingClientRect();
          return {live,bound:el.hasAttribute('data-tr-bound'),n:flags.length,
            active:[...el.querySelectorAll('a')].findIndex(a=>a.hasAttribute('aria-current')),
            clipped:bounds.bottom>el.getBoundingClientRect().bottom+1,
            top:box.top,over:document.documentElement.scrollWidth-innerWidth,
            pose:flags.map(f=>f.style.transform),all:[...el.querySelectorAll('article')].every(a=>a.offsetHeight&&a.querySelector('p')?.offsetHeight),
            error:live?canvas.getContext('webgl2')?.getError():null};
        },{index,action});
      }
      const state=await view();
      const quiet=s=>assert(!s.live&&s.over<=1&&s.all,JSON.stringify(s));
      if(mode==='live'&&possible){
        const good=(s,i)=>{
          assert(s.all&&s.live&&s.bound&&s.n===3&&!s.clipped&&s.error===0&&s.over<=1,JSON.stringify(s));
          assert.equal(s.active,i);
          assert(s.pose.every(t=>t.includes('translate')&&!t.includes('NaN')));
        };
        good(state,0);
        const first=await view(1);
        good(first,1);
        const last=await view(3);
        good(last,3);
        assert.notDeepEqual(first.pose,last.pose);
        assert.deepEqual((await view(1)).pose,first.pose);
        for(const width of [320,390,800,1020,1640]){
          await screen(width);
          good(await view(2),2);
          good(await view(3),3);
        }
        for(const [name,value] of [['forced-colors','active'],['prefers-reduced-motion','reduce']]){
          await tab.call('Emulation.setEmulatedMedia',{features:[{name,value}]});
          quiet(await view(2));
          await tab.call('Emulation.setEmulatedMedia',{features:[]});
          await view();
          good(await view(1),1);
        }
      }else quiet(state);
      const plain=await view(1,'detach');
      quiet(plain);
      assert(!plain.bound&&plain.n===0);
      await tab.close();
    }
  }finally{await b.close()}
}
try{
  const path=plan('place','threshold',{seed:371,summary:'Compare guided hiking trips and book dates',media:'photo'});
  assert.match(JSON.stringify(path),/relief\.mjs/);
  const example=await cli();
  if(!process.argv.includes('--no-browser'))await browser(example);
  console.log('ok - relief from local heights, HGT, gzip, fictional sample, scroll and static views');
}finally{
  rmSync(root,{recursive:true,force:true,maxRetries:3});
}

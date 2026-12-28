// node tests/mascot.mjs [--no-browser]. Optional TASTE_TEST_GSAP points
// to the dist folder of a trusted local GSAP installation.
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
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { drawings } from '../skills/taste-skill/scripts/lib/mascot-routes.mjs';
import { rig, checkArt } from '../skills/taste-skill/scripts/lib/mascot-rig.mjs';
import { draw, pose } from '../skills/taste-skill/scripts/lib/mascot-svg.mjs';
import { mountName, script } from '../skills/taste-skill/scripts/lib/mascot-player.mjs';
import { contour, project } from '../skills/taste-skill/scripts/lib/mascot-rive.mjs';
import { sampleScript, signature, webFiles } from '../skills/taste-skill/scripts/lib/mascot-stage.mjs';

const file=p=>fileURLToPath(new URL('../skills/taste-skill/'+p,import.meta.url));
const guide=fs.readFileSync(file('subskills/character/drawing.md'),'utf8');
const tin=JSON.parse(guide.match(/\x60{3}json\s+([\s\S]*?)\x60{3}/)[1]);
const sources=drawings();
const body=sources.map(i=>i.art);
const folder=resolve(process.env.TASTE_SKILL_TMP||tmpdir());
const root=fs.mkdtempSync(join(folder,'taste-characters-'));
const read=(...parts)=>fs.readFileSync(join(root,...parts),'utf8');
const save=(name,data)=>fs.writeFileSync(join(root,name),data);
const cli=async(args=[],status=0)=>{
  const result=await runCheck([file('scripts/mascot.mjs'),...args],root,30000);
  assert.equal(result.status,status,[...args,result.error,result.stderr].join(' '));
  return result.stdout+result.stderr;
};
const compile=art=>webFiles(art,signature(sampleScript(art)));
function safe(html){
  assert(!html.includes(root));
  assert.equal(html.split('</script>').length,2);
  const source=inlineProgram(html);
  new Script(source);
  const hash=createHash('sha256').update(source).digest('base64');
  assert(html.includes("default-src 'none'; script-src 'sha256-"+hash+"'"));
  assert(html.includes("form-action 'none'"));
  assert(!/innerHTML|new Function\(|eval\(|<script [^>]*src=/.test(html));
}

function drawingsAndTracks(){
  assert.equal(new Set(body.map(a=>a.id)).size,6);
  assert.equal(new Set(body.map(a=>rig(a).stops.join())).size,6);
  for(const art of [...body,tin]){
    const before=JSON.stringify(art);
    checkArt(art,contour);
    const {stops,groups}=rig(art);
    const files=compile(art);
    safe(files['example.html']);
    new Script(files['character.js']);
    assert.equal(files['character.svg'],draw(art)+'\n');
    assert(files['use.txt'].includes(mountName(art)));
    assert(files['character.js'].includes('prefers-reduced-motion'));
    assert.equal(stops.length,6);
    const poses=stops.map((n,i)=>draw(art,i));
    assert.equal(new Set(poses).size,6,art.id);
    for(const svg of poses){
      assert(!/NaN|undefined|Infinity|<script|\bhref=/.test(svg));
      assert.equal(svg.split('data-joint=').length-1,groups.length);
    }
    const host=project(art),tap=project(art,true);
    assert.deepEqual(Object.keys(host),['rive.yaml','scene.rml']);
    assert.equal(host['rive.yaml'],'name: '+JSON.stringify(art.id)+'\n');
    for(const [i,output] of [host,tap].entries()){
      const xml=output['scene.rml'];
      assert(!/NaN|undefined|Infinity|<script|\bhref=/.test(xml));
      assert.equal(xml.includes('listenerTypeValue="click"'),!!i);
      assert.equal(xml.includes('DataConverterBooleanNegate'),!!i);
      const ids=[...xml.matchAll(/ id="(0:\d+)"/g)].map(m=>m[1]);
      assert.equal(new Set(ids).size,ids.length);
      for(const [,id] of xml.matchAll(/(?:[a-zA-Z]Id|propertyId)="(0:\d+)"/g))assert(ids.includes(id),id);
      for(const k of ['Reaction','Control','selected','down','near','Return','Collect'])assert(xml.includes('name="'+k+'"'));
      assert(xml.includes('duration="'+stops.at(-1)+'"'));
      for(const g of groups){
        assert(xml.includes('<Node name="'+g.key+'"'));
        for(let j=1;j<stops.length;j++)assert.deepEqual(pose(g,j-1,1),pose(g,j));
      }
    }
    assert.equal(JSON.stringify(art),before);
  }
  assert.throws(()=>draw(tin,6));
  const invalid=[
    a=>a.id='x" onclick="alert(1)',a=>a.id='nul',a=>a.name='</script><img src=x>',
    a=>a.name='x\nstyle',a=>a.colors[1]='url(#x)',a=>a.colors[2]='#abc',
    a=>a.width=-1,a=>a.height=2049,a=>a.height=674,a=>a.width=1.5,
    a=>a.parts=[],a=>a.parts.push(a.parts[2]),a=>a.parts.push(...Array(238).fill(a.parts[1])),
    a=>a.parts[2].key='part[1]',a=>a.parts[2].key='__proto__',a=>a.parts[2].parts=[],
    a=>a.parts[2].tracks={bad:[]},a=>a.parts[2].tracks.r[2]=541,a=>a.parts[2].tracks.r[2]=null,
    a=>a.parts[2].tracks.alpha=[0,0,1.1,1,1],a=>a.parts[2].tracks.sx=[1,1,1,1,5],
    a=>a.parts[2].tracks.x=[1,2],a=>a.parts[1].rx=0,a=>a.parts[1].fill=-1,
    a=>a.parts[0].stroke=0,a=>a.parts[0].fill=null,a=>a.parts[0].href='https://invalid.example',
    a=>a.frames=[0,1,2,3,3,6],a=>a.frames[2]=1.01,a=>a.frames[5]=181,a=>a.frames[0]=1,
    a=>a.parts[1].x=Infinity,a=>a.parts[1].y=NaN,
    ...['M0 0 L2 2 Z M4 3 L5 4','M0 0 Q2 2','M0 0 L1 2 Z Z','M0 0 L2 2z','M0 0 Z',
        ',M0 0 L1 2','M1,,2 L2 3','M100000 2 L3 4','M1 1L0 0" fill="url(x)'].map(d=>a=>a.parts[0].d=d)
  ];
  for(const change of invalid){
    const art=structuredClone(tin);change(art);
    assert.throws(()=>checkArt(art,contour),String(change));
  }
  assert.match(contour('M0, 0 Q6,3 12,0 L12,8 Z',0,0),/CubicDetachedVertex/);
  console.log('ok - six drawings and the guide example, reversible keys, web files, RML references and '+invalid.length+' invalid drawings');
}

async function command(){
  save('private.json','{"note":"private-phrase","broken":');// Never echo the user's source on a parse error.
  save('big.json',' '.repeat(98305));
  save('tin.json',JSON.stringify(tin));
  const help=await cli(['--help']);
  assert(help.includes('--drawing')&&help.includes('--rive'));
  assert((await cli()).includes('hoopoe'));
  const listed=JSON.parse(await cli(['--json']));
  assert.deepEqual(listed.map(a=>a.id),body.map(a=>a.id));
  const set=['--from','mole,shell'];
  for(const args of [
    ['--drawing','private.json'],['--drawing','big.json'],['--drawing','https://invalid.example/x.json'],
    ['--drawing','tin.json','--seed','0'],['--drawing','tin.json',...set],
    ['--from','mole,mole'],['--from','bogus'],['--from',''],['--from','mole,'],['--from','__proto__'],
    [...set,'--seed','-1'],[...set,'--seed','4294967296'],[...set,'--name','../out'],
    [...set,'--colors','123456,blue'],[...set,'--tap'],['--rive'],['--bad']
  ])assert(!(await cli(args,1)).includes('private-phrase'));
  assert(!fs.existsSync(join(root,'.taste-skill')));
  const result=async args=>JSON.parse(await cli([...args,'--json']));
  const args=[...set,'--colors','123456,#FeDFD1','--seed','0','--rive','--tap'];
  const first=await result(args);
  const html=read(first.folder,'index.html');
  safe(html);
  const second=await result(args);
  assert.equal(first.id,second.id);
  assert.equal(second.folder,first.folder+'-2');
  assert.equal(first.seed,0);
  assert.equal(read(second.folder,'index.html'),html);
  assert.equal(read(first.folder,'index.html'),html);
  const art=JSON.parse(read(first.folder,'drawing.json'));
  assert.deepEqual(art.colors.slice(0,2),['#123456','#FeDFD1']);
  const check=(r,a,toggle)=>{
    const files=compile(a);
    for(const [file,text] of Object.entries(files))assert.equal(read(r.folder,file),text);
    for(const [file,text] of Object.entries(project(a,toggle)))assert.equal(read(r.folder,'rive',file),text);
    assert(!JSON.stringify(r).includes('tin.json'));
  };
  check(first,art,true);
  const custom=await result(['--drawing','tin.json','--rive','--name','lunch']);
  assert.equal(custom.folder,'.taste-skill/mascot/lunch');
  assert.equal(custom.seed,undefined);
  check(custom,tin,false);
  const report=await result(['--from','hoopoe']);
  assert.equal(report.rive,false);
  assert(!fs.existsSync(join(root,report.folder,'rive')));
  console.log('ok - isolated CLI, no writes on invalid flags, repeatable draw, custom art and new folders');
  return report.folder;
}

async function install(tab,source) {
  const run=await tab.call('Runtime.evaluate',{expression:source});
  assert.equal(run.exceptionDetails,undefined,run.exceptionDetails?.exception?.description);
}

// Render the exported player on a larger transparent canvas. A viewBox can
// hide an overshoot at an in-between frame even with all six poses in bounds.
async function film(tab){
  let total=0;
  for(const a of [...body,tin]){
    await install(tab,script(a));
    const result=await tab.evaluate(async ({name,svg,width,height})=>{
      const node=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;
      const player=window[name](node,null);
      const canvas=document.createElement('canvas'),margin=24;
      const w=canvas.width=width+margin*2,h=canvas.height=height+margin*2;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const serializer=new XMLSerializer();
      node.setAttribute('viewBox',[-margin,-margin,w,h].join(' '));
      node.setAttribute('width',w);node.setAttribute('height',h);
      const count=(x,y,w,h)=>{
        const data=ctx.getImageData(x,y,w,h).data;
        let n=0;
        for(let i=3;i<data.length;i+=4)if(data[i]>4)n++;
        return n;
      };
      let max=0,frame=0,minArea=Infinity;
      for(let f=0;f<=player.end;f++){
        player.seek(f);
        const pic=new Image();
        const blob=new Blob([serializer.serializeToString(node)],{type:'image/svg+xml'});
        pic.src=URL.createObjectURL(blob);
        await pic.decode();
        ctx.clearRect(0,0,w,h);
        ctx.drawImage(pic,0,0);
        URL.revokeObjectURL(pic.src);
        const out=count(0,0,margin,h)+count(w-margin,0,margin,h)+count(margin,0,width,margin)+count(margin,h-margin,width,margin);
        if(out>max){max=out;frame=f;}
        minArea=Math.min(minArea,count(margin,margin,width,height));
      }
      player.destroy();
      return {total:player.end+1,max,frame,minArea};
    },{...a,name:mountName(a),svg:draw(a)});
    assert(result.minArea>a.width*a.height*.04,'empty '+a.id);
    assert.equal(result.max,0,a.id+' clipped at frame '+result.frame+' by '+result.max+' pixels');
    total+=result.total;
  }
  console.log('ok - every frame of the seven inline players stays on the canvas ('+total+' frames)');
}

const reduced=(tab,flag)=>tab.call('Emulation.setEmulatedMedia',{
  features:[{name:'prefers-reduced-motion',value:flag?'reduce':'no-preference'}]
});
async function gestures(tab,gsap){
  const art=body[0];
  if(gsap)await install(tab,fs.readFileSync(join(gsap,'gsap.min.js'),'utf8'));
  await install(tab,script(art));
  await reduced(tab,true);
  const responses=await tab.evaluate(async({source,name,use})=>{
    const button=document.createElement('button');
    document.body.append(button);
    const svg=document.importNode(new DOMParser().parseFromString(source,'image/svg+xml').documentElement,true);
    button.append(svg);
    const opts=use?{gsap:window.gsap}:{};
    const player=window[name](svg,button,opts),out=[player.frame];
    const record=()=>out.push(player.frame);
    const mouse=(event,pointerType='mouse')=>{
      button.dispatchEvent(new PointerEvent(event,{button:0,pointerType,bubbles:true}));record();
    };
    const key=event=>{button.dispatchEvent(new KeyboardEvent(event,{key:' '}));record();};
    const state=async(k,v)=>{
      button.setAttribute(k,String(v));
      await Promise.resolve();
      record();
    };
    mouse('pointerenter','touch');
    mouse('pointerenter');mouse('pointerdown');mouse('pointerleave');
    mouse('pointerdown','touch');mouse('pointercancel','touch');
    key('keydown');key('keyup');
    window.dispatchEvent(new Event('blur'));record();
    for(const k of ['aria-pressed','aria-selected','aria-expanded','data-active']){
      await state(k,true);
      await state(k,false);
    }
    await state('aria-disabled',true);
    mouse('pointerenter');mouse('pointerdown');mouse('pointerleave');
    player.destroy();
    await state('aria-disabled',false);
    await state('data-active',true);
    player.play(9);record();
    button.remove();
    return {out,gsap:!!opts.gsap};
  },{source:draw(art),name:mountName(art),use:!!gsap});
  assert.equal(responses.gsap,!!gsap);
  assert.deepEqual(responses.out,[0,0,9,16,0,16,0,16,9,0,44,0,44,0,44,0,44,0,0,0,0,0,0,0,0]);
  await reduced(tab,false);
  const animation=await tab.evaluate(async({source,name,use})=>{
    const node=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;
    const wait=()=>new Promise(r=>requestAnimationFrame(r));
    const sampled=[];
    const opts={onFrame:f=>sampled.push(f)};
    let tweens=0;
    if(use)opts.gsap={to:(...a)=>{tweens++;return window.gsap.to(...a);}};
    const p=window[name](node,null,opts);
    p.play(44);
    const until=async condition=>{
      const start=performance.now();
      while(!condition()&&performance.now()-start<2500)await wait();
    };
    await until(()=>p.frame>3);
    const now=p.frame;
    p.play(0);
    const at=p.frame;
    await until(()=>p.frame===0);
    const after=p.frame;
    p.play(44);
    await until(()=>p.frame===44);
    const complete=p.frame,frames=sampled.length;
    await wait();await wait();await wait();
    const extra=sampled.length-frames;
    p.play(0);p.destroy();
    await wait();await wait();
    return {now,at,after,complete,last:p.frame,extra,tweens};
  },{source:draw(art),name:mountName(art),use:!!gsap});
  assert(animation.now>0&&animation.now<44);
  assert.equal(animation.at,animation.now);
  assert.equal(animation.after,0);assert.equal(animation.complete,44);
  assert.equal(animation.last,44);assert.equal(animation.extra,0);
  assert.equal(animation.tweens,gsap?4:0);
  console.log('ok - '+(gsap?'local GSAP':'native')+' pointer, keyboard, reduced motion, actual selection, interruption and cleanup');
}

async function navigate(tab,path,id){
  const url=pathToFileURL(join(root,path)).href;
  const result=await tab.call('Page.navigate',{url});
  assert(!result.errorText);
  for(let i=0;i<200;i++){
    try{
      if(await tab.evaluate(({url,id})=>location.href===url&&document.readyState==='complete'&&
        !!document.getElementById(id),{url,id}))return;
    }catch{ /* The old context is closing. */ }
    await new Promise(r=>setTimeout(r,20));
  }
  assert.fail('Could not open '+path);
}

async function checkInBrowser(scene) {
  const browser=startChrome({args:['--disable-gpu','--disable-extensions','--disable-background-networking']});
  try {
    await browser.ready;
    const tab=await openTab(browser);
    const errors=[];
    browser.on(({method,params})=>{
      if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.exception?.description||params.exceptionDetails.text);
      if(method==='Network.requestWillBeSent'&&/^https?:/.test(params.request.url))errors.push('remote request');
      if(method==='Log.entryAdded'&&params.entry.level==='error')errors.push(params.entry.text);
    });
    for(const k of ['Runtime','Network','Page','Log'])await tab.call(k+'.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await film(tab);
    await gestures(tab);
    if(process.env.TASTE_TEST_GSAP)await gestures(tab,process.env.TASTE_TEST_GSAP);
    await editor(tab,scene);
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
}

async function editor(tab,scene){
  await reduced(tab,true);
  await navigate(tab,join(scene,'index.html'),'timeline');
  const resize=(width,height)=>tab.call('Emulation.setDeviceMetricsOverride',{
    width,height,deviceScaleFactor:1,mobile:width<600
  });
  for(const [w,h] of [[320,568],[390,844],[424,768],[430,916],[620,785],[640,360],[785,922],
    [890,786],[891,786],[1120,629],[1440,900],[1920,1080]]){
    await resize(w,h);
    const issues=await tab.evaluate(async ids=>{
      const el=id=>document.getElementById(id);
      const issues=[];
      const box=n=>n.getBoundingClientRect();
      if(el('select').options.length!==ids.length)return ['unavailable'];
      for(let i=0;i<ids.length;i++){
        el('select').value=i;el('select').dispatchEvent(new Event('change'));
        await new Promise(r=>requestAnimationFrame(r));
        const surface=box(el('canvas')),art=box(el('paper').firstElementChild);
        if(art.x<surface.x-1||art.y<surface.y-1||art.right>surface.right+1||art.bottom>surface.bottom+1||
          art.width<120||art.height<65)issues.push([ids[i],art.width,art.height,'bounds']);
        if(document.documentElement.scrollWidth>innerWidth)issues.push(['overflow',ids[i],document.documentElement.scrollWidth]);
        const buttons=[...el('poses').children];
        if(buttons.length!==6||buttons.some(n=>n.scrollWidth>n.clientWidth+1))issues.push('poses');
        const panels=[...document.querySelectorAll('aside section')].map(box);
        panels.forEach((a,j)=>panels.slice(j+1).forEach(b=>{
          if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)
            issues.push('overlap');
        }));
      }
      return issues;
    },body.map(a=>a.id));
    assert.deepEqual(issues,[],w+' '+JSON.stringify(issues));
  }
  await resize(1280,900);
  const output=await tab.evaluate(async ({custom,invalid})=>{
    const el=id=>document.getElementById(id);
    const tick=()=>new Promise(r=>setTimeout(r,15));
    const input=(node,v,event='input')=>{
      node.value=v;node.dispatchEvent(new Event(event));
    };
    const results=[];
    const confirm=(ok,what)=>{if(!ok)results.push(what);};
    const buttons=el('poses').children,first=el('fields').querySelector('input');
    const change=(name,v)=>input(el(name),v,'change');
    change('select',0);
    confirm(el('frame').textContent==='0 / 44','load');
    input(el('timeline'),14);
    confirm(el('fields').disabled&&!el('guide').hidden&&el('time').disabled,'in-between');
    buttons[3].click();
    confirm(el('where').textContent==='Lift'&&!first.disabled,'snapped');
    const x=+first.value;
    first.focus();input(first,x+3);input(first,x+5);first.blur();
    el('undo').click();confirm(+first.value===x,'grouped undo');
    el('redo').click();confirm(+first.value===x+5,'redo');
    change('time',21);
    confirm(+el('timeline').value===21&&+el('time').value===21,'retime');
    change('time',100);confirm(+el('time').value===21,'crossing prevented');
    input(el('colors').querySelector('input'),'#465fc9');
    confirm(el('paper').querySelector('[fill="#465fc9"]'),'color');
    el('play').click();confirm(+el('timeline').value===44,'reduce');
    el('play').click();confirm(+el('timeline').value===0,'reverse');
    change('select',2);
    confirm(el('frame').textContent==='0 / 37','second sheet');
    change('select',0);buttons[3].click();
    confirm(+first.value===x+5&&+el('time').value===21,'preserve sheet');
    el('reset').click();buttons[3].click();
    confirm(+first.value===x&&+el('time').value===29,'reset');
    el('undo').click();confirm(+first.value===x+5&&+el('time').value===21,'undo reset');
    const open=async data=>{
      const input=el('input'),transfer=new DataTransfer();
      transfer.items.add(new File([data],'art.json',{type:'application/json'}));
      input.files=transfer.files;input.dispatchEvent(new Event('change'));
      for(let i=0;i<100&&!el('status').textContent&&!el('select').value.startsWith('6');i++)await tick();
    };
    await open(invalid);
    confirm(el('select').options.length===6&&el('status').textContent.startsWith('Use a drawing'),'invalid file');
    el('status').textContent='';
    await open(custom);
    confirm(el('select').value==='6'&&el('part').value==='lid'&&+el('timeline').max===39,'custom load');
    return results;
  },{custom:JSON.stringify(tin),invalid:JSON.stringify({...tin,name:'</script><img src=x>'})});
  assert.deepEqual(output,[]);
  // Drag the lid on its own canvas. No user pointer or clipboard involved.
  const point=await tab.evaluate(()=>{
    document.getElementById('pivot').click();
    const node=document.querySelector('#paper [data-joint="lid"]');
    const matrix=node.getScreenCTM(),p=new DOMPoint(87,137).matrixTransform(matrix);
    return {x:p.x,y:p.y,scale:matrix.a};
  });
  const drag=(type,distance,down)=>tab.call('Input.dispatchMouseEvent',{
    type,x:point.x+distance*point.scale,y:point.y,button:'left',buttons:down?1:0,clickCount:1
  });
  await drag('mousePressed',0,true);await drag('mouseMoved',3,true);
  await drag('mouseMoved',9,true);await drag('mouseReleased',9,false);
  const dx=await tab.evaluate(()=>+document.querySelector('#fields input').value);
  assert(Math.abs(dx-9)<.1,'actual pivot drag '+dx);
  const downloaded=await tab.evaluate(async()=>{
    const el=id=>document.getElementById(id);
    el('undo').click();
    const x=+el('fields').querySelector('input').value;
    el('poses').lastElementChild.click();
    el('time').value=49;el('time').dispatchEvent(new Event('change'));
    const ink=el('colors').firstElementChild.firstElementChild;
    ink.value='#9a3e41';ink.dispatchEvent(new Event('input'));
    const blobs=[],names=[];
    // Intercept the local downloads before they reach a downloads folder.
    URL.createObjectURL=b=>{blobs.push(b);return 'blob:local';};
    HTMLAnchorElement.prototype.click=function(){names.push(this.download);};
    for(const choice of ['json','svg','web','rive','tap']){
      const n=blobs.length;
      el('format').value=choice;
      el('format').dispatchEvent(new Event('change'));
      el('save').click();
      for(let i=0;i<100&&n===blobs.length;i++)await new Promise(r=>setTimeout(r,10));
      if(n===blobs.length)return {error:choice+' '+el('status').textContent};
    }
    const items=await Promise.all(blobs.map(b=>new Promise(r=>{
      const reader=new FileReader();
      reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(b);
    })));
    return {items,names,x};
  });
  assert(!downloaded.error,downloaded.error);
  assert.equal(downloaded.x,0);
  assert.deepEqual(downloaded.names,['tin-1.json','tin-1.svg','tin-1-web.zip','tin-1-rive.zip','tin-1-rive.zip']);
  const [json,svg,web,app,toggle]=downloaded.items.map(s=>Buffer.from(s,'base64'));
  const art=JSON.parse(json);
  assert.deepEqual(art,{...tin,colors:['#9a3e41',...tin.colors.slice(1)],frames:[0,7,12,24,31,49]});
  assert(svg.toString().includes('rotate(-78)')&&svg.toString().includes('#9a3e41'));
  assert.deepEqual(unpack(app),project(art));
  assert.deepEqual(unpack(toggle),project(art,true));
  const files=unpack(web);
  assert.doesNotMatch(files['character.js'],/\r/);
  assert.deepEqual(files,compile(art));
  safe(files['example.html']);
  save('changed.html',files['example.html']);
  await navigate(tab,'changed.html','pick');
  const result=await tab.evaluate(async()=>{
    const button=document.querySelector('button');
    const collect=async()=>{button.click();await Promise.resolve();return drawing.frame;};
    return [drawing.frame,await collect(),await collect()];
  });
  assert.deepEqual(result,[0,49,0]);
  console.log('ok - 72 size checks, drag, undo, custom art, colors, timing and five offline exports reopened');
}

try{
  drawingsAndTracks();
  const scene=await command();
  if(!process.argv.includes('--no-browser'))await checkInBrowser(scene);
}finally{
  if(dirname(root)===folder)fs.rmSync(root,{recursive:true,force:true,maxRetries:3});
}

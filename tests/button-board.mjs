// node tests/button-board.mjs [--no-browser]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32 } from 'node:zlib';
import { createHash } from 'node:crypto';
import { runCheck } from './run-check.mjs';
import { pressTools } from '../skills/taste-skill/scripts/lib/button-source.mjs';
import { buttonKit } from '../skills/taste-skill/scripts/lib/button-shapes.mjs';
import { paintTools } from '../skills/taste-skill/scripts/lib/paint-engine.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { pressBoard } from '../skills/taste-skill/scripts/lib/button-board.mjs';

const root=fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-press-'));
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/button.mjs',import.meta.url));
const kit=buttonKit(),paint=paintTools();
const {buttonFiles,destination}=pressTools(kit,paint);
const input={label:'Book tickets',kind:'site',color:'#ed4d22',paper:'#f3eddf',style:'ticket',seed:25};
const other={...input,href:'/exhibitions?sound=1&mode=two',label:'Alte Häuser </script><b>$&</b> "ß"',color:'#ff66aa',paper:'#ffe6fe',style:'door',suffix:'detail'};
const read=(dir,key)=>fs.readFileSync(join(root,dir,key),'utf8');

function basic(){
  for(const href of ['#tickets','/shows', './about/', '../records?a=b&c=d','hören.html','?view=1',
    'mailto:enquiries+me@example.org','tel:+492241235','https://example.org/one?a=b&c=d'])
    assert.equal(destination(href),href);
  for(const href of ['','#','?','//assets','//','/\\example.org','\\\\example.com','https:/','https://','https://a:b@example.org','http://example.org',
    'data:text/plain,abc','mailto:me@example.com?subject=1','mailto:sub%0a@example.com','tel:abc','script:alert()','blob:','javascript:alert(1)',
    ' JAVASCRIPT:alert(1)','\nscript:','\u200Bjavascript:1','#title" onfocus="alert(1)','file:/path.html','\ud800',null,[],{}])
    assert.throws(()=>destination(href));
  for(const arg of [{label:' '},{label:4},{label:'\u200b'},{label:'\u202eOpen'},{label:'x\0'},{label:'xx\n'},
     {label:'x'.repeat(81)},{href:'#'},{kind:'dashboard'},{style:'constructor'},{style:[]},{color:'red'},{paper:['ffeedd']},
     {suffix:'1'},{suffix:'../'},{suffix:'x" onclick="1'},{kind:undefined}])
    assert.throws(()=>buttonFiles({...input,...arg}));
  const sources=buttonFiles(other);
  assert.match(sources.files['button.html'],/class="ts-button-detail" href="\/exhibitions\?sound=1&amp;mode=two"/);
  assert(!sources.files['button.html'].includes('<b>'));
  const board=pressBoard(other,true);
  const scripts=Array.from(board.matchAll(/<script>([\s\S]*?)<\/script>/g));
  assert.equal(scripts.length,1);
  assert(!board.includes(other.label));
  assert(board.includes("script-src 'sha256-"+createHash('sha256').update(scripts[0][1]).digest('base64')+"'"));
  const colors=['000000','ffffff','cc7722','cc77cc','1d7155','777777','444444','5e222b',
    '8b4175','ff2958','fffed5','1badf7','3522ef','cabbbb','b82fff','0099ff','ff9c00','f001ff','707070'];
  const contrast=(a,b)=>{
    const l=v=>v.slice(1).match(/../g).reduce((s,c,i)=>{
      const x=parseInt(c,16)/255;
      return s+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    },.05);
    return Math.max(l(a),l(b))/Math.min(l(a),l(b));
  };
  let trials=0;
  for(const color of colors)for(const paper of colors)for(const style of ['key','quiet','ticket']){
    const {pair,files}=buttonFiles({...input,color,paper,style});
    const ground=kit.outline(style)?pair.page:pair.surface;
    assert.equal(pair.ratio,Math.floor(contrast(ground,pair.label)*100)/100);
    assert(pair.ratio>=4.5&&contrast(pair.page,pair.surface)>=3);
    assert(files['button.css'].includes('--ts-fill: '+pair.surface));
    if(!kit.outline(style))assert(files['button.css'].includes('--ts-label: '+pair.label));
    trials++;
  }
  console.log('ok -',trials,'color pairs, explicit link protocols, literal labels, CSS names and script hash');
}

async function command(){
  const run=async(args,success=true)=>{
    const out=await runCheck([cli,...args],root,60000);
    assert.equal(out.status,success?0:1,out.error?.message||out.stderr);
    return out.stdout;
  };
  assert.match(await run(['--help']),/--href/);
  const valid=['Book tickets','--seed','25','--json'];
  for(const extra of [['--href','javascript:1'],['--style','../'],['--color','0'],['--kind','app'],['--seed','0.2'],['--action','extra'],['more']]){
    await run(['Book tickets',...extra],false);
  }
  assert.deepEqual(fs.readdirSync(root),[]);
  const a=JSON.parse(await run(valid));
  assert.equal(a.style,'ticket');
  const html=read(a.folder,'index.html');
  assert(html===pressBoard(input,false),'matching initial editor');
  assert(!JSON.stringify(a).includes('tickets'));
  const {files}=buttonFiles(input);
  for(const [key,value]of Object.entries(files))assert.equal(value,read(a.folder,key));
  fs.writeFileSync(join(root,a.folder,'button.css'),'local edits');
  const b=JSON.parse(await run(valid));
  assert.notEqual(a.folder,b.folder);
  assert.equal(read(a.folder,'button.css'),'local edits');
  assert(read(b.folder,'index.html')===html,'byte replay');
  const c=JSON.parse(await run(['Open','--href','#details','--suffix','test','--style','key','--kind','dashboard','--json']));
  assert.equal(read(c.folder,'button.html'),'<a class="ts-button-test" href="#details">Open</a>\n');
  assert.deepEqual(fs.readdirSync(join(root,c.folder)).sort(),['button.css','button.html','index.html']);
  const path=join(root,'.taste-skill/button/solid'),out=join(root,'local');
  fs.mkdirSync(out);
  fs.symlinkSync(out,path,'junction');
  try{
    await run(['Open','--style','solid'],false);
    assert.deepEqual(fs.readdirSync(out),[]);
  }finally{fs.unlinkSync(path)}
  console.log('ok - CLI, isolated results, byte replay, link and overwrite refusal');
  return html;
}

function contents(archive){
  const data=Buffer.from(archive),files={};
  let pos=0;
  while(data.readUInt32LE(pos)===0x04034b50){
    assert.equal(data.readUInt16LE(pos+8),0);
    const size=data.readUInt32LE(pos+18),names=data.readUInt16LE(pos+26);
    const name=data.toString('utf8',pos+30,pos+30+names);
    const start=pos+30+names+data.readUInt16LE(pos+28);
    const raw=data.subarray(start,start+size);
    assert.equal(crc32(raw),data.readUInt32LE(pos+14));
    files[name]=raw.toString('utf8');
    pos=start+size;
  }
  assert.equal(data.readUInt32LE(pos),0x02014b50);
  assert.equal(data.readUInt32LE(data.length-22),0x06054b50);
  return files;
}

async function editor({call:c,evaluate:ev},html){
  const screen=(width,height=820,mobile=false)=>c('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:1});
  await screen(1280);
  const {frameTree}=await c('Page.getFrameTree');
  const load=html=>c('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  await load(html);
  const bind=()=>ev(()=>{
    const el=id=>document.getElementById(id);
    window.test={el,mode:which=>document.querySelector('[name=mode][value='+which+']').click(),
      set:(id,value)=>{
        el(id).value=value;
        el(id).dispatchEvent(new Event('input',{bubbles:true}));
      }};
    const captured=new Map();
    const create=URL.createObjectURL.bind(URL);
    URL.createObjectURL=blob=>{const url=create(blob);captured.set(url,blob);return url};
    HTMLAnchorElement.prototype.click=function(){if(this.download)test.saved=captured.get(this.href)};
    return [el('sample').innerText,el('error').textContent,el('save').disabled];
  });
  assert.deepEqual(await bind(),[input.label,'',false]);
  const zip=()=>ev(async()=>{
    test.el('save').click();
    const data=new Uint8Array(await test.saved.arrayBuffer());
    return Array.from(data);
  });
  assert.deepEqual(contents(await zip()),buttonFiles(input).files);
  for(const [style,label] of Object.entries({swatch:'Try your colours',book:'Read the story',tray:'Download a map',route:'Anreise planen',compare:'Compare runs'})){
    await ev(label=>{
      test.set('shape','');
      test.set('label',label);
    },label);
    assert.deepEqual(contents(await zip()),buttonFiles({...input,label,style}).files,style);
  }
  await ev(()=>test.el('reset').click());
  const split=await ev(()=>{
    const {set,el}=test;
    const state=()=>el('split').hidden;
    set('shape','curtain');
    set('space',144);
    set('label','Ausstellungsprogramm');
    const long=state();
    set('label','Get seats');
    const short=state();
    set('label','Ausstellungsprogramm');
    set('space',el('space').max);
    const wide=state();
    el('reset').click();
    return [long,short,wide];
  });
  assert.deepEqual(split,[false,true,true]);
  const measure=()=>ev(()=>{
    const {el}=test,b=el('sample').firstElementChild;
    const rect=n=>n.getBoundingClientRect();
    const area=rect(el('area')),stage=rect(el('stage'));
    let failure='';
    for(const n of [el('display'),el('fields'),el('clock'),el('width'),el('space'),el('modes'),el('zoom'),el('time'),el('next'),el('paper'),el('label'),b]){
      const r=rect(n);
      const panel=n.closest('#display');
      if(!r.width)continue;
      if(r.left<-.5||r.right>innerWidth+.5||
        panel&&(r.left<rect(panel).left-.5||r.right>rect(panel).right+.5))failure=n.id||n.className;
    }
    const box=rect(b);
    if(box.top<stage.top||box.bottom>stage.bottom||Math.abs(box.height-area.height)>4||area.height>=4096)failure='height';
    if(document.body.scrollWidth>innerWidth)failure='scroll';
    return failure;
  });
  for(const w of [320,360,375,390,410,640,641,769,930,931,1024,1440,1920]){
    await screen(w);
    for(const state of ['live','hover','press','off']){
      await ev(state=>{
        test.mode(state);
        test.set('label','Tickets für Samstag reservieren');
      },state);
      assert.equal(await measure(),'',w+' '+state);
    }
  }
  await screen(1320);
  const broken=await ev(async()=>{
    const {el,mode,set}=test,issues=[];
    el('reset').click();
    const sampling=async()=>{
      await new Promise(resolve=>requestAnimationFrame(resolve));
      const b=el('sample').firstElementChild;
      return [null,'::before','::after'].map(p=>{
        const s=getComputedStyle(b,p);
        return [s.transform,s.clipPath,s.borderRadius,s.opacity,s.boxShadow,s.backgroundSize,s.backgroundPosition];
      }).flat().join('/');
    };
    for(const option of el('shape').options){
      if(!option.value)continue;
      set('shape',option.value);
      for(const state of ['hover','press']){
        mode(state);
        const max=+el('time').max;
        if(el('transport').hidden)issues.push([state,option.value,'no motion']);
        const seek=async ms=>{set('time',ms);return sampling()};
        const end=await seek(max),start=await seek(0),part=await seek(16),back=await seek(0);
        if(new Set([start,part,end]).size<3||start!==back)issues.push([state,option.value,'seek']);
        if(!el('sample').firstElementChild.getAnimations({subtree:true}).some(a=>a.playState==='paused'))issues.push([state,option.value,'no transition']);
      }
    }
    return issues;
  });
  assert.deepEqual(broken,[]);
  const before=await ev(()=>{
    const {el,set}=test;
    el('reset').click();
    const first=el('snippet').textContent;
    const names=[];
    for(let i=0;i<6;i++){el('next').click();names.push(el('shape').value)}
    el('reset').click();
    el('link').click();
    set('href','javascript:alert(1)');
    return [first,names,el('save').disabled,el('error').textContent.length>0,el('snippet').textContent];
  });
  assert.equal(before[0],buttonFiles(input).files['button.html'].trim());
  assert.equal(new Set(before[1]).size,6);
  assert.deepEqual(before.slice(2),[true,true,'']);
  const edited=await ev(value=>{
    const {el,set}=test;
    for(const k of ['href','color','paper','label','suffix'])set(k,value[k]);
    set('shape',value.style);
    const b=el('sample').firstElementChild;
    return [b.nodeName,b.className,b.textContent,b.getAttribute('href'),el('save').disabled,!!el('adjusted').textContent];
  },other);
  assert.deepEqual(edited,['A','ts-button-detail',other.label,'#sample',false,true]);
  assert.deepEqual(contents(await zip()),buttonFiles(other).files);
  const ink={...other,style:'iris'};
  assert.deepEqual(await ev(()=>{
    test.set('shape','iris');
    const b=test.el('sample').firstElementChild, text=b.firstElementChild;
    return [b.childNodes.length,text.localName,text.textContent,getComputedStyle(text).backgroundClip];
  }),[1,'span',ink.label,'text']);
  assert.deepEqual(contents(await zip()),buttonFiles(ink).files);
  await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const reduced=await ev(()=>{
    test.mode('hover');
    const {el}=test;
    return [el('transport').hidden,el('reduced').hidden,el('sample').getAnimations({subtree:true}).length];
  });
  assert.deepEqual(reduced,[true,false,0]);
  await screen(390,844,true);
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:3});
  const spot=await ev(()=>{
    const {el}=test;
    el('reset').click();
    const {x,y,width,height}=el('sample').firstElementChild.getBoundingClientRect();
    return {x:x+width/2,y:y+height/2};
  });
  for(const type of ['touchStart','touchEnd'])await c('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?[spot]:[]});
  assert.match(await ev(()=>test.el('status').textContent),/Press registered/);
  const dense={...input,kind:'dashboard',style:'key'};
  // setDocumentContent would keep enforcing the previous editor's script hash.
  await c('Page.navigate',{url:'about:blank'});
  assert.equal(await ev(()=>document.querySelector('#display')===null),true);
  await load(pressBoard(dense,true));
  assert.deepEqual(await bind(),[input.label,'',false]);
  const desk=await ev(()=>Array.from(test.el('shape').options,v=>v.value));
  assert.deepEqual(desk,['','solid','quiet','key']);
  assert.deepEqual(contents(await zip()),buttonFiles(dense).files);
  console.log('ok - 13 widths, real transition seeking, reduced motion, touch tap and eight exact CSS + HTML downloads');
}

try{
  basic();
  const html=await command();
  if(!process.argv.includes('--no-browser'))await pictureLab(tab=>editor(tab,html));
}finally{fs.rmSync(root,{recursive:true,force:true})}

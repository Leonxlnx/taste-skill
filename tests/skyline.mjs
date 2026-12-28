// node tests/skyline.mjs [--no-browser]
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {picture,sentinel} from './fixture-picture.mjs';
import {pictureLab} from '../skills/taste-skill/scripts/lib/style-picture.mjs';

const file=fileURLToPath(new URL('../skills/taste-skill/scripts/skyline.mjs',import.meta.url));
const root=fs.mkdtempSync(path.join(tmpdir(),'taste-sky-'));
const run=(...args)=>spawnSync(process.execPath,[file,...args],{cwd:root,encoding:'utf8',timeout:45000,windowsHide:true});
function files(folder,...args){
  const done=run('cape',...args);
  assert.equal(done.status,0,done.stderr);
  assert.equal(done.stdout.trim(),'.taste-skill/'+folder);
  const dir=path.join(root,'.taste-skill',folder);
  assert.deepEqual(fs.readdirSync(dir).sort(),['skyline.css','skyline.js']);
  const [css,js]=['css','js'].map(k=>fs.readFileSync(path.join(dir,'skyline.'+k),'utf8'));
  for(const s of [css,js]){
    assert(!s.includes(sentinel)&&!s.includes(root));
    assert(!/private|\.png|[Nn]a[Nn]|Infinity|data:image|url\(|@import|<script|https?:|requestAnimationFrame/.test(s));
  }
  assert(css.includes('prefers-reduced-motion:no-preference')&&css.includes('forced-colors:none'));
  assert(css.includes('position:sticky')&&!js.includes('onscroll'));
  const line=JSON.parse(js.slice(js.lastIndexOf('[['),js.lastIndexOf(']]')+2));
  return {line,css,js};
}
try{
  assert.match(run('--help').stdout,/--exact/);
  const roof=['--exact','0,60','25,60','25,33.3','100,33.3'];
  for(const args of [
    [],['9',...roof],['x]*/',...roof],['a");',...roof],['north','--exact','0,44'],
    ['north','--exact','0,24','100,100.2'],['n','--exact','0,30','101,40','100,25'],
    ['n','--exact','0,24','71,26','65,26','100,31'],['n','--exact','1,0','100,0'],
    ['n','--exact','0,10','15,20'],['n','--exact','0,10','100,15e1'],
    ['n','--exact','0,10','100,2);alert(1)'],['n','--exact',...Array(80).fill('0,60'),'100,33'],
    ['n','https://invalid.test/photo.jpg','0,30','100,30'],
    ['n','photo.svg','0,10','100,40']
  ]){
    const r=run(...args);
    assert.equal(r.status,1,String(args));
    assert.equal(r.stdout,'');
  }
  assert.deepEqual(fs.readdirSync(root),[]);
  const a=files('skyline',...roof);
  assert.deepEqual(a.line,[[0,60],[25,60],[25,33.3],[100,33.3]]);
  assert.deepEqual(a,files('skyline-2',...roof));
  if(!process.argv.includes('--no-browser')){
    const w=540,h=320;
    const edge=x=>137+Math.round(9*Math.cos(x/27)+4*Math.sin(x/11));
    const data=picture(w,h,(x,y)=>y<edge(x)?0xe4f6fd:0x242931);
    fs.writeFileSync(path.join(root,'private.png'),data);
    const {css,js,line}=files('skyline-3','private.png','0,43','50,43','100,43');
    assert.equal(line[0][0],0);
    assert.equal(line.at(-1)[0],100);
    const miss=line.map(([u,v])=>Math.abs(v*h/100-edge(Math.round(u*(w-1)/100))));
    assert(Math.max(...miss)<1.02,'known silhouette, max error '+Math.max(...miss));
    await pictureLab(async tab=>{
      const {frameTree}=await tab.call('Page.getFrameTree');
      const html='<!doctype html><style>'+css+'body{margin:0}body:after{content:"";display:block;height:200vh}'+
        '[data-sky]{height:600px;min-height:0;--sky-top:30px}h1{font:80px/1 sans-serif;text-align:center}</style>'+
        '<div data-sky="cape"><img width="'+w+'" height="'+h+'" alt="" src="data:image/png;base64,'+data.toString('base64')+
        '"><div><h1>Cape</h1></div></div><script>'+js+'</script>';
      await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
      const result=await tab.evaluate(async()=>{
        const img=document.querySelector('img'),box=img.nextElementSibling,h1=document.querySelector('h1');
        const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        await img.decode();
        await tick();
        const props=()=>[Math.round(h1.getBoundingClientRect().top),getComputedStyle(h1).position,getComputedStyle(box).clipPath.slice(0,7)];
        const a=[props()];
        scrollTo(0,195);await tick();a.push(props());
        scrollTo(0,0);await tick();a.push(props());
        h1.style.fontSize='440px';await tick();a.push(props());
        h1.style.removeProperty('font-size');await tick();a.push(props());
        return a;
      });
      const pass=[30,'sticky','polygon'];
      assert.deepEqual(result,[pass,pass,pass,[30,'static','none'],pass]);
    });
  }
  console.log('Skyline checks passed');
}finally{
  if(path.dirname(root)===tmpdir()&&path.basename(root).startsWith('taste-sky-'))fs.rmSync(root,{recursive:true,force:true});
}

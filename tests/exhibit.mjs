// node tests/exhibit.mjs [--no-browser]
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collection, preview, frameRatio, pictureKind } from '../skills/taste-skill/scripts/exhibit.mjs';
import { exhibition } from '../skills/taste-skill/assets/exhibit/exhibit.mjs';
import { bundle } from '../skills/taste-skill/scripts/lib/style-export.mjs';
import { unpack } from './stored-zip.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';

for (const ratio of ['0:1', '33000:22000', '2', '1:8', '2:0', '1:2.5', '12:5','1:1\n'])
  assert.throws(()=>frameRatio(ratio),/ratio|whole/);
for (const cfg of [{seed:NaN},{layout:'flat'},{fit:'none'},{seed:-1},{seed:2**32}]) assert.throws(()=>preview(cfg));
for (const p of [['wall',1,1,100,100],['table',25,1,800,400],['ring',4,0,320,500],['table',6,1,0,4],['wall',8,1,Infinity,0]])
  assert.throws(()=>exhibition(...p));
assert.equal(pictureKind(Buffer.from([0xff,0xd8,0xff])),'jpg');
for (const chunk of ['<svg>', '<html>', 'JPEG', 'RIFF1234WAV ']) assert.throws(()=>pictureKind(Buffer.from(chunk)));
for (const k of ['Other.tsx','../ExhibitView.tsx','Exhibit.tsx','/exhibit.d.mts','a/exhibit.d.mts','..\\photo.jpg'])
  assert.throws(()=>bundle({[k]:'text'}));
assert.throws(()=>bundle({'portrait.svg':new Uint8Array(4)}));
const page=preview({seed:438,layout:'ring'})['index.html'];
const program=page.match(/<script>([\s\S]+?)<\/script>/)[1];
new Script(program);
assert.equal(page,preview({seed:438,layout:'ring'})['index.html']);
assert(page.includes('sha256-'+createHash('sha256').update(program).digest('base64')));
assert(page.includes('img-src data: blob:')&&!/https?:\/\/(?!www.w3.org)/.test(program));
assert(!program.includes('\r'));
console.log('ok - camera inputs, file types and offline studio policy');

function overlap(a,b) {
  function gap(p) {
    return p.some(([x,y],i)=>{
      const [u,v]=p[(i+1)%4];
      const project=([a,b])=>(y-v)*a+(u-x)*b;
      const one=a.map(project),two=b.map(project);
      return Math.max(...one)<Math.min(...two)||Math.max(...two)<Math.min(...one);
    });
  }
  return !gap(a)&&!gap(b);
}
// A 12-piece pocket gallery should keep a recognisable and usable table.
for (const width of [268,284,308,320,350,390]) {
  const view=exhibition('table',12,1.28,width,304,76429);
  assert.equal(view.layout,'table');
  assert(view.minSide>=36);
  assert(view.poses.every(p=>p.rx>.15&&p.rz!==0));
  for (const [i,c] of view.boxes.entries()) for (let j=i+1;j<12;j++)
    assert(!overlap(c,view.boxes[j]));
}
let grids=0,pairs=0,rescued=0;
for (const layout of ['table','wall','ring']) for (const [width,height] of [[320,532],[1440,810],[1120,440],[600,980]]) {
  for (const ratio of [.5,.8,1,1.5,2.25]) for (let count=3;count<=24;count++) for (const seed of [0,7,0xffffffff]) {
    const m=exhibition(layout,count,ratio,width,height,seed);
    assert.equal(m.boxes.length,count);
    assert(m.minSide>=32,[layout,ratio,count,width,m.minSide]);
    if (m.layout!==layout) {assert.equal(m.layout,'wall');rescued++;}
    for (const [i,c] of m.boxes.entries()) {
      for (const [x,y] of c) assert(x>0&&x<width&&y>0&&y<height);
      for (let j=i+1;j<count;j++) {
        assert(!overlap(c,m.boxes[j]),[layout,ratio,count,width,seed,i,j]);
        pairs++;
      }
    }
    grids++;
  }
}
assert(rescued>0);
console.log('ok -',grids,'projections,',pairs,'pairs,',rescued,'low angle fallbacks');

const folder=mkdtempSync(join(tmpdir(),'exhibit-'));
const image=join(folder,'original.png'),manifest=join(folder,'works.json');
const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
const hostile='</title><script>window.marker=1</script>';
const entry={name:'Black on white',alt:'Blue & "green"',src:'original.png'};
const input={title:hostile,works:[entry,{...entry,name:hostile,second:entry},entry]};
writeFileSync(image,bytes,{flag:'wx'});
writeFileSync(manifest,JSON.stringify(input),{flag:'wx'});
try {
  const built=collection(manifest,{layout:'wall',ratio:'3:2',seed:7});
  assert.equal((built['index.html'].match(/<script>/g)||[]).length,1);
  assert(!built['index.html'].includes(hostile));
  assert(built['index.html'].includes('Blue &amp; &quot;green&quot;'));
  // Vite resolves .mjs before .tsx. Assert that extensionless React imports
  // also resolve on case-insensitive volumes.
  const entries=Object.keys(built).filter(key=>/\.(?:mjs|tsx|js|jsx|ts)$/.test(key)&&!key.endsWith('.d.ts'));
  const bases=entries.map(k=>k.toLowerCase().replace(/\.[^.]+$/,''));
  assert.equal(new Set(bases).size,bases.length);
  assert.match(built['ExhibitView.tsx'],/export (?:function|const) Exhibit\b/);
  assert(Object.values(built).some(v=>typeof v==='string'&&v.includes('from "./ExhibitView"')));
  const box=unpack(Buffer.from(await bundle(built).arrayBuffer()),{binary:true});
  assert(box['piece-2-back.png'].equals(bytes));
  assert.equal(JSON.parse(box['works.json']).works[1].name,hostile);
  for (const name of ['../test.png','.config.jpg','data:test.jpg','sub\\..\\x.jpg','bad.svg','scheme://invalid.invalid/example.png','/file.png','C:\\nonexistent.png']) {
    writeFileSync(manifest,JSON.stringify({...input,works:[{...entry,src:name},entry,entry]}));
    assert.throws(()=>collection(manifest));
  }
} finally {
  unlinkSync(manifest);unlinkSync(image);rmdirSync(folder);
}
console.log('ok - JSON labels, confined paths and byte-exact front and back files');

if (!process.argv.includes('--no-browser')) {
  const browser=startChrome();
  try {
    await browser.ready;
    const tab=await openTab(browser);
    const settle=()=>tab.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    const screen=(width,height)=>tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await screen(1280,800);
    const {frameTree}=await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:page});
    await settle();
    const moving=await tab.evaluate(()=>{
      document.querySelector('[data-arrange=table]').click();
      const box=document.getElementById('work');
      return box.hasAttribute('data-exhibit-moving')||matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    assert(moving,'The new camera should take over the old one.');
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await settle();
    const result=await tab.evaluate(async()=>{
      const root=document.getElementById('work'),tiles=[...root.querySelectorAll('[data-exhibit-piece]')];
      const key=value=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:value,bubbles:true,cancelable:true}));
      await Promise.all([...root.querySelectorAll('img')].map(img=>img.decode()));
      tiles[0].focus();key('End');
      const end=tiles[11]===document.activeElement&&tiles[11].tabIndex===0&&tiles[0].tabIndex===-1;
      tiles[11].click();
      const inside=tiles[0].inert&&!tiles[11].inert&&root.dataset.exhibitSide==='front';
      const flip=root.querySelector('[data-exhibit-do=flip]');
      flip.focus();flip.click();
      const back=root.dataset.exhibitSide==='back'&&flip.getAttribute('aria-pressed')==='true'&&
        tiles[11].getAttribute('aria-description')===tiles[11].querySelector('[data-exhibit-back]').alt;
      tiles[11].focus();key('ArrowRight');
      const wrapped=document.activeElement===tiles[0]&&root.dataset.exhibitSide==='back'&&tiles[11].inert;
      key('Escape');
      const returned=tiles.every(e=>!e.inert)&&root.dataset.exhibitSide==='index'&&flip.hidden&&
        !root.hasAttribute('data-exhibit-moving');
      // Simulate engines that do not focus buttons on pointer activation.
      const click=el=>{
        document.activeElement.blur();
        el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));
        return document.activeElement===el;
      };
      const entry=click(tiles[2]),reverse=click(flip);
      key('Escape');
      const exit=root.dataset.exhibitSide==='index'&&document.activeElement===tiles[2];
      return {end,inside,back,wrapped,returned,entry,reverse,exit};
    });
    assert.deepEqual(result,{end:true,inside:true,back:true,wrapped:true,returned:true,entry:true,reverse:true,exit:true});
    const late=await tab.evaluate(async()=>{
      const root=document.createElement('section'),view=document.createElement('div');
      root.append(view);
      view.dataset.exhibitView='';
      for (let k=0;k<4;k++) {
        const button=document.createElement('button'),sheet=document.createElement('span');
        button.dataset.exhibitPiece='';
        button.dataset.exhibitName='Work '+k;
        const face=document.createElement('span');
        face.dataset.exhibitFront='';sheet.append(face);
        button.append(sheet);view.append(button);
      }
      const img=new Image();
      img.dataset.exhibitBack='';
      let resolve,reject;
      Object.defineProperties(img,{complete:{value:false},decode:{value:()=>new Promise((ok,no)=>{resolve=ok;reject=no;})}});
      view.children[1].firstChild.append(img);
      document.body.append(root);
      const html=root.outerHTML,events=[];
      const api=exhibit(root,{onChange:s=>events.push(s.index),onError:(k,side)=>events.push(side+' '+k)});
      api.show(1,'back');
      const loading=root.getAttribute('aria-busy')==='true'&&api.state.side==='index';
      view.children[0].dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
      resolve();await Promise.resolve();
      const cancelled=api.state.side==='index'&&!root.hasAttribute('aria-busy');
      api.show(1,'back');api.show(2);resolve();await Promise.resolve();
      api.show(1,'back');reject();await Promise.resolve();
      const quiet=api.state.index===2&&api.state.side==='front'&&!root.hasAttribute('aria-busy');
      api.show(1,'back');api.destroy();api.destroy();resolve();await Promise.resolve();
      const clean=root.outerHTML===html;
      root.remove();
      return {loading,cancelled,events,quiet,clean};
    });
    assert.deepEqual(late,{loading:true,cancelled:true,events:[2,'back 1'],quiet:true,clean:true});
    const files=await tab.evaluate(async()=>{
      const root=document.createElement('section'),view=document.createElement('div');
      root.append(view);
      view.dataset.exhibitView='';
      const src=i=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+(30+i)+'" height="25"></svg>');
      for(let k=0;k<4;k++){
        const tile=document.createElement('button'),sheet=document.createElement('span'),img=document.createElement('img');
        tile.dataset.exhibitPiece='';img.dataset.exhibitFront='';
        img.src=src(k);img.dataset.exhibitFull=src(k+4);
        sheet.append(img);tile.append(sheet);view.append(tile);
      }
      document.body.append(root);
      const html=root.outerHTML;
      const imgs=[...view.querySelectorAll('img')];
      const native=window.Image,waiting=[],errors=[];
      class Deferred extends native {
        decode(){return new Promise((ok,no)=>waiting.push({ok,no,src:this.src}))}
      }
      try {
        window.Image=Deferred;
        const settle=()=>Promise.all(imgs.map(img=>img.decode()));
        await settle();
        const api=exhibit(root,{onError:(k,side)=>errors.push([k,side])});
        if(waiting.length)throw Error('Large image requested on index.');
        const full=()=>imgs.flatMap((img,k)=>img.src===src(k+4)?[k]:[]);
        api.show(0);api.show(1);waiting[0].ok();waiting[1].ok();await Promise.resolve();await settle();
        const race=full();
        api.show(2);waiting[2].no();await Promise.resolve();
        const status=api.state.index;
        api.show(2);waiting[3].ok();await Promise.resolve();await settle();
        api.show(1);api.show(3);waiting[4].ok();await Promise.resolve();await settle();
        const pair=full();
        api.show(0);api.destroy();waiting[5].ok();await Promise.resolve();
        const clean=html===root.outerHTML;
        const second=exhibit(root,{index:2,side:'front'});
        await settle();waiting[6].ok();await Promise.resolve();
        const linked=full();
        second.destroy();
        return {race,errors,status,pair,linked,clean};
      } finally {window.Image=native;root.remove()}
    });
    assert.deepEqual(files,{race:[1],errors:[[2,'front']],status:2,pair:[1,3],linked:[2],clean:true});
    console.log('ok - small index files, sharper links, latest selection, decode errors, two mounted full images and restoration');
    for (const width of [1440,815,390,320]) {
      await screen(width,760);await settle();
      const ok=await tab.evaluate(()=>{
        const tiles=[...document.querySelectorAll('[data-exhibit-piece]')];
        return document.documentElement.scrollWidth<=innerWidth&&tiles.length===12&&tiles.every(tile=>{
          const {x,y,width,height}=tile.getBoundingClientRect();
          return tile.contains(document.elementFromPoint(x+width/2,y+height/2));
        });
      });
      assert(ok,'Check exhibit hit areas at '+width);
    }
    await tab.close();
    console.log('ok - camera motion, keyboard, reduced motion, delayed files, cleanup and hit areas');
  } finally {await browser.close()}
}

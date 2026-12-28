// Local stereo samples are synthesized for the test. No media or network required.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { runCheck } from './run-check.mjs';
import { picture } from './fixture-picture.mjs';
import { scoreFiles } from '../skills/taste-skill/scripts/lib/score-player.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { route } from '../skills/taste-skill/scripts/lib/story-routes.mjs';

const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-score-'));
const script=fileURLToPath(new URL('../skills/taste-skill/scripts/score.mjs',import.meta.url));
const line='"><img src=q onerror=alert(1)> & </script> · 音';
const opts={title:line,text:line,src:'song.wav',color:'#f9ba7d',shape:'shell'};
const sample=scoreFiles({...opts,info:{duration:2,data:'AA=='},photo:'frame.png'});
assert.match(route('portfolio','listening')[1].proof,/score\.mjs/);
assert.match(route('site','audio')[1].proof,/score\.mjs/);
assert(!sample['section.html'].includes(line));
assert(!sample['score.js'].includes(line));
assert.match(sample['index.html'],/&lt;\/script&gt;/);
assert.match(sample['section.html'],/audio controls/);
assert.match(sample['section.html'],/src="song\.wav"/);
assert(!/autoplay|https?:|fetch\(|\.innerHTML/.test(Object.values(sample).join('\n')));
new Script(sample['score.js']);

async function run(args,status=0){
  const r=await runCheck([script,...args],root,60000);
  assert.equal(r.status,status,[...args,r.error,r.stderr].join(' '));
  return status===0?r.stdout:r.stderr;
}

// Two seconds low, one second silence, one second high.
// Opposite phase in each channel. Mixing the stereo pair to mono would cancel it.
function tone(seconds=4,silent=false){
  const rate=16384,n=Math.round(seconds*rate),length=n*4;
  const bytes=Buffer.alloc(44+length);
  bytes.write('RIFF',0);bytes.writeUInt32LE(length+36,4);bytes.write('WAVEfmt ',8);
  bytes.writeUInt32LE(16,16);bytes.writeUInt16LE(1,20);bytes.writeUInt16LE(2,22);
  bytes.writeUInt32LE(rate,24);bytes.writeUInt32LE(rate*4,28);
  bytes.writeUInt16LE(4,32);bytes.writeUInt16LE(16,34);
  bytes.write('data',36);bytes.writeUInt32LE(length,40);
  for(let i=0;i<n&&!silent;i++){
    const t=i/rate,f=t<2?136:t>=3?3200:0;
    const value=Math.round(20000*Math.sin(2*Math.PI*f*t));
    bytes.writeInt16LE(value,44+4*i);bytes.writeInt16LE(-value,46+4*i);
  }
  return bytes;
}

async function browserTest(section,css,js){
  const b=startChrome({args:['--mute-audio','--disable-background-networking','--autoplay-policy=no-user-gesture-required']});
  try {
    await b.ready;
    const data='data:audio/wav;base64,'+tone().toString('base64');
    const render=async (mode='live')=>{
      const t=await openTab(b);
      await t.call('Network.enable');
      await t.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
      const {frameTree}=await t.call('Page.getFrameTree');
      const clip=section.replace(/<img .*?>/,'').replace(/src="[^"]+?wav"/,'src="'+data+'"');
      const html='<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}'+css+'</style>'+
        clip+clip.replace('data-ts-score="shell"','data-ts-score="ridge"')+(mode==='live'?'<script>'+js+'</script>':'');
      await t.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
      return t;
    };
    const t=await render();
    for(const width of [1440,800,760,390,320,240]){
      await t.call('Emulation.setDeviceMetricsOverride',{width,height:800,mobile:width<600,deviceScaleFactor:1});
      const errors=await t.evaluate(async label=>{
        const misses=[];
        for(const el of document.querySelectorAll('figure')){
          el.scrollIntoView();
          const q=s=>el.querySelector(s),c=q('canvas');
          for(let i=0;i<8;i++)await new Promise(r=>requestAnimationFrame(r));
          if(!el.hasAttribute('data-score-ready')||q('input').disabled||q('div').hidden)misses.push('missing controls');
          if(q('h2').textContent!==label||q('img')||!q('audio').paused)misses.push('content');
          if(document.documentElement.scrollWidth>innerWidth||el.scrollWidth>el.clientWidth+1)misses.push('overflow');
          const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
          if(!data.some(x=>x))misses.push('art');
          if(q('button').getBoundingClientRect().width<44)misses.push('target');
        }
        return misses;
      },line);
      assert.deepEqual(errors,[],width+'px');
    }
    for(const mode of ['no-preference','reduce']){
      await t.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:mode}]});
      const result=await t.evaluate(async()=>{
        const [first,second]=document.querySelectorAll('figure'),q=s=>first.querySelector(s);
        const box=q('canvas'),seek=q('input'),audio=q('audio');
        const frames=async()=>{for(let i=0;i<9;i++)await new Promise(r=>requestAnimationFrame(r))};
        first.scrollIntoView();
        audio.currentTime=0;
        await frames();
        const snap=box.toDataURL();
        seek.value='3.2';seek.dispatchEvent(new Event('input'));
        await frames();
        const changed=snap!==box.toDataURL();
        const position=audio.currentTime;
        audio.currentTime=0;
        q('button').click();await frames();
        const one=!audio.paused;
        second.querySelector('button').click();await frames();
        const transfer=audio.paused&&!second.querySelector('audio').paused;
        second.querySelector('button').click();await frames();
        return [changed,position,one,transfer,second.querySelector('audio').paused];
      });
      assert.deepEqual(result,[mode!=='reduce',3.2,true,true,true]);
    }
    const rapid=await t.evaluate(async()=>{
      const buttons=[...document.querySelectorAll('button')];
      const audio=[...document.querySelectorAll('audio')];
      for(const i of [1,0,1,0,1,0])buttons[i].click();
      await new Promise(r=>setTimeout(r,140));
      const picked=audio.map(a=>a.paused);
      audio[0].pause();
      for(const i of [1,0,1,0,1]){
        audio[1-i].pause();
        audio[i].play().catch(()=>{});
      }
      await new Promise(r=>setTimeout(r,140));
      return [picked,audio.map(a=>a.paused)];
    });
    assert.deepEqual(rapid,[[false,true],[true,false]]);
    await t.call('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
    const fallback=await t.evaluate(()=>{
      const el=document.querySelector('figure'),a=el.querySelector('audio');
      const art=getComputedStyle(el.querySelector('canvas')).display;
      el.dispatchEvent(new Event('taste:detach'));
      return [art,a.controls,a.paused,el.hasAttribute('data-score-ready'),el.querySelector('div').hidden];
    });
    assert.deepEqual(fallback,['none',true,true,false,true]);
    const noJS=await render('static');
    assert(await noJS.evaluate(()=>[...document.querySelectorAll('figure')].every(el=>
      el.querySelector('audio').controls&&el.querySelector('div').hidden)));
  }finally{await b.close()}
}

try{
  assert.match(await run(['--help']),/--shape/);
  const clip='An excerpt #1.wav';
  writeFileSync(join(root,clip),tone());
  writeFileSync(join(root,'poster.png'),picture(120,80,()=>0x996421));
  writeFileSync(join(root,'wrong.wav'),'not audio');
  for(const flags of [
    [clip],[clip,'--title',' '],[clip,'--title','a\nb'],[clip,'--title','A','--tint','red'],
    [clip,'--title','A','--shape','other'],['wrong.wav','--title','A'],
    [clip,'--title','A','--image','wrong.wav'],['../escape.wav','--title','A'],
    ['https://invalid.test/input.mp3','--title','A']
  ])assert.match(await run(flags,1),/^score: /);
  assert(!readdirSync(root).includes('.taste-skill'));
  if(!process.argv.includes('--no-browser')){
    writeFileSync(join(root,'silence.wav'),tone(2,true));
    assert.match(await run(['silence.wav','--title','A'],1),/silent/);
    const flags=[clip,'--title',line,'--text',line,'--shape','shell','--de','--image','poster.png','--json'];
    const out=JSON.parse(await run(flags));
    const read=n=>readFileSync(join(root,out.folder,n),'utf8');
    assert.deepEqual([out.frames,out.duration,out.shape],[96,4,'shell']);
    const fragment=read('section.html');
    assert.deepEqual(readdirSync(join(root,out.folder)).sort(),['index.html','score.css','score.js','section.html','use.txt']);
    assert(!fragment.includes(line)&&!read('index.html').includes(line));
    assert(fragment.includes('An%20excerpt%20%231.wav')&&fragment.includes('Abspielen'));
    const bytes=Buffer.from(fragment.match(/data-spectrum="([^"]+)"/)[1],'base64');
    assert.equal(bytes.length,out.frames*32);
    const at=i=>bytes.subarray(i*32,i*32+32);
    const strongest=i=>at(i).indexOf(Math.max(...at(i)));
    assert.equal(strongest(18),8);
    assert.equal(strongest(84),26);
    assert.equal(Math.max(...at(60)),0);
    const other=JSON.parse(await run(flags));
    assert.notEqual(other.folder,out.folder);
    assert.equal(readFileSync(join(root,other.folder,'section.html'),'utf8'),fragment);
    await browserTest(fragment,read('score.css'),read('score.js'));
  }
  console.log('ok - private audio, stereo analysis, two motion treatments, playback and native fallback'+
    (process.argv.includes('--no-browser')?' (static)':' in Chrome'));
}finally{
  rmSync(root,{recursive:true,force:true,maxRetries:3});
}

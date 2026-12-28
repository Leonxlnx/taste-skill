// Check the public CLI and run its exact output inside the assembly browser.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/reply.mjs',import.meta.url));
const root=mkdtempSync(join(tmpdir(),'taste-reply-'));
const labels=['Book 8 seats','Book 16 seats','Order','Rückgängig','</script><em id="tag">&</em>'];
let preview;
try{
  const result=spawnSync(process.execPath,[cli,...labels,'--align','end','--json'],{
    cwd:root,windowsHide:true,encoding:'utf8',timeout:30000
  });
  if(result.error)throw result.error;
  assert.equal(result.status,0,result.stderr);
  const out=JSON.parse(result.stdout);
  assert.deepEqual(out,{folder:'.taste-skill/reply',count:labels.length,align:'end'});
  const read=file=>readFileSync(join(root,out.folder,file),'utf8');
  const js=read('reply.mjs'),html=read('reply.html');
  assert.match(js,/^export const tasteReply=/);
  assert(labels.every(x=>!js.includes(x)));
  assert(!html.includes('<em'));
  assert.equal(html.split('data-fit=').length-1,labels.length);
  assert.equal(html.split('data-now').length,2);
  preview=read('index.html').replace('<link rel="stylesheet" href="reply.css">','<style>'+read('reply.css')+'</style>');
  assert(preview.includes(html.trim())&&preview.includes(js.slice(7).trim()));
}finally{rmSync(root,{recursive:true,force:true,maxRetries:3})}
console.log('ok - changing labels, standalone files and plain text');

export async function inspectReplies(browser,display,dimensions){
  const t=await display(browser,preview,1080);
  try{
    await t.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    const result=await t.evaluate(async values=>{
      const b=document.querySelector('button'),slot=b.querySelector('.ts-reply');
      await document.fonts.ready;
      b.focus();
      const bounds=()=>JSON.stringify(b.getBoundingClientRect());
      const rect=bounds(), animations=()=>slot.getAnimations({subtree:true});
      const test=i=>b.textContent===values[i]&&bounds()===rect&&document.activeElement===b;
      b.click();
      if(!test(1))return 'size';
      const layers=()=>[...slot.querySelectorAll('[data-part]')];
      if(!document.hidden&&!matchMedia('(forced-colors:active)').matches&&layers().length<2)return 'motion';
      if(layers().some(x=>x.textContent||!x.inert||x.ariaHidden!=='true'))return 'copy';
      for(const effect of animations())effect.finish();
      await new Promise(r=>requestAnimationFrame(r));
      if(layers().length||!test(1)||getComputedStyle(slot.firstElementChild).opacity!=='1')return 'cleanup';
      for(const i of [2,3,4,0]){
        b.click();
        if(!test(i)||document.getElementById('tag'))return 'rapid '+i;
      }
      return 'ok';
    },labels);
    assert.equal(result,'ok');
    for(const [name,value] of [['prefers-reduced-motion','reduce'],['forced-colors','active']]){
      await t.call('Emulation.setEmulatedMedia',{features:[{name,value}]});
      await t.call('Emulation.setDeviceMetricsOverride',dimensions(320));
      const stable=await t.evaluate(async labels=>{
        const b=document.querySelector('button');
        b.style.fontSize='40px';
        await new Promise(r=>requestAnimationFrame(r));
        const size=b.offsetHeight;
        for(let i=1;i<=labels.length;i++){
          b.click();
          if(b.textContent!==labels[i%labels.length]||b.offsetHeight!==size||
             document.documentElement.scrollWidth>innerWidth||b.querySelector('[data-part]'))return false;
        }
        return true;
      },labels);
      assert(stable,name);
    }
  }finally{await t.close()}
  console.log('ok - native label, focus, sizes, fast changes and motion preference');
}

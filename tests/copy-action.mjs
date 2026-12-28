// Run node tests/copy-action.mjs with a local Chrome-family browser.
// The clipboard below only stores promises in a fresh test tab.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { serveFolder } from '../skills/taste-skill/scripts/lib/serve.mjs';
import { localRequests } from '../skills/taste-skill/scripts/lib/look-task.mjs';

const root=fileURLToPath(new URL('../skills/taste-skill/',import.meta.url));
const site=await serveFolder(root);
const chrome=startChrome({args:['--disable-background-networking','--disable-extensions','--mute-audio']});
try {
  await chrome.ready;
  const tab=await openTab(chrome), {evaluate,call}=tab;
  await call('Page.enable');
  const offline=await localRequests(chrome,tab,site.url(root));
  const prepare=()=>{
    const jobs=window.jobs=[];
    const write=value=>new Promise((resolve,reject)=>jobs.push({value,resolve,reject}));
    Object.defineProperty(navigator,'clipboard',{value:{write,writeText:write}});
    window.downloads=[];
    HTMLAnchorElement.prototype.click=function(){window.downloads.push(this.download)};
  };
  await call('Page.addScriptToEvaluateOnNewDocument',{source:'('+prepare.toString()+')()'});
  async function visit(file,selector) {
    const url=site.url(join(root,file));
    const page=await call('Page.navigate',{url});
    if(page.errorText)throw Error(page.errorText);
    for(let i=0;i<150;i++){
      await wait(35);
      if(await evaluate(([url,s])=>location.href===url&&document.readyState==='complete'&&
          Array.isArray(window.jobs)&&!!document.querySelector(s),[url,selector]).catch(()=>false))return;
    }
    throw Error('Timed out loading '+file);
  }

  await visit('assets/motion/parts/copy-button/demo.html','button:not([hidden])');
  const code=await evaluate(async()=>{
    const q=s=>document.querySelector(s),btn=q('button'),status=q('[role=status]');
    const state=()=>[btn.textContent,status.textContent];
    const label=btn.textContent,copy=()=>btn.click();
    copy();
    q('code').textContent='second';
    await Promise.resolve();
    jobs[0].resolve();await Promise.resolve();
    const late=state();
    copy();copy();
    jobs[2].reject();await Promise.resolve();
    const failed=state();
    jobs[1].resolve();await Promise.resolve();
    const race=state();
    copy();
    jobs[3].resolve();await Promise.resolve();
    const copied=state();
    const next=document.createElement('code');
    next.textContent='third';q('code').replaceWith(next);
    await Promise.resolve();
    const changed=state();
    copy();const last=jobs.at(-1).value;
    jobs.at(-1).resolve();
    return {label,late,failed,race,copied,changed,last};
  });

  await visit('assets/components/fx-map/component.html','[data-copy]');
  const address=await evaluate(async()=>{
    const root=document.querySelector('.cx-map');
    root.dataset.cxMap='sample-map.json';
    const module=await import('./component.js');
    const card=module.default(root),button=root.querySelector('[data-copy]');
    const start=button.textContent;
    button.click();button.dataset.copy='New door';await Promise.resolve();
    jobs.at(-1).resolve();await Promise.resolve();
    const changed=button.textContent;
    button.click();button.click();
    jobs.at(-1).reject();await Promise.resolve();
    const failed=button.textContent;
    jobs[1].resolve();await Promise.resolve();
    const race=button.textContent;
    button.click();jobs.at(-1).resolve();await Promise.resolve();
    const copied=button.textContent;
    button.dataset.copy='Third door';await Promise.resolve();
    const reset=button.textContent;
    button.click();card.destroy();jobs.at(-1).reject();await Promise.resolve();
    return {start,changed,failed,race,copied,reset,end:button.textContent};
  });

  await visit('tools/lab.html','button[data-name=gradient]');
  const lab=await evaluate(async()=>{
    const q=s=>document.querySelector(s);
    const copy=()=>q('[data-copy=css]').click();
    const choose=name=>q('[data-name='+name+']').click();
    const output=q('output');
    const state=()=>[output.textContent,!!output.querySelector('textarea'),document.activeElement.tagName];
    copy();choose('palette');
    const palette=state();
    jobs.at(-1).reject();await Promise.resolve();
    const denied=state();
    choose('gradient');copy();copy();
    jobs.at(-1).reject();await Promise.resolve();
    const fallback=q('output textarea')?.value===jobs.at(-1).value;
    jobs[1].resolve();await Promise.resolve();
    const race=q('output textarea')?.value===jobs.at(-1).value;
    choose('palette');copy();choose('typescale');
    const metrics=state();
    jobs.at(-1).resolve();await Promise.resolve();
    const late=state();
    choose('gradient');copy();
    jobs.at(-1).resolve();await Promise.resolve();
    const current=output.textContent;
    copy();const other=q('button[data-name=typescale]');other.focus();
    jobs.at(-1).reject();await Promise.resolve();
    const held=document.activeElement===other;
    choose('gradient');
    const before=jobs.length, picture=q('#picture').onclick();
    for(let i=0;jobs.length===before&&i<100;i++)await new Promise(r=>setTimeout(r,20));
    if(jobs.length===before)throw Error('Missing picture copy');
    choose('typescale');
    const latest=state();
    jobs.at(-1).reject();await picture;
    return {palette,denied,fallback,race,metrics,late,current,held,latest,after:state(),downloads};
  });
  assert.equal(offline.blocked(),0);
  offline.stop();
  assert.deepEqual(code.late,[code.label,'']);
  assert.deepEqual(code.race,code.failed);
  assert.match(code.failed[1],/manually/);
  assert.match(code.copied[1],/Reference copied/);
  assert.deepEqual(code.changed,[code.label,'']);
  assert.equal(code.last,'third');
  for(const name of ['changed','reset','end'])assert.equal(address[name],address.start,name);
  assert.equal(address.race,address.failed);
  assert.notEqual(address.copied,address.failed);
  assert.notEqual(address.copied,address.start);
  assert.deepEqual(lab.denied,lab.palette);
  assert(lab.fallback&&lab.race);
  assert.deepEqual(lab.metrics,lab.late);
  assert.match(lab.current,/copied/i);
  assert(lab.held);
  assert.deepEqual(lab.after,lab.latest);
  assert.deepEqual(lab.downloads,[]);
  console.log('ok - changed references, addresses, replaced markup, late success, blocked copy and repeated clicks');
} finally {
  await chrome.close();
  await site.close();
}

// Run node tests/flap.mjs with Chrome or Edge. --no-browser checks the local script.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { startChrome,openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';

const source=readFileSync(new URL('../skills/taste-skill/assets/flap/flap.js',import.meta.url),'utf8');
new Script(source);
assert.doesNotMatch(source,/innerHTML|eval\(|https?:|requestAnimationFrame|setInterval/);
assert.match(source,/customElements\.define\('taste-flap'/);
assert.match(source,/prefers-reduced-motion/);
assert.match(source,/forced-colors/);
console.log('ok - local time display, optional motion and plain text only');

async function browserChecks(){
  const browser=startChrome({args:['--disable-gpu','--disable-extensions','--disable-background-networking','--mute-audio']});
  try {
    await browser.ready;
    const errors=[];
    browser.on(({method,params})=>{
      if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.text);
      if(method==='Network.requestWillBeSent'&&/^https?:/.test(params.request.url))errors.push(params.request.url);
    });
    const tab=await openTab(browser);
    await tab.call('Runtime.enable');
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    const {frameTree}=await tab.call('Page.getFrameTree');
    for(const width of [1440,320]){
      await tab.call('Emulation.setDeviceMetricsOverride',{width,height:640,mobile:false,deviceScaleFactor:1});
      await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'},{name:'forced-colors',value:'none'}]});
      await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:
        '<!doctype html><meta charset="utf-8"><style>taste-flap{display:inline-block;position:relative;background:#163331;color:white;font:32px/1.2 monospace;min-width:5ch}</style>'+
        '<body><button>Later</button><output><taste-flap>13:16</taste-flap> local</output><script>'+source+'</script><script>'+source+'</script>'});
      const issues=await tab.evaluate(async()=>{
        const el=document.querySelector('taste-flap');
        const output=document.querySelector('output');
        const next=document.querySelector('button');
        const problems=[];
        const check=(test,desc)=>{if(!test)problems.push(desc)};
        const clips=()=>[...el.shadowRoot.querySelectorAll('[aria-hidden=true]')];
        const positions=()=>[el.offsetLeft,el.offsetWidth,el.offsetHeight,output.offsetWidth].join('/');
        const animations=()=>el.shadowRoot.getAnimations();
        const tick=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const expected=positions();
        next.focus();
        check(!clips().length && !animations().length,'initial');
        el.firstChild.data='13:17';
        await Promise.resolve();
        const moves=animations();
        check(moves.length===2,'one changed digit');
        check(output.textContent==='13:17 local' && el.childNodes.length===1 && clips().length===1,'one real value');
        check(document.activeElement===next && positions()===expected,'focus and position');
        el.textContent='14:20';
        await Promise.resolve();
        const more=animations();
        check(more.length===6 && moves.every(a=>a.playState==='idle'),'only latest change');
        check(new Set(more.map(a=>a.effect.getTiming().delay)).size===2,'all changed columns turn together');
        check(clips().length===1,'only one cover');
        for(const a of more)a.finish();
        await tick();
        check(!clips().length && !animations().length && output.textContent==='14:20 local','restore');
        for(const v of ['<svg/onload=alert(1)>','07:59','8:00','8.00','9.0a','10:24:30.17','10:24:30.18','24']){
          el.textContent=v;
          await Promise.resolve();
          check(!animations().length && !clips().length && el.textContent===v && !el.firstElementChild,'literal '+v);
        }
        el.textContent='25';
        await Promise.resolve();
        check(animations().length===2,'restart');
        el.remove();
        check(!animations().length && !clips().length,'disconnect');
        output.prepend(el);
        el.textContent='26';
        await Promise.resolve();
        check(animations().length===2 && clips().length===1,'reconnect');
        for(const prop of [{background:'transparent'},{padding:'1px'},{position:'static'},{direction:'rtl'}]){
          Object.assign(el.style,prop);
          el.textContent=el.textContent==='25'?'26':'25';
          await Promise.resolve();
          check(!animations().length && !clips().length,JSON.stringify(prop));
          el.removeAttribute('style');
        }
        el.firstChild.replaceWith(document.createElement('span'));
        el.firstChild.textContent='26';
        await Promise.resolve();
        check(!animations().length && el.firstChild.textContent==='26','preserve markup');
        el.textContent='54';
        await Promise.resolve();
        el.textContent='55';
        await Promise.resolve();
        for(const a of animations())a.pause();
        return problems;
      });
      assert.deepEqual(issues,[]);
      for(const [name,value] of [['prefers-reduced-motion','reduce'],['forced-colors','active']]){
        await tab.call('Emulation.setEmulatedMedia',{features:[{name,value}]});
        const still=await tab.evaluate(async()=>{
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          const el=document.querySelector('taste-flap');
          const initial=el.shadowRoot.getAnimations().length;
          el.textContent=el.textContent==='55'?'56':'55';
          await Promise.resolve();
          return [initial,el.shadowRoot.getAnimations().length,el.shadowRoot.querySelectorAll('[aria-hidden=true]').length];
        });
        assert.deepEqual(still,[0,0,0],name);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('ok - changed digits only, interruption, reconnect, real text, no motion preferences, forced colors and focus');
  } finally { await browser.close(); }
}
if(!process.argv.includes('--no-browser'))await browserChecks();

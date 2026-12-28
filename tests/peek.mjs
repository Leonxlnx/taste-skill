// Check the public CLI and the files an agent copies into a page.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/peek.mjs',import.meta.url));
const label='Blue & "green" <em>print</em>';
const alt='Detail on a <blue> print';
function generate(point,bytes){
  const root=mkdtempSync(join(tmpdir(),'taste-peek-'));
  try{
    if(bytes)writeFileSync(join(root,'private.png'),Buffer.from(bytes,'base64'));
    const res=spawnSync(process.execPath,[cli,'private.png',label,alt,'--focus',point,'--close','Schließen','--json'],{
      cwd:root,windowsHide:true,encoding:'utf8',timeout:120000
    });
    if(res.error)throw res.error;
    if(!bytes){
      assert.equal(res.status,2);
      assert.match(res.stderr,/labels and focus/);
      return;
    }
    assert.equal(res.status,0,res.stderr);
    const {folder}=JSON.parse(res.stdout);
    assert.equal(folder,'.taste-skill/peek');
    const read=(name,encoding='utf8')=>readFileSync(join(root,folder,name),encoding);
    const js=read('peek.js'),html=read('peek.html'),css=read('peek.css');
    assert.match(html,/<a class="ts-peek" href="peek\.webp"/);
    assert.match(html,/<img src="peek\.webp" alt="">/);
    assert(!html.includes('<em>')&&!html.includes('<blue>')&&!html.includes('private.png'));
    assert(!js.includes(label)&&!js.includes('private.png'));
    assert(read('index.html').includes(html.trim()));
    const uri='data:image/webp;base64,'+read('peek.webp','base64');
    return '<!doctype html><meta charset="utf-8"><style>'+css+
      'body{margin:8%;min-height:180vh;font:clamp(2rem,4vw,4rem)/1.35 system-ui}</style><p>A '+html.replace('src="peek.webp"','src="'+uri+'"')+
      ' from the collection.</p><script>'+js+'</script>';
  }finally{rmSync(root,{recursive:true,force:true,maxRetries:3})}
}
generate('30,101');
console.log('ok - reject out-of-range inline photo focus');

export async function inspectPeek(browser,display,dimensions){
  const source=await display(browser,'<!doctype html><canvas width="820" height="560"></canvas>',880);
  let sample;
  try{
    sample=await source.evaluate(()=>{
      const c=document.querySelector('canvas'),p=c.getContext('2d');
      p.fillStyle='#063dcc';p.fillRect(0,0,c.width,c.height);
      p.fillStyle='#45eba2';p.fillRect(550,210,120,190);
      return c.toDataURL('image/png').split(',')[1];
    });
  }finally{await source.close()}
  const output=generate('75,55',sample);
  const tab=await display(browser,output,1100);
  try{
    for(const [width,reduce]of [[1100,false],[320,true]]){
      await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
      await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]});
      const result=await tab.evaluate(async ({label,alt,reduce})=>{
        const a=document.querySelector('a'),img=document.images[0];
        await img.decode();
        if(document.querySelector('em')||a.textContent.trim()!==label||img.alt)return 'plain text';
        if(document.documentElement.scrollWidth>innerWidth)return 'overflow';
        const bounds=()=>JSON.stringify(a.firstElementChild.getBoundingClientRect());
        const rect=bounds();
        a.focus({preventScroll:true});a.click();
        const d=document.querySelector('dialog[open]');
        if(!d||d.querySelector('img')!==img||img.alt!==alt)return 'picture';
        const b=d.querySelector('button');
        if(b.ariaLabel!=='Schließen'||document.activeElement!==b)return 'focus';
        const effects=img.getAnimations();
        if(effects.length!==(reduce?0:1))return 'motion';
        for(const e of effects)e.finish();
        const full=img.getBoundingClientRect();
        if(Math.abs(full.width/full.height-820/560)>.01||full.width>innerWidth||full.height>innerHeight)return 'fit';
        if(bounds()!==rect)return 'moved';
        const done=new Promise(r=>d.addEventListener('close',r,{once:true}));
        b.click();
        await done;
        if(!a.contains(img)||img.alt||d.isConnected||document.activeElement!==a||bounds()!==rect)return 'return';
        return 'ok';
      },{label,alt,reduce});
      assert.equal(result,'ok',width+' '+result);
    }
    console.log('ok - inline photo, stable line box, full view, keyboard focus and reduced motion');
  }finally{await tab.close()}
}

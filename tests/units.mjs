// node tests/units.mjs [--no-browser]
import assert from'node:assert/strict';
import {createHash} from'node:crypto';
import {join} from'node:path';
import {tmpdir} from'node:os';
import {mkdtempSync,writeFileSync,rmSync} from'node:fs';
import {Script} from'node:vm';
import {layouts,marks,plan,foreground} from'../skills/taste-skill/assets/units/units.mjs';
import {papers,sampleSet} from'../skills/taste-skill/assets/units/starter.mjs';
import {preview,render} from'../skills/taste-skill/scripts/units.mjs';
import {openTab,startChrome} from'../skills/taste-skill/scripts/lib/browser.mjs';
import {bundle} from'../skills/taste-skill/scripts/lib/style-export.mjs';
import {unpack} from'./stored-zip.mjs';

const data=sampleSet(), icons=Object.keys(marks);
const theme=c=>Array.from(c.slice(1).matchAll(/../g),([s])=>{
  const v=parseInt(s,16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],.05);
for(const row of Object.values(papers)){
  const [a,b,c]=row.map(theme);
  assert(Math.max(a/b,b/a)>=4.5&&Math.max(a/c,c/a)>=3);
}
let plans=0,pairs=0;
for(const layout of layouts)for(let n=1;n<=240;n++){
  const items=Array.from({length:n},(_,i)=>({id:String(i),name:'Record '+i,by:['Group '+(i%5),'Set '+(i%2)]}));
  const set={...data,items};
  for(let axis=-1;axis<2;axis++){
    const opts={axis,layout,seed:n,mark:icons[n%icons.length]};
    const scene=plan(set,opts);
    const ids=new Set();
    assert.equal(scene.groups.reduce((sum,g)=>sum+g.count,0),n);
    const edge=['block','rows'].includes(layout)?50:Math.SQRT2*50;
    for(const g of scene.groups){
      for(const [i,p]of g.points.entries()){
        assert(!ids.has(p.id));
        ids.add(p.id);
        assert.equal(axis<0?data.all:items[p.id].by[axis],g.label);
        assert(g.count===g.points.length&&Number.isFinite(p.angle));
        assert(Math.min(p.x,p.y,scene.width-p.x,scene.height-p.y)>=edge-.001);
        for(let j=0;j<i;j++){
          const q=g.points[j];
          assert((p.x-q.x)**2+(p.y-q.y)**2>=(edge*2-.001)**2);
          pairs++;
        }
      }
      const first=g.points[0];
      assert.equal(foreground(g.points,first.id).at(-1),first);
      assert.equal(g.points[0],first);
    }
    assert.equal(ids.size,n);
    plans++;
  }
}
console.log('ok -',plans,'layouts,',pairs,'pairs, no overlapping slots at rest');

for(const invalid of [{items:[]},{items:[...data.items,data.items[0]]},{items:[{...data.items[1],by:[]}]},
 {axes:['When','When']},{all:''},{title:'\n'},{items:Array(241).fill(data.items[1])}])
  assert.throws(()=>plan({...data,...invalid}));
for(const opts of [{axis:2},{axis:-2},{paper:'anything'},{seed:-1},{mark:'constructor'},
 {mark:'__proto__'},{layout:'x'},{axis:1.5},{selected:'s49'}])assert.throws(()=>preview(opts));

const studio=preview({seed:0,mark:'loop',paper:'print'})['index.html'];
function check(source){
  const payloads=Array.from(source.matchAll(/<script>([\s\S]*?)<\/script>/g));
  assert.equal(payloads.length,1);
  const code=payloads[0][1];
  new Script(code);
  const hash=createHash('sha256').update(code).digest('base64');
  assert(source.includes("script-src 'sha256-"+hash+"'"));
  assert(source.includes("default-src 'none'"));
  assert.equal((source.match(/data-unit-key="/g)||[]).length>=1,true);
}
check(studio);
const box=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-units-'));
try{
  const path=join(box,'sample.json');
  writeFileSync(path,JSON.stringify({...data,title:'A </script><svg onload=invalid> & "B"',extra:'not in export'}));
  const result=render(path,{axis:1,layout:'rings',selected:'s12',seed:1234});
  check(result['index.html']);
  const downloaded=unpack(Buffer.from(await bundle(result).arrayBuffer()));
  assert.deepEqual(downloaded,result);
  assert(!result['index.html'].includes('<svg onload'));
  for(const text of Object.values(result))assert(!text.includes('not in export'));
  assert.throws(()=>bundle({'../units.d.mts':'x'}));
  assert.throws(()=>bundle({'a/UnitView.tsx':'x'}));
  for(let content of ['{}','null','',Buffer.alloc(524289)]){
    writeFileSync(path,content);assert.throws(()=>render(path));
  }
  console.log('ok - isolated editor, text escaping, export and inputs');
}finally{rmSync(box,{recursive:true,force:true})}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome();
  try{
    await browser.ready;
    const tab=await openTab(browser);
    const pause=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))));
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    const {frameTree}=await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:studio});
    await tab.evaluate(pause);
    const count=()=>tab.evaluate(()=>[
      document.querySelectorAll('.unit-plot').length,
      document.querySelectorAll('g[data-unit-key]').length,
      document.querySelector('[data-unit-current]')?.dataset.unitKey,
      !!document.querySelector('[data-unit-moving]')
    ]);
    await tab.evaluate(()=>{
      const picker=document.querySelector('main select');
      picker.value='s16';picker.dispatchEvent(new Event('change'));
      document.querySelector('[data-axis="0"]').click();
    });
    assert.deepEqual((await count()).slice(0,3),[3,48,'s16']);
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await tab.evaluate(pause);
    await tab.evaluate(()=>document.querySelector('[data-axis="1"]').click());
    assert.deepEqual(await count(),[4,48,'s16',false]);
    await tab.call('Emulation.setDeviceMetricsOverride',{width:320,height:680,mobile:false,deviceScaleFactor:1});
    await tab.evaluate(pause);
    const [frame,client,scroll]=await tab.evaluate(()=>[innerWidth,document.documentElement.clientWidth,document.documentElement.scrollWidth]);
    assert.equal(frame,320);
    assert.equal(scroll,client,'Document '+scroll+' vs available '+client+' in '+frame);
    console.log('ok - offline sorting, selection, reduced motion and a narrow viewport');
    await tab.close();
  }finally{await browser.close()}
}

// Static geometry in CI. Check the same example in a browser with node tests/mat.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hang } from '../skills/taste-skill/assets/mat/fit.mjs';
import { startChrome,openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';

const read = file=>readFileSync(new URL('../skills/taste-skill/assets/mat/'+file,import.meta.url),'utf8');
const css=read('fit.css'),doc=read('README.md');
assert.doesNotMatch(read('fit.mjs')+css,/\bfetch\(|\bwindow\b|@import|https?:|innerHTML|eval\(/);
assert.match(css,/prefers-reduced-motion:no-preference/);
assert.match(css,/object-fit:contain/);
const wall=[200,150], center=[100,56];
const a={paper:[30,40],pixels:[2400,3600],margin:2,rail:1};
const b={...a,paper:[50,70],pixels:[600,400],rail:0};
const view=hang({wall,center,items:[a]});
const file=fileURLToPath(new URL('../skills/taste-skill/assets/mat/fit.mjs',import.meta.url));
const run=(mode,input='')=>spawnSync(process.execPath,[file,mode],{input,encoding:'utf8',windowsHide:true,timeout:10000});
assert.match(run('--help').stdout,/node fit\.mjs --example/);
assert.deepEqual(JSON.parse(run('--example').stdout),view);
assert.deepEqual(JSON.parse(run('-','\uFEFF'+JSON.stringify({wall,center,items:[a]})).stdout),view);
for(const [mode,data] of [['-','{'],['-','{}'],['--output','']]){
  const failed=run(mode,data);
  assert.equal(failed.status,1);
  assert.equal(failed.stdout,'');
}
const item=view.works[0];
assert.deepEqual([item.outer,item.image,item.border,item.center],[[32,42],[24,36],[3,2],center]);
const group=hang({wall,items:[a,b,a],gap:7});
assert.deepEqual([group.width,group.height],[128,70]);
assert.deepEqual(group.works.map(p=>p.center),[[52,75],[100,75],[148,75]]);
const wide = 46/600*400;
assert.deepEqual(group.works[1].image,[46,wide]);
assert.deepEqual(group.works[1].border,[2,(70-wide)/2]);

const close=(v,w)=>assert.ok(Math.abs(v-w)<1e-8, v+' vs '+w);
let count=0;
for(const paper of [[14.8,21],[70,50],[30,40],[50,70],[10,10],[55,90]]){
  for(const pixels of [[200,200],[14,130],[2542,3884],[5211,2502],[500,70]]){
    for(const margin of [0,.5,2,4.2])for(const rail of [0,.85,1.5]){
      const config={paper,pixels,margin,rail};
      const {works:[p]}=hang({wall,center,items:[config]});
      close(p.image[0]/p.image[1],pixels[0]/pixels[1]);
      close(Math.min(...p.border),margin);
      for(const i of [0,1]){
        close(p.image[i]+p.border[i]*2,paper[i]);
        close(p.outer[i],paper[i]+rail*2);
      }
      assert(!/NaN|Infinity|undefined/.test(p.css));
      count++;
    }
  }
}
assert.equal(count,360);
assert.equal(hang({wall:[32,42],items:[a]}).width,32);
assert.throws(()=>hang({wall:[31.99,42],items:[a]}),/beyond/);
const bad=[
  {wall:[0,1]},{wall:[Infinity,1]},{wall:[3]},{gap:-1},{center:[100,130]},
  {center:[15.9,100]},{center:[12,12,12]},{items:[]},{items:[a,a,a],gap:53},
  {items:Array(65).fill(a)},{items:[null]},{items:[a,undefined]},
  ...[{pixels:[0,2]},{paper:[-1,2]},{margin:15},{margin:NaN},{rail:-.2},
      {pixels:['12',20]},{paper:'30 40'},{rail:'0;background:url(x)'}].map(value=>({items:[{...a,...value}]}))
];
for(const options of bad)assert.throws(()=>hang({wall,items:[a],...options}));
console.log('ok - 360 sheet layouts, outside rails, asymmetric borders, mixed formats and rejected overhangs');

async function browserChecks(){
  const browser=startChrome({args:['--disable-gpu','--disable-extensions','--disable-background-networking','--mute-audio']});
  try{
    await browser.ready;
    const errors=[];
    browser.on(({method,params})=>{
      if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.text);
      if(method==='Network.requestWillBeSent'&&/^https?:/.test(params.request.url))errors.push(params.request.url);
    });
    const {call,evaluate}=await openTab(browser);
    await call('Runtime.enable');
    await call('Network.enable');
    await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    const {frameTree}=await call('Page.getFrameTree');
    const pixel=(w,h)=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="green"/></svg>');
    const sample=doc.match(/<div class="th-wall"[\s\S]*?\n<\/div>/)[0]
      .replace('$'+'{view.css}',view.css).replace('$'+'{item.css}',item.css)
      .replace('room.jpg',pixel(1600,1200)).replace('river.jpg',pixel(2400,3600));
    const html='<!doctype html><meta charset="utf-8"><style>'+css+'body{margin:0}</style>'+sample;
    await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
    for(const width of [320,717,1440]){
      await call('Emulation.setDeviceMetricsOverride',{width,height:1200,mobile:false,deviceScaleFactor:1});
      const result=await evaluate(async()=>{
        await Promise.all([...document.images].map(im=>im.decode()));
        return ['.th-room','.th-piece','.th-sheet','.th-sheet img'].map(key=>{
          const el=document.querySelector(key),r=el.getBoundingClientRect();
          return [r.x+r.width/2,r.y+r.height/2,r.width,r.height];
        });
      });
      const expected=[[100,75,200,150],[100,56,32,42],[100,56,30,40],[100,56,24,36]];
      for(let i=0;i<4;i++)for(let j=0;j<4;j++)assert(Math.abs(result[i][j]-expected[i][j]*width/200)<.12);
    }
    assert.deepEqual(errors,[]);
    console.log('ok - documented markup, fixed room, frame, sheet and uncropped image at three widths');
  }finally{await browser.close()}
}
if(!process.argv.includes('--no-browser'))await browserChecks();

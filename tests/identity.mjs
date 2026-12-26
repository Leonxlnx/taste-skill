// node tests/identity.mjs
// Test the serialized page inspector in a fresh document. No network or local server.
import assert from 'node:assert/strict';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { reflow } from '../skills/taste-skill/scripts/lib/look-reflow.mjs';
import { inspectPage } from '../skills/taste-skill/scripts/lib/look-page.mjs';

const browser=startChrome();
try {
  await browser.ready;
  const tab=await openTab(browser);
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await tab.call('Emulation.setDeviceMetricsOverride',{width:1200,height:800,mobile:false,deviceScaleFactor:1});
  const {frameTree}=await tab.call('Page.getFrameTree');
  const check=async (css='',kind='site',full=true)=>{
    const html='<!doctype html><meta charset="utf-8"><style>'+
      'body{margin:0;color:black;background:white;font:18px Arial}h1{font:60px Verdana}'+
      'h2{font:40px Arial;margin:0}section{display:grid;place-items:center;min-height:320px}'+css+
      '</style><main><h1>Concert season</h1>'+Array.from({length:6},(_,i)=>
        '<section id="part'+i+'"><h2>Title '+String.fromCharCode(i+65)+'</h2></section>').join('')+'</main>';
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
    const result=await tab.evaluate(inspectPage,{kind,width:1200,full});
    const hits=result.findings.filter(r=>['heading-family','color-roles'].includes(r.code));
    for(const hit of hits){
      assert.equal(hit.level,'review');
      assert(!/Title|Verdana|Arial|OneOff/.test(JSON.stringify(hit)));
    }
    return hits.map(r=>r.code).sort();
  };
  const accent='#part3 h2{font-family:OneOff,sans-serif}';
  const strong='#part0{background:#ff3615}#part2{background:#224fc8}#part4{background:#2bad55}';
  assert.deepEqual(await check(),[]);
  assert.deepEqual(await check(accent),['heading-family']);
  assert.deepEqual(await check(strong),['color-roles']);
  assert.deepEqual(await check(accent+strong),['color-roles','heading-family']);
  assert.deepEqual(await check(accent+strong,'dashboard'),[]);
  assert.deepEqual(await check(accent+strong,'site',false),[]);
  assert.deepEqual(await check(accent+'#part3 h2{display:none}'+strong+'#part4{display:none}'),[]);
  assert.deepEqual(await check(accent+'#part3 h2{font-size:14px}'),[]);
  assert.deepEqual(await check(accent+'#part1 h2{font-family:OneOff,sans-serif}'),[]);
  assert.deepEqual(await check('#part5 h2{font-family:Verdana}'),[]);
  assert.deepEqual(await check(strong+'#part4{background-color:#b9372a}'),[]);
  assert.deepEqual(await check(strong+'#part4{background-image:linear-gradient(white,black)}'),[]);
  assert.deepEqual(await check('#part1{background:#eee}#part2{background:#211}#part3{background:#fef}'),[]);
  assert.deepEqual(await check(accent+strong+'#part3,#part4{width:50%}'),[]);
  // Controls routinely use an isolated negative layer to leave a cut
  // corner and keep the keyboard ring intact. White-on-white still fails.
  const buttons = '<!doctype html><style>body{background:#121212;color:#fff}' +
    'button{width:200px;height:60px;background:transparent;position:relative;isolation:isolate;border:0;color:#141414;font-size:17px}' +
    'button::before{content:"";position:absolute;inset:0;background:#df8;z-index:-1;' +
    'clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}' +
    '.low{color:white}.step::before{background:#111}.plain::before{clip-path:none}.empty::before{opacity:0}' +
    '.partial::before{clip-path:polygon(0 0,30px 0,0 100%)}.moved::before{translate:240px}</style>' +
    '<main style="padding-top:1200px">' +
    ['clear','low','step','plain','empty','partial','moved'].map(k=>
       '<button class="'+k+'"><span id="'+k+'">Play highlight</span></button>').join('') + '</main>';
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:buttons});
  const result=await tab.evaluate(inspectPage,{kind:'site',width:1200,full:true});
  assert.deepEqual(result.findings.filter(f=>f.code==='contrast').map(f=>f.where),
    ['#low','#step','#empty','#partial']);
  assert.equal(result.counts.contrast,5); // Only the first four selectors enter the report.
  assert(!JSON.stringify(result.findings).includes('Play highlight'));
  console.log('ok - contrast on isolated control fills, cut corners, partial and hidden backgrounds');
  // A far-away heading can be lazy painted. Photograph it at the
  // requested type size with the real viewport. Restore the scroll offset.
  await tab.call('Emulation.setDeviceMetricsOverride',{width:320,height:720,mobile:false,deviceScaleFactor:1});
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:
    '<!doctype html><style>body{margin:0;padding-top:12800px}main{min-height:1100px}' +
    'h2{font:1.55rem Arial;margin:0;width:190px;overflow-wrap:anywhere}</style>' +
    '<main><h2>Recordings</h2></main>'});
  await tab.evaluate(()=>{
    scrollTo(0,83);
    addEventListener('scroll',()=>document.querySelector('main').style.background=scrollY>12000?'#00a4de':'white');
  });
  const photos={},view={counts:{},findings:[]};
  const run=(fn,arg)=>tab.evaluate(fn,arg);
  await reflow(tab.call.bind(tab),run,view,photos,0);
  assert(view.reflow.at(-1).word.y>12000);
  assert.equal(await run(()=>scrollY),83);
  const channel=await run(async data=>{
    const i=new Image();
    i.src='data:image/jpeg;base64,'+data;
    await i.decode();
    const g=document.createElement('canvas').getContext('2d');
    g.drawImage(i,280,275,1,1,0,0,1,1);
    return g.getImageData(0,0,1,1).data[0];
  },photos['reflow-32'].toString('base64'));
  assert(channel<30,'a visible section should back the enlarged word');
  console.log('ok - distant heading painted and pre-review scroll offset restored');
  await tab.close();
  console.log('ok - comparable titles, shared display face, hue groups, neutral pages, exclusions and no copy in findings');
} finally {await browser.close()}

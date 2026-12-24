// node tests/identity.mjs
// Test the serialized page inspector in a fresh document. No network or local server.
import assert from 'node:assert/strict';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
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
  await tab.close();
  console.log('ok - comparable titles, shared display face, hue groups, neutral pages, exclusions and no copy in findings');
} finally {await browser.close()}

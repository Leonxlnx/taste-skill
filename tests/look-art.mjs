// Public-page artwork checks. No sockets outside the local CDP pipe.
import assert from 'node:assert/strict';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { checkArtwork } from '../skills/taste-skill/scripts/lib/look-art.mjs';

const browser=startChrome({args:['--disable-gpu','--mute-audio','--disable-extensions','--disable-background-networking']});
try {
  await browser.ready;
  const tab=await openTab(browser);
  await tab.call('Runtime.enable');
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  const {frameTree}=await tab.call('Page.getFrameTree');
  for(const w of [1440,390,320]){
    await tab.call('Emulation.setDeviceMetricsOverride',{width:w,height:820,mobile:w<600,deviceScaleFactor:1});
    for(const mode of ['unintended','fixed','custom','vertical']){
      const overrides={
        unintended:'',
        fixed:'.hero svg{max-width:none}.copy span{width:100%;text-align:center}',
        custom:'.hero svg{width:100%}.copy span{width:50%}',
        vertical:'.hero{display:none}.copy span{writing-mode:vertical-rl}'
      };
      // Four monospace letters fit the full panel, not the half remaining
      // between a centered absolute origin and the right edge.
      const html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+
        '<style>body{margin:0}.hero,.copy{position:relative;height:100vh;overflow:hidden}'+
        'svg{max-width:100%}.hero svg{position:absolute;height:100%;width:126%;left:-13%;top:0}'+
        '.copy span{position:absolute;left:50%;transform:translateX(-50%);overflow-wrap:anywhere;'+
        'font:29vw/1 monospace}'+overrides[mode]+'</style>'+
        '<div aria-hidden="true" class="hero"><svg><rect width="100%" height="100%"/></svg></div>'+
        '<section class="copy"><span>West</span></section>';
      await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
      const report=await tab.evaluate(checkArtwork,'software');
      const codes=report.map(r=>r.code), trouble=mode==='unintended';
      assert.equal(codes.includes('split-word'),trouble,JSON.stringify({w,mode,codes}));
      assert.equal(codes.includes('backdrop-gap'),trouble&&w<=600,JSON.stringify({w,mode,codes}));
      assert(report.every(r=>r.level==='review'&&!JSON.stringify(r).includes('West')));
      assert.deepEqual(await tab.evaluate(checkArtwork,'dashboard'),[]);
    }
  }
  await tab.close();
  console.log('ok - half-width absolute word, deliberate wrap, vertical type, overscan and local corrections at three widths');
}finally{await browser.close()}
